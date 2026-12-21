window.pixelBatch("2541-mono",[
function(){
const towershield_mono = (() => {
  // タワーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 16; y < 140; y++) {
    for (let x = 28; x < 128; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];
      const dy = y - 18;
      // Arched top, broad slightly curved body, gently tapered bottom
      const arch = Math.abs(x - CX) > 22 ? Math.pow((Math.abs(x - CX) - 22) / 24, 2) * 8 : 0;
      const hw = dy < 68 ? 44 : 44 - (dy - 68) * 0.24;
      const topY = 18 + arch;
      const botY = 136;
      if (y < topY || y > botY || Math.abs(x - CX) > hw) continue;

      const edge = Math.min(hw - Math.abs(x - CX), y - topY, botY - y);
      if (edge < 2.8) { base[idx] = 2; continue; }

      // Raised steel perimeter border trim with corner rivets
      if (edge < 9.5) {
        if (edge > 8.1) { base[idx] = 2; continue; }
        const rv = ((Math.abs(y - 38) < 2.6 || Math.abs(y - 78) < 2.6 || Math.abs(y - 118) < 2.6) && Math.abs(Math.abs(x - CX) - (hw - 6)) < 2.6);
        if (rv) base[idx] = 1;
        else base[idx] = bth < (x < CX ? 2.6 : 9.2) ? 2 : 1;
        continue;
      }

      // Narrow armored eye-slit visor opening near top!
      if (y >= 42 && y <= 50 && Math.abs(x - CX) <= 26) {
        if (y < 44 || y > 48 || Math.abs(x - CX) > 23.5) { base[idx] = 2; continue; }
        base[idx] = bth < 14.5 ? 2 : 1; // dark viewing slot
        continue;
      }

      // Raised central gold vertical cross-band & horizontal waist band
      const isVGold = Math.abs(x - (CX + 2)) <= 6.2;
      const isHGold = Math.abs(y - 76) <= 5.4;
      if (isVGold || isHGold) {
        const gEdge = isVGold && isHGold
          ? false
          : (isVGold && Math.abs(x - (CX + 2)) > 4.6) || (isHGold && Math.abs(y - 76) > 3.9);
        if (gEdge) { base[idx] = 2; continue; }
        base[idx] = bth < (x < CX + 2 ? 1.5 : 4.8) ? 2 : 1;
        continue;
      }

      // Broad curved steel armor plate shading (bright left-top, engraved right-bottom)
      sheenMask[idx] = 1;
      const nx = (x - CX) / hw;
      const ny = (y - 78) / 60;
      const d = 1.6 + (nx + 1.0) * 3.8 + ny * 2.2;
      base[idx] = bth < clamp(d, 0.5, 11.4) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    const sheenOn = t >= 8 && t <= 32;
    const sPos = 42 + ((t - 8) / 24) * 145;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - CY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + CY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const sIdx = sy * size + sx;
        const v = base[sIdx];
        if (!v) continue;
        if (v === 2 && sheenOn && sheenMask[sIdx] && Math.abs((sx + sy * 0.72) - sPos) < 8.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return towershield_mono;
},
function(){
const buckler_mono = (() => {
  // バックラー　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const studs = [[CX, 27], [CX, 129], [29, CY], [127, CY]];

  for (let y = 16; y < 140; y++) {
    for (let x = 16; x < 140; x++) {
      const idx = y * size + x;
      const dx = x - CX, dy = y - CY;
      const r = Math.hypot(dx * 1.04, dy * 0.98); // slightly angled 3/4 circle
      if (r > 60) continue;
      const bth = bayer[y & 3][x & 3];

      if (r > 57.2) { base[idx] = 2; continue; }

      // Raised brown leather/wood rim ring with 4 bright brass studs
      if (r > 46.5) {
        if (r < 48.2) { base[idx] = 2; continue; }
        let hit = false;
        for (const [sx, sy] of studs) {
          const sd = Math.hypot(x - sx, y - sy);
          if (sd <= 4.2) {
            base[idx] = sd > 2.6 ? 2 : (x < sx && y < sy ? 1 : (bth < 3.0 ? 2 : 1));
            hit = true; break;
          }
        }
        if (hit) continue;
        const lit = (dx * 0.55 + dy * 0.72) / 56;
        base[idx] = bth < clamp(7.2 + lit * 5.0, 2.2, 13.0) ? 2 : 1;
        continue;
      }

      // Dark iron inner bezel collar ring
      if (r > 40.5) {
        base[idx] = r < 42.2 ? 2 : (bth < 9.8 ? 2 : 1);
        continue;
      }

      // Protruding gleaming silver conical center boss/umbo (r <= 18)
      if (r <= 18.5) {
        if (r > 16.2) { base[idx] = 2; continue; }
        const nx = dx / 18, ny = dy / 18;
        const lit = -0.55 * nx - 0.62 * ny + 0.56 * Math.sqrt(Math.max(0, 1 - nx*nx - ny*ny));
        base[idx] = lit > 0.78 ? 1 : (bth < clamp((1 - lit) * 12.2 - 1.5, 0, 12.5) ? 2 : 1);
        continue;
      }

      // Brushed concentric steel shield dish
      const nx = dx / 44, ny = dy / 44;
      const d = 3.8 + nx * 4.5 + ny * 3.8;
      if (Math.hypot(dx + 18, dy + 18) < 10) base[idx] = bth < 1.2 ? 2 : 1; // crisp curved metal reflection!
      else base[idx] = bth < clamp(d, 0.5, 11.4) ? 2 : 1;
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

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - CY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + CY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const ga = t * 2 * Math.PI / 44;
    sparkle(Math.round(CX + Math.cos(ga) * 49), Math.round(CY + Math.sin(ga) * 51), (t % 11 < 4) ? 5 : 3);
    if ((t >= 14 && t <= 26) || t <= 3) sparkle(CX - 5, CY - 5, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buckler_mono;
},
function(){
const kiteshield_mono = (() => {
  // カイトシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Classic heraldic rampant lion silhouette SDF inside center of kite shield
  function inLion(x, y) {
    const lx = x - CX, ly = y - 70;
    const head = Math.hypot(lx + 1, ly + 17) < 7.2;
    const snout = Math.hypot(lx + 7, ly + 16) < 4.0;
    const mane = Math.hypot(lx + 2, ly + 12) < 8.5;
    const torso = Math.hypot((lx - 2) * 1.15, (ly - 2) * 0.72) < 10.5;
    const armUp = Math.hypot((lx + 10) * 0.9, (ly + 6) * 1.4) < 5.2;
    const armLo = Math.hypot((lx + 10) * 0.9, (ly - 5) * 1.4) < 4.8;
    const leg1 = Math.hypot((lx + 5) * 1.1, (ly - 17) * 0.85) < 5.4;
    const leg2 = Math.hypot((lx - 9) * 1.1, (ly - 15) * 0.85) < 5.4;
    const tail = Math.hypot((lx - 13) * 1.2, (ly + 4) * 0.65) < 6.0 && Math.hypot(lx - 10, ly + 4) > 2.8;
    return head || snout || mane || torso || armUp || armLo || leg1 || leg2 || tail;
  }

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 16; y < 142; y++) {
    for (let x = 22; x < 134; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];
      const dy = y - 20;
      const hw = dy < 32
        ? 48
        : 48 * Math.pow(clamp(1 - (dy - 32) / 88, 0, 1), 0.76);
      if (y < 20 || y > 138 || Math.abs(x - CX) > hw) continue;

      const edge = Math.min(hw - Math.abs(x - CX), y - 20, 138 - y);
      if (edge < 2.8) { base[idx] = 2; continue; }

      // Broad gleaming gold rim border
      if (edge < 10.2) {
        if (edge > 8.6) { base[idx] = 2; continue; }
        sheenMask[idx] = 1;
        base[idx] = bth < (x < CX ? 1.5 : 5.4) ? 2 : 1;
        continue;
      }

      // Embossed golden rampant lion emblem with dark ink outline!
      if (inLion(x, y)) {
        const bOut = !inLion(x-2,y)||!inLion(x+2,y)||!inLion(x,y-2)||!inLion(x,y+2);
        base[idx] = bOut ? 2 : (bth < (x < CX ? 1.4 : 4.2) ? 2 : 1);
        sheenMask[idx] = 1;
        continue;
      }

      // Quartered knight's heraldic blue/white field!
      const isBlue = ((x < CX) === (y < 64));
      if (Math.abs(x - CX) < 1.2 || Math.abs(y - 64) < 1.2) { base[idx] = 2; continue; }
      sheenMask[idx] = 1;
      if (isBlue) {
        base[idx] = bth < (x < CX ? 7.6 : 11.4) ? 2 : 1;
      } else {
        base[idx] = bth < (x < CX ? 0.6 : 3.2) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sheenOn = t >= 6 && t <= 34;
    const sPos = 38 + ((t - 6) / 28) * 155;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        if (v === 2 && sheenOn && sheenMask[sOff + x] && Math.abs((x + sy * 0.85) - sPos) < 8.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kiteshield_mono;
},
function(){
const knighthelm_mono = (() => {
  // 騎士兜　12fps・40コマ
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

  function makePlume(archLift) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      const x = 86 - k * 64;
      const y = (1-k)*(1-k)*36 + 2*(1-k)*k*(8 - archLift) + k*k*(78 - archLift * 0.5);
      const w = 5.5 + Math.sin(Math.pow(k, 0.72) * Math.PI) * 11.5;
      pts.push([x, y, w]);
    }
    const buf = new Uint8Array(size * size);
    for (let y = 10; y < 100; y++) {
      for (let x = 14; x < 98; x++) {
        let bd = 999, bk = 0, bw = 1, side = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          if (x < Math.min(a[0], b[0]) - 20 || x > Math.max(a[0], b[0]) + 20) continue;
          if (y < Math.min(a[1], b[1]) - 20 || y > Math.max(a[1], b[1]) + 20) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bd) {
            bd = res.d; bk = (i + res.t) / (pts.length - 1);
            bw = a[2] + (b[2] - a[2]) * res.t;
            side = (x - a[0]) * -(b[1] - a[1]) + (y - a[1]) * (b[0] - a[0]);
          }
        }
        if (bd <= bw) {
          const idx = y * size + x;
          if (bw - bd < 2.4) { buf[idx] = 2; continue; }
          // Feather barb lines arching back along plume
          const barb = ((Math.round((x + y * 0.6)) % 7) === 0);
          const bth = bayer[y & 3][x & 3];
          buf[idx] = barb && bd < bw - 4.0 ? 2 : (bth < (side > 0 ? 4.4 : 9.4) ? 2 : 1);
        }
      }
    }
    return buf;
  }
  const plume0 = makePlume(0);
  const plume1 = makePlume(9);

  // Full-face silver knight helmet facing right (NO face!)
  const helm = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);
  for (let y = 32; y < 140; y++) {
    for (let x = 34; x < 138; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Flared neck gorget collar at bottom (y: 112..136)
      if (y >= 112 && y <= 136) {
        const hw = 34 + (y - 112) * 0.48;
        if (Math.abs(x - 76) <= hw) {
          const edge = Math.min(hw - Math.abs(x - 76), 136 - y, y - 112);
          helm[idx] = edge < 2.6 ? 2 : (bth < (x < 74 ? 2.2 : 8.6) ? 2 : 1);
          sheenMask[idx] = edge >= 2.6 ? 1 : 0;
          continue;
        }
      }

      // Main rounded cranial steel dome centered at (78, 76)
      const dome = Math.hypot((x - 78) / 36, (y - 76) / 39);
      const visor = x >= 82 && x <= 130 && y >= 68 && y <= 116 && ((y - 68) * 0.42 + (x - 82) <= 50) && (x - 82 + (116 - y) * 0.55 <= 56);
      if (dome <= 1.0 || visor) {
        const onOuter = visor
          ? (! (x >= 84 && x <= 127 && y >= 70 && y <= 113 && ((y - 70) * 0.42 + (x - 84) <= 47) && (x - 84 + (113 - y) * 0.55 <= 53))) && dome > 0.92
          : dome > 0.93;
        if (onOuter) { helm[idx] = 2; continue; }

        // Gold crest mount ridge at top (x: 74..92, y: 36..46)
        if (y < 46 && x >= 74 && x <= 94) {
          helm[idx] = (y < 39 || x > 91) ? 2 : (bth < 2.0 ? 2 : 1);
          continue;
        }
        // Dark narrow eye slit visor opening!
        if (y >= 74 && y <= 82 && x >= 86 && x <= 122) {
          if (y < 76 || y > 80 || x < 88 || x > 119) helm[idx] = 2;
          else helm[idx] = 2; // solid dark empty slit (no face!)
          continue;
        }
        // Hinged visor breathing grill vertical slits on lower right beak!
        if (visor && y >= 88 && y <= 107 && x >= 94 && x <= 122 && ((x - 94) % 7 < 3)) {
          helm[idx] = 2; continue;
        }
        // Brass visor pivot bolt rivet at cheek
        const rv = Math.hypot(x - 74, y - 82);
        if (rv < 5.6) {
          helm[idx] = rv > 3.6 ? 2 : (x < 74 && y < 82 ? 1 : (bth < 3.0 ? 2 : 1));
          continue;
        }
        // Crisp diagonal brow crease dividing dome & movable bevor
        if (Math.abs(y - (70 + (x - 76) * 0.16)) < 1.3 && x > 68) { helm[idx] = 2; continue; }

        sheenMask[idx] = 1;
        const nx = (x - 76) / 38, ny = (y - 72) / 40;
        const d = 1.4 + (nx + 0.85) * 4.4 + (ny + 0.5) * 2.6;
        if (Math.hypot(x - 62, y - 58) < 12) helm[idx] = 1; // bright specular dome crescent!
        else helm[idx] = bth < clamp(d, 0.5, 11.4) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const pBuf = (Math.floor(t / 10) % 2) === 0 ? plume0 : plume1;
    const pDy = Math.round(Math.sin(t * Math.PI / 20) * 1.5);
    const sheenOn = t >= 8 && t <= 28;
    const sPos = 56 + ((t - 8) / 20) * 135;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - pDy;
      if (sy >= 0 && sy < size) {
        for (let x = 0; x < size; x++) {
          const pv = pBuf[sy * size + x];
          if (pv) data[y * size + x] = pv === 2 ? BLACK : WHITE;
        }
      }
    }
    for (let i = 0; i < helm.length; i++) {
      const v = helm[i];
      if (!v) continue;
      if (v === 2 && sheenOn && sheenMask[i]) {
        const x = i % size, y = (i / size) | 0;
        if (Math.abs((x + y * 0.75) - sPos) < 8.5) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knighthelm_mono;
},
function(){
const wizardhat_mono = (() => {
  // 魔法帽　12fps・48コマ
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

  // Drooping bent cone profile from base (72,104) up & folding right-down to tip (126,64)
  const conePts = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const x = (1-k)*(1-k)*72 + 2*(1-k)*k*78 + k*k*128;
    const y = (1-k)*(1-k)*104 + 2*(1-k)*k*10 + k*k*62;
    const w = 31 * Math.pow(1 - k, 0.92) + 0.8;
    conePts.push([x, y, w]);
  }

  const base = new Uint8Array(size * size);
  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 144; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Wide curved floppy brim ellipse (centered at 76, 112)
      const br = Math.hypot((x - 76) / 60, (y - 112) / 21);
      if (br <= 1.0 && y >= 94) {
        if (br > 0.93) { base[idx] = 2; continue; }
        // Crisp bright white top rim lip on left-front so dark navy hat reads sharply!
        if (y < 103 && x < 72 && br > 0.72) base[idx] = 1;
        else base[idx] = bth < (x < 68 ? 6.8 : 11.4) ? 2 : 1;
        continue;
      }

      // Tall bent pointed crown cone
      let bd = 999, bk = 0, bw = 1, side = 0;
      for (let i = 0; i < conePts.length - 1; i++) {
        const a = conePts[i], b = conePts[i + 1];
        if (x < Math.min(a[0], b[0]) - 36 || x > Math.max(a[0], b[0]) + 36) continue;
        if (y < Math.min(a[1], b[1]) - 36 || y > Math.max(a[1], b[1]) + 36) continue;
        const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
        if (res.d < bd) {
          bd = res.d; bk = (i + res.t) / (conePts.length - 1);
          bw = a[2] + (b[2] - a[2]) * res.t;
          side = (x - a[0]) * -(b[1] - a[1]) + (y - a[1]) * (b[0] - a[0]);
        }
      }
      if (bd <= bw && y <= 112) {
        if (bw - bd < 2.6) { base[idx] = 2; continue; }
        // Ornate gold ribbon hatband & rectangular buckle at base (y: 92..106)
        if (y >= 92 && y <= 107) {
          if (y < 94.4 || y > 104.6) { base[idx] = 2; continue; }
          if (x >= 60 && x <= 78 && y >= 91 && y <= 108) {
            const bEdge = x < 63 || x > 75 || y < 94 || y > 105;
            const hole = x > 66 && x < 72 && y > 97 && y < 102;
            base[idx] = bEdge ? 2 : (hole ? 2 : 1);
            continue;
          }
          base[idx] = bth < (x < 68 ? 1.5 : 5.2) ? 2 : 1;
          continue;
        }
        // Subtle fold crease highlight on left side of navy fabric crown
        const d = side > 0 ? 5.6 : 10.6;
        if (side > 0 && bw - bd < 5.5) base[idx] = 1; // crisp white rim along lit edge!
        else base[idx] = bth < d ? 2 : 1;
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

  const stars = [[64, 72], [86, 56], [74, 42]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      // Gently sway only upper drooping bent tip!
      const dx = y < 86 ? Math.round((86 - y) * 0.11 * wave) : 0;
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[rOff + tx] = v === 2 ? BLACK : WHITE;
      }
    }
    const sp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const dx = sy < 86 ? Math.round((86 - sy) * 0.11 * wave) : 0;
      sparkle(sx + dx, sy, i === 1 ? (sp > 0.7 ? 6 : 4) : 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wizardhat_mono;
},
function(){
const vikinghelm_mono = (() => {
  // 角付き兜　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  function makeHorn(sign) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const x = (1-k)*(1-k)*(CX + sign * 38) + 2*(1-k)*k*(CX + sign * 64) + k*k*(CX + sign * 56);
      const y = (1-k)*(1-k)*80 + 2*(1-k)*k*70 + k*k*24;
      const w = 11.2 * Math.pow(1 - k, 0.72) + 0.7;
      pts.push([x, y, w]);
    }
    return pts;
  }
  const hornL = makeHorn(-1);
  const hornR = makeHorn(1);

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 18; y < 140; y++) {
    for (let x = 10; x < 146; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Twin bold curved ivory bull horns curving upward left & right!
      let hHit = false;
      for (const hPts of [hornL, hornR]) {
        let bd = 999, bk = 0, bw = 1;
        for (let i = 0; i < hPts.length - 1; i++) {
          const a = hPts[i], b = hPts[i + 1];
          if (x < Math.min(a[0], b[0]) - 15 || x > Math.max(a[0], b[0]) + 15) continue;
          if (y < Math.min(a[1], b[1]) - 15 || y > Math.max(a[1], b[1]) + 15) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bd) { bd = res.d; bk = (i + res.t) / (hPts.length - 1); bw = a[2] + (b[2] - a[2]) * res.t; }
        }
        if (bd <= bw) {
          hHit = true;
          if (bw - bd < 2.4) base[idx] = 2;
          else if (bk < 0.16) base[idx] = bth < (bk > 0.13 ? 15 : 4.2) ? 2 : 1; // brass horn base socket ring
          else {
            const groove = ((Math.round(bk * 24) % 4) === 0 && bk < 0.5);
            base[idx] = groove ? 2 : (bth < (y < 52 ? 0.6 : 2.8) ? 2 : 1);
          }
          break;
        }
      }
      if (hHit) continue;

      // Descending iron nose guard (nasal bar)
      if (y >= 96 && y <= 134 && Math.abs(x - CX) <= 7.2) {
        const edge = Math.min(7.2 - Math.abs(x - CX), 134 - y);
        base[idx] = edge < 2.3 ? 2 : (bth < (x < CX ? 1.8 : 7.6) ? 2 : 1);
        sheenMask[idx] = edge >= 2.3 ? 1 : 0;
        continue;
      }

      // Main rounded iron helmet dome & brow band (y: 44..104)
      const dr = Math.hypot((x - CX) / 40, (y - 98) / 52);
      if (dr <= 1.0 && y <= 104) {
        const onOut = dr > 0.93 || y > 101.4;
        if (onOut) { base[idx] = 2; continue; }

        // Riveted horizontal brow reinforcement band (y: 88..101)
        if (y >= 88) {
          if (y < 90.2) { base[idx] = 2; continue; }
          const rv = (Math.abs(x - (CX - 26)) < 2.6 || Math.abs(x - (CX + 26)) < 2.6 || Math.abs(x - (CX - 13)) < 2.6 || Math.abs(x - (CX + 13)) < 2.6) && Math.abs(y - 95) < 2.6;
          if (rv) base[idx] = 1;
          else base[idx] = bth < (x < CX ? 3.8 : 10.6) ? 2 : 1;
          sheenMask[idx] = 1;
          continue;
        }

        // Raised vertical central iron crest strap!
        if (Math.abs(x - CX) <= 7.2) {
          base[idx] = Math.abs(x - CX) > 5.0 ? 2 : (bth < (x < CX ? 1.2 : 6.4) ? 2 : 1);
          sheenMask[idx] = 1;
          continue;
        }

        sheenMask[idx] = 1;
        const nx = (x - CX) / 40, ny = (y - 72) / 30;
        const d = 2.6 + (nx + 0.8) * 4.5 + (ny + 0.4) * 2.4;
        if (Math.hypot(x - 62, y - 68) < 9.5) base[idx] = 1;
        else base[idx] = bth < clamp(d, 0.8, 11.4) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    const sheenOn = t >= 10 && t <= 28;
    const sPos = 42 + ((t - 10) / 18) * 145;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - 78, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + 78);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const sIdx = sy * size + sx;
        const v = base[sIdx];
        if (!v) continue;
        if (v === 2 && sheenOn && sheenMask[sIdx] && Math.abs((sx + sy * 0.55) - sPos) < 8.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vikinghelm_mono;
},
function(){
const hoodedcloak_mono = (() => {
  // 旅人のフードマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 76;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  for (let y = 16; y < 140; y++) {
    for (let x = 18; x < 138; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Deep flaring billowing lower cloak body (y: 58..136)
      if (y >= 58 && y <= 136) {
        const k = (y - 58) / 78;
        const hw = 30 + Math.pow(k, 0.72) * 27;
        const hemWave = Math.sin((x - 24) * 0.14) * 3.8 * (k > 0.85 ? 1 : 0);
        if (Math.abs(x - CX) <= hw && y <= 133 + hemWave) {
          const edge = Math.min(hw - Math.abs(x - CX), (133 + hemWave) - y);
          if (edge < 2.8) { base[idx] = 2; continue; }
          if (Math.abs(y - (72 + Math.cos((x - CX) * 0.04) * 4)) < 1.8) { base[idx] = 2; continue; }
          const fold = Math.sin(((x - CX) / (hw + 4)) * Math.PI * 3.4);
          const shade = 6.2 + fold * 4.2 + (x > CX ? 2.2 : -1.2) + (y < 76 ? -1.8 : 0);
          base[idx] = bth < clamp(shade, 1.5, 13.0) ? 2 : 1;
          continue;
        }
      }

      // Draped pointed traveler's hood (y: 18..66) with wide dark triangular cloak opening (NO face!)
      const peakShift = Math.max(0, 52 - y) * 0.25;
      const hr = Math.hypot((x - (74 - peakShift)) / (29 - Math.max(0, 44 - y) * 0.35), (y - 45) / 26);
      if (hr <= 1.0 && y <= 66) {
        if (hr > 0.90) { base[idx] = 2; continue; }
        // Tall dark empty cowl interior opening facing slightly right
        const ox = (x - 84) / (15 + Math.max(0, y - 42) * 0.12);
        const oy = (y - 47) / 18;
        if (Math.hypot(ox, oy) < 1.0 && x > 69 && y > 29 && y < 65) {
          base[idx] = Math.hypot(ox, oy) > 0.85 ? 2 : (bth < 14.5 ? 2 : 1);
          continue;
        }
        base[idx] = (x < 60 && y < 48) ? 1 : (bth < (x < 72 ? 4.4 : 9.8) ? 2 : 1);
      }
    }
  }
  // Ornate round copper/bronze brooch clasp centered at throat (80, 68)
  for (let y = 58; y < 78; y++) {
    for (let x = 70; x < 90; x++) {
      const cd = Math.hypot(x - 80, y - 68);
      if (cd <= 8.2) {
        const idx = y * size + x;
        base[idx] = cd > 5.8 ? 2 : (cd < 2.6 ? 1 : (bayer[y & 3][x & 3] < (x < 80 ? 2.2 : 6.4) ? 2 : 1));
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

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dx = y > 68 ? Math.round((y - 68) * 0.14 * wave) : Math.round((68 - y) * 0.05 * wave);
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[rOff + tx] = v === 2 ? BLACK : WHITE;
      }
    }
    if ((t >= 10 && t <= 26) || t <= 3) sparkle(80, 68, t <= 3 ? 3 : Math.max(2, 5 - Math.abs(t - 18)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hoodedcloak_mono;
},
function(){
const platearmor_mono = (() => {
  // プレートアーマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 16; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const dx = x - CX, ax = Math.abs(dx);
      const bth = bayer[y & 3][x & 3];

      // Flared hanging segmented tassets / thigh plates (y: 94..134)
      if (y >= 94 && y <= 134) {
        for (const sg of [-1, 1]) {
          const tx = Math.abs(x - (CX + sg * 24));
          const tw = 16.5 - (y - 94) * 0.08;
          if (tx <= tw && y <= 130) {
            const edge = Math.min(tw - tx, 130 - y);
            const band = ((y - 94) % 12) < 2.0;
            if (edge < 2.4 || band) base[idx] = 2;
            else if (y > 124) base[idx] = bth < (dx < 0 ? 1.5 : 5.0) ? 2 : 1; // gold bottom trim
            else base[idx] = bth < (dx < 0 ? 2.2 : 8.4) ? 2 : 1;
            break;
          }
        }
        // Center groin fauld lames
        if (!base[idx] && ax <= 13 && y <= 136) {
          const edge = Math.min(13 - ax, 136 - y);
          const band = ((y - 94) % 12) < 2.0;
          base[idx] = (edge < 2.3 || band) ? 2 : (bth < (y > 128 ? 2.5 : (dx < 0 ? 1.6 : 6.8)) ? 2 : 1);
          continue;
        }
        if (base[idx]) continue;
      }

      // Rounded heavy layered pauldrons / shoulder armor (left & right!)
      for (const sg of [-1, 1]) {
        const px = x - (CX + sg * 40), py = y - 48;
        const pr = Math.hypot(px / 22, py / 22);
        if (pr <= 1.0 && y < 74) {
          if (pr > 0.88) { base[idx] = 2; break; }
          if (py > 6 && py < 9) { base[idx] = 2; break; } // pauldron plate tier line
          if (py > 12) base[idx] = bth < (sg < 0 ? 1.2 : 4.8) ? 2 : 1; // gold trim
          else {
            sheenMask[idx] = 1;
            base[idx] = (sg < 0 && px < 0 && py < 0) ? 1 : (bth < clamp(3.0 + (px + 18) * 0.12 + (py + 18) * 0.14, 0.5, 10.6) ? 2 : 1);
          }
          break;
        }
      }
      if (base[idx]) continue;

      // Sculpted steel breastplate / cuirass (y: 34..98)
      if (y >= 34 && y <= 98) {
        const hw = y < 56 ? 32 : (y < 82 ? 29 - (y - 56) * 0.22 : 24 + (y - 82) * 0.5);
        if (ax <= hw) {
          const edge = Math.min(hw - ax, 98 - y, y - 34);
          // Dark open neck cavity at top center!
          const neck = Math.hypot(dx / 15, (y - 34) / 11);
          if (neck < 1.0) { base[idx] = neck > 0.8 ? 2 : (bth < 14.0 ? 2 : 1); continue; }
          if (edge < 2.6) { base[idx] = 2; continue; }
          // Gold collar & belt trim + central diamond buckle!
          if (y > 86 && y < 95) {
            if (ax < 7.5) base[idx] = (ax > 5.2 || y < 88 || y > 93) ? 2 : 1;
            else base[idx] = bth < (dx < 0 ? 1.5 : 5.2) ? 2 : 1;
            continue;
          }
          if (y > 46 && y < 51 && ax < 22) { base[idx] = bth < (dx < 0 ? 1.4 : 4.8) ? 2 : 1; continue; }
          if (ax < 1.1) { base[idx] = 2; continue; } // vertical center keel ridge!
          sheenMask[idx] = 1;
          const d = dx < 0 ? (1.0 + (ax / hw) * 2.2 + (y - 40) * 0.04) : (5.4 + (ax / hw) * 4.2 + (y - 40) * 0.05);
          base[idx] = (dx < -4 && y < 68 && y > 48) ? 1 : (bth < clamp(d, 0.5, 11.4) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const br = Math.round(Math.sin(t * Math.PI / 24) * 2.2);
    const sheenOn = t >= 8 && t <= 32;
    const sPos = 38 + ((t - 8) / 24) * 155;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y < 96 ? y - br : y;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        if (v === 2 && sheenOn && sheenMask[sOff + x] && Math.abs((x + sy * 0.72) - sPos) < 8.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return platearmor_mono;
},
function(){
const magerobe_mono = (() => {
  // 魔法使いのローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  for (let y = 18; y < 140; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const dx = x - CX, ax = Math.abs(dx);
      const bth = bayer[y & 3][x & 3];

      // Flaring bell wide sleeves (y: 34..92)
      let inSleeve = false;
      if (y >= 34 && y <= 92) {
        const k = (y - 34) / 58;
        const innerX = 24 + k * 8;
        const outerX = 28 + k * 34;
        if (ax >= innerX && ax <= outerX) {
          inSleeve = true;
          const edge = Math.min(ax - innerX, outerX - ax, 92 - y);
          if (edge < 2.6 || y < 36.6) { base[idx] = 2; continue; }
          if (y > 80) {
            base[idx] = y < 82.4 ? 2 : (bth < (dx < 0 ? 1.4 : 4.8) ? 2 : 1); // gold sleeve cuff band
          } else {
            base[idx] = bth < (dx < 0 ? 6.4 : 11.4) ? 2 : 1;
          }
          continue;
        }
      }

      // Long flared floor-length robe body (y: 22..136)
      if (!inSleeve && y >= 22 && y <= 136) {
        const hw = y < 74 ? 28 : 26 + ((y - 74) / 62) * 18;
        if (ax <= hw) {
          // Dark open V-neck collar void at top!
          if (y < 46 && ax < 14 * (1 - (y - 22) / 26)) {
            base[idx] = 2; continue;
          }
          const edge = Math.min(hw - ax, 136 - y, y - 22);
          if (edge < 2.6) { base[idx] = 2; continue; }

          // Gold vertical center trim & bottom hem trim!
          if (y > 124 || (ax < 6.0 && y > 44)) {
            if (Math.abs(y - 124) < 1.5 || (Math.abs(ax - 6.0) < 1.5 && y <= 124 && y > 44)) { base[idx] = 2; continue; }
            base[idx] = bth < (dx < 0 ? 1.0 : 4.4) ? 2 : 1;
            continue;
          }
          // Red knotted waist sash belt & center hanging ribbon tails
          if ((y >= 72 && y <= 82) || (y >= 82 && y <= 112 && ax < 10 && Math.abs(Math.abs(dx) - 4.5 - (y - 82) * 0.14) < 3.6)) {
            base[idx] = (y === 72 || y === 82 || Math.abs(dx) < 1.4) ? 2 : (bth < (dx < 0 ? 4.4 : 9.2) ? 2 : 1);
            continue;
          }
          // Deep navy robe with draped vertical fold shading
          const fold = Math.sin((dx / hw) * Math.PI * 3.0);
          base[idx] = bth < clamp(8.2 + fold * 2.8 + (dx > 0 ? 2.2 : -1.2), 4.0, 13.4) ? 2 : 1;
        }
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

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dx = y > 78 ? Math.round((y - 78) * 0.16 * wave) : 0;
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[rOff + tx] = v === 2 ? BLACK : WHITE;
      }
    }
    if ((t >= 10 && t <= 22) || t <= 3) sparkle(78, 129, t <= 3 ? 3 : Math.max(2, 5 - Math.abs(t - 16)));
    if (t >= 26 && t <= 38) sparkle(62, 42, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magerobe_mono;
},
function(){
const whiterobe_mono = (() => {
  // 白魔のローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  for (let y = 16; y < 140; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const dx = x - CX, ax = Math.abs(dx);
      const bth = bayer[y & 3][x & 3];

      // Flaring wide white sleeves (y: 38..94)
      let inSleeve = false;
      if (y >= 38 && y <= 94) {
        const k = (y - 38) / 56;
        const innerX = 22 + k * 9;
        const outerX = 27 + k * 35;
        if (ax >= innerX && ax <= outerX) {
          inSleeve = true;
          const edge = Math.min(ax - innerX, outerX - ax, 94 - y);
          if (edge < 2.5 || y < 40.5) { base[idx] = 2; continue; }
          // Iconic red triangular jagged trim on sleeve cuffs!
          const tri = ((Math.abs(x) % 10) < (y - 79) * 0.72);
          if (y > 79 && tri) {
            base[idx] = bth < (dx < 0 ? 5.6 : 10.2) ? 2 : 1;
          } else {
            base[idx] = bth < (dx < 0 ? 0.6 : 2.8) ? 2 : 1;
          }
          continue;
        }
      }

      // Rounded back healer hood resting behind collar (y: 18..46)
      if (y >= 18 && y <= 46 && ax <= 24) {
        const hr = Math.hypot(dx / 24, (y - 34) / 16);
        if (hr <= 1.0) {
          if (hr > 0.88) { base[idx] = 2; continue; }
          const hole = Math.hypot(dx / 13, (y - 35) / 9);
          if (hole < 1.0 && y > 28) { base[idx] = hole > 0.78 ? 2 : (bth < 13.8 ? 2 : 1); continue; }
          base[idx] = bth < (dx < 0 ? 0.8 : 3.4) ? 2 : 1;
          continue;
        }
      }

      // Pure white long robe body (y: 34..136)
      if (!inSleeve && y >= 34 && y <= 136) {
        const hw = y < 74 ? 26 : 25 + ((y - 74) / 62) * 19;
        if (ax <= hw) {
          const edge = Math.min(hw - ax, 136 - y);
          if (edge < 2.6) { base[idx] = 2; continue; }

          // Gold diamond clasp centered at throat (78, 48)
          const cd = Math.abs(dx) + Math.abs(y - 48);
          if (cd <= 7.2) {
            base[idx] = cd > 5.0 ? 2 : (dx < 0 && y < 48 ? 1 : (bth < 3.0 ? 2 : 1));
            continue;
          }
          // Iconic White Mage red triangular trim along bottom hem!
          const tri = ((Math.abs(x - CX) % 12) <= Math.max(0, (y - 114) * 0.48)) || y > 128;
          if (y > 114 && tri) {
            base[idx] = bth < (y > 128 ? (dx < 0 ? 6.0 : 10.6) : (dx < 0 ? 4.8 : 9.4)) ? 2 : 1;
            continue;
          }
          // Center front vertical red seam & clean airy cloth folds
          if (ax < 2.2 && y > 54) { base[idx] = bth < 7.8 ? 2 : 1; continue; }
          const fold = Math.sin((dx / hw) * Math.PI * 3.0);
          base[idx] = bth < clamp(1.2 + fold * 1.4 + (dx > 0 ? 1.8 : 0), 0, 5.2) ? 2 : 1;
        }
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

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dx = y > 76 ? Math.round((y - 76) * 0.14 * wave) : 0;
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[rOff + tx] = v === 2 ? BLACK : WHITE;
      }
    }
    if ((t >= 8 && t <= 32) || t <= 3) {
      const lx = 54 + Math.round(((t % 24) / 24) * 48);
      sparkle(lx, 124, 3);
    }
    if (t >= 18 && t <= 30) sparkle(CX, 48, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whiterobe_mono;
}
]);
