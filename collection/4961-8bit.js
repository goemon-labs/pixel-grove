window.pixelBatch("4961-8bit",[
function(){
const liebig_condenser_8bit = (() => {
  // リービッヒ冷却器　12fps・48コマ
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
    // スタンド
    rect(9, 9, 1, 10, "#a9aebf");
    rect(7, 19, 6, 1, "#42384f");
    // 加熱器と炎
    rect(3, 19, 4, 1, "#75798e");
    const fl = Math.floor(f / 2) % 2;
    rect(3, 17, 4, 2, "#3670cc");
    put(4, 17 - fl, "#9ad4ff"); put(5, 16 + fl, "#9ad4ff");
    // 加熱フラスコ
    rect(4, 5, 2, 5, "#e0f4ff");
    ell(4.5, 12.5, 3.3, 3.3, "#e0f4ff");
    rect(2, 12, 6, 2, "#ee7a22"); rect(3, 14, 4, 2, "#c2521a");
    put(3 + Math.floor(f / 4) % 4, 13, "#fff6a8");
    put(5, 11 - Math.floor(f / 6) % 4 * 2, "#c4cade");
    rect(4, 4, 2, 1, "#cf8f44");
    // 斜めの二重管と冷たい水
    line(6, 4, 7, 4, "#bee6f6"); line(6, 5, 8, 6, "#bee6f6");
    line(10, 6, 16, 12, "#3670cc");
    line(9, 6, 16, 13, "#4f9eea");
    line(8, 6, 15, 13, "#3670cc");
    line(10, 5, 17, 12, "#9ad4ff");
    line(9, 7, 15, 13, "#3670cc");
    for (let k = 0; k <= 7; k++) put(9 + k, 6 + k, "#e8faff");
    const t = Math.floor(f / 3) % 8;
    put(9 + t, 6 + t, "#4f9eea");
    const w = 7 - (Math.floor(f / 3) % 7);
    put(10 + w, 5 + w, "#ffffff");
    // 冷却水の口
    put(11, 4, "#6cb4f4"); put(11, 3, "#6cb4f4");
    put(12, 12, "#6cb4f4"); put(12, 13, "#6cb4f4");
    put(17, 13, "#e0f4ff");
    // 受け瓶
    rect(16, 15, 2, 1, "#e0f4ff");
    poly([[15.5, 16], [18.5, 16], [20, 20], [14, 20]], "#e0f4ff");
    rect(15, 18 - (f % 24 > 12 ? 1 : 0), 4, 1, "#9ad4ff");
    rect(15, 18, 4, 2, "#4f9eea");
    // 落ちる滴
    const d = f % 12;
    glint(18, d < 6 ? 14 : 14 + Math.floor((d - 6) / 2), "#3670cc");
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
return liebig_condenser_8bit;
},
function(){
const eye_patch_medical_8bit = (() => {
  // 医療用アイパッチ　12fps・48コマ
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
    const lift = f < 10 ? Math.round((10 - f) * 0.28) : f > 40 ? Math.round((f - 40) * 0.35) : 0;
    const sq = f >= 10 && f < 14 ? 1 : 0;
    const cy = 10 - lift;
    // 細いテープ
    for (const [x, y, s] of [[2, 3, 1], [15, 3, -1], [2, 16, -1], [15, 16, 1]]) {
      const yy = y - lift;
      rect(x, yy + (s > 0 ? 0 : 1), 3, 2, "#f4ecd8");
      rect(x + 2, yy + (s > 0 ? 1 : 0), 3, 2, "#f4ecd8");
      put(x + 1, yy + (s > 0 ? 1 : 1), "#c8b898");
    }
    // 肌色の眼当て
    ell(10.5, cy, 8 + sq, 6.2 - sq, "#eeb28a");
    ell(10.5, cy - 1, 6.6 + sq, 4.8 - sq, "#fccca6");
    // 白いガーゼ
    ell(10.5, cy, 5 + sq, 3.6 - sq, "#ffffff");
    rect(8, cy + 2 - sq, 6, 1, "#dce2ee");
    put(9, cy - 1, "#b9c0d4"); put(12, cy, "#b9c0d4"); put(10, cy + 1, "#b9c0d4");
    // 星のシール
    art(12, 11, [
      "...yy...",
      "...yy...",
      "yyyyyyyy",
      ".yykyky.",
      "..yyyy..",
      ".yyYYyy.",
      ".yy..yy."
    ], { y: "#ffd830", Y: "#d99a1c", k: K });
    const tw = f >= 16 && f < 40 ? Math.sin((f - 16) / 24 * Math.PI * 3) : 0;
    if (tw > 0.2) star(19, 9, tw > 0.7 ? 1 : 0, "#f8c530", "#fff6a8");
    if (tw < -0.2) star(10, 19, tw < -0.7 ? 1 : 0, "#f8c530", "#fff6a8");
    // 貼り付けた瞬間
    if (f >= 10 && f < 16) {
      glint(1, 10, "#d08c68"); glint(2, 9, "#d08c68"); glint(20, 9, "#d08c68"); glint(10, 2, "#d08c68"); glint(11, 2, "#d08c68");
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
return eye_patch_medical_8bit;
},
function(){
const counting_fingers_8bit = (() => {
  // 指折り数える手　12fps・48コマ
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
    const s = f / 4.8, step = Math.floor(s);
    const bend = i => Math.min(1, Math.max(0, s - i)) - Math.min(1, Math.max(0, s - 5 - i));
    // 手首と青い袖
    rect(8, 16, 7, 2, "#eaa078");
    rect(7, 18, 9, 2, "#3670cc");
    rect(7, 18, 9, 1, "#f4f6fb");
    // 手のひら
    rect(7, 11, 11, 4, "#fac49a");
    rect(8, 15, 9, 2, "#fac49a");
    rect(16, 13, 2, 2, "#eaa078");
    // 四本の指（人差し指から）
    const F = [[7, 3], [10, 2], [13, 3], [16, 5]];
    F.forEach(([x, top], j) => {
      const b = bend(j + 1);
      const y = Math.round(top + (10 - top) * Math.min(1, b));
      rect(x, y, 2, 12 - y, "#fac49a");
      if (b < 0.5) { put(x, y, "#ffe0c0"); put(x + 1, y, "#ffd8cc"); }
      else { rect(x, 10, 2, 2, "#ffe0c0"); rect(x, 12, 2, 1, "#cc7c60"); }
      if (j < 3 && b < 0.5) rect(x + 2, Math.max(y + 2, F[j + 1][1] + 2), 1, Math.max(0, 11 - Math.max(y + 2, F[j + 1][1] + 2)), "#a45a48");
    });
    // 親指
    const b0 = bend(0);
    const tx = Math.round(3 + 8 * b0), ty = Math.round(8 + 5 * b0);
    line(8, 15, tx + 1, ty + 1, "#eaa078");
    line(7, 14, tx, ty + 1, "#eaa078");
    line(9, 15, tx + 1, ty + 2, "#eaa078");
    rect(tx, ty, 2, 2, "#ffd8cc");
    if (b0 > 0.5) { rect(tx - 3, ty + 2, 4, 1, "#cc7c60"); }
    // 折った指先の光
    for (let i = 0; i < 5; i++) {
      if (bend(i) < 0.6) continue;
      const [x, y] = i ? [F[i - 1][0], 8] : [tx + 1, ty - 2];
      const big = step === i + 1 || (f + i * 3) % 12 < 6;
      star(x, y, big ? 1 : 0, "#f8c530", "#fff6a8");
    }
    if (f >= 26 && f < 34) { star(3, 4, 1, "#f8c530", "#ffffff"); star(19, 16, f > 29 ? 1 : 0, "#f8c530", "#ffffff"); }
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
return counting_fingers_8bit;
},
function(){
const rodeo_machine_8bit = (() => {
  // ロデオマシン　12fps・48コマ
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
    const a = 0.3 * Math.sin(ph * 2), lift = Math.cos(ph * 4) > 0.5 ? 1 : 0;
    const dy = x => Math.round((x - 10.5) * a * 0.75) + lift;
    function slant(x0, y, w, h, c) { for (let x = x0; x < x0 + w; x++) rect(x, y + dy(x), 1, h, c); }
    // 柔らかいマット
    ell(10.5, 18, 9, 2, "#3670cc");
    ell(10.5, 17.5, 7.5, 1.2, "#8cccff");
    // 柱
    rect(9, 13 + lift, 3, 5 - lift, "#979cae");
    rect(9, 15, 3, 1, "#5c6076");
    // 尾
    const tw = Math.round(1.4 * Math.sin(ph * 4));
    put(3, 9 + dy(3), "#874a27");
    line(2, 10 + dy(3), 2, 12 + dy(3) + tw, "#874a27");
    rect(2, 12 + dy(3) + tw, 2, 2, "#2c2438");
    // 胴体
    slant(4, 8, 11, 6, "#874a27");
    slant(5, 7, 9, 1, "#ad6c34");
    slant(6, 12, 3, 2, "#f4ecd8");
    // 頭と角
    const hy = dy(16);
    rect(14, 7 + hy, 5, 6, "#874a27");
    rect(16, 11 + hy, 4, 3, "#e6c592");
    put(17, 12 + hy, "#60301f"); put(19, 12 + hy, "#60301f");
    put(16, 9 + hy, K); put(18, 9 + hy, K);
    put(13, 7 + hy, "#f48ca4");
    line(15, 6 + hy, 15, 4 + hy, "#fff4d8"); put(14, 3 + hy, "#fff4d8");
    line(18, 6 + hy, 18, 4 + hy, "#fff4d8"); put(19, 3 + hy, "#fff4d8");
    // 鞍と握り手
    slant(7, 6, 6, 3, "#d02432");
    slant(7, 9, 6, 1, "#f8d24c");
    put(7, 5 + dy(7), "#ec3d3c"); put(12, 5 + dy(12), "#ec3d3c");
    rect(11, 3 + dy(11), 1, 3, "#e8b466");
    rect(10, 3 + dy(11), 3, 1, "#cf8f44");
    // 揺れの線
    if (Math.abs(a) > 0.2) {
      const x = a > 0 ? 2 : 19, y = a > 0 ? 3 : 15;
      glint(x, y, "#80859a"); glint(x + (a > 0 ? 1 : -1), y - 1, "#80859a"); glint(x + (a > 0 ? 2 : -2), y + 1, "#80859a");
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
return rodeo_machine_8bit;
},
function(){
const bottle_warmer_8bit = (() => {
  // 哺乳瓶ウォーマー　12fps・48コマ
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
    const ready = f >= 24;
    const jig = Math.sin(ph * 2) > 0.7 ? 1 : 0;
    // 哺乳瓶
    rect(10 + jig, 2, 2, 2, "#eaa838");
    rect(9 + jig, 3, 4, 1, "#f8c868");
    rect(8 + jig, 4, 6, 2, "#f48ca4");
    rect(8 + jig, 6, 6, 5, "#e8f8ff");
    rect(8 + jig, 8, 6, 3, "#faf0d4");
    put(12 + jig, 7, "#3670cc"); put(13 + jig, 7, "#3670cc"); put(13 + jig, 9, "#3670cc");
    put(9 + jig, 6, "#ffffff"); put(9 + jig, 7, "#ffffff");
    // 淡い黄色の器
    rect(5, 11, 12, 8, "#fdeea4");
    rect(5, 11, 2, 8, "#fffbd8");
    rect(15, 11, 2, 8, "#d8b85c");
    rect(6, 10, 2, 1, "#fffbd8"); rect(14, 10, 2, 1, "#d8b85c");
    rect(8, 11, 6, 1, "#b89444");
    rect(5, 18, 12, 1, "#d8b85c");
    // 取っ手と脚
    rect(3, 13, 2, 3, "#f2d97c");
    rect(17, 13, 2, 3, "#d8b85c");
    rect(6, 19, 2, 1, "#5c526a"); rect(14, 19, 2, 1, "#5c526a");
    // 丸い灯
    rect(9, 13, 4, 4, "#979cae");
    rect(10, 12, 2, 6, "#979cae");
    rect(8, 14, 6, 2, "#979cae");
    rect(9, 13, 4, 4, ready ? "#2f9444" : "#ee7a22");
    rect(10, 14, 2, 2, ready ? "#a4e270" : "#ffd88a");
    put(9, 13, "#ffffff");
    // 湯気
    for (const [sx, p] of [[3, 0], [5, 9], [16, 4], [18, 13]]) {
      const t = (f + p) % 16;
      const y = 10 - Math.floor(t / 2);
      const x = sx + (t % 8 < 4 ? 0 : 1);
      glint(x, y, "#6fa9cc"); glint(x + (t % 8 < 4 ? 1 : -1), y - 1, "#96cce6");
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
return bottle_warmer_8bit;
},
function(){
const ayran_8bit = (() => {
  // 塩味ヨーグルト飲料アイラン　12fps・48コマ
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
    // 取っ手
    line(15, 10, 18, 10, "#e89048");
    line(18, 10, 19, 12, "#c4662c");
    line(19, 12, 17, 15, "#c4662c");
    line(17, 15, 15, 16, "#92411f");
    // 銅の杯
    rect(4, 9, 12, 9, "#c4662c");
    rect(5, 9, 2, 9, "#ffc488");
    rect(14, 9, 2, 9, "#92411f");
    rect(7, 18, 6, 1, "#92411f");
    rect(6, 19, 8, 1, "#c4662c");
    // 打ち出し模様
    rect(4, 11, 12, 1, "#e89048");
    rect(4, 17, 12, 1, "#e89048");
    for (let k = 0; k < 6; k++) {
      const x = 5 + k * 2, y = 13 + (k % 2) * 2;
      put(x, y, Math.abs(x - 2 - (f % 24)) < 3 ? "#ffffff" : "#ffc488");
      put(x, y + 1, "#5e2418");
    }
    // 真っ白な泡
    const s = Math.round(Math.sin(ph * 2) * 0.7);
    ell(9.5, 8.5, 6.5, 2, "#eef2f8");
    ell(6.5, 7 - s, 2.8, 2.6, "#ffffff");
    ell(10, 5 + s, 3.4, 3, "#ffffff");
    ell(13.5, 7, 2.6, 2.4, "#ffffff");
    // あふれる泡
    const d = Math.round(1.6 + 1.6 * Math.sin(ph));
    rect(3, 9, 3, 3 + d, "#ffffff");
    put(4, 12 + d, "#eef2f8");
    rect(12, 9, 2, 3 - (d >> 1), "#eef2f8");
    // ぷくぷく泡
    for (const [x, y, p] of [[6, 7, 0], [10, 5, 9], [13, 7, 17], [9, 8, 33]]) {
      const t = (f + p) % 24;
      if (t < 9) put(x, y, "#b4bcd2");
      if (t >= 4 && t < 9) { put(x + 1, y, "#d4dbea"); put(x, y - 1, "#d4dbea"); }
    }
    // 青い葉
    const w = Math.round(Math.sin(ph));
    line(12, 4, 15, 2, "#2a9664"); line(13, 4, 17 + w, 3, "#4cbc78"); line(13, 5, 17, 5 + w, "#2a9664");
    put(16, 2, "#98e4a4"); put(15, 4, "#98e4a4"); put(10, 2, "#4cbc78"); put(10 + w, 2, "#4cbc78");
    // 水滴
    glint(17, 17 + Math.floor((f % 24) / 8), "#96cce6");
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
return ayran_8bit;
},
function(){
const shell_necklace_8bit = (() => {
  // 貝殻の首飾り　12fps・48コマ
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
    const sway = Math.sin(ph * 2);
    const sx = Math.abs(sway) > 0.7 ? Math.sign(sway) : 0;
    // 紐
    const path = [[3, 3], [3, 7], [4, 11], [6, 14], [10, 16], [11, 16], [15, 14], [17, 11], [18, 7], [18, 3]];
    for (let k = 1; k < path.length; k++) line(path[k - 1][0], path[k - 1][1], path[k][0], path[k][1], "#cca06c");
    // 留め具と青い玉
    for (const x of [2, 17]) rect(x, 2, 2, 2, "#f8d24c");
    for (const [x, y] of [[2, 6], [18, 6], [4, 11], [16, 11]]) {
      rect(x, y, 2, 2, "#3670cc"); put(x, y, "#9ad4ff");
    }
    // 白と桃色の貝（交互にかちかち揺れる）
    const clack = Math.sin(ph * 4) > 0 ? 1 : 0;
    const W = { a: "#ffffff", b: "#f0e4d6", c: "#d8c6b8" };
    const P = { a: "#ffced2", b: "#f8acb8", c: "#e2849c" };
    const shell = [".aa.", "abba", "acca"];
    art(2, 8 + clack, shell, W);
    art(16, 8 + 1 - clack, shell, W);
    art(4 + sx, 13 + 1 - clack, shell, P);
    art(14 + sx, 13 + clack, shell, P);
    art(8 + sx, 14, [
      "..aa..",
      ".abba.",
      "acbbca",
      "abcbcb",
      ".a.aa.",
    ], P);
    // かちかちの火花
    if (f % 12 < 3) {
      const x = f % 24 < 12 ? 6 : 15;
      glint(x, 18, "#f8c530"); glint(x + (x < 10 ? -1 : 1), 19, "#f8c530");
    }
    // 巡る艶
    const i = Math.floor(f / 6) % 7;
    const [gx, gy] = [[3, 9], [5, 14], [9, 16], [11, 15], [15, 14], [17, 9], [10, 18]][i];
    star(gx, gy, f % 6 > 1 && f % 6 < 4 ? 1 : 0, "#f8c530", "#ffffff");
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
return shell_necklace_8bit;
},
function(){
const roll_paper_dispenser_8bit = (() => {
  // ロール模造紙と紙切り台　12fps・48コマ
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
    // 木の台の側板
    rect(2, 5, 2, 13, "#cf8f44");
    rect(18, 5, 2, 13, "#a9672e");
    // 太い白紙の巻き
    rect(4, 3, 12, 7, "#f8f9fd");
    rect(4, 3, 12, 1, "#e6eaf4");
    rect(4, 8, 12, 2, "#cbd1e0");
    ell(16, 6, 1.6, 3.4, "#e6eaf4");
    rect(16, 5, 1, 3, "#ad6c34");
    put(16 + [0, 1, 0, -1][Math.floor(f / 6) % 4], 6 + [-2, 0, 2, 0][Math.floor(f / 6) % 4], "#80859a");
    put(3, 6, "#979cae"); put(18, 6, "#979cae");
    // 台
    rect(2, 17, 18, 2, "#e8b466");
    rect(2, 19, 18, 1, "#a9672e");
    // 引き出される紙
    const len = f < 30 ? Math.round(f / 30 * 5) : 0;
    rect(5, 10, 11, 2 + len, "#ffffff");
    rect(15, 10, 1, 2 + len, "#cbd1e0");
    // 刃の付いた縁
    rect(3, 11, 15, 1, "#fbd994");
    rect(4, 12, 13, 1, "#a9aebf");
    for (let x = 5; x < 17; x += 2) put(x, 13, "#75798e");
    // 切り取られた一枚
    if (f >= 30) {
      const t = f - 30, y = 13 + Math.min(Math.floor(t / 3), 1), dx = -Math.min(Math.floor(t / 4), 2);
      rect(5 + dx, y + 1, 11, 3, "#f8f9fd");
      for (let x = 0; x < 11; x += 2) put(5 + dx + x, y, "#f8f9fd");
      rect(7 + dx, y + 2, 7, 1, "#cbd1e0");
    }
    // 切れ味の光
    if (f >= 28 && f < 36) star(5 + (f - 28) * 1.5, 13, f % 2, "#f8c530", "#ffffff");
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
return roll_paper_dispenser_8bit;
},
function(){
const squash_ball_racket_8bit = (() => {
  // スカッシュ　12fps・48コマ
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
    // 白い壁と赤線
    poly([[12, 2], [20, 3.5], [20, 17], [12, 15]], "#f4f6fb");
    line(12, 10, 19, 12, "#d02432");
    line(12, 5, 19, 6, "#ec3d3c");
    rect(12, 14, 1, 2, "#b9c0d4");
    poly([[12, 15.5], [20, 17.5], [20, 20], [10, 20], [8, 17]], "#cf8f44");
    line(11, 17, 18, 19, "#a9672e");
    // しずく形の細い打具
    const t = f % 24;
    const sw = t < 3 || t > 21 ? 1 : 0;
    line(2, 19, 5, 15, "#42384f");
    line(2, 18, 4, 15, "#42384f");
    const cx = 7 + sw, cy = 11 + sw;
    ell(cx, cy, 4, 4.2, "#3670cc");
    ell(cx, cy, 2.8, 3, "#e8faff");
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if ((x + y + 8) % 2 === 0 && x * x + y * y <= 6) put(cx + x, cy + y, "#a9aebf");
    // 跳ね返り続ける小球
    const at = s => {
      if (s < 12) { const u = s / 12; return [9 + 7 * u, 8 - 1 * u - 3.5 * Math.sin(u * Math.PI)]; }
      const u = (s - 12) / 12;
      return [16 - 7 * u, 7 + u + 6 * Math.sin(u * Math.PI)];
    };
    for (const [d, c] of [[4, "#babfcc"], [2, "#80859a"]]) { const p = at((t - d + 24) % 24); glint(p[0], p[1], c); }
    const b = at(t);
    const bx = Math.round(b[0]), by = Math.round(b[1]);
    rect(bx - 1, by - 1, 3, 3, "#1b1426");
    put(bx, by, "#ffe25a");
    // 当たった瞬間
    if (t >= 11 && t <= 14) {
      for (const [dx, dy] of [[-2, -2], [2, -2], [2, 2], [-2, 2], [3, 0], [0, -3]]) glint(16 + dx, 7 + dy, t < 13 ? "#f8c530" : "#ee7a22");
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
return squash_ball_racket_8bit;
},
function(){
const cement_bags_8bit = (() => {
  // セメント袋　12fps・48コマ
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
    function bag(x, y, w) {
      rect(x, y, w, 5, "#bca484");
      rect(x, y, w, 1, "#ecdcbc");
      rect(x, y + 4, w, 1, "#7a6450");
      rect(x + 2, y + 2, w - 4, 2, "#979cae");
    }
    // 三つ積んだ紙袋
    bag(2, 15, 8);
    bag(10, 15, 7);
    line(9, 15, 9, 19, "#5e4a3a");
    bag(4, 10, 10);
    // こぼれる角と粉
    put(13, 10, "#5c526a"); put(14, 11, "#979cae");
    line(14, 11, 16, 17, "#979cae");
    ell(17, 19, 2.8, 1.6, "#babfcc");
    rect(16, 17, 3, 1, "#dde0e8");
    put(14 + Math.floor((f % 8) / 4), 11 + (f % 8) * 0.7, "#dde0e8");
    // 山をすくう移植ごて
    const s = Math.max(0, Math.sin(ph * 2)), lift = Math.round(s * 5);
    const tx = 17, ty = 15 - lift;
    line(tx, ty - 1, tx + 1, ty - 3, "#a9aebf");
    line(tx + 1, ty - 4, tx + 2, ty - 6, "#cf8f44");
    put(tx + 2, ty - 6, "#d02432");
    rect(tx - 2, ty, 4, 2, "#96a4bc");
    rect(tx - 1, ty + 2, 2, 1, "#96a4bc");
    put(tx - 2, ty, "#eef4ff");
    if (s > 0.25) {
      rect(tx - 2, ty - 1, 3, 1, "#dde0e8");
      glint(tx - 2 + (f % 3), ty + 3 + (f % 4), "#979cae");
    }
    // 舞う粉
    for (const [cx, cy, p] of [[5, 7, 0], [15, 5, 16], [9, 4, 32]]) {
      const t = ((f + p) % 48) / 48;
      if (t < 0.6) {
        const r = Math.round(1 + t * 4), y = cy - Math.round(t * 3);
        glint(cx - r, y, "#75798e"); glint(cx + r, y + 1, "#979cae"); glint(cx, y - r, "#979cae");
        if (t < 0.3) glint(cx, y, "#75798e");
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
return cement_bags_8bit;
}
]);
