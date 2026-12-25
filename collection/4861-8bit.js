window.pixelBatch("4861-8bit",[
function(){
const filtration_setup_8bit = (() => {
  // ろ過の実験　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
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
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const drip = f % 12;
    part(() => {
      rect(17, 3, 2, 15, "#b4bcd8"); rect(17, 3, 1, 15, "#eef2ff");
      rect(14, 18, 6, 2, "#545c80"); rect(14, 9, 3, 1, "#7880a0");
    });
    part(() => {
      rect(6, 15, 8, 5, "#d4eefc"); rect(6, 17, 8, 3, "#7cd4f4"); rect(6, 17, 8, 1, "#e8fcff");
      rect(5, 15, 1, 1, "#f4fcff");
    }, "#3c6488");
    part(() => {
      poly([[5, 8], [16, 8], [11.5, 13], [9.5, 13]], "#c4e4f8");
      rect(10, 13, 2, 2, "#c4e4f8");
      rect(5, 8, 11, 1, "#f4fcff");
    }, "#3c6488");
    poly([[7, 9], [14, 9], [10.5, 13]], (x, y) => y < 10 ? "#d0a060" : x < 11 ? "#b07c40" : "#8c5c2c");
    px(7, 8, "#fffdf4"); px(13, 8, "#fffdf4");
    line(6, 2, 11, 9, "#dcf4ff");
    part(() => {
      poly([[2, 4], [5, 2], [9, 6], [6, 9]], "#d4eefc");
      poly([[3, 6], [8, 5], [9, 6], [6, 9]], "#b07c40");
    }, "#3c6488");
    for (let i = 0; i <= 4; i++) fx(8 + i * 0.6, 6 + i * 0.8, (i - Math.floor(f / 2)) % 3 === 0 ? "#f0d4a0" : "#b07c40");
    if (drip < 6) { const y = 15 + Math.floor(drip / 3); px(10, y, "#2a9cd8"); }
    else if (drip < 10) { const r = drip < 8 ? 1 : 2; px(10 - r, 17, "#ffffff"); px(10 + r, 17, "#ffffff"); }
    spark(16, 14, f % 24 < 12 ? "#8fe4ff" : "#3c90c0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return filtration_setup_8bit;
},
function(){
const pacemaker_device_8bit = (() => {
  // 心臓ペースメーカー　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const beat = f % 24;
    const on = beat < 6;
    const leads = [
      [[9, 6], [8, 3], [6, 2], [4, 3], [3, 5], [3, 8], [2, 10], "#f4f0e4"],
      [[13, 6], [13, 3], [15, 2], [17, 3], [18, 5], [18, 7], [19, 9], "#8cc4f8"]
    ];
    for (const l of leads) {
      const col = l[7], path = [];
      part(() => {
        for (let i = 0; i < 6; i++) line(l[i][0], l[i][1], l[i + 1][0], l[i + 1][1], col);
        rect(l[6][0], l[6][1], 1, 2, "#6c789c");
      });
      for (let i = 0; i < 7; i++) path.push(l[i]);
      if (beat < 14) { const p = path[Math.floor(beat / 2)]; px(p[0], p[1], "#38e8a8"); }
    }
    part(() => {
      ell(10.5, 13.5, 8, 6.5, ["#6c789c", "#c4d0e8", "#ffffff"]);
    });
    part(() => { rect(7, 6, 8, 3, "#a4dcec"); rect(7, 6, 8, 1, "#dffaff"); px(9, 7, "#2a2448"); px(12, 7, "#2a2448"); });
    part(() => { rect(5, 12, 12, 5, "#0c3438"); }, "#4a5478");
    const ecg = [0, 0, -1, 0, -2, 1, 0, 0, -1, 0, 0, 0];
    let prev = null;
    for (let x = 5; x <= 16; x++) {
      const y = 15 + ecg[(x + Math.floor(f / 2)) % 12];
      if (prev !== null) line(x - 1, prev, x, y, "#40f0a0"); else px(x, y, "#40f0a0");
      prev = y;
    }
    rect(10, 10, 2, 2, on ? "#ff5468" : "#98243c");
    if (beat < 3) { fx(9, 10, "#ff98a0"); fx(12, 10, "#ff98a0"); px(10, 10, "#ffe0e4"); }
    if (beat < 8) {
      const d = beat < 4 ? 0 : 1;
      for (const [y, dx] of [[11, 0], [12, 1], [13, 1], [14, 1], [15, 0]]) { fx(1 + d * 0 + dx * 0, y, d ? "#ffb0b8" : "#ff6880"); fx(20, y, d ? "#ffb0b8" : "#ff6880"); }
    }
    px(5, 10, "#ffffff"); px(4, 11, "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pacemaker_device_8bit;
},
function(){
const bump_on_head_8bit = (() => {
  // たんこぶ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const sw = [0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const stars = [0, 1, 2].map(k => {
      const a = t * TAU + k * TAU / 3;
      return [Math.round(10.5 + Math.cos(a) * 8), Math.round(5 + Math.sin(a) * 2), Math.sin(a)];
    });
    const star = ([x, y]) => {
      px(x, y, "#fff8a0"); px(x - 1, y, "#ffc018"); px(x + 1, y, "#ffc018"); px(x, y - 1, "#ffee60"); px(x, y + 1, "#ffc018");
    };
    stars.filter(s => s[2] < 0).forEach(star);
    part(() => {
      ell(10.5, 13, 8, 6.5, ["#241a36", "#3a2c54", "#5c4a80"]);
    });
    part(() => { rect(2, 14, 2, 3, "#e89c78"); rect(18, 14, 2, 3, "#e89c78"); });
    part(() => { ell(10.5, 15.5, 6.6, 4, "#ffc49c"); rect(6, 18, 10, 2, "#ffc49c"); });
    rect(5, 11, 12, 2, "#3a2c54"); rect(6, 13, 2, 1, "#3a2c54"); rect(10, 13, 2, 1, "#3a2c54"); rect(14, 13, 2, 1, "#3a2c54");
    const r = sw > 1 ? 4.3 : 3.6, by = sw > 1 ? 7 : 8;
    part(() => {
      ell(10.5, by, r, r, ["#e85c84", "#ff84a0", "#ffd8e0"]);
    }, "#7c1c48");
    for (let i = -1; i <= 2; i++) { px(9 + i, by - 1 + i, "#fff4dc"); px(12 - i, by - 1 + i, "#fff4dc"); }
    for (const [x, y] of [[6, 14], [7, 15], [6, 16], [15, 14], [14, 15], [15, 16]]) px(x, y, "#2a1828");
    px(5, 17, "#ff7c80"); px(16, 17, "#ff7c80");
    if (sw > 1) { rect(9, 17, 4, 2, "#8c2438"); rect(10, 18, 2, 1, "#ff7888"); }
    else { px(9, 18, "#8c2438"); px(10, 17, "#8c2438"); px(11, 18, "#8c2438"); px(12, 17, "#8c2438"); }
    const tear = f % 24;
    px(4, 15 + Math.floor(tear / 7), "#c8f0ff"); px(4, 16 + Math.floor(tear / 7), "#5cc4f8");
    stars.filter(s => s[2] >= 0).forEach(star);
    if (sw === 3) { fx(5, by - 3, "#ff4868"); fx(4, by - 4, "#ff4868"); fx(16, by - 3, "#ff4868"); fx(17, by - 4, "#ff4868"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return bump_on_head_8bit;
},
function(){
const kick_the_can_8bit = (() => {
  // 缶けり　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    ell(10.5, 16, 9, 3.6, ["#8c6440", "#cca470", "#dcbc88"]);
    for (let a = 0; a < TAU; a += 0.1) px(10.5 + Math.cos(a) * 6.8, 16 + Math.sin(a) * 2.4, "#fff8e8");
    const u = f >= 8 && f < 40 ? (f - 8) / 32 : 0;
    const cx = 11 + Math.sin(u * TAU) * 2.5;
    const cy = 12.5 - 4 * u * (1 - u) * 7;
    const wob = f >= 40 && f < 46 ? [0.3, -0.22, 0.14, -0.08, 0.04, 0][f - 40] : 0;
    const ang = u * TAU * 2 + wob;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let y = 1; y <= 20; y++) for (let x = 1; x <= 20; x++) {
        const lx = (x - cx) * ca + (y - cy) * sa, ly = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(lx) > 2.6 || Math.abs(ly) > 3.6) continue;
        px(x, y, Math.abs(ly) > 2.3 ? (lx < 0 ? "#f4f8ff" : "#8088a8")
          : Math.abs(ly) < 0.8 ? "#f8ecd4" : lx < -1.2 ? "#ff7460" : lx > 1.2 ? "#b81828" : "#e82c30");
      }
    });
    const kick = f >= 3 && f < 8 ? (f - 2) / 5 : f >= 8 && f < 16 ? 1 - (f - 8) / 8 : 0;
    const sx = 2 + Math.round(kick * 3), sy = 15 - Math.round(kick * 2);
    part(() => {
      rect(sx, sy - 4, 2, 3, "#2c4c8c"); rect(sx, sy - 1, 2, 1, "#f4f4f8");
      rect(sx, sy, 4, 2, "#2c84cc"); rect(sx + 3, sy + 1, 2, 1, "#f8f8ff"); rect(sx, sy + 2, 5, 1, "#f8f8ff");
    });
    if (f >= 7 && f < 12) { spark(8, 12, "#ffe030"); const d = f - 5; fx(8 - d * 0.4, 12 - d, "#ffffff"); fx(8 + d * 0.3, 12 - d, "#ffe030"); }
    if (u > 0.1 && u < 0.9) {
      for (let k = 1; k <= 3; k++) {
        const v = u - k * 0.05;
        if (v <= 0) continue;
        const x = 11 + Math.sin(v * TAU) * 2.5, y = 12.5 - 4 * v * (1 - v) * 7;
        fx(x - 5, y + 2, k < 2 ? "#ffffff" : "#8cc8f0"); fx(x + 5, y, k < 2 ? "#ffffff" : "#8cc8f0");
      }
    }
    if (f >= 40 && f < 46) {
      const d = Math.floor((f - 40) / 2);
      for (const s of [-1, 1]) { fx(11 + s * (4 + d), 16 - d, "#f4e8cc"); fx(11 + s * (5 + d), 17 - d, "#f4e8cc"); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kick_the_can_8bit;
},
function(){
const tabletop_smoker_8bit = (() => {
  // 卓上燻製器　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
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
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const raw = f < 24 ? 0 : f < 32 ? f - 24 : f < 40 ? 8 : 48 - f;
    const lift = Math.round(raw * 3 / 8);
    const fill = f < 24 ? 0.3 + f / 34 : f < 40 ? 1 - (f - 24) / 18 : 0.12 + (f - 40) / 45;
    part(() => { ell(12.5, 17, 7.4, 2.6, ["#5c3420", "#b87844", "#dca064"]); });
    line(8, 16, 17, 16, "#c4cce4");
    part(() => {
      poly([[8, 13], [12, 11], [12, 16], [8, 16]], "#ffc030");
      line(8, 12, 11, 11, "#ffe478"); px(9, 14, "#d88c10"); px(11, 13, "#d88c10");
    }, "#8c5000");
    part(() => { ell(15.5, 13.5, 2, 2.6, ["#8c4c20", "#dc9c4c", "#ffe4b0"]); }, "#5c3420");
    const puff = [[8, 14], [17, 13], [13, 10], [10, 9], [16, 9], [13, 7]];
    const n = Math.round(Math.min(1, fill) * puff.length);
    for (let k = 0; k < n; k++) {
      const a = t * TAU * 3 + k * 1.7;
      const x = puff[k][0] + Math.round(Math.cos(a) * 0.7), y = puff[k][1] + Math.round(Math.sin(a) * 0.7);
      fx(x, y, "#c8cce0"); fx(x + 1, y, "#a8aec8"); fx(x - 1, y + 1, "#8c94b4"); fx(x, y + 1, "#c8cce0");
    }
    const base = 15 - lift;
    for (let a = Math.PI; a <= TAU + 0.01; a += 0.05) px(12.5 + Math.cos(a) * 6.8, base + Math.sin(a) * 9, a < 4.3 ? "#e8fbff" : "#7cc0e0");
    for (let x = 6; x <= 19; x++) px(x, base, "#9cd4ec");
    px(8, base - 5, "#ffffff"); px(8, base - 4, "#ffffff"); px(9, base - 7, "#ffffff");
    part(() => { rect(11, base - 11, 4, 2, "#b87844"); px(11, base - 11, "#f0c088"); });
    line(3, 13, 3, 10, "#a4acc8"); line(3, 10, 5, 9, "#6c7494"); line(5, 9, 6, 11, "#a4acc8");
    part(() => {
      rect(2, 13, 4, 6, "#50587c"); rect(2, 13, 4, 1, "#d8e0f4"); rect(2, 14, 1, 5, "#7c88ac");
      rect(3, 15, 2, 2, "#ff8020"); px(3 + (f % 8 < 4 ? 0 : 1), 15, "#fff0a0");
    });
    if (lift > 0) {
      for (let k = 0; k < 4; k++) {
        const d = (f + k * 5) % 12, s = k % 2 ? 1 : -1;
        const x = 12.5 + s * (7 + d * 0.1), y = base - d * 0.7 - (k > 1 ? 3 : 0);
        fx(x, y, "#c8cce0"); fx(x + s, y, "#a8aec8"); fx(x, y - 1, "#a8aec8");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tabletop_smoker_8bit;
},
function(){
const sugarcane_juice_8bit = (() => {
  // サトウキビジュース　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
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
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const turn = t * TAU * 3, roll = Math.floor(f / 2);
    part(() => {
      for (let y = 5; y <= 19; y++) rect(2, y, 2, 1, y % 5 === 0 ? "#3c6420" : y % 5 === 1 ? "#e4f490" : "#88b838");
    });
    part(() => { line(3, 4, 5, 2, "#58b840"); px(2, 3, "#88d858"); px(2, 4, "#58b840"); });
    part(() => {
      rect(8, 3, 1, 9, "#d84840"); rect(16, 3, 2, 17, "#a82c34");
      rect(8, 2, 10, 1, "#f47c60"); rect(15, 19, 5, 1, "#701828");
    });
    for (const [y, d] of [[3, 1], [9, -1]]) {
      part(() => {
        for (let x = 10; x <= 14; x++) {
          const stripe = (((x + d * roll) % 3) + 3) % 3 === 0;
          px(x, y, stripe ? "#98a4c4" : "#eef4ff"); px(x, y + 1, stripe ? "#4c5474" : "#8490b0");
        }
      });
    }
    part(() => {
      for (let x = 6; x <= 14; x++) {
        const k = (x - roll % 5 + 5) % 5;
        px(x, 6, k === 0 ? "#3c6420" : "#c8e868"); px(x, 7, k === 0 ? "#3c6420" : "#88b838");
      }
    });
    const hx = 18.5 + Math.cos(turn), hy = 7 + Math.sin(turn) * 3;
    line(16, 7, hx, hy, "#8490b0");
    part(() => { rect(hx - 0.5, hy - 0.5, 2, 2, "#c88c50"); });
    part(() => {
      poly([[5, 13], [14, 13], [13, 20], [6, 20]], (x, y) => y < 14 ? "#eefcff" : x < 8 ? "#e0f49c" : x > 11 ? "#8cb848" : "#c0e468");
      rect(6, 14, 7, 1, "#f4ffc8"); px(7, 16, "#ffffff"); px(7, 17, "#ffffff"); px(10, 17, "#f4ffc8");
    }, "#3c6448");
    line(12, 13, 14, 11, "#ff6888");
    fx(9, 11, f % 8 < 4 ? "#c0e468" : "#88b838"); fx(9, 12, f % 8 < 4 ? "#88b838" : "#c0e468");
    spark(19, 15, f % 24 < 12 ? "#d8f488" : "#7ca830");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return sugarcane_juice_8bit;
},
function(){
const tsumami_zaiku_8bit = (() => {
  // つまみ細工の髪飾り　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    line(11, 9, 18, 3, "#e8b838"); line(12, 9, 19, 3, "#a86c08"); rect(17, 2, 3, 3, "#ffd448"); px(18, 2, "#fff4a0");
    part(() => { rect(2, 11, 3, 2, "#3c9c60"); px(3, 11, "#90e0a0"); rect(13, 13, 3, 2, "#3c9c60"); px(14, 13, "#90e0a0"); }, "#14482c");
    [[4, 2, 0], [8, 3, 1], [12, 2, 2]].forEach(([x, n, k]) => {
      const sway = d => Math.round(Math.sin(t * TAU * 2 - d * 0.7 + k * 0.8) * d * 0.45);
      part(() => {
        const y0 = 12 + (k === 1 ? 1 : 0);
        for (let d = 1; d <= n; d++) {
          const xx = x + sway(d), y = y0 + d * 2 - 1;
          rect(xx, y, 2, 1, d % 2 ? "#ff98b8" : "#fff0f4"); rect(xx, y + 1, 2, 1, d % 2 ? "#e86c98" : "#ffc4d8");
        }
        rect(x + sway(n + 1), y0 + n * 2 + 1, 2, 1, "#ffd448");
      }, "#7c2448");
    });
    const flower = (cx, cy, d, r, n, ramp, rot) => {
      part(() => {
        for (let k = 0; k < n; k++) {
          const a = rot + k * TAU / n;
          ell(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, r, ramp);
        }
      }, ramp[0]);
    };
    flower(15, 10.5, 2.3, 1.6, 5, ["#a81834", "#d82c40", "#ff7c70"], -0.3);
    rect(15, 10, 2, 2, "#ffd448");
    flower(8, 8, 3.8, 2.4, 6, ["#e86c98", "#ff98b8", "#ffd8e8"], 0.05);
    flower(8, 8, 1.8, 1.4, 5, ["#a81834", "#d82c40", "#f45c5c"], 0.5);
    rect(7, 7, 3, 3, "#ffd448"); px(7, 7, "#fff4a0"); px(9, 9, "#e0a420");
    const spots = [[5, 3], [17, 9], [12, 4], [2, 9], [10, 5], [18, 14]];
    const s = spots[Math.floor(f / 8) % 6];
    if (f % 8 < 6) spark(s[0], s[1], "#fff4c0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tsumami_zaiku_8bit;
},
function(){
const kairanban_8bit = (() => {
  // 回覧板　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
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
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const count = f < 36 ? 1 + Math.floor(f / 6) : 0;
    const flip = f < 36 ? 0 : (f - 35) / 13;
    part(() => {
      rect(4, 3, 14, 17, "#35945a"); rect(4, 3, 14, 1, "#6ccc80"); rect(4, 3, 1, 17, "#6ccc80"); rect(5, 19, 13, 1, "#1c6438");
    });
    part(() => {
      rect(6, 6, 10, 12, "#fdfcf6"); rect(15, 6, 1, 12, "#e4e4f0");
    }, "#1c6438");
    rect(7, 7, 7, 1, "#5c6888"); rect(7, 9, 8, 1, "#a8b0c8");
    for (let i = 0; i < 6; i++) {
      const x = 7 + (i % 3) * 3, y = 11 + Math.floor(i / 3) * 3;
      if (i < count) {
        rect(x, y, 2, 2, "#e0283c");
        if (i === count - 1 && f % 6 < 3) spark(x + 2, y, "#ffd838");
        else px(x + 1, y + 1, "#ff8c90");
      } else { px(x, y + 1, "#c4c8dc"); px(x + 1, y + 1, "#c4c8dc"); }
    }
    if (flip > 0) {
      const h = Math.round(12 * (1 - flip));
      if (h > 1) {
        const curl = Math.round(Math.sin(flip * Math.PI) * 2);
        part(() => {
          poly([[6, 6], [16, 6], [16 + curl, 6 + h], [6 - curl, 6 + h - curl]], "#f4f3ee");
          for (let y = 8; y < 6 + h - 2; y += 2) rect(7, y, 8, 1, "#c0c6d8");
          line(6 - curl, 6 + h - curl, 15 + curl, 6 + h, "#d0d0e4");
        }, "#5c6888");
      }
    }
    part(() => {
      rect(7, 3, 8, 3, "#c4d0e8"); rect(7, 3, 8, 1, "#ffffff"); rect(7, 5, 8, 1, "#8490b0");
      rect(9, 2, 4, 2, "#a4b0d0"); px(10, 3, "#4a5478"); px(11, 3, "#4a5478");
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kairanban_8bit;
},
function(){
const boxing_gong_8bit = (() => {
  // 試合開始のゴング　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const h = f % 24;
    const since = h >= 8 ? h - 8 : h + 16;
    const vib = since < 8 ? [1, -1, 1, 0, -1, 0, 0, 0][since] : 0;
    part(() => {
      rect(7, 14, 4, 4, "#b8222c"); rect(7, 14, 1, 4, "#f05450");
      rect(5, 17, 8, 1, "#f05450"); rect(3, 18, 12, 2, "#c82c34"); rect(3, 19, 12, 1, "#7c1020");
    });
    const cx = 9 + vib, cy = 9;
    part(() => {
      ell(cx, cy, 7, 7, ["#a46810", "#d89c20", "#ffe878"]);
      ell(cx, cy, 4.6, 4.6, ["#d89c20", "#f8c838", "#fffbd0"]);
    });
    part(() => { ell(cx, cy, 2, 2, ["#a46810", "#f8c838", "#fffbd0"]); }, "#8c5408");
    px(cx - 4, cy - 3, "#ffffff"); px(cx - 3, cy - 4, "#ffffff");
    const open = h >= 4 && h < 8 ? 1 - (h - 3) / 5 : h === 8 || h === 9 ? 0 : h > 9 ? Math.min(1, (h - 9) / 5) : 1;
    const hx = 15 + Math.round(open * 2), hy = 12 + Math.round(open);
    part(() => { line(hx + 1, hy + 1, 18, 19, "#c8844c"); line(hx + 2, hy + 1, 19, 19, "#8c5430"); });
    part(() => { rect(hx - 1, hy - 1, 4, 3, "#646c8c"); rect(hx - 1, hy - 1, 4, 1, "#a4acc8"); rect(hx - 1, hy - 1, 1, 3, "#c88c50"); });
    if (since < 3) spark(15, 11, "#fff060");
    if (since < 14) {
      const c = since < 7 ? "#ff8c20" : "#f8c838";
      const d = since < 5 ? 0 : 1;
      for (const [x, y] of [[1, 6], [1, 7], [1, 8], [1, 9], [1, 10]]) fx(x, y + d, c);
      for (const [x, y] of [[15, 2], [16, 2], [17, 3], [18, 4], [18, 5]]) fx(x + d, y - d, c);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return boxing_gong_8bit;
},
function(){
const pinch_hanger_8bit = (() => {
  // ピンチハンガー　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const th = 0.3 * Math.sin(t * TAU);
    const P = (u, v) => [10.5 + u * 8 * Math.cos(th) - v * 1.5 * Math.sin(th), 7.5 + u * 2.2 * Math.sin(th) + v * 1.6 * Math.cos(th)];
    const c = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    const thin = (a, b, col) => { for (let i = 0; i <= 16; i++) fx(a[0] + (b[0] - a[0]) * i / 16, a[1] + (b[1] - a[1]) * i / 16, col); };
    thin([10.5, 4], c[3], "#8890b0"); thin([10.5, 4], c[2], "#8890b0");
    part(() => { line(10, 2, 11, 2, "#62c4f0"); px(12, 3, "#62c4f0"); rect(10, 4, 2, 1, "#2c84c0"); px(11, 3, "#62c4f0"); });
    thin(c[0], c[1], "#2c84c0"); thin(c[1], c[2], "#2c84c0"); thin(c[3], c[0], "#2c84c0");
    part(() => {
      line(c[3][0], c[3][1], c[2][0], c[2][1], "#62c4f0");
    }, "#14486c");
    [[-0.78, ["#e83c54", "#fff0e8"]], [0, ["#f4a81c", "#7c4ca8"]], [0.78, ["#3c74d8", "#f4f8ff"]]].forEach(([u, col], k) => {
      const p = P(u, 1), x = Math.round(p[0]) - 1, y = Math.round(p[1]) + 1;
      const sway = Math.round(Math.sin(t * TAU * 2 + k * 1.4));
      part(() => {
        for (let d = 2; d < 8; d++) {
          const dx = d < 5 ? 0 : sway;
          rect(x + dx, y + d, 2, 1, d % 2 ? col[1] : col[0]);
        }
        rect(x + sway + (k ? 0 : -2), y + 8, 4, 2, col[0]);
        px(x + sway + (k ? 3 : -2), y + 9, col[1]);
      });
      rect(x, y, 2, 2, ["#34b860", "#ff7828", "#9058d8"][k]); px(x, y, "#ffffff");
    });
    for (const [u, col] of [[-1, "#ffb818"], [1, "#f04868"]]) {
      const p = P(u, 0);
      part(() => { rect(p[0], p[1] + 1, 1, 3, col); });
    }
    for (let k = 0; k < 2; k++) {
      const x = 1 + (f + k * 24) % 48 * 0.4, y = 3 + k * 16;
      for (let i = 0; i < 3; i++) fx(x + i, y, "#8cc8e8");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pinch_hanger_8bit;
}
]);
