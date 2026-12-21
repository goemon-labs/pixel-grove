window.pixelBatch("2781-mono",[
function(){
const burrito_wrap_mono = (() => {
  // ブリトー　12fps・48コマ
  const S = 160;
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.26;
  const cx = 82, cy = 92;
  const ca = Math.cos(-0.34), sa = Math.sin(-0.34);
  const halfLen = 22.5 * sc, rad = 11.8 * sc;

  const base = new Uint8Array(S * S);

  // 1. Cylindrical toasted pale flour tortilla wrap with grill sear marks
  for (let py = 20; py < S - 14; py++) {
    for (let px = 14; px < S - 10; px++) {
      const dx = px - cx, dy = py - cy;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      if (u < -halfLen || u > halfLen) continue;
      const f = (u + halfLen) / (2 * halfLen);
      const nv = v / rad;
      if (Math.abs(nv) > 1.0) continue;
      if (f > 0.84) {
        const cf = (f - 0.84) / 0.16;
        if (cf * cf + nv * nv > 1.0) continue;
      }
      const idx = py * S + px;
      const isEdge = Math.abs(nv) > 0.90 || (f > 0.84 && Math.hypot((f - 0.84) / 0.16, nv) > 0.85);
      if (isEdge) { base[idx] = 2; continue; }

      let dens = nv > 0.52 ? 4.2 : nv > 0.22 ? 1.8 : 0.2;
      const sear = Math.sin(((u + v * 0.45) / sc) * 0.28) * Math.cos(nv * 2.2);
      if (sear > 0.62 && Math.abs(nv) < 0.78) dens = 9.2;
      else if (sear > 0.42 && Math.abs(nv) < 0.82) dens = Math.max(dens, 4.8);
      if (Math.abs(f - 0.76) < 0.025 && nv > -0.4) dens = 13.5; // folded overlap seam
      base[idx] = bayer[py & 3][px & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
    }
  }

  // 2. Oblique cut cross-section face on front-left exposing packed fillings
  const fx = cx - halfLen * ca + 3.5;
  const fy = cy - halfLen * sa + 1.0;
  const rxC = 9.2 * sc, ryC = 11.8 * sc;
  const cutMask = new Uint8Array(S * S);
  for (let dy = -Math.ceil(ryC) - 3; dy <= Math.ceil(ryC) + 3; dy++) {
    for (let dx = -Math.ceil(rxC) - 3; dx <= Math.ceil(rxC) + 3; dx++) {
      const nx = dx / rxC, ny = dy / ryC;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const px = Math.round(fx + dx), py = Math.round(fy + dy);
      const idx = py * S + px;
      if (d > 0.86) { base[idx] = 2; continue; }
      if (d > 0.74) { base[idx] = bayer[py & 3][px & 3] < (ny > 0.3 ? 3.2 : 0.2) ? 2 : 1; continue; }
      let dens;
      if (ny < -0.28) {
        dens = Math.sin(dx / sc * 1.4 + dy / sc) > 0.25 ? 2.2 : dx > 4 ? 7.8 : 5.2; // lettuce
      } else if (nx < -0.05 && ny < 0.32) {
        dens = ny > 0.12 ? 10.6 : 7.6; // diced red tomato
        cutMask[idx] = 1;
      } else if (ny > 0.25) {
        const isBean = Math.hypot((nx - 0.28) * 1.4, (ny - 0.45) * 1.5) < 0.28
                    || Math.hypot((nx + 0.25) * 1.4, (ny - 0.52) * 1.5) < 0.24;
        dens = isBean ? 14.2 : (Math.sin(dx / sc * 1.6 + dy / sc * 1.2) > 0.2 ? 7.8 : 11.4); // beef & beans
      } else {
        const isCh = (dx + dy > 0 && Math.sin(dx / sc * 1.1 - dy / sc) > 0.15);
        dens = isCh ? 1.8 : (Math.sin(dx / sc * 1.5 + dy / sc * 1.3) > 0.3 ? 7.4 : 10.6); // cheese & meat
      }
      base[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glintShift = Math.sin(phase) * 0.35;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (cutMask[i]) {
        const x = i % S;
        const nx = (x - fx) / rxC;
        if (Math.abs(nx + 0.35 - glintShift * 0.25) < 0.18) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    // 2 curling white steam wisps rising from warm cut cross-section
    const wisps = [
      { bx: fx - 12, by: fy - ryC - 4, h: 38, off: 0.2, amp: 4.5 },
      { bx: fx + 8,  by: fy - ryC - 12, h: 36, off: 2.8, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burrito_wrap_mono;
},
function(){
const seafood_paella_mono = (() => {
  // パエリア　12fps・48コマ
  const S = 160;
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

  const cx = 80;
  const sc = 2.08;
  const ox = (x) => cx + (x - 38) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(45), rx = 27.5 * sc, ry = 14.5 * sc;

  const base = new Uint8Array(S * S);
  const riceMask = new Uint8Array(S * S);

  // 1. Two sturdy loop side handles
  for (const side of [-1, 1]) {
    for (let a = -68; a <= 68; a += 2) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (26.5 + Math.cos(ang) * 5.6) * sc;
      const hy = cy + 2 + Math.sin(ang) * 5.5 * sc;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.0) continue;
          const xi = Math.round(hx + dx), yi = Math.round(hy + dy);
          base[yi * S + xi] = d > 1.7 ? 2 : (a < 0 ? 1 : (bayer[yi & 3][xi & 3] < 10.5 ? 2 : 1));
        }
      }
    }
  }

  // 2. Shallow wide matte-black iron paellera pan body & rim
  for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 15); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.6 * sc)) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      base[y * S + x] = d > 0.91 ? 2 : (bayer[y & 3][x & 3] < (ny > 0.72 || nx > 0.5 ? 13.5 : 10.8) ? 2 : 1);
    }
  }
  for (let y = Math.round(cy - ry - 2); y <= Math.round(cy + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d > 0.79) {
        if (d > 0.93 || d < 0.82) base[y * S + x] = 2;
        else base[y * S + x] = bayer[y & 3][x & 3] < ((ny < -0.15 || nx < -0.25) ? 2.2 : 10.2) ? 2 : 1;
      }
    }
  }

  // 3. Pale vivid saffron rice bed (bright high-contrast against dark pan!)
  const rrx = rx * 0.86, rry = ry * 0.83;
  for (let y = Math.round(cy - rry - 2); y <= Math.round(cy + rry + 2); y++) {
    for (let x = Math.round(cx - rrx - 2); x <= Math.round(cx + rrx + 2); x++) {
      const nx = (x - cx) / rrx, ny = (y - cy) / rry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.89) { base[idx] = 2; continue; }
      const grain = Math.sin(x / sc * 1.5 + Math.cos(y / sc * 1.2)) + Math.cos(y / sc * 1.9 - x / sc * 0.4);
      base[idx] = (grain < -0.90) ? 2 : (bayer[y & 3][x & 3] < (grain < -0.15 ? 3.2 : 0.6) ? 2 : 1);
      riceMask[idx] = grain > 0.4 ? 1 : 0;
    }
  }

  // 4. Tiny dark-rimmed peas
  const peas = [[26, 43], [36, 39], [47, 43], [33, 50], [43, 49], [29, 47]];
  for (const [px0, py0] of peas) {
    const px = Math.round(ox(px0)), py = Math.round(oy(py0));
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) { base[(py + dy) * S + (px + dx)] = d > 1.8 ? 2 : 1; riceMask[(py + dy) * S + (px + dx)] = 0; }
      }
    }
  }

  // 5. Opened black mussels with plump light meat inside
  function drawMussel(mx0, my0, rot) {
    const mx = ox(mx0), my = oy(my0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const lx = (dx * ca + dy * sa) / (5.4 * sc), ly = (-dx * sa + dy * ca) / (3.4 * sc);
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy);
        const idx = yi * S + xi;
        riceMask[idx] = 0;
        if (d < 0.46 && ly > -0.3) base[idx] = d > 0.34 ? 2 : (bayer[yi & 3][xi & 3] < 2.2 ? 2 : 1);
        else if (d > 0.72 && ly < 0) base[idx] = bayer[yi & 3][xi & 3] < 4.5 ? 2 : 1;
        else base[idx] = 2;
      }
    }
  }
  drawMussel(24, 40, -0.4);
  drawMussel(52, 40, 0.4);
  drawMussel(38, 35, 0.1);

  // 6. Bright sunny lemon wedge front-center
  const lx = cx, ly = cy + 6 * sc;
  for (let dy = -8; dy <= 10; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      if (dy < -2 && Math.abs(dx) > 10) continue;
      const d = (dx / 15) ** 2 + (dy / 9) ** 2;
      if (d > 1.0) continue;
      const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
      base[yi * S + xi] = (d > 0.74 || dy < -1.2) ? 2 : 1;
      riceMask[yi * S + xi] = 0;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  function drawShrimp(sx0, sy0, rot, glint) {
    const scx = ox(sx0), scy = oy(sy0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a <= 48; a++) {
        const u = a / 48;
        const ang = -0.6 + u * Math.PI * 1.4;
        const rr = (5.4 - u * 1.2) * sc, w = (2.8 - u * 1.4) * sc + (pass === 0 ? 1.8 : 0);
        const px = scx + Math.cos(ang) * rr * ca - Math.sin(ang) * rr * sa;
        const py = scy + Math.cos(ang) * rr * sa + Math.sin(ang) * rr * ca;
        const ri = Math.ceil(w + 1);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) > w) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (pass === 0) { plot(xi, yi, BLACK); continue; }
            const stripe = Math.sin(u * 16.0) < -0.58;
            let dens = stripe ? 12.2 : dy > 1.8 ? 9.2 : dy < -1.0 ? 1.2 : 5.0;
            if (glint && u > 0.2 && u < 0.48 && dy < -0.5) dens = 0.0;
            plot(xi, yi, bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = ox(14) + (t / N) * 46 * sc;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (riceMask[i]) {
        const x = i % S;
        if (Math.abs(x - shineX) < 12) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const gl = Math.sin(phase * 2) > 0;
    drawShrimp(29, 46, -0.6, gl);
    drawShrimp(47, 46, 0.7, !gl);

    const wisps = [
      { bx: ox(25), by: oy(29), h: 35, off: 0.2, amp: 4.2 },
      { bx: ox(38), by: oy(25), h: 37, off: 2.4, amp: 4.6 },
      { bx: ox(51), by: oy(29), h: 33, off: 4.5, amp: 3.8 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seafood_paella_mono;
},
function(){
const shrimp_ajillo_mono = (() => {
  // えびのアヒージョ　12fps・48コマ
  const S = 160;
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

  const cx = 80;
  const sc = 2.34;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const rimY = oy(39), rx = 25.5 * sc, ry = 12.2 * sc;
  const botY = Math.round(oy(60));
  const orx = rx * 0.85, ory = ry * 0.83;

  const base = new Uint8Array(S * S);
  const oilMask = new Uint8Array(S * S);

  // 1. Small brown earthenware cazuela body
  for (let y = Math.round(rimY); y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const hw = rx * (1.0 - 0.14 * v * v);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.8 * sc + 4.8 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y > botArc) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.945 || y > botArc - 2.6) { base[idx] = 2; continue; }
      const dens = (v > 0.78 || u > 0.54) ? 11.4 : (u > 0.22 || v > 0.58 ? 8.2 : (u < -0.25 && v < 0.6 ? 3.8 : 6.0));
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 2. Thick clay rim collar oval + oil mask
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.77) {
        if (d > 0.93 || d < 0.80) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < ((ny < -0.15 || nx < -0.25) ? 2.2 : 8.2) ? 2 : 1;
      }
      const onx = (x - cx) / orx, ony = (y - rimY) / ory;
      if (onx * onx + ony * ony <= 1.0) { oilMask[idx] = 1; base[idx] = 1; }
    }
  }

  const shrimps = [[26, 37, -0.4], [45, 36, 0.9], [35, 43, 2.2]];
  const garlic = [[35, 33], [21, 42], [49, 43]];
  const herbs = [[30, 34], [42, 42], [28, 45], [47, 34]];
  const bubbles = [[18, 38, 0.0], [32, 39, 1.1], [40, 34, 2.3], [52, 39, 3.4], [25, 46, 4.5], [44, 46, 5.4]];

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  function drawShrimp(sx0, sy0, rot) {
    const scx = ox(sx0), scy = oy(sy0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a <= 48; a++) {
        const u = a / 48;
        const ang = -0.6 + u * Math.PI * 1.45;
        const rr = (5.2 - u * 1.2) * sc, w = (2.8 - u * 1.3) * sc + (pass === 0 ? 1.8 : 0);
        const px = scx + Math.cos(ang) * rr * ca - Math.sin(ang) * rr * sa;
        const py = scy + Math.cos(ang) * rr * sa + Math.sin(ang) * rr * ca;
        const ri = Math.ceil(w + 1);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) > w) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (pass === 0) { plot(xi, yi, BLACK); continue; }
            const stripe = Math.sin(u * 18.0) < -0.58;
            const dens = stripe ? 12.2 : dy > 1.8 ? 9.2 : dy < -1.0 ? 1.0 : 4.8;
            plot(xi, yi, bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (let i = 0; i < base.length; i++) {
      if (oilMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / orx, ny = (y - rimY) / ory;
        const d = nx * nx + ny * ny;
        const shimmer = Math.sin(nx * 7.0 + phase * 2) * Math.cos(ny * 7.0 - phase * 2);
        const dens = d > 0.86 ? 8.2 : shimmer > 0.35 ? 0.4 : 2.6;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    for (const [sx0, sy0, rot] of shrimps) drawShrimp(sx0, sy0, rot);

    for (const [gx0, gy0] of garlic) {
      const gx = ox(gx0), gy = oy(gy0);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = (dx * dx) / 49 + (dy * dy) / 25;
          if (d <= 1.0) plot(gx + dx, gy + dy, d > 0.65 ? BLACK : WHITE);
        }
      }
    }
    for (const [hx0, hy0] of herbs) {
      const hx = Math.round(ox(hx0)), hy = Math.round(oy(hy0));
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) plot(hx + dx, hy + dy, BLACK);
    }

    for (const [bx0, by0, off] of bubbles) {
      const p = Math.sin(phase * 3 + off);
      if (p > 0.15) {
        const bx = Math.round(ox(bx0)), by = Math.round(oy(by0));
        const r = p > 0.65 ? 4 : 2.5;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r - 1.2) plot(bx + dx, by + dy, WHITE);
            else if (d <= r) plot(bx + dx, by + dy, BLACK);
          }
        }
      }
    }

    const wisps = [
      { bx: ox(28), by: oy(26), h: 36, off: 0.4, amp: 4.2 },
      { bx: ox(44), by: oy(25), h: 38, off: 2.9, amp: 4.5 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shrimp_ajillo_mono;
},
function(){
const roast_chicken_mono = (() => {
  // ローストチキン　12fps・48コマ
  const S = 160;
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.38;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 84 + (y - 36) * sc;

  const base = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S);

  // 1. Fresh herb sprig tucked beneath right-front flank
  const sprig = [[46, 56], [51, 54], [56, 51], [59, 48]];
  for (let i = 0; i < sprig.length - 1; i++) {
    const [x0, y0] = sprig[i], [x1, y1] = sprig[i + 1];
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const px = Math.round(ox(x0 + (x1 - x0) * u)), py = Math.round(oy(y0 + (y1 - y0) * u));
      for (let dy = -6; dy <= 5; dy++) {
        for (let dx = -3; dx <= 5; dx++) {
          if (Math.abs(dx - 1) / 4 + Math.abs(dy + 1) / 5 <= 1.0) {
            base[(py + dy) * S + (px + dx)] = (Math.abs(dy) >= 4 || dx >= 4 || dx <= -2) ? 2 : (bayer[(py + dy) & 3][(px + dx) & 3] < (dy > 0 ? 11.4 : 4.2) ? 2 : 1);
          }
        }
      }
    }
  }

  // 2. Plump whole roasted chicken body dome
  const cx = ox(35), cy = oy(44);
  for (let y = Math.round(oy(25)); y <= Math.round(oy(60)); y++) {
    for (let x = Math.round(ox(10)); x <= Math.round(ox(58)); x++) {
      const nx = (x - cx) / (22.0 * sc), ny = (y - cy) / (14.5 * sc);
      const d = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.15);
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.895) { base[idx] = 2; continue; }
      let dens = (ny > 0.52 || nx > 0.56) ? 11.8 : (ny > 0.22 || nx > 0.30 ? 8.6 : (ny < -0.15 && nx < 0.22 ? 4.4 : 6.4));
      if (nx > -0.52 && nx < 0.05 && ny > -0.68 && ny < -0.25) dens = 2.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      sheenMask[idx] = (ny < 0.12 && d < 0.80) ? 1 : 0;
    }
  }

  // 3. Tucked roasted wing on left flank
  const wx = ox(23), wy = oy(48);
  for (let dy = -14; dy <= 14; dy++) {
    for (let dx = -22; dx <= 22; dx++) {
      const nx = dx / (8.8 * sc), ny = dy / (5.2 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const xi = Math.round(wx + dx), yi = Math.round(wy + dy);
      const idx = yi * S + xi;
      sheenMask[idx] = 0;
      if (d > 0.78) base[idx] = 2;
      else base[idx] = bayer[yi & 3][xi & 3] < (ny > 0.42 ? 10.6 : ny < -0.2 ? 3.8 : 6.6) ? 2 : 1;
    }
  }

  // 4. Back peeking drumstick bone knob
  for (let k = 0; k <= 14; k++) {
    const bx = Math.round(ox(49) + k), by = Math.round(oy(35) - k * 0.2);
    for (let dy = -3; dy <= 4; dy++) base[(by + dy) * S + bx] = (Math.abs(dy) >= 3 || k === 14) ? 2 : (dy > 1 ? (bayer[(by + dy) & 3][bx & 3] < 3.5 ? 2 : 1) : 1);
  }

  // 5. Prominent plump front roasted drumstick thigh + clean white bone tip
  const dcx = ox(43), dcy = oy(47);
  for (let dy = -18; dy <= 18; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const nx = dx / (9.8 * sc), ny = dy / (6.8 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const xi = Math.round(dcx + dx), yi = Math.round(dcy + dy);
      const idx = yi * S + xi;
      if (d > 0.80) { base[idx] = 2; sheenMask[idx] = 0; continue; }
      const dens = (ny > 0.48 || nx > 0.55) ? 11.4 : (ny > 0.18 ? 8.2 : (ny < -0.2 && nx < 0.25 ? 4.0 : 6.0));
      base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      sheenMask[idx] = ny < -0.05 ? 2 : 0;
    }
  }
  for (let k = 0; k <= 24; k++) {
    const bx = Math.round(ox(50) + k), by = Math.round(oy(46) - k * 0.3);
    const half = k >= 20 ? 5 : 3;
    for (let dy = -half; dy <= half; dy++) {
      base[(by + dy) * S + bx] = (Math.abs(dy) >= half - 1 || k === 24) ? 2 : (dy >= 1 ? (bayer[(by + dy) & 3][bx & 3] < 2.8 ? 2 : 1) : 1);
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineU = -0.85 + (t / N) * 1.7;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      const m = sheenMask[i];
      if (m) {
        const x = i % S, y = (i / S) | 0;
        if (m === 1) {
          const nx = (x - cx) / (22.0 * sc), ny = (y - cy) / (14.5 * sc);
          if (Math.abs((nx * 0.8 + ny * 0.5) - shineU) < 0.16) { data[i] = WHITE; continue; }
        } else {
          const nx = (x - dcx) / (9.8 * sc), ny = (y - dcy) / (6.8 * sc);
          if (Math.hypot(nx + 0.22 - shineU * 0.3, ny + 0.35) < 0.22) { data[i] = WHITE; continue; }
        }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const wisps = [
      { bx: ox(27), by: oy(26), h: 40, off: 0.2, amp: 4.5 },
      { bx: ox(42), by: oy(25), h: 38, off: 3.1, amp: 4.2 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roast_chicken_mono;
},
function(){
const tbone_steak_mono = (() => {
  // Tボーンステーキ　12fps・48コマ
  const S = 160;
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

  const sc = 2.32;
  const cx = 80, cy = 88;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => cy + (y - 40) * sc;
  const rx = 25.5 * sc, ry = 16.0 * sc;
  const thick = Math.round(10 * sc);

  function inSteakShape(nx, ny) {
    const topFlat = ny < -0.15 ? 0.92 : 1.0 - 0.14 * Math.pow(ny + 0.15, 2);
    const waist = 1.0 - 0.16 * Math.exp(-Math.pow((ny - 0.1) / 0.35, 2)) * (nx > 0 ? 0.6 : 1.0);
    return (nx / (topFlat * waist)) ** 2 + (ny / 0.88) ** 2 <= 1.0;
  }

  const base = new Uint8Array(S * S);

  // 1. Thick juicy seared meat side wall using vertical column spans (super fast!)
  for (let x = 16; x < S - 16; x++) {
    let topEdge = S, botEdge = -1;
    for (let y = 30; y < S - 14; y++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (inSteakShape(nx, ny)) {
        if (y < topEdge) topEdge = y;
        if (y > botEdge) botEdge = y;
      }
    }
    if (botEdge < topEdge) continue;
    for (let y = botEdge; y <= Math.min(S - 10, botEdge + thick); y++) {
      const k = y - botEdge;
      const nx = (x - cx) / rx;
      const idx = y * S + x;
      if (k >= thick - 2 || k === 0) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (k > thick - 6 || nx > 0.45 ? 12.6 : 9.4) ? 2 : 1;
    }
  }

  // 2. Top seared steak surface with bold diagonal diamond grill marks
  for (let y = 30; y < S - 24; y++) {
    for (let x = 16; x < S - 16; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (!inSteakShape(nx, ny)) continue;
      const idx = y * S + x;
      if (!inSteakShape(nx * 1.045, ny * 1.06)) { base[idx] = 2; continue; }

      const g1 = Math.abs(Math.sin(((x + y * 1.35) / sc) * 0.48));
      const g2 = Math.abs(Math.sin(((x - y * 1.35) / sc) * 0.48));
      if (g1 < 0.16 || g2 < 0.16) { base[idx] = 2; continue; }

      let dens = (ny > 0.55 || nx > 0.60) ? 10.6 : (ny < -0.2 && nx < 0.35 ? 6.2 : 8.2);
      if (Math.abs(nx + 0.25) < 0.2 && ny < -0.15) dens = 4.2;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Unmistakable crisp snowy-white T-shaped bone
  for (let y = 30; y < S - 24; y++) {
    for (let x = 16; x < S - 16; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (!inSteakShape(nx, ny)) continue;
      const isTopBar = ny > -0.78 && ny < -0.52 && Math.abs(nx) < 0.68;
      const isStem = ny >= -0.60 && ny < 0.78 && Math.abs(nx + 0.04) < 0.11;
      if (!isTopBar && !isStem) continue;
      const inEdge =
        (isTopBar && (ny < -0.72 || ny > -0.57 || Math.abs(nx) > 0.64) && !(isStem && ny > -0.60)) ||
        (isStem && (ny > 0.70 || Math.abs(nx + 0.04) > 0.08) && !(isTopBar && ny < -0.55));
      base[y * S + x] = inEdge ? 2 : (bayer[y & 3][x & 3] < (ny > 0.58 ? 2.6 : 0.0) ? 2 : 1);
    }
  }

  // Darken outer left/right wall edge cleanly
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (base[i] && (!base[i - 1] || !base[i + 1] || !base[i - 2] || !base[i + 2])) base[i] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Melting pale square butter pat perched on left side
    const bx = ox(25), by = oy(37 + melt * 1.2);
    const bh = Math.round((4 - melt * 1.0) * sc);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.4 > 13.5) continue;
        for (let h = bh; h >= 1; h--) {
          const xi = Math.round(bx + dx), yi = Math.round(by + dy + h);
          plot(xi, yi, (h === bh || Math.abs(dx) + Math.abs(dy) * 1.4 > 11.5) ? BLACK : (bayer[yi & 3][xi & 3] < (dx > 2 ? 3.8 : 1.0) ? BLACK : WHITE));
        }
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        plot(xi, yi, Math.abs(dx) + Math.abs(dy) * 1.4 > 11.5 ? BLACK : WHITE);
      }
    }

    const wisps = [
      { bx: ox(24), by: oy(23), h: 38, off: 0.0, amp: 4.4 },
      { bx: ox(44), by: oy(22), h: 36, off: 2.9, amp: 4.2 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tbone_steak_mono;
},
function(){
const cheese_fondue_mono = (() => {
  // チーズフォンデュ　12fps・48コマ
  const S = 160;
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

  const sc = 2.04;
  const ox = (x) => 80 + (x - 37) * sc;
  const oy = (y) => 80 + (y - 36) * sc;
  const cx = ox(34), rimY = oy(42);
  const rx = 24.0 * sc, ry = 9.5 * sc;
  const botY = Math.round(oy(64));

  const base = new Uint8Array(S * S);

  // 1. Stubby ceramic fondue pot handle extending left
  for (let k = 0; k <= 24; k++) {
    const hx = Math.round(ox(12) - k);
    const hy = Math.round(oy(46) - k * 0.25);
    for (let dy = -5; dy <= 5; dy++) {
      base[(hy + dy) * S + hx] = (Math.abs(dy) >= 4 || k === 24) ? 2 : (bayer[(hy + dy) & 3][hx & 3] < (dy > 1 ? 11.4 : dy < -1 ? 4.2 : 7.8) ? 2 : 1);
    }
  }

  // 2. Glossy dark-enamel red fondue pot body
  for (let y = Math.round(rimY); y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(12.0 * sc, rx * (0.48 + 0.52 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.0 * sc + 4.0 * sc * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.94 || y > botArc - 2.6) { base[idx] = 2; continue; }
      let dens = (v > 0.80 || u > 0.55) ? 12.6 : (u > 0.20 || v > 0.58 ? 9.8 : (u < -0.25 ? 6.2 : 8.2));
      if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.72) dens = 0.0; // crisp enamel specular
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Rim collar + brimming molten pale-gold cheese pool
  const crx = rx * 0.86, cry = ry * 0.83;
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.79) {
        if (d > 0.93 || d < 0.82) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < ((ny < -0.15 || nx < -0.25) ? 0.6 : 8.8) ? 2 : 1;
      }
      const cnx = (x - cx) / crx, cny = (y - rimY) / cry;
      const cd = cnx * cnx + cny * cny;
      if (cd <= 1.0) {
        let dens = cd > 0.88 ? 6.8 : (cny > 0.3 || cnx > 0.45 ? 2.4 : 0.6);
        if (Math.hypot(cnx + 0.3, cny + 0.2) < 0.32) dens = 0.0;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const lift = Math.pow(0.5 + 0.5 * Math.sin(phase - Math.PI / 2), 1.1);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const breadX = cx + 4;
    const breadY = oy(23 - lift * 6.5);
    const poolTopY = rimY;

    // Stretchy pale-white cheese strand pulling from molten pool up to bread cube
    for (let y = Math.round(breadY + 8); y <= Math.round(poolTopY + 2); y++) {
      const f = (y - (breadY + 8)) / Math.max(1, poolTopY - (breadY + 8));
      const pin = 1.0 - lift * 0.42;
      const w = Math.max(1.8, (1.4 + 2.8 * Math.pow(Math.abs(f - 0.5) * 2.0, 2.2)) * sc * pin);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w) continue;
        plot(breadX + dx, y, Math.abs(dx) > w - 1.5 ? BLACK : (dx > 1 ? (bayer[y & 3][(Math.round(breadX + dx)) & 3] < 2.2 ? BLACK : WHITE) : WHITE));
      }
    }

    // Toasted bread cube skewered on fork with gooey cheese coating lower half
    const bx = Math.round(breadX), by = Math.round(breadY);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) > 10 && Math.abs(dy) > 9) continue;
        const isEdge = Math.abs(dx) >= 11 || Math.abs(dy) >= 10 || (Math.abs(dx) >= 9 && Math.abs(dy) >= 8);
        if (isEdge) { plot(bx + dx, by + dy, BLACK); continue; }
        const inCheese = dy > 1.0 + Math.sin(dx * 0.4) * 2.4;
        const dens = inCheese ? (dy > 6 ? 2.4 : 0.0) : ((dy > 4 || dx > 7) ? 6.8 : 3.2);
        plot(bx + dx, by + dy, bayer[(by + dy) & 3][(bx + dx) & 3] < dens ? BLACK : WHITE);
      }
    }

    // Sleek long diagonal silver fondue fork angling cleanly up-right
    for (let s = 0; s <= 64; s++) {
      const fx = Math.round(bx + 6 + s * 0.68);
      const fy = Math.round(by - 4 - s * 0.52);
      if (fx > S - 14 || fy < 14) break;
      const isHandle = s > 48;
      const r = isHandle ? 4 : 2;
      for (let d = -r; d <= r; d++) {
        const col = Math.abs(d) >= r - 1 || (isHandle && s === 64) ? BLACK : (isHandle ? (bayer[(fy + d) & 3][fx & 3] < 9.5 ? BLACK : WHITE) : WHITE);
        plot(fx, fy + d, col);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cheese_fondue_mono;
},
function(){
const salmon_carpaccio_mono = (() => {
  // サーモンカルパッチョ　12fps・48コマ
  const S = 160;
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

  const sc = 2.40;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 80 + (y - 38) * sc;
  const cx = 80, cy = 80;

  const base = new Uint8Array(S * S);

  function drawPetal(px, py, prx, pry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rx = prx * sc, ry = pry * sc;
    for (let dy = -Math.ceil(ry) - 4; dy <= Math.ceil(ry) + 4; dy++) {
      for (let dx = -Math.ceil(rx) - 4; dx <= Math.ceil(rx) + 4; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(px + dx), yi = Math.round(py + dy);
        if (d > 0.86) { base[yi * S + xi] = 2; continue; }
        // Crisp curved white salmon fat marbling stripes over mid-tone woodcut flesh!
        const stripe = Math.sin(lx * 7.5 + ly * 1.4);
        let dens = stripe > 0.66 ? 0.0 : (ly > 0.35 || lx > 0.45 ? 7.6 : (ly < -0.2 && lx < 0.25 ? 3.2 : 5.4));
        base[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      }
    }
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    drawPetal(cx + Math.cos(ang) * 14.8 * sc, cy + Math.sin(ang) * 11.2 * sc, 11.8, 7.6, ang + 0.35);
  }
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.6;
    drawPetal(cx + Math.cos(ang) * 6.5 * sc, cy + Math.sin(ang) * 4.8 * sc, 8.2, 5.4, ang + 0.4);
  }

  // Fresh dark herb sprigs clustered in center & sides
  const herbs = [[36, 38], [32, 36], [40, 40], [48, 29], [23, 46]];
  for (const [hx0, hy0] of herbs) {
    const hx = ox(hx0), hy = oy(hy0);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const md = Math.abs(dx) / 8 + Math.abs(dy) / 6;
        if (md > 1.0) continue;
        const xi = Math.round(hx + dx), yi = Math.round(hy + dy);
        base[yi * S + xi] = md > 0.72 ? 2 : (Math.abs(dy) < 1 && dx < 3 ? 1 : (bayer[yi & 3][xi & 3] < 10.6 ? 2 : 1));
      }
    }
  }

  const drops = [[20, 29], [34, 21], [50, 27], [55, 41], [42, 52], [24, 50], [16, 39], [32, 34]];
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Sequentially twinkling golden olive-oil droplets (diamond star + ink halo)
    const active = (t / N) * drops.length;
    for (let i = 0; i < drops.length; i++) {
      const dx = Math.round(ox(drops[i][0])), dy = Math.round(oy(drops[i][1]));
      let diff = Math.abs(active - i);
      diff = Math.min(diff, drops.length - diff);
      for (let oy2 = -2; oy2 <= 2; oy2++) {
        for (let ox2 = -2; ox2 <= 2; ox2++) {
          const ad = Math.abs(ox2) + Math.abs(oy2);
          if (ad <= 1) plot(dx + ox2, dy + oy2, WHITE);
          else if (ad === 2) plot(dx + ox2, dy + oy2, BLACK);
        }
      }
      if (diff < 1.15) {
        const r = diff < 0.55 ? 6 : 4;
        for (let k = -r - 1; k <= r + 1; k++) { plot(dx + k, dy, BLACK); plot(dx, dy + k, BLACK); }
        for (let k = -r; k <= r; k++) { plot(dx + k, dy, WHITE); plot(dx, dy + k, WHITE); }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salmon_carpaccio_mono;
},
function(){
const fish_and_chips_mono = (() => {
  // フィッシュアンドチップス　12fps・48コマ
  const S = 160;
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

  const sc = 2.32;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 84 + (y - 38) * sc;

  const base = new Uint8Array(S * S);
  const fishMask = new Uint8Array(S * S);

  function addFry(x0, y0, x1, y1, w) {
    const sx0 = ox(x0), sy0 = oy(y0), sx1 = ox(x1), sy1 = oy(y1);
    const dx = sx1 - sx0, dy = sy1 - sy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const W = w * sc;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = sx0 + ux * s, py = sy0 + uy * s;
      for (let d = -W; d <= W; d += 0.6) {
        const xi = Math.round(px + nx * d), yi = Math.round(py + ny * d);
        if (Math.abs(d) > W - 1.6 || s <= 1 || s >= len - 1) base[yi * S + xi] = 2;
        else base[yi * S + xi] = bayer[yi & 3][xi & 3] < (d > W * 0.35 ? 4.8 : d < -W * 0.3 ? 0.4 : 2.0) ? 2 : 1;
      }
    }
  }

  addFry(11, 51, 31, 41, 2.4);
  addFry(14, 57, 36, 46, 2.5);
  addFry(22, 60, 44, 49, 2.5);
  addFry(32, 61, 54, 47, 2.4);
  addFry(16, 45, 36, 36, 2.3);

  // Plump tapered beer-battered fried white fish fillet with crispy flakes
  const fcx = ox(35), fcy = oy(37);
  const ca = Math.cos(-0.28), sa = Math.sin(-0.28);
  for (let y = Math.round(oy(16)); y <= Math.round(oy(56)); y++) {
    for (let x = Math.round(ox(7)); x <= Math.round(ox(65)); x++) {
      const dx = x - fcx, dy = y - fcy;
      const u = (dx * ca + dy * sa) / (25.0 * sc);
      const v = (-dx * sa + dy * ca) / (11.2 * sc);
      const taper = 0.54 + 0.48 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 0.15) / 1.15, 2)));
      const bump = 0.06 * Math.sin(u * 6.0 + v * 4.0) + 0.04 * Math.cos(u * 13.0 - v * 7.0);
      if (Math.abs(u) > 1.0 + bump * 0.4 || Math.abs(v) > taper + bump) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.93 + bump * 0.3 || Math.abs(v) > taper + bump - 0.12) {
        base[idx] = 2;
        fishMask[idx] = 0;
        continue;
      }
      const flake = Math.sin(x / sc * 0.72 + Math.cos(y / sc * 0.65) * 1.8) * Math.cos(y / sc * 0.75 - Math.sin(x / sc * 0.55) * 1.2);
      const dens = (v > taper * 0.50 || u > 0.74) ? 10.6 : (v > taper * 0.16 || flake < -0.52 ? 7.8 : flake > 0.32 && v < 0.25 ? 2.6 : 5.0);
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      fishMask[idx] = (flake > 0.18 && v < 0.10) ? 1 : 0;
    }
  }

  // Fresh lemon wedge tucked front-right
  const lx = ox(54), ly = oy(54), lR = 8.0 * sc;
  for (let dy = -Math.ceil(lR); dy <= Math.ceil(lR); dy++) {
    for (let dx = -Math.ceil(lR); dx <= Math.ceil(lR); dx++) {
      const d = Math.hypot(dx, dy);
      if (d > lR || dy < -0.5 * dx - 3.2) continue;
      const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
      const idx = yi * S + xi;
      fishMask[idx] = 0;
      if (d > lR - 2.2 || Math.abs(dy + 0.5 * dx + 3.2) < 1.8) base[idx] = 2;
      else if (d > lR - 4.8) base[idx] = bayer[yi & 3][xi & 3] < 4.5 ? 2 : 1;
      else base[idx] = Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.16 ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = ox(14) + (t / N) * 44 * sc;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (fishMask[i]) {
        const x = i % S;
        if (Math.abs(x - shineX) < 8.5) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const wisps = [
      { bx: ox(24), by: oy(25), h: 36, off: 0.3, amp: 4.2 },
      { bx: ox(40), by: oy(22), h: 36, off: 2.9, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fish_and_chips_mono;
},
function(){
const carbonara_pasta_mono = (() => {
  // カルボナーラ　12fps・48コマ
  const S = 160;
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

  const cx = 80;
  const sc = 2.16;
  const ox = (x) => cx + (x - 37) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(44), rx = 29.5 * sc, ry = 16.0 * sc;

  const base = new Uint8Array(S * S);

  // 1. Sleek dark indigo-slate shallow pasta plate (high contrast for pale pasta!)
  for (let y = 30; y < S - 10; y++) {
    for (let x = 8; x < S - 8; x++) {
      const idx = y * S + x;
      const nxB = (x - cx) / (rx * 0.96), nyB = (y - (cy + 4.4 * sc)) / ry;
      const dB = nxB * nxB + nyB * nyB;
      if (dB <= 1.0 && y > cy + 3) {
        base[idx] = dB > 0.92 ? 2 : (bayer[y & 3][x & 3] < (nyB > 0.7 || nxB > 0.45 ? 13.5 : 10.6) ? 2 : 1);
      }
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) {
        if (d > 0.93 || (d > 0.72 && d < 0.76)) base[idx] = 2;
        else if (d >= 0.76) {
          base[idx] = bayer[y & 3][x & 3] < ((ny < 0.0 || nx < -0.25) ? 3.2 : 10.4) ? 2 : 1;
        } else {
          base[idx] = bayer[y & 3][x & 3] < 12.2 ? 2 : 1;
        }
      }
    }
  }

  // 2. Plump twirled nest of thick creamy carbonara noodles
  for (let y = Math.round(oy(25)); y <= Math.round(oy(56)); y++) {
    for (let x = Math.round(ox(14)); x <= Math.round(ox(60)); x++) {
      const nx = (x - cx) / (22.0 * sc), ny = (y - (cy - 4)) / (13.5 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.90) { base[idx] = 2; continue; }
      const swirl = Math.sin(Math.sqrt(d) * 18.0 + Math.atan2(ny, nx) * 2.0);
      const dens = swirl < -0.68 ? 13.8 : swirl < -0.25 ? 4.4 : swirl > 0.45 && ny < 0.25 ? 0.0 : 1.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Crispy diced bacon cubes
  const bacons = [[23, 39], [48, 37], [28, 49], [45, 48], [32, 31], [43, 31]];
  for (const [bx0, by0] of bacons) {
    const bx = Math.round(ox(bx0)), by = Math.round(oy(by0));
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        base[(by + dy) * S + (bx + dx)] = (Math.abs(dx) === 5 || Math.abs(dy) === 5) ? 2 : (dx < -1 && dy < -1 ? 1 : (bayer[(by + dy) & 3][(bx + dx) & 3] < 8.8 ? 2 : 1));
      }
    }
  }

  // 4. Cracked black pepper specks
  const pep = [[20, 44], [26, 35], [31, 45], [44, 43], [52, 42], [39, 51], [29, 32], [49, 45], [34, 48], [41, 35]];
  for (const [px0, py0] of pep) {
    const px = Math.round(ox(px0)), py = Math.round(oy(py0));
    base[py * S + px] = 2; base[py * S + px + 1] = 2;
    base[(py + 1) * S + px] = 2; base[(py + 1) * S + px + 1] = 2;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 1.4;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Glossy plump golden round raw egg yolk jiggling softly in center
    const yy = cy - 8 + jiggle * 0.65;
    const yrx = 8.0 * sc, yry = (5.8 - jiggle * 0.12) * sc;
    for (let dy = -Math.ceil(yry) - 2; dy <= Math.ceil(yry) + 2; dy++) {
      for (let dx = -Math.ceil(yrx) - 2; dx <= Math.ceil(yrx) + 2; dx++) {
        const nx = dx / yrx, ny = dy / yry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const xi = Math.round(cx + dx), yi = Math.round(yy + dy);
        if (d > 0.80) { data[yi * S + xi] = BLACK; continue; }
        let dens = (ny > 0.42 || nx > 0.48) ? 6.8 : (ny < -0.1 && nx < 0.2 ? 2.0 : 4.2);
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.30) * 1.2) < 0.28) dens = 0.0;
        data[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE;
      }
    }

    const wisps = [
      { bx: ox(28), by: oy(25), h: 36, off: 0.2, amp: 4.2 },
      { bx: ox(44), by: oy(24), h: 36, off: 3.1, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return carbonara_pasta_mono;
},
function(){
const margherita_pizza_mono = (() => {
  // マルゲリータピザ　12fps・48コマ
  const S = 160;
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

  const cx = 80;
  const sc = 2.22;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(44), rx = 29.0 * sc, ry = 16.5 * sc;

  const base = new Uint8Array(S * S);
  const cheeseMask = new Uint8Array(S * S);

  // 1. Thick crispy bottom rim depth of round wood-fired pizza
  for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 12); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / rx, ny = (y - (cy + 4.2 * sc)) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      base[y * S + x] = d > 0.91 ? 2 : (bayer[y & 3][x & 3] < (ny > 0.72 || nx > 0.5 ? 11.4 : 7.8) ? 2 : 1);
    }
  }

  // 2. Puffy blistered cornicione outer crust ring
  for (let y = Math.round(cy - ry - 4); y <= Math.round(cy + ry + 4); y++) {
    for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const ang = Math.atan2(ny, nx);
      const puff = 0.03 * Math.sin(ang * 10.0);
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + puff) continue;
      const idx = y * S + x;
      if (d > 0.77) {
        if (d > 0.945 + puff * 0.8 || d < 0.80) { base[idx] = 2; continue; }
        const blister = Math.sin(ang * 7.0 + d * 18.0);
        let dens = (ny > 0.35 || nx > 0.52) ? 6.2 : 2.6;
        if (blister > 0.68) dens = 12.6; // wood-fired oven char spot
        else if (ny < -0.15 && nx < 0.25 && d < 0.90) dens = 0.4;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  // 3. Rich crushed red tomato sauce base (high contrast under white mozzarella!)
  const srx = rx * 0.80, sry = ry * 0.79;
  for (let y = Math.round(cy - sry - 2); y <= Math.round(cy + sry + 2); y++) {
    for (let x = Math.round(cx - srx - 2); x <= Math.round(cx + srx + 2); x++) {
      const nx = (x - cx) / srx, ny = (y - cy) / sry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const swirl = Math.sin(nx * 6.0 + ny * 5.0);
      base[y * S + x] = bayer[y & 3][x & 3] < (d > 0.86 ? 12.2 : swirl > 0.35 ? 6.8 : 9.4) ? 2 : 1;
    }
  }

  // 4. Five plump melted snowy-white mozzarella medallions
  const mozz = [
    [-11, -4, 6.2, 4.0], [10, -5, 6.0, 3.8], [-12, 5, 5.8, 3.6], [10, 5, 6.0, 3.7], [0, 0, 6.5, 4.1]
  ];
  for (const [mx0, my0, mrx0, mry0] of mozz) {
    const mx = cx + mx0 * sc, my = cy + my0 * sc;
    const mrx = mrx0 * sc, mry = mry0 * sc;
    for (let dy = -Math.ceil(mry) - 2; dy <= Math.ceil(mry) + 2; dy++) {
      for (let dx = -Math.ceil(mrx) - 2; dx <= Math.ceil(mrx) + 2; dx++) {
        const lx = dx / mrx, ly = dy / mry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy);
        const idx = yi * S + xi;
        if (d > 0.80) { base[idx] = 2; cheeseMask[idx] = 0; }
        else {
          base[idx] = bayer[yi & 3][xi & 3] < (ly > 0.45 ? 1.8 : 0.0) ? 2 : 1;
          cheeseMask[idx] = 1;
        }
      }
    }
  }

  // 5. Crisp dark-edged basil leaves with white midvein
  const basil = [[-2, -1, -0.3], [2, 2, 0.5], [-9, 1, 0.2], [10, 0, -0.4], [0, -8, 0.1]];
  for (const [bx0, by0, rot] of basil) {
    const bx = cx + bx0 * sc, by = cy + by0 * sc;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const lx = (dx * ca + dy * sa) / (3.8 * sc);
        const ly = (-dx * sa + dy * ca) / (2.2 * sc);
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        const idx = yi * S + xi;
        cheeseMask[idx] = 0;
        base[idx] = d > 0.72 ? 2 : (Math.abs(ly) < 0.18 && lx < 0.4 ? 1 : (bayer[yi & 3][xi & 3] < (ly > 0.2 ? 12.2 : 8.2) ? 2 : 1));
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = cx - 22 * sc + (t / N) * 44 * sc;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (cheeseMask[i]) {
        const x = i % S;
        if (Math.abs(x - shineX) < 7.0) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const wisps = [
      { bx: cx - 18, by: oy(26), h: 36, off: 0.2, amp: 4.4 },
      { bx: cx + 16, by: oy(25), h: 36, off: 2.8, amp: 4.2 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return margherita_pizza_mono;
}
]);
