window.pixelBatch("2971-iso",[
function(){
const tonguedepressor_iso = (() => {
  // 舌圧子　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#201412", // 1 K outline
    "#885630", // 2 wood edge deep
    "#b6804c", // 3 wood shade
    "#daa86c", // 4 wood mid tan
    "#f0c890", // 5 wood bright
    "#fce8c0", // 6 wood sheen
    "#fffcec", // 7 pale glint
    "#c69258"  // 8 grain streak
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const bobZ = Math.sin(phase) * 0.10;
    const shinePos = -24 + ((t * 1.9) % 70);
    const ox = 40, oy = 42;

    // Flat wooden spatula laid along iso axis (u: -28..28), gently pitching tip up-right!
    function proj(u, v, z) {
      const lift = (u + 28) * bobZ;
      return [ox + u * 0.86 - v * 0.86, oy + u * -0.43 + v * 0.43 - (z + lift), u * -0.3 + v * 1.1 + z * 0.1];
    }

    const halfLen = 20.5, rad = 11.4;
    for (let u = -halfLen - rad; u <= halfLen + rad; u += 0.42) {
      const cu = Math.max(-halfLen, Math.min(halfLen, u));
      for (let v = -rad; v <= rad; v += 0.42) {
        const d = Math.hypot(u - cu, v);
        if (d > rad) continue;
        // Thin wooden slab edge depth
        if (d > rad - 1.2) {
          for (let z = -3.8; z <= 0; z += 0.65) {
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, z < -2.0 ? 2 : 3);
          }
        }
        let col = 4;
        if (d > rad - 1.2) col = v > 0 ? 3 : 6;
        else if (v < -3.4) col = 5;
        else if (v > 4.6) col = 3;
        // Organic longitudinal birch wood grain
        const grain = Math.sin(v * 1.15 + Math.sin(u * 0.16) * 1.5);
        if (grain > 0.72 && d < rad - 1.3) col = 8;
        else if (grain < -0.78 && d < rad - 1.3 && v > -4) col = 3;
        // Moving pale white sheen sweeping end to end
        const sd = u - shinePos;
        if (sd > -3.0 && sd < 2.6) col = 7;
        else if (sd >= 2.6 && sd < 6.4) col = 6;

        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.1, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tonguedepressor_iso;
},
function(){
const gauzepack_iso = (() => {
  // 滅菌ガーゼ　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c1e34", // 1 K outline
    "#8898b8", // 2 gauze deep
    "#aebcd8", // 3 gauze weave dark
    "#cedaee", // 4 gauze mid
    "#e8f0fa", // 5 gauze bright
    "#ffffff", // 6 pure white
    "#98aacc"  // 7 shadow under flap
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.86, oy + u * 0.43 + v * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curl = 7.0 + 4.8 * Math.cos(phase);
    const S = 18.0;

    // 1. Stack of 4 folded sterile gauze cloth plies
    for (let l = 0; l < 4; l++) {
      const zBase = l * 3.8;
      const isTop = (l === 3);
      for (let u = -S; u <= S; u += 0.42) {
        for (let v = -S; v <= S; v += 0.42) {
          const edge = (u > S - 0.9 || v > S - 0.9);
          if (edge) {
            for (let z = zBase; z <= zBase + 3.0; z += 0.7) {
              const [sx, sy, sz] = proj(u, v, z);
              let col = v > S - 0.9 ? 4 : 3;
              if (z < zBase + 0.9) col = 2;
              else if (((Math.round(u + v + z)) & 1) === 0 && u > S - 0.9) col = 2;
              dot3(sx, sy, sz, col);
            }
          }
          if (!isTop) {
            if (u > S - 1.4 || v > S - 1.4) {
              const [sx, sy, sz] = proj(u, v, zBase + 3.0);
              dot3(sx, sy, sz + 0.05, 5);
            }
            continue;
          }
          // Top woven square layer with front-right corner peeling gently up!
          const distCorner = (S - u) + (S - v);
          let col = 6;
          const w1 = (Math.floor(u + 40) % 3 === 0);
          const w2 = (Math.floor(v + 40) % 3 === 0);
          if (distCorner < curl) {
            // Layer underneath exposed with cool shadow weave
            col = (w1 || w2) ? 7 : 4;
          } else {
            if (w1 && w2) col = 3;
            else if (w1 || w2) col = 5;
            if (distCorner < curl + 2.0) col = 7;
            else if (u > S - 1.4 || v > S - 1.4) col = v > S - 1.4 ? 4 : 3;
          }
          const [sx, sy, sz] = proj(u, v, zBase + 3.0);
          dot3(sx, sy, sz + 0.1, col);
        }
      }
    }

    // 2. Softly curling top corner flap lifting upward in 3D space
    const zTop = 3 * 3.8 + 3.0;
    for (let du = 0; du <= curl; du += 0.42) {
      for (let dv = 0; dv <= curl; dv += 0.42) {
        if (du + dv > curl) continue;
        const frac = (curl - (du + dv)) / Math.max(1, curl);
        const fu = S - curl + du - frac * 2.2;
        const fv = S - curl + dv - frac * 2.2;
        const fz = zTop + frac * 10.5;
        const [sx, sy, sz] = proj(fu, fv, fz);
        const weave = (Math.floor(du + 20) % 3 === 0) || (Math.floor(dv + 20) % 3 === 0);
        let col = weave ? 5 : 6;
        if (du + dv > curl - 1.0) col = 4;
        else if (frac < 0.25) col = 3;
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gauzepack_iso;
},
function(){
const plastercast_iso = (() => {
  // ギプス包帯　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c1c30", // 1 K outline
    "#8290ae", // 2 cast deep shadow
    "#b0beda", // 3 cast shade / wrap crease
    "#d6e0f2", // 4 cast mid plaster
    "#f0f4fc", // 5 cast light plaster
    "#ffffff", // 6 pure white sheen
    "#363a52", // 7 hollow opening dark
    "#5e6682"  // 8 opening inner rim
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.065 * Math.cos(phase);
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const shinePos = -24 + ((t * 1.8) % 82);
    const ox = 36, oy = 48;

    function proj(u, v, z) {
      const tu = u * cosT - z * sinT;
      const tz = u * sinT + z * cosT;
      return [ox + tu * 0.88 - v * 0.65, oy + tu * 0.34 + v * 0.38 - tz, tu * 0.3 + v * 0.9 + tz * 0.04];
    }

    // 1. Vertical upper-arm plaster cylinder (u = -11, z: -10..27)
    const rUp = 9.4;
    for (let z = -10; z <= 27; z += 0.42) {
      const r = rUp + ((z + 10) / 37) * 0.8;
      for (let j = 0; j < 72; j++) {
        const a = (j / 72) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const [sx, sy, sz] = proj(-11 + c * r, s * r, z);
        let col = c < -0.45 ? 5 : c > 0.55 ? 2 : c > 0.18 ? 3 : 4;
        const wrap = Math.sin(z * 0.88 - c * 2.2);
        if (wrap > 0.80) col = 2;
        else if (wrap < -0.78 && c < 0.2) col = 5;
        const sd = (-11 + c * r + z * 0.45) - shinePos * 0.65;
        if (sd > -2.4 && sd < 2.2) col = 6;
        else if (sd >= 2.2 && sd < 5.0 && col >= 4) col = 5;
        dot3(sx, sy, sz, col);
      }
    }
    // Hollow dark opening inside top shoulder cuff (z = 27)
    for (let du = -rUp - 0.5; du <= rUp + 0.5; du += 0.45) {
      for (let dv = -rUp - 0.5; dv <= rUp + 0.5; dv += 0.45) {
        const d = Math.hypot(du, dv);
        if (d > rUp + 0.4) continue;
        const [sx, sy, sz] = proj(-11 + du, dv, 27.1);
        dot3(sx, sy, sz + 0.6, d > rUp - 1.6 ? 5 : d > rUp - 3.2 ? 8 : 7);
      }
    }

    // 2. Rounded elbow plaster joint sphere (-11, 0, -10)
    for (let dz = -9.6; dz <= 9.6; dz += 0.48) {
      const rr = Math.sqrt(Math.max(0, 9.6 * 9.6 - dz * dz));
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const [sx, sy, sz] = proj(-11 + c * rr, s * rr, -10 + dz);
        let col = (dz > 3.5 && c < 0) ? 5 : (dz < -4.5 || c > 0.5) ? 2 : 4;
        if (Math.abs(Math.hypot(c * rr, dz) - 8.2) < 0.7) col = 3;
        dot3(sx, sy, sz, col);
      }
    }

    // 3. Horizontal forearm plaster cylinder projecting along +u (-11..25, z = -10)
    for (let u = -11; u <= 25; u += 0.42) {
      const k = (u + 11) / 36;
      const r = 9.0 - k * 1.9;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const [sx, sy, sz] = proj(u, c * r, -10 + s * r);
        let col = s > 0.48 ? 5 : s < -0.52 ? 2 : s < -0.18 ? 3 : 4;
        const wrap = Math.sin(u * 0.90 + s * 2.2);
        if (wrap > 0.80) col = 2;
        else if (wrap < -0.78 && s > -0.2) col = 5;
        const sd = (u + s * r * 0.45) - shinePos * 0.65;
        if (sd > -2.4 && sd < 2.2) col = 6;
        else if (sd >= 2.2 && sd < 5.0 && col >= 4) col = 5;
        dot3(sx, sy, sz, col);
      }
    }
    // Hollow dark opening inside front-right wrist cuff (u = 25)
    const rWr = 7.1;
    for (let dv = -rWr; dv <= rWr; dv += 0.45) {
      for (let dz = -rWr; dz <= rWr; dz += 0.45) {
        const d = Math.hypot(dv, dz);
        if (d > rWr) continue;
        const [sx, sy, sz] = proj(25.1, dv, -10 + dz);
        dot3(sx, sy, sz + 0.6, d > rWr - 1.5 ? 4 : d > rWr - 2.9 ? 8 : 7);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plastercast_iso;
},
function(){
const dentalmirror_iso = (() => {
  // 歯科用ミラー　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16162a", // 1 K outline
    "#44506e", // 2 silver deep
    "#7a8aaa", // 3 silver mid
    "#b4c4e0", // 4 silver light
    "#e2ecfc", // 5 silver hi
    "#ffffff", // 6 pure white glint
    "#6ca8e0", // 7 mirror glass mid
    "#a8dafa", // 8 mirror light
    "#d8f4ff"  // 9 mirror sheen
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const rot = Math.sin(phase) * 0.14;
    const glintPos = -18 + ((t * 1.6) % 44);
    const ox = 39, oy = 42;

    // Angled 3D iso axis rising gently from front-left grip toward upper-right mirror head
    function proj(u, v, z) {
      return [ox + u * 0.72 - v * 0.72, oy + u * -0.46 + v * 0.42 - z, u * -0.2 + v * 1.0 + z * 0.08];
    }

    // 1. Knurled cylindrical silver handle (u: -30..10)
    for (let u = -30; u <= 10; u += 0.42) {
      const r = u > 4 ? 3.2 - (u - 4) * 0.22 : 3.2;
      const knurl = (u > -24 && u < 1 && Math.floor(u + 40) % 3 === 0);
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2 + rot;
        const c = Math.cos(a), s = Math.sin(a);
        const [sx, sy, sz] = proj(u, c * r, s * r);
        let col = s > 0.45 ? 5 : s > 0.0 ? 4 : s < -0.5 ? 2 : 3;
        if (knurl && Math.sin(a * 4) > 0.2) col = s > 0 ? 4 : 2;
        if (Math.abs(s - 0.72) < 0.22 && u > -26 && u < 3) col = 6;
        dot3(sx, sy, sz, col);
      }
    }
    // Rounded tail end cap
    for (let dv = -3.2; dv <= 3.2; dv += 0.5) {
      for (let dz = -3.2; dz <= 3.2; dz += 0.5) {
        if (Math.hypot(dv, dz) <= 3.1) {
          const [sx, sy, sz] = proj(-30.2, dv, dz);
          dot3(sx, sy, sz + 0.1, dz > 0.5 ? 5 : 2);
        }
      }
    }

    // 2. Curved thin neck stem linking handle to angled mirror bezel (u: 10..21)
    for (let u = 10; u <= 21; u += 0.42) {
      const lift = Math.max(0, (u - 13) * 0.45);
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const [sx, sy, sz] = proj(u, Math.cos(a) * 1.5, Math.sin(a) * 1.5 + lift);
        dot3(sx, sy, sz + 0.2, Math.sin(a) > 0 ? 5 : 2);
      }
    }

    // 3. Round tilted dental mirror head mounted at (u=24, v=0, z=4.5) angled upward toward viewer!
    const mr = 13.8;
    const tiltM = -0.82 + rot * 0.7;
    const cosM = Math.cos(tiltM), sinM = Math.sin(tiltM);
    function mProj(du, dv, dz) {
      const tv = dv * cosM - dz * sinM;
      const tz = dv * sinM + dz * cosM;
      return proj(23.5 + du, tv, 5.5 + tz);
    }

    // Thick chrome mirror back rim thickness
    for (let du = -mr - 1.0; du <= mr + 1.0; du += 0.45) {
      for (let dv = -mr - 1.0; dv <= mr + 1.0; dv += 0.45) {
        const d = Math.hypot(du, dv);
        if (d > mr + 1.0) continue;
        if (d > mr - 1.2) {
          for (let dz = -2.8; dz <= 0; dz += 0.7) {
            const [sx, sy, sz] = mProj(du, dv, dz);
            dot3(sx, sy, sz, (du + dv > 0 || dz < -1.6) ? 2 : 3);
          }
        }
        // Mirror top chrome bezel & reflective pale-blue glass face
        let col;
        if (d > mr - 2.3) {
          col = (du - dv < -2) ? 5 : (du - dv > 4) ? 2 : 4;
          if (d > mr - 0.9 && du < -3 && dv < -3) col = 6;
        } else {
          col = (du + dv) > 3.5 ? 7 : (du + dv) < -3.5 ? 9 : 8;
          const sd = (du + dv * 1.1) - glintPos;
          if (sd > -2.0 && sd < 1.8) col = 6;
          else if (sd >= 1.8 && sd < 4.2) col = 9;
        }
        const [sx, sy, sz] = mProj(du, dv, 0.2);
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    // Tiny star sparkle briefly flashing on mirror rim when glint peaks
    if (t >= 18 && t <= 26) {
      const [kx, ky, kz] = mProj(-4.5, -4.5, 0.5);
      dot3(kx, ky, kz + 5, 6);
      dot3(kx - 1, ky, kz + 5, 6); dot3(kx + 1, ky, kz + 5, 6);
      dot3(kx, ky - 1, kz + 5, 6); dot3(kx, ky + 1, kz + 5, 6);
      dot3(kx - 2, ky, kz + 5, 9); dot3(kx + 2, ky, kz + 5, 9);
      dot3(kx, ky - 2, kz + 5, 9); dot3(kx, ky + 2, kz + 5, 9);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dentalmirror_iso;
},
function(){
const oxygenmask_iso = (() => {
  // 酸素マスク　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16182e", // 1 K outline
    "#265c98", // 2 aqua cushion deep
    "#449ce0", // 3 aqua band mid
    "#84cefc", // 4 aqua band bright
    "#7692ba", // 5 mask plastic rim
    "#b0ceee", // 6 mask translucent mid
    "#d8ecfc", // 7 mask plastic hi
    "#ffffff", // 8 pure white strap / fog core
    "#e0eaf8", // 9 strap shade
    "#a4b6d2", // 10 strap dark
    "#4880bc", // 11 tube deep
    "#74b8ea", // 12 tube mid
    "#b2e2fc"  // 13 tube hi
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 41;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.65, oy + u * 0.25 + v * 0.36 - z, u * 0.15 + v * 1.1 + z * 0.06];
  }

  function seg3(u0, v0, z0, u1, v1, z1, r, fn) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, z0 + (z1 - z0) * k);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r + 0.1) dot3(sx + dx, sy + dy, sz, fn(k, dx, dy));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const fogAmt = 0.5 + 0.5 * Math.cos(phase);
    const sway = Math.sin(phase) * 3.4;

    // 1. White elastic head straps curving backward behind mask cup
    const sL = [[-16, -2, 2], [-27, -10, 6], [-29, -18, 2], [-22, -16, -5], [-14, -4, -6]];
    const sR = [[16, -2, 2], [27, -10, 6], [29, -18, 2], [22, -16, -5], [14, -4, -6]];
    for (let i = 0; i < sL.length - 1; i++) {
      seg3(sL[i][0], sL[i][1], sL[i][2], sL[i + 1][0], sL[i + 1][1], sL[i + 1][2], 1.15, (k, dx, dy) => dy < 0 ? 8 : 9);
      seg3(sR[i][0], sR[i][1], sR[i][2], sR[i + 1][0], sR[i + 1][1], sR[i + 1][2], 1.15, (k, dx, dy) => dy < 0 ? 8 : 10);
    }

    // 2. Swaying corrugated oxygen tubing descending from bottom swivel hub
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      pts.push([Math.sin(u * Math.PI * 1.1) * sway * 1.2 + u * sway * 0.6, 5, -9.5 - u * 20.5]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const rib = (i % 2 === 0);
      seg3(pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], 2.1, (k, dx) => {
        if (dx < -0.9) return rib ? 13 : 12;
        if (dx > 0.9) return 11;
        return rib ? 12 : 11;
      });
    }

    // 3. Molded 3D triangular conical oxygen mask dome pointing forward-up
    for (let z = -6.0; z <= 25.0; z += 0.36) {
      const u = (25.0 - z) / 31.0; // 0 (nose tip) -> 1 (wide chin rim)
      const hw = u < 0.80 ? 3.5 + (u / 0.80) * 16.5 : 20.0 * Math.sqrt(Math.max(0.25, 1 - Math.pow((u - 0.80) / 0.20, 2) * 0.55));
      const depth = 3.0 + Math.sin(u * Math.PI * 0.85) * 9.5;
      for (let j = 0; j < 112; j++) {
        const a = (j / 112) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.58 && u > 0.25) continue;
        const lu = c * hw;
        const lv = s * depth;
        let col = 6;
        // Aqua perimeter cushion trim around wide mask base/edges
        if (u > 0.86 || Math.abs(c) > 0.84 || u < 0.10) {
          col = (c < -0.2 || u < 0.10) ? 4 : (c > 0.45 || u > 0.92) ? 2 : 3;
        } else if (Math.abs(c) > 0.72 || u > 0.80) {
          col = 5;
        } else {
          col = c < -0.18 ? 7 : c > 0.30 ? 5 : 6;
          // Crisp nose ridge highlight seam
          if (Math.abs(c) < 0.10 && s > 0.7 && u < 0.65) col = 8;
          // Expanding / clearing opaque breath-mist condensation inside cone!
          const fd = Math.hypot(c * 1.1, (u - 0.60) * 1.75);
          const thr = fogAmt * 0.78;
          if (s > 0.15 && fd < thr) {
            if (fd < thr * 0.46) col = 8;
            else if (((Math.round(lu + z)) & 1) === 0 || fd < thr * 0.70) col = 7;
          }
          // Twin side exhalation vent port dots
          if (Math.abs(z - 4.0) < 1.8 && Math.abs(Math.abs(c) - 0.56) < 0.11 && s > 0.3) col = 2;
        }
        const [sx, sy, sz] = proj(lu, lv, z);
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    // Metallic nose-bridge clip
    for (let u = -3.6; u <= 3.6; u += 0.5) {
      for (let z = 19.5; z <= 23.5; z += 0.5) {
        const [sx, sy, sz] = proj(u, 5.2, z);
        dot3(sx, sy, sz + 2.0, u < -1.0 ? 8 : u > 1.5 ? 5 : 9);
      }
    }
    // Bottom cylindrical aqua swivel connector hub
    for (let z = -10.5; z <= -4.5; z += 0.45) {
      const r = z < -8.5 ? 3.5 : 4.6;
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        const [sx, sy, sz] = proj(c * r, 5.0 + s * r, z);
        dot3(sx, sy, sz + 1.5, c < -0.3 ? 4 : c > 0.4 ? 2 : 3);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return oxygenmask_iso;
},
function(){
const yogaball_iso = (() => {
  // バランスボール　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#241024", // 1 K outline
    "#9c265c", // 2 pink deep
    "#ce4480", // 3 pink shade
    "#f272a6", // 4 pink bright base
    "#ffa8ce", // 5 pink light
    "#ffe0ee", // 6 pink pale glow
    "#ffffff", // 7 pure white spec
    "#b4306c", // 8 seam rib dark
    "#fa92be"  // 9 seam rib glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const u = t / N;
    let cy = 40, rx = 25, ry = 25, flatBot = 0;
    if (u < 0.50) {
      const k = u / 0.50;
      const lift = Math.sin(k * Math.PI) * 11;
      cy = 43 - lift;
      const stretch = Math.abs(Math.cos(k * Math.PI)) * 1.4;
      rx = 24.0 - stretch * 0.6;
      ry = 24.0 + stretch * 0.8;
    } else if (u < 0.78) {
      const k = (u - 0.50) / 0.28;
      const sq = Math.sin(k * Math.PI);
      rx = 24.0 + sq * 3.8;
      ry = 24.0 - sq * 3.6;
      cy = 67 - ry;
      flatBot = sq;
    } else {
      const k = (u - 0.78) / 0.22;
      const sq2 = Math.sin(k * Math.PI * 2) * 0.3;
      rx = 24.0 + sq2 * 2.0;
      ry = 24.0 - sq2 * 2.0;
      cy = 67 - ry;
    }

    const cx = 40;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = (flatBot > 0.1 && ny > 0.3)
          ? nx * nx + Math.pow(ny, 2.0 + flatBot * 1.9)
          : nx * nx + ny * ny;
        if (d > 1.0) continue;
        const dz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));

        const lx = nx + 0.36, ly = ny + 0.42;
        const ld = Math.hypot(lx, ly);
        let col = 4;
        if (ny > 0.64 || nx > 0.64 || d > 0.90) col = (nx < -0.2 && ny < -0.2) ? 4 : 2;
        else if (nx > 0.28 || ny > 0.34) col = 3;
        else if (ld < 0.28) col = 7;
        else if (ld < 0.50) col = 6;
        else if (ld < 0.80) col = 5;

        // Curved isometric molded horizontal seam ribs across sphere!
        const ribCurve = ny - 0.24 * (1 - nx * nx);
        const ribPhase = Math.abs((ribCurve * 4.8 + 10) % 1.0);
        if (ribPhase < 0.08 && Math.abs(ny) < 0.84) col = ny > 0.35 ? 2 : 8;
        else if (ribPhase >= 0.08 && ribPhase < 0.16 && Math.abs(ny) < 0.82 && ld > 0.32 && col < 6) col = 9;

        // Tiny valve plug dot near top-back (subtle 3D top-down detail)
        if (Math.hypot(nx - 0.18, ny + 0.66) < 0.08) col = 2;

        // Crisp glossy rubber highlight oval on upper-left
        if (nx >= -0.62 && nx <= -0.22 && ny >= -0.62 && ny <= -0.26) {
          const hd = Math.hypot((nx + 0.42) / 0.19, (ny + 0.44) / 0.17);
          if (hd < 0.65) col = 7;
          else if (hd < 1.0) col = 6;
        }
        dot3(x, y, dz, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogaball_iso;
},
function(){
const rollerskate_iso = (() => {
  // ローラースケート　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1a1428", // 1 K outline
    "#8898b8", // 2 boot deep
    "#bac8e2", // 3 boot shade
    "#e4ecf8", // 4 boot white main
    "#ffffff", // 5 pure white glint
    "#90162a", // 6 wheel deep red
    "#d62638", // 7 wheel mid red
    "#fa5256", // 8 wheel bright red
    "#ffa69c", // 9 wheel glint
    "#1652a6", // 10 blue deep
    "#348ee8", // 11 blue bright
    "#84d0ff", // 12 blue light
    "#525c76", // 13 soleplate dark
    "#9aa8c6"  // 14 soleplate mid
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const wheelAng = phase * 2.0;
    const liftAng = 0.06 * Math.sin(phase * 2.0);
    const cosL = Math.cos(liftAng), sinL = Math.sin(liftAng);
    const ox = 40, oy = 47;

    function proj(u, v, z) {
      // Gentle heel pivot rocking toe up & down slightly
      const du = u + 12;
      const tu = -12 + du * cosL - z * sinL;
      const tz = du * sinL + z * cosL;
      return [ox + tu * 0.88 - v * 0.68, oy + tu * 0.30 + v * 0.42 - tz, tu * 0.2 + v * 1.1 + tz * 0.05];
    }

    // 1. All four spinning red quad urethane wheels (2 rear-side v=-9, 2 near-side v=+9)
    function drawWheel3(wu, wv, wz, rad, isFar) {
      for (let v = wv - 2.6; v <= wv + 2.6; v += 1.04) {
        const isFace = (v > wv + 1.8 || (isFar && v < wv - 1.8));
        const st = isFace ? 0.58 : 0.78;
        for (let du = -rad; du <= rad; du += st) {
          for (let dz = -rad; dz <= rad; dz += st) {
            const d = Math.hypot(du, dz);
            if (d > rad || (!isFace && d < rad - 1.2)) continue;
            let col = isFar ? 6 : 7;
            if (isFace || v > wv + 1.8) {
              if (d < 1.9) col = 5;
              else if (d < 3.0) col = 13;
              else {
                const a = Math.atan2(dz, du) + wheelAng;
                if (Math.cos(a * 4.0) > 0.72) col = isFar ? 8 : 9;
                else if (d > rad - 1.2) col = (du < 0 && dz > 0) ? 8 : 6;
              }
            } else {
              col = dz > 2 ? 8 : dz < -2 ? 6 : 7;
            }
            const [sx, sy, sz] = proj(wu + du, v, wz + dz);
            dot3(sx, sy, sz, col);
          }
        }
      }
    }
    drawWheel3(-12, -8.5, -10.5, 6.0, true);
    drawWheel3(9, -8.5, -10.5, 6.0, true);
    drawWheel3(-12, 8.5, -10.5, 6.4, false);
    drawWheel3(9, 8.5, -10.5, 6.4, false);

    // 2. Metal soleplate & heel truck under boot (z: -5..0)
    for (let u = -19; u <= 18; u += 0.5) {
      for (let v = -7.2; v <= 7.2; v += 0.5) {
        const [sx, sy, sz] = proj(u, v, -3.5);
        dot3(sx, sy, sz, v > 5.0 ? 13 : 14);
        if (u > 16 || v > 6.2) {
          for (let z = -6.0; z <= -2.0; z += 0.8) {
            const [bx, by, bz] = proj(u, v, z);
            dot3(bx, by, bz, 13);
          }
        }
      }
    }

    // 3. White high-top leather boot shaft + foot vamp + rounded right toe box
    // Upper ankle shaft (u: -19..-1, v: -6.8..6.8, z: 0..27)
    for (let u = -19; u <= -1; u += 0.62) {
      for (let v = -6.8; v <= 6.8; v += 0.62) {
        const rx = Math.max(0, Math.abs(u + 10) - 6.0);
        const ry = Math.max(0, Math.abs(v) - 3.8);
        if (Math.hypot(rx, ry) > 3.2) continue;
        // Hollow ankle opening at very top z = 27
        if (Math.hypot(rx, ry) < 2.2) {
          const [tx, ty, tz] = proj(u, v, 26.8);
          dot3(tx, ty, tz + 0.3, 2);
        } else {
          const [tx, ty, tz] = proj(u, v, 27.2);
          dot3(tx, ty, tz + 0.5, 12);
        }
        // Vertical walls
        if (Math.hypot(rx, ry) > 2.2 || u > -2.0 || v > 5.6) {
          for (let z = 0; z <= 27; z += 0.72) {
            let col = 4;
            if (z > 22.5) col = z > 25.5 ? 12 : 11;
            else if (u < -16.5) col = 5;
            else if (u > -3.0) col = 3;
            // Side blue diagonal speed stripes on front-facing side
            if (v > 5.0 && z > 2 && z < 15) {
              const st = (u + 14) - (z - 4) * 0.65;
              if ((st > 1 && st < 3.6) || (st > 6 && st < 8.4)) col = 11;
            }
            // Laces eyelet column along front edge of ankle shaft
            if (u > -3.2 && z > 7 && z < 21 && Math.round(z) % 4 === 0 && Math.abs(v) < 4.5) col = 2;
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, col);
          }
        }
      }
    }

    // Lower foot vamp & rounded toe box (u: -19..21, v: -6.8..6.8, z: -2..12)
    for (let u = -19; u <= 21; u += 0.62) {
      const topZ = u < -2 ? 12.0 : 12.0 - Math.pow((u + 2) / 23, 1.3) * 6.8;
      const hw = u > 13 ? 6.8 * Math.sqrt(Math.max(0.15, 1 - Math.pow((u - 13) / 8.2, 2))) : 6.8;
      for (let v = -hw; v <= hw; v += 0.62) {
        let col = 4;
        if (v < -3.0) col = 5;
        else if (u > 15) col = 3;
        // Laces across sloped instep
        if (u >= 0 && u <= 11 && Math.abs(v) < 3.6 && Math.round(u) % 3 === 0) col = 2;
        const [tx, ty, tz] = proj(u, v, topZ);
        dot3(tx, ty, tz + 0.1, col);
        if (v > hw - 1.2 || u > 19.5) {
          for (let z = -2.2; z <= topZ; z += 0.52) {
            let wc = z < 0 ? 13 : u > 16 ? 3 : 4;
            if (z >= 1 && z < 9 && u > -14 && u < 4 && v > hw - 1.4) {
              const st = (u + 14) - (z - 4) * 0.65;
              if ((st > 1 && st < 3.6) || (st > 6 && st < 8.4)) wc = 11;
            }
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, wc);
          }
        }
      }
    }

    // 4. Blue front rubber toe stopper bulb right ahead of front wheels!
    for (let du = -4.0; du <= 4.0; du += 0.68) {
      for (let dv = -4.0; dv <= 4.0; dv += 0.68) {
        for (let dz = -4.0; dz <= 4.0; dz += 0.85) {
          const d = Math.hypot(du, dv, dz);
          if (d > 4.0) continue;
          const [sx, sy, sz] = proj(20.5 + du, 0 + dv, -7.8 + dz);
          dot3(sx, sy, sz + 0.2, (dz > 1.2 && du < 0) ? 12 : dz < -1.4 ? 10 : 11);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rollerskate_iso;
},
function(){
const dartboard_iso = (() => {
  // ダーツボード　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161220", // 1 K outline
    "#202230", // 2 black sector / rim
    "#363a4c", // 3 black sheen
    "#e8e0c8", // 4 cream white sector
    "#fffcec", // 5 cream bright glint
    "#a41c2a", // 6 red ring deep
    "#e42e38", // 7 red ring bright
    "#ff8680", // 8 bull flash hi
    "#166c3e", // 9 green ring deep
    "#28a656", // 10 green ring bright
    "#7a88a2", // 11 silver wire mid
    "#c2d0e8", // 12 silver wire bright
    "#ffffff"  // 13 pure white wire glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Upright angled 3/4 isometric disc facing front-left with thick cylindrical wood/black back cabinet!
  const ox = 41, oy = 40;
  function proj(u, v, z) {
    // Face lies in (u, z) plane; thickness runs backward along +v
    return [ox + u * 0.88 - v * 0.65, oy + u * 0.22 + v * 0.28 - z, -v + u * 0.2 + z * 0.05];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sweepAng = (t / N) * Math.PI * 2;
    const bullFlash = Math.cos(sweepAng) > 0.5;
    const R = 31.0;

    // 1. Thick extruded dark cylindrical backing edge along v (0..7.5)
    for (let v = 0.0; v <= 7.5; v += 0.65) {
      for (let j = 0; j < 180; j++) {
        const a = (j / 180) * Math.PI * 2;
        const cu = Math.cos(a) * R, cz = Math.sin(a) * R;
        const [sx, sy, sz] = proj(cu, v, cz);
        const col = (cz > 12 && cu < 4) ? 3 : 2;
        dot3(sx, sy, sz, col);
      }
    }

    // 2. Front dartboard face with 20 crisp sectors, rings, spider wires & flashing bull!
    for (let u = -R; u <= R; u += 0.44) {
      for (let z = -R; z <= R; z += 0.44) {
        const r = Math.hypot(u, z);
        if (r > R) continue;
        let ang = Math.atan2(-z, u);
        if (ang < 0) ang += Math.PI * 2;
        const sect = Math.floor(((ang + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
        const isEven = (sect % 2 === 0);

        let aDiff = Math.abs(ang - sweepAng);
        if (aDiff > Math.PI) aDiff = Math.PI * 2 - aDiff;

        let col = 2;
        if (r > 25.4) {
          col = r > 29.4 ? 3 : 2;
          if (Math.abs(r - 28.4) < 0.78) col = aDiff < 0.35 ? 13 : aDiff < 0.75 ? 12 : 11;
          else if (Math.abs(r - 25.6) < 0.68) col = aDiff < 0.4 ? 13 : 11;
        } else if (r >= 21.4) {
          col = isEven ? (r > 23.2 ? 7 : 6) : (r > 23.2 ? 10 : 9);
        } else if (r >= 14.2) {
          col = isEven ? 2 : 4;
          if (isEven && u < -4 && z > 4) col = 3;
        } else if (r >= 10.8) {
          col = isEven ? 7 : 10;
        } else if (r >= 5.2) {
          col = isEven ? 2 : 4;
        } else if (r >= 2.7) {
          col = bullFlash ? 10 : 9;
        } else {
          col = bullFlash ? (r < 1.3 ? 13 : 8) : (r < 1.2 ? 8 : 7);
        }

        // Thin silver spider divider wires
        if (r >= 4.8 && r <= 25.4) {
          const sf = (((ang + Math.PI / 20) % (Math.PI / 10)) / (Math.PI / 10));
          const wireA = (sf < 0.045 || sf > 0.955) && r > 6.8;
          const wireR = Math.abs(r - 21.4) < 0.58 || Math.abs(r - 14.2) < 0.58 || Math.abs(r - 10.8) < 0.58;
          if (wireA || wireR) col = aDiff < 0.35 ? 13 : 11;
        }
        if (Math.abs(r - 5.2) < 0.58 || Math.abs(r - 2.7) < 0.52) col = bullFlash ? 13 : 12;
        if (u - z < -24 && col === 4) col = 5;

        const [sx, sy, sz] = proj(u, 0, z);
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dartboard_iso;
},
function(){
const kickboard_iso = (() => {
  // ビート板　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#121c34", // 1 K outline
    "#125698", // 2 foam edge deep
    "#228ad6", // 3 foam shade
    "#44baf8", // 4 foam bright aqua
    "#8ee0ff", // 5 foam light hi
    "#e0f8ff", // 6 sheen band
    "#ffffff", // 7 pure white glint
    "#30a2e8"  // 8 subtle EVA pore
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function inBoard(u, v) {
    if (v < -23 || v > 23) return false;
    if (v <= -2) {
      return Math.hypot(u / 19.5, (v + 2) / 21.0) <= 1.0;
    } else {
      const hw = 19.5 - ((v + 2) / 25) * 3.0;
      const rx = Math.max(0, Math.abs(u) - (hw - 4.0));
      const ry = Math.max(0, v - 19.0);
      return Math.hypot(rx, ry) <= 4.0;
    }
  }
  function inSlot(u, v) {
    const sL = Math.hypot(Math.max(0, Math.abs(u + 7.2) - 2.6), v + 10.5) <= 2.4;
    const sR = Math.hypot(Math.max(0, Math.abs(u - 7.2) - 2.6), v + 10.5) <= 2.4;
    return sL || sR;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const pitch = 0.14 * Math.cos(phase);
    const bobZ = Math.sin(phase) * 2.2;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const shinePos = -24 + ((t * 1.9) % 72);
    const ox = 40, oy = 42;

    function proj(u, v, z) {
      const tv = v * cosP - z * sinP;
      const tz = v * sinP + z * cosP + bobZ;
      return [ox + u * 0.85 - tv * 0.85, oy + u * 0.425 + tv * 0.425 - tz, u + tv + tz * 0.08];
    }

    for (let u = -20.5; u <= 20.5; u += 0.42) {
      for (let v = -23.5; v <= 23.5; v += 0.42) {
        if (!inBoard(u, v)) continue;
        if (inSlot(u, v)) {
          // Inner wall bevel of grip cutouts
          if (!inSlot(u, v - 1.2)) {
            for (let z = -3.8; z <= 0; z += 0.7) {
              const [sx, sy, sz] = proj(u, v, z);
              dot3(sx, sy, sz, 2);
            }
          }
          continue;
        }
        const nearEdge = !inBoard(u * 1.07, v * 1.06);
        if (nearEdge) {
          for (let z = -4.2; z <= 0; z += 0.7) {
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, z < -2.4 || u > 6 ? 2 : 3);
          }
        }
        let col = 4;
        if (nearEdge) col = (u < 0 && v < 4) ? 5 : (u > 3 || v > 12) ? 2 : 3;
        else {
          if (v < -13 && u < 4) col = 5;
          else if (v > 15 || u > 13) col = 3;
          if ((Math.abs(u + 8.8) < 1.0 || Math.abs(u - 8.8) < 1.0) && v > -4 && v < 16) col = 3;
          if (Math.abs((v - 6) + u * 0.35) < 2.1 && Math.abs(u) < 14 && v > -3) col = 5;
          if (((Math.round(u * 2) + Math.round(v * 3)) % 13) === 0 && col === 4) col = 8;
        }
        // Handle slot rim bevel highlight
        if (inSlot(u, v - 1.2) || inSlot(u, v + 1.2)) col = v > -10.5 ? 5 : 2;
        const sd = (u + v * 0.65) - shinePos;
        if (sd > -2.0 && sd < 1.8) col = 7;
        else if (sd >= 1.8 && sd < 4.8) col = 6;
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.1, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kickboard_iso;
},
function(){
const swimfin_iso = (() => {
  // 足ひれ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#10142a", // 1 K outline
    "#122658", // 2 navy deep
    "#1c428e", // 3 navy mid
    "#366cc6", // 4 navy bright
    "#2086d4", // 5 aqua blade deep
    "#42b8f8", // 6 aqua blade bright
    "#8ee0ff", // 7 aqua rib glint
    "#dcf6ff", // 8 pale specular
    "#1a1c30"  // 9 pocket hollow dark
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 41, oy = 42;
  function proj(u, v, z) {
    // Runs left-back (-u) to front-right (+u) in sleek 2:1 iso
    return [ox + u * 0.88 - v * 0.72, oy + u * 0.30 + v * 0.42 - z, u * 0.2 + v * 1.1 + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const waveAmp = 7.2;

    for (let u = -28; u <= 30; u += 0.42) {
      const kAll = (u + 28) / 58;
      if (kAll < 0.38) {
        // 1. Navy molded rubber foot pocket shell (hollow opening at heel-top!)
        const kp = kAll / 0.38;
        const hw = 7.2 + Math.sin(kp * Math.PI) * 2.6;
        const hZ = 8.6 * Math.sin(Math.pow(kp, 0.55) * Math.PI * 0.75) + 1.8;
        for (let v = -hw; v <= hw; v += 0.45) {
          const nv = v / hw;
          for (let z = 0; z <= hZ; z += 0.52) {
            if (Math.abs(nv) < 0.78 && z > 1.2 && z < hZ - 0.9 && kp > 0.08 && kp < 0.65) {
              // Dark recessed foot cavity visible from iso top
              const [hx, hy, hz] = proj(u, v, z);
              if (kp > 0.14 && kp < 0.45 && z > hZ - 1.5) dot3(hx, hy, hz - 0.2, 9);
              continue;
            }
            let col = z > hZ - 1.6 ? 4 : z < 2.2 || nv > 0.65 ? 2 : 3;
            if (kp > 0.58 && kp < 0.88 && z < 3.6 && nv > 0.72) col = 6;
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, col);
          }
        }
      } else {
        // 2. Long flexible aqua swimming blade framed by navy side rails flexing in a wave!
        const kb = (kAll - 0.38) / 0.62;
        const flex = Math.pow(kb, 1.45) * waveAmp * Math.sin(phase - kb * 2.8);
        const flare = 8.0 + 7.2 * Math.pow(kb, 0.62);
        const endTap = kb > 0.90 ? (kb - 0.90) / 0.10 : 0;
        const hw = flare * (1 - endTap * endTap * 0.50);
        for (let v = -hw; v <= hw; v += 0.42) {
          const nv = v / Math.max(1, hw);
          const isRail = Math.abs(nv) > 0.84;
          const thick = isRail ? 2.6 : 1.1;
          for (let z = -thick * 0.5; z <= thick * 0.5; z += 0.65) {
            let col = 6;
            if (isRail) col = nv < 0 ? 4 : z < 0 ? 2 : 3;
            else if (kb > 0.92) col = nv < 0 ? 7 : 5;
            else {
              const rib = Math.abs(nv * 3.0);
              if (Math.abs(rib - 1.0) < 0.14 || Math.abs(rib - 2.0) < 0.14) col = nv < 0 ? 7 : 5;
              else if (Math.abs(nv) < 0.12) col = 7;
              else if (nv > 0.45) col = 5;
              if (Math.abs(flex) > 2.2 && nv < -0.25 && nv > -0.65 && z > 0) col = 8;
            }
            const [sx, sy, sz] = proj(u, v, z + flex + 1.5);
            dot3(sx, sy, sz + 0.2, col);
          }
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swimfin_iso;
}
]);
