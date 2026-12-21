window.pixelBatch("2341-iso",[
function(){
const subscription_iso = (() => {
  // 定期課金（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#101426", // 1 dark outline
    "#143892", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b6ff", // 4 blue bright bevel
    "#b0e8ff", // 5 cyan arc highlight
    "#924e0c", // 6 coin bronze deep rim/wall
    "#d68e18", // 7 coin antique gold mid
    "#facc34", // 8 coin bright gold face
    "#fff28e", // 9 coin specular bevel
    "#ffffff", // 10 pure white sliding sheen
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
    return [37.0 + lx * 0.90 + d * 0.88, 38.0 + ly + lx * 0.14 + d * 0.50];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI;
    const sheen = -20 + p * 46;
    grid.fill(0);

    // 1. Two thick extruded 3D blue clockwise orbital arrows
    const midR = 25.0;
    for (let s = 0; s < 2; s++) {
      const startA = rot + s * Math.PI - 2.35;
      const arcLen = 2.05;
      for (let d = 5; d >= 0; d--) {
        for (let i = 0; i <= 54; i++) {
          const a = startA + (i / 54) * arcLen;
          const bx = Math.cos(a) * midR, by = Math.sin(a) * midR;
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (Math.hypot(dx, dy) > 3.5) continue;
              const [px, py] = map(bx + dx, by + dy, d);
              let c = d > 0 ? 2 : 3;
              if (d === 0) {
                const lit = -(dx * 0.35 + dy * 0.72) / 3.5;
                c = lit > 0.35 ? 4 : (lit < -0.35 ? 2 : 3);
                if (i > 38) c = lit > 0.2 ? 5 : 4;
              }
              setPx(px, py, c);
            }
          }
        }
        // Arrowhead
        const endA = startA + arcLen;
        const bx = Math.cos(endA) * midR, by = Math.sin(endA) * midR;
        const tx = -Math.sin(endA), ty = Math.cos(endA);
        const nx = Math.cos(endA), ny = Math.sin(endA);
        for (let al = -1; al <= 9.0; al += 0.75) {
          const hw = (1 - Math.max(0, al) / 9.0) * 7.4;
          for (let pr = -hw; pr <= hw; pr += 0.75) {
            const [px, py] = map(bx + tx * al + nx * pr, by + ty * al + ny * pr, d);
            setPx(px, py, d > 0 ? 2 : (pr > 1.2 ? 4 : (pr < -1.5 ? 2 : 5)));
          }
        }
      }
    }

    // 2. Central thick 3D sculpted gold coin (NO currency symbol)
    const coinR = 15.2;
    for (let d = 6; d >= 0; d--) {
      for (let ly = -16; ly <= 16; ly++) {
        for (let lx = -16; lx <= 16; lx++) {
          const dd = Math.hypot(lx, ly);
          if (dd > coinR) continue;
          const [px, py] = map(lx, ly, d);
          let c;
          if (d > 0) c = d > 3 ? 6 : 7;
          else {
            c = 8;
            if (dd > coinR - 2.4) c = lx + ly < 0 ? 9 : 6;
            else if (dd > coinR - 3.6) c = 1;
            else {
              const dia = Math.abs(lx) + Math.abs(ly);
              if (dia < 6.0 && dia > 3.4) c = lx + ly < 0 ? 9 : 6;
              else if (dia <= 3.4) c = 8;
              else c = lx + ly > 4 ? 7 : 8;
            }
            const sDist = Math.abs((lx + ly * 0.7) - sheen);
            if (sDist < 2.2 && dd < coinR - 1.0) c = 10;
            else if (sDist < 4.2 && dd < coinR - 1.0 && c !== 1) c = 9;
          }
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
return subscription_iso;
},
function(){
const invoicebill_iso = (() => {
  // 請求書発行（iso）　12fps・48コマ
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
    "#7e92ba", // 2 paper deep wall
    "#c2d2ea", // 3 paper cool shade
    "#f0f6ff", // 4 paper bright
    "#ffffff", // 5 pure white top bevel
    "#98520c", // 6 gold shadow / wall
    "#e09818", // 7 gold mid
    "#ffda44", // 8 gold bright
    "#fffab2", // 9 gold glint
    "#1848a8", // 10 blue line shadow
    "#2a86ee", // 11 blue line vivid
    "#66c6ff", // 12 blue line top bevel
    "#106234", // 13 green shadow
    "#2ace62", // 14 green bright
    "#c2ffce", // 15 green pop glint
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
    return [36.5 + lx * 0.90 + d * 0.90, 38.0 + ly + lx * 0.16 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 30) % N) / N;
    grid.fill(0);

    const x0 = -21, y0 = -27, x1 = 21, y1 = 27;
    // 1. Thick extruded white invoice card slab
    for (let d = 7; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 5.5)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 5.5)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 4;
        if (ly <= y0 + 1) c = 5;
        else if (ly >= y1 - 3) c = 2;
        else if (ly === y1 - 4 || lx >= x1 - 1) c = 3;
        setPx(px, py, c);
      }
    }

    // 2. Raised 3D gold circular seal coin near top (NO text / currency mark)
    for (let d = 0; d >= -2; d--) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > 7.2) continue;
          const [px, py] = map(dx, -15 + dy, d);
          let c = d > -2 ? 6 : 8;
          if (d === -2) {
            if (dd > 5.4) c = dx + dy < 0 ? 9 : 6;
            else if (dd > 4.4) c = 6;
            else c = dx + dy < -1 ? 9 : (dx + dy > 2 ? 7 : 8);
          }
          setPx(px, py, c);
        }
      }
    }

    // 3. Three blue horizontal bars extending sequentially left -> right
    const barDefs = [
      { y: -2, fullW: 29, s: 0.04, e: 0.24 },
      { y: 7, fullW: 24, s: 0.22, e: 0.42 },
      { y: 16, fullW: 17, s: 0.40, e: 0.58 },
    ];
    for (const b of barDefs) {
      let frac = 0.08;
      if (p >= b.e && p < 0.88) frac = 1.0;
      else if (p >= b.s && p < b.e) frac = (p - b.s) / (b.e - b.s);
      const bw = Math.max(3, Math.round(b.fullW * frac));
      const bx0 = -14, bx1 = bx0 + bw;
      for (let ly = b.y; ly <= b.y + 3; ly++) {
        for (let lx = bx0; lx <= bx1; lx++) {
          if (!inRR(lx, ly, bx0, b.y, bx1, b.y + 3, 1)) continue;
          const [px, py] = map(lx, ly, 0);
          setPx(px, py, ly === b.y ? 12 : (ly === b.y + 3 ? 10 : 11));
        }
      }
    }

    // 4. Raised green stamp dot popping brightly at lower-right
    const stampPop = p >= 0.58 && p < 0.88;
    const stampPeak = p >= 0.58 && p < 0.72 ? Math.sin(((p - 0.58) / 0.14) * Math.PI) : 0;
    const sr = stampPop ? (4.8 + stampPeak * 1.2) : 3.4;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > sr) continue;
        const [px, py] = map(12 + dx, 18 + dy, stampPop ? -1.4 : 0);
        let c = stampPop ? 14 : 3;
        if (stampPop) {
          if (dd > sr - 1.1 && dy > 0) c = 13;
          else if (dd < 2.2) c = 15;
        }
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
return invoicebill_iso;
},
function(){
const planupgrade_iso = (() => {
  // プラン上位変更（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e142a", // 1 dark outline
    "#143892", // 2 badge deep wall
    "#2270de", // 3 badge vivid blue mid
    "#4caeff", // 4 badge top bevel
    "#8ed6ff", // 5 badge corner sheen
    "#94520c", // 6 crown bronze shadow
    "#e09818", // 7 crown antique gold
    "#ffdc44", // 8 crown vivid bright gold
    "#ffffe8", // 9 pure white gleam flash
    "#1894de", // 10 arrow shadow cyan
    "#8aeeff", // 11 arrow bright cyan
    "#ffffff", // 12 arrow pure white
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
    return [36.5 + lx * 0.90 + d * 0.90, 37.5 + ly + lx * 0.15 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const x0 = -25, y0 = -25, x1 = 25, y1 = 25;
    // 1. Thick extruded 3/4 isometric blue rounded-square badge
    for (let d = 8; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 10)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 10)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 2 || lx <= x0 + 1) c = 4;
        if (ly === y0 + 1 && lx >= x0 + 9 && lx <= x1 - 12) c = 5;
        if (ly >= y1 - 4) c = 2;
        if (ly === y1 - 5 && lx >= x0 + 8 && lx <= x1 - 8) c = 4;
        setPx(px, py, c);
      }
    }

    // 2. Raised 3D golden 3-peak crown rising one notch & gleaming white
    const rise = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 4.0);
    const flash = Math.pow(Math.max(0, Math.sin(u + 0.8)), 3);
    const baseY = 12 - rise;
    const crownPts = [];
    for (let dy = -18; dy <= 0; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        let inC = false;
        if (dy >= -5) inC = Math.abs(dx) <= 12;
        else {
          const ad = Math.abs(dx);
          if (dy >= -18 && ad <= (1 - (dy + 5) / -13) * 5.6) inC = true;
          if (dy >= -15 && Math.abs(ad - 9.5) <= (1 - (dy + 5) / -10) * 3.6) inC = true;
        }
        if (!inC) continue;
        let c = 8;
        if (flash > 0.5 && dy < -3 && dx < 4) c = 9;
        else if (dy >= -2 || dx > 7) c = 6;
        else if (dy >= -5) c = Math.abs(dx) % 5 === 0 ? 9 : 7;
        else if (dx < -4) c = 9;
        crownPts.push([dx - 5, baseY + dy, c]);
      }
    }
    for (const [lx, ly] of crownPts) {
      const [px, py] = map(lx, ly, -0.5);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) setPx(px + ox, py + oy, 1);
    }
    for (const [lx, ly, col] of crownPts) {
      const [px, py] = map(lx, ly, -1.8);
      setPx(px, py, col);
    }
    for (const [ox, oy] of [[-5, baseY - 19], [-14.5, baseY - 16], [4.5, baseY - 16]]) {
      const [px, py] = map(ox, oy, -1.8);
      setPx(px, py, 9); setPx(px, py - 1, 1); setPx(px - 1, py, 1); setPx(px + 1, py, 1);
    }

    // 3. Raised 3D upward cyan-white bouncing arrow on right
    const aBounce = Math.round((0.5 + 0.5 * Math.sin(u + 0.3)) * 3.8);
    const ay = 2 - aBounce;
    const arrowPts = [];
    for (let d = 0; d <= 5; d++) {
      for (let dx = -d; dx <= d; dx++) arrowPts.push([15 + dx, ay - 10 + d, dx < 0 ? 12 : 11]);
    }
    for (let y = ay - 4; y <= ay + 8; y++) {
      for (let dx = -2; dx <= 2; dx++) arrowPts.push([15 + dx, y, dx < 0 ? 12 : (dx === 2 ? 10 : 11)]);
    }
    for (const [lx, ly] of arrowPts) {
      const [px, py] = map(lx, ly, -0.5);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) setPx(px + ox, py + oy, 1);
    }
    for (const [lx, ly, col] of arrowPts) {
      const [px, py] = map(lx, ly, -1.8);
      setPx(px, py, col);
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
return planupgrade_iso;
},
function(){
const freetrial_iso = (() => {
  // 無料お試し（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e2218", // 1 dark green-black outline
    "#105630", // 2 tag deep wall shadow
    "#1ea250", // 3 tag vivid emerald mid
    "#4ce072", // 4 tag bright upper bevel
    "#9cf8ae", // 5 tag corner sheen
    "#bacee8", // 6 star cool shade
    "#ffffff", // 7 pure white star / glint
    "#1672ba", // 8 hourglass frame shadow
    "#44caff", // 9 hourglass bright cyan
    "#baf4ff", // 10 sand / glass highlight
    "#c2d0e2", // 11 metal grommet rim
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

  function map(lx, ly, d, sway) {
    return [37.5 + sway + lx * 0.90 + d * 0.88, 38.0 + ly + lx * 0.16 + d * 0.54];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(u) * 2.3);
    const starFlash = Math.pow(Math.max(0, Math.sin(u + 0.7)), 3);
    grid.fill(0);

    function inTag(lx, ly) {
      const ad = Math.abs(ly);
      if (lx < -18 && (lx + 29) < ad * 0.72) return false;
      if (lx < -25 && ad > 12) return false;
      if (!inRR(lx, ly, -29, -16.5, 25, 16.5, 6.0)) return false;
      // Cut out left string eyelet hole
      if (Math.hypot(lx + 21, ly) <= 2.5) return false;
      return true;
    }

    // 1. Extruded thick 3/4 isometric emerald tag plaque
    for (let d = 7; d >= 1; d--) {
      for (let ly = -17; ly <= 17; ly++) {
        for (let lx = -29; lx <= 25; lx++) {
          if (!inTag(lx, ly)) continue;
          const [px, py] = map(lx, ly, d, sway);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = -17; ly <= 17; ly++) {
      for (let lx = -29; lx <= 25; lx++) {
        if (!inTag(lx, ly)) continue;
        const [px, py] = map(lx, ly, 0, sway);
        let c = 3;
        if (ly <= -14.5) c = 4;
        if (ly <= -15 && lx >= -17 && lx <= 15) c = 5;
        if (ly >= 13.5) c = 2;
        if (ly === 12.5 && lx >= -17 && lx <= 19) c = 4;
        const hr = Math.hypot(lx + 21, ly);
        if (hr <= 4.5 && hr > 2.5) c = 11;
        setPx(px, py, c);
      }
    }

    // 2. Raised 3D white twinkling 4-point star
    const sR = 8.2 + starFlash * 2.0;
    const starPts = [];
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const dd = Math.pow(Math.abs(dx) / sR, 0.56) + Math.pow(Math.abs(dy) / (sR + 0.8), 0.56);
        if (dd <= 1.0) starPts.push([-6 + dx, dy, (dx > 1 && dy > 1) && starFlash < 0.4 ? 6 : 7]);
      }
    }
    for (const [lx, ly] of starPts) {
      const [px, py] = map(lx, ly, 0, sway);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) setPx(px + ox, py + oy, 1);
    }
    for (const [lx, ly, col] of starPts) {
      const [px, py] = map(lx, ly, -1.0, sway);
      setPx(px, py, col);
    }

    // 3. Raised 3D sky-cyan hourglass beside star (no digits/text)
    const hgPts = [];
    for (let dx = -6; dx <= 6; dx++) {
      hgPts.push([13 + dx, -10, 8]); hgPts.push([13 + dx, -9, 9]);
      hgPts.push([13 + dx, 9, 9]); hgPts.push([13 + dx, 10, 8]);
    }
    for (let dy = -8; dy <= 8; dy++) {
      const hw = Math.max(1, Math.round(Math.abs(dy) * 0.72));
      for (let dx = -hw; dx <= hw; dx++) {
        let c = Math.abs(dx) === hw ? 8 : 9;
        if (dy > 2 && Math.abs(dx) < hw) c = 10;
        if (dy < -2 && dy > -6 && Math.abs(dx) < hw - 1) c = 10;
        if (dy === 0 || dy === 1) c = 7;
        hgPts.push([13 + dx, dy, c]);
      }
    }
    for (const [lx, ly] of hgPts) {
      const [px, py] = map(lx, ly, 0, sway);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) setPx(px + ox, py + oy, 1);
    }
    for (const [lx, ly, col] of hgPts) {
      const [px, py] = map(lx, ly, -1.0, sway);
      setPx(px, py, col);
    }

    // 1px dark green-black outline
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
return freetrial_iso;
},
function(){
const teamworkspace_iso = (() => {
  // チーム空間（iso）　12fps・48コマ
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
    "#263056", // 3 frame mid navy
    "#445486", // 4 frame upper bevel
    "#0c1226", // 5 recessed screen bg
    "#163e98", // 6 blue shadow
    "#2a86ee", // 7 blue mid
    "#76d4ff", // 8 blue bright glow rim
    "#105630", // 9 green shadow
    "#24b85c", // 10 green mid
    "#7efa9e", // 11 green bright glow rim
    "#9c3e10", // 12 orange shadow
    "#ee7e1c", // 13 orange mid
    "#ffce6c", // 14 orange bright glow rim
    "#ffffff", // 15 pure white rim flash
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
    return [37.0 + lx * 0.90 + d * 0.90, 38.0 + ly + lx * 0.14 + d * 0.56];
  }

  function drawPerson(cx, baseY, headR, shW, base, glow, zOff) {
    const headY = baseY - 17 - (headR > 5.5 ? 2 : 0);
    const pts = [];
    for (let dy = -Math.ceil(headR); dy <= Math.ceil(headR); dy++) {
      for (let dx = -Math.ceil(headR); dx <= Math.ceil(headR); dx++) {
        const d = Math.hypot(dx, dy) / headR;
        if (d > 1.0) continue;
        let c = base + 1;
        if (d > 0.72 && glow > 0.35) c = glow > 0.7 ? 15 : base + 2;
        else if (dx + dy < -1.5) c = base + 2;
        else if (dx + dy > 2.2) c = base;
        pts.push([cx + dx, headY + dy, c]);
      }
    }
    for (let dy = -11; dy <= 0; dy++) {
      for (let dx = -shW; dx <= shW; dx++) {
        const nd = Math.hypot(dx / shW, (dy + 0.5) / 11.5);
        if (nd > 1.0) continue;
        let c = base + 1;
        if (nd > 0.78 && glow > 0.35) c = glow > 0.7 ? 15 : base + 2;
        else if (dx < -shW * 0.3) c = base + 2;
        else if (dx > shW * 0.3 || dy > -2) c = base;
        pts.push([cx + dx, baseY + dy, c]);
      }
    }
    for (const [lx, ly] of pts) {
      const [px, py] = map(lx, ly, zOff + 0.8);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) setPx(px + ox, py + oy, 1);
    }
    for (const [lx, ly, col] of pts) {
      const [px, py] = map(lx, ly, zOff);
      setPx(px, py, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    const x0 = -29, y0 = -21, x1 = 29, y1 = 21;
    // 1. Extruded thick 3/4 isometric dark-navy workspace frame
    for (let d = 8; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 8)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 8)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 2 || lx <= x0 + 1) c = 4;
        else if (ly >= y1 - 3) c = 2;
        if (inRR(lx, ly, -24, -15, 24, 15, 5)) c = 5;
        setPx(px, py, c);
      }
    }

    const centerGlow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const sideGlow = (p >= 0.24 && p < 0.72) ? Math.sin(((p - 0.24) / 0.48) * Math.PI) : 0;

    // 2. Three raised 3D rounded busts (blue left, orange right, green center-front!)
    drawPerson(-15, 11, 5.4, 8, 6, sideGlow, -0.4);
    drawPerson(15, 11, 5.4, 8, 12, sideGlow, -0.4);
    drawPerson(0, 13, 6.4, 10, 9, centerGlow, -1.6);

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
return teamworkspace_iso;
},
function(){
const auditlog_iso = (() => {
  // 操作履歴確認（iso）　12fps・48コマ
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
    "#7e92ba", // 2 paper deep wall shade
    "#c2d2ea", // 3 paper cool bevel
    "#f0f6ff", // 4 paper bright
    "#ffffff", // 5 pure white highlight
    "#1a4eae", // 6 blue shadow
    "#3494f2", // 7 blue mid
    "#12763e", // 8 green scanned shadow
    "#30d66c", // 9 green scanned bright
    "#1670bc", // 10 lens rim dark blue
    "#4cd0ff", // 11 lens rim vivid cyan
    "#baf6ff", // 12 lens glass sheen
    "#9c5618", // 13 handle bronze shade
    "#e09434", // 14 handle warm highlight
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
    return [33.0 + lx * 0.89 + d * 0.90, 36.5 + ly + lx * 0.16 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const scanY = p < 0.72 ? (-16 + (p / 0.72) * 34) : (18 - ((p - 0.72) / 0.28) * 34);
    grid.fill(0);

    const x0 = -20, y0 = -25, x1 = 20, y1 = 25;
    for (let d = 7; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 5.5)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 5.5)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = 4;
        if (ly <= y0 + 1) c = 5;
        else if (ly >= y1 - 3) c = 2;
        else if (ly === y1 - 4 || lx >= x1 - 1) c = 3;
        setPx(px, py, c);
      }
    }

    const barYs = [-16, -5, 6, 17];
    const barWs = [26, 23, 28, 21];
    for (let i = 0; i < 4; i++) {
      const by = barYs[i];
      const scanned = (p < 0.85) && (by <= scanY + 2);
      const topC = scanned ? 9 : 7, botC = scanned ? 8 : 6;
      for (let ly = by; ly <= by + 3; ly++) {
        for (let lx = -14; lx <= -14 + barWs[i]; lx++) {
          if (!inRR(lx, ly, -14, by, -14 + barWs[i], by + 3, 1)) continue;
          const [px, py] = map(lx, ly, 0);
          setPx(px, py, ly <= by + 1 ? topC : botC);
        }
      }
    }

    // Raised 3D cyan-rimmed magnifying glass with single crisp glass arc glare
    const [lx, ly] = map(16, scanY, -2.5);
    const magPts = [];
    for (let d = 9; d <= 19; d++) {
      const hx = lx + d * 0.78, hy = ly + d * 0.74;
      if (hx >= 70 || hy >= 72) continue;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.3) magPts.push([Math.round(hx + ox), Math.round(hy + oy), oy < 0 ? 14 : 13]);
        }
      }
    }
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > 11.2) continue;
        if (dd >= 7.6) {
          magPts.push([Math.round(lx + dx), Math.round(ly + dy), dx + dy < 0 ? 12 : (dx + dy > 5 ? 10 : 11)]);
        } else if (dx < -1 && dy < -1 && dd >= 4.2 && dd <= 6.2) {
          magPts.push([Math.round(lx + dx), Math.round(ly + dy), 5]);
        }
      }
    }
    for (const [px, py, col] of magPts) {
      if (col >= 10 && col <= 11) setPx(px + 2, py + 2, 10);
      else if (col === 13) setPx(px + 2, py + 2, 13);
    }
    for (const [px, py] of magPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = px + ox, ny = py + oy;
        if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && grid[ny * S + nx] >= 2 && grid[ny * S + nx] <= 9) {
          setPx(nx, ny, 1);
        }
      }
    }
    for (const [px, py, col] of magPts) setPx(px, py, col);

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
return auditlog_iso;
},
function(){
const shieldalert_iso = (() => {
  // 不正検知警告（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#2a0c12", // 1 dark crimson-black outline
    "#84121c", // 2 shield deep maroon wall
    "#ce2430", // 3 shield vivid red mid
    "#f85656", // 4 shield bright bevel
    "#ffa8a2", // 5 shield corner specular
    "#ee4248", // 6 expanding red alert ring
    "#d6babc", // 7 soft blink dim shade
    "#ffffff", // 8 pure white bold flash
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

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 16.5 + v * 22;
    if (v < 0.50) return 19.6;
    return 19.6 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  function map(lx, ly, d) {
    return [37.0 + lx * 0.90 + d * 0.90, 38.0 + ly + lx * 0.14 + d * 0.54];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 12) % N) / N;
    grid.fill(0);

    const shH = 48, topY = -24;

    // 1. Expanding red alert wave ring around shield silhouette
    if (p < 0.58) {
      const rp = p / 0.58;
      const scale = 1.07 + rp * 0.25;
      for (let ly = -33; ly <= 33; ly++) {
        for (let lx = -31; lx <= 31; lx++) {
          const sy = ly / scale;
          const v = (sy - topY) / shH;
          if (v < 0 || v > 1) continue;
          const hw = shieldHW(v) * scale;
          const dx = Math.abs(lx);
          const nearSide = Math.abs(dx - hw) < 1.9 && v >= 0.02 && v <= 0.98;
          const nearTop = v < 0.045 && dx <= hw;
          if (nearSide || nearTop) {
            const [px, py] = map(lx, ly, 2);
            setPx(px, py, 6);
          }
        }
      }
    }

    // 2. Thick extruded 3/4 isometric red heraldic crest shield
    for (let d = 7; d >= 1; d--) {
      for (let ly = 0; ly <= shH; ly++) {
        const v = ly / shH;
        const hw = shieldHW(v);
        for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
          const [px, py] = map(lx, topY + ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = 0; ly <= shH; ly++) {
      const v = ly / shH;
      const hw = shieldHW(v);
      for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
        const [px, py] = map(lx, topY + ly, 0);
        let c = 3;
        if (Math.abs(lx) > hw - 3.4 || v < 0.09) c = lx < 0 ? 4 : 2;
        else if (lx < 0) c = v < 0.25 ? 5 : 4;
        else if (lx > 6 || v > 0.72) c = 2;
        if (Math.abs(Math.abs(lx) - (hw - 4.2)) < 0.9 && v > 0.1 && v < 0.85) c = lx < 0 ? 5 : 2;
        setPx(px, py, c);
      }
    }

    // 3. Bold raised white exclamation mark flashing twice sharply
    const blinkDim = (t >= 6 && t <= 9) || (t >= 18 && t <= 21);
    const exCol = blinkDim ? 7 : 8;
    for (let ly = -16; ly <= 3; ly++) {
      const hw = ly < -13 ? 3.8 : (ly > 0 ? 2.3 : 3.2);
      for (let lx = Math.ceil(-hw - 1); lx <= Math.floor(hw + 1); lx++) {
        const [px, py] = map(lx, ly, -1.0);
        setPx(px, py, Math.abs(lx) <= hw ? exCol : 1);
      }
    }
    for (let lx = -4; lx <= 4; lx++) {
      const [px1, py1] = map(lx, -17, -1.0);
      setPx(px1, py1, 1);
      if (Math.abs(lx) <= 2.3) {
        const [px2, py2] = map(lx, 4, -1.0);
        setPx(px2, py2, 1);
      }
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > 4.1) continue;
        const [px, py] = map(dx, 10 + dy, -1.0);
        setPx(px, py, dd > 3.0 ? 1 : exCol);
      }
    }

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
return shieldalert_iso;
},
function(){
const kpigrowth_iso = (() => {
  // KPI上昇グラフ（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162a", // 1 dark outline
    "#143892", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#92aed4", // 5 pale grid tick line
    "#0e5630", // 6 green shadow wall
    "#1cb056", // 7 green rich mid
    "#56ee7a", // 8 green bright bevel
    "#ceffd6", // 9 green flash highlight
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
    return [37.0 + lx * 0.90 + d * 0.88, 39.0 + ly + lx * 0.14 + d * 0.54];
  }

  const pts = [[-19, 15], [-5, 1], [6, 8], [21, -16]];

  function stampSeg3D(ax, ay, bx, by, frac) {
    const steps = 38;
    const maxI = Math.floor(steps * Math.min(1, frac));
    for (let d = 4; d >= 0; d--) {
      for (let i = 0; i <= maxI; i++) {
        const s = i / steps;
        const lx = ax + (bx - ax) * s, ly = ay + (by - ay) * s;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx, dy) > 3.0) continue;
            const [px, py] = map(lx + dx, ly + dy, d);
            setPx(px, py, d > 0 ? 6 : (dy < -1 ? 8 : (dy > 1 ? 6 : 7)));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // 1. Sturdy extruded 3D blue L-shaped axis frame with tick notches
    for (let d = 6; d >= 0; d--) {
      for (let ly = -27; ly <= 25; ly++) {
        for (let lx = -29; lx <= -22; lx++) {
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 0 ? 2 : (lx <= -27 ? 4 : (lx >= -23 ? 2 : 3)));
        }
      }
      for (let ly = 19; ly <= 25; ly++) {
        for (let lx = -29; lx <= 26; lx++) {
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 0 ? 2 : (ly <= 20 ? 4 : (ly >= 24 ? 2 : 3)));
        }
      }
    }
    for (const gy of [-12, 4]) {
      for (let lx = -22; lx <= -18; lx++) {
        const [px, py] = map(lx, gy, 0);
        setPx(px, py, 5); setPx(px, py + 1, 3);
      }
    }

    // 2. Raised 3D green zigzag polyline drawing smoothly left -> right
    const drawProg = p < 0.50 ? (p / 0.50) : 1.0;
    const tipBounce = (p >= 0.48 && p < 0.80) ? Math.sin(((p - 0.48) / 0.32) * Math.PI) : 0;

    for (let i = 0; i < 3; i++) {
      const segStart = i / 3, segEnd = (i + 1) / 3;
      if (drawProg > segStart) {
        const localFrac = Math.min(1, (drawProg - segStart) / (segEnd - segStart));
        const shiftY = i === 2 ? -tipBounce * 3.2 : 0;
        stampSeg3D(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1] + shiftY, localFrac);
      }
    }

    // 3. Bouncing 3D upward-right corner arrowhead
    if (drawProg > 0.88) {
      const tx = 21, ty = -16 - Math.round(tipBounce * 3.8);
      for (let d = 4; d >= 0; d--) {
        for (let dy = -2; dy <= 10; dy++) {
          for (let dx = -10; dx <= 4; dx++) {
            const topBar = dy >= -2 && dy <= 2 && dx >= -9 && dx <= 3;
            const rightBar = dx >= -1 && dx <= 3 && dy >= -2 && dy <= 9;
            if (!topBar && !rightBar) continue;
            if (dx > 0 && dy > 2 && topBar && !rightBar) continue;
            const [px, py] = map(tx + dx, ty + dy, d);
            setPx(px, py, d > 0 ? 6 : (tipBounce > 0.45 ? 9 : (dy < 1 ? 8 : 7)));
          }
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
return kpigrowth_iso;
},
function(){
const donutchart_iso = (() => {
  // ドーナツグラフ（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1426", // 1 dark outline
    "#143a94", // 2 blue deep wall
    "#2476e2", // 3 blue rich mid
    "#62c0ff", // 4 blue bright bevel
    "#105630", // 5 green deep wall
    "#20ae56", // 6 green rich mid
    "#6cf08a", // 7 green bright bevel
    "#9c3e0e", // 8 orange deep wall
    "#ee7e1a", // 9 orange rich mid
    "#ffc458", // 10 orange bright bevel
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI * 2;
    const orangePop = (0.5 + 0.5 * Math.sin(p * Math.PI * 2 + 1.0)) * 5.2;

    grid.fill(0);
    const cx = 39.5, cy = 36.0;
    const rOut = 27.5, rIn = 12.8;
    const aspect = 0.62;
    const thick = 12;

    const slices = [
      { a0: -0.9, a1: 0.68, base: 8, pop: orangePop },
      { a0: 0.68, a1: 2.75, base: 5, pop: 0 },
      { a0: 2.75, a1: Math.PI * 2 - 0.9, base: 2, pop: 0 },
    ];

    // Draw back-to-front extruded 3D isometric ring chart!
    for (let z = 0; z <= thick; z++) {
      for (const sl of slices) {
        const midA = (sl.a0 + sl.a1) * 0.5 + rot;
        const sx = cx + Math.cos(midA) * sl.pop;
        const sy = cy + (thick - z) + Math.sin(midA) * sl.pop * aspect;
        const sA0 = sl.a0 + rot;
        const span = sl.a1 - sl.a0;
        const yMax = Math.ceil(rOut * aspect);
        for (let dy = -yMax; dy <= yMax; dy++) {
          const uy = dy / aspect;
          for (let dx = -28; dx <= 28; dx++) {
            const d = Math.hypot(dx, uy);
            if (d < rIn || d > rOut) continue;
            const ang = Math.atan2(uy, dx);
            const rel = ((ang - sA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            if (rel > span) continue;
            const nearSeam = rel < 0.055 || rel > span - 0.055;
            let c;
            if (z < thick) {
              if (nearSeam) c = 1;
              else c = (z < 4 || dx > 5) ? sl.base : sl.base + 1;
            } else {
              if (nearSeam) c = 1;
              else {
                const lit = -(dx * 0.45 + uy * 0.72) / rOut;
                c = sl.base + 1;
                if (d > rOut - 2.4 && uy > 2) c = sl.base;
                else if (d < rIn + 1.8 && uy < -1) c = sl.base;
                else if (lit > 0.35 || (d > rOut - 2.2 && uy < -2)) c = sl.base + 2;
                else if (lit < -0.35) c = sl.base;
              }
            }
            setPx(sx + dx, sy + dy, c);
          }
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
return donutchart_iso;
},
function(){
const funnelchart_iso = (() => {
  // ファネル分析（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162a", // 1 dark outline
    "#143a94", // 2 blue shadow wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue upper bevel
    "#1476c0", // 5 cyan shadow wall
    "#34baf8", // 6 cyan vivid mid
    "#90e8ff", // 7 cyan bright bevel
    "#105c34", // 8 green shadow wall
    "#24b85c", // 9 green vivid mid
    "#72f692", // 10 green bright bevel
    "#d6ffde", // 11 green glow flash
    "#ffffff", // 12 pure white falling drops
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

  // Three stacked true 3D conical funnel tiers!
  const tiers = [
    { yTop: 19, yBot: 31, rTop: 27.5, rBot: 20.5, base: 2 },
    { yTop: 35, yBot: 47, rTop: 19.8, rBot: 13.0, base: 5 },
    { yTop: 51, yBot: 63, rTop: 12.2, rBot: 7.4,  base: 8 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    const cx = 39.5, aspect = 0.36;
    const drops = [0, 0.33, 0.66].map(off => (p + off) % 1);
    let bottomFlash = 0;
    for (const dp of drops) {
      if (dp >= 0.72 && dp <= 0.94) bottomFlash = Math.max(bottomFlash, Math.sin(((dp - 0.72) / 0.22) * Math.PI));
    }

    // Draw tiers bottom -> top so upper cone rim overhangs cleanly!
    for (let ti = 2; ti >= 0; ti--) {
      const tr = tiers[ti];
      const litBot = ti === 2 ? bottomFlash : 0;
      for (let y = tr.yBot; y >= tr.yTop; y--) {
        const frac = (y - tr.yTop) / (tr.yBot - tr.yTop);
        const rx = tr.rTop + (tr.rBot - tr.rTop) * frac;
        const ry = rx * aspect;
        for (let dx = -rx; dx <= rx; dx += 0.65) {
          const nx = dx / rx;
          const curveY = y + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
          let c = tr.base + 1;
          if (litBot > 0.35) c = litBot > 0.68 && Math.abs(nx) < 0.65 ? 11 : 10;
          else if (nx < -0.45) c = tr.base + 2;
          else if (nx > 0.45) c = tr.base;
          setPx(cx + dx, curveY, c);
        }
      }
      // Top isometric elliptical collar & dark hollow bowl opening
      const rx = tr.rTop, ry = rx * aspect;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const dd = Math.hypot(dx / rx, dy / ry);
          if (dd > 1.0) continue;
          if (dd < 0.78) {
            setPx(cx + dx, tr.yTop + dy, ti === 0 ? (dy < -2 ? 2 : 1) : tr.base);
          } else {
            let c = dx < 0 ? tr.base + 2 : tr.base + 1;
            if (litBot > 0.35) c = 10;
            setPx(cx + dx, tr.yTop + dy, c);
          }
        }
      }
    }

    // Three white glowing drops falling top bowl -> spout bottom!
    for (let i = 0; i < drops.length; i++) {
      const dp = drops[i];
      const py = 9 + dp * 58;
      const dxOff = i === 1 ? -5 * Math.max(0, 1 - dp * 2.2) : (i === 2 ? 5 * Math.max(0, 1 - dp * 2.2) : 0);
      const px = cx + dxOff;
      // Show above top bowl or emerging out bottom spout (subtle drop glimpse)
      const visible = dp < 0.24 || dp > 0.84;
      if (visible) {
        const r = dp < 0.4 ? 3.2 : 2.5;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const dd = Math.hypot(dx, dy);
            if (dd <= r) setPx(px + dx, py + dy, dd < 1.8 ? 12 : 7);
          }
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
return funnelchart_iso;
}
]);
