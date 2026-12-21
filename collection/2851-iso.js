window.pixelBatch("2851-iso",[
function(){
const canbadge_iso = (() => {
  // 缶バッジ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#16182e", // 1: dark indigo outline
    "#0c4a8a", // 2: badge deep blue rim
    "#1880ce", // 3: badge mid sky shadow
    "#34b8f6", // 4: badge bright cyan-blue
    "#76e0ff", // 5: badge light dome
    "#c2f6ff", // 6: badge pale shine
    "#ffffff", // 7: pure white glint
    "#98520c", // 8: star amber shadow
    "#e4a216", // 9: star deep gold
    "#ffd434", // 10: star vivid yellow
    "#fff48a", // 11: star pale highlight
    "#445676", // 12: metal rim dark
    "#889ebe", // 13: metal rim mid
    "#cedef2", // 14: metal rim bright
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

  // Isometric basis: badge tilted comfortably facing upper-front-left
  // Tilt forward slightly & rotate yaw so metallic cylindrical drum edge shows cleanly on bottom-right
  const cx = 39.5, cy = 41.5;
  const yaw = -0.34;
  const pitch = 0.62;
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function projLocal(lx, ly, lz) {
    // Rotate around X (pitch back to lie at 3/4 iso tilt), then around Y (yaw)
    const y1 = ly * cp - lz * sp;
    const z1 = ly * sp + lz * cp;
    const x2 = lx * cyaw + z1 * syaw;
    const z2 = -lx * syaw + z1 * cyaw;
    return [cx + x2, cy + y1, z2];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const bounce = Math.sin(ph) * 2.6;
    const squash = 1 + Math.sin(ph * 2) * 0.025;
    const R = 28.0;
    const rimH = 8.2;
    const domeH = 7.4;
    const glossPos = -36 + ((t + 16) % N) / N * 78;

    // 1. Crimped metallic back drum cylinder side & back face
    for (let h = -rimH; h <= 0.4; h += 0.65) {
      const bevel = h < -rimH + 1.4 ? 0.94 : 1.0;
      const rad = R * bevel;
      const steps = 128;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const lx = Math.cos(a) * rad * squash;
        const ly = Math.sin(a) * rad / squash;
        const [sx, sy, sz] = projLocal(lx, ly, h);
        const nx = Math.cos(a), ny = Math.sin(a);
        let c = 12;
        if (h < -rimH + 1.5) c = 12;
        else if (nx < -0.25 && ny < 0.35) c = 14;
        else if (nx < 0.3 && ny < 0.6) c = 13;
        else if (Math.sin(a * 12) > 0.65 && h < -2.2) c = 13;
        else c = 12;
        if (Math.abs(h + 1.1) < 0.5) c = 14;
        dot(Math.round(sx), Math.round(sy - bounce), sz, c);
      }
    }
    // Back metal flat disc (visible at edges only if tilted strongly, safe filler)
    for (let ly = -R; ly <= R; ly += 0.8) {
      for (let lx = -R; lx <= R; lx += 0.8) {
        if (lx * lx + ly * ly > (R - 1.2) * (R - 1.2)) continue;
        const [sx, sy, sz] = projLocal(lx * squash, ly / squash, -rimH);
        dot(Math.round(sx), Math.round(sy - bounce), sz - 0.1, 12);
      }
    }

    // 2. Curved enameled dome top face + embossed star + sweeping diagonal gloss band
    for (let ly = -R; ly <= R; ly += 0.6) {
      for (let lx = -R; lx <= R; lx += 0.6) {
        const r2 = (lx * lx + ly * ly) / (R * R);
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const lz = domeH * Math.sqrt(Math.max(0, 1 - r2 * 0.96));
        const [sx, sy, sz] = projLocal(lx * squash, ly / squash, lz);

        const nx = lx / R, ny = ly / R;
        const nz = Math.sqrt(Math.max(0, 1 - r2));
        const light = -nx * 0.52 - ny * 0.64 + nz * 0.72;
        let c = 3;
        if (r > 0.88 && (nx + ny > 0.12)) c = 2;
        else if (r > 0.90 && light > 0.34) c = 6;
        else if (light > 0.78) c = 5;
        else if (light > 0.30) c = 4;
        else if (light > -0.06) c = 3;
        else c = 2;

        // Subtle inner crimped bevel ring
        if (r > 0.82 && r <= 0.86) {
          c = (nx + ny < 0) ? 5 : 2;
        }

        // Bold yellow 5-point star centered on the badge dome
        const sdOuter = starDist(lx, ly + 0.6, 17.5, 7.6);
        const sdInk = starDist(lx, ly + 0.6, 19.2, 8.8);
        if (sdInk < 0) {
          if (sdOuter < 0) {
            const sLight = -lx * 0.04 - ly * 0.05;
            if (sdOuter > -7.5 && ly > 2 && lx > -2) c = 8;
            else if (sLight > 0.25) c = 11;
            else if (sLight > -0.18) c = 10;
            else c = 9;
          } else {
            c = 1;
          }
        }

        // Sweeping diagonal gloss band curved across dome surface
        const diag = lx * 0.76 + ly * 0.64;
        const bend = (nx * nx - ny * ny) * 3.2;
        const band = diag + bend - glossPos;
        if (Math.abs(band) < 4.2 && r < 0.89) {
          if (Math.abs(band) < 2.1) c = 7;
          else if (c < 6 || (c >= 8 && c <= 11)) c = (c >= 8 && c <= 11) ? 11 : 6;
        }
        if (Math.abs(band - 6.8) < 1.2 && r < 0.84) {
          c = (c >= 8 && c <= 11) ? 11 : 6;
        }

        // Permanent crisp upper-left curved dome specular highlight
        const specD = Math.hypot((nx + 0.44) * 1.15, (ny + 0.48) * 1.75);
        if (specD < 0.14 && sdInk >= 0) c = 7;
        if (r > 0.83 && r < 0.90 && nx < -0.52 && ny < -0.28) c = 7;

        dot(Math.round(sx), Math.round(sy - bounce), sz + 0.2, c);
      }
    }

    // 3. Crisp twinkle star on upper-right edge
    const spark = Math.pow(Math.max(0, Math.sin(ph + 0.5)), 4);
    if (spark > 0.3) {
      const gx = 58, gy = Math.round(16 - bounce);
      dot(gx, gy, 80, 7);
      dot(gx - 1, gy, 80, 6); dot(gx + 1, gy, 80, 6);
      dot(gx, gy - 1, 80, 6); dot(gx, gy + 1, 80, 6);
      if (spark > 0.65) {
        dot(gx - 2, gy, 80, 7); dot(gx + 2, gy, 80, 7);
        dot(gx, gy - 2, 80, 7); dot(gx, gy + 2, 80, 7);
      }
    }

    // 4. 1px dark indigo silhouette outline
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
return canbadge_iso;
},
function(){
const acrylicstand_iso = (() => {
  // アクリルスタンド　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181c34", // 1: dark slate-indigo outline
    "#6c8ab2", // 2: acrylic deep shadow edge
    "#a4c6e8", // 3: acrylic mid cool blue
    "#d6ecfc", // 4: acrylic bright ice
    "#ffffff", // 5: crisp white reflection
    "#a65e0c", // 6: star amber shadow
    "#eeb01c", // 7: star gold mid
    "#ffde42", // 8: star bright yellow
    "#fff898", // 9: star pale highlight
    "#124298", // 10: note deep royal blue
    "#2276e4", // 11: note vivid blue
    "#62baff", // 12: note cyan highlight
    "#486286", // 13: base slot shadow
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

  const ox = 40, oy = 56;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  function starMask(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  const PW = 44, PH = 48;
  const motif = new Uint8Array(PW * PH);
  const plate = new Uint8Array(PW * PH);
  const uCenter = 22;

  for (let lz = 0; lz < PH; lz++) {
    for (let lu = 0; lu < PW; lu++) {
      const u = lu - uCenter;
      const z = lz;
      // Mounting tab sitting inside base slot
      if (Math.abs(u) <= 8.5 && z >= 0 && z <= 9) {
        motif[lz * PW + lu] = 4;
      }
      // Yellow 5-point star (upper-left)
      const sx = u + 7.2;
      const sz = -(z - 28.0);
      if (starMask(sx, sz, 12.2, 5.2)) {
        let c = 8;
        if (sz > 3.2 || sx > 4.0) c = 6;
        else if (sx > 1.0 || sz > 1.0) c = 7;
        else if (sx + sz < -3.6) c = 9;
        motif[lz * PW + lu] = c;
      }
      // Blue eighth note (right side, thicker stem & flag so it reads clearly in iso)
      const nx = (u - 6.8) * 0.88 - (z - 13.8) * 0.45;
      const nz = (u - 6.8) * 0.45 + (z - 13.8) * 0.88;
      const inHead = (nx * nx) / (6.3 * 6.3) + (nz * nz) / (4.7 * 4.7) <= 1.0;
      const inStem = u >= 8.2 && u <= 13.0 && z >= 13.8 && z <= 33.5;
      const fy = 33.5 - z;
      const inFlag = fy >= 0 && fy <= 14.5 &&
        u >= 10.6 + Math.sin(fy * 0.22) * 3.2 &&
        u <= 17.5 + Math.sin(fy * 0.21) * 4.0 - fy * 0.14;
      if (inHead || inStem || inFlag) {
        let c = 11;
        if (inHead && nx - nz < -2.0) c = 12;
        else if (inHead && nx - nz > 2.0) c = 10;
        else if (inStem && u < 9.6) c = 12;
        else if (inStem && u > 11.7) c = 10;
        else if (inFlag && fy < 4.5) c = 12;
        else if (inFlag && fy > 10.5) c = 10;
        motif[lz * PW + lu] = c;
      }
    }
  }

  const R = 3.5;
  for (let lz = 0; lz < PH; lz++) {
    for (let lu = 0; lu < PW; lu++) {
      let hit = false;
      for (let dz = -4; dz <= 4 && !hit; dz++) {
        const nz = lz + dz;
        if (nz < 0 || nz >= PH) continue;
        for (let du = -4; du <= 4; du++) {
          if (du * du + dz * dz > R * R) continue;
          const nu = lu + du;
          if (nu >= 0 && nu < PW && motif[nz * PW + nu]) { hit = true; break; }
        }
      }
      if (hit) plate[lz * PW + lu] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sway = Math.sin(ph) * 0.095;
    const cs = Math.cos(sway), ss = Math.sin(sway);
    const sheenPos = -32 + ((t + 4) % N) / N * 68;

    // 1. Round transparent acrylic pedestal base (radius 19, height 4.8)
    const br = 19.0, bh = 4.8;
    for (let z = 0; z <= bh; z += 0.7) {
      if (z > bh - 0.8) {
        for (let v = -br; v <= br; v += 0.7) {
          for (let u = -br; u <= br; u += 0.7) {
            const d2 = (u * u + v * v) / (br * br);
            if (d2 > 1.0) continue;
            const [sx, sy, sz] = proj(u, v, z);
            let c = 4;
            if (d2 > 0.80) c = (u + v < 0) ? 5 : 3;
            else if (u + v > 6) c = 3;
            if (v > 2 && u < -2 && d2 < 0.55) c = 9;
            else if (v > 1 && u > 3 && d2 < 0.55) c = 12;
            if (Math.abs(u * 0.7 - v * 0.8 - 4) < 2.0) c = 5;
            if (Math.abs(u) <= 9.5 && Math.abs(v) <= 2.3) c = 13;
            if (Math.abs(u) <= 8.8 && Math.abs(v) <= 1.1) c = 1;
            dot(Math.round(sx), Math.round(sy), sz, c);
          }
        }
      } else {
        for (let i = 0; i < 100; i++) {
          const a = (i / 100) * TAU;
          const u = Math.cos(a) * br, v = Math.sin(a) * br;
          if (u + v < -4) continue;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 3;
          if (z < 1.1) c = 2;
          else if (u < -7 && v > 0) c = 4;
          else if (u > 9) c = 2;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    // 2. Extruded 3D clear acrylic plate facing front-left (+v) — explicit thickness rim + front face
    // Side/back thickness slab
    for (let vOff = -2.2; vOff < 1.3; vOff += 0.7) {
      const isBack = vOff < -1.8;
      for (let lz = 0; lz < PH; lz += 0.65) {
        const zi = lz | 0;
        for (let lu = 0; lu < PW; lu += 0.65) {
          const ui = lu | 0;
          const idx = zi * PW + ui;
          if (!plate[idx]) continue;
          const edgeU = ui === 0 || ui === PW - 1 || !plate[idx - 1] || !plate[idx + 1];
          const edgeZ = zi === 0 || zi === PH - 1 || !plate[idx - PW] || !plate[idx + PW];
          if (!isBack && !edgeU && !edgeZ) continue;
          const uLoc = lu - uCenter;
          const uRot = uLoc * cs + lz * ss;
          const zRot = -uLoc * ss + lz * cs + 4.4;
          const [sx, sy, sz] = proj(uRot, vOff, zRot);
          let c = isBack ? 2 : 3;
          if (edgeZ && zi > 18) c = 5;
          else if (edgeU && ui > uCenter) c = 2;
          dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
        }
      }
    }
    // Explicit front face (vOff = 1.6) so star & music note always render crisply
    for (let lz = 0; lz < PH; lz += 0.62) {
      const zi = lz | 0;
      for (let lu = 0; lu < PW; lu += 0.62) {
        const ui = lu | 0;
        const idx = zi * PW + ui;
        if (!plate[idx]) continue;
        const edgeU = ui === 0 || ui === PW - 1 || !plate[idx - 1] || !plate[idx + 1];
        const edgeZ = zi === 0 || zi === PH - 1 || !plate[idx - PW] || !plate[idx + PW];
        const uLoc = lu - uCenter;
        const uRot = uLoc * cs + lz * ss;
        const zRot = -uLoc * ss + lz * cs + 4.4;
        const [sx, sy, sz] = proj(uRot, 1.6, zRot);
        let c = 4;
        const m = motif[idx];
        if (m) c = m;
        else {
          const touchM =
            (ui > 0 && motif[idx - 1] >= 6) || (ui < PW - 1 && motif[idx + 1] >= 6) ||
            (zi > 0 && motif[idx - PW] >= 6) || (zi < PH - 1 && motif[idx + PW] >= 6);
          if (touchM) c = 1;
          else if (edgeU || edgeZ) c = (ui < uCenter || zi > 25) ? 5 : 3;
        }
        const diag = uLoc * 0.72 - lz * 0.68 + 20 - sheenPos;
        if (Math.abs(diag) < 1.9 && (m === 0 || m === 4)) c = 5;
        else if (Math.abs(diag) < 1.2 && m >= 6 && m <= 9) c = 9;
        dot(Math.round(sx), Math.round(sy), sz + 0.25, c);
      }
    }

    // 3. Front lip edge of base slot
    for (let u = -9.0; u <= 9.0; u += 0.6) {
      const [sx, sy, sz] = proj(u, 2.2, 4.9);
      dot(Math.round(sx), Math.round(sy), sz + 1.0, 5);
      dot(Math.round(sx), Math.round(sy + 1), sz + 1.0, 4);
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
return acrylicstand_iso;
},
function(){
const instantphotoframe_iso = (() => {
  // ミニ写真立て　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181c30", // 1: dark indigo-slate outline
    "#6280a8", // 2: acrylic deep shadow edge
    "#98bce0", // 3: acrylic mid ice blue
    "#cee8fa", // 4: acrylic bright pale blue
    "#ffffff", // 5: pure white gleam / card face
    "#c6d2e2", // 6: card cool gray-blue shadow border
    "#e8eef6", // 7: card soft off-white
    "#3498ec", // 8: sky upper vivid blue
    "#7acefc", // 9: sky lower light cyan
    "#ffd646", // 10: tiny sunny dot
    "#1a6256", // 11: mountain deep teal shadow
    "#309a7c", // 12: mountain mid green-teal
    "#62c694", // 13: mountain lit slope
    "#a8e4f8", // 14: snow cap shaded
    "#a2bedc", // 15: metallic corner pin / rivet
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

  const ox = 39, oy = 60;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sheenPos = -38 + ((t + 4) % N) / N * 86;
    const edgeGlow = Math.pow(Math.max(0, Math.sin(ph)), 2);

    const tilt = 0.24;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const U = 17.5, H = 44.5, vBack = -3.2, vFront = 2.8;

    // 1. Rear clear acrylic kickstand strut extending behind frame
    for (const uSide of [-11.5, 11.5]) {
      for (let du = -1.6; du <= 1.6; du += 0.8) {
        for (let s = 0; s <= 15; s += 0.75) {
          const v = -2.2 - s;
          const z = 13.0 * (1 - s / 15.5);
          const [sx, sy, sz] = proj(uSide + du, v, z);
          dot(Math.round(sx), Math.round(sy), sz - 0.5, z < 2.2 ? 2 : 3);
        }
      }
    }
    for (let u = -12; u <= 12; u += 0.8) {
      for (let v = -17.5; v <= -14.8; v += 0.8) {
        for (let z = 0; z <= 2.6; z += 0.9) {
          const [sx, sy, sz] = proj(u, v, z);
          dot(Math.round(sx), Math.round(sy), sz - 0.4, z > 1.8 ? 4 : (u > 7 ? 2 : 3));
        }
      }
    }

    // 2. Chunky transparent acrylic block frame — fast surface-only rendering
    // Front face (v = vFront)
    for (let h = 0; h <= H; h += 0.65) {
      for (let u = -U; u <= U; u += 0.65) {
        if (Math.abs(u) > U - 1.3 && (h < 1.3 || h > H - 1.3)) continue;
        const fv = vFront - h * st, fz = h * ct;
        const [sx, sy, sz] = proj(u, fv, fz);
        let c = 4;
        if (u < -U + 1.0 || h > H - 1.0) c = 5;
        else if (u > U - 1.0 || h < 1.0) c = 2;
        else if (Math.abs(u) > U - 3.3 || h < 3.3 || h > H - 3.3) {
          c = (u < -U + 1.9 || h > H - 1.9) ? 4 : 3;
          if (h < 2.1) c = 2;
          if (edgeGlow > 0.45 && (u < -U + 1.9 || h > H - 1.9 || u > U - 1.9)) c = 5;
        } else {
          const cu = 14.0, ch0 = 3.8, ch1 = H - 3.8;
          if (Math.abs(u) > cu - 0.85 || h < ch0 + 0.85 || h > ch1 - 0.85) {
            c = 1;
          } else {
            const pu = 11.2, ph0 = 14.8, ph1 = ch1 - 3.2;
            if (Math.abs(u) > pu || h < ph0 || h > ph1) {
              if (h < ch0 + 2.6 || u > cu - 1.9) c = 6;
              else if (h < ph0 - 1.5 && u < -cu + 2.8) c = 7;
              else c = 5;
              if ((Math.abs(u) > pu - 0.8 && Math.abs(u) <= pu + 0.65 && h >= ph0 - 0.65 && h <= ph1 + 0.65) ||
                  ((Math.abs(h - ph0) < 0.7 || Math.abs(h - ph1) < 0.7) && Math.abs(u) <= pu + 0.65)) {
                c = 1;
              }
            } else {
              const pxNorm = (u + pu) / (2 * pu);
              const pyNorm = (ph1 - h) / (ph1 - ph0);
              c = pyNorm < 0.44 ? 8 : 9;
              const sd = Math.hypot(u - (pu - 4.8), h - (ph1 - 4.8));
              if (sd <= 2.4) c = sd < 1.3 ? 5 : 10;
              const cl = Math.hypot(u - (-pu + 4.4), h - (ph1 - 5.2)) < 2.2 ||
                         Math.hypot(u - (-pu + 6.9), h - (ph1 - 4.4)) < 2.5 ||
                         Math.hypot(u - (-pu + 9.4), h - (ph1 - 5.2)) < 2.0;
              if (cl && h >= ph1 - 6.2) c = h < ph1 - 5.4 ? 14 : 5;
              const m1H = (ph1 - 9.2) - h;
              if (m1H >= 0 && Math.abs(u - (-pu + 6.4)) <= m1H * 0.90) {
                c = m1H < 4.0 ? (u < -pu + 6.4 ? 5 : 14) : (u < -pu + 6.4 ? 12 : 11);
              }
              const m2H = (ph1 - 6.5) - h;
              if (m2H >= 0 && Math.abs(u - (-pu + 13.8)) <= m2H * 0.85) {
                c = m2H < 5.0 ? (u < -pu + 13.8 ? 5 : 14) : (u < -pu + 13.8 ? 13 : (u < -pu + 16.0 ? 12 : 11));
              }
              if (pyNorm > 0.83) c = pxNorm < 0.5 ? 12 : 11;
            }
          }
        }
        for (const [ru, rh] of [[-U + 2.0, H - 2.0], [U - 2.0, H - 2.0], [-U + 2.0, 2.0], [U - 2.0, 2.0]]) {
          const rd = Math.hypot(u - ru, h - rh);
          if (rd < 0.8) c = 1;
          else if (rd < 1.45) c = 15;
        }
        const diag = u * 0.78 - (h - 22) * 0.62 - sheenPos;
        if (Math.abs(diag) < 2.2) c = 5;
        else if (Math.abs(diag - 4.6) < 0.9 && c !== 1) c = (c >= 11 && c <= 13) ? 13 : 4;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Right thickness wall (u = U)
    for (let v = vBack; v <= vFront; v += 0.65) {
      for (let h = 1.0; h <= H - 1.0; h += 0.65) {
        const [sx, sy, sz] = proj(U, v - h * st, h * ct);
        let c = v > 0 ? 3 : 2;
        if (edgeGlow > 0.55 && (h % 14 > 3 && h % 14 < 8)) c = 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Top thickness wall (h = H)
    for (let v = vBack; v <= vFront; v += 0.65) {
      for (let u = -U + 1.0; u <= U - 1.0; u += 0.65) {
        const [sx, sy, sz] = proj(u, v - H * st, H * ct);
        dot(Math.round(sx), Math.round(sy), sz, edgeGlow > 0.55 ? 5 : 4);
      }
    }

    // Corner twinkle sparkles
    const glA = Math.pow(Math.max(0, Math.sin(ph - 0.8)), 4);
    if (glA > 0.35) {
      const [sx, sy] = proj(-U + 1.4, vFront - (H - 1.4) * st, (H - 1.4) * ct);
      const ix = Math.round(sx), iy = Math.round(sy);
      dot(ix, iy, 90, 5);
      dot(ix - 1, iy, 90, 5); dot(ix + 1, iy, 90, 5);
      dot(ix, iy - 1, 90, 5); dot(ix, iy + 1, 90, 5);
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
return instantphotoframe_iso;
},
function(){
const charmkeychain_iso = (() => {
  // チャームキーホルダー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1a162a", // 1: dark plum-indigo outline
    "#7e460c", // 2: gold deep shadow
    "#ce8c1a", // 3: gold mid
    "#fcce3e", // 4: gold bright
    "#fff498", // 5: gold highlight
    "#6286b2", // 6: clear acrylic shadow edge
    "#9acaf0", // 7: clear acrylic mid cyan-blue
    "#d6f2ff", // 8: clear acrylic bright ice
    "#ffffff", // 9: pure white specular glint
    "#103080", // 10: tassel deep blue shadow
    "#205cce", // 11: tassel royal blue mid
    "#449af8", // 12: tassel bright sky blue
    "#8ad0ff", // 13: tassel highlight strand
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

  const ox = 40, oy = 63;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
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

  function drawLine3D(u0, v0, z0, u1, v1, z1, rad, cLt, cDk) {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const u = u0 + (u1 - u0) * f;
      const v = v0 + (v1 - v0) * f;
      const z = z0 + (z1 - z0) * f;
      for (let dz = -rad; dz <= rad; dz += 0.9) {
        for (let du = -rad; du <= rad; du += 0.9) {
          if (du * du + dz * dz > rad * rad) continue;
          const [sx, sy, sz] = proj(u + du, v, z + dz);
          dot(Math.round(sx), Math.round(sy), sz, du < 0 ? cLt : cDk);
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

    // 1. Thick 3D gold split keyring at top
    const ringR = 7.4, tubeR = 2.1, rz = 46.5;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      const cu = Math.cos(a) * ringR;
      const cz = Math.sin(a) * ringR + rz;
      const cv = Math.cos(a) * 1.4;
      for (let j = 0; j < 10; j++) {
        const b = (j / 10) * TAU;
        const dr = Math.cos(b) * tubeR;
        const dv = Math.sin(b) * tubeR;
        const [sx, sy, sz] = proj(cu + Math.cos(a) * dr, cv + dv, cz + Math.sin(a) * dr);
        let c = 3;
        if (Math.sin(a) > 0.25 && dv > 0) c = 5;
        else if (Math.sin(a) < -0.25 || dv < -0.7) c = 2;
        else if (Math.cos(a) < 0) c = 4;
        if (Math.sin(a) < -0.3 && Math.abs(dr) < 0.7 && dv > 0.4) c = 2;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // Small gold bail ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const [sx, sy, sz] = proj(Math.cos(a) * 2.2, Math.sin(a) * 1.0, 38.0 + Math.sin(a) * 2.4);
      dot(Math.round(sx), Math.round(sy), sz + 0.5, Math.cos(a) < 0 ? 4 : 2);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.5, 3);
    }

    // 2. Plump 3D blue silk tassel (right side)
    const tasAng = Math.sin(ph - 0.65) * 0.18;
    const tu0 = 10.6 + Math.sin(tasAng) * 5.8;
    const tv0 = 0.6;
    const tz0 = 31.2;
    drawLine3D(5.5, -0.5, 39.2, tu0, tv0, tz0 + 1.2, 1.15, 4, 2);

    const tca = Math.cos(tasAng), tsa = Math.sin(tasAng);
    for (let j = 0; j <= 5.2; j += 0.7) {
      const r = 2.8 + j * 0.34;
      for (let k = 0; k < 22; k++) {
        const a = (k / 22) * TAU;
        const lu = Math.cos(a) * r, lv = Math.sin(a) * r;
        const [sx, sy, sz] = proj(tu0 + lu * tca + j * tsa, tv0 + lv, tz0 - j * tca + lu * tsa);
        let c = j < 0.8 || j > 4.4 ? 2 : (lv > 1.0 && lu < 0.4 ? 5 : (lu > 1.2 || lv < -0.9 ? 2 : 4));
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    for (let j = 5.2; j <= 24.5; j += 0.7) {
      const f = (j - 5.2) / 19.3;
      const r = 4.4 + f * 5.4;
      const wave = Math.sin(ph - f * 1.45 - 0.5) * f * 2.4;
      for (let k = 0; k < 30; k++) {
        const a = (k / 30) * TAU;
        const groove = Math.sin(a * 9.0);
        const rr = r + groove * 0.34;
        const lu = Math.cos(a) * rr + wave, lv = Math.sin(a) * rr;
        const [sx, sy, sz] = proj(tu0 + lu * tca + j * tsa, tv0 + lv, tz0 - j * tca + lu * tsa);
        let c = 11;
        if (j < 6.2 || groove < -0.55) c = 10;
        else if (lv > r * 0.25 && lu < 0 && groove > 0.15) c = 13;
        else if (lv > -r * 0.1 && lu < r * 0.2 && groove > -0.1) c = 12;
        else if (lu > r * 0.45 || lv < -r * 0.45) c = 10;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 3. Thick 3D extruded clear acrylic star charm (left side)
    const spin = Math.cos(ph) * 0.34;
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const scU = -10.5 + Math.sin(ph) * 2.2;
    const scV = 1.6;
    const scZ = 21.0;
    drawLine3D(-4.0, 0.4, 39.2, scU + 1.8, scV, scZ + 10.5, 1.0, 4, 2);

    const sheen = -14 + ((t + 6) % N) / N * 30;
    for (let lt = -2.2; lt <= 2.2; lt += 0.72) {
      const isFront = lt > 1.5;
      const isBack = lt < -1.5;
      for (let dz = -13.5; dz <= 13.5; dz += 0.65) {
        for (let du = -14.5; du <= 14.5; du += 0.65) {
          if (!starCheck(du, -dz, 13.2, 5.8)) continue;
          const isRim = !starCheck(du, -dz, 11.8, 4.9);
          if (!isFront && !isBack && !isRim) continue;
          const u = scU + du * cs + lt * ss;
          const v = scV - du * ss + lt * cs;
          const z = scZ + dz;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 8;
          if (isFront) {
            const inInner = starCheck(du, -dz, 9.6, 4.0);
            if (!inInner) c = (-du + dz > 0) ? 9 : (du > 2.5 && dz < -1.5 ? 6 : 7);
            else c = (Math.abs(du) < 3.8 && dz > -1.5) ? 9 : ((dz < -2.5 || du > 2.5) ? 7 : 8);
            const ed = Math.hypot(du, dz - 9.2);
            if (ed < 1.5) c = 1;
            else if (ed < 2.6) c = 4;
            const diag = du * 0.72 - dz * 0.68 - sheen;
            if (Math.abs(diag) < 1.8 && ed >= 1.5) c = 9;
          } else {
            c = isBack ? 6 : (du < 0 && dz > 0 ? 9 : (du > 2.5 || dz < -2.5 ? 6 : 7));
          }
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    if (Math.sin(ph + 1.2) > 0.55) {
      const [sx, sy] = proj(scU - 9 * cs, scV + 9 * ss, scZ + 5);
      const ix = Math.round(sx), iy = Math.round(sy);
      dot(ix, iy, 90, 9);
      dot(ix - 1, iy, 90, 8); dot(ix + 1, iy, 90, 8);
      dot(ix, iy - 1, 90, 8); dot(ix, iy + 1, 90, 8);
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
return charmkeychain_iso;
},
function(){
const garland_iso = (() => {
  // 三角ガーランド　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221622", // 1: dark plum outline
    "#764e2e", // 2: twine cord dark
    "#c29262", // 3: twine cord light
    "#901a2a", // 4: red shadow
    "#e0343e", // 5: red mid
    "#ff7670", // 6: red highlight
    "#a86610", // 7: yellow shadow
    "#f4be20", // 8: yellow mid
    "#ffec76", // 9: yellow highlight
    "#125ca2", // 10: blue shadow
    "#2aa4ec", // 11: blue mid
    "#7edaff", // 12: blue highlight
    "#fffaec", // 13: stitched cream trim dot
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

  // 2:1 iso string sweeping across the scene diagonally (back-left to front-right)
  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.90, oy + (u + v) * 0.45 - z, u + v + z * 0.08];
  }

  function ropePt(s) {
    const u = s * 29.0;
    const v = -s * 4.5 + (1 - s * s) * 2.5;
    const z = 16.0 - (1 - s * s) * 10.0;
    return [u, v, z];
  }

  const flagPal = [
    [4, 5, 6],     // Red
    [7, 8, 9],     // Yellow
    [10, 11, 12],  // Sky-blue
    [4, 5, 6],     // Red
    [7, 8, 9],     // Yellow
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 1. Draped 3D catenary twine rope
    for (let i = 0; i <= 140; i++) {
      const s = -1 + (i / 140) * 2;
      const [u, v, z] = ropePt(s);
      const [sx, sy, sz] = proj(u, v, z);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, 3);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.8, 2);
    }
    // Small hanging knotted loops at left and right ends
    for (const endS of [-1, 1]) {
      const [eu, ev, ez] = ropePt(endS);
      const [sx, sy, sz] = proj(eu, ev, ez);
      dot(Math.round(sx + endS * 1), Math.round(sy - 1), sz + 0.8, 2);
      dot(Math.round(sx), Math.round(sy - 2), sz + 0.8, 3);
      dot(Math.round(sx), Math.round(sy + 2), sz + 0.8, 2);
    }

    // 2. Five plump 3D double-sided cloth pennants fluttering in a breeze wave!
    for (let i = 0; i < 5; i++) {
      const sMid = -0.76 + i * 0.38;
      const hs = 0.165;
      const [uL, vL, zL] = ropePt(sMid - hs);
      const [uR, vR, zR] = ropePt(sMid + hs);
      const [uM, vM, zM] = ropePt(sMid);
      const [cDk, cMd, cLt] = flagPal[i];

      // Traveling wind gust from left (i=0) to right (i=4)
      const wave = Math.sin(ph - i * 0.85);
      const gust = Math.max(0, wave);
      const len = 24.0;
      const tipU = uM + wave * 2.5;
      const tipV = vM + 2.5 + gust * 8.5;
      const tipZ = zM - len + gust * 4.6;

      for (let r = 0; r <= 44; r++) {
        const w = r / 44; // 0 = top rope seam -> 1 = tip
        const billowV = Math.sin(w * Math.PI) * (0.8 + gust * 4.5);
        const lu = uL + (tipU - uL) * w;
        const ru = uR + (tipU - uR) * w;
        const lv = vL + (tipV - vL) * w + billowV;
        const rv = vR + (tipV - vR) * w + billowV;
        const lz = zL + (tipZ - zL) * w;
        const rz = zR + (tipZ - zR) * w;
        const steps = Math.max(2, Math.ceil((1 - w) * 32));
        for (let k = 0; k <= steps; k++) {
          const f = k / steps;
          const pu = lu + (ru - lu) * f;
          const pv = lv + (rv - lv) * f;
          const pz = lz + (rz - lz) * f;

          let c = cMd;
          const shade = f + w * 0.25 - gust * 0.16;
          if (w < 0.10) c = cDk;
          else if (f < 0.12 || w > 0.84) c = f < 0.3 ? cLt : cMd;
          if (shade > 0.86) c = cDk;
          else if (shade < 0.35) c = cLt;
          if (gust > 0.45 && Math.abs(f - 0.52) < 0.09 && w > 0.24 && w < 0.78) c = cLt;
          if (gust > 0.45 && f > 0.78 && w > 0.20) c = cDk;
          // Cream stitched dash trim near top seam
          if (w > 0.14 && w < 0.22 && (k % 5) < 2 && f > 0.14 && f < 0.86) c = 13;

          // Subtle fabric thickness (front + slight back lip)
          const [sx, sy, sz] = proj(pu, pv, pz);
          dot(Math.round(sx), Math.round(sy), sz, c);
          dot(Math.round(sx), Math.round(sy) + 1, sz - 0.4, cDk);
        }
      }
      // Crisp twine highlight across top hem fold
      for (let f = 0; f <= 1; f += 0.06) {
        const [sx, sy, sz] = proj(uL + (uR - uL) * f, vL + (vR - vL) * f, zL + (zR - zL) * f);
        dot(Math.round(sx), Math.round(sy), sz + 1.0, 3);
      }
    }

    // 3. 1px dark plum outline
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
return garland_iso;
},
function(){
const wreath_iso = (() => {
  // 花輪リース　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c161a", // 1: dark warm charcoal-berry outline
    "#103e22", // 2: leaf deep pine shadow
    "#207234", // 3: leaf emerald mid
    "#44a846", // 4: leaf fresh green
    "#8ad666", // 5: leaf sunlit tip
    "#881226", // 6: red berry / ribbon deep
    "#d82634", // 7: red berry / ribbon vivid
    "#ff6e6c", // 8: red highlight
    "#ffffff", // 9: pure white petal / shine
    "#c2d0e2", // 10: white flower cool shadow
    "#f8ca36", // 11: flower yellow center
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

  // Wreath presented as a lush tilted 3/4 isometric torus facing upper-front-left
  const cx = 40, cy = 36;
  const tilt = 0.56;
  const yaw = -0.22;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);

  function projW(lx, ly, lz) {
    const y1 = ly * ct - lz * st;
    const z1 = ly * st + lz * ct;
    const x2 = lx * cyaw + z1 * syaw;
    const z2 = -lx * syaw + z1 * cyaw;
    return [cx + x2, cy + y1, z2];
  }

  function drawLeaf(bx, by, bz, ang, len, wid, lift) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.55) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      const lz = bz + Math.sin(u * Math.PI) * lift;
      for (let s = -hw; s <= hw; s += 0.55) {
        const [sx, sy, sz] = projW(bx + ca * i + nx * s, by + sa * i + ny * s, lz);
        let c = 3;
        if (s < -hw * 0.25 && u > 0.25) c = u > 0.55 ? 5 : 4;
        else if (s < 0.2) c = 4;
        else if (s > hw * 0.42 || u < 0.16) c = 2;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
      const [rx, ry, rz] = projW(bx + ca * i, by + sa * i, lz + 0.15);
      dot(Math.round(rx), Math.round(ry), rz, 2);
    }
  }

  function drawSphereW(lx, ly, lz, rad, cFn) {
    const [sx, sy, sz] = projW(lx, ly, lz);
    const r = Math.ceil(rad);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const depth = Math.sqrt(Math.max(0, rad * rad - d2));
        dot(Math.round(sx + dx), Math.round(sy + dy), sz + depth, cFn(dx, dy, d2));
      }
    }
  }

  function drawBerry(lx, ly, lz, shine) {
    drawSphereW(lx, ly, lz, 2.7, (dx, dy) => {
      if (dx + dy > 1.3) return 6;
      if (dx < -0.5 && dy < -0.5) return shine ? 9 : 8;
      return 7;
    });
  }

  function drawFlower(lx, ly, lz) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      const px = lx + Math.cos(a) * 3.0;
      const py = ly + Math.sin(a) * 3.0;
      drawSphereW(px, py, lz + 0.5, 1.9, (dx, dy) => (dy > 0.4 || k === 2 || k === 3) ? 10 : 9);
    }
    drawSphereW(lx, ly, lz + 1.2, 1.4, () => 11);
  }

  const berrySpots = [
    [-1.48, -0.35], [-0.45, 0.35], [0.55, -0.32],
    [1.62, 0.25], [2.42, -0.30], [3.55, 0.32],
  ];
  const flowerSpots = [
    [-2.05, 0.25], [-0.95, -0.25], [0.05, 0.32], [1.1, -0.28], [2.95, 0.22],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const R = 21.5;
    // 1. Thick evergreen woven torus core
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 20; j++) {
        const b = (j / 20) * TAU;
        const rr = R + Math.cos(b) * 5.6;
        const lz = Math.sin(b) * 5.2;
        const [sx, sy, sz] = projW(ca * rr, sa * rr, lz);
        const c = (Math.sin(b) > 0.25 && sa < 0.3) ? 4 : ((Math.sin(b) < -0.2 || Math.cos(b) > 0.5) ? 2 : 3);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 2. Layered lush pine leaf pairs encircling 3D torus
    for (let k = 0; k < 22; k++) {
      const ang = (k / 22) * TAU;
      const bx = Math.cos(ang) * R;
      const by = Math.sin(ang) * R;
      drawLeaf(bx, by, 3.6, ang + 0.90, 10.6, 3.4, 2.2);
      drawLeaf(bx, by, 4.2, ang + 1.98, 9.4, 3.1, 2.8);
    }

    // 3. Cute white 5-petal mini flowers
    for (const [ang, roff] of flowerSpots) {
      const rr = R + roff * 3.0;
      drawFlower(Math.cos(ang) * rr, Math.sin(ang) * rr, 6.2);
    }

    // 4. Glossy red holly berries with staggered pulsing shines
    for (let i = 0; i < berrySpots.length; i++) {
      const [ang, roff] = berrySpots[i];
      const rr = R + roff * 3.4;
      const bx = Math.cos(ang) * rr;
      const by = Math.sin(ang) * rr;
      const shine = Math.sin(ph - i * 1.1) > 0.25;
      drawBerry(bx - 2.0, by + 1.2, 6.8, shine);
      drawBerry(bx + 2.0, by + 1.2, 6.6, !shine && Math.sin(ph - i) > 0);
      drawBerry(bx, by - 1.8, 7.2, shine);
    }

    // 5. Big red festive bow at front-bottom (+y = front) with gently swaying notched ribbon tails
    const swayL = Math.sin(ph) * 2.8;
    const swayR = Math.sin(ph - 0.5) * 2.8;
    const by0 = R + 0.5, bz0 = 6.2;
    for (const side of [-1, 1]) {
      const sway = side < 0 ? swayL : swayR;
      for (let j = 0; j <= 15; j += 0.5) {
        const u = j / 15;
        const tcx = side * (3.8 + u * 5.2) + sway * u;
        const tcy = by0 + 1.5 + j * 1.05;
        const tcz = bz0 - 1.2 - u * 4.5 + Math.sin(u * Math.PI) * 1.8;
        const hw = 3.2 + u * 1.5;
        for (let i = -hw; i <= hw; i += 0.5) {
          if (j > 11.2 && Math.abs(i) < (j - 11.2) * 1.15) continue;
          const [sx, sy, sz] = projW(tcx + i, tcy, tcz);
          let c = 7;
          if (i > hw * 0.45 || j < 2.2) c = 6;
          else if (i < -hw * 0.30) c = 8;
          dot(Math.round(sx), Math.round(sy), sz + 3.0, c);
          dot(Math.round(sx), Math.round(sy) + 1, sz + 2.4, 6);
        }
      }
    }
    // Plump 3D bow loops
    for (const side of [-1, 1]) {
      for (let dy = -6; dy <= 6; dy += 0.55) {
        for (let dx = 0; dx <= 14; dx += 0.55) {
          const u = dx / 14;
          const maxH = 6.2 * Math.sin(u * Math.PI * 0.85 + 0.15);
          if (Math.abs(dy) > maxH) continue;
          const puff = Math.sqrt(Math.max(0, 1 - (dy / Math.max(0.5, maxH)) ** 2)) * 3.8 * Math.sin(u * Math.PI);
          const [sx, sy, sz] = projW(side * (2.2 + dx), by0 - 0.5 + dy, bz0 + puff);
          let c = 7;
          if (Math.abs(dy) < 1.3 && dx > 3.5 && dx < 9.5) c = 6;
          else if (dy < -maxH * 0.35 || puff > 2.7) c = 8;
          else if (dy > maxH * 0.45) c = 6;
          dot(Math.round(sx), Math.round(sy), sz + 4.0, c);
        }
      }
    }
    // Plump center bow knot
    drawSphereW(0, by0 - 0.5, bz0 + 2.0, 4.0, (dx, dy) => dy < -1 ? 8 : (dx > 1.2 || dy > 1.2 ? 6 : 7));

    // 6. 1px dark warm charcoal-berry outline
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
return wreath_iso;
},
function(){
const dreamcatcher_iso = (() => {
  // ドリームキャッチャー　12fps・54コマ（アイソメトリック）
  const S = 80, N = 54, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#201622", // 1: dark plum-espresso outline
    "#623016", // 2: wood dark shadow
    "#a65e2a", // 3: wood mid
    "#e0984c", // 4: wood highlight
    "#acbccc", // 5: white thread shadow
    "#e8f0fa", // 6: white thread mid
    "#ffffff", // 7: crisp white glint
    "#12428a", // 8: feather deep royal blue
    "#2484e0", // 9: feather vivid blue
    "#5cc2fc", // 10: feather sky highlight
    "#b0e8ff", // 11: feather tip pale aqua
    "#ec9234", // 12: warm wooden bead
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

  // Slight 3/4 yaw so hoop reads clearly as a 3D cylindrical wooden ring
  const ox = 40, oy = 31;
  const yaw = -0.36;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  function proj(u, v, z) {
    const rx = u * cy + v * sy;
    const rz = -u * sy + v * cy;
    return [ox + rx, oy - z + rz * 0.14, rz + 40];
  }

  function line3D(u0, v0, z0, u1, v1, z1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(u1 - u0, v1 - v0, z1 - z0) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const [sx, sy0, sz] = proj(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, z0 + (z1 - z0) * f);
      dot(Math.round(sx), Math.round(sy0), sz, c);
    }
  }

  function drawBead(u, v, z, rad, cMain, cHi) {
    const [sx, sy0, sz] = proj(u, v, z);
    const r = Math.ceil(rad);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const depth = Math.sqrt(Math.max(0, rad * rad - d2));
        const c = (dx < -0.2 && dy < -0.2) ? cHi : ((dx > 0.6 && dy > 0.6) ? 1 : cMain);
        dot(Math.round(sx + dx), Math.round(sy0 + dy), sz + depth, c);
      }
    }
  }

  function drawFeather(u0, v0, z0, sway, len, wid) {
    const ca = Math.cos(sway), sa = Math.sin(sway);
    for (let i = 0; i <= len; i += 0.5) {
      const f = i / len;
      const env = Math.sin(Math.pow(f, 0.72) * Math.PI);
      const hw = wid * env;
      const notch = (Math.abs((i % 4.6) - 2.3) < 0.55 && f > 0.25 && f < 0.85) ? 0.72 : 1.0;
      const cu = u0 + sa * i;
      const cz = z0 - ca * i;
      const cv = v0 + Math.sin(f * Math.PI) * 1.4;
      for (let s = -hw * notch; s <= hw * notch; s += 0.5) {
        const [sx, sy0, sz] = proj(cu + s * ca, cv + s * 0.22, cz + s * sa);
        let c = 9;
        if (f > 0.75) c = s < 0 ? 11 : 10;
        else if (s < -hw * 0.25) c = 10;
        else if (s > hw * 0.35 || f < 0.14) c = 8;
        dot(Math.round(sx), Math.round(sy0), sz, c);
      }
      const [qx, qy, qz] = proj(cu, cv + 0.3, cz);
      dot(Math.round(qx), Math.round(qy), qz + 0.4, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const R = 14.5, tubeR = 2.4;

    // 1. Top small hanging cord loop
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const [sx, sy0, sz] = proj(Math.cos(a) * 3.0, 0, R + 5.8 + Math.sin(a) * 3.4);
      dot(Math.round(sx), Math.round(sy0), sz, Math.sin(a) > 0 ? 4 : 3);
    }

    // 2. Woven white 8-spoke geometric web inside wooden hoop
    const spokes = 8;
    const rings = [0.36, 0.68, 0.94];
    for (let r = 0; r < rings.length; r++) {
      const rad = R * rings[r];
      const off = r * (TAU / (spokes * 2));
      for (let i = 0; i < spokes; i++) {
        const a0 = (i / spokes) * TAU + off;
        const a1 = ((i + 1) / spokes) * TAU + off;
        line3D(Math.cos(a0) * rad, 0, Math.sin(a0) * rad, Math.cos(a1) * rad, 0, Math.sin(a1) * rad, r === 1 ? 7 : 6);
        if (r > 0) {
          const prevRad = R * rings[r - 1];
          const ap = a0 - TAU / (spokes * 2);
          line3D(Math.cos(ap) * prevRad, 0, Math.sin(ap) * prevRad, Math.cos(a0) * rad, 0, Math.sin(a0) * rad, 5);
        }
      }
    }
    drawBead(0, 0.8, 0, 2.5, 9, 11);

    // 3. Chunky 3D wooden torus ring wrapped with white twine bands
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 18; j++) {
        const b = (j / 18) * TAU;
        const rr = R + Math.cos(b) * tubeR;
        const v = Math.sin(b) * tubeR;
        const [sx, sy0, sz] = proj(ca * rr, v, sa * rr);
        let c = 3;
        if (Math.sin(b) > 0.3 && (sa > 0 || ca < 0)) c = 4;
        else if (Math.sin(b) < -0.3 || (ca > 0.4 && sa < -0.2)) c = 2;
        if (Math.abs((a * 4) % 1.57) < 0.16) c = 6;
        dot(Math.round(sx), Math.round(sy0), sz, c);
      }
    }

    // 4. Three hanging beaded cords with staggered swaying 3D blue feathers!
    const configs = [
      { au: -9.5, az: -11.5, cord: 5.5, flen: 13.0, fwid: 3.9, phase: 0.0 },
      { au: 0,    az: -15.0, cord: 6.5, flen: 15.0, fwid: 4.4, phase: -0.95 },
      { au: 9.5,  az: -11.5, cord: 5.5, flen: 13.0, fwid: 3.9, phase: -1.9 },
    ];
    for (const cfg of configs) {
      const sway = Math.sin(ph + cfg.phase) * 0.16;
      const tipU = cfg.au + Math.sin(sway) * cfg.cord;
      const tipZ = cfg.az - Math.cos(sway) * cfg.cord;
      line3D(cfg.au, 0, cfg.az, tipU, 0.5, tipZ, 5);
      drawBead(cfg.au + (tipU - cfg.au) * 0.35, 0.5, cfg.az + (tipZ - cfg.az) * 0.35, 2.2, 12, 4);
      drawBead(tipU, 0.8, tipZ, 2.4, 9, 11);
      drawFeather(tipU, 0.8, tipZ - 1.6, sway * 1.5, cfg.flen, cfg.fwid);
    }

    // 5. 1px dark plum-espresso outline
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
return dreamcatcher_iso;
},
function(){
const hangingmobile_iso = (() => {
  // 星と月のモビール　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#20182a", // 1: dark plum-indigo outline
    "#663616", // 2: wood dark shadow
    "#a8622a", // 3: wood mid
    "#e0984a", // 4: wood highlight
    "#a8660c", // 5: gold/yellow deep shadow
    "#eaae18", // 6: gold mid
    "#ffde42", // 7: bright yellow
    "#fff89c", // 8: pale yellow highlight
    "#ffffff", // 9: pure white sparkle
    "#889ab8", // 10: hanging string slate
    "#d6e4f6", // 11: hanging string bright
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

  // 2:1 iso projection anchored at center
  const ox = 40, oy = 32;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.1];
  }

  function line3D(u0, v0, z0, u1, v1, z1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(u1 - u0, v1 - v0, z1 - z0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, z0 + (z1 - z0) * f);
      dot(Math.round(sx), Math.round(sy), sz, c);
    }
  }

  function drawStar3D(cu, cv, cz, rOut, rIn, spin, twinkle) {
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const seg = TAU / 5;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    for (let lt = -1.6; lt <= 1.6; lt += 0.8) {
      for (let dz = -Math.ceil(rOut); dz <= Math.ceil(rOut); dz += 0.55) {
        for (let dx = -Math.ceil(rOut); dx <= Math.ceil(rOut); dx += 0.55) {
          const py = -dz;
          const a = Math.atan2(py, dx) + Math.PI / 2;
          let t = ((a % seg) + seg) % seg;
          if (t > seg / 2) t = seg - t;
          const d = Math.hypot(dx, py);
          if ((Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) >= 0) continue;
          const [sx, sy, sz] = proj(cu + dx * cs + lt * ss, cv - dx * ss + lt * cs, cz + dz);
          let c = 7;
          if (lt < 0.8 && lt > -0.8) c = 5;
          else if (twinkle) c = 9;
          else if (dz < -rOut * 0.2 || dx > rOut * 0.28) c = 5;
          else if (dx < -rOut * 0.12 && dz > -rOut * 0.05) c = 8;
          else if (dz < 0) c = 6;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }
  }

  function drawMoon3D(cu, cv, cz, R, spin, twinkle) {
    const cs = Math.cos(spin), ss = Math.sin(spin);
    for (let lt = -1.8; lt <= 1.8; lt += 0.9) {
      for (let dz = -Math.ceil(R); dz <= Math.ceil(R); dz += 0.55) {
        for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx += 0.55) {
          const py = -dz;
          const dOut = Math.hypot(dx, py);
          const dIn = Math.hypot(dx - R * 0.44, py + R * 0.10);
          if (dOut > R || dIn < R * 0.78) continue;
          const [sx, sy, sz] = proj(cu + dx * cs + lt * ss, cv - dx * ss + lt * cs, cz + dz);
          let c = 7;
          if (lt < 0.9 && lt > -0.9) c = 5;
          else if (twinkle && dx < -R * 0.2) c = 9;
          else if (py > R * 0.42 || dOut > R - 1.1) c = 5;
          else if (dIn < R * 0.90) c = 6;
          else if (dx < -R * 0.25 && py < 2) c = 8;
          dot(Math.round(sx), Math.round(sy), sz, c);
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

    // 1. Top suspension wooden loop & vertical cord
    const pivZ = 14.0;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      const [sx, sy, sz] = proj(Math.cos(a) * 2.3, 0, pivZ + 10.0 + Math.sin(a) * 2.3);
      dot(Math.round(sx), Math.round(sy), sz, 4);
    }
    line3D(0, 0, pivZ + 7.6, 0, 0, pivZ + 1.5, 10);

    // 2. Slender wooden crossbar angled along iso axis, gently tilting!
    const tilt = Math.sin(ph) * 0.13;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const barHalf = 24.0;
    for (let s = -barHalf; s <= barHalf; s += 0.5) {
      const bu = s * ct * 0.95;
      const bv = -s * 0.28;
      const bz = pivZ - s * st;
      for (let dz = -1.2; dz <= 1.2; dz += 0.6) {
        const [sx, sy, sz] = proj(bu, bv, bz + dz);
        dot(Math.round(sx), Math.round(sy), sz, dz > 0.4 ? 4 : (dz < -0.4 ? 2 : 3));
      }
    }
    // Rounded wood end caps + center gold hanger collar
    for (const side of [-1, 1]) {
      const eu = side * barHalf * ct * 0.95;
      const ev = -side * barHalf * 0.28;
      const ez = pivZ - side * barHalf * st;
      const [sx, sy, sz] = proj(eu, ev, ez);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 0.5, dy < 0 ? 4 : 2);
        }
      }
    }
    const [cx0, cy0, cz0] = proj(0, 0, pivZ);
    dot(Math.round(cx0), Math.round(cy0) - 2, cz0 + 2, 7);
    dot(Math.round(cx0), Math.round(cy0) - 1, cz0 + 2, 6);
    dot(Math.round(cx0), Math.round(cy0) + 1, cz0 + 2, 5);

    // 3. Hanging cords to 1 crescent moon + 3 small stars (rotating in 3D!)
    const pos = [
      { s: -19.5, cord: 17.5, kind: "moon", r: 9.8, phase: 0.0 },
      { s: -5.5,  cord: 29.0, kind: "star", r: 6.4, phase: 1.0 },
      { s: 8.5,   cord: 15.5, kind: "star", r: 5.9, phase: 2.2 },
      { s: 20.5,  cord: 24.5, kind: "star", r: 6.8, phase: 3.4 },
    ];
    for (const p of pos) {
      const au = p.s * ct * 0.95;
      const av = -p.s * 0.28;
      const az = pivZ - p.s * st - 1.5;
      const swayU = Math.sin(ph - p.phase * 0.4) * 1.4;
      const bu = au + swayU;
      const bz = az - p.cord;
      line3D(au, av, az, bu, av, bz, 10);

      const spin = Math.sin(ph + p.phase) * 0.50;
      const twinkle = Math.sin(ph * 2 + p.phase) > 0.72;
      if (p.kind === "moon") {
        drawMoon3D(bu, av, bz - 8.2, p.r, spin, twinkle);
      } else {
        drawStar3D(bu, av, bz - p.r * 0.65, p.r, p.r * 0.44, spin, twinkle);
      }
      if (twinkle) {
        const [sx, sy] = proj(bu + (p.kind === "moon" ? 8 : 5), av, bz + 2);
        const ix = Math.round(sx), iy = Math.round(sy);
        dot(ix, iy, 95, 9);
        dot(ix - 1, iy, 95, 8); dot(ix + 1, iy, 95, 8);
        dot(ix, iy - 1, 95, 8); dot(ix, iy + 1, 95, 8);
      }
    }

    // 4. 1px dark plum-indigo outline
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
return hangingmobile_iso;
},
function(){
const incenseholder_iso = (() => {
  // お香立て　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181e26", // 1: dark cool charcoal outline
    "#224e4c", // 2: celadon deep jade shadow
    "#489286", // 3: celadon mid glazed green-blue
    "#88ccbc", // 4: celadon pale highlight
    "#d4f2e8", // 5: celadon glossy rim
    "#583420", // 6: incense stick dark brown
    "#925c36", // 7: incense stick mid
    "#ba2a1c", // 8: ember deep red
    "#ff6c22", // 9: ember bright orange
    "#ffd456", // 10: ember core yellow
    "#b0c2d6", // 11: ash / smoke cool blue-gray shadow
    "#e8f0fa", // 12: smoke pale silver-white
    "#ffffff", // 13: pure white smoke crest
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

  // 2:1 iso plane anchored low-center so tray stretches diagonally & smoke rises high
  const ox = 40, oy = 59;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.90, oy + (u + v) * 0.45 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 1. Elongated curved celadon boat-shaped ceramic tray running along u in [-25, 25]
    for (let u = -25.0; u <= 25.0; u += 0.5) {
      const nu = u / 25.0; // -1 front-left tip -> +1 raised back-right holder end
      const halfW = 8.4 * Math.sqrt(Math.max(0.08, 1 - nu * nu * 0.86));
      const lift = Math.pow(nu * 1.0, 2) * 4.4 + (nu > 0 ? nu * 1.4 : 0);
      const footBase = lift * 0.20;
      for (let v = -halfW; v <= halfW; v += 0.45) {
        const nv = v / Math.max(1, halfW);
        const bowlRimZ = 6.2 + lift;
        const innerDepth = (1 - nv * nv) * 2.8 * (1 - Math.abs(nu) * 0.45);
        const topZ = bowlRimZ - (Math.abs(nv) < 0.72 ? innerDepth : 0);
        const botZ = footBase + (Math.abs(nv) > 0.85 ? (Math.abs(nv) - 0.85) * 2.5 : 0);

        // Draw outer rim wall & foot thickness
        for (let z = botZ; z <= bowlRimZ; z += 0.65) {
          if (Math.abs(nv) < 0.85 && z < topZ - 0.2) continue;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 3;
          if (z < botZ + 1.3) c = 2;
          else if (z > bowlRimZ - 1.1) c = (nv < 0.2 || nu < 0.5) ? 5 : 4;
          else if (nv > 0.5) c = 4;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
        // Top concave glazed dish surface
        const [sx, sy, sz] = proj(u, v, topZ);
        let c = 3;
        if (Math.abs(nv) > 0.74) c = nv < 0 ? 5 : 4;
        else if (Math.abs(nv) < 0.35 && Math.abs(nu) < 0.72) c = 2;
        else c = nv < 0 ? 4 : 3;
        if (nu > -0.65 && nu < -0.15 && nv > 0.72 && nv < 0.90) c = 13; // glossy rim glint
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }

    // Soft mound of pale ash resting in the middle-front trough
    for (let u = -12.0; u <= 0.0; u += 0.5) {
      for (let v = -3.8; v <= 3.8; v += 0.5) {
        const d = Math.hypot((u + 6.0) / 6.0, v / 3.8);
        if (d > 1.0) continue;
        const az = 4.3 + (1 - d * d) * 3.0;
        const [sx, sy, sz] = proj(u, v, az);
        dot(Math.round(sx), Math.round(sy), sz + 0.4, d < 0.45 ? 12 : 11);
      }
    }

    // 2. Raised round celadon holder boss at back-right end (u=17, v=0)
    const bu = 17.0, bv = 0.0, bz = 9.8;
    for (let z = bz - 1.0; z <= bz + 3.2; z += 0.55) {
      const s = (z - (bz - 1.0)) / 4.2;
      const r = 5.4 * Math.sqrt(Math.max(0.25, 1 - s * s * 0.55));
      for (let v = -r; v <= r; v += 0.5) {
        for (let u = -r; u <= r; u += 0.5) {
          if (u * u + v * v > r * r) continue;
          const [sx, sy, sz] = proj(bu + u, bv + v, z);
          const c = z > bz + 2.1 ? 5 : (u < 0 && v > 0 ? 4 : (u > 1.5 ? 2 : 3));
          dot(Math.round(sx), Math.round(sy), sz + 0.5, c);
        }
      }
    }

    // 3. Short incense stick planted diagonally upward-left in 3D space
    const s0 = [bu - 1.2, bv + 0.3, bz + 2.8];
    const s1 = [-10.0, 2.0, 25.0];
    for (let i = 0; i <= 50; i++) {
      const f = i / 50;
      const pu = s0[0] + (s1[0] - s0[0]) * f;
      const pv = s0[1] + (s1[1] - s0[1]) * f;
      const pz = s0[2] + (s1[2] - s0[2]) * f;
      const [sx, sy, sz] = proj(pu, pv, pz);
      const isAsh = f > 0.85;
      dot(Math.round(sx), Math.round(sy) - 1, sz + 1.0, isAsh ? 11 : 7);
      dot(Math.round(sx), Math.round(sy), sz + 1.0, isAsh ? 11 : 6);
    }
    const [hx, hy, hz] = proj(s0[0], s0[1], s0[2]);
    dot(Math.round(hx), Math.round(hy), hz + 1.5, 1);

    // 4. Breathing glowing red/orange/yellow ember tip
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const [ex, ey, ez] = proj(s1[0], s1[1], s1[2]);
    const eRad = pulse > 0.55 ? 2.4 : 1.9;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > eRad) continue;
        const c = d < 0.95 ? (pulse > 0.4 ? 10 : 9) : (d < 1.65 ? 9 : 8);
        dot(Math.round(ex + dx), Math.round(ey + dy), ez + 2.0, c);
      }
    }

    // 5. Graceful curling 3D white smoke wisps rising upward & dissipating cleanly
    for (let i = 0; i < 36; i++) {
      const f = i / 35;
      const pz = s1[2] + 3.0 + f * 30.0;
      const curlU = Math.sin(f * 6.8 - ph * 2.0) * (1.5 + f * 7.2) + f * 5.2;
      const curlV = Math.cos(f * 5.0 - ph * 2.0) * (0.8 + f * 2.5);
      if (f > 0.72 && Math.sin(i * 1.9 + ph * 2.0) > 0.22) continue;
      const rad = f < 0.25 ? 1.3 : (f < 0.72 ? 2.2 + Math.sin(f * 8) * 0.5 : 1.3);
      const [sx, sy, sz] = proj(s1[0] + curlU, s1[1] + curlV, pz);
      const r = Math.ceil(rad);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            dot(Math.round(sx + dx), Math.round(sy + dy), sz + 3.0, (dx + dy > 0.6) ? 11 : (f < 0.5 ? 13 : 12));
          }
        }
      }
    }

    // 6. 1px dark cool charcoal outline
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
return incenseholder_iso;
},
function(){
const suncatcher_iso = (() => {
  // サンキャッチャー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181a30", // 1: dark indigo-slate outline
    "#4c5e80", // 2: silver chain dark
    "#9ab0ce", // 3: silver chain mid
    "#e0ecfa", // 4: silver highlight
    "#6692ca", // 5: crystal deep ice shadow
    "#9ed6fa", // 6: crystal mid cyan
    "#d8f4ff", // 7: crystal bright ice
    "#ffffff", // 8: pure white sparkle / facet
    "#ff86c2", // 9: prism rainbow pink
    "#ffe058", // 10: prism rainbow gold
    "#62eece", // 11: prism rainbow mint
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

  const ox = 40, oy = 42;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.90, oy + (u + v) * 0.45 - z, u + v + z * 0.1];
  }

  function drawFacetBead(cu, cv, cz, R, tint) {
    const [sx, sy, sz] = proj(cu, cv, cz);
    const ri = Math.ceil(R);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        const depth = Math.sqrt(Math.max(0, R * R - d2));
        let c = 6;
        if (dx < -0.6 && dy < -0.6) c = 8;
        else if (dx + dy > 2.0) c = 5;
        else if (tint && dx > 0.3 && dy < 1.2) c = tint;
        else if (dx < 1.0 && dy < 1.0) c = 7;
        dot(Math.round(sx + dx), Math.round(sy + dy), sz + depth, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pivZ = 31.0;
    const swing = Math.sin(ph) * 0.13;
    const su = Math.sin(swing), szDir = Math.cos(swing);
    const spin = ph; // smooth continuous rotation of the faceted crystal prism!

    // 1. Top silver jump ring (angled slightly in 3/4 iso)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const [sx, sy, sz] = proj(Math.cos(a) * 3.0, Math.sin(a) * 1.2, pivZ + Math.sin(a) * 3.0);
      dot(Math.round(sx), Math.round(sy), sz, Math.sin(a) > 0 ? 4 : 3);
      dot(Math.round(sx) + (Math.cos(a) > 0 ? 1 : -1), Math.round(sy), sz, 2);
    }

    // 2. Fine articulated 3D silver chain links descending continuously
    for (let d = 2.8; d <= 33.5; d += 1.4) {
      const lu = su * d;
      const lz = pivZ - szDir * d;
      const alt = (Math.floor(d / 2.2) % 2) === 0;
      const [sx, sy, sz] = proj(lu, 0, lz);
      dot(Math.round(sx), Math.round(sy), sz, alt ? 4 : 3);
      if (alt) {
        dot(Math.round(sx - 1), Math.round(sy), sz, 3);
        dot(Math.round(sx + 1), Math.round(sy), sz, 2);
      }
    }

    // Two round crystal beads along chain
    drawFacetBead(su * 16.0, 0, pivZ - szDir * 16.0, 4.1, 10);
    drawFacetBead(su * 25.5, 0, pivZ - szDir * 25.5, 4.9, 9);

    // Silver bail cap sitting above the teardrop crystal
    const capU = su * 33.0, capZ = pivZ - szDir * 33.0;
    for (let r = 0; r <= 3.0; r += 0.6) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const [sx, sy, sz] = proj(capU + Math.cos(a) * r, Math.sin(a) * r, capZ + (3.0 - r) * 0.6);
        dot(Math.round(sx), Math.round(sy), sz + 1.0, Math.cos(a) < 0 ? 4 : 2);
      }
    }

    // 3. True 3D rotating octagonal faceted teardrop crystal prism!
    const dropU = su * 47.0;
    const dropZ = pivZ - szDir * 47.0;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const sides = 8;
    const glintShift = Math.sin(ph * 2.0);
    for (let h = -14.5; h <= 14.5; h += 0.45) {
      const f = (14.5 - h) / 29.0; // 0 = sharp top point -> 1 = rounded bottom
      const rad = f < 0.62 ? (f / 0.62) * 12.2 : Math.cos(((f - 0.62) / 0.38) * Math.PI * 0.48) * 12.2;
      const segs = Math.max(12, Math.ceil(rad * 6.5));
      for (let k = 0; k < segs; k++) {
        const rawA = (k / segs) * TAU;
        // Snap radius slightly to octagonal flat crystal facet plane
        const sec = Math.floor(rawA / (TAU / sides));
        const localA = rawA - (sec + 0.5) * (TAU / sides);
        const facetR = rad * Math.cos(Math.PI / sides) / Math.max(0.75, Math.cos(localA));
        const a = rawA + spin;
        const lx = Math.cos(a) * facetR;
        const ly = Math.sin(a) * facetR;

        // Apply slight pendulum tilt
        const u = dropU + lx * ca + h * sa;
        const v = ly;
        const z = dropZ - lx * sa + h * ca;
        const [sx, sy, sz] = proj(u, v, z);

        // Flat facet normal coloring + prismatic rainbow flashes as crystal rotates!
        const facAng = (sec + 0.5) * (TAU / sides) + spin;
        const fnX = Math.cos(facAng), fnY = Math.sin(facAng);
        const lit = -fnX * 0.55 + fnY * 0.72 + (h > 2 ? 0.35 : -0.25);
        let c = 6;
        if (Math.abs(localA) > (Math.PI / sides) * 0.80) c = 8; // crisp facet ridge line!
        else if (Math.abs(h + 2.5) < 0.65) c = 8; // horizontal crown ridge line
        else if (lit > 0.68) c = 8;
        else if (lit > 0.25) c = 7;
        else if (lit < -0.35) c = 5;

        // Prismatic rainbow dispersion tint inside specific rotating facets
        if (Math.abs(localA) < 0.26 && h > -7 && h < 7) {
          const modSec = sec % 3;
          if (modSec === 0 && glintShift > -0.1) c = 9;
          else if (modSec === 1 && lit > 0.05) c = 10;
          else if (modSec === 2 && glintShift < 0.2) c = 11;
        }
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 4. Two rainbow light motes popping cleanly outward & fading
    const motes = [
      { start: 0,  dirU: -1, dirZ: 0.35, color: 9,  sub: 10 },
      { start: 24, dirU:  1, dirZ: 0.25, color: 11, sub: 8 },
    ];
    for (const m of motes) {
      const local = (t - m.start + N) % N;
      if (local < 22) {
        const f = local / 22;
        const dist = 13.0 + f * 12.0;
        const [sx, sy] = proj(dropU + m.dirU * dist, 1.5, dropZ + m.dirZ * dist + Math.sin(f * Math.PI) * 4.0);
        const mx = Math.round(sx), my = Math.round(sy);
        dot(mx, my, 95, 8);
        if (f > 0.12 && f < 0.78) {
          dot(mx - 1, my, 95, m.color);
          dot(mx + 1, my, 95, m.color);
          dot(mx, my - 1, 95, m.sub);
          dot(mx, my + 1, 95, m.sub);
        }
      }
    }

    // Secondary crisp sparkle glint on crystal edge
    if (Math.sin(ph) > 0.45) {
      const [sx, sy] = proj(dropU - 12, 2, dropZ - 1);
      const ix = Math.round(sx), iy = Math.round(sy);
      dot(ix, iy, 95, 8);
      dot(ix - 1, iy, 95, 7); dot(ix + 1, iy, 95, 7);
    }

    // 5. 1px dark indigo-slate outline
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
return suncatcher_iso;
}
]);
