window.pixelBatch("3361-16bit",[
function(){
const rustmonster_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 14, 16],      // 1 outline
    [82, 30, 22],      // 2 rust shell deep shadow
    [134, 52, 30],     // 3 rust carapace dark
    [186, 82, 42],     // 4 rust carapace mid
    [226, 126, 68],    // 5 rust highlight
    [248, 192, 130],   // 6 chitin specular
    [206, 152, 92],    // 7 antenna feather mid
    [244, 212, 154],   // 8 antenna feather light
    [52, 26, 20],      // 9 dark leg joint
    [246, 214, 72],    // 10 small yellow eye
    [152, 74, 42],     // 11 belly underplate
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, r, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 4) * 1.1);
    const shiftX = Math.round(Math.sin(ph * 2) * 1.2);
    const twitch1 = Math.sin(ph * 6) * 2.8 + Math.sin(ph * 2) * 1.8;
    const twitch2 = Math.sin(ph * 6 + 1.5) * 2.6 - Math.sin(ph * 2) * 1.6;
    grid.fill(0);

    // Long armored tail with flat paddle-like fin tip curving back-left
    const tailWave = Math.sin(ph * 2) * 2.0;
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const tx = 26 - u * 16 + shiftX * (1 - u);
      const ty = 43 + bob * 0.5 - u * 6 + Math.sin(u * Math.PI) * -4 + tailWave * u;
      const r = u > 0.72 ? 3.5 + (u - 0.72) * 4 : (1 - u * 0.55) * 4.8;
      seg(tx, ty, tx, ty, r, (dx, dy) => {
        if (u > 0.72 && Math.abs(dy) < 1.5) return 5;
        return dy < -r * 0.35 ? 5 : dy > r * 0.3 ? 2 : 4;
      });
    }

    // Far legs (bracing stance shifting lightly)
    seg(31 + shiftX, 46 + bob, 30, 58, 2.2, 2);
    seg(30, 58, 33, 59, 1.8, 9);
    seg(46 + shiftX, 46 + bob, 48, 58, 2.2, 2);
    seg(48, 58, 51, 59, 1.8, 9);

    // Segmented reddish-brown armored carapace body
    for (let y = 26; y <= 47; y++) {
      for (let x = 22; x <= 51; x++) {
        const dx = (x - 36.5) / 14.5;
        const dy = (y - 37) / 10.5;
        if (dx * dx + dy * dy > 1) continue;
        // Ribbed carapace plate seams
        const plate = ((x - 24) % 7 === 0 && dy > -0.75 && dy < 0.7);
        let c = dy < -0.45 ? 5 : dy < 0.15 ? 4 : dy < 0.6 ? 3 : 11;
        if (dy < -0.65 && dx < 0.25 && dx > -0.6) c = 6;
        if (plate) c = 2;
        if (dy > 0.75) c = 2;
        px(x + shiftX, y + bob, c);
      }
    }

    // Foreground armored legs (slightly shifted pose)
    seg(28 + shiftX, 46 + bob, 24, 54, 2.6, (dx) => dx < 0 ? 4 : 2);
    seg(24, 54, 26, 60, 2.0, (dx) => dx < 0 ? 3 : 9);
    seg(26, 60, 30, 61, 1.8, 2);

    seg(44 + shiftX, 46 + bob, 45, 55, 2.6, (dx) => dx < 0 ? 4 : 2);
    seg(45, 55, 49, 60, 2.0, (dx) => dx < 0 ? 3 : 9);
    seg(49, 60, 53, 61, 1.8, 2);

    // Armored insectoid head facing right
    const hx = 50 + shiftX, hy = 37 + bob;
    seg(hx - 1, hy, hx + 6, hy + 2, 5.2, (dx, dy) => dy < -2 ? 5 : dy > 2.2 ? 2 : 4);
    px(hx + 3, hy - 1, 1); px(hx + 4, hy - 1, 10); px(hx + 5, hy - 1, 10);
    px(hx + 4, hy - 2, 6);
    // Lower mandible lip
    px(hx + 7, hy + 4, 2); px(hx + 8, hy + 4, 9);

    // Two iconic long feathery twitching antennae arching cleanly apart!
    const drawAntenna = (baseY, tipX, tipY, arch, twitch, bright) => {
      for (let s = 0; s <= 22; s++) {
        const u = s / 22;
        const ax = hx + 4 + u * (tipX - (hx + 4)) + Math.sin(u * Math.PI) * arch;
        const ay = baseY + u * (tipY - baseY) - Math.sin(u * Math.PI) * 3.5 + twitch * u;
        px(ax, ay, bright ? 8 : 7);
        px(ax, ay + 1, 4);
        if (s > 3 && s % 3 === 0) {
          px(ax - 1, ay - 2, 8); px(ax, ay - 1, 7);
          px(ax + 1, ay + 2, 7);
        }
      }
    };
    drawAntenna(hy - 3, 56, 15, -4, twitch1, true);
    drawAntenna(hy + 1, 65, 29, 3, twitch2, false);

    flush();
    return canvas;
  };
})();
return rustmonster_16bit;
},
function(){
const mimicdoor_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 14, 20],      // 1 outline
    [64, 34, 22],      // 2 wood deep shadow
    [104, 58, 34],     // 3 wood dark plank
    [146, 86, 46],     // 4 wood mid oak
    [186, 120, 68],    // 5 wood highlight
    [62, 66, 82],      // 6 iron band shadow
    [106, 114, 136],   // 7 iron band mid
    [164, 174, 196],   // 8 iron rivet glint
    [40, 12, 22],      // 9 maw void dark
    [138, 24, 46],     // 10 tongue shadow
    [214, 46, 68],     // 11 tongue vivid red
    [255, 118, 126],   // 12 tongue wet highlight
    [220, 212, 194],   // 13 fang shadow
    [255, 252, 242],   // 14 sharp white fang
    [255, 218, 46],    // 15 glowing yellow eye
    [255, 252, 176],   // 16 eye bright center
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Snapping door mouth cycle: wide open -> chomp! -> open
    let gap;
    if (t < 10) gap = 11 - t * 0.6;
    else if (t < 14) gap = 5 - (t - 10) * 1.1; // snap shut
    else if (t < 20) gap = 1 + (t - 14) * 1.7;
    else if (t < 34) gap = 11 + Math.round(Math.sin(t * 0.8));
    else gap = 11 - (t - 34) * 0.0;
    gap = Math.max(2, Math.min(12, Math.round(gap)));

    const cx = 37;
    const topY = 12, botY = 63;
    const archTop = 26;
    grid.fill(0);

    // Dark interior maw between the split door halves
    for (let y = topY + 6; y <= botY - 4; y++) {
      const halfOpen = Math.round(gap * Math.sin(Math.min(1, (y - topY - 4) / (botY - topY - 8)) * Math.PI) * 0.95) + 1;
      for (let x = cx - halfOpen; x <= cx + halfOpen; x++) {
        px(x, y, 9);
      }
    }

    // Two heavy arched wood door leaves hinged slightly open left & right!
    for (const side of [-1, 1]) {
      const openOff = Math.round(gap * 0.42);
      const innerEdge = cx + side * openOff;
      const leafW = 19;
      for (let y = topY; y <= botY; y++) {
        let outerCut = 0;
        if (y < archTop) {
          const dy = (archTop - y) / (archTop - topY);
          outerCut = Math.round((1 - Math.sqrt(Math.max(0, 1 - dy * dy))) * (leafW - 2));
        }
        const xStart = side < 0 ? innerEdge - leafW + outerCut : innerEdge;
        const xEnd = side < 0 ? innerEdge : innerEdge + leafW - outerCut;
        for (let x = Math.round(xStart); x <= Math.round(xEnd); x++) {
          const isOuterRim = (side < 0 ? x <= xStart + 2 : x >= xEnd - 2) || y <= topY + 2 || y >= botY - 2;
          const isBand = (y >= 28 && y <= 32) || (y >= 49 && y <= 53);
          const isSeam = Math.abs(x - (side < 0 ? innerEdge - 6 : innerEdge + 6)) === 0 || Math.abs(x - (side < 0 ? innerEdge - 13 : innerEdge + 13)) === 0;
          let c;
          if (isOuterRim || isBand) {
            c = (y === 28 || y === 49 || (side < 0 && x <= xStart + 1)) ? 8 : (y === 32 || y === 53) ? 6 : 7;
            // Iron rivets
            if (isBand && (Math.abs(x - innerEdge) === 4 || Math.abs(x - innerEdge) === 11) && (y === 30 || y === 51)) c = 8;
          } else {
            const grain = (y + x * 3) % 7 === 0 ? -1 : 0;
            c = side < 0 ? 4 : 3;
            if (side < 0 && x < innerEdge - 10) c = 5;
            if (isSeam) c = 2;
            else if (grain && c === 4) c = 3;
          }
          // Inner jaw trim darkened slightly
          if (Math.abs(x - innerEdge) === 0 && !isBand) c = 2;
          px(x, y, c);
        }
      }
    }

    // Iron door ring handle on right leaf
    const hx = cx + Math.round(gap * 0.42) + 8, hy = 41;
    px(hx - 1, hy - 1, 8); px(hx, hy - 1, 8); px(hx + 1, hy - 1, 7);
    px(hx - 2, hy, 7); px(hx + 2, hy, 6);
    px(hx - 1, hy + 1, 6); px(hx, hy + 1, 6); px(hx + 1, hy + 1, 6);

    // Sharp white jagged fangs lining both vertical split edges!
    const fangRows = [21, 27, 33, 39, 45, 51, 56];
    for (let i = 0; i < fangRows.length; i++) {
      const fy = fangRows[i];
      const fangLen = Math.min(gap + 1, 4 + (i % 2));
      const lx = cx - Math.round(gap * 0.42);
      const rx = cx + Math.round(gap * 0.42);
      // Left-edge fangs pointing right
      for (let d = 0; d < fangLen; d++) {
        px(lx + d, fy, d < fangLen - 1 ? 14 : 13);
        if (d < fangLen - 1) px(lx + d, fy + 1, 13);
      }
      // Right-edge fangs pointing left (staggered vertically)
      const rfy = fy + 2;
      if (rfy < 59) {
        for (let d = 0; d < fangLen; d++) {
          px(rx - d, rfy, d < fangLen - 1 ? 14 : 13);
          if (d < fangLen - 1) px(rx - d, rfy + 1, 13);
        }
      }
    }

    // Long writhing red tongue poking out when maw is open!
    if (gap >= 5) {
      const tongueLen = (gap - 3) * 2.1;
      for (let s = 0; s <= 16; s++) {
        const u = s / 16;
        const tx = cx + Math.sin(ph * 4 + u * 3.8) * (1.8 + u * 3.2);
        const ty = 42 + u * tongueLen;
        const r = (1 - u * 0.5) * 2.7;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              px(tx + dx, ty + dy, dy < -0.5 ? 12 : dx > 0.8 || dy > 1.2 ? 10 : 11);
            }
          }
        }
      }
    }

    // Glowing fierce yellow mimic eyes peeking on both wooden leaves
    const eyeOff = Math.round(gap * 0.42);
    for (const side of [-1, 1]) {
      const ex = cx + side * (eyeOff + 6);
      const ey = 23;
      for (let dx = -2; dx <= 2; dx++) px(ex + dx, ey, 1);
      px(ex - 2, ey + 1, 1); px(ex - 1, ey + 1, 15); px(ex, ey + 1, 16); px(ex + 1, ey + 1, 15); px(ex + 2, ey + 1, 1);
      px(ex - 1, ey + 2, 15); px(ex, ey + 2, 1); px(ex + 1, ey + 2, 15);
    }

    flush();
    return canvas;
  };
})();
return mimicdoor_16bit;
},
function(){
const kelpie_16bit = (() => {
  const S = 74;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 28, 36],      // 1 deep teal outline
    [22, 68, 86],      // 2 water horse deep shade
    [36, 114, 134],    // 3 teal mid
    [68, 174, 192],    // 4 translucent aqua body
    [142, 224, 232],   // 5 foam highlight
    [226, 250, 252],   // 6 water splash bright
    [255, 255, 255],   // 7 glowing white eye/spark
    [20, 82, 48],      // 8 seaweed dark green
    [38, 132, 74],     // 9 seaweed mid green
    [82, 186, 108],    // 10 wet seaweed highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, r, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rear = Math.round(Math.sin(ph * 2) * 1.4);
    const paw = Math.sin(ph * 4);
    grid.fill(0);

    // Splashing long watery tail flowing left-down
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const tx = 27 - u * 18;
      const ty = 37 + u * 16 + Math.sin(ph * 2 - u * 4.2) * (2.5 + u * 2.5);
      const r = (1 - u * 0.55) * 4.4;
      seg(tx, ty, tx, ty, r, (dx, dy) => u > 0.72 ? (dy < 0 ? 7 : 6) : dy < -1 ? 5 : 4);
    }

    // Far hind leg bracing down
    seg(31, 43, 27, 56, 2.8, 2);
    seg(27, 56, 25, 62, 2.1, 3);
    // Far front leg pawing water!
    const fx2 = 52 + paw * 3.5;
    const fy2 = 43 + Math.cos(ph * 4) * 3.0;
    seg(47, 36 + rear, fx2, fy2, 2.2, 2);
    seg(fx2, fy2, fx2 + 4, fy2 + 7, 1.8, 3);

    // Wet flowing seaweed mane waving left behind neck!
    for (let m = 0; m < 4; m++) {
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        const mx = 42 - m * 2 - u * (13 + m * 2);
        const my = 16 + rear + m * 4 + Math.sin(ph * 2 - u * 4.5 + m) * (2.4 + u * 1.6);
        const r = Math.max(1.0, (1 - u * 0.65) * 2.6);
        seg(mx, my, mx, my, r, (dx, dy) => dy < -0.5 ? 10 : dy > 0.8 ? 8 : 9);
      }
    }

    // Muscular rearing translucent aqua horse torso
    seg(29, 41, 46, 33 + rear, 7.6, (dx, dy) => {
      if (dy < -4.2) return 6;
      if (dy < -1.5) return 5;
      if (dy > 3.8) return 2;
      return (dx < 0) ? 4 : 3;
    });
    // Haunch muscle fullness
    seg(28, 42, 28, 45, 7.2, (dx, dy) => dy < -2 ? 5 : dy > 3 ? 2 : 4);

    // Foreground hind leg
    seg(27, 45, 21, 53, 3.2, (dx) => dx < -0.5 ? 5 : 3);
    seg(21, 53, 22, 62, 2.2, (dx) => dx < 0 ? 4 : 2);
    seg(22, 62, 26, 62, 2.0, 2);

    // Foreground front leg rearing & pawing sharply right!
    const fx1 = 54 - paw * 4.0;
    const fy1 = 38 + rear - Math.sin(ph * 4) * 3.5;
    seg(46, 34 + rear, fx1, fy1, 2.6, (dx, dy) => dy < -0.5 ? 5 : 3);
    seg(fx1, fy1, fx1 + 4, fy1 + 9, 2.1, (dx) => dx < 0 ? 5 : 3);
    // Tiny foam droplets flying off pawing hoof
    px(fx1 + 6, fy1 + 8, 7); px(fx1 + 5, fy1 + 11, 6);

    // Arched equine neck
    seg(45, 31 + rear, 47, 17 + rear, 5.4, (dx, dy) => dx < -2 ? 5 : dx > 2.2 ? 2 : 4);

    // Horse head facing right
    const hx = 49, hy = 15 + rear;
    // Pointed wet ears
    px(hx - 2, hy - 6, 4); px(hx - 1, hy - 5, 5);
    px(hx + 1, hy - 6, 3); px(hx + 2, hy - 5, 4);
    // Cranium & long muzzle
    seg(hx, hy, hx + 9, hy + 4, 3.8, (dx, dy) => dy < -1.5 ? 5 : dy > 1.8 ? 2 : 4);
    seg(hx + 8, hy + 4, hx + 12, hy + 6, 2.5, (dx, dy) => dy < -0.4 ? 5 : 3);
    // Glowing eerie white eye
    px(hx + 3, hy, 1); px(hx + 4, hy, 7); px(hx + 5, hy, 7);
    // Wet seaweed forelock tuft
    seg(hx + 1, hy - 3, hx + 6, hy - 1, 1.3, 10);

    flush();
    return canvas;
  };
})();
return kelpie_16bit;
},
function(){
const frostgiant_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 26, 44],      // 1 deep frost outline
    [76, 108, 152],    // 2 pale-blue skin shadow
    [122, 160, 206],   // 3 skin mid
    [172, 208, 240],   // 4 skin light
    [224, 242, 255],   // 5 beard/snow pale highlight
    [255, 255, 255],   // 6 pure frost white
    [74, 52, 42],      // 7 fur/belt dark brown
    [122, 88, 66],     // 8 fur loincloth mid
    [168, 132, 98],    // 9 fur trim light
    [42, 118, 186],    // 10 ice axe deep blue
    [98, 190, 244],    // 11 ice axe cyan
    [192, 240, 255],   // 12 ice axe crystal edge
    [104, 72, 44],     // 13 axe handle wood
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, r, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 2.0);
    grid.fill(0);

    // Massive ice battleaxe resting over back left shoulder!
    const axShift = heave;
    // Wooden thick handle diagonally behind head
    seg(19, 14 + axShift, 49, 44 + axShift, 2.0, (dx, dy) => dy < 0 ? 9 : 13);
    // Giant jagged glacial ice boulder axe blade on left top!
    for (let y = 7; y <= 29; y++) {
      for (let x = 8; x <= 29; x++) {
        const dx = (x - 18) / 10.5, dy = (y - 18) / 11;
        const crag = 0.88 + 0.14 * Math.sin(Math.atan2(dy, dx) * 5 + 0.8);
        if (Math.hypot(dx, dy) > crag) continue;
        let c = dx < -0.25 ? 12 : dx > 0.35 || dy > 0.45 ? 10 : 11;
        if (dx < -0.6 && dy < 0.2) c = 6;
        if ((x + y) % 7 === 0 && c === 11) c = 12;
        px(x, y + axShift, c);
      }
    }
    // Cold mist flakes falling from ice axe!
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 28) {
        const fx = 11 + k * 5 + Math.round(Math.sin(life * 0.4 + k) * 2);
        const fy = 28 + Math.round((life / 28) * 16);
        px(fx, fy, life < 16 ? 6 : 12);
      }
    }

    // Thick legs & fur boots
    seg(29, 49, 26, 62, 4.4, (dx) => dx < -1 ? 4 : dx > 1.5 ? 2 : 3);
    seg(43, 49, 46, 62, 4.4, (dx) => dx < -1 ? 3 : 2);
    // Fur boots
    seg(23, 59, 31, 63, 3.6, (dx, dy) => dy < -1 ? 9 : dy > 1.5 ? 7 : 8);
    seg(42, 59, 50, 63, 3.6, (dx, dy) => dy < -1 ? 8 : 7);

    // Shaggy fur loincloth & heavy belt
    for (let y = 41; y <= 52; y++) {
      const w = 13 + (y - 41) * 0.25;
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        if (y > 49 && (x % 4 === 0)) continue; // jagged fur hem
        px(x, y, y < 43 ? 7 : (x % 3 === 0 ? 7 : (x < 37 ? 9 : 8)));
      }
    }

    // Huge muscular pale-blue torso breathing heavily!
    const ty = heave;
    for (let y = 23; y <= 41; y++) {
      const k = (y - 23) / 18;
      const w = 14 - k * 2.2;
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        const u = (x - 36) / w;
        let c = u < -0.25 ? 4 : u > 0.35 ? 2 : 3;
        if (y === 33 && Math.abs(x - 36) < 9) c = 2; // pec line
        px(x, y + ty, c);
      }
    }
    // Fur shoulder wrap on right shoulder
    seg(43, 25 + ty, 52, 29 + ty, 5.2, (dx, dy) => dy < -1.5 ? 9 : 8);

    // Right foreground arm resting across hip/fist
    seg(49, 28 + ty, 54, 41 + ty, 4.3, (dx) => dx < -1 ? 4 : 2);
    seg(53, 41 + ty, 56, 46 + ty, 4.2, (dx, dy) => dy < -1 ? 4 : 3);

    // Left muscular arm raised holding axe shaft!
    seg(22, 26 + ty, 19, 36 + ty, 4.6, (dx) => dx < -1 ? 4 : 3);
    seg(19, 36 + ty, 28, 30 + ty, 4.1, (dx, dy) => dy < 0 ? 4 : 2);

    // Stern giant head facing right with long frozen white beard!
    seg(36, 16 + ty, 40, 18 + ty, 6.2, (dx, dy) => dy < -2 ? 4 : dx > 2 ? 2 : 3);
    // Frosted brows & glowing cyan eyes
    for (let x = 35; x <= 44; x++) px(x, 14 + ty, 5);
    px(38, 16 + ty, 1); px(39, 16 + ty, 1); px(40, 16 + ty, 12); px(40, 15 + ty, 1);
    px(42, 16 + ty, 1); px(43, 16 + ty, 1); px(44, 16 + ty, 12); px(43, 15 + ty, 1);
    // Long frozen icicle-tipped white beard cascading down chest
    for (let y = 19; y <= 38; y++) {
      const k = (y - 19) / 19;
      const hw = (1 - k * 0.72) * 7.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const edge = Math.abs(dx) > hw - 1.0 && k > 0.1;
        const strand = ((dx + 10) % 3 === 0);
        let c = edge ? 2 : dx < -1 ? 6 : dx > 2 ? 4 : 5;
        if (strand && k > 0.3 && !edge) c = 11;
        if (k > 0.85 && !edge) c = 6;
        px(39 + dx, y + ty, c);
      }
    }

    flush();
    return canvas;
  };
})();
return frostgiant_16bit;
},
function(){
const goblinking_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 16, 26],      // 1 outline
    [42, 74, 28],      // 2 goblin green shadow
    [76, 128, 42],     // 3 goblin green mid
    [122, 180, 62],    // 4 goblin green light
    [172, 218, 102],   // 5 goblin highlight
    [114, 16, 28],     // 6 tattered cape dark red
    [186, 30, 42],     // 7 cape crimson mid
    [234, 66, 62],     // 8 cape bright red
    [150, 96, 18],     // 9 crown gold dark
    [244, 194, 46],    // 10 crown gold bright
    [255, 244, 152],   // 11 crown highlight
    [82, 48, 28],      // 12 club wood dark
    [136, 86, 48],     // 13 club wood mid
    [184, 130, 76],    // 14 club wood light
    [158, 168, 192],   // 15 iron spikes
    [255, 224, 58],    // 16 wicked yellow eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, r, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bellyBob = Math.round(Math.sin(ph * 2) * 1.8);
    const capeWave = Math.sin(ph * 2 - 0.7) * 3.0;
    grid.fill(0);

    // Tattered royal red cape fluttering boldly behind king!
    for (let y = 27; y <= 60; y++) {
      const k = (y - 27) / 33;
      const sway = capeWave * k * k;
      const xL = 29 - k * 17 + sway;
      const xR = 39 - k * 4 + sway * 0.4;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        // tattered notch cuts at hem
        if (y > 54 && (x % 5 === 0 || x % 5 === 1)) continue;
        const rel = (x - xL) / Math.max(1, xR - xL);
        let c = rel < 0.28 ? 8 : rel < 0.68 ? 7 : 6;
        if (y > 52 && (x % 4 === 2)) c = 6;
        px(x, y, c);
      }
    }

    // Thick spiked club resting over shoulder behind head!
    const clubY = Math.round(bellyBob * 0.5);
    seg(12, 13 + clubY, 33, 35 + clubY, 4.2, (dx, dy, r, k) => {
      const cr = 0.65 + (1 - k) * 0.4;
      if (Math.hypot(dx, dy) > r * cr) return 0;
      return dy < -1 ? 14 : dy > 1.8 ? 12 : 13;
    });
    // Iron spikes protruding from heavy club head
    const spikes = [[11, 10], [16, 8], [8, 17], [19, 14], [13, 21]];
    for (const [sx, sy] of spikes) {
      px(sx, sy + clubY, 15); px(sx + 1, sy + clubY, 11);
    }

    // Short sturdy goblin legs
    seg(32, 53, 31, 61, 3.6, (dx) => dx < 0 ? 3 : 2);
    seg(43, 53, 45, 61, 3.6, (dx) => dx < 0 ? 3 : 2);
    // Wide barefoot toes facing right
    seg(30, 62, 36, 63, 2.3, (dx, dy) => dy < 0 ? 4 : 2);
    seg(43, 62, 50, 63, 2.3, (dx, dy) => dy < 0 ? 4 : 2);

    // Big proud pot-belly torso leaning slightly back!
    const by = bellyBob;
    seg(37, 45 + by, 43, 47 + by, 10.6, (dx, dy) => {
      if (dy < -5 && dx < 2) return 4;
      if (dy > 4.5 || dx < -6) return 2;
      return 3;
    });
    // Royal rope/leather belt & gold buckle
    for (let x = 28; x <= 51; x++) {
      px(x, 51 + Math.round(by * 0.5), 12);
      px(x, 52 + Math.round(by * 0.5), 12);
    }
    for (let x = 42; x <= 46; x++) {
      px(x, 50 + Math.round(by * 0.5), 10);
      px(x, 51 + Math.round(by * 0.5), 11);
      px(x, 52 + Math.round(by * 0.5), 9);
    }
    // Red sash & upper chest
    seg(35, 32 + by, 39, 34 + by, 9.2, (dx, dy) => dy < -3 ? 4 : dx < -4 ? 2 : 3);
    // Foreground left arm raised gripping club handle
    seg(29, 33 + by, 26, 26 + clubY, 3.6, (dx) => dx < 0 ? 4 : 2);
    // Right arm proudly on hip
    seg(46, 36 + by, 54, 44 + by, 3.4, (dx) => dx < 0 ? 4 : 2);
    seg(54, 44 + by, 49, 49 + by, 3.1, (dx, dy) => dy < 0 ? 4 : 2);

    // Big cheeky goblin king head with pointed ears & long hooked nose!
    const hx = 39, hy = 23 + by;
    // Long jagged ears sticking out sideways
    seg(hx - 6, hy, hx - 16, hy - 3, 2.2, (dx, dy) => dy < 0 ? 4 : 2);
    seg(hx + 6, hy, hx + 12, hy - 2, 1.8, 3);
    // Cranium
    seg(hx, hy, hx + 3, hy + 1, 7.6, (dx, dy) => dy < -3 ? 5 : dy < 0 ? 4 : dy > 4 ? 2 : 3);
    // Long hooked nose facing right
    seg(hx + 5, hy + 1, hx + 12, hy + 3, 2.2, (dx, dy) => dy < 0 ? 5 : 3);
    // Grinning mouth & tusk
    for (let x = hx + 2; x <= hx + 8; x++) px(x, hy + 5, 1);
    px(hx + 4, hy + 4, 11); px(hx + 7, hy + 4, 11); // sharp white tusks
    // Wicked yellow eyes
    px(hx + 2, hy - 1, 1); px(hx + 3, hy - 1, 16);
    px(hx + 6, hy - 1, 1); px(hx + 7, hy - 1, 16);

    // Small ornate golden king crown tilted jauntily on head!
    const cy = hy - 8;
    for (let x = hx - 5; x <= hx + 4; x++) {
      px(x, cy, 10); px(x, cy + 1, 9);
    }
    // 3 crown points with tiny ruby gem
    px(hx - 5, cy - 2, 10); px(hx - 5, cy - 1, 11);
    px(hx, cy - 3, 11); px(hx, cy - 2, 10); px(hx, cy - 1, 10);
    px(hx + 4, cy - 2, 10); px(hx + 4, cy - 1, 9);
    px(hx, cy, 8); // little ruby center

    flush();
    return canvas;
  };
})();
return goblinking_16bit;
},
function(){
const frostbrand_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 26, 52],      // 1 cold navy outline
    [32, 74, 138],     // 2 ice blade deep blue
    [58, 138, 214],    // 3 ice crystal mid
    [114, 198, 248],   // 4 clear cyan blade
    [182, 236, 255],   // 5 frost pale edge
    [240, 252, 255],   // 6 bright sheen
    [255, 255, 255],   // 7 pure sparkle white
    [76, 86, 114],     // 8 silver shadow
    [146, 158, 188],   // 9 silver mid
    [214, 224, 242],   // 10 silver bright
    [24, 48, 102],     // 11 grip deep blue
    [54, 96, 174],     // 12 grip wrap mid
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweep = -10 + ((t / N) * 52);
    grid.fill(0);

    // Upper-right diagonal legendary ice sword (angle ~45 deg)
    const ox = 36, oy = 36;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Crystal diamond pommel at bottom-left
    for (let u = -34; u <= -26; u += 0.5) {
      const hw = u < -30 ? (u + 34) * 1.15 : (-26 - u) * 1.15;
      for (let v = -hw; v <= hw; v += 0.5) {
        plotL(u, v, v < 0 ? 5 : (u < -30 ? 4 : 9));
      }
    }
    plotL(-30, -1, 7);

    // Wrapped deep-blue & silver hilt grip
    for (let u = -26; u <= -12; u += 0.5) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        const ring = (Math.floor(u + 40) % 3 === 0);
        plotL(u, v, ring ? 10 : (v < 0 ? 12 : 11));
      }
    }

    // Translucent cyan faceted crystal blade!
    for (let u = -10; u <= 33; u += 0.5) {
      let hw = u < 21 ? 4.4 : Math.max(0, (33 - u) * 0.37);
      if (u > 6 && u < 11) hw += 0.4; // subtle faceted flare
      for (let v = -hw; v <= hw; v += 0.5) {
        const av = Math.abs(v);
        let c;
        if (av > hw - 1.1) c = v < 0 ? 6 : 2;
        else if (v < 0) c = av < 1.0 ? 5 : 4;
        else c = av < 1.0 ? 4 : 3;
        // Faceted ice chevron stripes
        if (u > -4 && u < 22 && Math.abs((u - Math.abs(v) * 1.2) % 8) < 0.8 && v < 0.5) c = 5;
        // Sweeping white reflection sliding hilt -> tip!
        const ds = Math.abs(u - sweep);
        if (ds < 2.2) c = v < 0.5 ? 7 : 6;
        else if (ds < 3.5 && v < 0) c = 5;
        plotL(u, v, c);
      }
    }

    // Ornate silver snowflake crossguard!
    for (let v = -11; v <= 11; v += 0.5) {
      const av = Math.abs(v);
      const thick = av < 4 ? 2.8 : 1.7;
      for (let du = -thick; du <= thick; du += 0.5) {
        plotL(-11 + du, v, du > 0.8 ? 10 : du < -0.9 ? 8 : 9);
      }
    }
    // Snowflake star spikes radiating around guard hub
    for (const s of [-1, 1]) {
      for (let k = 2; k <= 8; k += 0.5) {
        plotL(-11 + k * 0.75, s * (k * 0.75), k > 6 ? 7 : 10);
        plotL(-11 - k * 0.65, s * (k * 0.65), 8);
      }
      // Small side crystal prongs
      plotL(-11, s * 11.5, 7);
      plotL(-9, s * 10, 6);
      plotL(-13, s * 10, 9);
    }
    // Glowing frost core jewel at guard center
    for (let du = -2; du <= 2; du++) {
      for (let dv = -2; dv <= 2; dv++) {
        if (Math.abs(du) + Math.abs(dv) <= 2) plotL(-11 + du, dv, du + dv < 0 ? 7 : 4);
      }
    }

    // Floating faint cold mist motes rising along blade!
    for (let k = 0; k < 4; k++) {
      const life = (t + k * 12) % 48;
      const u = -2 + k * 9 + (life / 48) * 6;
      const side = (k % 2 === 0 ? -1 : 1);
      const v = side * (6.5 + Math.sin(ph * 2 + k) * 2.5 + (life / 48) * 2);
      const bright = life < 20;
      plotL(u, v, bright ? 7 : 5);
      if (life < 12) { plotL(u - 1, v, 5); plotL(u + 1, v, 5); }
    }

    flush();
    return canvas;
  };
})();
return frostbrand_16bit;
},
function(){
const flamebrand_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 14, 18],      // 1 deep ember outline
    [94, 22, 20],      // 2 dark lava steel
    [172, 34, 20],     // 3 red-hot blade rim
    [238, 92, 22],     // 4 fiery orange lava
    [255, 178, 36],    // 5 molten gold-yellow
    [255, 240, 146],   // 6 white-yellow core
    [255, 255, 242],   // 7 pure spark white
    [136, 82, 18],     // 8 gold guard shadow
    [224, 162, 34],    // 9 gold guard mid
    [255, 224, 96],    // 10 gold guard bright
    [66, 26, 26],      // 11 dark hilt grip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    const ox = 36, oy = 36;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Flame wisps flickering off blade edges!
    for (let k = 0; k < 5; k++) {
      const bu = -2 + k * 6.5;
      const side = (k % 2 === 0 ? -1 : 1);
      const flick = Math.sin(ph * 4 + k * 1.9) * 2.0 + 3.2;
      for (let s = 0; s <= Math.ceil(flick); s++) {
        const du = s * 0.8;
        const dv = side * (4.4 + s * 0.75 + Math.sin(ph * 6 + k + s) * 0.7);
        plotL(bu + du, dv, s === 0 ? 5 : s < flick * 0.6 ? 4 : 3);
      }
    }

    // Two rising fire sparks near tip!
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 28) {
        const su = 26 + (life / 28) * 11;
        const sv = (k === 0 ? -1 : 1) * (3.0 + Math.sin(life * 0.5) * 2.5);
        plotL(su, sv, life < 12 ? 7 : 5);
        if (life < 16) plotL(su - 1, sv, 4);
      }
    }

    // Gold ember pommel
    for (let u = -34; u <= -26; u += 0.5) {
      const hw = u < -30 ? (u + 34) * 1.15 : (-26 - u) * 1.15;
      for (let v = -hw; v <= hw; v += 0.5) {
        plotL(u, v, v < 0 ? 10 : 8);
      }
    }
    plotL(-30, 0, 5);

    // Dark crimson wrapped grip
    for (let u = -26; u <= -12; u += 0.5) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        const wrap = (Math.floor(u + 40) % 3 === 0);
        plotL(u, v, wrap ? 9 : (v < 0 ? 3 : 11));
      }
    }

    // Red-hot lava-patterned greatsword blade!
    for (let u = -10; u <= 33; u += 0.5) {
      const hw = u < 21 ? 4.6 : Math.max(0, (33 - u) * 0.39);
      for (let v = -hw; v <= hw; v += 0.5) {
        const av = Math.abs(v);
        const vein = Math.sin(u * 0.65 - ph * 4) * 1.2 + Math.cos(v * 1.3 + u * 0.3);
        let c;
        if (av > hw - 1.1) c = v < 0 ? 5 : 2;
        else if (av < 1.15 || vein > 1.25) c = (Math.sin(ph * 4 + u * 0.4) > 0.2 && av < 0.8) ? 6 : 5;
        else if (vein > 0.1) c = 4;
        else c = 3;
        plotL(u, v, c);
      }
    }

    // Golden flame-shaped sweeping crossguard!
    for (let v = -12; v <= 12; v += 0.5) {
      const av = Math.abs(v);
      const wing = av < 4 ? 3.2 : 2.0;
      const sweepU = av > 3 ? (av - 3) * 0.55 : 0;
      for (let du = -wing; du <= wing; du += 0.5) {
        const c = du > 0.9 ? 10 : du < -1.0 ? 8 : 9;
        plotL(-11 + sweepU + du, v, c);
      }
    }
    // Flame guard glowing ruby heart
    for (let du = -2; du <= 2; du++) {
      for (let dv = -2; dv <= 2; dv++) {
        if (Math.abs(du) + Math.abs(dv) <= 2) plotL(-11 + du, dv, du + dv < 0 ? 6 : 4);
      }
    }

    flush();
    return canvas;
  };
})();
return flamebrand_16bit;
},
function(){
const thunderblade_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 20, 42],      // 1 storm navy outline
    [48, 62, 108],     // 2 blue-silver shadow
    [96, 122, 184],    // 3 blue-silver mid
    [168, 198, 240],   // 4 blue-silver bright
    [232, 244, 255],   // 5 cold steel glint
    [142, 92, 18],     // 6 wing gold shadow
    [224, 168, 36],    // 7 wing gold mid
    [255, 224, 82],    // 8 golden lightning yellow
    [255, 248, 164],   // 9 electric bright
    [255, 255, 255],   // 10 pure white flash
    [32, 42, 82],      // 11 dark hilt grip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tipFlash = (t >= 20 && t <= 26);
    const sparkU = -8 + ((t * 2.1) % 44);
    grid.fill(0);

    const ox = 36, oy = 36;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Gold pommel
    for (let u = -34; u <= -26; u += 0.5) {
      const hw = u < -30 ? (u + 34) * 1.1 : (-26 - u) * 1.1;
      for (let v = -hw; v <= hw; v += 0.5) plotL(u, v, v < 0 ? 8 : 6);
    }
    // Navy wrapped hilt
    for (let u = -26; u <= -12; u += 0.5) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        plotL(u, v, (Math.floor(u + 40) % 3 === 0) ? 7 : 11);
      }
    }

    // Jagged lightning-shaped blue-silver blade!
    for (let u = -10; u <= 33; u += 0.5) {
      const zig = u < 24 ? Math.sin((u + 8) * 0.58) * 2.7 : Math.sin(32 * 0.58) * 2.7 * (1 - (u - 24) / 9);
      const hw = u < 21 ? 3.8 : Math.max(0, (33 - u) * 0.34);
      for (let dv = -hw; dv <= hw; dv += 0.5) {
        const v = zig + dv;
        const av = Math.abs(dv);
        let c;
        if (av > hw - 1.0) c = dv < 0 ? 5 : 2;
        else if (av < 0.9) c = tipFlash ? 10 : 4;
        else c = dv < 0 ? 4 : 3;
        if (tipFlash && u > 22) c = av < 1.8 ? 10 : 9;
        plotL(u, v, c);
      }
    }

    // Golden winged crossguard!
    for (const s of [-1, 1]) {
      for (let w = 0; w <= 13; w += 0.5) {
        const uBase = -11 + w * 0.42;
        const thick = w < 5 ? 3.0 : w < 9 ? 2.4 : 1.5;
        for (let du = -thick; du <= thick; du += 0.5) {
          const feather = (Math.floor(w) % 4 === 0 && du < -0.5);
          plotL(uBase + du, s * w, feather ? 6 : (du > 0.8 ? 9 : 7));
        }
      }
    }
    // Electric yellow orb in guard center
    for (let du = -2.2; du <= 2.2; du += 0.5) {
      for (let dv = -2.2; dv <= 2.2; dv += 0.5) {
        if (du * du + dv * dv <= 4.8) plotL(-11 + du, dv, du < 0 && dv < 0 ? 10 : 8);
      }
    }

    // Thin yellow crackling electric sparks racing along blade!
    for (let s = 0; s <= 12; s++) {
      const u = sparkU - 6 + s;
      if (u < -7 || u > 31) continue;
      const side = ((s + Math.floor(t / 2)) % 2 === 0 ? -1 : 1);
      const zig = Math.sin((u + 8) * 0.58) * 2.7;
      const v = zig + side * (4.0 + ((s * 7 + t) % 3));
      plotL(u, v, s % 3 === 0 ? 10 : 8);
    }

    // Sharp white flash star at tip!
    if (tipFlash) {
      const rad = (t === 23) ? 6 : 4;
      for (let d = -rad; d <= rad; d++) {
        plotL(31 + d, 0, Math.abs(d) <= 1 ? 10 : 9);
        plotL(31, d, Math.abs(d) <= 1 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return thunderblade_16bit;
},
function(){
const twinblade_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 30],      // 1 outline
    [66, 72, 96],      // 2 silver deep shadow
    [122, 132, 166],   // 3 silver mid
    [186, 196, 224],   // 4 silver bright
    [238, 244, 255],   // 5 steel sheen
    [255, 255, 255],   // 6 pure glint flash
    [98, 20, 32],      // 7 red leather dark
    [176, 36, 52],     // 8 red leather mid
    [228, 78, 84],     // 9 red leather highlight
    [146, 98, 24],     // 10 brass collar dark
    [238, 188, 62],    // 11 brass collar bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = 0.78 + Math.sin(ph * 2) * 0.08; // pivoting slightly back and forth
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = 37, oy = 37;
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }
    const sweepRight = (t < 24) ? 10 + (t / 24) * 23 : -99;
    const sweepLeft = (t >= 24) ? -10 - ((t - 24) / 24) * 23 : 99;
    grid.fill(0);

    // Opposite-curving silver twin blades extending from central grip!
    for (const sgn of [-1, 1]) {
      for (let k = 8; k <= 32; k += 0.5) {
        const u = sgn * k;
        const frac = (k - 8) / 24;
        // graceful crescent saber curve opposite directions
        const curve = sgn * (frac * frac * 8.2);
        const hw = frac < 0.55 ? 3.8 + frac * 1.3 : Math.max(0, (1 - frac) * 10.0);
        for (let dv = -hw; dv <= hw; dv += 0.5) {
          const v = curve + dv;
          const av = Math.abs(dv);
          let c;
          if (av > hw - 1.1) c = dv * sgn < 0 ? 5 : 2;
          else if (av < 0.8) c = 2; // sharp ridge seam
          else c = dv * sgn < 0 ? 4 : 3;
          // Alternating white specular sweep!
          const sw = sgn > 0 ? sweepRight : sweepLeft;
          if (Math.abs(u - sw) < 2.2) c = dv * sgn < 0.8 ? 6 : 5;
          plotL(u, v, c);
        }
      }
      // Brass collar guards at both ends of red leather handle
      for (let du = -1.8; du <= 1.8; du += 0.5) {
        for (let v = -4.2; v <= 4.2; v += 0.5) {
          plotL(sgn * 8.5 + du, v, v < 0 ? 11 : 10);
        }
      }
    }

    // Central red leather wrapped grip
    for (let u = -7; u <= 7; u += 0.5) {
      for (let v = -2.6; v <= 2.6; v += 0.5) {
        const rib = (Math.floor(u + 20) % 3 === 0);
        plotL(u, v, rib ? 7 : (v < -0.5 ? 9 : 8));
      }
    }
    // Tiny brass center ring
    for (let v = -3.0; v <= 3.0; v += 0.5) plotL(0, v, v < 0 ? 11 : 10);

    flush();
    return canvas;
  };
})();
return twinblade_16bit;
},
function(){
const whipsword_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 30],      // 1 outline
    [66, 72, 98],      // 2 silver shadow
    [126, 136, 170],   // 3 silver mid
    [194, 204, 232],   // 4 silver bright
    [248, 250, 255],   // 5 bright steel edge
    [130, 82, 18],     // 6 gold shadow
    [214, 158, 36],    // 7 gold mid
    [252, 222, 92],    // 8 gold bright
    [68, 26, 36],      // 9 grip dark leather
    [128, 44, 54],     // 10 grip mid red-brown
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      px(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, c);
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Whip wave expands outward & snaps crisply back straight!
    let flex = 0;
    if (t >= 6 && t < 32) {
      flex = Math.sin(((t - 6) / 26) * Math.PI);
    }
    const wavePh = ((t - 6) / 26) * Math.PI * 2;
    grid.fill(0);

    const ox = 36, oy = 37;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
    function toScreen(u, v) {
      return [ox + u * sa + v * ca, oy - u * ca + v * sa];
    }
    function plotL(u, v, c) {
      const [sx, sy] = toScreen(u, v);
      px(sx, sy, c);
    }

    // Pommel & leather grip
    for (let u = -33; u <= -26; u += 0.5) {
      const hw = u < -29.5 ? (u + 33) : (-26 - u);
      for (let v = -hw; v <= hw; v += 0.5) plotL(u, v, v < 0 ? 8 : 6);
    }
    for (let u = -26; u <= -12; u += 0.5) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        plotL(u, v, (Math.floor(u + 40) % 3 === 0) ? 9 : 10);
      }
    }

    // Gold & silver mechanical guard
    for (let v = -9; v <= 9; v += 0.5) {
      for (let du = -2.2; du <= 2.2; du += 0.5) {
        plotL(-11 + du, v, du > 0.7 ? 8 : du < -0.8 ? 6 : 7);
      }
    }

    // Compute 7 articulated blade segments separating & undulating like a whip!
    const segCount = 7;
    let prevTip = toScreen(-8, 0);
    for (let s = 0; s < segCount; s++) {
      const flexAmt = s < 2 ? 0 : flex * ((s - 1) / (segCount - 2));
      const gap = flexAmt * 2.4;
      const uStart = -9 + s * 6.0 + (s > 1 ? gap * (s - 1) * 0.5 : 0);
      const vOff = Math.sin(wavePh - s * 0.85) * flexAmt * 8.5;
      const hwBase = s === segCount - 1 ? 3.2 : 4.2 - s * 0.16;

      // Golden chain link connecting separated segments!
      const [curBaseX, curBaseY] = toScreen(uStart, vOff);
      if (s > 0 && gap > 0.3) {
        seg(prevTip[0], prevTip[1], curBaseX, curBaseY, 7);
        seg(prevTip[0], prevTip[1] - 1, curBaseX, curBaseY - 1, 8);
      }

      const len = s === segCount - 1 ? 6.5 : 4.8;
      for (let du = 0; du <= len; du += 0.5) {
        const hw = s === segCount - 1 ? Math.max(0, (len - du) * 0.55) : hwBase;
        for (let dv = -hw; dv <= hw; dv += 0.5) {
          const av = Math.abs(dv);
          let c;
          if (du < 1.1 && s < segCount - 1) c = dv < 0 ? 8 : 6; // gold joint hinge
          else if (av > hw - 1.0) c = dv < 0 ? 5 : 2;
          else c = dv < 0 ? 4 : 3;
          plotL(uStart + du, vOff + dv, c);
        }
      }
      prevTip = toScreen(uStart + len, vOff);
    }

    flush();
    return canvas;
  };
})();
return whipsword_16bit;
}
]);
