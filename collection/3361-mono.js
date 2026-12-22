window.pixelBatch("3361-mono",[
function(){
const rustmonster_mono = (() => {
  // 鉄食い虫ラストモンスター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 4) * 2.2);
    const shiftX = Math.round(Math.sin(ph * 2) * 2.5);
    const twitch1 = Math.sin(ph * 6) * 5.8 + Math.sin(ph * 2) * 3.8;
    const twitch2 = Math.sin(ph * 6 + 1.5) * 5.4 - Math.sin(ph * 2) * 3.4;
    clear();

    // 1: Long armored tail with flat paddle-like fin tip
    const tailWave = Math.sin(ph * 2) * 4.2;
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const tx = 55 - u * 34 + shiftX * (1 - u);
      const ty = 91 + bob * 0.5 - u * 13 + Math.sin(u * Math.PI) * -8.5 + tailWave * u;
      const r = u > 0.72 ? 7.2 + (u - 0.72) * 8.5 : (1 - u * 0.55) * 10.0;
      seg(tx, ty, tx, ty, r, 1, (dx, dy) => {
        if (u > 0.72 && Math.abs(dy) < 0.35) return 0.94;
        if (s > 3 && s < 23 && s % 5 === 0) return 0.08;
        return dy < -0.35 ? 0.88 : dy > 0.32 ? 0.16 : 0.48;
      });
    }

    // 2: Far legs
    seg(65 + shiftX, 97 + bob, 63, 122, 4.6, 2, () => 0.14);
    seg(63, 122, 70, 124, 3.8, 2, () => 0.08);
    seg(97 + shiftX, 97 + bob, 101, 122, 4.6, 2, () => 0.14);
    seg(101, 122, 108, 124, 3.8, 2, () => 0.08);

    // 3: Segmented chitinous carapace body
    for (let y = 55; y <= 100; y++) {
      for (let x = 46; x <= 108; x++) {
        const dx = (x - 77) / 30.5;
        const dy = (y - 78) / 22.0;
        if (dx * dx + dy * dy > 1) continue;
        const xi = Math.round(x + shiftX), yi = Math.round(y + bob);
        const i = yi * S + xi;
        part[i] = 3;
        const plate = (Math.abs((x - 50) % 15) < 2 && dy > -0.78 && dy < 0.75);
        let l = dy < -0.45 ? 0.86 : dy < 0.15 ? 0.56 : dy < 0.6 ? 0.30 : 0.18;
        if (dy < -0.66 && dx < 0.25 && dx > -0.6) l = 0.98;
        if (plate) l = 0.04;
        if (dy > 0.74) l = 0.10;
        lum[i] = l;
      }
    }

    // 4: Foreground armored legs
    seg(59 + shiftX, 97 + bob, 50, 114, 5.4, 4, (dx) => dx < 0 ? 0.62 : 0.18);
    seg(50, 114, 55, 127, 4.2, 4, (dx) => dx < 0 ? 0.44 : 0.12);
    seg(55, 127, 63, 129, 3.8, 4, () => 0.14);

    seg(93 + shiftX, 97 + bob, 95, 116, 5.4, 4, (dx) => dx < 0 ? 0.62 : 0.18);
    seg(95, 116, 103, 127, 4.2, 4, (dx) => dx < 0 ? 0.44 : 0.12);
    seg(103, 127, 112, 129, 3.8, 4, () => 0.14);

    // 5: Armored insectoid head facing right
    const hx = 105 + shiftX, hy = 78 + bob;
    seg(hx - 2, hy, hx + 13, hy + 4, 11.0, 5, (dx, dy) => dy < -0.35 ? 0.86 : dy > 0.4 ? 0.16 : 0.52);
    // Bright glowing eye
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        lum[(hy - 2 + dy) * S + (hx + 8 + dx)] = (dx * dx + dy * dy <= 5) ? 1.0 : 0.02;
      }
    }
    seg(hx + 14, hy + 8, hx + 18, hy + 9, 2.2, 5, () => 0.15);

    // 6: Two long feathery twitching antennae
    const drawAntenna = (baseY, tipX, tipY, arch, twitch, bright) => {
      for (let s = 0; s <= 28; s++) {
        const u = s / 28;
        const ax = hx + 8 + u * (tipX - (hx + 8)) + Math.sin(u * Math.PI) * arch;
        const ay = baseY + u * (tipY - baseY) - Math.sin(u * Math.PI) * 7.5 + twitch * u;
        seg(ax, ay, ax, ay, 2.2, 6, (dx, dy) => dy < 0 ? (bright ? 0.98 : 0.86) : 0.34);
        if (s > 3 && s % 3 === 0) {
          seg(ax - 3, ay - 4, ax - 1, ay - 1, 1.5, 6, () => 0.92);
          seg(ax + 3, ay + 4, ax + 1, ay + 1, 1.4, 6, () => 0.65);
        }
      }
    };
    drawAntenna(hy - 6, 118, 30, -8.5, twitch1, true);
    drawAntenna(hy + 2, 136, 61, 6.2, twitch2, false);

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rustmonster_mono;
},
function(){
const mimicdoor_mono = (() => {
  // かみつき扉ミミック　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    let gap;
    if (t < 10) gap = 11 - t * 0.6;
    else if (t < 14) gap = 5 - (t - 10) * 1.1;
    else if (t < 20) gap = 1 + (t - 14) * 1.7;
    else if (t < 34) gap = 11 + Math.round(Math.sin(t * 0.8));
    else gap = 11;
    gap = Math.max(2, Math.min(12, Math.round(gap))) * 2.1;

    const cx = 78;
    const topY = 20, botY = 135;
    const archTop = 52;
    clear();

    // 1: Pitch-black maw cavity between split arched doors
    for (let y = topY + 12; y <= botY - 8; y++) {
      const halfOpen = Math.round(gap * Math.sin(Math.min(1, (y - topY - 8) / (botY - topY - 16)) * Math.PI) * 0.95) + 3;
      for (let x = cx - halfOpen; x <= cx + halfOpen; x++) {
        setP(x, y, 1, 0.02);
      }
    }

    // 2: Heavy arched oak door leaves with iron bands & rivets
    for (const side of [-1, 1]) {
      const openOff = Math.round(gap * 0.44);
      const innerEdge = cx + side * openOff;
      const leafW = 42;
      for (let y = topY; y <= botY; y++) {
        let outerCut = 0;
        if (y < archTop) {
          const dy = (archTop - y) / (archTop - topY);
          outerCut = Math.round((1 - Math.sqrt(Math.max(0, 1 - dy * dy))) * (leafW - 4));
        }
        const xStart = side < 0 ? innerEdge - leafW + outerCut : innerEdge;
        const xEnd = side < 0 ? innerEdge : innerEdge + leafW - outerCut;
        for (let x = Math.round(xStart); x <= Math.round(xEnd); x++) {
          const isOuter = (side < 0 ? x <= xStart + 5 : x >= xEnd - 5) || y <= topY + 5 || y >= botY - 5;
          const isBand = (y >= 56 && y <= 66) || (y >= 103 && y <= 113);
          const seam1 = Math.abs(x - (innerEdge + side * 14)) < 1.2;
          const seam2 = Math.abs(x - (innerEdge + side * 28)) < 1.2;
          let l;
          if (isOuter || isBand) {
            l = (y === 56 || y === 57 || y === 103 || y === 104 || (side < 0 && x <= xStart + 2)) ? 0.92 : (y >= 65 && y <= 66) || (y >= 112 && y <= 113) ? 0.14 : 0.42;
            if (isBand && (Math.abs(x - (innerEdge + side * 8)) <= 2 || Math.abs(x - (innerEdge + side * 22)) <= 2 || Math.abs(x - (innerEdge + side * 34)) <= 2)) {
              const ry = y >= 100 ? 108 : 61;
              if (Math.abs(y - ry) <= 2) l = (y < ry) ? 1.0 : 0.15;
            }
          } else {
            // Wood plank grain lines
            const grain = Math.sin(y * 0.25 + x * 0.8) > 0.72 ? -0.14 : 0;
            l = (side < 0 ? 0.66 : 0.48) + grain;
            if (side < 0 && x < innerEdge - 22) l = 0.78 + grain;
            if (seam1 || seam2) l = 0.04;
          }
          if (Math.abs(x - innerEdge) <= 1 && !isBand) l = 0.04;
          setP(x, y, 2, Math.max(0.02, Math.min(1, l)));
        }
      }
    }

    // 3: Iron ring handle on right leaf
    const hx = cx + Math.round(gap * 0.44) + 18, hy = 86;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 3.2 && d <= 5.8) setP(hx + dx, hy + dy, 3, dy < -1 ? 0.96 : 0.24);
      }
    }

    // 4: Sharp white jagged fangs lining both split edges!
    const fangRows = [40, 53, 66, 79, 92, 105, 118];
    const lx = cx - Math.round(gap * 0.44);
    const rx = cx + Math.round(gap * 0.44);
    for (let i = 0; i < fangRows.length; i++) {
      const fy = fangRows[i];
      const fangLen = Math.min(Math.round(gap + 2), 9 + (i % 2) * 3);
      for (let d = 0; d < fangLen; d++) {
        const hw = Math.max(0.5, (1 - d / fangLen) * 4.2);
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          if (Math.abs(dy) <= hw) setP(lx + d, fy + dy, 4, dy < 0.8 ? 1.0 : 0.65);
        }
      }
      const rfy = fy + 5;
      if (rfy < 126) {
        for (let d = 0; d < fangLen; d++) {
          const hw = Math.max(0.5, (1 - d / fangLen) * 4.2);
          for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
            if (Math.abs(dy) <= hw) setP(rx - d, rfy + dy, 4, dy < 0.8 ? 1.0 : 0.65);
          }
        }
      }
    }

    // 5: Long writhing tongue poking out when maw is open
    if (gap >= 10) {
      const tongueLen = (gap - 6) * 2.1;
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const tx = cx + Math.sin(ph * 4 + u * 3.8) * (3.8 + u * 6.8);
        const ty = 88 + u * tongueLen;
        const r = (1 - u * 0.48) * 5.8;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              setP(tx + dx, ty + dy, 5, dy < -r * 0.2 ? 0.96 : dx > r * 0.3 ? 0.30 : 0.62);
            }
          }
        }
      }
    }

    // 6: Glowing fierce mimic eyes peeking on both doors
    const eyeOff = Math.round(gap * 0.44);
    for (const side of [-1, 1]) {
      const ex = cx + side * (eyeOff + 14);
      const ey = 46;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.abs(dx) * 0.65 + Math.abs(dy) <= 4.5) {
            setP(ex + dx, ey + dy, 6, (Math.abs(dx) <= 1 && Math.abs(dy) <= 2) ? 0.02 : (Math.abs(dx) < 4 && Math.abs(dy) < 2) ? 1.0 : 0.05);
          }
        }
      }
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mimicdoor_mono;
},
function(){
const kelpie_mono = (() => {
  // 湖底の魔馬ケルピー　12fps・60コマ
  const S = 156;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function droplet(cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.2 && d > r - 0.1) plotRaw(cx + dx, cy + dy, 2);
        else if (d <= r - 0.1) plotRaw(cx + dx, cy + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rear = Math.round(Math.sin(ph * 2) * 3.0);
    const paw = Math.sin(ph * 4);
    clear();

    // 1: Splashing watery tail flowing left-down
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const tx = 57 - u * 38;
      const ty = 78 + u * 34 + Math.sin(ph * 2 - u * 4.2) * (5.2 + u * 5.2);
      const r = (1 - u * 0.55) * 9.2;
      seg(tx, ty, tx, ty, r, 1, (dx, dy) => u > 0.72 ? (dy < 0 ? 1.0 : 0.85) : dy < -0.2 ? 0.90 : 0.56);
    }

    // 2: Far legs
    seg(65, 91, 57, 118, 5.8, 2, () => 0.24);
    seg(57, 118, 53, 131, 4.4, 2, () => 0.34);
    const fx2 = 110 + paw * 7.4;
    const fy2 = 91 + Math.cos(ph * 4) * 6.2;
    seg(99, 76 + rear, fx2, fy2, 4.6, 2, () => 0.24);
    seg(fx2, fy2, fx2 + 8, fy2 + 15, 3.8, 2, () => 0.34);

    // 3: Wet dark-dithered seaweed mane waving behind neck
    for (let m = 0; m < 4; m++) {
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const mx = 89 - m * 4.2 - u * (27 + m * 4.2);
        const my = 34 + rear + m * 8.4 + Math.sin(ph * 2 - u * 4.5 + m) * (5.0 + u * 3.4);
        const r = Math.max(2.0, (1 - u * 0.65) * 5.4);
        seg(mx, my, mx, my, r, 3, (dx, dy) => dy < -0.3 ? 0.54 : dy > 0.35 ? 0.08 : 0.22);
      }
    }

    // 4: Muscular rearing translucent aqua horse torso
    seg(61, 86, 97, 70 + rear, 16.0, 4, (dx, dy) => {
      if (dy < -0.58) return 0.98;
      if (dy < -0.20) return 0.80;
      if (dy > 0.48) return 0.22;
      return dx < 0 ? 0.62 : 0.44;
    });
    seg(59, 89, 59, 95, 15.2, 4, (dx, dy) => dy < -0.28 ? 0.86 : dy > 0.42 ? 0.22 : 0.60);

    // 5: Foreground hind leg
    seg(57, 95, 44, 112, 6.8, 5, (dx) => dx < -0.2 ? 0.84 : 0.44);
    seg(44, 112, 46, 131, 4.6, 5, (dx) => dx < 0 ? 0.72 : 0.28);
    seg(46, 131, 55, 131, 4.2, 5, () => 0.22);

    // 6: Foreground front leg rearing & pawing right
    const fx1 = 114 - paw * 8.4;
    const fy1 = 80 + rear - Math.sin(ph * 4) * 7.4;
    seg(97, 72 + rear, fx1, fy1, 5.4, 6, (dx, dy) => dy < -0.2 ? 0.90 : 0.46);
    seg(fx1, fy1, fx1 + 8, fy1 + 19, 4.4, 6, (dx) => dx < 0 ? 0.88 : 0.42);

    // 7: Arched equine neck
    seg(95, 65 + rear, 99, 36 + rear, 11.4, 7, (dx) => dx < -0.35 ? 0.90 : dx > 0.4 ? 0.26 : 0.62);

    // 8: Horse head facing right
    const hx = 103, hy = 32 + rear;
    seg(hx - 4, hy - 6, hx - 4, hy - 14, 2.4, 8, (dx) => dx < 0 ? 0.90 : 0.56);
    seg(hx + 2, hy - 6, hx + 4, hy - 14, 2.4, 8, (dx) => dx < 0 ? 0.72 : 0.36);
    seg(hx, hy, hx + 19, hy + 8, 8.0, 8, (dx, dy) => dy < -0.38 ? 0.94 : dy > 0.45 ? 0.24 : 0.62);
    seg(hx + 17, hy + 8, hx + 25, hy + 13, 5.2, 8, (dx, dy) => dy < -0.2 ? 0.88 : 0.36);
    // Glowing eerie white eye
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        lum[(hy + dy) * S + (hx + 8 + dx)] = (Math.abs(dx) <= 2 && dy === 0) ? 1.0 : 0.02;
      }
    }
    // Wet seaweed forelock tuft
    seg(hx + 2, hy - 6, hx + 12, hy - 2, 2.6, 8, () => 0.22);

    flush();

    // Splash foam droplets flying off pawing hoof
    droplet(fx1 + 12, fy1 + 17, 3);
    droplet(fx1 + 10, fy1 + 24, 2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kelpie_mono;
},
function(){
const frostgiant_mono = (() => {
  // 霜の巨人　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function flake(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 4.2);
    clear();

    // 1: Massive wooden handle & glacial ice battleaxe over shoulder
    seg(40, 30 + heave, 103, 93 + heave, 4.2, 1, (dx, dy) => dy < 0 ? 0.62 : 0.20);
    for (let y = 15; y <= 61; y++) {
      for (let x = 17; x <= 61; x++) {
        const dx = (x - 38) / 22.0, dy = (y - 38) / 23.0;
        const crag = 0.88 + 0.14 * Math.sin(Math.atan2(dy, dx) * 5 + 0.8);
        if (Math.hypot(dx, dy) > crag) continue;
        const i = (y + heave) * S + x;
        part[i] = 2;
        let l = dx < -0.25 ? 0.96 : dx > 0.35 || dy > 0.45 ? 0.42 : 0.72;
        if (dx < -0.58 && dy < 0.22) l = 1.0;
        if (Math.abs(dx + dy * 0.4) < 0.08) l = 0.06;
        lum[i] = l;
      }
    }

    // 3: Thick pale-blue giant legs & shaggy dark fur boots
    seg(61, 103, 55, 131, 9.2, 3, (dx) => dx < -0.22 ? 0.86 : dx > 0.3 ? 0.36 : 0.64);
    seg(91, 103, 97, 131, 9.2, 3, (dx) => dx < -0.2 ? 0.72 : 0.30);
    seg(48, 124, 65, 133, 7.6, 4, (dx, dy) => dy < -0.28 ? 0.56 : dy > 0.4 ? 0.12 : 0.28);
    seg(89, 124, 105, 133, 7.6, 4, (dx, dy) => dy < -0.28 ? 0.46 : 0.14);

    // 5: Shaggy fur loincloth & belt
    for (let y = 86; y <= 110; y++) {
      const w = 27 + (y - 86) * 0.55;
      for (let x = Math.round(76 - w); x <= Math.round(76 + w); x++) {
        if (y > 103 && (x % 8 < 2)) continue;
        const i = y * S + x;
        part[i] = 5;
        lum[i] = y < 91 ? 0.14 : (((x >> 1) % 3 === 0) ? 0.16 : (x < 78 ? 0.54 : 0.30));
      }
    }

    // 6: Huge muscular pale-blue torso breathing heavily
    const ty = heave;
    for (let y = 48; y <= 86; y++) {
      const k = (y - 48) / 38;
      const w = 29.5 - k * 4.6;
      for (let x = Math.round(76 - w); x <= Math.round(76 + w); x++) {
        const u = (x - 76) / w;
        const i = (y + ty) * S + x;
        part[i] = 6;
        let l = u < -0.25 ? 0.88 : u > 0.35 ? 0.36 : 0.66;
        if (y === 69 && Math.abs(x - 76) < 19) l = 0.08;
        lum[i] = l;
      }
    }
    // Fur shoulder wrap on right shoulder
    seg(91, 53 + ty, 110, 61 + ty, 11.0, 7, (dx, dy) => dy < -0.25 ? 0.58 : 0.22);

    // 8: Foreground right arm
    seg(103, 59 + ty, 114, 86 + ty, 9.0, 8, (dx) => dx < -0.2 ? 0.84 : 0.34);
    seg(112, 86 + ty, 118, 97 + ty, 8.8, 8, (dx) => dx < -0.2 ? 0.82 : 0.38);

    // 9: Left muscular arm holding axe handle
    seg(46, 55 + ty, 40, 76 + ty, 9.6, 9, (dx) => dx < -0.2 ? 0.86 : 0.42);
    seg(40, 76 + ty, 59, 63 + ty, 8.6, 9, (dx, dy) => dy < 0 ? 0.84 : 0.32);

    // 10: Stern giant head facing right
    seg(76, 34 + ty, 84, 38 + ty, 13.0, 10, (dx, dy) => dy < -0.3 ? 0.88 : dx > 0.35 ? 0.34 : 0.64);
    // Frosted white eyebrows & glowing eyes
    for (let x = 74; x <= 93; x++) {
      for (let dy = 0; dy < 3; dy++) lum[(28 + ty + dy) * S + x] = 0.98;
    }
    for (const ex of [82, 91]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) lum[(34 + ty + dy) * S + (ex + dx)] = 0.02;
      }
      lum[(34 + ty) * S + ex] = 1.0; lum[(34 + ty) * S + ex + 1] = 1.0;
    }

    // 11: Long frozen icicle-tipped pure white beard cascading down chest
    for (let y = 40; y <= 80; y++) {
      const k = (y - 40) / 40;
      const hw = (1 - k * 0.72) * 16.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const i = (y + ty) * S + (82 + dx);
        part[i] = 11;
        const strand = ((dx + 20) % 6 === 0);
        let l = dx < -2 ? 1.0 : dx > 5 ? 0.64 : 0.92;
        if (strand && k > 0.25) l = 0.35;
        if (k > 0.85) l = 1.0;
        lum[i] = l;
      }
    }

    flush();

    // Cold mist flakes falling from ice axe
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 28) {
        const fx = 23 + k * 11 + Math.round(Math.sin(life * 0.4 + k) * 4);
        const fy = 60 + Math.round((life / 28) * 34);
        flake(fx, fy, life < 14 ? 3 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostgiant_mono;
},
function(){
const goblinking_mono = (() => {
  // ゴブリンキング　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function seg(x0, y0, x1, y1, r, p, fn) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const k = s / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr * rr) {
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) {
              const i = yi * S + xi;
              part[i] = p;
              lum[i] = fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k);
            }
          }
        }
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bellyBob = Math.round(Math.sin(ph * 2) * 3.8);
    const capeWave = Math.sin(ph * 2 - 0.7) * 6.4;
    clear();

    // 1: Tattered royal cape fluttering behind king
    for (let y = 57; y <= 127; y++) {
      const k = (y - 57) / 70;
      const sway = capeWave * k * k;
      const xL = 61 - k * 36 + sway;
      const xR = 82 - k * 8.4 + sway * 0.4;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y > 114 && (x % 10 < 3)) continue;
        const rel = (x - xL) / Math.max(1, xR - xL);
        const i = y * S + x;
        part[i] = 1;
        let l = rel < 0.25 ? 0.50 : rel < 0.65 ? 0.28 : 0.14;
        if ((y - 57) % 16 === 0 && rel < 0.8) l = 0.08;
        lum[i] = l;
      }
    }

    // 2: Thick spiked club resting over shoulder
    const clubY = Math.round(bellyBob * 0.5);
    seg(25, 27 + clubY, 70, 74 + clubY, (k) => 9.8 * (0.65 + (1 - k) * 0.4), 2, (dx, dy) => dy < -0.2 ? 0.68 : dy > 0.35 ? 0.16 : 0.36);
    const spikes = [[23, 21], [34, 17], [17, 36], [40, 29], [27, 44]];
    for (const [sx, sy] of spikes) {
      seg(sx, sy + clubY, sx + 2, sy - 2 + clubY, 3.0, 2, () => 0.96);
    }

    // 3: Short sturdy goblin legs & wide feet
    seg(67, 112, 65, 129, 7.6, 3, (dx) => dx < 0 ? 0.68 : 0.30);
    seg(91, 112, 95, 129, 7.6, 3, (dx) => dx < 0 ? 0.62 : 0.28);
    seg(63, 131, 76, 133, 4.8, 3, (dx, dy) => dy < 0 ? 0.78 : 0.28);
    seg(91, 131, 105, 133, 4.8, 3, (dx, dy) => dy < 0 ? 0.76 : 0.26);

    // 4: Big proud pot-belly torso
    const by = bellyBob;
    seg(78, 95 + by, 91, 99 + by, 22.4, 4, (dx, dy) => {
      if (dy < -0.45 && dx < 0.2) return 0.86;
      if (dy > 0.45 || dx < -0.55) return 0.24;
      return 0.56;
    });
    // Leather belt & bright gold buckle
    for (let y = 107; y <= 112; y++) {
      for (let x = 59; x <= 108; x++) {
        const i = (y + Math.round(by * 0.5)) * S + x;
        part[i] = 5;
        if (x >= 88 && x <= 98) lum[i] = (y === 107 || x === 89) ? 1.0 : (x === 98 || y === 112) ? 0.25 : 0.85;
        else lum[i] = y === 107 ? 0.36 : 0.14;
      }
    }
    // Chest
    seg(74, 67 + by, 82, 72 + by, 19.4, 6, (dx, dy) => dy < -0.3 ? 0.82 : dx < -0.42 ? 0.26 : 0.56);

    // 7: Foreground left arm raised gripping club handle
    seg(61, 70 + by, 55, 55 + clubY, 7.6, 7, (dx) => dx < 0 ? 0.80 : 0.28);
    // 8: Right arm proudly on hip
    seg(97, 76 + by, 114, 93 + by, 7.2, 8, (dx) => dx < 0 ? 0.80 : 0.28);
    seg(114, 93 + by, 103, 103 + by, 6.6, 8, (dx, dy) => dy < 0 ? 0.82 : 0.28);

    // 9: Big cheeky goblin king head with jagged pointed ears & hooked nose
    const hx = 82, hy = 48 + by;
    seg(hx - 13, hy, hx - 34, hy - 6, 4.6, 9, (dx, dy) => dy < 0 ? 0.80 : 0.28);
    seg(hx + 13, hy, hx + 25, hy - 4, 3.8, 9, () => 0.62);
    seg(hx, hy, hx + 6, hy + 2, 16.0, 9, (dx, dy) => dy < -0.4 ? 0.88 : dy < 0 ? 0.72 : dy > 0.5 ? 0.24 : 0.52);
    seg(hx + 10, hy + 2, hx + 25, hy + 6, 4.6, 9, (dx, dy) => dy < 0 ? 0.88 : 0.36);
    // Grinning mouth & sharp white tusks
    for (let x = hx + 4; x <= hx + 17; x++) lum[(hy + 11) * S + x] = 0.02;
    seg(hx + 8, hy + 10, hx + 8, hy + 6, 1.5, 9, () => 1.0);
    seg(hx + 15, hy + 10, hx + 15, hy + 6, 1.5, 9, () => 1.0);
    // Wicked glaring eyes
    for (const ex of [hx + 6, hx + 15]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) lum[(hy - 2 + dy) * S + (ex + dx)] = 0.02;
      }
      lum[(hy - 2) * S + ex] = 1.0; lum[(hy - 2) * S + ex + 1] = 1.0;
    }

    // 10: Jaunty golden crown with 3 peaks & central gem
    const cy = hy - 17;
    for (let y = cy; y <= cy + 5; y++) {
      for (let x = hx - 11; x <= hx + 9; x++) {
        const i = y * S + x;
        part[i] = 10; lum[i] = y < cy + 3 ? 0.96 : 0.52;
      }
    }
    for (const px of [hx - 10, hx - 1, hx + 8]) {
      const h = px === hx - 1 ? 8 : 6;
      seg(px, cy, px, cy - h, 2.2, 10, () => 0.98);
    }
    seg(hx - 1, cy + 2, hx - 1, cy + 2, 2.2, 10, () => 0.14); // dark ruby jewel

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goblinking_mono;
},
function(){
const frostbrand_mono = (() => {
  // 氷結の魔剣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function plotL(u, v, p, l) {
    if (l === undefined) { l = p; p = 1; }
    const xi = Math.round(78 + u * sa + v * ca);
    const yi = Math.round(78 - u * ca + v * sa);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function mote(u, v, bright) {
    const mx = Math.round(78 + u * sa + v * ca);
    const my = Math.round(78 - u * ca + v * sa);
    const r = bright ? 4 : 2;
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(mx + d, my - 1, 2); plotRaw(mx + d, my + 1, 2);
      plotRaw(mx - 1, my + d, 2); plotRaw(mx + 1, my + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(mx + d, my, 1); plotRaw(mx, my + d, 1);
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweep = -22 + ((t / N) * 116);
    clear();

    // 1: Crystal diamond pommel at bottom-left
    for (let u = -74; u <= -56; u += 1) {
      const hw = u < -65 ? (u + 74) * 1.15 : (-56 - u) * 1.15;
      for (let v = -hw; v <= hw; v += 0.8) {
        plotL(u, v, 1, v < 0 ? 0.96 : (u < -65 ? 0.62 : 0.34));
      }
    }

    // 2: Wrapped deep-blue & silver grip
    for (let u = -56; u <= -26; u += 0.9) {
      for (let v = -4.8; v <= 4.8; v += 0.8) {
        const ring = (Math.floor(u + 80) % 6 < 2);
        plotL(u, v, 2, ring ? 0.92 : (v < 0 ? 0.36 : 0.14));
      }
    }

    // 3: Clear faceted ice crystal blade with travelling white glint sweep!
    for (let u = -22; u <= 72; u += 0.9) {
      let hw = u < 45 ? 9.8 : Math.max(0, (72 - u) * 0.37);
      if (u > 13 && u < 24) hw += 0.9;
      for (let v = -hw; v <= hw; v += 0.8) {
        const av = Math.abs(v);
        let l;
        if (av > hw - 2.3) l = v < 0 ? 0.98 : 0.24;
        else if (av < 1.2) l = 0.06; // crisp central fuller ridge
        else if (v < 0) l = 0.84;
        else l = 0.46;
        if (u > -8 && u < 46 && Math.abs((u - av * 1.2) % 17) < 1.6 && v < 0) l = 0.98;
        const ds = Math.abs(u - sweep);
        if (ds < 5.0) l = v < 1.0 ? 1.0 : 0.88;
        else if (ds < 8.0 && v < 0) l = 0.96;
        plotL(u, v, 3, l);
      }
    }

    // 4: Ornate silver snowflake crossguard
    for (let v = -24; v <= 24; v += 0.8) {
      const av = Math.abs(v);
      const thick = av < 8.5 ? 6.2 : 3.8;
      for (let du = -thick; du <= thick; du += 0.8) {
        plotL(-24 + du, v, 4, du > 1.6 ? 0.98 : du < -1.8 ? 0.30 : 0.68);
      }
    }
    for (const s of [-1, 1]) {
      for (let k = 4; k <= 18; k += 0.9) {
        plotL(-24 + k * 0.78, s * (k * 0.78), 4, k > 12 ? 1.0 : 0.88);
        plotL(-24 + k * 0.78, s * (k * 0.78) + s, 4, 0.25);
        plotL(-24 - k * 0.68, s * (k * 0.68), 4, 0.56);
      }
      plotL(-24, s * 25, 4, 1.0);
    }
    // Glowing frost core jewel at guard hub
    for (let du = -5; du <= 5; du += 0.8) {
      for (let dv = -5; dv <= 5; dv += 0.8) {
        if (Math.abs(du) + Math.abs(dv) <= 5) {
          plotL(-24 + du, dv, 5, Math.abs(du) + Math.abs(dv) > 4 ? 0.04 : (du + dv < 0 ? 1.0 : 0.52));
        }
      }
    }

    flush();

    // Floating crisp cold mist motes rising along blade
    for (let k = 0; k < 4; k++) {
      const life = (t + k * 12) % 48;
      const u = -4 + k * 19 + (life / 48) * 12;
      const side = (k % 2 === 0 ? -1 : 1);
      const v = side * (15 + Math.sin(ph * 2 + k) * 5.2 + (life / 48) * 4);
      mote(u, v, life < 20);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostbrand_mono;
},
function(){
const flamebrand_mono = (() => {
  // 紅蓮の炎剣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function plotL(u, v, p, l) {
    const xi = Math.round(78 + u * sa + v * ca);
    const yi = Math.round(78 - u * ca + v * sa);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function spark(u, v, r) {
    const cx = Math.round(78 + u * sa + v * ca);
    const cy = Math.round(78 - u * ca + v * sa);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === r + 1) plotRaw(cx + dx, cy + dy, 2);
        else if (d <= r) plotRaw(cx + dx, cy + dy, 1);
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1] && p > 1) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1] && p > 1) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S] && p > 1) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S] && p > 1) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    clear();

    // 1: Flickering flame wisps licking off blade edges
    for (let k = 0; k < 5; k++) {
      const bu = -4 + k * 14;
      const side = (k % 2 === 0 ? -1 : 1);
      const flick = Math.sin(ph * 4 + k * 1.9) * 4.5 + 7.2;
      for (let s = 0; s <= Math.ceil(flick); s++) {
        const du = s * 1.7;
        const dv = side * (9.5 + s * 1.6 + Math.sin(ph * 6 + k + s * 0.5) * 1.6);
        const rad = Math.max(1.2, (1 - s / flick) * 3.4);
        for (let d = -rad; d <= rad; d += 0.9) {
          plotL(bu + du, dv + d, 1, s < flick * 0.45 ? 0.96 : 0.42);
        }
      }
    }

    // 2: Ember pommel
    for (let u = -74; u <= -56; u += 0.9) {
      const hw = u < -65 ? (u + 74) * 1.15 : (-56 - u) * 1.15;
      for (let v = -hw; v <= hw; v += 0.8) {
        plotL(u, v, 2, v < 0 ? 0.96 : 0.30);
      }
    }

    // 3: Dark crimson wrapped grip
    for (let u = -56; u <= -26; u += 0.9) {
      for (let v = -4.8; v <= 4.8; v += 0.8) {
        const wrap = (Math.floor(u + 80) % 6 < 2);
        plotL(u, v, 3, wrap ? 0.88 : (v < 0 ? 0.32 : 0.10));
      }
    }

    // 4: Red-hot lava-patterned greatsword blade (high-contrast bright molten veins on dark forged steel!)
    for (let u = -22; u <= 72; u += 0.9) {
      const hw = u < 45 ? 10.2 : Math.max(0, (72 - u) * 0.39);
      for (let v = -hw; v <= hw; v += 0.8) {
        const av = Math.abs(v);
        const vein = Math.sin(u * 0.30 - ph * 4) * 1.2 + Math.cos(v * 0.62 + u * 0.14);
        let l;
        if (av > hw - 2.3) l = v < 0 ? 0.96 : 0.14;
        else if (av < 2.1 || vein > 1.20) l = (Math.sin(ph * 4 + u * 0.2) > 0.15 && av < 1.5) ? 1.0 : 0.86;
        else if (vein > 0.15) l = 0.44;
        else l = 0.18;
        plotL(u, v, 4, l);
      }
    }

    // 5: Sweeping golden flame crossguard
    for (let v = -26; v <= 26; v += 0.8) {
      const av = Math.abs(v);
      const wing = av < 8.5 ? 6.8 : 4.2;
      const sweepU = av > 6.5 ? (av - 6.5) * 0.56 : 0;
      for (let du = -wing; du <= wing; du += 0.8) {
        plotL(-24 + sweepU + du, v, 5, du > 1.8 ? 0.98 : du < -2.0 ? 0.26 : 0.66);
      }
    }
    // Glowing core jewel in guard center
    for (let du = -5; du <= 5; du += 0.8) {
      for (let dv = -5; dv <= 5; dv += 0.8) {
        if (Math.abs(du) + Math.abs(dv) <= 5) {
          plotL(-24 + du, dv, 6, Math.abs(du) + Math.abs(dv) > 4 ? 0.04 : (du + dv < 0 ? 1.0 : 0.44));
        }
      }
    }

    flush();

    // Two rising fire sparks near tip
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 28) {
        const su = 54 + (life / 28) * 20;
        const sv = (k === 0 ? -1 : 1) * (6.5 + Math.sin(life * 0.45) * 5.0);
        spark(su, sv, life < 12 ? 3 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamebrand_mono;
},
function(){
const thunderblade_mono = (() => {
  // 雷鳴の魔剣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function plotL(u, v, p, l) {
    const xi = Math.round(78 + u * sa + v * ca);
    const yi = Math.round(78 - u * ca + v * sa);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function plotLRaw(u, v, col) {
    plotRaw(78 + u * sa + v * ca, 78 - u * ca + v * sa, col);
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tipFlash = (t >= 20 && t <= 26);
    const sparkU = -18 + ((t * 4.5) % 94);
    clear();

    // 1: Gold diamond pommel
    for (let u = -74; u <= -56; u += 0.9) {
      const hw = u < -65 ? (u + 74) * 1.1 : (-56 - u) * 1.1;
      for (let v = -hw; v <= hw; v += 0.8) plotL(u, v, 1, v < 0 ? 0.96 : 0.34);
    }

    // 2: Navy wrapped hilt
    for (let u = -56; u <= -26; u += 0.9) {
      for (let v = -4.8; v <= 4.8; v += 0.8) {
        plotL(u, v, 2, (Math.floor(u + 80) % 6 < 2) ? 0.88 : 0.18);
      }
    }

    // 3: Jagged lightning-shaped silver-blue blade
    for (let u = -22; u <= 72; u += 0.85) {
      const zig = u < 51 ? Math.sin((u + 17) * 0.27) * 5.8 : Math.sin(68 * 0.27) * 5.8 * (1 - (u - 51) / 21);
      const hw = u < 46 ? 8.4 : Math.max(0, (72 - u) * 0.33);
      for (let dv = -hw; dv <= hw; dv += 0.8) {
        const v = zig + dv;
        const av = Math.abs(dv);
        let l;
        if (av > hw - 2.1) l = dv < 0 ? 0.98 : 0.22;
        else if (av < 1.5) l = tipFlash ? 1.0 : 0.08;
        else l = dv < 0 ? 0.78 : 0.40;
        if (tipFlash && u > 46) l = av < 3.8 ? 1.0 : 0.88;
        plotL(u, v, 3, l);
      }
    }

    // 4: Golden winged crossguard
    for (const s of [-1, 1]) {
      for (let w = 0; w <= 28; w += 0.85) {
        const uBase = -24 + w * 0.42;
        const thick = w < 11 ? 6.4 : w < 19 ? 5.2 : 3.2;
        for (let du = -thick; du <= thick; du += 0.8) {
          const feather = (Math.floor(w) % 8 === 0 && du < -1.0);
          plotL(uBase + du, s * w, 4, feather ? 0.18 : (du > 1.6 ? 0.98 : 0.62));
        }
      }
    }
    // Electric orb in guard hub
    for (let du = -5; du <= 5; du += 0.8) {
      for (let dv = -5; dv <= 5; dv += 0.8) {
        if (du * du + dv * dv <= 24) plotL(-24 + du, dv, 5, du * du + dv * dv > 16 ? 0.04 : (du < 0 && dv < 0 ? 1.0 : 0.72));
      }
    }

    flush();

    // Thin crackling electric sparks racing along blade (with black outline for high visibility)
    for (let s = 0; s <= 16; s++) {
      const u = sparkU - 8 + s * 1.4;
      if (u < -15 || u > 66) continue;
      const side = ((s + Math.floor(t / 2)) % 2 === 0 ? -1 : 1);
      const zig = Math.sin((u + 17) * 0.27) * 5.8;
      const v = zig + side * (9.5 + ((s * 7 + t) % 6));
      plotLRaw(u, v - 1, 2); plotLRaw(u, v + 1, 2);
      plotLRaw(u - 1, v, 2); plotLRaw(u + 1, v, 2);
      plotLRaw(u, v, 1);
    }

    // Sharp white flash star at tip
    if (tipFlash) {
      const rad = (t === 23) ? 13 : 8;
      for (let d = -rad - 1; d <= rad + 1; d++) {
        plotLRaw(66 + d, -1, 2); plotLRaw(66 + d, 1, 2);
        plotLRaw(65, d, 2); plotLRaw(67, d, 2);
      }
      for (let d = -rad; d <= rad; d++) {
        plotLRaw(66 + d, 0, 1);
        plotLRaw(66, d, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderblade_mono;
},
function(){
const twinblade_mono = (() => {
  // 双刃のツインブレード　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = 0.78 + Math.sin(ph * 2) * 0.08;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function plotL(u, v, p, l) {
      const xi = Math.round(78 + u * sa + v * ca);
      const yi = Math.round(78 - u * ca + v * sa);
      if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
      const i = yi * S + xi;
      part[i] = p; lum[i] = l;
    }
    const sweepR = (t < 24) ? 21 + (t / 24) * 52 : -199;
    const sweepL = (t >= 24) ? -21 - ((t - 24) / 24) * 52 : 199;
    clear();

    // 1: Opposite-curving crescent silver twin blades
    for (const sgn of [-1, 1]) {
      for (let k = 17; k <= 71; k += 0.85) {
        const u = sgn * k;
        const frac = (k - 17) / 54;
        const curve = sgn * (frac * frac * 17.5);
        const hw = frac < 0.55 ? 8.2 + frac * 2.8 : Math.max(0, (1 - frac) * 21.0);
        for (let dv = -hw; dv <= hw; dv += 0.8) {
          const v = curve + dv;
          const av = Math.abs(dv);
          let l;
          if (av > hw - 2.3) l = dv * sgn < 0 ? 0.98 : 0.22;
          else if (av < 1.3) l = 0.04; // sharp central ridge line
          else l = dv * sgn < 0 ? 0.82 : 0.44;
          const sw = sgn > 0 ? sweepR : sweepL;
          if (Math.abs(u - sw) < 4.8) l = dv * sgn < 1.8 ? 1.0 : 0.86;
          plotL(u, v, 1, l);
        }
      }
      // 2: Brass collar guards
      for (let du = -3.8; du <= 3.8; du += 0.85) {
        for (let v = -9.2; v <= 9.2; v += 0.8) {
          plotL(sgn * 18 + du, v, 2, v < -1 ? 0.94 : v > 3 ? 0.26 : 0.62);
        }
      }
    }

    // 3: Central wrapped red leather grip
    for (let u = -15; u <= 15; u += 0.85) {
      for (let v = -5.5; v <= 5.5; v += 0.8) {
        const rib = (Math.floor(u + 40) % 6 < 2);
        plotL(u, v, 3, rib ? 0.14 : (v < -1 ? 0.56 : 0.30));
      }
    }
    // Central ring accent
    for (let du = -1.6; du <= 1.6; du += 0.8) {
      for (let v = -6.5; v <= 6.5; v += 0.8) plotL(du, v, 4, v < 0 ? 0.98 : 0.42);
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return twinblade_mono;
},
function(){
const whipsword_mono = (() => {
  // 蛇腹の鞭剣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function toScreen(u, v) {
    return [78 + u * sa + v * ca, 78 - u * ca + v * sa];
  }
  function plotRawP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotL(u, v, p, l) {
    const [sx, sy] = toScreen(u, v);
    plotRawP(sx, sy, p, l);
  }
  function segLink(x0, y0, x1, y1, p) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      for (let d = -1; d <= 1; d++) plotRawP(bx + d, by + d, p, d < 0 ? 0.96 : 0.42);
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let flex = 0;
    if (t >= 6 && t < 32) flex = Math.sin(((t - 6) / 26) * Math.PI);
    const wavePh = ((t - 6) / 26) * Math.PI * 2;
    clear();

    // 1: Pommel & leather grip
    for (let u = -72; u <= -56; u += 0.9) {
      const hw = u < -64 ? (u + 72) : (-56 - u);
      for (let v = -hw; v <= hw; v += 0.8) plotL(u, v, 1, v < 0 ? 0.96 : 0.30);
    }
    for (let u = -56; u <= -26; u += 0.9) {
      for (let v = -4.8; v <= 4.8; v += 0.8) {
        plotL(u, v, 2, (Math.floor(u + 80) % 6 < 2) ? 0.14 : 0.42);
      }
    }

    // 3: Gold & silver mechanical guard
    for (let v = -20; v <= 20; v += 0.8) {
      for (let du = -4.8; du <= 4.8; du += 0.8) {
        plotL(-24 + du, v, 3, du > 1.5 ? 0.96 : du < -1.8 ? 0.28 : 0.62);
      }
    }

    // 7 articulated blade segments separating & undulating like a whip!
    const segCount = 7;
    let prevTip = toScreen(-17, 0);
    for (let s = 0; s < segCount; s++) {
      const flexAmt = s < 2 ? 0 : flex * ((s - 1) / (segCount - 2));
      const gap = flexAmt * 4.8;
      const uStart = -19 + s * 12.8 + (s > 1 ? gap * (s - 1) * 0.48 : 0);
      const vOff = Math.sin(wavePh - s * 0.85) * flexAmt * 18.0;
      const hwBase = s === segCount - 1 ? 7.0 : 9.2 - s * 0.34;
      const curBase = toScreen(uStart, vOff);
      if (s > 0 && gap > 0.6) segLink(prevTip[0], prevTip[1], curBase[0], curBase[1], 10);

      const len = s === segCount - 1 ? 14.0 : 10.2;
      for (let du = 0; du <= len; du += 0.85) {
        const hw = s === segCount - 1 ? Math.max(0, (len - du) * 0.55) : hwBase;
        for (let dv = -hw; dv <= hw; dv += 0.8) {
          const av = Math.abs(dv);
          let l;
          if (du < 2.4 && s < segCount - 1) l = dv < 0 ? 0.98 : 0.34; // hinged gold ring
          else if (av > hw - 2.2) l = dv < 0 ? 0.98 : 0.18;
          else if (av < 1.2) l = 0.08;
          else l = dv < 0 ? 0.80 : 0.42;
          plotL(uStart + du, vOff + dv, 11 + s, l);
        }
      }
      prevTip = toScreen(uStart + len, vOff);
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whipsword_mono;
}
]);
