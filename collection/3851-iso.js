window.pixelBatch("3851-iso",[
function(){
const pothos_vine_iso = (() => {
  // ポトス (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff26141f, // 1 outline (#1f1426)
    0xffae968a, // 2 pot shadow cool gray (#8a96ae)
    0xffdac6ba, // 3 pot mid (#bac6da)
    0xfff6eee8, // 4 pot light cream-white (#e8eef6)
    0xffffffff, // 5 pure white highlight
    0xff2a3452, // 6 soil dark (#52342a)
    0xff384e76, // 7 soil mid (#764e38)
    0xff305216, // 8 deep vine/leaf shadow (#165230)
    0xff3e8426, // 9 leaf dark green (#26843e)
    0xff4cb244, // 10 leaf vivid green (#44b24c)
    0xff58d67a, // 11 leaf bright lime (#7ad658)
    0xff58e4d6, // 12 yellow variegation mid (#d6e458)
    0xff8ef6f8, // 13 bright yellow variegation (#f8f68e)
    0xffcefeff, // 14 leaf glossy highlight (#fffece)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawIsoPot() {
    const cx = 41, topY = 18, botY = 44, topRx = 16.5, botRx = 11.2, asp = 0.48;
    // Lower tapered ceramic body (bright left, mid center, cool shadow right)
    layer.fill(0);
    for (let y = topY + 3; y <= botY; y++) {
      const f = (y - topY - 3) / (botY - topY - 3);
      const rx = topRx - 1.2 + (botRx - (topRx - 1.2)) * f;
      const ry = rx * asp;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const arcBot = y + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (arcBot > botY + botRx * asp + 0.5) continue;
        let c = 4;
        if (u > 0.35 || f > 0.85) c = 2;
        else if (u > -0.1 || f > 0.65) c = 3;
        else if (u < -0.35 && u > -0.78 && f > 0.15 && f < 0.72) c = 5;
        if (y <= topY + 6) c = u > 0.25 ? 2 : 3;
        px(layer, x, y, c);
      }
    }
    // Rounded isometric bottom cap of pot
    const by = botY, bry = botRx * asp;
    for (let dy = 0; dy <= Math.ceil(bry); dy++) {
      const v = dy / bry;
      const span = botRx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const u = (x - cx) / botRx;
        px(layer, x, by + dy, u > 0.25 ? 2 : u > -0.25 ? 3 : 4);
      }
    }
    // Thick rounded isometric rim collar (complete front arc over body)
    const rRx = topRx + 1.4, rRy = rRx * asp;
    for (let y = topY; y <= topY + 4; y++) {
      for (let a = 0; a <= Math.PI * 2; a += 0.03) {
        const s = Math.sin(a);
        if (y > topY && s < 0) continue;
        const cA = Math.cos(a);
        const x = Math.round(cx + cA * rRx);
        const yy = Math.round(y + s * rRy);
        let c = 4;
        if (y >= topY + 3 || cA > 0.42) c = 2;
        else if (y === topY + 2 || cA > 0.05) c = 3;
        else if (y <= topY + 1 && cA < -0.15) c = 5;
        px(layer, x, yy, c);
      }
    }
    // Recessed oval opening + soil mound
    const sRx = topRx - 1.6, sRy = sRx * asp;
    for (let dy = -Math.ceil(sRy); dy <= Math.ceil(sRy); dy++) {
      for (let x = Math.ceil(cx - sRx); x <= Math.floor(cx + sRx); x++) {
        const u = (x - cx) / sRx, v = dy / sRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        if (rr > 0.80) px(layer, x, topY + dy, v < 0 ? 3 : 5);
        else px(layer, x, topY + dy, ((x + dy) & 3) === 0 || (v < -0.25 && u < 0.1) ? 7 : 6);
      }
    }
    stampLayer();
  }

  function drawVine(pts) {
    layer.fill(0);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const x = Math.round(x0 + (x1 - x0) * f);
        const y = Math.round(y0 + (y1 - y0) * f);
        px(layer, x, y, 9);
        px(layer, x + 1, y + 1, 8);
      }
    }
    stampLayer();
  }

  function drawHeartLeaf(cx, cy, size, ang, squash, pat, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(size * 1.45) + 2;
    layer.fill(0);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const sy = dy / squash;
        const u = (dx * ca + sy * sa) / size;
        const v = (-dx * sa + sy * ca) / size;
        const t = u + 0.35;
        if (t < 0 || t > 1.42) continue;
        if (t < 0.42) {
          const av = Math.abs(v);
          const q = (av - 0.32) / 0.36;
          if (q * q + ((t - 0.30) / 0.30) ** 2 > 1.0) continue;
          if (av < 0.08 && t < 0.16) continue;
        } else {
          const s = (t - 0.42) / 1.0;
          const halfW = 0.68 * Math.pow(1 - s, 0.78);
          if (Math.abs(v) > halfW) continue;
        }
        let c = 10;
        if (u > 0.62 || v > 0.30) c = 9;
        if (dy > size * 0.30 || dx > size * 0.32) c = c === 9 ? 8 : 9;
        if (dx < -size * 0.10 && dy < -size * 0.06) c = 11;
        if (Math.abs(v) < 0.08 && t > 0.22 && t < 1.15) c = t < 0.7 ? 11 : 9;
        const patch = Math.sin(u * 4.5 + pat * 1.7) * Math.cos(v * 5.2 - pat * 2.1);
        if (patch > 0.36 && t > 0.25 && t < 1.25) c = 12;
        if (patch > 0.62 && v < 0.25) c = 13;
        if (sheen && Math.abs((u - 0.2) + v * 0.7) < 0.17 && t > 0.22 && t < 0.96) c = 14;
        else if (u < 0.26 && v < -0.15 && v > -0.45 && t > 0.2) c = 14;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 2.4;
    const swR = Math.sin(ph - 0.7) * 2.4;
    const swC = Math.sin(ph + 0.5) * 1.3;
    const sheenIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    // Back arching crown leaves peeking behind rim
    drawHeartLeaf(32 + swC * 0.35, 13, 7.6, -2.08 + swC * 0.04, 0.74, 1, sheenIdx === 1);
    drawHeartLeaf(50 + swC * 0.35, 13, 7.6, -1.04 + swC * 0.04, 0.74, 2, sheenIdx === 2);

    // Back-side left & right trailing vines
    drawVine([[28, 22], [19 + swL * 0.2, 29], [14 + swL * 0.5, 41], [15 + swL * 0.85, 53], [20 + swL, 64]]);
    drawVine([[54, 22], [63 + swR * 0.2, 30], [67 + swR * 0.5, 42], [65 + swR * 0.85, 55], [58 + swR, 66]]);

    // Sculpted 2:1 isometric white ceramic pot
    drawIsoPot();

    // Front draping center-left & center-right vines
    drawVine([[36, 24], [32 + swC * 0.4, 34], [31 + swC * 0.75, 46], [33 + swC, 58]]);
    drawVine([[48, 23], [51 + swR * 0.35, 34], [50 + swR * 0.65, 45]]);

    // Left trailing heart leaves (perspective angled!)
    drawHeartLeaf(20 + swL * 0.25, 29, 8.2, 2.38 + swL * 0.05, 0.82, 3, sheenIdx === 3);
    drawHeartLeaf(15 + swL * 0.6, 42, 8.4, 1.98 + swL * 0.06, 0.86, 4, sheenIdx === 4);
    drawHeartLeaf(18 + swL * 0.9, 55, 7.8, 1.48 + swL * 0.07, 0.88, 5, false);
    drawHeartLeaf(23 + swL * 1.1, 66, 7.2, 1.15 + swL * 0.08, 0.85, 6, sheenIdx === 5);

    // Right trailing heart leaves
    drawHeartLeaf(62 + swR * 0.25, 30, 8.2, 0.74 + swR * 0.05, 0.82, 7, sheenIdx === 2);
    drawHeartLeaf(66 + swR * 0.6, 43, 8.4, 1.15 + swR * 0.06, 0.86, 8, sheenIdx === 6);
    drawHeartLeaf(63 + swR * 0.9, 56, 7.8, 1.66 + swR * 0.07, 0.88, 9, false);
    drawHeartLeaf(56 + swR * 1.1, 67, 7.2, 1.98 + swR * 0.08, 0.85, 10, sheenIdx === 7);

    // Overflowing upper canopy leaves sitting in oblique iso depth on soil
    drawHeartLeaf(31 + swC * 0.3, 21, 8.0, 2.15 + swC * 0.04, 0.70, 11, false);
    drawHeartLeaf(51 + swC * 0.3, 21, 8.0, 0.98 + swC * 0.04, 0.70, 12, false);
    drawHeartLeaf(41 + swC * 0.2, 14, 8.8, -1.57 + swC * 0.03, 0.70, 13, sheenIdx === 0);
    drawHeartLeaf(42 + swC * 0.45, 33, 7.8, 1.60 + swC * 0.05, 0.86, 14, sheenIdx === 4);
    drawHeartLeaf(33 + swC * 0.85, 49, 7.4, 1.72 + swC * 0.06, 0.88, 15, false);
    drawHeartLeaf(35 + swC, 61, 6.8, 1.44 + swC * 0.07, 0.86, 1, sheenIdx === 5);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pothos_vine_iso;
},
function(){
const fiddle_leaf_fig_iso = (() => {
  // ウンベラータ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff22141c, // 1 outline (#1c1422)
    0xff2e4468, // 2 trunk shadow (#68442e)
    0xff466a98, // 3 trunk mid (#986a46)
    0xff6894c2, // 4 trunk light (#c29468)
    0xff90bce0, // 5 trunk highlight (#e0bc90)
    0xff345c20, // 6 leaf deep shade (#205c34)
    0xff48943c, // 7 leaf mid green (#3c9448)
    0xff5ec46c, // 8 leaf light spring green (#6cc45e)
    0xff76e4a4, // 9 leaf bright lime (#a4e476)
    0xffb2fade, // 10 pale vein sheen glow (#defab2)
    0xffe4fff8, // 11 peak sheen highlight (#f8ffe4)
    0xff3c7a2e, // 12 vein dark accent (#2e7a3c)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawTrunkAndRoots() {
    layer.fill(0);
    // 2:1 iso radiating surface root toes (no pot)
    const roots = [
      [[40, 66], [30, 71]],
      [[40, 66], [51, 70]],
      [[40, 66], [37, 73]],
      [[40, 66], [46, 62]],
    ];
    for (const [p0, p1] of roots) {
      for (let k = 0; k <= 14; k++) {
        const f = k / 14;
        const x = p0[0] + (p1[0] - p0[0]) * f;
        const y = p0[1] + (p1[1] - p0[1]) * f;
        const r = 2.6 - f * 1.4;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            px(layer, Math.round(x + dx), Math.round(y + dy), dy > 0 || dx > 0.8 ? 2 : dy < -0.5 ? 4 : 3);
          }
        }
      }
    }
    // Slender gracefully S-curved 3D trunk
    for (let y = 28; y <= 67; y++) {
      const t = (67 - y) / 39;
      const cx = 39 + Math.sin(t * Math.PI * 1.25 - 0.5) * 5.6;
      const r = y > 62 ? 3.2 + (y - 62) * 0.42 : (2.7 - t * 0.75);
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const nx = dx / Math.max(0.5, r);
        let c = nx > 0.35 ? 2 : nx < -0.25 ? 4 : 3;
        if (nx < -0.55 && y % 3 === 0) c = 5;
        px(layer, Math.round(cx + dx), y, c);
      }
    }
    // Angled 3D branches spreading into oblique crown depth
    const branches = [
      [[38, 49], [28, 43], [21, 39]],
      [[42, 42], [52, 36], [58, 33]],
      [[41, 32], [33, 24]],
      [[43, 33], [51, 25]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        for (let k = 0; k <= 16; k++) {
          const f = k / 16;
          const x = Math.round(x0 + (x1 - x0) * f);
          const y = Math.round(y0 + (y1 - y0) * f);
          px(layer, x, y, 4);
          px(layer, x, y + 1, 3);
          px(layer, x + 1, y + 1, 2);
        }
      }
    }
    stampLayer();
  }

  function drawIsoHeartLeaf(cx, cy, size, ang, squash, sheenPos) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(size * 1.5) + 2;
    layer.fill(0);
    // Pass 1: thin thick edge lip underneath for crisp 3D leaf slab feel
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / squash;
          const u = (dx * ca + sy * sa) / size;
          const v = (-dx * sa + sy * ca) / size;
          const t = u + 0.44;
          if (t < 0 || t > 1.38) continue;
          if (t < 0.48) {
            const av = Math.abs(v);
            const q = (av - 0.38) / 0.44;
            if (q * q + ((t - 0.38) / 0.38) ** 2 > 1.0) continue;
            if (av < 0.08 && t < 0.16) continue;
          } else {
            const s = (t - 0.48) / 0.9;
            const halfW = 0.82 * Math.pow(1 - s, 0.72);
            if (Math.abs(v) > halfW) continue;
          }
          let c;
          if (pass === 1) {
            c = 6;
          } else {
            c = 8;
            if (dy > size * 0.25 || dx > size * 0.28) c = 7;
            if (dy > size * 0.56 || (u > 0.72 && v > 0.15)) c = 6;
            if (dx < -size * 0.15 && dy < -size * 0.10) c = 9;
            const mainVein = Math.abs(v) < 0.075 && t > 0.18 && t < 1.2;
            const sideVein = t > 0.3 && t < 1.05 && Math.abs(Math.abs(v) - ((t - 0.24) % 0.28) * 1.8) < 0.06;
            if (mainVein || sideVein) {
              const dS = Math.abs((t / 1.3) - sheenPos);
              if (sheenPos >= 0 && sheenPos <= 1.2 && dS < 0.18) c = 11;
              else if (sheenPos >= 0 && sheenPos <= 1.2 && dS < 0.32) c = 10;
              else c = mainVein ? 9 : 12;
            } else if (sheenPos >= 0 && sheenPos <= 1.2 && Math.abs((t / 1.3) - sheenPos) < 0.09 && v < 0.12) {
              c = 10;
            }
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy1 = Math.round(Math.sin(ph) * 1.4);
    const dy2 = Math.round(Math.sin(ph - 1.1) * 1.4);
    const dy3 = Math.round(Math.sin(ph + 1.1) * 1.4);
    const sheenWave = ((t / N) * 1.8) - 0.3;
    grid.fill(0);

    // Back canopy leaves tilted obliquely in 2:1 iso perspective
    drawIsoHeartLeaf(28, 22 + dy2, 12.2, -2.22, 0.70, sheenWave - 0.22);
    drawIsoHeartLeaf(53, 21 + dy3, 11.8, -0.76, 0.70, sheenWave - 0.06);
    drawIsoHeartLeaf(40, 16 + dy1, 12.4, -1.52, 0.68, sheenWave);

    drawTrunkAndRoots();

    // Front broad sculptural heart leaves
    drawIsoHeartLeaf(21, 38 + dy1, 11.2, 2.72, 0.72, sheenWave - 0.28);
    drawIsoHeartLeaf(59, 34 + dy2, 11.4, 0.30, 0.72, sheenWave + 0.06);
    drawIsoHeartLeaf(34, 33 + dy3, 10.6, 1.98, 0.74, sheenWave - 0.14);
    drawIsoHeartLeaf(48, 43 + dy1, 10.2, 0.74, 0.74, sheenWave + 0.14);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fiddle_leaf_fig_iso;
},
function(){
const pachira_tree_iso = (() => {
  // パキラ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff22141e, // 1 outline (#1e1422)
    0xff263a62, // 2 trunk deep shadow (#623a26)
    0xff3c6092, // 3 trunk mid warm brown (#92603c)
    0xff588ac2, // 4 trunk light tan (#c28a58)
    0xff82b6e2, // 5 trunk highlight (#e2b682)
    0xff2a5216, // 6 leaf deep shade (#16522a)
    0xff3a862a, // 7 leaf dark green (#2a863a)
    0xff4cb64c, // 8 leaf vivid mid (#4cb64c)
    0xff62da86, // 9 leaf light green (#86da62)
    0xff94f8ce, // 10 glossy specular highlight (#cef894)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawBraidedTrunk() {
    const cx0 = 40;
    // 3D isometric flared root feet grounding the braid
    layer.fill(0);
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.55;
      const rx = cx0 + Math.cos(a) * 8.2;
      const ry = 67 + Math.sin(a) * 4.0;
      for (let k = 0; k <= 10; k++) {
        const f = k / 10;
        const x = cx0 + (rx - cx0) * f;
        const y = 64 + (ry - 64) * f;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy > 5.0) continue;
            px(layer, Math.round(x + dx), Math.round(y + dy), dx > 0.6 || dy > 0.6 ? 2 : dx < -0.5 ? 4 : 3);
          }
        }
      }
    }
    stampLayer();

    // True 3D helical braided 3 strands projected with 2:1 iso depth
    for (let h = 0; h <= 34; h++) {
      const t = h / 34;
      const baseY = 66 - h;
      const amp = 5.4 - t * 1.6;
      const freq = Math.PI * 3.1;
      const strands = [0, 1, 2].map(idx => {
        const a = t * freq + idx * (Math.PI * 2 / 3);
        const wx = Math.cos(a) * amp;
        const wy = Math.sin(a) * amp;
        return { sx: cx0 + wx, sy: baseY + wy * 0.42, z: wy, idx };
      });
      strands.sort((a, b) => a.z - b.z);
      for (const st of strands) {
        const r = h < 5 ? 3.0 + (5 - h) * 0.25 : 2.7;
        const cx = Math.round(st.sx), cy = Math.round(st.sy);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
            const ad = Math.abs(dx);
            if (ad <= r) {
              let c = st.z < -0.8 ? 2 : 3;
              if (st.z >= -0.8) {
                if (dx < -0.5) c = 4;
                if (dx < -1.5 && st.z > 1.2) c = 5;
                if (dx > 1.3) c = 2;
              }
              px(grid, cx + dx, cy + dy, c);
            } else if (ad <= r + 1 && dy === 0) {
              px(grid, cx + dx, cy, 1);
            }
          }
        }
      }
    }
    // Leafy collar stem base where palmate fans radiate
    layer.fill(0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4.2, dy / 2.6) > 1) continue;
        px(layer, cx0 + dx, 31 + dy, dx < -1 ? 8 : dx > 1 ? 6 : 7);
      }
    }
    stampLayer();
  }

  function drawLeaflet(bx, by, len, wid, ang, squash, shine) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    layer.fill(0);
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / squash;
          const u = dx * ca + sy * sa;
          const v = -dx * sa + sy * ca;
          if (u < 0 || u > len) continue;
          const t = u / len;
          const halfW = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
          if (Math.abs(v) > halfW) continue;
          let c = 6;
          if (pass === 0) {
            c = 8;
            if (v > halfW * 0.32 || t > 0.85) c = 7;
            if (dy > 1 && v > 0.1) c = 6;
            if (v < -halfW * 0.15 && t > 0.18 && t < 0.78) c = 9;
            if (Math.abs(v) < 0.48 && t > 0.15 && t < 0.82) c = 9;
            if (shine && t > 0.24 && t < 0.64 && v < 0.1 && v > -halfW * 0.55) c = 10;
          }
          px(layer, Math.round(bx + dx), Math.round(by + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  function drawPalmateCluster(cx, cy, baseAng, size, sway, squash, shine) {
    layer.fill(0);
    const px0 = 40, py0 = 31;
    for (let k = 0; k <= 14; k++) {
      const f = k / 14;
      const sx = Math.round(px0 + (cx - px0) * f);
      const sy = Math.round(py0 + (cy - py0) * f);
      px(layer, sx, sy, 7);
      px(layer, sx, sy + 1, 6);
    }
    stampLayer();
    const spread = [-1.22, -0.62, 0.0, 0.62, 1.22];
    const lens = [0.76, 0.94, 1.08, 0.94, 0.76];
    for (let i = 0; i < 5; i++) {
      const a = baseAng + spread[i] + sway * 0.08;
      drawLeaflet(cx, cy, size * lens[i], size * 0.23, a, squash, shine && (i === 1 || i === 2));
    }
    px(grid, Math.round(cx), Math.round(cy), 9);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.6;
    const swR = Math.sin(ph - 0.8) * 1.6;
    const swT = Math.sin(ph + 0.6) * 1.2;
    const shine = Math.floor((t / N) * 6);
    grid.fill(0);

    // Back upper palmate fans foreshortened in 2:1 iso
    drawPalmateCluster(29 + swL * 0.5, 22, -2.05, 16.0, swL, 0.68, shine === 1);
    drawPalmateCluster(51 + swR * 0.5, 22, -1.08, 16.0, swR, 0.68, shine === 4);

    drawBraidedTrunk();

    // Wide left/right + front top 5-leaflet fans
    drawPalmateCluster(21 + swL * 0.8, 33 + Math.abs(swL) * 0.4, 2.75, 15.2, swL, 0.76, shine === 2);
    drawPalmateCluster(59 + swR * 0.8, 33 + Math.abs(swR) * 0.4, 0.38, 15.2, swR, 0.76, shine === 5);
    drawPalmateCluster(40 + swT * 0.6, 24, -1.57, 17.0, swT, 0.72, shine === 0);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pachira_tree_iso;
},
function(){
const staghorn_fern_iso = (() => {
  // ビカクシダ (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff1e141c, // 1 outline (#1c141e)
    0xff182644, // 2 dark wood plank shadow (#442618)
    0xff26406c, // 3 wood plank mid (#6c4026)
    0xff3a5e92, // 4 wood grain light (#925e3a)
    0xff507cb0, // 5 plank top bevel (#b07c50)
    0xff305c52, // 6 shield frond older olive shadow (#525c30)
    0xff4e8882, // 7 shield frond olive-tan (#82884e)
    0xff6cb2ac, // 8 shield frond light edge (#acb26c)
    0xff4e6636, // 9 fertile frond deep silver-green (#36664e)
    0xff7a965c, // 10 fertile frond mid sage (#5c967a)
    0xffa8c692, // 11 fertile frond silver-mint (#92c6a8)
    0xffdaeece, // 12 pale frosty sheen (#ceeeda)
    0xfff8fff4, // 13 bright glint (#f4fff8)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawIsoPlank() {
    // 2:1 isometric upright wooden mounting plaque (front face + top edge + right thick side!)
    layer.fill(0);
    const x0 = 23, x1 = 51, thickX = 8, slopeY = 0.5, topH = 44;
    // Right dark thickness side wall
    for (let x = x1; x <= x1 + thickX; x++) {
      const dx = x - x1;
      const yTop = Math.round(24 - dx * slopeY);
      const yBot = yTop + topH;
      for (let y = yTop; y <= yBot; y++) {
        let c = 2;
        if ((y + dx) % 7 === 0) c = 3;
        px(layer, x, y, c);
      }
    }
    // Bright top bevel face
    for (let u = 0; u <= thickX; u++) {
      const oy = Math.round(-u * slopeY);
      for (let x = x0; x <= x1; x++) {
        const y = Math.round(10 + (x - x0) * slopeY) + oy;
        px(layer, x + u, y, 5);
        px(layer, x + u, y + 1, 5);
      }
    }
    // Main left-facing wood front face slanted at 2:1 iso
    for (let x = x0; x <= x1; x++) {
      const yTop = Math.round(10 + (x - x0) * slopeY);
      for (let y = yTop; y <= yTop + topH; y++) {
        let c = 3;
        const g = Math.sin((x - x0) * 0.45 + Math.cos(y * 0.22) * 1.4);
        if (g > 0.55) c = 4;
        else if (g < -0.58) c = 2;
        if (y === yTop || x === x0) c = 4;
        px(layer, x, y, c);
      }
    }
    // Nail hole near top center of front face
    px(layer, 37, 21, 1);
    px(layer, 36, 21, 2);
    px(layer, 37, 20, 5);
    stampLayer();
  }

  function drawShieldFronds() {
    const shields = [
      { cx: 34, cy: 36, rx: 11.5, ry: 12.5, base: 7 },
      { cx: 43, cy: 38, rx: 10.5, ry: 11.5, base: 6 },
      { cx: 37, cy: 41, rx: 10.0, ry: 9.2, base: 8 },
    ];
    for (const sh of shields) {
      layer.fill(0);
      for (let dy = -14; dy <= 14; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const ang = Math.atan2(dy, dx);
          const sc = 1 + (dy < 0 ? 0.08 * Math.sin(ang * 5) : 0);
          const d = Math.hypot(dx / (sh.rx * sc), dy / (sh.ry * sc));
          if (d > 1.0) continue;
          let c = sh.base;
          if (d > 0.78 && (dy > 0 || dx > 2)) c = 6;
          else if (d < 0.72 && dx < 1 && dy < 1) c = Math.min(8, sh.base + 1);
          if (d > 0.2 && d < 0.9 && Math.abs(Math.sin(ang * 4)) < 0.14) c = 6;
          px(layer, Math.round(sh.cx + dx), Math.round(sh.cy + dy), c);
        }
      }
      stampLayer();
    }
  }

  function drawBranch(pts, w0, w1, sheenT) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const gT = (i + f) / n;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * gT;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let c = 10;
            if (dx > r * 0.32 || dy > r * 0.42) c = 9;
            else if (dx < -r * 0.22 && dy < r * 0.22) c = 11;
            const dS = Math.abs(gT - sheenT);
            if (dS < 0.10) c = 13;
            else if (dS < 0.22 && c >= 10) c = 12;
            px(layer, Math.round(x + dx), Math.round(y + dy), c);
          }
        }
      }
    }
  }

  function drawAntler(side, sw, sheenT) {
    layer.fill(0);
    const sx = side, s1 = sw * 1.2, s2 = sw * 1.9;
    const bx = 37 + sx * 4, by = 41 + (sx > 0 ? 2 : -1);
    drawBranch([[bx, by], [bx + sx * 8, by + 5], [bx + sx * 15 + s1 * 0.5, by + 16], [bx + sx * 16 + s1, by + 25]], 3.3, 2.3, sheenT);
    drawBranch([[bx + sx * 15 + s1 * 0.5, by + 16], [bx + sx * 21 + s2 * 0.7, by + 23], [bx + sx * 24 + s2, by + 30]], 2.3, 1.5, sheenT);
    drawBranch([[bx + sx * 15 + s1 * 0.5, by + 16], [bx + sx * 10 + s2 * 0.6, by + 24], [bx + sx * 8 + s2 * 0.9, by + 31]], 2.2, 1.4, sheenT);
    drawBranch([[bx + sx * 8, by + 5], [bx + sx * 18 + s1 * 0.6, by + 7], [bx + sx * 25 + s1, by + 12]], 2.1, 1.3, sheenT);
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.6;
    const swR = Math.sin(ph - 0.9) * 1.6;
    const swC = Math.sin(ph + 0.5) * 1.2;
    const sheenT = (t / N) * 1.5 - 0.25;
    grid.fill(0);

    drawIsoPlank();
    drawShieldFronds();

    // Central drooping antler frond reaching forward-down in 2:1 iso
    layer.fill(0);
    drawBranch([[37, 42], [35 + swC * 0.5, 52], [32 + swC, 63], [29 + swC * 1.2, 70]], 3.0, 1.6, sheenT);
    drawBranch([[35 + swC * 0.5, 53], [41 + swC * 0.8, 62], [43 + swC * 1.1, 69]], 2.3, 1.4, sheenT);
    stampLayer();

    // Back-right antler slightly behind, front-left antler closer
    drawAntler(1, swR, sheenT + 0.1);
    drawAntler(-1, swL, sheenT - 0.1);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return staghorn_fern_iso;
},
function(){
const lithops_plant_iso = (() => {
  // リトープス (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff221420, // 1 outline (#201422)
    0xff505e4c, // 2 sage deep shade (#4c5e50)
    0xff768e76, // 3 sage mid (#768e76)
    0xff9abca4, // 4 sage top face light (#a4bc9a)
    0xffbedece, // 5 sage highlight (#cedebe)
    0xff424c3e, // 6 sage cleft / spots (#3e4c42)
    0xff2a3062, // 7 terracotta deep shade (#62302a)
    0xff3e4e9a, // 8 terracotta mid (#9a4e3e)
    0xff5a76c8, // 9 terracotta top light (#c8765a)
    0xff7ea2e8, // 10 terracotta highlight (#e8a27e)
    0xff20224a, // 11 terracotta cleft / spots (#4a2220)
    0xff1484cc, // 12 petal deep orange-gold (#cc8414)
    0xff26c4f4, // 13 petal vivid yellow (#f4c426)
    0xff6ceeff, // 14 petal bright tip (#ffee6c)
    0xffc8feff, // 15 stamen center cream (#fffec8)
    0xff1668c2, // 16 stamen core amber (#c26816)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawIsoPebble(cx, cy, rx, h, palBase, cleftGap) {
    const asp = 0.52;
    const ryTop = rx * asp;
    layer.fill(0);
    // Tapered plump 2:1 iso body (bright left side, darker right side)
    for (let dy = 0; dy <= h; dy++) {
      const t = dy / h;
      const wS = t < 0.72 ? 1.0 - t * 0.14 : Math.max(0.48, 0.90 - (t - 0.72) * 1.4);
      const hw = rx * wS;
      const ry = hw * asp;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const y = Math.round(cy + dy + arc * 0.92);
        let c = palBase + 1;
        if (u > 0.28 || t > 0.76) c = palBase;
        else if (u < -0.25 && t < 0.62) c = palBase + 2;
        if (u < -0.52 && t < 0.48) c = palBase + 3;
        px(layer, Math.round(cx + dx), y, c);
        px(layer, Math.round(cx + dx), y - 1, c);
      }
    }
    // Flat oblique 2:1 isometric oval top split along isometric diagonal!
    for (let dy = -Math.ceil(ryTop) - 1; dy <= Math.ceil(ryTop) + 1; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ryTop);
        if (d > 1.0) continue;
        // Diagonal cleft running along iso axis
        const cl = dx * 0.85 - dy * 0.55;
        if (Math.abs(cl) <= cleftGap + 0.6) {
          px(layer, cx + dx, cy + dy, Math.abs(cl) < 0.9 ? 1 : palBase + 4);
          continue;
        }
        const mot = Math.sin(dx * 0.72 + palBase) * Math.cos(dy * 1.15 - dx * 0.3);
        let c = palBase + 2;
        if (mot > 0.36) c = palBase + 4;
        else if (dx < 0 && dy < 0 && mot < -0.05) c = palBase + 3;
        else if (d > 0.84) c = palBase + 1;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    // Cleft groove extending cleanly down from front rim where diagonal cleft meets edge
    for (let dy = 0; dy <= 11; dy++) {
      const fx = Math.round(cx + ryTop * 0.62);
      px(layer, fx, cy + Math.round(ryTop * 0.78) + dy, dy < 6 ? 1 : palBase + 4);
    }
    stampLayer();
  }

  function drawIsoDaisy(cx, cy, openAmt) {
    layer.fill(0);
    for (let y = 0; y <= 8; y++) {
      px(layer, cx, cy + 3 + y, 2);
      px(layer, cx - 1, cy + 3 + y, 3);
    }
    stampLayer();

    layer.fill(0);
    const petalCount = 16;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const len = 4.6 + openAmt * 10.2;
      const dxDir = Math.cos(a);
      const dyDir = Math.sin(a) * (0.48 + openAmt * 0.16) - (1 - openAmt) * 0.62;
      for (let k = 0; k <= 18; k++) {
        const f = k / 18;
        const pxX = cx + dxDir * len * f;
        const pxY = cy + dyDir * len * f - Math.sin(f * Math.PI) * 1.6 * (1 - openAmt);
        const w = f > 0.2 && f < 0.9 ? 1.3 : 0.75;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (Math.hypot(ox, oy) > w) continue;
            let c = 13;
            if (f > 0.65) c = 14;
            else if (f < 0.28 || (i % 2 === 1 && dyDir > 0.18)) c = 12;
            px(layer, Math.round(pxX + ox), Math.round(pxY + oy), c);
          }
        }
      }
    }
    const cr = 2.6 + openAmt * 1.7;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / cr, dy / (cr * 0.56));
        if (d > 1.0) continue;
        let c = 16;
        if (d < 0.65 && dy < 1) c = 15;
        else if (dy < 0) c = 14;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openAmt = 0.28 + 0.72 * (0.5 - 0.5 * Math.cos(ph));
    grid.fill(0);

    // Rear-right red-brown pebble elevated slightly behind in 2:1 iso
    drawIsoPebble(52, 36, 16, 22, 7, 1.0);
    // Front-left grey-green sage pebble (blooms bright yellow daisy!)
    drawIsoPebble(29, 43, 17, 23, 2, 1.0 + (openAmt > 0.62 ? 1.0 : 0));

    drawIsoDaisy(29, Math.round(31 - openAmt * 8), openAmt);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lithops_plant_iso;
},
function(){
const string_of_pearls_iso = (() => {
  // グリーンネックレス (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff221416, // 1 outline (#161422)
    0xff2a4c14, // 2 stem/shadow deep forest (#144c2a)
    0xff3a8024, // 3 pearl deep green (#24803a)
    0xff4eb844, // 4 pearl vivid green (#44b84e)
    0xff66e082, // 5 pearl bright lime (#82e066)
    0xffbcfce0, // 6 glossy pearl sheen (#e0fcbc)
    0xfff4ffff, // 7 pure crisp sparkle (#fffff4)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPearl(cx, cy, r, gloss) {
    const ir = Math.ceil(r) + 1;
    layer.fill(0);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 4;
        if (dx > r * 0.25 || dy > r * 0.35) c = 3;
        if (dx + dy > r * 0.85) c = 2;
        if (dx < -r * 0.14 && dy < -r * 0.14 && d > r * 0.22) c = 5;
        if (d < r * 0.62 && dx < -r * 0.15 && dy < -r * 0.15) c = gloss ? 7 : 6;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  function drawStrand(xTop, yTop, curveX, swayPh, count, stepY, rBase, glossIdx) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const sway = Math.sin(swayPh) * (f * f * 6.8);
      const arch = Math.sin(f * Math.PI * 0.85) * curveX;
      pts.push([xTop + arch + sway, yTop + i * stepY]);
    }
    layer.fill(0);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 12; k++) {
        const g = k / 12;
        px(layer, Math.round(x0 + (x1 - x0) * g), Math.round(y0 + (y1 - y0) * g), 2);
      }
    }
    stampLayer();
    for (let i = 0; i < pts.length; i++) {
      const [bx, by] = pts[i];
      const r = rBase - (i === pts.length - 1 ? 1.1 : i === pts.length - 2 ? 0.4 : 0);
      const side = i === 0 ? 0 : (i % 2 === 0 ? -1.6 : 1.6);
      drawPearl(bx + side, by, r, ((i + glossIdx) % 3) === 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glossIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    // Three cascading curved pearl strands arranged at oblique 2:1 iso depth (no pot)
    drawStrand(30, 19, -11.5, ph - 0.55, 6, 7.6, 5.2, glossIdx);
    drawStrand(50, 17, 10.5, ph + 0.55, 7, 7.2, 5.0, glossIdx + 2);
    drawStrand(40, 21, 3.0, ph, 8, 6.8, 5.4, glossIdx + 1);

    //Lush 2:1 isometric elliptical top crown mound connecting strands cleanly
    const crown = [
      [39, 12, 5.0], [31, 14, 4.9], [48, 13, 4.8],
      [27, 19, 4.8], [52, 18, 4.8], [36, 17, 5.3],
      [45, 18, 5.1], [40, 21, 5.0],
    ];
    for (let i = 0; i < crown.length; i++) {
      const [pxX, pyY, pr] = crown[i];
      drawPearl(pxX, pyY, pr, ((i + glossIdx) % 3) === 0);
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return string_of_pearls_iso;
},
function(){
const air_plant_iso = (() => {
  // エアプランツ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff26181c, // 1 outline (#1c1826)
    0xff4c6036, // 2 base deep green (#36604c)
    0xff688c52, // 3 leaf mid sage-green (#528c68)
    0xff90b282, // 4 frosted green-silver (#82b290)
    0xffcad6ba, // 5 silvery trichome sheen (#bad6ca)
    0xfff4f6e8, // 6 silver white tip frost (#e8f6f4)
    0xffffffff, // 7 pure silver glint
    0xff445876, // 8 dry bulb base dark (#765844)
    0xff607ca0, // 9 dry bulb base light (#a07c60)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawCurvedLeaf(bx, by, len, startAng, curl, wBase, sheenPos, tint) {
    layer.fill(0);
    const steps = 34;
    let x = bx, y = by;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = startAng + curl * f * f;
      const seg = len / steps;
      x += Math.cos(a) * seg;
      y += Math.sin(a) * seg * 0.88;
      const w = wBase * Math.pow(1 - f, 0.85) + 0.4;
      const nx = -Math.sin(a), ny = Math.cos(a) * 0.88;
      const iw = Math.ceil(w);
      for (let s = -iw; s <= iw; s++) {
        const sx = Math.round(x + nx * s);
        const sy = Math.round(y + ny * s);
        let c = 3;
        if (s > w * 0.35 || f < 0.16) c = 2;
        else if (f > 0.62) c = 5;
        else if (s < -w * 0.22) c = 4;
        if (tint && c === 3) c = 4;
        const dS = Math.abs(f - sheenPos);
        if (dS < 0.08 && s <= 0) c = 7;
        else if (dS < 0.20) c = Math.max(c, 5);
        if (f > 0.88) c = 6;
        px(layer, sx, sy, c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.12;
    const sheenPos = (t / N) * 1.4 - 0.15;
    grid.fill(0);

    // Back 3D radiating silver leaves
    drawCurvedLeaf(37, 50, 29, -2.05 - breath * 0.5, -0.52, 3.4, sheenPos - 0.2, false);
    drawCurvedLeaf(43, 50, 29, -1.08 + breath * 0.5, 0.52, 3.4, sheenPos - 0.1, false);
    drawCurvedLeaf(40, 49, 31, -1.58, 0.16 * Math.sin(ph), 3.9, sheenPos, true);

    // Outer curling left & right blades breathing outward/inward in iso perspective
    drawCurvedLeaf(34, 52, 26, -2.75 - breath, -0.92 - breath, 3.2, sheenPos - 0.25, true);
    drawCurvedLeaf(46, 52, 26, -0.40 + breath, 0.92 + breath, 3.2, sheenPos - 0.05, true);
    drawCurvedLeaf(34, 56, 23, 2.95 + breath * 0.7, -0.72, 2.9, sheenPos + 0.15, false);
    drawCurvedLeaf(46, 56, 23, 0.20 - breath * 0.7, 0.72, 2.9, sheenPos + 0.15, false);

    // Plump rootless 2:1 isometric dry bulb base (rounded bottom, no soil)
    layer.fill(0);
    for (let dy = -7; dy <= 10; dy++) {
      const f = (dy + 7) / 17;
      const rx = dy > 2 ? 8.2 - (dy - 2) * 1.05 : 7.0 + f * 2.2;
      const ry = rx * 0.48;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        let c = dy > 4 ? 8 : 3;
        if (dx < -1.5 && dy > 3) c = 9;
        else if (u > 0.35 && dy <= 4) c = 2;
        else if (u < -0.15 && dy <= 3) c = 5;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.5;
        px(layer, Math.round(40 + dx), Math.round(54 + dy + arc), c);
      }
    }
    stampLayer();

    // Front cascading curling leaves wrapping forward over bulb
    drawCurvedLeaf(35, 52, 26, -2.35 - breath * 0.75, -0.82 - breath * 0.45, 3.3, sheenPos - 0.15, true);
    drawCurvedLeaf(45, 52, 26, -0.80 + breath * 0.75, 0.82 + breath * 0.45, 3.3, sheenPos + 0.05, true);
    drawCurvedLeaf(38, 53, 21, -1.85 - breath * 0.4, -0.50, 3.1, sheenPos - 0.05, true);
    drawCurvedLeaf(42, 53, 21, -1.30 + breath * 0.4, 0.50, 3.1, sheenPos + 0.12, true);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return air_plant_iso;
},
function(){
const baobab_tree_iso = (() => {
  // バオバブの木 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff1c1422, // 1 outline (#22141c)
    0xff242e5e, // 2 trunk deep red-brown (#5e2e24)
    0xff324a90, // 3 trunk mid red-brown (#904a32)
    0xff4870ba, // 4 trunk warm light (#ba7048)
    0xff6a98d8, // 5 trunk sunlit rim (#d8986a)
    0xff2a581c, // 6 canopy deep shade (#1c582a)
    0xff3a8e36, // 7 canopy mid green (#368e3a)
    0xff4cc066, // 8 canopy bright green (#66c04c)
    0xff68e4a4, // 9 canopy sunlit highlight (#a4e468)
    0xffeceee8, // 10 white flower shade (#e8eeec)
    0xfff2feff, // 11 white flower petal (#fffef2)
    0xff54d4ff, // 12 golden stamen center (#ffd454)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawTrunkAndBranches() {
    const cx = 40, baseY = 64, topY = 30, asp = 0.45;
    layer.fill(0);
    // Massive 2:1 isometric bottle trunk with rounded bottom ellipse & root flares
    for (let y = topY; y <= baseY; y++) {
      const t = (baseY - y) / (baseY - topY);
      const flare = t < 0.16 ? (0.16 - t) * 24 : 0;
      const rx = 12.2 - t * 2.5 + Math.sin(t * Math.PI * 0.9) * 1.9 + flare;
      const ry = rx * asp;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const sy = Math.round(y + arc * (1 - t * 0.35));
        let c = 3;
        if (u > 0.35 || t < 0.06) c = 2;
        else if (u < -0.25) c = 4;
        if (u < -0.58 && t > 0.1 && t < 0.88) c = 5;
        if (Math.abs(dx) === 4 && (y % 5 < 3) && t < 0.82 && t > 0.14) c = u < 0 ? 3 : 2;
        if (dx === -2 && t > 0.30 && t < 0.68 && (y % 3 === 0)) c = 2;
        px(layer, cx + dx, sy, c);
        px(layer, cx + dx, sy - 1, c);
      }
    }
    // Gnarled upside-down-root crown branches fanning into 3D space
    const branches = [
      [[32, 34], [22, 28], [16, 24]],
      [[26, 30], [23, 21]],
      [[36, 31], [32, 20], [30, 17]],
      [[42, 31], [45, 20], [48, 17]],
      [[49, 34], [58, 28], [64, 24]],
      [[55, 30], [58, 21]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        for (let k = 0; k <= 16; k++) {
          const f = k / 16;
          const r = 3.0 - ((i + f) / segs.length) * 1.6;
          const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (dx * dx + dy * dy > r * r) continue;
              px(layer, Math.round(bx + dx), Math.round(by + dy), dy < 0 && dx < 0 ? 4 : dy > 0 ? 2 : 3);
            }
          }
        }
      }
    }
    stampLayer();
  }

  function drawIsoPuff(cx, cy, rx, ry, sw) {
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const ang = Math.atan2(dy, dx);
        const bump = 1 + 0.14 * Math.sin(ang * 5 + cx * 0.4);
        const d = Math.hypot(dx / (rx * bump), dy / (ry * bump));
        if (d > 1.0) continue;
        let c = 7;
        if (dy > ry * 0.30 || (dx > rx * 0.32 && dy > 0)) c = 6;
        else if (dy < -ry * 0.15) c = 8;
        if (dy < -ry * 0.48 && dx < rx * 0.25) c = 9;
        px(layer, Math.round(cx + dx + sw), Math.round(cy + dy), c);
      }
    }
  }

  function drawBlossom(cx, cy) {
    layer.fill(0);
    px(layer, cx, cy - 4, 6);
    px(layer, cx, cy - 3, 6);
    const pts = [[0, -2], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, -1], [0, 0], [-1, -1], [1, -1]];
    for (const [ox, oy] of pts) px(layer, cx + ox, cy + oy, oy > 0 ? 10 : 11);
    px(layer, cx, cy + 1, 12);
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(ph) * 1.4);
    const sw2 = Math.round(Math.sin(ph + 1.2) * 1.3);
    grid.fill(0);

    // Back canopy mounds
    layer.fill(0);
    drawIsoPuff(27, 15, 10.5, 6.2, sw2);
    drawIsoPuff(53, 15, 10.5, 6.2, sw1);
    drawIsoPuff(40, 12, 12.8, 6.6, sw1);
    stampLayer();

    drawTrunkAndBranches();

    // Front canopy mounds stacked in crisp 2:1 iso relief
    layer.fill(0);
    drawIsoPuff(20, 22, 8.2, 5.2, sw1);
    drawIsoPuff(60, 22, 8.2, 5.2, sw2);
    drawIsoPuff(30, 19, 8.2, 5.0, sw1);
    drawIsoPuff(50, 19, 8.2, 5.0, sw2);
    drawIsoPuff(40, 17, 9.4, 5.2, sw1);
    stampLayer();

    drawBlossom(56 + Math.round(Math.sin(ph - 0.6) * 1.6), 33);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baobab_tree_iso;
},
function(){
const agave_plant_iso = (() => {
  // アガベ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff221416, // 1 outline (#161422)
    0xff4e4818, // 2 deep blue-green shade (#18484e)
    0xff787626, // 3 mid teal agave (#267678)
    0xff9ea644, // 4 light blue-green (#44a69e)
    0xffc4d27a, // 5 crisp pale aqua highlight (#7ad2c4)
    0xfff2f6e2, // 6 pale white sheen sweep (#e2f6f2)
    0xfffaffff, // 7 crisp white marginal teeth (#fffffa)
    0xff262a4c, // 8 dark reddish-brown terminal spine tip (#4c2a26)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawIsoSword(bx, by, len, wid, ang, curve, sheenPos, isYoung) {
    layer.fill(0);
    const steps = 36;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const a = ang + curve * f * f;
        const cx = bx + Math.cos(a) * (len * f);
        const cy = by + Math.sin(a) * (len * f) * 0.86;
        const nx = -Math.sin(a), ny = Math.cos(a) * 0.86;
        const hw = wid * (f < 0.28 ? 0.72 + f : Math.pow(1 - (f - 0.28) / 0.72, 0.85));
        const iw = Math.ceil(hw);
        for (let s = -iw; s <= iw; s++) {
          const sx = Math.round(cx + nx * s);
          const sy = Math.round(cy + ny * s + oy);
          let c = 2;
          if (pass === 0) {
            c = 3;
            if (s > hw * 0.35 || f < 0.14) c = 2;
            else if (s < -hw * 0.20) c = 4;
            else if (Math.abs(s) < 0.75 && f > 0.22 && f < 0.76) c = isYoung ? 5 : 4;
            const dS = Math.abs(f - sheenPos);
            if (dS < 0.08 && s <= hw * 0.2) c = 6;
            else if (dS < 0.18 && s < 0) c = 5;
            if (f > 0.90) c = 8;
          }
          px(layer, sx, sy, c);
        }
        if (pass === 0 && k > 5 && k < steps - 4 && k % 6 === 0 && hw >= 2.0) {
          px(layer, Math.round(cx + nx * (hw + 0.9)), Math.round(cy + ny * (hw + 0.9)), 7);
          px(layer, Math.round(cx - nx * (hw + 0.9)), Math.round(cy - ny * (hw + 0.9)), 7);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rise = (0.5 - 0.5 * Math.cos(ph)) * 2.6;
    const sheenPos = (t / N) * 1.6 - 0.3;
    grid.fill(0);

    const bx = 40, by = 57;
    // Lower back broad splayed rosette blades angled around 2:1 iso base
    drawIsoSword(bx - 3, by, 28, 5.8, -2.92, 0.08, sheenPos - 0.25, false);
    drawIsoSword(bx + 3, by, 28, 5.8, -0.22, -0.08, sheenPos - 0.2, false);

    drawIsoSword(bx - 4, by - 2, 28, 6.0, -2.42, -0.10, sheenPos - 0.15, false);
    drawIsoSword(bx + 4, by - 2, 28, 6.0, -0.72, 0.10, sheenPos - 0.1, false);

    drawIsoSword(bx - 3, by - 3, 31, 5.8, -1.96, -0.06, sheenPos - 0.05, true);
    drawIsoSword(bx + 3, by - 3, 31, 5.8, -1.18, 0.06, sheenPos + 0.02, true);

    // Rising central spear leaf
    drawIsoSword(bx, by - 4 - rise, 33 + rise * 0.5, 5.5, -1.57, 0.0, sheenPos, true);

    // Front cupped blades overlapping over 2:1 iso base core
    drawIsoSword(bx - 4, by + 2, 21, 5.8, -2.62, -0.16, sheenPos + 0.05, false);
    drawIsoSword(bx + 4, by + 2, 21, 5.8, -0.52, 0.16, sheenPos + 0.08, false);
    drawIsoSword(bx - 2, by + 4, 15, 5.8, -1.95, -0.08, sheenPos + 0.14, false);
    drawIsoSword(bx + 2, by + 4, 15, 5.8, -1.18, 0.08, sheenPos + 0.16, false);

    // Thick rounded 2:1 iso succulent core base
    layer.fill(0);
    for (let dy = 0; dy <= 7; dy++) {
      const rx = 12 - dy * 1.4;
      const ry = rx * 0.45;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const y = Math.round(by + 2 + dy + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.6);
        px(layer, bx + dx, y, dy > 4 || u > 0.3 ? 2 : 3);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agave_plant_iso;
},
function(){
const rafflesia_flower_iso = (() => {
  // ラフレシア (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff180e20, // 1 outline (#200e18)
    0xff1e1458, // 2 deep cavity crimson-maroon (#58141e)
    0xff2a228a, // 3 petal dark red-brown shade (#8a222a)
    0xff343aba, // 4 petal rich brick-red mid (#ba3a34)
    0xff445adc, // 5 petal warm fleshy light (#dc5a44)
    0xff7490ee, // 6 raised rim highlight (#ee9074)
    0xffc0d8e8, // 7 pale creamy wart spot shade (#e8d8c0)
    0xffe4f8ff, // 8 bright white mottled spot (#fff8e4)
    0xffa6e8ff, // 9 pale floating spore particle (#ffe8a6)
    0xff68aed6, // 10 spore halo warm dot (#d6ae68)
    0xff120a34, // 11 deepest central abyss (#340a12)
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  const spots = [];
  for (let p = 0; p < 5; p++) {
    const arr = [];
    for (let k = 0; k < 7; k++) {
      arr.push([
        0.24 + ((k * 0.13 + p * 0.05) % 0.62),
        Math.sin(k * 2.4 + p * 1.9) * 0.48,
        (k % 3 === 0) ? 2.1 : 1.3
      ]);
    }
    spots.push(arr);
  }

  function drawIsoPetal(pIdx, ang, openAmt) {
    layer.fill(0);
    const cx = 40, cy = 44;
    const len = 28.5 + openAmt * 3.4;
    const wid = 18.0 + openAmt * 1.0;
    const ySquash = 0.64; // crisp 2:1 oblique angle!
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = 36;
    // Pass 1: thick fleshy dark underside slab for unmistakable 3D petal weight
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 6;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / ySquash;
          const u = (dx * ca + sy * sa) / len;
          const v = (-dx * sa + sy * ca) / wid;
          if (u < 0.05 || u > 1.0) continue;
          const t = (u - 0.05) / 0.95;
          const halfW = Math.sin(Math.pow(t, 0.56) * Math.PI * 0.96) * 0.98;
          if (Math.abs(v) > halfW) continue;
          let c;
          if (pass === 1) {
            c = dx < 0 ? 3 : 2;
          } else {
            c = 4;
            if (dy > 5 || (u > 0.7 && v > 0.15)) c = 3;
            else if (u > 0.2 && u < 0.72 && dy < 3) c = 5;
            if (dy < -4 && Math.abs(v) < 0.55) c = 6;
            if (u < 0.26) c = 3;
            for (const [su, sv, sr] of spots[pIdx]) {
              const dist = Math.hypot((u - su) * len, (v - sv) * wid);
              if (dist <= sr) {
                c = dist < sr * 0.65 ? 8 : 7;
                break;
              }
            }
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openAmt = 0.5 + 0.5 * Math.sin(ph);
    grid.fill(0);

    // Sculpted lower calyx cup base giving full 3D oblique bloom height
    layer.fill(0);
    for (let dy = 0; dy <= 16; dy++) {
      const f = dy / 16;
      const rx = 18.0 - f * 4.5;
      const ry = rx * 0.50;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const y = Math.round(49 + dy + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.55);
        px(layer, 40 + dx, y, u > 0.3 || f > 0.7 ? 2 : 3);
      }
    }
    stampLayer();

    const angles = [
      { idx: 0, a: -Math.PI * 0.5 },
      { idx: 1, a: -Math.PI * 0.5 - 1.26 },
      { idx: 2, a: -Math.PI * 0.5 + 1.26 },
      { idx: 3, a: -Math.PI * 0.5 - 2.52 },
      { idx: 4, a: -Math.PI * 0.5 + 2.52 },
    ];
    for (const pt of angles) drawIsoPetal(pt.idx, pt.a, openAmt);

    // Raised ribbed central diaphragm collar ring + deep dark crimson abyssal hole
    const cx = 40, cy = 44;
    layer.fill(0);
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 3;
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -16; dx <= 16; dx++) {
          const d = Math.hypot(dx / (14.5 + openAmt * 0.9), dy / (9.2 + openAmt * 0.5));
          if (d > 1.0) continue;
          let c;
          if (pass === 1) {
            c = dx > 2 ? 2 : 3;
          } else {
            c = 5;
            if (d > 0.78) c = dy > 1 ? 3 : 6;
            else if (d > 0.58) c = dy > 0 ? 2 : 3;
            else if (d > 0.42) c = 2;
            else c = 11;
            if (d > 0.72 && d < 0.90 && ((dx * 3 + dy * 5) & 7) === 0) c = 8;
          }
          px(layer, cx + dx, cy + dy + oy, c);
        }
      }
    }
    stampLayer();

    // Floating pale spore specks drifting up out of the deep abyss
    const spores = [{ x0: 36, off: 0.0 }, { x0: 42, off: 0.35 }, { x0: 39, off: 0.70 }];
    for (const sp of spores) {
      const f = ((t / N) + sp.off) % 1;
      const sx = Math.round(sp.x0 + Math.sin(f * Math.PI * 4) * 2.5);
      const sy = Math.round(40 - f * 26);
      if (sy >= 8 && sy <= 42) {
        px(grid, sx, sy, f < 0.75 ? 9 : 10);
        if (f > 0.15 && f < 0.55) px(grid, sx + 1, sy, 10);
      }
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rafflesia_flower_iso;
}
]);
