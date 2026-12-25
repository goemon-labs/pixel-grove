window.pixelBatch("4971-8bit",[
function(){
const rice_bin_8bit = (() => {
  // 米びつと計量カップ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], ly = y + 0.02;
          if ((yi > ly) !== (yj > ly) && x + 0.01 < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, c2) {
    glint(x, y, c2);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    // 開いた蓋
    poly([[2, 4], [12.5, 2], [13, 9], [3, 11]], "#dcb478");
    line(4, 5, 11, 4, "#c09058");
    line(4, 8, 11, 7, "#c09058");
    // 米
    rect(2, 10, 12, 3, "#96683c");
    ell(7.5, 12, 5, 2, "#fffdf4");
    put(5, 12, "#e2d8c4"); put(9, 11, "#e2d8c4"); put(10, 13, "#e2d8c4"); put(7, 11, "#ffffff");
    // 桐の箱
    rect(2, 13, 13, 6, "#efd29a");
    rect(2, 13, 13, 1, "#fceac0");
    rect(13, 14, 2, 5, "#c09058");
    rect(4, 15, 6, 1, "#dcb478"); rect(6, 17, 6, 1, "#dcb478");
    put(3, 17, "#96683c"); put(12, 15, "#96683c");
    rect(3, 19, 2, 1, "#c09058"); rect(12, 19, 2, 1, "#c09058");
    // すくう升
    const mx = 15 + Math.round(Math.sin(ph)), my = 8 - Math.round(Math.cos(ph));
    const pour = f >= 8 && f < 36;
    const tilt = pour && f >= 14 && f < 30 ? 1 : 0;
    rect(mx + 1, my - 2, 3, 1, "#ffffff");
    rect(mx, my - 1, 5, 1, "#fffdf4");
    rect(mx, my + tilt, 3, 4, "#efd29a");
    rect(mx + 3, my, 2, 4 - tilt, "#c09058");
    rect(mx, my + tilt, 3, 1, "#fceac0");
    put(mx + 1, my + 2 + tilt, "#96683c");
    // こぼれる米
    if (pour) for (let k = 0; k < 7; k++) {
      const t = ((f + k * 2) % 14) / 14;
      glint(mx - 1 - 2 * t - (k % 2), my + tilt + t * t * (13 - my), k % 2 ? "#ffffff" : "#f4eee0");
    }
    // こぼれた米
    rect(16, 19, 4, 1, "#fffdf4");
    rect(17, 18, 2, 1, "#f4eee0");
    if (f % 24 < 6) star(6, 12, f % 24 > 1 && f % 24 < 4 ? 1 : 0, "#fff6a8", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rice_bin_8bit;
},
function(){
const durability_break_8bit = (() => {
  // 耐久度ひび割れ印　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], ly = y + 0.02;
          if ((yi > ly) !== (yj > ly) && x + 0.01 < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const on = f % 12 < 6 && f >= 16;
    const grow = Math.min(1, f / 24);
    const o = f >= 16 && f < 24 && f % 2 ? 1 : 0;
    // 灰色の枠
    rect(2 + o, 3, 17, 16, on ? "#ff9c32" : "#979cae");
    rect(2 + o, 3, 17, 1, on ? "#ffc56a" : "#dde0e8");
    rect(3 + o, 4, 15, 14, on ? "#7a2e1a" : "#2c3452");
    // 剣
    line(8 + o, 14, 16 + o, 6, "#f4f6fb");
    line(8 + o, 13, 15 + o, 6, "#f4f6fb");
    line(9 + o, 14, 16 + o, 7, "#8e93ad");
    put(16 + o, 5, "#f4f6fb");
    line(5 + o, 12, 9 + o, 16, "#f8d24c");
    line(6 + o, 15, 4 + o, 17, "#a9672e");
    // 盾
    poly([[8 + o, 9], [16.5 + o, 9], [16.5 + o, 13], [12.5 + o, 17.5], [8 + o, 13]], "#f8d24c");
    rect(9 + o, 10, 7, 3, "#3670cc");
    rect(10 + o, 13, 5, 2, "#27479c");
    rect(11 + o, 15, 3, 1, "#27479c");
    rect(12 + o, 10, 1, 5, "#ffffff");
    rect(10 + o, 12, 5, 1, "#ffffff");
    // ひび
    const pts = [[11, 3], [10, 6], [12, 8], [10, 11], [12, 13], [10, 16], [11, 18]];
    let total = (pts.length - 1) * (0.35 + grow * 0.65);
    for (let k = 0; k < pts.length - 1 && total > 0; k++, total--) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], u = Math.min(1, total);
      line(x0 + o, y0, x0 + (x1 - x0) * u + o, y0 + (y1 - y0) * u, K);
    }
    if (grow > 0.4) { line(9 + o, 11, 6 + o, 9, K); if (grow > 0.7) line(6 + o, 9, 3 + o, 10, K); }
    if (grow > 0.6) { line(13 + o, 8, 15 + o, 7, K); if (grow > 0.85) line(15 + o, 7, 18 + o, 8, K); }
    // 警告印
    art(3 + o, 3, [
      "..y..",
      ".ywy.",
      ".ywy.",
      "yyyyy",
      "yywyy"
    ], { y: on ? "#ffe25a" : "#ee7a22", w: "#ffffff" });
    // 落ちる欠片
    for (const [x, d, c] of [[3, 18, "#dde0e8"], [9, 23, "#a9aebf"], [15, 20, "#dde0e8"], [18, 27, "#979cae"]]) {
      const u = f - d;
      if (u >= 0 && u < 12) {
        const y = 17 + Math.round(0.03 * u * u);
        if (y <= 19) { glint(x, y, c); glint(x + 1, y, c); glint(x, y + 1, "#75798e"); }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return durability_break_8bit;
},
function(){
const feather_star_8bit = (() => {
  // ウミシダ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const cx = 10.5, cy = 13;
    // 岩と巻き足
    ell(10.5, 19, 5, 1.6, "#5c526a");
    rect(7, 19, 3, 1, "#80859a");
    for (const s of [-1, 1]) {
      line(cx + s * 1.5, 15, cx + s * 4.5, 16, "#ee7a22");
      line(cx + s * 4.5, 16, cx + s * 3.5, 18, "#c2521a");
    }
    // 羽状の腕
    const A = [-3.3, -2.68, -2.2, -1.77, -1.37, -0.94, -0.46, 0.16];
    const L = [8, 9, 10, 10.5, 10.5, 10, 9, 8];
    A.forEach((a, i) => {
      const red = [1, 3, 4, 6].indexOf(i) >= 0;
      const wave = Math.sin(ph * 2 + (i % 2 ? Math.PI : 0) + i * 0.25) * 0.22;
      const mx = cx + Math.cos(a - wave) * L[i] * 0.55, my = cy + Math.sin(a - wave) * L[i] * 0.55;
      const tx = cx + Math.cos(a + wave) * L[i], ty = cy + Math.sin(a + wave) * L[i];
      line(cx, cy, mx, my, red ? "#d02432" : "#f8c530");
      line(mx, my, tx, ty, red ? "#d02432" : "#f8c530");
      // 羽の小枝
      for (const t of [0.35, 0.8]) {
        const x = mx + (tx - mx) * t, y = my + (ty - my) * t;
        put(x - Math.round(Math.sin(a)), y + Math.round(Math.cos(a)), red ? "#ff7a64" : "#ffe25a");
      }
    });
    // 中心
    ell(cx, 14, 2.6, 2.2, "#ee7a22");
    put(9, 13, "#fff4a4"); put(12, 13, "#fff4a4"); put(10, 15, "#fff4a4");
    put(10, 14, "#6e0f1e"); put(11, 14, "#6e0f1e");
    // 泡
    for (const [x, p] of [[2, 0], [19, 20], [17, 36]]) {
      const y = 19 - ((f + p) % 48) * 0.36;
      const bx = x + (Math.sin(ph * 3 + p) > 0 ? 1 : 0);
      glint(bx, y, "#6fa9cc"); glint(bx - 1, y + 1, "#6fa9cc");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return feather_star_8bit;
},
function(){
const jormungandr_8bit = (() => {
  // 世界蛇ヨルムンガンド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], ly = y + 0.02;
          if ((yi > ly) !== (yj > ly) && x + 0.01 < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const sway = Math.round(Math.sin(ph));
    const hy = Math.round(Math.sin(ph * 2) * 0.7) > 0 ? 1 : 0;
    function swell(y, shift, c, foam) {
      for (let x = 2; x <= 19; x++) {
        const yy = Math.round(y + Math.sin(x * 0.9 + shift));
        rect(x, yy, 1, 20 - yy, c);
        put(x, yy, foam);
      }
    }
    swell(14, -ph * 2, "#27479c", "#4f9eea");
    // 胴の輪と鎌首
    const C = "#18605c", H = "#258670";
    rect(5, 14, 13, 4, C);
    rect(17, 10, 2, 6, C); rect(18, 9, 2, 2, H);
    rect(3, 12, 5, 4, C);
    rect(3, 9, 4, 4, C);
    rect(4 + sway, 7, 4, 3, C);
    rect(6 + sway, 6, 4, 2, C);
    // 腹
    line(7, 13, 5, 11, "#d8d488");
    line(6, 11, 8 + sway, 8, "#d8d488");
    line(8, 14, 13, 14, "#d8d488");
    // 順に光る鱗
    [[18, 12], [15, 16], [12, 16], [9, 16], [6, 15], [4, 13], [4, 10], [6, 8]].forEach(([x, y], i) => {
      const lit = (i + 8 - Math.floor(f / 3) % 8) % 8 < 2;
      put(x + (y < 9 ? sway : 0), y, lit ? "#d4fff0" : "#54b48c");
    });
    // 頭
    const hx = 7 + sway, y = 3 + hy;
    const open = f >= 12 && f < 36 ? 1 : 0;
    poly([[hx, y], [hx - 5, y - 1], [hx - 3, y + 2], [hx - 5, y + 4], [hx + 1, y + 4]], "#32a890");
    rect(hx, y, 6, 5, H);
    rect(hx + 5, y + 1, 5, 2, H);
    rect(hx + 1, y - 1, 4, 1, H);
    rect(hx + 1, y, 3, 1, "#54b48c");
    put(hx - 1, y - 1, "#fff0cc");
    rect(hx + 3, y + 1, 2, 2, "#ffe25a");
    put(hx + 4, y + 1, K); put(hx + 4, y + 2, K);
    put(hx + 8, y + 1, K);
    if (open) { rect(hx + 5, y + 3, 4, 1, "#d02432"); rect(hx + 4, y + 4, 5, 2, C); put(hx + 8, y + 3, "#ffffff"); }
    else { rect(hx + 4, y + 3, 5, 2, C); put(hx + 8, y + 3, "#ffffff"); }
    if (open) { const t = f % 8 < 4 ? 0 : 1; glint(hx + 10, y + 3, "#ec3d3c"); glint(hx + 11, y + 2 + t * 2, "#ec3d3c"); }
    // 手前の波
    swell(17, ph * 2, "#3670cc", "#9ad4ff");
    // 砕けるしぶき
    for (const [x, p] of [[4, 0], [12, 16], [17, 32]]) {
      const t = (f + p) % 24;
      if (t < 12) {
        const r = Math.floor(t / 4), yy = 16 - Math.round(t * 0.7 - t * t * 0.04);
        glint(x - r, yy, "#ffffff"); glint(x + r + 1, yy, "#ffffff"); glint(x, yy - 1, "#9ad4ff");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return jormungandr_8bit;
},
function(){
const baby_rompers_8bit = (() => {
  // ベビーロンパース　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], ly = y + 0.02;
          if ((yi > ly) !== (yj > ly) && x + 0.01 < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, c2) {
    glint(x, y, c2);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const k1 = Math.sin(ph * 4);
    const l = k1 > 0.4 ? 1 : 0, r = k1 < -0.4 ? 1 : 0;
    // ぱたぱた動く足
    for (const [s, k] of [[-1, l], [1, r]]) {
      const X = x => s < 0 ? x : 21 - x;
      const x = k ? 3 : 4;
      poly([[X(7), 12], [X(11), 14], [X(x + 3), 18 - k], [X(x - 1), 16 - k]], "#f8dc7c");
      for (let i = 0; i < 3; i++) put(X(x + i), 16 - k + Math.floor(i / 2), "#ffffff");
      for (let i = 0; i < 3; i++) { put(X(x - 1 + i), 17 - k, "#f48ca4"); put(X(x + i), 18 - k, "#f48ca4"); }
    }
    // 袖
    const a = Math.round(k1 * 0.7);
    for (const s of [-1, 1]) {
      const X = x => s < 0 ? x : 21 - x;
      poly([[X(7), 4], [X(2), 9 + a * s], [X(5), 12 + a * s], [X(8), 8]], "#f8dc7c");
      put(X(2), 9 + a * s, "#ffffff"); put(X(3), 10 + a * s, "#ffffff"); put(X(4), 11 + a * s, "#ffffff");
    }
    // 胴
    rect(7, 4, 8, 11, "#f8dc7c");
    rect(14, 6, 1, 9, "#e4be58");
    rect(6, 12, 10, 2, "#f8dc7c");
    rect(9, 14, 4, 1, "#e4be58");
    for (const x of [8, 11, 13]) put(x, 14, "#ffffff");
    // 丸襟
    rect(9, 2, 4, 2, "#5c526a");
    rect(7, 3, 3, 3, "#ffffff"); rect(12, 3, 3, 3, "#ffffff");
    put(10, 4, "#ffffff"); put(11, 4, "#ffffff");
    put(8, 5, "#f48ca4"); put(13, 5, "#f48ca4");
    // 星の胸飾り
    art(8, 7, [
      "..o..",
      "..o..",
      "ooooo",
      ".ooo.",
      ".o.o."
    ], { o: "#ee7a22" });
    if (f % 24 < 12) star(14, 7, f % 24 > 3 && f % 24 < 8 ? 1 : 0, "#f8c530", "#ffffff");
    else { star(3, 3, f % 24 > 15 && f % 24 < 21 ? 1 : 0, "#f8c530", "#fff6a8"); star(18, 3, f % 24 < 18 ? 1 : 0, "#f8c530", "#fff6a8"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return baby_rompers_8bit;
},
function(){
const meat_pie_8bit = (() => {
  // 手のひらミートパイ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    art(2, 7, [
      ".....ccccccccc.....",
      "...cchhcccccccbb...",
      "..chhccccccccccbb..",
      ".cccccccccccccccbb.",
      "cacacacacacacacacac",
      "bcbcbcbcbcbcbcbcbcb",
      ".ccdccdccdccdccbbb.",
      ".ccdccdccdccdccbbb.",
      "..cdccdccdccdccbb..",
      "..cdccdccdccdccbb..",
      "...bbbbbbbbbbbbb..."
    ], { a: "#ffe9a0", h: "#f8cd68", c: "#eaa93f", d: "#d0822a", b: "#a9581c" });
    [[5, 10], [7, 9], [9, 10], [11, 8], [13, 10], [15, 9], [17, 10]].forEach((p, i, a) => {
      if (i) line(a[i - 1][0], a[i - 1][1], p[0], p[1], "#c61f22");
    });
    put(11, 8, "#ff8a62"); put(7, 9, "#ff8a62");
    rect(10, 11, 3, 1, "#4a1a12");
    const len = 1 + Math.floor((f % 24) / 4);
    rect(11, 12, 1, len, "#ffa42c");
    put(11, 11 + len, "#ffd66a");
    rect(7, 12, 1, Math.sin(ph * 2) > 0 ? 3 : 2, "#e8801e");
    for (let i = 0; i < 3; i++) {
      const p = (f / 24 + i / 3) % 1;
      const x = 7 + i * 4 + Math.round(Math.sin(p * 6.3 + i)), y = 6 - p * 4;
      fx(x, y, "#ffffff");
      if (p < 0.65) fx(x + 1, y + 1, "#bfc9e0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return meat_pie_8bit;
},
function(){
const piano_bench_8bit = (() => {
  // ピアノ椅子　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const h = Math.round(1.6 * Math.sin(ph));
    for (const x of [6, 15]) {
      rect(x, 10 + h, 2, 7 - h, "#c3cbe0");
      rect(x + 1, 10 + h, 1, 7 - h, "#8c93ad");
    }
    line(6, 15, 5, 19, "#332f47", 2);
    line(15, 15, 16, 19, "#332f47", 2);
    rect(7, 17, 9, 1, "#55506e");
    sep(() => { rect(4, 14, 15, 2, "#332f47"); rect(4, 14, 15, 1, "#8a86a8"); });
    for (const x of [2, 18]) {
      sep(() => {
        art(x, 13, [".y.", "yyy", ".d."], { y: "#ffdf68", d: "#b87a18" });
      });
      const k = (h + 4) % 4;
      put(x + [1, 2, 1, 0][k], 13 + [0, 1, 2, 1][k], "#6a3e0c");
    }
    sep(() => {
      rect(5, 6 + h, 13, 1, "#55506e");
      rect(4, 7 + h, 15, 2, "#332f47");
      rect(2, 9 + h, 19, 3, "#1d1a2b");
      rect(2, 9 + h, 19, 1, "#8a86a8");
    });
    for (let x = 3; x <= 19; x += 2) put(x, 10 + h, "#ffe46a");
    for (const x of [7, 11, 15]) put(x, 7 + h, "#e9e4ff");
    put(3 + Math.floor(f / 3) % 17, 11 + h, "#c9c4e6");
    if (f % 24 < 6) spark(18, 4 + h, "#b9b0ff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return piano_bench_8bit;
},
function(){
const tire_hopping_8bit = (() => {
  // 半分埋めタイヤ遊具　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const sets = [["#a81c28", "#ff6a5a", "#6e0f1a"], ["#e0a812", "#ffe04c", "#8a5608"], ["#2f74dc", "#8cc4ff", "#0f2f6e"]];
    const times = sets.map((c, i) => (f - i * 16 + 48) % 48);
    sets.forEach((c, i) => {
      const t = times[i];
      const hop = t < 10 ? -Math.round(4 * Math.sin(t / 10 * Math.PI)) : t < 13 ? 1 : 0;
      sep(() => art(2 + i * 6, 8 + hop, [
        "..lll..",
        ".lbbbm.",
        "lbbkbbm",
        "mbkkkbm",
        "mbbkbbm",
        "mbbbbbm",
        ".mbbbm.",
        "..mmm.."
      ], { l: c[1], b: c[0], m: c[2], k: "#251728" }));
    });
    sep(() => {
      rect(2, 15, 19, 1, "#c98f52");
      rect(2, 16, 19, 2, "#a66b39");
      rect(2, 18, 19, 2, "#7d4b2a");
      for (const x of [3, 8, 9, 14, 19]) put(x, 14, "#c98f52");
    });
    for (const [x, y] of [[4, 17], [9, 18], [13, 16], [17, 18], [7, 16]]) put(x, y, "#5a3320");
    for (const x of [2, 8, 14, 20]) { put(x, 13, "#4f9a3a"); put(x, 14, "#7ac84e"); }
    times.forEach((t, i) => {
      if (t >= 10 && t < 17) {
        const d = t - 10;
        for (const s of [-1, 1]) {
          const x = 5 + i * 6 + s * (4 + Math.floor(d / 3));
          fx(x, 13 - Math.floor(d / 2), "#f0d5a8");
          fx(x + s, 14 - Math.floor(d / 2), "#c9a170");
        }
      }
    });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tire_hopping_8bit;
},
function(){
const powerline_sunset_8bit = (() => {
  // 夕焼けの電線と鉄塔　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const sky = ["#43275f", "#62316f", "#8c3b74", "#b9486c", "#e35f55", "#f7843f", "#ffac3a", "#ffd25a"];
    for (let y = 2; y <= 20; y++) rect(2, y, 19, 1, sky[Math.min(7, Math.floor((y - 2) / 1.9))]);
    ell(14, 14, 3, 3, "#ffe98c");
    rect(13, 13, 3, 2, "#fff6bc");
    const drift = Math.round(Math.sin(ph));
    rect(11 + drift, 3, 6, 1, "#c4566e");
    rect(13 + drift, 9, 5, 1, "#ee7a58");
    const ink = "#24123a";
    line(6, 3, 3, 16, ink); line(6, 3, 9, 16, ink);
    rect(4, 6, 5, 1, ink); rect(2, 9, 9, 1, ink);
    line(5, 10, 8, 14, ink); line(7, 10, 4, 14, ink);
    for (let x = 11; x <= 20; x++) {
      const u = (x - 11) / 9;
      put(x, 9 + Math.round(6 * u * (1 - u)), ink);
    }
    rect(18, 7, 1, 10, ink); rect(17, 9, 3, 1, ink);
    [[2, 16, 5, "#2c1540"], [7, 17, 4, "#3a1c48"], [11, 16, 5, "#1f0f33"], [16, 18, 5, "#2a1440"]].forEach(([x, y, w, c], i) => {
      rect(x + 1, y - 1, w - 2, 1, c);
      rect(x, y, w, 21 - y, c);
      put(x + 1, y + 1, (f + i * 11) % 48 < 36 ? "#ffd866" : "#6a4a6a");
    });
    const bird = (x, y, wing) => {
      rect(x, y, 2, 2, ink); put(x + 2, y, ink); put(x - 1, y + 1, ink); put(x + 3, y, "#ffb03a");
      if (wing) { put(x, y + wing, ink); put(x - 1, y + wing * 2, ink); }
    };
    bird(12, 8, 0);
    if (f < 18 || f >= 42) bird(16, f % 12 < 2 ? 8 : 9, 0);
    else {
      const u = (f - 18) / 24;
      bird(Math.round(16 - 3 * Math.sin(u * Math.PI * 2)), Math.round(9 - 6 * Math.sin(u * Math.PI)), f % 4 < 2 ? -1 : 1);
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return powerline_sunset_8bit;
},
function(){
const badland_pillars_8bit = (() => {
  // 土の柱の谷　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const s = Math.sin(ph);
    ell(11, 18, 9, 2, "#d99a48");
    rect(4, 20, 15, 1, "#9a5c28");
    const list = [[11, 3, 3, 17], [5, 8, 2, 18], [17, 6, 2, 17], [3, 14, 2, 19], [15, 13, 2, 19], [8, 15, 2, 20]];
    const sh = Math.round(2 * s);
    for (const [x, , , b] of list) line(x, b, x + sh + 1, b + 1, "#8d5326");
    for (const [x, top, w, b] of list) {
      sep(() => {
        for (let y = top + 2; y <= b; y++) {
          const half = y >= b - 2 ? 1 : top > 10 ? 0 : 1;
          for (let d = -half; d <= half; d++) {
            const lit = d < Math.round(s);
            put(x + d, y, (y + x) % 5 === 0 ? "#b56a2c" : lit ? "#fbd47e" : d > Math.round(s) ? "#d98f3a" : "#f0b552");
          }
        }
      });
      sep(() => {
        const r = w === 3 ? 2 : w - 1;
        rect(x - r + 1, top, r * 2 - 1, 1, "#dcb896");
        rect(x - r, top + 1, r * 2 + 1, 1, "#96695c");
        put(x - r, top + 1, "#bd9074");
      });
    }
    for (let i = 0; i < 5; i++) {
      const x = 2 + (i * 7 + Math.floor(f * 19 / 48) * (i % 2 ? 2 : 1)) % 19;
      const y = [5, 9, 12, 15, 7][i] + Math.round(Math.sin(ph + i));
      fx(x, y, "#fff0c0"); fx(x - 1, y, "#e0ad62");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return badland_pillars_8bit;
}
]);
