window.pixelBatch("2891-iso",[
function(){
const capsuletoy_iso = (() => {
  // カプセルトイ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#161a30", // 1: dark indigo outline
    "#105698", // 2: blue deep shadow
    "#249ce4", // 3: blue vivid mid
    "#66d4ff", // 4: blue bright highlight
    "#628cb8", // 5: clear dome shadow rim
    "#9eceef", // 6: clear dome mid cyan
    "#d6f2ff", // 7: clear dome bright ice
    "#ffffff", // 8: pure white plastic gloss
    "#b0620e", // 9: star deep amber shadow
    "#f4ba1e", // 10: star mid gold
    "#ffe858", // 11: star vivid yellow
    "#fffab2", // 12: star pale highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const rock = Math.sin(ph) * 0.16;
    const capLift = Math.max(0, Math.sin(ph + 0.65)) * 7.5;
    const ca = Math.cos(rock), sa = Math.sin(rock);
    const cx = 40, cy = 44;
    const R = 24.0;
    const rot = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // 1. Dark inner cavity oval inside lower blue bowl
    for (let ly = -5.5; ly <= 5.5; ly += 0.6) {
      for (let lx = -R + 1.8; lx <= R - 1.8; lx += 0.6) {
        if ((lx * lx) / ((R - 1.8) ** 2) + (ly * ly) / 36 <= 1.0) {
          const [px, py] = rot(lx, ly);
          dot(Math.round(px), Math.round(py), 10, ly < 0 ? 2 : 3);
        }
      }
    }

    // 2. Bottom opaque sky-blue plastic hemisphere
    for (let ly = 0; ly <= R + 1; ly += 0.55) {
      for (let lx = -R - 1; lx <= R + 1; lx += 0.55) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const [px, py] = rot(lx, ly);
        const nx = lx / R, ny = ly / R;
        let c = 3;
        if (ly < 2.6) c = nx < 0.2 ? 4 : 2;
        else if (ny > 0.62 || nx > 0.42) c = 2;
        else if (nx < -0.25 && ny < 0.55) c = 4;
        if (ly >= 2.6 && ly < 4.4) c = 4;
        if (Math.hypot((nx + 0.48) * 1.15, (ny - 0.34) * 1.45) < 0.16) c = 8;
        dot(Math.round(px), Math.round(py), 20 + Math.sqrt(Math.max(0, R * R - d * d)) * 0.5, c);
      }
    }
    // Rounded front lip arc on lower blue bowl
    for (let lx = -R + 0.5; lx <= R - 0.5; lx += 0.6) {
      const ly = Math.sqrt(Math.max(0, 1 - (lx / R) ** 2)) * 5.2;
      const [px, py] = rot(lx, ly);
      dot(Math.round(px), Math.round(py), 34, lx < 6 ? 4 : 2);
      dot(Math.round(px), Math.round(py + 1), 34, 2);
    }

    // 3. Chunky 3D yellow 5-point star toy nestled inside capsule!
    const starLy = -9.0 - capLift * 0.3;
    for (let lt = -1.6; lt <= 1.6; lt += 0.8) {
      for (let dy = -12; dy <= 12; dy += 0.55) {
        for (let dx = -12; dx <= 12; dx += 0.55) {
          if (starCheck(dx, dy, 11.4, 5.0)) {
            const [px, py] = rot(dx + lt * 0.5, starLy + dy + lt * 0.35);
            let c = 11;
            if (lt < 0.4) c = 9;
            else if (dy > 3.0 || dx > 3.5) c = 9;
            else if (dx > 0.8 || dy > 0.8) c = 10;
            else if (dx + dy < -3.0) c = 12;
            dot(Math.round(px), Math.round(py), 30 + lt * 2.0, c);
          } else if (lt > 0.5 && starCheck(dx, dy, 12.6, 5.9)) {
            const [px, py] = rot(dx + lt * 0.5, starLy + dy + lt * 0.35);
            dot(Math.round(px), Math.round(py), 29 + lt * 2.0, 1);
          }
        }
      }
    }

    // 4. Upper clear transparent ice-blue dome lid popping gently upward!
    for (let ly = -R - 1; ly <= 1.5; ly += 0.55) {
      for (let lx = -R - 1; lx <= R + 1; lx += 0.55) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const [px, py] = rot(lx, ly - capLift);
        const nx = lx / R, ny = ly / R;
        const onRim = d > R - 2.2 || (ly > -1.8 && d > R - 6.0);
        const onArc = Math.hypot((nx + 0.48) * 1.25, (ny + 0.46) * 1.9) < 0.19;
        const onDot = Math.hypot(nx + 0.18, ny + 0.72) < 0.08;
        const onSheen = Math.abs(nx * 0.72 + ny * 0.68 + 0.25) < 0.06;
        if (onArc || onDot) dot(Math.round(px), Math.round(py), 50, 8);
        else if (onRim) dot(Math.round(px), Math.round(py), 48, ny < -0.55 || nx < -0.65 ? 7 : (nx > 0.55 || ly > -0.8 ? 5 : 6));
        else if (onSheen && !starCheck(lx, ly - starLy, 11.4, 5.0) && (((Math.round(lx) + Math.round(ly)) & 1) === 0)) {
          dot(Math.round(px), Math.round(py), 46, 7);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsuletoy_iso;
},
function(){
const woodenblocks_iso = (() => {
  // 積み木　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c161e", // 1: dark warm plum outline
    "#144494", // 2: blue shadow side
    "#2a86e4", // 3: blue front face
    "#76c8ff", // 4: blue top lit bevel
    "#ac6a0e", // 5: yellow shadow side
    "#f4c022", // 6: yellow front face
    "#ffec7a", // 7: yellow top lit bevel
    "#881424", // 8: red shadow side
    "#de2c36", // 9: red front face
    "#ff7670", // 10: red lit edge bevel
    "#fff8ec", // 11: painted wood corner specular
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 60;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, dk, md, lt) {
    const step = 0.62;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.05, (u < u0 + 1.2 && v < v0 + 1.2) ? 11 : lt);
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, z > z1 - 1.1 || u < u0 + 1.1 ? lt : (z < z0 + 1.1 || u > u1 - 1.1 ? dk : md));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, dk);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const hopRaw = Math.sin(ph - 0.15);
    const hop = hopRaw > 0.25 ? Math.pow((hopRaw - 0.25) / 0.75, 0.85) * 9.5 : 0;

    // 1. Bottom tier: BLUE wooden cube!
    box(-10.5, 10.5, -10.5, 10.5, 0, 16.5, 2, 3, 4);

    // 2. Middle tier: YELLOW wooden wide rectangular block!
    box(-18.5, 18.5, -9.2, 9.2, 16.5, 28.5, 5, 6, 7);

    // 3. Top tier: RED wooden triangular prism hopping cheerfully!
    const zBase = 28.5 + hop;
    const zPeak = 46.5 + hop;
    const H = zPeak - zBase;
    const V = 8.5, U = 12.8;
    for (let z = zBase; z <= zPeak; z += 0.55) {
      const f = (z - zBase) / H; // 0 wide base -> 1 apex
      const hw = U * (1 - f);
      // Front (+v) red triangle face
      for (let u = -hw; u <= hw; u += 0.55) {
        const [sx, sy, sz] = proj(u, V, z);
        const c = (u < -hw + 1.2 || f > 0.90) ? 10 : (u > hw - 1.2 || z < zBase + 1.2 ? 8 : 9);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
      // Left-sloping bright roof face (-u) & right-sloping dark roof face (+u)
      for (let v = -V; v <= V; v += 0.55) {
        const [lx, ly, lz] = proj(-hw, v, z);
        dot(Math.round(lx), Math.round(ly), lz, f > 0.92 ? 11 : 10);
        const [rx, ry, rz] = proj(hw, v, z);
        dot(Math.round(rx), Math.round(ry), rz, 8);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodenblocks_iso;
},
function(){
const rccar_iso = (() => {
  // ラジコンカー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1a121a", // 1: dark plum-charcoal outline
    "#7e1022", // 2: red deep shadow
    "#d62230", // 3: red vivid mid
    "#fc5652", // 4: red bright highlight
    "#fffaf0", // 5: white racing stripe / shine
    "#1c3056", // 6: canopy deep navy
    "#3876ba", // 7: canopy mid blue
    "#8ed0ff", // 8: canopy glossy glint
    "#222430", // 9: tire dark rubber
    "#3c4052", // 10: tire tread highlight
    "#a8b8d0", // 11: wheel rim silver
    "#ffd642", // 12: headlight yellow & antenna tip
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 52;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawWheel(cu, cv, cz, R, rot) {
    for (let w = -2.2; w <= 2.2; w += 1.1) {
      for (let dz = -R; dz <= R; dz += 0.7) {
        for (let du = -R; du <= R; du += 0.7) {
          const d = Math.hypot(du, dz);
          const ang = Math.atan2(dz, du);
          const tread = Math.sin(ang * 8.0 - rot) > 0.35 ? 0.75 : 0;
          if (d > R + tread) continue;
          let c = 9;
          if (w > 1.0 && d < R * 0.5) {
            c = d < R * 0.2 ? 1 : (Math.sin(ang * 4.0 - rot) > 0.1 ? 5 : 11);
          } else if (w > 1.0 && d < R * 0.58) c = 1;
          else if (dz > 1.5 && tread > 0) c = 10;
          const [sx, sy, sz] = proj(cu + du, cv + w, cz + dz);
          dot(Math.round(sx), Math.round(sy), sz + 0.5, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const bounce = Math.abs(Math.sin(ph * 4)) * 2.2;
    const rot = (t / N) * TAU * 4.0;
    const bend = 10.5 + Math.sin(ph * 4 - 0.6) * 3.5;

    // 1. Lower sculpted sporty red car chassis (facing right-down +u!)
    box(-20.0, 21.0, -10.5, 10.5, 3.0 + bounce, 11.2 + bounce, (f, u, v, z) => {
      if (f === "top") {
        if (Math.abs(v) < 2.2) return 5; // white racing stripe!
        return u > 4 ? 4 : 3;
      }
      if (f === "front") {
        if (Math.abs(z - (7.2 + bounce)) < 1.0) return 5;
        return z < 5.0 + bounce ? 2 : 3;
      }
      // Front bumper & glowing yellow headlights (+u)
      if (Math.abs(v) > 5.0 && z > 6.5 + bounce && z < 9.5 + bounce) return 12;
      if (z < 5.0 + bounce) return 9;
      return 2;
    });

    // 2. Aerodynamic cabin cockpit + dark tinted windshield (+u)
    box(-11.5, 8.5, -8.5, 8.5, 11.0 + bounce, 18.2 + bounce, (f, u, v, z) => {
      if (f === "top") return Math.abs(v) < 2.0 ? 5 : 4;
      if (f === "front") return (u > -8.0 && u < 5.0 && z > 12.6 + bounce && z < 16.8 + bounce) ? (z > 15 + bounce ? 8 : 6) : 3;
      return (Math.abs(v) < 6.8 && z > 12.6 + bounce && z < 16.8 + bounce) ? (v < 0 ? 8 : 7) : 2;
    });

    // 3. Rear sporty black spoiler wing (-u)
    box(-19.5, -16.0, -9.5, -7.0, 11.0 + bounce, 16.2 + bounce, () => 9);
    box(-19.5, -16.0, 7.0, 9.5, 11.0 + bounce, 16.2 + bounce, () => 10);
    box(-21.5, -15.0, -10.5, 10.5, 16.0 + bounce, 18.0 + bounce, (f) => f === "top" ? 4 : (f === "front" ? 3 : 2));

    // 4. Long flexible whip antenna bending backward from roof!
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const [sx, sy, sz] = proj(-5.0 - f * f * bend, 0, 18.2 + bounce + f * 24.0);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, 11);
      dot(Math.round(sx) + 1, Math.round(sy), sz + 0.8, 10);
    }
    const [tx, ty, tz] = proj(-5.0 - bend, 0, 42.2 + bounce);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 3.6) dot(Math.round(tx + dx), Math.round(ty + dy), tz + 1.0, dx + dy < 0 ? 12 : 3);
    }

    // 5. Four chunky knobby spinning black RC tires!
    for (const [wu, wv] of [[-12.5, 11.2], [12.5, 11.2], [-12.5, -11.2], [12.5, -11.2]]) {
      drawWheel(wu, wv, 4.2, 6.2, rot);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rccar_iso;
},
function(){
const slimejar_iso = (() => {
  // スライム壺　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#16201a", // 1: dark forest-indigo outline
    "#6a92bc", // 2: jar rim shadow
    "#a8d4f4", // 3: jar mid ice blue
    "#def4ff", // 4: jar bright rim
    "#ffffff", // 5: pure white plastic shine / bubble glint
    "#2a7e16", // 6: slime deep green shadow
    "#60ce28", // 7: slime vivid lime mid
    "#a8f44e", // 8: slime bright jelly highlight
    "#e4ffa8", // 9: slime pale wet sheen
    "#9cb2ca", // 10: lid cool shadow
    "#d6e4f4", // 11: lid mid
    "#f4faff", // 12: lid highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 58;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.78, oy + (u + v) * 0.39 - z * 0.90, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const open = Math.max(0, Math.sin(ph + 1.15)) * 10.0;
    const jiggle = Math.sin(ph * 3) * (0.7 + open * 0.14);
    const R = 17.5;

    // 1. Plump lime-green glossy slime filling jar & puffing happily out top!
    for (let z = 1.5; z <= 25.0; z += 0.55) {
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * TAU;
        const u = Math.cos(a) * (R - 1.4), v = Math.sin(a) * (R - 1.4);
        const [sx, sy, sz] = proj(u, v, z);
        let c = 7;
        if (z < 4.5 || u > 8 || v < -8) c = 6;
        else if (u < -4 && v > 0 && z > 10) c = 8;
        // Tiny suspended glossy bubbles inside slime
        if (Math.hypot(u + 6, z - (14 + Math.sin(ph) * 1.4)) < 2.2 && v > 6) c = 9;
        if (Math.hypot(u - 5, z - (10 - Math.sin(ph) * 1.2)) < 2.4 && v > 6) c = 9;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Bulging jiggly slime dome swelling above jar neck!
    const domeH = 4.2 + open * 0.85 + jiggle * 0.7;
    for (let v = -R + 1.4; v <= R - 1.4; v += 0.6) {
      for (let u = -R + 1.4; u <= R - 1.4; u += 0.6) {
        const d2 = (u * u + v * v) / ((R - 1.4) ** 2);
        if (d2 > 1.0) continue;
        const wob = Math.sin((u / R) * 5.0 + ph * 2.0) * (open * 0.14);
        const hz = 25.0 + Math.sqrt(Math.max(0, 1 - d2)) * domeH + wob;
        const [sx, sy, sz] = proj(u, v, hz);
        let c = 7;
        if (u > 8 || v < -9) c = 6;
        else if (u < -3 && v > -3) c = 8;
        if (Math.hypot(u + 5.5, v - 4.5) < 3.6) c = 9;
        if (Math.hypot(u + 6.0, v - 5.0) < 2.0) c = 5;
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }

    // 2. Translucent clear plastic cylindrical jar rim & specular streaks overlaid
    for (let z = 0; z <= 26.0; z += 0.65) {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const u = Math.cos(a) * R, v = Math.sin(a) * R;
        const isRim = z < 2.2 || z > 24.0;
        const isEdge = Math.abs(u - v) > R * 1.15;
        const isGloss = (u < -8.0 && u > -11.5 && v > 8.0 && z > 3 && z < 23);
        const isGloss2 = (u > 11.0 && u < 12.6 && v > 6.0 && z > 4 && z < 22);
        if (!isRim && !isEdge && !isGloss && !isGloss2) continue;
        const [sx, sy, sz] = proj(u, v, z);
        const c = isGloss ? 5 : (isGloss2 || z > 24.5 || u - v < -12 ? 4 : (z < 1.5 || u - v > 12 ? 2 : 3));
        dot(Math.round(sx), Math.round(sy), sz + 0.4, c);
      }
    }

    // 3. Ribbed cool-white screw-on lid lifting & tilting gently upward!
    const lidZ = 31.0 + open * 1.05;
    const tilt = Math.sin(ph + 0.45) > 0 ? Math.sin(ph * 2) * 0.12 : 0;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let z = 0; z <= 6.2; z += 0.65) {
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * TAU;
        const lu = Math.cos(a) * (R + 0.8), lv = Math.sin(a) * (R + 0.8);
        const [sx, sy, sz] = proj(lu * ct, lv, lidZ + z + lu * st);
        const rib = (Math.round(a * 16) % 2 === 0);
        const c = (rib || z < 1.0 || lu > 8) ? 10 : (lu < -5 && lv > 0 ? 12 : 11);
        dot(Math.round(sx), Math.round(sy), sz + 0.6, c);
      }
    }
    for (let v = -R - 0.8; v <= R + 0.8; v += 0.65) {
      for (let u = -R - 0.8; u <= R + 0.8; u += 0.65) {
        if (u * u + v * v > (R + 0.8) ** 2) continue;
        const [sx, sy, sz] = proj(u * ct, v, lidZ + 6.2 + u * st);
        dot(Math.round(sx), Math.round(sy), sz + 0.7, u + v < -4 ? 12 : (u + v > 12 ? 10 : 11));
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slimejar_iso;
},
function(){
const bubblewand_iso = (() => {
  // シャボン玉ステッキ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#20162a", // 1: dark plum-indigo outline
    "#a8660e", // 2: yellow deep shadow
    "#f4c022", // 3: yellow vivid mid
    "#ffec7a", // 4: yellow bright highlight
    "#981a56", // 5: pink deep shadow
    "#ea4e94", // 6: pink vivid mid
    "#ffa2cc", // 7: pink glossy highlight
    "#76b2e4", // 8: bubble sky shadow rim
    "#b0e2ff", // 9: bubble pale ice cyan
    "#ffb2e0", // 10: iridescent pastel pink
    "#fff4a6", // 11: iridescent pastel yellow
    "#98f8d6", // 12: iridescent pastel mint
    "#ffffff", // 13: pure white crisp bubble glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
  }

  function starDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sway = Math.sin(ph) * 1.4;
    const sheen = Math.sin(ph * 2.0) * 6.0;

    // 1. Diagonal yellow plastic wand handle in 3D iso space
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const hu = -27.0 + f * 17.0;
      const hv = 8.0 - f * 8.0;
      const hz = -16.0 + f * 20.0 + sway * f;
      const grip = (Math.sin(f * 26.0) > 0.6 && f < 0.72) ? 0.75 : 0;
      const rad = (f < 0.14 ? 3.5 : 2.7 - f * 0.3) + grip;
      const [sx, sy, sz] = proj(hu, hv, hz);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rad * rad) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 0.5, dx + dy < -0.5 ? 4 : (dx + dy > 1.2 ? 2 : 3));
      }
    }

    // 2. Thick 3D extruded pink 5-point star ring filled with shimmering iridescent soap film!
    const scU = -7.5, scV = 0, scZ = 14.0 + sway;
    for (let lt = -1.6; lt <= 1.6; lt += 0.8) {
      for (let dz = -17; dz <= 17; dz += 0.62) {
        for (let du = -17; du <= 17; du += 0.62) {
          const dOut = starDist(du, -dz, 16.5, 7.6);
          const dIn = starDist(du, -dz, 11.4, 5.2);
          if (dOut >= 0) continue;
          const [sx, sy, sz] = proj(scU + du, scV + lt, scZ + dz);
          if (dIn >= 0) {
            let c = lt < 0.2 ? 5 : 6;
            if (lt >= 0.2) {
              if (du - dz < -4.0) c = 7;
              else if (du - dz > 4.0) c = 5;
              if (dOut > -2.0 && du < 0 && dz > 0) c = 13;
            }
            dot(Math.round(sx), Math.round(sy), sz + 0.4, c);
          } else if (lt > 0.2) {
            const stripe = Math.sin((du * 0.42 - dz * 0.35 + sheen) * 0.9);
            const c = stripe > 0.55 ? 13 : (stripe > 0.1 ? 10 : (stripe > -0.35 ? 12 : 11));
            dot(Math.round(sx), Math.round(sy), sz + 0.2, c);
          }
        }
      }
    }

    // 3. One crisp rainbow-rimmed soap bubble drifting gracefully off to the RIGHT!
    const f = ((t + 18) % N) / N;
    const bu = 10.0 + f * 18.0;
    const bz = 17.5 + Math.sin(f * Math.PI) * 8.0 + Math.sin(f * TAU * 1.5) * 2.0;
    const br = f < 0.18 ? 3.8 + f * 24.0 : 8.2 + Math.sin(f * Math.PI) * 1.2;
    const [bx, by, bsz] = proj(bu, 2.0, bz);
    if (bx + br < S - 2) {
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const r = d / br, nx = dx / br, ny = dy / br;
        let c = 9;
        if (r > 0.72) {
          const ang = Math.atan2(ny, nx);
          c = (ang > -2.5 && ang < -0.9) ? 9 : ((ang >= -0.9 && ang < 0.6) ? 10 : ((ang >= 0.6 && ang < 2.0) ? 12 : 11));
        } else {
          if (Math.hypot((nx + 0.36) * 1.15, (ny + 0.36) * 1.45) < 0.28) c = 13;
          else if (Math.hypot(nx - 0.34, ny - 0.36) < 0.15) c = 13;
          else if (nx > 0.25 && ny < 0.2) c = 10;
        }
        dot(Math.round(bx + dx), Math.round(by + dy), bsz + 5.0 + Math.sqrt(Math.max(0, br * br - d * d)), c);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bubblewand_iso;
},
function(){
const toyrobot_iso = (() => {
  // ブリキロボット　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#16182a", // 1: dark indigo outline
    "#125698", // 2: blue deep shadow
    "#2a9ce4", // 3: blue vivid mid
    "#6cd4ff", // 4: blue bright highlight
    "#dcf8ff", // 5: crisp white tin gloss
    "#881424", // 6: red deep
    "#e42e38", // 7: red bright
    "#ff867e", // 8: red highlight
    "#92560e", // 9: gold deep shadow
    "#e2a81e", // 10: gold mid
    "#ffe25e", // 11: gold bright gleam
    "#52627e", // 12: metal dark
    "#98aac6", // 13: metal light
    "#fff492", // 14: glowing round yellow eyes
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 41, oy = 62;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawArm(uSide, swing, bob) {
    const ang = swing * 0.45;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= 15; i += 0.75) {
      const v = sa * i, z = 29.0 + bob - ca * i;
      const seg = (Math.floor(i) % 4 < 2) ? 13 : 12;
      for (let du = -1.8; du <= 1.8; du += 0.9) {
        const [sx, sy, sz] = proj(uSide + du, v, z);
        dot(Math.round(sx), Math.round(sy), sz, du < 0 ? 5 : seg);
      }
    }
    const [hx, hy, hz] = proj(uSide, sa * 16.5, 29.0 + bob - ca * 16.5);
    for (let a = -1.6; a <= 1.6; a += 0.35) {
      dot(Math.round(hx + Math.cos(a) * 2.5), Math.round(hy + Math.sin(a) * 2.5), hz + 0.5, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const marchL = Math.max(0, Math.sin(ph * 2)) * 3.8;
    const marchR = Math.max(0, Math.sin(ph * 2 + Math.PI)) * 3.8;
    const bob = Math.abs(Math.sin(ph * 2)) * 1.4;
    const armSwing = Math.sin(ph * 2);
    const keyTurn = Math.abs(Math.cos(ph * 2));

    // 1. Golden wind-up butterfly key protruding from BACK (-v) / right side!
    for (let v = -14.5; v <= -7.0; v += 0.75) {
      const [sx, sy, sz] = proj(0, v, 21.0 + bob);
      dot(Math.round(sx), Math.round(sy), sz, 11);
      dot(Math.round(sx), Math.round(sy) + 1, sz, 9);
    }
    const loopH = 3.2 + keyTurn * 6.5;
    for (const sgn of [-1, 1]) {
      const [lx, ly, lz] = proj(0, -15.5, 21.0 + bob + sgn * loopH * 0.65);
      for (let dy = -3.8; dy <= 3.8; dy += 0.7) for (let dx = -3.8; dx <= 3.8; dx += 0.7) {
        const d = Math.hypot(dx / 3.8, dy / Math.max(2.2, loopH * 0.45));
        if (d >= 0.45 && d <= 1.0) dot(Math.round(lx + dx), Math.round(ly + dy), lz, dy < 0 ? 11 : 10);
      }
    }

    // 2. Legs & big red tin feet stepping in place!
    for (const [lu, lift] of [[-5.0, marchL], [5.0, marchR]]) {
      box(lu - 2.6, lu + 2.6, -3.0, 3.0, 4.0 + lift, 14.0 + bob, (f, u, v, z) => f === "right" ? 12 : (Math.floor(z) % 3 === 0 ? 1 : 13));
      box(lu - 3.6, lu + 3.6, -3.6, 5.2, 0 + lift, 4.8 + lift, (f) => f === "top" ? 8 : (f === "right" ? 6 : 7));
    }

    // 3. Sky-blue boxy tin torso + red chest gauge meter!
    const needleU = Math.sin(ph * 4) * 3.0;
    box(-10.5, 10.5, -7.2, 7.2, 13.5 + bob, 32.5 + bob, (f, u, v, z) => {
      if (f === "top") return 4;
      if (f === "right") return 2;
      if (Math.abs(u) > 8.2 && (z < 16 + bob || z > 30 + bob)) return 5;
      if (Math.abs(u) <= 7.0 && z >= 18.0 + bob && z <= 28.0 + bob) {
        if (Math.abs(u) > 6.0 || z < 19.0 + bob || z > 27.0 + bob) return 6;
        if (Math.abs(u) <= 4.6 && z >= 22.8 + bob && z <= 25.8 + bob) {
          return Math.abs(u - needleU) < 0.85 ? 1 : 5;
        }
        if (z < 21.8 + bob && z > 20.0 + bob) {
          if (u < -2.4 && u > -4.6) return 14;
          if (Math.abs(u) < 1.1) return 5;
          if (u > 2.4 && u < 4.6) return 8;
        }
        return 7;
      }
      return (u < -9 || z > 31 + bob) ? 4 : 3;
    });

    // 4. Metallic neck joint + sky-blue tin head + yellow glowing eyes + red ear bolts + antenna!
    box(-3.8, 3.8, -3.0, 3.0, 32.5 + bob, 35.8 + bob, (f) => f === "right" ? 12 : 13);
    box(-9.2, 9.2, -6.4, 6.4, 35.6 + bob, 47.6 + bob, (f, u, v, z) => {
      if (f === "top") return (u < -6 && v < -3) ? 5 : 4;
      if (f === "right") return 2;
      if (z > 45.2 + bob && u < -3) return 5;
      if (Math.hypot(u + 4.0, z - (42.2 + bob)) <= 2.2) return Math.hypot(u + 4.0, z - (42.2 + bob)) < 1.0 ? 5 : 14;
      if (Math.hypot(u - 4.0, z - (42.2 + bob)) <= 2.2) return Math.hypot(u - 4.0, z - (42.2 + bob)) < 1.0 ? 5 : 14;
      if (Math.abs(u) <= 4.5 && z >= 37.5 + bob && z <= 39.2 + bob) return Math.round(u + 10) % 2 === 0 ? 5 : 2;
      return 3;
    });
    // Red ear bolts
    box(-11.2, -9.2, -2.0, 2.0, 39.5 + bob, 43.5 + bob, () => 7);
    box(9.2, 11.2, -2.0, 2.0, 39.5 + bob, 43.5 + bob, () => 6);
    // Antenna & red bobble tip
    for (let z = 47.6; z <= 53.0; z += 0.8) {
      const [sx, sy, sz] = proj(0, 0, z + bob);
      dot(Math.round(sx), Math.round(sy), sz, 13);
    }
    const [ax, ay, az] = proj(0, 0, 54.0 + bob);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.0) dot(Math.round(ax + dx), Math.round(ay + dy), az + 1.0, dx + dy < 0 ? 8 : 7);
    }

    // 5. Articulated swinging arms with C-claws
    drawArm(-12.2, armSwing, bob);
    drawArm(12.2, -armSwing, bob);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toyrobot_iso;
},
function(){
const jackinthebox_iso = (() => {
  // びっくり箱　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c121e", // 1: dark plum-charcoal outline
    "#881424", // 2: red deep shadow
    "#e02c36", // 3: red vivid mid
    "#ff7670", // 4: red highlight
    "#ac6a0e", // 5: yellow deep shadow
    "#f4c022", // 6: yellow vivid mid
    "#ffec7a", // 7: yellow bright / star tip
    "#52627e", // 8: silver dark
    "#a8bad6", // 9: silver mid
    "#f4faff", // 10: white gleam / jester face
    "#2a86e4", // 11: royal blue jester cap lobe
    "#76c8ff", // 12: sky blue highlight
    "#ff98ae", // 13: rosy cheek / cute nose
    "#d6c6b8", // 14: face cool shadow
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 59;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.75, oy + (u + v) * 0.375 - z * 0.88, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pop = Math.max(0, Math.min(1, Math.sin(ph + 1.15) * 1.45 + 0.1));
    const springH = 6.0 + pop * 16.5;
    const bobU = pop > 0.2 ? Math.sin(ph * 4.0) * (pop * 2.5) : 0;
    const crankAng = ph * 2.0;

    // 1. Striped red & yellow tin box carcass
    const R = 13.0, H = 20.5;
    box(-R, R, -R, R, 0, H, (f, u, v, z) => {
      if (f === "top") return 1; // dark open interior cavity!
      if (z > H - 1.8 || z < 1.8) return f === "right" ? 5 : 7;
      const stripe = Math.floor(((f === "front" ? u : v) + R) / 5.2) % 2 === 0;
      if (f === "right") return stripe ? 2 : 5;
      return stripe ? 3 : 6;
    });

    // 2. Hinged red lid flipping wide open around back-left hinge (u = -R)!
    const lidAng = 0.2 + pop * 1.85;
    const ca = Math.cos(lidAng), sa = Math.sin(lidAng);
    for (let v = -R; v <= R; v += 0.7) {
      for (let s = 0; s <= R * 2; s += 0.7) {
        const u = -R + s * ca;
        const z = H + s * sa;
        const [sx, sy, sz] = proj(u, v, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.2, Math.abs(v) > R - 1.6 || s > R * 2 - 1.6 ? 7 : 3);
      }
    }

    // 3. Rotating bent chrome crank handle & red wooden grip knob on right (+u)!
    const axleZ = 10.5;
    const armZ = axleZ + Math.sin(crankAng) * 7.5;
    const armV = Math.cos(crankAng) * 7.5;
    for (let u = R; u <= R + 4.5; u += 0.7) {
      const [sx, sy, sz] = proj(u, 0, axleZ);
      dot(Math.round(sx), Math.round(sy), sz + 0.6, 9);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.6, 8);
    }
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const [sx, sy, sz] = proj(R + 4.5, armV * f, axleZ + (armZ - axleZ) * f);
      dot(Math.round(sx), Math.round(sy), sz + 0.7, 9);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.7, 8);
    }
    for (let u = R + 4.5; u <= R + 9.2; u += 0.7) {
      const [sx, sy, sz] = proj(u, armV, armZ);
      dot(Math.round(sx), Math.round(sy) - 1, sz + 0.9, 4);
      dot(Math.round(sx), Math.round(sy), sz + 0.9, 3);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.9, 2);
    }

    // 4. Coiled chrome spiral spring + cheerful star-tipped jester head!
    if (pop > 0.08) {
      const coils = 3.5;
      for (let i = 0; i <= 76; i++) {
        const f = i / 76;
        const su = bobU * f + Math.sin(f * coils * TAU) * 6.5;
        const sv = Math.cos(f * coils * TAU) * 5.2;
        const sz0 = H + f * springH;
        const [sx, sy, sz] = proj(su, sv, sz0);
        dot(Math.round(sx), Math.round(sy), sz + 0.8, sv > 0 ? 10 : 8);
        dot(Math.round(sx), Math.round(sy) + 1, sz + 0.8, sv > 0 ? 9 : 8);
      }

      const [hx, hy, hz] = proj(bobU, 0, H + springH + 5.8);
      const ix = Math.round(hx), iy = Math.round(hy);
      // Colorful ruffled collar
      for (let i = -8; i <= 8; i++) {
        const wave = Math.abs(Math.sin(i * 0.8)) * 2.2;
        for (let j = 0; j <= 2.5 + wave; j += 0.6) {
          dot(ix + i, Math.round(iy + 5.0 + j), hz + 1.2, (Math.floor((i + 12) / 3) % 2 === 0) ? 3 : 6);
        }
      }
      // Twin-point curved jester hat (red left, blue right) + yellow star tips!
      for (const side of [-1, 1]) {
        for (let s = 0; s <= 14; s++) {
          const f = s / 14;
          const lx = ix + side * (2.0 + f * 10.0);
          const ly = iy - 3.5 - Math.sin(f * Math.PI * 0.78) * 7.5 + f * 2.0;
          const hw = 4.0 * (1 - f * 0.72);
          for (let w = -hw; w <= hw; w += 0.65) {
            dot(Math.round(lx), Math.round(ly + w), hz + 1.1, side < 0 ? (w < 0 ? 4 : 3) : (w < 0 ? 12 : 11));
          }
        }
        const tx = Math.round(ix + side * 12.0), ty = Math.round(iy - 4.2);
        dot(tx, ty, hz + 2.0, 10);
        dot(tx - 1, ty, hz + 2.0, 7); dot(tx + 1, ty, hz + 2.0, 7);
        dot(tx, ty - 1, hz + 2.0, 7); dot(tx, ty + 1, hz + 2.0, 7);
        dot(tx - 2, ty, hz + 2.0, 6); dot(tx + 2, ty, hz + 2.0, 6);
      }
      // Cute round white painted jester face
      for (let dy = -6.5; dy <= 6.5; dy += 0.6) for (let dx = -6.5; dx <= 6.5; dx += 0.6) {
        if (Math.hypot(dx, dy) <= 6.5) dot(Math.round(ix + dx), Math.round(iy + dy), hz + 2.0, (dx > 2.5 || dy > 3.0) ? 14 : 10);
      }
      dot(ix - 2, iy - 1, hz + 2.6, 1); dot(ix - 2, iy, hz + 2.6, 1);
      dot(ix + 2, iy - 1, hz + 2.6, 1); dot(ix + 2, iy, hz + 2.6, 1);
      dot(ix - 3, iy + 2, hz + 2.6, 13); dot(ix + 3, iy + 2, hz + 2.6, 13);
      dot(ix, iy + 1, hz + 2.6, 3);
      dot(ix - 2, iy + 3, hz + 2.6, 2); dot(ix - 1, iy + 4, hz + 2.6, 2);
      dot(ix, iy + 4, hz + 2.6, 2); dot(ix + 1, iy + 4, hz + 2.6, 2); dot(ix + 2, iy + 3, hz + 2.6, 2);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jackinthebox_iso;
},
function(){
const plushbunny_iso = (() => {
  // ウサギのぬいぐるみ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#2a1a1c", // 1: dark warm espresso-plum outline
    "#a48a72", // 2: cream deep plush shadow
    "#d6c0a6", // 3: cream warm mid
    "#f0e2ca", // 4: cream lit plush
    "#fff8ea", // 5: cream soft highlight
    "#ce7484", // 6: pink inner shadow
    "#f8a2b2", // 7: pink soft blush
    "#1656a8", // 8: blue ribbon shadow
    "#3098ea", // 9: blue ribbon vivid mid
    "#7ad2ff", // 10: blue ribbon highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 60;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  function ellipsoid(cu, cv, cz, ru, rv, rz, fn) {
    const [sx, sy, sz] = proj(cu, cv, cz);
    const rx = Math.ceil(Math.max(ru, rv) * 1.15);
    const ry = Math.ceil(rz * 1.15 + Math.max(ru, rv) * 0.4);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d2 = (dx / (ru * 1.0)) ** 2 + (dy / (rz * 1.0)) ** 2;
        if (d2 > 1.0) continue;
        const depth = Math.sqrt(Math.max(0, 1 - d2)) * rv;
        dot(Math.round(sx + dx), Math.round(sy + dy), sz + depth, fn(dx / ru, dy / rz));
      }
    }
  }

  function drawEar(baseU, baseV, baseZ, side, perk) {
    const ang = side < 0 ? (1.92 + perk * 2.05) : (1.22 - perk * 2.05);
    const len = 18.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const [bx, by, bz] = proj(baseU, baseV, baseZ);
    for (let i = 0; i <= len; i += 0.6) {
      const f = i / len;
      const hw = 4.6 * Math.sin(Math.pow(f, 0.65) * Math.PI * 0.90 + 0.14);
      const droop = (1 - perk) * f * f * 3.8;
      const px0 = bx + ca * i;
      const py0 = by + sa * i + droop;
      for (let s = -hw; s <= hw; s += 0.6) {
        let c = 3;
        if (Math.abs(s) < hw * 0.48 && f > 0.2 && f < 0.85) c = f > 0.55 ? 7 : 6;
        else if (side > 0 && s > hw * 0.35 || (f > 0.85 && py0 > by + 4)) c = 2;
        else if (s < -hw * 0.25) c = 5;
        dot(Math.round(px0 + nx * s), Math.round(py0 + ny * s), bz + 1.5 - f * 0.5, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const perkL = Math.max(0, Math.sin(ph));
    const perkR = Math.max(0, Math.sin(ph + Math.PI));

    // 1. Fluffy round puff tail peeking behind back-right!
    ellipsoid(6.0, -13.0, 9.0, 6.0, 6.0, 6.0, (nx, ny) => nx + ny > 0.35 ? 2 : (nx + ny < -0.35 ? 5 : 4));

    // 2. Plump seated cream plush torso!
    ellipsoid(0, 0, 12.5, 13.5, 11.5, 12.8, (nx, ny) => (nx > 0.45 || ny > 0.62) ? 2 : (nx > 0.1 || ny > 0.35 ? 3 : (nx < -0.25 && ny < 0.1 ? 5 : 4)));
    // Stubby plush arms hugging sides
    ellipsoid(-11.0, 2.0, 13.5, 4.0, 4.0, 5.8, (nx, ny) => nx < -0.3 || ny < -0.2 ? 5 : 4);
    ellipsoid(11.0, 2.0, 13.5, 4.0, 4.0, 5.8, (nx) => nx > 0.2 ? 2 : 3);
    // Seated bunny feet showing pink paw pads!
    for (const [fu, fv] of [[-7.2, 10.5], [7.2, 10.5]]) {
      ellipsoid(fu, fv, 3.8, 5.4, 5.5, 4.2, (nx, ny) => Math.hypot(nx, ny) < 0.46 ? 7 : (ny > 0.3 ? 2 : (ny < -0.25 ? 5 : 4)));
    }

    // 3. Cute vivid blue neck ribbon bow!
    const [rx, ry, rz] = proj(0, 6.0, 24.5);
    const ix = Math.round(rx), iy = Math.round(ry);
    for (const side of [-1, 1]) {
      for (let dy = -3; dy <= 3; dy += 0.6) for (let dx = 1; dx <= 9.2; dx += 0.6) {
        const h = 3.6 * Math.sin((dx / 9.2) * Math.PI * 0.85 + 0.15);
        if (Math.abs(dy) <= h) dot(Math.round(ix + side * dx), Math.round(iy + dy), rz + 4.0, dy < -1 ? 10 : (dy > 1.2 ? 8 : 9));
      }
      for (let j = 1; j <= 7; j++) {
        const tx = Math.round(ix + side * (2.0 + j * 0.45));
        dot(tx - 1, iy + j, rz + 3.8, 9);
        dot(tx, iy + j, rz + 3.8, 9);
        dot(tx + 1, iy + j, rz + 3.8, 8);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) dot(ix + dx, iy + dy, rz + 4.5, dx + dy < 0 ? 10 : 8);
    }

    // 4. Long floppy pink-lined ears (alternating perk!)
    drawEar(-11.5, 0, 39.0, -1, perkL);
    drawEar(11.5, 0, 39.0, 1, perkR);

    // 5. Big adorable plump round plush bunny head!
    ellipsoid(0, 0, 35.5, 13.8, 12.0, 11.8, (nx, ny) => (nx > 0.45 || ny > 0.62) ? 2 : (nx > 0.18 || ny > 0.35 ? 3 : (nx < -0.25 && ny < 0.05 ? 5 : 4)));
    // Glossy button eyes + catchlights, rosy cheeks, pink nose & smile!
    const [hx, hy, hz] = proj(0, 0, 35.5);
    const hix = Math.round(hx), hiy = Math.round(hy);
    for (const ex of [-5.2, 5.2]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 3.6) dot(Math.round(hix + ex + dx), Math.round(hiy + 0.5 + dy), hz + 14.0, 1);
      }
      dot(Math.round(hix + ex - 1), Math.round(hiy - 1), hz + 14.5, 5);
    }
    dot(hix - 8, hiy + 4, hz + 13.5, 7); dot(hix - 7, hiy + 4, hz + 13.5, 7);
    dot(hix + 7, hiy + 4, hz + 13.5, 7); dot(hix + 8, hiy + 4, hz + 13.5, 7);
    dot(hix, hiy + 3, hz + 14.5, 7); dot(hix - 1, hiy + 3, hz + 14.5, 7); dot(hix + 1, hiy + 3, hz + 14.5, 6);
    dot(hix, hiy + 4, hz + 14.5, 1);
    dot(hix - 2, hiy + 5, hz + 14.5, 1); dot(hix + 2, hiy + 5, hz + 14.5, 1);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plushbunny_iso;
},
function(){
const toytrain_iso = (() => {
  // 木の汽車おもちゃ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221614", // 1: dark warm espresso outline
    "#723e1a", // 2: wood deep shadow
    "#b06c2e", // 3: wood mid
    "#e2a256", // 4: wood bright warm oak
    "#f8d08c", // 5: wood highlight
    "#881422", // 6: red shadow
    "#e02c34", // 7: red bright
    "#ff7670", // 8: red highlight
    "#144494", // 9: blue shadow
    "#2a86e4", // 10: blue bright
    "#7acaff", // 11: blue highlight
    "#ac6a0e", // 12: yellow shadow
    "#f4c022", // 13: yellow bright
    "#ffec7a", // 14: yellow highlight
    "#444c62", // 15: dark iron wheel rim / coupler
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 47;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawWheel(cu, cv, cz, R, rot) {
    const [sx, sy, sz] = proj(cu, cv, cz);
    const ri = Math.ceil(R);
    for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      let c = 15;
      if (d < R * 0.62) {
        const ang = Math.atan2(dy, dx);
        c = d < R * 0.25 ? 2 : (Math.sin(ang * 2.0 - rot) > 0.45 ? 5 : 4);
      } else {
        c = dy < 0 ? 4 : 15;
      }
      dot(Math.round(sx + dx), Math.round(sy + dy), sz + 0.8, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const rot = (t / N) * TAU * 4.0;
    const bob1 = Math.sin(ph * 4.0) * 1.4;
    const bob2 = Math.sin(ph * 4.0 - 1.1) * 1.4;
    const bob3 = Math.sin(ph * 4.0 - 2.2) * 1.5;

    // 1. Small couplers linking the 3 cars along u axis
    box(-14.5, -10.5, -1.2, 1.2, 3.0 + (bob1 + bob2) * 0.5, 4.6 + (bob1 + bob2) * 0.5, () => 15);
    box(3.5, 7.5, -1.2, 1.2, 3.0 + (bob2 + bob3) * 0.5, 4.6 + (bob2 + bob3) * 0.5, () => 15);

    // 2. Rear LEFT car: YELLOW wooden cargo wagon!
    box(-28.0, -14.0, -5.8, 5.8, 2.5 + bob1, 5.5 + bob1, () => 12);
    box(-27.2, -14.8, -5.2, 5.2, 5.5 + bob1, 13.0 + bob1, (f, u, v, z) => f === "top" ? 14 : (f === "right" ? 12 : (Math.abs(z - (9.2 + bob1)) < 0.7 ? 12 : 13)));
    drawWheel(-24.2, 6.2, 2.2 + bob1 * 0.35, 3.2, rot);
    drawWheel(-17.8, 6.2, 2.2 + bob1 * 0.35, 3.2, rot);

    // 3. Middle car: BLUE wooden cargo wagon!
    box(-10.5, 3.5, -5.8, 5.8, 2.5 + bob2, 5.5 + bob2, () => 9);
    box(-9.7, 2.7, -5.2, 5.2, 5.5 + bob2, 13.0 + bob2, (f, u, v, z) => f === "top" ? 11 : (f === "right" ? 9 : (Math.abs(z - (9.2 + bob2)) < 0.7 ? 9 : 10)));
    drawWheel(-6.7, 6.2, 2.2 + bob2 * 0.35, 3.2, rot);
    drawWheel(-0.3, 6.2, 2.2 + bob2 * 0.35, 3.2, rot);

    // 4. Lead RIGHT car: Natural honey-wood locomotive engine with RED smokestack!
    box(7.0, 29.0, -6.2, 6.2, 2.5 + bob3, 6.0 + bob3, (f) => f === "top" ? 7 : 6);
    // Wooden tall driver cab
    box(7.5, 17.5, -5.8, 5.8, 6.0 + bob3, 21.0 + bob3, (f, u, v, z) => {
      if (f === "front" && u > 9.5 && u < 15.5 && z > 12.5 + bob3 && z < 18.0 + bob3) return 11;
      return f === "right" ? 2 : (f === "top" ? 4 : 3);
    });
    // Overhanging red cab roof
    box(6.2, 18.8, -6.8, 6.8, 20.8 + bob3, 23.2 + bob3, (f) => f === "top" ? 8 : (f === "right" ? 6 : 7));
    // Round wooden horizontal boiler drum
    box(17.5, 28.0, -5.0, 5.0, 6.0 + bob3, 15.6 + bob3, (f, u, v, z) => {
      if (f === "right") return 7;
      if (f === "top") return 5;
      return z > 13.0 + bob3 ? 5 : (z < 8.5 + bob3 ? 3 : 4);
    });
    // Decorative wood steam dome
    box(19.0, 22.0, -2.0, 2.0, 15.6 + bob3, 18.6 + bob3, (f) => f === "top" ? 5 : 4);
    // Iconic tall flared RED smokestack!
    box(23.2, 26.8, -2.0, 2.0, 15.6 + bob3, 21.5 + bob3, (f) => f === "right" ? 6 : 7);
    box(22.2, 27.8, -2.8, 2.8, 21.2 + bob3, 23.6 + bob3, (f) => f === "top" ? 8 : (f === "right" ? 6 : 7));
    drawWheel(12.2, 6.6, 2.8 + bob3 * 0.35, 3.8, rot);
    drawWheel(23.8, 6.6, 2.2 + bob3 * 0.35, 3.2, rot);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toytrain_iso;
},
function(){
const watergun_iso = (() => {
  // 水鉄砲　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#162018", // 1: dark forest-indigo outline
    "#226c16", // 2: green deep shadow
    "#52c222", // 3: green vivid mid
    "#9cf044", // 4: green bright highlight
    "#e2ffa2", // 5: green plastic gloss
    "#a43e0c", // 6: orange tank deep shadow
    "#f48618", // 7: orange tank vivid mid
    "#ffc258", // 8: orange tank upper clear / meniscus
    "#fff4c8", // 9: glossy orange tank reflection
    "#f4c424", // 10: trigger / accent yellow
    "#187cd6", // 11: water droplet shadow
    "#4cc4ff", // 12: water droplet bright
    "#e8faff", // 13: pure white droplet glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const cycle = (t + 10) % 24;
    const squeeze = cycle < 10 ? Math.sin((cycle / 10) * Math.PI) * 2.8 : 0;
    const rec = squeeze > 0.8 ? -1.0 : 0;
    const slosh = Math.sin(ph * 2.0) * 1.1;

    // 1. Angled chunky lime-green pistol grip handle
    for (let j = 0; j <= 19; j += 0.8) {
      const f = j / 19;
      box(-22.0 - f * 4.2 + rec, -12.5 - f * 4.2 + rec, -3.6, 3.6, 0 - j, 2.0 - j, (fa, u, v, z) => {
        if (Math.floor(j) % 4 === 0) return 2;
        return fa === "right" ? 2 : (u < -18 - f * 4 + rec ? 4 : 3);
      });
    }
    // Trigger guard loop & moving yellow pull trigger!
    box(-13.0 + rec, -1.5 + rec, -1.8, 1.8, -8.5, -6.5, () => 3);
    box(-3.2 + rec, -1.2 + rec, -1.8, 1.8, -7.0, -0.5, () => 2);
    box(-9.0 - squeeze * 0.85 + rec, -6.8 - squeeze * 0.85 + rec, -1.6, 1.6, -5.8, -0.2, () => 10);

    // 2. Main sculpted lime-green barrel body facing front-right (+u)!
    box(-26.0 + rec, 14.5 + rec, -5.0, 5.0, -1.0, 12.2, (f, u, v, z) => {
      if (f === "top") return u < 4 + rec ? 5 : 4;
      if (f === "right") return 2;
      if (z > 9.6) return 4;
      if (z < 2.0) return 2;
      if (z > 4.2 && z < 6.8 && u > -18 + rec && u < 8 + rec) return 4;
      return 3;
    });
    // Orange/yellow ribbed pump collar & nozzle muzzle tip
    box(6.0 + rec, 13.0 + rec, -5.8, 5.8, -1.5, 12.8, (f, u, v, z) => f === "top" ? 10 : (f === "right" ? 6 : (z < 1.5 ? 6 : 7)));
    box(13.5 + rec, 20.0 + rec, -4.0, 4.0, 1.8, 9.2, (f, u, v, z) => {
      if (f === "right") return Math.abs(v) < 1.8 && z > 3.6 && z < 7.4 ? 1 : 6;
      return f === "top" ? 10 : 7;
    });

    // 3. Top translucent orange plastic water tank bottle with sloshing meniscus!
    box(-14.0 + rec, -6.0 + rec, -3.0, 3.0, 11.8, 15.2, () => 2);
    for (let u = -22.5 + rec; u <= 6.5 + rec; u += 0.6) {
      const f = (u - (-22.5 + rec)) / 29.0;
      const rad = Math.sin(Math.pow(Math.max(0.05, Math.min(0.95, f)), 0.7) * Math.PI) * 7.2 + 2.2;
      const r = Math.min(6.4, rad);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        const v = Math.cos(a) * r, z = 20.8 + Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const waterline = 21.2 + slosh * (f - 0.5) * 3.0;
        let c = z > waterline ? 8 : 7;
        if (Math.abs(z - waterline) < 0.75) c = 9;
        else if (z < 16.5 || f > 0.88) c = 6;
        if (v > r * 0.45 && z > 22.8 && f > 0.14 && f < 0.72) c = 9;
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }

    // 4. Three glossy cyan-blue water droplets squirting out from muzzle!
    if (cycle >= 2 && cycle < 20) {
      const drops = [
        { delay: 2, du: 11.5, dz: 2.2, r: 2.2 },
        { delay: 5, du: 8.8,  dz: -0.8, r: 1.8 },
        { delay: 8, du: 13.0, dz: -2.2, r: 1.5 },
      ];
      for (const dr of drops) {
        if (cycle < dr.delay) continue;
        const f = Math.min(1, (cycle - dr.delay) / 10);
        const [sx, sy, sz] = proj(21.5 + f * dr.du, 0, 5.5 + f * dr.dz - f * f * 3.2);
        const ri = Math.ceil(dr.r);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= dr.r * dr.r) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 1.5, dx + dy < -0.3 ? 13 : (dy > 0.5 ? 11 : 12));
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return watergun_iso;
}
]);
