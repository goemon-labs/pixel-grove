window.pixelBatch("2321-mono",[
function(){
const terminalrun_mono = (() => {
  // コマンド実行　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static rounded terminal casing + blue header + recessed dark screen
  const x0 = 16, y0 = 27, x1 = 138, y1 = 126;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 14);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      const dIn = rrDist(x, y, 23, 34, 131, 113, 7);
      if (dIn <= 0) {
        if (y <= 47) {
          // Engraved blue header stripe
          let density = 7.4;
          if (y <= 37) density = 1.6;
          else if (y >= 46) density = 14.0;
          base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else if (y <= 50) {
          base[row + x] = 2;
        } else {
          // Recessed dark terminal screen
          const density = (y <= 54 || x <= 26) ? 15.8 : ((y & 3) === 0 && (x & 3) === 0 ? 13.0 : 14.8);
          base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      } else {
        let density = 10.6;
        if (y <= y0 + 5 && x >= 28 && x <= 119) density = 0.8;
        else if (y >= y1 - 8) density = 14.8;
        else if (y >= y1 - 11 && x >= 25 && x <= 128) density = 3.0;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  // Subtle minimal abstract command bars beside play triangle (no text)
  for (let y = 66; y <= 70; y++) {
    for (let x = 76; x <= 110; x++) base[y * S + x] = bayer[y & 3][x & 3] < (y === 66 ? 3.5 : 8.5) ? 2 : 1;
  }
  for (let y = 78; y <= 82; y++) {
    for (let x = 76; x <= 97; x++) base[y * S + x] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 24) % N) / N;
    mask.set(base);

    // 1. Crisp play triangle (blinks bright pure white early in cycle)
    const blink = (p >= 0.04 && p <= 0.16);
    const triTx = 37, triCy = 73;
    for (let dy = -16; dy <= 16; dy++) {
      const len = Math.round((16 - Math.abs(dy)) * 1.65);
      const row = (triCy + dy) * S;
      for (let dx = 0; dx <= len; dx++) {
        const edge = dx <= 1 || dx >= len - 1 || Math.abs(dy) >= 15;
        if (blink) {
          mask[row + triTx + dx] = 1;
        } else if (edge) {
          mask[row + triTx + dx] = 1;
        } else {
          // Crisp light halftone body with bright upper half
          const density = dy < -2 ? 0.5 : (dy > 6 ? 4.8 : 2.2);
          mask[row + triTx + dx] = bayer[(triCy + dy) & 3][(triTx + dx) & 3] < density ? 2 : 1;
        }
      }
    }

    // 2. Bottom progress bar track & extending white-cyan bar
    let prog = 0;
    if (p < 0.14) prog = 0.05;
    else if (p < 0.72) prog = 0.05 + 0.95 * ((p - 0.14) / 0.58);
    else if (p < 0.86) prog = 1.0;
    else prog = Math.max(0.05, 1.0 - (p - 0.86) / 0.14);

    const bx0 = 34, bx1 = 120, by0 = 96, by1 = 106;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const d = rrDist(x, y, bx0, by0, bx1, by1, 4.5);
        if (d > 0) continue;
        if (d > -1.8) { mask[row + x] = 1; continue; }
        mask[row + x] = bayer[y & 3][x & 3] < 12.6 ? 2 : 1;
      }
    }
    const fillX1 = Math.min(bx1, bx0 + Math.round((bx1 - bx0) * prog));
    for (let y = by0 + 1; y <= by1 - 1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x <= fillX1; x++) {
        const d = rrDist(x, y, bx0 + 1, by0 + 1, fillX1, by1 - 1, 3.2);
        if (d > 0) continue;
        mask[row + x] = (y <= by0 + 3 || x >= fillX1 - 5 || bayer[y & 3][x & 3] < 12.5) ? 1 : 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return terminalrun_mono;
},
function(){
const containerbox_mono = (() => {
  // コンテナ箱　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function quadDist(px, py, q) {
    let pos = false, neg = false, dMin = Infinity;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true; else if (cr < 0) neg = true;
      const d = distSeg(px, py, a[0], a[1], b[0], b[1]);
      if (d < dMin) dMin = d;
    }
    return (!pos || !neg) ? -dMin : dMin;
  }

  // Bake static container into a centered template, then bob vertically per frame
  const base = new Uint8Array(S * S);
  const flx = 18, frx = 106, srx = 136, dySide = -16;
  const topQ = [[flx, 51], [flx + 30, 35], [srx, 35], [frx, 51]];
  const frontQ = [[flx, 51], [frx, 51], [frx, 122], [flx, 122]];
  const sideQ = [[frx, 51], [srx, 35], [srx, 106], [frx, 122]];

  for (let y = 32; y <= 125; y++) {
    const row = y * S;
    for (let x = flx - 2; x <= srx + 2; x++) {
      const dTop = quadDist(x, y, topQ);
      const dFront = quadDist(x, y, frontQ);
      const dSide = quadDist(x, y, sideQ);
      const dOut = Math.min(dTop, dFront, dSide);
      if (dOut > 0) continue;
      if (dOut > -2.8) { base[row + x] = 2; continue; }

      if (dTop <= dFront && dTop <= dSide) {
        // Top roof panel: crisp snowy white with delicate pressed ribs
        if (dTop > -2.2) { base[row + x] = 2; continue; }
        const rib = (x - flx) % 11;
        const density = rib < 3 ? 0.0 : (rib === 4 ? 3.2 : 1.0);
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else if (dFront <= dSide) {
        // Front corrugated panel with bold vertical grooves!
        if (dFront > -2.4) { base[row + x] = 2; continue; }
        const inFrame = x <= flx + 6 || x >= frx - 6 || y <= 57 || y >= 115;
        let density;
        if (inFrame) {
          density = y <= 57 ? 0.5 : (y >= 115 ? 9.8 : (x <= flx + 6 ? 2.5 : 8.5));
          const isCorner = (x <= flx + 8 || x >= frx - 8) && (y <= 59 || y >= 113);
          if (isCorner) density = y <= 59 ? 1.8 : 11.2;
        } else {
          const g = (x - flx - 7) % 11;
          if (g <= 1) density = 9.2;
          else if (g <= 3) density = 0.0;
          else if (g >= 9) density = 7.4;
          else density = 3.8;
        }
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else {
        // Right shaded side end-doors with lock bars
        if (dSide > -2.4) { base[row + x] = 2; continue; }
        const fracX = (x - frx) / (srx - frx);
        const topY = 51 + fracX * dySide;
        const botY = 122 + fracX * dySide;
        if (Math.abs(x - (frx + 14)) <= 1.2) { base[row + x] = 2; continue; }
        if ((x >= frx + 8 && x <= frx + 10) || (x >= frx + 20 && x <= frx + 22)) {
          base[row + x] = (y - topY > 5 && botY - y > 5) ? 1 : 2;
          continue;
        }
        const inBorder = x <= frx + 3 || x >= srx - 3 || y - topY < 4 || botY - y < 4;
        const density = inBorder ? 12.2 : 9.4;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bob = Math.round(Math.sin((t / N) * Math.PI * 2) * 4.0);
    const ledOn = (t <= 5) || (t >= 10 && t <= 15);
    mask.fill(0);

    // Shift precomputed template vertically by bob
    for (let y = 26; y <= 130; y++) {
      const sy = y - bob;
      if (sy < 30 || sy > 127) continue;
      const dstRow = y * S, srcRow = sy * S;
      for (let x = 14; x <= 140; x++) {
        mask[dstRow + x] = base[srcRow + x];
      }
    }

    // Small blinking status LED dome on front upper-right corner casting
    const lx = frx - 12, ly = 60 + bob;
    for (let dy = -6; dy <= 6; dy++) {
      const row = (ly + dy) * S;
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        if (d > 3.8) mask[row + lx + dx] = 2;
        else mask[row + lx + dx] = ledOn ? 1 : (bayer[(ly + dy) & 3][(lx + dx) & 3] < 12 ? 2 : 1);
      }
    }
    if (ledOn) {
      for (const [rx, ry] of [[0, -9], [9, 0], [0, 9], [-9, 0]]) {
        mask[(ly + ry) * S + (lx + rx)] = 1;
        mask[(ly + ry) * S + (lx + rx) + 1] = 2;
        mask[(ly + ry) * S + (lx + rx) - 1] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return containerbox_mono;
},
function(){
const deployrocket_mono = (() => {
  // 本番デプロイ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  // Precompute static fluffy white cloud pedestal mask
  const puffs = [
    [41, 119, 17.5],
    [62, 112, 21.2],
    [90, 112, 21.5],
    [113, 119, 17.5],
    [77, 121, 20.2]
  ];
  const cloud = new Uint8Array(S * S);
  for (let y = 88; y <= 140; y++) {
    const row = y * S;
    for (let x = 20; x <= 134; x++) {
      let dMin = 99, maxLit = -9;
      for (const [px, py, pr] of puffs) {
        const d = Math.hypot(x - px, y - py) - pr;
        if (d < dMin) dMin = d;
        if (d <= 0) {
          const lit = -((x - px) * 0.35 + (y - py) * 0.78) / pr;
          if (lit > maxLit) maxLit = lit;
        }
      }
      if (y >= 118 && y <= 133 && x >= 41 && x <= 113) {
        const dBox = Math.max(y - 133, 118 - y);
        if (dBox < dMin) dMin = dBox;
        if (maxLit < -1) maxLit = -0.6;
      }
      if (dMin > 0) continue;
      if (dMin > -2.8) { cloud[row + x] = 2; continue; }
      let density = 0.0;
      if (y >= 127) density = 6.2;
      else if (y >= 120 || maxLit < -0.25) density = 2.6;
      cloud[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const lift = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 12.0);
    const flicker = Math.sin(u * 6) > 0 ? 1 : 0;
    const cx = 77.0;
    const nozY = 90 - lift;
    const fLen = 19 + flicker * 7 + Math.round(lift * 0.45);

    // 1. Exhaust flame underneath nozzle (bright white core + hatched orange flame rim)
    for (let dy = 0; dy <= fLen; dy++) {
      const py = nozY + dy;
      if (py >= 126) continue;
      const frac = dy / fLen;
      const hw = (1 - frac) * 11.2 + (frac < 0.25 ? 2.4 : 0);
      const row = py * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const ad = Math.abs(x - cx) / Math.max(0.5, hw);
        if (ad > 0.78 || dy >= fLen - 1) { mask[row + x] = 2; continue; }
        const density = (frac < 0.62 && ad < 0.48) ? 0.0 : (((x + py) & 3) === 0 ? 7.2 : 3.2);
        mask[row + x] = bayer[py & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Rocket body & red side fins
    const topY = 28 - lift;
    // Nozzle bell
    for (let y = nozY - 7; y <= nozY; y++) {
      const hw = 9.2 + (y - (nozY - 7)) * 1.1;
      const row = y * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        if (y === nozY || x <= Math.ceil(cx - hw) + 2 || x >= Math.floor(cx + hw) - 2) { mask[row + x] = 2; continue; }
        mask[row + x] = x < cx - 1 ? 1 : (bayer[y & 3][x & 3] < 11 ? 2 : 1);
      }
    }
    // Side fins (rich crosshatched red fins)
    for (let dy = 0; dy <= 26; dy++) {
      const y = 60 - lift + dy;
      const ext = Math.min(16, Math.round(dy * 0.72));
      const row = y * S;
      for (let d = 1; d <= ext; d++) {
        const lx = Math.floor(cx - 18) - d + 4;
        const rx = Math.ceil(cx + 18) + d - 4;
        const edge = d === ext || dy >= 24 || dy <= 1;
        mask[row + lx] = edge ? 2 : (bayer[y & 3][lx & 3] < (dy < 11 ? 6.5 : 10.5) ? 2 : 1);
        mask[row + rx] = edge ? 2 : (bayer[y & 3][rx & 3] < (dy < 11 ? 8.5 : 12.6) ? 2 : 1);
      }
    }
    // Fuselage & nose cone
    for (let y = topY; y <= nozY - 7; y++) {
      const dy = y - topY;
      const hw = dy < 25
        ? 20.8 * Math.pow(Math.max(0.05, dy / 25), 0.62)
        : 20.8 - Math.max(0, dy - 41) * 0.35;
      const row = y * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        const edge = Math.abs(x - cx) > hw - 2.6 || dy < 2.6 || y >= nozY - 9;
        if (edge) { mask[row + x] = 2; continue; }
        let density;
        if (dy < 10) {
          // Red nose tip cap
          density = dy > 7.8 ? 15.0 : (nx < 0.1 ? 6.8 : 11.4);
        } else {
          density = nx < -0.42 ? 1.5 : (nx > 0.44 ? 12.0 : 7.2);
          if (dy >= 10 && dy <= 38 && nx > -0.58 && nx < -0.22) density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Center round porthole opening
    const phY = 58 - lift;
    for (let dy = -10; dy <= 10; dy++) {
      const row = (phY + dy) * S;
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        if (d > 7.2) mask[row + Math.round(cx) + dx] = 2;
        else if (d > 6.2) mask[row + Math.round(cx) + dx] = 1;
        else mask[row + Math.round(cx) + dx] = (dx < -1 && dy < -1 && d < 4.5) ? 1 : (dy > 2.5 ? 2 : 1);
      }
    }

    // 3. White fluffy cloud pedestal in front
    for (let i = 0; i < S * S; i++) if (cloud[i]) mask[i] = cloud[i];

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return deployrocket_mono;
},
function(){
const dbsync_mono = (() => {
  // データベース同期　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function drawCylinder(cx, yTop, glow) {
    const rx = 24.2, ry = 8.8;
    const bodyH = 51;
    const yBot = yTop + bodyH;
    // Cylinder body with 2 stacked tier grooves
    for (let y = yTop; y <= yBot; y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (y > yBot - ry && Math.hypot(dx, (y - yBot) / ry) > 1.0) continue;
        if (Math.abs(dx) > 0.88) { mask[row + x] = 2; continue; }
        let density = dx < -0.42 ? 1.8 : (dx > 0.42 ? 12.2 : 7.6);
        if (glow > 0.35 && dx < 0.05) density = Math.max(0, density - 4.5);
        if (glow > 0.6 && Math.abs(dx + 0.2) < 0.36) density = 0.0;
        const midY = yTop + 25;
        const dMid = (y - midY) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.92;
        if (Math.abs(dMid) < 1.9) { mask[row + x] = 2; continue; }
        else if (dMid >= 1.9 && dMid < 4.5) density = glow > 0.3 ? 0.0 : 1.8;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Lower rounded cap arc
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yBot) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.72) { mask[row + x] = 2; continue; }
        const density = dx < -0.3 ? (glow > 0.3 ? 0.0 : 2.0) : (dx > 0.4 ? 12.0 : 7.8);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Top bright ellipse lid
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.76) { mask[row + x] = 2; continue; }
        const density = glow > 0.45 ? 0.0 : (dx < 0 && dy < 0 ? 0.0 : 2.4);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const arcDist = new Float32Array(S * S);
  const arcDy = new Float32Array(S * S);
  const arcU = new Float32Array(S * S);
  function drawArcArrow(isTop, phase) {
    const cx = 77, cy = isTop ? 37 : 117;
    const rx = 36.8, ry = 18.4;
    const steps = 80;
    const y0 = isTop ? 10 : 106, y1 = isTop ? 58 : 146;
    const x0 = 26, x1 = 128;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) arcDist[row + x] = 99;
    }
    for (let i = 0; i <= 62; i++) {
      const u = i / steps;
      const ang = isTop ? (Math.PI * 1.12 + u * Math.PI * 0.85) : (Math.PI * 0.12 + u * Math.PI * 0.85);
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      for (let dy = -7; dy <= 7; dy++) {
        const iy = Math.round(py + dy);
        if (iy < y0 || iy > y1) continue;
        const row = iy * S;
        for (let dx = -7; dx <= 7; dx++) {
          const ix = Math.round(px + dx);
          if (ix < x0 || ix > x1) continue;
          const d = Math.hypot(ix - px, iy - py);
          if (d < arcDist[row + ix]) {
            arcDist[row + ix] = d;
            arcDy[row + ix] = iy - py;
            arcU[row + ix] = u;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const d = arcDist[row + x];
        if (d > 6.2) continue;
        if (d > 3.6) { mask[row + x] = 2; continue; }
        const u = arcU[row + x];
        const du = Math.min(Math.abs(u - phase), 1 - Math.abs(u - phase));
        if (du < 0.09) {
          mask[row + x] = 1;
        } else if (du < 0.16) {
          mask[row + x] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
        } else {
          let density = isTop ? (arcDy[row + x] < -0.5 ? 0.5 : 4.2) : (arcDy[row + x] < -0.5 ? 2.4 : 8.8);
          if (isTop && ((x - y) & 3) === 0 && arcDy[row + x] >= -0.5) density += 1.6;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
    // Arrowhead
    const tx = isTop ? cx + Math.cos(Math.PI * 1.78) * rx : cx + Math.cos(Math.PI * 0.78) * rx;
    const ty = isTop ? cy + Math.sin(Math.PI * 1.78) * ry : cy + Math.sin(Math.PI * 0.78) * ry;
    const dir = isTop ? 1 : -1;
    const ax = Math.round(tx + dir * 5), ay = Math.round(ty + dir * 2);
    for (let d = 0; d <= 13; d++) {
      const px = ax - dir * d;
      for (let dy = -d; dy <= d; dy++) {
        const py = ay + dy;
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const edge = d <= 2 || Math.abs(dy) >= d - 2 || d >= 11;
        mask[py * S + px] = edge ? 2 : (isTop ? (dy < 0 ? 1 : (bayer[py & 3][px & 3] < 4 ? 2 : 1)) : (bayer[py & 3][px & 3] < (dy < 0 ? 3.2 : 8.8) ? 2 : 1));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    mask.fill(0);

    const leftGlow = Math.pow(Math.max(0, Math.sin(p * Math.PI * 2 + 0.5)), 2);
    const rightGlow = Math.pow(Math.max(0, -Math.sin(p * Math.PI * 2 + 0.5)), 2);

    drawCylinder(37, 57, leftGlow);
    drawCylinder(117, 57, rightGlow);
    drawArcArrow(true, (p + 0.2) % 1);
    drawArcArrow(false, (p + 0.7) % 1);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dbsync_mono;
},
function(){
const cachebolt_mono = (() => {
  // キャッシュ高速化　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyDist(px, py, pts) {
    let inside = false, dMin = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
      const d = distSeg(px, py, xj, yj, xi, yi);
      if (d < dMin) dMin = d;
    }
    return inside ? -dMin : dMin;
  }

  const boltPts = [
    [98, 41], [126, 41], [106, 80], [135, 80], [78, 137], [96, 94], [73, 94]
  ];
  const boltDist = new Float32Array(S * S).fill(99);
  for (let y = 36; y <= 142; y++) {
    const row = y * S;
    for (let x = 68; x <= 140; x++) {
      boltDist[row + x] = polyDist(x, y, boltPts);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const f1 = t <= 6 ? Math.sin((t / 6) * Math.PI) : 0;
    const f2 = t >= 18 && t <= 24 ? Math.sin(((t - 18) / 6) * Math.PI) : 0;
    const flash = Math.max(f1, f2);
    const sheenY = 28 + ((t * 5.0) % 118);

    mask.fill(0);
    const cx = 61.0, rx = 40.0, ry = 14.2, yTop = 37, yBot = 112;

    // 1. Blue 3-tier data cylinder wall with rapid racing sheen
    for (let y = yTop; y <= yBot; y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 0.925) { mask[row + x] = 2; continue; }
        let density = dx < -0.45 ? 2.0 : (dx > 0.45 ? 12.2 : 7.8);
        if (Math.abs(y - sheenY) < 10.0 && dx < 0.2) density = dx < -0.35 ? 0.0 : 1.2;
        for (const ty of [62, 87]) {
          const dT = (y - ty) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.85;
          if (Math.abs(dT) < 2.2) density = 16.0;
          else if (dT >= 2.2 && dT < 5.0) density = Math.min(density, 1.5);
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Bottom rounded cap
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yBot) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.78) { mask[row + x] = 2; continue; }
        const density = dx < -0.3 ? 2.2 : (dx > 0.4 ? 12.2 : 8.0);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Top ellipse cap
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.84) { mask[row + x] = 2; continue; }
        const density = (dx < 0 && dy < 0.1) ? 0.0 : 2.6;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Overlapping golden lightning bolt with crisp dark separation border
    for (let y = 37; y <= 141; y++) {
      const row = y * S;
      for (let x = 69; x <= 139; x++) {
        const d = boltDist[row + x];
        if (d > 2.8) continue;
        if (d > -2.6) { mask[row + x] = 2; continue; }
        let density = 1.6;
        if (flash > 0.5) density = 0.0;
        else if (flash > 0.2 && y < 78 && x < 112) density = 0.0;
        else if (y > 106 || x > 119) density = 5.4;
        else if (y > 88) density = 3.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cachebolt_mono;
},
function(){
const buildpipeline_mono = (() => {
  // ビルド工程　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function drawStage(cx, cy, done, flash) {
    const rad = 17.8;
    for (let dy = -19; dy <= 19; dy++) {
      const row = (cy + dy) * S;
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 0.86) { mask[row + cx + dx] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density;
        if (done) {
          // Green completed stage: bright airy halftone
          density = lit > 0.35 && flash > 0.3 ? 0.0 : (lit > 0.35 ? 0.5 : (lit < -0.35 ? 8.2 : 3.6));
          if (((cx + dx - (cy + dy)) & 3) === 0 && lit <= 0.35) density += 1.6;
        } else {
          // Blue pending stage: denser smooth Bayer
          density = lit > 0.44 ? 1.0 : (lit > 0.1 ? 4.8 : (lit < -0.32 ? 12.2 : 8.4));
        }
        if (d > 0.76 && dy > 0.15) density = Math.max(density, done ? 8.6 : 12.0);
        mask[row + cx + dx] = bayer[(cy + dy) & 3][(cx + dx) & 3] < density ? 2 : 1;
      }
    }
    if (done) {
      // Bold crisp white checkmark with black ink backing rim
      const pts = [
        [-9, 0], [-7, 2], [-5, 4], [-3, 6], [-2, 7],
        [0, 5], [2, 3], [4, 1], [6, -1], [8, -3], [10, -5]
      ];
      for (const [ox, oy] of pts) {
        for (let ty = -4; ty <= 4; ty++) {
          for (let tx = -4; tx <= 4; tx++) {
            if (Math.hypot(tx, ty) <= 4.2) mask[(cy + oy + ty) * S + (cx + ox + tx)] = 2;
          }
        }
      }
      for (const [ox, oy] of pts) {
        for (let ty = -2; ty <= 2; ty++) {
          for (let tx = -2; tx <= 2; tx++) {
            if (Math.hypot(tx, ty) <= 2.3) mask[(cy + oy + ty) * S + (cx + ox + tx)] = 1;
          }
        }
      }
    } else {
      // Subtle gloss dot on waiting stage
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) <= 3.6) mask[(cy - 5 + dy) * S + (cx - 5 + dx)] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    const cy = 78;
    const xs = [33, 78, 123];
    const doneCount = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.56 ? 2 : p < 0.88 ? 3 : 0;

    // Connecting horizontal thin pipes
    for (let seg = 0; seg < 2; seg++) {
      const lit = doneCount > seg + 1 || (doneCount === seg + 1 && p > 0.22 + seg * 0.2);
      for (let y = cy - 5; y <= cy + 5; y++) {
        const row = y * S;
        for (let x = xs[seg] + 15; x <= xs[seg + 1] - 15; x++) {
          if (y <= cy - 3 || y >= cy + 3) { mask[row + x] = 2; continue; }
          const density = lit ? (y < cy ? 0.5 : 4.2) : (y < cy ? 3.5 : 9.8);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // Small crisp sparkle burst ticks above newly completed stage
    const flashIdx = (p >= 0.16 && p < 0.28) ? 0 : (p >= 0.36 && p < 0.48) ? 1 : (p >= 0.56 && p < 0.68) ? 2 : -1;
    if (flashIdx >= 0) {
      const fx = xs[flashIdx];
      for (const [sx, sy] of [[fx, 43], [fx - 16, 48], [fx + 16, 48]]) {
        for (let k = -3; k <= 3; k++) {
          mask[sy * S + sx + k] = Math.abs(k) >= 2 ? 2 : 1;
          mask[(sy + k) * S + sx] = Math.abs(k) >= 2 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < 3; i++) {
      drawStage(xs[i], cy, i < doneCount, flashIdx === i ? 1 : 0);
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buildpipeline_mono;
},
function(){
const logstream_mono = (() => {
  // ログ出力　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute tall dark-navy rounded frame & recessed screen
  const x0 = 32, y0 = 16, x1 = 122, y1 = 138;
  const ix0 = 41, iy0 = 27, ix1 = 113, iy1 = 124;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 16);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      const dIn = rrDist(x, y, ix0, iy0, ix1, iy1, 9);
      if (dIn <= 0) {
        if (dIn > -2.5) { base[row + x] = 2; continue; }
        const density = (y <= iy0 + 5 || x <= ix0 + 4) ? 15.8 : ((y & 3) === 0 ? 14.2 : 15.0);
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else {
        let density = 10.6;
        if (y <= y0 + 7 && x >= 44 && x <= 104) density = 0.8;
        else if (x <= x0 + 6 && y < y1 - 14) density = 4.0;
        else if (y >= y1 - 9) density = 14.8;
        else if (y >= y1 - 12 && x >= 45 && x <= 109) density = 2.8;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  // 6 repeating bars * 18px slot = 108px wrap, 48 frames -> scroll 2.25px/frame exact seamless loop
  const barSpecs = [
    { w: 46, g: false },
    { w: 32, g: true },
    { w: 56, g: false },
    { w: 39, g: true },
    { w: 50, g: false },
    { w: 30, g: true }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const slotH = 18;
    const scrollPx = Math.round((t / N) * (barSpecs.length * slotH));
    mask.set(base);

    for (let k = -1; k < 8; k++) {
      const by0 = iy0 + 4 + k * slotH - (scrollPx % slotH);
      const realIdx = ((k + Math.floor(scrollPx / slotH)) % barSpecs.length + barSpecs.length) % barSpecs.length;
      const rs = barSpecs[realIdx];
      const bx0 = 48, bx1 = bx0 + rs.w, by1 = by0 + 10;

      for (let y = by0; y <= by1; y++) {
        if (y < iy0 + 3 || y > iy1 - 3) continue;
        const row = y * S;
        const fade = y <= iy0 + 6 || y >= iy1 - 6;
        for (let x = bx0; x <= bx1; x++) {
          if (x > ix1 - 4) continue;
          const d = rrDist(x, y, bx0, by0, bx1, by1, 4.5);
          if (d > 0) continue;
          if (fade) {
            mask[row + x] = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
          } else if (rs.g) {
            // Green bar: crisp light striped halftone so it differs from solid cyan bar
            const density = (y === by0) ? 0.0 : ((y === by1) ? 8.0 : (((x - y) & 3) === 0 ? 5.5 : 1.0));
            mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
          } else {
            // Cyan bar: bright luminous solid white pill
            mask[row + x] = (y === by1 && bayer[y & 3][x & 3] < 6.0) ? 2 : 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return logstream_mono;
},
function(){
const healthcheck_mono = (() => {
  // 稼働ヘルスチェック　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  const cx = 77.5, cy = 77.5, outerR = 60.8, innerR = 49.4;

  // Precompute static circular monitor bezel & dark dial face
  for (let y = 14; y <= 141; y++) {
    const row = y * S;
    for (let x = 14; x <= 141; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > outerR) continue;
      if (d > outerR - 3.2) { base[row + x] = 2; continue; }
      if (d > innerR) {
        const lit = -(dx * 0.45 + dy * 0.72) / outerR;
        const density = lit > 0.44 ? 1.0 : (lit > 0.1 ? 6.4 : (lit < -0.35 ? 14.0 : 10.6));
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else if (d > innerR - 2.6) {
        base[row + x] = 2;
      } else {
        // Dark screen face with subtle faint radar grid lines
        let density = dy < -32 ? 15.8 : 14.8;
        if (((x % 16) === 0 || (y % 16) === 0) && dy >= -32) density = 12.2;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  function ekgY(x) {
    const mid = 78;
    if (x < 50.5) return mid;
    if (x < 59.5) return mid - (x - 50.5) * 1.4;
    if (x < 69.0) return mid - 12.6 + (x - 59.5) * 4.4;
    if (x < 78.0) return mid + 29.2 - (x - 69.0) * 7.8;
    if (x < 87.0) return mid - 41.0 + (x - 78.0) * 7.0;
    if (x < 96.5) return mid + 22.0 - (x - 87.0) * 2.3;
    return mid;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 19) % N) / N;
    mask.set(base);

    const scanX = 28 + Math.min(1, p / 0.72) * 89;
    const lampLit = p >= 0.68 && p < 0.94;

    // 1. Crisp EKG heartbeat waveform crossing horizontally
    let prevY = ekgY(32);
    for (let x = 32; x <= 117; x++) {
      const yy = ekgY(x);
      const yMin = Math.floor(Math.min(prevY, yy));
      const yMax = Math.ceil(Math.max(prevY, yy));
      const distScan = scanX - x;
      const thick = (distScan >= 0 && distScan < 14) ? 3 : 2;
      for (let y = yMin; y <= yMax; y++) {
        if (Math.hypot(x - cx, y - cy) < innerR - 4) {
          for (let oy = -thick; oy <= thick; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
              const xx = x + ox, yyy = y + oy;
              if (Math.hypot(xx - cx, yyy - cy) < innerR - 4) {
                if (distScan < 0) {
                  // Ahead of scan: dotted faint waiting line
                  if ((xx & 1) === 0) mask[yyy * S + xx] = 1;
                } else {
                  mask[yyy * S + xx] = 1;
                }
              }
            }
          }
        }
      }
      prevY = yy;
    }

    // 2. Bright traveling scanning bead right on heartbeat wave
    if (p < 0.76) {
      const sx = Math.round(scanX), sy = Math.round(ekgY(scanX));
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.8 && Math.hypot(sx + dx - cx, sy + dy - cy) < innerR - 3) {
            mask[(sy + dy) * S + (sx + dx)] = 1;
          }
        }
      }
    }

    // 3. Right-edge green status indicator dot flashing pure white once passed
    const lx = 115, ly = 78;
    const rDot = lampLit ? 8.2 : 6.8;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rDot) continue;
        if (d > rDot - 1.8) mask[(ly + dy) * S + (lx + dx)] = 2;
        else mask[(ly + dy) * S + (lx + dx)] = lampLit ? 1 : (bayer[(ly + dy) & 3][(lx + dx) & 3] < 9.5 ? 2 : 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return healthcheck_mono;
},
function(){
const loadbalancer_mono = (() => {
  // 負荷分散　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function routePt(u, boxIdx) {
    const ys = [39, 78, 117];
    const ty = ys[boxIdx];
    const x0 = 34, y0 = 78, x1 = 71, y1 = 78, x2 = 66, y2 = ty, x3 = 105, y3 = ty;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  // Precompute static branching pipe SDF
  const pDist = new Float32Array(S * S).fill(99);
  const pDy = new Float32Array(S * S);
  for (let b = 0; b < 3; b++) {
    for (let i = 0; i <= 110; i++) {
      const [px, py] = routePt(i / 110, b);
      for (let y = Math.floor(py - 9); y <= Math.ceil(py + 9); y++) {
        for (let x = Math.floor(px - 9); x <= Math.ceil(px + 9); x++) {
          const d = Math.hypot(x - px, y - py);
          const idx = y * S + x;
          if (d < pDist[idx]) { pDist[idx] = d; pDy[idx] = y - py; }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBox = Math.floor(t / 16);
    const localP = (t % 16) / 16;
    mask.fill(0);

    // 1. Blue branching lines
    const rPipe = 7.4;
    for (let i = 0; i < S * S; i++) {
      const d = pDist[i];
      if (d > rPipe) continue;
      if (d > rPipe - 2.4) { mask[i] = 2; continue; }
      const x = i % S, y = (i / S) | 0;
      const density = pDy[i] < -1.8 ? 1.4 : (pDy[i] > 2.2 ? 11.4 : 7.6);
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }

    // 2. Traveling white packet along active route
    if (localP < 0.72) {
      const u = localP / 0.72;
      for (let lag = 7; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.03);
        const [px, py] = routePt(lu, activeBox);
        const r = lag < 3 ? 5.6 : 3.8;
        for (let y = Math.floor(py - r - 2); y <= Math.ceil(py + r + 2); y++) {
          const row = y * S;
          for (let x = Math.floor(px - r - 2); x <= Math.ceil(px + r + 2); x++) {
            const dist = Math.hypot(x - px, y - py);
            if (pDist[row + x] <= rPipe - 1.0) {
              if (lag < 4 && dist <= r + 1.5 && dist > r - 0.5) mask[row + x] = 2;
              else if (dist <= r) mask[row + x] = 1;
            }
          }
        }
      }
    }

    // 3. Left blue circular inlet node
    const inGlow = localP < 0.22;
    const inCx = 32, inCy = 78, inR = 20.5;
    for (let dy = -21; dy <= 21; dy++) {
      const row = (inCy + dy) * S;
      for (let dx = -21; dx <= 21; dx++) {
        const d = Math.hypot(dx, dy) / inR;
        if (d > 1.0) continue;
        if (d > 0.86) { mask[row + inCx + dx] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / inR;
        let density = lit > 0.42 ? 0.6 : (lit > 0.1 ? 4.4 : (lit < -0.35 ? 12.2 : 8.2));
        if (inGlow && d < 0.5) density = 0.0;
        else if (Math.hypot(dx + 5.8, dy + 5.8) < 4.5) density = 0.0;
        mask[row + inCx + dx] = bayer[(inCy + dy) & 3][(inCx + dx) & 3] < density ? 2 : 1;
      }
    }

    // 4. Right three stacked beveled blue server boxes
    const boxYs = [[25, 53], [64, 92], [103, 131]];
    for (let b = 0; b < 3; b++) {
      const [y0, y1] = boxYs[b];
      const lit = (b === activeBox && localP >= 0.64);
      const bx0 = 103, bx1 = 138;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const d = rrDist(x, y, bx0, y0, bx1, y1, 6.8);
          if (d > 0) continue;
          if (d > -2.6) { mask[row + x] = 2; continue; }
          let density = lit ? 1.2 : 7.8;
          if (y <= y0 + 5) density = 0.0;
          else if (y >= y1 - 6) density = lit ? 4.2 : 12.2;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
      // Indicator LED dot
      for (let dy = 0; dy < 7; dy++) {
        for (let dx = 0; dx < 7; dx++) {
          const edge = dy === 0 || dy === 6 || dx === 0 || dx === 6;
          mask[(y0 + 11 + dy) * S + (bx0 + 8 + dx)] = edge ? 2 : 1;
        }
      }
      // Horizontal vent slot bar
      for (let y = y0 + 12; y <= y0 + 16; y++) {
        for (let x = bx0 + 19; x <= bx1 - 7; x++) {
          mask[y * S + x] = (lit && y < y0 + 15) ? 1 : 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return loadbalancer_mono;
},
function(){
const envconfig_mono = (() => {
  // 環境変数設定　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static blue rounded document card
  const x0 = 21, y0 = 21, x1 = 108, y1 = 126;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 14);
      if (d > 0) continue;
      if (d > -3.0) { base[row + x] = 2; continue; }
      let density = 7.6;
      if (y <= y0 + 7) density = 1.6;
      if (y >= y0 + 4 && y <= y0 + 6 && x >= x0 + 14 && x <= x1 - 18) density = 0.0;
      if (x <= x0 + 5 && y < y1 - 12) density = 2.6;
      if (y >= y1 - 8 || x >= x1 - 6) density = 12.2;
      // Dog-ear fold accent line top-right
      if (x >= x1 - 24 && y <= y0 + 24 && Math.abs((x - (x1 - 24)) + (y - y0) - 24) <= 1.8) {
        density = 0.0;
      }
      base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  // Precompute small golden key SDF at lower-right (96, 105)
  const kCx = 96, kCy = 105;
  const keyDist = new Float32Array(S * S).fill(99);
  for (let y = 84; y <= 128; y++) {
    const row = y * S;
    for (let x = 76; x <= 142; x++) {
      const dx = x - kCx, dy = y - kCy;
      const dRing = Math.abs(Math.hypot(dx, dy) - 10.6) - 4.8;
      const dShaft = Math.max(Math.abs(dy) - 4.8, Math.max(10 - dx, dx - 39));
      const dT1 = Math.max(Math.abs(dx - 29) - 2.6, Math.max(3 - dy, dy - 12));
      const dT2 = Math.max(Math.abs(dx - 37) - 2.6, Math.max(3 - dy, dy - 14.5));
      keyDist[row + x] = Math.min(dRing, dShaft, dT1, dT2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.set(base);

    // 1. Two opposite-sliding horizontal slider bars + white knobs
    const slide = Math.sin(u + 1.0) * 18.0;
    const tracks = [
      { y: 55, kx: 64 + Math.round(slide) },
      { y: 87, kx: 64 - Math.round(slide) }
    ];
    for (const tr of tracks) {
      for (let y = tr.y - 6; y <= tr.y + 6; y++) {
        const row = y * S;
        for (let x = 34; x <= 94; x++) {
          const d = rrDist(x, y, 34, tr.y - 5.5, 94, tr.y + 5.5, 5.2);
          if (d > 0) continue;
          if (d > -1.8) { mask[row + x] = y > tr.y ? 1 : 2; continue; }
          if (x <= tr.kx) mask[row + x] = 1;
          else mask[row + x] = bayer[y & 3][x & 3] < 14.5 ? 2 : 1;
        }
      }
      // Raised white circular knob
      for (let dy = -12; dy <= 12; dy++) {
        const row = (tr.y + dy) * S;
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 11.4) continue;
          if (d > 8.6) mask[row + tr.kx + dx] = 2;
          else mask[row + tr.kx + dx] = (dy > 4.0 && bayer[(tr.y + dy) & 3][(tr.kx + dx) & 3] < 5.0) ? 2 : 1;
        }
      }
    }

    // 2. Small golden key overlapping lower-right with crisp black halo
    const keyFlash = t >= 10 && t <= 18 ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    for (let y = 84; y <= 128; y++) {
      const row = y * S;
      for (let x = 76; x <= 142; x++) {
        const d = keyDist[row + x];
        if (d > 2.8) continue;
        if (d > -2.0) { mask[row + x] = 2; continue; }
        let density = 1.6;
        if (keyFlash > 0.45 && y < 107) density = 0.0;
        else if (y > 109) density = 5.4;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    if (keyFlash > 0.35) {
      const sx = 128, sy = 85;
      for (let k = -5; k <= 5; k++) {
        mask[sy * S + sx + k] = Math.abs(k) >= 4 ? 2 : 1;
        mask[(sy + k) * S + sx] = Math.abs(k) >= 4 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return envconfig_mono;
}
]);
