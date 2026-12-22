window.pixelBatch("3331-16bit",[
function(){
const frostnova_16bit = (() => {
  // 極寒の氷結波紋　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 30, 56],      // 1: deep frost-navy outline
    [34, 88, 152],     // 2: glacial deep blue
    [68, 158, 226],    // 3: crisp azure mid
    [134, 216, 252],   // 4: bright ice cyan
    [202, 244, 255],   // 5: pale frost crystal
    [255, 255, 255],   // 6: pure white frost rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1; // frame 0 shows crisp wide 6-point nova ring!
    const exp = 0.65 + 0.35 * Math.sin(u * Math.PI);
    grid.fill(0);

    const cx = 35.5;
    const cy = 37.5;
    const rx = 27.0 * exp;
    const ry = 15.8 * exp;

    // 6-pointed sharp oblique radial ice crystal nova ring!
    const segs = 240;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const starMod = Math.pow(Math.abs(Math.cos(a * 3)), 3.0);
      const rM = 0.72 + starMod * 0.28;
      const x = cx + Math.cos(a) * rx * rM;
      const y = cy + Math.sin(a) * ry * rM;
      disc(x, y, 2.0, 2);
      disc(x, y, 1.3, 4);
      if (starMod > 0.35) setPx(x, y, 6);
    }

    // 6 sharp crystal spike rays shooting along floor plane
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const steps = 28;
      for (let j = 0; j <= steps; j++) {
        const p = j / steps;
        const x = cx + Math.cos(a) * (4 + p * rx * 0.96);
        const y = cy + Math.sin(a) * (2.5 + p * ry * 0.96);
        const w = (1 - p * 0.65) * 2.5;
        disc(x, y, w, 2);
        disc(x, y, Math.max(0.45, w * 0.65), 4);
        if (p > 0.15 && p < 0.92) setPx(x, y, 6);
        // Tiny frost chevron barbs near ray midpoints
        if (j === 14 || j === 20) {
          const ba1 = a + 0.52, ba2 = a - 0.52;
          for (let b = 1; b <= 5; b++) {
            setPx(x + Math.cos(ba1) * b, y + Math.sin(ba1) * b * 0.6, b < 3 ? 5 : 4);
            setPx(x + Math.cos(ba2) * b, y + Math.sin(ba2) * b * 0.6, b < 3 ? 5 : 4);
          }
        }
      }
    }

    // Expanding thin white inner frost echo ring
    const ir = ((u + 0.25) % 1) * 0.85;
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      setPx(cx + Math.cos(a) * rx * ir, cy + Math.sin(a) * ry * ir, ir < 0.5 ? 6 : 5);
    }

    // Central frozen jewel star
    disc(cx, cy, 4.0, 3);
    disc(cx, cy, 2.5, 5);
    disc(cx, cy, 1.4, 6);

    // Floating white cold-mist specks peeling upward off the frozen nova
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + 0.2;
      const mx = cx + Math.cos(a) * (14 + sp * 10);
      const my = cy + Math.sin(a) * (8 + sp * 6) - sp * 12;
      setPx(mx, my, sp < 0.5 ? 6 : 5);
    }

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostnova_16bit;
},
function(){
const sleepbubbles_16bit = (() => {
  // 眠りの夢泡エフェクト　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 34, 72],      // 1: soft twilight-plum outline
    [98, 108, 186],    // 2: periwinkle bubble shadow rim
    [146, 178, 240],   // 3: dream sky-blue mid rim
    [194, 172, 246],   // 4: soft lavender soap sheen
    [224, 240, 255],   // 5: pale translucent glint
    [255, 255, 255],   // 6: pure white bubble highlight / star
    [255, 240, 174],   // 7: tiny dreamy pale-gold star
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function bubble(cx, cy, r, tint) {
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const norm = d / r;
        const check = ((Math.round(cx + dx) + Math.round(cy + dy)) & 1) === 0;
        if (norm > 0.78) {
          // Luminous iridescent rim
          let c = tint ? 4 : 3;
          if (dx > 0.25 * r && dy > 0.25 * r) c = 2;
          else if (dx < -0.2 * r && dy < -0.2 * r) c = 5;
          setPx(cx + dx, cy + dy, c);
        } else if (norm > 0.62 && check) {
          setPx(cx + dx, cy + dy, tint ? 4 : 5);
        } else if (dx < -r * 0.25 && dy < -r * 0.25 && norm < 0.76 && norm > 0.35) {
          setPx(cx + dx, cy + dy, 6); // crisp curved upper-left specular glint
        } else if (dx > r * 0.25 && dy > r * 0.32 && norm < 0.72 && norm > 0.48) {
          setPx(cx + dx, cy + dy, tint ? 3 : 4); // secondary lower-right bounce sheen
        }
      }
    }
    // Single bright core highlight dot on tiny bubbles
    if (r >= 3.2) setPx(cx - r * 0.42, cy - r * 0.42, 6);
  }

  function star(cx, cy, big) {
    setPx(cx, cy, big ? 6 : 7);
    if (big) {
      setPx(cx - 1, cy, 7); setPx(cx + 1, cy, 7);
      setPx(cx, cy - 1, 7); setPx(cx, cy + 1, 7);
      setPx(cx - 2, cy, 5); setPx(cx + 2, cy, 5);
      setPx(cx, cy - 2, 5); setPx(cx, cy + 2, 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 5 dreamy floating bubbles swaying gently diagonally up-right & softly popping at top!
    const bubs = [
      { bx: 24, by: 54, dx: 20, dy: -36, r: 9.2, tint: 0, off: 0.22 },
      { bx: 36, by: 56, dx: 14, dy: -38, r: 6.4, tint: 1, off: 0.56 },
      { bx: 18, by: 46, dx: 16, dy: -32, r: 5.5, tint: 1, off: 0.80 },
      { bx: 30, by: 50, dx: 22, dy: -34, r: 7.4, tint: 0, off: 0.04 },
      { bx: 22, by: 58, dx: 12, dy: -26, r: 4.5, tint: 0, off: 0.40 },
    ];

    for (let i = 0; i < bubs.length; i++) {
      const b = bubs[i];
      const bp = (u + b.off) % 1;
      const sway = Math.sin(bp * TAU + i * 1.4) * 3.2;
      const x = b.bx + b.dx * bp + sway;
      const y = b.by + b.dy * bp;
      if (bp < 0.86) {
        const sc = bp < 0.12 ? 0.65 + (bp / 0.12) * 0.35 : 1.0;
        bubble(x, y, b.r * sc, b.tint);
      } else {
        // Gentle pop sparkle ring!
        const pp = (bp - 0.86) / 0.14;
        const sr = b.r * (0.85 + pp * 0.35);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          setPx(x + Math.cos(a) * sr, y + Math.sin(a) * sr, pp < 0.5 ? 6 : 4);
        }
      }
    }

    // Drifting tiny dreamy star specks floating softly between bubbles
    const stars = [
      { x: 16, y: 24, big: 1, off: 0.1 },
      { x: 52, y: 20, big: 1, off: 0.4 },
      { x: 46, y: 48, big: 0, off: 0.7 },
      { x: 14, y: 40, big: 0, off: 0.25 },
      { x: 34, y: 15, big: 1, off: 0.85 },
      { x: 56, y: 38, big: 0, off: 0.55 },
    ];
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sp = (u * 2 + s.off) % 1;
      const sy = s.y + Math.sin(phase * 2 + i) * 2.0;
      star(s.x, sy, s.big && sp < 0.65);
    }

    // 1px soft twilight-plum outline (skip enclosed inner holes!)
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const cnt = (grid[idx - 1] ? 1 : 0) + (grid[idx + 1] ? 1 : 0) + (grid[idx - S] ? 1 : 0) + (grid[idx + S] ? 1 : 0);
        if (cnt > 0 && cnt < 3) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleepbubbles_16bit;
},
function(){
const confuseorbit_16bit = (() => {
  // 混乱のくるくる星　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 34, 16],      // 1: warm bronze-brown outline
    [164, 108, 24],    // 2: deep amber star edge
    [228, 168, 36],    // 3: warm golden orbit track
    [254, 212, 58],    // 4: vivid yellow star
    [255, 242, 134],   // 5: bright lemon highlight
    [255, 255, 246],   // 6: pure white front sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawStar5(cx, cy, rOut, rIn, rot, frontGlow) {
    const ri = Math.ceil(rOut + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut + 0.5) continue;
        const a = Math.atan2(dy, dx) - rot;
        // 5-pointed star radial wave
        const sector = (((a % (TAU / 5)) + TAU / 5) % (TAU / 5)) / (TAU / 5); // 0..1
        const tri = Math.abs(sector - 0.5) * 2; // 1 at valley, 0 at spike
        const maxR = rIn + (rOut - rIn) * Math.pow(1 - tri, 1.35);
        if (d <= maxR) {
          const inner = d < maxR * 0.55;
          let c = frontGlow
            ? (inner ? 6 : 5)
            : (inner ? 5 : dx < 0 && dy < 0 ? 5 : d > maxR * 0.78 ? 2 : 4);
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
    if (frontGlow) {
      for (let k = -Math.round(rOut + 3); k <= Math.round(rOut + 3); k++) {
        setPx(cx + k, cy, Math.abs(k) < rOut * 0.6 ? 6 : 5);
        setPx(cx, cy + k, Math.abs(k) < rOut * 0.6 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 36.5;
    const rx = 25.0;
    const ry = 13.5;

    // Slight tilted thin glowing elliptical orbit track
    const tilt = -0.14;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function orbitPos(a) {
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    // Back-to-front track ribbon
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      const [px, py] = orbitPos(a);
      const front = Math.sin(a) > 0;
      disc(px, py, front ? 1.1 : 0.75, front ? 3 : 2);
      if (front || i % 2 === 0) setPx(px, py, front ? 5 : 4);
    }

    // Subtle trailing speed arcs behind each chasing star
    for (let k = 0; k < 3; k++) {
      const headA = phase + k * (TAU / 3);
      for (let j = 1; j <= 18; j++) {
        const lag = j / 18;
        const [tx, ty] = orbitPos(headA - lag * 0.72);
        const c = lag < 0.35 ? 6 : lag < 0.65 ? 5 : 4;
        disc(tx, ty, Math.max(0.45, (1 - lag) * 1.45), c);
      }
    }

    // Three yellow little stars chasing each other, sorted back-to-front!
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const [sx, sy] = orbitPos(a);
      const depth = (Math.sin(a) + 1) * 0.5; // 0 back .. 1 front
      const frontGlow = depth > 0.78;
      stars.push({ sx, sy, depth, frontGlow, rot: a * 0.5 - Math.PI * 0.5 });
    }
    stars.sort((p, q) => p.sy - q.sy);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const rO = 5.4 + s.depth * 3.0;
      const rI = rO * 0.44;
      drawStar5(s.sx, s.sy, rO, rI, s.rot, s.frontGlow);
    }

    // Crisp tiny floating dizzy sparkles near track
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const [sx, sy] = orbitPos(phase - i * 1.05);
      setPx(sx, sy + (i % 2 ? -6 : 6) * (0.5 + sp * 0.5), sp < 0.5 ? 6 : 5);
    }

    // 1px warm bronze-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return confuseorbit_16bit;
},
function(){
const poisondrips_16bit = (() => {
  // 滴る毒液エフェクト　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 12, 32],      // 1: deep toxic plum outline
    [68, 22, 98],      // 2: dark poison purple
    [136, 46, 184],    // 3: rich venomous violet
    [194, 96, 232],    // 4: vivid purple bubble glint
    [62, 164, 42],     // 5: dark toxic green swirl
    [136, 232, 52],    // 6: vivid venom lime
    [222, 255, 168],   // 7: crisp glossy specular highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drop(cx, cy, r, tailH, greenMix) {
    // Tapered falling teardrop tail upward
    const ti = Math.ceil(tailH);
    for (let j = 1; j <= ti; j++) {
      const v = j / Math.max(1, tailH);
      const w = r * (1 - v) * 0.72;
      if (w > 0.4) disc(cx, cy - j, w, greenMix && v < 0.4 ? 5 : 2);
      if (w > 0.8) disc(cx - 0.3, cy - j, w * 0.5, greenMix ? 6 : 3);
    }
    // Rounded viscous poison bulb
    disc(cx, cy, r, 2);
    disc(cx - 0.3, cy - 0.3, r * 0.82, greenMix ? 5 : 3);
    disc(cx - 0.5, cy - 0.5, r * 0.55, greenMix ? 6 : 4);
    setPx(cx - r * 0.35, cy - r * 0.35, 7);
    if (r >= 3.2) setPx(cx - r * 0.35 + 1, cy - r * 0.35, 7);
  }

  function bubble(cx, cy, r) {
    disc(cx, cy, r, 2);
    disc(cx - 0.3, cy - 0.3, r * 0.80, 3);
    disc(cx - 0.4, cy - 0.4, r * 0.52, 4);
    setPx(cx - r * 0.36, cy - r * 0.36, 7);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;

    // Upper viscous poison hanging blob swelling and releasing drops!
    const swell = Math.sin(u * TAU) * 0.5 + 0.5;
    for (let y = 10; y <= 24; y++) {
      for (let x = 18; x <= 53; x++) {
        const nx = (x - cx) / 16.5;
        const ny = (y - 14) / 6.5;
        const dripSag = Math.exp(-nx * nx * 5.0) * (0.4 + swell * 0.75);
        const d = Math.hypot(nx, ny - dripSag * 0.55);
        if (d > 1.0) continue;
        const mix = (x - cx) > 6 && y > 14;
        let c = mix ? 5 : 2;
        if (d < 0.76) c = mix ? 6 : 3;
        if (y < 14 && d < 0.58) c = 4;
        if (y === 12 && Math.abs(x - 29) < 3) c = 7;
        setPx(x, y, c);
      }
    }

    // Main central heavy falling toxic drop + staggered secondary drops
    const drops = [
      { ox: 0,   off: 0.00, r: 5.0, tail: 8.5, green: 1 },
      { ox: -10, off: 0.38, r: 3.6, tail: 6.0, green: 0 },
      { ox: 11,  off: 0.68, r: 3.8, tail: 6.5, green: 1 },
    ];
    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.off) % 1;
      if (dp < 0.78) {
        const k = dp / 0.78;
        const y = 21 + k * k * 36;
        const stretch = 0.8 + k * 0.6;
        drop(cx + dr.ox, y, dr.r * (0.9 + 0.15 * Math.sin(k * Math.PI)), dr.tail * stretch, dr.green);
      }
    }

    // Bottom splashing toxic puddle cluster
    const pY = 58.0;
    for (let y = 53; y <= 62; y++) {
      for (let x = 16; x <= 55; x++) {
        const d = Math.hypot((x - cx) / 18.5, (y - pY) / 4.2);
        if (d <= 1.0) {
          const green = Math.sin((x - cx) * 0.25 - phase) > 0.1;
          setPx(x, y, d > 0.75 ? 2 : green ? 6 : 3);
        }
      }
    }

    // Two small purple poison bubbles popping rhythmically at the bottom!
    const b1p = (u * 2 + 0.1) % 1;
    if (b1p < 0.75) {
      bubble(cx - 10, pY - 2 - b1p * 4, 2.2 + Math.sin(b1p * Math.PI) * 2.8);
    } else {
      const pp = (b1p - 0.75) / 0.25;
      setPx(cx - 12 - pp * 2, pY - 6, 4);
      setPx(cx - 8 + pp * 2, pY - 6, 7);
    }

    const b2p = (u * 2 + 0.6) % 1;
    if (b2p < 0.75) {
      bubble(cx + 11, pY - 2 - b2p * 4, 2.0 + Math.sin(b2p * Math.PI) * 2.6);
    } else {
      const pp = (b2p - 0.75) / 0.25;
      setPx(cx + 9 - pp * 2, pY - 5, 6);
      setPx(cx + 13 + pp * 2, pY - 5, 7);
    }

    // 1px deep toxic plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poisondrips_16bit;
},
function(){
const burnsparks_16bit = (() => {
  // 燃え移る火傷炎　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 14, 16],      // 1: deep ember outline
    [134, 22, 22],     // 2: dark crimson shadow
    [206, 46, 22],     // 3: bright burn red
    [244, 108, 24],    // 4: vivid flame orange
    [254, 178, 38],    // 5: bright amber
    [255, 228, 92],    // 6: golden inner lick
    [255, 250, 204],   // 7: hot pale-gold heart
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawFlamelet(bx, by, h, baseW, sway, phase) {
    // Rounded cozy base bulb
    disc(bx, by - baseW * 0.45, baseW, 2);
    disc(bx - 0.3, by - baseW * 0.45, baseW * 0.80, 3);
    disc(bx - 0.4, by - baseW * 0.45, baseW * 0.60, 4);
    disc(bx - 0.4, by - baseW * 0.35, baseW * 0.40, 6);
    // Pointed flickering flame tongue waving organically upward
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = by - baseW * 0.5 - j;
      const x = bx + Math.sin(v * 5.2 - phase * 2) * sway * v;
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.35) continue;
      const xi = Math.ceil(hw);
      for (let dx = -xi; dx <= xi; dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.82) * (1 - v * 0.68);
        let c = 2;
        if (heat > 0.72) c = 7;
        else if (heat > 0.54) c = 6;
        else if (heat > 0.38) c = 5;
        else if (heat > 0.24) c = 4;
        else if (heat > 0.12) c = 3;
        setPx(x + dx, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Three irregular flickering burn flamelets alternating heights rhythmically!
    drawFlamelet(19, 57, 25 + Math.sin(phase * 2 + 0.2) * 7, 7.6, -4.0, phase + 0.3);
    drawFlamelet(53, 55, 22 + Math.cos(phase * 2 + 1.0) * 6, 7.2, 4.2, phase + 2.1);
    drawFlamelet(36, 60, 34 + Math.sin(phase * 2 + 2.2) * 8, 9.8, 3.6, phase + 1.2);

    // Tiny floating red/orange embers curling away above the flamelets
    const embers = [
      { ox: -16, y0: 34, h: 20, off: 0.08 },
      { ox: -6,  y0: 28, h: 19, off: 0.42 },
      { ox: 6,   y0: 26, h: 18, off: 0.74 },
      { ox: 17,  y0: 32, h: 19, off: 0.26 },
      { ox: 0,   y0: 22, h: 14, off: 0.58 },
      { ox: -22, y0: 42, h: 18, off: 0.88 },
    ];
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const ep = (u * 2 + e.off) % 1;
      const ex = 35.5 + e.ox + Math.sin(ep * TAU + i) * 2.5;
      const ey = e.y0 - ep * e.h;
      const c = ep < 0.35 ? 6 : ep < 0.7 ? 4 : 3;
      setPx(ex, ey, c);
      if (ep < 0.4 && i % 2 === 0) setPx(ex, ey + 1, 3);
    }

    // 1px deep ember outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burnsparks_16bit;
},
function(){
const stunbolts_16bit = (() => {
  // 痺れの電撃スパーク　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 26, 16],      // 1: dark bronze-black outline
    [146, 90, 18],     // 2: deep amber edge
    [232, 168, 28],    // 3: rich electric gold
    [254, 218, 52],    // 4: vivid paralyze yellow
    [255, 246, 152],   // 5: bright lemon glow
    [255, 255, 255],   // 6: pure white spark core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function bolt(pts, r, active) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        disc(x, y, r, active ? 3 : 2);
        disc(x, y, Math.max(0.45, r * 0.65), active ? 4 : 3);
        if (active) setPx(x, y, 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const step = (t / 3) | 0;
    grid.fill(0);

    // Three distinct sharp jagged mini lightning bolts snapping alternately!
    // Bolt 1: top-left cluster
    const a1 = ((step) % 3) !== 2;
    const j1 = Math.sin(step * 2.1) * 2.4;
    bolt([[14, 16], [23 + j1, 21], [17 - j1, 29], [28, 35]], a1 ? 2.1 : 1.3, a1);

    // Bolt 2: top-right cluster
    const a2 = ((step + 1) % 3) !== 2;
    const j2 = Math.cos(step * 2.5) * 2.4;
    bolt([[58, 15], [49 + j2, 23], [55 - j2, 30], [45, 37]], a2 ? 2.1 : 1.3, a2);

    // Bolt 3: lower-center wide crackling bolt
    const a3 = ((step + 2) % 3) !== 2;
    const j3 = Math.sin(step * 3.1 + 1) * 2.6;
    bolt([[18, 49], [29, 44 + j3], [39, 55 - j3], [52, 46]], a3 ? 2.2 : 1.4, a3);

    // Tiny subtle electric arc connecting ring hints between clusters
    const arcPts = [
      [28, 35], [36 + Math.sin(step * 2.7) * 2.5, 31], [45, 37]
    ];
    bolt(arcPts, 1.0, (step % 2) === 0);

    // Crisp twinkling white spark grains bursting around the 3 bolts
    const sparks = [
      { x: 12, y: 31 }, { x: 35, y: 12 }, { x: 60, y: 33 },
      { x: 25, y: 58 }, { x: 48, y: 57 }, { x: 35, y: 42 },
      { x: 22, y: 12 }, { x: 52, y: 11 },
    ];
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const on = ((step + i) % 3) < 2;
      if (!on) continue;
      setPx(s.x, s.y, 6);
      if ((step + i) % 2 === 0) {
        setPx(s.x - 1, s.y, 5); setPx(s.x + 1, s.y, 5);
        setPx(s.x, s.y - 1, 5); setPx(s.x, s.y + 1, 5);
      }
    }

    // 1px dark bronze-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stunbolts_16bit;
},
function(){
const speedafterimage_16bit = (() => {
  // 加速の疾風リング　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 34, 58],      // 1: deep aero-navy outline
    [36, 102, 168],    // 2: crisp wind blue shade
    [78, 178, 236],    // 3: bright sky cyan
    [162, 228, 255],   // 4: pale sonic cyan
    [255, 255, 255],   // 5: pure white speed streak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function windRing(cx, cy, rx, ry, thick) {
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      const front = Math.cos(a) > 0;
      disc(x, y, thick, front ? 3 : 2);
      disc(x, y, Math.max(0.45, thick * 0.56), front ? 5 : 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cy = 35.5;

    // Sharp horizontal white & cyan speed lines racing continuously right -> left!
    const lines = [
      { y: 15, len: 20, off: 0.05 },
      { y: 23, len: 26, off: 0.42 },
      { y: 31, len: 22, off: 0.78 },
      { y: 38, len: 28, off: 0.18 },
      { y: 46, len: 24, off: 0.60 },
      { y: 55, len: 19, off: 0.88 },
    ];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const lp = (u * 2 + ln.off) % 1;
      const xR = 63 - lp * 44;
      const xL = xR - ln.len;
      for (let x = Math.max(7, Math.round(xL)); x <= Math.min(64, Math.round(xR)); x++) {
        const p = (x - xL) / ln.len;
        const c = p > 0.7 ? 5 : p > 0.35 ? 4 : 3;
        setPx(x, ln.y, c);
        if (i % 2 === 1 && p > 0.45 && p < 0.9) setPx(x, ln.y + 1, 3);
      }
    }

    // Three perspective vertical oval wind rings rushing backward right -> left!
    const rings = [];
    for (let k = 0; k < 3; k++) {
      const rp = (u + k / 3) % 1; // 0 front right (big) -> 1 receding left (smaller)
      const rx = 10.5 - rp * 4.0;
      const ry = 23.0 - rp * 8.5;
      const cx = 50.0 - rp * 34.0;
      const thick = 2.2 - rp * 0.85;
      rings.push({ cx, rx, ry, thick });
    }
    rings.sort((a, b) => a.cx - b.cx); // draw receding rings behind leading ring

    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      windRing(r.cx, cy, r.rx, r.ry, r.thick);
    }

    // 1px deep aero-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return speedafterimage_16bit;
},
function(){
const drainlink_16bit = (() => {
  // 生命吸収の光線　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 10, 20],      // 1: deep maroon-black outline
    [122, 18, 38],     // 2: dark blood crimson
    [198, 32, 58],     // 3: vivid life-drain red
    [244, 88, 108],    // 4: bright rose glow
    [255, 178, 188],   // 5: pale pink pulse
    [255, 255, 248],   // 6: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function beamY(p, phase) {
    // Undulating crimson ribbon right (62) -> left (13)
    return 35.5 + Math.sin(p * 8.5 + phase * 2) * 5.2 * Math.sin(p * Math.PI);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Wavy crimson energy tether linking right node (60) -> left drain node (14)
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const x = 14 + p * 46;
      const y = beamY(p, phase);
      const w = 1.6 + Math.sin(p * Math.PI) * 0.8 + Math.sin(p * 12 + phase * 3) * 0.4;
      disc(x, y, w + 0.6, 2);
      disc(x, y, w * 0.8, 3);
      if (i % 2 === 0 || w > 1.8) setPx(x, y, 4);
    }

    // Small crimson secondary spiraling strand winding around beam
    for (let i = 0; i <= 80; i++) {
      const p = i / 80;
      const x = 14 + p * 46;
      const y = beamY(p, phase) + Math.cos(p * 10 + phase * 3) * 6.5 * Math.sin(p * Math.PI);
      setPx(x, y, p < 0.4 ? 5 : 4);
      setPx(x, y + 1, 3);
    }

    // Continuous stream of bright red life orbs flowing right -> left!
    for (let k = 0; k < 5; k++) {
      const op = (u + k / 5) % 1; // 0 right -> 1 left
      const p = 1 - op;
      const x = 14 + p * 46;
      const y = beamY(p, phase);
      const r = 2.6 + (op > 0.65 ? (op - 0.65) * 2.5 : 0);
      disc(x, y, r + 0.6, 3);
      disc(x - 0.3, y - 0.3, r * 0.72, 4);
      disc(x - 0.4, y - 0.4, r * 0.42, 6);
    }

    // Right source tiny drain cluster node
    disc(59, 35.5, 4.2, 2);
    disc(58.5, 35.5, 2.8, 4);
    setPx(58, 35, 6);

    // Left bright pulsing absorption core node!
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 5), 1.6);
    const lr = 7.8 + pulse * 3.0;
    disc(16, 35.5, lr, 2);
    disc(15.5, 35.5, lr * 0.78, 3);
    disc(15.5, 35.5, lr * 0.56, 4);
    disc(15.5, 35.5, lr * 0.38, 5);
    disc(15.5, 35.5, lr * 0.22, 6);
    const fl = Math.round(5 + pulse * 5);
    for (let k = -fl; k <= fl; k++) {
      setPx(16 + k, 35.5, Math.abs(k) < 3 ? 6 : 5);
      setPx(16, 35.5 + k, Math.abs(k) < 3 ? 6 : 5);
    }

    // 1px deep maroon-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drainlink_16bit;
},
function(){
const charmhearts_16bit = (() => {
  // 魅了の桃色ハート波　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [76, 20, 44],      // 1: warm berry-plum outline
    [186, 48, 96],     // 2: deep rose heart shade
    [238, 92, 144],    // 3: vivid charm pink
    [255, 162, 198],   // 4: soft blush pink
    [255, 218, 236],   // 5: pale glossy rim
    [255, 255, 255],   // 6: pure white sparkle / shine
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function drawHeart(cx, cy, scale) {
    const ri = Math.ceil(scale * 1.4 + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        // Classic crisp symmetric heart implicit equation
        const nx = dx / scale;
        const ny = -dy / scale + 0.16;
        const v = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        if (v > 0) continue;
        // Soft glossy shading + cute top-left highlight
        const dRim = Math.abs(v);
        let c = 3;
        if (dRim < 0.35 && nx > 0.1 && ny < 0.1) c = 2;
        else if (dRim < 0.32 && nx < 0 && ny > 0.15) c = 5;
        else if (ny < -0.25 && nx > 0.0) c = 2;
        else if (nx < -0.15 && ny > 0.15) c = 4;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Cute specular white twin dot on upper-left lobe
    const hx = cx - scale * 0.45;
    const hy = cy - scale * 0.38;
    setPx(hx, hy, 6);
    if (scale >= 6) {
      setPx(hx + 1, hy - 1, 6);
      setPx(hx, hy + 1, 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Three swaying pink & white hearts (small, medium, large) floating upward gracefully!
    const hearts = [
      { bx: 35, by: 56, h: 36, sc: 9.2, sway: 4.5, off: 0.28 },
      { bx: 20, by: 58, h: 38, sc: 6.4, sway: -3.5, off: 0.62 },
      { bx: 50, by: 54, h: 34, sc: 5.8, sway: 3.5, off: 0.02 },
    ];

    for (let i = 0; i < hearts.length; i++) {
      const hr = hearts[i];
      const hp = (u + hr.off) % 1;
      const hx = hr.bx + Math.sin(hp * TAU + i * 1.4) * hr.sway;
      const hy = hr.by - hp * hr.h;
      const pop = hp < 0.12 ? 0.65 + (hp / 0.12) * 0.35 : hp > 0.86 ? 1.0 - (hp - 0.86) / 0.14 * 0.55 : 1.0;
      drawHeart(hx, hy, hr.sc * pop);
    }

    // Sweet floating light motes & tiny cross sparkles drifting up
    const motes = [
      { x: 14, y0: 46, h: 28, off: 0.12 },
      { x: 56, y0: 48, h: 29, off: 0.44 },
      { x: 28, y0: 50, h: 36, off: 0.72 },
      { x: 43, y0: 52, h: 35, off: 0.32 },
      { x: 18, y0: 32, h: 18, off: 0.84 },
      { x: 52, y0: 34, h: 20, off: 0.56 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (u + m.off) % 1;
      const mx = m.x + Math.sin(phase * 2 + i) * 1.6;
      const my = m.y0 - mp * m.h;
      setPx(mx, my, mp < 0.5 ? 6 : 5);
      if (i < 3 && mp < 0.55) {
        setPx(mx - 1, my, 4); setPx(mx + 1, my, 4);
        setPx(mx, my - 1, 4); setPx(mx, my + 1, 4);
      }
    }

    // 1px warm berry-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmhearts_16bit;
},
function(){
const fearwave_16bit = (() => {
  // 威圧の暗黒波　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 6, 12],       // 1: obsidian outline
    [34, 12, 22],      // 2: jet-black shadow wave
    [118, 18, 34],     // 3: deep menacing maroon
    [198, 28, 46],     // 4: dark ominous crimson
    [244, 58, 68],     // 5: sharp dread scarlet rim
    [255, 164, 158],   // 6: crackling pale-red edge glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function jaggedRing(cx, cy, baseR, amp, teeth, thick, rot, cDark, cMid, cHi) {
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      // Sharp menacing sawtooth/zigzag dread ripple contour
      const saw = Math.abs(Math.sin((a + rot) * teeth * 0.5)) * 2 - 1;
      const r = baseR + saw * amp;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      disc(x, y, thick, cDark);
      disc(x, y, Math.max(0.45, thick * 0.62), cMid);
      if (saw > 0.35) setPx(x, y, cHi);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const trem = Math.sin(phase * 6) * 0.7;
    grid.fill(0);

    const cx = 35.5 + trem;
    const cy = 35.5;

    // Three menacing jagged crimson & black concentric waves pulsing outward!
    const rings = [0, 0.33, 0.66];
    for (let k = 0; k < rings.length; k++) {
      const rp = (u + rings[k]) % 1;
      const r = 6.5 + rp * 17.5;
      const thick = 2.4 * (1 - rp * 0.42);
      const amp = 2.0 + rp * 1.1;
      jaggedRing(cx, cy, r, amp, 12, thick, k * 0.25 + (k % 2 ? 0.1 : -0.1) * Math.sin(phase * 2), 2, rp < 0.55 ? 4 : 3, rp < 0.45 ? 6 : 5);
    }

    // Outer static jagged dark silhouette anchor spikes
    jaggedRing(cx, cy, 22.0, 2.5, 12, 1.2, phase * 0.5 * 0.25, 2, 4, 5);

    // Central dark oppressive pulsing heart core
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    disc(cx, cy, 6.2 + pulse * 1.4, 4);
    disc(cx, cy, 4.4 + pulse * 1.0, 2);
    // Tiny sinister crimson glare line across center
    for (let k = -2; k <= 2; k++) {
      setPx(cx + k, cy, Math.abs(k) === 0 ? 6 : 5);
    }

    // 1px obsidian outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fearwave_16bit;
}
]);
