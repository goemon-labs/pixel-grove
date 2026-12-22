window.pixelBatch("3381-hi",[
function(){
const utilitybelt_hi = (() => {
  // 冒険者の薬瓶ベルト  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1a0e12"), OUT_L = hex("#46281c");
  const LEATH = ["#32180c","#522b18","#764224","#9f5e32","#c6824c"].map(hex);
  const BRASS = ["#56360c","#8a5814","#ce9424","#fad04e","#fff4a2"].map(hex);
  const GLASS = ["#7a98b8","#a8c6e0","#dff0ff","#ffffff"].map(hex);
  const RED = ["#600c18","#981626","#e42e3e","#ff7e88","#ffd4d8"].map(hex);
  const BLUE = ["#0d2e72","#164aa8","#3090ee","#88d8ff","#e0f8ff"].map(hex);
  const CORK = ["#52341c","#885c36","#b8885c"].map(hex);

  const tag = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  function potion(px, py, ramp, glint) {
    // Cork stopper
    for (let dy = -16; dy <= -10; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const i = (py + dy) * S + px + dx;
        tag[i] = 4; col[i] = rampC(CORK, 0.52 - dx * 0.08, px + dx, py + dy, 0.2);
      }
    }
    // Glass neck + collar
    for (let dy = -11; dy <= -5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const i = (py + dy) * S + px + dx;
        tag[i] = 5; col[i] = Math.abs(dx) >= 3 ? GLASS[1] : GLASS[2];
      }
    }
    // Round glass bulb with liquid filling lower 65%!
    for (let dy = -6; dy <= 14; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.2, (dy - 3.5) / 10.6);
        if (d > 1.0) continue;
        const i = (py + dy) * S + px + dx;
        tag[i] = 6;
        if (d > 0.84) {
          col[i] = dy < 2 ? GLASS[2] : GLASS[0];
        } else if (dy > -1) {
          const lv = clamp(0.46 - dx * 0.03 - dy * 0.025 + (glint ? 0.16 : 0), 0, 1);
          col[i] = rampC(ramp, lv, px + dx, py + dy, 0.24);
        } else {
          col[i] = GLASS[1];
        }
      }
    }
    // Glossy glass highlight arc
    col[(py + 1) * S + px - 6] = GLASS[3]; col[(py + 2) * S + px - 7] = GLASS[3];
    col[(py + 3) * S + px - 7] = GLASS[3]; col[(py + 4) * S + px - 6] = GLASS[2];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 4)) * 3.0);
    const s1 = Math.round(Math.sin(ph * 4) * 2.5);
    const s2 = Math.round(Math.sin(ph * 4 + 0.8) * 2.5);
    const s3 = Math.round(Math.sin(ph * 4 + 1.6) * 2.5);
    const redGlint = (t % 24) < 8;
    const blueGlint = ((t + 12) % 24) < 8;
    tag.fill(0); col.fill(0); data.fill(0);

    // Thick arched brown leather belt strap curving gently front!
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 64;
      const cy = 62 - u * u * 11 + bounce;
      for (let dy = -12; dy <= 12; dy++) {
        const y = Math.round(cy + dy);
        if (y < 10 || y >= S - 10) continue;
        const i = y * S + x;
        tag[i] = 1;
        const stitch = (Math.abs(dy) === 8 && (x % 6 < 3));
        const edge = Math.abs(dy) >= 10;
        let v = stitch ? 0.88 : edge ? 0.18 : 0.56 - (dy / 12) * 0.24 - Math.abs(u) * 0.14;
        col[i] = rampC(LEATH, clamp(v, 0, 1), x, y, 0.26);
      }
    }

    // Ornate center brass belt buckle!
    const by = 62 + bounce;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const hollow = Math.abs(dx) < 9 && Math.abs(dy) < 9;
        if (hollow && Math.abs(dy) > 2) continue;
        const px = 82 + dx, py = by + dy;
        const i = py * S + px;
        tag[i] = 2;
        col[i] = rampC(BRASS, clamp(0.62 - dx * 0.015 - dy * 0.02, 0, 1), px, py, 0.24);
      }
    }

    // Stitched brown leather side tool pouch on right!
    for (let dy = 0; dy <= 34; dy++) {
      const hw = dy < 6 ? 18 : 19;
      for (let dx = -hw; dx <= hw; dx++) {
        if (dy > 26 && Math.abs(dx) > hw - (dy - 26) * 1.1) continue;
        const px = 122 + dx, py = 74 + bounce + dy;
        if (px < 10 || px >= S - 10 || py >= S - 10) continue;
        const i = py * S + px;
        tag[i] = 3;
        const flap = dy < 16;
        let v = flap ? 0.58 - (dy / 16) * 0.22 : 0.42 - (dy - 16) * 0.008;
        if (Math.abs(dx) > hw - 3 || dy === 16) v -= 0.18;
        col[i] = rampC(LEATH, clamp(v, 0, 1), px, py, 0.26);
      }
    }
    // Brass pouch clasp button
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) col[(88 + bounce + dy) * S + 122 + dx] = BRASS[dy < 0 ? 3 : 2];
      }
    }

    // Leather belt hanging loops + 3 cork-stoppered potion bottles swaying gently!
    for (const [bx, ramp, sw, gl] of [[40, RED, s1, redGlint], [64, BLUE, s2, blueGlint], [88, RED, s3, redGlint]]) {
      const lx = bx + Math.round(sw * 0.4);
      for (let dy = 0; dy <= 16; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const i = (72 + bounce + dy) * S + lx + dx;
          tag[i] = 1; col[i] = LEATH[dx < 0 ? 3 : 1];
        }
      }
      potion(bx + sw, 102 + bounce, ramp, gl);
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          data[i] = col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return utilitybelt_hi;
},
function(){
const shadowdagger_hi = (() => {
  // 影縫いの双短剣  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#120c1a"), OUT_L = hex("#322244");
  const IRON = ["#1f1c2e","#322d48","#4e486c","#7b76a0","#b8bee0","#ffffff"].map(hex);
  const RUNE = ["#461670","#8832cc","#d08cff","#f4d8ff"].map(hex);
  const HILT = ["#2a1220","#4e2236","#74364e"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const bladeInfo = new Uint8Array(S * S); // 1=dag1 u, 2=dag2

  function stampDagger(cx, cy, ang, curveDir, sweep, zBase, tId) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y < S - 12; y++) {
      for (let x = 12; x < S - 12; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * sa - dy * ca;
        const v = dx * ca + dy * sa;
        if (u < -56 || u > 66 || Math.abs(v) > 22) continue;
        const i = y * S + x;

        // Curved black-iron assassin blade (u = -10 .. +64)
        if (u >= -10 && u <= 64) {
          const k = (u + 10) / 74;
          const curve = curveDir * Math.pow(k, 1.9) * 12;
          const hw = 9.5 * Math.pow(clamp(1 - k, 0, 1), 0.62) + 0.8;
          const dv = v - curve;
          if (Math.abs(dv) <= hw) {
            const zz = zBase + 1.0 - Math.abs(dv) * 0.04;
            if (zz < dep[i]) continue;
            dep[i] = zz; tag[i] = tId;
            if (Math.abs(dv) < 1.5 && u > 0 && u < 44 && ((Math.floor(u) % 8) < 4)) {
              col[i] = RUNE[2];
            } else {
              let val = (dv * curveDir < 0 ? 0.56 : 0.24) + (Math.abs(dv) > hw - 1.8 ? 0.28 : 0);
              if (Math.abs(u - sweep) < 3.6) val = 1.0;
              col[i] = rampC(IRON, clamp(val, 0, 1), x, y, 0.26);
            }
          }
        }
        // Crossguard
        if (u >= -16 && u <= -8 && Math.abs(v) <= 18) {
          const zz = zBase + 1.6;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = tId + 1;
          col[i] = rampC(IRON, clamp(0.45 - v * 0.02, 0, 1), x, y, 0.24);
        }
        // Dark plum wrapped grip & pommel
        if (u >= -48 && u <= -15 && Math.abs(v) <= 4.8) {
          const zz = zBase + 0.8;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = tId + 2;
          const wrap = Math.abs(Math.sin(u * 0.55));
          col[i] = rampC(HILT, wrap < 0.2 ? 0.08 : 0.55 - v * 0.06, x, y, 0.24);
        }
        if (Math.hypot(u + 51, v) <= 6.2) {
          const zz = zBase + 1.2;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = tId + 1;
          col[i] = Math.hypot(u + 51, v) <= 2.8 ? RUNE[2] : IRON[2];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = t < 24 ? -8 + (t / 24) * 74 : -99;
    const sw2 = t >= 24 ? -8 + ((t - 24) / 24) * 74 : -99;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Crossed twin curved shadow daggers!
    stampDagger(82, 86, -0.78, -1, sw2, 1.0, 1);
    stampDagger(82, 86, 0.78, 1, sw1, 4.0, 10);

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    // Thin dark-purple shadow smoke wisps trailing off both dagger tips!
    for (const side of [-1, 1]) {
      const tx = 82 + side * 52, ty = 34;
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const sx = Math.round(tx + side * u * 8 + Math.sin(ph * 4 - u * 4 + side) * (1.8 + u * 3.8));
        const sy = Math.round(ty - u * 16);
        if (sx > 10 && sx < S - 10 && sy > 10 && sy < S - 10 && !data[sy * S + sx]) {
          data[sy * S + sx] = u < 0.45 ? RUNE[2] : RUNE[0];
          if (u < 0.65 && sx + 1 < S - 10 && !data[sy * S + sx + 1]) data[sy * S + sx + 1] = RUNE[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowdagger_hi;
},
function(){
const hourglassorb_hi = (() => {
  // 刻戻しの魔導砂時計  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1a1224"), OUT_L = hex("#4c3858");
  const GOLD = ["#5a360c","#8e5a14","#ce9422","#fad048","#fff4a2"].map(hex);
  const GLASS = ["#7a9ec2","#a8c8e8","#dff0ff","#ffffff"].map(hex);
  const VOID = hex("#260f42");
  const SAND = ["#4a1e78","#7e30c6","#c260fc","#f4c0ff","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.38 + nz * 0.32 - (y - cy) / (w + 1) * 0.26 + shade, 0, 1), x, y, 0.24);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph * 2) * 4.2);
    const swayX = Math.round(Math.cos(ph) * 2.0);
    const cx = 82 + swayX, cy = 82 + bobY;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Small ornate golden angel wings flanking the hourglass!
    for (const s of [-1, 1]) {
      seg(cx + s * 22, cy - 4, cx + s * 56, cy - 28, 7.5, 2.8, 1.8, 1, GOLD, 0.14);
      seg(cx + s * 22, cy + 4, cx + s * 52, cy - 8, 6.8, 2.4, 1.6, 1, GOLD, 0.08);
      seg(cx + s * 20, cy + 12, cx + s * 42, cy + 10, 5.5, 2.0, 1.4, 1, GOLD, 0.02);
    }

    // Hourglass glass bulbs + glowing violet interior!
    for (let dy = -38; dy <= 38; dy++) {
      const k = Math.abs(dy) / 38;
      const hw = 4.2 + Math.pow(k, 0.72) * 21.5;
      const y = cy + dy;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const x = cx + dx;
        const i = y * S + x;
        dep[i] = 2.8; tag[i] = 2;
        if (Math.abs(dx) > hw - 2.6) {
          col[i] = dx < 0 ? GLASS[2] : GLASS[0];
        } else if (dy > 14 && Math.abs(dx) < hw - 2.6) {
          // Star-sand pool at bottom bulb
          const mound = 16 + Math.abs(dx) * 0.25;
          if (dy > mound) col[i] = rampC(SAND, clamp(0.45 + (38 - dy) * 0.02 + Math.sin(dx * 0.7 + dy) * 0.14, 0, 1), x, y, 0.28);
          else col[i] = VOID;
        } else if (dy < -24 && Math.abs(dx) < hw - 3.6) {
          // Accumulating star-sand in upper bulb!
          col[i] = rampC(SAND, clamp(0.55 - (dy + 38) * 0.02, 0, 1), x, y, 0.26);
        } else {
          col[i] = VOID;
        }
        // Glass specular crescent strip on left curve
        if (Math.abs(dx + hw - 5.5) < 1.3 && Math.abs(dy) > 8 && Math.abs(dy) < 32) col[i] = GLASS[3];
      }
    }

    // Reverse-time flowing purple star-sand grains floating UP from bottom -> top!
    for (let k = 0; k < 12; k++) {
      const u = ((t + k * 4) % 48) / 48;
      const sy = Math.round(cy + 18 - u * 44);
      const sx = Math.round(cx + Math.sin(u * Math.PI * 3 + k) * (u < 0.45 && u > 0.25 ? 1.5 : 4.5));
      if (sy > cy - 34 && sy < cy + 34) {
        const i = sy * S + sx;
        col[i] = k % 3 === 0 ? SAND[4] : SAND[3];
        if (k % 2 === 0 && sx + 1 < S - 8) col[i + 1] = SAND[2];
      }
    }

    // Ornate golden top & bottom caps + slim corner pillars!
    seg(cx - 28, cy - 41, cx + 28, cy - 41, 5.8, 5.8, 4.0, 3, GOLD, 0.14);
    seg(cx - 28, cy + 41, cx + 28, cy + 41, 5.8, 5.8, 4.0, 3, GOLD, 0.02);
    seg(cx - 25, cy - 38, cx - 25, cy + 38, 2.2, 2.2, 3.6, 4, GOLD, 0.10);
    seg(cx + 25, cy - 38, cx + 25, cy + 38, 2.2, 2.2, 3.6, 4, GOLD, -0.06);
    // Tiny top finial jewel ring
    seg(cx, cy - 48, cx, cy - 46, 5.2, 5.2, 4.2, 5, GOLD, 0.20);
    col[(cy - 48) * S + cx] = SAND[3];

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.5) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.5) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.5) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.5);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hourglassorb_hi;
},
function(){
const lanternshield_hi = (() => {
  // ランタン仕込みの盾  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#16121c"), OUT_L = hex("#3a3c52");
  const IRON = ["#252a3a","#3f465e","#687290","#a4b0d0","#e2ecfc"].map(hex);
  const WOOD = ["#3d2010","#62381e","#92562e","#ba7844","#db9d64"].map(hex);
  const BRASS = ["#52340a","#865614","#c68e22","#f8cc48","#fff4a2"].map(hex);
  const GLOW = ["#8a200e","#c83814","#f87a1c","#ffc844","#fffac6"].map(hex);

  const base = new Uint32Array(S * S);
  const cx = 85, cy = 82, rx = 50, ry = 56;
  const isRim = new Uint8Array(S * S);

  // Build static 3/4 slightly right-facing oak round shield with steel rim & brass rivets
  for (let y = 20; y <= 144; y++) {
    for (let x = 22; x <= 142; x++) {
      const dFront = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const dBack = Math.hypot((x - (cx - 10)) / rx, (y - cy) / ry);
      const i = y * S + x;
      if (dFront <= 1.0) {
        if (dFront > 0.80) {
          isRim[i] = 1;
          const v = 0.54 - (x - cx) / rx * 0.20 - (y - cy) / ry * 0.28 + (dFront > 0.94 ? -0.18 : 0.14);
          base[i] = rampC(IRON, clamp(v, 0, 1), x, y, 0.26);
        } else {
          // Vertical oak planks with wood grain & warm bounce near center lantern
          const plank = Math.floor((x - 32) / 16);
          const seam = ((x - 32) % 16) < 1.5;
          const grain = Math.sin(y * 0.22 + plank * 2.5) * 0.08;
          const bounce = Math.max(0, 1 - dFront / 0.56) * 0.34;
          const v = seam ? 0.08 : 0.36 + grain + bounce - (x - cx) / 120 * 0.14;
          base[i] = rampC(WOOD, clamp(v, 0, 1), x, y, 0.28);
        }
      } else if (dBack <= 1.0 && x < cx) {
        isRim[i] = 1;
        base[i] = rampC(IRON, clamp(0.24 - (y - cy) / 90 * 0.18, 0, 1), x, y, 0.24);
      }
    }
  }
  // Iron rivets spaced around outer steel rim
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI * 2) / 8;
    const rx0 = Math.round(cx + Math.cos(a) * rx * 0.90);
    const ry0 = Math.round(cy + Math.sin(a) * ry * 0.90);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) base[(ry0 + dy) * S + rx0 + dx] = (dx < 0 && dy < 0) ? IRON[4] : IRON[1];
      }
    }
  }
  // Selective outline around shield perimeter
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) {
        out[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flicker = Math.sin(ph * 6) * 0.08 + Math.cos(ph * 4) * 0.06;
    const rimA = ph;

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (isRim[i] && c !== OUT_D && c !== OUT_L) {
        const x = i % S, y = (i / S) | 0;
        const a = Math.atan2(y - cy, x - cx);
        const da = Math.abs(Math.atan2(Math.sin(a - rimA), Math.cos(a - rimA)));
        if (da < 0.28) c = IRON[4];
      }
      data[i] = c;
    }

    // Embedded central brass-latticed warm glowing magic lantern aperture!
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx / 18.5, dy / 20.5);
        if (d > 1.08) continue;
        const px = cx + dx, py = cy + dy;
        const i = py * S + px;
        if (d > 0.96) { data[i] = OUT_D; continue; }
        const gridBar = Math.abs(dx) < 2.1 || Math.abs(dy) < 2.1;
        if (d > 0.78 || gridBar) {
          data[i] = rampC(BRASS, clamp(0.60 - dx * 0.015 - dy * 0.02 + flicker * 0.6, 0, 1), px, py, 0.22);
        } else {
          const glowV = clamp(0.96 - d * 0.85 + flicker - Math.abs(dy + 2) * 0.012, 0, 1);
          data[i] = rampC(GLOW, glowV, px, py, 0.28);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lanternshield_hi;
},
function(){
const dragonfangspear_hi = (() => {
  // 竜牙の螺旋槍  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.26) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0c14"), OUT_L = hex("#581c24");
  const CRIM = ["#4a0b14","#7e141e","#ba202a","#fc4a44","#ffb294"].map(hex);
  const GOLD = ["#5a360c","#8e5814","#d69e24","#fcde5c","#fff6a8"].map(hex);
  const FANG = ["#56607e","#7c86a6","#bcc6e2","#eef4ff","#ffffff"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82, invS = Math.SQRT1_2;
  const toUV = (x, y) => [(x - cx) * invS - (y - cy) * invS, (x - cx) * invS + (y - cy) * invS];

  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = toUV(x, y);
      // Long crimson & gold spirally wrapped spear shaft (u = -76 .. +20)
      if (u >= -76 && u <= 20 && Math.abs(v) <= 4.4) {
        const sp = Math.sin(u * 0.42 + v * 0.65);
        const i = y * S + x;
        dep[i] = 2.0; tag[i] = 1;
        col[i] = sp > 0.2 ? rampC(GOLD, clamp(0.64 - v * 0.08, 0, 1), x, y, 0.22) : rampC(CRIM, clamp(0.42 - v * 0.08, 0, 1), x, y, 0.22);
      }
      // Small ornate pointed buttcap ferrule at tail
      if (u >= -82 && u < -75 && Math.abs(v) <= (u + 82) * 0.65) {
        const i = y * S + x;
        dep[i] = 2.4; tag[i] = 2;
        col[i] = rampC(GOLD, clamp(0.68 - v * 0.08, 0, 1), x, y, 0.22);
      }
      // Swept gold & crimson collar wings holding fang spearhead (u = 8 .. 24)
      if (u >= 6 && u <= 24 && Math.abs(v) <= 18) {
        const av = Math.abs(v);
        const curve = 14 + Math.pow(av / 16, 1.4) * 9;
        if (Math.abs(u - curve) <= 4.6 - av * 0.14) {
          const i = y * S + x;
          dep[i] = 3.6; tag[i] = 3;
          col[i] = rampC(GOLD, clamp(0.64 - (v / 16) * 0.22, 0, 1), x, y, 0.24);
        }
      }
      // Huge curved razor-sharp silver-white dragon fang spearhead (u = 18 .. +82)
      if (u >= 18 && u <= 82) {
        const k = (u - 18) / 64;
        const curve = Math.pow(k, 1.6) * 5.2;
        const hw = 13.5 * Math.pow(clamp(1 - k, 0, 1), 0.72);
        const dv = v - curve;
        if (Math.abs(dv) <= hw && hw > 0.3) {
          const i = y * S + x;
          dep[i] = 3.0 - Math.abs(dv) * 0.04; tag[i] = 4;
          const groove = Math.abs(dv) < 2.2 && u < 68;
          col[i] = groove ? CRIM[1] : rampC(FANG, clamp((dv < 0 ? 0.70 : 0.38) + (Math.abs(dv) > hw - 1.6 ? 0.24 : 0), 0, 1), x, y, 0.24);
        }
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.5) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.5) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.5) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.5);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const manaU = 18 + (t / 30) * 58;
    const tipFlash = (t >= 26 && t <= 32);
    data.set(base);

    // Glowing red mana pulsing up the spearhead fuller groove!
    for (let u = 20; u <= 68; u++) {
      if (Math.abs(u - manaU) > 9) continue;
      const k = (u - 18) / 64;
      const v = Math.pow(k, 1.6) * 5.2;
      const px = Math.round(cx + u * invS + v * invS);
      const py = Math.round(cy - u * invS + v * invS);
      const c = Math.abs(u - manaU) < 3 ? CRIM[4] : CRIM[3];
      if (px > 8 && px < S - 8 && py > 8 && py < S - 8) {
        data[py * S + px] = c; data[py * S + px + 1] = c;
        data[(py + 1) * S + px] = CRIM[2];
      }
    }

    if (tipFlash) {
      const tx = Math.round(cx + 81 * invS + 5 * invS);
      const ty = Math.round(cy - 81 * invS + 5 * invS);
      const len = t === 29 ? 9 : 6;
      data[ty * S + tx] = PURE;
      for (let k = 1; k <= len; k++) {
        const c = k <= 4 ? PURE : CRIM[4];
        if (tx + k < S - 6) data[ty * S + tx + k] = c;
        if (tx - k > 6) data[ty * S + tx - k] = c;
        if (ty + k < S - 6) data[(ty + k) * S + tx] = c;
        if (ty - k > 6) data[(ty - k) * S + tx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfangspear_hi;
},
function(){
const shieldgauge_hi = (() => {
  // シールド耐久ゲージ  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#10162a"), OUT_L = hex("#36466c");
  const FRAME = ["#263252","#405078","#6c82b0","#b2c4e6","#e6f0ff"].map(hex);
  const TRACK = hex("#0f2246");
  const CYAN = ["#104488","#1a6ec4","#30a6ee","#76deff","#e2faff","#ffffff"].map(hex);

  const base = new Uint32Array(S * S);
  const fillMask = new Uint8Array(S * S);
  const badgeMask = new Uint8Array(S * S);

  // Horizontal chamfered silver-blue gauge bar (x=44..148, y=58..106)
  for (let y = 58; y <= 106; y++) {
    const dy = Math.abs(y - 82);
    const chamfer = dy > 16 ? dy - 16 : 0;
    for (let x = 42; x <= 148 - chamfer; x++) {
      const i = y * S + x;
      const rim = dy >= 18 || x >= 148 - chamfer - 6;
      if (rim) {
        const v = 0.62 - (y - 58) / 48 * 0.36 + (y < 64 ? 0.18 : 0);
        base[i] = rampC(FRAME, clamp(v, 0, 1), x, y, 0.22);
      } else {
        base[i] = TRACK;
        // 5 segmented glowing cyan hexagonal energy cells!
        const cxCell = ((x - 46) % 19);
        const hexCut = Math.max(0, Math.abs(dy) - 9) * 0.65;
        if (x >= 48 && x <= 140 && dy <= 14 && cxCell >= 2 + hexCut && cxCell <= 16 - hexCut) {
          fillMask[i] = 1;
          const cellV = 0.50 - (dy / 16) * 0.16 + ((cxCell < 5 || dy > 10) ? -0.14 : 0.14);
          base[i] = rampC(CYAN, clamp(cellV, 0, 1), x, y, 0.22);
        }
      }
    }
  }
  // Left embossed shield badge (center 38, 82)
  for (let y = 52; y <= 114; y++) {
    const k = (y - 52) / 62;
    const hw = k < 0.22 ? 22 + (k / 0.22) * 3 : k < 0.55 ? 25 : 25 * Math.pow(clamp(1 - (k - 0.55) / 0.45, 0, 1), 0.72);
    for (let x = Math.round(38 - hw); x <= Math.round(38 + hw); x++) {
      const ax = Math.abs(x - 38);
      if (ax > hw) continue;
      const i = y * S + x;
      badgeMask[i] = 1;
      const rim = ax > hw - 5.5 || y < 58 || y > 106;
      if (rim) base[i] = rampC(FRAME, clamp(0.68 - (x - 38) / 28 * 0.24 - (y - 82) / 36 * 0.22, 0, 1), x, y, 0.2);
      else {
        badgeMask[i] = 2;
        const cross = (ax <= 3 && y >= 68 && y <= 96) || (Math.abs(y - 80) <= 3 && ax <= 12);
        base[i] = cross ? CYAN[4] : rampC(CYAN, clamp(0.45 - (x - 38) / 24 * 0.16 - (y - 82) / 32 * 0.16, 0, 1), x, y, 0.2);
      }
    }
  }
  // Selective outline around bar + badge
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) {
        out[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweepX = 40 + (t / 32) * 116;
    const pulse = Math.sin(ph * 4) > 0.30;

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (fillMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const d = (x + (y - 82) * 0.55) - sweepX;
        if (Math.abs(d) < 8) c = Math.abs(d) < 3.2 ? CYAN[5] : CYAN[4];
      } else if (badgeMask[i] === 2 && pulse) {
        c = c === CYAN[4] ? CYAN[5] : c === CYAN[2] ? CYAN[3] : c;
      }
      data[i] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldgauge_hi;
},
function(){
const ultimategauge_hi = (() => {
  // 必殺技チャージゲージ  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#220e12"), OUT_L = hex("#5a3614");
  const GOLD = ["#4f2e0a","#7e4c10","#c2861e","#f8c63e","#fff29a","#fffff8"].map(hex);
  const TRACK = hex("#341618");
  const LIQ = ["#7e1410","#b82a16","#ea6016","#ffb224","#ffee92","#fffff8"].map(hex);

  const frameMask = new Uint8Array(S * S); // 1=gold frame/wings, 2=track interior
  const base = new Uint32Array(S * S);

  // Sweeping golden wings flanking left & right ends!
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const y0 = 68 + k * 10;
      const len = 22 - k * 4;
      for (let d = 0; d <= len; d++) {
        const px = 82 + s * (50 + d);
        const py = Math.round(y0 - d * 0.42 + (k === 2 ? 4 : 0));
        for (let dy = -3; dy <= 3; dy++) {
          const i = (py + dy) * S + px;
          frameMask[i] = 1;
          base[i] = rampC(GOLD, clamp(0.68 - dy * 0.08 - (d / len) * 0.14, 0, 1), px, py + dy, 0.2);
        }
      }
    }
  }
  // Ornate rectangular golden horizontal frame (x=30..134, y=62..102)
  for (let y = 62; y <= 102; y++) {
    for (let x = 30; x <= 134; x++) {
      const i = y * S + x;
      const rim = x < 38 || x > 126 || y < 70 || y > 94;
      if (rim) {
        frameMask[i] = 1;
        base[i] = rampC(GOLD, clamp(0.64 - (y - 62) / 40 * 0.32 + (y < 67 ? 0.18 : 0), 0, 1), x, y, 0.22);
      } else {
        frameMask[i] = 2;
        base[i] = TRACK;
      }
    }
  }
  // Top & bottom center diamond crown ornaments
  for (const cy of [62, 102]) {
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 8) {
          const i = (cy + dy) * S + 82 + dx;
          frameMask[i] = 1;
          base[i] = rampC(GOLD, clamp(0.76 - (dx + dy) * 0.03, 0, 1), 82 + dx, cy + dy, 0.2);
        }
      }
    }
  }

  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!frameMask[i] && (frameMask[i - 1] || frameMask[i + 1] || frameMask[i - S] || frameMask[i + S])) {
        out[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let fillFrac = 0.22, burst = false;
    if (t < 32) fillFrac = 0.22 + (t / 32) * 0.78;
    else if (t < 40) { fillFrac = 1.0; burst = true; }
    else fillFrac = 0.22;
    const flash = burst && (t >= 33 && t <= 36);
    const maxX = Math.round(38 + fillFrac * 88);

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (flash && frameMask[i] === 1) c = GOLD[5];
      else if (frameMask[i] === 2) {
        const x = i % S, y = (i / S) | 0;
        if (x <= maxX) {
          const u = (x - 38) / 88;
          const wave = Math.sin(y * 0.4 + t * 0.6) * 0.08;
          c = flash ? LIQ[5] : rampC(LIQ, clamp(0.28 + u * 0.62 - Math.abs(y - 82) * 0.015 + wave, 0, 1), x, y, 0.24);
        }
      }
      data[i] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ultimategauge_hi;
},
function(){
const minimapkey_hi = (() => {
  // ミニマップ鍵印  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.26) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0e16"), OUT_L = hex("#582818");
  const RED = ["#420e18","#761220","#c02230","#f44e52","#ffa298"].map(hex);
  const GOLD = ["#5a340a","#8e5a12","#ce9420","#fad048","#fff6a8"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function disc3(cx, cy, rx, ry, h, z, tId, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + h); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dTop = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const dBot = Math.hypot((x - cx) / rx, (y - (cy + h)) / ry);
        const i = y * S + x;
        if (dTop <= 1.0) {
          dep[i] = z + 0.8; tag[i] = tId;
          col[i] = rampC(ramp, clamp(0.68 - (x - cx) / rx * 0.20 - (y - cy) / ry * 0.16, 0, 1), x, y, 0.22);
        } else if (dBot <= 1.0 && y > cy) {
          dep[i] = z + 0.4; tag[i] = tId;
          col[i] = rampC(ramp, clamp(0.28 - (x - cx) / rx * 0.16, 0, 1), x, y, 0.22);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 10);
    const sparkle = (t >= 20 && t <= 28);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Glossy beveled crimson circular pedestal base!
    disc3(82, 120, 44, 15, 11, 1.0, 1, RED);
    // Dark inner recess ring + shadow under hovering key
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / (23 - bounce * 0.6), dy / (7.5 - bounce * 0.2));
        if (d <= 1.0) {
          const i = (120 + dy) * S + 82 + dx;
          col[i] = RED[0];
        }
      }
    }

    // Floating diagonal ornate golden skeleton key!
    const kx = 82, ky = 72 - bounce;
    const invS = Math.SQRT1_2;
    for (let y = 14; y < 126; y++) {
      for (let x = 20; x < 144; x++) {
        const dx = x - kx, dy = y - ky;
        const u = dx * invS - dy * invS;
        const v = dx * invS + dy * invS;
        const i = y * S + x;

        // Ornate circular bow ring (u = -26, v = 0)
        const dRing = Math.hypot(u + 26, v);
        if (dRing <= 20 && dRing >= 9.5) {
          dep[i] = 3.2; tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.64 - (v / 20) * 0.22 - ((dRing - 14.5) / 6) * 0.14, 0, 1), x, y, 0.22);
        }
        // Key shaft (u = -9 .. +46)
        if (u >= -9 && u <= 46 && Math.abs(v) <= 5.2) {
          dep[i] = 3.0; tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.62 - (v / 5.2) * 0.30, 0, 1), x, y, 0.22);
        }
        // Collar bead
        if (u >= -7 && u <= -2 && Math.abs(v) <= 8.2) {
          dep[i] = 3.4; tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.70 - (v / 8.2) * 0.24, 0, 1), x, y, 0.2);
        }
        // Two ornate key teeth pointing downward-right!
        if (((u >= 28 && u <= 35) || (u >= 39 && u <= 45)) && v >= 4 && v <= 18) {
          dep[i] = 3.0; tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.54 - (v - 4) * 0.025, 0, 1), x, y, 0.22);
        }
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) data[i] = col[i];
        else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) data[i] = y < 60 ? OUT_L : OUT_D;
      }
    }

    // Crisp white 4-point star sparkle on key teeth!
    if (sparkle) {
      const sx = Math.round(kx + 38 * invS + 10 * invS);
      const sy = Math.round(ky - 38 * invS + 10 * invS);
      const len = t === 24 ? 11 : 7;
      data[sy * S + sx] = PURE;
      for (let k = 1; k <= len; k++) {
        const c = k <= 4 ? PURE : GOLD[4];
        data[sy * S + sx + k] = c; data[sy * S + sx - k] = c;
        data[(sy + k) * S + sx] = c; data[(sy - k) * S + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapkey_hi;
},
function(){
const minimapstairs_hi = (() => {
  // ミニマップ階段印  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#101a30"), OUT_L = hex("#265288");
  const CYAN = ["#10447a","#186da8","#30a8e4","#7adeff","#dcfaff"].map(hex);
  const ABYSS = ["#0e162a","#16223e","#263860"].map(hex);
  const STEP = ["#687694","#8e9cb8","#cedaee","#f4f8ff","#ffffff"].map(hex);

  const base = new Uint32Array(S * S);
  const cx = 82, cy = 82, R = 60;

  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const i = y * S + x;
      if (d > R - 11) {
        const v = clamp(0.58 - (dx / R) * 0.22 - (dy / R) * 0.30 + (d > R - 3 ? -0.18 : 0.14), 0, 1);
        base[i] = rampC(CYAN, v, x, y, 0.24);
      } else {
        base[i] = rampC(ABYSS, clamp(0.35 - (dy / R) * 0.26, 0, 1), x, y, 0.24);
      }
    }
  }
  // Crisp inner ring seam
  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= R - 12 && d <= R - 10.6) base[y * S + x] = OUT_D;
    }
  }

  // Three bold white beveled stone stairs descending right-down inside circle!
  const steps = [[46, 98, 120, 114], [58, 82, 120, 98], [72, 66, 120, 82]];
  for (const [x1, y1, x2, y2] of steps) {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (Math.hypot(x - cx, y - cy) >= R - 12) continue;
        const top = y < y1 + 6;
        base[y * S + x] = top ? (y === y1 ? STEP[4] : STEP[3]) : (y > y2 - 2 ? STEP[0] : STEP[1]);
      }
    }
  }

  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 56 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 4)) * 9);
    data.set(base);

    // Bold pure-white downward bouncing arrow inside upper-left of circle!
    const ax = 66, ay = 52 + bounce;
    for (let dy = -12; dy <= 10; dy++) {
      const hw = dy < 0 ? 5.5 : Math.max(0, 12 - dy * 1.15);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = ax + dx, py = ay + dy;
        const i = py * S + px;
        data[i] = (Math.abs(dx) >= hw - 1.1 || dy === -12) ? OUT_D : STEP[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapstairs_hi;
},
function(){
const minimapsave_hi = (() => {
  // ミニマップ休息印  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#0e1c1c"), OUT_L = hex("#1d5a42");
  const GREEN = ["#0f482a","#166a3e","#2ab25c","#6ce886","#ceffd4"].map(hex);
  const BG = hex("#122e38");
  const DROP = ["#124682","#1860ac","#36aef0","#8ae4ff","#ffffff"].map(hex);

  const cx = 82, cy = 82, R = 64;
  const frameMask = new Uint8Array(S * S); // 1=green frame, 2=inner bg
  const base = new Uint32Array(S * S);

  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const md = Math.abs(x - cx) + Math.abs(y - cy);
      if (md > R) continue;
      const i = y * S + x;
      if (md > R - 13) {
        frameMask[i] = 1;
        base[i] = rampC(GREEN, clamp(0.55 - (x - cx) / R * 0.20 - (y - cy) / R * 0.30, 0, 1), x, y, 0.24);
      } else if (md > R - 15) {
        base[i] = OUT_D;
      } else {
        frameMask[i] = 2;
        base[i] = BG;
      }
    }
  }
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 60 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.35;
    const bounce = Math.round(Math.sin(ph * 2) * 4.5);
    const starBright = Math.sin(ph * 4) > 0.25;

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (pulse && frameMask[i] === 1) {
        c = c === GREEN[3] ? GREEN[4] : c === GREEN[2] ? GREEN[3] : c;
      }
      data[i] = c;
    }

    // Translucent cyan water droplet bobbing gently in center!
    const dy0 = 84 + bounce;
    for (let dy = -26; dy <= 22; dy++) {
      const hw = dy < -2 ? Math.max(0, 18 * Math.pow((dy + 26) / 24, 1.15)) : Math.sqrt(Math.max(0, 1 - ((dy - 2) / 20) * ((dy - 2) / 20))) * 19.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = cx + dx, py = dy0 + dy;
        const i = py * S + px;
        if (Math.abs(dx) >= hw - 1.2) { data[i] = OUT_D; continue; }
        const v = clamp(0.56 - (dx / 20) * 0.24 - (dy / 24) * 0.18 + (pulse ? 0.12 : 0), 0, 1);
        data[i] = rampC(DROP, v, px, py, 0.22);
      }
    }
    // Glossy white crescent highlight on droplet
    for (let k = 0; k < 6; k++) {
      const hx = cx - 8 + (k < 2 ? 1 : 0), hy = dy0 + 1 + k;
      data[hy * S + hx] = DROP[4]; data[hy * S + hx + 1] = DROP[4];
    }

    // Tiny cross-star beside droplet!
    const sx = cx + 19, sy = dy0 - 20;
    const len = starBright ? 6 : 3;
    data[sy * S + sx] = DROP[4];
    for (let k = 1; k <= len; k++) {
      const c = k <= 3 ? DROP[4] : DROP[3];
      data[sy * S + sx + k] = c; data[sy * S + sx - k] = c;
      data[(sy + k) * S + sx] = c; data[(sy - k) * S + sx] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapsave_hi;
}
]);
