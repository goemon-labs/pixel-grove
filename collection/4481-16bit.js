window.pixelBatch("4481-16bit",[
function(){
const ball_pit_16bit = (() => {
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
    const tub = ["#2f86b8", "#5fc3e8", "#98e4fa", "#e6fcff"];
    const balls = [
      ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"],
      ["#c28a10", "#ffcc32", "#ffe970", "#ffffff"],
      ["#19783c", "#32b852", "#70e070", "#e0ffd0"],
      ["#1b3f9c", "#2f70e0", "#5aa6ff", "#d0eaff"]
    ];
    put(E(36, 39, 30, 14), tub);
    put(E(36, 39, 25, 10.5), ["#1d4f74", "#2a6c94", "#2a6c94", "#2a6c94"], "flat");
    let n = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 14 + col * 5.6 + (row % 2) * 2.8, y = 32 + row * 4;
        if (((x - 36) / 24) ** 2 + ((y - 40) / 11) ** 2 > 1) continue;
        n++;
        const j = Math.round(1.4 * Math.sin(TAU * t / 15 + n * 2.1));
        put(E(Math.round(x), y + j, 3.6, 3.6), balls[(n * 3 + row) % 4], "ball");
      }
    }
    const wall = mk(5, 39, 67, 65, (x, y) => {
      const q = ((x - 36) / 30) ** 2;
      if (q > 1) return false;
      const h = Math.sqrt(1 - q);
      return y >= 39 + 11.5 * h && y <= 50 + 14.5 * h;
    });
    put(wall, tub);
    for (let x = 12; x <= 60; x += 8) {
      const h = Math.sqrt(1 - ((x - 36) / 30) ** 2);
      put(E(x, Math.round(45 + 13 * h), 2, 2), "#ffffff", "flat", "#2f86b8");
    }
    outer();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 7) % 30) / 30;
      const spread = (i - 4) * 5.4;
      const x = 36 + spread * (0.45 + p * 0.55);
      const y = 40 - Math.sin(p * Math.PI) * (20 + rnd(i) * 9);
      if (p > 0.06 && p < 0.94) put(E(Math.round(x), Math.round(y), 3.8, 3.8), balls[i % 4], "ball");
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
return ball_pit_16bit;
},
function(){
const floating_balloons_sky_16bit = (() => {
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
    const card = R(6, 6, 60, 60, 6);
    put(card, "#bfe4ff");
    const inside = (x, y) => x > 0 && y > 0 && x < S && y < S && card[y * S + x];
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) dot(x, y, c); };
    const sky = ["#9fd2fa", "#bfe4ff", "#dcebfb", "#fbdfe8", "#ffc9d6", "#ffdcc4"];
    for (let y = 6; y < 66; y++) for (let x = 6; x < 66; x++) {
      const v = (y - 6) / 9 + ((x + y) % 2 ? 0.18 : -0.18);
      cdot(x, y, sky[Math.max(0, Math.min(5, Math.floor(v)))]);
    }
    for (const [bx, by, sp] of [[10, 17, 1], [44, 34, 1], [30, 9, 1]]) {
      const x = 6 + ((bx + t * sp) % 60);
      for (const [ox, oy, r] of [[0, 0, 3], [5, -1, 4], [10, 0, 3]]) {
        for (let j = -r; j <= 2; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) {
          const xx = 6 + ((x + ox + i - 6 + 60) % 60);
          cdot(xx, by + oy + j, j > 0 ? "#e4dcf4" : "#ffffff");
        }
      }
    }
    for (let x = 6; x < 66; x++) {
      const h1 = Math.round(50 - 5 * Math.sin((x - 2) / 9));
      const h2 = Math.round(57 - 4 * Math.sin((x + 17) / 7));
      for (let y = h1; y < 66; y++) cdot(x, y, y === h1 ? "#c8f08a" : (x + y * 2) % 7 === 0 ? "#86cc62" : "#70bc5a");
      for (let y = h2; y < 66; y++) cdot(x, y, y === h2 ? "#8fe06a" : (x * 2 + y) % 6 === 0 ? "#2f8a48" : "#3fa04c");
    }
    for (const [x, y] of [[14, 55], [20, 61], [50, 62], [58, 54]]) {
      put(E(x, y, 2.4, 3), ["#19662f", "#267a3a", "#44a04c", "#7ac860"], "ball", "#1d5030");
    }
    const balloon = (x, y, r, a, b) => {
      const env = U2(E(x, y, r, r), P(x - r * 0.92, y + r * 0.4, x + r * 0.92, y + r * 0.4, x + r * 0.28, y + r * 1.4, x - r * 0.28, y + r * 1.4));
      put(env, a[1]);
      for (let j = y - r; j <= y + r * 1.4 + 1; j++) for (let i = x - r - 1; i <= x + r + 1; i++) {
        if (i < 1 || j < 1 || !env[j * S + i]) continue;
        const half = j <= y ? Math.sqrt(Math.max(1, r * r - (j - y) ** 2)) : r * Math.max(0.3, 1 - (j - y) / (r * 1.55));
        const u = Math.max(-1, Math.min(1, (i - x) / half));
        const band = Math.floor((Math.asin(u) / Math.PI + 0.5) * 5);
        const c = band % 2 ? b : a;
        dot(i, j, u > 0.55 ? c[0] : u < -0.3 && u > -0.75 && j < y ? c[2] : c[1]);
      }
      const by = Math.round(y + r * 1.4) + 3;
      line(x - 2, by - 3, x - 2, by, "#6a3a24");
      line(x + 2, by - 3, x + 2, by, "#6a3a24");
      put(R(x - 2, by, 5, 4, 1), ["#7a3f1c", "#b86c30", "#e09a4c", "#ffd08a"]);
    };
    const U2 = (p, q) => p.map((v, i) => v | q[i]);
    const bob = (ph, amp) => Math.round(amp * Math.sin(TAU * t / 60 + ph));
    balloon(53, 17 + bob(2, 3), 6, ["#c28a10", "#ffcc32", "#fff08a"], ["#b8b0c8", "#f4f0ff", "#ffffff"]);
    balloon(17, 33 + bob(4, 3), 5, ["#19783c", "#38c070", "#90eeb0"], ["#c28a10", "#ffd84a", "#fff6a0"]);
    balloon(31, 22 + bob(0, 4), 11, ["#99142c", "#ee3f4c", "#ff8a7c"], ["#d8a860", "#fff0c8", "#ffffff"]);
    balloon(52, 41 + bob(3.6, 2), 4, ["#4a2a9c", "#7c54e0", "#b498ff"], ["#2f86b8", "#6fd0ee", "#d0f8ff"]);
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
return floating_balloons_sky_16bit;
},
function(){
const rainy_window_city_crossing_16bit = (() => {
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
    const card = R(6, 6, 60, 60, 4);
    put(card, "#1a1c3e");
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 6 && y >= 6 && x < 66 && y < 66 && card[y * S + x]) dot(x, y, c); };
    const cbox = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cdot(x + i, y + j, c); };
    for (let y = 6; y < 24; y++) for (let x = 6; x < 66; x++) cdot(x, y, y < 12 ? "#161535" : y < 18 || (x + y) % 2 ? "#242552" : "#343066");
    const towers = [[6, 14, 11, "#2e3363"], [17, 21, 9, "#232750"], [26, 10, 13, "#323a70"], [39, 18, 10, "#262b58"], [49, 12, 17, "#30366a"]];
    towers.forEach(([x, y, w, c], k) => {
      cbox(x, y, w, 40 - y, c);
      cbox(x, y, w, 1, "#5a62a0");
      cbox(x, y, 1, 40 - y, "#454c88");
      for (let j = y + 3; j < 36; j += 4) for (let i = x + 2; i < x + w - 2; i += 4) {
        const v = rnd(i * 7 + j + k);
        cbox(i, j, 2, 2, v > 0.62 ? "#ffd66a" : v > 0.45 ? "#74e0ff" : "#171a3a");
      }
    });
    const blink = Math.floor(t / 15) % 2;
    cbox(28, 24, 9, 5, "#e8366a");
    cbox(29, 25, 7, 3, blink ? "#ffd0e0" : "#ff7aa0");
    cbox(52, 20, 5, 11, "#2a8ae8");
    cbox(53, 21, 3, 9, blink ? "#8ff0ff" : "#d8fbff");
    cbox(6, 40, 60, 26, "#141830");
    cbox(6, 40, 60, 1, "#7a82b8");
    const lights = [[11, "#ff4a5a"], [22, "#ffc84a"], [32, "#ff5a94"], [44, "#46d8ff"], [54, "#3a9cff"], [61, "#ff4a5a"]];
    for (const [lx, c] of lights) {
      for (let y = 41; y < 65; y++) {
        const wob = Math.round(Math.sin(y * 0.9 + TAU * t / 12 + lx));
        if ((y + lx) % 3 !== 0) cbox(lx + wob - (y % 2), y, y % 2 ? 3 : 2, 1, y < 50 ? c : "#56407c");
      }
    }
    for (let i = 0; i < 6; i++) {
      const y = 46 + i * 3.4, w = 7 + i;
      for (let x = 36 - 24; x < 62; x += 14) if (i % 2 === 0) {
        const xx = x + (x - 36) * i * 0.09;
        cbox(Math.round(xx - w / 2), Math.round(y), w, 2, "#9aa4cc");
        cbox(Math.round(xx - w / 2), Math.round(y), w, 1, "#d4dcf4");
      }
    }
    cbox(8, 13, 3, 27, "#4a4e70");
    cbox(6, 12, 7, 10, "#14121f");
    const red = Math.floor(t / 30) % 2 === 0;
    cbox(8, 13, 3, 3, red ? "#ff3f50" : "#5a2030");
    cbox(8, 18, 3, 3, red ? "#1e4a54" : "#40f0d0");
    const person = (x, y, u, coat) => {
      put(R(x - 3, y + 2, 7, 10, 3), [coat, coat, "#7c82b4", "#a8b0e0"]);
      put(E(x, y, 2.6, 2.6), "#2a2038");
      line(x - 2, y + 12, x - 2, y + 15, K, 2);
      line(x + 2, y + 12, x + 2, y + 15, K, 2);
      line(x + 3, y + 4, x + 3, y - 4, "#c8cee8");
      const dome = E(x + 1, y - 3, 8, 7).map((v, i) => (((i / S) | 0) <= y - 3 ? v : 0));
      put(dome, u);
      dot(x + 1, y - 11, "#ffffff");
    };
    const sway = Math.floor(t / 6) % 2;
    person(20 + Math.round(3 * Math.sin(TAU * t / 60)), 45 - sway, ["#99142c", "#e32f4c", "#ff6a7c", "#ffc2ce"], "#454a78");
    person(46 - Math.round(3 * Math.sin(TAU * t / 60)), 47 + sway - 1, ["#1b4f9c", "#2f88e0", "#5abcff", "#d0f0ff"], "#3c4068");
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 8) % 15;
      const x = [13, 34, 58, 28][i], y = [60, 55, 57, 63][i], r = 1 + p * 0.4;
      for (let a = 0; a < 32; a++) if (p < 12) cdot(x + Math.cos(a / 32 * TAU) * r, y + Math.sin(a / 32 * TAU) * r * 0.4, "#8fb4e8");
    }
    for (let i = 0; i < 34; i++) {
      const y = 6 + ((rnd(i) * 60 + t * 4) % 60);
      const x = 6 + ((rnd(i + 50) * 60 - (y - 6) * 0.3 + 60) % 60);
      for (let k = 0; k < 3; k++) cdot(x - k * 0.34, y + k, k === 2 ? "#cfe4ff" : "#7f9ad0");
    }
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
return rainy_window_city_crossing_16bit;
},
function(){
const moon_pampas_field_16bit = (() => {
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
    const card = R(6, 6, 60, 60, 6);
    put(card, "#1d2158");
    const cdot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 6 && y >= 6 && x < 66 && y < 66 && card[y * S + x]) dot(x, y, c); };
    const sky = ["#141640", "#1d2158", "#293070", "#3a4288", "#565698"];
    for (let y = 6; y < 66; y++) for (let x = 6; x < 66; x++) {
      const v = (y - 6) / 10 + ((x + y) % 2 ? 0.2 : -0.2);
      cdot(x, y, sky[Math.max(0, Math.min(4, Math.floor(v)))]);
    }
    for (let i = 0; i < 12; i++) {
      const x = 8 + rnd(i) * 56, y = 8 + rnd(i + 30) * 28;
      cdot(x, y, (t + i * 5) % 20 < 10 ? "#ffffff" : "#8c92d0");
    }
    const mx = 39, my = 24;
    for (let y = my - 17; y <= my + 17; y++) for (let x = mx - 17; x <= mx + 17; x++) {
      const d = Math.hypot(x - mx, y - my);
      if (d <= 14.3) {
        const l = (x - mx) * 0.6 + (y - my) * 0.8;
        cdot(x, y, d > 12.8 && l > 3 ? "#f0a828" : l < -8 ? "#fffbd0" : l < 4 ? "#ffec7a" : "#ffd646");
      } else if (d <= 17 && (x + y) % 2) cdot(x, y, "#8c7a80");
    }
    for (const [x, y, rx, ry] of [[34, 19, 3, 2], [44, 27, 4, 3], [37, 31, 2, 1.5], [46, 18, 2, 1.5]]) {
      for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) cdot(x + i, y + j, "#f6c440");
    }
    const cx = 6 + ((t + 14) % 60);
    for (const [ox, oy, rx, ry] of [[0, 0, 9, 3], [7, -2, 7, 3], [-8, 2, 7, 2], [16, 1, 5, 2]]) {
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) {
        cdot(6 + ((cx + ox + i - 6 + 120) % 60), 29 + oy + j, j < 0 ? "#b4a8d0" : j === 0 ? "#7a74b0" : "#565294");
      }
    }
    for (let x = 6; x < 66; x++) {
      const h = Math.round(45 - 9 * Math.max(0, 1 - Math.abs(x - 17) / 20) - 7 * Math.max(0, 1 - Math.abs(x - 54) / 18));
      for (let y = h; y < 66; y++) cdot(x, y, y === h ? "#6a70b4" : "#252a5e");
      for (let y = 52; y < 66; y++) cdot(x, y, (x * 3 + y) % 7 === 0 ? "#2c3a50" : "#1a2440");
    }
    for (let i = 0; i < 15; i++) {
      const bx = 8 + i * 4 + Math.round(rnd(i) * 3 - 1);
      const h = 13 + Math.round(rnd(i + 9) * 11) + (i < 4 || i > 10 ? 4 : 0);
      const sw = 3 * Math.sin(TAU * t / 30 - i * 0.55);
      let px = bx, py = 66;
      for (let k = 1; k <= h; k++) {
        const q = k / h, x = bx + sw * q * q, y = 66 - k;
        cdot(x, y, i % 2 ? "#8a8a70" : "#b0a878");
        px = x; py = y;
      }
      for (let k = 0; k < 9; k++) {
        const x = px + k * 0.55 + sw * k * 0.06, y = py - 3 + k * k * 0.1;
        const w = k < 2 || k > 6 ? 1 : 2;
        for (let a = -w; a <= w; a++) cdot(x, y + a, a < 0 ? "#ffffff" : a === 0 ? "#dcdcf0" : "#9c9cc0");
      }
      if (i % 3 === 0) { cdot(bx - 2, 60, "#70806a"); cdot(bx - 3, 59, "#70806a"); cdot(bx - 1, 62, "#70806a"); }
    }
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
return moon_pampas_field_16bit;
},
function(){
const speed_arrow_floor_16bit = (() => {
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
    const metal = ["#14121f", "#2e2c42", "#47455f", "#7c7a9c"];
    put(P(7, 57, 65, 57, 65, 65, 7, 65), ["#141019", "#232033", "#35324a", "#54506c"]);
    put(P(19, 8, 53, 8, 65, 57, 7, 57), metal);
    put(P(22, 11, 50, 11, 61, 54, 11, 54), ["#1c1a2a", "#292739", "#35334a", "#47455f"]);
    for (const [x, y] of [[20, 10], [51, 10], [10, 53], [61, 53]]) { box(x, y, 2, 2, "#c8cce4"); dot(x + 1, y + 1, "#54506c"); }
    const phase = Math.floor(t / 5) % 4;
    [[43, 13], [30, 11], [17, 9]].forEach(([y, w], i) => {
      const lit = phase === i;
      const trail = (phase + 3) % 4 === i;
      const hh = 10 - i;
      const m = P(36, y - hh, 36 + w + 2, y + 1, 36 + w - 2, y + 6, 36, y - 2, 36 - w + 2, y + 6, 36 - w - 2, y + 1);
      put(m, lit ? ["#7fd81c", "#c8ff3a", "#eaff8a", "#ffffff"] : trail ? ["#3f8a1a", "#7ccc22", "#aaf040", "#e0ff90"] : ["#24501c", "#3c7a22", "#569c2a", "#86c43c"], undefined, lit ? "#3a6c14" : K);
      if (lit) for (let k = -w; k <= w; k += 4) dot(36 + k, y + 9 - Math.abs(k) * 0.55, "#8ae030");
    });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 12 + 2;
      box(x, 60, 7, 2, (Math.floor(t / 5) - k + 60) % 4 === 0 ? "#d8ff5a" : "#3c6a28");
    }
    outer();
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 10) % 20) / 20;
      const side = i % 2 ? 1 : -1;
      const x = 36 + side * (13 + rnd(i) * 7), y = 50 - p * 36;
      line(x, y, x, y + 3, p < 0.5 ? "#c8ff3a" : "#7ccc22");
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
return speed_arrow_floor_16bit;
},
function(){
const karst_pinnacles_16bit = (() => {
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
    put(E(36, 53, 30, 12), ["#3a2c38", "#6c5250", "#8c6c60", "#b09080"]);
    put(E(36, 49, 30, 11), ["#1f6438", "#3c9444", "#62bc50", "#a8e470"]);
    for (let i = 0; i < 50; i++) {
      const x = 36 + (rnd(i) - 0.5) * 52, y = 49 + (rnd(i + 70) - 0.5) * 17;
      box(x, y, 2, 1, i % 2 ? "#2a7a3c" : "#8cd860");
    }
    const rock = ["#5c6080", "#989cb4", "#ccd0da", "#f8f8f4"];
    const spikes = [
      [23, 44, 6, 26], [46, 43, 6, 30], [35, 45, 8, 39], [14, 50, 5, 20], [57, 50, 5, 23],
      [27, 54, 6, 24], [47, 55, 7, 21], [37, 58, 5, 16], [18, 57, 4, 11], [56, 58, 4, 10]
    ];
    const step = Math.floor(t / 4) % 15;
    spikes.forEach(([x, y, w, h], i) => {
      const tip = y - h;
      put(P(x - w, y, x - w * 0.75, y - h * 0.34, x - w * 0.42, y - h * 0.46, x - w * 0.36, y - h * 0.72, x, tip,
        x + w * 0.3, y - h * 0.66, x + w * 0.5, y - h * 0.58, x + w * 0.66, y - h * 0.26, x + w, y, x + w * 0.2, y + 2), rock, "v");
      line(x, tip + 2, x + w * 0.2, y - h * 0.4, "#787c98");
      line(x + w * 0.2, y - h * 0.4, x, y - 2, "#787c98");
      line(x - w * 0.5, y - h * 0.25, x - w * 0.4, y - 3, "#787c98");
      if (step === i) {
        line(x - 0.6, tip + 1, x - w * 0.3, y - h * 0.68, "#ffffff");
        line(x - w * 0.42, y - h * 0.46, x - w * 0.8, y - h * 0.2, "#fff8c0");
      }
      for (let k = -1; k <= 1; k++) put(E(Math.round(x + k * w * 0.7), y + 1 + (k ? 0 : 1), 2.6, 2), ["#1f6438", "#359040", "#62bc50", "#a8e470"], "ball", "#1d4830");
    });
    const shade = { "#f8f8f4": "#b0b8d4", "#ccd0da": "#8c94b8", "#989cb4": "#6a709a", "#5c6080": "#444868", "#787c98": "#585c7c", "#62bc50": "#3c8450", "#a8e470": "#66a858", "#3c9444": "#27683f", "#8cd860": "#549850", "#2a7a3c": "#1c5434", "#359040": "#24603c", "#1f6438": "#164630", "#ffffff": "#b0b8d4" };
    const sx = -22 + t * 2;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.4 - sx;
      const c = G[y * S + x];
      if (d > 0 && d < 17 && shade[c]) G[y * S + x] = shade[c];
    }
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
return karst_pinnacles_16bit;
},
function(){
const bouncy_mushroom_pad_16bit = (() => {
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
    const q = (t % 30) / 30;
    const sq = q < 0.3 ? Math.sin(q / 0.3 * Math.PI) : -0.45 * Math.sin((q - 0.3) / 0.7 * TAU) * (1 - (q - 0.3) / 0.7);
    const top = Math.round(sq * 8);
    const base = 39 + top, rx = 28 + sq * 3, ry = 21 - sq * 6;
    put(E(36, 62, 20, 4), ["#1f6438", "#3c9444", "#62bc50", "#a8e470"]);
    put(P(28, base, 44, base, 46 + sq * 3, 53 + top * 0.4, 48 + sq, 63, 24 - sq, 63, 26 - sq * 3, 53 + top * 0.4), ["#b89a9c", "#f0dcc8", "#fff0de", "#ffffff"], "v");
    put(E(36, base, rx - 3, 6), ["#7a5a90", "#c8a8d0", "#e4cce8", "#fff0ff"]);
    for (let k = -5; k <= 5; k++) line(36 + k * 2, base + 2, 36 + k * 4.3, base + 4 - Math.abs(k) * 0.5, "#8a66a4");
    const cap = mk(3, base - ry - 2, 69, base + 3, (x, y) => {
      const u = (x - 36) / rx;
      if (Math.abs(u) > 1) return false;
      return y <= base + 2 * Math.sqrt(1 - u * u) && y >= base - ry * Math.pow(Math.max(0, 1 - u * u), 0.55);
    });
    const capRamp = ["#35248c", "#5a48d0", "#8674f4", "#d0c8ff"];
    put(cap, capRamp, "ball");
    const spots = [[-14, 0.52, 4.5, 3], [2, 0.76, 6, 3.4], [17, 0.46, 4, 3], [-4, 0.3, 3, 2], [-23, 0.18, 2.5, 2], [10, 0.14, 3.2, 2], [24, 0.14, 2, 1.6], [-13, 0.1, 2, 1.4]];
    for (const [dx, h, a, b] of spots) {
      const m = E(36 + dx, Math.round(base - ry * h), a, b * (1 - sq * 0.2)).map((v, i) => v & cap[i]);
      put(m, ["#c4c0ec", "#f4f4ff", "#ffffff", "#ffffff"], undefined, "#4434a8");
    }
    for (const x of [31, 40]) {
      const y = base + 10;
      if (sq > 0.55) { line(x - 1, y, x + 1, y + 1, K); line(x + 1, y + 1, x - 1, y + 2, K); }
      else { box(x, y, 2, 4, K); dot(x, y, "#ffffff"); }
    }
    box(28, base + 15, 3, 2, "#ff9c9c");
    box(42, base + 15, 3, 2, "#ff9c9c");
    box(35, base + 15, 3, 2, "#8a3044");
    outer();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 13) % 30) / 30;
      const x = 36 + (i - 4) * 6.6 + Math.sin(p * TAU + i) * 2;
      const y = 30 - p * 20 + rnd(i) * 7 - Math.max(0, 1 - Math.abs(i - 4) / 3) * 5;
      if (p < 0.8) spark(x, Math.max(7, y), i % 2 ? "#5ce8d8" : "#c89cff", p > 0.2 && p < 0.5 ? 2 : 1);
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
return bouncy_mushroom_pad_16bit;
},
function(){
const business_card_holder_16bit = (() => {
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
    const ease = (a) => Math.max(0, Math.min(1, a));
    const open = u < 50 ? ease(u / 10) : 1 - ease((u - 50) / 9);
    const rise = u < 30 ? ease((u - 12) / 10) : 1 - ease((u - 40) / 8);
    const navy = ["#141a4a", "#26347c", "#3c50a8", "#8294e0"];
    const lining = ["#20265c", "#4a5ca0", "#6478bc", "#a0b0e8"];
    const paper = ["#b0b4d0", "#f4f4fa", "#ffffff", "#ffffff"];
    const lift = Math.round(open * 34);
    const fy = 36 - lift + 17;
    if (fy < 36) put(P(13, 37, 59, 37, 56, fy, 16, fy), lining);
    put(R(11, 34, 50, 30, 4), navy);
    put(P(16, 31, 52, 28, 54, 46, 18, 48), paper);
    put(P(19, 34, 56, 33, 56, 50, 19, 50), paper);
    const cy = 36 - Math.round(rise * 17);
    put(R(18, cy, 36, 22, 1), paper);
    box(20, cy + 2, 32, 1, "#dfe2f2");
    put(R(11, 46, 50, 19, 4), navy);
    for (let x = 14; x < 58; x += 4) { box(x, 49, 2, 1, "#8294e0"); box(x, 61, 2, 1, "#8294e0"); }
    box(14, 52, 1, 8, "#8294e0");
    box(57, 52, 1, 8, "#8294e0");
    put(E(36, 46, 7, 3.5).map((v, i) => (((i / S) | 0) >= 46 ? v : 0)), paper);
    put(E(48, 56, 3, 3), ["#8a5a10", "#e0a828", "#ffd858", "#fff8c0"], "ball");
    if (fy >= 36) {
      put(P(12, 35, 60, 35, 60, 37, 52, fy, 20, fy, 12, 37), ["#1c2660", "#32449a", "#4c62bc", "#a0b0f0"]);
      box(33, fy - 3, 7, 2, "#e0a828");
    }
    outer();
    if (rise > 0.95 && u % 10 < 6) spark(56, cy - 1, "#ffd858", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return business_card_holder_16bit;
},
function(){
const awl_tool_stationery_16bit = (() => {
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
    const paper = ["#a8a0b8", "#e8e4ee", "#ffffff", "#ffffff"];
    for (let i = 3; i >= 0; i--) {
      const y = 48 + i * 3;
      put(P(6, y + 3, 27, y - 3, 55, y + 2, 34, y + 9), i === 0 ? ["#c8c0cc", "#f8f4ea", "#ffffff", "#ffffff"] : paper, i === 0 ? undefined : "flat");
    }
    const u = t % 30;
    const down = u < 5 ? u / 5 : u < 12 ? 1 : u < 17 ? 1 - (u - 12) / 5 : 0;
    const dy = Math.round(down * 9) - 9;
    const hx = 30, hy = 53;
    if (u >= 12 || u < 2) {
      put(E(hx, hy, 3, 1.8), "#3a2c48", "flat", "#8c8098");
      if (u >= 14 && u < 26) spark(hx + 1, hy - 1, "#ffd040", u < 21 ? 2 : 1);
    }
    const silver = ["#68718f", "#a9b4cc", "#e8eefc", "#ffffff"];
    const tipx = hx, tipy = hy + dy;
    put(P(tipx, tipy + 1, tipx + 1, tipy - 4, tipx + 4, tipy - 15, tipx + 8, tipy - 14, tipx + 3, tipy - 3), silver);
    line(tipx + 1, tipy - 3, tipx + 5, tipy - 14, "#ffffff");
    put(L(tipx + 5, tipy - 13, tipx + 7, tipy - 18, 8), ["#8a5a10", "#e0a828", "#ffd858", "#fff8c0"]);
    const wood = ["#6a2e18", "#a8522a", "#d8823c", "#ffc078"];
    const ax = tipx + 11, ay = tipy - 24;
    put(U(L(tipx + 7, tipy - 18, ax, ay, 7), E(ax + 1, ay - 2, 8, 8)), wood, "ball");
    line(ax - 4, ay - 4, ax - 1, ay - 8, "#ffd9a0", 2);
    line(ax - 2, ay + 3, ax + 6, ay - 7, "#8a3c20");
    line(ax + 2, ay + 4, ax + 8, ay - 2, "#8a3c20");
    function U(a, b) { return a.map((v, i) => v | b[i]); }
    const red = ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"];
    put(P(46, 55, 61, 46, 65, 52, 50, 62), red);
    put(E(48, 59, 3.4, 4.2), ["#6a0c1c", "#a81c2c", "#d02c3c", "#ff6a5c"], "ball");
    line(51, 54, 60, 49, "#ffb0a0");
    outer();
    if (u >= 5 && u < 9) for (const [a, b] of [[-7, -3], [6, -2], [-6, 3]]) line(hx + a, hy + b, hx + a * 1.4, hy + b * 1.4, "#f0a020");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return awl_tool_stationery_16bit;
},
function(){
const charango_16bit = (() => {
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
    const ang = 0.7, ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (u, v) => [34 + u * sa + v * ca, 39 - u * ca + v * sa];
    const shape = (fn) => mk(1, 1, 70, 70, (x, y) => {
      const dx = x - 34, dy = y - 39;
      return fn(dx * sa - dy * ca, dx * ca + dy * sa);
    });
    const oval = (cu, ru, rv) => shape((u, v) => ((u - cu) / ru) ** 2 + (v / rv) ** 2 <= 1);
    const join = (a, b) => a.map((v, i) => v | b[i]);
    const wood = ["#7a3a16", "#c06c28", "#e89a40", "#ffd488"];
    put(join(oval(-17, 13, 14), oval(-4, 9, 10)), wood, "ball");
    put(join(oval(-17, 10.5, 11.5), oval(-5, 7, 7.5)), ["#c8883c", "#f0bc6a", "#ffd894", "#fff0c8"]);
    put(oval(-9, 5.6, 5.6), ["#1f8a8a", "#e84a6a", "#ffd040", "#ffffff"], "flat");
    put(oval(-9, 3.8, 3.8), "#2a1420");
    put(shape((u, v) => u >= -6 && u <= 24 && Math.abs(v) <= 3.6), ["#3a1c14", "#6a3420", "#8a4a2c", "#b87048"]);
    for (let u = 0; u < 23; u += 4) { const a = at(u, -3), b = at(u, 3); line(a[0], a[1], b[0], b[1], "#d8c8b0"); }
    put(shape((u, v) => u >= 23 && u <= 33 && Math.abs(v) <= 3.5 + (u - 23) * 0.22), wood);
    for (const u of [25, 28, 31]) for (const d of [-1, 1]) {
      const p = at(u, d * (5.5 + (u - 23) * 0.22));
      put(E(Math.round(p[0]), Math.round(p[1]), 1.7, 1.7), ["#8890a8", "#e8ecf8", "#ffffff", "#ffffff"], "ball");
    }
    put(shape((u, v) => u >= -22 && u <= -19 && Math.abs(v) <= 6), ["#2a1420", "#4a2418", "#6a3420", "#8a4a2c"]);
    const amp = [1.5, 1.1, 0.6, 0.3][Math.floor((t % 20) / 5)];
    for (let k = -2; k <= 2; k++) {
      for (let u = -20; u <= 24; u += 0.5) {
        const w = u < 4 ? Math.sin((u + 20) / 24 * Math.PI) * amp * Math.sin(TAU * t / 4 + k) : 0;
        const p = at(u, k * 1.35 + w);
        dot(p[0], p[1], k % 2 ? "#8a6450" : "#fff8e0");
      }
    }
    const h = at(30, 6);
    const bands = ["#e82c54", "#ffcc30", "#24b0a0", "#7a48d0", "#f47a24"];
    const ribbon = new Uint8Array(S * S), color = [];
    for (let k = 0; k < 27; k++) {
      const q = k / 26;
      const x = Math.round(h[0] + 1 + Math.sin(q * 5 - TAU * t / 20) * 2.6 * q);
      const y = Math.round(h[1] + k * 1.0);
      for (let a = -2; a <= 2; a++) {
        const i = y * S + x + a;
        ribbon[i] = 1;
        color[i] = a === 0 && k % 2 ? "#fff8e0" : bands[Math.floor(k / 3) % 5];
      }
    }
    put(ribbon, "#e82c54");
    color.forEach((c, i) => dot(i % S, (i / S) | 0, c));
    outer();
    if (t % 20 < 10) for (const [u, v] of [[-10, 17], [-2, 15]]) {
      const a = at(u, v + (t % 20) * 0.3), b = at(u + 4, v + (t % 20) * 0.3);
      line(a[0], a[1], b[0], b[1], "#f0a020");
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
return charango_16bit;
}
]);
