window.pixelBatch("2351-iso",[
function(){
const abtesting_iso = (() => {
  // AB比較テスト（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#12162a", // 1 K dark outline
    // Blue card (left)
    "#14347e", // 2 blue wall dark
    "#2058c4", // 3 blue header/wall mid
    "#4c98f4", // 4 blue bright bevel
    "#bcdfff", // 5 blue pale side
    "#eef6ff", // 6 blue crisp face
    "#8cb4e4", // 7 blue bar
    // Orange card (right)
    "#8e3810", // 8 orange wall dark
    "#e26c1c", // 9 orange header/wall mid
    "#fca23e", // 10 orange bright bevel
    "#ffdfb8", // 11 orange pale side
    "#fff6e8", // 12 orange crisp cream face
    "#f2b476", // 13 orange bar
    // Seesaw beam & prism fulcrum
    "#283454", // 14 stand dark
    "#4e6088", // 15 stand mid
    "#8fa4cc", // 16 stand top hi
    // Golden star
    "#9c560c", // 17 star dark gold
    "#eea816", // 18 star mid gold
    "#ffe044", // 19 star bright gold
    "#fffee0", // 20 star white glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function pset(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      grid[i] = c;
    }
  }

  function inRR(u, v, hw, hh, r) {
    const qx = Math.max(0, Math.abs(u) - (hw - r));
    const qy = Math.max(0, Math.abs(v) - (hh - r));
    return qx * qx + qy * qy <= r * r;
  }

  // Isometric standing card tilted slightly on seesaw (u along card width, w up card height, d thickness)
  function drawIsoCard(cx, cy, tilt, theme, zBase) {
    const lip = theme === 0 ? 2 : 8;
    const hdr = theme === 0 ? 3 : 9;
    const hi = theme === 0 ? 4 : 10;
    const pale = theme === 0 ? 5 : 11;
    const face = theme === 0 ? 6 : 12;
    const bar = theme === 0 ? 7 : 13;

    const hw = 10.5, hh = 13.5, depth = 3.6;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    // Iso basis for standing card angled toward viewer
    const Ux = 0.90, Uy = 0.43;   // card width runs upper-left to lower-right
    const Vx = -0.78, Vy = 0.39;  // thickness goes down-left

    for (let u = -hw; u <= hw; u += 0.4) {
      for (let w = -hh; w <= hh; w += 0.4) {
        if (!inRR(u, w, hw, hh, 2.2)) continue;
        // Apply slight seesaw tilt in screen plane
        const rx = u * Ux;
        const ry = u * Uy - w;
        const tx = rx * ct - ry * st;
        const ty = rx * st + ry * ct;

        // Back side thickness wall
        for (let d = depth; d >= 0.4; d -= 0.6) {
          let c = lip;
          if (w > hh - 0.9) c = hi;
          else if (u < -hw + 0.9) c = hdr;
          pset(cx + tx - d * Vx, cy + ty - d * Vy, zBase - d * 2 + w * 0.01, c);
        }

        // Front UI card face
        let c = face;
        if (w < -hh + 2.2) c = pale;
        else if (w > hh - 5.6) {
          if (w > hh - 1.6) c = hi;
          else if (w < hh - 4.8) c = lip;
          else c = hdr;
        } else {
          if (u < -hw + 1.4 || u > hw - 1.4) c = pale;
          else if (w >= -1.2 && w <= 4.6 && Math.abs(u) <= 6.8) c = w > 2.8 ? hi : hdr;
          else if (w >= -5.2 && w <= -3.2 && u >= -6.8 && u <= 6.4) c = bar;
          else if (w >= -8.8 && w <= -6.8 && u >= -6.8 && u <= 2.2) c = bar;
        }
        pset(cx + tx, cy + ty, zBase + 10 + w * 0.01, c);
      }
    }
  }

  function drawStar3D(cx, cy, rOut, gleam) {
    const rIn = rOut * 0.46;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = (i & 1) === 0 ? rOut : rIn;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    function inside(px, py) {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    }
    const rm = Math.ceil(rOut + 3);
    for (let d = 3; d >= 1; d -= 0.7) {
      for (let dy = -rm; dy <= rm; dy += 0.5) {
        for (let dx = -rm; dx <= rm; dx += 0.5) {
          if (inside(dx, dy)) pset(cx + dx + d * 0.85, cy + dy + d * 0.42, 40 - d, d > 1.8 ? 17 : 18);
        }
      }
    }
    for (let dy = -rm; dy <= rm; dy += 0.5) {
      for (let dx = -rm; dx <= rm; dx += 0.5) {
        if (!inside(dx, dy)) continue;
        let c = 19;
        if (dx > 1.5 || dy > 2.2) c = 17;
        else if (dx > 0.2 && dy > 0) c = 18;
        else if (dx < 0 && dy < 0.6) c = gleam > 0.4 ? 20 : 19;
        if (gleam > 0.62 && Math.hypot(dx, dy) < rOut * 0.42) c = 20;
        pset(cx + dx, cy + dy, 45, c);
      }
    }
    if (gleam > 0.45) {
      const sx = Math.round(cx + rOut * 0.92), sy = Math.round(cy - rOut * 0.72);
      pset(sx, sy, 50, 20);
      pset(sx - 1, sy, 50, 19); pset(sx + 1, sy, 50, 19);
      pset(sx, sy - 1, 50, 19); pset(sx, sy + 1, 50, 19);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);
    zbuf.fill(-999);

    const beamAng = -0.13 * Math.cos(ph);
    const fx = 39.5, fy = 59.0;

    // 1. Isometric triangular prism fulcrum stand
    for (let dz = 0; dz <= 8; dz += 0.5) {
      const hw = (8 - dz) * 0.78 + 1.0;
      const hd = 5.5;
      for (let u = -hw; u <= hw; u += 0.5) {
        for (let v = -hd; v <= hd; v += 0.5) {
          const sx = fx + (u - v) * 0.95;
          const sy = fy + (u + v) * 0.45 - dz;
          const front = v >= hd - 0.8;
          const right = u >= hw - 0.8;
          const c = dz >= 7.5 ? 16 : (right ? 14 : (front ? 15 : 16));
          pset(sx, sy, -dz * 0.1 + (u + v) * 0.05 + 2, c);
        }
      }
    }

    // 2. Seesaw isometric plank beam (runs along upper-left to lower-right)
    const ca = Math.cos(beamAng), sa = Math.sin(beamAng);
    for (let u = -25; u <= 25; u += 0.4) {
      for (let v = -4.2; v <= 4.2; v += 0.4) {
        const bx = u * 0.94 - v * 0.75;
        const by = u * 0.30 + v * 0.38;
        const rx = bx * ca - by * sa;
        const ry = bx * sa + by * ca;
        for (let h = 0; h <= 3.2; h += 0.6) {
          let c = 15;
          if (h >= 2.8) c = 16;
          else if (h <= 0.6 || u >= 24.4) c = 14;
          else if (v >= 3.6) c = 15;
          pset(fx + rx, 51 + ry - h, 5 + (u + v) * 0.05 + h * 0.1, c);
        }
      }
    }

    // 3. Two 3D cards sitting on opposite ends of the seesaw
    const lOff = 4.0 * Math.cos(ph);
    const rOff = -4.0 * Math.cos(ph);
    drawIsoCard(24.0, 35.0 + lOff, beamAng * 0.85, 0, 20);
    drawIsoCard(52.5, 43.0 + rOff, beamAng * 0.85, 1, 24);

    // 4. Bouncing golden 3D star above orange right card
    const winWave = 0.5 + 0.5 * Math.cos(ph);
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.8 * winWave;
    drawStar3D(53.0, 18.5 + rOff * 0.75 - bounce, 7.0 + winWave * 1.4, winWave);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return abtesting_iso;
},
function(){
const kanbanboard_iso = (() => {
  // カンバンボード（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c101e", // 1 K dark outline
    "#141c38", // 2 board right shaded wall
    "#202c52", // 3 board mid/left wall
    "#384c7e", // 4 board top bevel
    "#6680b8", // 5 board corner glint
    "#0e1428", // 6 lane inner recess
    "#16203c", // 7 lane floor
    "#283862", // 8 lane divider rim
    "#4476c6", // 9 lane 0 header blue
    "#38a298", // 10 lane 1 header teal
    "#3eb66c", // 11 lane 2 header green
    "#124882", // 12 card right wall dark
    "#2690da", // 13 card left wall mid
    "#58ccf8", // 14 card top cyan
    "#b0f0ff", // 15 card bevel hi
    "#f4fdff", // 16 card white glow
    "#1668a8", // 17 card stripe
    "#080c18", // 18 drop shadow on lane
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  const cx = 39.5, cy = 38.5;
  function invTop(x, y, z) {
    const dx = x - cx, dy = y - cy + z;
    return [dy + dx * 0.5, dy - dx * 0.5];
  }

  function drawCardIso(u0, v0, z0, lift, glow) {
    const w = 5.4, h = 7.4, thick = 3.2;
    const zTop = z0 + thick + lift * 6.5;
    const zBot = z0 + lift * 6.5;
    const u1 = u0 + w, v1 = v0 + h;

    // Contact shadow cast onto board surface when lifted
    if (lift > 0.04) {
      const shOff = lift * 1.4;
      for (let y = 12; y < S - 6; y++) {
        for (let x = 6; x < S - 6; x++) {
          const [u, v] = invTop(x, y, z0);
          if (inRR(u, v, u0 + shOff, v0 + shOff, u1 + shOff, v1 + shOff, 1.0)) {
            if (grid[y * S + x] >= 6 && grid[y * S + x] <= 11) grid[y * S + x] = 18;
          }
        }
      }
    }

    // Extruded card body slices
    for (let z = zBot; z <= zTop; z += 0.5) {
      const isTop = z >= zTop - 0.5;
      for (let y = Math.floor(cy + (u0 + v0) * 0.5 - z - 4); y <= Math.ceil(cy + (u1 + v1) * 0.5 - z + 4); y++) {
        if (y < 2 || y >= S - 2) continue;
        for (let x = Math.floor(cx + (u0 - v1) - 3); x <= Math.ceil(cx + (u1 - v0) + 3); x++) {
          if (x < 2 || x >= S - 2) continue;
          const [u, v] = invTop(x, y, z);
          if (!inRR(u, v, u0, v0, u1, v1, 1.0)) continue;
          let c = 14;
          if (!isTop) {
            c = (u - u0) > (v - v0) * (w / h) ? 12 : 13;
          } else {
            if (!inRR(u, v, u0 + 0.5, v0 + 0.5, u1 - 0.5, v1 - 0.5, 0.7)) {
              c = glow ? 16 : 15;
            } else if (v > v0 + 2.0 && v < v0 + 3.2 && u > u0 + 1.0 && u < u1 - 1.1) {
              c = 17;
            } else if (v > v0 + 4.3 && v < v0 + 5.3 && u > u0 + 1.0 && u < u1 - 2.2) {
              c = 17;
            } else if (glow && v < v0 + 2.0) {
              c = 16;
            }
          }
          grid[y * S + x] = c;
        }
      }
    }
  }

  // Board occupies u in [-15, 15], v in [-12, 12], thick z=0..6 (width ~54px -> wait: u-v spans -27..27 => 54px! Make slightly larger -> 62px = 77.5% occ)
  const BU = 18.5, BV = 13.5, BH = 7.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uAnim = ((t / N) + 0.14) % 1;
    grid.fill(0);

    // 1. Thick extruded deep-navy isometric board slab
    for (let z = -BH; z <= 0; z += 0.5) {
      const isTop = z >= -0.4;
      for (let y = 12; y < S - 2; y++) {
        const dy = y - cy + z;
        const row = y * S;
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5;
          const v = dy - dx * 0.5;
          if (!inRR(u, v, -BU, -BV, BU, BV, 3.0)) continue;
          let c = 3;
          if (!isTop) {
            if (z <= -BH + 1.0) c = 2;
            else c = (dx > 0) ? 2 : 3;
          } else {
            if (!inRR(u, v, -BU + 0.9, -BV + 0.9, BU - 0.9, BV - 0.9, 2.3)) {
              c = (u + v < 0) ? 5 : 4;
            } else {
              c = 3;
              // 3 recessed vertical lane channels along u
              for (let lane = 0; lane < 3; lane++) {
                const lu0 = -16.0 + lane * 11.2;
                const lu1 = lu0 + 9.6;
                const lv0 = -10.5, lv1 = 10.5;
                if (inRR(u, v, lu0, lv0, lu1, lv1, 1.2)) {
                  if (v < lv0 + 1.0 || u < lu0 + 0.9) c = 6;
                  else if (v < lv0 + 3.6 && u > lu0 + 1.1 && u < lu1 - 1.1) c = 9 + lane;
                  else if (v > lv1 - 0.8) c = 8;
                  else c = 7;
                }
              }
            }
          }
          grid[row + x] = c;
        }
      }
    }

    // 2. Two static 3D cyan cards (middle lower & right upper)
    drawCardIso(-16.0 + 11.2 + 2.1, 1.4, 0.2, 0, false);
    drawCardIso(-16.0 + 22.4 + 2.1, -4.6, 0.2, 0, false);

    // 3. Moving 3D cyan card floating from left lane -> middle lane -> back
    let mv = 0, lift = 0;
    if (uAnim < 0.08) { mv = 0; lift = 0; }
    else if (uAnim < 0.36) { const p = (uAnim - 0.08) / 0.28; mv = ease(p); lift = Math.sin(p * Math.PI); }
    else if (uAnim < 0.56) { mv = 1; lift = 0; }
    else if (uAnim < 0.84) { const p = (uAnim - 0.56) / 0.28; mv = 1 - ease(p); lift = Math.sin(p * Math.PI); }

    const cu = -16.0 + 2.1 + mv * 11.2;
    const cv = -4.2 - mv * 0.8;
    drawCardIso(cu, cv, 0.2, lift, lift > 0.25);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kanbanboard_iso;
},
function(){
const timelineview_iso = (() => {
  // タイムライン表示（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162c", // 1 K dark outline
    "#163886", // 2 axis right/deep shadow
    "#226cda", // 3 axis left mid blue
    "#52acfc", // 4 axis top bright
    "#bae8ff", // 5 axis gleam
    "#ffffff", // 6 white flash
    "#882c18", // 7 orange shadow
    "#e25e2a", // 8 orange mid
    "#fc9c5c", // 9 orange top
    "#ffdab2", // 10 orange hi
    "#10562e", // 11 green shadow
    "#22a852", // 12 green mid
    "#62e47e", // 13 green top
    "#ceffd4", // 14 green hi
    "#92560e", // 15 amber shadow
    "#e69e18", // 16 amber mid
    "#ffd64a", // 17 amber top
    "#fff8c6", // 18 amber hi
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.4;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function inRR(a, b, a0, b0, a1, b1, r) {
    const ca = Math.max(a0 + r, Math.min(a1 - r, a));
    const cb = Math.max(b0 + r, Math.min(b1 - r, b));
    return (a - ca) * (a - ca) + (b - cb) * (b - cb) <= r * r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function drawBoxBar(u0, u1, v0, v1, z0, z1, palBase, glow, extending) {
    const r = Math.min(1.6, (u1 - u0) * 0.35, (v1 - v0) * 0.35);
    for (let z = z0; z <= z1; z += 0.5) {
      const top = z >= z1 - 0.5;
      for (let v = v0; v <= v1; v += 0.4) {
        for (let u = u0; u <= u1; u += 0.4) {
          if (!inRR(u, v, u0, v0, u1, v1, r)) continue;
          let c = palBase + 1;
          if (!top) {
            c = u > u1 - 0.9 ? palBase : palBase + 1;
            if (z < z0 + 1.0) c = palBase;
          } else {
            c = glow > 0.5 ? palBase + 3 : palBase + 2;
            if (glow > 0.75 || (extending && u > u1 - 1.6)) c = 6;
            else if (v < v0 + 1.1 || u < u0 + 1.1) c = palBase + 3;
          }
          pset(u, v, z, c);
        }
      }
    }
  }

  function drawSphereNode(cu, cv, cz, rad, lit) {
    for (let dz = -rad; dz <= rad; dz += 0.5) {
      for (let dv = -rad; dv <= rad; dv += 0.5) {
        for (let du = -rad; du <= rad; du += 0.5) {
          const d = Math.hypot(du, dv, dz);
          if (d > rad) continue;
          let c = 3;
          if (lit > 0.5 && d < rad * 0.75) c = 6;
          else if (dz > rad * 0.35 && du < 1 && dv < 1) c = lit > 0.25 ? 6 : 5;
          else if (dz > 0 && du < rad * 0.4) c = 4;
          else if (du > rad * 0.3 || dz < -rad * 0.3) c = 2;
          pset(cu + du, cv + dv, cz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.68) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    let p0, p1, p2, g0 = 0, g1 = 0, g2 = 0;
    if (uA < 0.24) { p0 = ease(uA / 0.18); p1 = 0; p2 = 0; g0 = p0 > 0.5 ? 0.8 : 0.4; }
    else if (uA < 0.46) { p0 = 1; p1 = ease((uA - 0.24) / 0.18); p2 = 0; g1 = p1 > 0.5 ? 0.8 : 0.4; }
    else if (uA < 0.66) { p0 = 1; p1 = 1; p2 = ease((uA - 0.46) / 0.18); g2 = p2 > 0.5 ? 0.8 : 0.4; }
    else if (uA < 0.84) { p0 = 1; p1 = 1; p2 = 1; const a = Math.sin(((uA - 0.66) / 0.18) * Math.PI); g0 = g1 = g2 = a; }
    else { const k = 1 - ease((uA - 0.84) / 0.16); p0 = p1 = p2 = k; }

    // 1. Main isometric blue axis beam running along u=-20..20
    drawBoxBar(-21, 21, -2.0, 2.0, -2.2, 2.0, 2, 0.0, false);

    // 2. Connector stems + 3 alternating 3D horizontal bands
    // Band 0 (orange, -v back-right side)
    if (p0 > 0.06) {
      drawBoxBar(-14.5, -12.0, -10.0, -1.5, -1.2, 1.4, 2, g0, false);
      const len = Math.max(4, 15.5 * p0);
      drawBoxBar(-19.5, -19.5 + len, -16.5, -9.5, -2.0, 3.0, 7, g0, p0 < 0.98);
    }
    // Band 1 (green, +v front-left side)
    if (p1 > 0.06) {
      drawBoxBar(-1.2, 1.3, 1.5, 10.5, -1.2, 1.4, 2, g1, false);
      const len = Math.max(4, 17.5 * p1);
      drawBoxBar(-8.0, -8.0 + len, 9.5, 16.5, -2.0, 3.0, 11, g1, p1 < 0.98);
    }
    // Band 2 (amber, -v back-right side)
    if (p2 > 0.06) {
      drawBoxBar(11.5, 14.0, -10.0, -1.5, -1.2, 1.4, 2, g2, false);
      const len = Math.max(4, 15.5 * p2);
      drawBoxBar(5.0, 5.0 + len, -16.5, -9.5, -2.0, 3.0, 15, g2, p2 < 0.98);
    }

    // 3. Three chunky glowing blue spheres along the axis
    drawSphereNode(-13.2, 0, 0.5, 4.3, g0);
    drawSphereNode(0.0, 0, 0.5, 4.3, g1);
    drawSphereNode(12.8, 0, 0.5, 4.3, g2);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timelineview_iso;
},
function(){
const ganttbars_iso = (() => {
  // スケジュール帯（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162a", // 1 K dark outline
    "#5c6e92", // 2 guide dark
    "#9cb0d0", // 3 guide mid
    "#d0dcf0", // 4 guide hi
    "#12347e", // 5 blue wall dark
    "#226cd6", // 6 blue left wall
    "#58b0fc", // 7 blue top
    "#c0eaff", // 8 blue hi
    "#0e522c", // 9 green wall dark
    "#1ea852", // 10 green left wall
    "#60e67e", // 11 green top
    "#d0ffd4", // 12 green hi
    "#8a3810", // 13 orange wall dark
    "#e4701c", // 14 orange left wall
    "#fcac4a", // 15 orange top
    "#ffe8ba", // 16 orange hi
    "#ffffff", // 17 flash white
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.4;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function inRR(a, b, a0, b0, a1, b1, r) {
    const ca = Math.max(a0 + r, Math.min(a1 - r, a));
    const cb = Math.max(b0 + r, Math.min(b1 - r, b));
    return (a - ca) * (a - ca) + (b - cb) * (b - cb) <= r * r;
  }

  function drawBar(u0, len, v0, v1, palBase, flash, growing) {
    if (len < 3.5) return;
    const u1 = u0 + len;
    const z0 = 0.0, z1 = 5.4;
    for (let z = z0; z <= z1; z += 0.5) {
      const top = z >= z1 - 0.5;
      for (let v = v0; v <= v1; v += 0.4) {
        for (let u = u0; u <= u1; u += 0.4) {
          if (!inRR(u, v, u0, v0, u1, v1, 1.3)) continue;
          let c = palBase + 1;
          if (!top) {
            c = u > u1 - 1.1 ? palBase : (z < 1.2 ? palBase : palBase + 1);
          } else {
            c = flash > 0.5 ? palBase + 3 : palBase + 2;
            if (flash > 0.72 || (growing && u > u1 - 2.0)) c = 17;
            else if (u < u0 + 1.0 || v < v0 + 1.0) c = palBase + 3;
          }
          pset(u, v, z, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.68) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    let p0, p1, p2, flash = 0;
    if (uA < 0.22) { p0 = ease(uA / 0.19); p1 = 0; p2 = 0; }
    else if (uA < 0.44) { p0 = 1; p1 = ease((uA - 0.22) / 0.19); p2 = 0; }
    else if (uA < 0.66) { p0 = 1; p1 = 1; p2 = ease((uA - 0.44) / 0.19); }
    else if (uA < 0.85) { p0 = 1; p1 = 1; p2 = 1; flash = Math.sin(((uA - 0.66) / 0.19) * Math.PI); }
    else { const k = 1 - ease((uA - 0.85) / 0.15); p0 = p1 = p2 = k; }

    // 4 flat translucent-style isometric guide rail strips running across v=-18..18
    const guideUs = [-13.5, -4.5, 4.5, 13.5];
    for (const gu of guideUs) {
      for (let v = -18; v <= 18; v += 0.4) {
        for (let du = -0.9; du <= 0.9; du += 0.4) {
          pset(gu + du, v, -0.5, du < -0.3 ? 4 : (du > 0.3 ? 2 : 3));
        }
        pset(gu, v, -1.3, 2);
      }
    }

    // 3 chunky staggered 3D gantt bars floating above the guide rails
    drawBar(-19.5, 22.0 * p0, -14.5, -7.5, 5, flash, p0 > 0.08 && p0 < 0.99);
    drawBar(-10.5, 23.5 * p1, -3.5, 3.5, 9, flash, p1 > 0.08 && p1 < 0.99);
    drawBar(-1.5, 21.5 * p2, 7.5, 14.5, 13, flash, p2 > 0.08 && p2 < 0.99);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ganttbars_iso;
},
function(){
const heatmapgrid_iso = (() => {
  // ヒートマップ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const STOPS = [
    [122, 198, 248], // pale blue
    [128, 224, 96],  // yellow-green
    [252, 168, 48],  // orange
    [232, 62, 58],   // red
  ];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function sampleHeat(u) {
    const w = ((u % 1) + 1) % 1;
    const s = w * STOPS.length;
    const idx = Math.floor(s) % STOPS.length;
    return mix(STOPS[idx], STOPS[(idx + 1) % STOPS.length], s - Math.floor(s));
  }
  function shade(rgb, k, add) {
    return [
      Math.max(0, Math.min(255, Math.round(rgb[0] * k + add))),
      Math.max(0, Math.min(255, Math.round(rgb[1] * k + add))),
      Math.max(0, Math.min(255, Math.round(rgb[2] * k + add))),
    ];
  }
  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 42.5;

  function pset(u, v, z, abgr) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.3;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = abgr;
    }
  }

  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  // 3x3 chunky 3D isometric pillow-tiles (NO frame, NO numbers!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.fill(0);
    zbuf.fill(-999);

    const tile = 9.0, gap = 1.9;
    const span = tile * 3 + gap * 2;
    const start = -span * 0.5;
    const OUT32 = pack(20, 22, 34);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const u0 = start + c * (tile + gap);
        const v0 = start + r * (tile + gap);
        const u1 = u0 + tile, v1 = v0 + tile;

        const wave = ((r + c) / 4) * 0.72 + (t / N);
        const heat = 0.5 + 0.5 * Math.sin(wave * Math.PI * 2);
        const base = sampleHeat(wave);
        const topCol = pack(...base);
        const hiCol = pack(...shade(base, 0.92, 52));
        const leftWall = pack(...shade(base, 0.74, 0));
        const rightWall = pack(...shade(base, 0.52, 0));
        const specCol = pack(...shade(base, 0.70, 90));

        const h = 5.5 + heat * 3.0;
        // Draw bottom -> top extruded isometric rounded cube
        for (let z = 0; z <= h; z += 0.5) {
          const isTop = z >= h - 0.5;
          for (let v = v0; v <= v1; v += 0.4) {
            for (let u = u0; u <= u1; u += 0.4) {
              if (!inRR(u, v, u0, v0, u1, v1, 1.8)) continue;
              let col;
              if (!isTop) {
                col = (u - u0) > (v - v0) ? rightWall : leftWall;
              } else {
                const inn = inRR(u, v, u0 + 0.9, v0 + 0.9, u1 - 0.9, v1 - 0.9, 1.1);
                if (!inn) {
                  col = (u - u0 + v - v0 < tile) ? hiCol : leftWall;
                } else if (u < u0 + 3.2 && v < v0 + 3.2) {
                  col = specCol;
                } else {
                  col = topCol;
                }
              }
              pset(u, v, z, col);
            }
          }
        }
      }
    }

    outBuf.set(colBuf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) outBuf[i] = OUT32;
      }
    }
    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heatmapgrid_iso;
},
function(){
const areachart_iso = (() => {
  // 推移エリアグラフ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [18, 28, 56];
  const AXIS_HI = [96, 176, 248];
  const AXIS_MID = [38, 108, 206];
  const AXIS_LO = [22, 56, 128];
  const LINE_HI = [148, 224, 255];
  const LINE_MID = [36, 132, 232];
  const LINE_LO = [22, 74, 172];
  const WHITE = [255, 255, 255];
  const CARD_TOP = [224, 236, 250];
  const CARD_LEFT = [174, 196, 224];
  const CARD_RIGHT = [132, 158, 194];
  const GRID_LN = [190, 210, 234];
  const AQUA = [62, 186, 248];
  const AQUA_DK = [30, 126, 198];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 41.5, cy = 53.0;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.8;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    zbuf.fill(-999);

    // 1. Thick isometric chart base plate (u=-19..19, v=-9..9, z=-5..0)
    for (let z = -5.5; z <= 0; z += 0.5) {
      const top = z >= -0.4;
      for (let v = -9; v <= 9; v += 0.4) {
        for (let u = -19; u <= 19; u += 0.4) {
          if (!inRR(u, v, -19, -9, 19, 9, 2.2)) continue;
          let rgb;
          if (!top) rgb = u > 17.5 ? CARD_RIGHT : CARD_LEFT;
          else {
            rgb = CARD_TOP;
            if (Math.abs(v) < 0.5 || Math.abs(v + 4.5) < 0.4 || Math.abs(v - 4.5) < 0.4) rgb = GRID_LN;
          }
          pset(u, v, z, rgb);
        }
      }
    }

    // 2. Crisp raised 3D blue L-axis along back edge (v=-6, z=0..28, u=-16..16)
    for (let z = 0; z <= 27; z += 0.5) {
      for (let v = -7.0; v <= -4.4; v += 0.4) {
        for (let u = -17.0; u <= -14.4; u += 0.4) {
          pset(u, v, z, u > -15.2 ? AXIS_LO : (v < -6.3 ? AXIS_HI : AXIS_MID));
        }
      }
    }
    for (let u = -17.0; u <= 17.0; u += 0.4) {
      for (let v = -7.0; v <= -4.4; v += 0.4) {
        for (let z = 0; z <= 2.6; z += 0.5) {
          pset(u, v, z, z >= 2.2 ? AXIS_HI : (u > 16.0 ? AXIS_LO : AXIS_MID));
        }
      }
    }

    // 3. Two undulating 3D mountain area peaks extruded vertically in z!
    const p1u = -6.0, p1h = 25.0 + Math.sin(ph) * 4.2;
    const p2u = 7.5, p2h = 21.5 - Math.sin(ph) * 4.2;
    const g1 = Math.max(0, Math.cos(ph));
    const g2 = Math.max(0, -Math.cos(ph));

    function curveH(u) {
      const m1 = Math.exp(-Math.pow((u - p1u) / 6.8, 2)) * p1h;
      const m2 = Math.exp(-Math.pow((u - p2u) / 7.2, 2)) * p2h;
      return Math.max(m1, m2, m1 * 0.65 + m2 * 0.65);
    }

    for (let u = -14.2; u <= 15.8; u += 0.35) {
      const h = curveH(u);
      for (let z = 1.8; z <= h; z += 0.45) {
        const dist = h - z;
        const tH = Math.min(1, z / 26);
        for (let v = -2.2; v <= 3.6; v += 0.5) {
          const isFront = v >= 3.0;
          const isTop = dist < 1.3;
          let rgb;
          if (isTop) rgb = v < -0.5 ? LINE_HI : (isFront ? LINE_MID : LINE_HI);
          else if (dist < 2.6) rgb = isFront ? LINE_MID : LINE_LO;
          else if (isFront) rgb = mix(CARD_TOP, AQUA, 0.35 + tH * 0.42);
          else rgb = v > 2.0 ? AQUA_DK : LINE_MID;
          pset(u, v, z, rgb);
        }
      }
    }

    // 4. Glowing peak spheres alternating white flash!
    for (const [pu, g] of [[p1u, g1], [p2u, g2]]) {
      const phZ = curveH(pu);
      const rad = g > 0.4 ? 3.5 : 2.8;
      for (let dz = -rad; dz <= rad; dz += 0.45) {
        for (let dv = -rad; dv <= rad; dv += 0.45) {
          for (let du = -rad; du <= rad; du += 0.45) {
            const d = Math.hypot(du, dv, dz);
            if (d > rad) continue;
            let rgb = g > 0.35 ? WHITE : (dz > 0 && du < 0 ? LINE_HI : LINE_MID);
            if (d < rad * 0.45) rgb = WHITE;
            pset(pu + du, 0.8 + dv, phZ + dz, rgb);
          }
        }
      }
      if (g > 0.55) {
        pset(pu, 0.8, phZ + 5.2, WHITE);
        pset(pu - 1.5, 0.8, phZ + 4.4, WHITE);
        pset(pu + 1.5, 0.8, phZ + 4.4, WHITE);
      }
    }

    outBuf.set(colBuf);
    const OUT32 = pack(K_OUT);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) outBuf[i] = OUT32;
      }
    }
    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return areachart_iso;
},
function(){
const scatterchart_iso = (() => {
  // 散布図グラフ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10182e", // 1 K outline
    "#163886", // 2 axis dark
    "#2470de", // 3 axis mid
    "#5eb4ff", // 4 axis bright
    "#cef0ff", // 5 axis spec
    "#96aed2", // 6 guide dot
    "#143e98", // 7 blue sphere dark
    "#2884ee", // 8 blue sphere mid
    "#76ccff", // 9 blue sphere hi
    "#903a10", // 10 orange sphere dark
    "#ee7a20", // 11 orange sphere mid
    "#ffc260", // 12 orange sphere hi
    "#ffffff", // 13 white glint
    "#62769c", // 14 soft shadow dot
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 42.0, cy = 50.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.45 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.35;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // 6 dots (3 blue, 3 orange) positioned cleanly in front of an open back-left L-axis corner!
  const DOTS = [
    { u: -8, v: 5, z: 7, c: 0, p: 0 },
    { u: -1, v: 0, z: 16, c: 0, p: 2 },
    { u: 8, v: -3, z: 26, c: 0, p: 4 },
    { u: 1, v: 8, z: 9, c: 1, p: 1 },
    { u: 7, v: 3, z: 18, c: 1, p: 3 },
    { u: 13, v: -1, z: 22, c: 1, p: 5 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Subtle dotted grid along base floor (z=0)
    for (let u = -12; u <= 16; u += 5.0) {
      for (let v = -9; v <= 10; v += 2.2) pset(u, v, -0.5, 6);
    }
    for (let v = -9; v <= 10; v += 4.5) {
      for (let u = -12; u <= 16; u += 2.2) pset(u, v, -0.5, 6);
    }

    // 2. Chunky 3D blue L-axis seated cleanly at back-left corner (-16, -10) -> vertical z & bottom u/v
    for (let z = -1; z <= 32; z += 0.6) {
      for (let dv = -1.6; dv <= 1.2; dv += 0.5) {
        for (let du = -1.6; du <= 1.2; du += 0.5) {
          pset(-16 + du, -8 + dv, z, du > 0.5 ? 2 : (dv < -1.0 || z > 30 ? 5 : 3));
        }
      }
    }
    for (let u = -16; u <= 17; u += 0.5) {
      for (let dv = -1.6; dv <= 1.2; dv += 0.5) {
        for (let z = -1.6; z <= 1.4; z += 0.6) {
          pset(u, -8 + dv, z, z > 0.9 ? 5 : (u > 15.5 ? 4 : (dv > 0.5 ? 3 : 2)));
        }
      }
    }
    for (let v = -8; v <= 13; v += 0.5) {
      for (let du = -1.6; du <= 1.2; du += 0.5) {
        for (let z = -1.6; z <= 1.4; z += 0.6) {
          pset(-16 + du, v, z, z > 0.9 ? 5 : (du > 0.5 ? 2 : 3));
        }
      }
    }

    // 3. 6 glossy 3D spheres hovering cleanly inside the open axis frame
    const drift = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < DOTS.length; i++) {
      const dt = DOTS[i];
      const u = dt.u + (12 - dt.u) * 0.14 * drift;
      const v = dt.v + (-3 - dt.v) * 0.14 * drift;
      const z = dt.z + (26 - dt.z) * 0.14 * drift;
      let dp = Math.abs((t / N) - (dt.p / 6));
      dp = Math.min(dp, 1 - dp);
      const gleam = dp < 0.12 ? Math.cos((dp / 0.12) * Math.PI * 0.5) : 0;

      for (let sv = -1.6; sv <= 1.6; sv += 0.6) {
        for (let su = -1.6; su <= 1.6; su += 0.6) {
          if (Math.hypot(su, sv) <= 1.5) pset(u + su, v + sv, -0.1, 14);
        }
      }

      const base = dt.c === 1 ? 10 : 7;
      const rad = gleam > 0.45 ? 3.8 : 3.2;
      for (let dz = -rad; dz <= rad; dz += 0.55) {
        for (let dv = -rad; dv <= rad; dv += 0.55) {
          for (let du = -rad; du <= rad; du += 0.55) {
            const d = Math.hypot(du, dv, dz);
            if (d > rad) continue;
            let c = base + 1;
            if (gleam > 0.55 && d < rad * 0.65) c = 13;
            else if (dz > rad * 0.3 && du < 0 && dv < 0) c = 13;
            else if (dz > 0 && du < rad * 0.3) c = base + 2;
            else if (du > rad * 0.25 || dz < -rad * 0.25) c = base;
            pset(u + du, v + dv, z + dz, c);
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scatterchart_iso;
},
function(){
const roadmapflag_iso = (() => {
  // ロードマップ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162c", // 1 K dark outline
    "#123078", // 2 road side dark
    "#2062d0", // 3 road mid blue
    "#4ea6fa", // 4 road top bright
    "#ace4ff", // 5 lane dash cyan
    "#ffffff", // 6 white orb / glint
    "#44506c", // 7 pole shadow
    "#b0c2e0", // 8 pole mid
    "#eef6ff", // 9 pole hi
    "#7a1620", // 10 flag dark red
    "#d02a36", // 11 flag mid red
    "#fa6062", // 12 flag bright red
    "#ffc0ba", // 13 flag glint
    "#925c0e", // 14 gold dark
    "#f4be2a", // 15 gold mid
    "#ffec80", // 16 gold bright
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  // Smooth isometric S-curve path scaled nicely inside canvas (~82% occ)
  const SAMPLES = 64;
  const pts = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES;
    const u0 = -16, v0 = 13;
    const u1 = 9, v1 = 15;
    const u2 = -10, v2 = -11;
    const u3 = 14, v3 = -13;
    const k = 1 - s;
    const u = k * k * k * u0 + 3 * k * k * s * u1 + 3 * k * s * s * u2 + s * s * s * u3;
    const v = k * k * k * v0 + 3 * k * k * s * v1 + 3 * k * s * s * v2 + s * s * s * v3;
    pts.push([u, v]);
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 38.0, cy = 48.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v) * 0.84);
    const y = Math.round(cy + (u + v) * 0.44 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function disc(cu, cv, cz, rad, fn) {
    for (let dv = -rad; dv <= rad; dv += 0.65) {
      for (let du = -rad; du <= rad; du += 0.65) {
        const d = Math.hypot(du, dv);
        if (d <= rad) pset(cu + du, cv + dv, cz, fn(du, dv, d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uAnim = ((t / N) + 0.58) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Thick extruded 3D blue S-curve road
    for (let i = 0; i <= SAMPLES; i++) {
      const [pu, pv] = pts[i];
      disc(pu, pv, -3.5, 4.1, () => 2);
      disc(pu, pv, -2.1, 4.1, () => 2);
      disc(pu, pv, -0.9, 4.1, () => 2);
      disc(pu, pv, 0.0, 4.1, (du, dv) => (dv < -1.5 ? 4 : 3));
    }
    // Dashed bright cyan centerline
    for (let i = 3; i < SAMPLES - 3; i += 5) {
      const [pu, pv] = pts[i];
      disc(pu, pv, 0.25, 0.85, () => 5);
    }

    // 2. Two golden milestone disc nodes raised slightly on road
    for (const frac of [0.34, 0.68]) {
      const [mu, mv] = pts[Math.round(SAMPLES * frac)];
      disc(mu, mv, 1.0, 3.8, () => 14);
      disc(mu, mv, 2.2, 3.8, (du, dv, d) => (d > 2.7 ? 14 : (du < 0 && dv < 0 ? 16 : 15)));
    }

    // 3. White glowing orb gliding along S-curve with cyan comet tail
    const headIdx = Math.min(SAMPLES, Math.floor(uAnim * (SAMPLES + 6)));
    for (let k = 4; k >= 1; k--) {
      const ti = headIdx - k * 2;
      if (ti >= 0 && ti <= SAMPLES) {
        const [tu, tv] = pts[ti];
        disc(tu, tv, 1.6, Math.max(1.0, 2.7 - k * 0.4), () => (k <= 2 ? 5 : 4));
      }
    }
    const [hu, hv] = pts[Math.min(SAMPLES, headIdx)];
    for (let dz = -2.2; dz <= 2.2; dz += 0.65) {
      for (let dv = -2.2; dv <= 2.2; dv += 0.65) {
        for (let du = -2.2; du <= 2.2; du += 0.65) {
          const d = Math.hypot(du, dv, dz);
          if (d <= 2.5) pset(hu + du, hv + dv, 3.2 + dz, d < 1.6 ? 6 : 5);
        }
      }
    }

    // 4. Vertical flagpole + waving red triangular pennant at endpoint (14, -13)
    const arrive = uAnim > 0.85 ? Math.sin(((uAnim - 0.85) / 0.15) * Math.PI) : 0;
    const fu = 14, fv = -13;
    disc(fu, fv, 1.0, 3.4, () => 7);
    disc(fu, fv, 2.1, 3.4, () => 9);
    for (let z = 2; z <= 27; z += 0.6) {
      pset(fu - 0.6, fv, z, 9);
      pset(fu, fv, z, 8);
      pset(fu + 0.6, fv, z, 7);
    }
    for (let dz = -1.6; dz <= 1.6; dz += 0.55) {
      for (let du = -1.6; du <= 1.6; du += 0.55) {
        if (Math.hypot(du, dz) <= 1.7) pset(fu + du, fv, 28 + dz, dz > 0 ? 16 : 6);
      }
    }
    const wave = Math.sin((t / N) * TAU * 2) * 1.4;
    for (let fStep = 0.5; fStep <= 11.5; fStep += 0.55) {
      const f = fStep / 11.5;
      const midZ = 21.5 + wave * f + arrive * f * 1.2;
      const hh = (1 - f) * 5.6;
      for (let dz = -hh; dz <= hh; dz += 0.55) {
        let c = 11;
        if (dz > hh - 1.1) c = arrive > 0.4 ? 13 : 12;
        else if (dz < -hh + 1.1) c = 10;
        else if (dz > 0.5) c = 12;
        pset(fu + fStep * 0.82, fv - fStep * 0.35, midZ + dz, c);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roadmapflag_iso;
},
function(){
const sprintcycle_iso = (() => {
  // スプリント反復（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162e", // 1 K dark outline
    "#123482", // 2 blue wall dark
    "#206cda", // 3 blue mid
    "#52aefc", // 4 blue bright top
    "#b0e8ff", // 5 cyan trail
    "#ffffff", // 6 pure white pulse
    "#94560c", // 7 bolt bronze dark
    "#e8b018", // 8 bolt rich gold
    "#ffe444", // 9 bolt vivid yellow
    "#fffedc", // 10 bolt flash white-yellow
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const R = 19.5;
  const pts = [];
  const loopSteps = 64;
  for (let i = 0; i <= loopSteps; i++) {
    const a = Math.PI * 0.5 + (i / loopSteps) * TAU;
    pts.push([-6 + Math.cos(a) * R, Math.sin(a) * R]);
  }
  const tailSteps = 18;
  for (let i = 1; i <= tailSteps; i++) {
    pts.push([-6 + (i / tailSteps) * 28, R]);
  }
  const total = pts.length;

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 40.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.34));
    const y = Math.round(cy + (u * 0.24 + v * 0.72) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = v + z * 1.4 + u * 0.2;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function disc(cu, cv, cz, rad, cFn) {
    for (let dv = -rad; dv <= rad; dv += 0.7) {
      for (let du = -rad; du <= rad; du += 0.7) {
        if (Math.hypot(du, dv) <= rad) pset(cu + du, cv + dv, cz, cFn(du, dv));
      }
    }
  }

  function drawBolt(flash) {
    const rows = [
      ".....yyy...",
      "....yyyy...",
      "...yyyy....",
      "..yyyyyyyy.",
      ".yyyyyyyy..",
      ".....yyyy..",
      "....yyyy...",
      "...yyyy....",
      "..yyy......",
      ".yyy.......",
    ];
    for (let dz = 0; dz <= 4.2; dz += 1.0) {
      const top = dz >= 3.8;
      for (let j = 0; j < rows.length; j++) {
        for (let i = 0; i < rows[j].length; i++) {
          if (rows[j][i] !== "y") continue;
          const u = -12.0 + i * 1.3;
          const v = -8.5 + j * 1.8;
          let c = top ? 9 : (dz < 1.2 || i > 6 ? 7 : 8);
          if (top && flash > 0.45) c = 10;
          else if (top && j < 3) c = 10;
          pset(u, v, 3.0 + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.25) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Chunky thick 3D circular blue arrow loop + rightward extension
    for (let i = 0; i < total; i++) {
      const [pu, pv] = pts[i];
      disc(pu, pv, -3.6, 4.4, () => 2);
      disc(pu, pv, -1.6, 4.4, () => 2);
      disc(pu, pv, 0.4, 4.4, () => 3);
      disc(pu, pv, 2.8, 4.4, (du, dv) => (dv < -1.2 ? 5 : 4));
    }

    // 2. Bold 3D rightward arrowhead at tail end
    for (let dx = -3.0; dx <= 10.0; dx += 0.7) {
      const f = (10.0 - dx) / 13.0;
      const hh = Math.max(0, f * 9.0);
      for (let dv = -hh; dv <= hh; dv += 0.7) {
        pset(22.0 + dx, R + dv, -3.2, 2);
        pset(22.0 + dx, R + dv, -0.5, 3);
        pset(22.0 + dx, R + dv, 2.8, dv < -hh * 0.4 ? 5 : 4);
      }
    }

    // 3. White energy pulse racing clockwise along loop and out the tail
    const head = Math.floor(uA * total);
    for (let k = 12; k >= 0; k--) {
      const idx = head - k;
      if (idx < 0 || idx >= total) continue;
      const [pu, pv] = pts[idx];
      const rad = k < 3 ? 3.8 : (k < 7 ? 2.9 : 2.0);
      const col = k < 3 ? 6 : (k < 8 ? 5 : 4);
      disc(pu, pv, 3.3, rad, () => col);
    }

    // 4. Center floating 3D yellow lightning bolt
    const flash = uA > 0.68 && uA < 0.96 ? Math.sin(((uA - 0.68) / 0.28) * Math.PI) : 0;
    drawBolt(flash);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sprintcycle_iso;
},
function(){
const milestonegem_iso = (() => {
  // マイルストーン（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#12162a", // 1 K dark outline
    "#123482", // 2 line dark
    "#206edc", // 3 line mid blue
    "#58b2ff", // 4 line bright cyan
    "#c0eeff", // 5 charged aqua
    "#ffffff", // 6 white sparkle/flash
    "#743e0c", // 7 gem bronze dark
    "#ba7612", // 8 gem lower shadow
    "#eeb01a", // 9 gem mid gold
    "#ffe048", // 10 gem bright gold
    "#fffabc", // 11 gem pale specular
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.45 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.2 + v + z * 0.25;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.72) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    const charge = uA < 0.45 ? uA / 0.45 : (uA < 0.85 ? 1 : Math.max(0, 1 - (uA - 0.85) / 0.15));
    const chargeU = -24 + charge * 48;

    // 1. Isometric blue progress track beam running along u=-25..25
    for (let u = -25; u <= 25; u += 0.65) {
      const lit = u <= chargeU;
      const head = Math.abs(u - chargeU) < 3.0 && charge > 0.04 && charge < 0.99;
      for (let a = 0; a < TAU; a += 0.45) {
        const v = Math.cos(a) * 2.8, z = Math.sin(a) * 2.8;
        let c = lit ? 4 : 3;
        if (head) c = 6;
        else if (z > 1.3) c = lit ? 6 : 5;
        else if (z < -1.1) c = lit ? 3 : 2;
        pset(u, v, z, c);
      }
    }
    // End cap spheres
    for (const eu of [-25, 25]) {
      const lit = eu < 0 ? charge > 0.02 : charge > 0.96;
      const ex = cx + eu, ey = cy + eu * 0.45;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.3) {
            const px = Math.round(ex + dx), py = Math.round(ey + dy);
            if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
              const c = lit && d < 2.2 ? 6 : (dy < -1.2 ? 5 : (dy > 1.4 ? 2 : 3));
              zbuf[py * S + px] = eu * 0.2 + 5;
              grid[py * S + px] = c;
            }
          }
        }
      }
    }

    // 2. Spinning 3D faceted golden octahedron crystal (surface-only for <0.8ms speed!)
    let spin = 0, flash = 0;
    if (uA >= 0.25 && uA <= 0.65) {
      const sp = (uA - 0.25) / 0.40;
      spin = sp * TAU;
      flash = Math.sin(sp * Math.PI);
    } else if (uA > 0.65 && uA <= 0.82) {
      flash = 0.55 * (1 - (uA - 0.65) / 0.17);
    }

    const cs = Math.cos(spin), sn = Math.sin(spin);
    const R = 14.5, H = 22.0;
    for (let z = -H; z <= H; z += 0.55) {
      const rad = (1 - Math.abs(z) / H) * R;
      if (rad < 0.3) {
        pset(0, 0, z, z > 0 ? 11 : 7);
        continue;
      }
      // Sample only the 4 crisp diamond perimeter edges at slice z!
      const corners = [[rad, 0], [0, rad], [-rad, 0], [0, -rad]];
      for (let edge = 0; edge < 4; edge++) {
        const [a0, b0] = corners[edge];
        const [a1, b1] = corners[(edge + 1) & 3];
        const steps = Math.max(2, Math.ceil(rad * 1.9));
        for (let s = 0; s <= steps; s++) {
          const f = s / steps;
          const a = a0 + (a1 - a0) * f;
          const b = b0 + (b1 - b0) * f;
          const u = a * cs - b * sn;
          const v = a * sn + b * cs;
          const normU = (u - v) * 0.7;
          let c = 9;
          if (z > 0) {
            if (flash > 0.65) c = 6;
            else if (normU < -2.0 && edge === 2) c = 11;
            else if (normU < 1.5) c = 10;
            else c = 9;
          } else {
            if (normU < -1.5) c = 9;
            else if (normU < 3.0) c = 8;
            else c = 7;
          }
          if (s === 0 || s === steps) c = z > 0 && normU < 0 ? 11 : 7;
          if (flash > 0.42 && z > 2 && normU < 0) c = 6;
          pset(u, v, z, c);
        }
      }
    }

    if (flash > 0.35) {
      const sx = 57, sy = 19;
      grid[sy * S + sx] = 6;
      grid[sy * S + sx - 1] = 10; grid[sy * S + sx + 1] = 10;
      grid[(sy - 1) * S + sx] = 10; grid[(sy + 1) * S + sx] = 10;
      if (flash > 0.65) {
        grid[sy * S + sx - 2] = 6; grid[sy * S + sx + 2] = 6;
        grid[(sy - 2) * S + sx] = 6; grid[(sy + 2) * S + sx] = 6;
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milestonegem_iso;
}
]);
