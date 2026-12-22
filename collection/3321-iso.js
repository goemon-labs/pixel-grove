window.pixelBatch("3321-iso",[
function(){
const acidpool_iso = (() => {
  // 沸き立つ酸だまり　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff0e2412, // 1: deep moss-black outline (#12240e)
    0xff16622a, // 2: dark toxic olive shadow (#2a6216)
    0xff18a84c, // 3: deep neon acid green (#4ca818)
    0xff24e284, // 4: vivid chartreuse acid (#84e224)
    0xff4afac2, // 5: bright lime sheen (#c2fa4a)
    0xffa4ffea, // 6: pale toxic bubble glint (#eaffa4)
    0xffe8ffff, // 7: crisp specular highlight (#ffffe8)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 47.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoBubble(wx, wy, wz, r) {
    const st = 0.72;
    const ri = Math.ceil(r);
    for (let dz = -ri * 0.4; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          let c = dy > dx ? 4 : 2;
          if (dz > r * 0.35) c = dx < 0 && dy > 0 ? 7 : 5;
          else if (dx < -r * 0.2 && dy > r * 0.2 && dz > 0) c = 6;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 21.5;
    const H = 3.2;

    // Extruded organic wobbling 2:1 isometric acid pool surface + thick liquid outer rim
    for (let wx = -R - 2; wx <= R + 2; wx += 0.65) {
      for (let wy = -R - 2; wy <= R + 2; wy += 0.65) {
        const a = Math.atan2(wy, wx);
        const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
        const d = Math.hypot(wx, wy) / (R * lobe);
        if (d > 1.0) continue;
        const swirl = Math.sin(d * 8.0 - phase * 2 + a * 2);
        let cTop = 4;
        if (d > 0.88) cTop = 3;
        else if (d > 0.72) cTop = swirl > 0.1 ? 4 : 3;
        else if (swirl > 0.45 && d < 0.65) cTop = 5;
        else if (swirl < -0.5) cTop = 3;
        if (d < 0.28 && swirl > 0.1) cTop = 6;
        plotIso(wx, wy, H, cTop);

        if (d > 0.94 && (wx + wy) > -18) {
          const isLeft = wy > wx;
          for (let kz = 0; kz < H; kz += 0.7) {
            plotIso(wx, wy, kz, isLeft ? (kz > 1.5 ? 4 : 3) : 2);
          }
        }
      }
    }

    // 6 rising & popping 3D glossy viscous bubbles
    const bubs = [
      { x: -11, y: 2, rMax: 4.1, off: 0.00 },
      { x: -4, y: -8, rMax: 4.6, off: 0.22 },
      { x: 5, y: 7, rMax: 3.8, off: 0.45 },
      { x: 11, y: -4, rMax: 4.2, off: 0.66 },
      { x: 0, y: -1, rMax: 3.5, off: 0.84 },
      { x: -7, y: 9, rMax: 3.2, off: 0.56 },
    ];
    for (let i = 0; i < bubs.length; i++) {
      const b = bubs[i];
      const bp = (u * 2 + b.off) % 1;
      if (bp < 0.78) {
        const r = 1.2 + Math.sin((bp / 0.78) * Math.PI * 0.5) * b.rMax;
        isoBubble(b.x, b.y, H + r * 0.25, r);
      } else {
        const pp = (bp - 0.78) / 0.22;
        const sr = b.rMax * (0.85 + pp * 0.45);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          plotIso(b.x + Math.cos(a) * sr, b.y + Math.sin(a) * sr, H + 3 + pp * 5, pp < 0.5 ? 6 : 5);
        }
      }
    }

    // Thin curling 3D toxic vapor wisps rising along Z
    const wisps = [
      { x: -10, y: 4, h: 25, off: 0.12 },
      { x: -2, y: -3, h: 29, off: 0.48 },
      { x: 7, y: 1, h: 26, off: 0.74 },
      { x: 12, y: -6, h: 22, off: 0.30 },
    ];
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      const wp = (u + w.off) % 1;
      for (let k = 0; k < 7; k++) {
        const p = k / 7;
        const wz = H + 5 + wp * w.h - k * 1.6;
        if (wz < H + 2) continue;
        const wx = w.x + Math.sin(wz * 0.3 + phase * 2 + i) * 2.1;
        const c = p < 0.4 ? 6 : 5;
        plotIso(wx, w.y, wz, c);
        plotIso(wx + 0.7, w.y, wz, 5);
        plotIso(wx, w.y + 0.7, wz - 0.6, 4);
      }
    }

    // 1px deep moss-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acidpool_iso;
},
function(){
const solarflare_iso = (() => {
  // 太陽の閃炎爆　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff100c30, // 1: deep crimson-black outline (#300c10)
    0xff161488, // 2: dark solar ruby (#881416)
    0xff162cce, // 3: deep crimson corona (#ce2c16)
    0xff166af4, // 4: vivid solar orange (#f46a16)
    0xff26b2fe, // 5: bright amber flare (#feb226)
    0xff56e4ff, // 6: radiant gold (#ffe456)
    0xffb8f8ff, // 7: blinding pale-gold (#fff8b8)
    0xfff6ffff, // 8: incandescent white-gold core (#fffff6)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoPuff(wx, wy, wz, r, cTop, cLeft, cRight) {
    const st = 0.78;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 8 curving 3D solar corona flame arcs erupting outward in isometric planes
    for (let k = 0; k < 8; k++) {
      const baseA = (k / 8) * TAU + phase * 0.5;
      const long = k % 2 === 0;
      const reach = (long ? 17.5 : 14.0) + pulse * (long ? 5.2 : 4.0);
      const curve = (k % 2 ? 1 : -1) * 0.45;
      const elevBase = (k % 3 === 0 ? 0.52 : k % 3 === 1 ? -0.35 : 0.12);
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const r = 6 + p * (reach - 6);
        const a = baseA + Math.sin(p * Math.PI) * curve;
        const elev = elevBase + Math.sin(p * Math.PI * 0.8 + phase * 2 + k) * 0.25;
        const wx = Math.cos(a) * Math.cos(elev) * r;
        const wy = Math.sin(a) * Math.cos(elev) * r;
        const wz = Math.sin(elev) * r;
        const w = Math.max(0.55, Math.pow(1 - p, 0.72) * (long ? 3.5 : 2.8));
        isoPuff(wx, wy, wz, w, p < 0.45 ? 6 : 5, p < 0.55 ? 4 : 3, 2);
      }
    }

    // Blazing 3D undulating solar sphere core
    const R = 10.6 + pulse * 3.0;
    const st = 0.7;
    for (let dz = -R; dz <= R; dz += st) {
      const rr = Math.sqrt(Math.max(0, R * R - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          const dist = Math.hypot(dx - 0.8, dy + 0.8, dz - 1.2) / R;
          let c = 3;
          if (dist < 0.42 || (dz > R * 0.52 && dist < 0.78)) c = 8;
          else if (dist < 0.62 || (dz > R * 0.25 && dy > dx * 0.1)) c = 7;
          else if (dz > 0 || dy > dx * 0.5) c = 6;
          else if (dy > dx) c = 5;
          else c = 4;
          plotIso(dx, dy, dz, c);
        }
      }
    }

    // Crisp cross flash needles bursting from sun core
    const fl = Math.round(9 + pulse * 8);
    for (let k = -fl; k <= fl; k++) {
      const c = Math.abs(k) < fl * 0.4 ? 8 : Math.abs(k) < fl * 0.72 ? 7 : 6;
      plotScreen(cx + k, cy, 40, c);
      plotScreen(cx, cy + k, 40, c);
    }

    // Orbiting 3D solar flare spark cubes
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + phase * 0.5 + 0.35;
      const d = 15 + sp * 7;
      isoPuff(Math.cos(a) * d, Math.sin(a) * d, Math.sin(a * 2 + phase) * 10, 0.9, sp < 0.45 ? 7 : 5, 4, 2);
    }

    // 1px deep crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solarflare_iso;
},
function(){
const holycrossbeam_iso = (() => {
  // 聖十字の裁き光　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff102438, // 1: deep bronze outline (#382410)
    0xff1c6c9c, // 2: antique gold shadow (#9c6c1c)
    0xff30a8e0, // 3: rich holy gold (#e0a830)
    0xff5cd6fc, // 4: vivid radiant gold (#fcd65c)
    0xffa6f0ff, // 5: pale glowing gold (#fff0a6)
    0xfff8ffff, // 6: pure white judgment beam (#fffff8)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function boxIso(wx, wy, wz, rx, ry, rz, cTop, cLeft, cRight) {
    for (let dx = -rx; dx <= rx; dx += 0.55) {
      for (let dy = -ry; dy <= ry; dy += 0.55) plotIso(wx + dx, wy + dy, wz + rz, cTop);
      for (let dz = -rz; dz <= rz; dz += 0.55) plotIso(wx + dx, wy + ry, wz + dz, cLeft);
    }
    for (let dy = -ry; dy <= ry; dy += 0.55) {
      for (let dz = -rz; dz <= rz; dz += 0.55) plotIso(wx + rx, wy + dy, wz + dz, cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const beam = 0.74 + 0.26 * pulse;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Extruded 2:1 isometric golden halo ring orbiting around center
    const hR = 11.2 + pulse * 1.1;
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU + phase * 0.5;
      const wx = Math.cos(a) * hR;
      const wy = Math.sin(a) * hR;
      plotIso(wx, wy, 0.8, 5);
      plotIso(wx, wy, 0.0, Math.sin(a) > Math.cos(a) ? 4 : 2);
      plotIso(wx, wy, -0.7, 2);
    }

    // 2. Four sharp 3D judgment light beams shooting along Z and iso X/Y axes!
    const len = 14.5 + beam * 4.5;
    const bw = 1.6 + pulse * 0.85;
    for (let k = -len; k <= len; k += 0.7) {
      const p = Math.abs(k) / len;
      const w = Math.max(0.5, bw * (1 - p * 0.7));
      const cCore = p < 0.7 ? 6 : 5;
      const cSide = p < 0.65 ? 4 : 3;
      // Vertical beam along Z
      boxIso(0, 0, k * 1.15, w, w, 0.5, cCore, cSide, 2);
      // Horizontal diagonal-right-to-left beam in iso plane (wx = -wy)
      boxIso(k * 0.72, -k * 0.72, 0, 0.5, w, w, cCore, cSide, 2);
    }

    // 3. Central thick 3D beveled golden cross emblem with flared serif ends
    // Vertical cross bar
    boxIso(0, 0, 0, 2.2, 2.6, 13.5, 6, 4, 2);
    boxIso(0, 0, 13.2, 2.8, 3.6, 1.5, 6, 5, 3);
    boxIso(0, 0, -13.2, 2.8, 3.6, 1.5, 5, 4, 2);
    // Cross horizontal arm (facing front-left iso plane)
    boxIso(0, 0, 2.5, 2.2, 11.2, 2.6, 6, 4, 2);
    boxIso(0, 11.0, 2.5, 2.8, 1.5, 3.6, 6, 5, 3);
    boxIso(0, -11.0, 2.5, 2.8, 1.5, 3.6, 5, 4, 2);

    // 4. Blazing central white judgment octahedron nucleus
    const cr = 4.6 + pulse * 1.5;
    for (let dz = -cr; dz <= cr; dz += 0.6) {
      const rem = cr - Math.abs(dz);
      for (let dx = -rem; dx <= rem; dx += 0.6) {
        const ym = rem - Math.abs(dx);
        for (let dy = -ym; dy <= ym; dy += 0.6) {
          plotIso(dx, dy, 2.5 + dz, dz > 0.3 ? 6 : dy > dx ? 5 : 4);
        }
      }
    }

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holycrossbeam_iso;
},
function(){
const shadowtendrils_iso = (() => {
  // 這い上がる闇の触手　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff14080c, // 1: pure abyss outline (#0c0814)
    0xff30101c, // 2: jet-black shadow core (#1c1030)
    0xff621a3a, // 3: deep dark violet body (#3a1a62)
    0xffa8306c, // 4: vivid purple rim glow (#6c30a8)
    0xffe85ca8, // 5: bright violet sheen (#a85ce8)
    0xffffb2e0, // 6: pale lilac mote (#e0b2ff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 53.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function tendril3D(bx, by, h, rBase, amp, freq, phaseOff, phase) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const wz = p * h;
      const wx = bx + Math.sin(p * freq + phase + phaseOff) * amp * Math.pow(p, 0.72);
      const wy = by + Math.cos(p * freq * 0.8 + phase + phaseOff) * amp * 0.75 * Math.pow(p, 0.72);
      const r = Math.max(0.55, rBase * Math.pow(1 - p, 0.78) * (0.9 + 0.14 * Math.sin(p * 12)));
      const st = 0.7;
      for (let dz = -0.8; dz <= 0.8; dz += 0.8) {
        for (let dx = -r; dx <= r; dx += st) {
          const ym = Math.sqrt(Math.max(0, r * r - dx * dx));
          for (let dy = -ym; dy <= ym; dy += st) {
            const edge = Math.hypot(dx, dy) > r * 0.72;
            const c = edge && dy > dx ? (p > 0.45 ? 5 : 4) : (dy > dx ? 3 : 2);
            plotIso(wx + dx, wy + dy, wz + dz, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const rise = 0.78 + 0.22 * Math.sin(phase);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Extruded 2:1 isometric dark shadow puddle wreath linking tentacle bases
    const R = 16.5;
    for (let wx = -R; wx <= R; wx += 0.65) {
      for (let wy = -R; wy <= R; wy += 0.65) {
        const d = Math.hypot(wx, wy) / R;
        if (d > 1.0) continue;
        plotIso(wx, wy, 2.0, d > 0.82 ? 4 : d > 0.52 ? 3 : 2);
        if (d > 0.92 && wx + wy > -14) {
          plotIso(wx, wy, 1.0, wy > wx ? 3 : 2);
          plotIso(wx, wy, 0.0, 2);
        }
      }
    }

    // 3 writhing 3D shadow tentacles intertwining upward in isometric space
    tendril3D(-8, 6, 36 * rise, 4.4, 5.8, 4.8, 0.2, phase);
    tendril3D(8, -6, 35 * rise, 4.2, -5.5, 5.2, 2.3, phase);
    tendril3D(0, 0, 44 * rise, 5.2, 6.8, 5.6, 1.1, phase);

    // Ascending pale lilac motes drifting off writhing tips
    for (let i = 0; i < 6; i++) {
      const mp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const rr = 8 + (i % 2) * 5;
      const wz = 8 + mp * 36;
      const c = mp < 0.35 ? 6 : mp < 0.7 ? 5 : 4;
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, wz, c);
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, wz + 0.9, c);
    }

    // 1px pure abyss outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowtendrils_iso;
},
function(){
const soulharvest_iso = (() => {
  // 魂の吸収流　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff1e0a12, // 1: deep obsidian-plum outline (#120a1e)
    0xff3e1222, // 2: dark violet vortex core (#22123e)
    0xff942658, // 3: deep amethyst ring (#582694)
    0xffe856a4, // 4: vivid purple pulse (#a456e8)
    0xffe0a844, // 5: soul aqua tail (#44a8e0)
    0xffffe898, // 6: pale soul cyan orb (#98e8ff)
    0xfffffef4, // 7: pure white soul core (#f4feff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoSphere(wx, wy, wz, r, cTop, cLeft, cRight, cCore) {
    const st = 0.72;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          const d = Math.hypot(dx, dy, dz) / Math.max(0.2, r);
          plotIso(wx + dx, wy + dy, wz + dz, d < 0.48 && dz > 0 ? cCore : dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 3), 2.5);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Three pale-cyan soul wisps spiraling inward along 3D inclined iso orbits!
    for (let k = 0; k < 3; k++) {
      const baseA = k * (TAU / 3);
      const wp = (u + k / 3) % 1;
      const tilt = (k - 1) * 0.48;
      // Comet tail
      for (let j = 0; j < 24; j++) {
        const lag = j / 24;
        const tp = Math.max(0, wp - lag * 0.42);
        const r = 21.5 * (1 - tp * 0.72);
        const a = baseA + tp * TAU * 0.85;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        const tz = Math.sin(a + tilt) * r * 0.55;
        const tr = Math.max(0.5, (1 - lag) * 2.1);
        isoSphere(tx, ty, tz, tr, lag < 0.35 ? 7 : 6, lag < 0.55 ? 6 : 5, 5, 7);
      }
      // Bright soul head orb
      const hr = 21.5 * (1 - wp * 0.72);
      const ha = baseA + wp * TAU * 0.85;
      const sz = 3.8 * (wp > 0.85 ? ((1 - wp) / 0.15) * 0.5 + 0.5 : 1.0);
      isoSphere(Math.cos(ha) * hr, Math.sin(ha) * hr, Math.sin(ha + tilt) * hr * 0.55, sz, 7, 6, 5, 7);
    }

    // Central pulsing 3D black-violet vortex core sphere + glowing swirl ring
    const cr = 7.4 + pulse * 2.4;
    isoSphere(0, 0, 0, cr + 1.1, 4, 3, 2, 3);
    isoSphere(0, 0, 0, cr * 0.82, 3, 2, 2, 2);
    for (let k = 0; k < 2; k++) {
      const a0 = -phase * 2 + k * Math.PI;
      for (let j = 0; j < 14; j++) {
        const a = a0 + j * 0.25;
        const rr = (cr + 1.6) * (0.88 - j * 0.03);
        plotIso(Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(a * 2) * 2.5, pulse > 0.4 ? 7 : 6);
      }
    }

    // Small cyan spark motes spiraling inward
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const r = 20 - sp * 10;
      const a = i * (TAU / 6) + sp * 1.4;
      plotIso(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * 8, sp < 0.5 ? 6 : 4);
    }

    // 1px deep obsidian-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulharvest_iso;
},
function(){
const meteorrain_iso = (() => {
  // 小隕石の連撃　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff10102a, // 1: dark burnt outline (#2a1010)
    0xff363e62, // 2: rocky meteor shade (#623e36)
    0xff5c6c98, // 3: rocky meteor lit (#986c5c)
    0xff1624b0, // 4: deep flame tail crimson (#b02416)
    0xff185cec, // 5: bright fiery orange (#ec5c18)
    0xff2ab2fe, // 6: vivid amber trail (#feb22a)
    0xff92f0ff, // 7: white-hot nose glow (#fff092)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoPuff(wx, wy, wz, r, cTop, cLeft, cRight) {
    const st = 0.78;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  function drawMeteor3D(hx, hy, hz, r, tailLen, phase) {
    // Blazing 3D comet flame trail sweeping up-right (+wx, -wy, +wz)
    const steps = 16;
    for (let i = steps; i >= 1; i--) {
      const p = i / steps;
      const tx = hx + p * tailLen * 0.58;
      const ty = hy - p * tailLen * 0.48;
      const tz = hz + p * tailLen * 0.65 + Math.sin(p * 6 - phase * 4) * 0.9;
      const tr = Math.max(0.5, r * 1.1 * Math.pow(1 - p, 0.7));
      const cT = p > 0.68 ? 5 : p > 0.36 ? 6 : 7;
      const cL = p > 0.72 ? 4 : p > 0.4 ? 5 : 6;
      const cR = p > 0.5 ? 4 : 5;
      isoPuff(tx, ty, tz, tr, cT, cL, cR);
    }
    // Faceted 3D scorched asteroid cube-rock core
    const st = 0.65;
    for (let dz = -r; dz <= r; dz += st) {
      for (let dx = -r; dx <= r; dx += st) {
        for (let dy = -r; dy <= r; dy += st) {
          if (Math.abs(dx) + Math.abs(dy) * 0.9 + Math.abs(dz) * 0.85 > r * 1.8) continue;
          const isNose = dx < -r * 0.35 && dy > r * 0.25 && dz < 0;
          const c = isNose ? 7 : dz > r * 0.35 ? 3 : dy > dx ? 3 : 2;
          plotIso(hx + dx, hy + dy, hz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 3 staggered 3D mini meteors plunging top-right -> bottom-left
    const meteors = [
      { sx: 7, sy: -5, sz: 17, dx: -17, dy: 14, dz: -29, r: 4.1, tail: 16, off: 0.00 },
      { sx: 11, sy: -9, sz: 8, dx: -16, dy: 12, dz: -24, r: 3.7, tail: 14, off: 0.34 },
      { sx: 1, sy: -2, sz: 18, dx: -14, dy: 12, dz: -25, r: 3.3, tail: 13, off: 0.67 },
    ];
    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      const mp = (u * 2 + m.off) % 1;
      if (mp < 0.80) {
        const k = mp / 0.80;
        drawMeteor3D(
          m.sx + m.dx * k,
          m.sy + m.dy * k,
          m.sz + m.dz * k,
          m.r,
          m.tail * (0.78 + k * 0.22),
          phase + i * 2
        );
      } else {
        const sp = (mp - 0.80) / 0.20;
        const ix = m.sx + m.dx, iy = m.sy + m.dy, iz = m.sz + m.dz;
        isoPuff(ix, iy, iz, 3.0 * (1 - sp * 0.45), 7, 6, 4);
        for (let s = 0; s < 5; s++) {
          const a = s * (TAU / 5) + i;
          const d = 3 + sp * 6;
          plotIso(ix + Math.cos(a) * d, iy + Math.sin(a) * d, iz + 2 + sp * 5, sp < 0.5 ? 6 : 4);
        }
      }
    }

    // Scattered orange ember specks along descent corridor
    for (let i = 0; i < 6; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      plotIso(11 - i * 3 - sp * 2, -9 + i * 2.5 + sp * 2, 16 - i * 5, i % 2 ? 6 : 5);
    }

    // 1px dark burnt outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteorrain_iso;
},
function(){
const crystalspike_iso = (() => {
  // 水晶棘の噴出　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff300e1c, // 1: deep plum-black outline (#1c0e30)
    0xff801e4c, // 2: dark amethyst shadow (#4c1e80)
    0xffce3e88, // 3: rich crystal violet (#883ece)
    0xfff47cc2, // 4: bright lilac facet (#c27cf4)
    0xffffc6ea, // 5: pale gleaming facet (#eac6ff)
    0xffffffff, // 6: pure white glint / tip (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 54.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function drawCrystal(bx, by, h, r, lx, ly, flash) {
    const hi = Math.ceil(h * 1.45);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, hi);
      const z = v * h;
      const taper = v > 0.58 ? Math.max(0.05, (1 - v) / 0.42) : 0.88 + v * 0.16;
      const rr = r * taper;
      const px = bx + lx * v;
      const py = by + ly * v;
      for (let f = 0; f < 6; f++) {
        const a0 = (f / 6) * TAU;
        const a1 = ((f + 1) / 6) * TAU;
        const x0 = Math.cos(a0) * rr, y0 = Math.sin(a0) * rr;
        const x1 = Math.cos(a1) * rr, y1 = Math.sin(a1) * rr;
        const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
        const dotL = -mx * 0.48 + my * 0.58 + (v > 0.58 ? 0.5 : 0);
        const cFace = dotL > 0.55 ? (flash && v > 0.5 ? 6 : 5) : dotL > 0.08 ? 4 : dotL > -0.35 ? 3 : 2;
        for (let s = 0; s <= 10; s++) {
          const p = s / 10;
          const isEdge = s === 0 || s === 10;
          plotIso(px + x0 + (x1 - x0) * p, py + y0 + (y1 - y0) * p, z, isEdge && dotL > 0 ? 6 : isEdge ? 2 : cFace);
        }
      }
    }
    if (flash) {
      const tx = bx + lx, ty = by + ly;
      const sx = Math.round(cx + (tx - ty));
      const sy = Math.round(cy + (tx + ty) * 0.5 - h);
      const d = tx + ty + h + 14;
      for (let k = -4; k <= 4; k++) {
        plotScreen(sx + k, sy, d, Math.abs(k) <= 1 ? 6 : 5);
        plotScreen(sx, sy + k, d, Math.abs(k) <= 1 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.40) % 1;
    const surge = u < 0.26
      ? Math.sin((u / 0.26) * Math.PI * 0.5)
      : u < 0.72
        ? 1.0
        : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.36;
    const flashPeak = u >= 0.26 && u <= 0.62;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 7 erupting 3D hexagonal crystal spires arranged in an isometric cluster
    const spikes = [
      { x: -12, y: 10, h: 26, r: 3.9, lx: -6, ly: 4, delay: 0.14 },
      { x: 10, y: -12, h: 25, r: 3.8, lx: 6, ly: -5, delay: 0.14 },
      { x: -6, y: 4, h: 35, r: 4.6, lx: -3.5, ly: 2.5, delay: 0.06 },
      { x: 5, y: -5, h: 34, r: 4.5, lx: 3.5, ly: -2.5, delay: 0.06 },
      { x: 0, y: 0, h: 45, r: 5.8, lx: 0, ly: 0, delay: 0.00 },
      { x: 8, y: 7, h: 20, r: 3.6, lx: 4, ly: 3, delay: 0.18 },
      { x: -8, y: -7, h: 19, r: 3.5, lx: -4, ly: -3, delay: 0.18 },
    ];
    for (let i = 0; i < spikes.length; i++) {
      const s = spikes[i];
      const st = Math.max(0.24, Math.min(1.0, surge * (1.06 - s.delay)));
      drawCrystal(s.x, s.y, s.h * st, s.r, s.lx * st, s.ly * st, i === 4 && flashPeak);
    }

    // Floating crystalline purple sparkles drifting off cluster
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + u * TAU;
      const rr = 14 + (i % 2) * 4;
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, 12 + sp * 32, sp < 0.45 ? 6 : sp < 0.75 ? 5 : 4);
    }

    // 1px deep plum-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalspike_iso;
},
function(){
const whirlpoolwave_iso = (() => {
  // 渦巻く水魔法　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff341a0c, // 1: deep ocean-navy outline (#0c1a34)
    0xff863e12, // 2: abyssal cobalt trough (#123e86)
    0xffce7622, // 3: rich ocean blue (#2276ce)
    0xfff0b244, // 4: vivid aqua current (#44b2f0)
    0xffffe090, // 5: bright cyan crest (#90e0ff)
    0xffffffff, // 6: pure white seafoam (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 44.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 21.8;

    // 3D funnel vortex water disc in 2:1 isometric projection with extruded outer wave rim!
    for (let wx = -R; wx <= R; wx += 0.62) {
      for (let wy = -R; wy <= R; wy += 0.62) {
        const r = Math.hypot(wx, wy) / R;
        if (r > 1.0) continue;
        const a = Math.atan2(wy, wx);
        // Sunken funnel profile curving down at vortex center + wave crest rim
        const sp = Math.sin(a * 3 + r * 9.0 - phase * 2);
        const sp2 = Math.cos(a * 3 + r * 9.0 - phase * 2);
        const wz = -4.5 * Math.pow(Math.max(0, 1 - r), 1.4) + 3.2 * r + sp * 1.15 * r;

        let c = 3;
        if (r < 0.22) c = 2;
        else if (r > 0.90) c = sp > 0.1 ? 5 : 4;
        else if (sp > 0.60) c = 6;
        else if (sp > 0.22) c = 5;
        else if (sp > -0.15) c = 4;
        else if (sp < -0.58) c = 2;
        if (r < 0.30 && r > 0.18 && sp2 > 0.2) c = 6;
        plotIso(wx, wy, wz, c);

        // Extruded outer water thickness wall
        if (r > 0.93 && wx + wy > -18) {
          const isLeft = wy > wx;
          for (let kz = -2.2; kz < wz; kz += 0.7) {
            plotIso(wx, wy, kz, isLeft ? (kz > 0 ? 4 : 3) : 2);
          }
        }
      }
    }

    // 6 raised crest splashes hopping off outer rim
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + phase;
      const sx = Math.cos(a) * (R * 0.92);
      const sy = Math.sin(a) * (R * 0.92);
      const sz = 4.2 + Math.abs(Math.sin(phase * 2 + k)) * 4.5;
      plotIso(sx, sy, sz, 6);
      plotIso(sx, sy, sz - 0.9, 5);
      plotIso(sx, sy, sz - 1.8, 4);
      plotIso(sx + 0.8, sy, sz - 0.8, 5);
    }

    // Leaping water droplets arcing upward around the whirlpool
    for (let i = 0; i < 6; i++) {
      const dp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const r = 15 + dp * 7;
      const sz = 4 + Math.sin(dp * Math.PI) * 14;
      plotIso(Math.cos(a) * r, Math.sin(a) * r, sz, dp < 0.5 ? 6 : 5);
      plotIso(Math.cos(a) * r, Math.sin(a) * r, sz - 0.8, 4);
    }

    // 1px deep ocean-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whirlpoolwave_iso;
},
function(){
const darkaura_iso = (() => {
  // 暗黒の瘴気オーラ　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff14080c, // 1: pure abyss outline (#0c0814)
    0xff300e1c, // 2: jet-black core miasma (#1c0e30)
    0xff66183e, // 3: heavy deep purple (#3e1866)
    0xffb23074, // 4: vivid dark-aura violet (#7430b2)
    0xfff662b6, // 5: bright crackling purple (#b662f6)
    0xffffd6f4, // 6: sharp electric white-lilac (#f4d6ff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 53.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plume3D(bx, by, h, rBase, sway, phase) {
    const steps = Math.ceil(h * 1.15);
    for (let j = 0; j <= steps; j++) {
      const v = j / Math.max(1, steps);
      const wz = v * h;
      const wx = bx + Math.sin(v * 5.2 - phase * 2) * sway * v;
      const wy = by + Math.cos(v * 4.5 - phase * 2) * sway * 0.45 * v;
      const r = rBase * Math.pow(Math.max(0, 1 - v), 0.72);
      if (r < 0.4) continue;
      for (let dx = -r; dx <= r; dx += 0.7) {
        const ym = Math.sqrt(Math.max(0, r * r - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.7) {
          const edge = Math.hypot(dx, dy) / Math.max(0.4, r);
          const c = edge > 0.80 && dy > dx ? 5 : edge > 0.65 ? 4 : edge > 0.42 ? 3 : 2;
          plotIso(wx + dx, wy + dy, wz, c);
        }
      }
    }
  }

  function bolt3D(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
      const steps = Math.ceil(len * 2.0);
      for (let j = 0; j <= steps; j++) {
        const p = j / steps;
        const x = a[0] + (b[0] - a[0]) * p;
        const y = a[1] + (b[1] - a[1]) * p;
        const z = a[2] + (b[2] - a[2]) * p;
        plotIso(x, y, z, 6);
        plotIso(x + 0.6, y, z, 5);
        plotIso(x, y + 0.6, z, 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 3) | 0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Extruded 2:1 isometric dark miasma pool base
    const R = 17.5;
    for (let wx = -R; wx <= R; wx += 0.65) {
      for (let wy = -R; wy <= R; wy += 0.65) {
        const d = Math.hypot(wx, wy) / R;
        if (d > 1.0) continue;
        plotIso(wx, wy, 2.2, d < 0.52 ? 2 : d < 0.85 ? 3 : 4);
        if (d > 0.92 && wx + wy > -14) {
          plotIso(wx, wy, 1.1, wy > wx ? 4 : 2);
          plotIso(wx, wy, 0.0, 2);
        }
      }
    }

    // 5 roaring 3D dark purple & jet-black miasma flame spires around the iso base
    plume3D(-10, 6, 25 + Math.sin(phase * 2 + 0.5) * 4, 4.8, -3.5, phase + 0.6);
    plume3D(10, -6, 26 + Math.cos(phase * 2 + 0.2) * 4, 4.8, 3.5, phase + 1.5);
    plume3D(-5, -5, 34 + Math.sin(phase * 2 + 1.1) * 4, 6.2, -2.8, phase + 0.9);
    plume3D(5, 5, 35 + Math.cos(phase * 2 + 0.9) * 4, 6.0, 2.8, phase + 2.0);
    plume3D(0, 0, 44 + Math.sin(phase * 2) * 4, 8.2, 2.8, phase);

    // Two sharp crackling purple electric sparks inside the dark aura
    if ((step % 2) === 0 || (step % 3) === 0) {
      const lx = -6 + (step % 3) * 1.5, ly = 5, lz = 18;
      bolt3D([[lx - 3, ly, lz + 6], [lx + 2, ly + 1, lz + 2], [lx - 2, ly, lz - 3], [lx + 3, ly + 1, lz - 7]]);
    }
    if ((step % 2) === 1 || (step % 4) === 0) {
      const rx = 6 - (step % 3) * 1.5, ry = 5, rz = 24;
      bolt3D([[rx + 3, ry, rz + 5], [rx - 2, ry + 1, rz + 1], [rx + 2, ry, rz - 4], [rx - 2, ry + 1, rz - 8]]);
    }

    // Drifting purple wisps peeling away above
    for (let i = 0; i < 6; i++) {
      const wp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase;
      plotIso(Math.cos(a) * 11, Math.sin(a) * 11, 14 + wp * 30, wp < 0.45 ? 6 : 5);
    }

    // 1px pure abyss outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkaura_iso;
},
function(){
const holyaura_iso = (() => {
  // 祝福の黄金オーラ　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff122c42, // 1: warm bronze outline (#422c12)
    0xff2278a8, // 2: antique gold base (#a87822)
    0xff38b2e4, // 3: warm golden ribbon (#e4b238)
    0xff66dafc, // 4: vivid radiant gold (#fcda66)
    0xffb2f4ff, // 5: pale blessing cream (#fff4b2)
    0xfff8ffff, // 6: pure white starlight (#fffff8)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 53.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function band3D(bx, by, w, h, off, phase) {
    const steps = Math.ceil(h * 1.15);
    for (let j = 0; j <= steps; j++) {
      const v = j / Math.max(1, steps);
      const wz = 2.0 + v * h;
      const wx = bx + Math.sin(v * 4.5 - phase * 2 + off * 6) * 1.5;
      const wy = by + Math.cos(v * 4.5 - phase * 2 + off * 6) * 0.8;
      const hw = w * Math.sin(Math.pow(1 - v, 0.7) * Math.PI * 0.5) * (0.8 + 0.2 * Math.sin(v * 5 - phase * 2 + off * 4));
      if (hw < 0.45) continue;
      for (let dx = -hw; dx <= hw; dx += 0.65) {
        const ym = Math.sqrt(Math.max(0, hw * hw - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.65) {
          const dist = Math.hypot(dx, dy) / Math.max(0.4, hw);
          const c = dist < 0.35 && v < 0.72 ? 6 : dist < 0.65 ? 5 : dy > dx ? 4 : 2;
          plotIso(wx + dx, wy + dy, wz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 18.2;
    // Extruded 2:1 isometric glowing golden blessing seal ring
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * TAU;
      for (let dr = -1.5; dr <= 1.5; dr += 0.55) {
        const wx = Math.cos(a) * (R + dr), wy = Math.sin(a) * (R + dr);
        plotIso(wx, wy, 2.4, Math.abs(dr) < 0.55 ? 6 : 4);
        if (Math.abs(dr) >= 1.0) {
          const isLeft = Math.sin(a) > Math.cos(a);
          plotIso(wx, wy, 1.2, isLeft ? 4 : 2);
          plotIso(wx, wy, 0.0, 2);
        }
      }
    }

    // 5 tall tapering volumetric golden light columns ascending from the ring
    const bands = [
      { a: 0.4, r: 14, w: 2.5, h: 31, off: 0.05 },
      { a: 1.6, r: 10, w: 3.1, h: 39, off: 0.32 },
      { a: 2.8, r: 1, w: 3.9, h: 45, off: 0.60 },
      { a: 4.1, r: 11, w: 3.0, h: 38, off: 0.18 },
      { a: 5.4, r: 14, w: 2.5, h: 32, off: 0.78 },
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      band3D(Math.cos(b.a) * b.r, Math.sin(b.a) * b.r, b.w, b.h, b.off, phase);
    }

    // 6 twinkling golden cross stars ascending smoothly
    for (let i = 0; i < 6; i++) {
      const sp = (u + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const wx = Math.cos(a) * (10 + (i % 2) * 6);
      const wy = Math.sin(a) * (10 + (i % 2) * 6);
      const wz = 4 + sp * 42;
      const sx = Math.round(cx + (wx - wy));
      const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
      const sd = wx + wy + wz + 14;
      const sz = Math.max(1, Math.round((i % 2 ? 3 : 4) * Math.sin(sp * Math.PI)));
      for (let k = -sz; k <= sz; k++) {
        plotScreen(sx + k, sy, sd, Math.abs(k) < sz * 0.45 ? 6 : 4);
        plotScreen(sx, sy + k, sd, Math.abs(k) < sz * 0.45 ? 6 : 4);
      }
    }

    // 1px warm bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holyaura_iso;
}
]);
