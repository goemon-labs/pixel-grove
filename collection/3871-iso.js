window.pixelBatch("3871-iso",[
function(){
const veiled_lady_fungus_iso = (() => {
  // キヌガサタケ (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#1c1622"), // 1 outline
    hex("#343218"), // 2 cap dark olive-brown shade
    hex("#585224"), // 3 cap olive-brown mid
    hex("#847a3c"), // 4 cap highlight ridge
    hex("#babed2"), // 5 white stem/lace cool shadow
    hex("#e0e4f0"), // 6 white lace mid
    hex("#ffffff"), // 7 pure crisp white lace / gleam
    hex("#767c8e"), // 8 inner shadowed mesh tint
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;
    const sheenY = 30 + ((t / N) * 38);
    const cx = 41, asp = 0.42;
    grid.fill(0);

    // Back half of 3D flared diamond lace veil (subtle inner depth behind stalk!)
    layer.fill(0);
    for (let h = 0; h <= 30; h++) {
      const f = h / 30;
      const yBase = 29 + h;
      const r = 7.5 + Math.pow(f, 0.78) * 19.5;
      const sx = cx + sway * f * f;
      const count = Math.round(r * 2.6);
      for (let i = 0; i <= count; i++) {
        const a = Math.PI + (i / count) * Math.PI; // back arc
        const pxX = Math.round(sx + Math.cos(a) * r);
        const pxY = Math.round(yBase + Math.sin(a) * r * asp);
        const u = ((Math.round(i * 1.1) + h) % 6 + 6) % 6;
        const v = ((Math.round(i * 1.1) - h) % 6 + 6) % 6;
        if (u === 0 || v === 0 || f > 0.94) px(layer, pxX, pxY, 8);
      }
    }
    stampLayer();

    // Stout 2:1 iso white stalk + plump cream volva base (no ground)
    layer.fill(0);
    for (let y = 26; y <= 69; y++) {
      const hw = y > 62 ? 5.8 - (y - 62) * 0.45 : 4.7;
      const ry = hw * 0.42;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        px(layer, cx + dx, Math.round(y + dyArc * 0.7), u > 0.35 ? 5 : u < -0.25 ? 7 : 6);
      }
    }
    for (let dy = -4; dy <= 5; dy++) {
      const rx = 8.2 - Math.abs(dy) * 0.95;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if (Math.hypot(dx / rx, dy / 4.2) > 1.0) continue;
        px(layer, cx + dx, 67 + dy, dy > 1 || dx > 2 ? 5 : dx < -2 ? 7 : 6);
      }
    }
    stampLayer();

    // Front half of airy 3D cylindrical flared lace bridal skirt veil
    layer.fill(0);
    for (let h = 0; h <= 30; h++) {
      const f = h / 30;
      const yBase = 29 + h;
      const r = 7.5 + Math.pow(f, 0.78) * 19.5;
      const sx = cx + sway * f * f;
      const sheen = Math.abs(yBase - sheenY) < 5.0;
      const count = Math.round(r * 3.4);
      for (let i = 0; i <= count; i++) {
        const a = (i / count) * Math.PI; // front arc 0..PI
        const uNorm = Math.cos(a);
        const sc = f > 0.85 ? Math.round(Math.cos(a * 5) * 1.8) : 0;
        const pxX = Math.round(sx + uNorm * r);
        const pxY = Math.round(yBase + Math.sin(a) * r * asp + sc);
        const u = ((Math.round((a / Math.PI) * 28) + h) % 6 + 6) % 6;
        const v = ((Math.round((a / Math.PI) * 28) - h) % 6 + 6) % 6;
        if (u === 0 || v === 0 || f > 0.93 || Math.abs(uNorm) > 0.95) {
          let c = 6;
          if (uNorm > 0.42) c = 5;
          else if (uNorm < -0.15 || sheen) c = 7;
          px(layer, pxX, pxY, c);
        } else if (u === 1 && v === 1 && Math.abs(uNorm) < 0.88) {
          px(layer, pxX, pxY, 8);
        }
      }
    }
    stampLayer();

    // Dark olive-green conical 3D cap with crisp 2:1 rim ellipse + white apex ring
    layer.fill(0);
    for (let y = 11; y <= 31; y++) {
      const f = (y - 11) / 20;
      const rx = f < 0.16 ? 3.8 + f * 16 : 6.4 + Math.sin((f - 0.16) * Math.PI * 0.6) * 5.8;
      const ry = rx * asp;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        let c = 3;
        if (u > 0.38 || f > 0.86) c = 2;
        else if (((dx * 3 + y * 5) & 3) === 0) c = 2;
        else if (u < -0.2 && f > 0.18 && f < 0.72) c = 4;
        px(layer, cx + dx, Math.round(y + dyArc * 0.65), c);
      }
    }
    for (let dx = -3; dx <= 3; dx++) px(layer, cx + dx, 11, Math.abs(dx) >= 2 ? 6 : 7);
    px(layer, cx, 11, 2);
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veiled_lady_fungus_iso;
},
function(){
const morel_mushroom_iso = (() => {
  // アミガサタケ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#1e1218"), // 1 outline
    hex("#b0a296"), // 2 white stalk shadow
    hex("#ded4c6"), // 3 white stalk cream mid
    hex("#fcf6ec"), // 4 white stalk highlight
    hex("#3c2214"), // 5 deep honeycomb pit dark brown
    hex("#623a20"), // 6 inner honeycomb wall brown
    hex("#98663a"), // 7 raised ridge warm tan
    hex("#c6945c"), // 8 bright ridge crest
    hex("#f4daaa"), // 9 pale sweeping light ridge glint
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

  const cells = [];
  for (let row = 0; row < 5; row++) {
    const u = 0.18 + row * 0.17;
    const cols = row === 0 ? 2 : row === 1 ? 3 : 4;
    for (let col = 0; col < cols; col++) {
      const v = ((col / (cols - 1)) * 2 - 1) * 0.74;
      cells.push([u, v]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bend = Math.sin(ph) * 2.5;
    const sheenY = 48 - ((t / N) * 44);
    const asp = 0.44;
    grid.fill(0);

    // Thick sturdy 2:1 iso cream-white stalk with curved bottom base ellipse
    layer.fill(0);
    for (let y = 42; y <= 67; y++) {
      const f = (67 - y) / 25;
      const rx = f < 0.25 ? 10.0 - f * 5.2 : 8.6 - f * 0.6;
      const ry = rx * asp;
      const sx = 40 + bend * f * 0.4;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        let c = 3;
        if (u > 0.36 || f < 0.08) c = 2;
        else if (u < -0.25) c = 4;
        if (y <= 46 && u > -0.45) c = 2;
        px(layer, Math.round(sx + dx), Math.round(y + dyArc * 0.8), c);
      }
    }
    stampLayer();

    // Tall sculpted 3D conical honeycombed cap with 2:1 rounded base rim
    layer.fill(0);
    for (let y = 10; y <= 46; y++) {
      const f = (y - 10) / 36;
      const rx = f < 0.68 ? 3.2 + Math.pow(f / 0.68, 0.72) * 13.5 : 16.7 - Math.pow((f - 0.68) / 0.32, 1.3) * 4.0;
      const ry = rx * asp;
      const sx = 40 + bend * (0.4 + (1 - f) * 0.85);
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry * (f > 0.3 ? 0.55 : 0.25);
        let d1 = 99, d2 = 99;
        for (const [cu, cv] of cells) {
          const dist = Math.hypot((f - cu) * 3.2, (u - cv) * 1.45);
          if (dist < d1) { d2 = d1; d1 = dist; }
          else if (dist < d2) d2 = dist;
        }
        const edge = d2 - d1;
        let c = 5;
        if (edge < 0.24) {
          c = u > 0.42 ? 6 : u < -0.25 ? 8 : 7;
          if (Math.abs(y - sheenY) < 4.8 && u < 0.35) c = 9;
        } else if (edge < 0.38) {
          c = 6;
        }
        if (f > 0.92) c = 6;
        px(layer, Math.round(sx + dx), Math.round(y + dyArc), c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morel_mushroom_iso;
},
function(){
const blue_entoloma_iso = (() => {
  // ソライロタケ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#12162a"), // 1 outline
    hex("#1652a2"), // 2 deep sky-blue shadow
    hex("#2688e2"), // 3 vivid Entoloma blue mid
    hex("#58c0fa"), // 4 bright translucent sky blue
    hex("#a4e6ff"), // 5 luminous aqua-white highlight
    hex("#ffffff"), // 6 crisp glossy sheen glint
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

  function drawSkyShroom(cx, capY, capH, capW, stemH, lean, sheenPos) {
    const asp = 0.44;
    layer.fill(0);
    const botY = capY + capH + stemH;
    for (let y = capY + capH - 2; y <= botY; y++) {
      const f = (botY - y) / (stemH + 2);
      const sx = cx + lean * f;
      const hw = f < 0.14 ? 3.4 : 2.5;
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) > hw) continue;
        let c = dx < -0.6 ? 4 : dx > 0.9 ? 2 : 3;
        if (Math.abs(dx + 0.6) < 0.7 && f > 0.25 && f < 0.78) c = 5;
        px(layer, Math.round(sx + dx), y, c);
      }
    }
    stampLayer();

    layer.fill(0);
    const tx = cx + lean;
    // Recessed 2:1 iso underside gill lip
    const gRy = capW * asp;
    for (let dy = -Math.ceil(gRy); dy <= Math.ceil(gRy); dy++) {
      for (let dx = -Math.ceil(capW); dx <= Math.ceil(capW); dx++) {
        const d = Math.hypot(dx / capW, dy / gRy);
        if (d > 1.0) continue;
        px(layer, Math.round(tx + dx), Math.round(capY + capH + dy), dy > 1 ? 2 : 3);
      }
    }
    // Conical 3D rounded triangular cap with curved lower skirt rim!
    for (let dy = 0; dy <= capH; dy++) {
      const f = dy / capH;
      const rx = f < 0.15 ? 1.8 + f * 14 : 3.9 + Math.pow((f - 0.15) / 0.85, 0.78) * (capW - 3.9);
      const ry = rx * asp;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry * (f * 0.85);
        let c = 3;
        if (u > 0.42 || f > 0.88) c = 2;
        else if (u < -0.15) c = 4;
        if (u < -0.35 && f > 0.22 && f < 0.78) c = 5;
        const diag = f * 0.7 + (u + 1) * 0.35;
        if (Math.abs(diag - sheenPos) < 0.11 && u < 0.4) c = 6;
        else if (Math.abs(diag - sheenPos) < 0.22 && u < 0.4) c = 5;
        px(layer, Math.round(tx + dx), Math.round(capY + dy + dyArc), c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.sin(ph) * 1.6;
    const sw2 = Math.sin(ph - 0.8) * 1.5;
    const sheenPos = (t / N) * 1.65 - 0.25;
    grid.fill(0);

    // Pair set obliquely at 2:1 iso depth (smaller back-right, hero front-left)
    drawSkyShroom(53, 28, 17, 13.5, 22, 3.2 + sw2, sheenPos - 0.15);
    drawSkyShroom(29, 12, 22, 17.0, 34, -2.6 + sw1, sheenPos);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_entoloma_iso;
},
function(){
const coral_fungus_iso = (() => {
  // ホウキタケ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#24141c"), // 1 outline
    hex("#a44216"), // 2 deep burnt orange shade
    hex("#e0701a"), // 3 vivid orange mid
    hex("#fcac2a"), // 4 bright yellow-orange
    hex("#ffde5e"), // 5 warm golden tip
    hex("#fffac0"), // 6 luminous sequential glow tip
    hex("#ce9e5c"), // 7 paler fleshy base shade
    hex("#eec88c"), // 8 paler fleshy base light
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

  function drawTine(pts, w0, w1, litTip) {
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let c = g > 0.72 ? 5 : g > 0.35 ? 4 : 3;
            if (dx > r * 0.35 || dy > r * 0.5) c = Math.max(2, c - 1);
            if (litTip && g > 0.68) c = 6;
            px(layer, Math.round(x + dx), Math.round(y + dy), c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.6;
    const litIdx = Math.floor((t / N) * 7);
    grid.fill(0);

    // Stout 2:1 iso rounded pale-amber trunk base (no ground)
    layer.fill(0);
    for (let y = 52; y <= 67; y++) {
      const f = (67 - y) / 15;
      const rx = 6.8 + Math.sin(f * Math.PI * 0.8) * 4.8;
      const ry = rx * 0.45;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const dyArc = Math.sqrt(Math.max(0, 1 - u * u)) * ry * (1 - f * 0.3);
        px(layer, 40 + dx, Math.round(y + dyArc), u > 0.35 || f < 0.14 ? 7 : u < -0.25 ? 8 : 3);
      }
    }
    stampLayer();

    // Back tier of 3D fanning coral arms (elevated higher in iso perspective)
    layer.fill(0);
    drawTine([[34, 54], [24, 42], [17 + sw, 26]], 4.2, 2.3, litIdx === 0);
    drawTine([[24, 42], [21 + sw * 0.8, 32], [22 + sw, 18]], 3.3, 2.1, litIdx === 1);
    drawTine([[46, 54], [56, 42], [63 + sw, 26]], 4.2, 2.3, litIdx === 6);
    drawTine([[56, 42], [59 + sw * 0.8, 32], [58 + sw, 18]], 3.3, 2.1, litIdx === 5);
    stampLayer();

    // Middle tall coral boughs
    layer.fill(0);
    drawTine([[36, 52], [31, 36], [28 + sw * 0.9, 15]], 4.4, 2.3, litIdx === 2);
    drawTine([[31, 36], [35 + sw * 0.6, 25], [35 + sw, 11]], 3.1, 2.0, litIdx === 3);
    drawTine([[44, 52], [49, 36], [52 + sw * 0.9, 15]], 4.4, 2.3, litIdx === 4);
    drawTine([[49, 36], [45 + sw * 0.6, 25], [45 + sw, 11]], 3.1, 2.0, litIdx === 3);
    stampLayer();

    // Front shorter coral florets completing 3D bouquet volume
    layer.fill(0);
    drawTine([[33, 56], [26, 49], [19 + sw * 0.5, 40]], 3.5, 2.2, litIdx === 1);
    drawTine([[40, 56], [40 + sw * 0.4, 40], [40 + sw * 0.7, 25]], 3.9, 2.3, litIdx === 3);
    drawTine([[40 + sw * 0.4, 40], [36 + sw * 0.6, 34], [33 + sw * 0.8, 30]], 2.7, 1.9, litIdx === 2);
    drawTine([[40 + sw * 0.4, 40], [44 + sw * 0.6, 34], [47 + sw * 0.8, 30]], 2.7, 1.9, litIdx === 4);
    drawTine([[47, 56], [54, 49], [61 + sw * 0.5, 40]], 3.5, 2.2, litIdx === 5);
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_fungus_iso;
},
function(){
const lions_mane_fungus_iso = (() => {
  // ヤマブシタケ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#201a2a"), // 1 outline
    hex("#a4aec6"), // 2 cool spine shadow
    hex("#ced6e8"), // 3 soft white spine shade
    hex("#eef2fa"), // 4 creamy white spine mid
    hex("#ffffff"), // 5 pure snowy white highlight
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

  function drawStrand(x0, y0, len, w0, sw, sheen, sideShade) {
    for (let k = 0; k <= len; k++) {
      const f = k / len;
      const sx = x0 + sw * f * f;
      const sy = y0 + k;
      const hw = w0 * (1 - f * 0.85);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        let c = sideShade ? 3 : 4;
        if (dx > hw * 0.28 || f > 0.78) c = sideShade ? 2 : 3;
        if (dx > hw * 0.65) c = 2;
        if (!sideShade && (dx < -hw * 0.2 || (sheen && f < 0.55))) c = 5;
        px(layer, Math.round(sx + dx), sy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 16 + ((t / N) * 48);
    const cx = 40, asp = 0.48;
    grid.fill(0);

    // Sculpted 3D rounded pom-pom body angled in 2:1 iso
    layer.fill(0);
    for (let dy = -21; dy <= 18; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx / 25.5, dy / 20.5);
        if (d > 1.0) continue;
        let c = 4;
        if (dy > 6 || dx > 12) c = 2;
        else if (dy > 0 || dx > 5) c = 3;
        else if (dy < -8 && dx < 6) c = 5;
        if (Math.abs((cx + dx) - sheenX) < 6 && dy < 4) c = 5;
        px(layer, cx + dx, 33 + dy, c);
      }
    }
    stampLayer();

    // Cascading curved 3D tiers wrapping around front ellipse (side needles cool-shaded!)
    const tiers = [
      { n: 12, rx: 22.5, yBase: 38, lenMin: 10, lenMax: 22, w: 2.1, off: 0.0 },
      { n: 10, rx: 19.0, yBase: 28, lenMin: 9, lenMax: 16, w: 2.1, off: 0.6 },
      { n: 7,  rx: 13.5, yBase: 20, lenMin: 7, lenMax: 10, w: 2.0, off: 1.1 },
    ];
    for (const tr of tiers) {
      layer.fill(0);
      for (let i = 0; i < tr.n; i++) {
        const u = (i / (tr.n - 1)) * 2 - 1;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const x = cx + u * tr.rx;
        const y0 = tr.yBase + Math.round(arch * tr.rx * asp * 0.48);
        const len = Math.round(tr.lenMin + arch * (tr.lenMax - tr.lenMin) + (i % 2) * 2);
        const sw = Math.sin(ph - i * 0.5 + tr.off) * (2.2 - tr.off * 0.4);
        drawStrand(x, y0, len, tr.w, sw, Math.abs(x - sheenX) < 7, u > 0.32);
      }
      stampLayer();
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lions_mane_fungus_iso;
},
function(){
const ammonite_fossil_iso = (() => {
  // アンモナイトの化石 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#1e161a"), // 1 outline
    hex("#52463e"), // 2 rock matrix dark grey-brown
    hex("#7a6a5c"), // 3 rock matrix mid
    hex("#a08e7a"), // 4 rock highlight edge
    hex("#664e38"), // 5 spiral groove deep shadow
    hex("#9a7e5a"), // 6 shell rib mid warm brown
    hex("#caae84"), // 7 shell rib raised light buff
    hex("#ead6b2"), // 8 shell pale ridge highlight
    hex("#fffaf0"), // 9 crisp spiral white sheen wave
    hex("#3e342e"), // 10 deep right cliff side shadow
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.06;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const waveR = (t / N) * 26;
    const cx = 40, cy = 35, asp = 0.56, thick = 16;
    grid.fill(0);

    layer.fill(0);
    // Thick extruded 2:1 isometric rounded stone slab cliff sides (bottom -> top, shell only for speed!)
    for (let dy = -20; dy <= 20; dy++) {
      const sy = dy / asp;
      for (let dx = -31; dx <= 31; dx++) {
        const rx = dx * ca + sy * sa;
        const ry = -dx * sa + sy * ca;
        const ang = Math.atan2(ry, rx);
        const rockR = 28.0 + 2.0 * Math.sin(ang * 3 + 0.6) + 1.2 * Math.cos(ang * 5 - 0.8);
        const dist = Math.hypot(rx, ry);
        if (dist > rockR) continue;
        // Draw vertical cliff wall along outer rim & bottom slab
        if (dist > rockR - 3.6 || dy > 8) {
          for (let h = thick; h >= 1; h--) {
            let c = dx > 4 ? 10 : 2;
            if (h < 5 && dx < -4) c = 3;
            if (((dx * 5 + h * 7) & 15) === 0) c = c === 2 ? 10 : 2;
            if (h === 9) c = 10;
            px(layer, cx + dx, cy + dy + h, c);
          }
        }
        // Oblique 2:1 top surface with carved ammonite spiral relief!
        let c = 3;
        if (dist > rockR - 3.2 && (rx > 4 || ry > 4)) c = 2;
        else if (dist > rockR - 5.2 && rx < -2 && ry < -2) c = 4;
        if (c === 3 && ((dx * 7 + dy * 13) & 15) === 0) c = 2;
        if (dist <= 22.0) {
          const logR = Math.log(Math.max(1.2, dist));
          const sp = ((logR * 1.48 - (ang + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1;
          const rib = Math.sin(ang * 20 + logR * 6);
          if (sp < 0.14 || sp > 0.90) c = 5;
          else if (rib > 0.25) c = sp < 0.55 ? 8 : 7;
          else if (rib < -0.35) c = 5;
          else c = 6;
          if (rx > 7 && ry > 7 && c === 7) c = 6;
          if (Math.abs(dist - waveR) < 2.5 && sp >= 0.14 && sp <= 0.45) c = 9;
          if (dist < 3.0) c = 5;
        } else if (dist <= 23.6) {
          c = (rx < 0 && ry < 0) ? 2 : 4;
        }
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ammonite_fossil_iso;
},
function(){
const dino_footprint_iso = (() => {
  // 恐竜の足跡化石 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#221218"), // 1 outline
    hex("#52241c"), // 2 rock deep edge shadow
    hex("#8a4430"), // 3 dry reddish-brown rock mid
    hex("#b66648"), // 4 sunlit rock top surface
    hex("#d48a64"), // 5 crisp upper-left bevel highlight
    hex("#341614"), // 6 deep footprint abyssal shade
    hex("#622a20"), // 7 footprint sloped inner wall
    hex("#eec894"), // 8 dry drifting sand grain
    hex("#ffe8be"), // 9 sand grain highlight
    hex("#3c1a16"), // 10 deep right cliff side shadow
  ];

  const cx = 40, cy = 34, asp = 0.56, thick = 18;
  function inToe(pxX, pxY, x0, y0, x1, y1, r0, r1) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy;
    const t = Math.max(0, Math.min(1, ((pxX - x0) * vx + (pxY - y0) * vy) / len2));
    return Math.hypot(pxX - (x0 + vx * t), pxY - (y0 + vy * t)) <= r0 + (r1 - r0) * t;
  }
  function inPrint(wx, wy) {
    return (
      Math.hypot(wx / 6.8, (wy - 10) / 7.2) <= 1.0 ||
      inToe(wx, wy, 0, 6, 0, -21, 5.0, 0.9) ||
      inToe(wx, wy, -4, 8, -19, -12, 4.5, 0.9) ||
      inToe(wx, wy, 4, 8, 19, -12, 4.5, 0.9)
    );
  }

  // Precompute static sandstone block + footprint pixel list for ultra-fast frames
  const raw = new Uint8Array(S * S);
  const printList = [];
  for (let h = thick; h >= 1; h--) {
    for (let dy = -20; dy <= 20; dy++) {
      const wy = dy / asp;
      for (let dx = -32; dx <= 32; dx++) {
        const ang = Math.atan2(wy, dx);
        const rad = 28.0 + 2.8 * Math.sin(ang * 4 + 0.3) + 1.8 * Math.cos(ang * 5 - 0.7);
        if (Math.hypot(dx, wy) > rad) continue;
        const sx = cx + dx, sy = cy + dy + h;
        let c = dx > 3 ? 10 : 2;
        if (h < 6 && dx < -4) c = 3;
        if (h === 7 || h === 12) c = 10;
        if (((dx * 5 + h * 7) & 15) === 0 && c !== 10) c = 3;
        raw[sy * S + sx] = c;
      }
    }
  }
  for (let dy = -20; dy <= 20; dy++) {
    const wy = dy / asp;
    for (let dx = -32; dx <= 32; dx++) {
      const ang = Math.atan2(wy, dx);
      const rad = 28.0 + 2.8 * Math.sin(ang * 4 + 0.3) + 1.8 * Math.cos(ang * 5 - 0.7);
      if (Math.hypot(dx, wy) > rad) continue;
      const sx = cx + dx, sy = cy + dy;
      const idx = sy * S + sx;
      let c = 4;
      if (dx + wy > 18) c = 3;
      else if (dx + wy < -16) c = 5;
      if (((dx * 5 + dy * 9) & 15) === 0 && c === 4) c = 3;
      if (inPrint(dx, wy)) {
        const wall = !inPrint(dx + 1.5, wy + 1.5);
        printList.push([idx, wall ? 1 : 0, dx, wy]);
        c = 6;
      } else if (inPrint(dx - 1.5, wy - 1.5) || inPrint(dx, wy - 2)) {
        c = 5;
      }
      raw[idx] = c;
    }
  }
  const base32 = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (raw[i]) base32[i] = PAL[raw[i]];
      else if (raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S]) base32[i] = PAL[1];
    }
  }
  // Precompute shifted shadow states (-1, 0, +1)
  const pCols = [-1, 0, 1].map(sh => printList.map(([idx, wall, dx, wy]) => {
    const c = (wall || !inPrint(dx + 2.5 + sh, wy + 2.5)) ? 7 : 6;
    return [idx, PAL[c]];
  }));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shIdx = Math.round(Math.sin(ph)) + 1; // 0, 1, or 2
    data.set(base32);
    const list = pCols[shIdx];
    for (let i = 0; i < list.length; i++) data[list[i][0]] = list[i][1];

    const u = t / N;
    let wx, wy;
    if (u < 0.33) {
      const k = u / 0.33;
      wx = -16 + k * 16; wy = -9 + k * 17 - Math.sin(k * Math.PI) * 3;
    } else if (u < 0.66) {
      const k = (u - 0.33) / 0.33;
      wx = Math.sin(k * Math.PI) * 2.5; wy = 8 - k * 27;
    } else {
      const k = (u - 0.66) / 0.34;
      wx = k * 17; wy = -19 + k * 10 - Math.sin(k * Math.PI) * 2;
    }
    const gx = Math.round(cx + wx), gy = Math.round(cy + wy * asp);
    data[gy * S + gx] = PAL[9];
    data[gy * S + gx + 1] = PAL[8];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dino_footprint_iso;
},
function(){
const fern_fossil_iso = (() => {
  // シダ植物の化石 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#16161e"), // 1 outline
    hex("#3c404a"), // 2 dark grey shale shadow
    hex("#5e6470"), // 3 shale rock mid
    hex("#868e9c"), // 4 shale sunlit bevel
    hex("#bac4d6"), // 5 passing pale light band on shale
    hex("#e8f0fc"), // 6 bright passing light highlight
    hex("#1a1a22"), // 7 deep charcoal fern imprint
    hex("#2c2c36"), // 8 charcoal frond edge soften
    hex("#2b2e36"), // 9 deep right cleavage side shade
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);
  const cx = 40, cy = 35, thick = 13;

  // Build crisp pinnate ancient fern frond mask in slab local coords (u,v in -22..22)
  const MS = 49, HALF = 24;
  const fernMask = new Uint8Array(MS * MS);
  function mark(u, v, val) {
    const iu = Math.round(u + HALF), iv = Math.round(v + HALF);
    if (iu >= 1 && iu < MS - 1 && iv >= 1 && iv < MS - 1 && val > fernMask[iv * MS + iu]) {
      fernMask[iv * MS + iu] = val;
    }
  }
  // Central stem running straight across the wide horizontal diagonal of the iso slab (from lower-left to upper-right)
  for (let k = 0; k <= 44; k++) {
    const f = k / 44;
    const su = -17 + f * 34;
    const sv = 15 - f * 30 - Math.sin(f * Math.PI) * 1.5;
    mark(su, sv, 2);
    if (f < 0.72) mark(su + 0.6, sv, 2);
    // Clean spaced pairs of distinct fern leaflets (pinnae) fanning out perpendicular to stem
    if (k >= 6 && k <= 40 && k % 6 === 0) {
      const len = (1 - Math.abs(f - 0.42) * 1.4) * 11.5;
      for (const side of [-1, 1]) {
        const dx = side * 0.74, dy = -0.68 + (side < 0 ? 1.34 : 0);
        const dirA = Math.atan2(-30, 34) + side * 1.05;
        for (let j = 1; j <= Math.ceil(len); j++) {
          const lf = j / len;
          const lu = su + Math.cos(dirA) * j;
          const lv = sv + Math.sin(dirA) * j;
          mark(lu, lv, 2);
          const w = Math.sin(lf * Math.PI) * 1.15;
          if (w > 0.55) {
            mark(lu - Math.sin(dirA) * 0.9, lv + Math.cos(dirA) * 0.9, 1);
            mark(lu + Math.sin(dirA) * 0.9, lv - Math.cos(dirA) * 0.9, 1);
          }
        }
        void dx; void dy;
      }
    }
  }

  // Precompute static 2:1 iso shale slab + coordinate maps for fast per-frame sheen
  const base = new Uint8Array(S * S);
  const topDiag = new Int16Array(S * S).fill(-999);
  const topFern = new Uint8Array(S * S);

  for (let h = thick; h >= 1; h--) {
    for (let v = -22; v <= 22; v += 0.5) {
      for (let u = -22; u <= 22; u += 0.5) {
        const ang = Math.atan2(v, u);
        const lim = 20.0 + 1.5 * Math.sin(ang * 3 + 0.5) + 0.9 * Math.cos(ang * 5);
        if (Math.abs(u) > lim || Math.abs(v) > lim) continue;
        const sx = Math.round(cx + (u - v) * 0.80);
        const sy = Math.round(cy + (u + v) * 0.40 + h);
        if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) continue;
        let c = u > v ? 9 : 2;
        if (h === 4 || h === 9) c = 9;
        else if (h < 4 && u <= v) c = 3;
        layer[sy * S + sx] = c;
      }
    }
  }
  for (let v = -22; v <= 22; v += 0.5) {
    for (let u = -22; u <= 22; u += 0.5) {
      const ang = Math.atan2(v, u);
      const lim = 20.0 + 1.5 * Math.sin(ang * 3 + 0.5) + 0.9 * Math.cos(ang * 5);
      if (Math.abs(u) > lim || Math.abs(v) > lim) continue;
      const sx = Math.round(cx + (u - v) * 0.80);
      const sy = Math.round(cy + (u + v) * 0.40);
      if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) continue;
      let c = 3;
      if (u > lim - 2.6 || v > lim - 2.6) c = 2;
      else if (u < -lim + 3.2 && v < -lim + 3.2) c = 4;
      if ((((Math.round(u) * 3 + Math.round(v) * 7)) & 31) === 0 && c === 3) c = 2;
      const idx = sy * S + sx;
      layer[idx] = c;
      topDiag[idx] = Math.round(u + v * 0.75);
      const mu = Math.round(u + HALF), mv = Math.round(v + HALF);
      if (mu >= 0 && mu < MS && mv >= 0 && mv < MS) {
        topFern[idx] = Math.max(topFern[idx], fernMask[mv * MS + mu]);
      }
    }
  }
  // Bake 1px outline into base
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (layer[i]) base[i] = layer[i];
      else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const band = ((t / N) * 100) - 50;
    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (!c) { data[i] = 0; continue; }
      const d = topDiag[i];
      if (d > -900) {
        const dB = Math.abs(d - band);
        if (dB < 2.8) c = 6;
        else if (dB < 6.8 && c >= 3) c = 5;
        const m = topFern[i];
        if (m === 2) c = 7;
        else if (m === 1) c = dB < 6.8 ? 7 : 8;
      }
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fern_fossil_iso;
},
function(){
const petrified_wood_iso = (() => {
  // 珪化木 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#201218"), // 1 outline
    hex("#4c3a34"), // 2 petrified stone bark dark
    hex("#765c50"), // 3 stone bark mid
    hex("#9c8070"), // 4 stone bark light rim
    hex("#7e2622"), // 5 agate ring deep red-brown
    hex("#ba4a2c"), // 6 agate ring rust-red
    hex("#e48834"), // 7 agate ring glowing amber
    hex("#f4d2a2"), // 8 agate ring warm cream
    hex("#fffcf0"), // 9 crisp diagonal polished reflection
  ];

  const raw = new Uint8Array(S * S);
  const faceList = []; // [idx, baseC, diag]
  const layer = new Uint8Array(S * S);

  function stampIntoRaw() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          raw[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) raw[i] = layer[i];
    layer.fill(0);
  }

  // Bark cylinder extending back-right in 2:1 iso
  for (let s = 26; s >= 0; s--) {
    const ox = 29 + s * 0.92, oy = 32 + s * 0.46;
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const u = dx * 0.88 - dy * 0.48;
        const v = dx * 0.48 + dy * 0.88;
        const ang = Math.atan2(v, u);
        const bump = 1 + 0.08 * Math.sin(ang * 7);
        if (Math.hypot(u / (19.5 * bump), v / (15.5 * bump)) > 1.0) continue;
        let c = 3;
        if (v > 3 || s > 18) c = 2;
        else if (u < -7 && v < 0) c = 4;
        if (Math.round(ang * 6) % 2 === 0 && Math.hypot(u / 19.5, v / 15.5) > 0.85) c = 2;
        const sx = Math.round(ox + dx), sy = Math.round(oy + dy);
        if (sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2) layer[sy * S + sx] = c;
      }
    }
  }
  stampIntoRaw();

  // Polished cross-section face
  const fcx = 29, fcy = 32;
  for (let dy = -22; dy <= 22; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const u = dx * 0.88 - dy * 0.48;
      const v = dx * 0.48 + dy * 0.88;
      const ang = Math.atan2(v, u);
      const bump = 1 + 0.07 * Math.sin(ang * 7 + 0.4);
      const d = Math.hypot(u / (19.5 * bump), v / (15.5 * bump));
      if (d > 1.0) continue;
      const sx = fcx + dx, sy = fcy + dy;
      const idx = sy * S + sx;
      if (d > 0.83) {
        layer[idx] = (u < -3 && v < -2) ? 4 : (v > 4 ? 2 : 3);
      } else {
        const ring = (d * 6.5 + 0.22 * Math.sin(ang * 3)) % 1;
        let c = d < 0.14 ? 5 : ring < 0.24 ? 5 : ring < 0.52 ? 6 : ring < 0.78 ? 7 : 8;
        layer[idx] = c;
        faceList.push([idx, c, dx + dy * 0.85]);
      }
    }
  }
  stampIntoRaw();

  const base32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) base32[i] = PAL[raw[i]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t / N) * 86) - 24;
    data.set(base32);
    for (let i = 0; i < faceList.length; i++) {
      const [idx, baseC, diag] = faceList[i];
      const dS = Math.abs(diag - sheenPos);
      if (dS < 2.5) data[idx] = PAL[9];
      else if (dS < 5.0 && baseC >= 6) data[idx] = PAL[8];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petrified_wood_iso;
},
function(){
const desert_rose_stone_iso = (() => {
  // 砂漠のバラ (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#24181a"), // 1 outline
    hex("#886044"), // 2 deep warm sand shadow
    hex("#b88e66"), // 3 sand-beige mid
    hex("#dcba90"), // 4 pale sand crystal blade
    hex("#f4e0bc"), // 5 bright frosted sand edge
    hex("#fffff4"), // 6 crisp white sparkle glint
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

  function drawIsoBlade(cx, cy, rx, ry, ang, thick, glint) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * thick;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          const d = Math.hypot(u / rx, v / ry);
          if (d > 1.0) continue;
          let c = 2;
          if (pass === 0) {
            c = 3;
            if (d > 0.80) c = (dy < 2 && dx < 4) ? 5 : 4;
            else if (dy > 2 || dx > 5) c = 2;
            else if (dy < -2 && d < 0.72) c = 4;
            if (glint && d > 0.72 && dy < 0) c = 6;
            if (c === 3 && ((dx * 7 + dy * 11) & 15) === 0) c = 2;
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
    const tilt = Math.sin(ph) * 0.06;
    const gIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    const cx = 40, cy = 40;
    // Clustered interlocking 3D thin gypsum crystal blades set at varied oblique 2:1 angles
    const blades = [
      { ox: 0,   oy: -12, rx: 17, ry: 10, a: 0.05,  th: 3 },
      { ox: -15, oy: -7,  rx: 15, ry: 9,  a: -0.68, th: 3 },
      { ox: 15,  oy: -7,  rx: 15, ry: 9,  a: 0.68,  th: 3 },
      { ox: -18, oy: 5,   rx: 14, ry: 8,  a: -0.22, th: 3 },
      { ox: 18,  oy: 5,   rx: 14, ry: 8,  a: 0.22,  th: 3 },
      { ox: -8,  oy: 13,  rx: 15, ry: 8,  a: 0.42,  th: 4 },
      { ox: 9,   oy: 13,  rx: 15, ry: 8,  a: -0.42, th: 4 },
      { ox: 0,   oy: 1,   rx: 13, ry: 7.5,a: -0.15, th: 3 },
      { ox: -6,  oy: -3,  rx: 9.5,ry: 5.5,a: 0.85,  th: 2 },
      { ox: 5,   oy: 2,   rx: 9.5,ry: 5.5,a: -0.72, th: 2 },
    ];
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      drawIsoBlade(cx + b.ox * ca - b.oy * sa, cy + b.ox * sa + b.oy * ca, b.rx, b.ry, b.a + tilt, b.th, (i % 8) === gIdx);
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rose_stone_iso;
}
]);
