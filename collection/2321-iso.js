window.pixelBatch("2321-iso",[
function(){
const terminalrun_iso = (() => {
  // コマンド実行（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c0e1c", // 1 dark outline
    "#161c36", // 2 casing deep wall
    "#242e52", // 3 casing mid navy
    "#405080", // 4 casing top bevel
    "#6a80b2", // 5 casing corner glint
    "#163e98", // 6 header shadow
    "#2472e0", // 7 header mid
    "#52b2ff", // 8 header bright sheen
    "#0a0e1c", // 9 inner top shadow
    "#10162c", // 10 screen bg
    "#106230", // 11 tri shadow
    "#22ba56", // 12 tri mid green
    "#6af68c", // 13 tri bright green
    "#e2ffe4", // 14 tri blink flash
    "#187ec6", // 15 bar shadow
    "#4cd4ff", // 16 bar vivid cyan
    "#c0f6ff", // 17 bar top sheen
    "#1a2442", // 18 bar track empty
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function map(lx, ly, d) {
    return [37.0 + lx * 0.90 + d * 0.92, 38.5 + ly + lx * 0.15 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 24) % N) / N;
    grid.fill(0);

    const x0 = -28, y0 = -23, x1 = 28, y1 = 23;

    // 1. Thick extruded dark-navy console wall
    for (let d = 8; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }

    // 2. Front beveled frame + blue header + recessed black screen
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 1) c = 4;
        if (ly === y0 + 1 && lx >= -22 && lx <= 20) c = 5;
        if (ly >= y1 - 3) c = 2;
        if (ly === y1 - 4 && lx >= -23 && lx <= 23) c = 4;

        // Inner header & screen
        if (ly >= -19 && ly <= -14 && inRR(lx, ly, -24, -19, 24, 17, 3)) {
          c = ly <= -18 ? 8 : (ly === -14 ? 6 : 7);
        } else if (ly === -13 && lx >= -24 && lx <= 24) {
          c = 1;
        } else if (ly >= -12 && ly <= 17 && inRR(lx, ly, -24, -19, 24, 17, 3)) {
          c = (ly <= -11 || lx <= -23) ? 9 : 10;
        }
        setPx(px, py, c);
      }
    }

    // 3. Green play triangle (blinks once early)
    const blink = p >= 0.04 && p <= 0.16;
    for (let dy = -7; dy <= 7; dy++) {
      const len = Math.round((7 - Math.abs(dy)) * 1.65);
      for (let dx = 0; dx <= len; dx++) {
        let c = 12;
        if (blink) c = Math.abs(dy) <= 3 && dx <= len - 3 ? 14 : 13;
        else if (dy < -1) c = 13;
        else if (dy > 3) c = 11;
        if (dx === 0 && dy < 2) c = 13;
        const [px, py] = map(-18 + dx, -2 + dy, -0.6);
        setPx(px, py, c);
      }
    }

    // Minimalist command line bars beside play triangle (no text)
    for (let lx = 0; lx <= 16; lx++) {
      let [px, py] = map(lx, -5, 0);
      setPx(px, py, 4); setPx(px, py + 1, 3);
    }
    for (let lx = 0; lx <= 10; lx++) {
      let [px, py] = map(lx, 0, 0);
      setPx(px, py, 3); setPx(px, py + 1, 2);
    }

    // 4. Bottom cyan progress bar track & animated fill
    let prog;
    if (p < 0.14) prog = 0.05;
    else if (p < 0.72) prog = 0.05 + 0.95 * ((p - 0.14) / 0.58);
    else if (p < 0.86) prog = 1.0;
    else prog = Math.max(0.05, 1.0 - (p - 0.86) / 0.14);

    const bx0 = -19, bx1 = 19, by0 = 9, by1 = 13;
    const fillX1 = Math.min(bx1, bx0 + Math.round((bx1 - bx0) * prog));
    for (let ly = by0; ly <= by1; ly++) {
      for (let lx = bx0; lx <= bx1; lx++) {
        if (!inRR(lx, ly, bx0, by0, bx1, by1, 2)) continue;
        let c = 18;
        if (lx <= fillX1) {
          c = ly === by0 ? 17 : (ly === by1 ? 15 : 16);
          if (lx >= fillX1 - 2 && prog < 0.99) c = 17;
        }
        const [px, py] = map(lx, ly, 0);
        setPx(px, py, c);
      }
    }

    // 1px dark outline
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
return terminalrun_iso;
},
function(){
const containerbox_iso = (() => {
  // コンテナ箱（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e182e", // 1 dark outline
    "#165ca6", // 2 right shaded door base
    "#104480", // 3 deep groove / frame shadow
    "#2c98e0", // 4 front-left mid sky-cyan
    "#1c76c0", // 5 front groove shadow
    "#62ceff", // 6 top face / bright ridge
    "#b0eeff", // 7 top bevel specular
    "#204a7e", // 8 corner casting shadow
    "#88aed4", // 9 corner casting highlight
    "#125630", // 10 lamp off dark green
    "#44ec7c", // 11 lamp lit bright green
    "#e8ffec", // 12 lamp flash core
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Classic 2:1 isometric shipping container (u along length, v along width, z up)
  function iso(u, v, z, bob) {
    return [41.0 + u * 0.90 - v * 0.86, 51.0 + u * 0.45 + v * 0.43 - z - bob];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uAng = (t / N) * Math.PI * 2;
    const bob = Math.sin(uAng) * 2.2;
    const ledOn = (t <= 5) || (t >= 10 && t <= 15);
    grid.fill(0);

    const uMin = -23, uMax = 23;
    const vMin = -12, vMax = 12;
    const h = 25;

    // 1. Front-left corrugated wall (v = vMax)
    for (let z = 0; z <= h; z += 0.7) {
      for (let u = uMin; u <= uMax; u += 0.65) {
        const [px, py] = iso(u, vMax, z, bob);
        const frameEdge = u < uMin + 2.5 || u > uMax - 2.5 || z < 2.5 || z > h - 2.5;
        let c = 4;
        if (frameEdge) {
          c = z > h - 2.5 ? 7 : (z < 2.5 ? 3 : (u < uMin + 2.5 ? 6 : 8));
        } else {
          const rib = Math.floor(u - uMin) % 5;
          c = rib === 0 || rib === 4 ? 5 : (rib === 1 ? 6 : 4);
        }
        const corner = (u < uMin + 3.5 || u > uMax - 3.5) && (z < 3.5 || z > h - 3.5);
        if (corner) c = z > h - 3.5 ? 9 : 8;
        setPx(px, py, c);
      }
    }

    // 2. Right shaded double-door wall (u = uMax)
    for (let z = 0; z <= h; z += 0.7) {
      for (let v = vMin; v <= vMax; v += 0.65) {
        const [px, py] = iso(uMax, v, z, bob);
        const border = v < vMin + 2.2 || v > vMax - 2.2 || z < 2.4 || z > h - 2.4;
        let c = 2;
        if (border) c = 3;
        else if (Math.abs(v) < 0.8) c = 1;
        else if (Math.abs(v + 4.5) < 0.9 || Math.abs(v - 4.5) < 0.9) c = 9;
        const corner = (v < vMin + 3.5 || v > vMax - 3.5) && (z < 3.5 || z > h - 3.5);
        if (corner) c = z > h - 3.5 ? 9 : 8;
        setPx(px, py, c);
      }
    }

    // 3. Top roof face with crisp corrugated ribs (z = h)
    for (let v = vMin; v <= vMax; v += 0.65) {
      for (let u = uMin; u <= uMax; u += 0.65) {
        const [px, py] = iso(u, v, h, bob);
        const rib = Math.floor(u - uMin) % 5;
        let c = (rib === 1 || rib === 2) ? 7 : 6;
        if (u < uMin + 1.5 || v < vMin + 1.5) c = 7;
        if (u > uMax - 1.5 || v > vMax - 1.5) c = 4;
        setPx(px, py, c);
      }
    }

    // Crisp vertical/ridge internal seam lines
    for (let z = 0; z <= h; z += 0.8) {
      const [px, py] = iso(uMax, vMax, z, bob);
      setPx(px, py, 1);
    }
    for (let u = uMin; u <= uMax; u += 0.8) {
      const [px, py] = iso(u, vMax, h, bob);
      setPx(px, py, 1);
    }
    for (let v = vMin; v <= vMax; v += 0.8) {
      const [px, py] = iso(uMax, v, h, bob);
      setPx(px, py, 1);
    }

    // 4. Small green operating status LED lamp on front-right upper corner casting
    const [lx, ly] = iso(uMax - 5.0, vMax, h - 4.5, bob);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > 2.3) continue;
        let c = ledOn ? 11 : 10;
        if (ledOn && Math.hypot(dx, dy) < 1.1) c = 12;
        setPx(lx + dx, ly + dy, c);
      }
    }
    if (ledOn) {
      setPx(lx, ly - 3, 12);
      setPx(lx + 3, ly, 11);
    }

    // 1px dark outline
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
return containerbox_iso;
},
function(){
const deployrocket_iso = (() => {
  // 本番デプロイ（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162e", // 1 dark outline
    "#889ec6", // 2 cloud deep shade
    "#c4d4ec", // 3 cloud mid shade
    "#f0f6ff", // 4 cloud bright white
    "#ffffff", // 5 pure white highlight
    "#143892", // 6 rocket blue shadow
    "#2472e0", // 7 rocket vivid blue
    "#52b4ff", // 8 rocket bright bevel
    "#b0e8ff", // 9 porthole cyan / specular
    "#445270", // 10 nozzle dark metal
    "#94a6c4", // 11 collar bright metal
    "#e05218", // 12 outer orange flame
    "#ffa624", // 13 mid orange-gold flame
    "#ffee6c", // 14 inner yellow core
    "#ce3438", // 15 fin red mid
    "#f66860", // 16 fin red bright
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric rocket ascending from a 3D ring-puff cloud pedestal
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const lift = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 6.0);
    const flicker = Math.sin(u * 6) > 0 ? 1 : 0;
    const cx = 39.5;
    const nozY = 46 - lift;

    // 1. Back cloud puffs (3/4 isometric ring)
    const backPuffs = [[25, 56, 8.8], [54, 56, 8.8], [39.5, 52, 10.2]];
    for (const [px, py, pr] of backPuffs) {
      for (let dy = -Math.ceil(pr); dy <= Math.ceil(pr); dy++) {
        for (let dx = -Math.ceil(pr); dx <= Math.ceil(pr); dx++) {
          const d = Math.hypot(dx, dy) / pr;
          if (d > 1.0) continue;
          const lit = -(dx * 0.35 + dy * 0.78) / pr;
          setPx(px + dx, py + dy, lit > 0.3 ? 5 : (lit < -0.35 ? 2 : 3));
        }
      }
    }

    // 2. Exhaust flame jetting onto cloud pedestal
    const fLen = 10 + flicker * 3 + Math.round(lift * 0.45);
    for (let dy = 0; dy <= fLen; dy++) {
      const py = nozY + dy;
      if (py >= 62) continue;
      const frac = dy / fLen;
      const hw = (1 - frac) * 5.6 + (frac < 0.25 ? 1.2 : 0);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const ad = Math.abs(x - cx) / Math.max(0.5, hw);
        let c = 12;
        if (frac < 0.55 && ad < 0.48) c = 14;
        else if (frac < 0.78 && ad < 0.78) c = 13;
        setPx(x, py, c);
      }
    }

    // 3. Nozzle bell (3D elliptical bottom rim)
    for (let y = nozY - 4; y <= nozY; y++) {
      const rx = 5.0 + (y - (nozY - 4)) * 0.55;
      const ry = rx * 0.42;
      for (let dx = -rx; dx <= rx; dx += 0.65) {
        const [ox] = [cx + dx];
        const edgeY = y + Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)) * ry;
        setPx(ox, edgeY, dx < 0 ? 11 : 10);
      }
    }

    // 4. Three angled 3D red fins (left, right, and center-front foreshortened!)
    for (let dy = 0; dy <= 12; dy++) {
      const y = 32 - lift + dy;
      const ext = Math.min(8.5, dy * 0.78);
      for (let d = 1; d <= ext; d++) {
        setPx(cx - 9.0 - d + 2, y + d * 0.25, dy < 5 ? 16 : 15);
        setPx(cx + 9.0 + d - 2, y + d * 0.25, dy > 6 ? 1 : 15);
      }
    }

    // 5. Sleek cylindrical blue rocket body seen from slight high 3/4 iso view
    const topY = 14 - lift;
    for (let y = topY; y <= nozY - 3; y++) {
      const dy = y - topY;
      let rx;
      if (dy < 13) rx = 10.6 * Math.pow(Math.max(0.06, dy / 13), 0.60);
      else rx = 10.6 - Math.max(0, dy - 21) * 0.35;
      const ry = rx * 0.36;
      for (let dx = -rx; dx <= rx; dx += 0.6) {
        const nx = dx / Math.max(1, rx);
        const curveY = y + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        let c = 7;
        if (dy < 5.5) c = nx < 0.12 ? 16 : 15;
        else if (nx < -0.45) c = 8;
        else if (nx > 0.45) c = 6;
        if (dy >= 5.5 && dy <= 19 && nx > -0.6 && nx < -0.25) c = 9;
        setPx(cx + dx, curveY, c);
      }
    }

    // Center-front fin overlapping lower fuselage curve
    for (let dy = 0; dy <= 11; dy++) {
      const y = 35 - lift + dy;
      const hw = dy < 3 ? 1.5 : 2.1;
      for (let dx = -hw; dx <= hw; dx += 0.65) {
        setPx(cx + dx, y, dx < 0 ? 16 : 15);
      }
    }

    // Round silver-rimmed cyan porthole facing down-right slightly
    const phY = 29 - lift, phX = cx + 1.0;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 5.1);
        if (d > 1.0) continue;
        let c = 11;
        if (d < 0.66) c = dx < -0.5 && dy < -0.5 ? 5 : (dy > 1.2 ? 7 : 9);
        else if (dx > 1.5 && dy > 1.5) c = 10;
        setPx(phX + dx, phY + dy, c);
      }
    }

    // 6. Front fluffy white isometric cloud pedestal puffs
    const frontPuffs = [
      [19, 60, 8.2], [29, 59, 9.6], [42, 60, 9.8], [52, 59, 9.2], [60, 61, 7.8], [35, 62, 9.2],
    ];
    for (let y = 51; y <= 69; y++) {
      for (let x = 10; x <= 70; x++) {
        let hit = false, maxLit = -9;
        for (const [px, py, pr] of frontPuffs) {
          const d = Math.hypot(x - px, y - py) / pr;
          if (d <= 1.0) {
            hit = true;
            const lit = -((x - px) * 0.35 + (y - py) * 0.78) / pr;
            if (lit > maxLit) maxLit = lit;
          }
        }
        if (!hit && y >= 59 && y <= 66 && x >= 19 && x <= 59) {
          hit = true; maxLit = -0.6;
        }
        if (!hit) continue;
        let c = 4;
        if (y >= 65) c = 2;
        else if (y >= 62 || maxLit < -0.25) c = 3;
        else if (maxLit > 0.35) c = 5;
        setPx(x, y, c);
      }
    }

    // 1px dark outline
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
return deployrocket_iso;
},
function(){
const dbsync_iso = (() => {
  // データベース同期（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162e", // 1 dark outline
    "#143890", // 2 blue deep wall
    "#2270dc", // 3 blue rich mid
    "#4eaeff", // 4 blue bright bevel
    "#a8e4ff", // 5 blue specular / flash
    "#0e522e", // 6 green shadow
    "#1ca652", // 7 green mid
    "#52e876", // 8 green bright
    "#ceffd6", // 9 green flash glint
    "#ffffff", // 10 pure white highlight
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function drawIsoCylinder(cx, yTop, rx, ry, h, glow) {
    const yBot = yTop + h;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        if (y > yBot + arc) continue;
        let c = 3;
        if (dx < -0.45) c = glow > 0.3 ? 5 : 4;
        else if (dx > 0.42) c = 2;
        if (glow > 0.55 && Math.abs(dx + 0.2) < 0.38) c = 10;
        const midY = yTop + h * 0.5;
        const dMid = (y - midY) - arc;
        if (Math.abs(dMid) < 0.95) c = 1;
        else if (dMid >= 0.95 && dMid < 2.3) c = glow > 0.3 ? 5 : 4;
        setPx(x, y, c);
      }
    }
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yBot) / ry;
        if (dx * dx + dy * dy <= 1.0) setPx(x, y, dx < -0.35 ? (glow > 0.3 ? 5 : 4) : (dx > 0.4 ? 2 : 3));
      }
    }
    for (let y = Math.floor(yTop - ry); y <= Math.ceil(yTop + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.86) setPx(x, y, 1);
        else setPx(x, y, glow > 0.45 ? 10 : (dx < 0 && dy < 0 ? 5 : 4));
      }
    }
  }

  function drawArcArrow(isTop, phase) {
    const cx = 39.5, cy = isTop ? 21 : 59;
    const rx = 20.0, ry = 9.0;
    const base = isTop ? 6 : 2;
    const steps = 60;
    for (let d = 3; d >= 0; d--) {
      for (let i = 0; i <= 42; i++) {
        const s = i / steps;
        const ang = isTop ? (Math.PI * 1.15 + s * Math.PI * 0.85) : (Math.PI * 0.15 + s * Math.PI * 0.85);
        const px = cx + Math.cos(ang) * rx;
        const py = cy + Math.sin(ang) * ry + d * 0.85;
        const du = Math.min(Math.abs(s - phase), 1 - Math.abs(s - phase));
        const gleam = d === 0 && du < 0.16;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) > 2.2) continue;
            let c = d > 0 ? base : (dy < 0 ? base + 2 : (dy > 1 ? base : base + 1));
            if (gleam) c = du < 0.08 ? 10 : base + 3;
            setPx(px + dx, py + dy, c);
          }
        }
      }
      // Crisp pointed triangular arrowhead directed right (top) or left (bottom)
      const dir = isTop ? 1 : -1;
      const tipX = isTop ? cx + 16 : cx - 16;
      const tipY = (isTop ? cy - 5.5 : cy + 5.5) + d * 0.85;
      for (let al = 0; al <= 8; al++) {
        const hw = Math.round(al * 0.72);
        for (let dy = -hw; dy <= hw; dy++) {
          setPx(tipX - dir * al, tipY + dy, d > 0 ? base : (dy < -1 ? base + 2 : (dy > 2 ? base : base + 1)));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    const leftGlow = Math.pow(Math.max(0, Math.sin(p * Math.PI * 2 + 0.5)), 2);
    const rightGlow = Math.pow(Math.max(0, -Math.sin(p * Math.PI * 2 + 0.5)), 2);

    drawIsoCylinder(20, 26, 12.6, 5.2, 24, leftGlow);
    drawIsoCylinder(59, 32, 12.6, 5.2, 24, rightGlow);

    drawArcArrow(true, (p + 0.2) % 1);
    drawArcArrow(false, (p + 0.7) % 1);

    // 1px dark outline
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
return dbsync_iso;
},
function(){
const cachebolt_iso = (() => {
  // キャッシュ高速化（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c142a", // 1 dark outline
    "#143890", // 2 blue deep wall
    "#2272de", // 3 blue rich mid
    "#50b2ff", // 4 blue bright bevel
    "#a8e8ff", // 5 cyan racing rim sheen
    "#a25c0c", // 6 amber-bronze wall shadow
    "#eaa618", // 7 rich gold mid
    "#ffe048", // 8 vivid yellow-gold
    "#ffffec", // 9 pure white-gold flash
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const boltPts = [
    [49, 20], [63, 20], [52, 40], [67, 40], [39, 68], [48, 47], [36, 47]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const f1 = t <= 6 ? Math.sin((t / 6) * Math.PI) : 0;
    const f2 = t >= 18 && t <= 24 ? Math.sin(((t - 18) / 6) * Math.PI) : 0;
    const flash = Math.max(f1, f2);
    const sheenY = 14 + ((t * 2.4) % 58);

    grid.fill(0);
    const cx = 31.0, rx = 20.5, ry = 8.4;
    const yTop = 19, yBot = 56;

    // 1. Thick 3-tier isometric blue data cylinder
    for (let y = yTop; y <= yBot; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        let c = 3;
        if (dx < -0.45) c = 4;
        else if (dx > 0.45) c = 2;
        if (Math.abs(y - sheenY) < 4.5 && dx < 0.22) c = dx < -0.35 ? 9 : 5;
        for (const ty of [31, 44]) {
          const dT = (y - ty) - arc;
          if (Math.abs(dT) < 0.95) c = 1;
          else if (dT >= 0.95 && dT < 2.3) c = Math.max(c, 4);
        }
        setPx(x, y, c);
      }
    }
    // Lower rounded cap skirt
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yBot) / ry;
        if (dx * dx + dy * dy <= 1.0) setPx(x, y, dx < -0.3 ? 4 : (dx > 0.4 ? 2 : 3));
      }
    }
    // Top ellipse disc cap
    for (let y = Math.floor(yTop - ry); y <= Math.ceil(yTop + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.88) setPx(x, y, 1);
        else setPx(x, y, dx < 0 && dy < 0.1 ? 5 : 4);
      }
    }

    // 2. Extruded 3D golden lightning bolt hovering front-right of cylinder
    for (let d = 5; d >= 1; d--) {
      for (let y = 19; y <= 69; y++) {
        for (let x = 35; x <= 68; x++) {
          if (!inPoly(x, y, boltPts)) continue;
          setPx(x + d * 0.85, y + d * 0.48, d > 2 ? 6 : 7);
        }
      }
    }
    for (let y = 19; y <= 69; y++) {
      for (let x = 35; x <= 68; x++) {
        if (!inPoly(x, y, boltPts)) continue;
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          if (!inPoly(x + ox, y + oy, boltPts)) {
            const ni = (y + oy) * S + (x + ox);
            if (grid[ni] >= 2 && grid[ni] <= 5) setPx(x + ox, y + oy, 1);
          }
        }
        let c = 8;
        if (flash > 0.55 && x >= 44 && x <= 58 && y >= 27 && y <= 52) c = 9;
        else if (flash > 0.25 && y < 38 && x < 55) c = 9;
        else if (y > 53 || x > 60) c = 6;
        else if (y > 44) c = 7;
        else if (y < 26 && x < 53) c = 9;
        setPx(x, y, c);
      }
    }

    // 1px dark outline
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
return cachebolt_iso;
},
function(){
const buildpipeline_iso = (() => {
  // ビルド工程（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162a", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2476e4", // 3 blue mid
    "#52b6ff", // 4 blue bright bevel
    "#105630", // 5 green deep wall
    "#1ea852", // 6 green mid
    "#54ea78", // 7 green bright bevel
    "#c2ffce", // 8 green flash glint
    "#44587e", // 9 pipe unlit slate
    "#7aeaa2", // 10 pipe active mint
    "#ffffff", // 11 pure white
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Slightly flatter face-on iso view so checkmarks on top of green pucks read unmistakably!
  function iso(u, v, z) {
    return [39.5 + u * 0.94 - v * 0.24, 45.0 + u * 0.24 + v * 0.72 - z];
  }

  function drawStagePuck(cu, cv, done, flash) {
    const rad = 10.6, h = 9.0;
    const base = done ? 5 : 2;
    for (let z = 0; z < h; z++) {
      for (let dv = -rad; dv <= rad; dv += 0.72) {
        for (let du = -rad; du <= rad; du += 0.72) {
          if (Math.hypot(du, dv) > rad) continue;
          const [px, py] = iso(cu + du, cv + dv, z);
          setPx(px, py, (du < -rad * 0.25 && z > 1) ? base + 1 : base);
        }
      }
    }
    for (let dv = -rad; dv <= rad; dv += 0.58) {
      for (let du = -rad; du <= rad; du += 0.58) {
        const d = Math.hypot(du, dv) / rad;
        if (d > 1.0) continue;
        const [px, py] = iso(cu + du, cv + dv, h);
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = base + 1;
        if (d > 0.80 && dv > 0.2) c = base;
        else if (lit > 0.42) c = done && flash > 0.4 ? 8 : base + 2;
        else if (lit < -0.35) c = base;
        setPx(px, py, c);
      }
    }
    const [cx, cy] = iso(cu, cv, h + 0.5);
    if (done) {
      // Bold crisp 2px screen-space white checkmark centered on top face (with dark backing)
      const pts = [
        [-4, 0], [-3, 1], [-2, 2], [-1, 3],
        [0, 2], [1, 1], [2, 0], [3, -1], [4, -2], [5, -3]
      ];
      for (const [ox, oy] of pts) {
        setPx(cx + ox, cy + oy + 1, 1);
        setPx(cx + ox, cy + oy - 1, 11);
        setPx(cx + ox, cy + oy, 11);
        setPx(cx + ox + 1, cy + oy, 11);
      }
    } else {
      setPx(cx - 2, cy - 2, 11); setPx(cx - 1, cy - 1, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const us = [-22, 0, 22];
    const doneCount = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.56 ? 2 : p < 0.88 ? 3 : 0;

    for (let seg = 0; seg < 2; seg++) {
      const lit = doneCount > seg + 1 || (doneCount === seg + 1 && p > 0.22 + seg * 0.2);
      for (let z = 1; z <= 5; z++) {
        for (let v = -2.8; v <= 2.8; v += 0.75) {
          for (let u = us[seg] + 8.5; u <= us[seg + 1] - 8.5; u += 0.75) {
            const [px, py] = iso(u, v, z);
            setPx(px, py, lit ? (z === 5 ? 10 : 5) : (z === 5 ? 4 : 9));
          }
        }
      }
    }

    const flashIdx = (p >= 0.16 && p < 0.28) ? 0 : (p >= 0.36 && p < 0.48) ? 1 : (p >= 0.56 && p < 0.68) ? 2 : -1;
    for (let i = 0; i < 3; i++) drawStagePuck(us[i], 0, i < doneCount, flashIdx === i ? 1 : 0);

    if (flashIdx >= 0) {
      const [fx, fy] = iso(us[flashIdx], 0, 18);
      setPx(fx, fy, 11); setPx(fx - 8, fy + 2, 8); setPx(fx + 8, fy + 2, 8);
    }

    // 1px dark outline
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
return buildpipeline_iso;
},
function(){
const logstream_iso = (() => {
  // ログ出力（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c1020", // 1 dark outline
    "#161c38", // 2 frame deep wall
    "#263058", // 3 frame mid navy
    "#445488", // 4 frame top bevel
    "#6c82b8", // 5 frame glint
    "#0c1224", // 6 screen deep shadow
    "#121a34", // 7 screen bg
    "#1884ce", // 8 cyan shadow
    "#4cd4ff", // 9 cyan bright
    "#bcf6ff", // 10 cyan top sheen
    "#127e42", // 11 green shadow
    "#40e076", // 12 green bright
    "#baffcc", // 13 green top sheen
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function map(lx, ly, d) {
    return [36.5 + lx * 0.90 + d * 0.92, 37.5 + ly + lx * 0.16 + d * 0.56];
  }

  const barSpecs = [
    { w: 22, g: false },
    { w: 15, g: true },
    { w: 26, g: false },
    { w: 18, g: true },
    { w: 24, g: false },
    { w: 14, g: true },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const x0 = -21, y0 = -27, x1 = 21, y1 = 27;
    // 1. Extruded dark-navy housing wall
    for (let d = 8; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 7)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }

    // 2. Front frame & dark recessed screen
    const ix0 = -16, iy0 = -21, ix1 = 16, iy1 = 21;
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 7)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 1) c = 4;
        if (ly === y0 + 1 && lx >= x0 + 6 && lx <= x1 - 8) c = 5;
        if (lx <= x0 + 1) c = 4;
        if (ly >= y1 - 3) c = 2;
        if (ly === y1 - 4 && lx >= x0 + 6 && lx <= x1 - 6) c = 4;
        if (inRR(lx, ly, ix0, iy0, ix1, iy1, 4)) {
          c = (ly <= iy0 + 1 || lx <= ix0 + 1) ? 6 : 7;
        }
        setPx(px, py, c);
      }
    }

    // 3. Scrolling cyan & green log bars flowing bottom -> top seamlessly
    const slotH = 8;
    for (let k = -1; k < 8; k++) {
      const by0 = iy0 + 2 + k * slotH - (t % slotH);
      const realIdx = ((k + Math.floor(t / slotH)) % barSpecs.length + barSpecs.length) % barSpecs.length;
      const rs = barSpecs[realIdx];
      const bx0 = -13, bx1 = bx0 + rs.w, by1 = by0 + 4;
      const base = rs.g ? 11 : 8;
      for (let ly = by0; ly <= by1; ly++) {
        if (ly < iy0 + 1 || ly > iy1 - 1) continue;
        for (let lx = bx0; lx <= bx1; lx++) {
          if (lx > ix1 - 2) continue;
          if (!inRR(lx, ly, bx0, by0, bx1, by1, 2)) continue;
          let c = ly === by0 ? base + 2 : (ly === by1 ? base : base + 1);
          if (ly <= iy0 + 2 || ly >= iy1 - 2) c = base;
          const [px, py] = map(lx, ly, 0);
          setPx(px, py, c);
        }
      }
    }

    // 1px dark outline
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
return logstream_iso;
},
function(){
const healthcheck_iso = (() => {
  // 稼働ヘルスチェック（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c1020", // 1 dark outline
    "#161e3a", // 2 bezel deep wall
    "#283660", // 3 bezel mid
    "#4c6298", // 4 bezel bright bevel
    "#809ace", // 5 bezel glint
    "#0c1428", // 6 inner top shadow
    "#121c36", // 7 dial bg
    "#126236", // 8 pulse dim base
    "#2cca66", // 9 pulse vivid green
    "#7cfa9c", // 10 pulse bright lit
    "#ffffff", // 11 pure white scanning spark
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function map(lx, ly, d) {
    return [36.5 + lx * 0.90 + d * 0.92, 37.5 + ly + lx * 0.14 + d * 0.56];
  }

  function ekgY(lx) {
    if (lx < -11) return 0;
    if (lx < -7) return -(lx + 11) * 1.4;
    if (lx < -3) return -5.6 + (lx + 7) * 4.4;
    if (lx < 1) return 12.0 - (lx + 3) * 7.8;
    if (lx < 5) return -19.2 + (lx - 1) * 7.0;
    if (lx < 9) return 8.8 - (lx - 5) * 2.2;
    return 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 19) % N) / N;
    grid.fill(0);

    const outerR = 27.5, innerR = 22.2;
    // 1. Thick extruded circular dark-navy monitor disc
    for (let d = 9; d >= 1; d--) {
      for (let ly = -28; ly <= 28; ly++) {
        for (let lx = -28; lx <= 28; lx++) {
          if (Math.hypot(lx, ly) > outerR) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 4 ? 2 : 3);
        }
      }
    }

    // 2. Front circular monitor bezel & recessed dark dial face
    for (let ly = -28; ly <= 28; ly++) {
      for (let lx = -28; lx <= 28; lx++) {
        const dd = Math.hypot(lx, ly);
        if (dd > outerR) continue;
        const [px, py] = map(lx, ly, 0);
        let c;
        if (dd > innerR) {
          const lit = -(lx * 0.45 + ly * 0.72) / outerR;
          c = lit > 0.48 ? 5 : (lit > 0.12 ? 4 : (lit < -0.35 ? 2 : 3));
        } else if (dd > innerR - 1.2) c = 1;
        else c = ly < -14 ? 6 : 7;
        setPx(px, py, c);
      }
    }

    // 3. Bright green EKG pulse line crossing dial + traveling white spark
    const scanX = -20 + Math.min(1, p / 0.72) * 38;
    const lampLit = p >= 0.68 && p < 0.94;
    let prevY = ekgY(-20);
    for (let lx = -20; lx <= 18; lx++) {
      const yy = ekgY(lx);
      const yMin = Math.floor(Math.min(prevY, yy));
      const yMax = Math.ceil(Math.max(prevY, yy));
      const distScan = scanX - lx;
      const col = distScan >= 0 && distScan < 4 ? 11 : (distScan >= 4 && distScan < 11 ? 10 : (distScan < 0 ? 8 : 9));
      for (let ly = yMin; ly <= yMax; ly++) {
        if (Math.hypot(lx, ly) < innerR - 1.6) {
          const [px, py] = map(lx, ly, 0);
          setPx(px, py, col);
          setPx(px, py + 1, col === 11 ? 10 : (col === 8 ? 8 : 9));
          setPx(px + 1, py, col);
        }
      }
      prevY = yy;
    }

    if (p < 0.76) {
      const sy = ekgY(scanX);
      const [bx, by] = map(scanX, sy, 0);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.1) setPx(bx + dx, by + dy, Math.hypot(dx, dy) < 1.2 ? 11 : 10);
        }
      }
    }

    // 4. Right-edge flashing green status LED dot
    const [lxP, lyP] = map(16.5, 0, -0.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > 3.1) continue;
        setPx(lxP + dx, lyP + dy, lampLit ? (dd < 1.6 ? 11 : 10) : (dd < 1.8 ? 9 : 8));
      }
    }

    // 1px dark outline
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
return healthcheck_iso;
},
function(){
const loadbalancer_iso = (() => {
  // 負荷分散（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162e", // 1 dark outline
    "#163a94", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#ace8ff", // 5 cyan glow highlight
    "#ffffff", // 6 pure white packet
    "#1ace80", // 7 active box LED green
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.42, 44.5 + u * 0.24 + v * 0.56 - z];
  }

  function routeUV(s, boxIdx) {
    const tv = [-20, 0, 20][boxIdx];
    const u0 = -20, v0 = 0, u1 = -4, v1 = 0, u2 = -2, v2 = tv, u3 = 16, v3 = tv;
    const ip = 1 - s;
    return [
      ip * ip * ip * u0 + 3 * ip * ip * s * u1 + 3 * ip * s * s * u2 + s * s * s * u3,
      ip * ip * ip * v0 + 3 * ip * ip * s * v1 + 3 * ip * s * s * v2 + s * s * s * v3,
    ];
  }

  function drawServerBox(cu, cv, lit, active) {
    const hw = 7.5, hh = 5.5, h = 9.0;
    for (let z = 0; z < h; z++) {
      for (let dv = -hh; dv <= hh; dv += 0.65) {
        for (let du = -hw; du <= hw; du += 0.65) {
          const [px, py] = iso(cu + du, cv + dv, z);
          setPx(px, py, (du > hw - 1.5 || z < 2) ? (lit ? 3 : 2) : (lit ? 4 : 3));
        }
      }
    }
    for (let dv = -hh; dv <= hh; dv += 0.6) {
      for (let du = -hw; du <= hw; du += 0.6) {
        const [px, py] = iso(cu + du, cv + dv, h);
        setPx(px, py, lit ? 6 : (du < -hw + 2 || dv < -hh + 1.5 ? 5 : 4));
      }
    }
    // Small front status LED + vent slot
    const [lx, ly] = iso(cu - 3.5, cv + hh, 4.5);
    const dotCol = lit ? 6 : (active ? 7 : 5);
    setPx(lx, ly, dotCol); setPx(lx + 1, ly, dotCol); setPx(lx, ly - 1, dotCol);
    for (let du = -0.5; du <= 5.0; du += 0.8) {
      const [vx, vy] = iso(cu + du, cv + hh, 4.5);
      setPx(vx, vy, lit ? 6 : 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBox = Math.floor(t / 16);
    const localP = (t % 16) / 16;
    grid.fill(0);

    // 1. Branching 3D blue conduit tubes
    for (let b = 0; b < 3; b++) {
      for (let z = 0; z <= 4; z++) {
        for (let i = 0; i <= 54; i++) {
          const [u, v] = routeUV(i / 54, b);
          for (let dv = -2; dv <= 2; dv += 0.8) {
            for (let du = -2; du <= 2; du += 0.8) {
              if (Math.hypot(du, dv) > 2.2) continue;
              const [px, py] = iso(u + du, v + dv, z);
              setPx(px, py, z < 3 ? 2 : (dv < -0.5 ? 4 : 3));
            }
          }
        }
      }
    }

    // 2. Traveling white packet along active conduit
    if (localP < 0.72) {
      const s = localP / 0.72;
      for (let lag = 0; lag < 8; lag++) {
        const ls = Math.max(0, s - lag * 0.03);
        const [u, v] = routeUV(ls, activeBox);
        const r = lag < 3 ? 2.4 : 1.6;
        const col = lag < 4 ? 6 : 5;
        for (let dv = -r; dv <= r; dv += 0.65) {
          for (let du = -r; du <= r; du += 0.65) {
            if (Math.hypot(du, dv) <= r) {
              const [px, py] = iso(u + du, v + dv, 5.2);
              setPx(px, py, col);
            }
          }
        }
      }
    }

    // 3. Left 3D cylindrical blue inlet puck
    const inGlow = localP < 0.22;
    for (let z = 0; z < 9; z++) {
      for (let dv = -9.5; dv <= 9.5; dv += 0.65) {
        for (let du = -9.5; du <= 9.5; du += 0.65) {
          if (Math.hypot(du, dv) > 9.5) continue;
          const [px, py] = iso(-20 + du, dv, z);
          setPx(px, py, (du < -2 && z > 1) ? 3 : 2);
        }
      }
    }
    for (let dv = -9.5; dv <= 9.5; dv += 0.6) {
      for (let du = -9.5; du <= 9.5; du += 0.6) {
        const d = Math.hypot(du, dv) / 9.5;
        if (d > 1.0) continue;
        const [px, py] = iso(-20 + du, dv, 9);
        const lit = -(du * 0.45 + dv * 0.72) / 9.5;
        let c = lit > 0.42 ? 5 : (lit > 0.1 ? 4 : (lit < -0.35 ? 2 : 3));
        if (inGlow && d < 0.5) c = 6;
        else if (Math.hypot(du + 2.5, dv + 2.5) < 2.2) c = 6;
        setPx(px, py, c);
      }
    }

    // 4. Right three 3D isometric server boxes sorted back -> front
    const vs = [-20, 0, 20];
    for (let b = 0; b < 3; b++) {
      drawServerBox(19, vs[b], b === activeBox && localP >= 0.64, b === activeBox);
    }

    // 1px dark outline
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
return loadbalancer_iso;
},
function(){
const envconfig_iso = (() => {
  // 環境変数設定（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162e", // 1 dark outline
    "#163a92", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#a8e4ff", // 5 blue specular
    "#0e2252", // 6 recessed dark track
    "#a8c0e0", // 7 knob shade
    "#f4f8ff", // 8 knob bright
    "#ffffff", // 9 pure white flash
    "#9e580c", // 10 gold deep wall
    "#e8a218", // 11 gold mid
    "#ffe048", // 12 gold bright
    "#ffffe8", // 13 gold glint flash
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
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function map(lx, ly, d) {
    return [31.5 + lx * 0.89 + d * 0.90, 36.0 + ly + lx * 0.16 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const x0 = -20, y0 = -25, x1 = 20, y1 = 25;
    // 1. Thick extruded blue document slab
    for (let d = 7; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 2) c = 4;
        if (ly === y0 + 1 && lx >= x0 + 6 && lx <= x1 - 7) c = 5;
        if (lx <= x0 + 1) c = 4;
        if (ly >= y1 - 3 || lx >= x1 - 2) c = 2;
        if (lx >= x1 - 11 && ly <= y0 + 11 && Math.abs((lx - (x1 - 11)) + (ly - y0) - 10) <= 1) c = 5;
        setPx(px, py, c);
      }
    }

    // 2. Two slider grooves with raised 3D white circular knobs moving in opposite directions
    const slide = Math.sin(u + 1.0) * 8.5;
    const tracks = [
      { y: -9, kx: Math.round(slide) },
      { y: 7, kx: -Math.round(slide) },
    ];
    for (const tr of tracks) {
      for (let ly = tr.y - 2; ly <= tr.y + 2; ly++) {
        for (let lx = -14; lx <= 14; lx++) {
          if (!inRR(lx, ly, -14, tr.y - 2, 14, tr.y + 2, 2)) continue;
          const [px, py] = map(lx, ly, 0);
          let c = ly === tr.y + 2 ? 4 : 6;
          if (ly >= tr.y - 1 && ly <= tr.y + 1 && lx <= tr.kx) c = ly < tr.y ? 5 : 4;
          setPx(px, py, c);
        }
      }
      // Raised 3D cylindrical knob
      for (let d = 0; d >= -2; d--) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const rr = Math.hypot(dx, dy);
            if (rr > 5.2) continue;
            const [px, py] = map(tr.kx + dx, tr.y + dy, d);
            let c = d > -2 ? 1 : (rr > 4.0 ? 1 : (dy < -1 || dx < -1 ? 9 : (dy > 1.5 ? 7 : 8)));
            setPx(px, py, c);
          }
        }
      }
    }

    // 3. Raised 3D golden key overlapping lower-right corner
    const keyFlash = t >= 10 && t <= 18 ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const kCx = 49, kCy = 55;
    const kPts = [];
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const rr = Math.hypot(dx, dy);
        if (rr <= 7.6 && rr >= 3.0) kPts.push([dx, dy, dy < -1 ? 12 : (dy > 2 ? 10 : 11)]);
      }
    }
    for (let dx = 6; dx <= 20; dx++) {
      for (let dy = -2; dy <= 2; dy++) kPts.push([dx, dy, dy < 0 ? 12 : (dy > 1 ? 10 : 11)]);
    }
    for (const dx of [14, 15, 18, 19]) {
      const len = dx >= 18 ? 7 : 6;
      for (let dy = 2; dy <= len; dy++) kPts.push([dx, dy, dy >= len ? 10 : 11]);
    }
    // Extruded bronze side wall
    for (let d = 3; d >= 1; d--) {
      for (const [dx, dy] of kPts) {
        setPx(kCx + dx + d * 0.8, kCy + dy + d * 0.45, 10);
      }
    }
    // Dark contact border over blue card
    for (const [dx, dy] of kPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = kCx + dx + ox, ny = kCy + dy + oy;
        if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && grid[ny * S + nx] >= 2 && grid[ny * S + nx] <= 9) {
          setPx(nx, ny, 1);
        }
      }
    }
    for (const [dx, dy, col] of kPts) {
      setPx(kCx + dx, kCy + dy, keyFlash > 0.5 && dy < 1 ? 13 : col);
    }
    if (keyFlash > 0.35) {
      setPx(66, 44, 13); setPx(66, 43, 13); setPx(66, 45, 13); setPx(65, 44, 12); setPx(67, 44, 12);
    }

    // 1px dark outline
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
return envconfig_iso;
}
]);
