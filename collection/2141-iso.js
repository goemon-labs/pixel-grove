window.pixelBatch("2141-iso",[
function(){
const sailplane_iso = (() => {
  // グライダー　12fps・48コマ（アイソメトリック）
  const size = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", b: "#1552af", c: "#148cef",
    d: "#4dcfff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Isometric glider facing front-right (+x nose, -x tail, +y left/far wing, -y right/near wing)
  // Actually let's use standard screen direction: nose down-right (+x), tail up-left (-x), wings sweeping down-left (+y) and up-right (-y)!
  const cx = 42, cy = 43;
  function proj(x, y, z, roll, rise) {
    // Bank around fuselage x-axis
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const ry = y * cr - z * sr;
    const rz = y * sr + z * cr;
    return [cx + (x - ry) * 0.80, cy + (x + ry) * 0.40 - rz * 0.90 - rise, x + ry + rz * 0.08];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const roll = Math.sin((t * Math.PI) / 24) * 0.16;
    const rise = Math.sin((t * Math.PI) / 24) * 2.5;

    // 1. Sleek tapered white glider fuselage (x: -26 tail .. +26 nose)
    for (let x = -26; x <= 26; x += 0.42) {
      let r;
      if (x < -2) r = 1.6 + ((x + 26) / 24) * 2.6; // slender tail boom
      else if (x < 12) r = 4.2 + Math.sin(((x + 2) / 14) * Math.PI) * 1.1; // roomy cockpit belly
      else {
        const s = (x - 12) / 14;
        r = Math.max(0.4, 4.2 * Math.sqrt(Math.max(0, 1 - s * s * 0.96))); // aerodynamic nose cone
      }
      const isCanopy = x >= 4 && x <= 18.5;
      const segs = Math.max(12, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const p = proj(x, c * r * 0.95, s * r * 1.05, roll, rise);
        let col;
        if (isCanopy && s > 0.22 && Math.abs(c) < 0.88) {
          // Glossy blue teardrop cockpit canopy
          col = (s > 0.65 && c < 0.1 && x > 7 && x < 14) ? "W" : s > 0.55 ? "d" : c > 0.3 ? "b" : "c";
        } else {
          const l = c * -0.4 + s * 0.78 + 0.1;
          if (l > 0.68) col = "W";
          else if (l > 0.35) col = "C";
          else if (l > -0.05) col = "A";
          else if (l > -0.35) col = "S";
          else col = "B";
        }
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 2. Long high-aspect white main wings with bright RED wingtips (y: -36 .. +36)
    for (let y = -36; y <= 36; y += 0.45) {
      const ay = Math.abs(y) / 36;
      const chord = 9.0 * (1 - ay * 0.52);
      const sweepX = 2.0 - ay * 4.5;
      const dihedralZ = 1.6 + ay * 2.2;
      const isTip = Math.abs(y) > 29.0;
      for (let dx = -chord * 0.5; dx <= chord * 0.5; dx += 0.45) {
        const px = sweepX + dx;
        const edge = (dx + chord * 0.5) / chord;
        const pT = proj(px, y, dihedralZ + (1 - Math.abs(edge - 0.4) * 1.4) * 0.9, roll, rise);
        let col;
        if (isTip) col = dx > 0 ? "P" : y < 0 ? "R" : "E";
        else if (dx > 0.5) col = "W";
        else if (edge < 0.25) col = "A";
        else col = "C";
        dot3(pT[0], pT[1], pT[2] + 0.25, col);
        // Thin underside wing shadow thickness
        if (edge < 0.18 || edge > 0.85 || isTip && Math.abs(y) > 35.0) {
          const pB = proj(px, y, dihedralZ - 0.8, roll, rise);
          dot3(pB[0], pB[1], pB[2], isTip ? "E" : "B");
        }
      }
    }

    // 3. Tall slender vertical tail fin at rear (-26..-18, z: 1..15.5) with red top edge
    for (let z = 1.5; z <= 15.0; z += 0.45) {
      const s = (z - 1.5) / 13.5;
      const x0 = -24.5 - s * 5.0;
      const x1 = -16.5 - s * 8.0;
      for (let x = x0; x <= x1; x += 0.45) {
        const isRed = z > 12.2;
        const p = proj(x, 0, z, roll, rise);
        dot3(p[0], p[1], p[2] + 0.15, isRed ? (x > x1 - 2 ? "P" : "R") : (x < x0 + 2 ? "A" : "W"));
        dot3(p[0] + 0.8, p[1], p[2] - 0.15, isRed ? "E" : "S");
      }
    }

    // 4. T-tail horizontal stabilizer perched atop vertical tail fin (z = 15.0)
    for (let y = -11.5; y <= 11.5; y += 0.45) {
      const ay = Math.abs(y) / 11.5;
      const chord = 4.6 * (1 - ay * 0.45);
      const isTip = Math.abs(y) > 8.6;
      for (let dx = -chord * 0.5; dx <= chord * 0.5; dx += 0.45) {
        const p = proj(-26.5 + dx - ay * 1.2, y, 15.0, roll, rise);
        dot3(p[0], p[1], p[2] + 0.4, isTip ? "R" : dx > 0 ? "W" : "C");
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
return sailplane_iso;
},
function(){
const paddlesteamer_iso = (() => {
  // 外輪船　12fps・48コマ（アイソメトリック）
  const size = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#773520",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0", a: "#15295e",
    b: "#1552af", n: "#a6f2ff", o: "#ec5632"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Boat oriented bow front-right (+x), stern back-left (-x), visible side paddlewheel on front-left (+y)
  const cx = 42, cy = 53;
  function proj(x, y, z, bob, pitchAng) {
    const pz = z + x * Math.sin(pitchAng);
    return [cx + (x - y) * 0.80, cy + (x + y) * 0.40 - pz * 0.88 - bob, x + y + pz * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn, bob, pa) {
    for (let x = x0; x <= x1; x += 0.58) {
      for (let y = y0; y <= y1; y += 0.58) {
        const p = proj(x, y, z1, bob, pa);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.58) {
      for (let z = z0; z <= z1; z += 0.58) {
        const p = proj(x, y1, z, bob, pa);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.58) {
      for (let z = z0; z <= z1; z += 0.58) {
        const p = proj(x1, y, z, bob, pa);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin((t * Math.PI) / 24);
    const bob = wave * 1.6;
    const pa = -0.04 * wave;
    const wheelAng = (t * Math.PI) / 12;

    // 1. Curved riverboat hull (pointed bow at x = +27, wide beam y = -10.5..+10.5, z = 0..10.5)
    for (let x = -23; x <= 26.5; x += 0.45) {
      const bowFactor = x > 8 ? Math.max(0.06, 1 - Math.pow((x - 8) / 19.0, 1.5)) : 1.0;
      const sternFactor = x < -17 ? Math.max(0.45, 1 - ((-17 - x) / 8.0) * 0.45) : 1.0;
      const hw = 10.5 * bowFactor * sternFactor;
      // Deck top white/cream surface
      for (let y = -hw; y <= hw; y += 0.55) {
        const p = proj(x, y, 10.5, bob, pa);
        dot3(p[0], p[1], p[2] + 0.06, (Math.abs(y) > hw - 1.4) ? "R" : "C");
      }
      // Front-left & bow curved crimson/navy hull side walls
      for (let z = 0; z <= 10.5; z += 0.5) {
        const flare = 0.78 + (z / 10.5) * 0.22;
        const pL = proj(x, hw * flare, z, bob, pa);
        let col = z < 2.5 ? "D" : z > 9.0 ? "W" : z > 6.5 ? "R" : "E";
        if (Math.abs(x - 16) < 2.4 && z > 4.5 && z < 7.2) col = "Y";
        dot3(pL[0], pL[1], pL[2], col);
        if (x > 8) {
          const pR = proj(x, -hw * flare, z, bob, pa);
          dot3(pR[0], pR[1], pR[2], z < 2.5 ? "D" : z > 9.0 ? "C" : "M");
        }
      }
    }

    // 2. Lower white cabin deck with crisp dark-blue arched cabin porthole/pane rows (z = 10.5..21.5)
    box(-18, 12, -8.5, 8.5, 10.5, 21.5, (f, x, y, z) => {
      if (f === "top") return "R";
      if (f === "left") {
        if (z < 12.2 || z > 20.0) return "R";
        if (z >= 14.0 && z <= 18.2 && ((Math.floor(x + 22) % 5) < 3)) return "b";
        return "W";
      }
      if (z < 12.2 || z > 20.0) return "M";
      if (z >= 14.0 && z <= 18.2 && ((Math.floor(y + 12) % 5) < 3)) return "a";
      return "C";
    }, bob, pa);

    // 3. Upper white deck cabin & forward pilot wheelhouse (z = 21.5..31.0)
    box(-15, 7.5, -7.2, 7.2, 21.5, 31.0, (f, x, y, z) => {
      if (f === "top") return z > 30.2 ? "E" : "R";
      if (f === "left") {
        if (z < 23.0 || z > 29.5) return "E";
        if (z >= 24.5 && z <= 28.0 && ((Math.floor(x + 20) % 5) < 3)) return "a";
        return "C";
      }
      if (z < 23.0 || z > 29.5) return "M";
      if (z >= 24.5 && z <= 28.0 && ((Math.floor(y + 10) % 5) < 3)) return "a";
      return "A";
    }, bob, pa);

    // 4. Tall twin black smokestacks with red accent rings & flared crowns!
    for (const sx of [-7.5, 2.5]) {
      for (let z = 31.0; z <= 48.0; z += 0.48) {
        const r = z > 45.2 ? 3.5 + (z - 45.2) * 0.35 : 2.8;
        const isRed = z >= 34.5 && z <= 38.5;
        for (let j = 0; j < 28; j++) {
          const a = (j / 28) * Math.PI * 2;
          const c = Math.cos(a), s = Math.sin(a);
          const p = proj(sx + c * r, s * r, z, bob, pa);
          let col;
          if (isRed) col = c - s < 0 ? "R" : "M";
          else if (c - s < -0.35) col = "S";
          else if (c - s < 0.25) col = "B";
          else col = "D";
          dot3(p[0], p[1], p[2] + 0.35, col);
        }
      }
      // Dark interior smokestack mouth
      for (let rx = -2.8; rx <= 2.8; rx += 0.5) {
        for (let ry = -2.8; ry <= 2.8; ry += 0.5) {
          if (rx * rx + ry * ry > 7.8) continue;
          const p = proj(sx + rx, ry, 48.1, bob, pa);
          dot3(p[0], p[1], p[2] + 0.4, "K");
        }
      }
    }

    // 5. Big spinning RED side paddlewheel mounted on front-left flank (center x = -3, y = 11.4, z = 8.5)
    const wx = -3.0, wy = 11.2, wz = 8.5, wr = 10.6;
    // Outer red curved wheel guard rim + golden hub
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const p = proj(wx + Math.cos(a) * wr, wy + 1.2, wz + Math.sin(a) * wr, bob, pa);
      dot3(p[0], p[1], p[2] + 1.8, Math.sin(a) > 0.15 ? "P" : "M");
      const p2 = proj(wx + Math.cos(a) * (wr - 1.4), wy + 1.2, wz + Math.sin(a) * (wr - 1.4), bob, pa);
      dot3(p2[0], p2[1], p2[2] + 1.8, "R");
    }
    // 8 rotating red & orange wooden paddle spokes
    for (let k = 0; k < 8; k++) {
      const a = wheelAng + (k * Math.PI * 2) / 8;
      for (let r = 2.2; r <= wr - 0.8; r += 0.5) {
        const px = wx + Math.cos(a) * r;
        const pz = wz + Math.sin(a) * r;
        for (let dy = -1.6; dy <= 1.2; dy += 0.65) {
          const p = proj(px, wy + dy, pz, bob, pa);
          dot3(p[0], p[1], p[2] + 1.4, r > wr - 3.0 ? "o" : "R");
        }
      }
    }
    // Golden wheel axle hub cap
    for (let dz = -2.8; dz <= 2.8; dz += 0.5) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.5) {
        if (Math.hypot(dx, dz) > 2.8) continue;
        const p = proj(wx + dx, wy + 1.6, wz + dz, bob, pa);
        dot3(p[0], p[1], p[2] + 2.1, dx - dz < -0.5 ? "Y" : "G");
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
return paddlesteamer_iso;
},
function(){
const bumpercar_iso = (() => {
  // バンパーカー　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    F: "#fffbd0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, cy = 56;
  function proj(x, y, z, shiftX, squash) {
    const lx = x * (1 - squash * 0.06) + shiftX;
    return [cx + (lx - y) * 0.85, cy + (lx + y) * 0.425 - z, lx + y + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    const dash = pulse(t, 2, 10, 11, 16);
    const rebound = pulse(t, 12, 16, 17, 26);
    const shiftX = dash * 3.8 - rebound * 1.6;
    const squash = pulse(t, 9, 11, 12, 15);
    const poleFlex = (rebound - dash) * 4.5;

    // 1. Thick rounded black/slate oval rubber bumper ring surrounding base (z = 0..7.5)
    for (let z = 0; z <= 7.8; z += 0.36) {
      const s = (z - 3.9) / 3.9;
      const swell = Math.sqrt(Math.max(0.25, 1 - s * s * 0.52));
      const rx = 20.5 * swell, ry = 13.5 * swell;
      for (let j = 0; j < 180; j++) {
        const a = (j / 180) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * rx, sn * ry, z, shiftX, squash);
        const col = z > 6.2 ? (c - sn < 0 ? "A" : "S") : z > 3.2 ? (c - sn < 0 ? "S" : "B") : "D";
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 2. Glossy golden-yellow bumper car lower shell & rounded nose hood (z = 7.5..18.5)
    for (let z = 7.5; z <= 18.5; z += 0.36) {
      const tH = (z - 7.5) / 11.0;
      const rx = 17.5 * (1 - tH * 0.14);
      const ry = 11.2 * (1 - tH * 0.12);
      for (let j = 0; j < 180; j++) {
        const a = (j / 180) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        // Sculpt cockpit cavity open on upper rear-center
        if (z > 13.0 && c > -0.45 && c < 0.35 && Math.abs(sn) < 0.72) continue;
        const p = proj(c * rx, sn * ry, z, shiftX, squash);
        const l = c * -0.45 + sn * 0.55 + tH * 0.4;
        let col;
        // Bright chrome front headlight lamps at nose (+x)
        if (c > 0.85 && Math.abs(sn) > 0.25 && Math.abs(sn) < 0.65 && z > 10.5 && z < 14.5) col = "F";
        // Racing red rear stripe band
        else if (c < -0.55 && z > 12.0 && z < 15.0) col = "R";
        else if (l > 0.58) col = "F";
        else if (l > 0.30) col = "Y";
        else if (l > 0.0) col = "G";
        else if (l > -0.3) col = "O";
        else col = "J";
        dot3(p[0], p[1], p[2] + 0.15, col);
      }
    }
    // Rounded hood top cap (+x front deck)
    for (let x = 2.0; x <= 15.5; x += 0.5) {
      const hw = 9.6 * Math.sqrt(Math.max(0, 1 - ((x - 2) / 14.5) ** 2));
      for (let y = -hw; y <= hw; y += 0.5) {
        const dome = (1 - (y / (hw + 0.1)) ** 2) * 2.2;
        const p = proj(x, y, 16.5 + dome - (x - 2) * 0.12, shiftX, squash);
        dot3(p[0], p[1], p[2] + 0.25, y > 1 && x < 10 ? "F" : x > 12 ? "O" : "Y");
      }
    }

    // 3. Recessed cockpit seat (red cushion + backrest) & tilted black steering wheel!
    for (let x = -11.5; x <= -1.0; x += 0.5) {
      for (let y = -6.8; y <= 6.8; y += 0.5) {
        const p = proj(x, y, 11.2, shiftX, squash);
        dot3(p[0], p[1], p[2] + 0.2, "D"); // cockpit floor
        if (x < -7.5) {
          for (let z = 11.2; z <= 22.0; z += 0.55) {
            const pr = proj(x - (z - 11.2) * 0.18, y, z, shiftX, squash);
            dot3(pr[0], pr[1], pr[2] + 0.3, z > 19.5 ? "P" : y > 0 ? "R" : "E");
          }
        }
      }
    }
    // Steering column & circular rim wheel
    for (let z = 12.0; z <= 19.5; z += 0.5) {
      const p = proj(5.0 - (z - 12.0) * 0.4, 0, z, shiftX, squash);
      dot3(p[0], p[1], p[2] + 0.6, "B");
    }
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const p = proj(2.0 + Math.cos(a) * 1.4, Math.sin(a) * 3.8, 19.5 + Math.cos(a) * 2.2, shiftX, squash);
      dot3(p[0], p[1], p[2] + 0.9, Math.sin(a) < 0 ? "S" : "D");
    }

    // 4. Rear long curved metallic trolley power pole whipping/flexing behind car!
    for (let s = 0; s <= 1.0; s += 0.025) {
      const px = -14.5 - s * 4.5 + s * s * poleFlex;
      const pz = 15.0 + s * 31.0;
      const p = proj(px, 0, pz, shiftX, squash);
      dot3(p[0], p[1], p[2] + 0.5, "C");
      dot3(p[0] + 1, p[1], p[2] + 0.4, "S");
    }
    // Top contact roller shoe cap at pole apex
    const topP = proj(-19.0 + poleFlex, 0, 46.5, shiftX, squash);
    for (let dy = -2.2; dy <= 2.2; dy += 0.55) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.55) {
        if (Math.hypot(dx / 3.8, dy / 2.2) > 1.0) continue;
        dot3(topP[0] + dx, topP[1] + dy, topP[2] + 1.0, dy < -0.5 ? "W" : dx < 0 ? "A" : "D");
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
return bumpercar_iso;
},
function(){
const palletjack_iso = (() => {
  // ハンドリフト　12fps・48コマ（アイソメトリック）
  const size = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 42, cy = 54;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.80, cy + (x + y) * 0.40 - z * 0.90, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.52) {
      for (let y = y0; y <= y1; y += 0.52) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function wheel(wx, wy, wz, rad, thick) {
    for (let dy = -thick; dy <= thick; dy += 0.55) {
      for (let dz = -rad; dz <= rad; dz += 0.5) {
        for (let dx = -rad; dx <= rad; dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d > rad) continue;
          const p = proj(wx + dx, wy + dy, wz + dz);
          const col = d < rad * 0.42 ? "A" : dy > 0 ? "B" : "D";
          dot3(p[0], p[1], p[2] + 0.25, col);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const pumpDown = pulse(t, 3, 16, 18, 26);
    const lift = pulse(t, 8, 20, 30, 42) * 5.2;

    // 1. Rear load rollers under yellow fork tips + dual front steering wheels under pump!
    wheel(19.0, -7.8, 2.5, 2.5, 1.5);
    wheel(19.0, 7.8, 2.5, 2.5, 1.5);
    wheel(-17.0, -3.5, 4.4, 4.4, 1.5);
    wheel(-17.0, 3.5, 4.4, 4.4, 1.5);

    // 2. Two long parallel yellow steel forks extending toward front-right (x: -10..+24)
    for (const fy of [-7.8, 7.8]) {
      box(-10.5, 24.5, fy - 3.2, fy + 3.2, 2.2 + lift, 5.8 + lift, (f, x, y, z) => {
        if (f === "top") return x < -6 ? "I" : y > fy + 1.5 ? "Y" : "G";
        if (f === "left") return z > 4.6 + lift ? "Y" : "O";
        return "J";
      });
    }

    // 3. Tall upright yellow hydraulic backplate shield linking forks to pump column
    box(-14.0, -9.8, -11.0, 11.0, 5.5 + lift, 18.0 + lift, (f, x, y, z) => {
      if (f === "top") return "Y";
      if (f === "left") return z > 15.5 + lift ? "Y" : "G";
      return "O";
    });

    // 4. Cylindrical silver/slate hydraulic pump base mounted at rear (-17, 0)
    for (let z = 4.5; z <= 16.5; z += 0.45) {
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const p = proj(-16.5 + Math.cos(a) * 3.8, Math.sin(a) * 3.8, z);
        dot3(p[0], p[1], p[2] + 0.3, Math.cos(a) - Math.sin(a) < 0 ? "A" : "S");
      }
    }

    // 5. Long black/steel loop tiller handle tilting smoothly forward when pumping!
    const tiltAng = 0.25 + pumpDown * 0.42;
    const sa = Math.sin(tiltAng), ca = Math.cos(tiltAng);
    const px0 = -16.5, pz0 = 15.0;
    for (let len = 0; len <= 22.0; len += 0.45) {
      const lx = px0 - len * sa;
      const lz = pz0 + len * ca;
      for (let dy = -1.2; dy <= 1.2; dy += 0.6) {
        const p = proj(lx, dy, lz);
        dot3(p[0], p[1], p[2] + 0.6, dy < 0 ? "S" : "D");
      }
    }
    // Loop grip triangle ring at top of tiller handle
    const topX = px0 - 22.0 * sa;
    const topZ = pz0 + 22.0 * ca;
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      const gy = Math.cos(a) * 5.6;
      const gr = Math.sin(a) * 4.4 + 4.4;
      const lx = topX - gr * sa;
      const lz = topZ + gr * ca;
      for (let off = -1.0; off <= 1.0; off += 0.5) {
        const p = proj(lx + off * 0.4, gy, lz + off * 0.4);
        dot3(p[0], p[1], p[2] + 0.8, Math.sin(a) > 0.3 ? "A" : "D");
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
return palletjack_iso;
},
function(){
const planetaryrover_iso = (() => {
  // 惑星探査車　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    H: "#883b20", J: "#ad531d", O: "#d97a12", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", Q: "#104967", X: "#2dd1c5",
    a: "#1b2b61", c: "#198be8", d: "#55cdff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 41, cy = 54;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.80, cy + (x + y) * 0.40 - z * 0.90, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.55) {
      for (let y = y0; y <= y1; y += 0.55) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function line3(a, b, col, rad = 0.85) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const p = proj(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s);
      dot3(p[0], p[1], p[2] + rad, col);
      dot3(p[0] + 1, p[1], p[2] + rad - 0.1, col);
    }
  }

  function drawWheel(wx, wy, wz, spin) {
    const rad = 5.4, hw = 2.6;
    for (let dy = -hw; dy <= hw; dy += 0.55) {
      for (let a = 0; a < Math.PI * 2; a += 0.09) {
        const c = Math.cos(a), s = Math.sin(a);
        const tread = (Math.floor((a + spin) * 4) & 1) === 0;
        const p = proj(wx + c * rad, wy + dy, wz + s * rad);
        dot3(p[0], p[1], p[2] + 0.35, dy < hw - 0.7 ? (tread ? "B" : "D") : "B");
      }
    }
    // Outer hub face with spinning silver spoke mark!
    const faceY = wy > 0 ? wy + hw : wy - hw;
    for (let dz = -rad + 0.6; dz <= rad - 0.6; dz += 0.55) {
      for (let dx = -rad + 0.6; dx <= rad - 0.6; dx += 0.55) {
        const d = Math.hypot(dx, dz);
        if (d > rad - 0.6) continue;
        const ang = Math.atan2(dz, dx) - spin;
        const spoke = Math.abs(Math.sin(ang * 2)) < 0.25 && d > 1.2 && d < rad - 1.2;
        const p = proj(wx + dx, faceY, wz + dz);
        dot3(p[0], p[1], p[2] + 0.55, d < 1.8 ? "A" : spoke ? "C" : "D");
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const bump = pulse(t, 5, 15, 18, 29);
    const spin = (t * Math.PI) / 20;
    const frontLift = bump * 5.0;
    const bodyLift = bump * 1.6;
    const camNod = pulse(t, 8, 18, 22, 36) * 0.28;

    // 1. Six chunky treaded wheels (far side slightly behind chassis, near side prominent in front!)
    const wheelXs = [-16.0, -0.5, 16.0];
    for (const wx of wheelXs) {
      const wz = wx === 16.0 ? 5.4 + frontLift : 5.4;
      drawWheel(wx, -13.0, wz, spin);
      drawWheel(wx, 13.0, wz, spin);
      // Articulated silver rocker-bogie suspension struts linking chassis to wheel axles
      line3([wx * 0.45, 9.5, 15.5 + bodyLift], [wx, 13.0, wz + 0.5], "A", 1.1);
      line3([wx * 0.45, -9.5, 15.5 + bodyLift], [wx, -13.0, wz + 0.5], "S", 1.0);
    }

    // 2. Flat boxy golden thermal-foil rover chassis (z: 14..24)
    box(-16.5, 16.5, -10.0, 10.0, 14.0 + bodyLift, 24.0 + bodyLift, (f, x, y, z) => {
      if (f === "top") {
        // Dark solar-array deck panels inset across top!
        if (Math.abs(x + 2) < 11.5 && Math.abs(y) < 7.5) {
          return ((Math.floor(x * 0.6) + Math.floor(y * 0.6)) & 1) ? "B" : "S";
        }
        return x < 0 ? "Y" : "G";
      }
      if (f === "left") {
        // Gold foil crinkled seam lines & teal status LED strip
        if (x > 9.0 && x < 14.5 && z > 17.5 + bodyLift && z < 21.0 + bodyLift) return "X";
        if (Math.abs(x + 5) < 0.8 || Math.abs(x - 5) < 0.8) return "H";
        return z > 22.0 + bodyLift ? "Y" : "G";
      }
      return z > 22.0 + bodyLift ? "O" : "J";
    });

    // 3. Rear white communications dish & thin red antenna rod
    box(-14.0, -7.5, -5.0, 1.5, 24.0 + bodyLift, 28.0 + bodyLift, (f) => f === "top" ? "W" : "A");
    line3([-12.5, -2.0, 28.0 + bodyLift], [-12.5, -2.0, 39.5 + bodyLift], "A", 0.65);
    box(-13.8, -11.2, -3.2, -0.8, 38.5 + bodyLift, 41.0 + bodyLift, () => "R");

    // 4. Tall vertical camera mast + dual blue-lens stereo camera head nodding downward!
    line3([9.5, 0, 24.0 + bodyLift], [9.5, 0, 41.0 + bodyLift], "A", 1.1);
    const cz = 42.5 + bodyLift;
    box(6.5, 14.5, -6.5, 6.5, cz - 3.6, cz + 3.6, (f, x, y, z) => {
      if (f === "top") return "Y";
      if (f === "right") {
        // Front face (+x) carries twin glossy cyan camera lenses!
        const l1 = Math.hypot(y + 2.8, z - (cz - camNod * 2.5));
        const l2 = Math.hypot(y - 2.8, z - (cz - camNod * 2.5));
        if (l1 < 2.2 || l2 < 2.2) return (z > cz) ? "W" : "d";
        if (l1 < 2.8 || l2 < 2.8) return "Q";
        return "O";
      }
      return "G";
    });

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
return planetaryrover_iso;
},
function(){
const glassprism_iso = (() => {
  // 三角プリズム　12fps・48コマ（アイソメトリック・完全不透明）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  // 100% opaque palette (no alpha blending anywhere!)
  const palette = {
    K: "#1b1933", B: "#485184", A: "#abc7ea", C: "#c8edff",
    W: "#ffffff", R: "#f33743", O: "#e67926", G: "#ffbf24",
    L: "#b1ed58", X: "#1adac3", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#9af8ff", h: "#9556e7"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Isometric triangular glass prism: front equilateral triangle at y=+16, receding to back triangle at y=-16
  const cx = 42, cy = 54;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function edgeLine(a, b, col) {
    const p0 = proj(a[0], a[1], a[2]);
    const p1 = proj(b[0], b[1], b[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s, p0[2] + (p1[2] - p0[2]) * s + 0.5, col);
    }
  }

  const rainbow = ["R", "O", "G", "L", "X", "c", "h"];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const glow = pulse(t, 2, 16, 24, 43);

    // Prism vertices: left bottom (-17), right bottom (+17), apex top (0, z=30)
    const fL = [-17, 16, 0], fR = [17, 16, 0], fT = [0, 16, 30];
    const bL = [-17, -16, 0], bR = [17, -16, 0], bT = [0, -16, 30];

    // 1. Slanted right rectangular glass slope (x: 0..17, y: -16..16, z: 30..0)
    for (let s = 0; s <= 1.0; s += 0.015) {
      const x = s * 17;
      const z = (1 - s) * 30;
      for (let y = -16; y <= 16; y += 0.45) {
        let col = s < 0.25 ? "n" : s < 0.65 ? "d" : "c";
        if (Math.abs(y + 4 - s * 10) < 2.2) col = "C"; // crisp glass facet streak
        const p = proj(x, y, z);
        dot3(p[0], p[1], p[2] + 0.1, col);
      }
    }

    // 2. Front equilateral triangular end face (y = +16) showing opaque refracted rainbow band!
    for (let z = 0; z <= 30; z += 0.42) {
      const hw = 17.0 * (1 - z / 30);
      for (let x = -hw; x <= hw; x += 0.42) {
        let col;
        // Pale glass rim bevel
        if (z < 1.8 || Math.abs(x) > hw - 1.6) col = "C";
        else col = (x < -4 && z > 8) ? "W" : x < 2 ? "n" : "d";

        // Internal refracted rainbow fan spreading across lower-right inside the front triangle!
        if (glow > 0.05) {
          const sx = (x + 12) / 26;
          const sz = (z - 2) / 20;
          const band = (x * 0.45 + z * 0.85) / 22.0;
          if (sx >= 0.08 && sx <= 0.12 + glow * 0.82 && sz >= 0 && sz <= 0.85 && band >= 0.15 && band <= 0.85) {
            const idx = Math.floor(((band - 0.15) / 0.70) * rainbow.length);
            col = rainbow[Math.min(rainbow.length - 1, Math.max(0, rainbow.length - 1 - idx))];
          }
        }
        const p = proj(x, 16, z);
        dot3(p[0], p[1], p[2] + 0.25, col);
      }
    }

    // 3. Bright crisp sweeping specular streak running across the slanted right glass face
    if (glow > 0.05) {
      const cyPos = -12 + glow * 22;
      for (let s = 0.12; s <= 0.85; s += 0.02) {
        const p = proj(s * 17, cyPos + s * 4, (1 - s) * 30);
        dot3(p[0], p[1], p[2] + 0.7, "W");
        dot3(p[0] + 1, p[1], p[2] + 0.65, "W");
      }
    }

    // 4. Crisp internal & outer glass prism edge highlight lines!
    edgeLine(fL, fT, "W");
    edgeLine(fT, fR, "W");
    edgeLine(fL, fR, "C");
    edgeLine(fT, bT, "W");
    edgeLine(fR, bR, "A");
    edgeLine(bT, bR, "C");
    // Faint back refracted edge lines visible inside clear-look prism
    edgeLine(fL, bL, "A");
    edgeLine(bL, bT, "b");
    edgeLine(bL, bR, "b");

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
return glassprism_iso;
},
function(){
const graduatedcylinder_iso = (() => {
  // メスシリンダー　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, aspect = 0.44;

  // Check if (px, py) lies inside a flat hexagon of radius rad
  function inHex(px, py, rad) {
    const ax = Math.abs(px), ay = Math.abs(py);
    return ay <= rad * 0.866 && ax <= rad && (ax * 0.5 + ay * 0.866 <= rad * 0.866);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const wave = Math.sin((t * Math.PI) / 10) * pulse(t, 0, 7, 13, 34);

    // 1. Sturdy hexagonal glass base foot at bottom (y = 58..66)
    const hexR = 20.5;
    for (let y = 58; y <= 65.5; y += 0.42) {
      for (let rx = -hexR; rx <= hexR; rx += 0.45) {
        for (let ry = -hexR; ry <= hexR; ry += 0.45) {
          if (!inHex(rx, ry, hexR)) continue;
          const edge = !inHex(rx - 0.8, ry, hexR) || !inHex(rx + 0.8, ry, hexR) ||
                       !inHex(rx, ry - 0.8, hexR) || !inHex(rx, ry + 0.8, hexR);
          if (y > 58.6 && !edge) continue;
          let col;
          if (y <= 58.6) col = (rx < -4 && ry > 0) ? "W" : rx < 4 ? "C" : "A";
          else if (y > 63.8) col = "B";
          else col = (rx < -4) ? "C" : rx < 6 ? "A" : "S";
          dot3(cx + rx, y + ry * aspect, ry, col);
        }
      }
    }

    // 2. Tall slender glass cylinder body (y = 14..58, radius = 9.8)
    const R = 10.0, topY = 14, botY = 58, surfBase = 33.5;
    for (let y = topY; y <= botY; y += 0.36) {
      const segs = 128;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const px = cx + c * R;
        const py = y + s * R * aspect;
        const surfY = surfBase + wave * 1.9 * c;
        if (s < -0.15 && y > surfBase) continue;
        let col;
        if (y >= surfY) {
          // Opaque blue liquid filling lower cylinder
          if (c < -0.58 && c > -0.78 && s > 0.25) col = "W"; // glass specular streak!
          else if (c < -0.3) col = "d";
          else if (c < 0.35) col = "c";
          else col = "b";
        } else {
          // Clear-look opaque upper glass tube wall
          if (s < -0.15) col = c < 0 ? "A" : "S";
          else if (c < -0.58 && c > -0.78) col = "W";
          else if (c < -0.1) col = "C";
          else if (c > 0.65) col = "B";
          else col = "A";
        }
        // Dark-navy horizontal graduation scale ticks across front-right wall (no numbers!)
        if (s > 0.45 && c > 0.05 && y >= 19 && y <= 53) {
          const tick = Math.round(y - 19) % 4 === 0;
          const major = Math.round(y - 19) % 8 === 0;
          if (tick && Math.abs(y - Math.round(y)) < 0.35 && c < (major ? 0.85 : 0.55)) {
            col = "D";
          }
        }
        dot3(px, py, s * R, col);
      }
    }

    // 3. Swaying oval blue liquid meniscus surface inside cylinder
    for (let rx = -R + 1.2; rx <= R - 1.2; rx += 0.45) {
      for (let ry = -R + 1.2; ry <= R - 1.2; ry += 0.45) {
        if (Math.hypot(rx, ry) > R - 1.2) continue;
        const localY = surfBase + wave * 1.9 * (rx / R);
        const rim = Math.hypot(rx, ry) > R - 2.4;
        const col = rim ? "n" : rx < -1 ? "d" : "c";
        dot3(cx + rx, localY + ry * aspect, ry + 0.5, col);
      }
    }

    // 4. Flared upper glass lip rim with subtle pouring spout notch on left side!
    for (let r = R - 1.4; r <= R + 1.4; r += 0.38) {
      for (let j = 0; j < 128; j++) {
        const a = (j / 128) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const spout = (c < -0.78 && Math.abs(s) < 0.38) ? 2.6 * (-c - 0.78) / 0.22 : 0;
        const px = cx + c * r - spout;
        const py = topY + s * r * aspect;
        dot3(px, py, s * r + 1.5, c < 0.25 ? "W" : "C");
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
return graduatedcylinder_iso;
},
function(){
const eyedropper_iso = (() => {
  // スポイト　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Diagonal quarter-view pipette: tapered glass tip lower-left, red rubber squeeze bulb upper-right
  const ang = -0.78;
  const tilt = 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ax = [ca * ct, sa * ct, st];
  const u1 = [-sa, ca, 0];
  const u2 = [-ca * st, -sa * st, ct];
  const cx = 42, cy = 40;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const press = pulse(t, 2, 11, 17, 32);
    const liqLevel = -4.0 - press * 14.0; // liquid descends inside tapered tube when squeezed!

    // 1. Glass pipette tube (u: -35 .. +9) with bright specular highlight & inner blue liquid!
    for (let u = -35; u <= 9; u += 0.4) {
      let r;
      if (u < -18) r = 1.6 + ((u + 35) / 17) * 4.4; // tapered glass dropper tip
      else r = 6.0;
      const isLiquid = u <= liqLevel;
      const segs = Math.max(12, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        let col;
        if (Math.abs(u - liqLevel) < 0.8 && r > 2.2) {
          col = "n"; // crisp liquid meniscus line
        } else if (isLiquid) {
          if (l > 0.62) col = "W";
          else if (l > 0.25) col = "d";
          else if (l > -0.15) col = "c";
          else col = "b";
        } else {
          if (l > 0.62) col = "W";
          else if (l > 0.25) col = "C";
          else if (l > -0.15) col = "A";
          else col = "S";
        }
        dot3(px, py, pz, col);
      }
    }

    // 2. Plump red rubber squeeze bulb with collar flange (u: +7 .. +32, squashes slightly!)
    const bulbScale = 1 - press * 0.17;
    for (let u = 7; u <= 31; u += 0.4) {
      let r;
      if (u < 11) r = 8.4; // thick rubber collar flange gripping glass neck
      else {
        const s = (u - 11) / 20;
        r = Math.max(0.8, 10.6 * Math.sin(Math.pow(s, 0.7) * Math.PI * 0.92 + 0.25) * bulbScale);
      }
      const segs = Math.max(16, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        let col;
        if (l > 0.72) col = "W";
        else if (l > 0.42) col = "P";
        else if (l > 0.05) col = "R";
        else if (l > -0.3) col = "E";
        else col = "M";
        if (u >= 10.2 && u <= 11.2) col = l > 0.1 ? "E" : "M";
        dot3(px, py, pz, col);
      }
    }

    // 3. One single falling blue water droplet below glass tip!
    if (t > 6 && t < 22) {
      const tipX = cx + ax[0] * -35;
      const tipY = cy + ax[1] * -35 + 2.5 + Math.max(0, t - 13) * 1.45;
      const dr = (t < 10 || t > 19) ? 1.8 : 2.8;
      for (let dy = -Math.ceil(dr * 1.3); dy <= Math.ceil(dr); dy++) {
        for (let dx = -Math.ceil(dr); dx <= Math.ceil(dr); dx++) {
          const d = Math.hypot(dx / dr, dy / (dr * 1.15));
          if (d > 1.0) continue;
          const col = (dx < 0 && dy < 0 && d < 0.55) ? "W" : d > 0.72 ? "a" : "d";
          dot3(tipX + dx, tipY + dy, 20, col);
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
return eyedropper_iso;
},
function(){
const watermolecule_iso = (() => {
  // 水分子　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function drawSphere(sx, sy, sz, rad, isRed) {
    const r2 = rad * rad;
    for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz++) {
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > r2 || d2 < (rad - 1.5) * (rad - 1.5)) continue;
          const d = Math.sqrt(d2) || 1;
          const nx = dx / d, ny = dy / d, nz = dz / d;
          if (nz < -0.25) continue;
          const l = nx * -0.48 + ny * -0.55 + nz * 0.68;
          let col;
          if (isRed) {
            if (l > 0.78) col = "W";
            else if (l > 0.48) col = "P";
            else if (l > 0.12) col = "R";
            else if (l > -0.22) col = "E";
            else col = "M";
          } else {
            if (l > 0.65) col = "W";
            else if (l > 0.35) col = "C";
            else if (l > 0.05) col = "A";
            else if (l > -0.25) col = "S";
            else col = "B";
          }
          dot3(sx + dx, sy + dy, sz + dz, col);
        }
      }
    }
  }

  function drawBond(x0, y0, z0, x1, y1, z1, rad) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
    for (let i = 0; i <= len; i++) {
      const s = i / len;
      const mx = x0 + (x1 - x0) * s;
      const my = y0 + (y1 - y0) * s;
      const mz = z0 + (z1 - z0) * s;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const col = sn < -0.3 ? "A" : c < -0.2 ? "S" : "B";
        dot3(mx + c * rad, my + sn * rad, mz + sn * rad * 0.5, col);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    const bend = Math.sin((t * Math.PI) / 18);

    // Slight isometric depth turn so left hydrogen sits slightly closer & right hydrogen sits slightly farther!
    const ox = 41, oy = 31, oz = 0;
    const spreadX = 22.0 + bend * 2.2;
    const hY = 51.0 - bend * 2.6;

    // 1. Two sturdy 3D cylindrical bond rods connecting oxygen to both hydrogens
    drawBond(ox, oy + 4, oz, ox - spreadX, hY, oz + 7, 3.0);
    drawBond(ox, oy + 4, oz, ox + spreadX * 0.94, hY - 3, oz - 6, 2.8);

    // 2. Glossy central red oxygen sphere + twin white-silver hydrogen spheres
    drawSphere(ox, oy, oz, 15.2, true);
    drawSphere(ox - spreadX, hY, oz + 8, 9.8, false);
    drawSphere(ox + spreadX * 0.94, hY - 3, oz - 7, 9.2, false);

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
return watermolecule_iso;
},
function(){
const resistor_iso = (() => {
  // 抵抗器　12fps・42コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Diagonal quarter-view axis (tilted slightly so circular color bands & bent legs look super 3D!)
  const ang = -0.35;
  const tilt = 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ax = [ca * ct, sa * ct, st];
  const u1 = [-sa, ca, 0];
  const u2 = [-ca * st, -sa * st, ct];
  const cx = 41, cy = 41;

  // Classic peanut / dog-bone axial resistor body profile (u: -18 .. +18)
  function bodyR(u) {
    const au = Math.abs(u);
    if (au > 18.0) return 2.4; // silver lead wire
    if (au > 14.5) return 2.4 + ((18.0 - au) / 3.5) * 6.8; // shoulder taper
    if (au > 9.5) return 9.4 + Math.sin(((au - 9.5) / 5.0) * Math.PI) * 1.4; // bulged dog-bone end cap
    return 8.6; // slender cylindrical waist
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const glintU = -31 + (t / 42) * 62;

    // 1. Horizontal axial lead wires + bent vertical downward tips at both ends!
    for (let u = -32; u <= 32; u += 0.4) {
      if (Math.abs(u) < 17.5) continue;
      const segs = 18;
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * 2.3;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * 2.3;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * 2.3;
        const l = -0.5 * sn + 0.65 * c;
        let col = Math.abs(u - glintU) < 3.0 ? "W" : l > 0.3 ? "C" : l > -0.1 ? "A" : "S";
        dot3(px, py, pz, col);
      }
    }
    // Short downward bent lead tips at u = -32 and u = +32
    for (const sgn of [-1, 1]) {
      const ex = cx + ax[0] * (sgn * 32);
      const ey = cy + ax[1] * (sgn * 32);
      for (let d = 0; d <= 10.5; d += 0.45) {
        for (let r = -2.2; r <= 2.2; r += 0.6) {
          const isGlint = Math.abs(sgn * 32 - glintU) < 3.5;
          dot3(ex + r, ey + d, ax[2] * (sgn * 32) - d * 0.1, isGlint ? "W" : r < -0.5 ? "C" : r < 0.8 ? "A" : "B");
        }
      }
    }

    // 2. Dog-bone beige ceramic resistor body with wrapped 3D color bands!
    for (let u = -18.0; u <= 18.0; u += 0.36) {
      const r = bodyR(u);
      // 4 classic color bands: brown (u=-11..-7.5), black/navy (-4..-0.5), red (3..6.5), gold (10..13.5)
      let band = "";
      if (u >= -12.0 && u <= -8.5) band = "brown";
      else if (u >= -4.8 && u <= -1.2) band = "dark";
      else if (u >= 2.2 && u <= 5.8) band = "red";
      else if (u >= 9.6 && u <= 13.0) band = "gold";

      const segs = Math.max(24, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        const isGlint = Math.abs(u - glintU) < 2.6 && l > 0.2;
        let col;
        if (isGlint) col = band === "gold" ? "W" : "F";
        else if (band === "brown") col = l > 0.3 ? "J" : l > -0.1 ? "H" : "j";
        else if (band === "dark") col = l > 0.35 ? "S" : l > -0.1 ? "B" : "D";
        else if (band === "red") col = l > 0.4 ? "P" : l > 0.0 ? "R" : "M";
        else if (band === "gold") col = l > 0.45 ? "Y" : l > 0.05 ? "G" : "O";
        else col = l > 0.62 ? "F" : l > 0.3 ? "I" : l > -0.05 ? "T" : l > -0.35 ? "O" : "J";
        dot3(px, py, pz, col);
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
return resistor_iso;
}
]);
