window.pixelBatch("2081-iso",[
function(){
const kalimba_iso = (() => {
  // カリンバ　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", D: "#382431", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#53252a",
    J: "#88321f", O: "#b75524", T: "#dc8535", I: "#fcab57"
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
    return [ox + u * 0.88 - v * 0.88, oy + u * 0.44 + v * 0.44 - z];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 66;
    const phase = (t * Math.PI) / 33;

    // Rounded mahogany wooden soundbox: u in [-17, 17], v in [-20, 20], z in [0, 11.5]
    const W = 16.5, L = 20.0, H = 11.5;
    for (let u = -W; u <= W; u += 0.5) {
      for (let v = -L; v <= L; v += 0.5) {
        // Rounded corner SDF
        const ax = Math.max(0, Math.abs(u) - (W - 4.5));
        const av = Math.max(0, Math.abs(v) - (L - 4.5));
        if (Math.hypot(ax, av) > 4.5) continue;
        const onRim = Math.hypot(ax, av) > 3.5;

        // Top mahogany face with wood grain & round sound hole at (u=0, v=7.5)
        const hd = Math.hypot(u, v - 7.8);
        if (hd >= 6.4) {
          let c;
          const grain = Math.sin(u * 0.72 + Math.sin(v * 0.16) * 0.8);
          if (hd < 7.8) {
            // Soundhole bevel rim with rotating glint
            const hAng = Math.atan2(v - 7.8, u);
            c = Math.abs(Math.sin(hAng - phase)) > 0.92 ? "I" : (u + v > 0 ? "T" : "H");
          } else if (onRim) c = (u + v < 0) ? "I" : "J";
          else if (grain > 0.65) c = "I";
          else if (grain < -0.55) c = "J";
          else c = (u < -3 ? "T" : "O");
          const [sx, sy] = proj(u, v, H);
          px(c, Math.round(sx), Math.round(sy), u + v + H * 0.08);
        } else {
          // Dark hollow soundbox interior + visible bottom wood grain inside hole
          const [sx, sy] = proj(u, v, H - 1.5);
          px(hd < 4.4 ? "K" : "D", Math.round(sx), Math.round(sy), u + v + (H - 1.5) * 0.08);
        }

        // Front & right thick wooden walls
        if (onRim) {
          for (let z = 0; z < H; z += 0.75) {
            const [sx, sy] = proj(u, v, z);
            const c = u > v ? (z < 2 ? "H" : "J") : (z < 2 ? "J" : "O");
            px(c, Math.round(sx), Math.round(sy), u + v + z * 0.08 - 0.1);
          }
        }
      }
    }

    // Two dark wooden saddle bars across upper face
    for (const bv of [-14.0, -7.2]) {
      for (let u = -13.5; u <= 13.5; u += 0.5) {
        for (let z = H; z <= H + 2.0; z += 0.6) {
          const [sx, sy] = proj(u, bv, z);
          px(z > H + 1.4 ? "T" : "H", Math.round(sx), Math.round(sy), u + bv + z * 0.08 + 0.4);
        }
      }
    }

    // 11 slim glistening steel tines fanned symmetrically (center longest!), vibrating sequentially!
    for (let i = 0; i < 11; i++) {
      const tu = -12.0 + i * 2.4;
      const len = 18.0 - Math.abs(i - 5) * 1.45;
      const n = (t + 66 - i * 6) % 66;
      const buzz = n < 13 ? Math.sin(2.53 * n) * (13 - n) / 13 : 0;
      for (let s = 0; s <= len; s += 0.45) {
        const q = s / len;
        const tv = -15.5 + s;
        const liftZ = H + 2.4 + (q > 0.35 ? buzz * 1.6 * Math.pow((q - 0.35) / 0.65, 1.5) : 0);
        const [sx, sy] = proj(tu, tv, liftZ);
        let c;
        if (Math.abs(buzz) > 0.3 && q > 0.75) c = "W";
        else if (q > 0.88) c = "W";
        else if (q > 0.55) c = "C";
        else if (s < 3.0) c = "A";
        else c = "S";
        px(c, Math.round(sx), Math.round(sy), tu + tv + liftZ * 0.08 + 1.0);
        px(c === "W" ? "C" : "B", Math.round(sx + 1), Math.round(sy), tu + tv + liftZ * 0.08 + 0.95);
      }
    }

    // Shining silver horizontal pressure bridge bar resting across tines at v=-11.2
    for (let u = -13.5; u <= 13.5; u += 0.45) {
      for (let z = H + 2.2; z <= H + 4.3; z += 0.5) {
        const [sx, sy] = proj(u, -11.2, z);
        px(z > H + 3.6 ? "W" : z > H + 2.9 ? "C" : "B", Math.round(sx), Math.round(sy), u - 11.2 + z * 0.08 + 1.6);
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
return kalimba_iso;
},
function(){
const conga_iso = (() => {
  // コンガ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#231526", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffceb", H: "#6f1b22",
    J: "#992522", O: "#be3923", T: "#ef722d", I: "#f6ce91",
    F: "#ffedc4"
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

  const cx = 40, baseY = 66, H = 45, aspect = 0.43;
  function rAt(h) {
    const q = h / H;
    // Narrow base foot -> wide bulging upper shoulder -> slight taper to rim
    if (q < 0.08) return 11.4 + q * 4;
    if (q < 0.72) return 11.7 + Math.sin(((q - 0.08) / 0.64) * Math.PI * 0.65) * 7.8;
    return 18.6 - ((q - 0.72) / 0.28) * 1.4;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const hit1 = pulse(t, 8, 10, 12, 16);
    const hit2 = 0.75 * pulse(t, 24, 26, 27, 31);
    const ring = t > 11 && t < 40 ? 0.85 * Math.sin(t * 2.6) : 0;

    // 1. Tall barrel-shaped reddish-brown wooden conga body
    for (let h = 0; h <= H; h += 0.48) {
      const r = rAt(h);
      const isBandBot = h < 3.6;
      const isHoopTop = h > H - 4.2;
      const isMidBand = h > 29 && h < 31.8;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.042) {
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r * aspect;
        const dp = dy * 2.2 + h * 0.08;
        const u = Math.cos(ang);
        const stave = Math.abs(Math.sin(ang * 6)) < 0.09;
        let c;
        if (isBandBot || isMidBand) {
          c = u < -0.45 ? "C" : u < 0.05 ? "A" : u < 0.5 ? "S" : "D";
        } else if (isHoopTop) {
          c = u < -0.5 ? "C" : u < 0.05 ? "A" : u < 0.48 ? "S" : "B";
        } else {
          // Warm reddish-brown staves
          const lit = -u * 0.68 + Math.sin(ang) * 0.25 + (stave ? -0.18 : 0);
          if (lit > 0.42) c = "T";
          else if (lit > 0.02) c = "O";
          else if (lit > -0.35) c = "J";
          else c = "H";
        }
        px(c, Math.round(cx + dx), Math.round(baseY - h + dy), dp);
      }
    }

    // 2. Five vertical chrome tension lugs/rods bolted down the front side
    for (let i = 0; i < 5; i++) {
      const ang = 0.28 + i * 0.64;
      for (let h = 29; h <= H - 1; h += 0.5) {
        const r = rAt(h) + 1.3;
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r * aspect;
        const col = Math.cos(ang) < 0 ? "C" : "S";
        px(col, Math.round(cx + dx), Math.round(baseY - h + dy), dy * 2.2 + h * 0.08 + 1.2);
        if (h < 33) px("D", Math.round(cx + dx + 1), Math.round(baseY - h + dy), dy * 2.2 + h * 0.08 + 1.2);
      }
    }

    // 3. Stretched cream-white drumhead skin on top dipping & vibrating when struck!
    const topR = rAt(H) - 1.5;
    const hitU = t < 20 ? -2.0 : 6.0;
    const hitV = t < 20 ? 0.5 : -2.5;
    for (let dx = -topR; dx <= topR; dx += 0.5) {
      for (let dy = -topR * aspect; dy <= topR * aspect; dy += 0.5) {
        const nx = dx / topR, ny = dy / (topR * aspect);
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const d = Math.hypot(dx - hitU, (dy - hitV) * 2.2);
        const dip = (hit1 + hit2) * 3.0 * Math.exp(-(d * d) / 42) + ring * Math.cos(d * 0.45) * (1 - r2);
        let c;
        if (r2 > 0.85) c = "T";
        else if (dip > 1.2) c = "I";
        else if (nx + ny < -0.35) c = "W";
        else if (nx + ny < 0.35) c = "F";
        else c = "I";
        px(c, Math.round(cx + dx), Math.round(baseY - H + dy + dip), dy * 2.2 + H * 0.08 + 0.5);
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
return conga_iso;
},
function(){
const bassclef_iso = (() => {
  // ヘ音記号　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#17152b", D: "#1c1c4e", B: "#2a3f84", S: "#506bc0",
    A: "#93cfff", C: "#daffff"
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

  // Sculpted 3D extruded bass clef in quarter-view iso!
  function extrude(x, y, r, colorFront, depth = 7.0) {
    const ri = Math.ceil(r);
    for (let d = 0; d <= depth; d += 1.0) {
      const ox = d * 0.65;
      const oy = d * 0.42;
      const isFront = d < 0.8;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const xx = Math.round(x + dx + ox);
          const yy = Math.round(y + dy + oy);
          let c;
          if (isFront) {
            c = colorFront(dx / r, dy / r);
          } else {
            // Extruded beveled side wall: top highlight, bottom/right deep navy shadow!
            c = dy < -r * 0.35 ? "S" : dy > r * 0.3 || dx > r * 0.25 ? "D" : "B";
          }
          px(c, xx, yy, 20 - d);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const a = (t * Math.PI) / 27;
    const flex = Math.sin(a) * 3.2;

    // 1. Sweeping 3D extruded F-clef hook curve from left ball -> high arch -> thick right shoulder -> tapered tail!
    const N = 85;
    for (let i = 0; i <= N; i++) {
      const q = i / N;
      // Smooth parametric bass clef curve
      let x, y, r;
      if (q < 0.25) {
        const u = q / 0.25;
        x = 24 - Math.sin(u * Math.PI * 0.85) * 4.5;
        y = 32 - u * 13.0;
        r = 4.6 - u * 0.5;
      } else if (q < 0.55) {
        const u = (q - 0.25) / 0.30;
        const ang = Math.PI + u * Math.PI * 0.96;
        x = 31.5 + Math.cos(ang) * 12.2;
        y = 26.5 + Math.sin(ang) * 12.0;
        r = 4.0 + Math.sin(u * Math.PI * 0.8) * 1.4;
      } else {
        const u = (q - 0.55) / 0.45;
        x = 43.2 - u * 23.0 + flex * u * u;
        y = 27.5 + u * 29.0 + Math.sin(u * Math.PI * 0.4) * 3.0;
        r = 5.3 * (1 - u * 0.65);
      }
      extrude(x, y, r, (nx, ny) => {
        if (ny < -0.45 && nx < 0.2) return "C";
        if (nx + ny < -0.35) return "A";
        if (nx + ny < 0.25) return "S";
        return "B";
      }, 6.5);
    }

    // 2. Plump glossy round starting bulb on left of curve
    extrude(25.2, 30.8, 7.6, (nx, ny) => {
      if (Math.hypot(nx + 0.38, ny + 0.38) < 0.38) return "C";
      if (nx + ny < -0.25) return "A";
      if (nx + ny < 0.35) return "S";
      return "B";
    }, 6.5);

    // 3. Two extruded glossy 3D dots floating on right, bouncing alternately!
    const bounce1 = pulse(t, 5, 13, 15, 23) * 5.0;
    const bounce2 = pulse(t, 17, 23, 25, 33) * 5.0;
    for (const [dy, b] of [[24.5, bounce1], [41.5, bounce2]]) {
      extrude(56.0, dy - b, 5.2, (nx, ny) => {
        if (Math.hypot(nx + 0.32, ny + 0.35) < 0.38) return "C";
        if (nx + ny < -0.18) return "A";
        if (nx + ny < 0.4) return "S";
        return "B";
      }, 6.0);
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
return bassclef_iso;
},
function(){
const shinai_iso = (() => {
  // 竹刀　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#26172a", B: "#565576", S: "#8393b4", A: "#acb5c6",
    C: "#dde2e7", W: "#fffdf7", H: "#74331c", J: "#a74b1e",
    O: "#b6752d", T: "#ef9945", G: "#edae4e", I: "#ffda85"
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
    const t = frame % 54;
    const swing = pulse(t, 6, 15, 17, 30);
    const recoil = pulse(t, 30, 34, 35, 46);
    const bend = Math.sin((t - 15) * 0.93) * 3.0 * pulse(t, 14, 17, 19, 26);
    const ang = -0.78 + 0.16 * swing - 0.05 * recoil;

    // Hilt anchor lower-left (17, 62), blade reaches upper-right (~65, 16)
    const ox = 16, oy = 62;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca; // perp

    // 1. White leather-wrapped hilt (s: 0..21), bamboo 4-slat blade (s: 21..62), white tip cap (s: 62..68)
    for (let s = 0; s <= 68; s += 0.4) {
      const f = s / 68;
      const flex = f > 0.45 ? bend * Math.pow((f - 0.45) / 0.55, 2) : 0;
      const cx = ox + ca * s + nx * flex;
      const cy = oy + sa * s + ny * flex;
      const r = s < 21 ? 4.0 : s < 60 ? 3.5 - ((s - 21) / 39) * 1.1 : 2.3;
      const isStrap = Math.abs(s - 50.5) < 1.3;
      const isGrip = s < 21;
      const isTip = s > 61.5;

      for (let th = 0; th < Math.PI * 2; th += 0.18) {
        const perp = Math.cos(th) * r;
        const dp = Math.sin(th) * r;
        const u = cx + nx * perp;
        const v = cy + ny * perp - dp * 0.45;
        let c;
        const lit = -Math.cos(th) * 0.55 + Math.sin(th) * 0.55;
        if (isGrip || isTip || isStrap) {
          c = lit > 0.35 ? "W" : lit > -0.1 ? "C" : lit > -0.45 ? "A" : "S";
          if (isGrip && Math.sin(s * 1.6) > 0.6) c = lit > 0 ? "A" : "B"; // grip stitch!
        } else {
          // 4-split golden bamboo slats seam line
          const seam = Math.abs(Math.sin(th * 2)) < 0.14;
          if (seam) c = "H";
          else c = lit > 0.4 ? "I" : lit > 0.05 ? "G" : lit > -0.3 ? "O" : "J";
        }
        px(c, Math.round(u), Math.round(v), dp * 1.4 + s * 0.08);
      }
    }

    // 2. Round 3D leather/wood tsuba guard disc perched orthogonally at s = 21!
    const tx = ox + ca * 21, ty = oy + sa * 21;
    for (let d = -1.6; d <= 1.6; d += 0.65) {
      for (let r = 0; r <= 9.6; r += 0.5) {
        for (let th = 0; th < Math.PI * 2; th += 0.12) {
          const perp = Math.cos(th) * r;
          const pz = Math.sin(th) * r;
          const u = tx + ca * d + nx * perp;
          const v = ty + sa * d + ny * perp - pz * 0.55;
          const lit = pz / 9.6 * 0.6 - perp / 9.6 * 0.3;
          let c;
          if (d < 0.2) c = "H";
          else if (r > 8.4) c = lit > 0.1 ? "T" : "H";
          else c = lit > 0.35 ? "I" : lit > 0.0 ? "T" : lit > -0.35 ? "O" : "J";
          px(c, Math.round(u), Math.round(v), pz * 1.1 + d * 0.6 + 21 * 0.08 + 0.5);
        }
      }
    }

    // 3. Taut white tsuru string along top ridge from tsuba (s=21) to tip (s=62)
    for (let s = 21; s <= 62; s += 0.5) {
      const f = s / 68;
      const flex = f > 0.45 ? bend * Math.pow((f - 0.45) / 0.55, 2) : 0;
      const sx = ox + ca * s + nx * (flex - 4.2);
      const sy = oy + sa * s + ny * (flex - 4.2) - 1.2;
      px("W", Math.round(sx), Math.round(sy), s * 0.08 + 10);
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
return shinai_iso;
},
function(){
const barbell_iso = (() => {
  // バーベル　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1625", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#891333",
    E: "#b31a39", R: "#f33342", P: "#ff8874", a: "#142252",
    b: "#213ea1", c: "#2671e3", d: "#52c6fa", n: "#bffbff"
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

  // Iso barbell angled cleanly across the diagonal so circular weight faces show huge 3D volume!
  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.45, oy + u * 0.34 + v * 0.56 - z];
  }

  function drawDisc(cu, thickness, r, colors) {
    // Disc lies in (v, z) plane orthogonal to u axis
    for (let du = -thickness / 2; du <= thickness / 2; du += 0.5) {
      const isFront = du > thickness / 2 - 0.6;
      const isBack = du < -thickness / 2 + 0.6;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.05) {
        const rr0 = (isFront || isBack) ? 2.5 : r - 0.4;
        for (let rr = rr0; rr <= r; rr += 0.75) {
          const v = Math.cos(ang) * rr;
          const z = Math.sin(ang) * rr;
          const [sx, sy] = proj(cu + du, v, z);
          const lit = z / r * 0.65 - v / r * 0.28;
          let c;
          if (isFront) {
            if (rr > r - 1.3) c = lit > 0.1 ? colors[3] : colors[0];
            else if (rr < r * 0.52) c = colors[1];
            else c = lit > 0.4 ? colors[3] : lit > -0.1 ? colors[2] : colors[1];
          } else {
            c = lit > 0.35 ? colors[2] : lit > -0.2 ? colors[1] : colors[0];
          }
          px(c, Math.round(sx), Math.round(sy), cu + du + v * 0.5 + z * 0.05);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const lift = pulse(t, 7, 19, 34, 47);
    const lag = pulse(t, 9, 22, 32, 45);
    const dip = pulse(t, 44, 47, 48, 52);
    const centerZ = 10 * lift - 2.0 * dip;
    const endZ = 9.0 * lag;

    // 1. Knurled steel barbell rod (u: -29..29) bending gently under plate weight!
    for (let u = -29; u <= 29; u += 0.45) {
      const f = Math.min(1, (Math.abs(u) / 20) ** 2);
      const bz = centerZ + (endZ - centerZ) * f;
      const isKnurl = (Math.abs(u) > 3 && Math.abs(u) < 14);
      const r = Math.abs(u) > 19 ? 2.6 : 2.1;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
        const v = Math.cos(ang) * r;
        const z = bz + Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const lit = Math.sin(ang) * 0.68 - Math.cos(ang) * 0.2;
        let c;
        if (isKnurl && Math.sin(u * 2.5) > 0.35) c = lit > 0.1 ? "A" : "B";
        else c = lit > 0.5 ? "W" : lit > 0.15 ? "C" : lit > -0.2 ? "A" : lit > -0.5 ? "S" : "D";
        px(c, Math.round(sx), Math.round(sy), u + v * 0.5 + z * 0.05);
      }
    }

    // 2. Concentric heavy red bumper plates & smaller blue plates on BOTH ends!
    for (const side of [-1, 1]) {
      // Shift plate vertically by endZ
      const saveProj = proj;
      const zOff = endZ;
      const d = (cu, th, r, cols) => {
        for (let du = -th / 2; du <= th / 2; du += 0.55) {
          const isFront = side > 0 ? du > th / 2 - 0.65 : du < -th / 2 + 0.65;
          const isSideFace = Math.abs(du) > th / 2 - 0.65;
          for (let ang = 0; ang < Math.PI * 2; ang += 0.06) {
            const rr0 = isSideFace ? 2.2 : r - 0.9;
            for (let rr = rr0; rr <= r; rr += 0.8) {
              const v = Math.cos(ang) * rr;
              const z = zOff + Math.sin(ang) * rr;
              const [sx, sy] = saveProj(cu + du, v, z);
              const lit = Math.sin(ang) * 0.6 - Math.cos(ang) * 0.3;
              let c;
              if (isFront) {
                if (rr > r - 1.5) c = lit > 0 ? cols[3] : cols[0];
                else if (rr < r * 0.45) c = cols[0];
                else c = lit > 0.38 ? cols[3] : lit > -0.15 ? cols[2] : cols[1];
                if (lit > 0.68 && rr > r * 0.5 && rr < r * 0.82 && Math.cos(ang) < 0) c = cols[4];
              } else {
                c = lit > 0.3 ? cols[2] : lit > -0.2 ? cols[1] : cols[0];
              }
              px(c, Math.round(sx), Math.round(sy), (cu + du) * 1.1 + v * 0.45 + z * 0.05);
            }
          }
        }
      };
      // Inner big red plate
      d(side * 19.5, 4.6, 13.5, ["M", "E", "R", "P", "W"]);
      // Outer smaller blue plate
      d(side * 24.4, 3.8, 9.6, ["a", "b", "c", "d", "n"]);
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
return barbell_iso;
},
function(){
const exercisebike_iso = (() => {
  // フィットネスバイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#191622", D: "#2a263c", B: "#424563", S: "#7d8fa6",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", G: "#ffbd32",
    Q: "#1a5288", X: "#1fbad9", n: "#bffbff"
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

  const ox = 41, oy = 59;
  function proj(u, v, z) {
    return [ox + u * 1.06 - v * 0.74, oy + u * 0.33 + v * 0.56 - z * 1.15];
  }

  function tube(p0, p1, r, cTop, cMid, cDark) {
    const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 1.4));
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const u = p0[0] + (p1[0] - p0[0]) * f;
      const v = p0[1] + (p1[1] - p0[1]) * f;
      const z = p0[2] + (p1[2] - p0[2]) * f;
      const [cx, cy] = proj(u, v, z);
      const dp0 = v * 1.5 + u * 0.22 + z * 0.06;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const col = dy < -r * 0.25 ? cTop : dx > r * 0.35 ? cDark : cMid;
          px(col, Math.round(cx + dx), Math.round(cy + dy), dp0 + (ri - Math.abs(dy)) * 0.05);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const a = (t * Math.PI) / 12;

    // 1. Wide silver stabilizer floor feet (front & rear) with dark rubber end caps
    tube([-18, -9, 2], [-18, 9, 2], 2.6, "C", "A", "S");
    tube([-18, -10.5, 2], [-18, -8.5, 2], 2.9, "S", "B", "D");
    tube([-18, 8.5, 2], [-18, 10.5, 2], 2.9, "S", "B", "D");
    tube([17, -9, 2], [17, 9, 2], 2.6, "C", "A", "S");
    tube([17, -10.5, 2], [17, -8.5, 2], 2.9, "S", "B", "D");
    tube([17, 8.5, 2], [17, 10.5, 2], 2.9, "S", "B", "D");
    // Main horizontal bottom spine
    tube([-18, 0, 2.5], [17, 0, 2.5], 2.5, "C", "A", "B");

    // 2. White circular flywheel resistance housing with glowing cyan ring on right!
    const fwU = 7.5, fwZ = 15.0, fwR = 11.2;
    for (let v = -3.8; v <= 3.8; v += 0.9) {
      const isFront = v > 3.0;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.08) {
        const r0 = isFront ? 0 : fwR - 1.2;
        for (let r = r0; r <= fwR; r += 1.0) {
          const u = fwU + Math.cos(ang) * r;
          const z = fwZ + Math.sin(ang) * r;
          const [sx, sy] = proj(u, v, z);
          let c;
          if (!isFront) c = Math.sin(ang) > 0.2 ? "C" : "S";
          else if (r > fwR - 1.6) c = "A";
          else if (r > 6.8) c = (Math.cos(ang) + Math.sin(ang) < 0) ? "W" : "C";
          else if (r > 4.2) c = (Math.sin(ang * 2 + a * 0.5) > 0) ? "n" : "X";
          else c = "Q";
          px(c, Math.round(sx), Math.round(sy), v * 1.5 + u * 0.22 + z * 0.06);
        }
      }
    }

    // 3. Diagonal frame masts for saddle (rear-left) and handlebars (front-right)
    tube([-12, 0, 3], [-16, 0, 26], 2.4, "C", "S", "B");
    tube([-12, 0, 3], [7.5, 0, 14], 2.2, "C", "A", "B");
    tube([10, 0, 3], [16, 0, 35], 2.6, "C", "A", "S");
    // Black contoured saddle seat
    for (let u = -22; u <= -11; u += 0.8) {
      const hw = u < -17 ? 4.8 : 4.8 - ((u + 17) / 6) * 2.2;
      for (let v = -hw; v <= hw; v += 0.8) {
        const [sx, sy] = proj(u, v, 27.5);
        px(v < 0 ? "B" : "D", Math.round(sx), Math.round(sy), v * 1.5 + u * 0.22 + 28 * 0.06);
        px("K", Math.round(sx), Math.round(sy + 1), v * 1.5 + u * 0.22 + 27 * 0.06 - 0.1);
      }
    }

    // 4. Handlebar grips curving back + tilted digital cyan console monitor!
    tube([16, -6, 35], [16, 6, 35], 1.7, "A", "B", "D");
    tube([16, -6, 35], [11, -6, 40], 1.8, "S", "B", "D");
    tube([16, 6, 35], [11, 6, 40], 1.8, "S", "B", "D");
    // Small glowing console display
    for (let v = -4.2; v <= 4.2; v += 0.6) {
      for (let h = 0; h <= 6.2; h += 0.6) {
        const u = 17.5 - h * 0.45, z = 36.5 + h;
        const [sx, sy] = proj(u, v, z);
        let c = "B";
        if (Math.abs(v) < 3.0 && h > 1.3 && h < 4.9) {
          c = (t > 4 && t < 44 && Math.abs(v) < 1.5 && h > 2.2 && h < 3.8) ? "n" : "X";
        }
        px(c, Math.round(sx), Math.round(sy), v * 1.5 + u * 0.22 + z * 0.06 + 0.5);
      }
    }

    // 5. Spinning left (far) & right (near) pedal cranks + yellow-accented pedals!
    const px0 = -2.5, pz0 = 13.5, rad = 8.2;
    for (const side of [-1, 1]) {
      const ang = a + (side < 0 ? Math.PI : 0);
      const pv = side * 6.0;
      const pu = px0 + Math.cos(ang) * rad;
      const pz = pz0 + Math.sin(ang) * rad;
      tube([px0, side * 4.2, pz0], [pu, pv, pz], 1.4, "C", "S", "B");
      // Pedal platform
      for (let du = -3.4; du <= 3.4; du += 0.8) {
        for (let dv = -1.6; dv <= 1.6; dv += 0.8) {
          const [sx, sy] = proj(pu + du, pv + dv, pz);
          px(dv < 0 ? "G" : "D", Math.round(sx), Math.round(sy), (pv + dv) * 1.5 + (pu + du) * 0.22 + pz * 0.06 + 0.6);
        }
      }
    }
    // Crank axle hub
    tube([px0, -4.5, pz0], [px0, 4.5, pz0], 2.5, "C", "S", "B");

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
return exercisebike_iso;
},
function(){
const treadmill_iso = (() => {
  // ランニングマシン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#191328", D: "#252038", B: "#46506d", S: "#818eaa",
    C: "#dfefff", E: "#be1833", R: "#f53a49", U: "#45b547",
    Z: "#174c90", X: "#28cdef", n: "#bffbff"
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

  const ox = 40, oy = 52;
  function proj(u, v, z) {
    return [ox + u * 0.84 - v * 0.84, oy + u * 0.42 + v * 0.42 - z];
  }

  function polyZ(pts, c, zB = 0) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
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
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.04]; };
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
  }

  function tube(p0, p1, r, cTop, cDark) {
    const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 1.4));
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const u = p0[0] + (p1[0] - p0[0]) * f;
      const v = p0[1] + (p1[1] - p0[1]) * f;
      const z = p0[2] + (p1[2] - p0[2]) * f;
      const [cx, cy] = proj(u, v, z);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          px(dx + dy < 0 ? cTop : cDark, Math.round(cx + dx), Math.round(cy + dy), u + v + z * 0.04 + 1.0);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;

    // 1. Long running deck chassis with red side accent strips
    box(-24, -10.5, 0, 20, 10.5, 4.8, "B", "D", "K");
    box(-24, 9.0, 2.0, 18, 11.2, 4.8, "S", "R", "E");   // front-left red accent rail
    box(-24, -11.2, 2.0, 18, -9.0, 4.8, "S", "R", "E"); // back-right side rail
    // Front motor housing cowling
    box(13, -10.5, 0, 21, 10.5, 7.2, "S", "B", "D");

    // 2. Wide scrolling black conveyor belt with gray tread stripes moving leftward!
    box(-23.5, -8.2, 4.8, 13, 8.2, 5.1, "D", "D", "K");
    const scroll = ((48 - t) % 8);
    for (let u = -22.5 + scroll; u < 12.5; u += 8.0) {
      box(u, -7.8, 5.1, Math.min(12.8, u + 2.0), 7.8, 5.25, "B", "B", "B");
    }

    // 3. Silver dual upright front posts & side safety handrails
    for (const side of [-1, 1]) {
      const sv = side * 9.6;
      tube([18, sv, 6], [13.5, sv, 30], 1.8, "C", "B");
      tube([14.5, sv, 25], [2, sv, 22], 1.6, "S", "D");
    }

    // 4. Tilted blue LED dashboard console at top of uprights with animated bar graph!
    for (let v = -10.5; v <= 10.5; v += 0.6) {
      for (let h = 0; h <= 8.5; h += 0.6) {
        const u = 15.0 - h * 0.48, z = 29.5 + h;
        const [sx, sy] = proj(u, v, z);
        let c = (h > 7.6 || Math.abs(v) > 9.4) ? "C" : "B";
        if (h > 1.2 && h < 7.2 && Math.abs(v) < 8.6) {
          c = "Z";
          // Animated glowing speed bar LEDs!
          const bars = Math.round(5 + 3 * Math.sin((t * Math.PI) / 24));
          if (h > 3.2 && h < 5.6 && v > -6.5 && v < -6.5 + bars * 1.5) {
            c = Math.floor((v + 6.5) / 1.5) % 2 === 0 ? "n" : "X";
          }
          // Green start / red stop buttons below screen
          if (h < 2.6 && v > -4.5 && v < -1.5) c = "U";
          if (h < 2.6 && v > 1.5 && v < 4.5) c = "R";
        }
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.04 + 2.0);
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
return treadmill_iso;
},
function(){
const poolcue_iso = (() => {
  // ビリヤードのキュー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#241525", D: "#282239", B: "#434262", S: "#89819d",
    A: "#afc3e2", C: "#dfefff", H: "#783725", J: "#8c451f",
    O: "#c77830", T: "#eda658", G: "#d78a27", Y: "#fff38b",
    I: "#ffd591", F: "#fff1ca", Z: "#22589b", X: "#51d4f3"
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
    const t = frame % 60;
    const pull = pulse(t, 5, 22, 25, 30);
    const push = pulse(t, 25, 30, 32, 45);
    const slide = -6.0 * pull + 6.0 * push;

    // Tapered cylindrical cue lying cleanly in 2:1 iso from butt lower-left to blue tip upper-right!
    const axX = 0.72, axY = -0.69;
    const nxX = -axY, nxY = axX;
    const len = 66;
    const bx = 17 + slide * axX;
    const by = 63 + slide * axY;

    for (let s = 0; s <= len; s += 0.35) {
      const q = s / len;
      const r = 5.4 - q * 3.1; // bold butt tapers gracefully to narrow ferrule & chalked tip
      const cx = bx + axX * s;
      const cy = by + axY * s;

      for (let ang = 0; ang < Math.PI * 2; ang += 0.16) {
        const perp = Math.cos(ang) * r;
        const dp = Math.sin(ang) * r;
        const u = cx + nxX * perp;
        const v = cy + nxY * perp - dp * 0.4;
        const lit = -Math.cos(ang) * 0.55 + Math.sin(ang) * 0.55;
        let c;
        if (q < 0.04) c = lit > 0.2 ? "S" : "B"; // rubber butt bumper
        else if (q < 0.34) {
          // Black wrapped grip with decorative silver/gold inlay rings!
          if ((q > 0.07 && q < 0.10) || (q > 0.30 && q < 0.33)) c = lit > 0.2 ? "Y" : "G";
          else c = lit > 0.4 ? "S" : lit > 0.0 ? "B" : "D";
        } else if (q < 0.44) {
          // Decorative forearm hardwood spliced points
          const splice = Math.sin(ang * 4) > (q - 0.34) * 14 - 0.6;
          if (splice) c = lit > 0.2 ? "S" : "D";
          else c = lit > 0.35 ? "I" : lit > 0 ? "O" : "J";
        } else if (q < 0.90) {
          // Smooth golden maple shaft
          c = lit > 0.45 ? "F" : lit > 0.1 ? "I" : lit > -0.25 ? "T" : "O";
        } else if (q < 0.95) {
          // White ivory ferrule collar
          c = lit > 0.2 ? "C" : lit > -0.2 ? "A" : "S";
        } else {
          // Blue chalked leather tip!
          c = lit > 0.15 ? "X" : "Z";
        }
        px(c, Math.round(u), Math.round(v), dp * 1.4 + s * 0.1);
      }
    }
    // Rounded butt cap end face visible toward lower-left
    for (let r0 = 0; r0 <= 5.0; r0 += 0.6) {
      for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
        const u = bx + nxX * Math.cos(ang) * r0;
        const v = by + nxY * Math.cos(ang) * r0 - Math.sin(ang) * r0 * 0.4;
        px(r0 < 2.2 ? "B" : "D", Math.round(u), Math.round(v), Math.sin(ang) * r0 + 0.5);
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
return poolcue_iso;
},
function(){
const balancebeam_iso = (() => {
  // 平均台　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#19162a",
    H: "#663a24", J: "#9c623a", O: "#c98f5c", T: "#e8bd86", I: "#fce5b8", W: "#fff8de",
    D: "#13275e", B: "#1c4fab", S: "#348be5", A: "#7accff", C: "#ccf2ff",
    d: "#302e44", b: "#525470", s: "#8890b0"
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
    return [ox + u * 0.86 - v * 0.86, oy + u * 0.43 + v * 0.43 - z];
  }

  function polyZ(pts, c, zB = 0) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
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
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.04]; };
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
  }

  function flexAt(t) {
    if (t < 4 || t > 44) return 0;
    const u = (t - 4) / 40;
    return 3.2 * Math.sin(u * Math.PI * 3.0) * Math.sin(u * Math.PI) * Math.pow(1 - u * 0.55, 1.2);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const sag = flexAt(t);

    // Beam runs along -v..+v? Better: along +u (or -v -> +v upper-right to lower-left!)
    // Let's orient along v axis so it runs gracefully diagonally from lower-left (+v) to upper-right (-v)!
    for (const lv of [-19, 19]) {
      // Wide royal-blue cross stabilizer foot with dark rubber end caps
      box(-10.5, lv - 2.0, -9.0, 10.5, lv + 2.0, -5.8, "A", "S", "D");
      box(-11.8, lv - 2.2, -9.0, -8.5, lv + 2.2, -5.6, "s", "b", "d");
      box(8.5, lv - 2.2, -9.0, 11.8, lv + 2.2, -5.6, "s", "b", "d");
      // Vertical steel pedestal column
      box(-2.4, lv - 2.0, -5.8, 2.4, lv + 2.0, 12.2, "A", "S", "D");
      // Subtle height-adjustment pin dots on front-left side of leg
      for (let pz = -2; pz <= 8; pz += 4) {
        const [px0, py0] = proj(-0.2, lv + 2.2, pz);
        px("D", Math.round(px0), Math.round(py0), lv + 10);
      }
      // Top U-cradle support bracket gripping underside of beam
      box(-4.2, lv - 3.6, 11.5, 4.2, lv + 3.6, 14.0, "C", "S", "D");
      box(-4.4, lv - 3.6, 14.0, -2.8, lv + 3.6, 16.5, "C", "A", "B");
      box(2.8, lv - 3.6, 14.0, 4.4, lv + 3.6, 16.5, "S", "B", "D");
    }

    // Long slender suede-tan rectangular beam flexing smoothly under central load!
    const segs = 28;
    const vStart = -31, vEnd = 31;
    const dv = (vEnd - vStart) / segs;
    for (let i = 0; i < segs; i++) {
      const v0 = vStart + i * dv, v1 = v0 + dv;
      const vm = (v0 + v1) * 0.5;
      let d = 0;
      if (Math.abs(vm) <= 19) {
        d = sag * Math.cos((vm / 19) * Math.PI * 0.5);
      } else {
        d = -sag * 0.14 * ((Math.abs(vm) - 19) / 12);
      }
      const z0 = 13.5 - d, z1 = 20.5 - d;
      const cTop = (Math.abs(vm) < 10 && sag > 1.0) ? "W" : "T";
      box(-3.5, v0, z0, 3.5, v1, z1, cTop, "O", "J");
      if (i % 4 === 1) {
        const [gx, gy] = proj(-1.2, vm, z1 + 0.15);
        px("I", Math.round(gx), Math.round(gy), -1.2 + vm + z1 * 0.04 + 0.5);
      }
    }

    // Crisp rim bevel highlights on beam edges
    for (let v = vStart + 1; v < vEnd - 1; v += 0.6) {
      let d = Math.abs(v) <= 19 ? sag * Math.cos((v / 19) * Math.PI * 0.5) : -sag * 0.14 * ((Math.abs(v) - 19) / 12);
      const [hx, hy] = proj(-3.1, v, 20.6 - d);
      px("W", Math.round(hx), Math.round(hy), -3.1 + v + 5);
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
return balancebeam_iso;
},
function(){
const lacrossestick_iso = (() => {
  // ラクロスのクロス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#16172e",
    D: "#485270", S: "#808eb0", A: "#c2d1e8", W: "#f5faff",
    b: "#7686a6", a: "#b0c1de", c: "#dee9fa", w: "#ffffff",
    M: "#11245e", Q: "#1644a2", Z: "#2076da", X: "#4ab0ff", n: "#aae6ff",
    g: "#282c44", h: "#444c6e"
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

  function halfW(a) {
    if (a < 0 || a > 34) return 0;
    if (a <= 22) {
      const u = a / 22;
      return 3.4 + 10.6 * (0.45 * u + 0.55 * u * u);
    }
    const v = (a - 22) / 12;
    return 14.0 * Math.sqrt(Math.max(0, 1 - v * v));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const twist = Math.sin(ph) * 0.42;
    const lagWave = Math.sin(ph - 1.05);
    const rock = Math.sin(ph) * 0.035;

    const ox = 37, oy = 42;
    const baseAngle = -Math.PI / 4 + rock;
    const dxA = Math.cos(baseAngle), dyA = Math.sin(baseAngle);
    const dxB = -dyA, dyB = dxA;
    const cb = Math.cos(twist), sb = Math.sin(twist);

    function toXY(a, b, depth) {
      const lb = b * cb + depth * (0.58 + 0.36 * sb);
      return [
        ox + a * dxA + lb * dxB + depth * 0.40,
        oy + a * dyA + lb * dyB + depth * 0.46,
        -depth * 1.1 + b * 0.08 + a * 0.04
      ];
    }

    // 1. Deep woven royal-blue mesh pocket hanging below white plastic head frame!
    for (let ai = 2; ai <= 31; ai += 0.55) {
      const u = (ai - 2) / 29;
      const maxB = Math.max(0.5, halfW(ai) - 2.6);
      const belly = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const maxDepth = 16.5 * belly + 2.5;
      const lagSwing = lagWave * 5.2 * belly;
      for (let v = -1; v <= 1; v += 0.07) {
        const b = v * maxB;
        const arch = Math.sqrt(Math.max(0, 1 - v * v));
        const depth = maxDepth * arch * 0.9 + 1.5;
        const [sx, sy, dp] = toXY(ai, b + lagSwing * arch, depth);
        const m1 = Math.abs((((ai * 0.85 + v * maxB * 0.9) % 4.4) + 4.4) % 4.4 - 2.2);
        const m2 = Math.abs((((ai * 0.85 - v * maxB * 0.9) % 4.4) + 4.4) % 4.4 - 2.2);
        const isStrand = m1 < 1.05 || m2 < 1.05;
        const isShoot = (Math.abs(ai - 21) < 0.95 && Math.abs(v) < 0.9) || (Math.abs(ai - 25.5) < 0.9 && Math.abs(v) < 0.84);
        if (isShoot) px(v < -0.1 ? "n" : "X", Math.round(sx), Math.round(sy), dp);
        else if (isStrand || Math.abs(v) > 0.85 || ai > 29.5 || ai < 3.5) {
          let c = depth > 11.5 ? "M" : depth > 7.5 ? "Q" : v < -0.2 ? "X" : "Z";
          px(c, Math.round(sx), Math.round(sy), dp);
        } else if (depth > 3.5) {
          px("M", Math.round(sx), Math.round(sy), dp);
        }
      }
    }

    // 2. Slender silver cylindrical shaft lower-left with rubber butt cap & throat collar
    for (let ai = -34; ai <= 0.5; ai += 0.45) {
      const isCap = ai < -28.0;
      const isCollar = ai > -3.5;
      const hw = isCap ? 2.8 : isCollar ? 3.2 : 2.3;
      for (let b = -hw; b <= hw; b += 0.48) {
        const [sx, sy, dp] = toXY(ai, b, 0);
        let c;
        if (isCap) c = b < -0.6 ? "h" : "g";
        else if (isCollar) c = b < -0.8 ? "Z" : b < 0.8 ? "Q" : "M";
        else c = b < -1.1 ? "W" : b < 0.0 ? "A" : b < 1.0 ? "S" : "D";
        px(c, Math.round(sx), Math.round(sy), dp + 1.5);
      }
    }

    // 3. Thick 3D white plastic head frame sidewalls + rounded top scoop!
    for (let ai = 0; ai <= 34.5; ai += 0.45) {
      const outer = halfW(ai);
      const inner = ai < 2.8 ? 0 : Math.max(0, outer - (ai > 27 ? 3.6 : 3.2));
      for (let b = -outer; b <= outer; b += 0.45) {
        const ab = Math.abs(b);
        if (ab < inner && ai >= 2.8 && ai <= 30.8) continue;
        // Sidewall plastic thickness extruded backward
        const [bx, by, bdp] = toXY(ai, b, 2.2);
        px(b > 0 ? "b" : "a", Math.round(bx), Math.round(by), bdp + 2.0);
        // Bright front face
        const [sx, sy, dp] = toXY(ai, b, -0.4);
        let c = b < -outer + 1.3 || (ai > 30.5 && b < 2) ? "w" : ab > outer - 1.1 && b > 0 ? "b" : b > 0.5 ? "a" : "c";
        if (ai > 5 && ai < 27 && Math.abs((ai % 4.5) - 2.25) < 0.55 && ab > outer - 2.2 && ab < outer - 1.0) c = "Q";
        px(c, Math.round(sx), Math.round(sy), dp + 2.5);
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
return lacrossestick_iso;
}
]);
