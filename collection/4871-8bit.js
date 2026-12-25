window.pixelBatch("4871-8bit",[
function(){
const type_triangle_8bit = (() => {
  // 三すくみ相性図　12fps・48コマ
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
    const act = Math.floor(f / 16), age = f % 16;
    const ARROW = [
      [[15, 3], [16, 4], [17, 5], [18, 6], [18, 7], [18, 8], [17, 8], [19, 8], [18, 9]],
      [[13, 16], [12, 16], [11, 16], [10, 16], [11, 15], [11, 17], [13, 15]],
      [[2, 10], [2, 9], [3, 7], [3, 8], [4, 6], [5, 5], [6, 4], [5, 3], [6, 3], [6, 5]]
    ];
    ARROW.forEach((pts, k) => {
      const on = act === k;
      part(() => { for (const [x, y] of pts) px(x, y, on ? "#ffd820" : "#8c94b4"); });
      if (on) { const p = pts[Math.floor(age / 3) % (k === 1 ? 4 : 6)]; px(p[0], p[1], "#ffffff"); }
    });
    const C = [[10.5, 5.5], [16, 15], [5, 15]];
    const base = [["#b81c24", "#e83830", "#ff8c60"], ["#16783c", "#28a850", "#7ce878"], ["#1c50b8", "#2c7ce4", "#7cc4ff"]];
    C.forEach(([x, y], k) => {
      const hit = (act + 1) % 3 === k && age < 6;
      const win = act === k;
      const sx = x + (hit ? [1, -1, 1, -1, 0, 0][age] : 0);
      part(() => { ell(sx, y, 3.8, 3.8, base[k]); }, win ? "#fff8b0" : K);
      const ix = Math.floor(sx), iy = Math.round(y);
      if (k === 0) {
        const fl = f % 8 < 4 ? 0 : 1;
        px(ix + fl, iy - 3, "#ffb020"); rect(ix, iy - 2, 2, 1, "#ffb020"); rect(ix - 1, iy - 1, 4, 3, "#ffb020");
        rect(ix, iy, 2, 2, "#ffe848");
      } else if (k === 1) {
        rect(ix, iy - 2, 3, 2, "#d8ff80"); rect(ix - 1, iy - 1, 3, 3, "#b0f060"); px(ix - 2, iy + 2, "#d8ff80"); px(ix, iy, "#2c8c34"); px(ix + 1, iy - 1, "#2c8c34"); px(ix - 1, iy + 1, "#2c8c34");
      } else {
        px(ix, iy - 3, "#c8f0ff"); rect(ix - 1, iy - 2, 3, 1, "#c8f0ff"); rect(ix - 2, iy - 1, 5, 2, "#c8f0ff"); rect(ix - 1, iy + 1, 3, 1, "#80d0ff"); px(ix - 1, iy - 1, "#ffffff");
      }
      if (win && age < 10 && age % 4 < 2) spark(k === 2 ? 2 : k === 1 ? 19 : 6, k === 0 ? 2 : 11, "#fff060");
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
return type_triangle_8bit;
},
function(){
const dikdik_8bit = (() => {
  // ディクディク　12fps・48コマ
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
    const h = f % 24;
    const hop = h < 12 ? Math.round(Math.sin(h / 12 * Math.PI) * 2) : 0;
    const wig = [0, 1, 1, 0, -1, -1][Math.floor(f / 2) % 6] > 0 ? 1 : 0;
    const y0 = -hop + (h === 12 || h === 13 || h === 23 ? 1 : 0);
    for (let x = 4 + hop; x <= 16 - hop; x++) fx(x, 20, "#5cb058");
    for (const [x, c] of [[4, "#a86c40"], [6, "#7c4c30"], [11, "#a86c40"], [13, "#7c4c30"]]) {
      for (let y = 15 + y0; y < 19 - hop; y++) fx(x, y, c);
      fx(x, 19 - hop, "#3c2830");
    }
    part(() => {
      ell(8, 13 + y0, 6, 3.2, ["#a86c40", "#cc9058", "#e4b074"]);
      rect(6, 15 + y0, 5, 1, "#fff4e0"); px(2, 12 + y0, "#fff4e0");
    });
    part(() => { poly([[10, 12 + y0], [13, 8 + y0], [16, 11 + y0], [13, 15 + y0]], "#cc9058"); });
    part(() => { line(10, 6 + y0, 8, 4 + y0, "#a86c40"); line(10, 7 + y0, 9, 6 + y0, "#f0a898"); });
    part(() => {
      ell(13.5, 9 + y0, 4.2, 3.8, ["#a86c40", "#cc9058", "#e4b074"]);
      rect(16, 10 + y0 + wig, 3, 2, "#e4b074"); rect(16, 12 + y0 + wig, 2, 1, "#fff4e0");
    });
    fx(11, 4 + y0, "#4c3438"); fx(11, 3 + y0, "#4c3438"); fx(16, 4 + y0, "#4c3438"); fx(17, 3 + y0, "#4c3438");
    part(() => { px(13, 5 + y0, "#e87c2c"); px(14, 5 + y0, "#e87c2c"); px(13, 4 + y0, "#ffa448"); px(14, 3 + y0, "#ffa448"); }, "#8c3c10");
    if (f >= 30 && f < 33) rect(12, 9 + y0, 4, 1, "#2a1420");
    else {
      rect(12, 7 + y0, 4, 5, "#fff4e0");
      rect(13, 8 + y0, 3, 3, "#1c0c18"); px(13, 8 + y0, "#ffffff");
    }
    rect(19, 10 + y0 + wig, 1, 2, "#2a1420"); px(14, 12 + y0, "#ff9484");
    if (h >= 12 && h < 16) { fx(2, 18, "#c8a878"); fx(1, 17, "#c8a878"); fx(17, 18, "#c8a878"); fx(19, 17, "#c8a878"); }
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
return dikdik_8bit;
},
function(){
const hippocampus_8bit = (() => {
  // 海馬獣ヒッポカンポス　12fps・48コマ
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
    const ph = t * TAU * 2;
    const bob = Math.round(Math.sin(ph) * 0.8);
    const kick = Math.round(Math.sin(ph));
    const flap = Math.round(Math.sin(ph - 2));
    part(() => {
      poly([[3, 13], [1, 9], [2 + flap, 6], [4, 10], [7 + flap, 8], [6, 12], [5, 14]], (x, y) => y < 10 ? "#a0ecff" : "#58b4f0");
    }, "#14205c");
    part(() => {
      const pts = [[11, 14 + bob], [10, 16 + bob], [8, 17], [6, 17], [5, 16], [4, 14], [4, 13]];
      pts.forEach(([x, y], i) => { const r = 2.6 - i * 0.24; ell(x, y, r, r, "#24acaa"); });
      px(10, 15 + bob, "#b0f8e0"); px(8, 16, "#b0f8e0"); px(6, 16, "#b0f8e0");
      px(9, 18, "#147c88"); px(7, 18, "#147c88");
    }, "#08283c");
    part(() => {
      poly([[12, 3 + bob], [9, 4 + bob + flap], [11, 6 + bob], [8, 8 + bob - flap], [10, 10 + bob], [8, 12 + bob + flap], [12, 12 + bob]], (x) => x < 10 ? "#2c7ce4" : "#58b4f0");
    }, "#14205c");
    part(() => {
      poly([[10, 11 + bob], [11.5, 4 + bob], [15, 4 + bob], [15, 14 + bob], [10, 15 + bob]], "#bce0fc");
      ell(12.5, 12.5 + bob, 3.2, 2.8, ["#94bcec", "#bce0fc", "#e8f8ff"]);
    }, "#2c4478");
    part(() => {
      ell(13.5, 5.5 + bob, 2.8, 2.6, "#e8f8ff");
      rect(15, 6 + bob, 3, 2, "#e8f8ff"); rect(16, 8 + bob, 3, 2, "#bce0fc");
    }, "#2c4478");
    part(() => { px(12, 3 + bob, "#e8f8ff"); px(12, 2 + bob, "#bce0fc"); }, "#2c4478");
    if (f >= 36 && f < 39) rect(13, 5 + bob, 2, 1, "#14183c");
    else { rect(13, 5 + bob, 2, 2, "#14183c"); px(13, 5 + bob, "#ffffff"); }
    px(18, 8 + bob, "#14183c"); px(14, 7 + bob, "#ffa0c0");
    part(() => {
      line(14, 13 + bob, 17, 13 + bob - kick, "#e8f8ff"); line(17, 13 + bob - kick, 17 - kick, 16 + bob - kick, "#bce0fc");
      rect(16 - kick, 17 + bob - kick, 3, 1, "#58b4f0");
    }, "#2c4478");
    for (let k = 0; k < 4; k++) {
      const a = (f + k * 11) % 24;
      const x = [19, 16, 4, 7][k], y = [8, 20, 6, 4][k] - a * 0.2;
      fx(x, y, a < 12 ? "#58b4f0" : "#2c7ce4");
      if (k % 2 === 0) fx(x + 1, y, "#58b4f0");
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
return hippocampus_8bit;
},
function(){
const haramaki_8bit = (() => {
  // 毛糸の腹巻き　12fps・48コマ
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
    const s = Math.sin(t * TAU * 2);
    const w = 7 + s * 1.2, hh = 5.6 - s * 1.2;
    const top = Math.round(12.5 - hh), bot = Math.round(12.5 + hh);
    part(() => {
      for (let y = top; y <= bot; y++) {
        const hw = w - 0.4 + 1.1 * Math.sin((y - top) / (bot - top) * Math.PI);
        for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
          const u = (x - 10.5) / hw;
          const yy = y + Math.round(1.2 * Math.sqrt(Math.max(0, 1 - u * u)));
          const cream = Math.floor((y - top) / 2) % 2 === 1;
          const lv = u < -0.75 ? 0 : u < -0.3 ? 2 : u < 0.55 ? 1 : 0;
          px(x, yy, (cream ? ["#e0c8a0", "#f8e8c8", "#fffaec"] : ["#ac2434", "#d83c44", "#f46860"])[lv]);
        }
      }
    });
    part(() => { ell(10.5, top, w, 2.2, "#d83c44"); });
    ell(10.5, top, w - 1.5, 1.2, "#5c1020");
    const hy = 12;
    part(() => {
      rect(8, hy, 2, 1, "#ff7c94"); rect(12, hy, 2, 1, "#ff7c94"); rect(8, hy + 1, 6, 1, "#ff7c94");
      rect(9, hy + 2, 4, 1, "#ff7c94"); rect(10, hy + 3, 2, 1, "#ff7c94"); px(8, hy, "#ffe0e8");
    }, "#fff4e0");
    for (let k = 0; k < 3; k++) {
      const x = 6 + k * 4.5, ph = (f + k * 4) % 12;
      for (let d = 0; d < 3; d++) {
        const y = top - 3 - d - Math.floor(ph / 6);
        fx(x + Math.round(Math.sin((d * 2 + ph * 2 / 3) * TAU / 8)), y, d > 1 ? "#ffd060" : "#ff8c38");
      }
    }
    if (s > 0.5) {
      for (const x of [1, 20]) { fx(x, 9, "#ff8c38"); fx(x, 12, "#ff8c38"); fx(x, 13, "#ff8c38"); fx(x, 16, "#ff8c38"); }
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
return haramaki_8bit;
},
function(){
const brigadeiro_8bit = (() => {
  // ブリガデイロ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const SP = ["#f4c48c", "#c87c48", "#ffffff", "#f4c48c", "#ffd848"];
    for (const [x, y, k] of [[10.5, 6.5, 0], [6, 13.5, 1], [15, 13.5, 2]]) {
      const a = (f - k * 8 + 48) % 24;
      const hop = a < 10 ? Math.round(Math.sin(a / 10 * Math.PI) * 2) : 0;
      const cy = y - hop;
      part(() => {
        ell(x, cy, 3.8, 3.8, ["#3c1818", "#582820", "#a86040"]);
        [[-2, -1], [0, -3], [2, -1], [-1, 1], [1, 0], [2, 2], [-3, 1], [0, 2]].forEach(([dx, dy], i) => {
          px(x + dx, cy + dy, SP[(i + k) % 5]);
        });
        px(x - 2, cy - 2, "#ffffff");
      });
      const gl = (f + 48 - k * 8) % 24;
      if (gl < 8) { const gx = x - 3 + gl * 0.8; fx(gx, cy - 1, "#ffe8d0"); fx(gx + 0.6, cy - 2, "#ffe8d0"); }
      part(() => {
        const l = Math.round(x - 3.5), w = 8, ty = Math.round(y + 2);
        for (let i = 0; i < w; i++) {
          px(l + i, ty + (i % 2), "#ffc4dc");
          px(l + i, ty + 1, i % 2 ? "#ff94bc" : "#e8689c");
          px(l + i, ty + 2, i % 2 ? "#ff94bc" : "#e8689c");
          if (i > 0 && i < w - 1) px(l + i, ty + 3, i % 2 ? "#e8689c" : "#d0508c");
        }
      }, "#7c1c4c");
      if (hop > 1) spark(x + 4, cy - 3, "#ffd848");
    }
    spark(3, 4, f % 24 < 12 ? "#ff94bc" : "#c86090");
    spark(18, 5, f % 24 < 12 ? "#c8a838" : "#ffd848");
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
return brigadeiro_8bit;
},
function(){
const wine_rack_8bit = (() => {
  // 斜め格子のワインラック　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", h: "#9c5430", i: "#c47a44", j: "#e4a468", F: "#14442e", H: "#38953f", J: "#b0e468", c: "#d02432", o: "#ffcb3d", p: "#fff09a", u: "#f0e8e0" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    const s = t * t * (3 - 2 * t);
    rect(4, 20, 2, 2, "h"); rect(18, 20, 2, 2, "h");
    rect(3, 3, 18, 17, "i");
    rect(3, 3, 18, 1, "j"); rect(3, 19, 18, 1, "h");
    for (let y = 5; y <= 17; y++) {
      for (let x = 5; x <= 18; x++) put(x, y, (x + y) % 6 === 4 || (x - y + 24) % 6 === 2 ? "h" : "f");
    }
    const bottle = (x, y, cap) => part(() => {
      art([".HH.", "HJHH", "HHHH", ".FF."], x, y);
      rect(x + 1, y + 1, 2, 2, cap);
      put(x + 1, y + 1, "J");
    });
    bottle(6, 5, "o"); bottle(14, 5, "c"); bottle(6, 14, "c"); bottle(14, 14, "o");
    if (s === 0) { bottle(10, 9, "c"); return; }
    rect(10, 9, 4, 4, "K");
    const bx = 11.5 + 3.5 * s, by = 10.5 + 4.5 * s;
    part(() => {
      for (let k = 0; k <= 4; k++) ell(11.5 + 3.5 * s * k / 4, 10.5 + 4.5 * s * k / 4, 1.7, 1.7, "H");
      line(11, 10, bx - 1, by - 1, "J");
      line(bx + s, by + s, bx + 3.5 * s, by + 4.5 * s, "H");
      line(bx + 1 + s, by + s, bx + 1 + 3.5 * s, by + 3.5 * s, "F");
      put((11.5 + bx) / 2, (10.5 + by) / 2, "u"); put((11.5 + bx) / 2 + 1, (10.5 + by) / 2 - 1, "u");
      rect(bx + 3.5 * s - 0.4, by + 4.5 * s - 0.4, 2, 2, "o");
    });
    if (f >= 18 && f < 32) spark(bx + 3, by + 4, f < 22 || f > 27 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wine_rack_8bit;
},
function(){
const compass_plaza_8bit = (() => {
  // 広場の方位盤　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", K: "#251728", W: "#ffffff", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", c: "#d02432", C: "#3c72d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const act = Math.floor(f / 6);
    ell(11.5, 17.5, 8.6, 2.8, "2");
    ell(11.5, 17, 7.6, 1.8, "3");
    rect(6, 11, 12, 6, "3");
    rect(7, 11, 3, 7, "5"); rect(10, 11, 3, 7, "4"); rect(16, 11, 2, 6, "2");
    part(() => {
      ell(11.5, 9.5, 9.2, 5.8, "3");
      ell(11.5, 8.5, 9.2, 5.8, "n");
      ell(11.5, 8.5, 7.8, 4.7, "o");
    });
    const dirs = [[0, -4], [4, -3], [7, 0], [4, 3], [0, 4], [-4, 3], [-7, 0], [-4, -3]];
    for (const k of [1, 3, 5, 7, 0, 2, 4, 6]) {
      const [dx, dy] = dirs[k];
      const x = 11.5 + dx * (k % 2 ? 0.85 : 1), y = 8.5 + dy * (k % 2 ? 0.85 : 1);
      line(11.5 + Math.sign(dx) * 0.5, 8.5 + Math.sign(dy) * 0.5, x, y, k === act ? "W" : k % 2 ? "C" : "c");
    }
    rect(11, 8, 2, 2, "p");
    put(11, 8, "W");
    const [dx, dy] = dirs[act];
    spark(11.5 + dx * (act % 2 ? 0.9 : 1.05), 8.5 + dy * (act % 2 ? 0.9 : 1.05), f % 6 > 0 && f % 6 < 5 ? 2 : 1, "p");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return compass_plaza_8bit;
},
function(){
const hydrangea_slope_8bit = (() => {
  // 紫陽花の石段坂　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "3": "#9396aa", "5": "#e0e4ec", K: "#251728", W: "#ffffff", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff", G: "#21693a", H: "#38953f", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    rect(3, 3, 18, 18, "D");
    rect(3, 5, 18, 2, "E");
    rect(5, 4, 4, 1, "W"); rect(6, 3, 2, 1, "W");
    rect(3, 7, 18, 4, "C");
    rect(3, 9, 18, 2, "B");
    put(6 + (f % 24 < 12 ? 0 : 1), 8, "E"); put(17 - (f % 24 < 12 ? 0 : 1), 8, "E");
    rect(15, 6, 4, 1, "H"); put(16, 5, "H"); put(17, 5, "H");
    poly([[3, 12], [10, 9], [10, 21], [3, 21]], "G");
    poly([[21, 12], [14, 9], [14, 21], [21, 21]], "G");
    poly([[10, 9], [14, 9], [18, 21], [6, 21]], "3");
    for (let y = 10; y <= 20; y += 3) {
      const half = 2 + Math.round((y - 9) * 0.34);
      rect(12 - half, y, half * 2, 1, "5");
      rect(12 - half, y + 2, half * 2, 1, "1");
    }
    const bloom = (x, y, r, a, b, seed) => {
      const sw = Math.round(Math.sin(ph * 2 + seed) * 0.7);
      part(() => {
        ell(x + sw, y, r, r, a);
        put(x + sw - 1, y - 1, b); put(x + sw + 1, y, b); put(x + sw - 1, y + 1, b);
        put(x + sw, y - 1, "W");
      }, "M");
    };
    bloom(6, 13, 2.3, "N", "P", 1);
    bloom(17, 12, 2.3, "C", "E", 3);
    bloom(7, 18, 2.4, "C", "E", 4.5);
    bloom(17, 18, 2.4, "N", "P", 2);
    bloom(8, 10, 1.3, "D", "E", 0);
    bloom(16, 9.5, 1.3, "O", "P", 5);
    for (let k = 0; k < 6; k++) {
      const x = 5 + (k * 7) % 15, y = 3 + ((k * 7 + f) % 16);
      dot(x, y, "W"); dot(x, y + 1, "E");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hydrangea_slope_8bit;
},
function(){
const fumarole_vents_8bit = (() => {
  // 噴気孔の岩場　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", K: "#251728", W: "#ffffff", f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", u: "#f0e8e0", "<": "#c9d4e6", ">": "#eef4fc" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    poly([[3, 17], [6, 14], [10, 15], [13, 13], [18, 15], [21, 18], [19, 21], [5, 21]], "h");
    rect(5, 20, 15, 1, "g");
    put(4, 19, "o"); put(5, 19, "n"); put(19, 19, "o"); put(13, 20, "o");
    line(8, 19, 10, 18, "f"); line(10, 18, 12, 20, "f"); line(12, 20, 15, 19, "f");
    const crust = (x, y) => part(() => {
      art([".oppo.", "ooffoo", "nnoonn"], x, y);
    });
    crust(4, 15); crust(15, 16); crust(9, 13);
    const plume = (vx, vy, h, off, lean, amp) => {
      for (let k = 2; k >= 0; k--) {
        const t = ((f + k * 16 + off) % 48) / 48;
        const r = (1.3 + 1.3 * t) * amp * (t > 0.75 ? 1 - (t - 0.75) * 2 : 1);
        const x = vx + lean * t * t + Math.sin(t * 9 + off) * 0.8 * t, y = vy - t * h;
        part(() => {
          ell(x, y, r, r, ">");
          put(x + r * 0.5, y + r * 0.5, "<");
          put(x, y, "W");
        }, "3");
      }
    };
    plume(6.5, 14, 8, 14, -1.5, 0.9);
    plume(17.5, 15, 8, 30, 1.5, 0.9);
    plume(11.5, 12, 8, 0, 1, 1.1);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fumarole_vents_8bit;
},
function(){
const udu_pot_drum_8bit = (() => {
  // 壺太鼓ウドゥ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    const lift = t < 5 || t >= 14 ? 1 : t < 7 ? 0.5 : t < 11 ? 0 : 0.5;
    ell(9.5, 14.5, 7, 6.5, (x, y, nx, ny) => (nx + ny < -0.7 ? "j" : nx + ny < 0.3 ? "i" : nx + ny < 1 ? "h" : "g"));
    rect(6, 21, 8, 1, "g");
    for (let x = 4; x <= 15; x++) put(x, x < 7 || x > 12 ? 16 : 17, "g");
    part(() => { rect(7, 6, 6, 3, "i"); rect(7, 6, 2, 3, "j"); rect(11, 6, 2, 3, "h"); });
    part(() => { rect(6, 4, 8, 2, "j"); rect(8, 4, 4, 1, "K"); rect(12, 5, 2, 1, "h"); });
    put(5, 11, "Z"); put(5, 12, "Z"); put(6, 10, "Z");
    ell(13, 13.5, 2.7, 3, "j");
    ell(13.3, 13.7, 1.6, 2, "K");
    const hx = 14 + lift * 2.5, hy = 13.5 - lift;
    part(() => {
      line(hx + 2, hy + 2, 19, 18, "y"); line(hx + 1, hy + 2, 18, 18, "z");
      rect(18, 17, 3, 3, "C"); put(18, 17, "D"); put(20, 19, "B");
    });
    part(() => {
      ell(hx + 1, hy + 0.5, 2.2, 2.4, "z");
      line(hx - 1, hy - 1, hx + 1, hy - 1, "Z");
      line(hx - 1, hy + 1, hx + 1, hy + 1, "Z");
      put(hx, hy - 3, "z"); put(hx, hy - 2, "z");
    });
    if (t >= 8 && t < 22) {
      const u = (t - 8) / 14;
      const r = 5 + u * 3, y = 4 - u * 1.5;
      for (const d of [-1, 1]) {
        dot(10 + d * r, y + 1, "C"); dot(10 + d * r, y, "D"); dot(10 + d * (r - 1), y - 1, "E");
      }
    } else {
      spark(3, 8, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return udu_pot_drum_8bit;
}
]);
