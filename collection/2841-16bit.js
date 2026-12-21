window.pixelBatch("2841-16bit",[
function(){
const headband_16bit = (() => {
  // カチューシャ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 18, 38],      // 1: dark outline
    [20, 30, 68],      // 2: navy cloth deep shadow
    [34, 52, 108],     // 3: navy mid
    [54, 80, 152],     // 4: navy lit
    [104, 134, 202],   // 5: soft gliding sheen on arch
    [136, 158, 198],   // 6: white bow cool blue-gray shade
    [186, 206, 232],   // 7: white bow mid shadow
    [232, 240, 252],   // 8: white bow lit
    [255, 254, 252]    // 9: pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bowBounce = Math.sin(ph * 2) * 1.1;
    const sheenAng = 155 + ((t / N) * 230); // soft sheen slides along arch!
    const cx = 31, cy = 41;

    // 1. Navy fabric-wrapped horseshoe headband arch
    for (let a = 148; a <= 392; a += 0.8) {
      const rad = (a * Math.PI) / 180;
      const rx = 20.5;
      const ry = 23.0;
      // Slightly wider crown tapering cleanly toward ear tips!
      const distTop = Math.abs(a - 270) / 122;
      const halfThick = 3.2 - distTop * 1.4;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      for (let th = -halfThick; th <= halfThick; th += 0.6) {
        const px = bx + Math.cos(rad) * th;
        const py = by + Math.sin(rad) * th;
        let c = 3;
        if (th > halfThick * 0.35 || a > 330) c = 2;
        else if (th < -halfThick * 0.35 && a < 310) c = 4;
        // Soft light gliding across arch fabric
        if (Math.abs(a - sheenAng) < 16 && th < halfThick * 0.25) {
          c = Math.abs(a - sheenAng) < 7 ? 5 : 4;
        }
        setPx(px, py, c);
      }
    }

    // 2. Cute crisp white ribbon bow perched on UPPER-RIGHT of arch!
    const bcx = 42, bcy = 20 + bowBounce;
    const ang = 0.62; // tilted along upper-right curve
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (let side of [-1, 1]) {
      for (let u = 2; u <= 11; u += 0.5) {
        const k = (u - 2) / 9;
        const hh = 2.0 + Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9) * 4.4;
        for (let v = -hh; v <= hh; v += 0.5) {
          const lx = side * u;
          const ly = v;
          const wx = bcx + (lx * cos - ly * sin);
          const wy = bcy + (lx * sin + ly * cos);
          let c = 8;
          if (v > hh * 0.45) c = 6;
          else if (v > 1.2) c = 7;
          else if (v < -hh * 0.4 && side === -1) c = 9;
          setPx(wx, wy, c);
        }
      }
    }
    // Small white bow center knot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          setPx(bcx + dx, bcy + dy, dx + dy > 1 ? 6 : (dx < 0 && dy < 0 ? 9 : 8));
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return headband_16bit;
},
function(){
const scrunchie_16bit = (() => {
  // シュシュ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 28, 56],      // 1: dark outline
    [126, 98, 168],    // 2: lavender deep fold shadow
    [164, 134, 206],   // 3: lavender mid shadow
    [204, 178, 236],   // 4: pastel lavender base
    [232, 214, 248],   // 5: soft lavender lit ruffle
    [252, 244, 255]    // 6: pure fluffy highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const expand = Math.sin(ph) * 1.8; // softly expands & contracts!
    const cx = 32, cy = 32;

    // Lush ruffled pleated pastel-lavender fabric scrunchie ring!
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        // Many soft billowing radial cloth ruffles rippling smoothly!
        const ruffle = Math.sin(ang * 11 + ph * 0.5) * 1.8 + Math.sin(ang * 7 - ph) * 1.0;
        const innerR = 8.4 + expand * 0.55 + Math.cos(ang * 11) * 0.7;
        const outerR = 22.0 + expand + ruffle;
        if (d < innerR || d > outerR) continue;

        const rFrac = (d - innerR) / Math.max(1, outerR - innerR); // 0 inner hole -> 1 outer edge
        // Deep radial fabric fold grooves radiating from center hole!
        const fold = Math.cos(ang * 11 + Math.sin(rFrac * 2.5) * 0.45 + ph * 0.25);
        const light = -Math.cos(ang - Math.PI * 0.75) * 0.45 + (1 - Math.abs(rFrac - 0.52) * 1.9) * 0.55;

        let c = 4;
        if (fold < -0.52 || rFrac < 0.14 || (dx + dy > 16 && rFrac > 0.7)) c = 2;
        else if (fold < -0.05 || (dx + dy > 8 && light < 0.15)) c = 3;
        else if (fold > 0.45 && light > 0.25 && rFrac > 0.25 && rFrac < 0.85) {
          c = (light > 0.55 && dx + dy < -2) ? 6 : 5;
        } else if (light > 0.35) c = 5;

        setPx(cx + dx, cy + dy, c);
      }
    }

    // Crisp 1px outer + inner hole outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return scrunchie_16bit;
},
function(){
const pearlnecklace_16bit = (() => {
  // 真珠のネックレス　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [38, 32, 50],      // 1: dark outline
    [136, 148, 178],   // 2: milky pearl cool shadow
    [186, 198, 222],   // 3: pearl soft mid-shadow
    [228, 232, 242],   // 4: lustrous milky pearl
    [248, 246, 242],   // 5: warm pearl cream sheen
    [255, 255, 255],   // 6: pure white pearl sparkle
    [152, 104, 22],    // 7: gold clasp shadow
    [232, 182, 54],    // 8: gold clasp vivid
    [255, 244, 176]    // 9: gold clasp glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function stampPearl(cx, cy, r, relayGlow) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        let c = 4;
        if (dx + dy > r * 0.65 || d > r - 0.5) c = 2;
        else if (dx + dy > 0.3) c = 3;
        else if (dx < 0 && dy < 0) c = 5;
        if (relayGlow) {
          c = (dx + dy < 0.8) ? 6 : 5;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Crisp specular pinpoint dot on top-left of each lustrous pearl!
    setPx(cx - 1, cy - 1, 6);
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const count = 19; // graceful oval strand of 19 lustrous round pearls!
    // Relay wave index traveling left -> right across pearls
    const relayPos = (t / N) * (count + 4);

    // 1. Slender hidden cord connecting pearls
    const pearls = [];
    for (let i = 0; i < count; i++) {
      // Sweep from bottom-right clasp around loop leaving top clasp gap at top (270 deg)
      const u = i / (count - 1); // 0 left of clasp -> 1 right of clasp
      // Angle goes from -70 deg counter-clockwise down around +90 deg to -110 deg (actually left->bottom->right!)
      const deg = 248 - u * 316; // 248 (top-left) -> 90 (bottom) -> -68 (top-right)
      const rad = (deg * Math.PI) / 180;
      const px = 32 + Math.cos(rad) * 20.5;
      const py = 32 + Math.sin(rad) * 20.5;
      // Gently graduated pearl size: slightly larger at front bottom!
      const r = 2.6 + (Math.sin(rad) * 0.5 + 0.5) * 0.9;
      pearls.push({ x: px, y: py, r, i });
    }

    // Gold clasp joining top ends!
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((Math.abs(dx) / 4.2) ** 2 + (dy / 2.3) ** 2 <= 1.0) {
          let c = 8;
          if (dx > 1 || dy > 1) c = 7;
          else if (dx < 0 && dy < 0) c = 9;
          setPx(32 + dx, 12.5 + dy, c);
        }
      }
    }

    // Stamp pearls left -> right with glossy light relay!
    for (const p of pearls) {
      const glow = Math.abs(p.i - relayPos) < 1.35;
      stampPearl(p.x, p.y, p.r, glow);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Sparkle star above currently glistening pearl!
    const ai = Math.floor(relayPos);
    if (ai >= 0 && ai < pearls.length) {
      const ap = pearls[ai];
      const gx = Math.round(ap.x - 1);
      const gy = Math.round(ap.y - 1);
      out[gy * S + gx] = 6;
      if (t % 2 === 0) {
        if (gy > 1) out[(gy - 1) * S + gx] = 6;
        if (gy < S - 2) out[(gy + 1) * S + gx] = 6;
        if (gx > 1) out[gy * S + gx - 1] = 6;
        if (gx < S - 2) out[gy * S + gx + 1] = 6;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return pearlnecklace_16bit;
},
function(){
const dropearring_16bit = (() => {
  // 揺れるピアス　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 22, 42],      // 1: dark outline
    [138, 92, 20],     // 2: gold hoop deep shadow
    [206, 152, 40],    // 3: gold mid
    [248, 206, 76],    // 4: bright gold hoop
    [255, 244, 174],   // 5: gold glint
    [18, 48, 128],     // 6: sapphire gem deep shadow
    [34, 90, 198],     // 7: sapphire blue base
    [76, 158, 248],    // 8: sapphire bright facet
    [168, 224, 255],   // 9: icy blue glint facet
    [255, 255, 255]    // 10: pure gem sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawEarring(hx, hy, ang, sparkle) {
    // 1. Delicate slender gold hoop loop hanging cleanly at top
    for (let a = 0; a < 360; a += 5) {
      const rad = (a * Math.PI) / 180;
      const px = hx + Math.cos(rad) * 6.5;
      const py = hy + Math.sin(rad) * 6.5;
      let c = (a > 20 && a < 160) ? 2 : ((a > 190 && a < 300) ? 5 : 4);
      setPx(px, py, c);
      setPx(px + Math.cos(rad) * 0.9, py + Math.sin(rad) * 0.9, c === 5 ? 4 : 3);
    }

    // 2. Small gold connecting jump ring & faceted teardrop blue gem swinging like pendulum!
    const pivX = hx, pivY = hy + 7.0;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    // Jump link & bezel crown
    for (let ly = 0; ly <= 6; ly++) {
      const lx = 0;
      setPx(pivX + lx * cos - ly * sin, pivY + lx * sin + ly * cos, ly % 2 === 0 ? 5 : 3);
    }

    // Faceted blue teardrop gem suspended below jump ring
    for (let ly = 5; ly <= 29; ly++) {
      const u = (ly - 5) / 24; // 0 pointed top -> 1 bulbous bottom
      const hw = u < 0.65
        ? Math.pow(u / 0.65, 0.85) * 7.8
        : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 7.8;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        if (Math.abs(lx) > hw) continue;
        const nx = lx / Math.max(1, hw);
        let c = 7;
        // Faceted sapphire jewel shading!
        if (Math.abs(lx) > hw - 1.3 && u > 0.2 && u < 0.9) {
          c = (nx > 0 || u > 0.78) ? 6 : 8;
        } else if (nx > 0.35 || u > 0.82) {
          c = 6;
        } else if (u < 0.45 && nx < 0.15) {
          c = 9;
        } else if (Math.abs(nx + 0.2) < 0.35 && u > 0.35 && u < 0.75) {
          c = 8;
        }
        if (u > 0.55 && u < 0.75 && nx > -0.1 && nx < 0.4) c = 8;
        // Gold tip cap gripping top of teardrop!
        if (u < 0.16) c = lx > 0 ? 2 : 5;
        const wx = pivX + (lx * cos - ly * sin);
        const wy = pivY + (lx * sin + ly * cos);
        setPx(wx, wy, c);
      }
    }

    // Crisp sparkle star at top-left facet of teardrop!
    if (sparkle) {
      const sx = Math.round(pivX + (-2.5 * cos - 17 * sin));
      const sy = Math.round(pivY + (-2.5 * sin + 17 * cos));
      setPx(sx, sy, 10);
      setPx(sx - 1, sy, 10); setPx(sx + 1, sy, 10);
      setPx(sx, sy - 1, 10); setPx(sx, sy + 1, 10);
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const swingL = Math.sin(ph) * 0.22;
    const swingR = Math.sin(ph + Math.PI) * 0.22; // alternate pendulum swing!
    const spL = (t % 24 >= 3 && t % 24 <= 9);
    const spR = (t % 24 >= 15 && t % 24 <= 21);

    drawEarring(19, 17, swingL, spL);
    drawEarring(45, 17, swingR, spR);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return dropearring_16bit;
},
function(){
const silverbracelet_16bit = (() => {
  // 銀のバングル　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 46],      // 1: dark outline
    [82, 94, 118],     // 2: silver deep cool shadow
    [136, 150, 178],   // 3: silver mid shadow
    [192, 204, 224],   // 4: silver polished base
    [232, 240, 250],   // 5: silver bright sheen
    [255, 255, 255]    // 6: pure white gliding gloss band
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const glintAng = ((t / N) * 360); // bright white highlight circles smoothly around cuff!
    const cx = 32, cy = 31;

    // 3/4 slightly top-down open-cuff glossy silver bangle!
    // Gap opens toward bottom-right front (around 50..102 deg)
    const startA = 104, endA = 414;
    const rx = 21.5, ry = 13.5;

    function angDiff(a, b) {
      let d = ((a - b) % 360 + 540) % 360 - 180;
      return Math.abs(d);
    }

    // Draw back half first (180..360) then front half so inner/outer rim depth reads crisply!
    for (let layer = 0; layer < 2; layer++) {
      for (let a = startA; a <= endA; a += 0.6) {
        const na = a % 360;
        const isFront = (na >= 0 && na <= 180);
        if ((layer === 0 && isFront) || (layer === 1 && !isFront)) continue;

        const rad = (na * Math.PI) / 180;
        const bx = cx + Math.cos(rad) * rx;
        const by = cy + Math.sin(rad) * ry;
        const bandH = isFront ? 8.2 : 6.2; // thicker visible outer cuff wall on front!
        const gd = angDiff(na, glintAng);

        for (let h = -2; h <= bandH; h += 0.6) {
          for (let w = -1.6; w <= 1.6; w += 0.7) {
            const px = bx + Math.cos(rad) * w;
            const py = by + h;
            let c = 4;
            if (!isFront) {
              // Inside inner face visible across back curve!
              if (h < -0.5) c = 5;
              else if (h > 4.2) c = 2;
              else c = 3;
            } else {
              // Shiny outer cylindrical wall!
              if (h < 0.2) c = 5;
              else if (h > bandH - 1.8) c = 2;
              else if (h > bandH - 3.6) c = 3;
              else if (h < 2.8) c = 5;
            }
            // Circling strong white specular ribbon!
            if (gd < 24) {
              c = gd < 11 ? 6 : 5;
            }
            // Clean rounded end caps framing the open cuff gap!
            if (a < startA + 5 || a > endA - 5) {
              c = h < 1.5 ? 6 : (h > bandH - 2 ? 2 : 4);
            }
            setPx(px, py, c);
          }
        }
      }
    }

    // Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Crisp glint cross along active highlight spot
    if (glintAng > 180 || glintAng < 50 || glintAng > 106) {
      const grad = (glintAng * Math.PI) / 180;
      const gx = Math.round(cx + Math.cos(grad) * rx);
      const gy = Math.round(cy + Math.sin(grad) * ry + 2);
      if (gx > 2 && gx < S - 2 && gy > 2 && gy < S - 2 && out[gy * S + gx] !== 0) {
        out[gy * S + gx] = 6;
        out[(gy - 1) * S + gx] = 6;
        out[(gy + 1) * S + gx] = 6;
        out[gy * S + gx - 1] = 6;
        out[gy * S + gx + 1] = 6;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return silverbracelet_16bit;
},
function(){
const corsage_16bit = (() => {
  // コサージュ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 30],      // 1: dark outline
    [138, 42, 74],     // 2: sakura rose deep shadow
    [206, 88, 124],    // 3: rose mid pink
    [248, 162, 186],   // 4: pale cherry blossom pink
    [255, 212, 226],   // 5: bright petal rim
    [38, 98, 60],      // 6: green leaf shadow
    [68, 152, 92],     // 7: leaf mid
    [122, 198, 132],   // 8: leaf lit
    [164, 178, 208],   // 9: white pearl/ribbon cool shadow
    [232, 238, 248],   // 10: pearl/satin mid
    [255, 255, 255]    // 11: pure white sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawLeaf(lx, ly, ang, len, wid) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.7) {
      const k = u / len;
      const hw = Math.sin(k * Math.PI) * wid;
      for (let v = -hw; v <= hw; v += 0.7) {
        let c = 7;
        if (Math.abs(v) < 0.6) c = 6; // center vein
        else if (v > hw * 0.45 || k > 0.78) c = 6;
        else if (v < -hw * 0.25 && k < 0.7) c = 8;
        setPx(lx + u * cos - v * sin, ly + u * sin + v * cos, c);
      }
    }
  }

  function drawPearl(px, py, glow) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) {
          let c = 10;
          if (dx + dy > 1.2) c = 9;
          else if (dx < 0 && dy < 0) c = 11;
          if (glow && dx + dy < 1) c = 11;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const petalSway = Math.sin(ph) * 0.9;
    const ribWave = Math.sin(ph - 0.6) * 2.2;
    const cx = 32, cy = 24;

    // 1. Two slender trailing satin ribbons waving gracefully below!
    for (const side of [-1, 1]) {
      for (let j = 0; j < 26; j++) {
        const u = j / 25;
        const rx = cx + side * (2.5 + u * 6.5) + ribWave * Math.pow(u, 1.3);
        const ry = 31 + j;
        for (let w = -2.2; w <= 2.2; w += 0.65) {
          if (j > 21 && Math.abs(w) < (j - 21) * 0.45) continue;
          setPx(rx + w, ry, w > 0.5 ? 9 : (w < -0.6 ? 11 : 10));
        }
      }
    }

    // 2. Crisp emerald green leaves fanning around blossom!
    drawLeaf(cx - 5, cy + 4, 2.55, 16, 5.2);
    drawLeaf(cx + 5, cy + 4, 0.58, 16, 5.2);
    drawLeaf(cx - 2, cy - 4, -2.25, 14, 4.4);
    drawLeaf(cx + 6, cy - 3, -0.55, 14, 4.4);

    // 3. Soft layered cherry-pink rose rosette petals!
    const rx = cx + petalSway;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const lobe = 11.4 + Math.sin(a * 5 + ph * 0.25) * 1.4;
        if (d > lobe) continue;
        // Layered spiral rose petals!
        const spiral = Math.sin(d * 1.45 - a * 2.5);
        let c = 4;
        if (d < 3.0) {
          c = spiral > 0 ? 3 : 2;
        } else if (spiral < -0.55) {
          c = 2; // deep velvety petal crease!
        } else if (spiral < -0.05) {
          c = 3;
        } else if (d > lobe - 2.2 && dx + dy < 4) {
          c = 5;
        } else if (spiral > 0.5 && dx + dy < 2) {
          c = 5;
        }
        setPx(rx + dx, cy + dy, c);
      }
    }

    // 4. Tiny glistening white pearls nestled around rose!
    const p1 = (t % 24 >= 3 && t % 24 <= 9);
    const p2 = (t % 24 >= 14 && t % 24 <= 20);
    drawPearl(cx - 10, cy + 9, p1);
    drawPearl(cx + 11, cy - 6, p2);
    drawPearl(cx + 10, cy + 8, p1);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return corsage_16bit;
},
function(){
const choker_16bit = (() => {
  // チョーカー　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 16, 26],      // 1: dark outline
    [28, 28, 42],      // 2: black velvet deep shadow
    [46, 46, 66],      // 3: black velvet mid
    [76, 78, 102],     // 4: soft velvet rim sheen
    [168, 134, 48],    // 5: gold bezel shadow
    [244, 206, 86],    // 6: gold bezel bright
    [118, 16, 36],     // 7: ruby deep edge
    [194, 30, 56],     // 8: ruby mid red
    [248, 72, 96],     // 9: glowing ruby core
    [255, 198, 208],   // 10: radiant ruby heart
    [255, 255, 255]    // 11: crisp gem sparkle
  ];

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    temp.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.065; // band tilts gently & settles back!
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5; // glowing ruby inner pulse!
    const cx = 32, cy = 30;
    const rx = 22.0, ry = 10.2;

    // 1. Back inner velvet ribbon arc (dark recessed 3D collar ring)
    for (let a = 180; a <= 360; a += 0.9) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      for (let h = 0; h <= 7; h++) {
        setPx(bx, by + h, h === 0 ? 4 : (h > 4 ? 2 : 3));
      }
    }

    // 2. Front sleek black velvet ribbon band!
    for (let a = 0; a <= 180; a += 0.7) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      for (let h = 0; h <= 9; h++) {
        let c = 3;
        if (h === 0) c = 4;
        else if (h >= 7 || a < 28 || a > 152) c = 2;
        else if (h === 2 && a > 50 && a < 125) c = 4; // subtle velvet sheen stripe
        setPx(bx, by + h, c);
      }
    }

    // 3. Center small round crimson ruby cabochon in slender gold bezel!
    const gx = cx, gy = cy + 14.5;
    // Gold bezel ring
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2 && d > 4.6) {
          setPx(gx + dx, gy + dy, dx + dy > 2 ? 5 : 6);
        } else if (d <= 4.6) {
          // Glowing crimson gem lighting from deep inside!
          let c = 8;
          if (d > 3.6) c = 7;
          else if (d < 2.2) c = pulse > 0.45 ? 10 : 9;
          else if (pulse > 0.7) c = 9;
          setPx(gx + dx, gy + dy, c);
        }
      }
    }
    setPx(gx - 2, gy - 2, 11);

    // Subtle whole-choker gentle tilt
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rrx = x - cx, rry = y - cy;
        const sx = Math.round(rrx * cos + rry * sin + cx);
        const sy = Math.round(-rrx * sin + rry * cos + cy);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const c = grid[sy * S + sx];
          if (c) temp[y * S + x] = c;
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (temp[idx] !== 0) out[idx] = temp[idx];
        else if (
          temp[idx - 1] !== 0 || temp[idx + 1] !== 0 ||
          temp[idx - S] !== 0 || temp[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return choker_16bit;
},
function(){
const tiara_16bit = (() => {
  // ティアラ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 48],      // 1: dark outline
    [94, 108, 134],    // 2: silver filigree shadow
    [152, 166, 194],   // 3: silver mid
    [206, 218, 238],   // 4: silver bright
    [250, 252, 255],   // 5: pure silver highlight
    [34, 104, 168],    // 6: aqua gem deep edge
    [72, 168, 228],    // 7: sky blue gem base
    [156, 224, 255],   // 8: icy gem facet
    [255, 255, 255]    // 9: pure gem / pearl sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawSpark(cx, cy, r) {
    setPx(cx, cy, 9);
    for (let i = 1; i <= r; i++) {
      setPx(cx - i, cy, 9);
      setPx(cx + i, cy, 9);
      setPx(cx, cy - i, 9);
      setPx(cx, cy + i, 9);
    }
  }

  function drawPearl(px, py, glow) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 1.8) {
          setPx(px + dx, py + dy, glow ? 9 : (dx + dy > 1 ? 2 : (dx < 0 ? 5 : 4)));
        }
      }
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const cx = 32;
    const shineX = 4 + ((t / N) * 58); // smooth shimmer wave gliding across silver filigree!

    // 1. Curved slender silver tiara base band!
    for (let x = 8; x <= 56; x++) {
      const nx = (x - cx) / 24;
      const by = 45 - Math.round((1 - nx * nx) * 4.5);
      const gl = Math.abs(x - shineX) < 3.2;
      setPx(x, by, gl ? 9 : (nx > 0.35 ? 3 : 5));
      setPx(x, by + 1, gl ? 5 : 4);
      setPx(x, by + 2, nx > 0.35 ? 2 : 3);
    }

    // 2. Delicate symmetrical scrolling filigree silver arches rising to central peak!
    // Center crown heart-scroll arch
    for (let a = 180; a <= 360; a += 1.5) {
      const rad = (a * Math.PI) / 180;
      const px = cx + Math.cos(rad) * 8.5;
      const py = 40 + Math.sin(rad) * 23.0;
      setPx(px, py, a > 290 ? 3 : 5);
      setPx(px + Math.cos(rad), py + Math.sin(rad), a > 270 ? 2 : 4);
    }
    // Mid flanking filigree arches
    for (const side of [-1, 1]) {
      for (let a = 180; a <= 360; a += 2) {
        const rad = (a * Math.PI) / 180;
        const px = cx + side * 12 + Math.cos(rad) * 6.5;
        const py = 42 + Math.sin(rad) * 14.5;
        setPx(px, py, side === 1 ? 3 : 5);
        setPx(px + Math.cos(rad), py + Math.sin(rad), side === 1 ? 2 : 4);
      }
      // Outer graceful curl arch
      for (let a = 180; a <= 360; a += 2.5) {
        const rad = (a * Math.PI) / 180;
        const px = cx + side * 19 + Math.cos(rad) * 4.5;
        const py = 44 + Math.sin(rad) * 8.5;
        setPx(px, py, side === 1 ? 3 : 4);
        setPx(px + side, py, 2);
      }
    }

    // 3. Central tall sky-blue teardrop gemstone bezel!
    const gx = cx, gy = 30;
    for (let ly = -9; ly <= 9; ly++) {
      const u = (ly + 9) / 18;
      const hw = u < 0.65
        ? Math.pow(u / 0.65, 0.85) * 5.8
        : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 5.8;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        if (Math.abs(lx) > hw) continue;
        let c = 7;
        if (Math.abs(lx) > hw - 1.0) c = lx > 0 ? 6 : 8;
        else if (u < 0.4 && lx < 1) c = 8;
        else if (u > 0.72) c = 6;
        setPx(gx + lx, gy + ly, c);
      }
    }

    // 4. Sequentially twinkling small milky-white pearls & apex sparkle!
    const seq = t % 48;
    const gL = (seq >= 0 && seq <= 12);
    const gC = (seq >= 15 && seq <= 29);
    const gR = (seq >= 32 && seq <= 45);

    drawPearl(cx, 16, gC);
    drawPearl(cx - 12, 27, gL);
    drawPearl(cx + 12, 27, gR);
    drawPearl(cx - 19, 35, gL);
    drawPearl(cx + 19, 35, gR);
    drawPearl(cx - 7, 39, Math.abs(cx - 7 - shineX) < 3.0);
    drawPearl(cx + 7, 39, Math.abs(cx + 7 - shineX) < 3.0);

    // Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Post-outline twinkling star glints!
    if (gC && seq >= 18 && seq <= 25) drawSpark(cx - 1, 27, 2);
    if (gL && seq >= 3 && seq <= 9) drawSpark(cx - 12, 27, 1);
    if (gR && seq >= 35 && seq <= 41) drawSpark(cx + 12, 27, 1);
    // Transfer post-outline sparkles into out!
    for (let i = 0; i < S * S; i++) {
      if (grid[i] === 9 && out[i] !== 9) out[i] = 9;
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return tiara_16bit;
},
function(){
const penlight_16bit = (() => {
  // ペンライト　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  function lerpRgb(a, b, u) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * u),
      Math.round(a[1] + (b[1] - a[1]) * u),
      Math.round(a[2] + (b[2] - a[2]) * u)
    ];
  }

  function colorForPhase(u) {
    // Smooth cycle: red -> blue -> yellow -> red
    const red = [248, 56, 82];
    const blue = [56, 146, 255];
    const yellow = [255, 224, 52];
    if (u < 1 / 3) return lerpRgb(red, blue, u * 3);
    if (u < 2 / 3) return lerpRgb(blue, yellow, (u - 1 / 3) * 3);
    return lerpRgb(yellow, red, (u - 2 / 3) * 3);
  }

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    temp.fill(0);
    out.fill(0);
    const uCol = t / N;
    const base = colorForPhase(uCol);
    const deep = [Math.round(base[0] * 0.62), Math.round(base[1] * 0.62), Math.round(base[2] * 0.68)];
    const lit = [Math.min(255, Math.round(base[0] + (255 - base[0]) * 0.48)), Math.min(255, Math.round(base[1] + (255 - base[1]) * 0.48)), Math.min(255, Math.round(base[2] + (255 - base[2]) * 0.48))];
    const core = [Math.min(255, Math.round(base[0] + (255 - base[0]) * 0.85)), Math.min(255, Math.round(base[1] + (255 - base[1]) * 0.85)), Math.min(255, Math.round(base[2] + (255 - base[2]) * 0.85))];
    const halo = [Math.round(base[0] * 0.65 + 222 * 0.35), Math.round(base[1] * 0.65 + 229 * 0.35), Math.round(base[2] * 0.65 + 240 * 0.35)];

    const PAL = [
      [0, 0, 0],         // 0: empty
      [26, 24, 42],      // 1: dark outline
      [134, 154, 194],   // 2: white handle cool shadow
      [186, 206, 232],   // 3: white handle mid shadow
      [232, 240, 252],   // 4: white handle lit
      [255, 254, 252],   // 5: pure white highlight
      [126, 138, 166],   // 6: silver ring shadow
      [212, 224, 240],   // 7: silver ring lit
      deep,              // 8: LED dark edge
      base,              // 9: LED vivid main
      lit,               // 10: LED glowing inner
      core,              // 11: LED white-hot center
      halo               // 12: crisp opaque outer LED glow rim
    ];

    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.24; // waved left-right happily like at a concert!
    const cx = 36, pivY = 58;

    // 1. White sculpted penlight grip handle (NO text/hand!)
    for (let y = 41; y <= 60; y++) {
      const u = (y - 41) / 19;
      const hw = 5.4 - Math.sin(u * Math.PI * 0.8) * 0.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const lx = (x - cx) / hw;
        let c = 4;
        if (y === 41 || y === 42) c = lx > 0.3 ? 6 : 7; // metallic collar ring
        else if (y >= 58) c = lx > 0.2 ? 6 : 7; // end cap
        else if (lx > 0.48) c = 2;
        else if (lx > 0.15) c = 3;
        else if (lx < -0.35) c = 5;
        setPx(x, y, c);
      }
    }
    // Small push button on front of grip handle
    setPx(cx - 1, 47, 9); setPx(cx, 47, 9);
    setPx(cx - 1, 48, 8); setPx(cx, 48, 8);

    // 2. Glowing cylindrical transparent acrylic wand barrel (100% opaque RGB!)
    for (let y = 9; y <= 40; y++) {
      const u = (y - 9) / 31;
      const hw = y < 14 ? 5.0 + Math.sin(((y - 9) / 5) * Math.PI * 0.5) * 1.4 : 6.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const lx = (x - cx) / hw;
        let c = 9;
        if (Math.abs(lx) > 0.78) c = 8;
        else if (Math.abs(lx) < 0.28) c = 11;
        else if (Math.abs(lx) < 0.58) c = 10;
        // Glossy vertical acrylic specular line running down left side of barrel!
        if (lx > -0.68 && lx < -0.45 && y > 13 && y < 38) c = 5;
        setPx(x, y, c);
      }
    }

    // Rotate whole penlight gently from handle bottom pivot (36, 58)
    const cos = Math.cos(wave), sin = Math.sin(wave);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - cx, ry = y - pivY;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + pivY);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const c = grid[sy * S + sx];
          if (c) temp[y * S + x] = c;
        }
      }
    }

    // Crisp 1px dark outline (clean silhouette without scattered floating aura dots!)
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (temp[idx] !== 0) {
          out[idx] = temp[idx];
        } else if (
          temp[idx - 1] !== 0 || temp[idx + 1] !== 0 ||
          temp[idx - S] !== 0 || temp[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return penlight_16bit;
},
function(){
const cheerfan_16bit = (() => {
  // 応援うちわ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 22, 36],      // 1: dark outline
    [32, 32, 46],      // 2: black fan surface dark
    [48, 48, 66],      // 3: black fan surface mid
    [74, 74, 96],      // 4: fan subtle sheen
    [138, 158, 198],   // 5: white frill cool blue-gray shade
    [192, 208, 232],   // 6: white frill mid shadow
    [234, 242, 252],   // 7: white frill lit
    [255, 254, 252],   // 8: pure white highlight
    [196, 146, 22],    // 9: yellow star edge shade
    [250, 210, 54],    // 10: bright yellow star
    [255, 246, 154],   // 11: star sparkle glint
    [192, 68, 114],    // 12: pink heart edge shade
    [248, 114, 158],   // 13: vibrant pastel pink heart
    [255, 194, 214]    // 14: pink heart gloss
  ];

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    temp.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.22; // cheerfully waved left-right from handle base!
    const starGlint = (t % 24 >= 5 && t % 24 <= 12);
    const cx = 36, fcy = 31;

    // 1. Sturdy black uchiwa fan handle pointing straight down
    for (let y = 48; y <= 63; y++) {
      const hw = y >= 61 ? 3.8 : 3.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        setPx(x, y, x > cx ? 2 : (x < cx - 1 ? 4 : 3));
      }
    }

    // 2. Plump scalloped WHITE FRILL border framing the round fan!
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx / 1.04, dy / 0.96);
        const ang = Math.atan2(dy, dx);
        const scallop = 21.8 + Math.sin(ang * 18) * 1.9;
        if (d <= scallop && d >= 16.5) {
          // Pleated white frills with crisp blue-gray shadow folds so they pop!
          const fold = Math.cos(ang * 18);
          let c = 7;
          if (dy > 10 || fold < -0.45 || d < 18.0) c = 5;
          else if (fold < 0.05 || dy > 4) c = 6;
          else if (fold > 0.4 && dy < 4) c = 8;
          setPx(cx + dx, fcy + dy, c);
        }
      }
    }

    // 3. Round matte-black cheer fan face (NO text!)
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx / 1.04, dy / 0.96);
        if (d <= 17.6) {
          let c = 3;
          if (d > 16.2) c = 1; // crisp inner rim dividing frill & black face
          else if (dx + dy > 10) c = 2;
          else if (dx + dy < -10) c = 4;
          setPx(cx + dx, fcy + dy, c);
        }
      }
    }

    // 4. Sticker 1: Bright yellow 5-point star (upper-left of black face!)
    const sx = cx - 6, sy = fcy - 4;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + Math.PI / 2;
        const starR = 5.4 + Math.cos(a * 5) * 3.1;
        if (d <= starR) {
          let c = 10;
          if (dx + dy > 3.5) c = 9;
          else if (starGlint || (dx < -1 && dy < -1)) c = 11;
          setPx(sx + dx, sy + dy, c);
        }
      }
    }

    // 5. Sticker 2: Cute vivid pastel-pink heart (lower-right of black face!)
    const hx = cx + 6, hy = fcy + 5;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const x = dx / 4.8;
        const y = -(dy - 0.5) / 4.5;
        const v = (x * x + y * y - 1);
        if (v * v * v - x * x * y * y * y <= 0) {
          let c = 13;
          if (dx + dy > 3.2) c = 12;
          else if (dx < -1 && dy < -1) c = 14;
          setPx(hx + dx, hy + dy, c);
        }
      }
    }

    // Rotate fan cheerfully around handle grip base (36, 60)
    const pivX = cx, pivY = 60;
    const cos = Math.cos(wave), sin = Math.sin(wave);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - pivX, ry = y - pivY;
        const srcX = Math.round(rx * cos + ry * sin + pivX);
        const srcY = Math.round(-rx * sin + ry * cos + pivY);
        if (srcX >= 0 && srcX < S && srcY >= 0 && srcY < S) {
          const c = grid[srcY * S + srcX];
          if (c) temp[y * S + x] = c;
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (temp[idx] !== 0) out[idx] = temp[idx];
        else if (
          temp[idx - 1] !== 0 || temp[idx + 1] !== 0 ||
          temp[idx - S] !== 0 || temp[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Sparkle cross on star sticker when glinting!
    if (starGlint && (t % 24 >= 7 && t % 24 <= 10)) {
      const gx = Math.round(pivX + ((sx - pivX) * cos - (sy - pivY) * sin));
      const gy = Math.round(pivY + ((sx - pivX) * sin + (sy - pivY) * cos));
      out[gy * S + gx] = 8;
      out[(gy - 1) * S + gx] = 11; out[(gy + 1) * S + gx] = 11;
      out[gy * S + gx - 1] = 11; out[gy * S + gx + 1] = 11;
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return cheerfan_16bit;
}
]);
