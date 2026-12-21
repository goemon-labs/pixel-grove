window.pixelBatch("2511-mono",[
function(){
const mace_mono = (() => {
  // メイス　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Flanged mace head centered at u = 38 (6 radiating sculpted steel fins!)
      const hu = u - 38;
      // Top finial spike
      if (u >= 52 && u <= 76 && av <= 7.8 * clamp(1 - (u - 52) / 24, 0, 1)) {
        const bw = 7.8 * clamp(1 - (u - 52) / 24, 0, 1);
        base[idx] = av > bw - 2.0 ? 2 : (Math.abs(v) < 0.8 ? 2 : (v < 0 ? 1 : (bth < 8.0 ? 2 : 1)));
        continue;
      }

      // Outer 2 side flanges (broad wing profile matching 16bit flanged mace!)
      if (hu >= -20 && hu <= 18 && av >= 6 && av <= 32) {
        const wingY = (hu + 20) / 38;
        const outerV = 9 + Math.sin(Math.pow(wingY, 0.72) * Math.PI) * 23.0;
        const innerCut = 26 * (1 - wingY * 0.1);
        if (av <= outerV && (hu > -16 || av < innerCut)) {
          const edge = Math.min(outerV - av, hu + 20, 18 - hu);
          if (edge < 2.3) { base[idx] = 2; continue; }
          const isLit = v < 0;
          if (edge < 5.6 && hu > -4) base[idx] = isLit ? 1 : (bth < 1.8 ? 2 : 1);
          else if (edge < 7.0 && hu > -6) base[idx] = 2; // crisp bevel ridge line!
          else base[idx] = bth < (isLit ? 3.2 : 9.4) ? 2 : 1;
          continue;
        }
      }

      // Central steel head core barrel
      if (hu >= -22 && hu <= 18 && av <= 10.5) {
        if (hu < -19.8 || hu > 15.8 || av > 8.2) { base[idx] = 2; continue; }
        base[idx] = bth < (v < -2 ? 2.0 : (v < 3 ? 6.5 : 11.2)) ? 2 : 1;
        continue;
      }

      // Front 2 protruding vertical-angle flanges overlapping center barrel
      if (hu >= -19 && hu <= 17) {
        const fy = (hu + 19) / 36;
        const fHalf = 3.2 + Math.sin(fy * Math.PI * 0.9) * 3.8;
        for (const fOff of [-7.5, 7.5]) {
          const df = Math.abs(v - fOff);
          if (df <= fHalf) {
            if (df > fHalf - 1.8 || hu < -17.2 || hu > 15.2) { base[idx] = 2; break; }
            base[idx] = (df < fHalf - 3.0 && fOff < 0) ? 1 : (bth < (fOff < 0 ? 1.8 : 7.0) ? 2 : 1);
            break;
          }
        }
        if (base[idx]) continue;
      }
      // Center-most thin ridge fin
      if (hu >= -20 && hu <= 18 && av <= 3.2) {
        if (av > 1.6 || hu < -18 || hu > 16) { base[idx] = 2; continue; }
        base[idx] = v < 0 ? 1 : (bth < 6.0 ? 2 : 1);
        continue;
      }

      // Gold neck collar below head
      if (u >= 10 && u <= 18 && av <= 8.6) {
        if (u < 12.2 || u > 16.0 || av > 6.4) { base[idx] = 2; continue; }
        base[idx] = bth < (v < 0 ? 1.5 : 7.2) ? 2 : 1;
        continue;
      }

      // Fluted steel shaft & leather-wrapped grip (-64..10)
      if (u >= -64 && u <= 10) {
        const hw = u < -24 ? 5.6 : 4.8;
        if (av <= hw) {
          if (av > hw - 2.0) { base[idx] = 2; continue; }
          if (u < -26) {
            const wr = ((u + v * 0.85) % 7 + 7) % 7;
            base[idx] = wr < 1.3 ? 2 : (bth < (v < 0 ? 5.0 : 11.4) ? 2 : 1);
          } else {
            base[idx] = bth < (v < -1 ? 1.5 : (v < 1.5 ? 5.2 : 9.8)) ? 2 : 1;
          }
          continue;
        }
      }

      // Faceted steel pommel (-68)
      const pd = Math.hypot(u + 68, v);
      if (pd < 10.2) {
        if (pd > 7.8) { base[idx] = 2; continue; }
        const lit = (u + 68) * -0.45 + v * 0.8;
        base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 5.0, 0.5, 12.5) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 35, PY = 121;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const ang = -0.08 * pulse(t, 4, 16, 20, 32);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const pts = [[88, 32, 10, 16], [130, 26, 16, 22], [122, 68, 22, 28]];
    for (const [gx, gy, a, b] of pts) {
      if (t >= a && t <= b) {
        const rx = Math.round(c * (gx - PX) - s * (gy - PY) + PX);
        const ry = Math.round(s * (gx - PX) + c * (gy - PY) + PY);
        sparkle(rx, ry, 4);
      }
    }
    if (t <= 3) sparkle(86, 34, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mace_mono;
},
function(){
const warhammer_mono = (() => {
  // ウォーハンマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = -((x - CX) * SQ + (y - CY) * SQ); // flipped so flat hammer block is upper-left, beak lower-right matching 16bit!
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Head centered at u = 32
      const hu = u - 32;

      // Top finial spike
      if (u >= 44 && u <= 66 && av <= 8.5 * clamp(1 - (u - 44) / 22, 0, 1)) {
        const bw = 8.5 * clamp(1 - (u - 44) / 22, 0, 1);
        base[idx] = av > bw - 2.1 ? 2 : (Math.abs(v) < 0.8 ? 2 : (v < 0 ? 1 : (bth < 8.5 ? 2 : 1)));
        continue;
      }

      // Massive beveled block hammer face on lower-right (+v: 10..44)
      if (v >= 10 && v <= 44) {
        const flare = v > 32 ? (v - 32) * 0.42 : 0;
        const hw = 11.8 + flare;
        if (Math.abs(hu) <= hw) {
          if (Math.abs(hu) > hw - 2.4 || v > 41.6) { base[idx] = 2; continue; }
          // Front striking face rim bevel
          if (v > 35.5 && v < 37.2) { base[idx] = 2; continue; }
          if (v > 37.2) {
            base[idx] = bth < (hu > 0 ? 2.5 : 8.5) ? 2 : 1; // angled striking plate
            continue;
          }
          // Chamfered 3-facet block shading
          const d = hu > 5.0 ? 2.2 : (hu > -4.0 ? 6.2 : 10.6);
          if (Math.abs(hu - 4.8) < 0.8 || Math.abs(hu + 4.2) < 0.8) base[idx] = 2;
          else base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Sharp rear armor-piercing crow beak on upper-left (-v: -46..-10)
      if (v <= -10 && v >= -46) {
        const k = clamp((-v - 10) / 36, 0, 1);
        const curve = k * k * 8.5; // bends slightly down like a war-pick beak!
        const bw = 9.5 * Math.pow(1 - k, 0.82) + 0.6;
        const du = hu + curve;
        if (Math.abs(du) <= bw) {
          if (Math.abs(du) > bw - 2.2) { base[idx] = 2; continue; }
          if (Math.abs(du) < 0.8 && k < 0.85) { base[idx] = 2; continue; }
          base[idx] = du > 0 ? (bth < 1.8 ? 2 : 1) : (bth < 8.8 ? 2 : 1);
          continue;
        }
      }

      // Heavy socket collar at u=32
      if (Math.abs(hu) <= 13.5 && av <= 12.2) {
        if (Math.abs(hu) > 11.1 || av > 9.8) { base[idx] = 2; continue; }
        const rv = Math.hypot(hu, v);
        if (rv < 3.2) base[idx] = rv > 1.8 ? 2 : 1;
        else base[idx] = bth < (v < 0 ? 4.8 : 10.6) ? 2 : 1;
        continue;
      }

      // Iron-banded long wooden shaft (-66..20)
      if (u >= -66 && u <= 20) {
        const hw = 6.2;
        if (av <= hw) {
          if (av > hw - 2.1) { base[idx] = 2; continue; }
          // Iron reinforcement straps
          const band = (u > -16 && u < -10) || (u > -42 && u < -36) || (u > 10 && u < 18);
          if (band) {
            base[idx] = (Math.abs(u + 13) > 2.2 && Math.abs(u + 39) > 2.2 && u < 11) ? 2 : (bth < (v < 0 ? 2.5 : 8.8) ? 2 : 1);
          } else {
            const grain = (Math.round(v + Math.sin(u * 0.25) * 0.6) % 3 === 0);
            base[idx] = (grain && bth > 3) ? 2 : (bth < (v < -1.2 ? 3.2 : (v < 1.5 ? 6.8 : 11.2)) ? 2 : 1);
          }
          continue;
        }
      }

      // Heavy iron butt cap (-70)
      const pd = Math.hypot(u + 70, v);
      if (pd < 9.4) {
        if (pd > 7.0) { base[idx] = 2; continue; }
        base[idx] = bth < (v < 0 ? 2.0 : 8.4) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 33, PY = 123;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.09 * pulse(t, 6, 18, 22, 34);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 16 && t <= 26) {
      const gx = 72, gy = 30;
      sparkle(Math.round(c*(gx-PX)-s*(gy-PY)+PX), Math.round(s*(gx-PX)+c*(gy-PY)+PY), Math.round(4 * pulse(t, 16, 20, 22, 26)) + 1);
    }
    if (t >= 26 && t <= 34) {
      const gx = 126, gy = 78;
      sparkle(Math.round(c*(gx-PX)-s*(gy-PY)+PX), Math.round(s*(gx-PX)+c*(gy-PY)+PY), 4);
    }
    if (t <= 3) sparkle(70, 34, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return warhammer_mono;
},
function(){
const ironscythe_mono = (() => {
  // 死神の大鎌　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Dramatic curving reaper blade arching from joint (102,42) sweeping left down to sharp point (18,96)
  const bladePts = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const x = (1-k)*(1-k)*106 + 2*(1-k)*k*50 + k*k*20;
    const y = (1-k)*(1-k)*44 + 2*(1-k)*k*2 + k*k*98;
    const w = k < 0.15 ? 11.0 : 12.2 * Math.pow(1 - (k - 0.15) / 0.85, 0.72) + 0.6;
    bladePts.push([x, y, w]);
  }
  const rib1 = [[104, 52], [118, 62], [134, 70]];
  const rib2 = [[100, 56], [112, 72], [122, 84]];

  const base = new Uint8Array(size * size);

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Sweeping great scythe blade
      if (x < 118 && y < 106) {
        let bd = 999, bk = 0, bw = 1, side = 0;
        for (let i = 0; i < bladePts.length - 1; i++) {
          const a = bladePts[i], b = bladePts[i + 1];
          if (x < Math.min(a[0], b[0]) - 15 || x > Math.max(a[0], b[0]) + 15) continue;
          if (y < Math.min(a[1], b[1]) - 15 || y > Math.max(a[1], b[1]) + 15) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bd) {
            bd = res.d; bk = (i + res.t) / (bladePts.length - 1);
            bw = a[2] + (b[2] - a[2]) * res.t;
            const tx = b[0] - a[0], ty = b[1] - a[1];
            side = (x - a[0]) * (-ty) + (y - a[1]) * tx; // < 0 is inner concave cutting edge
          }
        }
        if (bd <= bw) {
          const edgeDist = bw - bd;
          if (edgeDist < 2.2) { base[idx] = 2; continue; }
          if (side > 0) {
            // Outer dark spine backplate
            if (edgeDist < 4.4) base[idx] = 1; // crisp white rim highlight along curved top back!
            else if (edgeDist < 5.6) base[idx] = 2;
            else base[idx] = bth < 11.4 ? 2 : 1;
          } else {
            // Gleaming razor-sharp concave inner silver edge
            if (edgeDist < 5.4) base[idx] = 1;
            else if (edgeDist < 6.8) base[idx] = 2;
            else base[idx] = bth < (5.0 + bk * 2.0) ? 2 : 1;
          }
          continue;
        }
      }

      // Red trailing cloth ribbons fluttering right from joint
      if (x > 94 && y > 46 && y < 90) {
        let rd = 999;
        for (const r of [rib1, rib2]) {
          for (let i = 0; i < r.length - 1; i++) {
            const res = distSeg(x, y, r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]);
            if (res.d < rd) rd = res.d;
          }
        }
        if (rd < 4.6) {
          if (rd > 2.6) { base[idx] = 2; continue; }
          base[idx] = bth < (y < 64 ? 4.2 : 8.8) ? 2 : 1;
          continue;
        }
      }

      // Long dark iron pole shaft from (48,132) to (102,42)
      const sRes = distSeg(x, y, 48, 132, 102, 42);
      if (sRes.d <= 5.4) {
        if (sRes.d > 3.3) { base[idx] = 2; continue; }
        const side = (x - 48) * 0.85 + (y - 132) * 0.51;
        if (sRes.t > 0.78 && sRes.t < 0.96) {
          // Red cloth binding wrap at joint!
          const band = ((sRes.t * 28) % 1) < 0.25;
          base[idx] = band ? 2 : (bth < (side < 0 ? 4.0 : 9.2) ? 2 : 1);
        } else if (sRes.t < 0.08) {
          base[idx] = bth < (side < 0 ? 1.5 : 7.0) ? 2 : 1; // silver end ferrule
        } else {
          base[idx] = bth < (side < -1 ? 6.0 : (side < 1.5 ? 10.5 : 13.5)) ? 2 : 1;
        }
        continue;
      }

      // Small iron heel rivet cap at shaft base
      const pd = Math.hypot(x - 46, y - 134);
      if (pd < 6.4) {
        base[idx] = pd > 4.2 ? 2 : (bth < ((x - 46) < 0 ? 2.0 : 8.0) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 54, PY = 122;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.07 * pulse(t, 4, 18, 22, 38);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const gx = (1-k)*(1-k)*96 + 2*(1-k)*k*50 + k*k*23;
      const gy = (1-k)*(1-k)*50 + 2*(1-k)*k*14 + k*k*92;
      sparkle(Math.round(c*(gx-PX)-s*(gy-PY)+PX), Math.round(s*(gx-PX)+c*(gy-PY)+PY), k > 0.78 ? 5 : 3);
    } else if (t <= 3) {
      sparkle(56, 30, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ironscythe_mono;
},
function(){
const lance_mono = (() => {
  // 騎士槍　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);
  const uMap = new Int8Array(size * size);

  for (let y = 10; y < 146; y++) {
    for (let x = 10; x < 146; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Conical spiral-painted jousting shaft (-24..+80)
      if (u >= -24 && u <= 80) {
        const k = (u + 24) / 104;
        const hw = 14.5 * (1 - k) + 0.7;
        if (av <= hw) {
          if (av > hw - 2.2) { base[idx] = 2; continue; }
          const spiral = Math.sin((u * 0.22) + (v / (hw + 2)) * 2.1);
          const isBlue = spiral < -0.05;
          const border = Math.abs(spiral + 0.05) < 0.14;
          if (border) { base[idx] = 2; continue; }
          const shade = clamp((v / (hw + 1)) * 4.5 + 3.2, 0, 12);
          base[idx] = isBlue ? (bth < (shade + 5.2) ? 2 : 1) : (bth < (shade - 2.0) ? 2 : 1);
          sheenMask[idx] = 1;
          uMap[idx] = clamp(Math.round(u), -127, 127);
          continue;
        }
      }

      // Big round flared steel vamplate handguard disk (-34..-16)
      if (u >= -34 && u <= -16) {
        const kn = (u + 34) / 18;
        const hw = 15.8 + Math.pow(kn, 0.7) * 11.2;
        if (av <= hw) {
          if (av > hw - 2.4 || u < -28.6 || u > -17.4) { base[idx] = 2; continue; }
          // Brass rim ring at front lip
          if (u > -21.0) { base[idx] = bth < (v < 0 ? 1.5 : 6.2) ? 2 : 1; continue; }
          const d = v < -6 ? 1.2 : (v < 4 ? 4.2 : 9.6);
          base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Wooden rear grip (-58..-31)
      if (u >= -58 && u <= -31) {
        const hw = 6.2;
        if (av <= hw) {
          if (av > hw - 2.0) { base[idx] = 2; continue; }
          base[idx] = bth < (v < 0 ? 3.5 : 9.4) ? 2 : 1;
          continue;
        }
      }

      // Flared gold pommel cap (-62)
      const pd = Math.hypot((u + 62) * 1.15, v * 0.9);
      if (pd < 9.6) {
        if (pd > 7.2) { base[idx] = 2; continue; }
        base[idx] = bth < (v < 0 ? 1.2 : 7.0) ? 2 : 1;
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const thrust = Math.round(pulse(t, 6, 15, 19, 30) * 5.0);
    const sheenOn = t >= 10 && t <= 32;
    const sheenU = -20 + ((t - 10) / 22) * 96;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y + thrust;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const sx = x - thrust;
        if (sx < 0 || sx >= size) continue;
        const v = base[sOff + sx];
        if (!v) continue;
        if (v === 2) {
          if (sheenOn && sheenMask[sOff + sx] && Math.abs(uMap[sOff + sx] - sheenU) < 5.5) {
            data[rOff + x] = WHITE;
            continue;
          }
          data[rOff + x] = BLACK;
        } else {
          data[rOff + x] = WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lance_mono;
},
function(){
const ironclaws_mono = (() => {
  // 鉄の鉤爪　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  function makeClaw(y0, archY, tipY) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const x = 58 + k * 80;
      const y = (1-k)*(1-k)*y0 + 2*(1-k)*k*archY + k*k*tipY;
      const w = 9.0 * Math.pow(1 - k, 0.85) + 0.6;
      pts.push([x, y, w]);
    }
    const buf = new Uint8Array(size * size);
    for (let y = 16; y < 140; y++) {
      for (let x = 50; x < 148; x++) {
        let bd = 999, bk = 0, bw = 1, side = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          if (x < Math.min(a[0], b[0]) - 12 || x > Math.max(a[0], b[0]) + 12) continue;
          if (y < Math.min(a[1], b[1]) - 12 || y > Math.max(a[1], b[1]) + 12) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bd) {
            bd = res.d; bk = (i + res.t) / (pts.length - 1);
            bw = a[2] + (b[2] - a[2]) * res.t;
            side = (x - a[0]) * -(b[1] - a[1]) + (y - a[1]) * (b[0] - a[0]);
          }
        }
        if (bd <= bw) {
          const edge = bw - bd;
          if (edge < 2.1) buf[y * size + x] = 2;
          else if (side < 0) buf[y * size + x] = 1; // gleaming silver upper edge
          else if (edge < 3.4) buf[y * size + x] = 2; // bevel ridge
          else buf[y * size + x] = bayer[y & 3][x & 3] < (7.5 + bk * 2.0) ? 2 : 1;
        }
      }
    }
    return buf;
  }

  const clawTop = makeClaw(53, 33, 56);
  const clawMid = makeClaw(78, 69, 83);
  const clawBot = makeClaw(103, 98, 118);

  // Heavy black leather gauntlet bracer with steel knuckle cuff & 3 brass rivets
  const gaunt = new Uint8Array(size * size);
  for (let y = 38; y < 118; y++) {
    for (let x = 16; x < 76; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];
      const hw = 31 + Math.sin(((x - 16) / 56) * Math.PI) * 5.0;
      const dy = Math.abs(y - 78);
      if (dy <= hw && x >= 18 && x <= 70) {
        if (dy > hw - 2.6 || x < 20.6 || x > 67.4) { gaunt[idx] = 2; continue; }
        // Steel knuckle guard collar on right side (x > 55)
        if (x > 55) {
          if (x < 57.5) { gaunt[idx] = 2; continue; }
          gaunt[idx] = bth < (y < 76 ? 1.8 : 7.8) ? 2 : 1;
          continue;
        }
        // Rear steel cuff strap (x < 30)
        if (x < 30) {
          if (x > 27.6) { gaunt[idx] = 2; continue; }
          gaunt[idx] = bth < (y < 76 ? 4.0 : 9.8) ? 2 : 1;
          continue;
        }
        // Black leather body with 2 horizontal stitch dividers & 3 gleaming brass studs
        if (Math.abs(y - 66) < 1.3 || Math.abs(y - 90) < 1.3) { gaunt[idx] = 2; continue; }
        const st1 = Math.hypot(x - 42, y - 55);
        const st2 = Math.hypot(x - 42, y - 78);
        const st3 = Math.hypot(x - 42, y - 101);
        const sd = Math.min(st1, st2, st3);
        if (sd < 4.5) {
          gaunt[idx] = sd > 2.6 ? 2 : (x < 42 && y < 78 ? 1 : (bth < 3.0 ? 2 : 1));
          continue;
        }
        gaunt[idx] = bth < (y < 68 ? 9.5 : 13.0) ? 2 : 1;
      }
    }
  }

  function blit(src, dx, dy) {
    for (let y = 16; y < 140; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sOff = y * size, tOff = ty * size;
      for (let x = 16; x < 148; x++) {
        const v = src[sOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[tOff + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const sp = Math.round(4.0 * pulse(t, 6, 16, 22, 34));
    data.fill(0);
    blit(clawTop, 0, -sp);
    blit(clawMid, sp > 0 ? 2 : 0, 0);
    blit(clawBot, 0, sp);
    blit(gaunt, 0, 0);
    if (t >= 12 && t <= 20) sparkle(132, 54 - sp, 4);
    if (t >= 18 && t <= 26) sparkle(134, 81, 4);
    if (t >= 24 && t <= 32) sparkle(132, 114 + sp, 4);
    if (t <= 3) sparkle(130, 52, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ironclaws_mono;
},
function(){
const steelknuckles_mono = (() => {
  // 鋼の拳甲　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const studs = [[124, 48], [128, 68], [128, 88], [124, 108]];

  for (let y = 26; y < 130; y++) {
    for (let x = 16; x < 140; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // 4 massive rounded steel striking rivets on right edge!
      let hitStud = false;
      for (const [sx, sy] of studs) {
        const d = Math.hypot(x - sx, y - sy);
        if (d <= 8.2) {
          hitStud = true;
          if (d > 5.8) base[idx] = 2;
          else {
            const lit = (x - sx + 1.5) * 0.6 + (y - sy + 1.5) * 0.7;
            base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 4.8, 0.5, 11.5) ? 2 : 1);
          }
          break;
        }
      }
      if (hitStud) continue;

      // Thick main steel armored knuckle shield plate (x: 58..122, y: 32..124)
      const roundY = Math.abs(y - 78);
      if (x >= 58 && x <= 122 && roundY <= 46) {
        const maxW = 64 - (roundY > 36 ? (roundY - 36) * 0.9 : 0);
        const rx = x - 58;
        if (rx <= maxW) {
          const edge = Math.min(rx, maxW - rx, 46 - roundY);
          if (edge < 2.6) { base[idx] = 2; continue; }
          // Horizontal plate divider grooves between 4 knuckles
          if (Math.abs(y - 57) < 1.3 || Math.abs(y - 78) < 1.3 || Math.abs(y - 99) < 1.3) {
            base[idx] = 2; continue;
          }
          // Vertical ridge bevel near striking edge
          if (x > 96 && x < 98.4) { base[idx] = 2; continue; }
          if (x < 71) {
            // Left steel cuff rim band
            if (x > 68.4) base[idx] = 2;
            else base[idx] = bth < (y < 76 ? 3.5 : 9.2) ? 2 : 1;
          } else {
            // Broad curved gleaming armor plates
            const rowLit = y < 57 ? 0.8 : (y < 78 ? 2.6 : (y < 99 ? 5.2 : 8.5));
            const bevel = x > 98.4 ? -1.2 : 0;
            base[idx] = bth < clamp(rowLit + bevel, 0, 12) ? 2 : 1;
          }
          continue;
        }
      }

      // Black leather rear wrist strap & open finger hole!
      const dy = Math.abs(y - 78);
      const sd = Math.hypot((x - 42) * 0.9, dy * 0.72);
      if (sd <= 25 && x >= 18 && x <= 62) {
        // Inner open hole for hand grip!
        if (Math.hypot((x - 44) * 1.15, dy * 0.85) < 11.5) continue;
        if (sd > 22.4 || x < 20.6) { base[idx] = 2; continue; }
        // Brass buckle on rear edge
        if (x < 30 && dy < 10) {
          base[idx] = (dy > 7.8 || x < 22.5 || x > 28.0) ? 2 : (bth < (y < 78 ? 1.5 : 5.5) ? 2 : 1);
          continue;
        }
        base[idx] = bth < (y < 70 ? 8.8 : 13.0) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const dx = Math.round(5.0 * pulse(t, 6, 12, 16, 28));
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= size) continue;
        const v = base[rOff + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    for (let i = 0; i < studs.length; i++) {
      const s = 10 + i * 6;
      if (t >= s && t <= s + 7) sparkle(studs[i][0] + dx, studs[i][1], t === s + 3 ? 5 : 3);
    }
    if (t <= 3) sparkle(studs[0][0], studs[0][1], 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return steelknuckles_mono;
},
function(){
const silverdagger_mono = (() => {
  // 銀の短剣　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Slender gleaming silver dagger blade (-18..+78)
      if (u >= -18 && u <= 78) {
        const k = clamp((u + 18) / 96, 0, 1);
        const bw = 11.4 * Math.pow(1 - k, 0.76) + 0.6;
        if (av <= bw) {
          if (av > bw - 2.3) { base[idx] = 2; continue; }
          if (av < 0.9 && k < 0.88) { base[idx] = 2; continue; }
          base[idx] = v < 0 ? (bth < 0.8 ? 2 : 1) : (bth < 6.4 ? 2 : 1);
          continue;
        }
      }

      // Small ornate gold crossguard with green center gem
      const gu = u + 20;
      if (av <= 31) {
        const ghw = 5.4 + (av > 21 ? (av - 21) * 0.35 : 0);
        const cap = Math.hypot(gu, av - 28.5) < 6.2;
        if (Math.abs(gu) <= ghw || cap) {
          if (cap ? Math.hypot(gu, av - 28.5) > 3.8 : (Math.abs(gu) > ghw - 2.2 || av > 29.2)) {
            base[idx] = 2; continue;
          }
          base[idx] = bth < (gu > 0 ? 1.4 : 6.2) ? 2 : 1;
          continue;
        }
      }
      // Faceted emerald green jewel bezel
      const dm = Math.abs(gu) * 0.9 + av * 0.9;
      if (dm <= 10.6) {
        if (dm > 8.0) { base[idx] = 2; continue; }
        if (dm > 5.0) { base[idx] = bth < (gu > 0 ? 1.4 : 5.0) ? 2 : 1; continue; }
        base[idx] = (gu < 0.5 && v < 0.5) ? 1 : (bth < 7.8 ? 2 : 1);
        continue;
      }

      // Black leather grip (-60..-26)
      if (u >= -60 && u <= -26) {
        const hw = 5.8;
        if (av <= hw) {
          if (av > hw - 2.1) { base[idx] = 2; continue; }
          const wr = ((u + v * 0.85) % 7.5 + 7.5) % 7.5;
          base[idx] = wr < 1.3 ? 2 : (bth < (v < 0 ? 6.0 : 12.2) ? 2 : 1);
          continue;
        }
      }

      // Round gold pommel (-67)
      const pd = Math.hypot(u + 67, v);
      if (pd < 10.2) {
        if (pd > 7.8) { base[idx] = 2; continue; }
        const lit = (u + 67) * -0.45 + v * 0.8;
        base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 4.8, 0.5, 11.5) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 48, PY = 108;

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const ang = 0.06 * Math.sin(t * Math.PI / 10) * pulse(t, 0, 8, 22, 30);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 12 && t <= 22) sparkle(130, 26, Math.max(2, 6 - Math.abs(t - 17)));
    if ((t >= 20 && t <= 32) || t <= 3) sparkle(63, 93, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silverdagger_mono;
},
function(){
const sabre_mono = (() => {
  // サーベル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Lightly curved slender cavalry blade
  const spine = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const x = (1-k)*(1-k)*52 + 2*(1-k)*k*102 + k*k*132;
    const y = (1-k)*(1-k)*100 + 2*(1-k)*k*66 + k*k*18;
    const w = k < 0.8 ? 5.6 - k * 1.1 : 4.7 * clamp(1 - (k - 0.8) / 0.2, 0.14, 1);
    spine.push([x, y, w]);
  }
  // Ornate swept gold basket knuckle-guard loop enclosing grip
  const basket = [];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    basket.push([
      (1-k)*(1-k)*56 + 2*(1-k)*k*82 + k*k*36,
      (1-k)*(1-k)*104 + 2*(1-k)*k*136 + k*k*132
    ]);
  }
  const rib = [[54, 108], [62, 126], [42, 130]];

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 144; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Slender curved silver sabre blade
      if (x > 46 && x < 138 && y > 14 && y < 108) {
        let bd = 999, bk = 0, bw = 1, side = 0;
        for (let i = 0; i < spine.length - 1; i++) {
          const a = spine[i], b = spine[i + 1];
          if (x < Math.min(a[0], b[0]) - 10 || x > Math.max(a[0], b[0]) + 10) continue;
          if (y < Math.min(a[1], b[1]) - 10 || y > Math.max(a[1], b[1]) + 10) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bd) {
            bd = res.d; bk = (i + res.t) / (spine.length - 1);
            bw = a[2] + (b[2] - a[2]) * res.t;
            side = (x - a[0]) * -(b[1] - a[1]) + (y - a[1]) * (b[0] - a[0]);
          }
        }
        if (bd <= bw) {
          if (bw - bd < 1.8) { base[idx] = 2; continue; }
          if (side < 0) base[idx] = 1; // crisp white honed cutting edge
          else base[idx] = bth < (bd < 1.4 ? 8.8 : 4.2) ? 2 : 1;
          continue;
        }
      }

      // Swept gold basket guard bars
      if (x > 30 && x < 84 && y > 96 && y < 140) {
        let gd = 999;
        for (let i = 0; i < basket.length - 1; i++) {
          const res = distSeg(x, y, basket[i][0], basket[i][1], basket[i + 1][0], basket[i + 1][1]);
          if (res.d < gd) gd = res.d;
        }
        for (let i = 0; i < rib.length - 1; i++) {
          const res = distSeg(x, y, rib[i][0], rib[i][1], rib[i + 1][0], rib[i + 1][1]);
          if (res.d < gd - 0.5) gd = res.d + 0.5;
        }
        if (gd < 4.5) {
          base[idx] = gd > 2.4 ? 2 : (bth < (y < 118 ? 1.8 : 6.4) ? 2 : 1);
          continue;
        }
      }

      // Gold upper quillon stub
      const qd = distSeg(x, y, 42, 86, 56, 106);
      if (qd.d < 4.8 && x > 38 && y > 82) {
        base[idx] = qd.d > 2.6 ? 2 : (bth < (qd.t < 0.5 ? 1.8 : 6.0) ? 2 : 1);
        continue;
      }

      // Black leather grip
      const gRes = distSeg(x, y, 50, 103, 28, 125);
      if (gRes.d < 5.6) {
        if (gRes.d > 3.6) { base[idx] = 2; continue; }
        const band = ((gRes.t * 9) % 1) < 0.24;
        base[idx] = band ? 2 : (bth < ((x - 40) + (y - 112) < 0 ? 5.8 : 12.2) ? 2 : 1);
        continue;
      }

      // Gold pommel cap
      const pd = Math.hypot(x - 25, y - 128);
      if (pd < 8.2) {
        base[idx] = pd > 6.0 ? 2 : (bth < ((x - 23) + (y - 126) < 0 ? 1.4 : 6.8) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 42, PY = 112;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.06 * pulse(t, 6, 18, 24, 38);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 12 && t <= 32) {
      const k = (t - 12) / 20;
      const gx = (1-k)*(1-k)*56 + 2*(1-k)*k*104 + k*k*130;
      const gy = (1-k)*(1-k)*100 + 2*(1-k)*k*66 + k*k*20;
      sparkle(Math.round(c*(gx-PX)-s*(gy-PY)+PX), Math.round(s*(gx-PX)+c*(gy-PY)+PY), k > 0.8 ? 5 : 3);
    }
    if ((t >= 26 && t <= 34) || t <= 3) sparkle(65, 128, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sabre_mono;
},
function(){
const flamberge_mono = (() => {
  // フランベルジュ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Iconic undulating flame-wave double-edged blade (-22..+74)
      if (u >= -22 && u <= 74) {
        const k = clamp((u + 22) / 96, 0, 1);
        const waveEnv = k > 0.06 && k < 0.86 ? 4.4 : 0;
        const centerWave = Math.sin((u + 16) * 0.28) * waveEnv;
        const baseW = u < 54 ? (9.8 - k * 1.4) : 8.6 * clamp(1 - (u - 54) / 20, 0, 1);
        const lv = Math.abs(v - centerWave);
        if (lv <= baseW) {
          if (lv > baseW - 2.1) { base[idx] = 2; continue; }
          if (lv < 0.8 && k < 0.9) { base[idx] = 2; continue; }
          base[idx] = (v - centerWave) < 0 ? (bth < 1.2 ? 2 : 1) : (bth < 7.8 ? 2 : 1);
          continue;
        }
      }

      // Gold crossguard with rounded terminals
      const gu = u + 24;
      if (av <= 30) {
        const ghw = 4.6 + (av > 22 ? (av - 22) * 0.45 : 0);
        const cap = Math.hypot(gu, av - 27) < 5.6;
        if (Math.abs(gu) <= ghw || cap) {
          if (cap ? Math.hypot(gu, av - 27) > 3.4 : (Math.abs(gu) > ghw - 2.0 || av > 28)) {
            base[idx] = 2; continue;
          }
          base[idx] = bth < (gu > 0 ? 1.4 : 6.4) ? 2 : 1;
          continue;
        }
      }

      // Deep crimson cord-wrapped grip (-60..-27)
      if (u >= -60 && u <= -27) {
        const hw = 5.2;
        if (av <= hw) {
          if (av > hw - 2.0) { base[idx] = 2; continue; }
          const wr = ((u + v * 0.9) % 7 + 7) % 7;
          base[idx] = wr < 1.3 ? 2 : (bth < (v < 0 ? 5.2 : 11.4) ? 2 : 1);
          continue;
        }
      }

      // Faceted gold pommel (-66)
      const pd = Math.hypot(u + 66, v);
      if (pd < 9.4) {
        if (pd > 7.0) { base[idx] = 2; continue; }
        const lit = (u + 66) * -0.45 + v * 0.8;
        base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 4.8, 0.5, 12) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  const PX = 44, PY = 112;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 6 && t <= 36) {
      const k = (t - 6) / 30;
      const u0 = -10 + k * 78;
      const v0 = Math.sin((u0 + 16) * 0.28) * 4.4;
      const gx = CX + u0 * SQ + v0 * SQ;
      const gy = CY - u0 * SQ + v0 * SQ;
      sparkle(Math.round(c*(gx-PX)-s*(gy-PY)+PX), Math.round(s*(gx-PX)+c*(gy-PY)+PY), (t % 4 < 2) ? 5 : 3);
    } else if (t <= 3) {
      sparkle(108, 48, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flamberge_mono;
},
function(){
const runeblade_mono = (() => {
  // ルーンブレード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);
  const uMap = new Int8Array(size * size);
  const runeU = [-10, 2, 14, 26, 38, 50];

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Slender steel runeblade with dark central rune channel
      if (u >= -22 && u <= 76) {
        const bw = u < 56 ? 10.6 - (u + 22) * 0.014 : 9.5 * clamp(1 - (u - 56) / 20, 0, 1);
        if (av <= bw) {
          if (av > bw - 2.2) { base[idx] = 2; continue; }
          if (u > -16 && u < 56 && av <= 3.8) {
            base[idx] = av > 2.8 ? 1 : 2; // crisp recessed black fuller bed for white glowing runes!
            continue;
          }
          if (u >= 56 && av < 0.8) { base[idx] = 2; continue; }
          base[idx] = v < 0 ? (bth < 1.5 ? 2 : 1) : (bth < 7.6 ? 2 : 1);
          sheenMask[idx] = 1;
          uMap[idx] = clamp(Math.round(u), -127, 127);
          continue;
        }
      }

      // Silver diamond crossguard
      const gu = u + 24;
      if (av <= 30) {
        const ghw = 4.6 + (av < 10 ? (10 - av) * 0.45 : 0);
        if (Math.abs(gu) <= ghw) {
          if (Math.abs(gu) > ghw - 2.0 || av > 28) { base[idx] = 2; continue; }
          base[idx] = bth < (gu > 0 ? 1.0 : 5.8) ? 2 : 1;
          continue;
        }
      }

      // Navy leather-wrapped grip (-60..-27)
      if (u >= -60 && u <= -27) {
        const hw = 5.2;
        if (av <= hw) {
          if (av > hw - 2.0) { base[idx] = 2; continue; }
          const wr = ((u - v * 0.9) % 7 + 7) % 7;
          base[idx] = wr < 1.3 ? 2 : (bth < (v < 0 ? 5.6 : 12.0) ? 2 : 1);
          continue;
        }
      }

      // Silver faceted pommel (-66)
      const pd = Math.hypot(u + 66, v);
      if (pd < 9.5) {
        if (pd > 7.2) { base[idx] = 2; continue; }
        base[idx] = bth < ((u + 66) * -0.5 + v * 0.8 + 4.0) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  const glyphs = [
    [[0,-2],[0,-1],[0,0],[0,1],[0,2],[-1,-1],[1,1]],
    [[-1,-2],[0,-1],[1,0],[0,1],[-1,2],[1,-2]],
    [[0,-2],[-1,-1],[1,-1],[0,0],[0,1],[0,2]],
    [[-1,-2],[1,-2],[0,-1],[0,0],[0,1],[-1,2],[1,2]],
    [[0,-2],[0,-1],[-1,0],[1,0],[0,1],[0,2]],
    [[0,-2],[1,-1],[0,0],[-1,1],[0,2]]
  ];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const sheenOn = t >= 20 && t <= 36;
    const sheenU = -14 + ((t - 20) / 16) * 90;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (v === 2) {
        if (sheenOn && sheenMask[i] && Math.abs(uMap[i] - sheenU) < 6.5) {
          data[i] = WHITE;
          continue;
        }
        data[i] = BLACK;
      } else {
        data[i] = WHITE;
      }
    }
    // Ancient runes lighting up sequentially base-to-tip!
    for (let i = 0; i < runeU.length; i++) {
      const wave = Math.sin((t * 2 * Math.PI / 48) - i * 0.85);
      if (wave > -0.25) {
        const rx = Math.round(CX + runeU[i] * SQ);
        const ry = Math.round(CY - runeU[i] * SQ);
        const g = glyphs[i];
        for (const [dx, dy] of g) {
          if (wave > 0.35 || ((dx + dy) & 1) === 0) plot(rx + dx, ry + dy, WHITE);
        }
        if (wave > 0.72) {
          plot(rx - 2, ry, WHITE); plot(rx + 2, ry, WHITE);
          plot(rx, ry - 2, WHITE); plot(rx, ry + 2, WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return runeblade_mono;
}
]);
