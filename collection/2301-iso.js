window.pixelBatch("2301-iso",[
function(){
const aisparkle_iso = (() => {
  // AIスパークル（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#161238", // 1 dark indigo outline
    "#2f2282", // 2 violet wall deep shadow
    "#4634a8", // 3 violet bevel dark
    "#5c48d4", // 4 blue-violet rich mid
    "#7c76f6", // 5 periwinkle lit facet
    "#2260c6", // 6 blue shadow facet / wall
    "#3498f6", // 7 bright azure mid
    "#58ceff", // 8 vivid cyan highlight
    "#a8eeff", // 9 ice-cyan ridge bevel
    "#ffffff", // 10 pure white flash core
    "#8e76ff", // 11 violet highlight facet
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inStar4(dx, dy, pinch) {
    return Math.pow(Math.abs(dx), pinch) + Math.pow(Math.abs(dy), pinch) <= 1.0;
  }

  function drawIsoStarGem(cx, cy, rx, ry, depth, pinch, flash, tilt) {
    // 1. Extruded 3D thickness receding toward lower-right (+dx, +dy)
    const x0 = Math.floor(-rx - 2), x1 = Math.ceil(rx + 2);
    const y0 = Math.floor(-ry - 2), y1 = Math.ceil(ry + 2);
    for (let d = depth; d >= 1; d--) {
      const ox = d * 0.85, oy = d * 0.55;
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          const sx = lx * 0.94;
          const sy = ly + lx * tilt;
          const u = lx / rx, v = ly / ry;
          if (!inStar4(u, v, pinch)) continue;
          const grad = Math.max(0, Math.min(1, 0.5 + u * 0.42 - v * 0.48));
          let c = grad > 0.58 ? 6 : (u > 0.15 || v > 0.15 ? 2 : 3);
          if (d >= depth - 1) c = 2;
          setPx(cx + sx + ox, cy + sy + oy, c);
        }
      }
    }

    // 2. Sculpted pyramidal top face with beveled gemstone facets
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        const u = lx / rx, v = ly / ry;
        const dd = Math.pow(Math.abs(u), pinch) + Math.pow(Math.abs(v), pinch);
        if (dd > 1.0) continue;
        const r = Math.hypot(u, v);
        const grad = Math.max(0, Math.min(1, 0.5 + u * 0.42 - v * 0.48));
        const same = (u >= 0) === (v >= 0);
        const ridge = Math.min(Math.abs(u), Math.abs(v));
        const litUL = u + v < 0.08;

        let c;
        if (r < 0.22 + flash * 0.16) {
          c = 10;
        } else if (dd > 0.72) {
          if (grad > 0.62) c = litUL ? 9 : 7;
          else if (grad > 0.36) c = litUL ? 8 : 6;
          else c = litUL ? 11 : 3;
        } else if (same) {
          if (u < 0 && v < 0) c = grad > 0.45 ? 9 : 11;
          else c = grad > 0.55 ? 6 : 3;
        } else {
          if (v < 0) c = grad > 0.48 ? 8 : 5;
          else c = grad > 0.48 ? 7 : 4;
        }
        // Raised central pyramidal peak lines
        if (ridge < 0.08 && r < 0.80) {
          if (v <= 0 || u <= 0) c = r < 0.48 ? 10 : 9;
          else c = Math.max(c, 7);
        }
        if (flash > 0.3 && r < 0.38 + flash * 0.22 && ridge < 0.12 + flash * 0.08) c = 10;
        else if (flash > 0.55 && dd < 0.44) c = r < 0.32 ? 10 : 9;
        else if (flash > 0.7 && (Math.abs(u) < 0.1 || Math.abs(v) < 0.1) && r < 0.9) c = 10;

        // Slight peak elevation pull toward upper-left
        const peakLift = (1 - Math.min(1, r)) * (depth * 0.28);
        const px = cx + lx * 0.94 - peakLift * 0.45;
        const py = cy + ly + lx * tilt - peakLift * 0.35;
        setPx(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const swell = 0.5 + 0.5 * Math.sin(u + 0.9);
    const bigFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.7)), 3);
    const bigRx = 21.5 + swell * 2.2;
    const bigRy = 23.0 + swell * 2.4;

    const s1Flash = Math.pow(Math.max(0, Math.cos(u * 2)), 2);
    const s2Flash = Math.pow(Math.max(0, -Math.cos(u * 2)), 2);

    const bob = Math.sin(u) * 1.1;

    // Back-to-front draw: small upper-center star, small upper-right star, big hero gem
    drawIsoStarGem(48.5, 16.0 - bob * 0.6, 5.8 + s2Flash * 1.6, 6.4 + s2Flash * 1.6, 4, 0.56, s2Flash, 0.14);
    drawIsoStarGem(58.0, 29.0 + bob * 0.5, 8.8 + s1Flash * 2.0, 9.6 + s1Flash * 2.0, 5, 0.56, s1Flash, 0.14);
    drawIsoStarGem(30.5, 43.0 + bob, bigRx, bigRy, 7, 0.58, bigFlash, 0.12);

    // Subtle crisp sparkle ticks during peak flash
    if (bigFlash > 0.55) {
      setPx(14, 24, 9); setPx(13, 24, 8);
      setPx(47, 63, 8); setPx(48, 63, 9);
    }

    // 1px dark indigo outline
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
return aisparkle_iso;
},
function(){
const aiagent_iso = (() => {
  // AIエージェント（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162e", // 1 dark navy outline
    "#768ab2", // 2 shell deep underside
    "#a6bada", // 3 shell mid shade
    "#d8e4f6", // 4 shell soft white
    "#f4f8ff", // 5 shell bright white
    "#ffffff", // 6 pure white specular
    "#0e1632", // 7 visor deep top shadow
    "#18264c", // 8 visor base dark blue
    "#283e70", // 9 visor lower rim tint
    "#1688d6", // 10 eye outer glow blue
    "#38ceff", // 11 eye vivid cyan
    "#a6f6ff", // 12 eye bright ice-cyan
    "#1c56c6", // 13 halo back deep blue
    "#3092f8", // 14 halo mid vivid blue
    "#62d2ff", // 15 halo bright cyan
    "#d4f8ff", // 16 halo sheen
    "#2260c0", // 17 ear blue shadow
    "#48a8f8", // 18 ear blue light
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // 3/4 turned white robot head facing down-right (yaw = 0.42 rad)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const bob = Math.round(Math.sin(u) * 1.4);
    const hBob = Math.round(Math.sin(u + 0.6) * 1.1);
    const cx = 39.5;
    const headCy = 46 + bob;

    // 1. Far-side right ear pod tucked slightly behind head (3/4 perspective)
    for (let y = headCy - 7; y <= headCy + 4; y++) {
      for (let x = 57; x <= 64; x++) {
        const dx = (x - 59.5) / 4.2, dy = (y - (headCy - 1.5)) / 5.8;
        if (dx * dx + dy * dy <= 1.0) setPx(x, y, dy < 0 ? 18 : 17);
      }
    }

    // 2. Floating tilted isometric blue halo torus above head
    const haloCy = 15 + hBob;
    const hRx = 22.0, hRy = 7.4;
    const sparkAng = u + 2.2;
    for (let z = 2; z >= 0; z--) {
      for (let y = haloCy - 10; y <= haloCy + 10; y++) {
        for (let x = 12; x <= 68; x++) {
          const lx = x - cx;
          const ly = y - (haloCy + z * 0.9) - lx * 0.08;
          const dx = lx / hRx, dy = ly / hRy;
          const ell = Math.hypot(dx, dy);
          if (ell < 0.72 || ell > 1.16) continue;
          const ang = Math.atan2(dy, dx);
          let dAng = Math.abs(ang - Math.atan2(Math.sin(sparkAng), Math.cos(sparkAng)));
          if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
          let dAng2 = Math.abs(ang - Math.atan2(-Math.sin(sparkAng), -Math.cos(sparkAng)));
          if (dAng2 > Math.PI) dAng2 = Math.PI * 2 - dAng2;

          let c = z > 0 ? 13 : (dy > 0 ? 14 : 13);
          if (z === 0 && ell < 0.96 && dy > 0) c = 15;
          if (z === 0) {
            if (dAng < 0.40) c = 6;
            else if (dAng < 0.88) c = 16;
            else if (dAng < 1.35) c = 15;
            else if (dAng2 < 0.46) c = 15;
          }
          setPx(x, y, c);
        }
      }
    }

    // 3. Sculpted 3D rounded white robot head dome + subtle neck base collar
    for (let y = headCy + 13; y <= headCy + 20; y++) {
      const rx = 12.0, ry = 4.2;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - (headCy + 16)) / ry;
        if (dx * dx + dy * dy <= 1.0) setPx(x, y, dx < -0.2 ? 3 : 2);
      }
    }
    const hRadX = 23.0, hRadY = 20.5;
    for (let y = headCy - 22; y <= headCy + 22; y++) {
      for (let x = 14; x <= 65; x++) {
        const dx = (x - cx) / hRadX;
        const dy = (y - headCy) / hRadY;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // Slight boxy rounded-cube bulge for modern friendly robot head
        const nd = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.3);
        if (nd > 1.05) continue;
        const lit = -(dx * 0.50 + dy * 0.72);
        let c = 4;
        if (d > 0.86 && (dy > 0.2 || dx > 0.3)) c = 2;
        else if (lit > 0.48) c = 6;
        else if (lit > 0.14) c = 5;
        else if (lit < -0.42) c = 2;
        else if (lit < -0.14) c = 3;
        // Glossy forehead highlight oval on upper-left dome
        const hx = (x - (cx - 9.0)) / 6.2;
        const hy = (y - (headCy - 11.5)) / 3.2;
        if (hx * hx + hy * hy <= 1.0 && d < 0.88) c = 6;
        setPx(x, y, c);
      }
    }

    // 4. Curved wrap-around dark visor screen turned 3/4 toward lower-right
    const yaw = 0.38;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    let eyeScaleY = 1.0, eyeBright = 0;
    if (t >= 18 && t <= 23) {
      eyeScaleY = 0.20 + 0.80 * (Math.abs(t - 20.5) / 2.5);
    } else if (t >= 24 && t <= 34) {
      eyeBright = Math.sin(((t - 24) / 10) * Math.PI);
    }

    for (let vLat = -0.34; vLat <= 0.40; vLat += 0.015) {
      for (let vLon = -0.82; vLon <= 0.82; vLon += 0.014) {
        // Sphere-surface rounded visor coordinates rotated by yaw
        const r = Math.hypot(Math.max(0, Math.abs(vLon) - 0.52) / 0.30, Math.max(0, Math.abs(vLat - 0.03) - 0.14) / 0.23);
        if (r > 1.0) continue;
        const lx = Math.sin(vLon) * Math.cos(vLat);
        const ly = Math.sin(vLat);
        const lz = Math.cos(vLon) * Math.cos(vLat);
        const rx = lx * cyaw + lz * syaw;
        const rz = -lx * syaw + lz * cyaw;
        if (rz < 0.12) continue;
        const px = cx + rx * (hRadX - 0.6);
        const py = headCy + ly * (hRadY - 0.8) + rx * 2.2;
        const edge = r > 0.90;
        let c = edge ? 1 : (vLat < -0.20 ? 7 : (vLat > 0.26 ? 9 : 8));
        // Subtle chin bevel just under visor handled below
        // Glowing cyan round eyes in visor spherical coords (vLon = -0.36 and +0.36)
        if (!edge) {
          for (const eLon of [-0.36, 0.36]) {
            const edx = (vLon - eLon) / 0.22;
            const edy = (vLat - 0.02) / (0.21 * eyeScaleY);
            const ed = Math.hypot(edx, edy);
            if (ed <= 1.24) {
              if (ed > 1.0) {
                if (c === 8 || c === 7) c = 10;
              } else if (eyeBright > 0.35) {
                c = ed < 0.72 ? 6 : 12;
              } else if (eyeScaleY < 0.45) {
                c = 12;
              } else {
                c = 11;
                if (ed < 0.62) c = 12;
                if (edx < -0.15 && edy < -0.15 && ed < 0.68) c = 6;
                if (ed > 0.84 && edy > 0.2) c = 10;
              }
            }
          }
        }
        setPx(px, py, c);
      }
    }

    // 5. Prominent foreground left ear pod (chunky circular iso disc)
    const ex = cx - 22.0, ey = headCy + 2.0;
    for (let d = 5; d >= 0; d--) {
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const nd = Math.hypot(dx / 4.8, dy / 7.8);
          if (nd > 1.0) continue;
          let c = d > 2 ? 17 : (dy < -1.5 ? 15 : (dy > 3 ? 13 : 18));
          if (d === 0 && nd > 0.82) c = 1;
          else if (d === 0 && dx < -1 && dy < -1) c = 16;
          setPx(ex + dx + d * 0.55, ey + dy + d * 0.2, c);
        }
      }
    }

    // 1px dark navy outline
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
return aiagent_iso;
},
function(){
const chatbot_iso = (() => {
  // チャットボット（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1636", // 1 dark navy outline
    "#163e98", // 2 bubble deep wall shadow
    "#226cda", // 3 bubble rich blue mid
    "#3e9ef8", // 4 bubble bright upper bevel
    "#8ad6ff", // 5 bubble top specular gleam
    "#8aa2ce", // 6 white face shade / wall
    "#cedef4", // 7 white face cool mid
    "#f4f8ff", // 8 white face bright
    "#ffffff", // 9 pure white highlight
    "#121c3e", // 10 visor dark navy
    "#4cd6ff", // 11 cyan eye glow
    "#445680", // 12 unlit dot slate
    "#165cc6", // 13 lit dot deep blue rim
    "#34baff", // 14 lit vivid cyan dot
    "#1480e0", // 15 dot steady blue
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function mapFace(lx, ly, d, bob) {
    // 3/4 isometric plaque tilted with right edge receding slightly down-right
    return [lx * 0.90 + 3.0 + d * 0.92, ly + (lx - 37) * 0.16 + bob + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const sway = Math.sin(u) * 2.1;
    const bob = Math.round(Math.sin(u * 2) * 0.9);
    const bx0 = 9, by0 = 15, bx1 = 63, by1 = 53, br = 12;
    const tipX = 16 + sway, tipY = 66;

    // 1. Extruded 3D thickness of speech bubble & tail (back wall d=8 down to d=1)
    for (let d = 8; d >= 1; d--) {
      for (let y = by0; y <= Math.ceil(tipY); y++) {
        for (let x = bx0; x <= bx1; x++) {
          const onBody = y <= by1 && inRR(x, y, bx0, by0, bx1, by1, br);
          const onTail = y >= by1 - 6 && inTri(x, y, 18, by1 - 5, 33, by1 - 5, tipX, tipY);
          if (!onBody && !onTail) continue;
          const [px, py] = mapFace(x, y, d, bob);
          let c = d > 3 ? 2 : 3;
          if (y <= by0 + 4 && x < bx1 - 12 && d < 3) c = 4;
          setPx(px, py, c);
        }
      }
    }

    // 2. Front beveled blue speech bubble face
    for (let y = by0; y <= Math.ceil(tipY); y++) {
      for (let x = bx0; x <= bx1; x++) {
        const onBody = y <= by1 && inRR(x, y, bx0, by0, bx1, by1, br);
        const onTail = y >= by1 - 6 && inTri(x, y, 18, by1 - 5, 33, by1 - 5, tipX, tipY);
        if (!onBody && !onTail) continue;
        const [px, py] = mapFace(x, y, 0, bob);
        let c = 3;
        if (onBody) {
          if (y <= by0 + 2) c = 4;
          if (y === by0 + 1 && x >= bx0 + 12 && x <= bx1 - 14) c = 5;
          if (x <= bx0 + 2) c = 4;
          if (y >= by1 - 3) c = 2;
          if (x >= bx1 - 2 && y > by0 + 10) c = 2;
        } else {
          c = y >= tipY - 3 ? 2 : (x < 21 + sway * 0.4 ? 4 : 3);
        }
        setPx(px, py, c);
      }
    }
    // Smooth tail join seam
    for (let y = by1 - 5; y <= by1 + 2; y++) {
      for (let x = 19; x <= 30; x++) {
        if (inTri(x, y, 19, by1 - 5, 31, by1 - 5, tipX, tipY)) {
          const [px, py] = mapFace(x, y, 0, bob);
          setPx(px, py, y >= by1 ? 2 : 3);
        }
      }
    }

    // 3. Raised 3D white electronic bot face floating slightly out of front plaque (d=-3..0)
    const fx0 = 19, fy0 = 22, fx1 = 53, fy1 = 46, fr = 7;
    // Antenna stub
    for (let d = 0; d >= -2; d--) {
      const [ax, ay] = mapFace(35.5, fy0 - 3, d, bob);
      setPx(ax, ay, 9); setPx(ax + 1, ay, 8);
      setPx(ax, ay + 1, 11); setPx(ax + 1, ay + 1, 11);
    }
    // Dark recessed contact rim + raised white side wall
    for (let y = fy0 - 1; y <= fy1 + 1; y++) {
      for (let x = fx0 - 1; x <= fx1 + 1; x++) {
        if (!inRR(x, y, fx0 - 1, fy0 - 1, fx1 + 1, fy1 + 1, fr + 1)) continue;
        const [px, py] = mapFace(x, y, 0, bob);
        setPx(px, py, 1);
      }
    }
    for (let d = -1; d >= -2; d--) {
      for (let y = fy0; y <= fy1; y++) {
        for (let x = fx0; x <= fx1; x++) {
          if (!inRR(x, y, fx0, fy0, fx1, fy1, fr)) continue;
          const [px, py] = mapFace(x, y, d, bob);
          setPx(px, py, d === -1 ? 6 : 8);
        }
      }
    }
    const fz = -2.4;
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        if (!inRR(x, y, fx0, fy0, fx1, fy1, fr)) continue;
        const [px, py] = mapFace(x, y, fz, bob);
        let c = 8;
        if (y <= fy0 + 2 && x <= fx1 - 6) c = 9;
        else if (y >= fy1 - 2) c = 6;
        else if (y >= fy1 - 4 || x >= fx1 - 2) c = 7;
        setPx(px, py, c);
      }
    }

    // Dark visor strip on white face
    const vx0 = 23, vy0 = 26, vx1 = 49, vy1 = 35;
    for (let y = vy0; y <= vy1; y++) {
      for (let x = vx0; x <= vx1; x++) {
        if (!inRR(x, y, vx0, vy0, vx1, vy1, 3)) continue;
        const [px, py] = mapFace(x, y, fz, bob);
        setPx(px, py, 10);
      }
    }

    // Two cyan digital eyes (quick blink near end of cycle)
    const blink = t >= 38 && t <= 41;
    for (const ex of [29, 43]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (blink && Math.abs(dy) > 0) continue;
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          const [px, py] = mapFace(ex + dx, 30.5 + dy, fz, bob);
          let c = 11;
          if (dx === -1 && dy === -1 && !blink) c = 9;
          else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) c = 14;
          setPx(px, py, c);
        }
      }
    }

    // Three typing mouth dots lighting left -> center -> right
    const phase = (t + 14) % N;
    const dotXs = [29, 36, 43];
    for (let i = 0; i < 3; i++) {
      const start = i * 9;
      const lit = phase >= start && phase < 36;
      const peak = phase >= start && phase < start + 6;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > 2.2) continue;
          const [px, py] = mapFace(dotXs[i] + dx, 40.5 + dy, fz, bob);
          let c = 12;
          if (lit) c = peak ? (dd < 1.1 ? 14 : 13) : (dd < 1.1 ? 15 : 13);
          setPx(px, py, c);
        }
      }
    }

    // 1px dark navy outline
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
return chatbot_iso;
},
function(){
const promptbox_iso = (() => {
  // プロンプト入力（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0a0e1c", // 1 dark outline
    "#141a34", // 2 casing deep 3D bottom wall
    "#222c54", // 3 casing mid navy
    "#3c4e80", // 4 casing top bevel
    "#6880b8", // 5 casing corner glint
    "#0c1226", // 6 recessed field top shadow
    "#121c38", // 7 recessed field slate
    "#1c76ce", // 8 star shadow blue
    "#42c6ff", // 9 star bright cyan
    "#acf2ff", // 10 star ice highlight
    "#1444a2", // 11 button deep side wall
    "#2476e8", // 12 button vivid blue
    "#52aeff", // 13 button top bevel
    "#bae8ff", // 14 bright arrow bevel
    "#ffffff", // 15 pure white
    "#8098c4", // 16 dim caret shade
    "#22345c", // 17 placeholder subtle line
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Isometric 2:1 tabletop console bar slanted down-right along u axis
  function iso(u, v, z) {
    return [39.5 + u * 0.89 - v * 0.78, 42.5 + u * 0.42 + v * 0.44 - z];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uAng = (t / N) * Math.PI * 2;
    grid.fill(0);

    const hw = 27.5, hh = 13.5, rad = 6.0;
    const depth = 11;

    // 1. Extruded dark-navy console casing walls (bottom z=0 up to z=depth)
    for (let z = 0; z < depth; z++) {
      for (let v = -hh; v <= hh; v += 0.65) {
        for (let u = -hw; u <= hw; u += 0.65) {
          if (!inRR(u, v, -hw, -hh, hw, hh, rad)) continue;
          const [px, py] = iso(u, v, z);
          let c = z < 3 ? 2 : (u > hw * 0.45 ? 2 : 3);
          if (v > hh - 1.5 && z > 2) c = 3;
          setPx(px, py, c);
        }
      }
    }

    // 2. Top beveled casing deck (z=depth) with recessed dark prompt display slot
    for (let v = -hh; v <= hh; v += 0.55) {
      for (let u = -hw; u <= hw; u += 0.55) {
        if (!inRR(u, v, -hw, -hh, hw, hh, rad)) continue;
        const [px, py] = iso(u, v, depth);
        const inField = inRR(u, v, -hw + 3.5, -hh + 3.2, hw - 3.5, hh - 3.2, 4.0);
        const inInner = inRR(u, v, -hw + 4.5, -hh + 4.2, hw - 4.5, hh - 4.2, 3.2);
        let c = 4;
        if (inField && !inInner) c = 1;
        else if (inInner) c = (u < -hw + 6.5 || v < -hh + 6.0) ? 6 : 7;
        else {
          if (u < -hw + 3 || v < -hh + 2.5) c = 5;
          else if (v > hh - 2.0) c = 3;
        }
        setPx(px, py, c);
      }
    }

    // Subtle recessed faint baseline inside prompt slot
    for (let u = -7; u <= 6; u += 0.55) {
      const [px, py] = iso(u, 0.5, depth);
      setPx(px, py, 17);
      const [px2, py2] = iso(u, 1.5, depth);
      setPx(px2, py2, 17);
    }

    // 3. Left raised 3D cyan 4-point sparkle star floating slightly above console slot
    const stPulse = 0.5 + 0.5 * Math.sin(uAng * 2 + 0.5);
    const stR = 6.2 + stPulse * 1.1;
    for (let z = 1; z <= 3; z++) {
      for (let dv = -stR - 1; dv <= stR + 1; dv += 0.5) {
        for (let du = -stR - 1; du <= stR + 1; du += 0.5) {
          const ax = Math.abs(du) / stR, ay = Math.abs(dv) / stR;
          if (Math.pow(ax, 0.58) + Math.pow(ay, 0.58) > 1.0) continue;
          const [px, py] = iso(-15.5 + du, dv, depth + z * 0.85);
          let c = z < 3 ? 8 : 9;
          if (z === 3) {
            if (Math.hypot(ax, ay) < 0.28 + stPulse * 0.14) c = 15;
            else if (du < 0 || dv < 0) c = 10;
            else c = 8;
          }
          setPx(px, py, c);
        }
      }
    }

    // 4. Blinking white vertical caret standing cleanly upright on the display plane!
    const caretOn = (t < 17) || (t >= 25 && t < 41);
    const caretDim = (t === 16 || t === 40);
    if (caretOn) {
      const cu = -3.0, cv = 0.0;
      for (let z = 0; z <= 13; z++) {
        const [px, py] = iso(cu, cv, depth + z);
        const col = caretDim ? 16 : 15;
        setPx(px, py, col);
        setPx(px + 1, py, caretDim ? 16 : 15);
      }
      // Crisp tiny top/bottom serif ticks
      const [tx0, ty0] = iso(cu - 1.2, cv, depth + 13);
      const [tx1, ty1] = iso(cu + 2.2, cv, depth + 13);
      setPx(tx0, ty0, caretDim ? 16 : 14); setPx(tx1, ty1, caretDim ? 16 : 14);
      const [bx0, by0] = iso(cu - 1.2, cv, depth);
      const [bx1, by1] = iso(cu + 2.2, cv, depth);
      setPx(bx0, by0, 16); setPx(bx1, by1, 16);
    }

    // 5. Right raised 3D blue send button keycap + bouncing right-pointing white arrow
    let pushU = 0, btnFlash = false;
    if (t >= 10 && t <= 19) {
      const p = Math.sin(((t - 10) / 9) * Math.PI);
      pushU = p * 2.1;
      btnFlash = p > 0.45;
    }
    const bu0 = 9.0, bu1 = 21.5, bv0 = -7.6, bv1 = 7.6;
    for (let z = 1; z <= 4; z++) {
      for (let v = bv0; v <= bv1; v += 0.55) {
        for (let u = bu0; u <= bu1; u += 0.55) {
          if (!inRR(u, v, bu0, bv0, bu1, bv1, 2.8)) continue;
          const [px, py] = iso(u, v, depth + z);
          let c = z < 4 ? 11 : (btnFlash ? 13 : 12);
          if (z === 4 && (u < bu0 + 1.5 || v < bv0 + 1.5)) c = btnFlash ? 14 : 13;
          setPx(px, py, c);
        }
      }
    }
    // Crisp right arrow along +u on top of keycap (bounces forward along +u!)
    for (let du = -3.6; du <= 4.0; du += 0.5) {
      const shaft = du <= 1.2 ? 1.2 : (1 - (du - 1.2) / 3.0) * 4.4;
      for (let dv = -shaft; dv <= shaft; dv += 0.5) {
        const [px, py] = iso(15.0 + pushU + du, dv, depth + 4.4);
        setPx(px, py, dv > 0.8 ? 14 : 15);
      }
    }
    // Make arrow head slightly sharper on left wing back edge
    for (let dv = -4.2; dv <= 4.2; dv += 0.5) {
      const hwA = Math.abs(dv) * 0.65;
      const [px, py] = iso(15.2 + pushU + 3.6 - hwA, dv, depth + 4.4);
      setPx(px, py, 15);
    }

    // 1px dark outline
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
return promptbox_iso;
},
function(){
const workflowbranch_iso = (() => {
  // ワークフロー分岐（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c182a", // 1 dark outline
    "#143c94", // 2 blue deep wall shadow
    "#2272e0", // 3 blue mid
    "#52b2ff", // 4 blue upper bevel
    "#b0e8ff", // 5 blue specular
    "#0e522e", // 6 green deep wall shadow
    "#1a984a", // 7 green rich mid
    "#44de6c", // 8 green bright highlight
    "#a4fcb2", // 9 green glowing sheen
    "#ffffff", // 10 pure white pulse
    "#88eeff", // 11 cool cyan halo
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric plane coordinates (u left->right, v back->front, z up)
  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.62, 44.0 + u * 0.36 + v * 0.50 - z];
  }

  function branchUV(s, sign) {
    if (s <= 0.42) {
      const p = s / 0.42;
      return [-20 + p * 16, 0];
    }
    const p = (s - 0.42) / 0.58;
    const u0 = -4, v0 = 0, u1 = 6, v1 = 0, u2 = 4, v2 = sign * 19, u3 = 18, v3 = sign * 19;
    const ip = 1 - p;
    return [
      ip * ip * ip * u0 + 3 * ip * ip * p * u1 + 3 * ip * p * p * u2 + p * p * p * u3,
      ip * ip * ip * v0 + 3 * ip * ip * p * v1 + 3 * ip * p * p * v2 + p * p * p * v3,
    ];
  }

  function drawPipe3D(sign) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const [u, v] = branchUV(i / steps, sign);
      const sx = 39.5 + u * 0.90 - v * 0.62;
      const syBase = 44.0 + u * 0.36 + v * 0.50;
      for (let dx = -3; dx <= 3; dx++) {
        for (let z = 0; z <= 3; z++) setPx(sx + dx, syBase - z, 6);
        setPx(sx + dx, syBase - 4, dx < 0 ? 8 : 7);
      }
      setPx(sx, syBase - 5, 8);
    }
  }

  function drawPuck3D(cu, cv, rad, h, base, glow) {
    const step = 0.72;
    for (let dv = -rad; dv <= rad; dv += step) {
      for (let du = -rad; du <= rad; du += step) {
        const d = Math.hypot(du, dv);
        if (d > rad) continue;
        const sx = 39.5 + (cu + du) * 0.90 - (cv + dv) * 0.62;
        const syBase = 44.0 + (cu + du) * 0.36 + (cv + dv) * 0.50;
        if (d > rad - step * 1.4 && (du + dv > -rad * 0.4)) {
          for (let z = 0; z < h; z++) setPx(sx, syBase - z, (du + dv < -rad * 0.2) ? base + 1 : base);
        }
        const nd = d / rad;
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = base + 2;
        if (nd > 0.85 && dv > 0.2) c = base + 1;
        else if (lit > 0.42) c = base + 3;
        else if (lit < -0.35) c = base + 1;
        if (glow > 0.25) {
          if (nd < 0.38 + glow * 0.24) c = 10;
          else if (nd < 0.78) c = base + 3;
        } else if (Math.hypot(du + rad * 0.3, dv + rad * 0.3) < rad * 0.22) {
          c = 10;
        }
        setPx(sx, syBase - h, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // Draw back branch first (sign=-1), junction hub, front branch (sign=+1)
    drawPipe3D(-1);
    drawPuck3D(-4, 0, 4.6, 5.5, 6, 0);
    drawPipe3D(1);

    let leftGlow = 0, rightGlow = 0;
    if (p < 0.16) leftGlow = 1 - p / 0.16;
    if (p >= 0.70 && p < 0.96) rightGlow = Math.sin(((p - 0.70) / 0.26) * Math.PI);

    // White glowing energy comet splitting along elevated 3D pipes
    if (p >= 0.04 && p <= 0.76) {
      const s = Math.min(1, (p - 0.04) / 0.70);
      const signs = s > 0.42 ? [-1, 1] : [-1];
      for (const sgn of signs) {
        for (let lag = 0; lag < 12; lag++) {
          const ls = Math.max(0, s - lag * 0.015);
          const [u, v] = branchUV(ls, sgn);
          const r = lag < 3 ? 2.6 : (lag < 7 ? 2.0 : 1.4);
          const col = lag < 4 ? 10 : (lag < 8 ? 9 : 11);
          for (let dv = -r; dv <= r; dv += 0.65) {
            for (let du = -r; du <= r; du += 0.65) {
              if (Math.hypot(du, dv) <= r) {
                const [px, py] = iso(u + du, v + dv, 5.2);
                setPx(px, py, col);
              }
            }
          }
        }
      }
    }

    // Back-to-front puck nodes
    drawPuck3D(18, -19, 8.8, 9.0, 6, rightGlow);
    drawPuck3D(-20, 0, 10.0, 10.0, 2, leftGlow);
    drawPuck3D(18, 19, 8.8, 9.0, 6, rightGlow);

    // Crisp glowing floating rings around both right pucks on arrival
    if (rightGlow > 0.35) {
      for (const cv of [-19, 19]) {
        const rr = 10.8 + (1 - rightGlow) * 3.0;
        for (let a = 0; a < 16; a += 2) {
          const ang = (a / 16) * Math.PI * 2;
          const [px, py] = iso(18 + Math.cos(ang) * rr, cv + Math.sin(ang) * rr, 9.5);
          setPx(px, py, 9);
        }
      }
    }

    // 1px dark outline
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
return workflowbranch_iso;
},
function(){
const workflowloop_iso = (() => {
  // 自動ループ処理（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c1630", // 1 dark navy outline
    "#163a92", // 2 blue deep wall shadow
    "#2472e2", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#a6e4ff", // 5 cyan highlight
    "#ffffff", // 6 pure white comet core
    "#1898de", // 7 arc mid cyan-blue
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric plane coordinates tilted slightly for dramatic 3D loop readability
  function iso(u, v, z) {
    return [39.5 + u * 0.94 - v * 0.25, 43.0 + u * 0.20 + v * 0.56 - z];
  }

  function backArc(s) {
    const ang = Math.PI + s * Math.PI;
    return [Math.cos(ang) * 23.0, Math.sin(ang) * 20.5 - 3.0];
  }

  function frontArc(s) {
    const ang = s * Math.PI;
    return [Math.cos(ang) * 23.0, Math.sin(ang) * 20.5 + 3.0];
  }

  function drawArcRibbon(isBack) {
    const fn = isBack ? backArc : frontArc;
    const steps = 60;
    for (let i = 0; i <= 50; i++) {
      const [u, v] = fn(i / steps);
      const sx = 39.5 + u * 0.94 - v * 0.25;
      const syBase = 43.0 + u * 0.20 + v * 0.56;
      for (let z = 0; z <= 4; z++) {
        for (let dx = -3; dx <= 3; dx++) setPx(sx + dx, syBase - z, 2);
      }
      for (let dx = -3; dx <= 3; dx++) setPx(sx + dx, syBase - 5, v < 0 ? 4 : 7);
    }
    const tip = fn(0.95), prev = fn(0.75);
    const vx = tip[0] - prev[0], vy = tip[1] - prev[1];
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    for (let al = 0; al <= len; al += 0.8) {
      const hw = (1 - al / len) * 6.8;
      for (let pr = -hw; pr <= hw; pr += 0.8) {
        const u = prev[0] + ux * al + nx * pr;
        const v = prev[1] + uy * al + ny * pr;
        const sx = 39.5 + u * 0.94 - v * 0.25;
        const syBase = 43.0 + u * 0.20 + v * 0.56;
        for (let z = 0; z <= 4; z++) setPx(sx, syBase - z, 2);
        setPx(sx, syBase - 5, pr < -1.2 ? 4 : (pr > 1.5 ? 2 : 3));
      }
    }
  }

  function drawPuck(cu, cv, rad, h, glow) {
    const step = 0.72;
    for (let dv = -rad; dv <= rad; dv += step) {
      for (let du = -rad; du <= rad; du += step) {
        const d = Math.hypot(du, dv);
        if (d > rad) continue;
        const sx = 39.5 + (cu + du) * 0.94 - (cv + dv) * 0.25;
        const syBase = 43.0 + (cu + du) * 0.20 + (cv + dv) * 0.56;
        if (d > rad - step * 1.5 && dv > -rad * 0.3) {
          for (let z = 0; z < h; z++) setPx(sx, syBase - z, (du < -rad * 0.25 && z > 1) ? 3 : 2);
        }
        const nd = d / rad;
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = 4;
        if (nd > 0.85 && dv > 0.2) c = 3;
        else if (lit > 0.45) c = 5;
        else if (lit < -0.35) c = 3;
        if (glow > 0.2) {
          if (nd < 0.38 + glow * 0.22) c = 6;
          else if (nd < 0.74) c = 5;
        } else if (Math.hypot(du + 2.8, dv + 2.8) < 2.1) c = 6;
        setPx(sx, syBase - h, c);
      }
    }
  }

  function stampComet(p, wantBack) {
    for (let lag = 0; lag < 16; lag++) {
      const lp = (p - lag * 0.012 + 1) % 1;
      const onBack = lp < 0.5;
      if (onBack !== wantBack) continue;
      const [u, v] = onBack ? backArc(lp * 2) : frontArc((lp - 0.5) * 2);
      const r = lag < 4 ? 2.6 : (lag < 9 ? 2.0 : 1.5);
      const col = lag < 5 ? 6 : (lag < 11 ? 5 : 4);
      for (let dv = -r; dv <= r; dv += 0.65) {
        for (let du = -r; du <= r; du += 0.65) {
          if (Math.hypot(du, dv) <= r) {
            const [px, py] = iso(u + du, v + dv, 6.2);
            setPx(px, py, col);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    const dRight = Math.min(Math.abs(p - 0.5), 1 - Math.abs(p - 0.5));
    const dLeft = Math.min(p, 1 - p);
    const rightGlow = dRight < 0.14 ? 1 - dRight / 0.14 : 0;
    const leftGlow = dLeft < 0.14 ? 1 - dLeft / 0.14 : 0;

    // Back ribbon -> comet -> left/right pucks -> front ribbon -> comet
    drawArcRibbon(true);
    stampComet(p, true);
    drawPuck(-22.5, 0, 9.6, 10.5, leftGlow);
    drawPuck(22.5, 0, 9.6, 10.5, rightGlow);
    drawArcRibbon(false);
    stampComet(p, false);

    // 1px dark navy outline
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
return workflowloop_iso;
},
function(){
const apiconnect_iso = (() => {
  // API接続（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1626", // 1 dark outline
    "#143a94", // 2 blue deep shadow wall
    "#2472e2", // 3 blue vivid mid
    "#52b4ff", // 4 blue top bevel
    "#aee8ff", // 5 blue specular
    "#0e4e2c", // 6 green deep shadow wall
    "#1a984a", // 7 green rich mid
    "#48e06e", // 8 green top bevel
    "#a8fcb8", // 9 green specular
    "#62728e", // 10 metal shadow
    "#b8cae2", // 11 metal mid
    "#eef6ff", // 12 metal gleam
    "#ffe060", // 13 gold spark tip
    "#ffffff", // 14 pure white flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.88 - v * 0.68, 43.0 + u * 0.38 + v * 0.46 - z];
  }

  function drawIsoBlock(u0, u1, v0, v1, h, rad, base, roundSide) {
    const rU0 = roundSide === -1 ? u0 : u0 - 5;
    const rU1 = roundSide === 1 ? u1 : u1 + 5;
    for (let z = 0; z < h; z++) {
      for (let v = v0; v <= v1; v += 0.72) {
        for (let u = u0; u <= u1; u += 0.72) {
          if (!inRR(u, v, rU0, v0, rU1, v1, rad)) continue;
          const [px, py] = iso(u, v, z);
          setPx(px, py, (z < 3 || u > u1 - 2.0) ? base : base + 1);
        }
      }
    }
    for (let v = v0; v <= v1; v += 0.62) {
      for (let u = u0; u <= u1; u += 0.62) {
        if (!inRR(u, v, rU0, v0, rU1, v1, rad)) continue;
        const [px, py] = iso(u, v, h);
        let c = base + 2;
        if (v < v0 + 1.8 && u > u0 + 2 && u < u1 - 2) c = base + 3;
        else if (v > v1 - 1.5) c = base + 1;
        setPx(px, py, c);
      }
    }
    for (let u = u0 + 1; u <= u1 - 1; u += 0.8) {
      if (inRR(u, v1, rU0, v0, rU1, v1, rad)) {
        const [px, py] = iso(u, v1, h);
        setPx(px, py, 1);
      }
    }
  }

  function drawCable(u0, u1, base) {
    for (let z = 3.5; z <= 8.5; z++) {
      for (let v = -2.8; v <= 2.8; v += 0.75) {
        for (let u = u0; u <= u1; u += 0.75) {
          const [px, py] = iso(u, v, z);
          setPx(px, py, z >= 8 ? base + 2 : (z < 5 ? base : base + 1));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    let gap = 0, spark = 0;
    if (p < 0.30) gap = 4.6;
    else if (p < 0.42) gap = 4.6 * (1 - (p - 0.30) / 0.12);
    else if (p < 0.72) {
      gap = 0;
      if (p < 0.62) spark = Math.sin(((p - 0.42) / 0.20) * Math.PI);
    } else gap = 4.6 * Math.min(1, (p - 0.72) / 0.18);

    // 1. Blue upper-left plug cable & 3D body
    const pu1 = -gap - 0.4, pu0 = pu1 - 18.2;
    drawCable(Math.max(-29, pu0 - 7.5), pu0 + 1, 2);
    drawIsoBlock(pu0, pu1, -10.5, 10.5, 13.5, 5.5, 2, -1);

    if (gap > 0.5) {
      // Metallic collar rim + twin 3D silver prongs visible when separated
      for (let z = 1; z <= 12.5; z += 0.9) {
        for (let v = -9.8; v <= 9.8; v += 0.8) {
          const [px, py] = iso(pu1 + 0.6, v, z);
          setPx(px, py, z > 10.0 ? 12 : (z < 3 ? 10 : 11));
        }
      }
      for (const pv of [-4.8, 4.8]) {
        for (let z = 5; z <= 9.5; z += 0.8) {
          for (let v = pv - 1.7; v <= pv + 1.7; v += 0.7) {
            for (let u = pu1 + 1.2; u <= pu1 + 7.2; u += 0.7) {
              const [px, py] = iso(u, v, z);
              setPx(px, py, z >= 9 ? 12 : (z <= 5.5 ? 10 : 11));
            }
          }
        }
      }
    }

    // 2. Green lower-right socket cable, 3D housing & recessed holes when separated
    const su0 = gap + 0.8, su1 = su0 + 18.2;
    drawCable(su1 - 1, Math.min(29, su1 + 7.5), 6);
    drawIsoBlock(su0, su1, -11.0, 11.0, 14.5, 5.8, 6, 1);

    if (gap > 0.5) {
      for (let z = 1; z <= 13.5; z += 0.9) {
        for (let v = -10.2; v <= 10.2; v += 0.8) {
          const [px, py] = iso(su0 - 0.5, v, z);
          setPx(px, py, z > 11.0 ? 12 : (z < 3 ? 10 : 11));
        }
      }
      for (const pv of [-4.8, 4.8]) {
        for (let z = 4.5; z <= 10.0; z += 0.8) {
          for (let v = pv - 2.0; v <= pv + 2.0; v += 0.7) {
            const [px, py] = iso(su0 - 0.7, v, z);
            setPx(px, py, 1);
          }
        }
      }
    }

    // 3. Clean thin golden-white seam collar + vertical starburst sparks on snap!
    if (gap === 0 && spark > 0.1) {
      for (let z = 0; z <= 14.5; z += 0.7) {
        const [px1, py1] = iso(0.2, 10.9, z);
        setPx(px1, py1, 14);
        setPx(px1 - 1, py1, 13);
        setPx(px1 + 1, py1, 1);
      }
      for (let v = -10.8; v <= 10.8; v += 0.7) {
        const [px, py] = iso(0.2, v, 14.4);
        setPx(px, py, 14);
        setPx(px, py - 1, 13);
        setPx(px, py + 1, 1);
      }
      const dist = 16 + Math.round((1 - spark) * 4);
      for (const sgn of [-1, 1]) {
        const [sx, sy] = iso(0, 0, 7 + sgn * dist);
        for (let k = -3; k <= 3; k++) setPx(sx, sy + k, Math.abs(k) <= 1 ? 14 : 13);
        setPx(sx - 6, sy - sgn * 2, 13); setPx(sx - 8, sy, 14);
        setPx(sx + 6, sy - sgn * 2, 13); setPx(sx + 8, sy, 14);
      }
    } else if (gap > 0.6) {
      const [sx, sy] = iso(0, 0, 7);
      setPx(sx, sy, 13); setPx(sx, sy - 1, 14);
    } else {
      // Crisp dark seam line when locked together without spark
      for (let z = 0; z <= 14.5; z += 0.8) {
        const [px, py] = iso(0.2, 10.9, z);
        setPx(px, py, 1);
      }
      for (let v = -10.8; v <= 10.8; v += 0.8) {
        const [px, py] = iso(0.2, v, 14.4);
        setPx(px, py, 1);
      }
    }

    // 1px dark outline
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
return apiconnect_iso;
},
function(){
const pluginmodule_iso = (() => {
  // プラグイン拡張（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1626", // 1 dark outline
    "#163e98", // 2 blue deep wall
    "#2476e4", // 3 blue rich mid
    "#52b6ff", // 4 blue upper bevel
    "#b0e8ff", // 5 blue specular
    "#10522e", // 6 green deep wall
    "#1e9c4e", // 7 green rich mid
    "#4ee272", // 8 green upper bevel
    "#aefcbc", // 9 green specular
    "#303e58", // 10 lamp dark metal base
    "#8a9cba", // 11 lamp metal rim
    "#164e34", // 12 unlit dark green lens
    "#52f886", // 13 lit bright green glow
    "#f4fff6", // 14 pure white-mint core flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.68, 48.0 + u * 0.38 + v * 0.48 - z];
  }

  function drawExtrudedMask(u0, u1, v0, v1, h, maskFn, topColFn, wallColFn) {
    // Fast column-extrusion: evaluate 2D mask ONCE per (u,v), then drop vertical wall only on top!
    const step = 0.72;
    for (let v = v0; v <= v1; v += step) {
      for (let u = u0; u <= u1; u += step) {
        if (!maskFn(u, v)) continue;
        const edge = !maskFn(u + step, v) || !maskFn(u, v + step);
        const sx = 39.5 + u * 0.90 - v * 0.68;
        const syBase = 48.0 + u * 0.38 + v * 0.48;
        if (edge) {
          const wc = wallColFn(u, v, 4);
          const wcBot = wallColFn(u, v, 0);
          for (let z = 0; z < h; z++) {
            setPx(sx, syBase - z, z < 3 ? wcBot : wc);
          }
        }
        setPx(sx, syBase - h, topColFn(u, v));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    let gap = 0, ledGlow = 0;
    if (p < 0.24) gap = 6.0;
    else if (p < 0.38) gap = 6.0 * (1 - (p - 0.24) / 0.14);
    else if (p < 0.72) {
      gap = 0;
      ledGlow = Math.sin(((p - 0.38) / 0.34) * Math.PI);
    } else gap = 6.0 * Math.min(1, (p - 0.72) / 0.18);

    const h = 12;
    const bv0 = -13.5, bv1 = 13.5;

    const bu1 = -gap * 0.5 - 0.6, bu0 = bu1 - 21.0;
    const knobU = bu1 + 4.8, knobR = 6.0;
    const inBlue = (u, v) =>
      inRR(u, v, bu0, bv0, bu1, bv1, 4.0) ||
      (u >= bu1 - 2 && u <= bu1 + 2.5 && Math.abs(v) <= 3.6) ||
      Math.hypot(u - knobU, v) <= knobR;

    const gu0 = gap * 0.5 + 0.6, gu1 = gu0 + 21.0;
    const notchU = gu0 + 4.2, notchR = 6.8;
    const inGreen = (u, v) => {
      if (!inRR(u, v, gu0, bv0, gu1, bv1, 4.0)) return false;
      if (u < gu0 + 10.5 && Math.hypot(u - notchU, v) < notchR) return false;
      if (u < gu0 + 3.0 && Math.abs(v) < 4.3) return false;
      return true;
    };

    // Draw back-to-front blue piece then green piece (super fast!)
    drawExtrudedMask(
      bu0, bu1 + 11.2, bv0, bv1, h, inBlue,
      (u, v) => {
        if (gap === 0 && u > bu1 - 0.5 && Math.hypot(u + 0.7 - knobU, v) > knobR && u > bu1 + 0.6) return 1;
        if (u < bu0 + 3.0 || v < bv0 + 3.0) return 5;
        if (u > bu1 + 1.0 && Math.hypot(u - knobU, v) < knobR - 1.0) return u + v < knobU - 1.5 ? 5 : 4;
        return 4;
      },
      (u, v, z) => (z < 2 || u > bu1 - 1.5 || v > bv1 - 2.0) ? 2 : 3
    );

    drawExtrudedMask(
      gu0, gu1, bv0, bv1, h, inGreen,
      (u, v) => {
        if (u < gu0 + 11.5 && Math.hypot(u - notchU, v) < notchR + 1.2) return v < 0 ? 6 : 9;
        if (u < gu0 + 2.5 || v < bv0 + 3.0) return 9;
        if (u > gu1 - 2.5 || v > bv1 - 2.5) return 7;
        return 8;
      },
      (u, v, z) => {
        if (u < gu0 + 11.5 && Math.hypot(u - notchU, v) < notchR + 1.4) return 6;
        return (z < 2 || u > gu1 - 2.0) ? 6 : 7;
      }
    );

    if (gap === 0) {
      for (let v = bv0 + 0.5; v <= bv1 - 0.5; v += 0.7) {
        if (Math.abs(v) > 5.0) {
          const [px, py] = iso(0, v, h);
          setPx(px, py, 1);
        }
      }
    }

    // 3. Raised 3D connection status LED dome perched snugly on seam
    const [bx, by] = iso(0, 0, h + 1);
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5.4, dy / 3.0) <= 1.0) setPx(bx + dx, by + dy, dx < -1 ? 11 : 10);
      }
    }
    const lcx = bx, lcy = by - 5.5;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 5.5, dy / 5.8);
        if (d > 1.0) continue;
        let c = ledGlow > 0.2 ? 13 : 12;
        if (ledGlow > 0.2) {
          if (d < 0.45 + ledGlow * 0.25) c = 14;
          else if (dy > 2.2) c = 7;
        } else if (dx < -1 && dy < -1) c = 8;
        setPx(lcx + dx, lcy + dy, c);
      }
    }
    if (ledGlow > 0.4) {
      setPx(lcx, lcy - 9, 14);
      setPx(lcx - 9, lcy - 4, 13); setPx(lcx - 10, lcy - 5, 14);
      setPx(lcx + 9, lcy - 4, 13); setPx(lcx + 10, lcy - 5, 14);
    }

    // 1px dark outline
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
return pluginmodule_iso;
},
function(){
const toolbridge_iso = (() => {
  // ツール連携（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1828", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2476e4", // 3 blue rich mid
    "#52b6ff", // 4 blue upper bevel
    "#b0e8ff", // 5 blue specular
    "#0e4e2c", // 6 green deep wall
    "#1c9e4e", // 7 green rich mid
    "#4ce070", // 8 green upper bevel
    "#acfcbc", // 9 green specular
    "#1886ce", // 10 arc shadow
    "#4cd6ff", // 11 arc vivid cyan
    "#ffffff", // 12 white traveling light bead
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.34, 52.0 + u * 0.20 + v * 0.58 - z];
  }

  function inGear(du, dv, ang) {
    const r = Math.hypot(du, dv);
    if (r < 4.5 || r > 15.2) return false;
    const wave = Math.cos((Math.atan2(dv, du) + ang) * 8);
    return r <= (wave > 0.08 ? 15.2 : 10.8);
  }

  function inWrench(du, dv) {
    const ca = Math.cos(0.65), sa = Math.sin(0.65);
    const lx = du * ca - dv * sa;
    const ly = du * sa + dv * ca;
    const inShaft = Math.abs(ly) <= 3.8 && lx >= -10 && lx <= 14.0;
    const inEnd = Math.hypot(lx - 13.5, ly) <= 4.8;
    const inHead = Math.hypot(lx + 10.5, ly) <= 10.0;
    const inJaw = lx < -10.0 && Math.abs(ly) <= 4.2;
    const inJawBase = Math.hypot(lx + 10.5, ly) <= 4.2;
    return (inShaft || inEnd || inHead) && !inJaw && !inJawBase;
  }

  function arcPoint(s) {
    return [-16.5 + s * 33.0, 0, 12 + Math.sin(s * Math.PI) * 24.0];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const angPhase = (t / N) * Math.PI * 2;
    grid.fill(0);

    // 1. Thick 3D blue toothed gear resting flat on iso plane (left)
    const gU = -16.8, gV = 2.0, gearAng = Math.sin(angPhase) * 0.45;
    const step = 0.72;
    for (let dv = -16; dv <= 16; dv += step) {
      for (let du = -16; du <= 16; du += step) {
        if (!inGear(du, dv, gearAng)) continue;
        const edge = !inGear(du + step, dv, gearAng) || !inGear(du, dv + step, gearAng);
        const sx = 39.5 + (gU + du) * 0.90 - (gV + dv) * 0.34;
        const syBase = 52.0 + (gU + du) * 0.20 + (gV + dv) * 0.58;
        if (edge) {
          for (let z = 0; z < 8; z++) setPx(sx, syBase - z, (z < 2 || du > 6 || dv > 6) ? 2 : 3);
        }
        const lit = -(du * 0.45 + dv * 0.72) / 15.2;
        let c = lit > 0.35 ? 5 : (lit > 0.05 ? 4 : (lit < -0.35 ? 3 : 4));
        if (Math.hypot(du, dv) < 6.0 && dv < 0) c = 2;
        setPx(sx, syBase - 8, edge ? 1 : c);
      }
    }

    // 2. Thick 3D green open-end spanner wrench resting on iso plane (right)
    const wU = 17.2, wV = 2.0;
    const ca = Math.cos(0.65), sa = Math.sin(0.65);
    for (let dv = -20; dv <= 20; dv += step) {
      for (let du = -20; du <= 20; du += step) {
        if (!inWrench(du, dv)) continue;
        const edge = !inWrench(du + step, dv) || !inWrench(du, dv + step);
        const sx = 39.5 + (wU + du) * 0.90 - (wV + dv) * 0.34;
        const syBase = 52.0 + (wU + du) * 0.20 + (wV + dv) * 0.58;
        if (edge) {
          for (let z = 0; z < 7; z++) setPx(sx, syBase - z, (z < 2 || du > 6) ? 6 : 7);
        }
        const lx = du * ca - dv * sa, ly = du * sa + dv * ca;
        const lit = -(du * 0.42 + dv * 0.70) / 15;
        let c = lit > 0.38 ? 9 : (lit > -0.15 ? 8 : 7);
        if (Math.abs(ly) <= 1.2 && lx > -4 && lx < 9) c = 6;
        setPx(sx, syBase - 7, edge ? 1 : c);
      }
    }

    // 3. Elevated 3D cyan arch bridge soaring overhead
    for (let i = 0; i <= 70; i++) {
      const [au, av, az] = arcPoint(i / 70);
      const [cx, cy] = iso(au, av, az);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > 2.8) continue;
          setPx(cx + dx, cy + dy, dy < 0 ? 11 : 10);
        }
      }
    }
    for (const endS of [0, 1]) {
      const [au, av, az] = arcPoint(endS);
      const [ax, ay] = iso(au, av, az);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.3) setPx(ax + dx, ay + dy, dy < 0 ? 5 : 10);
        }
      }
    }

    // 4. White glowing light bead gliding back and forth along arch
    const beadS = 0.5 + 0.45 * Math.sin(angPhase);
    const dir = Math.cos(angPhase) >= 0 ? -1 : 1;
    for (let lag = 0; lag < 8; lag++) {
      const ls = Math.max(0.02, Math.min(0.98, beadS + dir * lag * 0.022));
      const [au, av, az] = arcPoint(ls);
      const [bx, by] = iso(au, av, az);
      const r = lag < 3 ? 2.9 : 1.9;
      const col = lag < 4 ? 12 : 5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= r) setPx(bx + dx, by + dy, col);
        }
      }
    }

    // 1px dark outline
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
return toolbridge_iso;
},
function(){
const eventhook_iso = (() => {
  // イベント通知連携（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10142a", // 1 dark outline
    "#163a94", // 2 blue deep wall
    "#2476e4", // 3 blue rich mid
    "#52b6ff", // 4 blue bright bevel
    "#aee8ff", // 5 blue specular
    "#9c560a", // 6 bronze-amber wall shadow
    "#e89e16", // 7 rich gold mid
    "#ffde44", // 8 vivid yellow-gold
    "#ffffea", // 9 pure white-gold flash
    "#36486c", // 10 unlit wire slate
    "#58c6ff", // 11 energized cyan wire
    "#ffffff", // 12 pure white core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function stampLine3D(x0, y0, x1, y1, r, c) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const px = x0 + (x1 - x0) * s, py = y0 + (y1 - y0) * s;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) setPx(px + dx, py + dy, dy > 1 ? 10 : c);
        }
      }
    }
  }

  const boltPts = [
    [25, 13], [35, 13], [27, 33], [40, 33], [18, 63], [26, 41], [14, 41]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 8) % N) / N;
    grid.fill(0);

    const boltFlash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : 0;

    // 1. Three fan-out slanted 3D output tubes leading to 3 right output pucks
    const dotPos = [[61, 20], [65, 41], [61, 61]];
    const dotStarts = [0.16, 0.28, 0.40];
    for (let i = 0; i < 3; i++) {
      const lit = p >= dotStarts[i] && p < 0.78;
      stampLine3D(39, 39, dotPos[i][0], dotPos[i][1], 2.2, lit ? 11 : 10);
    }

    // 2. Extruded 3D angled blue ring (back wall first)
    const cx = 27.5, cy = 39.0;
    const rOutX = 15.5, rOutY = 18.5, rInX = 9.5, rInY = 12.0;
    for (let d = 6; d >= 0; d--) {
      for (let y = 17; y <= 62; y++) {
        for (let x = 9; x <= 48; x++) {
          const dx = x - (cx + d * 0.85), dy = y - (cy + d * 0.45);
          const dOut = Math.hypot(dx / rOutX, dy / rOutY);
          const dIn = Math.hypot(dx / rInX, dy / rInY);
          if (dOut > 1.0 || dIn < 1.0) continue;
          let c;
          if (d > 0) c = d > 3 ? 2 : 3;
          else {
            const lit = -(dx * 0.45 + dy * 0.72) / 18;
            c = lit > 0.42 ? 5 : (lit > 0.12 ? 4 : (lit < -0.35 ? 2 : 3));
            if (dOut > 0.90 && dy > 0) c = 2;
          }
          setPx(x, y, c);
        }
      }
    }

    // 3. Thick 3D extruded golden lightning bolt piercing straight through ring!
    for (let d = 5; d >= 1; d--) {
      for (let y = 12; y <= 64; y++) {
        for (let x = 13; x <= 42; x++) {
          if (!inPoly(x, y, boltPts)) continue;
          setPx(x + d * 0.82, y + d * 0.48, d > 2 ? 6 : 7);
        }
      }
    }
    for (let y = 12; y <= 64; y++) {
      for (let x = 13; x <= 42; x++) {
        if (!inPoly(x, y, boltPts)) continue;
        let c = 8;
        if (boltFlash > 0.6 && x >= 22 && x <= 31 && y >= 22 && y <= 43) c = 9;
        else if (boltFlash > 0.3 && y < 30 && x < 30) c = 9;
        else if (y > 46 || x > 34) c = 7;
        else if (y < 23 && x < 28) c = 9;
        if (y > 54) c = 6;
        // Crisp 1px separator seam inside ring
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = x + ox, ny = y + oy;
          if (!inPoly(nx, ny, boltPts) && grid[ny * S + nx] >= 2 && grid[ny * S + nx] <= 5) {
            setPx(nx, ny, 1);
          }
        }
        setPx(x, y, c);
      }
    }

    // 4. Lower-right front ring lip overlapping bolt waist for true 3D threading
    for (let y = 44; y <= 60; y++) {
      for (let x = 26; x <= 45; x++) {
        const dx = x - cx, dy = y - cy;
        const dOut = Math.hypot(dx / rOutX, dy / rOutY);
        const dIn = Math.hypot(dx / rInX, dy / rInY);
        if (dOut > 1.0 || dIn < 1.0 || dx < 0 || dy < 7) continue;
        setPx(x, y, dIn < 1.15 ? 4 : (dy > 14 ? 2 : 3));
      }
    }

    // 5. Three 3D extruded cylindrical output nodes lighting top -> middle -> bottom
    for (let i = 0; i < 3; i++) {
      const [dxC, dyC] = dotPos[i];
      const st = dotStarts[i];
      const lit = p >= st && p < 0.78;
      const peak = p >= st && p < st + 0.14;
      for (let d = 4; d >= 0; d--) {
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const dist = Math.hypot(dx, dy);
            if (dist > 6.4) continue;
            let c;
            if (d > 0) c = 2;
            else if (lit) c = peak ? (dist < 3.0 ? 12 : (dist < 4.9 ? 9 : 8)) : (dist < 2.5 ? 12 : (dist < 4.4 ? 11 : 4));
            else c = dy < -1.8 ? 4 : (dy > 2.5 ? 2 : 3);
            setPx(dxC + dx + d * 0.75, dyC + dy + d * 0.45, c);
          }
        }
      }
    }

    // 1px dark outline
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
return eventhook_iso;
}
]);
