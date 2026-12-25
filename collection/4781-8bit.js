window.pixelBatch("4781-8bit",[
function(){
const bodhran_8bit = (() => {
  // バウロン　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列で打った小さなドット絵
  function rows(x, y, art, map) {
    art.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, map[r[i]]); });
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    ell(11.5, 12.5, 8.5, 8.5, "#6e381c");
    part(() => ell(10.5, 11.5, 8, 8, ["#985426", "#c07434", "#dd9a52", "#f2bd74"]));
    ell(10.5, 11.5, 6, 6, "#f4e0b8");
    // 緑の組み結び模様
    rows(5, 7, [
      "....gg....",
      "...g..g...",
      "..gdggdg..",
      ".gdg..gdg.",
      "g..g.yg..g",
      "g..gy.g..g",
      ".gdg..gdg.",
      "..gdggdg..",
      "...g..g...",
      "....gg...."
    ], { g: "#2f9444", d: "#14432e", y: "#f4c23c" });
    // 両端の丸い撥が素早く往復
    const s = Math.sin(ph * 6);
    const a = -1.15 + s * 0.4;
    const ux = Math.cos(a), uy = Math.sin(a);
    part(() => {
      line(16 - ux * 5, 13 - uy * 5, 16 + ux * 5, 13 + uy * 5, "#4a2416");
      for (const k of [-5, 5]) rect(Math.round(16 + ux * k - 0.5), Math.round(13 + uy * k - 0.5), 2, 2, "#8c1c30");
    });
    part(() => {
      rect(15, 12, 3, 3, "#f4b894");
      line(17, 14, 19, 17, "#f4b894"); line(17, 15, 19, 18, "#dc9070");
      rect(18, 18, 3, 3, "#3f9a52"); put(20, 21, "#22663c"); put(21, 20, "#22663c");
    });
    if (Math.abs(s) > 0.8) {
      const c = "#e2702f";
      if (s > 0) { fx(20, 6, c); fx(21, 5, c); fx(21, 9, c); fx(22, 9, c); }
      else { fx(4, 3, c); fx(3, 2, c); fx(2, 6, c); fx(3, 6, c); }
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bodhran_8bit;
},
function(){
const wooden_snake_toy_8bit = (() => {
  // くねくね木製ヘビ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f, ph) {
    const y = [];
    for (let i = 0; i < 6; i++) y.push(12 + Math.round(Math.sin(i * 0.9 - ph * 2) * (0.5 + i * 0.5)));
    for (let i = 0; i < 6; i++) {
      const x = 6 + i * 2;
      line(x, y[i], x + 2, y[Math.min(5, i + 1)], "#b0463a");
      rect(x, y[i] - 2, 2, 5, i % 2 ? "#eeb824" : "#2f9444");
      put(x, y[i] - 2, i % 2 ? "#fff29a" : "#a4e06c");
      put(x + 1, y[i] + 2, i % 2 ? "#c88c16" : "#1f6b38");
    }
    const hy = y[5] - 1;
    part(() => {
      ell(18.5, hy, 3, 3, ["#1f6b38", "#2f9444", "#56b94c", "#a4e06c"]);
      line(17, hy + 2, 20, hy + 2, "#ffd948");
      rect(18, hy - 2, 2, 2, "#ffffff"); put(19, hy - 1, K); put(19, hy - 2, K);
    });
    const t = f % 16;
    if (t < 9) {
      fx(21, hy + 3, "#e8384c");
      if (t > 1 && t < 7) { fx(22, hy + 4, "#e8384c"); fx(20, hy + 4, "#a81c34"); }
    }
    // 尾をつまむ手
    const ty = y[0];
    part(() => {
      rect(3, ty + 1, 3, 4, "#f4b894");
      rect(4, ty - 3, 3, 2, "#ffd8b8");
      rect(4, ty + 1, 3, 2, "#f4b894");
      rect(3, ty - 2, 2, 3, "#f4b894");
      rect(3, ty + 4, 3, 21 - ty - 4, "#dc9070");
    });
    rect(3, 19, 4, 2, "#2b579c");
    if (f % 24 < 8) spark(19, 4, "#ffe36a");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return wooden_snake_toy_8bit;
},
function(){
const flying_boat_8bit = (() => {
  // 大型飛行艇　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const lift = (1 - Math.cos(ph)) / 2;
    const y = 1 - Math.round(lift * 4);
    // 尾翼と船底形の胴
    part(() => {
      poly([[3, 13 + y], [3, 9 + y], [5, 9 + y], [8, 13 + y]], "#d3dceb");
      rect(3, 9 + y, 3, 2, "#c4303c");
      poly([[3, 12 + y], [18, 11 + y], [22, 14 + y], [18, 18 + y], [9, 18 + y], [3, 14 + y]], "#d3dceb");
      line(8, 12 + y, 16, 12 + y, "#f8fbff");
      line(5, 15 + y, 21, 15 + y, "#c4303c");
      line(7, 16 + y, 19, 16 + y, "#7a86a8"); line(9, 17 + y, 18, 17 + y, "#4c5a8a");
      for (const x of [9, 12, 15]) put(x, 13 + y, "#2a4a78");
      rect(18, 12 + y, 2, 2, "#3a78b8"); put(18, 12 + y, "#8fd0f4");
    });
    // 支柱と高い翼
    line(11, 10 + y, 11, 11 + y, "#5a6288"); line(15, 10 + y, 15, 11 + y, "#5a6288");
    part(() => {
      rect(5, 8 + y, 16, 2, "#f8fbff");
      line(5, 9 + y, 20, 9 + y, "#a8b4cc");
      put(5, 8 + y, "#c4303c"); put(20, 8 + y, "#c4303c");
    });
    // 四発の回転羽根
    [7, 10, 15, 18].forEach((x, i) => {
      put(x, 7 + y, "#5a6288"); put(x, 8 + y, "#5a6288");
      if ((f + i) % 2) { fx(x, 5 + y, "#8c96b4"); fx(x, 6 + y, "#c0cadf"); }
      else { fx(x - 1, 6 + y, "#8c96b4"); fx(x, 6 + y, "#ffd23c"); fx(x + 1, 6 + y, "#8c96b4"); }
    });
    // 水面としぶき
    for (let x = 3; x <= 21; x++) {
      const top = 19 + ((x + Math.floor(f / 3)) % 4 < 2 ? 0 : 1);
      put(x, top, "#d8f4ff");
      for (let yy = top + 1; yy <= 21; yy++) put(x, yy, "#2f8fd0");
    }
    if (lift < 0.5) {
      for (let i = 0; i < 5; i++) {
        const t = ((f * 3 + i * 5) % 12) / 12;
        fx(10 - t * 7 - (i % 3), 18 - Math.round(Math.sin(t * Math.PI) * (1 + i % 3)), i % 2 ? "#ffffff" : "#63c0ee");
      }
    } else {
      for (let i = 0; i < 3; i++) fx(9 + i * 4, 18 + y + Math.floor((f + i * 4) % 6 / 2), "#63c0ee");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return flying_boat_8bit;
},
function(){
const covered_arcade_8bit = (() => {
  // 商店街のアーケード　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    // 半円の透明屋根
    for (let y = 3; y <= 13; y++) {
      for (let x = 3; x <= 21; x++) {
        const d = Math.hypot((x - 12) / 9.3, (y - 13) / 10.2);
        if (d <= 1) put(x, y, d > 0.85 ? "#8a98bc" : x + y < 17 ? "#cfeafa" : "#a8d4ee");
      }
    }
    line(12, 4, 12, 12, "#5b90c4"); line(12, 13, 6, 7, "#5b90c4"); line(12, 13, 18, 7, "#5b90c4");
    // 通りの奥と路面
    rect(9, 13, 7, 5, "#8e6470"); rect(11, 15, 3, 3, "#4a3450"); put(10, 14, "#ffd878"); put(14, 14, "#ffd878");
    poly([[9, 18], [16, 18], [19, 22], [6, 22]], "#a8a8c0");
    line(12, 18, 12, 21, "#76768f"); line(9, 20, 15, 20, "#76768f");
    // 両脇の店
    function shop(x, wall, stripe) {
      part(() => {
        rect(x, 13, 5, 9, wall);
        rect(x + 1, 18, 3, 3, "#ffd36a"); put(x + 2, 18, "#3b2a44"); put(x + 2, 20, "#3b2a44");
      });
      part(() => {
        for (let i = 0; i < 6; i++) {
          const c = i % 2 ? "#fff4e2" : stripe;
          rect(x + i - (x > 10 ? 1 : 0), 14, 1, i % 2 ? 2 : 3, c);
        }
      });
    }
    shop(3, "#ecc89c", "#d83848");
    shop(17, "#d0aab0", "#2f9a68");
    // 吊り飾り
    const cols = ["#e83c48", "#ffc028", "#30a8d8"];
    [[8, 8], [12, 6], [16, 8]].forEach((p, i) => {
      const sw = Math.round(Math.sin(ph * 2 + i * 1.6));
      line(p[0], p[1] - 2, p[0] + sw, p[1], "#3d4a74");
      part(() => {
        rect(p[0] + sw - 1, p[1] + 1, 3, 3, cols[i]);
        put(p[0] + sw - 1, p[1] + 1, "#ffffff");
        put(p[0] + sw, p[1] + 4, cols[i]);
      });
    });
    // 流れる灯り
    for (let k = 1; k < 10; k++) {
      const a = Math.PI * k / 10;
      const on = ((k - Math.floor(f / 3)) % 4 + 4) % 4 === 0;
      fx(12 - Math.cos(a) * 9, 13 - Math.sin(a) * 10, on ? "#fff6a0" : "#c89040");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return covered_arcade_8bit;
},
function(){
const gardenia_8bit = (() => {
  // クチナシの花　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const sway = Math.round(Math.sin(ph) * 0.7);
    line(10, 15, 11, 21, "#216638");
    function leaf(p, v) {
      part(() => { poly(p, "#216638"); line(v[0], v[1], v[2], v[3], "#7cc466"); });
    }
    leaf([[11, 18], [6, 13], [2, 13], [3, 18], [8, 21]], [10, 19, 4, 15]);
    leaf([[10, 19], [15, 13], [22, 11], [21, 17], [16, 21]], [12, 19, 20, 13]);
    // 橙の実
    part(() => {
      ell(18.5, 18, 2.2, 2.8, ["#cc5c10", "#f08418", "#ffac30", "#ffd870"]);
      line(19, 17, 19, 20, "#cc5c10");
    });
    // 厚みのある渦巻き花びら
    const cx = 10 + sway, cy = 10;
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - 1.3;
      part(() => {
        ell(cx + Math.cos(a) * 3.8, cy + Math.sin(a) * 3.8, 3, 3, "#ffffff");
        put(cx + Math.cos(a + 0.45) * 3.2, cy + Math.sin(a + 0.45) * 3.2, "#cfd6de");
      }, "#8c96b4");
    }
    part(() => {
      ell(cx, cy, 2.4, 2.4, "#fffde8");
      put(cx, cy, "#e0a830"); put(cx + 1, cy, "#f2dc7c"); put(cx + 1, cy - 1, "#f2dc7c"); put(cx, cy - 1, "#f2dc7c"); put(cx - 1, cy + 1, "#c4b87c");
    }, "#b9c4d4");
    // 香りの粒
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const a = t * 9 + i;
      const x = 18 + Math.cos(a) * (1 + t * 2), y = 10 - t * 7 + Math.sin(a);
      fx(x, y, "#f0b820");
      if (t < 0.6) fx(x, y - 1, "#ffe270");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gardenia_8bit;
},
function(){
const bilby_8bit = (() => {
  // ミミナガバンディクート　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列で打った小さなドット絵
  function rows(x, y, art, map) {
    art.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, map[r[i]]); });
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const hop = f < 24 ? Math.round(Math.abs(Math.sin(f * Math.PI / 12)) * 2) : 0;
    const dig = f >= 24 ? Math.floor(f / 3) % 2 : 0;
    const lean = f >= 26 && f < 46 ? 1 : 0;
    line(4, 21, 20, 21, "#c8924c");
    const map = { g: "#7f8fac", d: "#4c5a7c", l: "#e8e4ea", w: "#ffffff", k: "#2a2838", p: "#f6a6ac", n: "#e0607c" };
    // 尾と胴
    part(() => {
      rows(3, 11 - hop, [
        "w",
        "ww",
        "kw",
        "kk",
        ".kk...gggg",
        "..kgggggggggl",
        "...ggggddgggll",
        "...gggdgggdgll",
        "...ggdgggggdll",
        "....dlllll..ll"
      ], map);
    });
    part(() => rect(14 + dig, 19 - hop + dig, 3, 2 - dig, "#ffffff"));
    // 長い耳と尖った鼻の頭
    part(() => {
      rows(12, 5 - hop + lean, [
        "gg...gg",
        "gpg..gpg",
        "gpg.gpg",
        ".gpggpg",
        "..ggggg",
        ".ggggggg",
        ".gggggggg",
        ".ggggggggg",
        "..ggggllggn",
        "...gglll"
      ], map);
      const blink = f % 24 === 11 || f % 24 === 12;
      if (!blink) put(17, 11 - hop + lean, K);
      put(17, 12 - hop + lean, K);
    });
    if (f >= 26 && f < 46) {
      for (let i = 0; i < 4; i++) {
        const t = ((f * 2 + i * 4) % 12) / 12;
        fx(18 + (i % 2) * 2 + t * 2, 20 - Math.round(Math.sin(t * Math.PI) * (2 + i)), i % 2 ? "#c8924c" : "#a8743c");
      }
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bilby_8bit;
},
function(){
const hotteok_8bit = (() => {
  // 黒蜜入りホットク　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    poly([[4, 11], [21, 11], [19, 16], [6, 16]], "#cdd3e0");
    part(() => {
      ell(12, 11, 8.6, 6.8, "#de8a24");
      ell(11.5, 10.5, 6.8, 5, "#f4b23c");
      line(8, 6, 12, 5, "#ffd66c"); line(6, 8, 7, 7, "#ffd66c");
      put(17, 9, "#b86018"); put(6, 11, "#b86018"); put(15, 6, "#b86018");
    });
    // 割れ目から黒糖蜜とナッツ
    part(() => {
      poly([[7, 12], [9, 9], [11, 11], [13, 8], [15, 10], [18, 9], [16, 13], [13, 13], [11, 15], [9, 13]], "#52200c");
      line(9, 11, 10, 11, "#ae581a"); line(13, 10, 15, 11, "#ae581a");
    }, "#8a3e10");
    for (const n of [[10, 12], [14, 12], [13, 9]]) { put(n[0], n[1], "#fff0c4"); put(n[0] + 1, n[1], "#d6a05a"); }
    const t = f % 48;
    const len = t < 30 ? Math.round(t / 8) : Math.round((48 - t) / 4.5);
    // 紙の手前
    part(() => {
      poly([[2.9, 13], [7, 15], [10, 14], [13, 16], [17, 14], [22, 13], [19, 20], [17, 22], [8, 22], [6, 20]], "#ffffff");
      line(6, 17, 8, 21, "#cdd3e0"); line(18, 17, 16, 21, "#cdd3e0");
      for (const x of [9, 12, 15]) rect(x, 19, 1, 2, "#e8784c");
    });
    part(() => {
      rect(11, 13, 2, 3 + len, "#52200c");
      rect(11, 15 + len, 2, 1, "#7c3710");
    }, "#ae581a");
    put(11, 14 + len, "#ffc868");
    // 湯気
    for (const s of [[8, 0], [16, 12]]) {
      const u = (f + s[1]) % 24, y = 5 - Math.floor(u / 8);
      const x = s[0] + Math.round(Math.sin(u * 0.5));
      fx(x, y, "#b4bfdc"); fx(x + 1, y - 1, "#ffffff");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hotteok_8bit;
},
function(){
const train_conductor_8bit = (() => {
  // 列車の車掌　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const up = ease(6, 14, f) - ease(34, 42, f);
    // 脚と靴
    rect(9, 19, 3, 2, "#1c2a5c"); rect(13, 19, 3, 2, "#1c2a5c");
    rect(8, 21, 4, 1, "#2c2636"); rect(13, 21, 4, 1, "#2c2636");
    // 制服
    part(() => {
      poly([[9, 14], [16, 14], [17, 19.9], [8, 19.9]], "#2c4284");
      put(11, 14, "#ffffff"); put(13, 14, "#ffffff"); line(12, 14, 12, 16, "#c82c40");
      put(12, 17, "#ffd23c"); line(9, 19, 16, 19, "#e0a41c");
    });
    // 切符ばさみを持つ手（画面左）
    part(() => { line(9, 15, 6, 17, "#2c4284"); line(9, 16, 7, 18, "#2c4284"); });
    part(() => rect(5, 17, 2, 2, "#ffffff"));
    const snip = f % 12 < 4 ? 0 : 1;
    part(() => {
      line(4, 17, 3, 15 - snip, "#eef2ff"); line(4, 18, 3, 19 + snip, "#98a2c0");
    });
    // 懐中時計
    const sw = Math.round(Math.sin(ph * 3) * 0.8);
    line(13, 17, 15 + sw, 18, "#e0a41c");
    part(() => { rect(14 + sw, 19, 3, 3, "#ffd23c"); put(15 + sw, 20, "#fffdf0"); put(15 + sw, 19, K); });
    // 顔
    part(() => {
      ell(12, 10.5, 4.4, 3.6, "#ffd2aa");
      put(8, 9, "#5c2e1c"); put(16, 9, "#5c2e1c"); put(8, 10, "#5c2e1c"); put(16, 10, "#5c2e1c");
      const blink = f % 48 === 24 || f % 48 === 25;
      for (const x of [10, 14]) { if (!blink) put(x, 10, K); put(x, 11, K); }
      put(9, 12, "#ff9c8c"); put(15, 12, "#ff9c8c"); put(12, 13, "#a8424c");
    });
    // 帽子
    part(() => {
      rect(8, 3, 9, 2, "#2c4284"); rect(9, 5, 7, 1, "#2c4284");
      rect(8, 6, 9, 1, "#ffd23c"); put(12, 4, "#ffd23c");
      rect(8, 7, 9, 1, "#181c34");
    });
    // 敬礼する手
    const hx = Math.round(19 - up * 2), hy = Math.round(18 - up * 10);
    const ex = Math.round(18 + up * 2), ey = Math.round(16 - up * 2);
    part(() => {
      line(16, 15, ex, ey, "#2c4284"); line(ex, ey, hx, hy, "#2c4284");
      line(16, 16, ex, ey + 1, "#2c4284"); line(ex, ey + 1, hx, hy + 1, "#4462ac");
    });
    part(() => {
      rect(hx - 1, hy - 1, 2, 2, "#ffffff");
      if (up > 0.5) line(hx - 2, hy - 1, hx - 1, hy - 1, "#ffffff");
    });
    if (f >= 16 && f < 30) spark(20, 3, "#ffd23c");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return train_conductor_8bit;
},
function(){
const euglena_8bit = (() => {
  // ミドリムシ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const len = 8.4 + pulse * 0.9, wid = 4.6 - pulse * 0.6;
    const cx = 9.5, cy = 14.5, ux = 0.78, uy = -0.63;
    // 鞭毛
    let px = cx + ux * len, py = cy + uy * len;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = len + i * 0.75, v = Math.sin(t * 7 - ph * 6) * (0.6 + t * 1.6);
      const x = cx + ux * u - uy * v, y = cy + uy * u + ux * v;
      line(px, py, x, y, "#3c9a58");
      px = x; py = y;
    }
    part(() => {
      for (let y = 3; y <= 21; y++) {
        for (let x = 3; x <= 21; x++) {
          const u = (x - cx) * ux + (y - cy) * uy, v = -(x - cx) * uy + (y - cy) * ux;
          const t = u / len;
          if (Math.abs(t) > 1) continue;
          const h = wid * Math.pow(1 - t * t, 0.7) + 0.4;
          if (Math.abs(v) > h) continue;
          put(x, y, v < -h * 0.35 ? "#6cd460" : v > h * 0.45 ? "#22854a" : "#38b058");
        }
      }
    });
    for (const q of [[-5, 0], [-2, 2], [-2, -1], [2, 2]]) {
      put(cx + ux * q[0] - uy * q[1], cy + uy * q[0] + ux * q[1], "#14603a");
    }
    rect(10, 13, 2, 2, "#90d4c4"); put(11, 14, "#3a7c8c");
    const ex = Math.round(cx + ux * (len - 3.6)), ey = Math.round(cy + uy * (len - 3.6));
    rect(ex - 1, ey, 2, 2, "#f0443c"); put(ex - 1, ey, "#ff8a6c"); put(ex, ey + 1, "#8c1420");
    for (const b of [[4, 0, 6], [19, 24, 20]]) {
      const t = (f + b[1]) % 48;
      const y = b[2] - Math.floor(t / 8);
      fx(b[0], y, "#8fd4f4"); fx(b[0] + 1, y, "#3c90c8"); fx(b[0], y - 1, "#3c90c8");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return euglena_8bit;
},
function(){
const slit_lamp_8bit = (() => {
  // 細隙灯顕微鏡　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const sweep = Math.round(Math.sin(ph * 2) * 1.4);
    // 台
    rect(3, 18, 19, 2, "#cbd2e2"); rect(3, 20, 19, 2, "#545e84");
    // 顎台と額当て
    part(() => {
      rect(3, 4, 1, 14, "#d0d8e8"); rect(9, 4, 1, 14, "#d0d8e8");
      rect(3, 3, 7, 2, "#eef2fa");
      rect(4, 5, 5, 1, "#3cc0d0");
      rect(4, 14, 5, 2, "#3cc0d0"); rect(6, 16, 1, 2, "#a8b4cc");
    });
    // 光源の塔
    part(() => {
      rect(12, 13, 3, 5, "#a8b4cc");
      rect(11, 6, 3, 8, "#eef2fa");
      rect(11, 3, 4, 4, "#474e70"); put(12, 4, "#8c98c0"); put(13, 4, "#8c98c0");
      rect(11, 8, 1, 3, "#3cc0d0");
    });
    // 双眼の接眼部
    part(() => {
      rect(16, 13, 3, 5, "#d0d8e8");
      rect(14, 10, 6, 4, "#eef2fa"); line(14, 13, 19, 13, "#a8b4cc");
    });
    part(() => { line(18, 10, 20, 8, "#474e70"); line(19, 10, 21, 8, "#2c3048"); put(21, 7, "#a8ecff"); });
    part(() => { line(19, 13, 21, 11, "#474e70"); line(20, 13, 21, 12, "#2c3048"); put(21, 10, "#3c9cd0"); });
    rect(16, 15, 2, 2, "#2c3048");
    // 青白い縦の光
    const x = 6 + sweep;
    for (let y = 6; y <= 13; y++) {
      fx(x, y, y % 2 === f % 2 ? "#ffffff" : "#bff4ff");
      fx(x + 1, y, "#63d4ff");
    }
    fx(9 - f % 3, 9, "#7cdcff"); fx(10, 9, "#bff4ff");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return slit_lamp_8bit;
}
]);
