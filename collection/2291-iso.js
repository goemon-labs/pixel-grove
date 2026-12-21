window.pixelBatch("2291-iso",[
function(){
const bossmark_iso = (() => {
  // ボスマーク（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#20080e", // 1 K crisp near-black crimson outline
    "#620c16", // 2 dark flame outer
    "#a8161c", // 3 crimson flame mid
    "#e03422", // 4 blazing red flame tip
    "#44121c", // 5 mask deep shadow / wall
    "#7e1a24", // 6 mask crimson plate
    "#b62a30", // 7 mask lit brow/cheek bevel
    "#90141a", // 8 horn shadow
    "#d6262a", // 9 horn vivid crimson
    "#ff7660", // 10 horn bright edge sheen
    "#ce8618", // 11 gold eye rim
    "#ffd640", // 12 bright fierce gold eye
    "#ffffe0", // 13 dazzling white glint / fangs
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawHorn3D(side, cx, cy) {
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const hx = cx + side * (11.0 + u * 12.2 - Math.pow(u, 2.2) * 4.4);
      const hy = cy - 10.5 - u * 16.5 - Math.pow(u, 1.5) * 4.2 + (side > 0 ? 1.5 : -0.5);
      const hw = 5.2 * Math.pow(1 - u, 0.78);
      const ri = Math.ceil(hw);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > hw * hw) continue;
          let c = 9;
          if (dx * side > hw * 0.25 || dy > hw * 0.3) c = 8;
          else if (dx * side < -hw * 0.25 && dy < 0.2) c = 10;
          setPx(hx + dx, hy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 38.5;
    const cy = 44.0;

    // 1. Dark red flickering aura flames rising behind sculpted mask
    const flameOffsets = [-21, -13, -4, 5, 13, 21];
    for (let i = 0; i < flameOffsets.length; i++) {
      const fx = cx + flameOffsets[i];
      const h = 28 + (i === 2 || i === 3 ? 7 : 0) + Math.sin(phase * 3 + i * 1.4) * 5.0;
      const bw = 7.2;
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        const y = cy + 7 - j;
        const sway = Math.sin(v * 4.0 - phase * 2 + i) * 2.4;
        const hw = bw * Math.pow(1 - v, 0.7);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const d = Math.abs(dx) / Math.max(0.5, hw);
          setPx(fx + sway + dx, y, (d < 0.4 && v < 0.65) ? 4 : (d < 0.75 ? 3 : 2));
        }
      }
    }

    // 2. Twin fierce curved crimson horns
    drawHorn3D(-1, cx, cy);
    drawHorn3D(1, cx, cy);

    // 3. Thick 3D extruded armored oni mask plate angled slightly in 3/4 iso
    for (let d = 5; d >= 1; d--) {
      const ox = d * 0.9, oy = d * 0.65;
      for (let dy = -18; dy <= 18; dy++) {
        const u = (dy + 18) / 36;
        const hw = u < 0.45
          ? 16.5 + Math.sin((u / 0.45) * Math.PI * 0.5) * 3.5
          : 20.0 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.55);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          setPx(cx + dx + ox, cy + dy + dx * 0.08 + oy, 5);
        }
      }
    }
    for (let dy = -18; dy <= 18; dy++) {
      const u = (dy + 18) / 36;
      const hw = u < 0.45
        ? 16.5 + Math.sin((u / 0.45) * Math.PI * 0.5) * 3.5
        : 20.0 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.55);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 6;
        if (dy < -12 || (Math.abs(nx) < 0.25 && dy < -2)) c = 7;
        else if (Math.abs(nx) > 0.76 || dy > 12) c = 5;
        else if (nx < -0.2 && dy < 4) c = 7;
        if (dy > 6 && dy < 15 && Math.abs(dx) < 11) c = 5;
        setPx(cx + dx, cy + dy + dx * 0.08, c);
      }
    }

    // Angry slanted brows
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 8; k++) {
        const bx = cx + side * (3.5 + k);
        const by = cy - 3.5 - k * 0.55 + side * (3.5 + k) * 0.08;
        setPx(bx, by, 1); setPx(bx, by + 1, 1);
      }
    }

    // 4. Fierce golden eyes flashing sharply TWICE per cycle
    const eyeFlash = (t >= 6 && t < 13) || (t >= 18 && t < 25);
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 7; k++) {
        const ex = cx + side * (4 + k);
        const ey = cy - 0.5 - k * 0.52 + side * (4 + k) * 0.08;
        setPx(ex, ey, eyeFlash ? 13 : 12);
        setPx(ex, ey + 1, eyeFlash ? 12 : 11);
        if (k >= 1 && k <= 5) setPx(ex, ey + 2, 12);
      }
      if (eyeFlash) {
        const gx = cx + side * 7.5;
        const gy = cy - 2.0 + side * 7.5 * 0.08;
        for (let s = -4; s <= 4; s++) setPx(gx + s, gy, Math.abs(s) <= 1 ? 13 : 12);
      }
    }

    // Grimacing dark mouth & sharp white fangs
    for (let dx = -9; dx <= 9; dx++) {
      const my = cy + 10 + dx * 0.08;
      setPx(cx + dx, my, 1);
      setPx(cx + dx, my + 1, 1);
      if (Math.abs(dx) >= 3 && Math.abs(dx) <= 7) setPx(cx + dx, my - 1, 1);
    }
    setPx(cx - 6, cy + 8.5, 13); setPx(cx - 6, cy + 9.5, 13);
    setPx(cx + 6, cy + 9.5, 13); setPx(cx + 6, cy + 10.5, 13);
    setPx(cx - 2, cy + 11, 13); setPx(cx + 2, cy + 11, 13);

    // 1px near-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bossmark_iso;
},
function(){
const minimapplayer_iso = (() => {
  // ミニマップ現在地（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1c3e", // 1 K crisp dark navy outline
    "#2a72ce", // 2 ripple outer edge
    "#66bafa", // 3 ripple bright sky
    "#baeaff", // 4 ripple inner glint
    "#12388a", // 5 base deep cobalt rim / wall
    "#226ada", // 6 base vivid blue body
    "#58aefc", // 7 base bright upper bevel
    "#a4bada", // 8 arrow lower shade / extrusion
    "#e0eefc", // 9 arrow mid silver-white
    "#ffffff", // 10 arrow pure white top face
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 41.5;

    // 1. Expanding outer 2:1 isometric pale-blue radar ripple ring
    const ru = (t / N) % 1;
    const rRx = 23.0 + ru * 8.5;
    const rRy = rRx * 0.48;
    const rThick = ru > 0.72 ? 1.1 : 1.9;
    const steps = 130;
    for (let i = 0; i < steps; i++) {
      if (ru > 0.78 && i % 2 === 0) continue;
      const a = (i / steps) * TAU;
      const px = cx + Math.cos(a) * rRx;
      const py = cy + 4 + Math.sin(a) * rRy;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= rThick) setPx(px + dx, py + dy, ru < 0.45 ? 4 : (ru < 0.72 ? 3 : 2));
        }
      }
    }

    // 2. Thick 2:1 isometric sculpted blue round pedestal disc
    const rx = 21.5, ry = 10.6;
    const depth = 8;
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          setPx(cx + dx, cy + z + dy, (z > depth - 2 || dx > 6) ? 5 : (dx < -9 ? 7 : 6));
        }
      }
    }
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.5 + dy / ry * 0.65);
        let c = 6;
        if (d > 0.84) c = lit > 0.15 ? 7 : 5;
        else if (lit > 0.25) c = 7;
        else if (lit < -0.3) c = 5;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Thick raised 3D white right-pointing navigation chevron resting on top of pedestal!
    const pulse = Math.max(0, Math.sin(phase));
    const ax = cx + Math.round(pulse * 2.5) - 1;
    const ay = cy - 4.0;
    const pts = [
      [ax - 10, ay - 6.0],
      [ax + 14, ay],
      [ax - 10, ay + 6.0],
      [ax - 4.5, ay],
    ];
    // Cast dark drop shadow on pedestal
    for (let y = 26; y <= 54; y++) {
      for (let x = 22; x <= 60; x++) {
        if (insidePoly(x, y - 4, pts)) setPx(x, y, 5);
      }
    }
    // Extruded arrow wall thickness
    for (let z = 4; z >= 1; z--) {
      for (let y = 24; y <= 52; y++) {
        for (let x = 22; x <= 60; x++) {
          if (insidePoly(x, y - z, pts)) setPx(x, y, z > 2 ? 1 : 8);
        }
      }
    }
    for (let y = 24; y <= 50; y++) {
      for (let x = 22; x <= 60; x++) {
        if (insidePoly(x, y, pts)) continue;
        if (insidePoly(x - 1, y, pts) || insidePoly(x + 1, y, pts) ||
            insidePoly(x, y - 1, pts) || insidePoly(x, y + 1, pts)) setPx(x, y, 1);
      }
    }
    for (let y = 24; y <= 50; y++) {
      for (let x = 22; x <= 60; x++) {
        if (!insidePoly(x, y, pts)) continue;
        setPx(x, y, y > ay + 1.5 ? 8 : (y > ay ? 9 : 10));
      }
    }

    // 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapplayer_iso;
},
function(){
const minimapchest_iso = (() => {
  // ミニマップ宝箱印（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#2a1210", // 1 K crisp dark espresso-garnet outline
    "#76181c", // 2 red wood deep shadow
    "#b22424", // 3 rich crimson wood
    "#e04638", // 4 lit red plank top
    "#8a4e0e", // 5 gold shadow
    "#d6941c", // 6 antique gold
    "#fcce3e", // 7 bright gold bevel
    "#fff8b2", // 8 luminous golden glow
    "#fffff2", // 9 pure white gleam
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  // True 2:1 isometric projection: u (left->right width), v (front->back depth), z (up)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.34) % 1;
    grid.fill(0);

    let hop = 0, crack = 0;
    if (u >= 0.16 && u < 0.68) {
      const p = (u - 0.16) / 0.52;
      hop = Math.sin(p * Math.PI) * 5.0;
      crack = Math.sin(p * Math.PI) * 5.5;
    }

    const ox = 39.0;
    const oy = 64.0 - hop;

    function proj(x, y, z) {
      // x: [-18..18] front-right down, y: [-14..14] front-left down
      return [ox + (x - y) * 0.90, oy + (x + y) * 0.45 - z];
    }

    const W = 18.0; // along x (front-right side)
    const D = 14.0; // along y (front-left side)
    const H = 19.0; // lower box height

    // 1. Lower box left-front face (y = +D, x: -W..W) — brighter warm lit face!
    for (let z = 0; z <= H; z += 0.5) {
      for (let x = -W; x <= W; x += 0.5) {
        const isGold = Math.abs(x) > W - 3.6 || z < 3.2 || z > H - 2.2;
        let c;
        if (isGold) c = (z > H - 3 || x < -W + 3.6) ? 7 : (z < 1.8 ? 5 : 6);
        else c = (Math.floor(z) % 6 === 0) ? 2 : (z > H - 4 ? 4 : 3);
        const [px, py] = proj(x, D, z);
        setPx(px, py, c);
      }
    }
    // 2. Lower box right-front face (x = +W, y: -D..D) — shaded side face!
    for (let z = 0; z <= H; z += 0.5) {
      for (let y = -D; y <= D; y += 0.5) {
        const isGold = Math.abs(y) > D - 3.2 || z < 3.2 || z > H - 2.2;
        let c;
        if (isGold) c = z < 2.2 ? 5 : 6;
        else c = (Math.floor(z) % 6 === 0) ? 1 : 2;
        const [px, py] = proj(W, y, z);
        setPx(px, py, c);
      }
    }

    // 3. Glowing golden interior light well spilling out when lid cracks open!
    if (crack > 0.5) {
      for (let y = -D + 1.5; y <= D - 1.5; y += 0.6) {
        for (let x = -W + 1.5; x <= W - 1.5; x += 0.6) {
          const d = Math.hypot(x / W, y / D);
          const [px, py] = proj(x, y, H + 0.5);
          setPx(px, py, d < 0.45 ? 9 : (d < 0.78 ? 8 : 7));
        }
      }
      // Rising vertical glow gap strip visible between rim and raised lid
      for (let z = H; z <= H + crack + 1.0; z += 0.5) {
        for (let x = -W + 2; x <= W - 2; x += 0.6) {
          const [px, py] = proj(x, D, z);
          setPx(px, py, Math.abs(x) < 8 ? 9 : 8);
        }
        for (let y = -D + 2; y <= D - 2; y += 0.6) {
          const [px, py] = proj(W, y, z);
          setPx(px, py, Math.abs(y) < 6 ? 8 : 7);
        }
      }
    }

    // 4. Arched barrel dome lid (hinged along back-left edge y = -D, tilted upward by crack!)
    const lidZ0 = H + crack;
    const archR = D;
    const domeH = 14.0;
    // Draw arch roof back-to-front along theta from -PI/2 (back) to +PI/2 (front)
    for (let a = -1.57; a <= 1.57; a += 0.03) {
      const ly = Math.sin(a) * archR;
      const lz = lidZ0 + Math.cos(a) * domeH;
      for (let x = -W; x <= W; x += 0.5) {
        const isGold = Math.abs(x) > W - 3.6 || Math.abs(a) > 1.32 || Math.abs(x) < 2.2;
        let c;
        if (isGold) {
          c = (a < 0.25 && x < 4) ? 7 : (a > 1.1 ? 5 : 6);
        } else {
          const plank = Math.abs((a + 1.57) % 0.62 - 0.31) > 0.26;
          c = plank ? 2 : (a < -0.1 ? 4 : (a < 0.8 ? 3 : 2));
        }
        const [px, py] = proj(x, ly, lz);
        setPx(px, py, c);
      }
    }
    // Right gable side cap of arched lid (x = +W)
    for (let y = -D; y <= D; y += 0.5) {
      const maxH = Math.sqrt(Math.max(0, 1 - (y / D) * (y / D))) * domeH;
      for (let dz = 0; dz <= maxH; dz += 0.5) {
        const isGold = dz > maxH - 2.8 || Math.abs(y) > D - 2.8 || dz < 2.4;
        const [px, py] = proj(W, y, lidZ0 + dz);
        setPx(px, py, isGold ? (dz > maxH - 2.8 ? 6 : 5) : 2);
      }
    }

    // 5. Chunky 3D golden front clasp lock & dark keyhole on left-front center
    for (let dz = -5; dz <= 4; dz += 0.5) {
      for (let dx = -4.5; dx <= 4.5; dx += 0.5) {
        if (Math.abs(dx) > 4.0 && Math.abs(dz) > 4.0) continue;
        const [px, py] = proj(dx, D + 1.6, H - 1 + dz);
        let c = 6;
        if (dz > 2 || dx < -2.5) c = 7;
        else if (dz < -3 || dx > 2.5) c = 5;
        if (Math.abs(dx) < 1.3 && dz >= -2.5 && dz <= 1.2) c = 1;
        if (Math.abs(dx) < 2.2 && Math.abs(dz - 1.0) < 1.3) c = 1;
        setPx(px, py, c);
      }
    }

    // Twinkling sparkle above chest when cracked open
    if (crack > 2.6) {
      const [sx, sy] = proj(-5, 0, lidZ0 + domeH + 4);
      setPx(sx, sy, 9);
      setPx(sx - 1, sy, 8); setPx(sx + 1, sy, 8);
      setPx(sx, sy - 1, 8); setPx(sx, sy + 1, 8);
    }

    // 1px dark espresso-garnet outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapchest_iso;
},
function(){
const minimapquest_iso = (() => {
  // クエスト目標印（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#361e0a", // 1 K crisp dark bronze outline
    "#9a5610", // 2 deep amber side / wall
    "#e09e1c", // 3 rich gold body
    "#ffd63e", // 4 vivid bright gold
    "#fff6a4", // 5 pale lemon bevel highlight
    "#fffff6", // 6 pure white sparkle glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const bounce = Math.sin(phase * 2) * 3.8;
    const cx = 37.5;
    const dy0 = Math.round(bounce);

    // 1. Thick extruded 3D golden exclamation bar!
    const topY = 12 + dy0;
    const botY = 46 + dy0;
    for (let d = 7; d >= 0; d--) {
      const ox = d * 0.85, oy = d * 0.45;
      for (let y = topY; y <= botY; y++) {
        const u = (y - topY) / (botY - topY);
        let hw;
        if (u < 0.16) hw = 10.5 * Math.sqrt(Math.max(0, 1 - Math.pow((0.16 - u) / 0.16, 2)));
        else if (u < 0.88) hw = 10.5 - ((u - 0.16) / 0.72) * 5.2;
        else hw = 5.3 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2)));
        if (hw < 0.4) continue;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nx = (x - cx) / Math.max(1, hw);
          let c = 2;
          if (d > 0) c = d > 3 ? 2 : 3;
          else {
            c = 4;
            if (nx > 0.36 || u > 0.90) c = 2;
            else if (nx > 0.08) c = 3;
            else if (nx < -0.35 && u < 0.72) c = 5;
            if (nx > -0.68 && nx < -0.28 && u > 0.12 && u < 0.62) c = 6;
          }
          setPx(x + ox, y + oy, c);
        }
      }
    }

    // 2. Plump 3D golden sphere bottom dot
    const dotY = 56 + dy0;
    const dR = 6.4;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > dR) continue;
        const lit = -(dx * 0.5 + dy * 0.65) / dR;
        let c = 4;
        if (lit < -0.32) c = 2;
        else if (lit < 0.05) c = 3;
        else if (Math.hypot(dx + 2.0, dy + 2.0) < 2.1) c = 6;
        else if (lit > 0.3) c = 5;
        setPx(cx + 2 + dx, dotY + dy, c);
      }
    }

    // 3. Crisp white apex star glint
    const flash = Math.pow(Math.max(0, Math.sin(phase - 0.4)), 4);
    if (flash > 0.25) {
      const gx = 31, gy = topY + 2;
      const arm = Math.round(1 + flash * 4.0);
      setPx(gx, gy, 6);
      for (let i = 1; i <= arm; i++) {
        setPx(gx + i, gy, i <= 2 ? 6 : 5); setPx(gx - i, gy, i <= 2 ? 6 : 5);
        setPx(gx, gy + i, i <= 2 ? 6 : 5); setPx(gx, gy - i, i <= 2 ? 6 : 5);
      }
    }

    // 1px dark bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapquest_iso;
},
function(){
const minimapshop_iso = (() => {
  // ミニマップ商店印（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#122616", // 1 K crisp dark forest outline
    "#165226", // 2 cloth deep fold shadow
    "#28923e", // 3 cloth emerald mid
    "#52c65c", // 4 cloth bright sunlit green
    "#92e88e", // 5 cloth highlight bevel
    "#623818", // 6 rope dark brown
    "#a4662e", // 7 rope warm tan
    "#945610", // 8 coin shadow edge
    "#e0a21e", // 9 coin antique gold
    "#ffdc48", // 10 coin bright gold
    "#ffffee", // 11 pure white diagonal sheen
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const hop = Math.max(0, Math.sin(phase));
    const sx = 1.0 + 0.06 * Math.sin(phase * 2);
    const sy = 1.0 - 0.05 * Math.sin(phase * 2);
    const cx = 39.5;
    const cy = 46.5 - hop * 3.0;

    // 1. Isometric open flared ruffled pouch collar showing deep opening inside!
    const topY = cy - 30 * sy;
    const cRx = 12.8 * sx, cRy = 5.4;
    for (let dy = -13; dy <= 0; dy++) {
      const u = (dy + 13) / 13;
      const hw = (13.0 - u * 5.6) * sx;
      const y = cy - 19 * sy + dy * sy;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -11 && Math.sin(dx * 0.85) > 0.35) continue;
        const nx = dx / Math.max(1, hw);
        const pleat = Math.sin(dx * 1.1);
        let c = pleat > 0.2 ? 4 : (pleat < -0.35 ? 2 : 3);
        if (nx < -0.3 && pleat > 0) c = 5;
        if (nx > 0.45) c = 2;
        setPx(cx + dx, y, c);
      }
    }
    // Dark shaded interior opening ellipse looking down into the bag
    for (let dy = -Math.ceil(cRy); dy <= Math.ceil(cRy); dy++) {
      for (let dx = -Math.ceil(cRx); dx <= Math.ceil(cRx); dx++) {
        const d = Math.hypot(dx / cRx, dy / cRy);
        if (d <= 0.85) setPx(cx + dx, topY + dy + 1, 1);
      }
    }

    // 2. Plump 3D rounded green pouch belly (slightly turned in 3/4 iso)
    for (let dy = -20; dy <= 22; dy++) {
      const ny = dy / (21.5 * sy);
      if (Math.abs(ny) > 1.0) continue;
      const pear = 1.0 + 0.16 * ny;
      const hw = 22.8 * sx * Math.sqrt(Math.max(0, 1 - ny * ny)) * pear;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + ny * 0.65);
        let c = 3;
        if (lit > 0.35) c = 5;
        else if (lit > 0.05) c = 4;
        else if (lit < -0.35 || ny > 0.72) c = 2;
        if (ny < -0.55 && (Math.abs(dx) === 4 || Math.abs(dx) === 9)) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Curved 3D brown drawstring tie cord & knot tails wrapping around neck
    const neckY = Math.round(cy - 19 * sy);
    for (let dx = -9; dx <= 9; dx++) {
      const sag = Math.round((1 - (dx / 9) * (dx / 9)) * 2.2);
      setPx(cx + dx, neckY + sag, dx < 2 ? 7 : 6);
      setPx(cx + dx, neckY + sag + 1, 6);
      setPx(cx + dx, neckY + sag + 2, 1);
    }
    setPx(cx + 10, neckY + 1, 7); setPx(cx + 12, neckY + 2, 7);
    setPx(cx + 13, neckY + 3, 6); setPx(cx + 12, neckY + 5, 6);
    setPx(cx + 11, neckY + 1, 7); setPx(cx + 13, neckY + 1, 6);

    // 4. Raised 3D extruded golden coin medallion embossed on front face
    const coinX = cx - 1.0, coinY = cy + 3.0;
    const cR = 11.0;
    const sheenPos = t < 24 ? -22 + (t / 24) * 44 : -99;

    for (let d = 3; d >= 1; d--) {
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          if (Math.hypot(dx / 0.94, dy) <= cR) setPx(coinX + dx + d * 0.8, coinY + dy + d * 0.5, d > 1 ? 1 : 8);
        }
      }
    }
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 0.94, dy);
        if (d > cR + 1.0) continue;
        if (d > cR) { setPx(coinX + dx, coinY + dy, 1); continue; }
        const lit = -(dx * 0.5 + dy * 0.65) / cR;
        let c = 9;
        if (d > cR - 2.3) c = lit > 0.15 ? 10 : 8;
        else if (d > cR - 3.5) c = lit > 0.25 ? 8 : 10;
        else {
          const md = Math.abs(dx) + Math.abs(dy);
          c = lit > 0.2 ? 10 : 9;
          if (md <= 3.8 && md > 2.2) c = 8;
          else if (md <= 2.2) c = 10;
        }
        if (Math.abs((dx + dy * 0.7) - sheenPos) < 2.0) c = 11;
        setPx(coinX + dx, coinY + dy, c);
      }
    }

    // 1px dark forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapshop_iso;
},
function(){
const minimapboss_iso = (() => {
  // ミニマップ強敵印（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#260a0e", // 1 K crisp dark crimson-black outline
    "#7a1218", // 2 ring deep shadow
    "#ce2426", // 3 ring danger red
    "#ff6c5c", // 4 ring pulsing bright warning sheen
    "#300e14", // 5 dark burgundy interior
    "#4c161e", // 6 inner subtle glow
    "#a4aec4", // 7 bone shadow / wall
    "#e0e8f6", // 8 off-white bone
    "#ffffff", // 9 crisp white skull crown
    "#f83434", // 10 lit danger eye
    "#ffb286", // 11 hot bright eye glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.0;
    const pulse = 0.5 + 0.5 * Math.cos(phase * 2);
    const rx = 27.5 + pulse * 2.5;
    const ry = rx * 0.62;
    const depth = 9;
    const eyesLit = Math.cos(phase * 2) > -0.15;

    // 1. Extruded red warning cylinder wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          setPx(cx + dx, cy + z + dy, (z > depth - 2 || dx > rx * 0.25) ? 2 : 3);
        }
      }
    }

    // 2. Sculpted red warning top ring & dark recessed danger basin
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.5 + dy / ry * 0.7);
        let c = 5;
        if (d > 0.80) {
          if (pulse > 0.55) c = lit > -0.15 ? 4 : 3;
          else c = lit > 0.25 ? 4 : (lit < -0.35 ? 2 : 3);
        } else if (d > 0.74) {
          c = 1;
        } else {
          c = (eyesLit && d < 0.52) ? 6 : 5;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Standing sculpted 3D white horned skull rising proud above warning badge!
    const scy = cy - 9.0;
    // Curved white horns
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const hx = cx + side * (10.5 + u * 7.8 - u * u * 2.4);
        const hy = scy - 4.5 - u * 11.2;
        const hw = 3.3 * (1 - u * 0.78);
        const ri = Math.ceil(hw);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= hw * hw) setPx(hx + dx, hy + dy, dx * side > 0 ? 7 : 9);
          }
        }
      }
    }
    // Extruded rear skull bone thickness
    for (let d = 4; d >= 1; d--) {
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const inCran = Math.hypot(dx / 11.6, (dy + 3.0) / 10.5) <= 1.0;
          const inJaw = dy >= 5 && dy <= 13 && Math.abs(dx) <= 6;
          if (inCran || inJaw) setPx(cx + dx + d * 0.85, scy + dy + d * 0.5, d > 2 ? 1 : 7);
        }
      }
    }
    // Cranium dome
    for (let dy = -13; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.hypot(dx / 11.6, (dy + 3.0) / 10.5) > 1.0) continue;
        setPx(cx + dx, scy + dy, (dy < -5 && dx < 3) ? 9 : ((dx > 5 || dy > 2) ? 7 : 8));
      }
    }
    // Jaw & 3 teeth
    for (let dy = 6; dy <= 13; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dy >= 10 && (dx === -2 || dx === 2)) continue;
        setPx(cx + dx, scy + dy, dx > 2 ? 7 : 8);
      }
    }
    setPx(cx - 2, scy + 11, 5); setPx(cx - 2, scy + 12, 5); setPx(cx - 2, scy + 13, 5);
    setPx(cx + 2, scy + 11, 5); setPx(cx + 2, scy + 12, 5); setPx(cx + 2, scy + 13, 5);

    // 4. Deep dark eye sockets with red flashing eyes
    for (const side of [-1, 1]) {
      const ex = cx + side * 4.8;
      const ey = scy - 1.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx / 3.3, dy / 3.0) <= 1.0) setPx(ex + dx, ey + dy, 1);
        }
      }
      if (eyesLit) {
        setPx(ex, ey, 11);
        setPx(ex - 1, ey, 10); setPx(ex + 1, ey, 10);
        setPx(ex, ey - 1, 10); setPx(ex, ey + 1, 10);
      }
    }
    setPx(cx, scy + 2.5, 1); setPx(cx - 1, scy + 3.5, 1); setPx(cx + 1, scy + 3.5, 1);

    // 1px dark crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapboss_iso;
},
function(){
const deckcards_iso = (() => {
  // 手札デッキ（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162e", // 1 K crisp dark navy outline
    "#b0bcd4", // 2 card rim cool shadow / thickness
    "#eaf0fc", // 3 card rim clean white
    "#ffffff", // 4 card pure white highlight glow
    "#183a86", // 5 dark royal blue pattern field
    "#2a62ce", // 6 vivid blue back
    "#589ef4", // 7 sky-blue diamond geometric pattern
    "#ffd456", // 8 tiny gold center diamond accent
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function drawCard3D(cx, cy, ang, litBorder, depth) {
    const hw = 12.2, hh = 17.5;
    const c = Math.cos(-ang), s = Math.sin(-ang);
    mask.fill(0);
    for (let y = 5; y < S - 5; y++) {
      for (let x = 5; x < S - 5; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const qx = Math.abs(lx) - (hw - 2.2);
        const qy = Math.abs(ly) - (hh - 2.2);
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 2.2 <= 0) {
          mask[y * S + x] = 1;
        }
      }
    }
    // Stacked thick 3D card edge extrusion
    for (let d = depth; d >= 1; d--) {
      const ox = Math.round(d * 0.7), oy = Math.round(d * 0.85);
      for (let y = 5; y < S - 8; y++) {
        for (let x = 5; x < S - 8; x++) {
          if (mask[y * S + x]) {
            const ix = x + ox, iy = y + oy;
            if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = d > 1 ? 2 : 3;
          }
        }
      }
    }
    // Internal dark separation line between fanned overlapping cards
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
          if (grid[idx]) grid[idx] = 1;
        }
      }
    }
    for (let y = 5; y < S - 5; y++) {
      for (let x = 5; x < S - 5; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        let col;
        if (ax > hw - 2.5 || ay > hh - 2.5) col = litBorder ? 4 : (lx > 7 || ly > 12 ? 2 : 3);
        else if (ax > hw - 3.8 || ay > hh - 3.8) col = 5;
        else {
          const dCenter = Math.abs(lx) / 6.5 + Math.abs(ly) / 9.2;
          if (dCenter < 0.45) col = 8;
          else if (Math.abs(dCenter - 0.85) < 0.22) col = 7;
          else if (((Math.round(lx + 18) + Math.round(ly + 18)) % 4) === 0) col = 7;
          else if (dCenter < 1.35) col = 6;
          else col = 5;
        }
        grid[idx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.26) % 1;
    grid.fill(0);

    const slide = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) : 0;
    const lift = Math.round(slide * 10.0);
    const lit = slide > 0.35;

    // Three thick stacked fanned cards angled in 3/4 isometric perspective
    drawCard3D(24.0, 48.0, -0.34, false, 3);
    drawCard3D(53.0, 49.0, 0.34, false, 3);
    drawCard3D(38.5, 44.5 - lift, 0.02, lit, 4);

    if (slide > 0.72) {
      const gx = 27, gy = 26 - lift;
      grid[gy * S + gx] = 4;
      grid[(gy - 1) * S + gx] = 4; grid[(gy + 1) * S + gx] = 4;
      grid[gy * S + (gx - 1)] = 4; grid[gy * S + (gx + 1)] = 4;
    }

    // 1px dark navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deckcards_iso;
},
function(){
const equipslot_iso = (() => {
  // 装備スロット（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#101224", // 1 K crisp dark navy outline
    "#885012", // 2 frame bronze shadow / wall
    "#ce921e", // 3 frame antique gold
    "#fcce42", // 4 frame bright gold bevel
    "#fffcd6", // 5 rivet pure glint flash
    "#121c3e", // 6 deep dark recess
    "#1a2a58", // 7 slot mid navy
    "#3c5286", // 8 sword silhouette dim
    "#6280ba", // 9 sword silhouette mid
    "#92b2e4", // 10 sword silhouette lit peak
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function roundBoxDist(dx, dy, hw, hh, r) {
    const qx = Math.abs(dx) - (hw - r);
    const qy = Math.abs(dy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 37.5;
    const hw = 27.5, hh = 27.5;
    const squashY = 0.68; // steep readable 3/4 isometric socket tray
    const depth = 10;

    // 1. Extruded gold-trimmed socket frame wall dropping down
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(hh * squashY + 2); dy <= Math.ceil(hh * squashY + 2); dy++) {
        for (let dx = -hw - 2; dx <= hw + 2; dx++) {
          const d = roundBoxDist(dx, dy / squashY, hw, hh, 8.0);
          if (d > 0 || d < -3.0 || dy < -2) continue;
          let c = 3;
          if (z > depth - 2 || dx > hw * 0.4) c = 2;
          else if (dx < -hw * 0.4) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Top gold bevel frame & deep recessed navy floor
    for (let dy = -Math.ceil(hh * squashY + 2); dy <= Math.ceil(hh * squashY + 2); dy++) {
      for (let dx = -hw - 2; dx <= hw + 2; dx++) {
        const uy = dy / squashY;
        const d = roundBoxDist(dx, uy, hw, hh, 8.0);
        if (d > 0) continue;
        const lit = -(dx * 0.5 + uy * 0.7) / hw;
        let c = 6;
        if (d > -5.2) {
          if (d > -2.0 && lit > 0.25) c = 4;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > -6.8) {
          c = 1;
        } else {
          c = Math.hypot(dx, uy) < 17.5 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Soft pulsing pale sword silhouette mapped neatly onto the iso slot floor
    const silPulse = 0.5 + 0.5 * Math.sin(phase);
    const cSil = silPulse > 0.65 ? 10 : (silPulse > 0.3 ? 9 : 8);
    const cSilEdge = silPulse > 0.65 ? 9 : 8;
    const ox = -14.0, oy = 14.0;
    const dirX = 0.7071, dirY = -0.7071;
    const prpX = -0.7071, prpY = -0.7071;

    for (let a = 12; a <= 42; a += 0.5) {
      const shw = a > 33 ? 3.8 * Math.max(0, 1 - (a - 33) / 9.5) : 3.8;
      for (let p = -shw; p <= shw; p += 0.5) {
        const lx = ox + dirX * a + prpX * p;
        const ly = oy + dirY * a + prpY * p;
        setPx(cx + lx, cy + ly * squashY, Math.abs(p) < shw * 0.5 ? cSil : cSilEdge);
      }
    }
    for (let p = -8.0; p <= 8.0; p += 0.5) {
      for (let a = 9.0; a <= 12.0; a += 0.5) {
        const lx = ox + dirX * a + prpX * p;
        const ly = oy + dirY * a + prpY * p;
        setPx(cx + lx, cy + ly * squashY, cSil);
      }
    }
    for (let a = 2; a <= 9.0; a += 0.5) {
      for (let p = -2.0; p <= 2.0; p += 0.5) {
        const lx = ox + dirX * a + prpX * p;
        const ly = oy + dirY * a + prpY * p;
        setPx(cx + lx, cy + ly * squashY, cSilEdge);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.6) setPx(cx + ox + dx, cy + oy * squashY + dy * squashY, cSil);
      }
    }

    // 4. Four raised corner rivets gleaming clockwise one by one
    const rivets = [
      [-21, -21], [21, -21], [21, 21], [-21, 21],
    ];
    const activeCorner = Math.floor((t / N) * 4) % 4;
    for (let i = 0; i < 4; i++) {
      const rx = cx + rivets[i][0];
      const ry = cy + rivets[i][1] * squashY;
      const lit = i === activeCorner;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.4) continue;
          if (d > 1.7) setPx(rx + dx, ry + dy, lit ? 4 : 2);
          else setPx(rx + dx, ry + dy, lit ? 5 : (dx + dy < 0 ? 4 : 3));
        }
      }
    }

    // 1px dark navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equipslot_iso;
},
function(){
const levelupbadge_iso = (() => {
  // レベルアップ印（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#361e0a", // 1 K crisp dark bronze outline
    "#98560e", // 2 arrow/star deep amber shadow / wall
    "#e09e1c", // 3 rich gold body
    "#ffd63e", // 4 vivid bright gold
    "#fff494", // 5 pale lemon bevel
    "#fffff2", // 6 dazzling pure white gleam
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawStar3D(cx, cy, rOut, rIn, twinkle) {
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      const r = (k % 2 === 0 ? rOut : rIn) * (0.75 + 0.35 * twinkle);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rm = Math.ceil(rOut * 1.2 + 3);
    for (let d = 2; d >= 1; d--) {
      for (let dy = -rm; dy <= rm; dy++) {
        for (let dx = -rm; dx <= rm; dx++) {
          if (insidePoly(cx + dx - d * 0.7, cy + dy - d * 0.7, pts)) setPx(cx + dx, cy + dy, 2);
        }
      }
    }
    for (let dy = -rm; dy <= rm; dy++) {
      for (let dx = -rm; dx <= rm; dx++) {
        if (!insidePoly(cx + dx, cy + dy, pts)) continue;
        const d = Math.hypot(dx, dy);
        let c = 4;
        if (d < rIn * 0.7 || twinkle > 0.65) c = 6;
        else if (dx + dy < 0) c = 5;
        else if (dy > 2) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 37.5;
    const boost = Math.pow(Math.max(0, Math.sin(phase)), 1.6);
    const tipY = Math.round(14 - boost * 4.5);
    const headBaseY = Math.round(35 - boost * 3.5);
    const shaftBot = 63;
    const halfHead = 19.0;
    const halfShaft = 9.2;
    const sheenY = shaftBot - ((t / N) * 48);

    // 1. Thick extruded 3D golden side wall behind upward arrow
    for (let d = 6; d >= 1; d--) {
      const ox = d * 0.9, oy = d * 0.65;
      for (let y = tipY; y <= headBaseY; y++) {
        const u = (y - tipY) / Math.max(1, headBaseY - tipY);
        const hw = halfHead * u;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          setPx(x + ox, y + oy, d > 3 ? 2 : 3);
        }
      }
      for (let y = headBaseY + 1; y <= shaftBot; y++) {
        for (let x = Math.ceil(cx - halfShaft); x <= Math.floor(cx + halfShaft); x++) {
          setPx(x + ox, y + oy, d > 3 ? 2 : 3);
        }
      }
    }

    // 2. Sculpted front arrow head + shaft
    for (let y = tipY; y <= headBaseY; y++) {
      const u = (y - tipY) / Math.max(1, headBaseY - tipY);
      const hw = halfHead * u;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 4;
        if (nx > 0.32 || y === headBaseY) c = 2;
        else if (nx > 0.04) c = 3;
        else if (nx < -0.3) c = 5;
        if (boost > 0.45 && (nx < 0.25 || u < 0.45)) c = 6;
        setPx(x, y, c);
      }
    }
    for (let y = headBaseY + 1; y <= shaftBot; y++) {
      for (let x = Math.ceil(cx - halfShaft); x <= Math.floor(cx + halfShaft); x++) {
        const nx = (x - cx) / halfShaft;
        let c = 4;
        if (nx > 0.35 || y >= shaftBot - 1) c = 2;
        else if (nx > 0.06) c = 3;
        else if (nx < -0.45) c = 5;
        if (Math.abs(y - sheenY) < 5.0 && nx < 0.45) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Two flanking 3D stars alternating twinkle left <-> right
    const twL = Math.max(0, Math.sin(phase * 2));
    const twR = Math.max(0, Math.sin(phase * 2 + Math.PI));
    drawStar3D(15.5, 49.0, 7.2, 3.0, twL);
    drawStar3D(61.5, 41.0, 7.2, 3.0, twR);

    // 1px dark bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return levelupbadge_iso;
},
function(){
const questcomplete_iso = (() => {
  // クエスト達成印（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e2a18", // 1 K crisp dark forest outline
    "#124e26", // 2 banner deep shadow edge / wall
    "#22923e", // 3 banner rich emerald mid
    "#4cce5e", // 4 banner bright green bevel
    "#a4f4a6", // 5 banner dazzling glow sheen
    "#98560e", // 6 check bronze shadow / wall
    "#e2a21c", // 7 check antique gold
    "#ffde48", // 8 check bright vivid gold
    "#ffffee", // 9 pure white flash glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 17.5 + v * 72;
    if (v < 0.56) return 23.0;
    const u = (v - 0.56) / 0.44;
    return 23.0 * Math.pow(Math.max(0, 1 - u), 0.72);
  }

  function drawCheckStroke3D(progress) {
    const p0 = [21.5, 37.5], p1 = [34.0, 50.0], p2 = [54.5, 25.0];
    const len1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const len2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const total = len1 + len2;
    const drawn = progress * total;
    const thick = 4.2;

    const pts = [];
    for (let i = 0; i <= 88; i++) {
      const d = (i / 88) * total;
      if (d > drawn) break;
      let px, py;
      if (d <= len1) {
        const u = d / len1;
        px = p0[0] + (p1[0] - p0[0]) * u;
        py = p0[1] + (p1[1] - p0[1]) * u;
      } else {
        const u = (d - len1) / len2;
        px = p1[0] + (p2[0] - p1[0]) * u;
        py = p1[1] + (p2[1] - p1[1]) * u;
      }
      // Match shield face gentle 3/4 iso shear
      pts.push([px, py + (px - 37.5) * 0.14]);
    }
    if (!pts.length) return;

    // 1. Extruded golden check wall & crisp dark outline
    for (const [px, py] of pts) {
      for (let dy = -6; dy <= 8; dy++) {
        for (let dx = -6; dx <= 8; dx++) {
          const dist = Math.hypot(dx - 2, dy - 2);
          if (dist <= thick + 1.0 && dist > thick - 0.5) setPx(px + dx, py + dy, 1);
          else if (dist <= thick - 0.5) setPx(px + dx, py + dy, 6);
        }
      }
    }
    for (const [px, py] of pts) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist <= thick + 1.2 && dist > thick - 0.1) setPx(px + dx, py + dy, 1);
        }
      }
    }
    for (const [px, py] of pts) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > thick) continue;
          let c = 8;
          if (dy > 1.4 || dx > 1.8) c = 6;
          else if (dy > 0.2) c = 7;
          else if (dy < -1.5) c = 9;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;
    grid.fill(0);

    const cx = 37.5;
    const topY = 12;
    const shH = 54;

    let progress, shieldFlash;
    if (u < 0.42) {
      progress = Math.min(1, u / 0.36);
      shieldFlash = 0;
    } else if (u < 0.72) {
      progress = 1.0;
      shieldFlash = Math.sin(((u - 0.42) / 0.30) * Math.PI);
    } else {
      progress = 1.0;
      shieldFlash = 0;
    }

    // 1. Thick extruded 3D green shield-ribbon banner wall
    for (let d = 6; d >= 1; d--) {
      const ox = d * 0.9, oy = d * 0.52;
      for (let y = topY; y <= topY + shH; y++) {
        const v = (y - topY) / shH;
        const hw = shieldHalfWidth(v);
        if (hw < 0.3) continue;
        for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
          setPx(cx + lx * 0.92 + ox, y + lx * 0.14 + oy, d > 2 ? 2 : 3);
        }
      }
    }

    // 2. Sculpted front shield face with thin inner gold trim
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
        const ad = Math.abs(lx);
        const rim = ad > hw - 4.0 || v < 0.085 || v > 0.90;
        let c = 3;
        if (rim) {
          c = (lx < 0 && v < 0.65) ? 4 : (lx > hw * 0.3 || v > 0.65 ? 2 : 3);
          if (shieldFlash > 0.4) c = 5;
        } else if (ad > hw - 5.4 || Math.abs(v - 0.095) < 0.025) {
          c = 7;
        } else {
          c = lx < 0 ? (shieldFlash > 0.35 ? 5 : 4) : (shieldFlash > 0.65 ? 4 : 3);
          if (v < 0.22 && lx < 7) c = shieldFlash > 0.3 ? 9 : 5;
        }
        setPx(cx + lx * 0.92, y + lx * 0.14, c);
      }
    }

    // 3. Thick raised 3D golden checkmark drawn left -> right
    drawCheckStroke3D(progress);

    // 4. White sparkle flash above upper-right tip when complete
    if (shieldFlash > 0.35) {
      const gx = 55, gy = 22;
      setPx(gx, gy, 9);
      setPx(gx - 1, gy, 8); setPx(gx + 1, gy, 8);
      setPx(gx, gy - 1, 8); setPx(gx, gy + 1, 8);
    }

    // 1px dark forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return questcomplete_iso;
}
]);
