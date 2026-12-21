window.pixelBatch("2061-iso",[
function(){
const icetray_iso = (() => {
  // 製氷皿　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#141a3b", Q: "#1a4781", b: "#2453aa", Z: "#2d76b9",
    X: "#45abd7", A: "#74d6ed", C: "#cbf8ff", W: "#fffdf8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z, twist = 0) {
    // Flex tray by twisting v around the u axis proportional to u!
    const ang = twist * (u / 26);
    const rv = v * Math.cos(ang) - z * Math.sin(ang);
    const rz = v * Math.sin(ang) + z * Math.cos(ang);
    return [ox + u * 0.86 - rv * 0.86, oy + u * 0.43 + rv * 0.43 - rz];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function boxTwist(u0, v0, z0, u1, v1, z1, twist, cTop, cLeft, cRight, bevel = false) {
    const p = (u, v, z) => {
      const [sx, sy] = proj(u, v, z, twist);
      return [sx, sy, u + v + z * 0.03];
    };
    const drawFace = (pts, c, zB = 0) => {
      let minY = size, maxY = 0;
      for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
      const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(size - 3, Math.ceil(maxY));
      for (let y = y0; y <= y1; y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
            const f = (y - a[1]) / (b[1] - a[1]);
            xs.push([a[0] + f * (b[0] - a[0]), a[2] + f * (b[2] - a[2])]);
          }
        }
        xs.sort((a, b) => a[0] - b[0]);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const x0 = Math.max(2, Math.floor(xs[k][0]));
          const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
          const sp = Math.max(1, xs[k + 1][0] - xs[k][0]);
          for (let x = x0; x <= x1; x++) {
            px(c, x, y, xs[k][1] + ((x - xs[k][0]) / sp) * (xs[k + 1][1] - xs[k][1]) + zB);
          }
        }
      }
    };
    drawFace([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    drawFace([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    drawFace([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
    if (bevel) {
      for (let u = u0 + 0.8; u < u1 - 0.8; u += 0.6) {
        const [sx, sy] = proj(u, v0 + 0.6, z1, twist);
        px("W", Math.round(sx), Math.round(sy), u + v0 + z1 * 0.03 + 0.12);
      }
      for (let v = v0 + 0.8; v < v1 - 0.8; v += 0.6) {
        const [sx, sy] = proj(u0 + 0.6, v, z1, twist);
        px("W", Math.round(sx), Math.round(sy), u0 + v + z1 * 0.03 + 0.12);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const twistAmt = (pulse(t, 6, 22, 28, 46) - 0.6 * pulse(t, 44, 52, 56, 66)) * 0.24;

    // 4x2 sky-blue silicone ice tray body: u in [-25, 25], v in [-13.5, 13.5], z in [0, 8.5]
    // Bottom solid tray floor
    for (let s = 0; s < 4; s++) {
      const uA = -24 + s * 12, uB = uA + 12;
      boxTwist(uA, -13, 0, uB, 13, 2.2, twistAmt, "Z", "Z", "Q", false);
      // Outer side rim walls
      boxTwist(uA, -13, 2.2, uB, -10.8, 8.8, twistAmt, "C", "A", "Q", false);
      boxTwist(uA, 10.8, 2.2, uB, 13, 8.8, twistAmt, "C", "X", "Q", false);
      // Center longitudinal divider wall
      boxTwist(uA, -1.1, 2.2, uB, 1.1, 8.4, twistAmt, "C", "Z", "Q", false);
      // Transverse cell divider walls
      boxTwist(uA, -13, 2.2, uA + 1.8, 13, 8.5, twistAmt, "C", "X", "Q", false);
      if (s === 3) boxTwist(uB - 1.8, -13, 2.2, uB, 13, 8.5, twistAmt, "A", "X", "Q", false);
      // Front-left lip highlight stripe
      boxTwist(uA, 12.2, 7.6, uB, 13.6, 9.0, twistAmt, "W", "A", "Z", false);
      boxTwist(uA, -13.6, 7.6, uB, -12.2, 9.0, twistAmt, "W", "C", "Z", false);
    }

    // 8 translucent glossy ice cubes popping up in staggered wave order!
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 4; i++) {
        const u0 = -21.5 + i * 12, u1 = u0 + 8.6;
        const v0 = j === 0 ? -9.8 : 2.1, v1 = v0 + 7.7;
        const delay = i * 3 + j * 4;
        const pop = pulse(t - delay, 9, 20, 26, 36) * 5.2;
        const z0 = 2.6 + pop, z1 = 9.4 + pop;
        // Inner dark blue rim gap inside well
        boxTwist(u0 - 0.5, v0 - 0.5, 2.2, u1 + 0.5, v1 + 0.5, 5.2, twistAmt, "Q", "Q", "Q", false);
        // Glossy ice cube
        boxTwist(u0, v0, z0, u1, v1, z1, twistAmt, "C", "A", "Z", true);
        // Extra crisp bright glint dot on cube top
        const [gx, gy] = proj((u0 + u1) * 0.5 - 1.5, (v0 + v1) * 0.5 - 1.0, z1 + 0.1, twistAmt);
        px("W", Math.round(gx), Math.round(gy), (u0 + u1) * 0.5 + (v0 + v1) * 0.5 + z1 * 0.03 + 0.5);
        px("W", Math.round(gx + 1), Math.round(gy), (u0 + u1) * 0.5 + (v0 + v1) * 0.5 + z1 * 0.03 + 0.5);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icetray_iso;
},
function(){
const drinkingstraw_iso = (() => {
  // ストロー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#301325", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", M: "#8f1d36", E: "#b81932", R: "#f33442",
    P: "#ff8990"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw a 3D tubular segment with candy-cane diagonal red stripes
  function seg(cx, cy, z0, s, tx, ty, r, isBellows = false, phaseOff = 0, isTopTip = false) {
    const ca = Math.cos(tx), sa = Math.sin(tx);
    // Tangent dir (dx, dy) in screen coords
    const x = cx + sa * s;
    const y = cy - ca * s;
    const rad = isBellows ? r + Math.sin(phaseOff * 6.2) * 1.15 : r;
    const steps = 32;
    for (let k = 0; k < steps; k++) {
      const ang = (k / steps) * Math.PI * 2;
      const ox = Math.cos(ang) * rad;
      const oy = Math.sin(ang) * rad * 0.44;
      const u = x + ox * ca - oy * sa;
      const v = y + ox * sa + oy * ca;
      const dp = Math.sin(ang) * 4 + z0;
      let c;
      const lit = -Math.cos(ang) * 0.72 + Math.sin(ang) * 0.35;
      if (isBellows) {
        const ridge = Math.sin(phaseOff * 6.0);
        if (ridge < -0.25) c = "S";
        else if (ridge < 0.25) c = lit > 0.1 ? "C" : "A";
        else c = lit > 0.25 ? "W" : "C";
      } else {
        // Diagonal red barber-pole stripe wrapping smoothly around cylinder
        const stripe = ((phaseOff * 0.13 + ang / (Math.PI * 2)) % 1 + 1) % 1;
        const isRed = stripe < 0.44;
        if (isRed) {
          c = lit > 0.38 ? "P" : lit > -0.12 ? "R" : lit > -0.5 ? "E" : "M";
        } else {
          c = lit > 0.25 ? "W" : lit > -0.22 ? "C" : lit > -0.55 ? "A" : "S";
        }
      }
      px(c, Math.round(u), Math.round(v), dp);
    }
    if (isTopTip) {
      // Draw hollow oval opening of top tip!
      for (let rr = 0; rr <= r; rr += 0.45) {
        for (let k = 0; k < 28; k++) {
          const ang = (k / 28) * Math.PI * 2;
          const ox = Math.cos(ang) * rr;
          const oy = Math.sin(ang) * rr * 0.44;
          const u = x + ox * ca - oy * sa;
          const v = y + ox * sa + oy * ca;
          const c = rr > r * 0.72 ? (Math.cos(ang) < 0 ? "W" : "C") : (Math.sin(ang) < 0 ? "M" : "K");
          px(c, Math.round(u), Math.round(v), 20);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const flex = pulse(t, 5, 23, 35, 53);
    const bend = 0.36 + 0.96 * (0.5 - 0.5 * Math.cos(flex * Math.PI));

    const stemTilt = 0.18;
    const pivotX = 33, pivotY = 29;
    const r = 6.2;

    // 1. Lower long striped shaft extending down-left from pivot to bottom
    for (let s = -40; s <= 0; s += 0.42) {
      seg(pivotX, pivotY, s * 0.02, s, stemTilt, 0, r, false, s);
    }
    // Slight dark rim at bottom opening edge
    for (let k = 0; k < 24; k++) {
      const ang = (k / 24) * Math.PI * 2;
      if (Math.sin(ang) < 0) continue;
      const ox = Math.cos(ang) * r;
      const oy = Math.sin(ang) * r * 0.44;
      const bx = pivotX - Math.sin(stemTilt) * 40 + ox * Math.cos(stemTilt) - oy * Math.sin(stemTilt);
      const by = pivotY + Math.cos(stemTilt) * 40 + ox * Math.sin(stemTilt) + oy * Math.cos(stemTilt);
      px(Math.cos(ang) < 0 ? "C" : "S", Math.round(bx), Math.round(by), 4);
    }

    // 2. Curved accordion bellows joint bending smoothly toward right!
    let jx = pivotX, jy = pivotY;
    const jLen = 10.5;
    const jSteps = 26;
    for (let i = 0; i <= jSteps; i++) {
      const f = i / jSteps;
      const ang = stemTilt + (bend - stemTilt) * f;
      seg(jx, jy, 0.2 + f * 0.02, 0, ang, 0, r, true, f * 4.0);
      jx += Math.sin(ang) * (jLen / jSteps);
      jy -= Math.cos(ang) * (jLen / jSteps);
    }

    // 3. Upper short mouthpiece shaft angling right from end of bellows
    const mLen = 18.5;
    for (let s = 0; s <= mLen; s += 0.42) {
      seg(jx, jy, 0.4 + s * 0.02, s, bend, 0, r, false, s + 12, s > mLen - 0.45);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drinkingstraw_iso;
},
function(){
const sakeflask_iso = (() => {
  // 徳利　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#211931", B: "#424161", S: "#8c8da6", A: "#babbd1",
    C: "#e3e4ee", W: "#fffef9", Z: "#293986", X: "#486dba"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Tokkuri lathe profile: h from 0 (foot base) to 50 (flared lip mouth)
  function radiusAt(h) {
    if (h < 3) return 10.5 + h * 0.4;
    if (h < 22) {
      const q = (h - 3) / 19;
      return 11.7 + Math.sin(q * Math.PI * 0.85) * 6.8;
    }
    if (h < 35) {
      const q = (h - 22) / 13;
      return 14.8 - q * 8.2;
    }
    if (h < 42) {
      const q = (h - 35) / 7;
      return 6.6 - Math.sin(q * Math.PI * 0.5) * 0.4;
    }
    const q = (h - 42) / 8;
    return 6.2 + q * q * 5.2;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const pour = pulse(t, 7, 28, 38, 62);
    const tilt = pour * 1.15; // tilts right to pour!
    const pivotX = 36 - pour * 6;
    const pivotY = 64 - pour * 14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const aspect = 0.44;

    // 1. Turned porcelain body (lathe rings stacked in 3D tilted iso)
    const H = 50;
    for (let h = 0; h <= H; h += 0.45) {
      const r = radiusAt(h);
      const cx = pivotX + sa * h;
      const cy = pivotY - ca * h;
      const isBand = h >= 12.5 && h <= 19.5;
      const isFoot = h < 3.0;
      const isRim = h > 47.2;

      for (let ang = 0; ang < Math.PI * 2; ang += 0.045) {
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r * aspect;
        const x = cx + dx * ca - dy * sa;
        const y = cy + dx * sa + dy * ca;
        const dp = dy * 2.4 + h * 0.08;
        const u = Math.cos(ang);
        const lit = -u * 0.65 + (Math.sin(ang) * 0.28) + (h > 25 ? 0.12 : -0.08);
        let c;
        if (isFoot) c = lit > 0.2 ? "C" : lit > -0.2 ? "A" : "S";
        else if (isBand) {
          c = lit > 0.28 ? "X" : lit > -0.35 ? "Z" : "K";
          if (Math.abs(h - 16.0) < 0.9 && lit > 0.45) c = "C";
        } else if (isRim) {
          c = lit > 0.1 ? "W" : lit > -0.25 ? "C" : "A";
        } else {
          if (lit > 0.48) c = "W";
          else if (lit > 0.12) c = "C";
          else if (lit > -0.25) c = "A";
          else if (lit > -0.55) c = "S";
          else c = "B";
        }
        px(c, Math.round(x), Math.round(y), dp);
      }
    }

    // 2. Concave flared mouth opening at h = H
    const mx = pivotX + sa * H;
    const my = pivotY - ca * H;
    const mR = radiusAt(H);
    for (let rr = 0; rr <= mR; rr += 0.45) {
      for (let ang = 0; ang < Math.PI * 2; ang += 0.08) {
        const dx = Math.cos(ang) * rr;
        const dy = Math.sin(ang) * rr * aspect;
        const x = mx + dx * ca - dy * sa;
        const y = my + dx * sa + dy * ca;
        const nr = rr / mR;
        let c;
        if (nr > 0.82) c = Math.cos(ang) < 0.1 ? "W" : "C";
        else if (nr > 0.56) c = Math.sin(ang) < 0 ? "A" : "S";
        else if (nr > 0.34) c = "B";
        else c = "K";
        px(c, Math.round(x), Math.round(y), dy * 2.4 + H * 0.08 + 0.5);
      }
    }

    // 3. Falling glistening clear sake drop pouring off the right lip!
    if (t >= 26 && t <= 50) {
      const sz = pulse(t, 25, 33, 43, 50);
      const fall = Math.max(0, t - 33);
      const dx0 = mx + mR * 0.9 * ca + 1.5;
      const dy0 = my + mR * 0.9 * sa + 2.5 + fall * fall * 0.14;
      const dr = 3.2 * sz;
      if (dr > 0.6) {
        for (let dy = -Math.ceil(dr * 1.4); dy <= Math.ceil(dr); dy++) {
          const w = dr * (dy < 0 ? Math.max(0.1, 1 + dy / (dr * 1.4)) : Math.sqrt(Math.max(0, 1 - (dy / dr) ** 2)));
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
            const c = (dx < -w * 0.25 && dy < dr * 0.2) ? "W" : (dx < w * 0.35 && dy < dr * 0.5) ? "C" : (dx < w * 0.65) ? "X" : "Z";
            px(c, Math.round(dx0 + dx), Math.round(dy0 + dy), 30);
          }
        }
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sakeflask_iso;
},
function(){
const asianpear_iso = (() => {
  // 和梨　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#351d24", H: "#603027", J: "#904521", O: "#bf6322",
    T: "#e99530", G: "#f7b945", I: "#ffda79", Y: "#ffed9f",
    F: "#fff6ca", V: "#194632", N: "#34712b", U: "#70ac2b",
    L: "#bcda4b"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Deterministic pseudo-random lenticel speckle field
  const dots = [];
  for (let i = 0; i < 65; i++) {
    const th = (i * 2.39996) % (Math.PI * 2);
    const ph = Math.acos(1 - (i + 0.5) / 65 * 1.85);
    dots.push([Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph), i % 3]);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const a = (t * Math.PI) / 36;
    const roll = Math.sin(a) * 0.14;
    const cx = 38 + Math.sin(a) * 3.0;
    const cy = 48;
    const rx = 27.0, ry = 22.0;
    const cr = Math.cos(roll), sr = Math.sin(roll);

    // 1. Plump slightly oblate golden-brown Asian pear sphere viewed from quarter-view above!
    for (let dy = -ry - 1; dy <= ry + 1; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const nx = dx / rx;
        const ny = dy / ry;
        // Slight shoulder taper toward bottom, broader rounded cheeks
        const wMod = 1 - Math.max(0, ny) * 0.06 + Math.sin(ny * Math.PI) * 0.03;
        const r2 = (nx / wMod) ** 2 + ny * ny;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - r2));

        // Rotate texture/lighting coordinates gently with roll
        const rnx = nx * cr - ny * sr;
        const rny = nx * sr + ny * cr;
        // Dimpled concave crown pocket near upper-center (rnx=0, rny=-0.56)
        const crownD = Math.hypot(rnx, (rny + 0.52) * 1.35);
        const dimple = Math.exp(-crownD * crownD * 9.5) * 0.42;

        // Upper-left key lighting (quarter-view overhead)
        const lit = -rnx * 0.58 - rny * 0.56 + nz * 0.54 - dimple * 1.15;
        let c;
        if (crownD < 0.28) c = crownD < 0.15 ? "H" : "J";
        else if (lit > 0.78) c = "F";
        else if (lit > 0.54) c = "Y";
        else if (lit > 0.28) c = "I";
        else if (lit > -0.02) c = "G";
        else if (lit > -0.32) c = "T";
        else if (lit > -0.58) c = "O";
        else c = "J";

        px(c, Math.round(cx + dx), Math.round(cy + dy), nz * 10);
      }
    }

    // Lenticel speckles mapped onto rolling 3D sphere surface
    for (const [sx, sy, sz, kind] of dots) {
      const rnx = sx * cr - sy * sr;
      const rny = sx * sr + sy * cr;
      const x = cx + rnx * rx * 0.94;
      const y = cy + rny * ry * 0.94;
      if (sz < 0.15) continue;
      if (Math.hypot(rnx, (rny + 0.52) * 1.35) < 0.32) continue;
      const lit = -rnx * 0.55 - rny * 0.52 + sz * 0.5;
      const c = lit > 0.2 ? (kind === 0 ? "F" : "Y") : (lit > -0.2 ? (kind === 0 ? "I" : "O") : "J");
      px(c, Math.round(x), Math.round(y), sz * 10 + 0.3);
    }

    // 2. Short curved woody stem emerging from crown pocket
    const stemX = cx + Math.sin(roll) * 11;
    const stemY = cy - Math.cos(roll) * 10.5;
    for (let s = 0; s <= 12; s += 0.45) {
      const f = s / 12;
      const x = stemX + Math.sin(roll) * s + f * f * 3.5;
      const y = stemY - Math.cos(roll) * s;
      const w = f > 0.85 ? 2.4 : 1.7;
      for (let off = -w; off <= w; off += 0.5) {
        const c = off < -0.3 ? "O" : off < 0.8 ? "H" : "K";
        px(c, Math.round(x + off), Math.round(y), 13 + s * 0.05);
      }
    }

    // 3. Single bright green leaf attached to stem curving upper-right, flexing softly!
    const leafWag = 0.24 * Math.sin(a - 0.9) + roll * 0.8;
    const lx0 = stemX + Math.sin(roll) * 4.5 + 1.5;
    const ly0 = stemY - Math.cos(roll) * 4.5 - 2.0;
    const cl = Math.cos(leafWag), sl = Math.sin(leafWag);
    for (let s = 0; s <= 22; s += 0.45) {
      const q = s / 22;
      const halfW = Math.sin(Math.pow(q, 0.72) * Math.PI) * 7.6;
      const bow = q * q * 3.5;
      for (let w = -halfW; w <= halfW; w += 0.45) {
        const bx = s * 0.94 + 1;
        const by = -s * 0.28 + w + bow;
        const pxX = lx0 + bx * cl - by * sl;
        const pxY = ly0 + bx * sl + by * cl;
        const isVein = Math.abs(w) < 0.75 || (Math.abs(((s * 0.22 + Math.abs(w) * 0.28) % 1) - 0.5) < 0.09 && Math.abs(w) < halfW * 0.8);
        let c;
        if (Math.abs(w) > halfW - 1.0) c = w < 0 ? "N" : "V";
        else if (isVein) c = w < 0.4 ? "L" : "N";
        else if (w < -1.0 && q < 0.65) c = "L";
        else if (w < 2.2) c = "U";
        else c = "N";
        px(c, Math.round(pxX), Math.round(pxY), 14 - Math.abs(w) * 0.1 + s * 0.05);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return asianpear_iso;
},
function(){
const peppercorns_iso = (() => {
  // 黒こしょう　12fps・78コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1f141d", D: "#2a1e27", H: "#382730", B: "#473332",
    S: "#675148", J: "#7d5a43", A: "#ac8860", T: "#c79978"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw one wrinkled spherical black peppercorn at iso coords (u, v, z)
  const ox = 38, oy = 52;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.90, oy + u * 0.45 + v * 0.45 - z];
  }

  function drawBerry(u, v, z, r, rot = 0) {
    const [cx, cy] = proj(u, v, z);
    const ri = Math.ceil(r);
    const dp0 = u + v + z * 0.65;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
        // Wrinkled reticulated peppercorn ridges rotating with berry roll
        const wx = nx * Math.cos(rot) - ny * Math.sin(rot);
        const wy = nx * Math.sin(rot) + ny * Math.cos(rot);
        const wrinkle = Math.sin(wx * 5.2 + Math.cos(wy * 4.5) * 1.4) * Math.cos(wy * 5.0 + wx * 2.1);
        const lit = -nx * 0.48 - ny * 0.46 + nz * 0.56 + wrinkle * 0.24;
        let c;
        if (lit > 0.72) c = "A";
        else if (lit > 0.45) c = "J";
        else if (lit > 0.22) c = "S";
        else if (lit > -0.02) c = "B";
        else if (lit > -0.26) c = "H";
        else c = "D";
        if (d2 > (r - 0.85) ** 2 && lit < 0.05) c = "K";
        px(c, Math.round(cx + dx), Math.round(cy + dy), dp0 + nz * r * 0.3);
      }
    }
  }

  // Isometric pyramid/mound of whole peppercorns arranged in 3 organic tiers
  const berries = [
    // Ground ring (tier 0)
    [-16, -4, 4, 6.2], [-9, -11, 4, 6.3], [0, -13, 4, 6.1], [10, -10, 4, 6.2],
    [16, -2, 4, 6.0], [17, 6, 4, 6.3], [8, 12, 4, 6.3], [-2, 14, 4, 6.4],
    [-12, 10, 4, 6.2], [-18, 3, 4, 6.1],
    [-6, -3, 4, 6.0], [6, -2, 4, 6.0], [0, 5, 4, 6.1],
    // Middle tier (tier 1)
    [-9, -2, 12, 6.3], [-1, -7, 12, 6.2], [8, -4, 12, 6.1],
    [9, 5, 12, 6.3], [-1, 7, 12, 6.4], [-9, 6, 12, 6.1], [0, 0, 13, 6.1],
    // Upper tier (tier 2)
    [-4, -2, 20, 6.2], [5, -1, 20, 6.2], [0, 5, 20, 6.3],
    // Front foreground lone accent berry
    [-19, 13, 3.5, 5.8], [21, 14, 3.5, 5.8]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 78;
    const roll = pulse(t, 8, 42, 56, 57);

    // Draw mound berries (each uniquely oriented wrinkle pattern)
    for (let i = 0; i < berries.length; i++) {
      const [bu, bv, bz, br] = berries[i];
      drawBerry(bu, bv, bz, br, i * 1.15);
    }

    // Animated crown berry rolling down right-front slope (+u, +v) and resting at base!
    if (t <= 56) {
      const bu = 0.5 + roll * 22.0;
      const bv = 0.5 + roll * 11.0;
      const bounce = Math.abs(Math.sin(roll * Math.PI * 3.5)) * 2.5 * (1 - roll * 0.4);
      const bz = 27.5 - roll * roll * 24.0 + bounce;
      drawBerry(bu, bv, bz, 6.2, roll * 6.5);
    } else {
      const reset = pulse(t, 56, 75, 77, 78);
      if (1 - reset > 0.15) drawBerry(22.5, 11.5, 3.5, 6.2 * (1 - reset), 6.5);
      if (reset > 0.15) drawBerry(0.5, 0.5, 27.5 - (1 - reset) * 2.5, 6.2 * reset, 0);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peppercorns_iso;
},
function(){
const cinnamon_iso = (() => {
  // シナモンスティック　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#31131c", D: "#3b151d", H: "#64211b", J: "#94351a",
    O: "#b95021", T: "#e88038", I: "#ffbd6b"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 66;
    const a = (t * Math.PI) / 33;
    const roll = Math.sin(a) * 0.22;
    const loose = pulse(t, 10, 24, 32, 48);

    // Axis runs upper-left (-22, -14) to lower-right (+20, +13), showing twin spiral cut end clearly!
    const cx = 38 - Math.sin(a) * 1.5;
    const cy = 40;
    const axX = 0.72, axY = 0.44;
    const bxX = 0.78, bxY = -0.46; // cross width tilted for clear iso face
    const nxX = -0.18, nxY = -0.84;
    const cr = Math.cos(roll), sr = Math.sin(roll);

    // Draw twin rolled cinnamon bark scrolls side-by-side along cross axis!
    const len = 52;
    for (let s = -len / 2; s <= len / 2; s += 0.42) {
      const q = (s + len / 2) / len;
      const isEnd = q > 0.93;
      for (const side of [-1, 1]) {
        const wCenter = side * 8.2;
        const maxR = 8.4 + (side < 0 ? 0.3 : 0);
        const loops = 1.85;
        for (let th = 0; th <= Math.PI * 2 * loops; th += 0.12) {
          const rad = 2.0 + (th / (Math.PI * 2 * loops)) * (maxR - 2.0) +
            (th > Math.PI * 3.0 && side > 0 ? loose * 1.5 * Math.pow(q, 1.4) : 0);
          const lw = wCenter + Math.cos(th) * rad * side;
          const lh = Math.sin(th) * rad;
          const rw = lw * cr - lh * sr;
          const rh = lw * sr + lh * cr;
          const sx = cx + s * axX + rw * bxX + rh * nxX;
          const sy = cy + s * axY + rw * bxY + rh * nxY;
          const dp = rh * 1.2 - rw * 0.15 + s * 1.1;

          let c;
          if (isEnd) {
            // Crisp spiral cut cross-section edge!
            c = (rad > maxR - 1.5) ? "I" : (th > Math.PI * 2.1) ? "T" : (th > Math.PI * 1.1) ? "O" : "H";
          } else {
            const fiber = Math.sin(th * 6 + Math.sin(s * 0.22) * 1.2);
            const lit = (lh / rad) * 0.68 - (lw / 17) * 0.24 + (fiber > 0.5 ? 0.16 : fiber < -0.5 ? -0.18 : 0);
            if (lit > 0.54) c = "I";
            else if (lit > 0.24) c = "T";
            else if (lit > -0.10) c = "O";
            else if (lit > -0.44) c = "J";
            else c = "H";
          }
          px(c, Math.round(sx), Math.round(sy), dp);
        }
        // Dark hollow cavity cores visible inside the front-right cut ends!
        if (isEnd) {
          for (let r0 = 0; r0 <= 3.1; r0 += 0.5) {
            for (let th = 0; th < Math.PI * 2; th += 0.35) {
              const lw = wCenter + Math.cos(th) * r0;
              const lh = Math.sin(th) * r0;
              const rw = lw * cr - lh * sr;
              const rh = lw * sr + lh * cr;
              const sx = cx + s * axX + rw * bxX + rh * nxX;
              const sy = cy + s * axY + rw * bxY + rh * nxY;
              px(r0 < 2.0 ? "D" : "H", Math.round(sx), Math.round(sy), rh * 1.2 - rw * 0.15 + s * 1.1 + 0.18);
            }
          }
        }
      }
    }

    // Center shadow groove between twin scrolls along top bark
    for (let s = -len / 2; s <= len / 2 - 2; s += 0.55) {
      const rw = -6.0 * sr, rh = 6.0 * cr;
      const sx = cx + s * axX + rw * bxX + rh * nxX;
      const sy = cy + s * axY + rw * bxY + rh * nxY;
      px("H", Math.round(sx), Math.round(sy), rh * 1.2 - rw * 0.15 + s * 1.1 + 0.35);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_iso;
},
function(){
const basil_iso = (() => {
  // バジル　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#142328", V: "#0c472a", N: "#107334", U: "#35ad2f",
    L: "#86d538", Y: "#c9f764"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 56;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.90, oy + u * 0.45 + v * 0.45 - z];
  }

  // Draw one plump, cupped, veined 3D basil leaf extending outward from (bu, bv, bz) at yaw/pitch
  function drawLeaf(bu, bv, bz, yaw, pitch, len, maxW, sheenPhase) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (let s = 0; s <= len; s += 0.45) {
      const q = s / len;
      const hw = Math.sin(Math.pow(q, 0.72) * Math.PI) * maxW;
      // Cupped leaf dome curvature along length and width
      const arch = Math.sin(q * Math.PI * 0.88) * 3.8 - q * q * 2.5;
      for (let w = -hw; w <= hw; w += 0.45) {
        const nw = hw > 0.2 ? w / hw : 0;
        const cup = -nw * nw * 2.4;
        const lx = s * cp - (arch + cup) * sp;
        const lz = s * sp + (arch + cup) * cp;
        const u = bu + lx * cy - w * sy;
        const v = bv + lx * sy + w * cy;
        const z = bz + lz;
        const [sx, sy2] = proj(u, v, z);
        const dp = u + v + z * 0.85;

        // Crisp midrib and chevron lateral veins!
        const isMid = Math.abs(w) < 0.72;
        const veinPat = Math.abs((((q * 4.5) - Math.abs(nw) * 1.1) % 1 + 1) % 1 - 0.5);
        const isVein = veinPat < 0.09 && q > 0.14 && q < 0.88 && Math.abs(nw) < 0.82;
        const isEdge = Math.abs(nw) > 0.84;

        // Glossy moving sheen band drifting between veins
        const sheen = Math.exp(-(((q - sheenPhase) * 4.5) ** 2)) * (nw < 0.2 ? 0.45 : 0.2);
        const lit = 0.25 - nw * 0.35 + (arch > 1.5 ? 0.22 : -0.1) + sheen - (isVein ? 0.32 : 0) - (isMid ? 0.18 : 0);
        let c;
        if (isEdge) c = nw > 0.5 ? "V" : "N";
        else if (isMid) c = q < 0.4 ? "L" : "N";
        else if (isVein) c = "N";
        else if (lit > 0.65) c = "Y";
        else if (lit > 0.35) c = "L";
        else if (lit > 0.02) c = "U";
        else if (lit > -0.28) c = "N";
        else c = "V";

        px(c, Math.round(sx), Math.round(sy2), dp);
        // Subtle 1px underside rim thickness along outer edge
        if (isEdge) px("V", Math.round(sx), Math.round(sy2 + 1), dp - 0.3);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 66;
    const a = (t * Math.PI) / 33;
    const sheen = 0.35 + 0.32 * Math.sin(a);

    // Central curving green basil stem rising up-right
    for (let z = -4; z <= 31; z += 0.45) {
      const f = (z + 4) / 35;
      const u = Math.sin(f * Math.PI * 0.7) * 3.0;
      const v = -f * 2.5;
      const [sx, sy] = proj(u, v, z);
      const r = 1.9 - f * 0.5;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        px(dx < 0 ? "L" : dx < 1 ? "U" : "N", Math.round(sx + dx), Math.round(sy), u + v + z * 0.85);
      }
    }

    // Opposite leaf pairs fanning naturally in 3D iso space (lower pair, upper pair, crown leaf!)
    // Lower left & right-front pair
    drawLeaf(-0.5, 0.5, 11, 2.38, 0.05 + Math.sin(a - 0.6) * 0.14, 24, 11.2, sheen);
    drawLeaf(1.5, 0.5, 11, -0.35, 0.08 + Math.sin(a - 1.2) * 0.14, 23, 10.8, 1 - sheen);
    // Upper back-left & back-right pair (rotated ~90° opposite phyllotaxis!)
    drawLeaf(0.5, -1.5, 22, 3.65, 0.25 + Math.sin(a + 0.4) * 0.12, 22, 10.2, sheen * 0.9);
    drawLeaf(1.8, -1.2, 22, 0.85, 0.22 + Math.cos(a) * 0.12, 22, 10.0, 0.7 - sheen * 0.4);
    // Crown tip leaf rising straight & proud
    drawLeaf(1.2, -2.0, 30, 5.1, 0.55 + Math.sin(a + 0.9) * 0.1, 19, 8.8, sheen);

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return basil_iso;
},
function(){
const maitake_iso = (() => {
  // マイタケ　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#32202b", D: "#482933", H: "#694641", J: "#947061",
    O: "#b58b6a", T: "#ceac85", I: "#ebceaa", F: "#fff0d1"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 57;
  function proj(u, v, z) {
    return [ox + u * 1.02 - v * 1.02, oy + u * 0.51 + v * 0.51 - z * 1.12];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw one ruffled fan-shaped maitake cap frond with cream underside gills & wavy rim
  function drawFrond(bu, bv, bz, yaw, tilt, rad, arc, ripplePhase) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let r = 2; r <= rad; r += 0.55) {
      const q = r / rad;
      for (let a = -arc; a <= arc; a += 0.085) {
        const na = a / arc;
        const ruffle = Math.sin(a * 6.5 + ripplePhase) * q * q * 2.6;
        const edgeMod = 1 + Math.sin(a * 5 + ripplePhase * 0.5) * 0.14;
        if (q > edgeMod) continue;
        const rr = r;
        const lx = rr * Math.cos(a);
        const ly = rr * Math.sin(a);
        const lz = rr * Math.sin(tilt) + ruffle - q * q * 1.6;
        const u = bu + lx * cy - ly * sy;
        const v = bv + lx * sy + ly * cy;
        const z = bz + lz;
        const [sx, sy2] = proj(u, v, z);
        const dp = u + v + z * 0.72;

        const isEdge = q > edgeMod - 0.16;
        const isStripe = Math.sin(q * 11.5) > 0.45;
        const lit = -na * 0.25 + (ruffle * 0.22) + (isStripe ? 0.18 : -0.1) + (q > 0.7 ? 0.12 : -0.12);
        let c;
        if (isEdge) c = ruffle > 0 ? "I" : "T";
        else if (lit > 0.48) c = "O";
        else if (lit > 0.08) c = "J";
        else if (lit > -0.32) c = "H";
        else c = "D";
        px(c, Math.round(sx), Math.round(sy2), dp);
        // Cream-tan porous underside directly beneath cap edge!
        if (isEdge || q > 0.6) {
          px(ruffle > 0 ? "T" : "O", Math.round(sx), Math.round(sy2 + 1), dp - 0.2);
          if (isEdge) px("D", Math.round(sx), Math.round(sy2 + 2), dp - 0.4);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 66;
    const open = pulse(t, 6, 23, 29, 48);
    const rip = Math.sin((t * Math.PI) / 11) * 0.7 * open;

    // 1. Thick branching cream-white fleshy cluster stalk base
    for (let z = -3; z <= 14; z += 0.5) {
      const f = (z + 3) / 17;
      const r = 9.5 + f * 5.2;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.12) {
        const lobe = 1 + Math.sin(ang * 5) * 0.14 * f;
        const u = Math.cos(ang) * r * lobe;
        const v = Math.sin(ang) * r * lobe;
        const [sx, sy] = proj(u, v, z);
        const lit = -Math.cos(ang) * 0.5 - Math.sin(ang) * 0.3 + f * 0.2;
        const c = lit > 0.32 ? "F" : lit > 0.02 ? "I" : lit > -0.28 ? "T" : "O";
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.72);
      }
    }

    // 2. Tiered overlapping rosette of ruffled gray-brown maitake fronds!
    // Lower outer skirt (6 fronds)
    for (let i = 0; i < 6; i++) {
      const yaw = i * (Math.PI * 2 / 6) + 0.35;
      drawFrond(Math.cos(yaw) * 4, Math.sin(yaw) * 4, 11, yaw, 0.22 + open * 0.18, 17, 0.85, i + rip);
    }
    // Middle tier (5 fronds)
    for (let i = 0; i < 5; i++) {
      const yaw = i * (Math.PI * 2 / 5) + 0.85;
      drawFrond(Math.cos(yaw) * 2.5, Math.sin(yaw) * 2.5, 19, yaw, 0.42 + open * 0.16, 15.5, 0.90, i * 1.3 + rip * 1.2);
    }
    // Top crown bouquet (4 fronds rising crisply)
    for (let i = 0; i < 4; i++) {
      const yaw = i * (Math.PI * 2 / 4) + 0.2;
      drawFrond(Math.cos(yaw) * 1.5, Math.sin(yaw) * 1.5, 25, yaw, 0.65 + open * 0.14, 12.5, 0.92, i * 1.7 + rip * 1.4);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maitake_iso;
},
function(){
const salad_iso = (() => {
  // グリーンサラダ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", B: "#78768f", S: "#8393b4", A: "#b2bcd1",
    C: "#dee6ed", W: "#fffef8", M: "#7e1933", E: "#be1833",
    R: "#f53a49", P: "#ff837f", I: "#eeffb8", F: "#fff1ca",
    V: "#15522b", N: "#298129", U: "#66bd22", L: "#b3ed43"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 47;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.90, oy + u * 0.45 + v * 0.45 - z];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawLettuce(bu, bv, bz, yaw, tilt, rad, puff) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let r = 2; r <= rad; r += 0.55) {
      const q = r / rad;
      for (let a = -1.05; a <= 1.05; a += 0.1) {
        const frill = Math.sin(a * 6.0 + yaw * 2) * q * q * 3.0;
        if (q > 1 + Math.sin(a * 5) * 0.12) continue;
        const lx = r * Math.cos(a), ly = r * Math.sin(a);
        const lz = r * Math.sin(tilt) + frill + puff * 2.2 * q;
        const u = bu + lx * cy - ly * sy;
        const v = bv + lx * sy + ly * cy;
        const z = bz + lz;
        const [sx, sy2] = proj(u, v, z);
        const lit = (frill * 0.25) + (q > 0.65 ? 0.35 : -0.1) - (Math.sin(yaw) * 0.18);
        let c = q > 0.85 ? "L" : lit > 0.38 ? "L" : lit > 0.05 ? "U" : lit > -0.28 ? "N" : "V";
        px(c, Math.round(sx), Math.round(sy2), u + v + z * 0.85);
      }
    }
  }

  function drawTomato(cu, cv, cz, r) {
    const [cx, cy] = proj(cu, cv, cz);
    const ri = Math.ceil(r);
    const dp0 = cu + cv + cz * 0.85;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
        const lit = -nx * 0.5 - ny * 0.5 + nz * 0.5;
        let c;
        if (nx > -0.58 && nx < -0.12 && ny > -0.62 && ny < -0.16) c = "W";
        else if (lit > 0.58) c = "P";
        else if (lit > 0.18) c = "R";
        else if (lit > -0.22) c = "E";
        else c = "M";
        px(c, Math.round(cx + dx), Math.round(cy + dy), dp0 + nz * r * 0.3);
      }
    }
  }

  function drawCucumber(cu, cv, cz, r, tiltAng) {
    const ca = Math.cos(tiltAng), sa = Math.sin(tiltAng);
    for (let t = -1.2; t <= 1.2; t += 0.8) {
      for (let dx = -r; dx <= r; dx += 0.55) {
        for (let dy = -r; dy <= r; dy += 0.55) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const u = cu + dx;
          const v = cv + dy * ca - t * sa;
          const z = cz + dy * sa + t * ca;
          const [sx, sy] = proj(u, v, z);
          const nr = d / r;
          let c;
          if (t < 0.2) c = nr > 0.8 ? "V" : "N";
          else if (nr > 0.84) c = "V";
          else if (nr > 0.68) c = "N";
          else if (nr > 0.42) c = "I";
          else c = Math.sin(Math.atan2(dy, dx) * 3) > 0.3 ? "F" : "U";
          px(c, Math.round(sx), Math.round(sy), u + v + z * 0.85);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const rise = pulse(t, 5, 16, 20, 34);
    const settle = pulse(t, 28, 35, 38, 50) * -0.25;
    const puff = rise + settle;

    // 1. White round ceramic salad bowl (back & front curved hemisphere!)
    const Rtop = 24.5;
    for (let z = -12; z <= 10; z += 0.5) {
      const f = (z + 12) / 22;
      const r = z < -9.5 ? 11.5 + (z + 12) * 1.4 : 15.0 + Math.sin(f * Math.PI * 0.56) * (Rtop - 15.0);
      for (let ang = 0; ang < Math.PI * 2; ang += 0.04) {
        const u = Math.cos(ang) * r;
        const v = Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const lit = -Math.cos(ang) * 0.62 - Math.sin(ang) * 0.22 + f * 0.25;
        let c;
        if (z > 8.2) c = lit > 0.0 ? "W" : "C";
        else if (z < -9.5) c = lit > 0 ? "A" : "S";
        else if (lit > 0.42) c = "W";
        else if (lit > 0.05) c = "C";
        else if (lit > -0.32) c = "A";
        else if (lit > -0.58) c = "S";
        else c = "B";
        // Back inner rim slightly shaded
        if (u + v < -4 && z > 2) c = z > 8.5 ? "C" : "S";
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.85);
      }
    }

    // Thick inner shadow bed inside bowl
    for (let u = -Rtop + 2; u <= Rtop - 2; u += 0.9) {
      for (let v = -Rtop + 2; v <= Rtop - 2; v += 0.9) {
        if (u * u + v * v > (Rtop - 2.2) ** 2) continue;
        const [sx, sy] = proj(u, v, 8.2);
        px("V", Math.round(sx), Math.round(sy), u + v + 8.2 * 0.85 - 1);
      }
    }

    // 2. Plump layered ruffled lettuce leaves rising above the rim!
    const leafAngles = [0.2, 1.05, 1.9, 2.75, 3.6, 4.45, 5.3];
    for (let i = 0; i < leafAngles.length; i++) {
      const yaw = leafAngles[i];
      drawLettuce(Math.cos(yaw) * 4.5, Math.sin(yaw) * 4.5, 9.0 + puff * 1.4, yaw, 0.45 + puff * 0.14, 17.5, puff);
    }
    // Center crown leaves + front filler leaf kept cleanly inside bowl rim
    drawLettuce(-2, -1, 12.5 + puff * 2.5, 2.2, 0.62, 13, puff);
    drawLettuce(3, -1, 12.5 + puff * 2.5, 0.6, 0.60, 12.5, puff);
    drawLettuce(3, 3.5, 11.8 + puff * 1.6, 1.35, 0.48, 12.0, puff);
    drawLettuce(-4, 4.0, 11.6 + puff * 1.6, 1.75, 0.48, 11.5, puff);

    // 3. Crisp translucent sliced cucumbers tilted cleanly among the leaves!
    drawCucumber(-3, -6, 17.5 + puff * 2.8, 7.6, 0.72);
    drawCucumber(7, 2, 15.5 + puff * 2.2, 6.8, -0.55);

    // 4. Glossy red cherry tomatoes peeking brightly on left & right!
    drawTomato(-11, 4, 16.0 + puff * 2.4, 5.8);
    drawTomato(9, -6, 16.5 + puff * 2.4, 5.4);
    drawTomato(-1, 10, 14.5 + puff * 2.0, 5.0);

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salad_iso;
},
function(){
const lemonade_iso = (() => {
  // レモネード　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#21192f", S: "#6286a4", A: "#acdaf1", C: "#dcf6fb",
    W: "#fffcf5", O: "#e89616", T: "#efce57", G: "#ffcb18",
    Y: "#ffee69", I: "#fff8bb", F: "#fffdd8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 40, topY = 18, botY = 63, topRx = 20.5, botRx = 14.8, aspect = 0.40;
  function rAt(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return topRx + (botRx - topRx) * q;
  }

  function drawIceCube(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c;
        if (Math.abs(u) > sz - 1.1 || Math.abs(v) > sz - 1.1) c = (u + v < 0) ? "W" : "A";
        else if (u + v < -sz * 0.4) c = "W";
        else if (u + v < sz * 0.2) c = "C";
        else c = "F";
        dot(c, x, y, z);
      }
    }
  }

  function drawLemonWheel(lx, ly, r, spin, z) {
    const cr = Math.cos(spin), sr = Math.sin(spin);
    for (let dy = -r; dy <= r; dy += 0.5) {
      for (let dx = -r; dx <= r; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nr = d / r;
        const ang = Math.atan2(dy, dx) + spin;
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.16;
        let c;
        if (nr > 0.87) c = (dx < 0 && dy < 0) ? "G" : "O";
        else if (nr > 0.72) c = "W";
        else if (nr < 0.16) c = "F";
        else if (spoke) c = "F";
        else c = (Math.sin(ang * 4) > 0) ? "Y" : "G";
        dot(c, lx + dx, ly + dy * 0.86, z + 0.2);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const a = (t * Math.PI) / 36;
    const surfBaseY = 27;
    const tilt = 1.4 * Math.sin(a * 2);

    // 1. Thick clear glass base foot
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? "S" : y >= botY ? "A" : "C", cx, y, r, r * aspect, 1);
    }

    // 2. Back interior translucent glass wall
    for (let y = topY; y <= surfBaseY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? "C" : "A", cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfBaseY + 1; y++) {
      const r = rAt(y) - 1.7;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot("S", x, y, 2);
        else if (u < -0.2) dot("C", x, y, 2);
      }
    }

    // 3. Pale translucent sunny lemonade body volume
    for (let y = surfBaseY - 2; y <= botY + 1; y++) {
      const r = rAt(y);
      const rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const surfY = surfBaseY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.4 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) {
          dot(u < -0.86 ? "C" : u > 0.86 ? "S" : "A", x, y, 3);
        } else if (y > botCurve - 1.0) {
          dot(y > botCurve ? "S" : "A", x, y, 3);
        } else {
          const depth = (y - surfY) / Math.max(1, botCurve - surfY);
          let c;
          if (depth > 0.84) c = "O";
          else if (u < -0.45) c = depth < 0.45 ? "F" : "I";
          else if (u < 0.25) c = depth < 0.65 ? "Y" : "T";
          else if (u < 0.70) c = depth < 0.48 ? "G" : "O";
          else c = "O";
          dot(c, x, y, 3);
        }
      }
    }

    // 4. Floating tilted translucent ice cubes inside liquid near surface
    drawIceCube(cx - 7.0, surfBaseY + 3.5 + Math.cos(a * 2) * 1.6, 5.2, 0.35 + 0.22 * Math.sin(a), 4.2);
    drawIceCube(cx + 6.5, surfBaseY + 4.8 + Math.sin(a * 2) * 1.5, 4.9, -0.3 + 0.24 * Math.cos(a), 4.4);

    // 5. Detailed spinning radial lemon wheel bobbing visibly through glass wall
    drawLemonWheel(
      cx + Math.cos(a) * 1.2,
      46.5 + Math.sin(a * 2 - 0.4) * 2.2,
      10.8,
      a * 0.65,
      4.5
    );

    // 6. Swaying isometric bright lemonade meniscus surface
    const surfR = rAt(surfBaseY) - 1.7;
    const surfRy = surfR * aspect;
    for (let y = Math.floor(surfBaseY - surfRy - 3); y <= Math.ceil(surfBaseY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const localY = surfBaseY + u * tilt;
        const v = (y - localY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        let c;
        if (rr > 0.80) c = v < 0 ? "G" : "W";
        else if (u < -0.25 && v > -0.2) c = "F";
        else if (u < 0.28) c = "I";
        else c = "Y";
        dot(c, x, y, 5.0);
      }
    }

    // 7. Bottom thick glass highlight arc
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? "C" : "A", x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? "W" : "S", x, Math.round(arcY + 1), 6.0);
    }

    // 8. Upper curved rim lip (isometric front & back arcs)
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let ang = 0; ang <= Math.PI * 2; ang += 0.03) {
      const x = cx + Math.cos(ang) * rimRx;
      const y = topY + Math.sin(ang) * rimRy;
      const front = Math.sin(ang) >= 0;
      dot(front ? "C" : "A", x, y - 1, 7.0);
      dot(front ? (Math.cos(ang) < 0.15 ? "W" : "A") : "C", x, y, 7.0);
      dot(front ? "S" : "A", x, y + 1, 7.0);
    }

    // 9. Crisp vertical glass specular reflection streaks
    for (let y = 31; y <= 58; y++) {
      const r = rAt(y);
      const lx = Math.round(cx - r * 0.68);
      const rx = Math.round(cx + r * 0.72);
      if (y < 51) { dot("W", lx, y, 6.5); dot("C", lx + 1, y, 6.5); }
      else dot("C", lx, y, 6.5);
      if (y < 49) dot("C", rx, y, 6.5);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemonade_iso;
}
]);
