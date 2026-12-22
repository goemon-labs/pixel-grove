window.pixelBatch("3711-iso",[
function(){
const mandolin_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#22121c", // 1 outline
    "#5e2a16", // 2 brown deep
    "#944822", // 3 brown mid
    "#ce7638", // 4 amber bright
    "#f4b666", // 5 sunburst glow
    "#421614", // 6 tortoiseshell deep
    "#8a2e1a", // 7 tortoiseshell mid
    "#d06a30", // 8 tortoiseshell amber
    "#2a1a18", // 9 fretboard dark
    "#d8c298", // 10 ivory binding / bridge
    "#bac4da", // 11 silver string / peg
    "#fffff6", // 12 white sheen / sparkle
    "#f2cc6c", // 13 gold tailpiece
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function putM(u, v, w, c) {
    const k = 0.88;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);
    const sheenPos = -28 + (t / N) * 42;

    function maxW(u) {
      if (u < -27 || u > 3) return -1;
      const k = (u + 27) / 30;
      return 14.2 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.92 + 0.14);
    }

    // Rounded teardrop bowl-back mandolin body
    for (let u = -27; u <= 3; u += 0.45) {
      const radV = maxW(u);
      for (let v = -radV; v <= radV; v += 0.45) {
        const dr = Math.abs(v) / Math.max(1, radV);
        const dc = Math.hypot((u + 14.5) / 9.5, v / 9.5);
        let c = 3;
        if (dr > 0.86 || u < -25.8) c = 10;
        else if (dc < 0.42) c = 5;
        else if (dc < 0.75) c = 4;
        else if (v > 6 || u < -22) c = 2;
        if (dr <= 0.86 && Math.abs((u - v * 0.55) - sheenPos) < 1.8) c = 12;
        putM(u, v, 6.4, c);
        // Rounded bowl back tapering underneath
        if (dr > 0.84 || u < -25.5 || u > 2.0) {
          for (let w = 0; w <= 6.2; w += 0.55) {
            const bowlC = ((Math.round((v + 20) * 0.8)) & 1) === 0 ? 2 : 3;
            putM(u, v * (0.65 + 0.35 * (w / 6.2)), w, bowlC);
          }
        }
      }
    }

    // Tortoiseshell pickguard
    for (let u = -20; u <= -1.5; u += 0.45) {
      for (let v = 1.8; v <= 10.2; v += 0.45) {
        const d = ((u + 11.5) * (u + 11.5)) / 82 + ((v - 5.8) * (v - 5.8)) / 18;
        if (d <= 1) {
          const sp = ((Math.round(u * 2) * 7 + Math.round(v * 2) * 13) & 7);
          putM(u, v, 6.9, sp === 0 ? 8 : sp < 3 ? 7 : 6);
        }
      }
    }

    // Oval dark soundhole with ivory rosette
    for (let du = -4.2; du <= 4.2; du += 0.4) {
      for (let dv = -5.6; dv <= 5.6; dv += 0.4) {
        const d = Math.hypot(du / 3.2, dv / 4.5);
        if (d <= 0.7) putM(-7 + du, dv, 6.75, 1);
        else if (d <= 1.0) putM(-7 + du, dv, 6.95, 10);
      }
    }

    // Gold tailpiece + ivory bridge
    for (let u = -26.5; u <= -22.2; u += 0.45) {
      for (let v = -3.4; v <= 3.4; v += 0.45) putM(u, v, 7.1, 13);
    }
    putM(-24.2, -1, 7.4, 12);
    for (let v = -5.0; v <= 5.0; v += 0.45) {
      putM(-16.8, v, 7.4, 9);
      putM(-16.8, v, 7.8, 10);
    }

    // Narrow dark ebony neck + frets
    for (let u = 0; u <= 22.5; u += 0.45) {
      const hw = 2.9 - (u / 22.5) * 0.4;
      const isFret = Math.abs(u % 3.5) < 0.3 && u > 1 && u < 21.5;
      for (let v = -hw - 0.6; v <= hw + 0.6; v += 0.45) {
        if (Math.abs(v) > hw) {
          for (let w = 3.5; w <= 6.8; w += 0.6) putM(u, v, w, v < 0 ? 10 : 2);
        } else {
          putM(u, v, 7.2, isFret ? 11 : 9);
        }
      }
    }

    // Headstock + 8 tuning pegs (4 per side)
    for (let u = 22.5; u <= 31; u += 0.45) {
      const hw = u > 29 ? 2.4 : 3.4;
      for (let v = -hw; v <= hw; v += 0.45) {
        putM(u, v, 6.8, v < -1.4 ? 4 : v > 1.4 ? 2 : 3);
        if (Math.abs(v) >= hw - 0.6 || u >= 30.2) {
          for (let w = 4.0; w <= 6.8; w += 0.6) putM(u, v, w, 2);
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const pu = 24.0 + i * 1.9;
      putM(pu, -4.4, 5.8, 11); putM(pu, -5.2, 5.8, 12);
      putM(pu, 4.4, 5.8, 11); putM(pu, 5.2, 5.8, 12);
    }

    // 4 paired fine string courses shimmering over soundhole
    for (let s = 0; s < 4; s++) {
      const bv = -1.8 + s * 1.2;
      const amp = Math.sin((t / N) * Math.PI * 10 + s * 1.7) * 0.6;
      for (let u = -23; u <= 23; u += 0.4) {
        const env = (u > -17 && u < 1.5) ? Math.sin(((u + 17) / 18.5) * Math.PI) : 0;
        const sparkle = env > 0.5 && ((t + s * 3) % 6 < 2);
        putM(u, bv + amp * env, 8.3, sparkle ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return mandolin_iso;
},
function(){
const sitar_iso = (() => {
  const S = 80;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#22121c", // 1 outline
    "#622e16", // 2 gourd deep
    "#a45624", // 3 gourd mid
    "#d8863a", // 4 gourd bright
    "#f8c674", // 5 gourd hi
    "#eee0c0", // 6 ivory inlay
    "#cea236", // 7 gold inlay mid
    "#ffe880", // 8 gold glint
    "#fffff8", // 9 white spark
    "#4c2418", // 10 dark wood trim
    "#bac4da", // 11 silver string
    "#926230", // 12 wooden peg
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function putS(u, v, w, c) {
    const k = 0.86;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const wavePos = (t / N) * Math.PI * 2 - Math.PI;

    // Bulbous round gourd resonator tumba (3D hemisphere bowl underneath + flat inlaid soundboard)
    for (let du = -13; du <= 13; du += 0.45) {
      for (let dv = -13; dv <= 13; dv += 0.45) {
        const d = Math.hypot(du / 12.8, dv / 12.4);
        if (d > 1.0) continue;
        let c = 3;
        if (dv > 5.5 || du < -7.5) c = 2;
        else if (dv < -4 && du > -7) c = 4;
        if (dv < -6.5 && du > -4 && du < 5) c = 5;
        if (d >= 0.72 && d <= 0.85) {
          const theta = Math.atan2(dv, du);
          const diff = Math.abs(Math.atan2(Math.sin(theta - wavePos), Math.cos(theta - wavePos)));
          c = diff < 0.48 ? 9 : diff < 1.0 ? 8 : (Math.round((theta + 4) * 5) & 1) === 0 ? 6 : 7;
        }
        if (d >= 0.34 && d <= 0.43 && ((Math.round(du + dv)) & 1) === 0) c = 6;
        putS(-16.5 + du, dv, 6.8, c);
        if (d >= 0.82) {
          const depthH = Math.sqrt(Math.max(0, 1 - d * d)) * 6.5;
          for (let w = 0; w <= 6.6; w += 0.6) {
            const scale = 0.62 + 0.38 * (w / 6.6);
            putS(-16.5 + du * scale, dv * scale, w + (w < 1 ? depthH * 0.2 : 0), dv > 1 || du < -4 ? 2 : 3);
          }
        }
      }
    }

    // Small upper gourd resonator near neck top
    for (let du = -4; du <= 4; du += 0.45) {
      for (let dv = -4; dv <= 4; dv += 0.45) {
        for (let dw = -3.2; dw <= 3.2; dw += 0.7) {
          if (du * du / 16 + dv * dv / 16 + dw * dw / 11 <= 1.0) {
            putS(25.5 + du, 4.8 + dv, 2.0 + dw, dw > 1 ? 4 : dv > 1 ? 2 : 3);
          }
        }
      }
    }

    // Ornate long dandi neck with ivory binding & curved brass frets
    for (let u = -5; u <= 30.5; u += 0.45) {
      const hw = 3.1 - ((u + 5) / 35.5) * 0.35;
      const isFret = Math.abs((u + 4) % 3) < 0.35 && u > -3 && u < 28.5;
      for (let v = -hw; v <= hw; v += 0.45) {
        let c = Math.abs(v) > hw - 0.65 ? 6 : isFret ? 7 : v < -1.4 ? 4 : v > 1.4 ? 2 : 3;
        putS(u, v, 6.8, c);
        if (Math.abs(v) >= hw - 0.6) {
          for (let w = 3.2; w <= 6.6; w += 0.6) putS(u, v, w, v < 0 ? 4 : 2);
        }
      }
    }

    // Carved ivory finial tip
    for (let u = 30; u <= 34; u += 0.45) {
      const hw = 2.6 - (u - 30) * 0.5;
      for (let v = -hw; v <= hw; v += 0.45) {
        putS(u, v, 6.5, u > 32.5 ? 9 : 6);
        putS(u, v, 5.2, 6);
      }
    }

    // Large lateral sitar pegs + small taraf pegs
    const bigPegs = [17.5, 22.0, 26.0, 29.0];
    for (let i = 0; i < bigPegs.length; i++) {
      const pu = bigPegs[i];
      const side = (i & 1) === 0 ? -1 : 1;
      for (let v = 2.6; v <= 7.8; v += 0.45) putS(pu, side * v, 5.4, 12);
      putS(pu, side * 8.2, 5.6, 6);
      putS(pu - 0.6, side * 8.2, 5.6, 6);
      putS(pu + 0.6, side * 8.2, 5.6, 7);
    }
    for (let i = 0; i < 6; i++) {
      const pu = -1 + i * 2.8;
      putS(pu, 3.8, 5.2, 12);
      putS(pu, 4.9, 5.2, 6);
    }

    // Jawari ivory bridge
    for (let v = -3.8; v <= 3.8; v += 0.45) {
      putS(-18.5, v, 7.6, 6);
      putS(-18.5, v, 7.1, 6);
    }
    putS(-18.5, -1.8, 7.9, 9);

    // Shimmering long silver strings
    for (let s = 0; s < 3; s++) {
      const bv = -1.25 + s * 1.25;
      const amp = Math.sin((t / N) * Math.PI * 10 + s * 1.9) * 0.65;
      for (let u = -18.5; u <= 28.5; u += 0.4) {
        const env = (u > -17.5 && u < 27.5) ? Math.sin(((u + 17.5) / 45) * Math.PI) : 0;
        putS(u, bv + amp * env, 8.2, (Math.abs(amp) > 0.45 && s === 1) ? 9 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return sitar_iso;
},
function(){
const balalaika_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#22121c", // 1 outline
    "#925e2e", // 2 pale wood deep
    "#ce9856", // 3 pale wood mid
    "#eec680", // 4 pale wood bright
    "#ffe8ae", // 5 wood hi
    "#42241a", // 6 pickguard / soundhole deep
    "#724228", // 7 dark wood strip
    "#d6deee", // 8 silver string / peg
    "#fffff8", // 9 white glint
    "#c23630", // 10 red folk trim
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function putL(u, v, w, c) {
    const k = 0.87;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Iconic thick 3D equilateral triangular wooden body (u=-26..4)
    for (let u = -26; u <= 4; u += 0.45) {
      const k = (u + 26) / 30;
      const halfV = Math.max(2.0, (1 - k) * 17.5);
      for (let v = -halfV; v <= halfV; v += 0.45) {
        if (u < -24.5 && Math.abs(v) > 15.6) continue;
        const onEdge = Math.abs(v) > halfV - 1.2 || u < -24.4;
        let c = 3;
        if (onEdge) c = 7;
        else if (u < -18.5) c = 6;
        else if (((Math.round(v + 30)) % 5) === 0 && v < 8) c = 4;
        else if (v < -3) c = 4;
        if (v < -7.5 && u > -17 && u < -9 && !onEdge) c = 5;
        putL(u, v, 6.8, c);
        if (onEdge) {
          for (let w = 0; w <= 6.5; w += 0.55) {
            putL(u, v, w, u < -24 ? 2 : v > 0 ? 2 : 7);
          }
        }
      }
    }

    // Small round soundhole with red folk trim ring
    for (let du = -3.8; du <= 3.8; du += 0.4) {
      for (let dv = -3.8; dv <= 3.8; dv += 0.4) {
        const d = Math.hypot(du, dv);
        if (d <= 2.1) putL(-9.5 + du, dv, 6.95, 1);
        else if (d <= 3.2) putL(-9.5 + du, dv, 7.1, 10);
      }
    }
    // Bridge bar
    for (let v = -3.8; v <= 3.8; v += 0.45) {
      putL(-17.5, v, 7.5, 5);
      putL(-17.5, v, 7.0, 2);
    }
    putL(-17.5, 0, 7.7, 9);

    // Thin slender neck (u=2..24.5)
    for (let u = 2; u <= 24.5; u += 0.45) {
      const isFret = Math.abs((u - 2) % 3.5) < 0.3 && u < 23.5;
      for (let v = -2.0; v <= 2.0; v += 0.45) {
        putL(u, v, 7.1, isFret ? 8 : v > 0.6 ? 6 : 7);
        if (Math.abs(v) > 1.5) {
          for (let w = 4.0; w <= 6.9; w += 0.6) putL(u, v, w, v < 0 ? 7 : 2);
        }
      }
    }

    // Triangular flared headstock + 3 tuning pegs
    for (let u = 24.5; u <= 32; u += 0.45) {
      const hw = 2.0 + ((u - 24.5) / 7.5) * 2.1;
      for (let v = -hw; v <= hw; v += 0.45) {
        putL(u, v, 6.9, v < -1 ? 4 : v > 1.5 ? 2 : 3);
        if (Math.abs(v) >= hw - 0.6 || u >= 31.2) {
          for (let w = 4.2; w <= 6.8; w += 0.6) putL(u, v, w, 2);
        }
      }
    }
    for (const [pu, pv] of [[27.0, -4.6], [30.0, -5.0], [28.5, 4.9]]) {
      putL(pu, pv, 5.8, 8);
      putL(pu, pv + Math.sign(pv), 5.8, 9);
    }

    // 3 plucked vibrating strings over round soundhole
    for (let s = 0; s < 3; s++) {
      const bv = -1.1 + s * 1.1;
      const pluck = (t >= s * 6 && t < s * 6 + 6);
      const local = (t - s * 6 + N) % N;
      const amp = pluck ? Math.sin(local * 2.4) * (1 - local / 7) * 1.4 : 0;
      for (let u = -17.5; u <= 25; u += 0.4) {
        const env = (u > -16.5 && u < 23.5) ? Math.sin(((u + 16.5) / 40) * Math.PI) : 0;
        putL(u, bv + amp * env, 8.2, pluck && local < 3 ? 9 : 8);
      }
    }

    flush();
    return canvas;
  };
})();
return balalaika_iso;
},
function(){
const lute_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#22141c", // 1 outline
    "#66361a", // 2 lute deep
    "#a4602c", // 3 lute mid
    "#d6924c", // 4 lute bright
    "#f8ca7e", // 5 lute hi
    "#4a261a", // 6 soundhole shadow
    "#d8b26c", // 7 carved rosette
    "#fff0ac", // 8 rosette glow
    "#d6dcec", // 9 string silver
    "#fffff8", // 10 white glint
    "#885a30", // 11 wooden peg
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function putL(u, v, w, c) {
    const k = 0.87;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    function maxV(u) {
      if (u < -27 || u > 4) return -1;
      const k = (u + 27) / 31;
      return 14.8 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9 + 0.16);
    }

    // Pear-shaped ribbed bowl lute body
    for (let u = -27; u <= 4; u += 0.45) {
      const mv = maxV(u);
      for (let v = -mv; v <= mv; v += 0.45) {
        const dr = Math.abs(v) / Math.max(1, mv);
        let c = 3;
        if (dr > 0.86) c = v < 0 ? 4 : 2;
        else if (v < -6.5 && u > -19 && u < -8) c = 5;
        else if (v < -3.5 && u > -23) c = 4;
        else if (v > 5.5 || u < -22) c = 2;
        putL(u, v, 7.2, c);
        if (dr > 0.84 || u < -25.5) {
          for (let w = 0; w <= 7.0; w += 0.55) {
            const bowlC = ((Math.round((v + 20) * 0.7)) & 1) === 0 ? 2 : 3;
            putL(u, v * (0.58 + 0.42 * (w / 7.0)), w, bowlC);
          }
        }
      }
    }

    // Ornate carved pierced rosette with breathing golden glow
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    for (let du = -5.0; du <= 5.0; du += 0.4) {
      for (let dv = -5.0; dv <= 5.0; dv += 0.4) {
        const d = Math.hypot(du, dv);
        if (d <= 4.1) {
          const lace = (((Math.round(du + 6) + Math.round(dv + 6)) & 1) === 0) &&
                       (Math.abs(du) < 3.2 || Math.abs(dv) < 3.2);
          if (d > 3.0) putL(-8 + du, dv, 7.4, pulse > 0.6 ? 8 : 7);
          else putL(-8 + du, dv, 7.3, lace ? (pulse > 0.75 ? 10 : 7) : 6);
        }
      }
    }

    // Bridge bar
    for (let v = -5.0; v <= 5.0; v += 0.45) {
      putL(-18.5, v, 7.7, 6);
      putL(-18.5, v, 8.0, 7);
    }

    // Wide flat medieval neck + tied gut frets
    for (let u = 2; u <= 21.5; u += 0.45) {
      const hw = 3.4 - ((u - 2) / 19.5) * 0.4;
      const isFret = Math.abs((u - 2) % 3.2) < 0.3 && u > 3 && u < 20.5;
      for (let v = -hw; v <= hw; v += 0.45) {
        putL(u, v, 7.4, isFret ? 7 : Math.abs(v) > hw - 0.7 ? 2 : v > 0.8 ? 6 : 3);
        if (Math.abs(v) > hw - 0.65) {
          for (let w = 4.2; w <= 7.2; w += 0.6) putL(u, v, w, v < 0 ? 4 : 2);
        }
      }
    }

    // Iconic backward-angled lute pegbox bending sharply downward-back (in -w/+v)
    for (let s = 0; s <= 10.5; s += 0.45) {
      const pu = 21.5 + s * 0.72;
      const pv = s * 0.82;
      const pw = 6.8 - s * 0.35;
      const hw = 2.4 - s * 0.08;
      for (let w = -hw; w <= hw; w += 0.45) {
        putL(pu + w * 0.7, pv - w * 0.7, pw, w < -0.9 ? 4 : w > 0.9 ? 2 : 3);
        putL(pu + w * 0.7, pv - w * 0.7, pw - 1.4, 2);
      }
    }
    for (let i = 0; i < 4; i++) {
      const pu = 23.0 + i * 1.9;
      const pv = 2.0 + i * 2.1;
      const pw = 6.2 - i * 0.75;
      putL(pu + 2.0, pv - 1.4, pw, 11);
      putL(pu + 2.8, pv - 1.9, pw, 5);
      putL(pu - 2.0, pv + 1.4, pw, 11);
      putL(pu - 2.8, pv + 1.9, pw, 5);
    }

    // Gently waving paired lute strings
    for (let s = 0; s < 4; s++) {
      const bv = -1.8 + s * 1.2;
      const amp = Math.sin((t / N) * Math.PI * 2 - s * 0.9) * 0.75;
      for (let u = -18.5; u <= 21.5; u += 0.4) {
        const env = (u > -17.5 && u < 20.5) ? Math.sin(((u + 17.5) / 38) * Math.PI) : 0;
        putL(u, bv + amp * env, 8.4, s === 1 && Math.abs(amp) > 0.5 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return lute_iso;
},
function(){
const erhu_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c121e", // 1 outline
    "#281e26", // 2 ebony deep
    "#48363e", // 3 ebony mid
    "#725c66", // 4 ebony hi
    "#907656", // 5 snakeskin dark
    "#d6bc92", // 6 snakeskin light
    "#f4e0b8", // 7 snakeskin cream hi
    "#92562a", // 8 bamboo bow deep
    "#ce8a46", // 9 bamboo bow mid
    "#f4c67c", // 10 bamboo bow hi
    "#d8deec", // 11 white hair shade
    "#fffffa", // 12 white hair bright
    "#c23438", // 13 red silk tie
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 69;

  function pset(x, y, z, c) {
    const k = 0.90;
    const sx = Math.round(cx + (x - y) * k);
    const sy = Math.round(cy + (x + y) * 0.5 * k - z * k);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) pset(x, y, z1, cTop);
      for (let z = z0; z <= z1; z += 0.5) pset(x, y1, z, cLeft);
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) pset(x1, y, z, cRight);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bowShift = Math.sin((t / N) * Math.PI * 2) * 8.0;
    const swayX = -10.5 + Math.sin((t / N) * Math.PI * 2) * 0.8;

    // Small ebony pedestal base under hexagonal resonator
    box(swayX - 5.5, swayX + 5.5, -4.5, 4.5, 0, 3.0, 4, 3, 2);

    // Tall slender ebony neck standing upright (z=4..56)
    box(swayX - 1.6, swayX + 1.6, -1.6, 1.6, 3.0, 56.0, 4, 3, 2);
    // Decorative curved finial tip at top
    box(swayX - 2.3, swayX + 2.3, -2.0, 2.0, 55.5, 58.5, 4, 3, 2);
    pset(swayX - 1.5, 0, 59.2, 12);

    // Two long ebony tuning pegs protruding left (-x)
    for (const pz of [45.0, 51.5]) {
      box(swayX - 11.5, swayX - 1.5, -1.2, 1.2, pz - 1.2, pz + 1.2, 4, 3, 2);
      box(swayX - 13.5, swayX - 11.0, -2.0, 2.0, pz - 2.2, pz + 2.2, 4, 3, 2);
    }

    // Crimson silk qianjin binding loop
    box(swayX - 2.0, swayX + 2.0, -2.0, 2.0, 34.5, 36.8, 13, 13, 13);
    pset(swayX - 0.5, 2.1, 36.0, 12);

    // Hexagonal 3D snakeskin resonator drum (axis along y, snakeskin face on front-left +y=6.5)
    for (let dz = -8.5; dz <= 8.5; dz += 0.45) {
      const hw = Math.abs(dz) > 4.2 ? 9.5 - (Math.abs(dz) - 4.2) * 1.1 : 9.5;
      for (let dx = -hw; dx <= hw; dx += 0.45) {
        const isEdge = Math.abs(dx) >= hw - 1.4 || Math.abs(dz) >= 7.1;
        let c = 6;
        if (isEdge) c = 2;
        else {
          const pat = (Math.abs(Math.round(dx + dz)) % 4 === 0) || (Math.abs(Math.round(dx - dz)) % 4 === 0);
          if (pat) c = 5;
          else if (dx < -1.5 && dz > 1.5) c = 7;
        }
        pset(swayX + dx, 6.5, 11.5 + dz, c);
        if (isEdge) {
          for (let y = -5.5; y <= 6.2; y += 0.55) {
            pset(swayX + dx, y, 11.5 + dz, dz > 4 ? 4 : dx > 2 ? 2 : 3);
          }
        }
      }
    }
    // Small wood bridge on snakeskin face
    box(swayX - 1.4, swayX + 1.4, 6.5, 8.0, 10.2, 12.8, 4, 4, 2);

    // Two taut vertical silver strings running down to bridge
    for (let z = 12.0; z <= 53.0; z += 0.5) {
      pset(swayX + 1.8, 7.6, z, 11);
      pset(swayX + 3.4, 7.6, z, 12);
    }

    // White horsehair bow extending rightward (+x), gliding left-right across strings
    const bx0 = -10 + bowShift;
    const bx1 = 22 + bowShift;
    for (let x = bx0; x <= bx1; x += 0.45) {
      const k = (x - bx0) / (bx1 - bx0);
      const arch = Math.sin(k * Math.PI) * 3.6;
      pset(x, 8.0, 23.0 + arch, 9);
      pset(x, 8.0, 23.8 + arch, 10);
      pset(x, 8.0, 22.2 + arch, 8);
      // White hair ribbon
      pset(x, 7.8, 21.0, 11);
      pset(x, 7.8, 21.7, 12);
    }
    // Frog grip at right end & tip tie at left
    box(bx1 - 3.0, bx1 + 0.5, 7.0, 8.8, 20.0, 23.5, 3, 2, 2);
    pset(bx1 - 1.2, 9.0, 21.5, 13);
    box(bx0 - 1.0, bx0 + 0.8, 7.0, 8.6, 20.5, 23.0, 8, 8, 8);

    flush();
    return canvas;
  };
})();
return erhu_iso;
},
function(){
const oboe_iso = (() => {
  const S = 80;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#181220", // 1 outline
    "#1a1a28", // 2 grenadilla deep
    "#303248", // 3 black wood mid
    "#525676", // 4 black wood sheen
    "#8894b2", // 5 silver shade
    "#cedaee", // 6 silver mid
    "#ffffff", // 7 pure white glint
    "#b07a44", // 8 cane reed
    "#e8bc74", // 9 reed hi
    "#ba2e34", // 10 red cork wrap
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Oriented along diagonal up-right in 2:1 iso
  function putO(u, v, w, c) {
    const k = 0.80;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const sheenU = -27 + (t / N) * 56;

    // 3D cylindrical grenadilla woodwind tube with flared lower bell
    for (let u = -29; u <= 26; u += 0.45) {
      let r = 3.5 - ((u + 29) / 55) * 1.1;
      if (u < -19) {
        const k = (-19 - u) / 10;
        r = 3.5 + k * k * 4.4;
      }
      const isRing = Math.abs(u + 19) < 0.8 || Math.abs(u + 1.5) < 0.8 || Math.abs(u - 23.5) < 0.8;
      for (let s = 0; s < 28; s++) {
        const a = (s / 28) * Math.PI * 2;
        const v = Math.cos(a) * r;
        const w = Math.sin(a) * r;
        if (v < -r * 0.25 && w < -r * 0.25) continue;
        let c = w > r * 0.35 ? 4 : v > r * 0.3 ? 2 : 3;
        if (w > r * 0.5 && Math.abs(u - sheenU) < 3.0) c = 7;
        if (isRing) c = w > r * 0.35 ? 7 : v > r * 0.3 ? 5 : 6;
        putO(u, v, w, c);
      }
    }
    // Hollow dark open bell rim at u=-29
    for (let v = -7; v <= 7; v += 0.45) {
      for (let w = -7; w <= 7; w += 0.45) {
        const d = Math.hypot(v, w);
        if (d <= 5.2) putO(-29.2, v, w, 1);
        else if (d <= 7.8) putO(-29.2, v, w, 6);
      }
    }

    // Red cork wrap & silver staple + cane double reed
    for (let u = 26; u <= 29; u += 0.45) {
      for (let s = 0; s < 16; s++) {
        const a = (s / 16) * Math.PI * 2;
        putO(u, Math.cos(a) * 1.6, Math.sin(a) * 1.6, u < 27.6 ? 10 : 6);
      }
    }
    for (let u = 29; u <= 33.8; u += 0.45) {
      const hw = 1.6 + (u - 29) * 0.22;
      for (let v = -hw; v <= hw; v += 0.4) {
        putO(u, v, 0.4, v < 0 ? 9 : 8);
        putO(u, v, -0.4, 8);
      }
    }

    // Slender silver linkage rod rail along side
    for (let u = -18; u <= 21; u += 0.5) putO(u, -3.9, 1.5, 5);

    // 7 delicate raised silver keys opening/closing top-to-bottom
    const activeKey = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const ku = 17.5 - i * 5.6;
      const open = i === activeKey || (i === (activeKey + 6) % 7 && (t % 4 < 2));
      const wTop = (open ? 4.8 : 3.5);
      for (let du = -1.6; du <= 1.6; du += 0.4) {
        for (let dv = -1.6; dv <= 1.6; dv += 0.4) {
          if (du * du + dv * dv <= 2.6) {
            putO(ku + du, -0.8 + dv, wTop, open ? 7 : dv > 0.5 ? 5 : 6);
            putO(ku + du, -0.8 + dv, wTop - 0.8, 5);
          }
        }
      }
      if (i >= 4) {
        putO(ku, 3.8, 1.4, 6);
        putO(ku + 0.9, 4.2, 1.6, i === activeKey ? 7 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return oboe_iso;
},
function(){
const bassoon_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#5e1e1a", // 2 reddish wood deep
    "#9a3626", // 3 reddish wood mid
    "#ce5c38", // 4 reddish wood bright
    "#f49866", // 5 wood hi
    "#7e8aa6", // 6 silver shade
    "#cedaee", // 7 silver mid
    "#fffffc", // 8 ivory rim / glint
    "#e8c686", // 9 cane reed
    "#caeaff", // 10 tone puff pale blue
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 36, cy = 67;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function cylZ(bx, by, z0, z1, r, cBright, cMid, cDark, bandZs, cBandB, cBandD) {
    for (let z = z0; z <= z1; z += 0.4) {
      const lean = (z - 28) * -0.05;
      const isBand = bandZs && bandZs.some(bz => Math.abs(z - bz) < 1.0);
      for (let s = 0; s < 52; s++) {
        const a = (s / 52) * Math.PI * 2;
        const dx = Math.cos(a), dy = Math.sin(a);
        if (dx < -0.35 && dy < -0.35) continue;
        let c = dy > 0.35 ? cMid : dx > 0.35 ? cDark : cBright;
        if (isBand) c = dy > 0.25 ? cBandB : cBandD;
        pset(bx + lean + dx * r, by + dy * r, z, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    // U-shaped silver boot cap at bottom (z=0..8)
    for (let x = -7.5; x <= 7.5; x += 0.45) {
      for (let y = -4.2; y <= 4.2; y += 0.45) {
        const bot = x * x / 56 + y * y / 18;
        if (bot > 1.0) continue;
        for (let z = 0; z <= 8.0; z += 0.5) {
          if (z < 3.5 && bot > (z / 3.5) * 0.9 + 0.1) continue;
          const c = x > 3.5 || z < 2.0 ? 6 : x < -3.0 && z > 3.5 ? 8 : 7;
          pset(x, y, z, c);
        }
      }
    }

    // Left taller bell joint wooden tube
    cylZ(-3.8, 0, 7.5, 53.5, 4.0, 5, 4, 2, [20, 38], 7, 6);
    // Ivory bell ring cap at top of left tube
    const topLean = (53.5 - 28) * -0.05;
    for (let dx = -4.8; dx <= 4.8; dx += 0.45) {
      for (let dy = -4.8; dy <= 4.8; dy += 0.45) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.8) {
          for (let z = 53.5; z <= 56.5; z += 0.5) {
            pset(-3.8 + topLean + dx, dy, z, z > 55.2 ? (d < 3.0 ? 1 : 8) : (dx > 1.8 ? 6 : 7));
          }
        }
      }
    }

    // Right shorter wing tube paired beside bell tube
    cylZ(3.8, 0.5, 7.5, 43.0, 3.8, 4, 3, 2, [20, 32], 7, 6);

    // Curved silver S-shaped bocal mouthpiece curving up & rightward
    const bLean = (43 - 28) * -0.05;
    for (let i = 0; i <= 26; i++) {
      const p = i / 26;
      const bx = 4.0 + bLean + p * 16.5;
      const by = 0.5 - p * 3.0;
      const bz = 43.0 + Math.sin(p * Math.PI * 0.85) * 9.5 + p * 2.5;
      for (let dr = -0.9; dr <= 0.9; dr += 0.45) {
        pset(bx, by + dr * 0.6, bz + dr, dr > 0.3 ? 8 : dr < -0.3 ? 6 : 7);
      }
    }
    // Cane double reed at tip
    for (let dx = 0; dx <= 3.6; dx += 0.45) {
      for (let dz = -1.2; dz <= 1.2; dz += 0.45) {
        pset(20.0 + dx, -2.5, 45.2 + dz, dz > 0 ? 8 : 9);
      }
    }

    // Delicate silver keys animating sequentially along both front tubes
    const active = Math.floor((t / N) * 6);
    const keyZs = [16, 22, 27, 32, 37, 42];
    for (let i = 0; i < 6; i++) {
      const kz = keyZs[i];
      const lean = (kz - 28) * -0.05;
      const moved = i === active;
      const kx = (i % 2 === 0 ? -2.2 : 5.2) + lean + (moved ? 0.8 : 0);
      for (let dx = -1.3; dx <= 1.3; dx += 0.45) {
        for (let dz = -1.2; dz <= 1.2; dz += 0.45) {
          pset(kx + dx, 4.3, kz + dz, moved ? 8 : dz < -0.4 ? 6 : 7);
        }
      }
    }
    // Vertical silver linkage rods
    for (let z = 14; z <= 43; z += 0.5) {
      const lean = (z - 28) * -0.05;
      pset(-0.2 + lean, 4.1, z, 6);
      pset(6.8 + lean, 4.1, z, 6);
    }

    // Pale tone particles drifting upward from top ivory bell rim
    const topSX = cx + (-3.8 + topLean);
    const topSY = cy + (-3.8 + topLean) * 0.5 - 58;
    for (let p = 0; p < 3; p++) {
      const prog = ((t / N) + p * 0.33) % 1;
      const px = topSX + Math.sin(prog * Math.PI * 2 + p) * 4.5;
      const py = topSY - prog * 7.0;
      const pc = prog < 0.5 ? 8 : 10;
      gset(px, py, pc);
      if (prog < 0.65) gset(px + 1, py, pc);
    }

    flush();
    return canvas;
  };
})();
return bassoon_iso;
},
function(){
const piccolo_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#161220", // 1 outline
    "#1a1a28", // 2 ebony deep
    "#30344a", // 3 ebony mid
    "#525878", // 4 ebony sheen
    "#8894b0", // 5 silver shade
    "#cedaf0", // 6 silver bright
    "#ffffff", // 7 crisp white specular
    "#ceecff", // 8 glint tint
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 42;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    // Sleek 2:1 isometric cylinder running left-back to right-front along x (-28..28)
    const sheenX = -25 + (t / N) * 52;
    for (let x = -28; x <= 28; x += 0.45) {
      const taper = x > 0 ? ((x / 28) * 0.9) : 0;
      const r = 5.4 - taper;
      const isCap = x < -24.0;
      const isJoint = (x > -7 && x < -4.2) || x > 25.0;
      for (let s = 0; s < 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        const y = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        if (y < -r * 0.25 && z < -r * 0.25) continue;
        let c = z > r * 0.35 ? 4 : y > r * 0.3 ? 2 : 3;
        if (isCap || isJoint) c = z > r * 0.35 ? 7 : y > r * 0.3 ? 5 : 6;
        else if (z > r * 0.48 && Math.abs(x - sheenX) < 3.0) c = 7;
        else if (z > r * 0.48 && Math.abs(x - sheenX) < 5.5) c = 8;
        pset(x, y, z, c);
      }
    }
    // End cap disc face on far left (x=-28)
    for (let y = -5.2; y <= 5.2; y += 0.45) {
      for (let z = -5.2; z <= 5.2; z += 0.45) {
        if (y * y + z * z <= 27) pset(-28.2, y, z, z > 1.5 ? 7 : 5);
      }
    }
    // Tail hole on far right (x=28)
    for (let y = -4.2; y <= 4.2; y += 0.45) {
      for (let z = -4.2; z <= 4.2; z += 0.45) {
        const d = Math.hypot(y, z);
        if (d <= 2.6) pset(28.3, y, z, 1);
        else if (d <= 4.4) pset(28.3, y, z, 5);
      }
    }

    // Embouchure lip hole on top of headjoint (x=-19..-13)
    for (let x = -19; x <= -13; x += 0.45) {
      for (let y = -1.8; y <= 1.8; y += 0.4) {
        const edge = Math.abs(x + 16) > 2.2 || Math.abs(y) > 1.2;
        pset(x, y, 5.5, edge ? (x < -16 ? 7 : 4) : 1);
      }
    }

    // Silver key mechanism rod along top-front edge
    for (let x = -3; x <= 23; x += 0.45) {
      pset(x, -4.6, 4.3, 6);
      pset(x, -4.6, 3.6, 5);
    }

    // 7 round silver keys popping lightly up and down sequentially
    const active = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const kx = -1 + i * 3.8;
      const isUp = (i === active || i === (active + 3) % 7);
      const kz = 5.4 + (isUp ? 1.8 : 0.3);
      for (let dx = -1.3; dx <= 1.3; dx += 0.4) {
        for (let dy = -1.5; dy <= 1.5; dy += 0.4) {
          if (dx * dx + dy * dy <= 2.2) {
            pset(kx + dx, dy + 0.5, kz, isUp ? 7 : dy > 0.5 ? 5 : 6);
            pset(kx + dx, dy + 0.5, kz - 0.8, 5);
          }
        }
      }
      pset(kx, -2.5, 4.4, 6);
    }

    // Crisp traveling star glint above top edge of piccolo
    if (sheenX > -24 && sheenX < 24) {
      const sx = cx + sheenX;
      const sy = cy + sheenX * 0.5 - 10;
      gset(sx, sy, 7);
      gset(sx, sy - 1.5, 8);
      gset(sx - 1.5, sy, 8);
      gset(sx + 1.5, sy, 8);
    }

    flush();
    return canvas;
  };
})();
return piccolo_iso;
},
function(){
const bagpipes_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c121e", // 1 outline
    "#881622", // 2 tartan red deep
    "#ce2c34", // 3 tartan red mid
    "#f45c58", // 4 tartan red bright
    "#144a30", // 5 tartan green deep
    "#287e4c", // 6 tartan green mid
    "#e8c648", // 7 gold line / ferrule
    "#ffec90", // 8 gold hi
    "#1c1c2a", // 9 black pipe deep
    "#383a52", // 10 black pipe mid
    "#626888", // 11 black pipe hi
    "#fffff8", // 12 white spark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 54;

  function pset(x, y, z, c) {
    const k = 0.72;
    const sx = Math.round(cx + (x - y) * k);
    const sy = Math.round(cy + (x + y) * 0.5 * k - z * k);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function pipe(x0, y0, z0, x1, y1, z1, r0, r1) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const px = x0 + (x1 - x0) * s;
      const py = y0 + (y1 - y0) * s;
      const pz = z0 + (z1 - z0) * s;
      const r = r0 + (r1 - r0) * s;
      const isFerrule = Math.abs(s - 0.14) < 0.045 || Math.abs(s - 0.52) < 0.045 || Math.abs(s - 0.88) < 0.045;
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2;
        const dx = Math.cos(ang), dy = Math.sin(ang);
        let c = dx < -0.25 ? 11 : dy > 0.35 ? 9 : 10;
        if (isFerrule) c = dx < 0 ? 8 : 7;
        pset(px + dx * r, py + dy * r, pz, c);
      }
    }
    pset(x1, y1, z1 + 0.5, 12);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const puff = Math.sin((t / N) * Math.PI * 2);
    const rx = 15.5 + puff * 1.9;
    const ry = 10.0 + puff * 1.4;
    const rz = 11.2 + puff * 1.9;

    // 3 tall black drone pipes rising upward from the tartan bag
    pipe(-9.0, -3.5, 19.0, -21.0, -10.0, 50.0, 2.3, 3.0);
    pipe(-2.5, -4.5, 21.0, -6.5, -10.5, 48.0, 1.9, 2.5);
    pipe(4.5, -3.5, 20.0, 8.5, -7.5, 44.0, 1.9, 2.5);

    // Horizontal red silk connecting cord between drone pipes
    for (let s = 0; s <= 32; s++) {
      const k = s / 32;
      const lx = -16.5 + k * 23.0;
      const ly = -7.5;
      const lz = 37.5 - Math.sin(k * Math.PI) * 3.5;
      pset(lx, ly, lz, 3);
      pset(lx, ly, lz - 0.8, 2);
    }

    // Hanging melody chanter pipe going down-right
    pipe(12.0, 3.5, 10.0, 21.0, 10.0, -3.5, 1.6, 2.4);
    // Blowpipe rising on right side
    pipe(11.5, -1.5, 16.5, 20.5, -5.0, 28.0, 1.4, 1.6);

    // Plump 3D red-and-green tartan plaid air bag inflating & deflating!
    for (let dx = -rx; dx <= rx; dx += 0.45) {
      for (let dy = -ry; dy <= ry; dy += 0.45) {
        const taper = dx > 4 ? 1 - (dx - 4) * 0.032 : 1.0;
        const n2 = (dx / rx) ** 2 + (dy / (ry * taper)) ** 2;
        if (n2 > 1.0) continue;
        const zSpan = rz * taper * Math.sqrt(Math.max(0, 1 - n2));
        for (let dz = -zSpan; dz <= zSpan; dz += (n2 > 0.72 || dy > ry * taper * 0.65 ? 0.65 : Math.max(0.8, zSpan * 1.9))) {
          if (dz < -zSpan + 0.5 && dy < 0) continue;
          const gx = (Math.round(dx + 32) % 7);
          const gy = (Math.round(dy + dz + 32) % 7);
          const gX = gx < 2.6, gY = gy < 2.6;
          const isGold = gx === 5 || gy === 5;
          let c = 3;
          if (isGold) c = (dz < -2 || dy > 4) ? 7 : 8;
          else if (gX && gY) c = 5;
          else if (gX || gY) c = 6;
          else c = 3;
          if (dz < -3 || dy > 4.5) {
            if (c === 3) c = 2;
            else if (c === 6) c = 5;
            else if (c === 8) c = 7;
          } else if (dz > 5 && dx < 3 && c === 3) c = 4;
          pset(dx, dy, 12.5 + dz, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return bagpipes_iso;
},
function(){
const sousaphone_iso = (() => {
  const S = 82;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#24141c", // 1 outline
    "#884c12", // 2 brass deep shadow
    "#c27e1c", // 3 brass mid shadow
    "#ecb22c", // 4 brass rich gold
    "#ffe060", // 5 brass bright gold
    "#fffac4", // 6 brass specular
    "#ffffff", // 7 pure white glint
    "#522a10", // 8 deep bell throat
    "#c2cce2", // 9 silver valve caps
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 62;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const sway = Math.sin((t / N) * Math.PI * 2) * 1.1;
    const glintAng = (t / N) * Math.PI * 2;

    // 3D torus brass coil loop wrapping around vertical plane
    const majR = 14.5, cz = 18.0;
    for (let u = 0; u < 100; u++) {
      const th = (u / 100) * Math.PI * 2;
      const minR = 4.6 + (Math.cos(th) < 0 ? 1.1 : -0.4);
      const bx = Math.cos(th) * majR;
      const bz = cz + Math.sin(th) * majR;
      for (let v = 0; v < 36; v++) {
        const ph = (v / 36) * Math.PI * 2;
        const rOut = Math.cos(ph) * minR;
        const px = bx + Math.cos(th) * rOut;
        const py = Math.sin(ph) * minR;
        const pz = bz + Math.sin(th) * rOut;
        const top = Math.sin(th) * Math.cos(ph);
        let c = top > 0.35 ? 5 : top < -0.4 || pz < 10 ? 2 : 4;
        if (py > 2.2 && top < 0.2) c = 3;
        if (top > 0.65 && bx < 0) c = 6;
        pset(px, py, pz, c);
      }
    }

    // Center valve cluster + 3 silver valve buttons + curved mouthpiece leadpipe
    for (let vx = -2; vx <= 7; vx += 3.5) {
      for (let z = 11.5; z <= 21.5; z += 0.5) {
        for (let a = 0; a < 14; a++) {
          const ang = (a / 14) * Math.PI * 2;
          pset(vx + Math.cos(ang) * 1.2, 2.0 + Math.sin(ang) * 1.2, z, z > 19.5 ? 9 : Math.cos(ang) > 0.3 ? 2 : 4);
        }
      }
      pset(vx, 2.0, 22.0, 7);
    }
    for (let i = 0; i <= 16; i++) {
      const p = i / 16;
      const mx = 7.5 + p * 10.5;
      const my = 2.0 + p * 2.5;
      const mz = 15.5 + Math.sin(p * Math.PI * 0.8) * 3.0;
      pset(mx, my, mz, 5);
      pset(mx, my, mz - 0.8, 3);
    }
    pset(18.5, 4.5, 17.5, 9);
    pset(19.0, 4.5, 18.0, 7);

    // Huge forward-facing golden sousaphone bell soaring above the coil!
    const bellCx = -1.5 + sway, bellCy = 4.5, bellCz = 40.0;
    const bellR = 14.5;
    for (let dy = -bellR; dy <= bellR; dy += 0.35) {
      for (let dz = -bellR; dz <= bellR; dz += 0.35) {
        const d = Math.hypot(dy, dz);
        if (d > bellR) continue;
        const rn = d / bellR;
        const curveBack = (1 - rn * rn) * -8.5;
        const a = Math.atan2(dz, dy);
        let c = 4;
        if (rn > 0.85) c = (dz > 2 && dy < 4) ? 6 : (dz < -5 || dy > 6) ? 2 : 5;
        else if (rn < 0.28) c = 8;
        else if (rn < 0.46) c = 2;
        else {
          c = (dy < 0 && dz > -2) ? 5 : (dy > 4 || dz < -4) ? 3 : 4;
          const diff = Math.abs(Math.atan2(Math.sin(a - glintAng), Math.cos(a - glintAng)));
          if (diff < 0.34 && rn > 0.48 && rn < 0.85) c = 6;
          if (diff < 0.14 && rn > 0.56 && rn < 0.80) c = 7;
        }
        pset(bellCx + dy, bellCy + curveBack, bellCz + dz, c);
        if (rn > 0.88) {
          for (let b = -3.0; b <= 0; b += 0.6) pset(bellCx + dy, bellCy + b, bellCz + dz, 3);
        }
      }
    }
    pset(bellCx - 8.5, bellCy - 0.5, bellCz + 8.5, 7);

    flush();
    return canvas;
  };
})();
return sousaphone_iso;
}
]);
