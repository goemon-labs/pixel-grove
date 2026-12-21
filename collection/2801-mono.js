window.pixelBatch("2801-mono",[
function(){
const varsityjacket_mono = (() => {
  // スタジャン　12fps・48コマ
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
  function bith(x, y, dens) {
    return BAYER[y & 3][x & 3] < dens ? 2 : 1;
  }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 98 ? 3 : 2;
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
      if (cy >= 3 && cy < S - 3 && cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cx >= 3 && cx < S - 3 && cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          const xx = cx + dx, yy = cy + dy;
          if (xx >= 3 && xx < S - 3 && yy >= 3 && yy < S - 3) out[yy * S + xx] = 2;
        }
      }
    }
    for (let i = -r; i <= r; i++) {
      if (cy >= 3 && cy < S - 3 && cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cx >= 3 && cx < S - 3 && cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    if (cx >= 3 && cx < S - 3 && cy >= 3 && cy < S - 3) out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.4;
    const cx = 78;
    grid.fill(0);

    // 1. Red-white striped ribbed collar
    for (let y = 20; y <= 38; y++) {
      const hw = 18.5 + (y - 20) * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const inner = (y >= 22 && y <= 34) && Math.abs(dx) < (y - 20) * 1.85 + 6.0;
        if (inner && y < 30) {
          px(x, y, bith(x, y, (y < 25 || dx > 6) ? 13.5 : 10.5));
          continue;
        }
        const stripe = (y >= 24 && y <= 26) || (y >= 30 && y <= 32);
        const rib = ((x + 1) % 5 === 0);
        if (y === 20 || y === 38) { px(x, y, 2); continue; }
        if (stripe) {
          px(x, y, bith(x, y, dx > 9 ? 4.2 : (rib ? 2.6 : 0.4)));
        } else {
          let d = dx > 9 ? 9.5 : (dx < -9 ? 5.2 : 7.2);
          if (rib) d += 2.2;
          px(x, y, bith(x, y, clamp(d, 0, 14.5)));
        }
      }
    }

    // 2. White leather raglan sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let y = 30; y <= 116; y++) {
        const u = (y - 30) / 86;
        const waveDx = sway * Math.pow(u, 1.45) * (side === 1 ? 1.0 : 0.85);
        const topX = cx + side * 26;
        const midX = cx + side * (34 + Math.sin(u * Math.PI * 0.56) * 15.6) + waveDx;
        const halfW = 13.2 - u * 2.5 + Math.sin(u * Math.PI) * 1.8;
        const centerX = u < 0.1 ? topX + side * u * 72 : midX;
        const x0 = Math.round(centerX - halfW), x1 = Math.round(centerX + halfW);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - centerX) / halfW;
          if (y >= 102) {
            // Striped cuff rib
            if (y <= 103 || y === 116) { px(x, y, 2); continue; }
            const st = (y >= 106 && y <= 108) || (y >= 111 && y <= 113);
            const rib = (Math.round(x - centerX) % 4 === 0);
            let d = st ? (lx > 0.35 ? 4.2 : 0.5) : (lx > 0.3 ? 10.2 : (lx < -0.35 ? 5.0 : 7.6));
            if (rib) d += st ? 1.8 : 2.2;
            px(x, y, bith(x, y, clamp(d, 0, 14.5)));
          } else {
            let d = 0.8 + (lx + 1) * 1.1;
            if (side === 1) d += 1.4;
            if (lx > 0.55) d += 3.8 + (lx - 0.55) * 6.0;
            else if (lx < -0.45 && u < 0.72) d = 0.2;
            // Engraved leather sleeve crease near elbow
            const elbow = Math.abs(y - (74 + lx * side * 3));
            if (elbow < 1.6 && Math.abs(lx - side * 0.12) < 0.55) d = 14.0;
            else if (elbow < 3.6 && Math.abs(lx - side * 0.12) < 0.45) d += 3.4;
            // Fine diagonal engraving along shadow rim
            if (lx > 0.35 && (((x - y) & 3) === 0)) d += 2.6;
            if (x === x0 || x === x1) { px(x, y, 2); continue; }
            px(x, y, bith(x, y, clamp(d, 0, 14.5)));
          }
        }
      }
    }

    // 3. Navy wool torso body (rich mid-dark woodcut engraving with crisp highlights)
    for (let y = 30; y <= 136; y++) {
      const u = (y - 30) / 106;
      const bodyW = y < 44 ? 27.0 + (y - 30) * 1.15 : (y > 116 ? 33.0 - (y - 116) * 0.58 : 34.4 - Math.sin(u * Math.PI) * 0.9);
      const x0 = Math.round(cx - bodyW), x1 = Math.round(cx + bodyW);
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (y >= 120) {
          // Bottom red-white striped ribbed hem
          if (y <= 121 || y === 136) { px(x, y, 2); continue; }
          const st = (y >= 125 && y <= 127) || (y >= 130 && y <= 132);
          const rib = ((x + 1) % 5 === 0);
          let d = st ? (dx > 16 ? 4.4 : 0.4) : (dx > 16 ? 10.6 : (dx < -14 ? 5.6 : 8.0));
          if (rib) d += st ? 1.8 : 2.6;
          px(x, y, bith(x, y, clamp(d, 0, 14.5)));
          continue;
        }
        // Crisp raglan seam dividing sleeves and navy wool torso
        if ((x <= x0 + 2 || x >= x1 - 2) && y < 106) { px(x, y, 2); continue; }
        let d = 9.0 + (dx / bodyW) * 2.6 + u * 1.0;
        if (dx < -10 && y < 86) d -= 2.2;
        if (dx < -20 && y < 62) d -= 1.2;
        // Directional woodcut wool hatching (crisp engraved look, never muddy black)
        if (((x - y) & 3) === 0 && d > 7.5) d += 2.2;
        if (((x + y) & 3) === 0 && d > 10.8) d += 1.6;
        // Vertical wool drape creases
        if ((Math.abs(dx - 19) < 1.3 || Math.abs(dx + 19) < 1.3) && y > 54 && y < 114) d = 14.2;
        // Diagonal slash pocket welts with white leather trim
        if (y >= 90 && y <= 110) {
          const pL = Math.abs((dx + 24.5) - (y - 100) * 0.46);
          const pR = Math.abs((dx - 24.5) + (y - 100) * 0.46);
          const pm = Math.min(pL, pR);
          if (pm < 2.2) { px(x, y, 1); continue; }
          if (pm < 4.2) { px(x, y, 2); continue; }
        }
        // Diamond chest patch emblem (no letters)
        const ex = dx - 16, ey = y - 62;
        const ed = Math.abs(ex) + Math.abs(ey);
        if (ed <= 10.5 && Math.abs(ex) <= 8.5 && Math.abs(ey) <= 8.5) {
          if (ed > 9.0) px(x, y, 2);
          else if (ed > 6.8) px(x, y, 1);
          else if (ed > 4.2) px(x, y, bith(x, y, 8.2));
          else px(x, y, bith(x, y, (ex + ey < 0 ? 0.5 : 3.2)));
          continue;
        }
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }

    // 4. Center placket + glowing snap buttons
    for (let y = 38; y <= 119; y++) {
      px(cx - 4, y, 2);
      px(cx + 4, y, 2);
      for (let bx = cx - 3; bx <= cx + 3; bx++) {
        px(bx, y, bith(bx, y, bx < cx ? 6.8 : 9.4));
      }
    }
    const btns = [45, 59, 73, 87, 101, 114];
    const shineIdx = ((t / N) * 10) % 10;
    for (let i = 0; i < btns.length; i++) {
      const by = btns[i];
      const lit = Math.abs(shineIdx - i) < 1.15;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.6) {
            if (dd > 2.5) px(cx + dx, by + dy, 2);
            else if (lit || (dx <= 0 && dy <= 0)) px(cx + dx, by + dy, 1);
            else px(cx + dx, by + dy, bith(cx + dx, by + dy, 5.2));
          }
        }
      }
    }

    applyOutline();
    const active = Math.floor(shineIdx);
    if (active < btns.length && (t % 8 < 5)) {
      sparkle(cx, btns[active], 6);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return varsityjacket_mono;
},
function(){
const trenchcoat_mono = (() => {
  // トレンチコート　12fps・48コマ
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

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = (Math.sin(ph) * 0.5 + 0.5) * 7.8;
    const swayBelt = (Math.sin(ph - 0.5) * 0.5 + 0.5) * 8.6;
    const cx = 74;
    grid.fill(0);

    // 1. Inside back neck opening
    for (let y = 14; y <= 30; y++) {
      const hw = 14 + (y - 14) * 0.85;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(x, y, bith(x, y, y < 22 ? 13.5 : 10.5));
      }
    }

    // 2. Tailored beige sleeves with cuff buckle straps
    for (const side of [-1, 1]) {
      for (let y = 26; y <= 104; y++) {
        const u = (y - 26) / 78;
        const sDx = sway * 0.32 * u * u;
        const sx = cx + side * (25.5 + u * 21.5) + sDx;
        const hw = 10.6 - u * 1.2 + Math.sin(u * Math.PI) * 1.2;
        const x0 = Math.round(sx - hw), x1 = Math.round(sx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - sx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 90 && y <= 96) {
            if (y === 90 || y === 96) { px(x, y, 2); continue; }
            if (Math.abs(lx) < 0.28 && y >= 92 && y <= 94) { px(x, y, 2); continue; }
            px(x, y, bith(x, y, lx > 0.25 ? 8.2 : (lx < -0.35 ? 0.6 : 3.2)));
            continue;
          }
          let d = 3.2 + lx * 2.8 + (side === 1 ? 1.0 : 0);
          if (lx > 0.45) d += 2.6;
          if (lx < -0.48) d = 0.7;
          if (d > 5.0 && (((x + y) & 3) === 0)) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 13.5)));
        }
      }
    }

    // 3. Long flaring coat body swaying gently right
    for (let y = 20; y <= 141; y++) {
      let hw, shiftX = 0;
      if (y < 70) {
        hw = 24.0 + (y - 20) * 0.35;
        if (y > 56) hw -= (y - 56) * 0.78;
      } else {
        const su = (y - 70) / 71;
        hw = 24.2 + Math.pow(su, 1.12) * 21.5;
        shiftX = sway * Math.pow(su, 1.42);
      }
      const x0 = Math.round(cx - hw + shiftX), x1 = Math.round(cx + hw + shiftX);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + shiftX);
        const nx = dx / hw;
        const waveCut = Math.round(Math.sin(nx * 5.2 + ph * 0.5) * 2.1);
        if (y > 138 + waveCut) continue;

        let d = 3.0 + nx * 2.8;
        if (y >= 74) {
          // Engraved drapery skirt folds
          const fold = Math.sin(nx * 9.0 - 0.3);
          d = 3.2 + nx * 2.4 - fold * 2.2;
          if (fold < -0.78) d += 3.2;
          if (fold > 0.58 && nx < 0.25) d = 0.5;
          if (nx > 0.62) d += 2.6;
          if (d > 5.5 && (((x + y) & 3) === 0)) d += 1.8;
          // Crisp center front overlap seam
          if (Math.abs(dx - 3.2) < 1.3) { px(x, y, 2); continue; }
          if (dx > 0.2 && dx < 2.2) d = 0.6;
          // Hem stitch line
          if (y === 134 + waveCut && ((x & 3) < 2)) { px(x, y, 2); continue; }
          if (y >= 136 + waveCut) d += 2.0;
        } else {
          if (nx > 0.52) d += 3.2;
          else if (nx < -0.45) d = 0.6;
          // Storm flap on viewer's right upper chest
          if (y >= 34 && y <= 50 && dx >= 4 && dx <= 25) {
            if (y === 50 || y === 49 || dx === 25) { px(x, y, 2); continue; }
            if (y === 47 && ((x & 3) < 2)) { px(x, y, 2); continue; }
            d = dx < 12 ? 1.2 : 3.2;
          }
          if (Math.abs(dx - 4.8) < 1.1 && y > 49) { px(x, y, 2); continue; }
          if (y < 64 && Math.abs(Math.abs(dx) - hw) < 1.8) { px(x, y, 2); continue; }
        }
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }

    // 4. Shoulder epaulettes with horn button
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 16; i++) {
        const ex = cx + side * (16 + i);
        const ey = 23 + Math.round(i * 0.35);
        px(ex, ey - 1, 2);
        px(ex, ey, side === -1 ? 1 : bith(ex, ey, 2.2));
        px(ex, ey + 1, bith(ex, ey + 1, 3.8));
        px(ex, ey + 2, 2);
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) px(cx + side * 18 + dx, 25 + dy, 2);
        }
      }
    }

    // 5. Classic wide notched lapels (proportioned to match trenchcoat silhouette)
    for (let y = 20; y <= 54; y++) {
      const k = (y - 20) / 34;
      const span = 5.5 + (y < 38 ? k * 21.0 : (1 - k) * 24.0);
      const notch = (y >= 34 && y <= 37) ? -4.0 : 0;
      const lx0 = Math.round(cx - span - notch - 2.0);
      const lx1 = Math.round(cx - k * 5.0 + 1.0);
      for (let x = lx0; x <= lx1; x++) {
        const edge = x === lx0 || x === lx1 || y === 54;
        px(x, y, edge ? 2 : bith(x, y, x < lx0 + 4 ? 0.4 : 2.0));
      }
      const rx0 = Math.round(cx + 1.0);
      const rx1 = Math.round(cx + span + notch + 2.5);
      for (let x = rx0; x <= rx1; x++) {
        const edge = x === rx0 || x === rx1 || y === 54;
        px(x, y, edge ? 2 : bith(x, y, x > rx1 - 4 ? 6.2 : 4.0));
      }
    }

    // 6. Double-breasted dark horn buttons
    for (const by of [52, 63, 88]) {
      for (const bx of [cx - 7, cx + 10]) {
        const offX = by === 88 ? Math.round(sway * 0.16) : 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const dd = Math.hypot(dx, dy);
            if (dd <= 2.6) px(bx + offX + dx, by + dy, (dx === -1 && dy === -1) ? 1 : 2);
          }
        }
      }
    }

    // 7. Waist belt + buckle + swaying belt tails
    for (let y = 69; y <= 76; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const dx = x - cx;
        if (y === 69 || y === 76) { px(x, y, 2); continue; }
        let d = dx > 12 ? 7.2 : (y === 70 ? 0.8 : 3.2);
        if (y === 74 && ((x & 3) < 2)) d += 4.0;
        px(x, y, bith(x, y, d));
      }
    }
    // Buckle frame
    for (let y = 67; y <= 78; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const rim = (y <= 68 || y >= 77 || x <= cx - 6 || x >= cx + 6);
        const bar = Math.abs(x - cx) < 1;
        if (rim || bar) px(x, y, (y === 67 && x < cx) ? 1 : 2);
        else px(x, y, bith(x, y, 9.0));
      }
    }
    // Dangling belt tails swaying right
    for (let j = 0; j < 40; j++) {
      const u = j / 39;
      const t1x = cx - 2 + Math.pow(u, 1.3) * (5.5 + swayBelt * 1.15);
      const t2x = cx + 6 + Math.pow(u, 1.2) * (11.5 + swayBelt * 1.45);
      const ty = 76 + j;
      for (let w = 0; w <= 6; w++) {
        if (w === 0 || w === 6 || j === 39) px(t1x + w, ty, 2);
        else px(t1x + w, ty, bith(t1x + w, ty, w <= 2 ? 0.8 : (w >= 5 ? 6.4 : 3.2)));
      }
      if (j < 34) {
        for (let w = 0; w <= 6; w++) {
          if (w === 0 || w === 6 || j === 33) px(t2x + w, ty, 2);
          else px(t2x + w, ty, bith(t2x + w, ty, w <= 2 ? 2.4 : (w >= 5 ? 7.6 : 4.8)));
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
return trenchcoat_mono;
},
function(){
const downjacket_mono = (() => {
  // ダウンジャケット　12fps・48コマ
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
        const rad = y > 98 ? 3 : 2;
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
    const breath = Math.sin(ph) * 0.5 + 0.5;
    const cx = 78;
    grid.fill(0);

    // 1. Puffy stand-up collar
    for (let y = 20; y <= 43; y++) {
      const puff = breath * 1.8;
      const hw = 25.0 + puff + Math.sin(((y - 20) / 23) * Math.PI) * 3.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y <= 28 && Math.abs(dx) < 15.5) {
          px(x, y, bith(x, y, 12.8));
          continue;
        }
        const v = Math.sin(((y - 22) / 21) * Math.PI);
        if (v < 0.22) { px(x, y, 2); continue; }
        let d = 5.4 + (dx / hw) * 3.4 - v * 3.0;
        if (dx < -6 && v > 0.65) d = 0.2;
        else if (v > 0.72 && dx < 6) d = 1.4;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 2. Plump quilted sleeves (5 puffy baffles each)
    const baffleCount = 5;
    for (const side of [-1, 1]) {
      for (let y = 34; y <= 118; y++) {
        const u = (y - 34) / 84;
        const bPos = u * baffleCount;
        const bFrac = bPos - Math.floor(bPos);
        const bump = Math.sin(bFrac * Math.PI);
        const isSeam = bFrac < 0.085 || bFrac > 0.915;
        const armCx = cx + side * (31.5 + u * 13.5 + breath * 1.8);
        const hw = (12.2 - u * 1.8) + bump * (3.2 + breath * 1.6);
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 110) {
            px(x, y, y === 110 ? 2 : bith(x, y, lx > 0.2 ? 9.8 : 6.4));
            continue;
          }
          if (isSeam) { px(x, y, 2); continue; }
          let d = 4.6 + lx * 3.2 + (1 - bump) * 4.2 + (bFrac > 0.62 ? (bFrac - 0.62) * 14 : 0);
          if (lx < -0.1 && bFrac > 0.20 && bFrac < 0.44 && bump > 0.72) d = 0.0;
          else if (lx < 0.2 && bFrac > 0.16 && bFrac < 0.56) d -= 2.4;
          if (d > 7.5 && (((x + y) & 3) === 0)) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      }
    }

    // 3. Short plush horizontal quilted torso (5 chunky tubes)
    for (let y = 36; y <= 134; y++) {
      const u = (y - 36) / 98;
      const bPos = u * 5;
      const bFrac = bPos - Math.floor(bPos);
      const bump = Math.sin(bFrac * Math.PI);
      const isSeam = bFrac < 0.075 || bFrac > 0.925;
      const baseW = y < 50 ? 30.0 + (y - 36) * 1.1 : (y > 122 ? 34.5 - (y - 122) * 0.85 : 35.8);
      const hw = baseW + bump * (3.0 + breath * 2.4);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const nx = dx / hw;
        if (Math.abs(Math.abs(dx) - (baseW + 1.0)) < 1.2 && y >= 48 && y <= 116) {
          px(x, y, 2); continue;
        }
        if (isSeam && y > 38 && y < 131) {
          px(x, y, 2); continue;
        }
        if (y >= 128) {
          px(x, y, bith(x, y, nx > 0.25 ? 10.6 : 6.8)); continue;
        }
        // 3D inflated baffle shading: white crown sheen, halftone belly, engraved lower curve
        let d = 5.4 + nx * 3.4 + (bFrac > 0.54 ? (bFrac - 0.54) * 17.0 : 0);
        if (bFrac > 0.16 && bFrac < 0.44 && nx < 0.22 && bump > 0.72) {
          d = (nx < -0.15 && breath > 0.2) ? 0.0 : 0.8;
        } else if (bFrac > 0.14 && bFrac < 0.52 && nx < 0.42) {
          d -= 2.2;
        }
        if (nx > 0.62) d += 3.0;
        if (d > 8.2 && (((x - y) & 3) === 0)) d += 1.4;
        // Side handwarmer pocket slits on lower baffles
        if (y >= 92 && y <= 116 && Math.abs(Math.abs(dx) - 25.0) < 1.6) {
          px(x, y, 2); continue;
        }
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }

    // 4. Matte center zipper & metallic pull tab
    for (let y = 39; y <= 132; y++) {
      px(cx - 2, y, 2);
      px(cx - 1, y, (y % 4 < 2) ? 1 : 2);
      px(cx, y, 2);
      px(cx + 1, y, (y % 4 >= 2) ? 1 : 2);
      px(cx + 2, y, 2);
    }
    const pullY = 44 + Math.round(breath * 1.4);
    for (let dy = 0; dy <= 8; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dy === 0 || dy === 8 || Math.abs(dx) === 2) px(cx + dx, pullY + dy, 2);
        else px(cx + dx, pullY + dy, dx < 1 ? 1 : bith(cx + dx, pullY + dy, 5.0));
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
return downjacket_mono;
},
function(){
const yukata_mono = (() => {
  // 浴衣　12fps・48コマ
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

  function morningGlory(fx, fy, r, leafSide) {
    // Two delicate vine leaves
    if (leafSide !== 0) {
      for (let dy = -3; dy <= 5; dy++) {
        for (let dx = -3; dx <= 6; dx++) {
          const lx = fx + leafSide * (r + dx * 0.9);
          const ly = fy + 2 + dy * 0.85;
          const d = Math.hypot((dx - 1.5) / 3.8, (dy - 1.0) / 2.6);
          if (d <= 1.0) {
            px(lx, ly, d > 0.78 ? 2 : (Math.abs(dy - 1) < 0.6 ? 2 : bith(lx | 0, ly | 0, 5.2)));
          }
        }
      }
    }
    // 5-petal crisp white morning glory with dark engraved rim & star throat
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const lobe = 0.80 + 0.24 * Math.cos(ang * 5);
        const edge = r * lobe;
        if (d > edge + 1.2) continue;
        if (d > edge) { px(fx + dx, fy + dy, 2); continue; }
        if (d < r * 0.24) { px(fx + dx, fy + dy, bith(fx + dx, fy + dy, 7.5)); continue; }
        const vein = Math.abs(Math.sin(ang * 2.5)) < 0.14 && d < r * 0.72;
        if (vein) px(fx + dx, fy + dy, 2);
        else px(fx + dx, fy + dy, d < r * 0.42 ? bith(fx + dx, fy + dy, 3.2) : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.8;
    const tailSway = Math.sin(ph - 0.6) * 5.2;
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck opening
    for (let y = 14; y <= 30; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        px(x, y, bith(x, y, 13.0));
      }
    }

    // 2. Long rectangular kimono sleeves (tamoto) swaying gently
    for (const side of [-1, 1]) {
      for (let y = 23; y <= 88; y++) {
        const u = (y - 23) / 65;
        const sDx = sway * Math.pow(u, 1.35) * (side === 1 ? 1.0 : 0.8);
        const xStart = cx + side * 24;
        const xEnd = cx + side * 58 + sDx;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        for (let x = x0; x <= x1; x++) {
          const edgeDist = side === 1 ? x1 - x : x - x0;
          if (y >= 80 && edgeDist < (y - 79) * 1.15) continue;
          const distS = Math.abs(x - xStart);
          if (distS < 2.2) { px(x, y, 2); continue; }
          let d = 9.0 + (side === 1 ? 1.8 : -1.0) + (y > 68 ? 1.5 : 0);
          if (side === -1 && u < 0.45 && distS < 26) d -= 1.8;
          // Crisp indigo woodcut weave hatching
          if (((x - y) & 3) === 0 && d > 7.5) d += 1.8;
          if (((x + y) & 3) === 0 && d > 11.2) d += 1.4;
          px(x, y, bith(x, y, clamp(d, 0, 13.5)));
        }
      }
      const sd = Math.round(sway * 0.48);
      morningGlory(cx + side * 42 + sd, 48, 8, side);
      morningGlory(cx + side * 45 + sd, 71, 6, -side);
      // Sleeve seam crease
      for (let y = 28; y <= 82; y++) {
        px(cx + side * 24 + Math.round(sway * 0.08), y, 2);
        px(cx + side * 25 + Math.round(sway * 0.08), y, 2);
      }
    }

    // 3. Long straight yukata torso & skirt
    const skShift = (y) => sway * 0.65 * Math.pow(Math.max(0, (y - 70) / 72), 1.4);
    for (let y = 16; y <= 143; y++) {
      const u = Math.max(0, (y - 70) / 73);
      const shift = skShift(y);
      const hw = y < 70 ? 24.5 : 24.5 + u * 5.2;
      for (let x = Math.round(cx - hw + shift); x <= Math.round(cx + hw + shift); x++) {
        const dx = x - (cx + shift);
        let d = 8.8 + (dx / hw) * 2.4 + u * 0.8;
        if (dx < -9 && y < 122) d -= 1.8;
        if (((x - y) & 3) === 0 && d > 7.2) d += 1.8;
        if (((x + y) & 3) === 0 && d > 11.0) d += 1.4;
        // Front overlap (right-over-left: viewer's left crosses on top)
        if (y >= 74 && Math.abs(dx - (6.4 + u * 3.0)) < 1.3) { px(x, y, 2); continue; }
        if (y >= 140) d += 1.8;
        px(x, y, bith(x, y, clamp(d, 0, 13.5)));
      }
    }

    // Crisp white morning glories & vine specks on skirt
    morningGlory(cx - 11 + Math.round(skShift(101)), 101, 8, -1);
    morningGlory(cx + 12 + Math.round(skShift(113)), 113, 8, 1);
    morningGlory(cx - 9 + Math.round(skShift(126)), 126, 7, 1);
    morningGlory(cx + 14 + Math.round(skShift(133)), 133, 6, -1);
    for (const [vx, vy] of [[cx - 5, 114], [cx + 5, 96], [cx + 2, 129], [cx - 18, 117], [cx + 18, 98]]) {
      const sxx = vx + Math.round(skShift(vy));
      px(sxx, vy, 1); px(sxx + 1, vy, 1); px(sxx, vy + 1, 1);
    }

    // 4. Correct Japanese collar overlap (viewer's left lapel ON TOP)
    for (let y = 16; y <= 57; y++) {
      const k = (y - 16) / 41;
      const rx = cx + 13 - k * 21;
      if (y <= 46) {
        for (let w = -2; w <= 5; w++) {
          px(rx + w, y, (w === -2 || w === 5) ? 2 : bith(rx + w, y, w < 1 ? 3.2 : 6.8));
        }
      }
      const lx = cx - 13 + k * 21.5;
      for (let w = -3; w <= 5; w++) {
        px(lx + w, y, (w === -3 || w === 5) ? 2 : bith(lx + w, y, w < 2 ? 2.6 : 6.4));
      }
    }

    // 5. Red obi sash with white/gold obijime cord & swaying tails
    for (let y = 57; y <= 77; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const dx = x - cx;
        if (y === 57 || y === 77) { px(x, y, 2); continue; }
        if (y >= 65 && y <= 68) {
          px(x, y, (y === 65 || y === 68) ? 2 : (dx > 12 ? bith(x, y, 4.0) : 1));
          continue;
        }
        let d = dx > 12 ? 7.8 : (dx < -9 && y < 65 ? 2.6 : 4.8);
        px(x, y, bith(x, y, d));
      }
    }
    // Swaying ribbon tails
    for (let j = 0; j < 29; j++) {
      const u = j / 28;
      const lx = cx - 5 - u * 6.0 + tailSway * u * 1.1;
      const rx = cx + 4 + u * 6.4 + tailSway * u * 1.25;
      for (let w = 0; w <= 6; w++) {
        px(lx + w, 72 + j, (w === 0 || w === 6 || j === 28) ? 2 : bith(lx + w, 72 + j, w < 3 ? 2.6 : 6.2));
        px(rx + w, 72 + j, (w === 0 || w === 6 || j === 28) ? 2 : bith(rx + w, 72 + j, w < 3 ? 4.4 : 7.8));
      }
    }
    // Knot bow center
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const m = Math.abs(dx) * 0.72 + Math.abs(dy);
        if (m <= 8.2) {
          px(cx + dx, 67 + dy, m > 6.6 ? 2 : bith(cx + dx, 67 + dy, dy < -1 ? 1.8 : (dy > 2 ? 7.4 : 4.6)));
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        px(cx + dx, 67 + dy, Math.abs(dx) === 2 || Math.abs(dy) === 2 ? 2 : 1);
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
return yukata_mono;
},
function(){
const furisode_mono = (() => {
  // 振袖　12fps・48コマ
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
      if (cy >= 3 && cy < S - 3 && cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cx >= 3 && cx < S - 3 && cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cy >= 3 && cy < S - 3 && cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cx >= 3 && cx < S - 3 && cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  function sakura(fx, fy, r, isGold) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const edge = r * (0.76 + 0.25 * Math.cos(a * 5));
        if (d > edge + 1.1) continue;
        if (d > edge) { px(fx + dx, fy + dy, 2); continue; }
        if (d < r * 0.24) { px(fx + dx, fy + dy, isGold ? 2 : bith(fx + dx, fy + dy, 4.2)); continue; }
        px(fx + dx, fy + dy, isGold ? bith(fx + dx, fy + dy, (dx + dy < 0 ? 0.6 : 2.6)) : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck
    for (let y = 13; y <= 30; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) px(x, y, bith(x, y, 12.8));
    }

    // 2. Extra-long sweeping furisode sleeves undulating gracefully
    for (const side of [-1, 1]) {
      for (let y = 21; y <= 122; y++) {
        const u = (y - 21) / 101;
        const wave = Math.sin(ph - u * 1.9 + (side === 1 ? 0 : 0.35)) * 6.5 * Math.pow(u, 1.32);
        const xStart = cx + side * 24;
        const xEnd = cx + side * (55 + Math.sin(u * 0.9) * 3.5) + wave;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        for (let x = x0; x <= x1; x++) {
          const edgeDist = side === 1 ? x1 - x : x - x0;
          const innerDist = Math.abs(x - xStart);
          if (y >= 110 && edgeDist < (y - 109) * 1.1) continue;
          if (innerDist < 2.2) { px(x, y, 2); continue; }
          // Bold diagonal gold wave band near bottom of sleeve
          const goldBand = Math.abs((y - 90) + side * (x - xStart) * 0.32);
          if (goldBand < 3.6) {
            px(x, y, goldBand > 2.3 ? 2 : bith(x, y, 1.0));
            continue;
          }
          let d = 6.2 + (side === 1 ? 1.8 : -0.8) + (y > 100 ? 1.4 : 0);
          if (innerDist < 7 && y > 35) d += 2.6;
          if (side === -1 && u < 0.45 && edgeDist < 14) d -= 1.8;
          if (((x - y) & 3) === 0 && d > 5.8) d += 1.5;
          px(x, y, bith(x, y, clamp(d, 0, 13.5)));
        }
      }
      const w1 = Math.round(Math.sin(ph - 0.5) * 2.0);
      const w2 = Math.round(Math.sin(ph - 1.1) * 3.6);
      const w3 = Math.round(Math.sin(ph - 1.5) * 5.2);
      sakura(cx + side * 40 + w1, 45, 8, false);
      sakura(cx + side * 44 + w2, 72, 8, true);
      sakura(cx + side * 38 + w3, 100, 7, false);
      for (let y = 28; y <= 112; y++) {
        px(cx + side * 24, y, 2);
        px(cx + side * 25, y, 2);
      }
    }

    // 3. Long kimono torso & skirt
    for (let y = 15; y <= 143; y++) {
      const u = Math.max(0, (y - 74) / 69);
      const hw = 24.0 + u * 4.8;
      const swaySk = Math.sin(ph - u * 0.9) * 2.0 * u;
      for (let x = Math.round(cx - hw + swaySk); x <= Math.round(cx + hw + swaySk); x++) {
        const dx = x - (cx + swaySk);
        if (y >= 135) {
          // Gold embroidered bottom hem
          px(x, y, y === 135 ? 2 : bith(x, y, dx > 7 ? 3.4 : 0.8));
          continue;
        }
        if (y >= 74 && Math.abs(dx - (5.8 + u * 3.0)) < 1.3) { px(x, y, 2); continue; }
        let d = 6.2 + (dx / hw) * 2.6 + (y > 110 ? 1.0 : 0);
        if (dx < -10 && y < 105) d -= 1.6;
        if (((x - y) & 3) === 0 && d > 5.8) d += 1.4;
        px(x, y, bith(x, y, clamp(d, 0, 13.2)));
      }
    }
    sakura(cx - 11, 98, 8, true);
    sakura(cx + 10, 112, 8, false);
    sakura(cx - 9, 125, 7, false);
    sakura(cx + 13, 129, 6, true);

    // 4. Layered white & gold inner collar (han-eri)
    for (let y = 15; y <= 53; y++) {
      const k = (y - 15) / 38;
      const rx = cx + 13 - k * 21;
      if (y <= 42) {
        for (let w = -3; w <= 5; w++) {
          px(rx + w, y, (w === -3 || w === 5) ? 2 : (w >= 2 ? bith(rx + w, y, 3.0) : 1));
        }
      }
      const lx = cx - 13 + k * 21;
      for (let w = -4; w <= 5; w++) {
        px(lx + w, y, (w === -4 || w === 5) ? 2 : (w <= -2 ? bith(lx + w, y, 2.5) : 1));
      }
    }

    // 5. Opulent golden brocade obi sash + obidome jewel clasp
    for (let y = 53; y <= 75; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const dx = x - cx;
        if (y === 53 || y === 75) { px(x, y, 2); continue; }
        if (y >= 62 && y <= 66) {
          px(x, y, (y === 62 || y === 66) ? 2 : bith(x, y, 8.2));
          continue;
        }
        const brocade = ((Math.abs(x) + Math.abs(y)) % 8 === 0) || ((Math.abs(x - y)) % 8 === 0);
        let d = dx > 12 ? 4.8 : (dx < -8 ? 1.0 : 2.6);
        if (brocade) d += 2.6;
        px(x, y, bith(x, y, clamp(d, 0, 12.0)));
      }
    }
    // Ornate bow knot + diamond jewel obidome
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const m = Math.abs(dx) * 0.65 + Math.abs(dy);
        if (m <= 8.2 && Math.abs(dx) > 3) {
          px(cx + dx, 64 + dy, m > 6.8 ? 2 : bith(cx + dx, 64 + dy, dy < 0 ? 0.8 : 4.2));
        }
      }
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= 4.5) px(cx + dx, 64 + dy, m > 3.2 ? 2 : 1);
      }
    }

    applyOutline();
    const sp = t % 24;
    if (sp >= 4 && sp <= 11) {
      sparkle(cx - 12, 58, sp >= 6 && sp <= 9 ? 6 : 4);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furisode_mono;
},
function(){
const pleatedskirt_mono = (() => {
  // プリーツスカート　12fps・48コマ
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
    const cx = 78;
    grid.fill(0);

    // 1. Fitted curved waistband with side button
    for (let y = 29; y <= 46; y++) {
      const hw = 37.5 + (y - 29) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const curve = Math.round((dx * dx) / 340);
        const py = y + curve;
        if (y === 46) { px(x, py, 2); continue; }
        let d = dx > 16 ? 10.6 : (dx < -14 ? 7.2 : 8.8);
        if (y >= 36 && y <= 38) d -= 4.2; // crisp green tartan waist band
        if (((x - y) & 3) === 0 && d > 7.0) d += 1.6;
        // Side button
        if (Math.hypot(dx - 28, y - 38) <= 3.6) {
          px(x, py, Math.hypot(dx - 28, y - 38) > 2.3 ? 2 : 1);
          continue;
        }
        px(x, py, bith(x, py, clamp(d, 0, 14.0)));
      }
    }

    // 2. Fanned 8 crisp knife pleats with tartan plaid & left-to-right billowing wave
    const pleats = 8;
    for (let y = 46; y <= 129; y++) {
      const u = (y - 46) / 83;
      const waveAmp = u * u * 9.0;
      const halfL = 38.5 + u * 19.5 + Math.max(0, Math.sin(ph)) * waveAmp * 0.35;
      const halfR = 38.5 + u * 19.5 + Math.max(0, Math.sin(ph - 1.6)) * waveAmp * 0.35;
      const x0 = Math.round(cx - halfL), x1 = Math.round(cx + halfR);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - x0) / Math.max(1, x1 - x0);
        const billow = Math.sin(ph - nx * 4.2) * u * u * 5.6;
        const py = y - Math.round(Math.abs(billow) * 0.45) + Math.round((nx - 0.5) * (nx - 0.5) * 18);
        if (py > 132 || py < 46) continue;

        const pPos = nx * pleats;
        const pFrac = pPos - Math.floor(pPos);
        const isCrease = pFrac < 0.11;
        const isShadow = pFrac < 0.32;
        const isLit = pFrac > 0.72 && pFrac < 0.92;

        // Crisp tartan plaid stripes locked per pleat face
        const hGreen = (y >= 60 && y <= 67) || (y >= 90 && y <= 98) || (y >= 114 && y <= 120);
        const hWhite = (y >= 78 && y <= 80) || (y >= 106 && y <= 108) || (y >= 123 && y <= 124);
        const vGreen = pFrac > 0.46 && pFrac < 0.62;
        const vWhite = Math.abs(pFrac - 0.74) < 0.048;

        if (isCrease) { px(x, py, 2); continue; }
        if (y >= 128) { px(x, py, isShadow ? 2 : bith(x, py, 4.2)); continue; }
        if (hWhite || vWhite) {
          px(x, py, isShadow ? bith(x, py, 4.8) : 1);
          continue;
        }
        let d;
        if (hGreen || vGreen) {
          d = isShadow ? 7.8 : (isLit ? 3.2 : 5.0);
        } else {
          d = isShadow ? 11.4 : (isLit && nx < 0.75 ? 6.8 : 9.0);
          if (((x - y) & 3) === 0 && !isShadow) d += 1.6;
        }
        px(x, py, bith(x, py, clamp(d, 0, 14.5)));
      }
    }

    // Crisp pleat notches along curved hem (aligned inside skirt curve)
    for (let p = 1; p < pleats; p++) {
      const nx = p / pleats;
      const billow = Math.sin(ph - nx * 4.2) * 5.6;
      const hy = 128 - Math.round(Math.abs(billow) * 0.45) + Math.round((nx - 0.5) * (nx - 0.5) * 18);
      const hx = Math.round(cx - 57 + nx * 114);
      for (let dy = -6; dy <= 0; dy++) {
        px(hx, hy + dy, 2);
        px(hx + 1, hy + dy, 2);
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
return pleatedskirt_mono;
},
function(){
const hightops_mono = (() => {
  // ハイカットスニーカー　12fps・48コマ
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
        const rad = y > 112 ? 3 : 2;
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
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const tilt = bounce * -0.095;
    const bobY = Math.round(-bounce * 5.0);
    const laceSway = Math.sin(ph - 0.8) * 5.8;
    grid.fill(0);
    temp.fill(0);

    // 1. High-top canvas ankle shaft
    for (let y = 34; y <= 101; y++) {
      const u = (y - 34) / 67;
      const xL = 29 + Math.sin(u * Math.PI * 0.8) * 3.5;
      const xR = 72 + u * 15.0;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y <= 41) {
          px(x, y, x > 51 ? bith(x, y, 12.2) : (y === 41 ? 2 : bith(x, y, 2.2)));
          continue;
        }
        let d = 6.2 + (x < 40 ? 2.6 : 0) + (y > 90 ? 1.8 : 0);
        if (y < 56 && x > 48 && x < 68) d = 3.6;
        if (((x + y) & 3) === 0 && d > 5.0) d += 1.4; // woven canvas grain
        // Contrast white stitched arc along ankle shaft
        if (Math.abs(x - (xL + 6)) < 1.1 && (y % 5 < 3)) { px(x, y, 1); continue; }
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }

    // 2. Crisp white round ankle patch with engraved star dot (no text)
    const pcx = 53, pcy = 62;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 10.2) {
          if (dd > 8.6) px(pcx + dx, pcy + dy, 2);
          else if (dd > 7.2) px(pcx + dx, pcy + dy, bith(pcx + dx, pcy + dy, 3.8));
          else {
            const ang = Math.atan2(dy, dx) + Math.PI / 2;
            const sr = 3.2 + Math.cos(ang * 5) * 2.1;
            px(pcx + dx, pcy + dy, dd <= sr ? bith(pcx + dx, pcy + dy, 8.2) : 1);
          }
        }
      }
    }

    // 3. Lower vamp & crisp white rubber toe cap facing right
    for (let y = 78; y <= 112; y++) {
      const u = (y - 78) / 34;
      const xL = 25 + (y > 102 ? (y - 102) * 1.4 : 0);
      const xR = 79 + Math.pow(u, 0.65) * 55;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const capX = 107 - (1 - u) * 6.0;
        if (x >= capX) {
          if (x < capX + 2.0) { px(x, y, 2); continue; }
          let d = y > 102 ? 3.8 : (y < 91 && x > 113 ? 0.0 : 1.0);
          px(x, y, bith(x, y, d));
        } else {
          let d = 6.2 + (x < 39 ? 2.6 : 0) + (y > 104 ? 2.0 : 0);
          if (y < 88 && x > 62) d = 3.8;
          if (((x + y) & 3) === 0) d += 1.2;
          px(x, y, bith(x, y, clamp(d, 0, 13.8)));
        }
      }
    }

    // 4. White canvas tongue curving up-front
    for (let i = 0; i < 14; i++) {
      const tx = 68 + i * 0.85, ty = 34 - i * 0.72;
      for (let w = -2; w <= 3; w++) {
        px(tx + w, ty, w === 3 ? 2 : (w < 0 ? 1 : bith((tx + w) | 0, ty | 0, 2.2)));
      }
    }

    // 5. Metal eyelets & criss-cross white laces + swaying tips
    const eyelets = [[72, 46], [76, 55], [81, 64], [86, 73], [92, 81], [99, 86]];
    for (const [ex, ey] of eyelets) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.7) px(ex + dx, ey + dy, dd < 1.2 ? 2 : 1);
        }
      }
      for (let k = 0; k < 11; k++) {
        px(ex + 2 + k, ey - 2 + Math.round(k * 0.25), 1);
        px(ex + 2 + k, ey - 1 + Math.round(k * 0.25), 1);
        px(ex + 2 + k, ey + Math.round(k * 0.25), 2);
      }
    }
    for (let k = 0; k < 19; k++) {
      const u = k / 18;
      const x1 = 81 + k * 2.1 + laceSway * u;
      const y1 = 41 + k * 1.4 + Math.sin(u * 3) * 2.8;
      px(x1, y1, 1); px(x1, y1 + 1, 1); px(x1, y1 + 2, 2);
      const x2 = 77 + k * 1.6 - laceSway * u * 0.65;
      const y2 = 39 + k * 1.9;
      px(x2, y2, 1); px(x2, y2 + 1, 1); px(x2, y2 + 2, 2);
    }

    // 6. Thick white rubber sole with dark foxing stripe
    for (let y = 109; y <= 126; y++) {
      const xL = 25 + (y >= 124 ? 3 : 0);
      const xR = 134 - (y >= 124 ? 5 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y <= 110 || y === 126) { px(x, y, 2); continue; }
        if (y >= 114 && y <= 116) { px(x, y, 2); continue; }
        if (y >= 123) { px(x, y, bith(x, y, 5.2)); continue; }
        px(x, y, bith(x, y, x > 124 ? 3.0 : 0.4));
      }
    }

    // Rotate softly around forefoot pivot
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const px0 = 115, py0 = 116;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - px0, ry = y - (py0 + bobY);
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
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
return hightops_mono;
},
function(){
const leathershoe_mono = (() => {
  // 革靴　12fps・48コマ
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
        const rad = y > 108 ? 3 : 2;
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
    const bob = Math.round(Math.sin(ph) * 3.2);
    const shineX = 96 + ((t / N) * 145) % 145 - 38;
    grid.fill(0);

    // 1. Sculpted right-facing polished leather oxford upper
    for (let y = 46; y <= 106; y++) {
      const oy = y + bob;
      let xL = 19, xR = 132;
      if (y < 66) {
        const u = (y - 46) / 20;
        xL = 22 + (1 - u) * 3.2;
        xR = 57 + u * 20.5;
      } else if (y < 82) {
        const u = (y - 66) / 16;
        xL = 19 - Math.sin(u * Math.PI) * 1.2;
        xR = 77.5 + u * 38.0;
      } else {
        const u = (y - 82) / 24;
        xL = 19 + (u > 0.7 ? (u - 0.7) * 12 : 0);
        xR = 115.5 + Math.sin(u * Math.PI * 0.65) * 21.5;
      }
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        // Concave ankle opening dip
        if (y < 61 && x > 31 && x < 59 && y < 48 + Math.sin(((x - 31) / 28) * Math.PI) * 12.2) continue;
        // Dark interior lining cavity
        if (y < 66 && x > 29 && x < 57 && y < 53 + Math.sin(((x - 29) / 28) * Math.PI) * 11.8) {
          px(x, oy, bith(x, oy, 13.5));
          continue;
        }
        // Polished dark brown engraving
        let d = 9.0 + (y > 94 ? 2.6 : 0) + (x < 30 || x > 128 ? 2.2 : 0);
        if (y < 82 && x > 56 && x < 104) d = 7.4;
        if (y >= 77 && y <= 90 && x >= 80 && x <= 122 && Math.abs((y - 83) - (x - 98) * 0.14) < 5.0) d = 4.6;
        // Diagonal glossy hatching
        if (((x - y) & 3) === 0 && d > 7.0) d += 1.6;
        // Brogue cap-toe curved seam with perforation dots
        const seamX = 102 - (y - 85) * 0.35;
        if (y >= 76 && y <= 104 && Math.abs(x - seamX) < 1.3) { px(x, oy, 2); continue; }
        if (y >= 78 && y <= 102 && Math.abs(x - (seamX + 4)) < 1.1 && (y % 5 === 0)) { px(x, oy, 1); continue; }
        // Quarter seam stitch
        if (y >= 66 && y <= 98 && Math.abs(x - (55 + (y - 66) * 1.45)) < 1.1) { px(x, oy, 2); continue; }

        // Gliding bold white glossy reflection ribbon
        const diag = x + (y - 78) * 0.9;
        const dist = Math.abs(diag - shineX);
        if (shineX < 152 && dist < 8.2 && x > 58 && y < 101) {
          px(x, oy, dist < 4.2 ? 1 : bith(x, oy, 2.2));
          continue;
        }
        px(x, oy, bith(x, oy, clamp(d, 0, 14.0)));
      }
    }

    // 2. Neat oxford shoe laces across instep
    for (let i = 0; i < 4; i++) {
      const lx = 66 + i * 7;
      const ly = 63 + i * 4.5 + bob;
      for (let w = -1; w <= 2; w++) {
        px(lx + w, ly, 1);
        px(lx + w, ly + 1, 2);
        px(lx + w + 1, ly + 2, 2);
      }
    }

    // 3. Stitched leather welt sole & sculpted block heel
    for (let y = 103; y <= 116; y++) {
      const oy = y + bob;
      if (y <= 116) {
        for (let x = 19; x <= 52; x++) {
          if (y === 103 || y === 116) px(x, oy, 2);
          else px(x, oy, bith(x, oy, y <= 106 ? (x % 4 < 2 ? 4.0 : 12.0) : 13.4));
        }
      }
      if (y <= 111) {
        for (let x = 52; x <= 134; x++) {
          if (y === 103 || y === 111) px(x, oy, 2);
          else px(x, oy, bith(x, oy, y <= 106 ? (x % 4 < 2 ? 4.0 : 12.0) : 13.2));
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
return leathershoe_mono;
},
function(){
const knitbeanie_mono = (() => {
  // ニット帽　12fps・48コマ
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
        const rad = y > 108 ? 3 : 2;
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
    const pomDx = Math.sin(ph) * 6.5;
    const pomDy = Math.abs(Math.sin(ph)) * 2.2;
    const shineX = 32 + ((t / N) * 104);
    const cx = 78;
    grid.fill(0);

    // 1. Fluffy round yarn pom-pom perched on top
    const pcx = cx + pomDx, pcy = 34 + pomDy;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const ang = Math.atan2(dy, dx);
        const fluff = 15.6 + Math.sin(ang * 8 + ph * 0.5) * 2.2;
        const dd = Math.hypot(dx, dy);
        if (dd > fluff) continue;
        let d = 5.2 + (dx / 15.6) * 3.8 + (dy / 15.6) * 3.4;
        // Engraved yarn strands radiating from center
        if (Math.abs(Math.sin(ang * 9)) < 0.22 && dd > 5) d += 2.6;
        if (dx + dy < -3 && dd < 11) d -= 3.2;
        px(pcx + dx, pcy + dy, bith((pcx + dx) | 0, (pcy + dy) | 0, clamp(d, 0, 14.2)));
      }
    }

    // 2. Plump knit dome converging to pom-pom
    for (let y = 46; y <= 101; y++) {
      const u = (y - 46) / 55;
      const hw = 14.5 + Math.sin(u * Math.PI * 0.58) * 46.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const rib = Math.cos(nx * 13.0 * Math.PI);
        const chev = Math.sin(Math.abs((nx * 13 - Math.floor(nx * 13)) - 0.5) * 14 + y * 0.58);
        if (rib < -0.78) { px(x, y, 2); continue; }
        let d = 7.8 + nx * 3.6 - rib * 2.8 + chev * 1.4;
        if (nx < -0.3 && rib > 0.25) d -= 2.0;
        // Sweeping sheen glint across knit crown
        const sd = Math.abs(x - shineX);
        if (sd < 10.5 && rib > 0.2 && y < 94) {
          d -= sd < 5.0 ? 6.0 : 3.2;
        }
        px(x, y, bith(x, y, clamp(d, 0, 14.5)));
      }
    }

    // 3. Thick folded vertical-rib brim cuff
    for (let y = 96; y <= 135; y++) {
      const u = (y - 96) / 39;
      const hw = 60.5 + Math.sin(u * Math.PI) * 2.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const arch = Math.round(nx * nx * -8.0);
        const py = y + arch;
        if (py > 136) continue;
        if (y <= 98) { px(x, py, 2); continue; }
        const rib = Math.sin(dx * 0.62);
        if (rib < -0.76) { px(x, py, 2); continue; }
        let d = 7.6 + nx * 3.8 - rib * 3.0;
        if (y >= 131) d += 2.6;
        if (Math.abs(x - shineX) < 9.5 && rib > 0.28 && y < 118) d -= 4.2;
        px(x, py, bith(x, py, clamp(d, 0, 14.5)));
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
return knitbeanie_mono;
},
function(){
const beret_mono = (() => {
  // ベレー帽　12fps・48コマ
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
    const tilt = 0.08 + Math.sin(ph) * 0.075;
    const stemLag = Math.sin(ph - 0.85) * 5.2;
    const cx = 78, cy = 84;
    grid.fill(0);
    temp.fill(0);

    // 1. Recessed underside headband rim
    for (let dy = -14; dy <= 25; dy++) {
      for (let dx = -47; dx <= 47; dx++) {
        const dd = (dx / 45.5) ** 2 + ((dy - 14.0) / 16.0) ** 2;
        if (dd <= 1.0) {
          px(cx + dx, cy + dy, bith(cx + dx, cy + dy, dy > 18 ? 13.8 : 11.4));
        }
      }
    }

    // 2. Plump flat felt disc body with wool stipple & diagonal droop
    for (let dy = -40; dy <= 32; dy++) {
      for (let dx = -61; dx <= 61; dx++) {
        const nx = dx / 60.0;
        const ny = (dy + 3.5 - nx * 5.5) / 32.0;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        if (dd > 0.94 && ny > 0.1) { px(cx + dx, cy + dy, 2); continue; }
        const light = -nx * 0.55 - ny * 0.72;
        let d = 7.4 - light * 5.4;
        // Soft engraved felt grain clusters
        const speck = ((dx * 3 + dy * 7) & 7) === 0;
        if (speck && d > 2.0 && d < 12.0) d += 1.6;
        // Curved felt hatching on lower shadow belly
        if (light < -0.15 && (((dx - dy) & 3) === 0)) d += 1.5;
        // Bright crown rim highlight on top-left
        if (light > 0.54 && dd < 0.84) d = 0.3;
        else if (light > 0.38 && dd < 0.88) d = 2.6;
        // Soft radiating tuck crease
        if (dy > 5 && dy < 22 && Math.abs(dx - 20) < 2.2) d = 14.2;
        px(cx + dx, cy + dy, bith(cx + dx, cy + dy, clamp(d, 0, 14.2)));
      }
    }

    // Apply subtle right tilt rotation
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - cx, ry = y - cy;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    // 3. Cute little chobo stem perched on crown with delayed wobble
    const bx = cx + 2 + stemLag * 0.45, by = cy - 30;
    for (let i = 0; i <= 14; i++) {
      const tx = Math.round(bx + (i / 14) * stemLag);
      const ty = Math.round(by - i);
      const hw = i > 10 ? 2 : 3;
      for (let w = -hw; w <= hw; w++) {
        const xx = tx + w;
        if (xx >= 4 && xx < S - 4 && ty >= 4 && ty < S - 4) {
          temp[ty * S + xx] = (w === hw || i === 0) ? 2 : (w < 0 ? 1 : bith(xx, ty, 6.2));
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
return beret_mono;
}
]);
