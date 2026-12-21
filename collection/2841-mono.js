window.pixelBatch("2841-mono",[
function(){
const headband_mono = (() => {
  // カチューシャ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bowBounce = Math.sin(ph * 2) * 2.6;
    const sheenAng = 155 + ((t / N) * 230);
    const cx = 76, cy = 100;
    grid.fill(0);

    // 1. Navy fabric-wrapped horseshoe headband arch with gliding sheen
    for (let a = 148; a <= 392; a += 0.45) {
      const rad = (a * Math.PI) / 180;
      const distTop = Math.abs(a - 270) / 122;
      const halfThick = 7.8 - distTop * 3.4;
      const bx = cx + Math.cos(rad) * 50.0;
      const by = cy + Math.sin(rad) * 56.0;
      for (let th = -halfThick; th <= halfThick; th += 0.8) {
        const xx = bx + Math.cos(rad) * th;
        const yy = by + Math.sin(rad) * th;
        let d = 9.0 + (th > halfThick * 0.35 || a > 330 ? 2.4 : (th < -halfThick * 0.35 && a < 310 ? -2.2 : 0));
        if ((((xx | 0) - (yy | 0)) & 3) === 0 && d > 7.2) d += 1.6;
        const ad = Math.abs(a - sheenAng);
        if (ad < 16 && th < halfThick * 0.3) d = ad < 7 ? 0.6 : 4.2;
        px(xx, yy, bith(xx | 0, yy | 0, clamp(d, 0, 14.0)));
      }
    }

    // 2. Crisp white ribbon bow perched on upper-right curve
    const bcx = 102, bcy = 48 + bowBounce;
    const ang = 0.62, cos = Math.cos(ang), sin = Math.sin(ang);
    for (const side of [-1, 1]) {
      for (let u = 4; u <= 27; u += 0.7) {
        const k = (u - 4) / 23;
        const hh = 4.8 + Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9) * 10.6;
        for (let v = -hh; v <= hh; v += 0.7) {
          const lx = side * u, ly = v;
          const wx = Math.round(bcx + (lx * cos - ly * sin));
          const wy = Math.round(bcy + (lx * sin + ly * cos));
          if (Math.abs(v) > hh - 1.2 || u > 26.2) { px(wx, wy, 2); continue; }
          let d = 0.6 + (v > hh * 0.45 ? 3.8 : (v > 2.8 ? 1.8 : 0));
          if (v < -hh * 0.4 && side === -1) d = 0.0;
          px(wx, wy, bith(wx, wy, clamp(d, 0, 10.5)));
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= 7.0) {
          px(Math.round(bcx + dx), Math.round(bcy + dy), m > 5.4 ? 2 : bith((bcx + dx) | 0, (bcy + dy) | 0, dx + dy > 2 ? 4.2 : 0.4));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return headband_mono;
},
function(){
const scrunchie_mono = (() => {
  // シュシュ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const expand = Math.sin(ph) * 4.4;
    const cx = 78, cy = 78;
    grid.fill(0);

    // Lush ruffled pleated pastel-lavender scrunchie ring
    for (let dy = -64; dy <= 64; dy++) {
      const y = cy + dy;
      if (y < 4 || y >= S - 4) continue;
      for (let dx = -64; dx <= 64; dx++) {
        const x = cx + dx;
        if (x < 4 || x >= S - 4) continue;
        const dd = Math.hypot(dx, dy);
        if (dd < 16 || dd > 64) continue;
        const ang = Math.atan2(dy, dx);
        const ruffle = Math.sin(ang * 11 + ph * 0.5) * 4.4 + Math.sin(ang * 7 - ph) * 2.4;
        const innerR = 20.5 + expand * 0.55 + Math.cos(ang * 11) * 1.7;
        const outerR = 53.5 + expand + ruffle;
        if (dd < innerR || dd > outerR) continue;
        const rFrac = (dd - innerR) / Math.max(1, outerR - innerR);
        const fold = Math.cos(ang * 11 + Math.sin(rFrac * 2.5) * 0.45 + ph * 0.25);
        const light = -Math.cos(ang - Math.PI * 0.75) * 0.45 + (1 - Math.abs(rFrac - 0.52) * 1.9) * 0.55;
        if (fold < -0.78 && rFrac < 0.88) { grid[y * S + x] = 2; continue; }
        let d = 3.8 - fold * 2.6 - light * 2.2;
        if (rFrac < 0.14 || (dx + dy > 38 && rFrac > 0.7)) d += 2.6;
        if (fold > 0.42 && light > 0.25 && rFrac > 0.25 && rFrac < 0.85) {
          d = (light > 0.52 && dx + dy < -5) ? 0.0 : 0.8;
        }
        grid[y * S + x] = bith(x, y, clamp(d, 0, 13.5));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scrunchie_mono;
},
function(){
const pearlnecklace_mono = (() => {
  // 真珠のネックレス　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  const count = 19;
  const pearls = [];
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const deg = 248 - u * 316;
    const rad = (deg * Math.PI) / 180;
    pearls.push({
      x: 78 + Math.cos(rad) * 50.0,
      y: 79 + Math.sin(rad) * 50.0,
      r: 6.4 + (Math.sin(rad) * 0.5 + 0.5) * 2.3,
      i
    });
  }

  function stampPearl(cx, cy, r, glow) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > r + 0.25) continue;
        if (dd > r - 1.2) { px(cx + dx, cy + dy, 2); continue; }
        if (glow) {
          px(cx + dx, cy + dy, dd < r * 0.72 || dx + dy < 2 ? 1 : bith((cx + dx) | 0, (cy + dy) | 0, 2.2));
          continue;
        }
        let d = 1.2 + (dx + dy) * (5.2 / r);
        if (dx < -r * 0.2 && dy < -r * 0.2 && dd < r * 0.65) d = 0.0;
        px(cx + dx, cy + dy, bith((cx + dx) | 0, (cy + dy) | 0, d));
      }
    }
    px(cx - Math.round(r * 0.35), cy - Math.round(r * 0.35), 1);
    px(cx - Math.round(r * 0.35) + 1, cy - Math.round(r * 0.35), 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const relayPos = (t / N) * (count + 4);
    grid.fill(0);

    // Gold top clasp joining ends
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const dd = (dx / 10.2) ** 2 + (dy / 5.5) ** 2;
        if (dd <= 1.0) {
          px(78 + dx, 31 + dy, dd > 0.74 ? 2 : bith(78 + dx, 31 + dy, dx + dy > 2 ? 8.2 : (dx < 0 && dy < 0 ? 0.6 : 4.2)));
        }
      }
    }

    for (const p of pearls) {
      stampPearl(p.x, p.y, p.r, Math.abs(p.i - relayPos) < 1.35);
    }

    applyOutline();
    const ai = Math.floor(relayPos);
    if (ai >= 0 && ai < pearls.length) {
      const ap = pearls[ai];
      sparkle(Math.round(ap.x - 2), Math.round(ap.y - 2), (t % 4 < 2) ? 7 : 5);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pearlnecklace_mono;
},
function(){
const dropearring_mono = (() => {
  // 揺れるピアス　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      out[cy * S + cx + i] = 2; out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      out[cy * S + cx + i] = 1; out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  function drawEarring(hx, hy, ang) {
    // 1. Delicate gold hoop loop
    for (let a = 0; a < 360; a += 1.6) {
      const rad = (a * Math.PI) / 180;
      const cx0 = hx + Math.cos(rad) * 16.0;
      const cy0 = hy + Math.sin(rad) * 16.0;
      for (let w = -2.0; w <= 2.0; w += 0.8) {
        const xx = cx0 + Math.cos(rad) * w;
        const yy = cy0 + Math.sin(rad) * w;
        px(xx, yy, bith(xx | 0, yy | 0, (a > 20 && a < 160) ? 9.8 : ((a > 195 && a < 295) ? 0.6 : 4.4)));
      }
    }
    const pivX = hx, pivY = hy + 17.5;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    // 2. Jump link & bezel crown
    for (let ly = 0; ly <= 14; ly++) {
      for (let lx = -2; lx <= 2; lx++) {
        const wx = Math.round(pivX + lx * cos - ly * sin);
        const wy = Math.round(pivY + lx * sin + ly * cos);
        px(wx, wy, Math.abs(lx) === 2 ? 2 : bith(wx, wy, ly % 4 < 2 ? 1.2 : 6.4));
      }
    }
    // 3. Faceted sapphire teardrop gemstone swinging like pendulum
    for (let ly = 12; ly <= 71; ly++) {
      const u = (ly - 12) / 59;
      const hw = u < 0.65
        ? Math.pow(u / 0.65, 0.85) * 19.2
        : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 19.2;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        if (Math.abs(lx) > hw) continue;
        const nx = lx / Math.max(1, hw);
        const wx = Math.round(pivX + (lx * cos - ly * sin));
        const wy = Math.round(pivY + (lx * sin + ly * cos));
        if (u < 0.16) {
          px(wx, wy, (u < 0.04 || Math.abs(lx) > hw - 1.2) ? 2 : bith(wx, wy, lx > 0 ? 8.2 : 1.0));
          continue;
        }
        // Crisp jewel facet cuts
        const isFacetLine = Math.abs(Math.abs(nx) - 0.52) < 0.06 || Math.abs(u - 0.62) < 0.025 || (Math.abs(nx) < 0.04 && u < 0.62);
        if (isFacetLine) { px(wx, wy, 2); continue; }
        let d = 7.4;
        if (Math.abs(nx) > 0.52) d = (nx > 0 || u > 0.78) ? 11.4 : 4.2;
        else if (u < 0.62 && nx < 0) d = 1.0; // icy bright top-left gem table facet
        else if (u > 0.62) d = nx > 0 ? 11.8 : 6.4;
        else d = 4.6;
        px(wx, wy, bith(wx, wy, clamp(d, 0, 14.0)));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swingL = Math.sin(ph) * 0.22;
    const swingR = Math.sin(ph + Math.PI) * 0.22;
    const spL = (t % 24 >= 2 && t % 24 <= 9);
    const spR = (t % 24 >= 14 && t % 24 <= 21);
    grid.fill(0);

    drawEarring(46, 40, swingL);
    drawEarring(110, 40, swingR);

    applyOutline();
    if (spL) {
      const cos = Math.cos(swingL), sin = Math.sin(swingL);
      sparkle(Math.round(46 + (-6 * cos - 42 * sin)), Math.round(57.5 + (-6 * sin + 42 * cos)), 6);
    }
    if (spR) {
      const cos = Math.cos(swingR), sin = Math.sin(swingR);
      sparkle(Math.round(110 + (-6 * cos - 42 * sin)), Math.round(57.5 + (-6 * sin + 42 * cos)), 6);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dropearring_mono;
},
function(){
const silverbracelet_mono = (() => {
  // 銀のバングル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 102 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }
  function angDiff(a, b) {
    return Math.abs(((a - b) % 360 + 540) % 360 - 180);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const glintAng = ((t / N) * 360 + 210) % 360;
    const cx = 78, cy = 74;
    const startA = 104, endA = 414;
    const rx = 52.5, ry = 33.0;
    grid.fill(0);

    // Draw back arc first, then front arc so cylindrical wall depth pops cleanly
    for (let layer = 0; layer < 2; layer++) {
      for (let a = startA; a <= endA; a += 0.65) {
        const na = a % 360;
        const isFront = na >= 0 && na <= 180;
        if ((layer === 0 && isFront) || (layer === 1 && !isFront)) continue;
        const rad = (na * Math.PI) / 180;
        const bx = cx + Math.cos(rad) * rx;
        const by = cy + Math.sin(rad) * ry;
        const cr = Math.cos(rad);
        const bandH = isFront ? 20.0 : 15.2;
        const gd = angDiff(na, glintAng);
        for (let h = -4; h <= bandH; h += 1) {
          for (let w = -3; w <= 3; w += 1.5) {
            const xx = (bx + cr * w) | 0;
            const yy = (by + h) | 0;
            if (h <= -3 || h >= bandH - 1 || a < startA + 1.5 || a > endA - 1.5) {
              grid[yy * S + xx] = 2; continue;
            }
            let d = 3.2;
            if (!isFront) {
              d = h < -1 ? 0.6 : (h > 10.5 ? 8.8 : 5.2);
            } else {
              d = h < 1 ? 0.4 : (h > bandH - 4.4 ? 9.2 : (h > bandH - 9.0 ? 5.2 : 1.4));
            }
            if (gd < 24) d = gd < 12 ? 0.0 : 1.2;
            if (a < startA + 10 || a > endA - 10) d = h < 4 ? 0.4 : (h > bandH - 5 ? 8.8 : 3.4);
            grid[yy * S + xx] = BAYER[yy & 3][xx & 3] < clamp(d, 0, 12.6) ? 2 : 1;
          }
        }
      }
    }

    applyOutline();
    if (glintAng > 180 || glintAng < 50 || glintAng > 106) {
      const grad = (glintAng * Math.PI) / 180;
      const gx = Math.round(cx + Math.cos(grad) * rx);
      const gy = Math.round(cy + Math.sin(grad) * ry + 5);
      if (gx > 8 && gx < S - 8 && gy > 8 && gy < S - 8) sparkle(gx, gy, 8);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silverbracelet_mono;
},
function(){
const corsage_mono = (() => {
  // コサージュ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  function drawLeaf(lx, ly, ang, len, wid) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.75) {
      const k = u / len;
      const hw = Math.sin(k * Math.PI) * wid;
      for (let v = -hw; v <= hw; v += 0.75) {
        const wx = Math.round(lx + u * cos - v * sin);
        const wy = Math.round(ly + u * sin + v * cos);
        if (Math.abs(v) > hw - 1.1 || Math.abs(v) < 1.0) { px(wx, wy, 2); continue; }
        const vein = Math.abs(Math.abs(v) - ((u % 8) * 1.1)) < 0.8 && u > 4;
        if (vein) { px(wx, wy, 2); continue; }
        let d = 7.4 + (v > hw * 0.4 ? 2.6 : (v < -hw * 0.25 && k < 0.7 ? -2.2 : 0));
        px(wx, wy, bith(wx, wy, clamp(d, 0, 13.8)));
      }
    }
  }
  function drawPearl(cx0, cy0, glow) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 5.6) {
          if (dd > 4.2) px(cx0 + dx, cy0 + dy, 2);
          else px(cx0 + dx, cy0 + dy, (glow || (dx < -1 && dy < -1)) ? 1 : bith(cx0 + dx, cy0 + dy, dx + dy > 2.5 ? 5.2 : 1.0));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const petalSway = Math.sin(ph) * 2.2;
    const ribWave = Math.sin(ph - 0.6) * 5.4;
    const cx = 78, cy = 58;
    grid.fill(0);

    // 1. Two slender trailing white satin ribbons waving below
    for (const side of [-1, 1]) {
      for (let j = 0; j < 63; j++) {
        const u = j / 62;
        const rx = cx + side * (6.0 + u * 16.0) + ribWave * Math.pow(u, 1.3);
        const ry = 76 + j;
        for (let w = -5.4; w <= 5.4; w += 0.85) {
          if (j > 51 && Math.abs(w) < (j - 51) * 0.48) continue;
          if (Math.abs(w) > 4.3 || j === 62) { px(rx + w, ry, 2); continue; }
          px(rx + w, ry, bith((rx + w) | 0, ry, w > 1.4 ? 3.8 : (w < -1.5 ? 0.0 : 1.2)));
        }
      }
    }

    // 2. Emerald leaves fanning behind rose blossom
    drawLeaf(cx - 12, cy + 10, 2.55, 39, 12.6);
    drawLeaf(cx + 12, cy + 10, 0.58, 39, 12.6);
    drawLeaf(cx - 5, cy - 10, -2.25, 34, 10.6);
    drawLeaf(cx + 14, cy - 7, -0.55, 34, 10.6);

    // 3. Layered sakura-pink rose rosette with spiral engraved petals
    const rcx = cx + petalSway;
    for (let dy = -32; dy <= 32; dy++) {
      for (let dx = -32; dx <= 32; dx++) {
        const dd = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const lobe = 27.6 + Math.sin(a * 5 + ph * 0.25) * 3.4;
        if (dd > lobe) continue;
        const spiral = Math.sin(dd * 0.58 - a * 2.5);
        if (spiral < -0.78 && dd < lobe - 2.0) { px(rcx + dx, cy + dy, 2); continue; }
        let d = 3.0;
        if (dd < 7.2) d = spiral > 0 ? 6.2 : 9.4;
        else if (spiral < -0.15) d = 5.2;
        else if (dd > lobe - 5.2 && dx + dy < 10) d = 0.0;
        else if (spiral > 0.45 && dx + dy < 5) d = 0.4;
        px(rcx + dx, cy + dy, bith((rcx + dx) | 0, cy + dy, clamp(d, 0, 12.6)));
      }
    }

    // 4. Three glistening white pearls nestled around rose
    const p1 = (t % 24 >= 3 && t % 24 <= 9);
    const p2 = (t % 24 >= 14 && t % 24 <= 20);
    drawPearl(cx - 24, cy + 22, p1);
    drawPearl(cx + 26, cy - 14, p2);
    drawPearl(cx + 24, cy + 19, p1);

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corsage_mono;
},
function(){
const choker_mono = (() => {
  // チョーカー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 96 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.065;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const cx = 78, cy = 72;
    const rx = 53.5, ry = 24.8;
    grid.fill(0);
    temp.fill(0);

    // 1. Back inner velvet collar arc
    for (let a = 180; a <= 360; a += 0.35) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      for (let h = 0; h <= 17; h++) {
        if (h === 0) { px(bx, by + h, bith(bx | 0, (by + h) | 0, 5.2)); continue; }
        px(bx, by + h, bith(bx | 0, (by + h) | 0, h > 10 ? 13.0 : 10.6));
      }
    }

    // 2. Front black velvet ribbon band with crisp sheen stripe
    for (let a = 0; a <= 180; a += 0.3) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      for (let h = 0; h <= 22; h++) {
        if (h === 0) { px(bx, by + h, 1); continue; }
        if (h === 22) { px(bx, by + h, 2); continue; }
        let d = (h >= 16 || a < 28 || a > 152) ? 12.6 : 9.8;
        if (h >= 4 && h <= 6 && a > 46 && a < 128) d = 5.4; // velvet sheen ridge
        if ((((bx | 0) - ((by + h) | 0)) & 3) === 0 && d > 8.5) d += 1.6;
        px(bx, by + h, bith(bx | 0, (by + h) | 0, d));
      }
    }

    // 3. Central round glowing ruby cabochon in slender gold bezel
    const gx = cx, gy = cy + 35.2;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 15.2 && dd > 11.2) {
          if (dd > 14.0 || dd < 12.0) { px(gx + dx, gy + dy, 2); continue; }
          px(gx + dx, gy + dy, bith(gx + dx, gy + dy, dx + dy > 4 ? 7.6 : (dx < 0 && dy < 0 ? 0.4 : 2.8)));
        } else if (dd <= 11.2) {
          let d = 7.4;
          if (dd > 8.6) d = 11.6;
          else if (dd < 5.5) d = pulse > 0.45 ? 0.0 : 2.2;
          else if (pulse > 0.7) d = 3.2;
          px(gx + dx, gy + dy, bith(gx + dx, gy + dy, d));
        }
      }
    }
    // Crisp specular pinpoint on ruby cabochon
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) px(gx - 5 + dx, gy - 5 + dy, 1);
    }

    // Gentle whole-choker tilt
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rrx = x - cx, rry = y - cy;
        const sx = Math.round(rrx * cos + rry * sin + cx);
        const sy = Math.round(-rrx * sin + rry * cos + cy);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return choker_mono;
},
function(){
const tiara_mono = (() => {
  // ティアラ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }
  function drawPearl(cx0, cy0, glow) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 4.6) {
          if (dd > 3.5) px(cx0 + dx, cy0 + dy, 2);
          else px(cx0 + dx, cy0 + dy, (glow || (dx < -1 && dy < -1)) ? 1 : bith(cx0 + dx, cy0 + dy, dx + dy > 2 ? 5.6 : 1.4));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const cx = 78;
    const shineX = 12 + ((t / N) * 140);
    grid.fill(0);

    // 1. Curved slender silver tiara base band
    for (let x = 19; x <= 137; x++) {
      const nx = (x - cx) / 59;
      const by = 110 - Math.round((1 - nx * nx) * 11.0);
      const gl = Math.abs(x - shineX) < 8.0;
      for (let h = 0; h <= 6; h++) {
        if (h === 0 || h === 6) px(x, by + h, 2);
        else px(x, by + h, gl ? 1 : bith(x, by + h, h > 3 ? (nx > 0.3 ? 8.2 : 4.8) : (nx > 0.3 ? 3.8 : 0.8)));
      }
    }

    // 2. Symmetrical scrolling filigree silver arches rising to central peak
    for (let a = 180; a <= 360; a += 0.6) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * 20.5;
      const by = 98 + Math.sin(rad) * 56.0;
      for (let w = -2.2; w <= 2.2; w += 0.8) {
        const xx = bx + Math.cos(rad) * w, yy = by + Math.sin(rad) * w;
        px(xx, yy, bith(xx | 0, yy | 0, Math.abs(xx - shineX) < 7 ? 0.0 : (a > 290 ? 6.2 : 1.4)));
      }
    }
    for (const side of [-1, 1]) {
      for (let a = 180; a <= 360; a += 0.8) {
        const rad = (a * Math.PI) / 180;
        const bx = cx + side * 29 + Math.cos(rad) * 15.8;
        const by = 102 + Math.sin(rad) * 35.0;
        for (let w = -2.0; w <= 2.0; w += 0.8) {
          const xx = bx + Math.cos(rad) * w, yy = by + Math.sin(rad) * w;
          px(xx, yy, bith(xx | 0, yy | 0, side === 1 ? 6.4 : 1.6));
        }
      }
      for (let a = 180; a <= 360; a += 1.0) {
        const rad = (a * Math.PI) / 180;
        const bx = cx + side * 46 + Math.cos(rad) * 11.0;
        const by = 107 + Math.sin(rad) * 20.5;
        for (let w = -1.8; w <= 1.8; w += 0.8) {
          px(bx + side * w, by, bith((bx + side * w) | 0, by | 0, side === 1 ? 6.8 : 2.2));
        }
      }
    }

    // 3. Central aqua teardrop gemstone bezel
    const gx = cx, gy = 73;
    for (let ly = -22; ly <= 22; ly++) {
      const u = (ly + 22) / 44;
      const hw = u < 0.65
        ? Math.pow(u / 0.65, 0.85) * 14.2
        : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 14.2;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        if (Math.abs(lx) > hw) continue;
        if (Math.abs(lx) > hw - 1.5) { px(gx + lx, gy + ly, 2); continue; }
        const nx = lx / Math.max(1, hw);
        if (Math.abs(Math.abs(nx) - 0.52) < 0.06 || Math.abs(u - 0.6) < 0.03) { px(gx + lx, gy + ly, 2); continue; }
        let d = (u < 0.5 && nx < 0.1) ? 0.6 : (u > 0.72 || nx > 0.5 ? 8.8 : 3.8);
        px(gx + lx, gy + ly, bith(gx + lx, gy + ly, d));
      }
    }

    // 4. Sequentially twinkling small pearls
    const gL = (t >= 0 && t <= 13);
    const gC = (t >= 15 && t <= 30);
    const gR = (t >= 32 && t <= 46);
    drawPearl(cx, 39, gC);
    drawPearl(cx - 29, 66, gL);
    drawPearl(cx + 29, 66, gR);
    drawPearl(cx - 46, 85, gL);
    drawPearl(cx + 46, 85, gR);
    drawPearl(cx - 17, 95, Math.abs(cx - 17 - shineX) < 7);
    drawPearl(cx + 17, 95, Math.abs(cx + 17 - shineX) < 7);

    applyOutline();
    if (gC && t >= 18 && t <= 26) sparkle(cx - 2, 65, 6);
    if (gL && t >= 3 && t <= 10) sparkle(cx - 29, 66, 5);
    if (gR && t >= 35 && t <= 42) sparkle(cx + 29, 66, 5);

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tiara_mono;
},
function(){
const penlight_mono = (() => {
  // ペンライト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const uCol = t / N;
    const ph = uCol * Math.PI * 2;
    const wave = Math.sin(ph) * 0.24;
    // Shift engraving density smoothly to evoke red -> blue -> yellow LED cycle in 1bit
    const glowCycle = 0.5 + 0.5 * Math.cos((uCol - 0.66) * Math.PI * 2);
    const baseDens = 6.8 - glowCycle * 5.2;
    const cx = 78, pivY = 128;
    grid.fill(0);
    temp.fill(0);

    // 1. White sculpted grip handle (no text/hand)
    for (let y = 90; y <= 132; y++) {
      const u = (y - 90) / 42;
      const hw = 12.2 - Math.sin(u * Math.PI * 0.8) * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const lx = (x - cx) / hw;
        if (y === 94 || y === 127) { px(x, y, 2); continue; }
        if (y <= 93 || y >= 128) {
          px(x, y, bith(x, y, lx > 0.3 ? 8.2 : (lx < -0.35 ? 1.2 : 4.2)));
          continue;
        }
        let d = 0.6 + (lx + 1) * 0.8;
        if (lx > 0.48) d += 3.2;
        else if (lx < -0.35) d = 0.0;
        px(x, y, bith(x, y, d));
      }
    }
    // Small push button on front of grip handle
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 3.1) px(cx + dx, 105 + dy, dd > 2.0 ? 2 : bith(cx + dx, 105 + dy, baseDens));
      }
    }

    // 2. Glowing cylindrical transparent acrylic barrel with animated pattern wave
    for (let y = 20; y <= 89; y++) {
      const hw = y < 32 ? 11.2 + Math.sin(((y - 20) / 12) * Math.PI * 0.5) * 3.4 : 14.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const lx = (x - cx) / hw;
        if (Math.abs(lx) > 0.82 && y > 24) {
          px(x, y, bith(x, y, baseDens + 3.8)); continue;
        }
        // Glossy vertical acrylic specular line running down left side
        if (lx > -0.68 && lx < -0.44 && y > 28 && y < 84) { px(x, y, 1); continue; }
        // White-hot LED core pulsing smoothly inside barrel
        const core = Math.abs(lx) < 0.28 + glowCycle * 0.14;
        if (core) { px(x, y, 1); continue; }
        // Subtle animated engraving band evoking color transitions
        const band = Math.sin((y * 0.24) - ph * 2.0) * 1.6;
        let d = baseDens + Math.abs(lx) * 3.2 + band;
        if (uCol < 0.33 && (((x - y) & 3) === 0)) d += 2.4;
        else if (uCol < 0.66 && (((x + y) & 3) === 0)) d += 1.6;
        px(x, y, bith(x, y, d));
      }
    }

    // Rotate whole penlight gently from handle bottom pivot
    const cos = Math.cos(wave), sin = Math.sin(wave);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - cx, ry = y - pivY;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + pivY);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    // Clean radiating concert light-rays around glowing barrel tip (no stray dust dots)
    const tipX = cx + Math.sin(wave) * 78;
    const tipY = pivY - Math.cos(wave) * 78;
    const rayLen = 8 + Math.round(glowCycle * 5);
    const raySet = [-2.4, -1.57, -0.74, 0.0, 3.14];
    for (let k = 0; k < raySet.length; k++) {
      const a = raySet[k] + wave * 0.5;
      const sx = Math.round(tipX + Math.cos(a) * 23);
      const sy = Math.round(tipY + Math.sin(a) * 23);
      const ex = Math.round(tipX + Math.cos(a) * (23 + rayLen));
      const ey = Math.round(tipY + Math.sin(a) * (23 + rayLen));
      const steps = rayLen;
      for (let s = 0; s <= steps; s++) {
        const px0 = Math.round(sx + ((ex - sx) * s) / steps);
        const py0 = Math.round(sy + ((ey - sy) * s) / steps);
        if (px0 > 6 && px0 < S - 6 && py0 > 6 && py0 < S - 6) {
          out[py0 * S + px0] = 2;
          if (s > 0 && s < steps && (k === 1 || k === 0 || k === 2)) {
            out[py0 * S + px0 + 1] = 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return penlight_mono;
},
function(){
const cheerfan_mono = (() => {
  // 応援うちわ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.19;
    const starGlint = (t % 24 >= 4 && t % 24 <= 12);
    const cx = 78, fcy = 68;
    grid.fill(0);
    temp.fill(0);

    // 1. Sturdy black uchiwa fan handle pointing down
    for (let y = 104; y <= 136; y++) {
      const hw = y >= 132 ? 8.6 : 7.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(x, y, bith(x, y, x > cx + 1 ? 13.0 : (x < cx - 2 ? 7.4 : 10.6)));
      }
    }

    // 2. Plump scalloped pleated WHITE FRILL border framing round fan
    for (let dy = -52; dy <= 52; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const dd = Math.hypot(dx / 1.04, dy / 0.96);
        const ang = Math.atan2(dy, dx);
        const scallop = 46.2 + Math.sin(ang * 18) * 4.2;
        if (dd <= scallop && dd >= 36.2) {
          const fold = Math.cos(ang * 18);
          if (fold < -0.78) { px(cx + dx, fcy + dy, 2); continue; }
          let d = 0.6 + (dy > 22 ? 3.2 : (dy > 8 ? 1.4 : 0)) + (dd < 39.5 ? 2.8 : 0) - fold * 1.4;
          px(cx + dx, fcy + dy, bith(cx + dx, fcy + dy, clamp(d, 0, 11.2)));
        }
      }
    }

    // 3. Round matte-black cheer fan face (engraved dark tone, no text)
    for (let dy = -42; dy <= 42; dy++) {
      for (let dx = -44; dx <= 44; dx++) {
        const dd = Math.hypot(dx / 1.04, dy / 0.96);
        if (dd <= 38.8) {
          if (dd > 35.8) { px(cx + dx, fcy + dy, 2); continue; }
          let d = 10.8 + (dx + dy > 22 ? 2.4 : (dx + dy < -22 ? -2.2 : 0));
          if (((dx - dy) & 3) === 0 && d > 9.0) d += 1.6;
          px(cx + dx, fcy + dy, bith(cx + dx, fcy + dy, clamp(d, 0, 14.4)));
        }
      }
    }

    // 4. Sticker 1: Crisp bright yellow 5-point star (upper-left of dark face)
    const sx = cx - 13, sy = fcy - 9;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const dd = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + Math.PI / 2;
        const starR = 12.0 + Math.cos(a * 5) * 6.8;
        if (dd <= starR) {
          if (dd > starR - 1.5) { px(sx + dx, sy + dy, 2); continue; }
          px(sx + dx, sy + dy, (starGlint || dx + dy < 4) ? 1 : bith(sx + dx, sy + dy, dx + dy > 8 ? 3.8 : 1.2));
        }
      }
    }

    // 5. Sticker 2: Cute vivid pastel-pink heart (lower-right of dark face)
    const hx = cx + 13, hy = fcy + 11;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const x = dx / 10.8;
        const y = -(dy - 1.2) / 10.0;
        const v = x * x + y * y - 1;
        if (v * v * v - x * x * y * y * y <= 0) {
          px(hx + dx, hy + dy, bith(hx + dx, hy + dy, dx + dy > 7 ? 5.8 : (dx < -2 && dy < -2 ? 0.0 : 2.6)));
        }
      }
    }

    // Rotate cheerfully around handle grip base
    const pivX = cx, pivY = 132;
    const cos = Math.cos(wave), sin = Math.sin(wave);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - pivX, ry = y - pivY;
        const srcX = Math.round(rx * cos + ry * sin + pivX);
        const srcY = Math.round(-rx * sin + ry * cos + pivY);
        if (srcX >= 0 && srcX < S && srcY >= 0 && srcY < S) {
          const v = grid[srcY * S + srcX];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    if (starGlint && (t % 24 >= 6 && t % 24 <= 10)) {
      const gx = Math.round(pivX + ((sx - pivX) * cos - (sy - pivY) * sin));
      const gy = Math.round(pivY + ((sx - pivX) * sin + (sy - pivY) * cos));
      sparkle(gx, gy, 7);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheerfan_mono;
}
]);
