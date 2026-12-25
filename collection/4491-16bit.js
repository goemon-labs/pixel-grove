window.pixelBatch("4491-16bit",[
function(){
const guiro_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const wood = ["#7a3608", "#c46a14", "#ee9a28", "#ffdc80"];
    put(P(50, 42, 64, 29, 61, 43, 65, 57, 50, 48), wood);
    for (const [x, y] of [[62, 33], [60, 43], [62, 52]]) line(52, 45, x - 1, y, "#8a4208");
    put(P(22, 36, 33, 26, 42, 35), wood);
    put(P(28, 54, 34, 63, 40, 55), wood);
    put(E(31, 45, 25, 13), wood, "ball");
    for (let x = 24; x <= 47; x += 4) {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 31) / 25) ** 2));
      const top = Math.round(45 - 13 * h) + 1;
      line(x, top, x, top + 10, "#6a2c04");
      line(x + 1, top, x + 1, top + 10, "#ffcc60");
    }
    put(E(15, 41, 4.5, 4.5), ["#c8b8a0", "#fff8e8", "#ffffff", "#ffffff"]);
    box(14, 39, 3, 4, K);
    dot(14, 39, "#ffffff");
    line(7, 48, 14, 50, "#5a2404", 2);
    box(17, 48, 3, 2, "#ff8a68");
    line(20, 37, 21, 52, "#8a4208");
    line(21, 58, 40, 56, "#8a4208");
    const sx = 36 + Math.round(11 * Math.sin(TAU * t / 20));
    put(L(sx - 3, 34, sx + 14, 10, 3.4), ["#8a7048", "#e8d09c", "#fff0c8", "#ffffff"]);
    put(L(sx + 9, 17, sx + 14, 10, 5), ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"]);
    outer();
    const moving = Math.abs(Math.cos(TAU * t / 20)) > 0.3;
    if (moving) {
      const j = t % 2;
      for (const [a, b, c, d] of [[-8, 30, -12, 27], [-7, 24, -10, 19], [-3, 21, -4, 16]]) line(sx + a - j, b - j, sx + c - j, d - j, "#f08a10");
      line(sx + 4, 32, sx + 8, 31 - j, "#f08a10");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return guiro_16bit;
},
function(){
const tin_whistle_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const silver = ["#616a8c", "#a4aecc", "#dfe6f6", "#ffffff"];
    const at = (u) => [12 + u * 0.64, 61 - u * 0.768];
    const tube = L(...at(0), ...at(54), 8.4);
    put(tube, silver);
    const a = at(1), b = at(51);
    line(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, "#ffffff");
    line(a[0] + 2, a[1] + 2, b[0] + 2, b[1] + 2, "#7a84a8");
    put(L(...at(-1), ...at(1), 9), silver);
    const green = ["#10643c", "#1fa05c", "#4cd484", "#c0ffd8"];
    put(L(...at(52), ...at(64), 9.6), green);
    put(L(...at(64), ...at(68), 6), green);
    const notch = at(52);
    box(Math.round(notch[0]) - 1, Math.round(notch[1]) - 1, 3, 3, "#0a3420");
    const closed = (Math.floor(t / 5) + 3) % 12;
    const count = closed <= 6 ? closed : 12 - closed;
    for (let i = 0; i < 6; i++) {
      const p = at(40 - i * 6);
      const x = Math.round(p[0]), y = Math.round(p[1]);
      put(E(x, y, 1.6, 1.6), "#1c1428", "flat", "#8890b0");
      if (i < count) {
        put(E(x + 2, y + 1, 3.6, 3), ["#c07858", "#f4b48c", "#ffd4b0", "#fff0e0"], "ball");
      }
    }
    outer();
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 20) % 60) / 60;
      const x = Math.round([54, 59, 49][i] + Math.sin(p * TAU * 2 + i) * 2);
      const y = Math.round(62 - p * 34);
      const ramp = ["#10643c", "#27b868", "#60e494", "#d0ffe0"];
      put(E(x, y, 3, 2.4), ramp, "ball", "#0a3c24");
      line(x + 3, y, x + 3, y - 9, "#0a6c3c");
      line(x + 4, y - 9, x + 7, y - 6, "#27b868", 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return tin_whistle_16bit;
},
function(){
const handheld_dictionary_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const u = (t + 24) % 60;
    const open = u < 4 ? 0 : Math.min(1, (u - 4) / 10);
    const navy = ["#141a4a", "#27357c", "#3e52aa", "#8a9ce8"];
    const h = Math.round(open * 31);
    put(P(10, 40, 62, 40, 66, 59, 6, 59), navy);
    put(R(6, 58, 61, 7, 2), ["#0e1234", "#1c2458", "#2c387c", "#5060a8"]);
    put(P(14, 43, 58, 43, 61, 57, 11, 57), ["#1c2250", "#39427c", "#4c569c", "#7a84c8"]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r === 2 ? 2 : 0); c++) {
      const x = 16 - r + c * 4.6 + (r === 2 ? 4 : 0), y = 45 + r * 4;
      const hot = u > 18 && (c * 3 + r * 7) % 13 === Math.floor(u / 3) % 13;
      box(Math.round(x), y, 3, 2, hot ? "#ffd850" : "#eef0fc");
      box(Math.round(x), y + 2, 3, 1, "#8a90b8");
    }
    if (open === 0) {
      put(P(10, 39, 62, 39, 66, 57, 6, 57), navy);
      put(R(30, 46, 12, 3, 1), ["#8a6a20", "#e0b038", "#ffe070", "#fff8c0"]);
    } else {
      put(R(10, 40 - h, 53, h + 1, 3), navy);
      if (h > 8) {
        put(R(14, 43 - h, 45, h - 6, 1), ["#5a8a90", "#c4ecd8", "#d8f8e8", "#f0fff8"], "flat");
        if (open === 1) {
          const shown = u < 14 ? 0 : Math.min(6, Math.floor((u - 12) / 2));
          const scroll = u > 26 ? Math.floor((u - 26) / 4) : 0;
          box(14, 12, 45, 4, "#2c6c74");
          box(17, 13, 14, 2, "#e8fff4");
          for (let i = 0; i < shown; i++) {
            const k = (i + scroll) % 7;
            const y = 19 + i * 3;
            box(17, y, 4, 2, "#e86c3c");
            box(23, y, [28, 20, 32, 16, 25, 30, 12][k], 2, "#1e4854");
          }
          line(57, 17, 57, 34, "#8cbcb0");
          box(56, 17 + (scroll * 2) % 14, 3, 4, "#2c6c74");
        }
      }
      put(R(12, 39, 49, 3, 1), ["#2a2c48", "#8890b8", "#c0c8e8", "#ffffff"], "h");
    }
    outer();
    if (u >= 12 && u < 20) { spark(8, 14, "#60e0ff", 2); spark(65, 24, "#60e0ff", 1); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return handheld_dictionary_16bit;
},
function(){
const film_projector_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const black = ["#141019", "#35314a", "#514c6e", "#9a94bc"];
    const metal = ["#5c6482", "#99a3c0", "#d0d8ec", "#ffffff"];
    put(P(18, 53, 24, 53, 19, 65, 12, 65), black);
    put(P(34, 53, 40, 53, 46, 65, 39, 65), black);
    put(L(18, 24, 25, 38, 4), black);
    put(L(39, 22, 34, 38, 4), black);
    const reel = (cx, cy, r, dir) => {
      put(E(cx, cy, r, r), metal, "ball");
      put(E(cx, cy, r - 2.5, r - 2.5), "#4a2c20", "flat", "#6a7494");
      for (let k = 0; k < 3; k++) {
        const a = dir * TAU * t / 30 + k * TAU / 3;
        put(E(Math.round(cx + Math.cos(a) * r * 0.45), Math.round(cy + Math.sin(a) * r * 0.45), r * 0.24, r * 0.24), "#140c14", "flat", "#8c96b4");
        const b = a + TAU / 6;
        line(cx, cy, cx + Math.cos(b) * (r - 2), cy + Math.sin(b) * (r - 2), "#d0d8ec", 2);
      }
      put(E(cx, cy, 2.4, 2.4), metal, "ball");
    };
    reel(16, 19, 11, 1);
    reel(40, 18, 10, 1);
    put(R(10, 34, 35, 21, 4), black);
    put(R(14, 39, 16, 11, 2), ["#26223a", "#423d5c", "#514c6e", "#7a749c"]);
    for (let y = 41; y < 49; y += 3) box(16, y, 12, 1, "#141019");
    put(E(37, 45, 4, 4), metal, "ball");
    const a = TAU * t / 15;
    line(37, 45, 37 + Math.cos(a) * 3, 45 + Math.sin(a) * 3, K);
    box(32, 37, 3, 2, t % 10 < 5 ? "#ff5a4a" : "#8a2430");
    put(R(45, 39, 7, 12, 1), metal, "h");
    put(R(51, 37, 6, 16, 2), black, "h");
    put(E(56, 45, 2.6, 6.5), ["#3a70a8", "#8cd8f8", "#d8f8ff", "#ffffff"], "ball");
    outer();
    const flick = [0, 1, 0, 2, 1, 0][t % 6];
    for (let x = 59; x <= 66; x++) {
      const half = 5 + (x - 59) * (1.3 + flick * 0.12);
      for (let y = Math.round(45 - half); y <= Math.round(45 + half); y++) {
        const d = Math.abs(y - 45) / half;
        if (d < 0.35 && (flick !== 2 || (x + y) % 2 === 0)) dot(x, y, "#ffffff");
        else if (d < 0.7 ? (x + y + t) % 2 === 0 : (x + y * 2 + t) % 4 === 0) dot(x, y, d < 0.7 ? "#fff6b0" : "#f0c850");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return film_projector_16bit;
},
function(){
const meteoric_iron_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const rock = ["#181220", "#362c3c", "#54475a", "#8a7c90"];
    put(P(8, 45, 10, 29, 19, 16, 33, 9, 45, 13, 57, 17, 65, 32, 63, 49, 53, 61, 37, 65, 20, 60), rock, "ball");
    for (const [x, y, r] of [[18, 25, 3], [30, 15, 2.5], [14, 40, 2.5], [22, 52, 3], [44, 17, 2], [58, 29, 2], [34, 60, 2], [15, 32, 1.5]]) {
      put(E(x, y, r, r * 0.8), "#1c1424", "flat", "#2e2436");
      line(x - r + 1, y + r * 0.8 + 1, x + r - 1, y + r * 0.8 + 1, "#9c8ca0");
    }
    const face = P(27, 24, 45, 20, 58, 31, 57, 47, 46, 56, 29, 52, 22, 38);
    put(face, ["#565e7c", "#8a94b0", "#aab4cc", "#e8eefc"]);
    const sweep = -20 + (t % 30) * 3.2;
    for (let y = 20; y < 57; y++) for (let x = 22; x < 59; x++) {
      if (!face[y * S + x] || !face[y * S + x - 1] || !face[y * S + x + 1] || !face[y * S + x - S] || !face[y * S + x + S]) continue;
      const a = (x + y + 200) % 9, b = (x * 2 - y + 200) % 11, c = (y * 2 - x + 201) % 17;
      let col = null;
      if (a === 0) col = "#dce2f4";
      else if (b === 0) col = "#c4ccE4";
      else if (c === 0) col = "#565e7c";
      else if (a === 1 || b === 1) col = "#6a7290";
      const d = x - y * 0.5 - sweep + 8;
      if (d >= 0 && d < 9) col = d > 2 && d < 6 ? (col === "#dce2f4" || col === "#c4ccE4" ? "#ffffff" : "#e0ecff") : (col ? "#ffffff" : "#bcc8e4");
      if (col) dot(x, y, col.toLowerCase());
    }
    const heat = 0.5 + 0.5 * Math.sin(TAU * t / 30);
    const hc = heat > 0.66 ? "#ffb040" : heat > 0.33 ? "#e87030" : "#a84428";
    for (let y = 44; y < 68; y++) for (let x = 6; x < 67; x++) {
      const i = y * S + x;
      if (!G[i] || G[i] === K) continue;
      if (G[i + S] === K && (!G[i + S * 2] || G[i + S * 2] === K)) G[i] = hc;
      else if (G[i + S * 2] === K && (x + y) % 2) G[i] = "#7a3428";
    }
    outer();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 15) % 30) / 30;
      const x = [9, 63, 56, 15][i] + Math.sin(p * TAU) * 1.5;
      const y = [23, 24, 12, 13][i] - p * 7;
      if (p < 0.75) { line(x, y, x + 1, y - 2, p < 0.4 ? "#ff8a30" : "#c85830"); }
    }
    if (t % 30 > 8 && t % 30 < 22) spark(48, 27, "#a8c8ff", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return meteoric_iron_16bit;
},
function(){
const indigo_dye_ball_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const bowl = ["#4a2a20", "#8a5434", "#b87c48", "#f0bc7c"];
    put(P(27, 49, 63, 49, 58, 61, 52, 64, 39, 64, 32, 61), bowl, "v");
    put(E(45, 49, 18, 7), bowl);
    put(E(45, 49, 15, 5), ["#0c1450", "#18287c", "#24389c", "#5874d0"], "flat");
    const r = (t % 20) / 20;
    for (const k of [r, (r + 0.5) % 1]) {
      for (let a = 0; a < 80; a++) {
        const x = 45 + Math.cos(a / 80 * TAU) * (6 + k * 8), y = 49 + Math.sin(a / 80 * TAU) * (1.6 + k * 3);
        dot(x, y, k < 0.5 ? "#7c9cf0" : "#3c56b8");
      }
    }
    const level = t < 45 ? 46 - t * 0.62 : 18 + (t - 45) * 1.9;
    const sway = Math.sin(TAU * t / 30);
    [-2, -1, 0, 1, 2].forEach((o, i) => {
      const m = mk(30, 13, 62, 50, (x, y) => {
        if (y < 15 || y > 49) return false;
        const q = (y - 15) / 34;
        const cx = 45 + o * (3 + 3.2 * Math.sin(Math.PI * q * 0.9)) + sway * q * (1 - q) * 5;
        return Math.abs(x - cx) <= 1.6;
      });
      put(m, "#f4ecdc", "flat", "#4a3050");
      for (let y = 15; y <= 49; y++) for (let x = 30; x <= 62; x++) {
        if (!m[y * S + x]) continue;
        const twist = (x + y + i * 2) % 5;
        const dyed = y >= level + Math.sin(x) * 1.5;
        const near = !dyed && y >= level - 5;
        dot(x, y, dyed ? (twist === 0 ? "#6c8cec" : twist < 3 ? "#2c48b0" : "#1c2c80") : near && (x + y) % 2 ? "#8cacf0" : twist === 0 ? "#ffffff" : twist < 3 ? "#f4ecdc" : "#c8bcb4");
      }
    });
    put(R(29, 13, 36, 5, 2), ["#5a2c14", "#8a5434", "#c48c50", "#f0c080"], "h");
    for (let o = -2; o <= 2; o++) { box(44 + o * 3, 12, 2, 6, "#f4ecdc"); box(44 + o * 3, 17, 2, 1, "#c8bcb4"); }
    const indigo = ["#0c1244", "#1c2c74", "#3048a4", "#7c9cec"];
    [[17, 40, 8], [25, 53, 9], [13, 55, 7]].forEach(([x, y, rad], i) => {
      const m = mk(x - rad - 2, y - rad - 2, x + rad + 2, y + rad + 2, (px, py) => {
        const a = Math.atan2(py - y, px - x);
        return Math.hypot(px - x, py - y) <= rad + Math.sin(a * 5 + i * 2) * 0.9 + Math.sin(a * 3 + i) * 0.6;
      });
      put(m, indigo, "ball");
      for (let k = 0; k < 9; k++) {
        const a = rnd(i * 20 + k) * TAU, d = rnd(i * 33 + k) * (rad - 2);
        const bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
        box(bx, by, 2, 1, "#0c1244");
        dot(bx, by + 1, "#4c64c0");
      }
    });
    outer();
    const p = (t % 15) / 15;
    if (p < 0.8) { dot(37, 40 + p * 10, "#3c60d0"); dot(37, 41 + p * 10, "#2440a0"); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return indigo_dye_ball_16bit;
},
function(){
const day_night_cycle_dial_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const gold = ["#8a5408", "#e09c18", "#ffcc38", "#fff6b0"];
    const cx = 36, cy = 39, rot = TAU * t / 60;
    put(E(cx, cy, 27, 27), gold, "ball");
    put(E(cx, cy, 22.5, 22.5), "#4ab0f0", "flat", "#8a5408");
    const nx = -Math.sin(rot), ny = Math.cos(rot);
    for (let y = cy - 23; y <= cy + 23; y++) for (let x = cx - 23; x <= cx + 23; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > 22.8) continue;
      const side = dx * nx + dy * ny;
      let c;
      if (side < 0) c = d > 19 ? "#2c88d8" : side > -6 ? "#ffc888" : side > -10 ? "#a8dcf4" : "#56b8f4";
      else c = d > 19 ? "#141848" : side < 5 ? "#4c3c90" : "#242a6c";
      if (Math.abs(side) < 0.8) c = "#fff6b0";
      dot(x, y, c);
    }
    const at = (a, r) => [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)];
    const sun = at(rot - Math.PI / 2, 12);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + rot;
      line(sun[0] + Math.cos(a) * 7, sun[1] + Math.sin(a) * 7, sun[0] + Math.cos(a) * 9, sun[1] + Math.sin(a) * 9, "#fff070");
    }
    put(E(sun[0], sun[1], 5.6, 5.6), ["#e86818", "#ffa820", "#ffe048", "#ffffe0"], "ball", "#c05010");
    const moon = at(rot + Math.PI / 2, 12);
    const bite = E(moon[0] + 3, moon[1] - 2, 5, 5);
    put(E(moon[0], moon[1], 6.2, 6.2).map((v, i) => v & (bite[i] ^ 1)), ["#b0a060", "#f8ec9c", "#fffcd0", "#ffffff"], undefined, "#0e1030");
    for (const [a, r] of [[0.9, 16], [2.3, 17], [1.1, 5], [2.0, 5], [0.45, 11], [2.7, 10]]) {
      const p = at(rot + a, r);
      dot(p[0], p[1], "#ffffff");
      if ((t + r) % 12 < 6) { dot(p[0] + 1, p[1], "#a8b0f0"); dot(p[0] - 1, p[1], "#a8b0f0"); }
    }
    for (let k = 0; k < 12; k++) {
      const p = at(k * TAU / 12, 24.6);
      box(p[0], p[1], 2, 2, k % 3 === 0 ? "#fff6b0" : "#a86c10");
    }
    put(E(cx, cy, 3, 3), gold, "ball");
    put(P(29, 7, 43, 7, 36, 21), ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"]);
    put(E(36, 9, 3, 3), gold, "ball");
    outer();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return day_night_cycle_dial_16bit;
},
function(){
const spatial_rift_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const pulse = 0.5 - 0.5 * Math.cos(TAU * t / 30);
    const w = 7 + pulse * 9;
    const pts = [[36, 6, 0], [39, 16, 0.55], [37, 21, 0.45], [42, 30, 1], [38, 37, 0.8], [41, 46, 0.85], [36, 55, 0.4], [37, 66, 0]];
    const left = [[33, 14, 0.4], [35, 22, 0.75], [30, 31, 0.9], [34, 38, 0.8], [31, 47, 0.75], [35, 55, 0.4]];
    const poly = (k) => {
      const p = [];
      for (const [x, y, q] of pts) p.push(x + q * (w + k) - 1 + (q ? 0 : 0), y);
      for (let i = left.length - 1; i >= 0; i--) p.push(left[i][0] - left[i][2] * (w + k) + 1, left[i][1]);
      return P(...p);
    };
    put(poly(6), "#6a2cb8", "flat");
    put(poly(3.5), "#b45cff", "flat", "#8c3ce0");
    put(poly(1), "#f4c8ff", "flat", "#e090ff");
    const core = poly(-1.5);
    put(core, "#0e0a2c", "flat", "#ffffff");
    for (let y = 7; y < 66; y++) for (let x = 14; x < 58; x++) {
      if (!core[y * S + x]) continue;
      const v = Math.sin((x * 0.21) + (y * 0.13) + TAU * t / 60) + Math.sin(y * 0.19 - x * 0.08);
      if (v > 1.05) dot(x, y, "#3c2478"); else if (v > 0.55 && (x + y) % 2) dot(x, y, "#28185c"); else if (v < -1.3) dot(x, y, "#12305c");
    }
    for (let i = 0; i < 24; i++) {
      const x = Math.round(24 + rnd(i) * 24), y = Math.round(12 + rnd(i + 40) * 46);
      if (!core[y * S + x]) continue;
      const on = (t + i * 7) % 20 < 10;
      dot(x, y, on ? "#ffffff" : "#8c9ce8");
      if (i % 6 === 0 && on && core[y * S + x - 1] && core[y * S + x + 1]) { dot(x - 1, y, "#a8d8ff"); dot(x + 1, y, "#a8d8ff"); dot(x, y - 1, "#a8d8ff"); dot(x, y + 1, "#a8d8ff"); }
    }
    outer();
    for (let i = 0; i < 9; i++) {
      const side = i % 2 ? 1 : -1;
      const p = ((t + i * 3) % 30) / 30;
      const x = Math.round(36 + side * (12 + pulse * 7 + rnd(i) * 6 + p * 4));
      const y = Math.round(10 + rnd(i + 3) * 50 - p * 3);
      const r = 1.5 + rnd(i + 8) * 2;
      put(P(x - r, y, x + 1, y - r, x + r, y + 1, x - 1, y + r), ["#4a1c90", "#8c48e0", "#c890ff", "#f4e0ff"], "ball");
    }
    if (t % 10 < 5) {
      const k = Math.floor(t / 5);
      for (const side of [-1, 1]) {
        let x = 36 + side * (w + 5), y = 16 + rnd(k + side + 3) * 36;
        for (let i = 0; i < 3; i++) {
          const nx = x + side * 3.6, ny = y + (i % 2 ? -5 : 4);
          line(x, y, nx, ny, i < 2 ? "#ffffff" : "#c890ff");
          line(x, y + 1, nx, ny + 1, "#a050f0");
          x = nx; y = ny;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return spatial_rift_16bit;
},
function(){
const hagoromo_robe_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const ph = TAU * t / 30;
    const base = [[8, 57], [17, 60], [20, 48], [13, 32], [22, 17], [36, 12], [50, 17], [59, 32], [52, 48], [55, 58], [64, 54]];
    const pos = (q) => {
      const n = base.length - 1;
      const i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i;
      const p0 = base[Math.max(0, i - 1)], p1 = base[i], p2 = base[i + 1], p3 = base[Math.min(n, i + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
      const end = Math.pow(Math.abs(q - 0.5) * 2, 1.6);
      return [cr(p0[0], p1[0], p2[0], p3[0]) + Math.sin(q * 13 - ph) * end * 1.6,
        cr(p0[1], p1[1], p2[1], p3[1]) + Math.sin(q * 9 - ph + 1) * (0.8 + end * 1.6)];
    };
    const pastel = [["#c87ca8", "#ffb4d4", "#ffe0ee"], ["#c89c60", "#ffe0a0", "#fff4d0"], ["#64b090", "#b4f4cc", "#e4fff0"], ["#6890c8", "#b0dcff", "#e0f4ff"], ["#8c78c8", "#d0bcff", "#f0e8ff"]];
    const m = new Uint8Array(S * S), col = [];
    for (let k = 0; k <= 320; k++) {
      const q = k / 320;
      const a = pos(q), b = pos(Math.min(1, q + 0.004)), c = pos(Math.max(0, q - 0.004));
      const len = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const nx = -(b[1] - c[1]) / len, ny = (b[0] - c[0]) / len;
      const tw = Math.cos(q * 14 - ph);
      const half = (1.4 + 3.6 * Math.sin(Math.PI * (0.08 + q * 0.84))) * (0.4 + 0.6 * Math.abs(tw));
      for (let o = -half; o <= half; o += 0.5) {
        const x = Math.round(a[0] + nx * o), y = Math.round(a[1] + ny * o);
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        const v = (o / half + 1) / 2;
        const band = Math.floor(((q * 3 + v * 0.8 - t / 30) % 1 + 1) % 1 * 5);
        const tone = (tw < 0 ? v < 0.24 : v > 0.76) ? 0 : (tw < 0 ? v > 0.7 : v < 0.3) || tw > 0.85 ? 2 : 1;
        m[y * S + x] = 1;
        col[y * S + x] = pastel[band][tone];
      }
    }
    put(m, "#ffffff", "flat", "#6a4a8c");
    col.forEach((c, i) => dot(i % S, (i / S) | 0, c));
    outer();
    for (let i = 0; i < 10; i++) {
      const p = ((t + i * 6) % 30) / 30;
      const x = [28, 45, 37, 14, 61, 33, 41, 24, 50, 18][i] + Math.sin(p * TAU + i) * 1.5;
      const y = [26, 29, 45, 58, 20, 55, 62, 38, 57, 8][i] + p * 6;
      if (p < 0.7) spark(x, Math.min(66, y), ["#ffd860", "#ff9cc8", "#70d0ff"][i % 3], p > 0.2 && p < 0.45 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return hagoromo_robe_16bit;
},
function(){
const tea_canister_chazutsu_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const bark = ["#4c1c18", "#8a3424", "#b04c30", "#e88c60"];
    const metal = ["#68718f", "#b0bad2", "#e4eaf8", "#ffffff"];
    const u = (t + 6) % 60;
    const ease = (a) => Math.max(0, Math.min(1, a));
    const down = u < 40 ? ease((u - 14) / 20) : 1 - ease((u - 46) / 12);
    const body = (x, y) => x >= 9 && x <= 43 && y >= 30 && y <= 59 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 26) / 17) ** 2));
    put(mk(9, 30, 43, 65, body), bark, "v");
    for (let i = 0; i < 26; i++) {
      const x = 11 + Math.floor(rnd(i) * 28), y = 36 + Math.floor(rnd(i + 11) * 24);
      box(x, y, 3 + (i % 3), 1, i % 2 ? "#5c2018" : "#e8986c");
    }
    for (const y of [33, 60]) for (let x = 9; x <= 43; x++) {
      const yy = y + Math.round(3 * Math.sqrt(Math.max(0, 1 - ((x - 26) / 17) ** 2)));
      const q = (x - 9) / 34;
      const c = q < 0.1 ? "#b08828" : q < 0.46 ? "#ffe478" : q < 0.74 ? "#e0b038" : "#8a6418";
      dot(x, yy, c);
      dot(x, yy + 1, c);
    }
    put(E(26, 30, 17, 5), metal, "h");
    put(E(26, 30, 14, 3.5), "#2c2438", "flat", "#68718f");
    for (let i = 0; i < 40; i++) box(15 + rnd(i + 5) * 20, 29 + rnd(i + 25) * 4, 2, 1, i % 3 ? "#3c7a30" : "#70b048");
    const ly = 10 + Math.round(down * 19);
    const lid = mk(12, ly, 40, ly + 9, (x, y) => {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 26) / 14) ** 2));
      return Math.abs(x - 26) <= 14 && y >= ly && y <= ly + 4 + 3 * h;
    });
    if (down < 0.95) put(lid, metal, "v");
    put(E(26, ly + 1, 14, 3.5), ["#8890ac", "#d0d8ec", "#f0f4ff", "#ffffff"]);
    put(R(22, ly - 3, 9, 4, 2), ["#8a6418", "#e0b038", "#ffe478", "#fff8d0"]);
    const bamboo = ["#8a5c24", "#d0a050", "#f0cc7c", "#fff0c0"];
    put(P(58, 36, 63, 35, 60, 55, 54, 55), bamboo);
    line(58, 44, 62, 44, "#8a5c24", 2);
    put(E(54, 58, 10, 7), bamboo, "ball");
    put(E(54, 56, 7.5, 4), ["#1c4c20", "#2c6c28", "#4a9434", "#90d060"]);
    for (let i = 0; i < 24; i++) {
      const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 60));
      const x = 54 + Math.cos(a) * d * 6, y = 55 + Math.sin(a) * d * 3;
      line(x, y, x + 2, y - 1, ["#1c4c20", "#70b848", "#a8e070"][i % 3]);
    }
    outer();
    if (down > 0.98) { line(5, 28, 8, 29, "#f0a020"); line(45, 27, 48, 25, "#f0a020"); }
    else if (u % 12 < 6) spark(47, ly + 1, "#ffe478", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return tea_canister_chazutsu_16bit;
}
]);
