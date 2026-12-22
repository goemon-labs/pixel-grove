window.pixelBatch("3541-mono",[
function(){
const rice_terraces_mono = (() => {
  // 水鏡の棚田　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const tiers = [
    { cx: 78, cy: 40, rx: 29, ry: 11.5, h: 13 },
    { cx: 78, cy: 55, rx: 42, ry: 14.8, h: 13 },
    { cx: 78, cy: 71, rx: 52, ry: 17.2, h: 13 },
    { cx: 78, cy: 88, rx: 60, ry: 19.2, h: 15 },
    { cx: 78, cy: 105, rx: 64, ry: 20.5, h: 16 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cShift = Math.sin(ph) * 10.5;
    g.fill(0);

    for (let k = tiers.length - 1; k >= 0; k--) {
      const tr = tiers[k];
      // Vertical terraced soil & grass wall under each oval paddy
      for (let dy = 1; dy <= tr.h; dy++) {
        for (let x = Math.round(tr.cx - tr.rx); x <= Math.round(tr.cx + tr.rx); x++) {
          const dx = (x - tr.cx) / tr.rx;
          const rimY = tr.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * tr.ry;
          const y = Math.round(rimY + dy);
          let val;
          if (dy === tr.h) val = 2;
          else if (dy < 6) val = dx < 0 ? bayer(x, y, 0.34) : bayer(x, y, 0.62);
          else val = dx < 0.05 ? bayer(x, y, 0.58) : (dx < 0.45 ? bayer(x, y, 0.78) : (((x + y) % 5 === 0) ? 1 : 2));
          plot(x, y, val);
        }
      }
      // Raised green levee rim + mirror water pool inside
      const y0 = Math.floor(tr.cy - tr.ry), y1 = Math.ceil(tr.cy + tr.ry);
      const x0 = Math.floor(tr.cx - tr.rx), x1 = Math.ceil(tr.cx + tr.rx);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x - tr.cx) / tr.rx, (y - tr.cy) / tr.ry);
          if (d > 1) continue;
          if (d > 0.94) { plot(x, y, 2); continue; }
          if (d > 0.83) { plot(x, y, y < tr.cy ? 1 : bayer(x, y, 0.36)); continue; }
          if (d > 0.78) { plot(x, y, 2); continue; }
          let val = d > 0.68 ? bayer(x, y, 0.62) : (x - tr.cx < 4 ? bayer(x, y, 0.14) : bayer(x, y, 0.32));
          // Moving cloud reflection patch
          const rc = Math.sin((x + cShift + k * 14) * 0.105);
          if (rc > 0.62 && y < tr.cy + 6) val = 1;
          // Swaying green rice seedling tufts in rows
          const sw = Math.sin(ph + k) > 0 ? 2 : 0;
          if (y > tr.cy - 4 && ((x + sw) % 10 === 0) && (y % 6 === 0)) {
            plot(x, y, 2); plot(x, y - 1, 2); plot(x + 1, y, 2);
            continue;
          }
          plot(x, y, val);
        }
      }
    }
    applyOutline(2);
    flush();
    return canvas;
  };
})();
return rice_terraces_mono;
},
function(){
const lava_plateau_mono = (() => {
  // 溶岩台地　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // Thick dark basalt plateau slab extruded down
    for (let y = 71; y <= 116; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = (x - 78) / 63.5;
        const bot = 99 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 18;
        if (y <= bot) {
          const facet = Math.sin(x * 0.25) > 0.35;
          plot(x, y, x < 68 ? (facet ? bayer(x, y, 0.72) : (((x + y) % 5 === 0) ? 1 : 2)) : (facet && ((x + y) % 4 === 0) ? 1 : 2));
        }
      }
    }

    // Top basalt plateau oval with three blazing magma rivers
    for (let y = 37; y <= 97; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = (x - 78) / 63.5, dy = (y - 67) / 29.5;
        const dd = dx * dx + dy * dy;
        if (dd > 1) continue;
        const sy = y / 2.1, sx = x / 2.1;
        const f1 = Math.abs(sx - (34 + Math.sin((sy - 18) * 0.25) * 7));
        const f2 = Math.abs(sx - (47 - (sy - 24) * 0.45 + Math.cos(sy * 0.3) * 3));
        const f3 = Math.abs(sx - (22 + (sy - 22) * 0.38));
        const flow = Math.sin(sy * 0.7 - ph * 3);
        let val = dd > 0.87 ? bayer(x, y, 0.56) : (((x + y * 2) % 11 === 0) ? 1 : bayer(x, y, 0.82));
        if (dd > 0.94) val = 2;
        if (f1 < 2.25 || (sy > 23 && f2 < 1.85) || (sy > 22 && f3 < 1.65)) {
          const minD = Math.min(f1, sy > 23 ? f2 : 9, sy > 22 ? f3 : 9);
          if (minD < 1.15 && flow > -0.25) val = 1;
          else if (minD < 1.6) val = bayer(x, y, 0.22);
          else val = bayer(x, y, 0.56);
        }
        plot(x, y, val);
      }
    }

    // Spillover magma stream cascading over front edge
    for (let y = 90; y <= 116; y++) {
      const mx = 78 + Math.round(Math.sin(y * 0.21) * 4.2);
      const pulse = ((y - t * 2 + 120) & 7) < 4;
      plot(mx - 3, y, 2);
      plot(mx - 2, y, bayer(mx - 2, y, 0.42));
      plot(mx - 1, y, 1);
      plot(mx, y, pulse ? 1 : bayer(mx, y, 0.2));
      plot(mx + 1, y, 1);
      plot(mx + 2, y, bayer(mx + 2, y, 0.45));
      plot(mx + 3, y, 2);
    }

    // Rising hot embers
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 34) {
        const sx = 46 + i * 23 + Math.round(Math.sin(life * 0.4) * 4.2);
        const sy = 76 - Math.floor(life * 0.95);
        plot(sx, sy, 1); plot(sx + 1, sy, 1);
        plot(sx, sy + 1, 1); plot(sx + 1, sy + 1, 1);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return lava_plateau_mono;
},
function(){
const glacier_crevasse_mono = (() => {
  // 氷河のクレバス　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    g.fill(0);

    for (let y = 34; y <= 122; y++) {
      const sy = y / 2.1;
      for (let x = 16; x <= 140; x++) {
        const sx = x / 2.1;
        const topOK = sy >= 17 + Math.abs(sx - 36) * 0.34;
        const botOK = sy <= 57 - Math.abs(sx - 37) * 0.28;
        const sideOK = sx >= 8 + Math.max(0, 26 - sy) * 0.45 && sx <= 66 - Math.max(0, 26 - sy) * 0.45;
        if (!topOK || !botOK || !sideOK) continue;
        const cliffY = 44 - Math.abs(sx - 37) * 0.22;
        const isCliff = sy > cliffY;
        const crackX = 35 + (sy - 30) * 0.55 + Math.sin(sy * 0.45) * 1.4;
        const cw = isCliff ? 3.5 : Math.max(1.2, 4.6 - Math.abs(sy - 30) * 0.14);
        const dist = Math.abs(sx - crackX);

        let val;
        if (Math.abs(sy - cliffY) < 0.7 && dist > cw) {
          val = 2;
        } else if (dist <= cw && sy >= 20 && sy <= 53) {
          const inner = dist / cw;
          if (inner < 0.36) val = pulse > 0.38 ? 1 : bayer(x, y, 0.22);
          else if (inner < 0.72) val = bayer(x, y, 0.58);
          else val = 2;
        } else if (!isCliff) {
          val = dist <= cw + 1.5 ? 1 : sx < 34 ? bayer(x, y, 0.04) : bayer(x, y, 0.18);
        } else {
          // Etched ice cliff vertical facets
          const rib = ((x % 7 === 0) ? 0.14 : 0);
          val = sx < 37 ? bayer(x, y, 0.36 + rib) : bayer(x, y, 0.68 + rib);
        }
        plot(x, y, val);
      }
    }

    // Crisp drifting frost wisps off the chasm rim
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 30) {
        const sx = 59 + i * 10 + Math.floor(life * 0.46);
        const sy = 65 - Math.floor(life * 0.42);
        plot(sx, sy, 1); plot(sx + 1, sy, 1); plot(sx + 2, sy, 1);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return glacier_crevasse_mono;
},
function(){
const sky_waterfall_isle_mono = (() => {
  // 滝落ちる浮遊岩島　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) plot(x, y, fn(x, y, dx, dy));
      }
    }
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 4.5);
    const ty = 44 + bob;
    g.fill(0);

    // Tapered craggy floating rock island underside cone
    for (let dy = 0; dy <= 52; dy++) {
      const w = Math.round(Math.pow(1 - dy / 54, 0.85) * 57 + Math.sin(dy * 0.31) * 3.8);
      for (let dx = -w; dx <= w; dx++) {
        const x = 78 + dx, y = ty + 6 + dy;
        let val;
        if (dx < -w * 0.28) val = bayer(x, y, 0.34);
        else if (dx < w * 0.35) val = bayer(x, y, 0.65);
        else val = (((x + y) % 6 === 0) ? 1 : 2);
        plot(x, y, val);
      }
    }

    // Tiny floating satellite rock pebbles flanking island
    ell(25, ty + 42 - Math.round(Math.sin(ph + 1) * 3.2), 4.6, 4.2, (x, y, dx, dy) => bayer(x, y, dy < 0 ? 0.35 : 0.82));
    ell(130, ty + 34 + Math.round(Math.sin(ph + 2) * 3.2), 4.2, 3.8, (x, y, dx, dy) => bayer(x, y, dy < 0 ? 0.35 : 0.82));

    // Lush overhanging mossy turf top
    ell(78, ty, 59, 13, (x, y, dx, dy) => {
      if (dy > 0.72) return 2;
      if (dy > 0.32) return bayer(x, y, 0.78);
      if (dy < -0.25 || dx < -0.25) return bayer(x, y, 0.14);
      return bayer(x, y, 0.38);
    });

    // Miniature canopy tree on left
    ell(48, ty - 12, 11.5, 9.5, (x, y, dx, dy) => {
      if (dx * dx + dy * dy > 0.78) return 2;
      return (-dx - dy > 0.3) ? 1 : bayer(x, y, 0.52);
    });

    // Spring pool feeding waterfall
    ell(88, ty - 2, 19, 6.8, (x, y, dx, dy) => {
      if (dx * dx + dy * dy > 0.82) return 2;
      return dy < 0 ? 1 : bayer(x, y, 0.25);
    });

    // Continuous cascading white waterfall plunging into void
    for (let y = ty; y <= 126 + bob; y++) {
      const v = (y - ty) / Math.max(1, 126 + bob - ty);
      const drop = (y - t * 3 + 180) & 7;
      const spread = v > 0.72 ? 2 : 0;
      for (let x = 92 - spread; x <= 97 + spread; x++) {
        plot(x, y, (x === 94 || x === 95 || drop < 5) ? 1 : bayer(x, y, 0.35));
      }
    }

    // Bubbling mist puffs at tail of waterfall
    const mf = (t % 12) < 6 ? 2 : 0;
    ell(94.5, 126 + bob, 9.5 + mf, 4.4, () => 1);
    ell(85, 124 + bob - mf, 4.0, 3.0, () => 1);
    ell(103, 122 + bob + mf, 3.5, 2.5, () => 1);

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return sky_waterfall_isle_mono;
},
function(){
const coral_atoll_ring_mono = (() => {
  // 環礁サンゴ島　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) plot(x, y, fn(x, y, dx, dy));
      }
    }
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const waveR = Math.sin(ph) * 0.05;
    g.fill(0);

    for (let y = 33; y <= 122; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = (x - 78) / 61, dy = (y - 78) / 38;
        const d = Math.hypot(dx, dy);
        if (d > 1.03) continue;
        let val;
        if (d > 0.94 + waveR) {
          // Animated outer white surf ring
          val = ((x + y) & 2) ? 1 : bayer(x, y, 0.72);
        } else if (d > 0.78) {
          // Outer coral reef shelf
          val = d < 0.81 ? 2 : bayer(x, y, d < 0.86 ? 0.52 : 0.72);
        } else {
          const isGap = x > 101 && y > 84 && y < 101 && d > 0.5;
          if (d > 0.56 && !isGap) {
            // Bright sandy atoll ring
            val = (d > 0.75 || d < 0.58) ? 2 : bayer(x, y, d < 0.68 ? 0.06 : 0.22);
          } else {
            // Shallow emerald lagoon with shimmering caustic ripples
            const spark = Math.sin(x * 0.21 + ph * 2) * Math.cos(y * 0.28 - ph);
            val = spark > 0.64 ? 1 : bayer(x, y, d > 0.44 ? 0.58 : 0.32);
          }
        }
        plot(x, y, val);
      }
    }

    // Small lush tropical foliage tufts on north sand bar
    ell(61, 52, 9.5, 5.2, (x, y, dx, dy) => (dx * dx + dy * dy > 0.72 || dy > 0.25) ? 2 : bayer(x, y, 0.52));
    ell(94, 50, 7.5, 4.2, (x, y, dx, dy) => (dx * dx + dy * dy > 0.72 || dy > 0.25) ? 2 : bayer(x, y, 0.52));

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return coral_atoll_ring_mono;
},
function(){
const ancient_step_ruins_mono = (() => {
  // 古代遺跡の大階段　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function rect(x, y, w, h, fn) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) plot(i, j, fn(i, j));
  }
  function lineW(x0, y0, x1, y1, w, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let k = 0; k < w; k++) plot(x0 + k, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // Grand 6-step stone staircase with broken side balustrades
    for (let s = 0; s < 6; s++) {
      const yTop = 40 + s * 12.6;
      const yt = Math.round(yTop);
      const hw = 29 + s * 5.2;
      const x0 = Math.round(78 - hw), x1 = Math.round(78 + hw);
      // Light tread + deep dark riser
      rect(x0, yt, x1 - x0, 8, (x, y) => (y === yt) ? 2 : bayer(x, y, s % 2 === 0 ? 0.16 : 0.08));
      rect(x0, yt + 8, x1 - x0, 6, (x, y) => (y === yt + 8) ? 2 : (((x + y) % 5 === 0) ? 1 : 2));
      // Stone cracks
      plot(x0 + 9 + s * 4, yt + 4, 2); plot(x0 + 10 + s * 4, yt + 5, 2);
      // Moss patches
      if (s % 2 === 0) rect(x0 + 2, yt + 1, 11, 4, (x, y) => bayer(x, y, 0.56));
      else rect(x1 - 13, yt + 2, 11, 4, (x, y) => bayer(x, y, 0.65));

      // Side stone balustrade blocks (weathered/varied heights)
      const bH = (s === 2 ? 9 : 13) + 8;
      rect(x0 - 9, yt - 6, 11, bH, (x, y) => (x === x0 - 9 || x === x0 + 1 || y === yt - 6) ? 2 : bayer(x, y, y < yt - 2 ? 0.08 : 0.64));
      const rH = (s === 4 ? 7 : 13) + 6;
      rect(x1, yt - 4, 11, rH, (x, y) => (x === x1 || x === x1 + 10 || y === yt - 4) ? 2 : bayer(x, y, y < yt ? 0.22 : 0.85));
    }

    // Swaying green hanging vines draping over left & right rails
    const sw = Math.round(Math.sin(ph) * 2.4);
    lineW(40, 50, 40 + sw, 76, 3, 2);
    lineW(41, 52, 41 + sw, 70, 1, 1);
    lineW(113, 61, 113 + sw, 90, 3, 2);
    lineW(114, 63, 114 + sw, 83, 1, 1);

    // Floating sunlit dust motes rising gently
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 40) {
        const mx = 55 + i * 17 + Math.round(Math.sin(life * 0.25) * 4.2);
        const my = 109 - Math.floor(life * 1.35);
        plot(mx, my, 1); plot(mx + 1, my, 1);
        plot(mx, my + 1, 1); plot(mx + 1, my + 1, 1);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return ancient_step_ruins_mono;
},
function(){
const travertine_terraces_mono = (() => {
  // 白い石灰棚の池　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const pools = [
    { cx: 78, cy: 40, rx: 34, ry: 11.5, h: 15 },
    { cx: 52, cy: 65, rx: 36, ry: 13.0, h: 17 },
    { cx: 103, cy: 69, rx: 36, ry: 13.0, h: 17 },
    { cx: 78, cy: 97, rx: 57, ry: 17.8, h: 21 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    for (let k = 0; k < pools.length; k++) {
      const pl = pools[k];
      // Fluted snowy white limestone stalactite wall under each basin
      for (let dy = 1; dy <= pl.h; dy++) {
        for (let x = Math.round(pl.cx - pl.rx); x <= Math.round(pl.cx + pl.rx); x++) {
          const dx = (x - pl.cx) / pl.rx;
          const rimY = pl.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * pl.ry;
          const y = Math.round(rimY + dy);
          const flute = Math.sin(x * 0.4) > 0.2 ? 0.08 : dx > 0.22 ? 0.52 : 0.28;
          plot(x, y, dy === pl.h ? 2 : bayer(x, y, flute));
        }
      }
      // Clear stippled spring water nested inside pure-white rim
      const y0 = Math.floor(pl.cy - pl.ry), y1 = Math.ceil(pl.cy + pl.ry);
      const x0 = Math.floor(pl.cx - pl.rx), x1 = Math.ceil(pl.cx + pl.rx);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x - pl.cx) / pl.rx, (y - pl.cy) / pl.ry);
          if (d > 1) continue;
          if (d > 0.93) plot(x, y, 2);
          else if (d > 0.79) plot(x, y, 1);
          else {
            const rimEdge = d > 0.72 && y < pl.cy;
            const gl = Math.sin(x * 0.26 + ph * 2 + k) > 0.65;
            plot(x, y, rimEdge ? bayer(x, y, 0.62) : gl ? 1 : bayer(x, y, d > 0.56 ? 0.54 : 0.28));
          }
        }
      }
    }

    // Thin glistening overflow water ribbons dripping down
    for (const [wx, y0, y1] of [[59, 50, 65], [97, 50, 67], [61, 80, 95], [97, 84, 97], [78, 115, 130]]) {
      for (let y = y0; y <= y1; y++) {
        const drop = ((y - t * 2 + 120) & 3) < 2;
        plot(wx - 1, y, 2);
        plot(wx, y, drop ? 1 : bayer(wx, y, 0.3));
        plot(wx + 1, y, 1);
        plot(wx + 2, y, 2);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return travertine_terraces_mono;
},
function(){
const basalt_columns_mono = (() => {
  // 玄武岩の柱状節理　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const cols = [
    [36, 86, 38, 12.5], [55, 69, 55, 12.5], [74, 46, 78, 14.5], [92, 61, 63, 12.5],
    [111, 82, 42, 12.5], [44, 94, 30, 12.5], [65, 80, 44, 12.5], [84, 73, 51, 12.5],
    [103, 92, 32, 12.5], [122, 99, 25, 10.5], [25, 101, 23, 10.5]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    for (const [cx, topY, h, hw] of cols) {
      const hwi = Math.round(hw);
      for (let y = topY; y <= topY + h; y++) {
        for (let dx = -hwi; dx <= hwi; dx++) {
          let val;
          if (dx === -hwi || dx === hwi) val = 2;
          else if (dx === -hwi + 1) val = bayer(cx + dx, y, 0.25);
          else if (dx < -2) val = bayer(cx + dx, y, 0.56);
          else if (dx <= 4) val = bayer(cx + dx, y, 0.72);
          else val = (((cx + dx + y) % 5 === 0) ? 1 : 2);
          plot(cx + dx, y, val);
        }
      }
      // Crisp isometric hexagonal flat cap on top
      for (let dy = -6; dy <= 6; dy++) {
        const w = Math.max(0, hwi - Math.abs(dy));
        for (let dx = -w; dx <= w; dx++) {
          const wet = ((cx + topY + (t >> 2)) % 5 === 0) && dy >= -2 && dy <= 0 && Math.abs(dx) <= 2;
          let val;
          if (Math.abs(dy) === 6 || Math.abs(dx) === w) val = 2;
          else if (wet) val = 1;
          else val = dy < 0 ? bayer(cx + dx, topY + dy, 0.14) : bayer(cx + dx, topY + dy, 0.36);
          plot(cx + dx, topY + dy, val);
        }
      }
    }

    // White sea spray cresting against column bases
    for (let x = 18; x <= 136; x++) {
      const wave = Math.sin(x * 0.145 + ph * 2) * 3.8;
      const y = Math.round(122 + wave);
      if (wave > -0.8) {
        plot(x, y - 1, 1); plot(x, y, 1); plot(x, y + 1, 1);
        plot(x, y + 2, 2);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return basalt_columns_mono;
},
function(){
const desert_rock_arch_mono = (() => {
  // 砂漠の天然石アーチ　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Precompute rock arch + sandstone pedestal with bold outline
  const base = new Uint8Array(S * S);
  // Thick flat sandstone mesa pedestal
  for (let y = 103; y <= 125; y++) {
    for (let x = 16; x <= 140; x++) {
      const dx = (x - 78) / 61.5;
      const bot = 112 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 12.6;
      if (y <= bot) {
        g[y * S + x] = y < 109 ? bayer(x, y, 0.25) : y < 116 ? bayer(x, y, 0.56) : bayer(x, y, 0.82);
      }
    }
  }
  // Rugged asymmetric natural rock arch bridge
  for (let y = 34; y <= 110; y++) {
    const sy = y / 2.1;
    for (let x = 23; x <= 133; x++) {
      const sx = x / 2.1;
      const shelfL = Math.max(0, (37 - sx) - 18) * 0.35;
      const ox = (sx - 36) / (sx < 36 ? 24 : 23);
      const oy = (sy - 47) / 29;
      const outer = (Math.pow(Math.abs(ox), 2.5) + Math.pow(Math.max(0, -oy), 2.3) <= 1.05) &&
        sy >= 17 + Math.sin(sx * 0.25) * 1.6 - (sx < 30 ? shelfL * 0.15 : 0);
      const ix = (sx - 39) / 11.5;
      const iy = (sy - 50) / 19.5;
      if (!outer || (ix * ix + iy * iy <= 1)) continue;
      const band = Math.floor(sy / 3) % 4;
      const topEdge = sy <= 20 + Math.sin(sx * 0.25) * 1.6;
      let val;
      if (topEdge) val = bayer(x, y, 0.08);
      else if (sx > 46 && sy > 24) val = bayer(x, y, 0.78 + Math.min(0.18, (sx - 46) * 0.015));
      else if (band === 0) val = bayer(x, y, 0.24);
      else if (band === 1) val = bayer(x, y, 0.5);
      else if (band === 2) val = bayer(x, y, 0.76);
      else val = bayer(x, y, 0.42);
      g[y * S + x] = val;
    }
  }
  applyOutline(2);
  base.set(g);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(base);

    // Dry pale dust ribbons blowing right through arch opening
    const off = (t / N) * 42;
    for (let k = 0; k < 2; k++) {
      const startX = 58 + Math.floor((off + k * 21) % 34);
      const baseY = k === 0 ? 84 : 93;
      for (let dx = 0; dx < 14; dx++) {
        const lx = startX + dx;
        if (lx >= 59 && lx <= 103) {
          const ly = baseY + Math.round(Math.sin(lx * 0.17 + ph) * 2.2);
          plot(lx, ly, 1);
          if (dx % 3 === 1) plot(lx, ly + 1, 2);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return desert_rock_arch_mono;
},
function(){
const red_mesa_butte_mono = (() => {
  // 赤岩のテーブルマウンテン　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) g[y * S + x] = v;
  }
  function applyOutline(thick) {
    for (let pass = 0; pass < thick; pass++) {
      o.set(g);
      for (let y = 2; y < S - 2; y++) {
        const r = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = r + x;
          if (g[i]) continue;
          if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = 2;
        }
      }
      g.set(o);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const shadeShift = Math.sin(ph) > 0 ? 2 : 0;
    g.fill(0);

    // Flat tabletop plateau ellipse
    for (let y = 38; y <= 57; y++) {
      for (let x = 38; x <= 118; x++) {
        const dx = (x - 78) / 40, dy = (y - 47.5) / 8.8;
        if (dx * dx + dy * dy <= 1) {
          plot(x, y, dy < 0 ? 1 : bayer(x, y, 0.25));
        }
      }
    }

    // Steep stratified red mesa cliffs flaring smoothly down to base
    for (let y = 48; y <= 120; y++) {
      const sy = y / 2.1;
      const v = (sy - 23) / 34;
      const hw = Math.round(Math.min(29, 16.5 + (v < 0.45 ? v * 5 : 2.25 + (v - 0.45) * 18) + Math.sin(sy * 0.65) * 0.8) * 2.1);
      const rim = Math.round((37 + 4 + Math.sin(sy * 0.4) * 2) * 2.1) + shadeShift;
      const strata = Math.floor(sy / 3) % 4;
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        let val;
        if (x === 78 - hw || x === 78 + hw) val = 2;
        else if (x > rim) {
          const sd = Math.min(1, (x - rim) / 14);
          val = strata === 0 ? bayer(x, y, 0.68 + sd * 0.24) : bayer(x, y, 0.8 + sd * 0.18);
        } else if (x < 78 - hw + 5) val = 1;
        else if (y % 6 === 0) val = 2;
        else val = bayer(x, y, strata === 0 ? 0.26 : strata === 1 ? 0.54 : strata === 2 ? 0.76 : 0.4);
        plot(x, y, val);
      }
    }

    // Curved flat bottom rim
    for (let x = 18; x <= 138; x++) {
      const dx = (x - 78) / 59.5;
      const bot = 113 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 9.5;
      for (let y = Math.floor(bot); y <= 124; y++) {
        if (y <= bot) plot(x, y, 2);
      }
    }

    // Crisp dry sand wind sweeping across flat mesa top edge
    const wx = 34 + Math.floor((t / N) * 86);
    if (wx < 118) {
      for (let dx = 0; dx < 14 && wx + dx <= 122; dx++) {
        plot(wx + dx, 36, 1);
        if (dx % 2 === 0) plot(wx + dx, 37, 2);
      }
    }
    const wx2 = 34 + Math.floor(((t + 24) % 48) / 48 * 86);
    if (wx2 < 118) {
      for (let dx = 0; dx < 11 && wx2 + dx <= 122; dx++) {
        plot(wx2 + dx, 41, 1);
      }
    }

    applyOutline(2);
    flush();
    return canvas;
  };
})();
return red_mesa_butte_mono;
}
]);
