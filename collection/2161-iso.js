window.pixelBatch("2161-iso",[
function(){
const beefbowl_iso = (() => {
  // 牛丼　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201422",
    b: "#141d3e", B: "#213162", M: "#364f8c", L: "#5e80bd", G: "#9abae4",
    c: "#b0b2c6", C: "#e0e2ec", W: "#fcfaf4",
    r: "#c2c6d2", R: "#e6e8ec", Q: "#fffcf2",
    d: "#421c14", D: "#6b2f1d", H: "#96482a", J: "#c26c3e", T: "#e2985c", S: "#ffeaba",
    o: "#9c661c", O: "#cc922e", Y: "#eec052", I: "#fce48a", F: "#fff8cc",
    s: "#d0def0", Z: "#f4f9ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shinePhase = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    const cx = 41, rimY = 39, botY = 66;
    const topRx = 29.0, aspect = 0.43;

    // 1. Foot ring
    for (let y = botY - 5; y <= botY + 4; y++) {
      const f = (y - (botY - 5)) / 9;
      const hw = 14.5 - f * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * 4.2;
        if (y > botArc) continue;
        put(y > botArc - 1.5 ? "b" : u < -0.35 ? "L" : u > 0.4 ? "b" : "B", x, y);
      }
    }

    // 2. Curved indigo vertical-striped ceramic donburi bowl exterior
    for (let y = rimY - 2; y <= botY - 2; y++) {
      const v = Math.max(0, Math.min(1, (y - rimY) / (botY - 2 - rimY)));
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.25)));
      const hw = Math.max(14.5, topRx * (0.48 + 0.52 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rimArc = rimY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (topRx * aspect);
        if (y < rimArc - 0.5) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const stripe = Math.sin(ang * 10.5);
        const isCream = stripe > 0.50;
        const isDeep = stripe < -0.58;
        let c;
        if (isCream) {
          c = u < -0.25 ? "W" : u < 0.35 ? "C" : "c";
        } else if (u < -0.52) {
          c = "L";
        } else if (u < -0.1) {
          c = isDeep ? "B" : "M";
        } else if (u < 0.38) {
          c = isDeep ? "b" : "B";
        } else {
          c = "b";
        }
        // Glossy vertical ceramic reflection on left belly
        if (u > -0.68 && u < -0.50 && v > 0.14 && v < 0.68) c = isCream ? "W" : "G";
        // Thick cream top rim band
        if (y < rimArc + 2.4) c = u < -0.2 ? "W" : u < 0.45 ? "C" : "c";
        if (v > 0.84) c = "b";
        put(c, x, y);
      }
    }

    // 3. Back interior rim lip visible behind mound
    for (let y = rimY - Math.ceil(topRx * aspect) - 1; y <= rimY + 2; y++) {
      for (let x = Math.ceil(cx - topRx); x <= Math.floor(cx + topRx); x++) {
        const nx = (x - cx) / topRx;
        const ny = (y - rimY) / (topRx * aspect);
        const d = nx * nx + ny * ny;
        if (d > 1.0 || ny > 0.12) continue;
        put(d > 0.83 ? (nx < 0.15 ? "W" : "C") : d > 0.72 ? "B" : "c", x, y);
      }
    }

    // 4. White fluffy rice mound peeking above rim edge
    const rRx = topRx - 2.6;
    for (let y = rimY - 14; y <= rimY + 12; y++) {
      for (let x = Math.ceil(cx - rRx); x <= Math.floor(cx + rRx); x++) {
        const nx = (x - cx) / rRx;
        const ny = (y - (rimY + 1)) / 13.5;
        const rimArc = rimY + Math.sqrt(Math.max(0, 1 - nx * nx * 0.96)) * (topRx * aspect - 0.8);
        if (y >= rimArc) continue;
        if (nx * nx + ny * ny > 0.96) continue;
        const g = Math.sin(x * 1.45 + Math.cos(y * 1.1) * 1.3) + Math.cos(y * 1.85 - x * 0.4);
        let c = g > 0.68 ? "Q" : g < -0.8 ? "r" : "R";
        if (ny > 0.35 && g < 0.25) c = "r";
        put(c, x, y);
      }
    }

    const rimLimit = (x) => rimY + Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (topRx - 1.5), 2) * 0.95)) * (topRx * aspect - 0.9);
    function tPut(x, y, c) {
      const xi = Math.round(x), yi = Math.round(y);
      if (yi < rimLimit(xi)) put(c, xi, yi);
    }

    function beefSlice(x0, y0, xm, ym, x1, y1, w, idx) {
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps, mu = 1 - u;
        const px = mu * mu * x0 + 2 * mu * u * xm + u * u * x1;
        const py = mu * mu * y0 + 2 * mu * u * ym + u * u * y1;
        const ww = w * (0.68 + 0.35 * Math.sin(u * Math.PI));
        const ri = Math.ceil(ww);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > ww) continue;
            const fold = Math.sin(u * 7 + idx * 1.9 + dx * 0.45);
            let c = "H";
            if (d > ww - 1.1 && dy > 0) c = "d";
            else if (dy < -ww * 0.35) c = fold > 0.2 ? "T" : "J";
            else if (dy > ww * 0.28 || fold < -0.55) c = "D";
            const gDist = Math.abs((px + dx - (cx - 19 + shinePhase * 38)) * 0.7 + (py + dy - (rimY - 6)) * 0.6);
            if (gDist < 2.2 && dy < 0.2 && fold > -0.1) c = "S";
            else if (gDist < 4.0 && dy < 0.4 && fold > 0.35) c = "T";
            tPut(px + dx, py + dy, c);
          }
        }
      }
    }

    function onionStrip(x0, y0, xm, ym, x1, y1, w, idx) {
      const steps = 24;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps, mu = 1 - u;
        const px = mu * mu * x0 + 2 * mu * u * xm + u * u * x1;
        const py = mu * mu * y0 + 2 * mu * u * ym + u * u * y1;
        const ww = w * (0.65 + 0.38 * Math.sin(u * Math.PI));
        const ri = Math.ceil(ww);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > ww) continue;
            let c = "O";
            if (d > ww - 0.85 && dy > 0.2) c = "o";
            else if (dy < -ww * 0.25) c = "I";
            else if (d < ww * 0.48 && (idx % 2 === 0)) c = "Y";
            const gDist = Math.abs(px + dx - (cx - 17 + shinePhase * 36) + (py + dy - rimY) * 0.5);
            if (gDist < 2.1 && dy < 0) c = "F";
            tPut(px + dx, py + dy, c);
          }
        }
      }
    }

    // 5. Overlapping glossy sliced beef & translucent golden onions
    beefSlice(cx - 22, rimY - 2, cx - 10, rimY - 13, cx + 2, rimY - 7, 4.0, 1);
    onionStrip(cx - 6, rimY - 10, cx + 4, rimY - 17, cx + 17, rimY - 9, 2.5, 2);
    beefSlice(cx + 3, rimY - 8, cx + 14, rimY - 14, cx + 24, rimY - 3, 4.0, 3);
    onionStrip(cx - 19, rimY - 1, cx - 8, rimY - 9, cx + 3, rimY - 4, 2.5, 4);
    beefSlice(cx - 13, rimY - 1, cx - 1, rimY - 12, cx + 12, rimY - 4, 4.3, 5);
    onionStrip(cx - 2, rimY - 5, cx + 9, rimY - 11, cx + 20, rimY - 1, 2.4, 6);
    beefSlice(cx - 20, rimY + 2, cx - 9, rimY - 5, cx + 1, rimY + 2, 3.8, 7);
    beefSlice(cx, rimY + 1, cx + 10, rimY - 6, cx + 21, rimY + 2, 3.8, 8);
    onionStrip(cx - 11, rimY - 2, cx - 1, rimY - 7, cx + 8, rimY - 1, 2.3, 9);
    beefSlice(cx - 6, rimY + 2, cx + 2, rimY - 3, cx + 11, rimY + 3, 3.2, 10);
    onionStrip(cx - 11, rimY - 8, cx - 2, rimY - 14, cx + 7, rimY - 8, 2.2, 11);

    // 6. 1px dark chromatic outline
    const out = ink.slice();
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!ink[i] && (ink[i - 1] || ink[i + 1] || ink[i - size] || ink[i + size])) out[i] = "K";
      }
    }

    // 7. Three delicate rising steam wisps (post-outline, crisp opaque pixels)
    const strands = [
      { bx: 28, by: 26, h: 17, off: 0.0, amp: 2.0 },
      { bx: 41, by: 23, h: 19, off: 2.1, amp: 2.3 },
      { bx: 53, by: 27, h: 15, off: 4.2, amp: 1.8 }
    ];
    for (const st of strands) {
      const lift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy0 = st.by - Math.round(lift * 3);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.72 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy0 - k);
        if (y < 6 || y >= size - 4) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.55 ? "s" : "Z";
        if (u < 0.62 && x + 1 < size - 4 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.35 ? "Z" : "s";
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beefbowl_iso;
},
function(){
const ochazuke_iso = (() => {
  // お茶漬け　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1c1e24",
    c: "#365852", C: "#528278", M: "#7aaea0", L: "#a8d6c8", G: "#d6f0e8", W: "#f4faf6",
    k: "#a89e8a", Y: "#cec2ac",
    t: "#7a9e54", T: "#a2c66e", U: "#c2e08c", V: "#e0f4b8", Z: "#f6fee2",
    r: "#bac4b8", R: "#e0e8de", Q: "#fcfcf4",
    n: "#16221a", N: "#243828", P: "#3a543a",
    a: "#a8702a", A: "#e0a842", J: "#fad876", S: "#fff2ba"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    const cx = 41, rimY = 38, botY = 63;
    const rx = 31.0, ry = 15.2;

    // 1. Warm unglazed clay shallow foot ring
    for (let y = botY - 4; y <= botY + 3; y++) {
      const f = (y - (botY - 4)) / 7;
      const hw = 13.8 - f * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * 3.6;
        if (y > botArc) continue;
        put(y > botArc - 1.4 ? "k" : u < -0.2 ? "Y" : "k", x, y);
      }
    }

    // 2. Flared shallow celadon chawan bowl exterior
    for (let y = rimY; y <= botY - 1; y++) {
      const v = (y - rimY) / (botY - 1 - rimY);
      const curve = Math.pow(Math.max(0, 1 - v * v), 0.52);
      const hw = Math.max(13.8, rx * curve);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rimArc = rimY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * ry;
        if (y < rimArc - 0.5) continue;
        let c = u < -0.58 ? "L" : u < -0.1 ? "M" : u < 0.45 ? "C" : "c";
        if (u > -0.68 && u < -0.50 && v > 0.16 && v < 0.62) c = "G";
        if (v > 0.85) c = "c";
        if ((x - cx) % 9 === 0 && v > 0.15 && v < 0.78 && Math.abs(u) < 0.5) c = u < 0 ? "L" : "C";
        put(c, x, y);
      }
    }

    // 3. Thick wide celadon glaze rim lip
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0 || d < 0.66) continue;
        if (d >= 0.78) {
          let c = ny < -0.25 ? (nx < 0.25 ? "G" : "L") : nx < -0.55 ? "W" : ny > 0.55 ? (nx < 0 ? "G" : "M") : "M";
          if (d > 0.94 && ny > 0.2) c = "c";
          put(c, x, y);
        } else {
          put(ny < 0 ? "C" : "M", x, y);
        }
      }
    }

    // 4. Thin green tea pool with expanding concentric ripples
    const trx = 25.8, try_ = 12.2;
    const p1 = (t / N) % 1, p2 = (t / N + 0.5) % 1;
    for (let y = Math.round(rimY - try_); y <= Math.round(rimY + try_); y++) {
      for (let x = Math.round(cx - trx); x <= Math.round(cx + trx); x++) {
        const nx = (x - cx) / trx, ny = (y - rimY) / try_;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let c = d > 0.88 ? (ny < 0 ? "t" : "U") : (ny < -0.2 && nx < 0.3) ? "U" : "T";
        const r1 = 0.42 + p1 * 0.54, r2 = 0.42 + p2 * 0.54;
        if ((Math.abs(d - r1) < 0.048 && p1 < 0.88) || (Math.abs(d - r2) < 0.042 && p2 < 0.88)) {
          c = ny < 0.15 ? "Z" : "V";
        }
        if (ny > 0.25 && nx < -0.25 && d > 0.66 && d < 0.78) c = "V";
        put(c, x, y);
      }
    }

    // 5. White rice mound centered inside shallow tea
    const mrx = 16.0, topY = rimY - 13, baseY = rimY + 3.0;
    for (let y = topY; y <= baseY + 3; y++) {
      for (let x = Math.round(cx - mrx); x <= Math.round(cx + mrx); x++) {
        const nx = (x - cx) / mrx;
        const ny = (y - (baseY - 2.6)) / 13.0;
        if (ny > 0.34 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92))) continue;
        const dome = nx * nx + (ny < 0 ? ny * ny * 0.95 : ny * ny * 1.9);
        if (dome > 0.92) continue;
        const g = Math.sin(x * 1.55 + Math.sin(y * 1.2) * 1.1) + Math.cos(y * 1.95 - x * 0.5);
        let c = y > baseY - 0.5 ? "r" : g > 0.62 ? "Q" : g < -0.78 ? "r" : "R";
        if (ny < -0.35 && nx < 0.2 && g > -0.3) c = "Q";
        if (dome > 0.76 && y < baseY) c = "r";
        put(c, x, y);
      }
    }

    // 6. Crisscrossed shredded dark nori strips resting atop mound
    const strips = [
      [cx - 7, rimY - 10, cx + 1, rimY - 9],
      [cx - 2, rimY - 12, cx + 6, rimY - 7],
      [cx - 9, rimY - 7, cx - 1, rimY - 4],
      [cx, rimY - 7, cx + 8, rimY - 5],
      [cx - 4, rimY - 5, cx + 4, rimY - 2],
      [cx - 1, rimY - 11, cx + 2, rimY - 4]
    ];
    for (let s = 0; s < strips.length; s++) {
      const [x0, y0, x1, y1] = strips[s];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (s % 2 === 0 ? -0.9 : 0.7);
        put((i % 5 === 1 && s < 4) ? "P" : ((i + s) % 3 === 0 ? "n" : "N"), px, py);
        if (i > 1 && i < 13) put("n", px, py + 1);
      }
    }

    // 7. Tiny toasted golden arare bobbing in tea around mound
    const crackers = [
      [cx - 18, rimY - 2, 0.0], [cx - 16, rimY + 6, 1.7], [cx - 7, rimY + 8, 3.1],
      [cx + 10, rimY + 7, 4.5], [cx + 18, rimY + 2, 2.3], [cx + 17, rimY - 4, 5.2], [cx - 12, rimY - 7, 0.9]
    ];
    for (const [ax, ay0, ph] of crackers) {
      const ay = ay0 + Math.round(Math.sin(phase * 2 + ph) * 0.8);
      for (let dx = -2; dx <= 2; dx++) put("t", ax + dx, ay + 2);
      put("a", ax - 1, ay + 1); put("A", ax, ay + 1); put("a", ax + 1, ay + 1);
      put("A", ax - 1, ay); put("J", ax, ay); put("A", ax + 1, ay);
      put(Math.sin(phase * 2 + ph) > 0.35 ? "S" : "J", ax, ay - 1);
    }
    put("J", cx - 6, rimY - 3); put("a", cx - 5, rimY - 3);
    put("J", cx + 6, rimY - 4); put("a", cx + 7, rimY - 4);

    // 1px dark chromatic outline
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
return ochazuke_iso;
},
function(){
const yakisoba_iso = (() => {
  // 焼きそば　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221620",
    p: "#8692ae", P: "#b0bcd4", M: "#d6deee", L: "#f0f4fa", W: "#fffef8",
    d: "#481e12", D: "#7a3a1a", H: "#a85826", J: "#d4823c", T: "#f0b062", S: "#ffecba",
    g: "#42761a", G: "#7abc2a", U: "#b2e852", Y: "#e0fc98",
    c: "#b23a12", C: "#ec6c1e", O: "#ffb052",
    s: "#d2e0f2", Z: "#f5faff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shinePhase = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    const cx = 41, cy = 49;
    const rx = 31.5, ry = 15.8;

    // 1. Thick oval white ceramic plate base lip
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 6); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.0)) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          put(y > cy + ry + 2.2 ? "p" : nx < -0.32 ? "L" : "P", x, y);
        }
      }
    }

    // 2. Concave white oval plate surface & raised curved rim
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = d > 0.88 ? (ny < 0.1 || nx < -0.3 ? "W" : "M") : d > 0.72 ? (ny < 0 ? "P" : "M") : (nx < 0.15 ? "L" : "M");
        if (ny > 0.62 && d < 0.92 && d > 0.80) c = "W";
        put(c, x, y);
      }
    }

    // 3. Yakisoba noodle mound base
    const mrx = 24.5, mcy = cy - 5;
    for (let y = mcy - 19; y <= mcy + 11; y++) {
      for (let x = Math.round(cx - mrx); x <= Math.round(cx + mrx); x++) {
        const nx = (x - cx) / mrx, ny = (y - (mcy - 1.5)) / 16.2;
        if (ny > 0.74 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))) continue;
        const hill = nx * nx + Math.pow(ny < 0 ? ny * 0.98 : ny * 1.32, 2);
        const lump = Math.sin(x * 0.55) * 0.08 + Math.cos(x * 0.9 + y * 0.4) * 0.05;
        if (hill + lump <= 0.96) put(ny > 0.42 ? "d" : "D", x, y);
      }
    }

    // 4. Tangled wavy brown sauce yakisoba noodle strands with moving sauce sheen
    const strands = [
      [-20, 2, -10, -6, -2, 2, 8, -3], [-18, -2, -7, -11, 2, -3, 14, -9],
      [-14, -9, -4, -15, 6, -8, 16, -3], [-21, 5, -9, 2, 1, 8, 15, 4],
      [-13, 7, -2, 2, 8, 8, 20, 3], [-8, -13, 0, -17, 10, -11, 17, -5],
      [-3, -9, 5, -14, 14, -6, 21, -1], [-17, 0, -5, -6, 4, 1, 18, -3],
      [-9, 3, 1, -2, 10, 4, 20, 0], [-20, 1, -13, -7, -5, -1, 4, -6],
      [-15, 6, -6, -1, 3, 5, 12, 1], [-6, -4, 2, -10, 11, -3, 19, 2],
      [-10, -11, -2, -7, 6, -15, 14, -9], [-18, 4, -10, 8, -1, 2, 10, 7]
    ];
    const shineX = cx - 20 + shinePhase * 40;
    for (let s = 0; s < strands.length; s++) {
      const a = strands[s];
      for (let i = 0; i <= 32; i++) {
        const u = i / 32, mu = 1 - u;
        const x = cx + mu * mu * mu * a[0] + 3 * mu * mu * u * a[2] + 3 * mu * u * u * a[4] + u * u * u * a[6];
        const y = mcy + mu * mu * mu * a[1] + 3 * mu * mu * u * a[3] + 3 * mu * u * u * a[5] + u * u * u * a[7] + Math.sin(u * Math.PI * 3 + s) * 1.15;
        const sheen = Math.abs((x - shineX) * 0.78 + (y - (mcy - 5)) * 0.5) < 3.0;
        put("d", x, y + 1.5);
        put("H", x, y + 0.5);
        put(sheen && (i % 3 !== 0) ? "S" : (u > 0.15 && u < 0.85 ? "J" : "H"), x, y - 0.5);
        if (y < mcy + 3 && s % 2 === 0) put(sheen ? "S" : "T", x, y - 1.2);
      }
    }

    // 5. Crisp ruffled yellow-green cabbage chunks & orange carrot slivers
    const cabbages = [
      [cx - 13, mcy - 3, 3.8, 2.7, -0.35], [cx + 7, mcy - 9, 3.6, 2.6, 0.42],
      [cx + 12, mcy + 3, 3.3, 2.4, -0.25], [cx - 1, mcy - 12, 3.2, 2.3, 0.25], [cx - 3, mcy + 4, 3.2, 2.2, 0.35]
    ];
    for (const [bx, by, w, h, rot] of cabbages) {
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
          const ruff = Math.sin(lx * 1.4 + ly * 1.2) * 0.4;
          if (Math.abs(lx) > w + ruff || Math.abs(ly) > h + ruff * 0.6) continue;
          const isEdge = Math.abs(lx) > w - 0.7 || Math.abs(ly) > h - 0.7;
          let c = isEdge && dy >= 0 ? "g" : ly < -0.5 ? "U" : "G";
          if (Math.abs(lx) < w - 1.5 && ly < -0.6) c = "Y";
          if (Math.abs(lx + ly * 0.4) < 0.45 && ly < 1.2) c = "Y";
          put(c, bx + dx, by + dy);
        }
      }
    }
    const carrots = [
      [cx - 9, mcy - 8, cx - 1, mcy - 5], [cx + 1, mcy - 2, cx + 9, mcy - 4],
      [cx - 17, mcy + 2, cx - 9, mcy + 4], [cx + 5, mcy + 5, cx + 14, mcy + 3], [cx + 11, mcy - 5, cx + 18, mcy - 1]
    ];
    for (const [x0, y0, x1, y1] of carrots) {
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        put("c", px, py + 1);
        put(u > 0.2 && u < 0.72 ? "O" : "C", px, py);
      }
    }

    // 1px dark chromatic outline
    const out = ink.slice();
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!ink[i] && (ink[i - 1] || ink[i + 1] || ink[i - size] || ink[i + size])) out[i] = "K";
      }
    }

    // Rising steam wisps
    const wisps = [
      { bx: 28, by: 26, h: 17, off: 0.2, amp: 2.0 },
      { bx: 41, by: 21, h: 16, off: 2.4, amp: 2.2 },
      { bx: 54, by: 27, h: 16, off: 4.5, amp: 1.8 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 3);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.7 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6 || y >= size - 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.56 ? "s" : "Z";
        if (u < 0.62 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.35 ? "Z" : "s";
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yakisoba_iso;
},
function(){
const sashimi_iso = (() => {
  // 刺身　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2a101c", d: "#520e1c", D: "#7a1626", B: "#9c2030",
    R: "#ba2432", M: "#d8343e", L: "#ee4e52", H: "#fc7674",
    p: "#f49894", P: "#ffc6c0", s: "#ffe8e4", W: "#fffcf8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const flexAmt = Math.sin(phase) * 2.4;
    const sheenPos = (t / N) * 1.35 - 0.18;

    const cx = 39.5, cy = 38.0;
    const ux = 0.83, uy = -0.55;
    const nx = 0.55, ny = 0.83;
    const halfLen = 30.0, thickDepth = 12.0;

    // 1. Thick extruded deep ruby side wall of maguro akami slice
    for (let iu = -64; iu <= 64; iu++) {
      const u = iu / 64;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 13.0 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      for (let d = thickDepth; d >= 0; d -= 0.7) {
        for (let iv = -24; iv <= 24; iv++) {
          const v = iv / 24;
          const px = bx + v * hw * nx + d * 0.16;
          const py = by + v * hw * ny + d;
          let c = d > thickDepth - 2.6 ? "d" : (d < 2.5 && v > 0.4 ? "B" : "D");
          if (((Math.round(iu * 0.35 + d * 0.4)) % 7 === 0) && d < thickDepth - 2.0) c = "d";
          put(c, px, py);
        }
      }
    }

    // 2. Moist vibrant red top cut face with delicate diagonal pale sinew striations
    for (let iu = -64; iu <= 64; iu++) {
      const u = iu / 64;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 13.0 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      for (let iv = -24; iv <= 24; iv++) {
        const v = iv / 24;
        const px = bx + v * hw * nx;
        const py = by + v * hw * ny;
        let c = v < -0.58 ? "L" : v > 0.56 ? "R" : "M";
        if (u < -0.45 && v > 0.2) c = "R";
        if (v < -0.78) c = "H";

        const sCoord = u * 4.2 + v * 1.25 + Math.sin(v * 2.4 + u * 0.6) * 0.25;
        const sMod = sCoord - Math.floor(sCoord);
        if (Math.abs(u) < 0.88 && Math.abs(v) < 0.88) {
          if (Math.abs(sMod - 0.5) < 0.048) c = v < 0.12 ? "P" : "p";
          else if (Math.abs(sMod - 0.5) < 0.095 && v < -0.05) c = "H";
        }

        const su = (u + 1) * 0.5;
        const sheenDist = Math.abs(su - sheenPos + v * 0.16);
        if (sheenPos > -0.1 && sheenPos < 1.15) {
          if (sheenDist < 0.048 && v < 0.42) c = "W";
          else if (sheenDist < 0.11 && v < 0.55) c = c === "P" ? "W" : "s";
          else if (sheenDist < 0.16 && v < 0.2 && (c === "R" || c === "M" || c === "L")) c = "H";
        }
        if (v < -0.82 && u > -0.62 && u < 0.52) c = Math.abs(u) < 0.22 ? "s" : "H";
        put(c, px, py);
      }
    }

    // Crisp dark edge seam along front cut lip
    for (let iu = -58; iu <= 58; iu++) {
      const u = iu / 58;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 13.0 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      put("d", cx + u * halfLen * ux + bend * nx + hw * nx, cy + u * halfLen * uy + bend * ny + hw * ny + 0.8);
    }

    // 1px dark chromatic outline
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
return sashimi_iso;
},
function(){
const cornsoup_iso = (() => {
  // コーンポタージュ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221c2c",
    c: "#7a86a2", C: "#a8b4ce", M: "#d4dcec", L: "#f0f4fa", W: "#fffef8",
    s: "#ba7814", S: "#e0a020", Y: "#f6c838", I: "#ffe46c",
    p: "#fff4c8", P: "#fffdf0",
    k: "#d68410", O: "#f8c222", G: "#ffee7c", B: "#fffad4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  function drawEar(side, cx, yMid) {
    const ex = cx + side * 26.5;
    for (let dy = -5; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const nx = dx / 6.6, ny = dy / 4.8;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = dy < -1.5 ? (side < 0 ? "W" : "L") : dy > 1.8 ? (side < 0 ? "C" : "c") : (side < 0 ? "L" : "M");
        if (Math.abs(nx) < 0.35 && dy > -0.3 && dy < 2.5) c = "c";
        put(c, ex + dx, yMid + dy);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const spin = (t / N) * Math.PI * 2;

    const cx = 41, rimY = 33, botY = 63;
    const rx = 25.5, ry = 12.0;

    // 1. Thick bistro ear handles on left & right
    drawEar(-1, cx, rimY + 9.0);
    drawEar(1, cx, rimY + 9.0);

    // 2. Foot ring
    for (let y = botY - 4; y <= botY + 3; y++) {
      const f = (y - (botY - 4)) / 7;
      const hw = 14.5 - f * 1.3;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
        if (y > botArc) continue;
        put(y > botArc - 1.4 ? "c" : u < -0.25 ? "M" : "C", x, y);
      }
    }

    // 3. Rounded white ceramic soup cup exterior
    for (let y = rimY; y <= botY - 1; y++) {
      const v = (y - rimY) / (botY - 1 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(14.5, rx * (0.56 + 0.44 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rimArc = rimY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * ry;
        if (y < rimArc - 0.5) continue;
        let c = u < -0.55 ? "W" : u < 0.1 ? "L" : u < 0.55 ? "M" : "C";
        if (u > 0.72 || v > 0.85) c = "c";
        if (u > -0.68 && u < -0.44 && v > 0.15 && v < 0.65) c = "W";
        if (Math.abs(v - 0.18) < 0.05 && Math.abs(u) < 0.7) c = u < 0 ? "M" : "C";
        put(c, x, y);
      }
    }

    // 4. Cup top rim ellipse
    for (let y = Math.round(rimY - ry - 1.5); y <= Math.round(rimY + ry + 1.5); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0 || d < 0.64) continue;
        if (d >= 0.76) {
          let c = (ny > 0.4 && nx > 0.3) || (ny < -0.4 && nx > 0.4) ? "M" : "W";
          if (d > 0.93 && ny > 0.15) c = "C";
          put(c, x, y);
        } else {
          put(ny < 0 ? "C" : "M", x, y);
        }
      }
    }

    // 5. Velvety yellow corn potage surface with rotating cream spiral swirl
    const srx = 21.8, sry = 9.6;
    for (let y = Math.round(rimY - sry); y <= Math.round(rimY + sry); y++) {
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = r > 0.86 ? (ny < 0.1 ? "s" : "S") : (r > 0.70 && ny < -0.15) ? "S" : (nx < -0.25 && ny > -0.1 && ny < 0.55) ? "I" : "Y";
        const ang = Math.atan2(ny, nx) - spin;
        const sp = Math.sin(r * 13.5 - ang);
        if (r > 0.06 && r < 0.76 && sp > 0.66 - (1 - r) * 0.16) c = sp > 0.82 ? "P" : "p";
        else if (r <= 0.10) c = "P";
        put(c, x, y);
      }
    }

    // Floating plump corn kernels
    const kernels = [[0.42, 0.3], [0.60, 1.85], [0.35, 3.0], [0.64, 4.15], [0.50, 5.35]];
    for (const [rad, ang0] of kernels) {
      const a = ang0 + spin * 0.18;
      const kx = Math.round(cx + Math.cos(a) * srx * rad);
      const ky = Math.round(rimY + Math.sin(a) * sry * rad);
      put("k", kx - 1, ky + 1); put("k", kx, ky + 1); put("k", kx + 1, ky + 1);
      put("O", kx - 1, ky); put("G", kx, ky); put("O", kx + 1, ky);
      put("G", kx, ky - 1);
    }

    // Tiny popping bubbles
    const bubbles = [[cx - 11, rimY + 2, 0], [cx + 10, rimY - 3, 18], [cx + 1, rimY + 4, 33]];
    for (const [bx, by, off] of bubbles) {
      const bt = (t + off) % N;
      if (bt >= 4 && bt < 16) {
        if (bt < 12) {
          put("B", bx, by);
          if (bt >= 7) { put("p", bx + 1, by); put("s", bx, by + 1); }
        } else if (bt < 15) {
          put("B", bx - 1, by); put("B", bx + 1, by); put("B", bx, by - 1); put("p", bx, by + 1);
        }
      }
    }

    // 1px dark chromatic outline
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
return cornsoup_iso;
},
function(){
const currypan_iso = (() => {
  // カレーパン　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281612",
    d: "#683412", D: "#9c5418", O: "#ce7e24", T: "#eeaa3e", G: "#ffd676",
    b: "#baa078", B: "#e0c8a2", C: "#f4e6c6", W: "#fff8e4",
    u: "#36160c", U: "#5a2612", H: "#863e18", J: "#b05c22",
    P: "#e09832", R: "#d65824", S: "#fcdc94",
    s: "#d2e0f2", Z: "#f5faff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 91.7 + y * 241.3) * 43758.5453;
    return n - Math.floor(n);
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 1. Rear rounded golden-brown coarse panko dome (angled slightly rightward for true 3D iso volume!)
    const dcx = 43.5, dcy = 44.5;
    for (let y = 21; y <= 65; y++) {
      for (let x = 11; x <= 71; x++) {
        const nx = (x - dcx) / 26.5, ny = (y - dcy) / 21.5;
        const bump = Math.sin(x * 1.1 + y * 0.7) * 0.042 + Math.cos(x * 0.65 - y * 1.2) * 0.042;
        const oval = nx * nx + (ny < 0 ? ny * ny * 0.88 : ny * ny * 1.25);
        if (oval > 1.0 + bump) continue;
        const h = hash(x, y);
        const flk = Math.sin(x * 0.9 + Math.sin(y * 0.8)) * Math.cos(y * 1.1 - Math.sin(x * 0.6));
        let c = ny > 0.42 || nx > 0.64 ? "d" : ny > 0.10 || nx > 0.36 ? "D" : (ny < -0.45 && nx < 0.25) ? "T" : "O";
        if (flk > 0.55) c = c === "d" ? "D" : c === "D" ? "O" : c === "O" ? "T" : "G";
        else if (flk < -0.58) c = c === "G" ? "T" : c === "T" ? "O" : c === "O" ? "D" : "d";
        if (h > 0.89 && ny < -0.1) c = "G";
        put(c, x, y);
      }
    }

    // 2. Wide angled front-left cross-section face showing thick fluffy white dough ring
    const fcx = 36.5, fcy = 49.0;
    const rx = 23.0, ry = 14.5;
    for (let y = Math.round(fcy - ry - 1); y <= Math.round(fcy + ry + 1); y++) {
      for (let x = Math.round(fcx - rx - 1); x <= Math.round(fcx + rx + 1); x++) {
        const nx = (x - fcx) / rx, ny = (y - fcy) / ry;
        const d = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.22);
        if (d > 1.0) continue;
        if (d > 0.84) {
          const flk = hash(x * 2, y * 2);
          put(ny > 0.25 ? "D" : flk > 0.55 ? "T" : "O", x, y);
          continue;
        }
        const h = hash(x, y);
        let c = ny > 0.45 ? "B" : nx > 0.35 && ny > -0.1 ? "C" : "W";
        if (h < 0.09 && d < 0.78) c = "b";
        else if (h < 0.20 && d < 0.80) c = "B";
        put(c, x, y);
      }
    }

    // 3. Recessed glossy dark curry pocket with potato/carrot bits & oozing sheen
    const crx = 13.8, cry = 8.2;
    const wobble = Math.sin(phase) * 0.75;
    const bulgedY = fcy + 0.8 + Math.sin(phase) * 0.65;
    for (let y = Math.round(bulgedY - cry - 2); y <= Math.round(bulgedY + cry + 2); y++) {
      for (let x = Math.round(fcx - crx - 1); x <= Math.round(fcx + crx + 1); x++) {
        const nx = (x - fcx) / crx;
        const ny = (y - bulgedY) / (cry + (nx * nx < 0.4 ? wobble * 0.45 : 0));
        const d = nx * nx + (ny < 0 ? ny * ny * 0.92 : ny * ny * 1.15);
        if (d > 1.0) continue;
        if (d > 0.82 && ny < 0.25) {
          put("b", x, y);
          if (d > 0.88) continue;
        }
        const wave = Math.sin(nx * 4.5 + phase) * 0.5 + Math.cos(ny * 4.0 - phase) * 0.5;
        let c = (d > 0.78 || ny > 0.48) ? "u" : (wave > 0.32 && ny < 0.25) ? "J" : wave > -0.15 ? "H" : "U";
        if (Math.hypot(x - (fcx - 4.4 + Math.sin(phase) * 0.4), y - (bulgedY + 1.1)) < 2.2) c = "P";
        if (Math.hypot(x - (fcx + 5.0), y - (bulgedY + 1.7 + Math.cos(phase) * 0.3)) < 1.7) c = "R";
        const gd = Math.hypot((x - (fcx - 2.0 + Math.sin(phase) * 4.0)) * 0.7, y - (bulgedY - 1.9 + Math.cos(phase) * 0.8));
        if (gd < 1.8) c = "S";
        else if (gd < 2.8 && ny < 0.05) c = "J";
        put(c, x, y);
      }
    }
    const dripLen = 1 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 1.5);
    for (let k = 0; k <= dripLen; k++) {
      const dx = Math.round(fcx - 1), dy = Math.round(bulgedY + cry - 1 + k);
      if (dy > 58) break;
      put("U", dx - 1, dy); put(k === dripLen ? "S" : "H", dx, dy); put("u", dx + 1, dy);
    }

    // 1px dark chromatic outline
    const out = ink.slice();
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!ink[i] && (ink[i - 1] || ink[i + 1] || ink[i - size] || ink[i + size])) out[i] = "K";
      }
    }

    // Single curling steam wisp above curry pan
    const baseY = 23 - Math.round(((t % N) / N) * 2);
    for (let k = 0; k < 18; k++) {
      const u = k / 18;
      if (u > 0.72 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
      const y = Math.round(baseY - k);
      if (y < 5) continue;
      const x = Math.round(39 + Math.sin(u * 5.0 - phase) * 2.5);
      if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? "s" : "Z";
      if (u < 0.65 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.3 ? "Z" : "s";
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return currypan_iso;
},
function(){
const scone_iso = (() => {
  // スコーン　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2a1614", d: "#442212", D: "#74401e",
    b: "#9c5a22", B: "#c68232", T: "#e6ae50", G: "#fad680",
    s: "#b68446", S: "#d8ac6c", L: "#eece92", C: "#fceabe", W: "#fff6dc"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const open = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.2);
    const lift = open * 4.2;
    const swell = open * 1.0;

    const cx = 40, rx = 27.5 + swell * 0.5;
    const botY = 58, crackBaseY = 40, aspect = 0.42;

    // 1. Lower half cylinder with laminated flaky layers
    for (let y = crackBaseY - 2; y <= botY + 13; y++) {
      const v = (y - crackBaseY) / (botY + 4 - crackBaseY);
      const hw = rx * (1.0 - 0.08 * Math.pow(Math.max(0, v), 1.5));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const arcBot = botY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (hw * aspect);
        const arcCrack = crackBaseY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (hw * aspect * 0.88) + Math.sin(u * 8.0) * 0.65;
        if (y > arcBot || y < arcCrack - 1.2) continue;
        const relY = y - arcCrack;
        const tier = Math.sin(relY * 1.15);
        let c = u > 0.52 || y > arcBot - 1.8 ? "s" : u < -0.35 ? "L" : "S";
        if (tier > 0.55 && u < 0.45) c = u < -0.1 ? "C" : "L";
        else if (tier < -0.70) c = "s";
        if (y > arcBot - 1.1) c = "b";
        if (relY < 1.2) c = open > 0.25 ? "W" : "C";
        put(c, x, y);
      }
    }

    // 2. Deep horizontal split crack opening softly to reveal warm fluffy inner crumb
    const splitTop = crackBaseY - lift;
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.96) continue;
      const yLow = Math.round(crackBaseY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (rx * aspect * 0.88) + Math.sin(u * 8.0) * 0.6);
      const yHigh = Math.round(splitTop + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (rx * aspect * 0.85) - Math.sin(u * 7.5) * 0.6);
      for (let y = yHigh; y <= yLow; y++) {
        const mid = (yHigh + yLow) * 0.5;
        let c = "d";
        if (open > 0.38 && Math.abs(u) < 0.72 && Math.abs(y - mid) < 0.9) c = (Math.abs(u) < 0.45 && open > 0.72) ? "L" : "D";
        else if (y === yLow && Math.abs(u) < 0.85) c = "D";
        put(c, x, y);
      }
    }

    // 3. Upper half rising plumply upward
    const topCY = 25 - lift, topRy = rx * aspect * 0.94;
    const upperBot = splitTop + rx * aspect;
    for (let y = Math.round(topCY); y <= Math.round(upperBot + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const u = (x - cx) / (rx + swell * 0.3);
        if (Math.abs(u) > 0.99) continue;
        const arcTop = topCY + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * topRy;
        const arcSplit = splitTop + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (rx * aspect * 0.85) - Math.sin(u * 7.5) * 0.6;
        if (y < arcTop - 0.5 || y > arcSplit) continue;
        const relY = y - arcTop, tier = Math.sin(relY * 1.18);
        let c = u > 0.52 ? "s" : u > 0.12 ? "S" : u < -0.45 ? "C" : "L";
        if (tier > 0.55 && u < 0.42) c = u < -0.05 ? "W" : "C";
        else if (tier < -0.68) c = "s";
        if (relY < 1.8) c = u < 0.25 ? "B" : "b";
        if (y > arcSplit - 1.2) c = "D";
        put(c, x, y);
      }
    }

    // 4. Flat glazed golden-brown top crust ellipse
    for (let y = Math.round(topCY - topRy - 1); y <= Math.round(topCY + topRy + 1); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / (rx * 0.95), ny = (y - topCY) / topRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = d > 0.84 ? ((ny < 0.15 && nx < 0.15) ? "G" : "b") : (nx > 0.48 || ny > 0.48) ? "b" : (nx < -0.15 && ny < 0.18) || d < 0.45 ? "T" : "B";
        if (nx > -0.58 && nx < -0.08 && ny > -0.55 && ny < -0.15 && d < 0.68) c = "G";
        put(c, x, y);
      }
    }

    // 1px dark chromatic outline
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
return scone_iso;
},
function(){
const brownie_iso = (() => {
  // ブラウニー　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1c0f12",
    d: "#2c1412", D: "#442018", M: "#5e2e20", H: "#7a402c",
    c: "#361914", B: "#582a1d", C: "#763c28", L: "#965436",
    s: "#aa6846", S: "#c68660", G: "#e0aa84"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 113.1 + y * 289.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // Crisp 2:1 isometric brownie slab corners
  const topN = [40, 15], topE = [70, 31], topS = [40, 48], topW = [10, 31];
  const sideH = 18;
  const facets = [
    [0.22, 0.25], [0.56, 0.18], [0.80, 0.34], [0.68, 0.72],
    [0.34, 0.78], [0.20, 0.52], [0.50, 0.48]
  ];
  const order = [0, 1, 2, 6, 3, 4, 5];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const pos = (t / N) * order.length;

    // 1. Left-front moist fudge wall (medium tone)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d, h = hash(x, y);
        let c = d === 0 ? "L" : d >= sideH - 1 ? "d" : d > sideH - 4 ? "D" : h < 0.15 ? "d" : h > 0.85 ? "H" : h > 0.62 ? "D" : "M";
        if (d > 2 && d < sideH - 2 && Math.abs(f - t / N) < 0.08 && h > 0.72) c = "s";
        put(c, x, y);
      }
    }

    // 2. Right-front deep shaded fudge wall (darkest tone)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d, h = hash(x, y);
        let c = d === 0 ? "C" : d >= sideH - 2 ? "d" : h < 0.24 ? "d" : h > 0.86 ? "M" : "D";
        if (x === topS[0]) c = d === 0 ? "L" : "d";
        put(c, x, y);
      }
    }

    // 3. Top crackled papery chocolate square face with sequential facet gloss
    for (let y = topN[1] - 1; y <= topS[1] + 1; y++) {
      for (let x = topW[0] - 1; x <= topE[0] + 1; x++) {
        const dx = x - topN[0], dy = y - topN[1];
        const u = (dx / 30 + dy / 16.5) * 0.5;
        const v = (dy / 16.5 - dx / 30) * 0.5;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;

        const wu = u + Math.sin(v * 18) * 0.018;
        const wv = v + Math.cos(u * 18) * 0.018;
        let d1 = 9, d2 = 9, idx = 0;
        for (let k = 0; k < facets.length; k++) {
          const dd = Math.hypot(wu - facets[k][0], wv - facets[k][1]);
          if (dd < d1) { d2 = d1; d1 = dd; idx = k; }
          else if (dd < d2) d2 = dd;
        }
        const gap = d2 - d1;
        const rank = order.indexOf(idx);
        const diff = Math.min(Math.abs(pos - rank), order.length - Math.abs(pos - rank));
        const sheen = Math.max(0, 1 - diff / 1.45);
        let c;
        if (gap < 0.036) c = "c";
        else if (u < 0.045 || u > 0.955 || v < 0.045 || v > 0.955) c = (u < 0.05 || v > 0.95) ? "L" : "B";
        else {
          c = (idx % 2 === 0) ? "C" : "B";
          if (sheen > 0.72) c = d1 < 0.14 ? "G" : "S";
          else if (sheen > 0.36) c = d1 < 0.18 ? "S" : "s";
          else if (sheen > 0.12) c = "L";
          else if (gap < 0.075 && u < 0.7 && v < 0.7) c = "L";
          if ((c === "B" || c === "C") && hash(x, y) > 0.92) c = "L";
        }
        put(c, x, y);
      }
    }

    // 1px dark chromatic outline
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
return brownie_iso;
},
function(){
const icecreamcup_iso = (() => {
  // カップアイス　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1c1e30",
    b: "#447298", B: "#6aa0c6", M: "#98cae6", L: "#c6e8f8", W: "#eaf8ff",
    v: "#b09672", V: "#d6c09c", C: "#f0e0c0", I: "#fcf4de", S: "#fffef4",
    n: "#76543a"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = (0.5 - 0.5 * Math.cos(phase)) * 2.4;

    const cx = 40, rimY = 39, botY = 67;
    const topR = 25.0, botR = 17.5, aspect = 0.36;

    // 1. Plump sculpted vanilla ice cream scoop above rim
    const scoopY = 26.0 + sink, sRx = 22.8 + sink * 0.45, sRy = 19.8 - sink * 0.65;
    for (let y = Math.round(scoopY - sRy - 1); y <= rimY + 4; y++) {
      for (let x = Math.round(cx - sRx - 1); x <= Math.round(cx + sRx + 1); x++) {
        const nx = (x - cx) / sRx, ny = (y - (scoopY + 1.5)) / sRy;
        const skirt = ny > 0.3 ? Math.sin(nx * 14.0) * 0.065 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        const ridge = Math.sin(nx * 5.2 + ny * 4.4 + Math.sin(ny * 3.6) * 0.55);
        let c = (ny > 0.38 || nx > 0.55) ? "V" : (nx < -0.2 && ny < 0.22) ? "I" : "C";
        if (ridge > 0.48) c = nx > 0.45 ? "C" : (ny < 0.2 ? "I" : "C");
        else if (ridge < -0.52) c = "v";
        if (nx > -0.58 && nx < -0.14 && ny > -0.78 && ny < -0.26 && ridge > -0.3) c = "S";
        if ((x === 34 && y === 21) || (x === 48 && y === 29) || (x === 31 && y === 32) || (x === 43 && y === 19)) {
          if (d < 0.85) c = "n";
        }
        put(c, x, y);
      }
    }

    // 2. Scalloped ruffled vanilla skirt draping above cup rim
    for (let x = Math.round(cx - 24); x <= Math.round(cx + 24); x++) {
      const nx = (x - cx) / 24;
      const lipY = rimY + Math.sqrt(Math.max(0, 1 - nx * nx * 0.95)) * (topR * aspect * 0.65);
      const puff = Math.round(Math.sin(nx * 11.0) * 1.25);
      for (let dy = -3; dy <= puff; dy++) {
        put(dy === puff ? "v" : nx < -0.2 ? "I" : nx > 0.5 ? "V" : "C", x, lipY + dy);
      }
    }

    // 3. Pale sky-blue pleated tapered paper cup in 2:1 iso view
    for (let y = rimY + 1; y <= botY + 6; y++) {
      const v = Math.max(0, Math.min(1, (y - (rimY + 1)) / (botY - (rimY + 1))));
      const hw = topR + (botR - topR) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + Math.sqrt(Math.max(0, 1 - u * u * 0.96)) * (hw * aspect);
        const topArc = rimY + Math.sqrt(Math.max(0, 1 - u * u * 0.94)) * (topR * aspect * 0.65);
        if (y > botArc || y < topArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const pleat = Math.sin(ang * 14.0);
        let c = u < -0.52 ? "L" : u > 0.45 ? "B" : "M";
        if (pleat > 0.42) c = c === "b" ? "B" : c === "B" ? "M" : c === "M" ? "L" : "W";
        else if (pleat < -0.45) c = c === "W" ? "L" : c === "L" ? "M" : c === "M" ? "B" : "b";
        if (y < topArc + 2.4) c = u < -0.1 ? "W" : u < 0.45 ? "L" : "M";
        else if (y < topArc + 3.5) c = "b";
        if (y > botArc - 1.4) c = "b";
        put(c, x, y);
      }
    }

    // 4. Slow glossy melting vanilla drip curving down front rim
    const melt = 0.5 - 0.5 * Math.cos(phase);
    const dripX = cx - 5.0, dripStart = rimY + 5.2, dripLen = 3.0 + melt * 13.0;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const px = dripX + Math.sin(u * Math.PI * 1.1) * 0.9;
      const py = dripStart + u * dripLen;
      const r = u > 0.72 ? 2.5 * Math.sin(((1 - u) / 0.28) * Math.PI * 0.5 + 0.35) : (u < 0.2 ? 2.3 - u * 4 : 1.45);
      const ri = Math.ceil(r);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.35) {
            put(dx >= ri - 0.3 ? "v" : (dx < 0 && u > 0.62) ? "S" : dx < 0 ? "I" : "C", px + dx, py + dy);
          }
        }
      }
      put("b", px + ri + 0.8, py);
    }
    put("v", dripX + 0.8, dripStart + dripLen + 1.3);

    // 1px dark chromatic outline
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
return icecreamcup_iso;
},
function(){
const ohagi_iso = (() => {
  // おはぎ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#220e18", d: "#421626", D: "#622438", M: "#82344a",
    H: "#a44a60", L: "#c86a7e", G: "#e89aac", W: "#fcdbe4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }

  const beans = [
    [-0.64, -0.35, 0.22], [-0.30, -0.56, 0.23], [0.06, -0.60, 0.21], [0.42, -0.45, 0.22], [0.68, -0.18, 0.20],
    [-0.72, 0.08, 0.21], [-0.38, -0.16, 0.24], [-0.04, -0.22, 0.25], [0.30, -0.14, 0.23], [0.62, 0.16, 0.21],
    [-0.50, 0.34, 0.22], [-0.16, 0.18, 0.24], [0.18, 0.20, 0.24], [0.48, 0.38, 0.21],
    [-0.26, 0.54, 0.20], [0.08, 0.55, 0.21], [-0.54, -0.02, 0.20], [0.44, 0.04, 0.20]
  ];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.4);

    // Rounded bale shape sitting angled in 2:1 iso view (slight chewy squash-and-stretch)
    const rx = 28.5 + sq * 2.4;
    const ry = 21.5 - sq * 2.6;
    const cx = 40, botAnchor = 61, cy = botAnchor - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;
    const ang = -0.14, cA = Math.cos(ang), sA = Math.sin(ang);

    for (let y = Math.round(cy - ry - 4); y <= Math.round(botAnchor + 4); y++) {
      for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * cA + dy * sA) / rx;
        const ly = (-dx * sA + dy * cA) / ry;
        const bump = 0.045 * Math.sin(Math.atan2(ly, lx) * 13) + 0.03 * Math.cos(Math.atan2(ly, lx) * 7);
        const r = Math.pow(Math.abs(lx), 2.35) + Math.pow(Math.abs(ly), 2.25);
        if (r > 1.0 + bump) continue;
        if (y > botAnchor && Math.abs(lx) < 0.72) continue;
        let c = (ly > 0.50 || r > 0.85) ? "d" : (ly > 0.16 || lx > 0.45) ? "D" : (lx < -0.25 && ly < 0.05) ? "H" : "M";
        put(c, x, y);
      }
    }

    // Whole boiled glossy adzuki beans across surface catching shifting sheen
    for (let i = 0; i < beans.length; i++) {
      const [bu, bv, br] = beans[i];
      const bx0 = bu * rx, by0 = bv * ry;
      const bx = cx + bx0 * cA - by0 * sA;
      const by = cy + bx0 * sA + by0 * cA;
      const radX = br * rx * 0.92, radY = br * ry * 0.78;
      const glow = Math.max(0, 1 - Math.abs(bu - sheenU + bv * 0.35) / 0.52);

      const riX = Math.ceil(radX) + 1, riY = Math.ceil(radY) + 1;
      for (let dy = -riY; dy <= riY; dy++) {
        for (let dx = -riX; dx <= riX; dx++) {
          const lx = dx / radX, ly = dy / radY;
          const d2 = lx * lx + ly * ly;
          if (d2 > 1.0) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const ox = ((px - cx) * cA + (py - cy) * sA) / rx;
          const oy = (-(px - cx) * sA + (py - cy) * cA) / ry;
          if (Math.pow(Math.abs(ox), 2.35) + Math.pow(Math.abs(oy), 2.25) > 1.03) continue;
          let c = (d2 > 0.74 && (ly > 0.1 || lx > 0.25)) ? "d" : (bv > 0.35 || bu > 0.45) ? (ly < -0.2 ? "M" : "D") : (ly < -0.15 && lx < 0.2) ? "H" : ly > 0.35 ? "D" : "M";
          if (lx > -0.58 && lx < 0.18 && ly > -0.68 && ly < -0.05) {
            if (glow > 0.62) c = (Math.abs(lx + 0.2) < 0.22 && Math.abs(ly + 0.35) < 0.22) ? "W" : "G";
            else if (glow > 0.25) c = "L";
            else if (bv < 0.05 && bu < 0.25) c = "L";
          }
          put(c, px, py);
        }
      }
    }

    // 1px dark chromatic outline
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
return ohagi_iso;
}
]);
