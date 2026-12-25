window.pixelBatch("4861-16bit",[
function(){
const filtration_setup_16bit = (() => {
  const M = 1, S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => {
      cyl(54, 6, 4, 54, ["#4c5474", "#7880a0", "#b4bcd8", "#eef2ff"]);
      rect(40, 59, 23, 4, "#3c4260"); rect(40, 59, 23, 1, "#8890b0");
      rect(42, 30, 13, 3, "#7880a0"); rect(42, 30, 13, 1, "#c8d0ec");
      rect(52, 28, 8, 7, "#545c80"); rect(52, 28, 8, 1, "#a0a8c8");
    });
    // 下のビーカー
    const drip = f % 12;
    part(() => {
      poly([[19, 46], [43, 46], [42, 63], [20, 63]], "#d4eefc");
      rect(20, 53, 22, 9, "#7cd4f4"); rect(20, 53, 22, 1, "#e8fcff"); rect(36, 54, 6, 8, "#4cb0e0");
      rect(18, 45, 27, 2, "#f4fcff");
      for (let y = 49; y < 60; y += 3) rect(35, y, 4, 1, "#3c80a8");
      line(22, 48, 22, 60, "#ffffff");
    });
    // 漏斗
    part(() => {
      poly([[15, 25], [47, 25], [33, 39], [29, 39]], "#c4e4f8");
      rect(29, 38, 4, 7, "#c4e4f8"); rect(32, 38, 1, 7, "#78a8cc");
      rect(14, 24, 35, 2, "#f4fcff");
    }, "#3c6488");
    part(() => {
      poly([[18, 22], [44, 22], [31, 37]], (x) => x < 31 ? "#fffdf4" : "#e4dcc8");
      poly([[21, 26], [41, 26], [31, 36]], (x, y) => y < 28 ? "#d0a060" : x < 30 ? "#b07c40" : "#8c5c2c");
      line(31, 27, 31, 35, "#c89858");
      for (const [x, y] of [[27, 29], [34, 30], [30, 32]]) px(x, y + (f % 16 < 8 ? 0 : 1), "#5c3818");
      line(18, 22, 31, 37, "#ffffff");
    }, "#8c8068");
    part(() => { seg(20, 6, 34, 28, 1.3, 1.3, "#dcf4ff"); line(21, 6, 34, 27, "#ffffff"); }, "#3c6488");
    // 注ぐビーカー
    part(() => {
      poly([[4, 9], [16, 4], [26, 15], [17, 24]], "#d4eefc");
      poly([[9, 16], [23, 14], [24, 16], [17, 23]], (x, y) => y < 17 ? "#d8b078" : "#a87840");
      line(5, 10, 16, 23, "#ffffff");
      seg(16, 4, 27, 15, 0.8, 0.8, "#f4fcff");
      for (let k = 0; k < 3; k++) line(10 + k * 3, 9 + k * 3, 12 + k * 3, 8 + k * 3, "#3c80a8");
    }, "#3c6488");
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, x = 23 + u * 9, y = 16 + u * 11;
      const c = (i - f) % 4 === 0 ? "#f0d4a0" : "#b07c40";
      fx(x, y, c); fx(x - 1, y + 1, c);
    }
    if (drip < 6) {
      const y = 46 + drip * drip * 0.22;
      ell(30, y, 1.2, 1.8, "#5cc0f4"); px(30, y - 1, "#ffffff");
    } else if (drip < 10) {
      const r = (drip - 5) * 2;
      rect(31 - r, 53, 2, 1, "#ffffff"); rect(30 + r, 53, 2, 1, "#ffffff");
      if (drip < 8) { px(28, 51, "#e8fcff"); px(34, 51, "#e8fcff"); }
    }
    if (drip >= 9) { px(30, 46, "#5cc0f4"); }
    spark(48, 50, f % 24 < 12 ? 1 : 2, "#8fe4ff");
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return filtration_setup_16bit;
},
function(){
const pacemaker_device_16bit = (() => {
  const M = 2, S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#4a5478", "#6c789c", "#98a4c4", "#c4d0e8", "#e8f0ff", "#ffffff"];
  function scene(f, t) {
    const beat = f % 24;
    const pulse = beat < 3 ? 2 : beat < 6 ? 1 : 0;
    // 二本のリード線
    const leads = [
      [[29, 21], [24, -2], [1, 8], [8, 36], "#f4f0e4"],
      [[39, 21], [34, 0], [56, 2], [62, 16], "#8cc4f8"]
    ];
    for (const [a, b, c, d, col] of leads) {
      const at = u => {
        const v = 1 - u;
        return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
      };
      part(() => {
        let p = a;
        for (let i = 1; i <= 28; i++) { const q = at(i / 28); seg(p[0], p[1], q[0], q[1], 1.1, 1.1, col); p = q; }
        seg(d[0], d[1], d[0], d[1] + 4, 2.2, 2.2, (x) => x < d[0] ? "#e8f0ff" : "#6c789c");
        line(d[0], d[1] + 6, d[0], d[1] + 8, "#c4d0e8");
      });
      if (beat < 18) { const p = at(beat / 18); spark(p[0], p[1], 1, "#58f8c0"); }
    }
    part(() => {
      ell(34, 41, 23, 21, STEEL);
      ell(34, 41, 19, 17, STEEL.slice(1));
    });
    part(() => {
      poly([[23, 17], [45, 17], [49, 27], [19, 27]], (x, y) => y < 20 ? "#dffaff" : x < 34 ? "#a4dcec" : "#78b8d4");
      for (const x of [29, 39]) { ell(x, 22, 2.8, 2.8, STEEL); px(x, 22, "#2a2448"); }
      line(24, 19, 30, 19, "#ffffff");
    });
    part(() => {
      ell(34, 45, 17, 10, "#14283c");
      ell(34, 45, 16, 9, "#0c3438");
    }, "#4a5478");
    for (let y = 39; y <= 51; y += 4) for (let x = 22; x <= 46; x += 4) px(x, y, "#14504c");
    const ecg = p => p < 6 ? 0 : p < 8 ? -2 : p < 9 ? 0 : p < 11 ? -7 : p < 13 ? 4 : p < 15 ? 0 : p < 19 ? -2 : 0;
    let prev = null;
    for (let x = 19; x <= 49; x++) {
      const y = 47 + ecg((x + f) % 24);
      const c = x > 43 ? "#e8fff4" : "#40f0a0";
      if (prev !== null) line(x - 1, prev, x, y, c);
      prev = y;
    }
    part(() => {
      ell(34, 32, 3.6, 3.6, pulse ? ["#e83050", "#ff5468", "#ff98a0", "#ffe0e4"] : ["#701830", "#98243c", "#b83c50", "#d86878"]);
    });
    if (pulse === 2) spark(34, 32, 3, "#ff8090");
    if (pulse === 1) { spark(34, 25 + 7, 1, "#ffb0b8"); }
    if (beat < 8) {
      const r = 25 + beat * 0.8;
      for (let a = -0.6; a <= 0.6; a += 0.08) { fx(34 + Math.cos(a) * r, 44 + Math.sin(a) * r * 0.9, "#ff6880", 1); fx(34 - Math.cos(a) * r, 44 + Math.sin(a) * r * 0.9, "#ff6880", 1); }
    }
    line(19, 33, 23, 29, "#ffffff"); line(18, 36, 18, 37, "#ffffff");
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pacemaker_device_16bit;
},
function(){
const bump_on_head_16bit = (() => {
  const M = 0, S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#c07058", "#e89c78", "#ffc49c", "#ffddc0"];
  const HAIR = ["#140c20", "#241a36", "#3a2c54", "#5c4a80"];
  function scene(f, t) {
    const sw = [0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = t * TAU + k * TAU / 3;
      stars.push([34 + Math.cos(a) * 24, 16 + Math.sin(a) * 6, Math.sin(a), k]);
    }
    const star = ([x, y]) => part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.4 : 5.4; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      poly(p, (px2, py2) => py2 < y ? "#ffee60" : "#ffc018");
      px(x - 1, y - 1, "#ffffff"); px(x, y - 2, "#ffffff");
    }, "#8c4c00");
    stars.filter(s => s[2] < 0).forEach(star);
    part(() => { ell(34, 41, 24, 21, HAIR); });
    for (const s of [-1, 1]) part(() => { ell(34 + s * 21, 46, 4.5, 5.5, SKIN); ell(34 + s * 21, 46, 1.8, 2.6, "#e89c78"); });
    part(() => { ell(34, 46, 20, 16, SKIN); });
    part(() => {
      ell(34, 34, 21, 11, HAIR);
      poly([[13, 33], [20, 33], [17, 46], [13, 41]], HAIR[1]);
      poly([[55, 33], [48, 33], [51, 46], [55, 41]], HAIR[0]);
      for (const [x, w] of [[18, 9], [27, 10], [37, 9], [45, 8]]) poly([[x, 37], [x + w, 37], [x + w / 2 - 2, 44]], HAIR[1]);
      for (let a = -2.6; a < -1.9; a += 0.06) { px(34 + Math.cos(a) * 18, 37 + Math.sin(a) * 11, "#8c78b8"); px(34 + Math.cos(a) * 17, 37 + Math.sin(a) * 10, "#5c4a80"); }
    });
    // こぶ
    const by = 19 - sw * 0.7;
    part(() => {
      ell(34, by, 9 + sw * 0.8, 9 + sw * 0.7, ["#c03c68", "#e85c84", "#ff84a0", "#ffacbc", "#ffd8e0"]);
      for (let i = 0; i < S * S; i++) if (g[i] && Math.floor(i / S) > 27 + M) g[i] = "";
    }, "#7c1c48");
    part(() => {
      seg(31, by - 3, 39, by + 4, 1.7, 1.7, "#fff4dc");
      seg(39, by - 3, 31, by + 4, 1.7, 1.7, "#fff4dc");
      px(35, by, "#d8c498"); px(34, by + 1, "#d8c498");
    }, "#a87c50");
    // 顔
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      line(x + s * 3, 45, x - s * 2, 48, "#2a1828"); line(x - s * 2, 48, x + s * 3, 51, "#2a1828");
      line(x + s * 3, 46, x - s * 1, 48, "#2a1828");
      rect(x + s * 4 - 2, 53, 5, 2, "#ff7c80");
    }
    const open = sw > 1;
    if (open) { ell(34, 56, 4, 3.2, "#8c2438"); ell(34, 57, 2.4, 1.4, "#ff7888"); }
    else { line(30, 56, 32, 54, "#8c2438"); line(32, 54, 34, 56, "#8c2438"); line(34, 56, 36, 54, "#8c2438"); line(36, 54, 38, 56, "#8c2438"); }
    const tear = f % 24;
    part(() => { ell(18, 50 + tear * 0.25, 2, 3 + (tear > 12 ? 0.5 : 0), ["#2a8cd4", "#5cc4f8", "#c8f0ff"]); });
    stars.filter(s => s[2] >= 0).forEach(star);
    if (sw === 3) { for (const s of [-1, 1]) { line(34 + s * 15, by - 5, 34 + s * 18, by - 8, "#ff4868"); line(34 + s * 16, by, 34 + s * 20, by, "#ff4868"); } }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return bump_on_head_16bit;
},
function(){
const kick_the_can_16bit = (() => {
  const M = 4, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => { ell(34, 52, 29, 11, ["#8c6440", "#b08858", "#cca470", "#dcbc88"]); });
    for (let a = 0; a < TAU; a += 0.04) { px(34 + Math.cos(a) * 21, 52 + Math.sin(a) * 7.5, "#fff8e8"); px(34 + Math.cos(a) * 20, 52 + Math.sin(a) * 7, "#f0e4c8"); }
    for (const [x, y] of [[10, 51], [20, 60], [48, 60], [58, 50], [28, 46], [44, 45]]) { px(x, y, "#8c6440"); px(x + 1, y, "#f4dcac"); }
    const u = f < 8 ? 0 : f < 40 ? (f - 8) / 32 : 0;
    const cx = 34 + Math.sin(u * TAU) * 7;
    const cy = 42 - 4 * u * (1 - u) * 29;
    const ang = u * TAU * 2 + (f >= 40 && f < 46 ? [0.3, -0.22, 0.14, -0.08, 0.04, 0][f - 40] : 0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    if (u > 0) ell(cx, 52, 7 - 3 * Math.sin(u * Math.PI), 2.5, "#8c6440");
    part(() => {
      poly([R(-8, -11), R(8, -11), R(8, 11), R(-8, 11)], (x, y) => {
        const lx = (x - cx) * ca + (y - cy) * sa, ly = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(ly) > 8) return lx < -3 ? "#f4f8ff" : lx < 3 ? "#c0c8e0" : "#8088a8";
        if (ly > -3 && ly < 3) return lx < -4 ? "#ffffff" : lx < 3 ? "#f8ecd4" : "#c8b898";
        return lx < -5 ? "#ff7460" : lx < -2 ? "#ffb4a0" : lx < 3 ? "#e82c30" : lx < 6 ? "#b81828" : "#801020";
      });
      const top = R(0, -11), bot = R(0, 11);
      for (const [p, c] of [[bot, "#8088a8"], [top, "#dce4f8"]]) {
        for (let i = -7; i <= 7; i++) for (let j = -3; j <= 3; j++) {
          if (i * i / 56 + j * j / 9 > 1) continue;
          const q = [p[0] + i * ca - j * sa, p[1] + i * sa + j * ca];
          px(q[0], q[1], c);
        }
      }
      for (let i = -5; i <= 5; i++) { const q = R(i, -11 + (Math.abs(i) > 3 ? 1 : 2)); px(q[0], q[1], "#8088a8"); }
      const hole = R(2, -11); ell(hole[0], hole[1], 1.6, 1.2, "#3c3450");
    });
    // 蹴り足
    const kick = f >= 3 && f < 8 ? (f - 2) / 5 : f >= 8 && f < 16 ? 1 - (f - 8) / 8 : 0;
    const sx = 11 + kick * 10, sy = 49 - kick * 5;
    part(() => {
      seg(sx - 4, sy - 12, sx - 1, sy - 3, 3.4, 3, "#2c4c8c");
      seg(sx - 1, sy - 5, sx - 1, sy - 2, 2.8, 2.8, "#f4f4f8");
      ell(sx + 1, sy + 1, 6.5, 4.4, ["#1c5c9c", "#2c84cc", "#54b0ec", "#98dcff"]);
      rect(sx - 5, sy + 3, 13, 2, "#f8f8ff");
      ell(sx + 6, sy + 1, 2.4, 2.4, "#f8f8ff");
      line(sx - 1, sy - 1, sx + 2, sy, "#ffffff");
    });
    if (f >= 7 && f < 12) {
      spark(25, 44, 5 - (f - 7), "#ffe030");
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1]]) { const d = f - 4; fx(25 + a * d, 44 + b * d, "#ffffff"); fx(25 + a * (d + 1), 44 + b * (d + 1), "#ffe030"); }
    }
    if (u > 0.08 && u < 0.92) {
      for (let k = 1; k <= 5; k++) {
        const v = u - k * 0.035;
        if (v <= 0) continue;
        const x = 34 + Math.sin(v * TAU) * 7, y = 42 - 4 * v * (1 - v) * 29;
        fx(x - 10, y + 4, k < 3 ? "#ffffff" : "#8cc8f0", 1); fx(x + 10, y - 2, k < 3 ? "#ffffff" : "#8cc8f0", 1);
      }
    }
    if (f >= 40 && f < 47) {
      const d = f - 40;
      for (const s of [-1, 1]) { part(() => { ell(34 + s * (11 + d * 1.6), 54 - d * 0.5, 3.4 - d * 0.35, 3 - d * 0.3, ["#d8c4a0", "#f4e8cc"]); }, "#8c6440"); }
    }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kick_the_can_16bit;
},
function(){
const tabletop_smoker_16bit = (() => {
  const M = 2, S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const lift = f < 24 ? 0 : f < 32 ? (f - 24) : f < 40 ? 8 : 8 - (f - 40);
    const fill = f < 24 ? 0.3 + f / 34 : f < 40 ? 1 - (f - 24) / 18 : 0.12 + (f - 40) / 45;
    part(() => {
      ell(37, 56, 25, 8, ["#5c3420", "#8c5430", "#b87844", "#dca064"]);
    });
    ell(37, 54, 22, 6, "#a46838");
    ell(37, 54, 19, 4.5, "#c88c50");
    // 網
    part(() => {
      for (let x = 20; x <= 54; x += 4) line(x, 47, x - 2, 53, "#c4cce4");
      rect(19, 47, 37, 2, "#e8f0ff"); rect(17, 52, 37, 1, "#9ca8c8");
    });
    part(() => {
      poly([[22, 38], [35, 33], [38, 37], [38, 47], [22, 47]], (x, y) => y < 38 + (x > 34 ? 0 : 1) ? "#ffe478" : "#ffc030");
      poly([[35, 37], [38, 37], [38, 47], [35, 47]], "#e09818");
      ell(27, 42, 2, 2, "#d88c10"); ell(33, 44, 1.5, 1.5, "#d88c10"); px(31, 40, "#d88c10");
    }, "#8c5000");
    part(() => { ell(46, 41, 6.4, 7.6, ["#8c4c20", "#b87030", "#dc9c4c", "#f4c478", "#ffe4b0"]); px(43, 37, "#ffffff"); px(44, 36, "#ffffff"); });
    // 煙
    const puff = [[24, 45], [50, 44], [36, 42], [28, 33], [45, 31], [36, 25], [23, 39], [53, 37]];
    const n = Math.round(Math.min(1, fill) * puff.length);
    for (let k = 0; k < n; k++) {
      const [x, y] = puff[k], a = t * TAU * 3 + k * 1.7;
      const xx = x + Math.cos(a) * 1.6, yy = y + Math.sin(a) * 1.4;
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const d = i * i / 27 + j * j / 16;
        if (d <= 1 && (d < 0.3 || (i + j + k) % 2 === 0)) px(xx + i, yy + j, j < -1 ? "#ffffff" : j < 2 ? "#e4e8f4" : "#c0c4dc");
      }
    }
    // ガラス蓋
    const top = 50 - lift;
    for (let a = Math.PI; a <= TAU + 0.01; a += 0.02) {
      const x = 37 + Math.cos(a) * 22, y = top + Math.sin(a) * 32;
      px(x, y, a < 4.3 ? "#f0fcff" : "#9cd4ec"); px(37 + Math.cos(a) * 21, top + Math.sin(a) * 31, "#c8ecfc");
    }
    for (let x = 15; x <= 59; x++) { px(x, top, "#9cd4ec"); px(x, top + 1, "#e8fbff"); }
    for (let a = 3.45; a < 4.25; a += 0.04) { px(37 + Math.cos(a) * 18, top + Math.sin(a) * 27, "#ffffff"); px(37 + Math.cos(a) * 17, top + Math.sin(a) * 26, "#ffffff"); }
    line(55, top - 12, 56, top - 6, "#ffffff");
    part(() => { ell(37, top - 34, 4.6, 3.6, ["#5c3420", "#8c5430", "#b87844", "#f0c088"]); rect(35, top - 32, 5, 2, "#c4cce4"); });
    // 燻煙器と管
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = 9 + u * 12, y = 42 - Math.sin(u * Math.PI) * 14 + u * 4;
        ell(x, y, 1.5, 1.5, i % 3 ? "#6c7494" : "#a4acc8");
      }
    });
    part(() => {
      cyl(5, 43, 10, 17, ["#30344c", "#50587c", "#7c88ac", "#b8c4e0"]);
      rect(5, 43, 10, 2, "#d8e0f4"); rect(7, 49, 5, 4, "#ff8020"); px(8, 50, f % 8 < 4 ? "#fff0a0" : "#ffc040");
    });
    if (lift > 2) {
      for (let k = 0; k < 6; k++) {
        const d = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
        const x = 37 + s * (23 + d * 0.2), y = top - d * 1.3 - (k % 3) * 3;
        part(() => { ell(x, y, 3.4 - d * 0.12, 3 - d * 0.1, ["#c0c4dc", "#e4e8f4", "#ffffff"]); }, "#8c90b0");
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tabletop_smoker_16bit;
},
function(){
const sugarcane_juice_16bit = (() => {
  const M = 3, S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = ["#701828", "#a82c34", "#d84840", "#f47c60"];
  function scene(f, t) {
    const turn = t * TAU * 3;
    // 背後のサトウキビ
    [[7, 9, 11, 61], [15, 17, 13, 61]].forEach(([x0, y0, x1, y1], k) => {
      part(() => {
        seg(x0, y0, x1, y1, 2.6, 3, (x, y) => (y + k * 4) % 10 === 0 ? "#3c6420" : (y + k * 4) % 10 === 1 ? "#e4f490" : x < (x0 + x1) / 2 ? "#b8dc58" : x > (x0 + x1) / 2 + 1 ? "#5c8c28" : "#88b838");
      });
      part(() => { seg(x0, y0, x0 + 5 - k * 2, y0 - 4, 1.6, 0.5, "#58b840"); seg(x0, y0, x0 - 3, y0 - 5, 1.4, 0.5, "#88d858"); });
    });
    part(() => {
      rect(28, 9, 5, 43, RED[2]); rect(28, 9, 1, 43, RED[3]); rect(52, 9, 5, 43, RED[1]);
      rect(26, 8, 33, 4, RED[2]); rect(26, 8, 33, 1, RED[3]);
      rect(30, 49, 28, 4, RED[1]); rect(30, 49, 28, 1, RED[3]);
      rect(32, 53, 4, 10, RED[1]); rect(51, 53, 4, 10, RED[0]);
      rect(29, 61, 10, 2, RED[0]); rect(48, 61, 10, 2, RED[0]);
    });
    for (const [cy, d] of [[19, 1], [34, -1]]) {
      part(() => {
        rect(33, cy - 7, 19, 15, (x, y) => {
          const v = y - cy;
          const stripe = ((v + d * Math.floor(f / 2)) % 4 + 4) % 4 === 0;
          return v < -5 ? "#7c88a8" : v < -1 ? (stripe ? "#98a4c4" : "#eef4ff") : v < 3 ? (stripe ? "#6c789c" : "#b8c4e0") : (stripe ? "#4c5474" : "#8490b0");
        });
        rect(33, cy - 7, 2, 15, "#545c80"); rect(50, cy - 7, 2, 15, "#545c80");
      });
    }
    // 搾られる茎
    part(() => {
      rect(22, 24, 24, 6, (x, y) => (x - Math.floor(f / 2)) % 8 === 0 ? "#3c6420" : (x - Math.floor(f / 2)) % 8 === 1 ? "#e4f490" : y < 26 ? "#c8e868" : y > 27 ? "#6c9c30" : "#98c440");
      ell(22, 26.5, 2, 3, "#e8f4b0"); px(22, 26, "#98c440");
    });
    // 手回しハンドル
    const hx = 58 + Math.cos(turn) * 3, hy = 26 + Math.sin(turn) * 11;
    part(() => {
      seg(55, 26, hx, hy, 1.6, 1.6, "#545c80");
      ell(55, 26, 3.4, 3.4, ["#4c5474", "#8490b0", "#e8f0ff"]);
      ell(hx + 1, hy, 3, 3, ["#5c3420", "#8c5430", "#c88c50", "#f0c088"]);
    });
    part(() => { poly([[31, 40], [47, 40], [41, 45], [33, 45]], "#c4cce4"); rect(31, 40, 17, 1, "#ffffff"); seg(34, 44, 30, 46, 1.4, 1.4, "#98a4c4"); });
    // コップ
    part(() => {
      poly([[20, 46], [42, 46], [39, 63], [23, 63]], (x, y) => y < 49 ? "#eefcff" : x < 26 ? "#e0f49c" : x > 36 ? "#8cb848" : "#c0e468");
      rect(19, 45, 25, 2, "#ffffff");
      rect(22, 49, 19, 2, "#f4ffc8");
      line(24, 52, 25, 60, "#ffffff");
      ell(32, 56, 3, 3, "#d8f488"); px(35, 53, "#f4ffc8"); px(29, 59, "#f4ffc8");
    }, "#3c6448");
    const dr = f % 8;
    for (let k = 0; k < 2; k++) {
      const y = 45 + ((dr + k * 4) % 8) * 0.7;
      if (y < 49) { fx(30, y, "#f4ffc8"); fx(30, y + 1, "#a8d840"); }
    }
    fx(30, 45, "#c0e468"); fx(29, 49 + (dr > 4 ? 1 : 0), "#ffffff"); fx(32, 48 + (dr > 4 ? 0 : 1), "#ffffff");
    part(() => { seg(38, 52, 45, 37 + 4, 0.9, 0.9, "#ff6888"); });
    spark(46, 58, f % 24 < 12 ? 2 : 1, "#d8f488");
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return sugarcane_juice_16bit;
},
function(){
const tsumami_zaiku_16bit = (() => {
  const M = 1, S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const PINK = ["#b83c70", "#e86c98", "#ff98b8", "#ffc4d8", "#fff0f4"];
  const CRIM = ["#6c0c28", "#a81834", "#d82c40", "#f45c5c", "#ffa494"];
  function flower(cx, cy, n, len, wid, ramp, rot, core) {
    for (let k = 0; k < n; k++) {
      const a = rot + k * TAU / n, ca = Math.cos(a), sa = Math.sin(a);
      part(() => {
        const at = (l, w) => [cx + ca * l - sa * w, cy + sa * l + ca * w];
        const lit = -ca * 0.5 - sa * 0.7;
        const i = lit > 0.35 ? 3 : lit > -0.35 ? 2 : 1;
        poly([at(0, -1), at(len * 0.6, -wid), at(len * 0.9, -wid * 0.7), at(len + 1, 0), at(len * 0.9, wid * 0.7), at(len * 0.6, wid), at(0, 1)], ramp[i]);
        const p = at(len * 0.45, 0), q = at(len * 0.95, 0);
        line(p[0], p[1], q[0], q[1], ramp[i - 1]);
        const r = at(len * 0.55, -wid * 0.55), s = at(len * 0.85, -wid * 0.4);
        line(r[0], r[1], s[0], s[1], ramp[i + 1]);
      }, ramp[0]);
    }
    part(() => {
      ell(cx, cy, core, core, ["#a86c08", "#e0a420", "#ffd448", "#fff4a0"]);
      for (let k = 0; k < 6; k++) px(cx + Math.cos(k * TAU / 6) * core * 0.55, cy + Math.sin(k * TAU / 6) * core * 0.55, "#fff8d0");
    }, "#7c4800");
  }
  function scene(f, t) {
    part(() => { seg(30, 24, 62, 8, 1.6, 0.8, "#e8b838"); line(46, 15, 61, 7, "#fff09a"); ell(61, 8, 2.6, 2.6, ["#a86c08", "#ffd448", "#fff4a0"]); });
    for (const [x, y, a] of [[10, 12, -2.5], [46, 37, 0.7], [11, 35, 2.5]]) {
      part(() => {
        const ca = Math.cos(a), sa = Math.sin(a);
        poly([[x - ca * 7, y - sa * 7], [x - sa * 4, y + ca * 4], [x + ca * 7, y + sa * 7], [x + sa * 4, y - ca * 4]], "#3c9c60");
        line(x - ca * 5, y - sa * 5, x + ca * 5, y + sa * 5, "#90e0a0");
      }, "#14482c");
    }
    // 下がり房
    [[18, 5, 0], [27, 4, 1], [37, 5, 2]].forEach(([x, n, k]) => {
      const sway = d => Math.sin(t * TAU * 2 - d * 0.55 + k * 0.8) * d * 0.55;
      const y0 = 34 + (k === 1 ? 4 : 0);
      part(() => {
        for (let d = 1; d <= n; d++) {
          const xx = x + sway(d), y = y0 + d * 4.4;
          poly([[xx, y - 3], [xx + 3, y], [xx, y + 2.6], [xx - 3, y]], (px2) => px2 < xx ? (d % 2 ? "#ff98b8" : "#fff0f4") : (d % 2 ? "#e86c98" : "#ffc4d8"));
        }
        const xe = x + sway(n + 1), ye = y0 + (n + 1) * 4.4;
        ell(xe, ye, 2.2, 2.6, ["#a86c08", "#e0a420", "#ffd448", "#fff4a0"]);
      }, "#7c2448");
      if ((Math.floor(f / 4) + k) % 3 === 0) spark(x + sway(n + 1) + 3, y0 + (n + 1) * 4.4 - 1, 1, "#ffe466");
    });
    flower(48, 27, 8, 11, 4.2, CRIM, 0.4, 3);
    flower(25, 24, 8, 17, 6.4, PINK, 0.05, 5);
    flower(25, 24, 6, 9, 4, CRIM, 0.5, 3.4);
    flower(44, 13, 5, 8, 3.8, PINK, -0.3, 2.4);
    const g1 = Math.floor(f / 8) % 6;
    const spots = [[20, 12], [53, 22], [44, 9], [12, 28], [30, 19], [55, 34]];
    spark(spots[g1][0], spots[g1][1], (f % 8) < 4 ? 2 : 1, "#fff4c0");
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tsumami_zaiku_16bit;
},
function(){
const kairanban_16bit = (() => {
  const M = 2, S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const count = f < 36 ? 1 + Math.floor(f / 6) : 0;
    const flip = f < 36 ? 0 : (f - 35) / 13;
    part(() => {
      poly([[12, 8], [56, 8], [58, 10], [58, 61], [56, 63], [12, 63], [10, 61], [10, 10]], (x, y) => x < 13 || y < 10 ? "#6ccc80" : x > 55 || y > 60 ? "#1c6438" : "#35945a");
    });
    part(() => { rect(15, 16, 39, 45, "#c4c8dc"); }, "#1c6438");
    const page = (stamps) => {
      rect(14, 14, 39, 45, (x) => x > 50 ? "#e4e4f0" : "#fdfcf6");
      rect(18, 19, 24, 3, "#5c6888");
      for (let y = 25; y <= 33; y += 4) rect(18, y, y === 33 ? 20 : 31, 1, "#a8b0c8");
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        const x = 16 + c * 12, y = 37 + r * 10;
        rect(x, y, 11, 1, "#8890ac"); rect(x, y + 10, 11, 1, "#8890ac");
        rect(x, y, 1, 10, "#8890ac"); rect(x + 11, y, 1, 11, "#8890ac");
        const i = r * 3 + c;
        if (i < stamps) {
          const pop = i === stamps - 1 && f % 6 < 2 ? 1 : 0;
          ell(x + 5.5, y + 5, 4.2 + pop * 0.6, 4.2 + pop * 0.4, "#e0283c");
          ell(x + 5.5, y + 5, 3 + pop * 0.6, 3 + pop * 0.4, "#fff0ec");
          rect(x + 4, y + 4, 4, 1, "#e0283c"); rect(x + 5, y + 3, 1, 5, "#e0283c"); rect(x + 4, y + 7, 4, 1, "#e0283c");
        }
      }
    };
    part(() => { page(count); }, "#5c6888");
    if (flip > 0) {
      const h = Math.round(45 * (1 - flip));
      if (h > 1) {
        part(() => {
          const curl = Math.sin(flip * Math.PI) * 7;
          poly([[14, 14], [53, 14], [53 + curl * 0.6, 14 + h], [14 - curl * 0.3, 14 + h - curl * 0.6]], (x, y) => y > 14 + h - 6 ? "#d0d0e4" : "#f4f3ee");
          for (let y = 20; y < 14 + h - 8; y += 4) rect(19, y, 28, 1, "#c0c6d8");
          seg(14 - curl * 0.3, 14 + h - curl * 0.6, 53 + curl * 0.6, 14 + h, 1.6, 1.6, "#ffffff");
        }, "#5c6888");
      }
    }
    part(() => {
      rect(22, 7, 24, 9, "#c4d0e8"); rect(22, 7, 24, 2, "#ffffff"); rect(22, 13, 24, 3, "#8490b0");
      ell(34, 7, 6, 4, ["#6c789c", "#a4b0d0", "#e8f0ff", "#ffffff"]);
      ell(34, 6, 2, 1.6, "#4a5478");
      rect(25, 11, 2, 2, "#545c80"); rect(41, 11, 2, 2, "#545c80");
    });
    if (count > 0 && f % 6 < 3) {
      const i = count - 1, x = 16 + (i % 3) * 12, y = 37 + Math.floor(i / 3) * 10;
      spark(x + 10, y + 1, 2, "#ffd838");
    }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kairanban_16bit;
},
function(){
const boxing_gong_16bit = (() => {
  const M = 4, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BRASS = ["#6c3c08", "#a46810", "#d89c20", "#f8c838", "#ffe878", "#fffbd0"];
  function scene(f, t) {
    const h = f % 24;
    const since = h >= 8 ? h - 8 : h + 16;
    const vib = since < 10 ? [2, -2, 1, -1, 1, -1, 1, 0, 0, 0][since] : 0;
    part(() => {
      rect(25, 44, 8, 13, "#b8222c"); rect(25, 44, 3, 13, "#f05450"); rect(31, 44, 2, 13, "#7c1020");
      poly([[13, 56], [45, 56], [50, 63], [8, 63]], (x, y) => y < 58 ? "#f05450" : y > 61 ? "#7c1020" : "#c82c34");
      rect(21, 53, 16, 3, "#d89c20"); rect(21, 53, 16, 1, "#ffe878");
    });
    const cx = 29 + vib, cy = 27;
    part(() => {
      ell(cx, cy, 22, 22, BRASS.slice(0, 4));
      ell(cx, cy, 18.5, 18.5, BRASS);
    });
    for (let a = 0; a < TAU; a += 0.05) {
      px(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, Math.sin(a + 0.8) < 0 ? "#a46810" : "#fff0a0");
      px(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, Math.sin(a + 0.8) < 0 ? "#ffe878" : "#a46810");
    }
    part(() => { ell(cx, cy, 6.5, 6.5, BRASS); }, "#6c3c08");
    px(cx - 2, cy - 3, "#ffffff"); px(cx - 3, cy - 2, "#ffffff"); rect(cx - 13, cy - 9, 2, 3, "#ffffff"); px(cx - 11, cy - 11, "#ffffff");
    for (let k = 0; k < 4; k++) { const a = 0.78 + k * TAU / 4; part(() => { ell(cx + Math.cos(a) * 19.5, cy + Math.sin(a) * 19.5, 1.6, 1.6, "#fff0a0"); }, "#6c3c08"); }
    // 槌
    const swing = h < 4 ? h / 4 * 0.25 : h < 7 ? 0.25 + (h - 3) / 4 * 0.75 : h < 9 ? 0 : h < 14 ? (h - 8) / 5 : h < 20 ? 1 : 1 - (h - 19) / 5;
    const open = h >= 4 && h < 8 ? 1 - (h - 3) / 5 : h === 8 || h === 9 ? 0 : h > 9 ? Math.min(1, (h - 9) / 5) : 1;
    const hx = 45 + open * 9 + vib * 0.3, hy = 37 + open * 3;
    part(() => { seg(hx, hy, hx + 7 + (1 - open) * 4, hy + 18 - open * 2, 1.8, 2.2, "#c8844c"); line(hx + 1, hy + 2, hx + 8 + (1 - open) * 4, hy + 17 - open * 2, "#f4c088"); });
    part(() => {
      seg(hx - 4, hy + 1, hx + 4, hy - 2, 4.2, 4.2, (x, y) => y < hy - 2 ? "#a4acc8" : y > hy + 1 ? "#343c5c" : "#646c8c");
      ell(hx - 4, hy + 1, 2.4, 3.6, ["#8c5430", "#c88c50", "#f0c088"]);
    });
    if (since < 3) spark(43 + vib, 36, 5 - since, "#fff060");
    if (since < 14) {
      for (let k = 0; k < 2; k++) {
        const r = 24 + since * 0.8 - k * 4;
        if (r < 24) continue;
        for (let a = -0.55; a <= 0.55; a += 0.03) {
          const c = k ? "#f8c838" : "#ff8c20";
          for (const base of [Math.PI, -1.15]) fx(cx + Math.cos(base + a) * r, cy + Math.sin(base + a) * r, c, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return boxing_gong_16bit;
},
function(){
const pinch_hanger_16bit = (() => {
  const M = 4, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  let g = main;
  const post = [], rgb = {};
  const TAU = Math.PI * 2, K = "#251728";
  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 球面の陰影（ramp は暗い順の色配列、文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof ramp === "string") { px(x, y, ramp); continue; }
        const n = ramp.length, v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v + 0.12) * n / 1.08)))]);
      }
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const a = x - x0 - dx * t, b = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
        if (a * a + b * b <= r * r + 0.2) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, shade = [0.45, 0.72, 1, 0.9, 0.7, 0.52, 0.34, 0.18, 0.05];
    for (let i = 0; i < w; i++) {
      const v = shade[Math.min(8, Math.floor(i * 9 / w))];
      rect(x + i, y, 1, h, ramp[Math.min(n - 1, Math.floor(v * n))]);
    }
  }
  // 別レイヤーに描き、輪郭つきで重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭処理の後に載せる光や湯気（bg=true は背景部分だけ）
  function fx(x, y, c, bg) { post.push([Math.round(x) + M, Math.round(y) + M, c, bg]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "#ffffff");
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function put(d, i, c) {
    let v = rgb[c];
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c) {
          const l = x > 0 && main[i - 1], r = x < S - 1 && main[i + 1];
          const u = y > 0 && main[i - S], b = y < S - 1 && main[i + S];
          const diag = x > 0 && y > 0 && (main[i - S - 1] || (x < S - 1 && main[i - S + 1]) || (y < S - 1 && (main[i + S - 1] || main[i + S + 1])));
          const heavy = (x > 1 && main[i - 2]) || (y > 1 && main[i - 2 * S]);
          if (l || r || u || b || diag || heavy) c = K;
        }
        if (c) put(d, i, c);
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const i = y * S + x;
      if (q[3] && d[i * 4 + 3]) continue;
      put(d, i, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const th = 0.45 + 0.3 * Math.sin(t * TAU);
    const cx = 34, cy = 22;
    const P = (u, v) => {
      const x = u * Math.cos(th) - v * Math.sin(th), z = u * Math.sin(th) + v * Math.cos(th);
      return [cx + x * 21, cy + z * 6.5, z];
    };
    const corner = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    const bar = (a, b) => part(() => {
      seg(a[0], a[1], b[0], b[1], 1.8, 1.8, "#62c4f0");
      line(a[0], a[1] - 1, b[0], b[1] - 1, "#d8f6ff");
      line(a[0], a[1] + 1, b[0], b[1] + 1, "#2c84c0");
    }, "#14486c");
    const sock = (p, col, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 2.6;
      const x = p[0], y = p[1] + 8;
      part(() => {
        seg(x, y, x + sway * 0.6, y + 14, 3.6, 3.4, (px2, py2) => Math.floor((py2 - y) / 3) % 3 === 1 ? col[2] : px2 < x + sway * 0.3 - 1 ? col[1] : col[0]);
        const hx = x + sway * 0.6, side = k % 2 ? 1 : -1;
        seg(hx, y + 14, hx + side * 5 + sway * 0.4, y + 18, 3.8, 3, col[0]);
        ell(hx + side * 6 + sway * 0.4, y + 18, 2.6, 2.6, col[2]);
        ell(hx - side * 1, y + 16, 2, 2, col[2]);
        rect(Math.round(x) - 3, y - 1, 7, 3, col[2]);
      });
    };
    const clip = (p, c, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 1.4;
      part(() => {
        line(p[0], p[1], p[0] + sway * 0.5, p[1] + 4, "#c4d0e8");
        seg(p[0] + sway, p[1] + 5, p[0] + sway, p[1] + 9, 1.8, 1.4, c[0]);
        line(p[0] + sway - 1, p[1] + 5, p[0] + sway - 1, p[1] + 8, c[1]);
        px(p[0] + sway, p[1] + 6, "#ffffff");
      });
    };
    const CC = [["#f04868", "#ff98a8"], ["#ffb818", "#ffe478"], ["#34b860", "#84e898"], ["#9058d8", "#c49cff"], ["#ff7828", "#ffb478"]];
    const items = [];
    const socks = [[-0.62, -1, ["#e83c54", "#ff7c88", "#fff0e8"]], [0.62, -1, ["#f4a81c", "#ffd460", "#7c4ca8"]], [-0.55, 1, ["#3c74d8", "#74a8ff", "#f4f8ff"]], [0.55, 1, ["#3ca468", "#74d898", "#fff4a0"]]];
    socks.forEach(([u, v, col], k) => { const p = P(u, v); items.push({ z: p[2], fn: () => sock(p, col, k) }); });
    [[0, -1], [-1, -0.35], [-1, 0.45], [1, -0.35], [1, 0.45], [0, 1], [-1, 1], [1, 1]].forEach(([u, v], k) => {
      const p = P(u, v); items.push({ z: p[2] + 0.01, fn: () => clip(p, CC[k % 5], k) });
    });
    // 吊りひもとフック
    part(() => { for (const c of corner) line(cx, 9, c[0], c[1], "#eef4ff"); }, "#54607c");
    part(() => {
      for (let a = -Math.PI; a < 0.9; a += 0.08) ell(cx + Math.cos(a) * 3, 6.5 + Math.sin(a) * 3, 1, 1, "#62c4f0");
      ell(cx, 10.5, 2.6, 2, ["#2c84c0", "#62c4f0", "#d8f6ff"]);
    }, "#14486c");
    items.filter(i => i.z < 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] < 0) bar(corner[k], corner[(k + 1) % 4]);
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] >= 0) bar(corner[k], corner[(k + 1) % 4]);
    items.filter(i => i.z >= 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    for (let k = 0; k < 3; k++) {
      const x = 4 + (f * 1 + k * 16) % 48, y = 47 + k * 6;
      if (k !== 1 || f % 24 < 16) for (let i = 0; i < 6; i++) fx(x + i, y + Math.sin(i * 0.8) * 1, "#8cc8e8", 1);
    }
  }

  return function(frame = 0) {
    main.fill("");
    g = main;
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pinch_hanger_16bit;
}
]);
