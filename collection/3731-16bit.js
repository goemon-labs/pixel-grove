window.pixelBatch("3731-16bit",[
function(){
const steelpan_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 36],     // 1 outline
    [76, 86, 114],    // 2 steel deep shadow
    [128, 140, 170],  // 3 steel mid shadow
    [182, 196, 224],  // 4 steel bright
    [224, 236, 252],  // 5 steel sheen
    [255, 255, 255],  // 6 pure white glint
    [32, 34, 48],     // 7 stand tripod black
    [68, 74, 102],    // 8 tripod hi
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      setPx(x0, y0, c); setPx(x0 + 1, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 28;
    const rx = 25, ry = 16;
    const rimAng = (t / N) * Math.PI * 2;
    const activePetal = Math.floor((t / N) * 8);

    // Three sleek chrome-and-black tripod legs supporting the steel pan!
    line(22, 39, 13, 61, 7);
    line(50, 39, 59, 61, 7);
    line(36, 42, 36, 60, 7);
    rect(35, 42, 3, 19, 8);
    rect(12, 60, 4, 2, 7);
    rect(58, 60, 4, 2, 7);
    // Horizontal collar ring around tripod hub
    rect(25, 46, 22, 2, 8);

    // Shallow rounded silver outer skirt below pan rim
    for (let dy = 0; dy <= 17; dy++) {
      const hw = rx + 1 - Math.max(0, dy - 7) * 0.25;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const d = Math.hypot(dx / (rx + 1), dy / 17.5);
        if (d <= 1.0 && dy >= 0) {
          let c = 3;
          if (dx > 12 || dy > 13) c = 2;
          else if (dx < -8 && dy < 11) c = 4;
          setPx(cx + dx, cy + dy + 2, c);
        }
      }
    }

    // Concave silver drum playing dish with petal-shaped dimple tone notes!
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const a = Math.atan2(dy / ry, dx / rx);
          let c = 4;
          if (d >= 0.87) {
            // Circulating bright metallic sheen racing around outer pan rim!
            const diff = Math.abs(Math.atan2(Math.sin(a - rimAng), Math.cos(a - rimAng)));
            c = diff < 0.45 ? 6 : diff < 0.9 ? 5 : (dy > 4 || dx > 6 ? 2 : 3);
          } else {
            // Radial concave bowl gradient
            c = d < 0.35 ? 3 : (dx < -3 && dy < 2 ? 5 : dx > 9 || dy > 8 ? 3 : 4);
            // Inner dark seam outline dividing the 8 outer petal tone pads
            const sectorAngle = ((a + Math.PI) / (Math.PI * 2)) * 8;
            const secIdx = Math.floor(sectorAngle) % 8;
            const frac = sectorAngle - Math.floor(sectorAngle);
            if (d > 0.32 && d < 0.84) {
              const isEdge = frac < 0.08 || frac > 0.92 || Math.abs(d - 0.34) < 0.05 || Math.abs(d - 0.82) < 0.04;
              if (isEdge) {
                c = 2;
              } else if (secIdx === activePetal) {
                c = d > 0.45 && d < 0.72 ? 6 : 5;
              } else if (secIdx === (activePetal + 7) % 8) {
                c = 5;
              }
            }
          }
          setPx(cx + dx, cy + dy, c);
        }
      }
    }

    // Center raised tiny dimple note circle
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4.2, dy / 3.0);
        if (d <= 1.0 && d > 0.75) setPx(cx + dx, cy + dy, 2);
        else if (d <= 0.75) setPx(cx + dx, cy + dy, (t % 8 < 2) ? 6 : 4);
      }
    }

    // Rim crisp shine dot
    setPx(cx - 17, cy - 8, 6);

    flush();
    return canvas;
  };
})();
return steelpan_16bit;
},
function(){
const symphonicgong_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [28, 30, 44],     // 2 stand iron deep
    [54, 58, 82],     // 3 stand iron mid
    [94, 102, 134],   // 4 stand highlight
    [122, 74, 22],    // 5 bronze/brass deep
    [176, 118, 34],   // 6 bronze mid
    [226, 174, 52],   // 7 gold bright
    [255, 226, 108],  // 8 gold resonant ring
    [255, 250, 206],  // 9 soft pale gold wave peak
    [255, 255, 255],  // 10 crisp white spark
    [194, 48, 52],    // 11 red hanging cords
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Subtle heavy swinging tremble of suspended brass gong disc!
    const swingX = Math.round(Math.sin((t / N) * Math.PI * 4) * 1.4);
    const waveR = ((t % 16) / 16) * 20;

    // Sturdy black orchestral metal stand frame (x=10..63, y=9..64)
    // Heavy horizontal feet at bottom
    rect(8, 60, 12, 4, 2); rect(9, 60, 10, 1, 4);
    rect(54, 60, 12, 4, 2); rect(55, 60, 10, 1, 4);
    // Vertical thick upright side posts
    rect(11, 10, 5, 51, 2); rect(12, 10, 1, 50, 4);
    rect(58, 10, 5, 51, 2); rect(59, 10, 1, 50, 4);
    // Top crossbar beam + angled corner gussets
    rect(9, 9, 56, 5, 2); rect(10, 9, 54, 1, 4);
    rect(16, 14, 3, 3, 3); rect(55, 14, 3, 3, 3);

    // Two thick hanging cords linking crossbar down to gong rim
    const gx = 37 + swingX;
    const gy = 39;
    rect(gx - 11, 14, 2, 10, 11);
    rect(gx + 9, 14, 2, 10, 11);

    // Huge gleaming hammered brass orchestral tam-tam gong disc!
    const R = 19.5;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= R) {
          let c = 6;
          if (d >= 17.5) c = (dx < 4 && dy < 4) ? 7 : 5;
          else if (d >= 15.2) c = (dx < 0 && dy < 0) ? 8 : 5; // rim bezel ridge
          else if (d <= 5.5) {
            // Hammered bronze dark/warm central boss spot!
            c = d < 3.0 ? 5 : 6;
            if (dx < -1 && dy < -1 && d < 4.5) c = 8;
          } else {
            // Hammered radial sheen + light bevel
            const angle = Math.atan2(dy, dx);
            const sheen = Math.cos(angle + 0.8);
            c = sheen > 0.35 ? 7 : sheen < -0.55 ? 5 : 6;
            // Subtle concentric hammered texture rings
            if (Math.abs((d % 4) - 2) < 0.35 && c === 6) c = 5;
          }
          // Expanding shimmering golden sound wave ring radiating across gong surface!
          const distW = Math.abs(d - waveR);
          if (distW < 1.8 && waveR > 2.5 && waveR < 17.5) {
            c = waveR < 8 ? 10 : waveR < 13 ? 9 : 8;
          }
          setPx(gx + dx, gy + dy, c);
        }
      }
    }

    // Specular star glint on brass boss rim
    setPx(gx - 12, gy - 11, 10);
    setPx(gx - 11, gy - 11, 9);

    flush();
    return canvas;
  };
})();
return symphonicgong_16bit;
},
function(){
const marchingbass_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [132, 22, 34],    // 2 red shell deep
    [206, 40, 52],    // 3 red shell mid
    [244, 78, 78],    // 4 red shell bright
    [255, 148, 138],  // 5 red specular
    [244, 240, 234],  // 6 white hoop / drumhead
    [206, 210, 224],  // 7 white shade / ripple
    [154, 160, 184],  // 8 head dimple pressed
    [28, 30, 44],     // 9 black harness deep
    [58, 64, 90],     // 10 black harness mid
    [206, 218, 238],  // 11 chrome tension lug
    [255, 255, 255],  // 12 pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Big marching bass bounce on each boom hit!
    const boomAge = t % 12;
    const bounceY = boomAge < 2 ? 2 : boomAge === 2 ? 1 : 0;
    const ringR = boomAge * 1.9;
    const dcx = 30, dcy = 39 + bounceY;

    // Black shoulder harness carrier rising above the drum!
    // Vertical back spine bars + twin curved shoulder straps
    rect(26, 20 + bounceY, 4, 10, 9);
    rect(34, 20 + bounceY, 4, 10, 9);
    rect(27, 20 + bounceY, 1, 8, 10);
    rect(35, 20 + bounceY, 1, 8, 10);
    // Horizontal yoke bar & padded curved shoulders
    rect(20, 17 + bounceY, 24, 5, 9);
    rect(21, 17 + bounceY, 22, 2, 10);
    // Twin arcing black shoulder harness loops rising up
    for (const sx of [21, 41]) {
      for (let i = 0; i <= 14; i++) {
        const p = i / 14;
        const hx = Math.round(sx + (sx < 32 ? -2 : 2) * Math.sin(p * Math.PI));
        const hy = Math.round(17 - Math.sin(p * Math.PI * 0.9) * 8) + bounceY;
        rect(hx - 1, hy, 4, 3, 9);
        setPx(hx, hy, 10);
      }
    }

    // Thick vivid red cylindrical drum shell extending smoothly to the right-back!
    const rx = 18.0, ry = 19.0;
    for (let dy = -ry; dy <= ry; dy++) {
      const sideCap = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * 5.0;
      const xEnd = Math.round(dcx + 17 + sideCap);
      for (let x = dcx; x <= xEnd; x++) {
        const isFrontEdge = Math.abs(dy) >= ry - 2.0;
        const isBackHoop = x >= xEnd - 3;
        let c = 3;
        if (isFrontEdge || isBackHoop) {
          c = (dy < 0 && x < xEnd - 1) ? 12 : (dy > 6 || x >= xEnd - 1) ? 7 : 6;
        } else if (dy > 9) c = 2;
        else if (dy < -7) c = 4;
        if (!isFrontEdge && !isBackHoop && dy < -11 && x > dcx + 3 && x < xEnd - 5) c = 5;
        // Clean spaced chrome tension lugs running horizontally across red shell!
        if (!isFrontEdge && !isBackHoop && (dy === -11 || dy === -3 || dy === 5 || dy === 12)) {
          if (x > dcx + 4 && x < xEnd - 5 && (x % 3 !== 0)) c = 11;
        }
        setPx(x, dcy + dy, c);
      }
    }

    // Huge round white front drumhead facing us with forceful rippling boom concave impact!
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          let c = 6;
          if (d > 0.86) c = (dx < 0 && dy < 0) ? 12 : 7; // thick white hoop collar
          else if (d > 0.79) c = 11; // subtle rim shadow crease
          else {
            const distPx = Math.hypot(dx, dy);
            if (boomAge <= 2 && distPx < 5.5) c = 8;
            else if (Math.abs(distPx - ringR) < 2.2 && ringR < 15.5) c = 8;
            else if (Math.abs(distPx - (ringR - 3.2)) < 1.6 && ringR < 16) c = 7;
            if (dx < -5 && dy < -5 && c === 6) c = 12;
          }
          setPx(dcx + dx, dcy + dy, c);
        }
      }
    }

    // Crisp rim glint
    setPx(dcx - 12, dcy - 12, 12);
    setPx(dcx - 11, dcy - 12, 12);

    flush();
    return canvas;
  };
})();
return marchingbass_16bit;
},
function(){
const cowbell_16bit = (() => {
  const S = 70;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 30],     // 1 outline
    [26, 28, 42],     // 2 dark iron deep
    [48, 52, 74],     // 3 dark iron mid
    [82, 88, 120],    // 4 dark iron bright
    [136, 146, 178],  // 5 brushed metal highlight
    [18, 20, 30],     // 6 hollow mouth shadow
    [214, 224, 240],  // 7 silver clamp bolt
    [255, 255, 255],  // 8 sharp white glint spark
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Double rapid metallic clank bursts (frames 0..7 and 12..19), resting smoothly after!
    let vibX = 0;
    if (t < 8) vibX = (t % 2 === 0 ? 1 : -1) * (t < 4 ? 2 : 1);
    else if (t >= 12 && t < 20) vibX = (t % 2 === 0 ? 1 : -1) * (t < 16 ? 2 : 1);
    const glint1 = t >= 1 && t <= 4;
    const glint2 = t >= 13 && t <= 16;

    const cx = 35 + vibX;

    // Top mounting clamp bracket + silver wing bolt!
    rect(cx - 5, 9, 10, 7, 3);
    rect(cx - 4, 9, 8, 2, 4);
    rect(cx - 1, 7, 2, 3, 7);
    rect(cx - 4, 6, 8, 2, 7);
    setPx(cx - 3, 6, 8);
    rect(cx - 2, 11, 4, 3, 6);

    // Flat trapezoidal dark iron cowbell body (3/4 oblique view!)
    for (let y = 16; y <= 57; y++) {
      const k = (y - 16) / 41; // 0 narrow top -> 1 wide bottom opening
      const hw = 10 + k * 11.5;
      const sideDepth = 4 + Math.round(k * 3);
      // Front flat trapezoidal face
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 3;
        if (y === 16 || y === 17) c = 4;
        else if (u < -0.58) c = 4;
        else if (u > 0.65) c = 2;
        else if (y >= 54 && y <= 56) c = u < 0 ? 5 : 4; // lower beveled striking lip
        // Brushed vertical hammer-weld sheen line
        if (Math.abs(u + 0.35) < 0.14 && y > 19 && y < 53) c = 5;
        // Double horizontal welded band highlights near top
        if (y === 18 && u < 0.4) c = 5;
        setPx(cx + dx, y, c);
      }
      // Right 3D angled side wall tapering cleanly below top seam
      for (let sx = 1; sx <= sideDepth; sx++) {
        const sy = Math.max(16, y - Math.round(sx * 0.35));
        setPx(Math.round(cx + hw) + sx, sy, 2);
      }
    }

    // Hollow dark interior trapezoidal opening visible along bottom lip!
    for (let y = 55; y <= 60; y++) {
      const hw = 20 - (y - 55) * 0.5;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        let c = 6;
        if (y === 55 || Math.abs(dx) > hw - 1.5) c = (y === 55 ? 4 : 3);
        setPx(cx + dx, y, c);
      }
    }
    // Bright crisp metal highlight across striking bottom rim
    for (let dx = -19; dx <= 10; dx++) {
      setPx(cx + dx, 55, dx > -14 && dx < -4 ? 8 : 5);
    }

    // Two sharp crisp white sparkles flashing on the bottom opening rim!
    if (glint1 || glint2) {
      const sx = glint1 ? cx - 10 : cx + 8;
      const sy = 55;
      setGlow(sx, sy, 8);
      setGlow(sx - 1, sy, 8); setGlow(sx + 1, sy, 8);
      setGlow(sx, sy - 1, 8); setGlow(sx, sy + 1, 8);
      setGlow(sx - 3, sy, 5); setGlow(sx + 3, sy, 5);
      setGlow(sx, sy - 3, 5); setGlow(sx, sy + 3, 5);
    }

    flush();
    return canvas;
  };
})();
return cowbell_16bit;
},
function(){
const vibraslap_16bit = (() => {
  const S = 72;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1 outline
    [28, 30, 44],     // 2 black L-wire deep
    [64, 70, 96],     // 3 black L-wire hi
    [94, 52, 24],     // 4 wood ball/box deep
    [154, 88, 42],    // 5 wood mid
    [208, 134, 68],   // 6 wood bright
    [248, 202, 128],  // 7 wood highlight
    [138, 150, 178],  // 8 metal teeth shade
    [214, 224, 242],  // 9 metal teeth bright
    [255, 255, 252],  // 10 pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Ball taps down at t=0..3, then triangular wood soundbox & metal rattle teeth buzz wildly t=2..22!
    const ballTap = (t < 4) ? Math.sin((t / 4) * Math.PI) * 2.5 : 0;
    const buzzAmp = (t >= 2 && t < 24) ? Math.exp(-(t - 2) * 0.14) * 2.8 : 0;
    const buzzY = Math.round(Math.sin(t * 2.6) * buzzAmp);
    const rattleTeeth = Math.sin(t * 3.1) * buzzAmp * 0.8;

    // Thick black L-shaped bent spring steel wire connecting round ball (bottom-left) to triangle chamber (top-right)!
    // Horizontal lower bar (x=22..54, y=49..53)
    for (let x = 22; x <= 54; x++) {
      setPx(x, 49, 3); setPx(x, 50, 2); setPx(x, 51, 2); setPx(x, 52, 2);
    }
    // Rounded right elbow bend curving upward into wooden chamber
    for (let a = 0; a <= 10; a++) {
      const ang = (a / 10) * (Math.PI / 2);
      const bx = Math.round(54 + Math.sin(ang) * 7);
      const by = Math.round(44 + Math.cos(ang) * 7);
      for (let d = -1; d <= 1; d++) setPx(bx + d, by, d < 0 ? 3 : 2);
    }
    // Upper horizontal arm stretching leftward into wooden soundbox (y=30..44 curve)
    for (let y = 26; y <= 44; y++) {
      setPx(60, y, 3); setPx(61, y, 2); setPx(62, y, 2);
    }
    // Curved upper wire dipping to attach inside wooden box back
    for (let x = 44; x <= 61; x++) {
      const k = (61 - x) / 17;
      const wy = Math.round(25 - Math.sin(k * Math.PI * 0.7) * 5 + (buzzY * k * 0.6));
      setPx(x, wy - 1, 3); setPx(x, wy, 2); setPx(x, wy + 1, 2);
    }

    // Round polished wooden slap ball mounted on lower-left end of L-wire!
    const bx = 18, by = Math.round(50 + ballTap);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 8.5) {
          let c = 5;
          if (dx > 3 || dy > 4 || d > 7.4) c = 4;
          else if (dx < -1 && dy < -1) c = 6;
          if (dx < -3 && dy < -3 && d < 5.5) c = 7;
          setPx(bx + dx, by + dy, c);
        }
      }
    }
    setPx(bx - 4, by - 4, 10);
    setPx(bx - 3, by - 4, 10);

    // Iconic triangular hollow wooden jawbone-style rattle chamber hovering at upper-center/left!
    const rx0 = 12, rx1 = 48;
    const baseCY = 22 + buzzY;
    for (let x = rx0; x <= rx1; x++) {
      const k = (x - rx0) / (rx1 - rx0); // 0 wide left jaw mouth -> 1 narrow right apex
      const halfH = Math.round(12.5 * (1 - k * 0.72));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const isWall = Math.abs(dy) >= halfH - 3 || x >= rx1 - 4;
        if (isWall) {
          let c = 5;
          if (dy > halfH - 2 || x >= rx1 - 2) c = 4;
          else if (dy < -halfH + 2) c = 6;
          if (dy === -halfH && x < rx1 - 6) c = 7;
          setPx(x, baseCY + dy, c);
        } else {
          // Hollow dark interior cavity of vibraslap jaw!
          setPx(x, baseCY + dy, 1);
        }
      }
    }

    // Rattling metallic pins/teeth buzzing rapidly inside the open wooden jaw!
    for (let i = 0; i < 6; i++) {
      const tx = 16 + i * 4.5;
      const toothShift = Math.round(rattleTeeth * (i % 2 === 0 ? 1 : -1));
      const h = 5 - Math.floor(i * 0.5);
      for (let dy = -h; dy <= h; dy++) {
        const col = Math.abs(rattleTeeth) > 0.7 ? 10 : (dy < 0 ? 9 : 8);
        setPx(Math.round(tx), baseCY + dy + toothShift, col);
        setPx(Math.round(tx + 1), baseCY + dy + toothShift, 8);
      }
    }

    // Rim specular dot on wood box top edge
    setPx(17, baseCY - 11, 10);

    flush();
    return canvas;
  };
})();
return vibraslap_16bit;
},
function(){
const airfryer_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 32],     // 1 outline
    [28, 30, 46],     // 2 black body deep
    [50, 54, 78],     // 3 black body mid
    [84, 90, 122],    // 4 black body bright
    [126, 134, 168],  // 5 gloss edge highlight
    [126, 138, 166],  // 6 silver handle shade
    [206, 218, 240],  // 7 silver handle mid
    [255, 255, 255],  // 8 pure specular white
    [24, 88, 178],    // 9 blue led dim
    [68, 194, 255],   // 10 blue led bright
    [204, 246, 255],  // 11 blue led core
    [40, 44, 62],     // 12 basket recess dark
    [244, 146, 62],   // 13 warm amber indicator dot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Basket drawer slides smoothly forward slightly and closes back!
    const pull = Math.round(Math.max(0, Math.sin((t / N) * Math.PI * 2 - 0.5)) * 5);
    const ledGlow = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    // Small rubber feet under egg-shaped matte-black fryer body
    rect(21, 59, 6, 3, 2);
    rect(45, 59, 6, 3, 2);

    // Rounded glossy black vertical egg-like air fryer housing (y=11..60)
    for (let y = 11; y <= 60; y++) {
      const k = (y - 11) / 49;
      // Gently bulges in middle, rounded top and base
      let hw = 20.5;
      if (k < 0.22) hw = 16.5 + Math.sin((k / 0.22) * Math.PI * 0.5) * 4.0;
      else if (k > 0.85) hw = 18.0 + Math.cos(((k - 0.85) / 0.15) * Math.PI * 0.5) * 2.5;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 3;
        if (u > 0.52 || y > 56) c = 2;
        else if (u < -0.35) c = 4;
        if (u < -0.68 && y > 15 && y < 53) c = 5;
        if (y <= 13 && u < 0.35) c = 4;
        if (y === 11 && Math.abs(u) < 0.65) c = 5;
        setPx(36 + dx, y, c);
      }
    }

    // Slanted top glossy control bezel facing slightly upward
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 12.2, dy / 5.5);
        if (d <= 1.0) setPx(36 + dx, 19 + dy, dy < -3 ? 4 : 12);
      }
    }
    // Glowing blue ring digital indicator lamp blinking warmly!
    const lc = ledGlow > 0.68 ? 11 : ledGlow > 0.32 ? 10 : 9;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 2.2) <= 1.0) {
          setPx(36 + dx, 19 + dy, Math.abs(dx) < 3 && Math.abs(dy) < 1.5 ? 11 : lc);
        }
      }
    }
    // Side mini power/temp dot lights
    setPx(29, 19, ledGlow > 0.4 ? 10 : 9);
    setPx(43, 19, ledGlow > 0.5 ? 13 : 2);

    // Subtle dark basket seam inside body behind drawer when pulled open!
    if (pull > 0) {
      rect(18, 34, 36, 22, 12);
      rect(20, 35, 32, 3, 6);
    }

    // Pull-out lower basket front drawer sliding forward (slightly downward & wider feel!)
    const dyB = pull;
    const hwB = 19 + (pull > 2 ? 1 : 0);
    for (let y = 35 + dyB; y <= 57 + dyB; y++) {
      const k = (y - (35 + dyB)) / 22;
      const wNow = hwB - (k > 0.8 ? (k - 0.8) * 12 : 0);
      for (let dx = Math.round(-wNow); dx <= Math.round(wNow); dx++) {
        const u = dx / Math.max(1, wNow);
        let c = 3;
        if (y === 35 + dyB) c = 5;
        else if (y === 36 + dyB) c = 7; // sleek chrome trim strip!
        else if (u > 0.55 || y > 54 + dyB) c = 2;
        else if (u < -0.35) c = 4;
        if (u < -0.68 && y > 38 + dyB && y < 53 + dyB) c = 5;
        setPx(36 + dx, y, c);
      }
    }

    // Prominent vertical curved silver grab handle on basket front!
    rect(32, 39 + dyB, 8, 15, 6);
    rect(33, 39 + dyB, 6, 13, 7);
    rect(33, 39 + dyB, 2, 11, 8);
    rect(34, 41 + dyB, 4, 3, 2); // handle thumb release slot

    // Crisp rim specular glint on rounded top shoulder
    setPx(24, 15, 8);
    setPx(25, 14, 8);

    flush();
    return canvas;
  };
})();
return airfryer_16bit;
},
function(){
const breadmaker_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 34],     // 1 outline
    [164, 174, 198],  // 2 white body deep shade
    [214, 222, 238],  // 3 white body mid
    [244, 246, 252],  // 4 white body bright
    [255, 255, 255],  // 5 pure white / steam
    [40, 44, 62],     // 6 lid glass rim dark
    [98, 116, 142],   // 7 lid glass tint sheen
    [154, 86, 34],    // 8 bread crust deep
    [206, 128, 52],   // 9 golden brown crust mid
    [244, 178, 86],   // 10 warm loaf top bright
    [255, 222, 144],  // 11 golden highlight
    [68, 194, 255],   // 12 panel blue dot
    [238, 92, 92],    // 13 warm bake dot
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Rising plump golden bread loaf breathing smoothly under top viewing pane!
    const rise = Math.round(Math.sin((t / N) * Math.PI * 2) * 1.8);

    // Short feet
    rect(19, 60, 6, 3, 2);
    rect(47, 60, 6, 3, 2);

    // White rounded upright breadmaker housing (3/4 view showing top lid + front control strip)
    // Lower front box (y=29..60)
    for (let y = 29; y <= 60; y++) {
      for (let x = 16; x <= 55; x++) {
        if (y >= 58 && (x < 18 || x > 53)) continue;
        let c = 4;
        if (x > 46 || y > 56) c = 2;
        else if (x > 39 || y > 52) c = 3;
        if (x === 16 || x === 17) c = 5;
        // Side vent louvers
        if (x >= 49 && x <= 53 && y >= 40 && y <= 52 && (y % 3 === 0)) c = 2;
        setPx(x, y, c);
      }
    }

    // Rounded slanted top lid housing (y=16..31)
    for (let y = 16; y <= 31; y++) {
      const k = (y - 16) / 15;
      const xL = Math.round(20 - k * 4);
      const xR = Math.round(51 + k * 4);
      for (let x = xL; x <= xR; x++) {
        if (y === 16 && (x < xL + 2 || x > xR - 2)) continue;
        let c = 4;
        if (y === 16) c = 5;
        else if (y >= 29 || x > xR - 3) c = 2;
        else if (x > xR - 7) c = 3;
        setPx(x, y, c);
      }
    }
    // Lid seam line
    rect(16, 31, 40, 2, 2);

    // Top transparent viewing pane showing freshly baked golden bread rising softly inside!
    rect(23, 18, 25, 11, 6);
    for (let y = 19; y <= 27; y++) {
      for (let x = 24; x <= 46; x++) {
        // Plump golden-brown domed loaf crown inside pane
        const arch = Math.round(Math.sin(((x - 24) / 22) * Math.PI) * 3.0);
        const loafTop = 24 - arch - rise;
        let c = 6;
        if (y >= loafTop) {
          c = y <= loafTop + 1 ? 11 : y <= loafTop + 3 ? 10 : y >= 26 ? 8 : 9;
        }
        // Subtle diagonal glossy glass reflection across pane
        if (x - y === 7 || x - y === 8) c = 7;
        if (x === 25 && y === 19) c = 5;
        setPx(x, y, c);
      }
    }

    // Front clean control panel with glowing dots (no text or digits!)
    rect(21, 35, 22, 11, 2);
    rect(22, 36, 20, 9, 6);
    rect(24, 38, 9, 4, 7); // mini blank indicator bar
    setPx(36, 39, (t % 18) < 9 ? 13 : 8);
    setPx(39, 39, 12);
    rect(24, 43, 4, 1, 3);
    rect(30, 43, 4, 1, 3);
    rect(36, 43, 4, 1, 3);

    // Gentle wisps of white baking steam rising subtly from rear lid seam (unoutlined glow!)
    for (let w = 0; w < 2; w++) {
      const p = ((t / N) + w * 0.5) % 1;
      const sy = Math.round(14 - p * 8);
      const sx = Math.round((w === 0 ? 30 : 41) + Math.sin(p * Math.PI * 2 + w) * 2.5);
      setGlow(sx, sy, 5);
      if (p < 0.7) setGlow(sx + 1, sy, 4);
      if (p < 0.5) setGlow(sx, sy - 1, 5);
    }

    // Highlight corner
    setPx(22, 16, 5);
    setPx(23, 16, 5);

    flush();
    return canvas;
  };
})();
return breadmaker_16bit;
},
function(){
const inductionhob_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 30],     // 1 outline
    [24, 26, 40],     // 2 glass top deep
    [40, 44, 64],     // 3 glass top mid
    [68, 76, 108],    // 4 glass sheen band
    [118, 128, 166],  // 5 bevel silver edge
    [134, 24, 34],    // 6 red ring deep
    [214, 48, 46],    // 7 red ring vivid
    [255, 118, 48],   // 8 orange hot glow
    [255, 206, 92],   // 9 bright amber peak
    [255, 248, 198],  // 10 hot white-gold center
    [255, 255, 255],  // 11 pure white glint
    [164, 174, 198],  // 12 button mark
    [76, 196, 255],   // 13 cool blue indicator
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Smooth heating pulse from calm red -> bright glowing orange -> amber peak -> back to red!
    const heat = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2); // 0..1..0

    // Thin black front skirt lip (sleek tabletop induction cooker!)
    for (let y = 48; y <= 54; y++) {
      for (let x = 6; x <= 65; x++) {
        if (y >= 53 && (x < 8 || x > 63)) continue;
        let c = y === 48 ? 5 : y >= 52 ? 2 : 3;
        if (x < 9 || x > 62) c = 2;
        setPx(x, y, c);
      }
    }

    // Angled sleek glossy black ceramic glass top deck (y=19..48)
    for (let y = 19; y <= 48; y++) {
      const k = (y - 19) / 29;
      const xL = Math.round(13 - k * 7);
      const xR = Math.round(58 + k * 7);
      for (let x = xL; x <= xR; x++) {
        let c = 2;
        if (y === 19) c = 5;
        else if (y === 20) c = 4;
        else if (x === xL || x === xR) c = 5;
        // Subtle glossy diagonal reflection across ceramic surface
        if (y > 20 && Math.abs((x - y * 1.1) - 4) < 3.5) c = 3;
        if (y > 20 && Math.abs((x - y * 1.1) - 4) < 1.2) c = 4;
        setPx(x, y, c);
      }
    }

    // Central circular heating guide rings glowing smoothly red -> orange -> bright amber!
    const cx = 36, cy = 32;
    const rx = 15, ry = 9.5;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        // Outer dashed heating guide ring
        const outerRing = d >= 0.88 && d <= 1.04;
        // Inner warm coil ring
        const innerRing = d >= 0.48 && d <= 0.64;
        if (outerRing || innerRing) {
          let c = 6;
          if (heat > 0.78) c = innerRing ? 10 : 9;
          else if (heat > 0.48) c = innerRing ? 9 : 8;
          else if (heat > 0.22) c = innerRing ? 8 : 7;
          else c = innerRing ? 7 : 6;
          // Make outer guide delicately dashed at cool phase, solid blazing ring at hot phase!
          if (outerRing && heat < 0.2 && ((Math.round(Math.atan2(dy, dx) * 6) & 1) === 0)) continue;
          setPx(cx + dx, cy + dy, c);
        } else if (d < 0.48 && heat > 0.35) {
          // Faint ambient inner warmth glow
          if (heat > 0.72 && ((dx + dy) & 1) === 0) setPx(cx + dx, cy + dy, 8);
          else if (((dx + dy) & 1) === 0) setPx(cx + dx, cy + dy, 6);
        }
      }
    }
    // Center cross dot
    setPx(cx, cy, heat > 0.6 ? 10 : 7);

    // Front touch operation button row along lower margin (y=43..46)
    const btns = [18, 25, 45, 52];
    for (const bx of btns) {
      rect(bx, 43, 4, 3, 3);
      rect(bx + 1, 44, 2, 1, 12);
    }
    // Central power icon touch button glowing softly
    rect(34, 43, 4, 3, heat > 0.4 ? 8 : 7);
    setPx(35, 44, heat > 0.6 ? 10 : 11);
    setPx(36, 44, heat > 0.6 ? 10 : 11);
    // Tiny cool blue indicator lamp next to power
    setPx(31, 44, 13);

    // Sharp top edge highlight specks
    setPx(15, 19, 11);
    setPx(16, 19, 11);
    setPx(56, 19, 11);

    flush();
    return canvas;
  };
})();
return inductionhob_16bit;
},
function(){
const standmixer_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [136, 20, 32],    // 2 red body deep
    [206, 38, 52],    // 3 red body mid
    [244, 76, 78],    // 4 red body bright
    [255, 152, 146],  // 5 red specular gloss
    [118, 130, 158],  // 6 silver bowl deep
    [186, 198, 224],  // 7 silver bowl mid
    [232, 240, 252],  // 8 silver bright
    [255, 255, 255],  // 9 pure white highlight
    [40, 42, 58],     // 10 dark inner bowl / lever
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const spinAng = (t / N) * Math.PI * 2;

    // Glossy red stand mixer solid base platform (y=53..62)
    for (let y = 53; y <= 62; y++) {
      for (let x = 11; x <= 57; x++) {
        if (y === 53 && (x < 13 || x > 55)) continue;
        if (y >= 61 && (x < 13 || x > 55)) continue;
        let c = 3;
        if (y === 53) c = 5;
        else if (y === 54) c = 4;
        else if (y >= 59 || x > 51) c = 2;
        setPx(x, y, c);
      }
    }

    // Thick rear vertical red column rising right side (x=42..58, y=18..54)
    for (let y = 18; y <= 54; y++) {
      const bulge = Math.sin(((y - 18) / 36) * Math.PI) * 2.5;
      const xL = Math.round(43 - bulge * 0.4);
      const xR = Math.round(56 + bulge);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x > xR - 4) c = 2;
        else if (x < xL + 4) c = 4;
        if (x === xL + 2 && y > 24 && y < 48) c = 5;
        setPx(x, y, c);
      }
    }

    // Sleek classic streamlined rounded red mixer head extending over bowl! (y=11..28, x=14..59)
    for (let y = 11; y <= 28; y++) {
      for (let x = 12; x <= 59; x++) {
        const dFront = Math.hypot((x - 24) / 12.5, (y - 20) / 8.8);
        const dBack = Math.hypot((x - 48) / 11.2, (y - 19.5) / 8.2);
        const inBridge = x >= 22 && x <= 50 && y >= 11 && y <= 28;
        if (dFront <= 1.0 || dBack <= 1.0 || inBridge) {
          let c = 3;
          if (y >= 25 || (x > 52 && y > 18)) c = 2;
          else if (y <= 15) c = 4;
          if (y >= 12 && y <= 14 && x > 18 && x < 48) c = 5;
          // Chrome racing belt trim line wrapped around mixer head!
          if (y === 21 || y === 22) c = x > 48 ? 6 : x < 24 ? 9 : 8;
          setPx(x, y, c);
        }
      }
    }
    // Silver attachment nose cap on left front + speed knob on side
    rect(11, 18, 3, 7, 7); setPx(11, 19, 9);
    rect(46, 23, 5, 3, 6); setPx(47, 23, 9);

    // Chrome vertical drop shaft exiting bottom of red head
    rect(25, 28, 6, 4, 6);
    rect(26, 28, 4, 4, 8);
    rect(27, 32, 2, 7, 7);

    // Back inner wall of stainless mixing bowl!
    for (let dy = -6; dy <= 16; dy++) {
      const hw = dy < 0 ? 15.5 : 15.5 - (dy / 16) * 4.5;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        if (dy < 0 && Math.hypot(dx / 15.5, dy / 5.5) > 1.0) continue;
        setPx(28 + dx, 40 + dy, dy < 2 ? 10 : 6);
      }
    }

    // Spinning silver wire balloon whisk rotating briskly inside the bowl!
    for (let w = 0; w < 3; w++) {
      const a = spinAng + (w * Math.PI * 2) / 3;
      const spread = Math.sin(a) * 6.5;
      const bright = Math.cos(a) > 0;
      for (let s = 0; s <= 12; s++) {
        const k = s / 12;
        const wy = 34 + Math.round(k * 10);
        const wx = Math.round(28 + spread * Math.sin(k * Math.PI));
        setPx(wx, wy, bright ? 9 : 7);
      }
    }
    // Central whisk stem
    rect(27, 33, 2, 10, 8);

    // Front gleaming stainless steel mixing bowl hiding bottom of whisk!
    for (let dy = 0; dy <= 16; dy++) {
      const k = dy / 16;
      const hw = 16.0 * Math.sqrt(Math.max(0.25, 1 - k * k * 0.65));
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 7;
        if (dy === 0 || dy === 1) c = u < 0.3 ? 9 : 8; // flared lip
        else if (u > 0.45 || dy > 13) c = 6;
        else if (u < -0.25 && u > -0.65) c = 8;
        if (u < -0.35 && u > -0.58 && dy > 2 && dy < 13) c = 9;
        setPx(28 + dx, 39 + dy, c);
      }
    }
    // Bowl side handle
    rect(10, 42, 3, 9, 6);
    rect(10, 42, 2, 7, 8);

    // Gloss dot on red mixer crown
    setPx(21, 13, 9);
    setPx(22, 13, 9);

    flush();
    return canvas;
  };
})();
return standmixer_16bit;
},
function(){
const foodprocessor_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],     // 1 outline
    [164, 174, 198],  // 2 white body deep
    [214, 222, 238],  // 3 white body mid
    [244, 246, 252],  // 4 white body bright
    [255, 255, 255],  // 5 pure white spin blur / glint
    [122, 184, 224],  // 6 clear bowl glass shade
    [174, 222, 248],  // 7 clear bowl glass tint
    [222, 246, 255],  // 8 clear bowl glass shine
    [118, 130, 158],  // 9 steel blade shade
    [188, 202, 228],  // 10 steel blade bright
    [40, 44, 62],     // 11 control button / base trim
    [68, 194, 255],   // 12 power blue lamp
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Rapid gentle motor hum vibration while blade spins furiously!
    const vibX = (t % 2 === 0 ? 1 : -1) * (t % 4 < 2 ? 1 : 0);
    const cx = 35 + vibX;
    const spin = (t / N) * Math.PI * 8; // 4 full fast rotations per loop!

    // Side feed chute & lid cap sitting on top of clear bowl (y=8..23)
    // Vertical clear feed tube on upper left
    for (let y = 8; y <= 20; y++) {
      for (let x = cx - 9; x <= cx - 1; x++) {
        let c = x < cx - 6 ? 8 : x > cx - 3 ? 6 : 7;
        if (y === 8) c = 5;
        setPx(x, y, c);
      }
    }
    // Rounded clear lid collar locking onto bowl rim
    for (let y = 19; y <= 24; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        if (y === 19 && (x < cx - 14 || x > cx + 14)) continue;
        let c = y <= 20 ? 8 : y >= 23 ? 6 : 7;
        if (x < cx - 10) c = 8;
        setPx(x, y, c);
      }
    }

    // Thick clear container handle protruding rightward!
    for (let y = 26; y <= 41; y++) {
      for (let x = cx + 16; x <= cx + 22; x++) {
        const hole = y >= 29 && y <= 38 && x <= cx + 19;
        if (hole) continue;
        setPx(x, y, y < 29 ? 8 : x > cx + 20 ? 6 : 7);
      }
    }

    // Transparent rounded work bowl housing the high-speed spinning silver S-blade! (y=24..44)
    for (let y = 24; y <= 44; y++) {
      const k = (y - 24) / 20;
      const hw = 16.5 - k * 1.4;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 7;
        if (u > 0.65) c = 6;
        else if (u < -0.58) c = 8;
        // Subtle vertical specular glass reflection band
        if (u > -0.78 && u < -0.45 && y > 26 && y < 42) c = 5;
        // Central white drive spindle shaft
        if (Math.abs(dx) <= 2 && y > 26 && y < 43) c = dx < 0 ? 4 : 2;
        setPx(cx + dx, y, c);
      }
    }

    // High-speed spinning silver S-blade & crisp white circular motion blur ring!
    const bladeY = 38;
    for (let dx = -13; dx <= 13; dx++) {
      const norm = Math.abs(dx) / 13;
      const isBlur = norm > 0.35 && ((Math.round(dx + t * 2) % 2) === 0);
      if (isBlur) {
        setPx(cx + dx, bladeY, 5);
        setPx(cx + dx, bladeY - 1, 8);
      }
    }
    // Rotating silver blade arms projecting left & right!
    const spanL = Math.round(Math.cos(spin) * 11);
    const spanR = -spanL;
    for (let s = 0; s <= Math.abs(spanL); s++) {
      const lx = cx + Math.sign(spanL) * s;
      const rx = cx + Math.sign(spanR) * s;
      setPx(lx, bladeY - (s % 4 < 2 ? 1 : 0), s > 6 ? 5 : 10);
      setPx(lx, bladeY + 1, 9);
      setPx(rx, bladeY + (s % 4 < 2 ? 1 : 0), s > 6 ? 5 : 10);
      setPx(rx, bladeY - 1, 9);
    }

    // Sturdy wide white motor base supporting bowl! (y=44..62)
    rect(cx - 17, 60, 7, 3, 11);
    rect(cx + 10, 60, 7, 3, 11);
    for (let y = 44; y <= 60; y++) {
      const k = (y - 44) / 16;
      const hw = 16.0 + k * 4.5;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 4;
        if (y === 44) c = 5;
        else if (u > 0.45 || y > 57) c = 2;
        else if (u > 0.15 || y > 53) c = 3;
        if (u < -0.7 && y < 56) c = 5;
        setPx(cx + dx, y, c);
      }
    }

    // Recessed front dark button bar & blue power light
    rect(cx - 10, 50, 20, 6, 11);
    rect(cx - 8, 52, 4, 2, 12);
    rect(cx - 2, 52, 4, 2, 4);
    rect(cx + 4, 52, 4, 2, 3);

    flush();
    return canvas;
  };
})();
return foodprocessor_16bit;
}
]);
