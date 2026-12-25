window.pixelBatch("4871-16bit",[
function(){
const type_triangle_16bit = (() => {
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
    const act = Math.floor(f / 16), age = f % 16;
    const C = [[34, 17], [50, 47], [18, 47]];
    // 矢印（炎→葉→水→炎）
    for (let k = 0; k < 3; k++) {
      const a = C[k], b = C[(k + 1) % 3];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const ox = mx - 34, oy = my - 37, L = Math.hypot(ox, oy);
      const qx = mx + ox / L * 15, qy = my + oy / L * 15;
      const B = u => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * qx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * qy + u * u * b[1]];
      const on = act === k;
      part(() => {
        let p = B(0.22);
        for (let i = 1; i <= 12; i++) { const q = B(0.22 + i * 0.038); seg(p[0], p[1], q[0], q[1], 2, 2, on ? "#ffd820" : "#8c94b4"); p = q; }
        const h = B(0.76), h0 = B(0.66);
        const dx = h[0] - h0[0], dy = h[1] - h0[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        poly([[h[0] + ux * 3, h[1] + uy * 3], [h[0] - ux * 4 - uy * 6, h[1] - uy * 4 + ux * 6], [h[0] - ux * 4 + uy * 6, h[1] - uy * 4 - ux * 6]], on ? "#ffd820" : "#8c94b4");
      });
      if (on) {
        const u = 0.24 + (age / 16) * 0.5, p = B(u);
        spark(p[0], p[1], 2, "#fff8a0");
      } else { const p = B(0.45); px(p[0], p[1], "#c8d0e8"); }
    }
    const base = [["#701018", "#b81c24", "#e83830", "#ff6c48", "#ffa878"], ["#0c4828", "#16783c", "#28a850", "#5cd068", "#a8f090"], ["#10307c", "#1c50b8", "#2c7ce4", "#54acff", "#a8dcff"]];
    C.forEach(([x, y], k) => {
      const hit = (act + 1) % 3 === k && age < 6;
      const win = act === k;
      const r = 12 + (win ? (age < 8 ? 1 : 0.5) : 0);
      const sx = x + (hit ? [1, -1, 1, -1, 0, 0][age] : 0);
      part(() => {
        ell(sx, y, r, r, win ? "#fff8b0" : "#e4e8f8");
        ell(sx, y, r - 1.8, r - 1.8, base[k]);
      });
      const fl = (f % 8 < 4) ? 1 : 0;
      part(() => {
        if (k === 0) {
          poly([[sx + fl - 1, y - 9], [sx + 2, y - 4], [sx + 5, y - 5 - fl], [sx + 6, y + 2], [sx + 3, y + 7], [sx - 3, y + 7], [sx - 6, y + 2], [sx - 4, y - 3], [sx - 3, y]], "#ffb020");
          poly([[sx + 1, y - 3], [sx + 4, y + 3], [sx + 2, y + 6], [sx - 2, y + 6], [sx - 3, y + 2]], "#ffe848");
          ell(sx, y + 4, 1.8, 2, "#fffbe0");
        } else if (k === 1) {
          poly([[sx + 7, y - 7], [sx + 6, y + 1], [sx + 2, y + 5], [sx - 3, y + 5], [sx - 5, y + 2], [sx - 5, y - 2], [sx, y - 6]], (px2, py2) => (px2 - sx) + (py2 - y) < 0 ? "#d8ff80" : "#88e048");
          line(sx + 6, y - 6, sx - 4, y + 4, "#2c8c34"); line(sx - 4, y + 4, sx - 6, y + 7, "#d8ff80");
          line(sx, y, sx, y - 3, "#2c8c34"); line(sx, y, sx + 3, y, "#2c8c34");
        } else {
          poly([[sx, y - 9], [sx + 3, y - 4], [sx + 6, y + 1], [sx - 6, y + 1], [sx - 3, y - 4]], "#c8f0ff");
          ell(sx, y + 2, 6, 5.6, "#c8f0ff");
          ell(sx + 1, y + 3, 4, 3.6, "#80d0ff");
          line(sx - 3, y, sx - 3, y + 3, "#ffffff"); px(sx - 2, y - 2, "#ffffff");
        }
      }, base[k][0]);
      if (win && age < 10) { spark(sx - 9, y - 9, 1, "#fff060"); spark(sx + 10, y - 7, age < 5 ? 2 : 1, "#fff060"); }
    });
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
return type_triangle_16bit;
},
function(){
const dikdik_16bit = (() => {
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

  const FUR = ["#7c4c30", "#a86c40", "#cc9058", "#e4b074", "#f8d4a0"];
  const CREAM = ["#d0a880", "#f0d4b0", "#fff4e0"];
  function scene(f, t) {
    const h = f % 24;
    const hop = h < 12 ? Math.round(Math.sin(h / 12 * Math.PI) * 5) : 0;
    const crouch = h === 12 || h === 13 || h === 23 ? 1 : 0;
    const tuck = hop > 2 ? 2 : 0;
    const wig = [0, 1, 1, 0, -1, -1][Math.floor(f / 2) % 6];
    const y0 = -hop + crouch;
    part(() => { ell(32, 61, 24 - hop, 3, ["#3c8c48", "#5cb058", "#84d070"]); });
    for (const [x, s] of [[8, -1], [56, 1], [52, -1]]) part(() => { seg(x, 61, x + s * 2, 56, 1, 0.5, "#5cb058"); seg(x + 2, 61, x + 4, 57, 1, 0.5, "#84d070"); });
    const leg = (x, fx2, c) => part(() => {
      const kx = x + (fx2 - x) * 0.3, ky = 51 + y0;
      seg(x, 44 + y0, kx, ky, 2.6, 1.4, c);
      seg(kx, ky, fx2, 58 - hop - tuck, 1.2, 1, c);
      seg(fx2, 59 - hop - tuck, fx2 + 1, 60 - hop - tuck, 1.6, 1.6, "#3c2830");
    });
    leg(20, 17 - tuck, FUR[1]); leg(37, 36 + tuck, FUR[1]);
    part(() => { ell(9, 36 + y0, 3, 4, FUR); });
    part(() => {
      ell(26, 40 + y0, 17, 11.5, FUR);
      ell(28, 46 + y0, 11, 4.6, CREAM);
      ell(13, 39 + y0, 3, 5, CREAM);
    });
    leg(16, 13 - tuck, FUR[3]); leg(33, 37 + tuck, FUR[3]);
    part(() => { seg(36, 39 + y0, 43, 28 + y0, 7, 5.5, FUR[2]); seg(39, 41 + y0, 45, 33 + y0, 2.6, 2, CREAM[1]); });
    const hy = 25 + y0;
    // 耳と角
    part(() => { poly([[36, hy - 5], [24, hy - 14], [27, hy - 5], [34, hy + 1]], FUR[1]); poly([[34, hy - 4], [27, hy - 10], [29, hy - 5], [34, hy - 1]], "#f0a898"); });
    part(() => { seg(40, hy - 8, 37, hy - 17, 1.8, 0.6, "#4c3438"); line(39, hy - 10, 37, hy - 15, "#8c6c68"); });
    part(() => { seg(48, hy - 8, 49, hy - 17, 1.8, 0.6, "#4c3438"); line(47, hy - 10, 48, hy - 15, "#8c6c68"); });
    part(() => {
      ell(45, hy, 12, 11, FUR);
      seg(51, hy + 3, 59, hy + 6 + wig, 5.2, 3, FUR[3]);
      seg(50, hy + 7, 58, hy + 8 + wig, 2.4, 1.6, CREAM[1]);
    });
    // 房毛
    const tw = Math.round(Math.sin(t * TAU * 2) * 1.2);
    part(() => {
      seg(43, hy - 8, 41 + tw, hy - 15, 2.2, 0.5, "#c85c20");
      seg(44, hy - 9, 44 + tw, hy - 17, 2.2, 0.5, "#e87c2c");
      seg(45, hy - 8, 47 + tw, hy - 14, 1.8, 0.5, "#ffa448");
    });
    part(() => { poly([[53, hy - 7], [62, hy - 14], [61, hy - 5], [55, hy - 2]], FUR[2]); poly([[55, hy - 6], [60, hy - 10], [59, hy - 5], [56, hy - 4]], "#f0a898"); });
    ell(46, hy - 1, 6, 6, "#fff4e0");
    const blink = f >= 30 && f < 33;
    if (blink) { line(42, hy - 1, 50, hy - 1, "#2a1420"); line(43, hy, 49, hy, "#2a1420"); }
    else {
      ell(46, hy - 1, 4.4, 4.8, "#1c0c18");
      ell(46, hy + 1, 2.6, 2, "#4c2c3c");
      rect(43, hy - 4, 3, 3, "#ffffff"); px(48, hy + 2, "#ffffff");
    }
    line(50, hy - 6, 53, hy - 7, "#4c2c30");
    part(() => { ell(60, hy + 5 + wig, 2.4, 2.2, ["#2a1420", "#4c2c3c", "#8c6470"]); });
    line(54, hy + 9 + wig, 57, hy + 9 + wig, "#8c4c3c");
    rect(49, hy + 5, 3, 2, "#ff9484");
    if (h >= 12 && h < 16) { for (const s of [-1, 1]) { fx(25 + s * (16 + h - 12), 58, "#f4e8cc"); fx(25 + s * (18 + h - 12), 56, "#f4e8cc"); } }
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
return dikdik_16bit;
},
function(){
const hippocampus_16bit = (() => {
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

  const HIDE = ["#4c6cb0", "#6c94d0", "#94bcec", "#bce0fc", "#e8f8ff"];
  const SCALE = ["#0c4860", "#147c88", "#24acaa", "#58dcc4", "#b0f8e0"];
  const FIN = ["#2c3c9c", "#4464d0", "#58b4f0", "#a0ecff"];
  function scene(f, t) {
    const ph = t * TAU * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const sway = k => Math.sin(ph - k * 0.8) * 2;
    // 尾びれ
    const tail = [];
    const ctrl = [[38, 40], [32, 62], [8, 62], [10, 40]];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, v = 1 - u;
      const x = v * v * v * ctrl[0][0] + 3 * v * v * u * ctrl[1][0] + 3 * v * u * u * ctrl[2][0] + u * u * u * ctrl[3][0];
      const y = v * v * v * ctrl[0][1] + 3 * v * v * u * ctrl[1][1] + 3 * v * u * u * ctrl[2][1] + u * u * u * ctrl[3][1];
      tail.push([x + Math.sin(ph - u * 3) * u * 2, y + bob * (1 - u) + Math.cos(ph - u * 3) * u]);
    }
    const end = tail[30], w = Math.sin(ph - 3.4) * 2;
    part(() => {
      poly([[end[0] - 1, end[1] + 3], [end[0] - 7, end[1] - 4], [end[0] - 6 + w, end[1] - 17], [end[0] + 1, end[1] - 9], [end[0] + 10 + w, end[1] - 14], [end[0] + 8, end[1] - 2], [end[0] + 2, end[1] + 3]], (x, y) => y < end[1] - 9 ? FIN[3] : FIN[2]);
      line(end[0], end[1], end[0] - 5 + w, end[1] - 13, FIN[1]); line(end[0], end[1], end[0] + 8 + w, end[1] - 11, FIN[1]); line(end[0], end[1], end[0] + 1, end[1] - 8, FIN[1]);
    }, "#14205c");
    part(() => {
      for (let i = 30; i >= 0; i--) {
        const r = 8.4 - i * 0.2;
        ell(tail[i][0], tail[i][1], r, r, SCALE);
      }
      for (let i = 2; i < 28; i += 3) {
        const [x, y] = tail[i], r = 8.4 - i * 0.2;
        for (let j = -1; j <= 1; j++) {
          const xx = Math.round(x + j * r * 0.55), yy = Math.round(y + (j === 0 ? 1 : -1));
          px(xx - 1, yy, SCALE[1]); px(xx, yy + 1, SCALE[1]); px(xx + 1, yy, SCALE[1]); px(xx, yy - 1, SCALE[4]);
        }
      }
    }, "#08283c");
    // 奥の前脚
    const kick = Math.sin(ph);
    const leg = (sx, sy, kx, ky, ex, ey, c, hoof) => {
      part(() => { seg(sx, sy, kx, ky, 3.6, 2.4, c); seg(kx, ky, ex, ey, 2.2, 1.8, c); });
      part(() => { poly([[ex - 2, ey - 2], [ex + 3, ey - 1], [ex + 5, ey + 5], [ex + 1, ey + 3], [ex - 2, ey + 6], [ex - 3, ey + 1]], hoof); });
    };
    leg(43, 37 + bob, 54, 40 + bob - kick * 2, 52 - kick * 2, 48 + bob - kick, HIDE[1], FIN[1]);
    // たてがみ
    [[48, 9], [43, 12], [38, 18], [34, 25], [31, 32]].forEach(([x, y], k) => {
      part(() => {
        poly([[x + 5, y + bob], [x - 7 + sway(k) * 0.5, y - 6 + bob + sway(k)], [x - 4, y + 1 + bob], [x - 9 + sway(k), y + 4 + bob], [x + 2, y + 9 + bob]], (px2) => px2 < x - 2 ? FIN[3] : FIN[2]);
        line(x + 2, y + 3 + bob, x - 5 + sway(k) * 0.5, y - 3 + bob + sway(k), FIN[1]);
      }, "#14205c");
    });
    part(() => {
      seg(38, 39 + bob, 49, 17 + bob, 8.5, 6, HIDE[2]);
      ell(40, 37 + bob, 9.5, 10, HIDE);
      seg(44, 35 + bob, 52, 21 + bob, 2, 1.5, HIDE[3]);
      seg(34, 32 + bob, 43, 16 + bob, 1.4, 1.2, HIDE[1]);
    });
    part(() => { poly([[45, 12 + bob], [46, 3 + bob], [51, 10 + bob]], HIDE[2]); line(47, 6 + bob, 48, 10 + bob, "#f0a8d0"); });
    part(() => {
      ell(50, 16 + bob, 8, 7, HIDE);
      seg(52, 17 + bob, 60, 24 + bob, 5.4, 3.4, HIDE[2]);
      seg(53, 15 + bob, 60, 22 + bob, 1.8, 1, HIDE[3]);
      ell(60, 25 + bob, 3, 2.8, HIDE.slice(1));
    });
    part(() => { poly([[50, 9 + bob], [43, 7 + bob + sway(0) * 0.6], [47, 13 + bob], [50, 15 + bob]], FIN[3]); }, "#14205c");
    const ey = 16 + bob;
    if (f >= 36 && f < 39) line(50, ey, 54, ey, "#14183c");
    else { rect(50, ey - 2, 4, 5, "#14183c"); rect(50, ey - 2, 2, 2, "#ffffff"); px(53, ey + 2, "#58dcc4"); }
    line(49, ey - 4, 54, ey - 3, "#3c5494");
    px(61, 24 + bob, "#14183c"); line(58, 28 + bob, 61, 27 + bob, "#3c5494"); rect(52, 21 + bob, 3, 1, "#ffa0c0");
    leg(39, 42 + bob, 49, 48 + bob + kick * 2, 45 + kick * 2, 56 + bob + kick, HIDE[2], FIN[2]);
    for (let k = 0; k < 9; k++) {
      const a = (f + k * 11) % 24;
      const x = [56, 60, 30, 8, 52, 58, 22, 6, 36][k] + Math.sin(a * 0.5 + k) * 1.2, y = [56, 46, 12, 18, 60, 38, 8, 9, 6][k] + 4 - a * 0.4;
      const r = k % 3 === 0 ? 2 : 1;
      for (let q = 0; q < TAU; q += 0.5) fx(x + Math.cos(q) * r, y + Math.sin(q) * r, "#58b4f0", 1);
      fx(x - 1, y - 1, "#ffffff", 1);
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
return hippocampus_16bit;
},
function(){
const haramaki_16bit = (() => {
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
    const s = Math.sin(t * TAU * 2);
    const w = 20 + s * 3.5, hh = 17 - s * 4, cy = 39;
    const bot = Math.round(cy + hh), top = Math.round(cy - hh);
    const half = y => w - 2 + 4 * Math.sin((y - top) / (bot - top) * Math.PI);
    const colorAt = (x, y, dy) => {
      const u = (x - 34) / half(y);
      const band = Math.floor((dy - top) / (bot - top) * 6);
      const cream = band % 2 === 1;
      const lv = u < -0.8 ? 1 : u < -0.3 ? 3 : u < 0.4 ? 2 : u < 0.75 ? 1 : 0;
      return (cream ? ["#b89870", "#e0c8a0", "#f8e8c8", "#fffaec"] : ["#741424", "#ac2434", "#d83c44", "#f46860"])[lv];
    };
    part(() => {
      for (let y = top; y <= bot; y++) {
        const hw = half(y);
        for (let x = Math.ceil(34 - hw); x <= Math.floor(34 + hw); x++) {
          const u = (x - 34) / hw;
          const bend = Math.round(3.5 * Math.sqrt(Math.max(0, 1 - u * u)));
          const yy = y + bend;
          px(x, yy, colorAt(x, y, y));
          const rib = Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * 9);
          if (((rib % 2) + 2) % 2 === 0 && (y - top) % 3 === 0) px(x, yy, colorAt(x, y, y) === "#f8e8c8" ? "#e0c8a0" : colorAt(x, y, y) === "#d83c44" ? "#ac2434" : colorAt(x, y, y));
          if (((rib % 2) + 2) % 2 === 0 && (y - top) % 3 === 1) px(x, yy, colorAt(x, y, y) === "#d83c44" ? "#f46860" : colorAt(x, y, y) === "#f8e8c8" ? "#fffaec" : colorAt(x, y, y));
        }
      }
    });
    const hw = half(top);
    part(() => { ell(34, top, hw + 0.5, 6, ["#ac2434", "#d83c44", "#f46860"]); });
    ell(34, top, hw - 2.5, 3.8, "#5c1020");
    ell(34, top + 1.4, hw - 5, 2.2, "#8c2030");
    for (let x = Math.ceil(34 - hw + 2); x < 34 + hw - 1; x += 3) {
      const u = (x - 34) / half(bot);
      const b = Math.round(3.5 * Math.sqrt(Math.max(0, 1 - u * u)));
      line(x, bot + b - 2, x, bot + b, "#741424");
    }
    // ハートの刺しゅう
    const my = cy + 2;
    part(() => {
      ell(31, my - 1, 3.6, 3.4, "#ff7c94"); ell(37, my - 1, 3.6, 3.4, "#ff7c94");
      poly([[27.5, my], [40.5, my], [34, my + 8]], "#ff7c94");
      rect(30, my - 3, 2, 2, "#ffe0e8");
    }, "#fff4e0");
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 5) % 12;
      for (let d = 0; d < 9; d++) {
        const y = top - 7 - d - ph / 3;
        const xx = x + Math.sin((d + ph) * TAU / 8) * 2;
        if (y > 2) { fx(xx, y, d > 5 ? "#ffd060" : "#ff8c38", 1); fx(xx + 1, y, d > 5 ? "#ffe8a0" : "#ffb860", 1); }
      }
    }
    if (s > 0.5) {
      for (const d of [-1, 1]) {
        const x = 34 + d * (w + 5);
        line(x, cy - 6, x + d * 2, cy - 8, "#ff8c38"); line(x + d, cy, x + d * 3, cy, "#ff8c38"); line(x, cy + 6, x + d * 2, cy + 8, "#ff8c38");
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
return haramaki_16bit;
},
function(){
const brigadeiro_16bit = (() => {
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

  const CHOCO = ["#240c10", "#3c1818", "#582820", "#7c3c28", "#a86040"];
  function scene(f, t) {
    const balls = [[34, 25, 0], [19, 46, 1], [49, 46, 2]];
    for (const [x, y, k] of balls) {
      const a = (f - k * 8 + N) % 24;
      const hop = a < 10 ? Math.round(Math.sin(a / 10 * Math.PI) * 6) : 0;
      const sq = a === 10 || a === 11 ? 1.2 : 0;
      const cy = y - hop + sq;
      const cup = (front) => part(() => {
        const ty = y + (front ? 6 : -1);
        if (!front) { ell(x, y + 3, 14, 5, "#b83c70"); return; }
        poly([[x - 14, y + 3], [x + 14.5, y + 3], [x + 10, y + 16], [x - 9.5, y + 16]], (px2) => {
          const s = ((px2 - x + 30) % 5);
          return s === 0 ? "#d0508c" : s === 1 ? "#ffc4dc" : px2 > x + 6 ? "#e8689c" : "#ff94bc";
        });
        for (let i = -14; i <= 14; i++) {
          const yy = y + 2 + 2.6 * Math.sqrt(Math.max(0, 1 - i * i / 200)) + (((i + 30) % 5) < 2 ? -1 : 0);
          px(x + i, yy, "#ffe0ec"); px(x + i, yy + 1, "#ffc4dc");
        }
      }, "#7c1c4c");
      cup(false);
      part(() => {
        ell(x, cy - 2, 11 + sq * 0.6, 11 - sq * 0.6, CHOCO);
        const sp = ["#f4c48c", "#ffffff", "#c87c48", "#140808", "#ffd848"];
        for (let i = 0; i < 34; i++) {
          const r = Math.sqrt((i + 0.5) / 34) * 9.6, an = i * 2.4 + k;
          const sx = Math.round(x + Math.cos(an) * r), sy = Math.round(cy - 2 + Math.sin(an) * r);
          const c = i % 7 === 3 ? sp[4] : i % 5 === 0 ? sp[1] : i % 3 === 0 ? sp[3] : i % 2 ? sp[2] : sp[0];
          px(sx, sy, c); if (i % 2) px(sx + 1, sy, c); else px(sx, sy + 1, c);
        }
      });
      cup(true);
      // 艶の光
      const gl = (f + 48 - k * 8) % 24;
      if (gl < 10) {
        const gx = x - 8 + gl * 1.5;
        for (let j = -5; j <= 1; j++) {
          const xx = gx - j * 0.6, yy = cy - 3 + j;
          if ((xx - x) * (xx - x) + (yy - cy + 2) * (yy - cy + 2) < 90) fx(xx, yy, "#ffe8d0");
        }
      }
      px(x - 5, cy - 8, "#ffffff"); px(x - 4, cy - 8, "#ffffff"); px(x - 6, cy - 7, "#ffffff"); px(x - 6, cy - 6, "#ffd8c0");
      if (hop > 4) { spark(x + 12, cy - 9, 2, "#ffd848"); fx(x - 6, y + 1, "#ff94bc", 1); }
    }
    spark(9, 16, f % 24 < 12 ? 2 : 1, "#ff94bc");
    spark(58, 20, f % 24 < 12 ? 1 : 2, "#ffd848");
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
return brigadeiro_16bit;
},
function(){
const wine_rack_16bit = (() => {
  const S = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function bottle(x, y, s) {
    part(() => {
      ell(x, y, 5, 5, "FFGHI");
      ell(x, y, 2.4, 2.4, s ? "abde" : "mnop");
    });
    px(x - 3, y - 2, "J");
    px(x - 2, y - 3, "J");
  }
  function scene(f) {
    const t = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    const s = t * t * (3 - 2 * t);
    rect(9, 56, 7, 7, "g");
    rect(52, 56, 7, 7, "g");
    rect(10, 56, 2, 7, "i");
    rect(53, 56, 2, 7, "i");
    part(() => {
      rect(5, 6, 58, 52, (x, y) => (y < 9 || x < 8 ? "j" : x > 59 || y > 54 ? "h" : "i"));
      rect(10, 11, 48, 42, (x, y) => (y < 13 || x < 12 ? "K" : "f"));
      for (let y = 11; y < 53; y++) {
        for (let x = 10; x < 58; x++) {
          const u = x - 26, v = y - 32;
          const a = (((u + v) % 16) + 16) % 16, b = (((u - v) % 16) + 16) % 16;
          const on = m => m <= 1 || m >= 15;
          if (on(a)) px(x, y, a === 15 ? "j" : a === 1 ? "g" : "i");
          else if (on(b)) px(x, y, b === 1 ? "i" : b === 15 ? "g" : "h");
          else if (a === 2 || b === 2) px(x, y, "K");
        }
      }
      rect(8, 9, 52, 2, "h");
      rect(8, 53, 52, 2, "j");
    });
    [[34, 16, 1], [18, 16, 0], [50, 16, 0], [42, 24, 1], [18, 32, 1], [50, 32, 0], [26, 40, 0], [50, 48, 1], [18, 48, 0]].forEach(q => bottle(q[0], q[1], q[2]));
    [[7, 8], [60, 8], [7, 55], [60, 55]].forEach(q => { rect(q[0], q[1], 2, 2, "o"); px(q[0], q[1], "p"); });
    const bx = 34 + 9 * s, by = 32 + 13 * s;
    if (s > 0) {
      ell(34, 32, 4.6, 4.6, "K");
      part(() => {
        seg(34 + 2 * s, 32 + 3 * s, bx, by, 5, (x, y) => (x - y * 0.7 < bx - by * 0.7 - 2 ? "I" : x - y * 0.7 > bx - by * 0.7 + 2 ? "F" : "H"));
      });
      part(() => {
        seg(bx, by, bx + 7 * s, by + 10.5 * s, 2.3, "H");
        line(bx + 2 * s, by + 4 * s, bx + 5 * s, by + 9 * s, "J");
        seg(bx + 5 * s, by + 7.5 * s, bx + 7 * s, by + 10.5 * s, 2.6, "c");
      });
      line(34 + 2 * s, 30 + 3 * s, bx - 2, by - 2, "J");
      part(() => seg((34 + bx) / 2 - 3, (32 + by) / 2 + 2, (34 + bx) / 2 + 3, (32 + by) / 2 - 2, 2, (x, y) => (x + y > (66 + bx + by) / 2 ? "u" : "W")));
      ell(bx + 7 * s, by + 10.5 * s, 1.8, 1.8, "mnop");
      if (f >= 18 && f < 32) sparkle(bx + 7 * s - 1, by + 10.5 * s - 1, f < 22 || f > 27 ? 2 : 4);
    } else {
      bottle(34, 32, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return wine_rack_16bit;
},
function(){
const compass_plaza_16bit = (() => {
  const S = 68, OX = -1, OY = -4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const act = Math.floor(f / 6);
    part(() => ell(34, 55, 27, 8, "12234"));
    part(() => {
      cyl(17, 34, 35, 20, "1233455");
      ell(34, 53, 17.5, 5, (x) => shade((x - 16.5) / 35, "1233455"));
      line(18, 43, 51, 43, "2");
      line(18, 44, 51, 44, "4");
      line(27, 37, 27, 42, "2");
      line(42, 46, 42, 55, "2");
      line(22, 48, 22, 54, "2");
      px(46, 39, "2");
      px(32, 50, "4");
    });
    part(() => {
      ell(34, 31, 28, 17, "1223");
      ell(34, 29, 28, 17, "23455");
    });
    part(() => {
      ell(34, 27, 25, 15, "mnnoopq");
      ell(34, 27, 21, 12.4, "m");
      ell(34, 27, 20, 11.6, "nnoop");
    });
    const tip = (k, r) => {
      const a = k * TAU / 8 - TAU / 4;
      return [34 + cos(a) * r * 21, 27 + sin(a) * r * 12.2];
    };
    for (const k of [1, 3, 5, 7, 0, 2, 4, 6]) {
      const main = k % 2 === 0;
      const hot = k === act;
      const end = tip(k, main ? 1 : 0.74);
      const a = k * TAU / 8 - TAU / 4, w = main ? 6 : 4.5;
      const left = [34 - cos(a + TAU / 4) * w, 27 - sin(a + TAU / 4) * w * 0.6];
      const right = [34 + cos(a + TAU / 4) * w, 27 + sin(a + TAU / 4) * w * 0.6];
      part(() => {
        poly([[34, 27], left, end], hot ? "q" : main ? "e" : "D");
        poly([[34, 27], right, end], hot ? "p" : main ? "b" : "B");
        line(34, 27, end[0], end[1], hot ? "W" : main ? "c" : "C");
      }, "m");
    }
    part(() => ell(34, 27, 4.5, 3, "mnopq"));
    for (let k = 0; k < 16; k++) {
      const e = tip(k / 2 + 0.25, 1.1);
      px(e[0], e[1], "m");
    }
    const h = tip(act, act % 2 === 0 ? 1.03 : 0.78);
    sparkle(h[0], h[1], f % 6 > 0 && f % 6 < 5 ? 4 : 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return compass_plaza_16bit;
},
function(){
const hydrangea_slope_16bit = (() => {
  const S = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    rect(5, 6, 58, 56, (x, y) => (y < 13 ? "D" : y < 17 ? "E" : "5"));
    ell(18, 12, 8, 3, "<>>vW");
    ell(25, 13, 6, 2.5, "<>>v");
    rect(5, 18, 58, 11, (x, y) => (y === 18 ? "E" : y < 23 ? "C" : "B"));
    for (let k = 0; k < 10; k++) {
      const x = 8 + (k * 17) % 52, y = 20 + (k * 3) % 8;
      line(x + R(sin(ph * 2 + k)), y, x + 2 + R(sin(ph * 2 + k)), y, "E");
    }
    poly([[40, 19], [46, 15], [53, 16], [58, 19]], "H");
    part(() => {
      poly([[4, 34], [16, 25], [28, 26], [28, 63], [4, 63]], (x, y) => ((x * 3 + y * 5) % 11 < 3 ? "G" : "F"));
      poly([[63, 30], [52, 23], [40, 26], [40, 63], [63, 63]], (x, y) => ((x * 5 + y * 3) % 11 < 3 ? "G" : "F"));
    });
    part(() => {
      poly([[29, 25], [39, 25], [53, 62], [15, 62]], "3");
      let y = 25;
      for (let k = 0; k < 9; k++) {
        const h = 2 + Math.floor(k * 0.7);
        const half = 5 + k * 1.7;
        const cx = 34 + R(sin(k * 0.8) * 1.5);
        rect(cx - half, y, R(half * 2), h, (x, yy) => (yy === y ? "5" : yy === y + 1 ? "4" : yy === y + h - 1 ? "1" : "3"));
        px(cx - half + 3 + (k * 7) % 9, y + 1, "2");
        px(cx + (k * 5) % 7, y + 2, "2");
        if (k % 3 === 1) rect(cx - half, y + 1, 3, 2, "H");
        y += h;
      }
    });
    const bloom = (x, y, r, ramp, seed) => {
      const sw = R(sin(ph * 2 + seed));
      part(() => {
        ell(x + sw, y, r, r * 0.85, ramp);
        for (let j = -r + 2; j <= r - 2; j += 3) {
          for (let i = -r + 1; i <= r - 1; i += 4) {
            const ox = i + (Math.abs(j) % 2) * 2;
            if (ox * ox + j * j > (r - 1.5) * (r - 1.5)) continue;
            const hi = ox + j < 0 ? ramp[ramp.length - 1] : ramp[ramp.length - 2];
            px(x + sw + ox, y + j - 1, hi);
            px(x + sw + ox - 1, y + j, hi);
            px(x + sw + ox + 1, y + j, hi);
            px(x + sw + ox, y + j + 1, hi);
            px(x + sw + ox, y + j, "q");
          }
        }
      }, "L");
    };
    const leaf = (x, y, d) => part(() => {
      poly([[x, y], [x + 5 * d, y - 3], [x + 10 * d, y], [x + 5 * d, y + 3]], "H");
      line(x + d, y, x + 8 * d, y, "I");
    }, "F");
    leaf(16, 39, 1);
    leaf(53, 37, -1);
    leaf(10, 55, 1);
    leaf(59, 56, -1);
    bloom(22, 30, 5, "BCDE", 0);
    bloom(46, 29, 5, "MNOP", 1.5);
    bloom(12, 37, 8, "MNOP", 2.5);
    bloom(56, 36, 8, "ABCDE", 3.5);
    bloom(19, 48, 8, "ABCDE", 4.5);
    bloom(50, 47, 8, "LMNOP", 0.7);
    bloom(10, 57, 7, "BCDE", 5.5);
    bloom(57, 57, 7, "MNOP", 2);
    for (let k = 0; k < 14; k++) {
      const x = 8 + (k * 23) % 53, y = 7 + ((k * 13 + f * 3) % 48);
      line(x, y, x - 1, y + 3, "E");
      px(x, y, "W");
      if (y > 50) { px(x - 3, y + 4, "W"); px(x + 2, y + 4, "W"); }
    }
    crop(5, 6, 62, 61);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return hydrangea_slope_16bit;
},
function(){
const fumarole_vents_16bit = (() => {
  const S = 71, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    part(() => {
      poly([[4, 52], [9, 44], [18, 41], [30, 45], [40, 40], [52, 43], [61, 47], [64, 55], [56, 61], [38, 63], [16, 61], [5, 58]], (x, y) => (y > 57 ? "f" : (x * 7 + y * 3) % 13 < 3 ? "g" : y < 48 ? "i" : "h"));
    });
    const rock = (pts, top, base) => part(() => {
      poly(pts, base);
      poly(top, "i");
      for (let k = 0; k < pts.length; k++) px(pts[k][0], pts[k][1] + 2, "j");
    });
    rock([[6, 55], [8, 43], [13, 36], [18, 43], [21, 54]], [[8, 45], [13, 37], [15, 46]], "g");
    rock([[48, 54], [51, 40], [57, 35], [62, 45], [62, 55]], [[51, 43], [56, 36], [56, 48]], "g");
    rock([[23, 50], [27, 38], [34, 34], [42, 39], [45, 50], [34, 54]], [[27, 40], [34, 35], [35, 45], [28, 48]], "h");
    const crust = (x, y, rx, ry) => {
      part(() => {
        ell(x, y, rx, ry, "mnopq");
        for (let k = 0; k < 6; k++) px(x - rx + 2 + (k * 5) % (rx * 2 - 3), y + ((k * 3) % 3) - 1, k % 2 ? "n" : "p");
      }, "m");
      ell(x, y - 0.5, rx * 0.45, ry * 0.45, "f");
    };
    crust(34, 40, 8, 4);
    crust(15, 49, 7, 3.5);
    crust(52, 48, 7, 3.5);
    line(24, 56, 29, 53, "K");
    line(29, 53, 32, 57, "K");
    line(32, 57, 39, 55, "K");
    line(39, 55, 43, 59, "K");
    line(28, 57, 31, 58, "o");
    line(36, 58, 40, 57, "o");
    ell(10, 57, 4, 2.5, "nop");
    ell(56, 57, 5, 2.5, "nop");
    ell(45, 54, 2, 1.5, "op");
    const plume = (vx, vy, h, off, lean, amp) => {
      const power = 0.85 + 0.15 * sin(ph * 2 + off);
      const puffs = [];
      for (let k = 0; k < 6; k++) {
        const t = ((f + k * 8 + off * 3) % 48) / 48;
        const fade = t > 0.7 ? 1 - (t - 0.7) * 2.6 : 1;
        puffs.push({
          t,
          x: vx + lean * t * t + sin(t * 9 + off) * 2 * t,
          y: vy - t * h * power,
          r: (1.6 + 4.6 * t) * amp * fade
        });
      }
      puffs.sort((a, b) => b.t - a.t);
      for (const q of puffs) {
        if (q.r > 0.8) part(() => ell(q.x, q.y, q.r, q.r * 0.9, "<<>>vW"), "<");
      }
    };
    plume(15, 47, 30, 2, -3, 0.85);
    plume(52, 46, 28, 9, 3, 0.85);
    plume(34, 38, 31, 0, 2, 1.1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fumarole_vents_16bit;
},
function(){
const udu_pot_drum_16bit = (() => {
  const S = 72, OX = -3, OY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const lift = [1, 1, 1, 1, 1, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1][t];
    part(() => ell(30, 57, 14, 4, "fgh"));
    part(() => {
      ell(29, 39, 21, 19, "fghhiij");
      for (let x = 9; x <= 49; x++) {
        const dy = R(sin((x - 29) / 20 * 1.2 + 1.57) * 4);
        px(x, 44 + dy, "g");
        px(x, 45 + dy, "j");
        if (x % 4 < 2) px(x, 49 + dy, "f");
      }
    });
    part(() => {
      poly([[22, 23], [24, 17], [34, 17], [36, 23]], (x) => shade((x - 22) / 14, "fghij"));
    });
    part(() => {
      ell(29, 16, 9, 4, "ghij");
      ell(29, 16, 6, 2.3, "K");
      line(26, 17, 32, 17, "f");
    });
    ell(18, 31, 3, 5, "j");
    px(17, 28, "Z");
    px(16, 30, "Z");
    part(() => {
      ell(40, 36, 7.5, 8, "ij");
      ell(40, 36.5, 5.5, 6, "f");
      ell(40.5, 37, 4, 4.5, "K");
    });
    const hx = 43 + lift * 10, hy = 36 - lift * 3;
    part(() => {
      seg(hx + 3, hy + 4, 60, 49, 4, "y", 3.5);
      seg(hx + 6, hy + 5, hx + 9, hy + 6, 3, "z");
    });
    part(() => {
      seg(57, 46, 64, 53, 4.6, (x, y) => (y - x < -12 ? "D" : y - x > -9 ? "B" : "C"));
      seg(55, 47, 59, 43, 1.2, "v");
    });
    part(() => ell(hx + 2, hy + 2, 6.5, 6.5, "xyzzZ"));
    for (let k = 0; k < 4; k++) {
      part(() => seg(hx + 1, hy - 3 + k * 3.3, hx - 5 + (k === 0 || k === 3 ? 2 : 0), hy - 4 + k * 3.3, 1.6, k === 0 ? "Z" : "z"), "x");
    }
    part(() => seg(hx + 3, hy - 3, hx - 1, hy - 8, 1.7, "z"), "x");
    if (t >= 8 && t < 22) {
      const u = (t - 8) / 14;
      for (let ring = 0; ring < 2; ring++) {
        const v = u - ring * 0.22;
        if (v < 0) continue;
        const rx = 7 + v * 16, ry = 3 + v * 4, cy = 14 - v * 6;
        const col = ring ? "C" : "D";
        for (let k = 0; k < 64; k++) {
          const a = k / 64 * TAU;
          if (sin(a) > 0.55 || (v > 0.55 && k % 4 > 1)) continue;
          const x = 29 + cos(a) * rx, y = cy + sin(a) * ry;
          glint(x, y, col);
          glint(x, y - 1, "E");
        }
      }
    } else {
      sparkle(13, 24, t < 4 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return udu_pot_drum_16bit;
}
]);
