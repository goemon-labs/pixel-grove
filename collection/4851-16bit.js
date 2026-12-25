window.pixelBatch("4851-16bit",[
function(){
const kantele_16bit = (() => {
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

  const WOOD = ["#8a5a3a", "#b98a5c", "#dcb987", "#f2dcae", "#fff2d4"];
  function scene(f, t) {
    const beat = Math.floor(f / 12), age = f % 12;
    const which = [2, 5, 1, 4][beat];
    part(() => {
      poly([[5, 27], [10, 23], [58, 8], [63, 13], [59, 48], [52, 53], [46, 52], [7, 38]], (x, y) => {
        if (y < 25 - (x - 10) * 0.31) return WOOD[4];
        if (x > 56) return WOOD[1];
        if ((y * 3 + Math.round(Math.sin(x / 7) * 3)) % 17 === 0) return WOOD[2];
        return y > 40 + (x - 30) * 0.2 ? WOOD[2] : WOOD[3];
      });
      line(8, 38, 46, 52, WOOD[1]); line(8, 37, 46, 51, WOOD[1]);
      line(46, 52, 52, 53, WOOD[0]);
    });
    // 花形の響き穴
    for (let k = 0; k < 6; k++) ell(45 + 4 * Math.cos(k * TAU / 6), 40 + 4 * Math.sin(k * TAU / 6), 1.6, 1.6, "#8a5a3a");
    ell(45, 40, 2.2, 2.2, "#4a2c28");
    part(() => { seg(12, 26, 13, 39, 1.6, 1.6, "#9aa8c4"); line(11, 27, 12, 38, "#e8f2ff"); });
    for (let k = 0; k < 7; k++) {
      const y0 = 27 + k * 1.8, x1 = 53 + (k > 4 ? -1 : 1), y1 = 14 + k * 5.6;
      const amp = k === which ? [2, -2, 1.6, -1.6, 1, -1, 1, -1, 0, 0, 0, 0][age] : 0;
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, x = 13 + (x1 - 13) * u, y = y0 + (y1 - y0) * u + amp * Math.sin(u * Math.PI);
        px(x, y + 1, "#a9835e");
        px(x, y, amp ? "#ffffff" : (i % 9 < 3 ? "#f4fbff" : "#7f8fb0"));
      }
      part(() => { ell(x1 + 2, y1, 1.8, 1.8, ["#4e5874", "#8d9bbb", "#e8f2ff"]); });
    }
    const dip = age < 2 ? -2 : age < 4 ? -1 : 0;
    const hx = [30, 36, 28, 34][beat];
    part(() => {
      seg(hx + 9, 58, hx + 13, 60, 4.5, 4.5, "#3b5f9e");
      seg(hx + 7, 56, hx + 10, 58, 4, 4, "#f4f0e8");
      ell(hx + 4, 53 + dip, 6, 4.5, ["#c07860", "#e8a583", "#ffc9a4", "#ffe0c4"]);
      seg(hx + 2, 52 + dip, hx - 2, 45 + dip, 2.2, 1.4, "#ffc9a4");
      seg(hx + 6, 51 + dip, hx + 4, 46 + dip, 1.8, 1.3, "#e8a583");
    });
    const sy = 27 + which * 1.8 + (14 + which * 5.6 - 27 - which * 1.8) * 0.45;
    for (let k = 0; k < 6; k++) {
      const a = k * 1.9 + beat, d = 3 + age * 1.3;
      const x = 31 + Math.cos(a) * d * 1.3, y = sy + Math.sin(a) * d * 0.6 - age * 0.9;
      if (age < 4 && k < 3) spark(x, y, 1, "#8fe4ff");
      else if (age < 10) { fx(x, y, "#c8f6ff"); fx(x, y + 1, "#5fb8f0"); }
    }
    spark(9, 13 + (beat % 2), 1 + (age < 6 ? 1 : 0), "#8fe4ff");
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
return kantele_16bit;
},
function(){
const pata_pata_boards_16bit = (() => {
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

  const PAPER = [["#c8283c", "#f2555a"], ["#1f6fc0", "#3fa0ea"], ["#d98c0c", "#ffc328"], ["#23894a", "#3fc470"], ["#8a3fb4", "#bd6fe0"]];
  function scene(f, t) {
    const half = Math.floor(f / 24);
    const boards = [];
    for (let i = 0; i < 5; i++) {
      const age = (f % 24) - i * 3 - 2;
      const p = Math.max(0, Math.min(1, age / 9));
      const side = (half + (p >= 0.5 ? 1 : 0)) % 2;
      const h = Math.max(3, Math.round(10 * Math.abs(Math.cos(Math.PI * p))));
      const sw = Math.round(5 * Math.sin(Math.PI * p));
      const x = 18 + (i % 2) * 2 + sw + Math.round(Math.sin(t * TAU + i * 0.9) * 1.2);
      boards.push({ x, cy: 10 + i * 11.6, h, side, i, p });
    }
    for (let i = 0; i < 4; i++) {
      const a = boards[i], b = boards[i + 1];
      part(() => {
        for (const o of [3, 24]) seg(a.x + o, a.cy, b.x + o, b.cy, 1.5, 1.5, "#f4e3c0");
        seg(a.x + 13, a.cy, b.x + 13, b.cy, 1.5, 1.5, "#d9455a");
      });
    }
    for (const b of boards) {
      const y = Math.round(b.cy - b.h / 2);
      const col = PAPER[(b.i + b.side * 2) % 5];
      part(() => {
        rect(b.x, y, 30, b.h, "#c99558");
        rect(b.x, y, 30, 1, "#f6d398");
        rect(b.x, y + b.h - 1, 30, 1, "#8c5a30");
        rect(b.x + 2, y + 1, 26, Math.max(1, b.h - 2), col[1]);
        if (b.h > 4) rect(b.x + 2, y + b.h - 3, 26, 2, col[0]);
        if (b.h > 6) {
          const mx = b.x + 15, my = y + b.h / 2;
          if (b.side === 0) { ell(mx, my, 3.4, b.h / 3, "#fff6dc"); ell(mx, my, 1.2, 1.2, col[0]); }
          else { poly([[mx, my - 4], [mx + 5, my], [mx, my + 4], [mx - 5, my]], "#fff6dc"); rect(mx - 1, my - 1, 2, 2, col[0]); }
          for (const o of [6, 23]) { rect(b.x + o, Math.round(my) - 1, 2, 2, "#fff6dc"); }
        }
        rect(b.x + 3, y + 1, 5, 1, "#ffffff");
        if (b.h > 6) rect(b.x + 3, y + 2, 2, 1, "#ffffff");
      });
      if (b.p > 0.3 && b.p < 0.75) { spark(b.x + 34, b.cy - 3, 1, "#ffe466"); fx(b.x - 4, b.cy, "#ffc328"); fx(b.x - 5, b.cy - 1, "#ffc328"); }
    }
    // 上の札をつまむ指
    const top = boards[0], lift = (f % 24) < 6 ? -1 : 0;
    part(() => {
      seg(top.x - 8, 5 + lift, top.x - 2, 8 + lift, 2.6, 2.4, "#ffc9a4");
      seg(top.x - 2, 8 + lift, top.x + 2, 9 + lift, 2.2, 1.6, "#ffc9a4");
      seg(top.x - 9, 12 + lift, top.x, 12 + lift, 2.2, 1.7, "#e8a583");
      seg(top.x - 11, 7 + lift, top.x - 9, 9 + lift, 3.4, 3.4, "#d9455a");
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
return pata_pata_boards_16bit;
},
function(){
const airstair_truck_16bit = (() => {
  const M = 2, S = 76, N = 48;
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

  const WHITE = ["#7d86a8", "#aeb8d4", "#d8e0f2", "#f4f8ff", "#ffffff"];
  function scene(f, t) {
    const lift = Math.round(5 - 5 * Math.cos(t * TAU));
    const top = 22 - lift;
    const stair = x => 45 + (top - 45) * (x - 17) / 41;
    // 油圧支柱
    part(() => {
      seg(42, 52, 44, stair(44) + 3, 2.4, 2.4, "#5d6788");
      seg(43, 51, 45, stair(45) + 3, 1, 1, "#e4ecff");
    });
    part(() => {
      poly([[15, 46], [57, top + 1], [66, top + 1], [66, top + 6], [58, top + 7], [22, 52], [15, 52]], (x, y) => y > stair(x) + 4 ? WHITE[1] : WHITE[3]);
      for (let k = 0; k < 8; k++) {
        const x = 19 + k * 5, y = Math.round(stair(x));
        rect(x, y - 1, 5, 1, "#ffffff");
        rect(x, y, 5, 2, "#3f4868");
        rect(x, y + 2, 5, 1, "#8b95b6");
      }
      for (let x = 18; x < 58; x++) px(x, stair(x) + 5, "#2f7fd0");
      rect(58, top, 8, 1, "#ffffff");
      rect(58, top + 3, 8, 1, "#2f7fd0");
    });
    part(() => {
      for (let x = 18; x <= 58; x += 10) seg(x, stair(x), x, stair(x) - 9, 0.7, 0.7, "#c7d2ee");
      seg(17, stair(17) - 9, 58, top - 9, 1.2, 1.2, "#f4f8ff");
      seg(58, top - 9, 65, top - 9, 1.2, 1.2, "#f4f8ff");
      seg(65, top - 9, 65, top, 0.8, 0.8, "#c7d2ee");
    });
    part(() => {
      rect(6, 49, 55, 11, WHITE[3]);
      rect(6, 49, 55, 1, WHITE[4]);
      rect(6, 55, 55, 2, "#2f7fd0");
      rect(6, 57, 55, 3, WHITE[1]);
      rect(58, 51, 3, 3, "#ff5a4a");
    });
    part(() => {
      poly([[5, 42], [9, 36], [20, 36], [21, 60], [4, 60], [4, 46]], (x, y) => y > 55 ? WHITE[1] : x > 18 ? WHITE[2] : WHITE[3]);
      poly([[7, 44], [10, 39], [17, 39], [17, 47], [7, 47]], (x, y) => x + y < 54 ? "#bff0ff" : "#4f9ecf");
      line(9, 45, 13, 40, "#ffffff");
      rect(18, 49, 1, 7, WHITE[1]);
      rect(14, 49, 3, 1, "#3f4868");
      rect(4, 52, 3, 3, "#ffe466");
    });
    const on = Math.floor(f / 4) % 3;
    part(() => {
      rect(11, 34, 7, 2, "#3f4868");
      ell(14, 33, 3, 3.4, ["#d97a00", "#ffae10", "#ffd83a", "#fff6a0"]);
    });
    if (on === 0) { for (let k = 2; k < 6; k++) { fx(14 - k - 2, 33 - k / 2, "#ffd83a", 1); fx(14 + k + 2, 33 - k / 2, "#ffd83a", 1); } }
    if (on === 1) { spark(14, 32, 2, "#fff6a0"); for (let k = 0; k < 4; k++) fx(14, 27 - k, "#ffd83a", 1); }
    if (on === 2) { fx(8, 33, "#ffae10"); fx(20, 33, "#ffae10"); fx(9, 28, "#ffd83a", 1); fx(19, 28, "#ffd83a", 1); }
    for (const wx of [14, 49]) {
      part(() => {
        ell(wx, 61, 6, 6, ["#1f1a2c", "#2e2a40", "#46425c", "#66627c"]);
        ell(wx, 61, 3, 3, ["#8b95b6", "#c7d2ee", "#ffffff"]);
        px(wx + Math.cos(t * TAU) * 1.6, 61 + Math.sin(t * TAU) * 1.6, "#3f4868");
      });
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
return airstair_truck_16bit;
},
function(){
const photo_studio_retro_16bit = (() => {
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
    const flash = (f >= 10 && f < 16) ? f - 10 : (f >= 34 && f < 38) ? f - 34 + 2 : -1;
    part(() => {
      rect(43, 8, 6, 12, "#b9563e"); rect(43, 8, 6, 2, "#e0805a"); rect(47, 10, 2, 10, "#8c3a2e");
    });
    part(() => {
      rect(10, 27, 48, 34, (x, y) => x > 54 ? "#78b894" : y % 4 === 0 ? "#8fcca6" : "#b4e4c4");
      rect(10, 27, 48, 2, "#5f9c7e");
      rect(10, 27, 3, 34, "#f6f0dc"); rect(55, 27, 3, 34, "#d9cfb4");
    });
    part(() => {
      poly([[34, 4], [63, 28], [5, 28]], (x, y) => {
        if ((y % 4 === 0) || ((x + (Math.floor(y / 4) % 2) * 3) % 6 === 0)) return "#8c3448";
        return x < 34 ? "#d2606a" : "#b2485a";
      });
      line(34, 5, 7, 27, "#f08a84"); line(34, 4, 61, 27, "#8c3448");
      rect(5, 27, 59, 3, "#f6f0dc"); rect(5, 29, 59, 1, "#c2b698");
    });
    part(() => {
      ell(34, 19, 7, 7, "#f6f0dc");
      ell(34, 19, 5, 5, ["#2f5a70", "#4a86a0", "#8ccadc"]);
      rect(31, 18, 7, 4, "#2a2438"); rect(32, 17, 3, 1, "#2a2438");
      ell(34, 20, 1.6, 1.6, "#bff0ff"); px(37, 18, "#ffe466");
    });
    // 飾り窓
    part(() => {
      rect(14, 34, 25, 22, "#8a5638");
      rect(15, 35, 23, 20, "#f6f0dc");
      rect(16, 36, 21, 18, (x, y) => flash >= 0 && flash < 3 ? "#fffbe0" : (x + y < 66 ? "#76527c" : "#543a62"));
      if (flash >= 3) rect(16, 36, 21, 18, "#c79ab0");
      for (const [x, y, w, h, c] of [[17, 40, 9, 11, "#e0563e"], [28, 38, 8, 9, "#3f7fc0"]]) {
        rect(x, y, w, h, "#ffcf4a"); rect(x, y, w, 1, "#fff09a"); rect(x + 1, y + 1, w - 2, h - 2, "#f8e8c8");
        const m = x + Math.floor(w / 2);
        ell(m, y + 4, 2.2, 2.2, "#5a3428"); ell(m, y + 5, 1.5, 1.5, "#ffc9a4");
        rect(m - 2, y + h - 3, 5, 2, c);
      }
      line(29, 53, 35, 48, "#c8b0d8");
      rect(16, 54, 21, 1, "#c2b698");
    });
    part(() => {
      rect(43, 39, 11, 22, "#8a4a3a");
      rect(44, 40, 9, 20, "#b86a48");
      rect(45, 42, 7, 8, "#8ccadc"); line(46, 48, 50, 43, "#e8fbff");
      rect(45, 52, 7, 6, "#94503c");
      rect(45, 50, 2, 2, "#ffe466");
    });
    part(() => {
      for (let i = 0; i < 4; i++) {
        poly([[41 + i * 4, 33], [45 + i * 4, 33], [45.5 + i * 4, 39], [40.5 + i * 4, 39]], i % 2 ? "#fff4e0" : "#d2505a");
      }
    });
    part(() => { rect(12, 57, 28, 3, "#d9cfb4"); rect(8, 61, 52, 2, "#a8a0b4"); rect(8, 61, 52, 1, "#d4cede"); });
    for (const bx of [14, 19, 34]) {
      part(() => { ell(bx, 56, 3, 2.4, ["#236040", "#35945a", "#6ac878"]); });
      px(bx, 55, bx === 19 ? "#ffe466" : "#ff7a9a");
    }
    if (flash >= 0) {
      if (flash < 4) spark(27, 45, 7 - flash, "#fff6a0");
      if (flash < 3) { for (let k = 2; k < 5; k++) { fx(27 - k, 45 - k, "#ffffff"); fx(27 + k, 45 + k, "#ffffff"); fx(27 + k, 45 - k, "#ffffff"); fx(27 - k, 45 + k, "#ffffff"); } }
      else spark(20, 38, 1, "#ffffff");
    }
    spark(8, 12, (f % 24 < 12) ? 1 : 2, "#ffe466");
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
return photo_studio_retro_16bit;
},
function(){
const anvil_cloud_16bit = (() => {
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

  const CL = ["#6a729c", "#8b94bc", "#b4bedc", "#dbe4f6", "#f6faff", "#ffffff"];
  function scene(f, t) {
    const b = Math.sin(t * TAU), b2 = Math.cos(t * TAU);
    const zap = (f >= 8 && f < 14) || (f >= 30 && f < 36);
    const lit = zap && f % 3 !== 2;
    part(() => {
      const w = Math.round(b);
      poly([[5 - w, 8], [63 + w, 8], [63 + w, 12], [52, 17], [43, 24], [25, 24], [16, 17], [5 - w, 12]], (x, y) => {
        if (y < 10) return CL[5];
        if (y < 13) return x % 13 < 8 ? CL[4] : CL[5];
        if (y < 15) return x < 34 ? CL[3] : CL[2];
        return (x + y * 2) % 9 < 3 ? CL[1] : CL[2];
      });
      ell(34, 9, 13, 4, CL.slice(3));
      ell(17 + b2, 16, 7, 2.6, CL.slice(1, 5));
      ell(50 - b2, 16, 8, 2.8, CL.slice(1, 5));
    }, "#4a5078");
    part(() => {
      ell(34, 27, 12 + b * 0.6, 10, CL.slice(1));
      ell(25, 33, 10, 9 + b2 * 0.7, CL.slice(1));
      ell(43, 32, 11 - b * 0.6, 9, CL.slice(1));
      ell(33, 37, 13, 8, CL.slice(1));
    }, "#6a729c");
    part(() => {
      ell(17, 42 + b * 0.5, 10, 7, CL.slice(1, 5));
      ell(51, 42 - b * 0.5, 10, 7, CL.slice(0, 4));
      ell(29, 43, 11, 7, CL.slice(1, 5));
      ell(40, 44, 11, 6, CL.slice(0, 4));
      rect(14, 44, 40, 5, "#7a82ac");
      rect(17, 49, 34, 1, "#565c88");
    }, "#565c88");
    if (lit) {
      ell(34, 33, 7, 6, "#fff6c0");
      ell(34, 33, 4, 4, "#ffffff");
    }
    // 雨脚
    for (let k = 0; k < 11; k++) {
      const x = 16 + k * 3.6, ph = (f * 1.5 + k * 5) % 12;
      for (let d = 0; d < 4; d++) {
        const y = 51 + ph + d;
        if (y < 64) { fx(x - (y - 51) * 0.3, y, d < 2 ? "#4f8fe0" : "#9fd4ff"); }
      }
    }
    if (zap) {
      const pts = f < 20 ? [[36, 30], [29, 43], [35, 43], [28, 61]] : [[31, 26], [39, 40], [33, 42], [40, 60]];
      part(() => {
        for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2 - i * 0.6, 1.4 - i * 0.5, "#ffd830");
        for (let i = 0; i < 3; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#fffbd0");
      }, "#a86800");
      spark(pts[3][0], pts[3][1] + 1, 2, "#ffe466");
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
return anvil_cloud_16bit;
},
function(){
const moussaka_16bit = (() => {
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
    part(() => { ell(34, 50, 29, 12, ["#8c94b8", "#b8c0dc", "#dce4f6", "#f6f8ff"]); });
    ell(34, 49, 23, 9, "#c8d0ea");
    ell(34, 50, 23, 8, "#e8eefc");
    const layers = d => d < 3 ? "#fff3cc" : d < 6 ? "#f6dfa0" : d < 7 ? "#b98850" : d < 11 ? (d < 9 ? "#b0482a" : "#8a3020")
      : d < 15 ? (d === 11 || d === 14 ? "#6a2a7a" : "#e8d49a") : d < 19 ? (d < 17 ? "#a84028" : "#7a2a1e") : d < 22 ? "#5a2068" : "#3c1448";
    part(() => {
      poly([[11, 24], [43, 32], [43, 55], [11, 47]], (x, y) => {
        const d = Math.floor(y - (24 + (x - 11) * 0.25) + ((x * 7) % 11 < 4 ? 1 : 0));
        let c = layers(d);
        if (d >= 7 && d < 11 && (x * 5 + y * 3) % 13 === 0) c = "#e07a48";
        return c;
      });
      poly([[43, 32], [59, 22], [59, 45], [43, 55]], (x, y) => {
        const d = Math.floor(y - (32 - (x - 43) * 0.625));
        const c = layers(d);
        return { "#fff3cc": "#e8d098", "#f6dfa0": "#d8b870", "#e8d49a": "#c4a870", "#b0482a": "#8a3020", "#a84028": "#7a2a1e", "#8a3020": "#681c18" }[c] || c;
      });
      line(43, 33, 43, 54, "#4a1c28");
    });
    part(() => {
      poly([[11, 24], [28, 15], [59, 22], [43, 32]], (x, y) => (x + y * 2) % 19 < 3 ? "#f8d470" : "#ffe9a0");
      for (const [x, y, rx, ry] of [[24, 22, 5, 2.5], [40, 20, 6, 2.5], [47, 24, 4, 2], [34, 27, 5, 2], [18, 24, 3, 1.5]]) {
        ell(x, y, rx, ry, "#e8a23c"); ell(x + 1, y, rx * 0.55, ry * 0.55, "#b8661c");
      }
      line(13, 23, 28, 16, "#fff8dc"); line(12, 25, 42, 32, "#fff3cc");
    }, "#8a5418");
    const spots = [[30, 20], [46, 22], [23, 26], [38, 26], [50, 21]];
    spots.forEach(([x, y], k) => {
      const a = (f + k * 7) % 16;
      if (a < 4) { fx(x, y, "#fff8dc"); fx(x + 1, y, "#c87a20"); }
      else if (a < 10) { ell(x, y, 1.8, 1.6, "#ffe9a0"); px(x - 1, y - 1, "#ffffff"); px(x, y + 2, "#b8661c"); px(x + 1, y + 2, "#b8661c"); px(x + 2, y + 1, "#b8661c"); }
      else if (a < 12) { fx(x - 2, y - 2, "#fff8dc"); fx(x + 2, y - 2, "#fff8dc"); fx(x, y - 3, "#fff8dc"); }
    });
    part(() => { ell(31, 17, 5, 2.4, ["#1f6030", "#35944a", "#6ac860"]); ell(35, 15, 3, 2, ["#1f6030", "#35944a", "#6ac860"]); });
    line(28, 17, 34, 17, "#a8e88c");
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 16) % 48;
      for (let d = 0; d < 7; d++) {
        const y = 17 - ph / 6 - d;
        const xx = x + Math.sin((d + ph / 3) * 0.7) * 1.8;
        if (y > 2) { fx(xx, y, "#ffffff", 1); fx(xx + 1, y, "#b8c4e0", 1); }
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
return moussaka_16bit;
},
function(){
const umibozu_16bit = (() => {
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

  const SEA = ["#12305c", "#1c4c86", "#2a6fb0", "#4a9cd4"];
  function wave(base, amp, phase, bottom, cols) {
    const top = x => base + amp * Math.sin(x * 0.33 + phase) + amp * 0.5 * Math.sin(x * 0.67 - phase);
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y0 = Math.round(top(x)), e = (x - 33.5) / 31;
        const y1 = Math.round(bottom - 7 * Math.pow(Math.abs(e), 4));
        for (let y = y0; y <= y1; y++) {
          const d = y - y0;
          let c = d < 1 ? "#ffffff" : d < 2 ? "#bfeaff" : d < 4 ? cols[3] : d < 7 ? cols[2] : d < 11 ? cols[1] : cols[0];
          if (d > 3 && (x + Math.round(Math.sin(y * 0.9 + phase) * 3)) % 11 < 3 && y % 4 === 0) c = cols[3];
          px(x, y, c);
        }
      }
    }, "#0c1c3c");
  }
  function scene(f, t) {
    const rise = Math.round(4 * Math.sin(t * TAU));
    const ph = t * TAU * 2;
    wave(41, 2.2, -ph, 56, ["#0e2448", "#163a6a", "#20548c", "#3878ac"]);
    part(() => {
      const cy = 29 - rise;
      ell(34, cy, 21, 23, ["#0c0a18", "#161226", "#221c3a", "#322a52", "#4a4478"]);
      rect(14, cy + 2, 41, 30, (x) => x < 20 ? "#2a2444" : x > 45 ? "#0c0a18" : "#1a1630");
      for (let k = 0; k < 12; k++) { const a = -2.75 + k * 0.08; px(34 + Math.cos(a) * 18, cy + Math.sin(a) * 20, "#8a88c0"); px(34 + Math.cos(a) * 17, cy + Math.sin(a) * 19, "#5a5690"); }
      ell(23, cy - 13, 2.5, 3.5, "#6c68a4"); ell(22, cy - 14, 1, 1.6, "#c8c8f0");
      const blink = f >= 30 && f < 33;
      for (const ex of [25, 43]) {
        if (blink) { rect(ex - 5, cy - 1, 11, 2, "#ffd830"); continue; }
        ell(ex, cy - 1, 6.4, 6.4, "#7a5a10");
        ell(ex, cy - 1, 5.4, 5.4, ["#c87a00", "#f0a808", "#ffd418", "#ffe858", "#fff8a0"]);
        ell(ex + (ex < 34 ? 1 : -1), cy, 1.7, 2.6, "#1a1020");
        rect(ex - 3, cy - 4, 2, 2, "#ffffff");
      }
      ell(34, cy + 9, 4, 2, "#05040c");
      line(31, cy + 9, 37, cy + 9, "#6a2a58");
    }, "#05040c");
    wave(49 - rise * 0.4, 2.6, ph, 62, SEA);
    for (let k = 0; k < 7; k++) {
      const a = (f + k * 7) % 24, side = k % 2 ? 1 : -1;
      const x = 34 + side * (17 + (k % 3) * 3 + a * 0.3), y = 47 - rise * 0.4 - a * 0.9 + a * a * 0.04;
      fx(x, y, "#ffffff"); if (a < 12) fx(x, y + 1, "#7fc8f0");
    }
    if (f % 16 < 8) { spark(8, 12, 1, "#8c9ce0"); } else { spark(60, 9, 1, "#8c9ce0"); }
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
return umibozu_16bit;
},
function(){
const peacock_spider_16bit = (() => {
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
    const bob = Math.round(Math.sin(t * TAU * 4));
    const tilt = 0.14 * Math.sin(t * TAU * 2);
    const step = Math.floor(f / 6) % 2;
    const cx = 34, cy = 40;
    part(() => {
      for (let y = 4; y <= 44; y++) for (let x = 3; x <= 64; x++) {
        const dx = (x - cx), dy = (y - cy);
        const a = Math.atan2(dy, dx) - tilt, r = Math.hypot(dx, dy * 0.9);
        const edge = 28 + 1.3 * Math.abs(Math.sin(a * 7));
        if (r > edge || dy > 4) continue;
        const stripe = Math.abs(Math.sin(a * 6));
        let c;
        if (r > 26) c = "#f4f0ff";
        else if (r > 22.5) c = stripe > 0.6 ? "#ff5a28" : "#ff9a20";
        else if (r > 20.5) c = "#ffe048";
        else if (r > 14) c = stripe > 0.75 ? "#ff6a30" : stripe > 0.45 ? "#30e0c0" : (Math.cos(a) < -0.1 ? "#2a8ce8" : "#1c64c4");
        else if (r > 12) c = "#90f8e0";
        else c = stripe > 0.6 ? "#d03428" : "#7a2a9a";
        px(x, y, c);
      }
    }, K);
    const tw = Math.floor(f / 3);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI + 0.22 + k * 0.34 + tilt, r = k % 2 ? 18 : 24;
      if ((tw + k) % 4 < 2) spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r / 0.9, (tw + k) % 4 === 0 ? 1 : 0, "#d8fff8");
    }
    // 脚
    for (const s of [-1, 1]) {
      const up = (s < 0) === (step === 0);
      part(() => {
        const kx = cx + s * 24, ky = up ? 29 : 37;
        seg(cx + s * 8, 45 + bob, kx, ky, 1.8, 1.6, "#5a4450");
        seg(kx, ky, cx + s * 27, up ? 19 : 29, 1.5, 1.3, "#322434");
        seg(cx + s * 26.6, up ? 21 : 31, cx + s * 27, up ? 18 : 28, 1.8, 1.8, "#ffffff");
      });
      [[20, 49, 23, 61], [16, 55, 16, 62], [10, 56, 8, 62]].forEach(([kx, ky, fx2, fy], i) => {
        const l = ((i + step + (s > 0 ? 1 : 0)) % 2) ? -2 : 0;
        part(() => {
          seg(cx + s * 7, 47 + bob, cx + s * kx, ky + l, 1.8, 1.6, "#8a6a60");
          seg(cx + s * kx, ky + l, cx + s * fx2, fy + l, 1.4, 1, "#5a4450");
        });
      });
    }
    part(() => {
      ell(cx, 46 + bob, 14, 11, ["#3a2830", "#5a4048", "#806058", "#a88470", "#d0b094"]);
      for (let x = -12; x <= 12; x += 3) { px(cx + x, 36 + bob + Math.abs(x) * 0.35, "#806058"); }
      rect(cx - 10, 37 + bob, 8, 2, "#e84830"); rect(cx + 3, 37 + bob, 8, 2, "#e84830");
    });
    for (const s of [-1, 1]) {
      part(() => {
        ell(cx + s * 6, 44 + bob, 5.6, 5.8, "#140c1c");
        ell(cx + s * 6, 46 + bob, 3.6, 2.8, "#3c2860");
        rect(cx + s * 6 - 3, 41 + bob, 3, 3, "#ffffff");
        px(cx + s * 6 + 2, 46 + bob, "#b8d8ff");
      }, "#d0b094");
      part(() => { ell(cx + s * 13, 42 + bob, 2.2, 2.2, "#140c1c"); px(cx + s * 13 - 1, 41 + bob, "#ffffff"); });
      part(() => { ell(cx + s * 3, 55 + bob, 2.6, 3.6 + (step ? 0.4 * s : -0.4 * s), ["#a88470", "#d8c4b0", "#fff4e8"]); });
    }
    px(cx - 12, 49 + bob, "#ff8a80"); px(cx - 11, 49 + bob, "#ff8a80"); px(cx + 11, 49 + bob, "#ff8a80"); px(cx + 12, 49 + bob, "#ff8a80");
    line(cx - 2, 51 + bob, cx, 52 + bob, "#3a2830"); line(cx, 52 + bob, cx + 2, 51 + bob, "#3a2830");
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
return peacock_spider_16bit;
},
function(){
const laksa_16bit = (() => {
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

  function scene(f, t) {
    const lift = Math.round(3 * Math.sin(t * TAU));
    part(() => {
      ell(34, 40, 28, 22, ["#24488c", "#3264b4", "#4a88d8", "#70b0f0"]);
      for (let i = 0; i < S * S; i++) if (g[i] && Math.floor(i / S) < 40 + M) g[i] = "";
      for (let x = 11; x <= 57; x += 9) { const y = 52 - Math.pow((x - 34) / 12, 2); ell(x, y, 2.4, 2.4, "#f4f8ff"); px(x, y, "#3264b4"); }
      for (let x = 8; x <= 60; x++) if (g[(46 + M) * S + x + M]) px(x, 46, "#f4f8ff");
      rect(24, 61, 21, 3, "#24488c"); rect(24, 61, 21, 1, "#70b0f0");
    });
    part(() => { ell(34, 39, 29, 10, ["#8c98bc", "#c4cce4", "#eef2fc", "#ffffff"]); });
    ell(34, 39, 25, 7.6, "#a83818");
    ell(34, 40, 24, 6.6, "#f0701c");
    ell(31, 41, 17, 4, "#fc9428");
    for (const [x, y] of [[14, 39], [27, 44], [46, 44], [55, 39], [38, 34]]) { px(x, y, "#ffd060"); px(x + 1, y, "#d8381c"); }
    // 米麺
    for (let k = 0; k < 4; k++) {
      for (let x = 22; x <= 44; x++) px(x, 36 + k * 2.4 + Math.sin(x * 0.55 + k * 2) * 1.6, k % 2 ? "#fff4d8" : "#f4d8a0");
    }
    // 半熟卵
    part(() => {
      ell(47, 36, 8, 6, ["#c8b8a0", "#ece4d4", "#fffdf6"]);
      ell(47, 36, 4.2, 3.4, ["#d06a00", "#f49a08", "#ffc420", "#ffe060"]);
      px(46, 35, "#ffffff");
    });
    // 海老
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const a = 2.7 + i * 0.27, r = 4.2 - i * 0.14;
        ell(19 + Math.cos(a) * 6, 37 + Math.sin(a) * 5, r, r, i % 4 === 3 ? ["#fff0e0"] : ["#c83818", "#ee5a28", "#ff8a48", "#ffb884"]);
      }
      poly([[22, 41], [28, 39], [27, 45], [24, 43]], "#e84820");
      px(14, 39, "#2a1020"); px(14, 38, "#ffffff");
    }, "#7a2010");
    for (const [x, y, rx, ry] of [[33, 44, 5, 2.4], [39, 42, 3, 3], [29, 34, 3, 2]]) {
      part(() => { ell(x, y, rx, ry, ["#1c5a28", "#2f8c3c", "#58c050", "#a0e470"]); line(x - rx + 1, y, x + rx - 1, y, "#1c5a28"); }, "#143c1c");
    }
    part(() => { rect(54, 36, 2, 2, "#e83028"); ell(53, 42, 2.4, 1.6, "#e83028"); });
    // 持ち上げた麺と箸
    const hy = 18 - lift;
    part(() => {
      for (let k = 0; k < 4; k++) {
        for (let y = hy; y <= 38; y++) {
          const x = 28 + k * 3 + Math.sin(y * 0.45 + k * 1.7 - t * TAU * 2) * 1.2;
          px(x, y, k % 2 ? "#fff4d8" : "#f8dc9c"); px(x + 1, y, "#e0b468");
        }
      }
    }, "#a85820");
    part(() => { seg(22, hy + 3, 58, 4 - lift / 2 + 2, 1, 1.7, "#c8743c"); line(36, hy - 2, 56, 4 - lift / 2 + 1, "#f0a868"); });
    part(() => { seg(25, hy - 3, 62, 11 - lift / 2, 1, 1.7, "#8c4424"); });
    px(30, 37, "#ffd060"); px(36, 38, "#ffd060");
    for (let k = 0; k < 2; k++) {
      const bx = k ? 50 : 11, ph = (f + k * 24) % 48;
      for (let d = 0; d < 11; d++) {
        const y = 31 - d - ph / 8, x = bx + Math.sin(d * 0.65 - t * TAU * 3 + k * 2) * (1 + d * 0.22);
        if (d < 11 - ph / 12) { fx(x, y, "#ffffff", 1); fx(x + 1, y, "#b8c4e0", 1); }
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
return laksa_16bit;
},
function(){
const cave_explorer_16bit = (() => {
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

  const SKIN = ["#c07058", "#e89c78", "#ffc49c", "#ffddc0"];
  function scene(f, t) {
    const dir = Math.sin(t * TAU);
    const bob = f % 24 < 12 ? 0 : 1;
    const look = Math.round(dir * 3);
    const rope = y => 46 + Math.sin(y * 0.12 + t * TAU) * 1.2;
    part(() => {
      for (let y = 4; y <= 63; y++) { const x = Math.round(rope(y)); rect(x - 1, y, 3, 1, (y + x) % 4 < 2 ? "#d8a860" : "#a87438"); px(x - 1, y, "#f4d090"); }
    });
    part(() => {
      seg(27, 48, 25, 57, 3.6, 3.4, "#c4621c"); seg(38, 48, 39, 57, 3.6, 3.4, "#a84c14");
      ell(24, 60, 6, 3.6, ["#2c1c18", "#4c3024", "#74503c"]); ell(40, 60, 6, 3.6, ["#2c1c18", "#4c3024", "#74503c"]);
    });
    part(() => {
      ell(32, 44 + bob, 11, 11, ["#8c3c14", "#c4621c", "#ec8a2c", "#ffb050"]);
      rect(26, 38 + bob, 2, 8, "#54607c"); rect(37, 38 + bob, 2, 8, "#54607c");
      rect(22, 49 + bob, 20, 3, "#4a3428"); rect(30, 49 + bob, 4, 3, "#ffd048");
      ell(27, 46 + bob, 2.5, 1.6, "#6c4428"); ell(36, 53 + bob, 3, 1.8, "#6c4428"); px(39, 43 + bob, "#6c4428"); px(29, 54 + bob, "#6c4428"); px(25, 41 + bob, "#6c4428");
    });
    part(() => {
      ell(32 + look * 0.4, 28 + bob, 12, 11, SKIN);
      const ex = 32 + look;
      for (const s of [-5, 5]) { rect(ex + s - 1, 27 + bob, 3, 4, "#2a1828"); px(ex + s - 1, 27 + bob, "#ffffff"); }
      rect(ex - 9, 31 + bob, 2, 1, "#ff8a80"); rect(ex + 8, 31 + bob, 2, 1, "#ff8a80");
      line(ex - 2, 34 + bob, ex + 2, 34 + bob, "#8c3428"); px(ex, 35 + bob, "#8c3428");
      ell(ex + 7, 34 + bob, 1.8, 1.2, "#8c5c3c");
    });
    part(() => {
      ell(32, 20 + bob, 15, 12, ["#b86c00", "#e49c08", "#ffc81c", "#ffe460", "#fff4a8"]);
      for (let i = 0; i < S * S; i++) if (g[i] && Math.floor(i / S) > 22 + bob + M) g[i] = "";
      rect(15, 21 + bob, 35, 3, "#e49c08"); rect(15, 21 + bob, 35, 1, "#ffe460");
      line(32, 9 + bob, 32, 14 + bob, "#e49c08");
    });
    const lx = 32 + Math.round(dir * 8), ly = 17 + bob;
    part(() => {
      ell(lx, ly, 4.6, 4.6, ["#54607c", "#8490ac", "#c4d0e8"]);
      ell(lx, ly, 2.8, 2.8, "#fff8b0"); ell(lx - 1, ly - 1, 1.2, 1.2, "#ffffff");
    });
    const s = dir >= 0 ? 1 : -1, reach = Math.round(Math.abs(dir) * 22);
    for (let d = 5; d < 5 + reach; d++) {
      const w = 1 + d * 0.3;
      for (let k = -w; k <= w; k++) {
        const x = Math.round(lx + s * d), y = Math.round(ly + k - d * 0.12);
        if ((x + y) % 2 === 0) fx(x, y, Math.abs(k) > w - 1.5 ? "#ffd848" : "#fff4a0", 1);
      }
    }
    part(() => {
      seg(23, 41 + bob, 33, 47, 3.2, 2.8, "#ec8a2c"); seg(33, 47, 43, 43, 2.8, 2.4, "#ec8a2c");
      ell(rope(43), 43, 3.6, 3.2, ["#4c3024", "#74503c", "#a07858"]);
    });
    part(() => {
      seg(41, 40 + bob, 45, 37, 2.8, 2.4, "#c4621c");
      ell(rope(36), 36, 3.6, 3.2, ["#4c3024", "#74503c", "#a07858"]);
    });
    for (const [x, o] of [[9, 0], [57, 24], [14, 34]]) {
      const a = (f + o) % 24, y = 5 + a * a * 0.11;
      if (a < 22) { fx(x, y, "#dff6ff"); fx(x, y + 1, "#5cc0f4"); fx(x, y - 1, "#5cc0f4"); fx(x - 1, y + 1, "#5cc0f4"); fx(x + 1, y + 1, "#2a7cc4"); fx(x, y + 2, "#2a7cc4"); }
      else { fx(x - 3, 58, "#5cc0f4"); fx(x + 3, 58, "#5cc0f4"); fx(x - 2, 56, "#dff6ff"); fx(x + 2, 56, "#dff6ff"); }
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
return cave_explorer_16bit;
}
]);
