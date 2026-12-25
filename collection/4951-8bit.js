window.pixelBatch("4951-8bit",[
function(){
const wooden_phone_toy_8bit = (() => {
  // 木のおもちゃ電話　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");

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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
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
  }

  function scene(f, ph) {
    const hop = Math.round(2 * Math.max(0, Math.sin(ph * 2 - 0.6)));
    const sy = Math.round(Math.sin(ph * 2));
    // 引きひもと玉
    line(17, 13, 19, 13 + sy, "#e8b466");
    line(19, 13 + sy, 19, 16, "#e8b466");
    rect(18, 17, 2, 2, "#ffe25a");
    // 木の本体
    poly([[5.5, 6], [16, 6], [18, 17], [3, 17]], "#cf8f44");
    rect(6, 6, 10, 1, "#fbd994");
    rect(4, 16, 14, 1, "#874a27");
    // 大きな回し盤
    ell(10.5, 13, 3.8, 3.4, "#ec3d3c");
    ell(10.5, 13, 2.6, 2.3, "#ffffff");
    const cols = ["#3670cc", "#f8c530", "#2f9444", "#ee7a22", "#86389a", "#d02432"];
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + Math.sin(ph) * 0.9;
      put(10.5 + 2.3 * Math.cos(a), 13 + 2.1 * Math.sin(a), cols[k]);
    }
    rect(10, 13, 2, 1, "#dca628");
    // くるくる動く目玉
    const look = [[1, 0], [1, 1], [0, 1], [0, 0]];
    for (const [ex, off] of [[6, 0], [12, 1]]) {
      rect(ex + 1, 7, 2, 4, "#ffffff");
      rect(ex, 8, 4, 2, "#ffffff");
      const p = look[(Math.floor(f / 3) + off) % 4];
      rect(ex + 1 + p[0] - (p[0] ? 0 : 1), 8 + p[1] - (p[1] ? 0 : 1), 2, 2, K);
    }
    // 弾む受話器
    art(5, 3 - Math.min(1, hop), [
      "..dccccccd..",
      ".ccbbbbbbcc.",
      "ccc......ccc"
    ], { b: "#27479c", c: "#3670cc", d: "#9ad4ff" });
    // 車輪
    for (const wx of [5, 16]) {
      ell(wx, 17, 2.3, 2.3, "#d02432");
      rect(wx - 1, 16, 3, 3, "#ffe25a");
      const a = Math.floor(f / 3) % 4;
      put(wx + [1, 0, -1, 0][a], 17 + [0, 1, 0, -1][a], "#874a27");
      put(wx, 17, "#ffffff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return wooden_phone_toy_8bit;
},
function(){
const parade_open_car_8bit = (() => {
  // パレードのオープンカー　12fps・48コマ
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
    const b = Math.round(Math.sin(ph * 2) * 0.8) > 0 ? 1 : 0;
    const wave = Math.round(1.4 * Math.sin(ph * 3));
    // 後席で手を振る人
    rect(6, 9 + b, 4, 4, "#f48ca4");
    art(5, 4 + b, [
      ".hhhh.",
      "hhhhhs",
      "hhssss",
      "hsssks",
      ".sssr."
    ], { h: "#874a27", s: "#ffc99c", k: K, r: "#d02432" });
    line(10, 10 + b, 11, 9 + b, "#f48ca4");
    line(11, 9 + b, 12 + wave, 6 + b, "#ffc99c");
    rect(11 + wave, 4 + b, 2, 2, "#ffc99c");
    // 運転手と風よけ
    art(12, 9 + b, [
      "nnnn",
      "sskn",
      "sss."
    ], { n: "#27479c", s: "#ffc99c", k: K });
    line(16, 12 + b, 17, 8 + b, "#9ad4ff");
    // 白い車体と帯
    poly([[2, 12 + b], [17, 12 + b], [20, 14 + b], [20, 17 + b], [2, 17 + b]], "#f4f6fb");
    rect(2, 16 + b, 18, 1, "#f8c530");
    for (let x = 3; x < 17; x++) put(x, 14 + b + ([0, 1, 1, 0][(x - 3) % 4]), ((x - 3) >> 2) % 2 ? "#d02432" : "#f48ca4");
    // 花飾り
    const fl = ["#ec3d3c", "#ffe25a", "#b25cbc", "#ff7a9c"];
    [3, 8, 13, 17].forEach((x, i) => {
      rect(x, 11 + b, 2, 2, fl[i]);
      put(x + 2, 12 + b, "#58bb4c");
    });
    // 車輪
    for (const wx of [5.5, 15.5]) {
      ell(wx, 17.5, 2.5, 2.1, "#42384f");
      rect(wx - 0.5, 17, 2, 2, "#f4f6fb");
      const a = Math.floor(f / 4) % 4;
      put(wx - 0.5 + [0, 1, 1, 0][a], 17 + [0, 0, 1, 1][a], "#80859a");
    }
    // 紙吹雪
    const cols = ["#ff7a64", "#f8c530", "#4f9eea", "#58bb4c", "#e098e0", "#ff9c32"];
    for (let k = 0; k < 6; k++) {
      const y = 1 + ((k * 3 + Math.floor(f / 4)) % 12);
      const x = [2, 18, 14, 3, 20, 16][k] + ((Math.floor(f / 6) + k) % 2 ? 1 : 0);
      if (y < 9) glint(x, y, cols[k]);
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
return parade_open_car_8bit;
},
function(){
const barber_shop_bldg_8bit = (() => {
  // 町の理髪店　12fps・48コマ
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
    // 水色の外壁
    rect(4, 6, 16, 12, "#6cb4e8");
    rect(19, 6, 1, 12, "#4f8cc8");
    // 屋根
    rect(5, 2, 13, 1, "#3e56a8");
    rect(4, 3, 15, 2, "#27479c");
    rect(3, 5, 17, 1, "#dce2ee");
    // 鋏の看板
    ell(11.5, 5.5, 4, 3.6, "#ffffff");
    const shut = Math.sin(ph * 2) > 0 ? 0 : 1;
    art(9, 3, shut ? [
      ".g..g.",
      ".g..g.",
      "..gg..",
      ".rggr.",
      "rr..rr"
    ] : [
      "g....g",
      ".g..g.",
      "..gg..",
      ".rggr.",
      "rr..rr"
    ], { g: "#42384f", r: "#d02432" });
    if (f % 24 < 8) star(10 + Math.floor((f % 24) / 2), 3, 1, "#ffe25a", "#ffffff");
    // 大きなガラスと散髪椅子
    rect(5, 9, 8, 8, "#874a27");
    rect(6, 10, 6, 6, "#c8ecf8");
    put(6, 10, "#ffffff"); put(7, 10, "#ffffff"); put(6, 11, "#ffffff");
    rect(10, 10, 1, 4, "#d02432");
    rect(8, 13, 3, 1, "#ec3d3c");
    put(9, 14, "#75798e");
    rect(8, 15, 3, 1, "#42384f");
    // 入口の扉
    rect(14, 11, 5, 7, "#cf8f44");
    rect(15, 12, 3, 3, "#96cce6");
    put(15, 16, "#f8d24c");
    // 庇
    for (let x = 13; x <= 19; x++) {
      rect(x, 9, 1, 2, x % 2 ? "#ec3d3c" : "#ffffff");
    }
    // 扉の鈴
    const sw = Math.round(Math.sin(ph * 4));
    rect(16 + sw, 11, 2, 2, "#f8c530");
    put(16 + sw * 2, 13, "#7a4c10");
    if (f % 12 < 6) { glint(20, 11, "#ffe25a"); glint(20, 13, "#ffe25a"); }
    // 回転灯
    for (let y = 9; y < 17; y++) {
      for (let x = 2; x < 4; x++) put(x, y, ["#ec3d3c", "#ffffff", "#3670cc", "#ffffff"][Math.floor(((y + x - Math.floor(f / 3) + 160) % 8) / 2)]);
    }
    rect(2, 8, 2, 1, "#80859a");
    rect(2, 17, 2, 1, "#80859a");
    // 段と鉢植え
    rect(3, 18, 17, 2, "#a9aebf");
    rect(18, 16, 2, 2, "#2f9444");
    rect(18, 18, 2, 1, "#b0603c");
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
return barber_shop_bldg_8bit;
},
function(){
const skunk_cabbage_8bit = (() => {
  // 水芭蕉　12fps・48コマ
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
    const s = Math.round(Math.sin(ph));
    // 浅い水面
    ell(10.5, 16.5, 9, 3.2, "#3a8cbc");
    ell(10.5, 17.5, 7, 2, "#27689a");
    // 大きな緑葉
    poly([[9, 17], [3, 14], [2.5, 8], [3 + s, 3], [7, 8]], "#2f9444");
    line(3 + s, 4, 7, 15, "#a4e270");
    poly([[12, 17], [13, 9], [18 + s, 2], [19.5, 9], [17, 15]], "#2f9444");
    line(18 + s, 3, 14, 15, "#a4e270");
    poly([[9, 15], [8 - s, 3], [13, 10], [12, 15]], "#1f6b38");
    // 白い仏炎苞と黄色い穂
    art(5 + s, 6, [
      "..w...",
      "..ww..",
      ".wwwv.",
      "wwyywv",
      "wwyowv",
      "wwyywv",
      "wwoywv",
      "wwyyvv",
      ".wwwv.",
      "..lv.."
    ], { w: "#ffffff", v: "#c4cade", y: "#f8d030", o: "#d99a1c", l: "#58bb4c" });
    art(13 - s, 9, [
      "..w..",
      ".wwv.",
      "wwywv",
      "wwowv",
      "wwywv",
      ".wwv.",
      "..l.."
    ], { w: "#ffffff", v: "#c4cade", y: "#f8d030", o: "#d99a1c", l: "#58bb4c" });
    // 映りと波紋
    const off = Math.round(Math.sin(ph * 2));
    rect(6 + off, 17, 4, 1, "#dce2ee");
    rect(13 - off, 18, 3, 1, "#bee6f6");
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, r = 3 + 6 * t;
      put(10.5 - r, 16 + 2 * t, "#e8faff");
      put(10.5 + r, 16 + 2 * t, "#e8faff");
    }
    if (f % 24 < 10) star(18, 17, f % 24 < 3 || f % 24 > 6 ? 0 : 1, "#bee6f6", "#ffffff");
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
return skunk_cabbage_8bit;
},
function(){
const ceviche_8bit = (() => {
  // セビーチェ　12fps・48コマ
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
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : f >= 24 && f < 40 ? Math.sin((f - 24) / 16 * Math.PI) : 0;
    const d = sq > 0.55 ? 1 : 0;
    // 足付きのガラス器
    poly([[2, 11], [19.5, 11], [17, 14.5], [14, 16], [8, 16], [4.5, 14.5]], "#9ad4ff");
    rect(5, 14, 12, 1, "#d9e8b0");
    rect(10, 16, 2, 3, "#6cb4e8");
    rect(7, 19, 8, 1, "#9ad4ff");
    put(4, 12, "#ffffff"); put(5, 13, "#ffffff");
    // 白身魚の角切り・紫玉ねぎ・赤唐辛子
    ell(10.5, 11, 7.5, 2, "#c4e444");
    for (const [x, y] of [[4, 9], [7, 7], [11, 8], [14, 9], [9, 10]]) {
      rect(x, y, 3, 2, "#fffdf0");
      rect(x, y + 2, 3, 1, "#d6b890");
    }
    for (const [x, y] of [[3, 10], [8, 6], [12, 11]]) {
      put(x, y, "#86389a"); put(x + 1, y - 1, "#b25cbc"); put(x + 2, y - 1, "#b25cbc"); put(x + 3, y, "#86389a");
    }
    for (const [x, y] of [[7, 10], [13, 8], [17, 10]]) put(x, y, "#ec3d3c");
    for (const [x, y] of [[11, 10], [6, 11], [16, 11]]) put(x, y, "#2f9444");
    // 器の手前の縁
    rect(3, 12, 16, 1, "#e8faff");
    // しぼられる柑橘
    art(12, 2 + d, [
      ".gggggg.",
      "gyywyywg",
      "gyywywyg",
      ".gywwyg.",
      "..gggg.."
    ], { g: "#58bb4c", y: "#e4f46a", w: "#fcffd8" });
    // 滴と跳ね
    for (const st of [6, 30]) {
      const t = (f - st + 48) % 48;
      if (t < 6) { glint(15, 8 + d + Math.floor(t / 2), "#c4e444"); }
      else if (t < 12) {
        const k = Math.floor((t - 6) / 2);
        glint(13 - k, 7 - k + (k > 1 ? 1 : 0), "#9cc428");
        glint(18 + (k > 1 ? 1 : k), 8 - k, "#9cc428");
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
return ceviche_8bit;
},
function(){
const sunekosuri_8bit = (() => {
  // すねこすり　12fps・48コマ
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
    const rub = Math.sin(ph * 2);
    const x = Math.round(1.6 * rub), lean = Math.round(rub);
    const tw = Math.round(1.4 * Math.sin(ph * 4));
    // 弾む尾
    ell(16 + x - lean, 11 - tw, 2.6, 3, "#d0a064");
    line(15 + x, 16, 17 + x - lean, 13 - tw, "#d0a064");
    ell(16.5 + x - lean, 9 - tw, 2, 2, "#f8e2b0");
    // 耳
    poly([[3 + x, 11], [4 + x + lean, 3], [9 + x, 7]], "#d0a064");
    poly([[11 + x, 7], [16 + x + lean, 3], [17 + x, 11]], "#d0a064");
    put(5 + x + lean, 6, "#f48ca4"); put(5 + x, 7, "#f48ca4");
    put(14 + x + lean, 6, "#f48ca4"); put(14 + x, 7, "#f48ca4");
    // 丸くふわふわな体
    ell(10 + x, 13, 7.4, 6.3, "#e8c488");
    for (const [dx, dy] of [[-8, 11], [-8, 15], [8, 14], [-6, 18]]) put(10 + x + dx, dy, "#d0a064");
    for (const [dx, dy] of [[-2, 7], [0, 8], [2, 7]]) put(10 + x + dx + lean, dy, "#b07c4a");
    // 顔
    const fx = 10 + x + lean;
    const blink = f % 24 > 8 && f % 24 < 16;
    for (const s of [-1, 1]) {
      const ex = fx + (s < 0 ? -4 : 3);
      if (blink) rect(ex, 12, 2, 1, K);
      else { rect(ex, 11, 2, 2, K); put(ex, 11, "#ffffff"); }
      put(fx + s * 5, 13, "#f48ca4");
    }
    rect(fx - 2, 13, 5, 3, "#fff0d0");
    put(fx, 13, K); put(fx - 1, 14, K); put(fx + 1, 14, K);
    // 前足
    for (const s of [-1, 1]) rect(10 + x - lean + s * 4 - 1, 17, 3, 3, "#fff0d0");
    // すりすりの線
    if (Math.abs(rub) > 0.6) {
      const sx = rub > 0 ? 1 : 20;
      for (const y of [13, 16]) { glint(sx, y, "#b07c4a"); glint(sx + (rub > 0 ? 1 : -1), y, "#b07c4a"); }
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
return sunekosuri_8bit;
},
function(){
const jikatabi_8bit = (() => {
  // 地下足袋　12fps・48コマ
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
    const up1 = Math.round(2 * Math.max(0, Math.sin(ph * 2)));
    const up2 = Math.round(2 * Math.max(0, -Math.sin(ph * 2)));
    const rows = [
      "ddddd..",
      "ccccc..",
      "ssccc..",
      "cclcc..",
      "sslcc..",
      "cclcc..",
      "sslcc..",
      "cclccc.",
      "cllcccc",
      "clccCcc",
      "cccsCcc",
      "KKKK.KK",
      "kkkk.kk"
    ];
    const pal = { d: "#7894d0", c: "#344a90", C: "#1a2350", l: "#4a66ae", s: "#f4f6fb", K: "#5c526a", k: "#2c2438" };
    art(2, 6 - up1, rows, pal);
    // 右足は左右反転
    art(13, 6 - up2, rows.map(r => r.split("").reverse().join("")), pal);
    // 土煙
    for (const [st, x, s] of [[24, 2, 1], [0, 19, -1]]) {
      const t = (f - st + 48) % 48;
      if (t < 12) {
        const rise = Math.floor(t / 3);
        glint(x, 19 - rise, "#d2a878");
        glint(x + s * 2, 20 - Math.floor(t / 4), "#cca06c");
        if (t < 8) { glint(x + s, 19 - rise, "#e6c592"); glint(x, 18 - rise, "#e6c592"); }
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
return jikatabi_8bit;
},
function(){
const tenrec_8bit = (() => {
  // しましまテンレック　12fps・48コマ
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
    const nose = Math.round(1.4 * Math.max(0, Math.sin(ph * 2)));
    const vib = f % 24 < 14 ? (f % 2 ? 1 : 0) : 0;
    // 背と首の針（首は震える）
    for (const [x, y, c] of [[2, 9, "#f8c530"], [5, 7, "#4a3c58"], [8, 6, "#f8c530"]]) line(x + 2, y + 2, x, y, c);
    for (const [x0, x1, y1, c] of [[10, 9, 4, "#ffe25a"], [12, 13, 3, "#f8c530"], [13, 17, 5, "#ffe25a"]]) line(x0, 9, x1 + (f % 2 ? vib : 0), y1, c);
    // 胴
    ell(8.5, 13, 6.4, 4.4, "#332840");
    // 黄の縞
    line(3, 12, 7, 9, "#f8c530"); line(7, 9, 11, 9, "#f8c530");
    line(3, 15, 7, 12, "#ffe25a"); line(7, 12, 11, 13, "#ffe25a");
    // 頭と尖った鼻
    poly([[11, 9], [15, 10], [19, 14 + nose], [19, 16 + nose], [11, 17]], "#e8c488");
    line(11, 9, 15, 10, "#332840"); line(15, 10, 18, 13 + nose, "#f8c530");
    rect(12, 10, 2, 2, "#d0a064");
    if (f >= 40 && f < 43) rect(14, 13, 2, 1, K);
    else { rect(14, 12, 2, 2, K); put(14, 12, "#ffffff"); }
    rect(18, 15 + nose, 2, 2, "#f48ca4");
    // 足
    for (const x of [4, 11]) { rect(x, 17, 2, 2, "#d0a064"); rect(x, 19, 3, 1, "#e8c488"); }
    // 音の線
    if (f % 24 < 14) {
      const r = f % 8 < 4 ? 0 : 1;
      glint(17 + r, 4 - r, "#d99a1c"); glint(18 + r, 3 - r, "#d99a1c");
      glint(7 - r, 3 - r, "#d99a1c"); glint(6 - r, 2, "#d99a1c");
    }
    // 鼻先で探る
    if (nose >= 1) { glint(20, 19, "#a87a50"); glint(17, 20, "#cca06c"); }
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
return tenrec_8bit;
},
function(){
const injera_platter_8bit = (() => {
  // インジェラの大皿料理　12fps・48コマ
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
    // 皿と薄焼き
    ell(10.5, 14, 9, 5.6, "#874a27");
    ell(10.5, 13.5, 8.4, 4.8, "#c2ac92");
    for (const [x, y] of [[4, 12], [7, 17], [15, 16], [18, 13], [11, 17], [6, 10], [14, 10]]) put(x, y, "#8a705c");
    // 円く盛った煮込み
    function stew(x, y, c, h) { rect(x, y + 1, 3, 2, c); put(x + 1, y, c); put(x + 1, y + 1, h); }
    stew(8, 9, "#d02432", "#ff7a64");
    stew(3, 11, "#f8c530", "#fff6a8");
    stew(14, 12, "#2f9444", "#a4e270");
    stew(5, 14, "#ee7a22", "#ffc56a");
    stew(9, 12, "#f4ecd8", "#ffffff");
    stew(12, 15, "#874a27", "#d2964e");
    stew(8, 15, "#86389a", "#e098e0");
    // ちぎった薄焼きで具を包んで持ち上げる
    const up = Math.round(4 * Math.max(0, Math.sin(ph - 0.3)));
    art(12, 7 - up, [
      "i..i..i",
      "iirrrii",
      "iroggri",
      "DiiiiiD",
      ".DiiiD."
    ], { i: "#dccab0", D: "#a89078", r: "#d02432", o: "#ff9c32", g: "#58bb4c" });
    // 湯気
    for (const [sx, p] of [[4, 0], [8, 5], [11, 9]]) {
      const t = (Math.floor(f / 2) + p) % 8;
      const y = 8 - Math.floor(t * 0.8);
      glint(sx + (t % 4 < 2 ? 0 : 1), y, "#a9aebf");
      if (t < 5) glint(sx + (t % 4 < 2 ? 1 : 0), y - 1, "#a9aebf");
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
return injera_platter_8bit;
},
function(){
const welder_8bit = (() => {
  // 火花を散らす溶接工　12fps・48コマ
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
    const flash = f % 6 < 3;
    // 鋼材と継ぎ目
    rect(11, 16, 9, 2, "#a9aebf");
    rect(11, 18, 9, 1, "#5c6076");
    rect(13, 16, 3, 1, "#ff9c32");
    rect(12, 19, 2, 1, "#42384f"); rect(17, 19, 2, 1, "#42384f");
    // 脚
    rect(3, 14, 6, 3, "#27479c");
    rect(2, 16, 2, 3, "#27479c");
    rect(7, 15, 3, 4, "#1c2766");
    rect(2, 19, 3, 1, "#874a27");
    rect(7, 19, 3, 1, "#874a27");
    // 胴と革の前掛け
    poly([[3, 14], [5, 9], [9, 8], [10, 15]], "#4a78a0");
    poly([[7, 9], [10, 10], [10, 17], [6, 17], [6, 13]], "#ad6c34");
    put(9, 13, "#d2964e"); put(9, 15, "#d2964e");
    // 頭と遮光面
    rect(6, 3, 4, 2, "#874a27");
    rect(6, 5, 3, 3, "#ffc99c");
    poly([[9, 3], [12, 4], [14, 7], [13, 10], [9, 9]], "#42384f");
    rect(11, 6, 3, 2, flash ? "#a4ffe0" : "#1d7f78");
    put(9, 5, "#a9aebf");
    // 腕と溶接棒
    line(8, 11, 9, 13, "#6696bc");
    line(9, 13, 11, 13, "#6696bc");
    line(8, 12, 9, 14, "#385d84");
    rect(11, 12, 2, 2, "#e8b466");
    line(12, 14, 14, 15, "#dde0e8");
    // 青白い閃光
    const r = [3, 2, 3, 2, 3, 1][f % 6];
    for (let k = 1; k <= r; k++) {
      glint(14 - k, 15 - k, "#4f9eea"); glint(14 + k, 15 - k, "#4f9eea");
      glint(14 + k, 15, "#9ad4ff"); glint(14, 15 - k, "#9ad4ff");
    }
    glint(14, 15, "#ffffff");
    if (flash) { glint(13, 15, "#ffffff"); glint(15, 15, "#ffffff"); glint(14, 14, "#ffffff"); }
    // はじける火花
    for (let k = 0; k < 8; k++) {
      const t = (f + k * 7) % 16;
      const a = -2.2 + ((k * 5) % 8) * 0.22;
      const x = 14 + Math.cos(a) * 0.65 * t, y = 15 + Math.sin(a) * 0.75 * t + 0.045 * t * t;
      if (t > 2) glint(x, y, t < 7 ? "#ffe25a" : t < 11 ? "#ff9c32" : "#c2521a");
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
return welder_8bit;
}
]);
