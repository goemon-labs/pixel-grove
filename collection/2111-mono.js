window.pixelBatch("2111-mono",[
function(){
const templehall_mono = (() => {
  // 寺の本堂　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Sweeping upturned tiled temple roof polygon
  const roof = [
    [40, 26], [116, 26], [122, 44], [134, 58], [142, 60], [140, 68],
    [124, 71], [78, 72], [32, 71], [16, 68], [14, 60], [22, 58], [34, 44]
  ];
  const ridge = [[38, 22], [118, 22], [118, 30], [38, 30]];

  // 0 empty, 1 white, 2 black, 3 doorway dynamic zone
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Stone base platform (y 114..132)
      if (x >= 26 && x <= 130 && y >= 114 && y <= 132) {
        if (x < 29 || x > 127 || y < 116 || y > 129) val = 2;
        else {
          // Horizontal stone course lines + vertical masonry joints
          const course = (y - 114) % 7 === 0;
          const joint = ((x + (((y - 114) / 7) | 0) * 14) % 24 === 0) && y > 116;
          if (course || joint) val = 2;
          else {
            const dens = y > 123 ? 5.5 : 2.2;
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }

      // Main timber hall wall (x 29..127, y 70..115)
      if (x >= 29 && x <= 127 && y >= 70 && y <= 115) {
        if (x < 32 || x > 124) val = 2;
        else if (y < 76) {
          // Deep eave overhang shadow
          val = bayer[y & 3][x & 3] < 13 ? 2 : 1;
        } else {
          // Warm plaster panels + wooden horizontal tie beams + pillars
          const inBeam = (y >= 80 && y <= 84) || (y >= 111 && y <= 114);
          if (inBeam) val = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
          else {
            // Vertical timber plank siding left & right of central doorway
            const dx = Math.abs(x - 78);
            const latticeX = (x % 7 === 0);
            const latticeY = (y % 9 === 0 && y > 84 && y < 110);
            if (dx > 20) {
              if (latticeX || latticeY) val = 2;
              else val = bayer[y & 3][x & 3] < (x > 96 ? 6.5 : 3.2) ? 2 : 1;
            } else {
              val = 3; // central doorway handled dynamically
            }
          }
        }
      }

      // Four thick round wooden pillars with light-left/dark-right woodcut shading
      const pillars = [37, 56, 100, 119];
      for (let p = 0; p < pillars.length; p++) {
        const px = pillars[p];
        if (y >= 72 && y <= 115 && Math.abs(x - px) <= 4.5) {
          const d = x - px;
          if (Math.abs(d) > 2.8) val = 2;
          else val = bayer[y & 3][x & 3] < (d < -0.5 ? 0.8 : d < 1.2 ? 5.5 : 10.5) ? 2 : 1;
        }
      }

      // Central hanging transom lintel plaque above doorway (no text)
      if (x >= 70 && x <= 86 && y >= 72 && y <= 82) {
        if (x < 72 || x > 84 || y < 74 || y > 80) val = 2;
        else val = bayer[y & 3][x & 3] < 10.0 ? 2 : 1;
      }

      // Short front stone stairs (centered x 56..100, y 115..137)
      if (x >= 56 && x <= 100 && y >= 115 && y <= 137) {
        const step = Math.floor((y - 115) / 7.5);
        const tread = (y - 115) - step * 7.5;
        if (x < 59 || x > 97 || y > 134 || tread < 1.5) val = 2;
        else if (x < 63 || x > 93) {
          // Stair curb rails
          val = bayer[y & 3][x & 3] < (x > 93 ? 8.5 : 2.5) ? 2 : 1;
        } else {
          // Bright horizontal step top, shaded riser
          val = bayer[y & 3][x & 3] < (tread < 4.5 ? 1.0 : 6.2) ? 2 : 1;
        }
      }

      // Doorway static surround frame
      if (x >= 57 && x <= 99 && y >= 81 && y <= 115) {
        if (y < 84 || x < 60 || x > 96) val = 2;
        else val = 3;
      }

      // Grand curving tiled roof
      const dRoof = polyDist(x, y, roof);
      if (dRoof >= 0) {
        if (dRoof < 2.8) val = 2;
        else if (y > 62) {
          // Curved eave end tile roundels (nokimarugawara)
          const tileX = ((x - 16) % 6 + 6) % 6;
          val = (tileX < 1.8 || y < 65) ? 2 : 1;
        } else {
          // Vertical scalloped roof tile ribs converging gently upward
          const nx = (x - 78) / 56;
          const v = (y - 26) / 42;
          const ribCoord = (x - 78) / (1.0 + v * 0.24);
          const rib = ((ribCoord % 6) + 6) % 6;
          const wave = ((y - 26 + (rib > 2.2 && rib < 4.5 ? 1 : 0)) % 7);
          let dens = 4.2 + (nx > 0 ? nx * 4.0 : 0) + v * 2.2;
          if (rib < 1.4 || wave < 1.1) dens = 13.5;
          else if (rib > 4.2 && nx < 0.3) dens = 0.5;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Top ridge beam & upturned end finials (onigawara)
      const dRidge = polyDist(x, y, ridge);
      const onFinL = Math.hypot(x - 39, y - 22) < 5.8;
      const onFinR = Math.hypot(x - 117, y - 22) < 5.8;
      if (dRidge >= 0 || onFinL || onFinR) {
        if (dRidge < 2.3 || (onFinL && Math.hypot(x - 39, y - 22) > 3.2) || (onFinR && Math.hypot(x - 117, y - 22) > 3.2)) {
          val = 2;
        } else {
          val = y < 25 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1);
        }
      }

      base[idx] = val;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 52 + 52) % 52;
    const open = Math.round(13 * pulse(t, 6, 19, 29, 45));

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) {
          // Subtle warm spilled light onto top stair step when doors open
          if (open > 2 && y >= 115 && y <= 122 && Math.abs(x - 78) <= open + 5 && bayer[y & 3][x & 3] > 5) {
            data[rowOff + x] = WHITE;
          } else {
            data[rowOff + x] = v === 2 ? BLACK : WHITE;
          }
          continue;
        }

        // Dynamic sliding/opening double lattice wooden doors
        const dx = Math.abs(x - 78);
        if (dx < open) {
          // Glowing warm inner sanctuary opening
          const edge = open - dx;
          const glowDens = edge > 2 ? (y > 90 && y < 110 ? 0.5 : 2.5) : 6.0;
          data[rowOff + x] = bayer[y & 3][x & 3] < glowDens ? BLACK : WHITE;
        } else {
          // Wooden shoji/lattice door leaves shifting outward
          const lx = dx - open;
          const isStile = lx < 2.2 || lx > 15 || (lx % 6 < 1.5);
          const isRail = ((y - 84) % 7 < 1.6) || y > 111;
          if (isStile || isRail) data[rowOff + x] = BLACK;
          else data[rowOff + x] = bayer[y & 3][x & 3] < (x > 78 ? 6.5 : 4.2) ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return templehall_mono;
},
function(){
const restaurant_mono = (() => {
  // レストラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 empty, 1 white, 2 black, 3 big display pane glass
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Ground sidewalk plinth beneath building (y 128..137)
      if (x >= 20 && x <= 136 && y >= 128 && y <= 137) {
        if (x < 23 || x > 133 || y < 130 || y > 134) val = 2;
        else val = bayer[y & 3][x & 3] < (y > 131 ? 6.5 : 1.5) ? 2 : 1;
      }

      // Main 1-story restaurant facade (x 23..133, y 54..131)
      if (x >= 23 && x <= 133 && y >= 54 && y <= 131) {
        if (x < 26 || x > 130 || y < 57) val = 2;
        else if (y < 64) {
          // Flat roof cornice molding band
          val = y === 61 ? 2 : (bayer[y & 3][x & 3] < 3.0 ? 2 : 1);
        } else {
          // Brick/plaster storefront walls
          const row = ((y - 64) / 7) | 0;
          const mortarY = (y - 64) % 7 === 0;
          const mortarX = ((x + (row & 1) * 7) % 14 === 0);
          if (y > 113) {
            // Lower wainscoting timber paneling
            const dens = (x % 8 < 1.5 || mortarY) ? 13 : (x > 96 ? 8.5 : 6.0);
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else {
            val = (mortarY || mortarX) ? (bayer[y & 3][x & 3] < 7 ? 2 : 1) : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
          }
        }
      }

      // Large front glass display pane (left: x 31..91, y 84..113)
      if (x >= 31 && x <= 91 && y >= 84 && y <= 113) {
        if (x < 34 || x > 88 || y < 87 || y > 110) val = 2;
        else if (Math.abs(x - 61) < 1.5 || Math.abs(y - 96) < 1.3) val = 2; // mullions
        else val = 3; // dynamic lit/unlit glass
      }

      // Front wooden door with small pane & brass handle (right: x 98..124, y 83..131)
      if (x >= 98 && x <= 124 && y >= 83 && y <= 131) {
        if (x < 101 || x > 121 || y < 86) val = 2;
        else if (x >= 105 && x <= 117 && y >= 90 && y <= 107) {
          if (x < 107 || x > 115 || y < 92 || y > 105) val = 2;
          else val = 3;
        } else {
          // Wood grain vertical lines & lower door panel
          const dKnob = Math.hypot(x - 104, y - 114);
          if (dKnob < 2.6) val = dKnob > 1.3 ? 2 : 1;
          else {
            const panel = x >= 105 && x <= 117 && y >= 112 && y <= 125;
            val = (panel && (x === 105 || x === 117 || y === 112 || y === 125)) ? 2 :
              bayer[y & 3][x & 3] < (x % 5 === 0 ? 11.5 : 8.2) ? 2 : 1;
          }
        }
      }

      // Circular rooftop medallion sign with crisp fork & knife silhouette (no text!)
      const sx = x - 78, sy = y - 38;
      const sr = Math.hypot(sx, sy);
      if (sr <= 22.5 && y >= 15) {
        if (sr > 19.8 || (sr > 15.2 && sr < 17.5)) val = 2;
        else if (sr >= 17.5) val = bayer[y & 3][x & 3] < 2.5 ? 2 : 1; // white/gold rim ring
        else {
          // Left utensil: Fork
          const forkHandle = Math.abs(sx + 6.5) < 1.8 && sy >= -3 && sy <= 11;
          const forkHead = Math.abs(sx + 6.5) < 4.5 && sy >= -6 && sy <= -2;
          const forkTines = (Math.abs(sx + 9.8) < 1.1 || Math.abs(sx + 6.5) < 1.1 || Math.abs(sx + 3.2) < 1.1) && sy >= -12 && sy <= -5;
          // Right utensil: Knife
          const knifeHandle = Math.abs(sx - 6.5) < 1.8 && sy >= 1 && sy <= 11;
          const knifeBlade = sx >= 3.5 && sx <= 8.5 && sy >= -12 && sy <= 1 && (sx > 6.5 - (sy + 12) * 0.25);
          if (forkHandle || forkHead || forkTines || knifeHandle || knifeBlade) val = 1; // crisp white icons
          else val = bayer[y & 3][x & 3] < 12.2 ? 2 : 1; // rich dark sign disc
        }
      }

      base[idx] = val;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const isLit = t >= 11 && t < 37;
    const breeze = Math.sin(t * Math.PI / 12);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        let out = 0;
        if (v === 2) out = BLACK;
        else if (v === 1) out = WHITE;
        else if (v === 3) {
          if (isLit) {
            // Warm glowing interior lamp light
            const dGlow = Math.hypot((x - 61) / 30, (y - 98) / 14);
            const dens = dGlow < 0.7 ? 0 : dGlow * 2.5;
            out = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
          } else {
            // Daytime cool reflective glass with crisp diagonal streaks
            const diag = ((x + y) % 18);
            const dens = diag < 4 ? 0.5 : (diag < 8 ? 3.5 : 8.8);
            out = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
          }
        }

        // Animated scalloped red-and-white striped awning overhanging storefront
        if (x >= 17 && x <= 139 && y >= 59 && y <= 88) {
          const tTop = (y - 59) / 21;
          const halfSpan = 53 + tTop * 9;
          const adx = Math.abs(x - 78);
          if (adx <= halfSpan) {
            const stripeIdx = Math.floor((x - 78 + 70) / 11.5);
            const flutter = Math.round(breeze * 2.2 * Math.sin(stripeIdx * 0.9 + 0.5));
            const scallopY = 77 + flutter + Math.sqrt(Math.max(0, 1 - Math.pow(((x - 78 + 70) % 11.5) / 5.75 - 1, 2))) * 4.5;
            if (y <= scallopY) {
              const onEdge = adx > halfSpan - 2.6 || y < 61.5 || y > scallopY - 2.3;
              if (onEdge) out = BLACK;
              else {
                const isRedStripe = (stripeIdx & 1) === 0;
                if (isRedStripe) {
                  // Engraved mid-dark red stripe with subtle fold shading
                  const fold = y > 72 ? 12.0 : 8.5;
                  out = bayer[y & 3][x & 3] < fold ? BLACK : WHITE;
                } else {
                  // Crisp white stripe with delicate edge shade
                  const fold = y > 73 ? 2.5 : 0.4;
                  out = bayer[y & 3][x & 3] < fold ? BLACK : WHITE;
                }
              }
            }
          }
        }

        data[rowOff + x] = out;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return restaurant_mono;
},
function(){
const barberpole_mono = (() => {
  // 理髪店のサインポール　12fps・16コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // 0 empty, 1 white, 2 black, 3 glass spiral cylinder
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);
      let val = 0;

      // Top & bottom rounded silver domes
      const dTopDome = Math.hypot(dx / 25, (y - 36) / 20);
      const dBotDome = Math.hypot(dx / 25, (y - 120) / 20);
      if (y >= 15 && y <= 38 && dTopDome <= 1.0) {
        if (dTopDome > 0.88) val = 2;
        else {
          const nx = dx / 25, ny = (y - 36) / 20;
          let dens = 2.8 + (nx + 0.35) * 6.5 + (ny + 0.4) * 3.0;
          if (Math.hypot(nx + 0.38, ny + 0.42) < 0.28) dens = 0;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }
      if (y >= 118 && y <= 141 && dBotDome <= 1.0) {
        if (dBotDome > 0.88) val = 2;
        else {
          const nx = dx / 25, ny = (y - 120) / 20;
          let dens = 5.2 + (nx + 0.3) * 6.2 + ny * 3.5;
          if (nx > -0.58 && nx < -0.22 && ny < 0.5) dens = 0.8;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Flanged silver metal collars above & below glass cylinder
      if ((y >= 36 && y <= 49) || (y >= 107 && y <= 120)) {
        const edgeY = y < 80 ? (y < 39 || y > 46) : (y < 110 || y > 117);
        const bulge = y >= 40 && y <= 45 || y >= 111 && y <= 116 ? 32 : 28;
        if (adx <= bulge) {
          if (adx > bulge - 2.8 || edgeY) val = 2;
          else {
            const nx = dx / bulge;
            let dens = 3.2 + (nx + 0.35) * 6.5;
            if (nx > -0.62 && nx < -0.24) dens = 0;
            val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
          }
        }
      }

      // Central glass cylinder housing spiral stripes
      if (y > 49 && y < 107 && adx <= 23) {
        if (adx > 20.2) val = 2;
        else val = 3;
      }

      // Top finial ball tip
      const dBall = Math.hypot(dx, y - 16);
      if (dBall <= 6.2) {
        val = dBall > 3.8 ? 2 : (dx < -0.5 && y < 16 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));
      }

      base[idx] = val;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 16 + 16) % 16;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }

        const dx = x - cx;
        // Curved cylindrical wrapping coordinate for authentic rotating pole illusion
        const cylX = Math.asin(clamp(dx / 20.5, -1, 1)) * 13.5;
        const k = ((y + cylX * 0.78 + t * 2.5) % 40 + 40) % 40;
        const stripe = Math.floor(k / 10); // 0=red, 1=white, 2=blue, 3=white
        const onBorder = (k % 10 < 1.2);
        if (onBorder) { data[rowOff + x] = BLACK; continue; }

        // Glass cylindrical edge shade
        const nx = dx / 20.5;
        let shade = nx > 0.3 ? (nx - 0.3) * 5.0 : 0;
        let dens;
        if (stripe === 0) {
          // Red stripe: crisp woodcut mid-dark Bayer tone
          dens = 8.4 + shade;
        } else if (stripe === 2) {
          // Blue stripe: distinct diagonal hatch / darker tone so red vs blue reads clearly!
          dens = ((x - y + 200) % 3 === 0) ? 14 : 6.0 + shade;
        } else {
          // White stripe: clean snowy white with subtle shadow at right edge
          dens = 0.2 + shade * 1.1;
        }

        // Crisp vertical white glass reflection streaks on left side & right rim
        const onGlareL = dx >= -13 && dx <= -9 && y > 52 && y < 103 && !(y > 76 && y < 81);
        const onGlareR = dx >= 14 && dx <= 15 && y > 55 && y < 100;
        if (onGlareL || onGlareR) data[rowOff + x] = WHITE;
        else data[rowOff + x] = bayer[y & 3][x & 3] < clamp(dens, 0, 15) ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barberpole_mono;
},
function(){
const clawmachine_mono = (() => {
  // クレーンゲーム機　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 empty, 1 white, 2 black, 3 glass enclosure background
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Outer cabinet silhouette (x 30..126, y 16..140)
      const inCab = x >= 30 && x <= 126 && y >= 16 && y <= 140;
      const cornerCut = (Math.abs(x - 78) > 45 && (y < 20 || y > 136));
      if (inCab && !cornerCut) {
        if (x < 33 || x > 123 || y < 19 || y > 137) {
          val = 2;
        } else if (y < 36) {
          // Rounded marquee header box (no text, decorative star emblem)
          if (y > 32) val = 2;
          else if (Math.hypot(x - 78, y - 26) < 4.5) val = 1;
          else val = bayer[y & 3][x & 3] < (x < 62 ? 2.5 : 6.0) ? 2 : 1;
        } else if (y >= 36 && y <= 84) {
          // Upper glass showcase pillars & interior bay
          if (x < 40 || x > 116) {
            val = bayer[y & 3][x & 3] < (x > 116 ? 7.5 : 4.2) ? 2 : 1;
          } else if (y < 41) {
            // Top gantry rail track
            val = bayer[y & 3][x & 3] < (y === 39 ? 13 : 9.0) ? 2 : 1;
          } else if (y > 81) {
            val = 2;
          } else {
            val = 3; // interior glass bay (dynamic claw painted here)
          }
        } else if (y >= 85 && y <= 98) {
          // Protruding control deck shelf with red joystick & button
          if (y < 87 || y > 96) val = 2;
          else {
            const onBtn = x >= 94 && x <= 112 && y >= 88 && y <= 94;
            if (onBtn) {
              val = (x === 94 || x === 112 || y === 88 || y === 94) ? 2 : (y < 91 ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1));
            } else {
              val = bayer[y & 3][x & 3] < (y > 92 ? 7.5 : 3.5) ? 2 : 1;
            }
          }
        } else {
          // Lower body cabinet (pink metal mid-tone) with chute opening & coin box
          if (x >= 50 && x <= 84 && y >= 106 && y <= 130) {
            // Prize pickup chute recess
            if (x < 53 || x > 81 || y < 109 || y > 127) val = 2;
            else val = (y < 114 || bayer[y & 3][x & 3] < 14) ? 2 : 1;
          } else if (x >= 96 && x <= 112 && y >= 108 && y <= 126) {
            // Coin return door
            if (x < 98 || x > 110 || y < 110 || y > 124) val = 2;
            else if (Math.abs(x - 104) < 1.5 && y >= 113 && y <= 120) val = 2;
            else val = bayer[y & 3][x & 3] < 3.5 ? 2 : 1;
          } else {
            val = bayer[y & 3][x & 3] < (x < 46 ? 3.5 : x > 108 ? 8.8 : 6.0) ? 2 : 1;
          }
        }
      }

      // Control console joystick rising inside glass bay front
      if (Math.hypot(x - 53, y - 78) <= 6.2) {
        const d = Math.hypot(x - 53, y - 78);
        val = d > 4.2 ? 2 : (x < 52 && y < 78 ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1));
      }
      if (y >= 83 && y <= 88 && Math.abs(x - 53) <= 1.8) val = 2;

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 40 && xi <= 116 && yi >= 41 && yi <= 81) data[yi * size + xi] = col;
  }

  function drawLine(x0, y0, x1, y1, w, col) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= len; i++) {
      const px = x0 + (x1 - x0) * i / len;
      const py = y0 + (y1 - y0) * i / len;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) plot(px + ox, py + oy, col);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 60 + 60) % 60;
    const cx = 62 + Math.round(28 * pulse(t, 2, 12, 42, 55));
    const cy = 50 + Math.round(14 * pulse(t, 11, 19, 26, 39));
    const pinch = pulse(t, 20, 26, 36, 45);
    const spread = 11.5 - 6.0 * pinch;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }
        // Light airy interior glass backdrop with diagonal reflection streaks
        const diag = Math.abs((x - 52) + (y - 42) * 0.72);
        const streak = (diag < 6 || (diag > 12 && diag < 14));
        const dens = streak ? 0.0 : (y < 46 ? 3.0 : 1.0);
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Back rail shadow bar
    drawLine(40, 44, 116, 44, 0, BLACK);

    // Trolley carriage hub
    for (let j = -3; j <= 3; j++) {
      for (let i = -9; i <= 9; i++) {
        plot(cx + i, 43 + j, (Math.abs(j) === 3 || Math.abs(i) === 9) ? BLACK : (j < 0 ? WHITE : BLACK));
      }
    }
    // Braided drop cable
    drawLine(cx, 45, cx, cy, 1, BLACK);
    drawLine(cx, 45, cx, cy, 0, WHITE);

    // Curved three-prong steel claw (left, right, center depth prong)
    const elbowY = cy + 9;
    const tipY = cy + 17;
    // Left prong
    drawLine(cx - 2, cy + 4, cx - spread, elbowY, 2, BLACK);
    drawLine(cx - spread, elbowY, cx - spread * 0.62, tipY, 2, BLACK);
    drawLine(cx - 2, cy + 4, cx - spread, elbowY, 0, WHITE);
    drawLine(cx - spread, elbowY, cx - spread * 0.62, tipY, 0, WHITE);
    // Right prong
    drawLine(cx + 2, cy + 4, cx + spread, elbowY, 2, BLACK);
    drawLine(cx + spread, elbowY, cx + spread * 0.62, tipY, 2, BLACK);
    drawLine(cx + 2, cy + 4, cx + spread, elbowY, 0, WHITE);
    drawLine(cx + spread, elbowY, cx + spread * 0.62, tipY, 0, WHITE);
    // Center rear prong
    drawLine(cx, cy + 4, cx, tipY - 2, 1, BLACK);

    // Claw motor housing dome
    for (let j = -6; j <= 6; j++) {
      for (let i = -8; i <= 8; i++) {
        const d = Math.hypot(i / 8, j / 6);
        if (d <= 1.0) {
          plot(cx + i, cy + j, d > 0.72 ? BLACK : (i < -1 && j < 1 ? WHITE : (bayer[(cy + j) & 3][(cx + i) & 3] < 6 ? BLACK : WHITE)));
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clawmachine_mono;
},
function(){
const capsulemachine_mono = (() => {
  // カプセルトイ販売機　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Assorted capsule spheres inside glass globe [cx, cy, r, tone]
  const caps = [
    [53, 72, 10, 8.5], [71, 75, 10, 4.5], [90, 74, 10, 10.5], [106, 70, 9.5, 6.2],
    [47, 58, 9.5, 5.2], [65, 60, 10.5, 9.8], [84, 59, 10, 3.8], [102, 57, 10, 8.2],
    [55, 45, 9.5, 10.0], [74, 46, 10, 6.0], [93, 45, 9.5, 4.2], [107, 46, 8.5, 9.0]
  ];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Top red dome cap (x 38..118, y 16..34)
      if (x >= 38 && x <= 118 && y >= 16 && y <= 34) {
        const edge = Math.hypot((x - 78) / 40, (y - 31) / 15);
        if (edge <= 1.05 || y > 24) {
          if (y < 19 || y > 31 || x < 41 || x > 115 || edge > 0.96) val = 2;
          else val = bayer[y & 3][x & 3] < (x < 68 && y < 26 ? 1.8 : x > 95 ? 10.5 : 7.5) ? 2 : 1;
        }
      }

      // Rounded glass capsule container globe (x 31..125, y 33..86)
      const gE = Math.hypot((x - 78) / 46, (y - 60) / 28);
      if (y >= 33 && y <= 86 && gE <= 1.04) {
        if (gE > 0.94) {
          val = 2;
        } else {
          val = 1; // clean white glass backdrop
          // Draw packed capsule toy balls
          for (let c = 0; c < caps.length; c++) {
            const [ccx, ccy, cr, ctone] = caps[c];
            const d = Math.hypot(x - ccx, y - ccy);
            if (d <= cr) {
              if (d > cr - 1.8) val = 2;
              else if (Math.abs(y - ccy) < 1.0) val = 2; // capsule seam
              else if (y < ccy) {
                // Upper frosted white half with crisp dot glint
                val = (Math.hypot(x - (ccx - 3), y - (ccy - 3)) < 2.3) ? 1 : (bayer[y & 3][x & 3] < 1.5 ? 2 : 1);
              } else {
                // Lower colored half in distinct Bayer halftone
                val = bayer[y & 3][x & 3] < ctone ? 2 : 1;
              }
            }
          }
          // Diagonal clear glass reflection streaks across globe front
          if ((Math.abs((x - 52) + (y - 42) * 0.5) < 3.0) && y > 37 && y < 78) val = 1;
        }
      }

      // Red lower vending body box (x 40..116, y 84..139)
      if (x >= 40 && x <= 116 && y >= 84 && y <= 139) {
        const corner = Math.abs(x - 78) > 34 && y > 134;
        if (!corner) {
          if (x < 43 || x > 113 || y < 87 || y > 136 || y === 109) {
            val = 2;
          } else if (x >= 56 && x <= 100 && y >= 113 && y <= 133) {
            // Dark recessed bottom prize dispenser chute bay
            if (x < 59 || x > 97 || y < 116 || y > 130) val = 2;
            else val = 2;
          } else {
            // Red enamel cabinet shading
            const dens = (x < 56 ? 3.2 : x > 98 ? 10.2 : 7.0) + (y > 125 ? 1.8 : 0);
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
            // Small coin slot on left of rotary knob
            if (x >= 48 && x <= 55 && y >= 94 && y <= 104) {
              val = (x === 51 || x === 52) && y >= 96 && y <= 102 ? 2 : 1;
            }
          }
        }
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawCapsule(cx, cy, r) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) {
          if (d > r - 1.8 || Math.abs(j) < 0.8) plot(cx + i, cy + j, BLACK);
          else if (j < 0) plot(cx + i, cy + j, WHITE);
          else plot(cx + i, cy + j, bayer[(cy + j) & 3][(cx + i) & 3] < 6 ? BLACK : WHITE);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 52 + 52) % 52;
    const spin = Math.PI * pulse(t, 2, 20, 35, 48);
    const cosA = Math.cos(spin), sinA = Math.sin(spin);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Dispensed capsule rolling into bottom dark chute
    if (t > 17 && t < 42) {
      const amount = pulse(t, 17, 23, 36, 42);
      const bounce = Math.round(4 * pulse(t, 23, 25, 26, 29));
      const r = Math.max(3, Math.round(8.5 * amount));
      drawCapsule(78 + Math.round((1 - amount) * 8), 124 - bounce, r);
    }

    // Rotating large white circular dial & crossbar handle at (78, 97)
    const hx = 78, hy = 97;
    for (let j = -14; j <= 14; j++) {
      for (let i = -14; i <= 14; i++) {
        const d = Math.hypot(i, j);
        if (d <= 13.5) {
          if (d > 11.2) plot(hx + i, hy + j, BLACK);
          else {
            const rx = cosA * i + sinA * j;
            const ry = -sinA * i + cosA * j;
            // Prominent rotating handle bar across dial face
            if (Math.abs(ry) <= 4.2 && Math.abs(rx) <= 11.0) {
              plot(hx + i, hy + j, (Math.abs(ry) > 2.6 || Math.abs(rx) > 9.5) ? BLACK : WHITE);
            } else {
              plot(hx + i, hy + j, bayer[(hy + j) & 3][(hx + i) & 3] < 5.5 ? BLACK : WHITE);
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsulemachine_mono;
},
function(){
const noren_mono = (() => {
  // のれん　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static wooden suspension rod + 6 fabric loops
  const rodBase = new Uint8Array(size * size);
  const loopCenters = [30, 52, 67, 89, 104, 126];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Horizontal wooden rod (x 15..141, y 32..43)
      if (x >= 15 && x <= 141 && y >= 32 && y <= 43) {
        if (x < 18 || x > 138 || y < 35 || y > 40) val = 2;
        else {
          // Crisp bamboo wood grain
          val = y === 36 ? 1 : (bayer[y & 3][x & 3] < (y > 38 ? 8.5 : 3.0) ? 2 : 1);
        }
      }

      // Cloth hanging loops wrapping over rod
      for (let l = 0; l < loopCenters.length; l++) {
        const lx = loopCenters[l];
        if (Math.abs(x - lx) <= 5.2 && y >= 27 && y <= 49) {
          if (Math.abs(x - lx) > 3.0 || y < 29) val = 2;
          else val = bayer[y & 3][x & 3] < (x < lx ? 4.5 : 9.0) ? 2 : 1;
        }
      }

      rodBase[idx] = val;
    }
  }

  // Three plain indigo fabric panels hanging down from y=46..126
  const panels = [
    [23, 59],   // left
    [60, 96],   // center
    [97, 133]   // right
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const gust = pulse(t, 3, 14, 17, 35);
    const sway = Math.sin(t * Math.PI / 24);

    for (let i = 0; i < rodBase.length; i++) {
      const v = rodBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Draw the 3 cloth panels sequentially billowing in wind
    for (let p = 0; p < 3; p++) {
      const [px0, px1] = panels[p];
      const dyPanel = p === 1 ? -Math.round(gust * 3) : 0;
      const yTop = 46;
      const yBot = 126 + dyPanel;

      for (let y = yTop; y <= yBot; y++) {
        const frac = (y - yTop) / 80;
        let dx = 0;
        if (p === 0) dx = Math.round(frac * (sway * 2.5 - gust * 9.5));
        else if (p === 2) dx = Math.round(frac * (sway * 2.5 + gust * 9.5));
        else dx = Math.round(frac * Math.sin(t * Math.PI / 12) * 5.0);

        const rowOff = y * size;
        for (let x = px0; x <= px1; x++) {
          const tx = x + dx;
          if (tx < 2 || tx >= size - 2) continue;
          const isEdge = (x < px0 + 2.8 || x > px1 - 2.8 || y < yTop + 2.5 || y > yBot - 3.0);
          if (isEdge) { data[rowOff + tx] = BLACK; continue; }

          // Indigo woven cotton shading with vertical folds & crisp woven cross-texture
          const u = (x - px0) / (px1 - px0);
          const fold = Math.sin(u * Math.PI * 2.0 + p * 0.7) * 2.0;
          let dens = 8.4 + fold + frac * 1.6;
          // Crisp vertical highlight streak on left third of each panel
          if (u > 0.16 && u < 0.30 && y < yBot - 10) dens = 2.6;
          // Delicate woven fabric weft line every 4px
          if (y % 4 === 0) dens += 1.0;
          // Deepened hem band shadow
          if (y > yBot - 9) dens += 2.2;
          data[rowOff + tx] = bayer[y & 3][tx & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return noren_mono;
},
function(){
const paperlantern_mono = (() => {
  // ちょうちん　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // Static curved wire bail handle at top
  const bail = new Uint8Array(size * size);
  for (let y = 14; y <= 46; y++) {
    for (let x = 44; x <= 112; x++) {
      const d = Math.hypot((x - cx) / 27, (y - 44) / 27);
      if (d >= 0.86 && d <= 1.06 && y <= 45) {
        bail[y * size + x] = (d < 0.90 || d > 1.02) ? 2 : (x < cx ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const glow = pulse(t, 2, 12, 17, 33);

    for (let i = 0; i < bail.length; i++) {
      const v = bail[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Lantern silk body (y 40..137) swaying smoothly from top handle
    for (let y = 40; y <= 137; y++) {
      const dx = Math.round((y - 42) * 0.08 * sway);
      const rowOff = y * size;

      // Top & bottom black lacquered collar caps
      if (y <= 53 || y >= 125) {
        const hw = y <= 53 ? 28 + Math.sin((y - 40) / 13 * Math.PI) * 3 : 27 + Math.sin((y - 125) / 12 * Math.PI) * 2;
        for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
          const tx = cx + i + dx;
          if (tx < 0 || tx >= size) continue;
          const isRim = Math.abs(i) > hw - 2.6 || y < 43 || y > 134 || y === 53 || y === 125;
          if (isRim) data[rowOff + tx] = BLACK;
          else {
            const nx = i / hw;
            const dens = (nx > -0.62 && nx < -0.25) ? 2.5 : (nx > 0.35 ? 14 : 11.5);
            data[rowOff + tx] = bayer[y & 3][tx & 3] < dens ? BLACK : WHITE;
          }
        }
        continue;
      }

      // Rounded ovoid ribbed red washi paper lantern body (y 54..124)
      const v = (y - 89) / 36;
      const hw = 45 * Math.sqrt(Math.max(0.28, 1 - v * v * 0.72));
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const tx = cx + i + dx;
        if (tx < 0 || tx >= size) continue;
        const edge = hw - Math.abs(i);
        if (edge < 2.8) { data[rowOff + tx] = BLACK; continue; }

        // Gently downward-bowing horizontal bamboo hoop ribs
        const ny = (y - 89) / 35;
        const arch = (1 - (i / hw) * (i / hw)) * 3.0;
        const ribY = ((y - 54 - arch) % 10 + 10) % 10;
        if (ribY < 1.55) { data[rowOff + tx] = BLACK; continue; }

        const nx = i / hw;
        // Rich translucent red paper base halftone with crisp curved left highlight
        let dens = 7.4 + (nx + 0.15) * 4.2 + Math.abs(ny) * 2.2;
        if (nx > -0.66 && nx < -0.34 && Math.abs(ny) < 0.75) dens = 1.2;
        // Inner candle glow radiating brightly outward through washi paper!
        const gd = Math.hypot(nx / 0.85, ny / 0.72);
        if (gd < 0.25 + glow * 0.72) {
          const factor = 1 - gd / (0.25 + glow * 0.72);
          dens -= factor * glow * 11.5;
        }
        data[rowOff + tx] = bayer[y & 3][tx & 3] < clamp(dens, 0, 14) ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paperlantern_mono;
},
function(){
const tatami_mono = (() => {
  // 畳　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Isometric rectangular tatami mat matching 16bit orientation
  const TL = [94, 34];
  const TR = [139, 60];
  const BR = [60, 106];
  const BL = [15, 80];
  const thick = 14;

  const topPoly = [TL, TR, BR, BL];
  const sideL = [BL, BR, [BR[0], BR[1] + thick], [BL[0], BL[1] + thick]];
  const sideR = [BR, TR, [TR[0], TR[1] + thick], [BR[0], BR[1] + thick]];
  const outer = [TL, TR, [TR[0], TR[1] + thick], [BR[0], BR[1] + thick], [BL[0], BL[1] + thick], BL];

  // Local oblique mat coords (u along length BL->TL, v across width BL->BR)
  const ux = TL[0] - BL[0], uy = TL[1] - BL[1]; // (79, -46)
  const vx = BR[0] - BL[0], vy = BR[1] - BL[1]; // (45, 26)
  const det = ux * vy - uy * vx;

  // 0 empty, 1 white, 2 black, 3 woven igusa rush top face (glintable)
  const base = new Uint8Array(size * size);
  const uMap = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polyDist(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      if (dOut < 2.8) { base[idx] = 2; continue; }

      const dTop = polyDist(x, y, topPoly);
      const dSL = polyDist(x, y, sideL);
      const dSR = polyDist(x, y, sideR);

      if (dTop >= 0) {
        const px = x - BL[0], py = y - BL[1];
        const u = (px * vy - py * vx) / det; // 0..1 along length
        const v = (ux * py - uy * px) / det; // 0..1 across width
        uMap[idx] = u;

        // Navy-indigo woven cloth border strips (heri) along both long edges
        const isHeri = v < 0.16 || v > 0.84;
        if (Math.abs(v - 0.16) < 0.022 || Math.abs(v - 0.84) < 0.022) {
          base[idx] = 2;
        } else if (isHeri) {
          // Crisp dark woven border texture
          const weave = ((x + y) % 3 === 0 || (x - y + 200) % 5 === 0);
          base[idx] = (bayer[y & 3][x & 3] < 10.5 || weave) ? 2 : 1;
        } else {
          // Light yellowish-green woven rush (igusa) top face with fine crisp rush ribs
          const rib = ((u * 46) % 1);
          const cross = ((v * 20) % 1);
          let dens = 1.6 + (1 - u) * 0.8;
          if (rib < 0.24) dens = 4.5;
          if (cross < 0.14 && ((Math.floor(u * 46) & 1) === 0)) dens += 2.2;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 3;
        }
      } else if (dSL >= 0 && dSL >= dSR) {
        // Short cross-cut straw front-left side thickness
        if (dSL < 1.3) base[idx] = 2;
        else {
          const px = x - BL[0], py = y - BL[1];
          const v = clamp(px / 45, 0, 1);
          if (v < 0.16 || v > 0.84) base[idx] = bayer[y & 3][x & 3] < 11.5 ? 2 : 1;
          else {
            const straw = ((x + y * 2) % 4 === 0);
            base[idx] = straw ? 2 : (bayer[y & 3][x & 3] < 4.0 ? 2 : 1);
          }
        }
      } else if (dSR >= 0) {
        // Long shaded front-right thickness showing dark navy heri border edge
        if (dSR < 1.3) base[idx] = 2;
        else {
          const hatch = (y % 3 === 0);
          base[idx] = (bayer[y & 3][x & 3] < 10.5 || hatch) ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const waveU = t < 32 ? -0.15 + (t / 32) * 1.3 : -9;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (v === 3) {
        const dWave = Math.abs(uMap[i] - waveU);
        data[i] = dWave < 0.11 ? WHITE : WHITE;
      } else if (v === 2) {
        // Gently sweep soft light glint across rush rib lines without affecting borders
        const dWave = Math.abs(uMap[i] - waveU);
        if (uMap[i] > 0 && dWave < 0.08 && ((i % 3) !== 0)) data[i] = WHITE;
        else data[i] = BLACK;
      } else {
        data[i] = WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tatami_mono;
},
function(){
const hibachi_mono = (() => {
  // 火鉢　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // 0 empty, 1 white, 2 black, 3 ash interior bed (glows subtly)
  const base = new Uint8Array(size * size);

  function potWidth(y) {
    if (y < 54 || y > 134) return -1;
    if (y < 62) return 55.5 + Math.sin((y - 54) / 8 * Math.PI * 0.5) * 2.5;
    if (y < 121) {
      const t = (y - 62) / 59;
      return 58 * Math.sqrt(Math.max(0.42, 1 - Math.pow(t - 0.12, 2) * 0.80));
    }
    return 37 - (y - 121) * 0.25;
  }

  // Angular black charcoal chunks resting inside white ash
  function inCoal(x, y) {
    const c1 = Math.hypot((x - 66) / 14, (y - 56) / 8) < 1.0 && y > 47;
    const c2 = Math.hypot((x - 91) / 12, (y - 58) / 7.5) < 1.0 && y > 49;
    const c3 = Math.hypot((x - 77) / 11, (y - 62) / 6.5) < 1.0 && y > 55;
    return c1 || c2 || c3;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Wide thick glazed porcelain rim & ash opening at top (y 33..74)
      const rimOut = Math.hypot(dx / 56, (y - 56) / 22);
      const rimIn = Math.hypot(dx / 42, (y - 57) / 15.5);
      if (rimOut <= 1.0 && y >= 34 && y <= 76) {
        if (rimOut > 0.91 || (rimIn >= 0.92 && rimIn <= 1.04)) {
          base[idx] = 2;
        } else if (rimIn < 0.92) {
          if (inCoal(x, y)) {
            // Faceted dark charcoal chunks with crisp top glint
            const topBevel = y < 53 && dx < -4;
            base[idx] = topBevel ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : (bayer[y & 3][x & 3] < 13.5 ? 2 : 1);
          } else {
            // Soft powdery white ash bed
            base[idx] = 3;
          }
        } else {
          // Thick bright glazed ceramic lip rim
          const lit = (dx < -6 ? 0.2 : dx > 20 ? 5.5 : 1.6);
          base[idx] = bayer[y & 3][x & 3] < lit ? 2 : 1;
        }
        continue;
      }

      const pw = potWidth(y);
      if (pw > 0 && adx <= pw) {
        const edge = pw - adx;
        if (edge < 2.8 || y > 130.5 || (Math.abs(y - 122) < 1.5 && adx < 41)) {
          base[idx] = 2;
          continue;
        }
        const nx = dx / pw;
        const ny = (y - 84) / 48;
        // Glossy bulging blue ceramic body shading
        let dens = 4.8 + (nx + 0.35) * 6.8 + Math.max(0, ny) * 3.8;
        if (y > 122) dens += 3.5; // darker recessed foot ring
        // Crisp curved porcelain reflection streak on left shoulder
        const glare = Math.hypot((nx + 0.56) / 0.16, (ny + 0.18) / 0.36);
        if (glare < 1.0) dens = 0;
        if (nx > -0.78 && nx < -0.42 && ny > -0.6 && ny < 0.2 && glare >= 1.0) dens -= 1.8;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const heat = pulse(t, 2, 11, 17, 31);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3) {
          // Soft white ash with gentle breathing ember warmth near center coals
          const dCenter = Math.hypot(x - 79, y - 61);
          const ashNoise = bayer[y & 3][x & 3] < (dCenter < 18 && heat > 0.25 ? Math.max(0, 1.5 - heat * 2) : 2.6);
          data[rowOff + x] = ashNoise ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Breathing radiant fissure glow tucked between charcoal chunks
    if (heat > 0.25) {
      const r = 3 + heat * 6.5;
      for (let j = -10; j <= 10; j++) {
        for (let i = -14; i <= 14; i++) {
          const d = Math.hypot(i / (r * 1.4), j / (r * 0.72));
          if (d < 1.0 && (d < 0.55 || bayer[(61 + j) & 3][(78 + i) & 3] > d * 12)) {
            plot(78 + i, 61 + j, WHITE);
          }
        }
      }
    }

    // Single rising ember spark with crisp dark ink halo so it reads sharply over empty air
    if (t > 7 && t < 21) {
      const h = t - 7;
      const sx = 82 + Math.round(Math.sin(h * 0.65) * 4.5);
      const sy = 50 - h * 2.5;
      const sr = h > 10 ? 1 : 2;
      for (let j = -sr - 1; j <= sr + 1; j++) {
        for (let i = -sr - 1; i <= sr + 1; i++) {
          if (Math.hypot(i, j) <= sr + 1.2) plot(sx + i, sy + j, BLACK);
        }
      }
      for (let j = -sr; j <= sr; j++) {
        for (let i = -sr; i <= sr; i++) {
          if (Math.hypot(i, j) <= sr * 0.85) plot(sx + i, sy + j, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hibachi_mono;
},
function(){
const stonelantern_mono = (() => {
  // 石灯籠　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 78;
  // Sweeping hexagonal stone umbrella roof (kasa)
  const kasa = [
    [62, 34], [94, 34], [116, 46], [134, 52], [134, 59],
    [122, 62], [34, 62], [22, 59], [22, 52], [40, 46]
  ];

  // 0 empty, 1 white, 2 black, 3 firebox recess interior
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);
      const grain = hash2(x >> 1, y >> 1) * 1.4;
      let val = 0;

      // Top pointed lotus-bud finial (hoju)
      const dHoju = Math.hypot(dx / 9.5, (y - 25) / 10);
      if (y >= 15 && y <= 35 && (dHoju <= 1.0 || (y < 24 && adx < (y - 15) * 0.9))) {
        if (dHoju > 0.78 || (y < 24 && adx > (y - 15) * 0.9 - 2.3)) val = 2;
        else val = bayer[y & 3][x & 3] < (dx < 0 ? 1.5 : 6.5) ? 2 : 1;
      }

      // Square stone firebox (hibukuro: x 52..104, y 61..88)
      if (x >= 52 && x <= 104 && y >= 61 && y <= 88) {
        if (x < 55 || x > 101) val = 2;
        else if (x >= 63 && x <= 93 && y >= 64 && y <= 85) {
          val = 3; // glowing interior opening
        } else {
          val = bayer[y & 3][x & 3] < (dx < 0 ? 2.5 : 7.2) + grain ? 2 : 1;
        }
      }

      // Middle platform (chudai: x 46..110, y 87..101)
      if (x >= 46 && x <= 110 && y >= 87 && y <= 101) {
        if (x < 49 || x > 107 || y < 89 || y > 98) val = 2;
        else {
          const dens = y < 93 ? 1.6 : (y > 95 ? 7.5 : 4.2 + (dx / 32) * 2.5);
          val = bayer[y & 3][x & 3] < dens + grain ? 2 : 1;
        }
      }

      // Waisted stone pillar column (sao: y 100..124)
      if (y >= 100 && y <= 124) {
        const hw = 14 + Math.pow((y - 110) / 14, 2) * 6;
        if (adx <= hw) {
          if (adx > hw - 2.7) val = 2;
          else val = bayer[y & 3][x & 3] < (3.2 + (dx / hw) * 4.5 + grain) ? 2 : 1;
        }
      }

      // Broad stepped stone base pedestal (kiso: y 123..139)
      if (x >= 45 && x <= 111 && y >= 123 && y <= 139) {
        if (x < 48 || x > 108 || y < 125 || y > 136) val = 2;
        else {
          const dens = y < 129 ? 1.6 : (y > 133 ? 8.5 : 4.5 + (dx / 33) * 2.5);
          val = bayer[y & 3][x & 3] < dens + grain ? 2 : 1;
        }
      }

      // Sweeping stone umbrella roof (kasa)
      const dK = polyDist(x, y, kasa);
      if (dK >= 0) {
        if (dK < 2.8 || y === 55) val = 2;
        else {
          const seam = Math.abs(Math.abs(dx) - (y - 34) * 0.9) < 1.3 && y < 55;
          if (seam) val = 2;
          else {
            const dens = y > 55 ? 10.5 : (dx < -8 ? 1.2 : dx > 12 ? 6.8 : 3.5);
            val = bayer[y & 3][x & 3] < dens + grain ? 2 : 1;
          }
        }
      }

      base[idx] = val;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const heat = 0.72 - 0.22 * Math.cos(t * Math.PI / 12) - 0.1 * Math.sin(t * Math.PI / 4);
    const flameH = 8 + heat * 9;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) {
          // Subtle flickering reflected light under roof eave & on platform top
          if (heat > 0.72 && Math.abs(x - cx) < 18 && ((y >= 59 && y <= 63) || (y >= 88 && y <= 92)) && bayer[y & 3][x & 3] > 6) {
            data[rowOff + x] = WHITE;
          } else {
            data[rowOff + x] = v === 2 ? BLACK : WHITE;
          }
          continue;
        }

        // Cross stone lattice bars (+) across opening
        if (Math.abs(x - cx) < 2.0 || Math.abs(y - 74) < 1.8) {
          data[rowOff + x] = BLACK;
          continue;
        }

        // Dancing inner oil flame silhouette inside dark firebox
        const fy = 82 - y;
        const fw = fy >= 0 && fy <= flameH ? Math.sin(fy / flameH * Math.PI) * (5.5 + heat * 3.0) : -1;
        const sway = Math.sin(t * 0.5 + fy * 0.3) * (fy / flameH) * 1.6;
        if (fw > 0 && Math.abs(x - cx - sway) <= fw) {
          data[rowOff + x] = WHITE;
        } else {
          // Warm radial light spill inside firebox around flame
          const d = Math.hypot((x - cx) / 14, (y - 76) / 10);
          const lit = heat * 10.5 * (1 - clamp(d, 0, 1));
          data[rowOff + x] = bayer[y & 3][x & 3] < lit ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stonelantern_mono;
}
]);
