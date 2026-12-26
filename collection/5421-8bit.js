window.pixelBatch("5421-8bit",[
function(){
const bath_stool_set_8bit = (() => {
  // 銭湯の椅子と桶　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    // 腰掛け
    part(() => {
      rect(2, 14, 2, 6, "#b87030"); rect(8, 14, 2, 6, "#8a4a20"); rect(4, 16, 4, 1, "#b87030");
      rect(2, 12, 9, 3, "#dc9c4c"); rect(2, 12, 9, 1, "#f8c474");
    });
    // 手ぬぐい
    part(() => {
      rect(3, 11, 6, 2, "#ffffff"); rect(4, 13, 4, 5, "#f4f8ff"); rect(7, 13, 1, 5, "#c4d0ec");
      rect(4, 15, 4, 1, "#2a5ac8"); rect(4, 17, 4, 1, "#2a5ac8");
    });
    // 黄色い桶
    part(() => {
      for (let y = 14; y <= 19; y++) {
        const w = y > 17 ? y - 17 : 0;
        rect(9 + w, y, 11 - w * 2, 1, "#ffc828");
        rect(9 + w, y, 2, 1, "#ffe458"); rect(18 - w, y, 2, 1, "#e89c18");
      }
      rect(10, 12, 9, 1, "#fff6a8"); rect(9, 13, 11, 2, "#fff6a8");
      rect(10, 13, 9, 2, "#58b8ec"); rect(10, 17, 9, 1, "#b86c0c");
    });
    // 波紋
    const k = Math.floor((t * 4 % 1) * 4);
    put(14 - k, 14, "#e8faff"); put(14 + k, 14, "#e8faff"); put(14 - k + 1, 13, "#a4dcfc"); put(14 + k - 1, 13, "#a4dcfc");
    // 蛇口
    part(() => {
      rect(15, 4, 5, 2, "#b8c6de"); rect(14, 4, 2, 4, "#b8c6de"); rect(15, 4, 5, 1, "#ffffff");
      rect(17, 3, 1, 1, "#7c8aaa"); rect(16, 2, 3, 1, "#e0383c");
    });
    // 注がれる湯
    for (let y = 8; y <= 13; y++) {
      const c = (y - Math.floor(f / 2)) % 3 === 0 ? "#e8faff" : "#6cc8f8";
      put(14, y, c); put(15, y, "#3a94e0");
    }
    // 雫
    const q = (f % 12) / 12;
    for (const s of [-1, 1]) dot(14.5 + s * (1.5 + q * 3), 12 - Math.sin(q * Math.PI) * 3, "#3a94e0");
    // 湯気
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = [5, 10, 19][i], y = 9 - u * 6;
      for (let j = 0; j < 3; j++) dot(x + Math.round(Math.sin(j * 1.4 + ph * 3 + i * 2) * 0.7), y + j, j ? "#a8bce0" : "#d8e4f8");
    }
    if (f % 24 < 5) spark(11, 16, [0, 1, 2, 1, 0][f % 24]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return bath_stool_set_8bit;
},
function(){
const papyrus_reed_pen_8bit = (() => {
  // パピルスと葦のペン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    // パピルス（繊維の縦横）
    part(() => {
      rect(4, 4, 14, 14, "#ecca84");
      for (let y = 7; y < 17; y += 3) { rect(4, y, 2, 1, "#d8b064"); rect(15, y + 1, 3, 1, "#d8b064"); }
      rect(5, 9, 1, 2, "#f8dea0"); rect(16, 12, 1, 2, "#f8dea0");
    });
    for (const y of [2, 17]) {
      part(() => {
        rect(2, y, 18, 1, "#fff0c0"); rect(2, y + 1, 18, 1, "#ecca84"); rect(2, y + 2, 18, 1, "#c89848");
        rect(2, y, 1, 3, "#9a6c2c"); rect(19, y, 1, 3, "#9a6c2c");
      });
    }
    // 魚と眼の絵記号（左の列から順に筆が走る）
    const glyph = (rows, ox, oy) => {
      const pts = [];
      for (let i = 0; i < rows[0].length; i++) rows.forEach((r, j) => { if (r[i] === "#") pts.push([ox + i, oy + j]); });
      return pts;
    };
    const fish = glyph([".###...#", "#...#.#.", "#.#..#..", "#...#.#.", ".###...#"], 7, 6);
    const eye = glyph(["..####..", ".#....#.", "#..##..#", ".#....#.", "..####.."], 7, 11);
    const all = fish.concat(eye);
    const n = f >= 46 ? 0 : Math.min(all.length, Math.round(f / 36 * all.length));
    for (let i = 0; i < n; i++) put(all[i][0], all[i][1], "#2a1c24");
    let tip = all[Math.max(0, n - 1)];
    let x = tip[0], y = tip[1];
    if (f >= 36) {
      const u = Math.min(1, (f - 36) / 10);
      x = 13 + (7 - 13) * u; y = 15 + (8 - 15) * u - Math.sin(u * Math.PI) * 2;
    } else if (f < 2) { x = 7; y = 8; }
    x = Math.round(x); y = Math.round(y);
    // 葦のペン
    part(() => {
      put(x + 1, y - 1, "#d8b870"); put(x + 2, y - 1, "#d8b870"); put(x + 1, y - 2, "#d8b870");
      for (let k = 2; k <= 5; k++) { put(x + k, y - k, "#d0e074"); put(x + k + 1, y - k, "#8aa034"); }
      put(x + 5, y - 4, "#5c6c20");
    });
    put(x, y, "#2a1c24");
    if (f >= 36 && f < 44) {
      const s = [0, 1, 2, 2, 1, 1, 0, 0][f - 36];
      spark(4, 6, s); spark(15, 15, s);
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return papyrus_reed_pen_8bit;
},
function(){
const finger_moistener_8bit = (() => {
  // 指先湿らせ器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    const flip = f >= 24 && f < 40 ? (f - 24) / 16 : -1;
    // 紙の束
    part(() => {
      for (let y = 12; y <= 18; y++) {
        const w = Math.floor((y - 12) / 3);
        rect(12 + w, y, 6, 1, "#fffef4");
      }
      rect(14, 19, 6, 1, "#c4cce0"); rect(18, 16, 1, 3, "#c4cce0"); rect(19, 18, 1, 1, "#c4cce0");
      rect(13, 13, 4, 1, "#90a8d0"); rect(13, 15, 4, 1, "#90a8d0"); rect(14, 17, 4, 1, "#90a8d0");
    });
    if (flip >= 0) {
      const a = flip * Math.PI, c = Math.cos(a), s = Math.sin(a);
      part(() => {
        for (let i = 0; i <= 6; i++) {
          const x = 12 + i * c, y = 12 - i * s * 0.9;
          line(x, y, x + 1, y + 5, c > 0 ? "#ffffff" : "#dce4f4");
        }
        line(12 + 2 * c, 14 - 2 * s, 12 + 5 * c, 14 - 5 * s, "#90a8d0");
      });
    }
    // 緑の容器と海綿
    const press = f >= 10 && f < 18 ? 1 : 0;
    part(() => {
      rect(2, 15, 10, 4, "#2ea454"); rect(3, 19, 8, 1, "#1e7a40");
      rect(2, 15, 2, 4, "#60cc70"); rect(10, 15, 2, 4, "#1e7a40");
      rect(3, 13, 8, 1, "#b0f0a8"); rect(2, 14, 10, 1, "#60cc70");
      rect(3, 14, 8, 1, "#14522c");
      rect(4, 13 + press, 6, 2 - press, "#ffe468"); put(5, 13 + press, "#c89c1c"); put(8, 14, "#c89c1c");
      put(3, 17, "#b0f0a8");
    });
    // にじむ水
    if (f >= 10 && f < 28) {
      const q = (f - 10) / 18;
      const rx = 2 + q * 4;
      const c = q < 0.5 ? "#40c0ff" : "#a0e4ff";
      for (const a of [0, 0.7, 2.44, 3.14, 3.9, 5.5]) dot(6.5 + Math.cos(a) * rx, 13.5 + Math.sin(a) * rx * 0.5, c);
      if (q < 0.5) for (const s of [-1, 1]) dot(6.5 + s * (3 + q * 6), 11 - Math.sin(q * 2 * Math.PI) * 3, "#1c80d8");
    }
    // 指
    let h;
    if (f < 10) h = 1 - f / 10;
    else if (f < 18) h = 0;
    else if (f < 26) h = (f - 18) / 8;
    else h = 1;
    const lift = Math.round(h * 3);
    const y = 12 - lift + press;
    part(() => {
      for (let k = 0; k < 6; k++) rect(6 + Math.floor(k * 0.8), y - k, 3, 1, "#f8bc94");
      rect(10, y - 7, 4, 3, "#f8bc94"); rect(13, y - 6, 2, 3, "#e89c78");
      put(6, y, "#ffd8d0"); put(7, y - 1, "#ffd8b8"); put(8, y - 2, "#ffd8b8"); put(10, y - 4, "#c8785a");
    });
    if (f >= 10 && f < 16) spark(3, 10, [1, 2, 2, 1, 1, 0][f - 10], "#40c0ff");
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return finger_moistener_8bit;
},
function(){
const name_badge_clip_8bit = (() => {
  // 安全ピン付き名札　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    let a = 0;
    if (f >= 16 && f < 24) a = (f - 16) / 8 * Math.PI;
    else if (f >= 24 && f < 40) a = Math.PI;
    else if (f >= 40) a = Math.PI + (f - 40) / 8 * Math.PI;
    const c = Math.cos(a);
    const s = Math.max(0.2, Math.abs(c));
    const back = c < 0;
    const badge = () => {
      // 花形の台紙
      part(() => {
        for (let k = 0; k < 8; k++) {
          const q = k * TAU / 8 - Math.PI / 2;
          disc(10.5 + Math.cos(q) * 6.2, 10.5 + Math.sin(q) * 6.2, 2.4, 2.4, back ? "#c85484" : "#ff98bc");
        }
        disc(10.5, 10.5, 6.2, 6.2, back ? "#e070a0" : "#ff84ac");
      });
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 - Math.PI / 2 + TAU / 16;
        put(10.5 + Math.cos(q) * 6.6, 10.5 + Math.sin(q) * 6.6, back ? "#a83868" : "#d8487c");
      }
      put(10, 3, "#ffc8dc"); put(5, 5, "#ffc8dc"); put(3, 10, "#ffc8dc");
      if (!back) {
        part(() => {
          rect(5, 8, 12, 7, "#d4ecfc");
          rect(6, 9, 10, 5, "#ffffff"); rect(6, 9, 10, 2, "#58b4f0");
          rect(7, 12, 8, 1, "#7c8aaa");
        });
        part(() => { rect(9, 6, 4, 2, "#b8c6de"); rect(9, 6, 4, 1, "#ffffff"); });
      } else {
        part(() => {
          line(6, 11, 15, 8, "#ffffff"); line(6, 11, 15, 14, "#d4e0f4");
          rect(5, 10, 2, 3, "#d4e0f4");
        });
        part(() => { rect(14, 8, 3, 3, "#e8a828"); put(14, 8, "#ffe070"); });
      }
    };
    const base = g;
    const layer = g = new Array(S * S).fill("");
    badge();
    g = base;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const sx = Math.round(10.5 + (x - 10.5) / s);
      if (sx > 0 && sx < S - 1) put(x, y, layer[y * S + sx]);
    }
    if (f < 14) {
      const spots = [[10, 3], [17, 6], [17, 16], [4, 16], [4, 6]];
      const i = Math.floor(f / 3) % 5;
      spark(spots[i][0], spots[i][1], [1, 2, 1][f % 3]);
    }
    if (f >= 26 && f < 38) spark(15, 9, [0, 1, 1, 2, 1, 1, 0, 1, 2, 1, 0, 0][f - 26]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return name_badge_clip_8bit;
},
function(){
const departure_bell_8bit = (() => {
  // 駅の発車ベル箱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ringing = f < 36;
    const shake = ringing ? [0, 1, 0, -1][f % 4] : 0;
    // ホーム柱
    part(() => {
      rect(3, 2, 4, 17, "#3c6c80"); rect(4, 2, 1, 17, "#98c8d4"); rect(6, 2, 1, 17, "#2c4a5c");
      rect(3, 15, 4, 1, "#ffcb3d"); rect(3, 16, 4, 1, "#241c30");
      rect(2, 19, 6, 1, "#a8bcd8");
    });
    // 腕金具
    rect(7, 6, 4, 2, "#7c8aaa");
    // 操作箱
    part(() => {
      rect(6, 13, 11, 7, "#c8d4e8"); rect(6, 13, 11, 1, "#f4f8ff"); rect(6, 19, 11, 1, "#6c7c9c");
      rect(7, 14, 9, 3, "#1c2438");
      const lamp = Math.floor(f / 8) % 3;
      for (let k = 0; k < 3; k++) {
        put(8 + k * 3, 15, k === lamp ? "#60ff80" : "#1e5c34");
        if (k === lamp) { put(8 + k * 3, 14, "#2a9a4c"); put(8 + k * 3, 16, "#2a9a4c"); }
      }
      put(9, 18, f % 24 < 6 ? "#8a0c1c" : "#ff5a50"); put(10, 18, "#d8202c");
      rect(12, 18, 3, 1, "#7888ac");
    });
    // 赤い丸鐘
    const cx = 13 + shake;
    part(() => {
      disc(cx, 7, 4.6, 4.6, (x, y, nx, ny) => (nx + ny > 0.6 ? "#a3162a" : nx + ny < -0.5 ? "#ff7a62" : "#d02432"));
      rect(cx - 1, 6, 3, 3, "#98a8c8"); rect(cx - 1, 6, 2, 2, "#e4eefc"); put(cx - 1, 6, "#ffffff");
    });
    part(() => {
      const hit = ringing && f % 2 ? 1 : 0;
      put(17, 11, "#7c8aaa"); put(18, 10 - hit, "#ffcb3d"); put(19, 10 - hit, "#ffcb3d");
    });
    // 音の輪
    if (ringing) {
      for (let k = 0; k < 2; k++) {
        const q = (f / 12 + k / 2) % 1;
        const r = 6.4 + q * 1.6;
        const col = q < 0.5 ? "#ff8a20" : "#ffc040";
        for (const mid of [-2.1, -0.6]) {
          for (let d = -0.3; d <= 0.3; d += 0.15) dot(13 + Math.cos(mid + d) * r, 7 + Math.sin(mid + d) * r, col);
        }
      }
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return departure_bell_8bit;
},
function(){
const milestone_stone_8bit = (() => {
  // 旅の道しるべ石　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    ell(10.5, 18, 8, 1.6, (x, y) => (y < 18 ? "#76a648" : "#46823a"));
    // 角柱石（正面・側面・屋根型の頭）
    rect(6, 6, 9, 12, (x) => (x < 8 ? "#d8d9de" : "#b7b9c4"));
    rect(15, 5, 2, 12, "#74768a");
    rows(6, 2, { a: "#d8d9de", b: "#b7b9c4", c: "#9597a8" }, ["....aa.....", "..aaaabcc..", ".aaaaabbcc.", "aaaaaaabbcc"]);
    rows(6, 3, { m: "#6fae45", n: "#46823a" }, ["...mm", ".mmn.", "mn...", "n...."]);
    // 指差す手と矢印の彫り
    const step = Math.floor(f / 12) % 4;
    const hand = step === 0 || step === 3 ? "#ffd65a" : "#4a4a5e";
    const arrow = step === 1 || step === 3 ? "#ffd65a" : "#4a4a5e";
    rows(8, 7, { h: hand }, ["hh....", "hhhhhh", "hhh...", "hhh..."]);
    rows(8, 12, { r: arrow }, ["...r..", "rrrrr.", "rrrrrr", "...r.."]);
    put(14, 16, "#46823a"); put(14, 17, "#6fae45"); put(7, 17, "#6fae45");
    // 揺れる野花
    const flower = (x, y, sw, c) => {
      line(x, 18, x, y + 2, "#3f7a34");
      put(x + sw, y - 1, c); put(x + sw - 1, y, c); put(x + sw + 1, y, c); put(x + sw, y + 1, c); put(x + sw, y, "#ffcb3d");
    };
    const sw = Math.round(Math.sin(t * 2) * 0.7);
    flower(3, 12, sw, "#ff8fb0");
    flower(18, 13, -sw, "#8fb6ff");
    if (step < 2 && f % 12 > 2 && f % 12 < 9) star(14, step === 0 ? 7 : 12, "#fff09a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return milestone_stone_8bit;
},
function(){
const rail_turntable_8bit = (() => {
  // 機関車の転車台　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const cx = 10.5, cy = 10.5;
    ell(cx, cy + 1.5, 9, 7, "#57525f");
    ell(cx, cy, 9, 7, (x, y, nx, ny) => (nx + ny < -0.5 ? "#c6c0c6" : "#a29ca8"));
    ell(cx, cy, 7.4, 5.6, "#3a2f38");
    ell(cx, cy + 1, 6.2, 4.4, "#4a3d3c");
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      put(cx + Math.cos(a) * 6.4, cy + 0.6 + Math.sin(a) * 4.4, "#6b6e80");
    }
    // 回る橋桁
    const a = t + 0.35;
    const P = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy - 0.5 + (u * Math.sin(a) + v * Math.cos(a)) * 0.74];
    const bar = (v, dy, c) => {
      const p = P(-7.4, v), q = P(7.4, v);
      line(p[0], p[1] + dy, q[0], q[1] + dy, c);
    };
    for (let v = -2; v <= 2; v += 0.5) bar(v, 1, "#6e2a24");
    for (let v = -2; v <= 2; v += 0.5) bar(v, 0, "#b85c3a");
    bar(-1.6, 0, "#e8ecf6"); bar(1.6, 0, "#e8ecf6");
    // 端の車輪
    for (const u of [-7.6, 7.6]) { const p = P(u, 0); put(p[0], p[1] + 1, "#ffcb3d"); }
    // 操作小屋と信号灯
    const c = P(-6, 2);
    const hx = Math.round(c[0]), hy = Math.round(c[1]);
    rect(hx - 1, hy - 2, 3, 3, "#3f8a7c");
    put(hx, hy - 1, f % 24 < 12 ? "#ffe466" : "#ffcb3d");
    rect(hx - 1, hy - 3, 3, 1, "#d02432"); put(hx, hy - 4, "#ff6a58");
    const m = P(6.5, -0.5);
    put(m[0], m[1] - 1, "#c9ccd8");
    put(m[0], m[1] - 2, f % 12 < 6 ? "#f75218" : "#2fb56a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rail_turntable_8bit;
},
function(){
const crossing_flag_stand_8bit = (() => {
  // 横断旗の設置箱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const ramp = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    const lift = ramp(6, 15, f) * (1 - ramp(36, 45, f));
    const wave = f >= 15 && f < 36 ? Math.sin((f - 15) / 21 * TAU * 3) : 0;
    ell(9.5, 18, 7.5, 1.6, "#aaa9b6");
    const cloth = (x, y, dir, ph) => {
      for (let u = 0; u < 5; u++) {
        const dy = u > 2 ? Math.round(Math.sin(ph - u) * 0.6) : 0;
        rect(x + u * dir, y + dy, 1, 4, "#ffdc48");
        put(x + u * dir, y + dy, "#fff09a");
        if (u > 0 && u < 4) put(x + u * dir, y + dy + 2, "#2c2a3a");
      }
    };
    // 左と中央の旗
    line(8, 12, 7, 7, "#a86a32"); cloth(6, 6, -1, t * 2);
    line(10, 12, 10, 3, "#a86a32"); cloth(9, 2, -1, t * 2 + 2);
    // 抜いて振る旗
    const bx = Math.round(12 + lift * 2), by = Math.round(11 - lift * 1);
    const lean = 0.4 - lift * 0.1 + wave * 0.3;
    const tx = Math.round(bx + Math.sin(lean) * 6), ty = Math.round(by - Math.cos(lean) * 6 - lift * 2);
    line(bx, by, tx, ty, "#a86a32");
    cloth(tx + 1, ty, 1, t * (lift < 0.5 ? 3 : 6));
    // 黄色い筒
    rect(5, 12, 9, 7, (x) => (x < 6 ? "#dc9a14" : x < 9 ? "#ffdc48" : x < 12 ? "#ffc21f" : "#b0720e"));
    rect(6, 11, 7, 1, "#4a2c18"); put(5, 11, "#ffcb3d"); put(13, 11, "#cf8d1e");
    rect(7, 14, 5, 4, "#fffaf2");
    rows(8, 14, { b: "#2b5fb8" }, [".b.", "bbb", ".b.", "b.b"]);
    if (lift >= 0.5) {
      rect(bx - 1, by - 1, 3, 2, "#f0b890");
      rect(bx - 1, by + 1, 3, 1, "#2b5fb8");
      if (Math.abs(wave) > 0.7) { fx(tx - 2, ty - 1, "#ffffff"); fx(tx + 6, ty - 1, "#ffffff"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return crossing_flag_stand_8bit;
},
function(){
const sarafan_8bit = (() => {
  // 刺繍のサラファン衣装　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const sway = Math.round(Math.sin(t));
    // 膨らむ白袖
    for (const s of [-1, 1]) {
      const cx = 10.5 + s * 5.5;
      ell(cx, 9.5, 2.8, 2.6, (x, y, nx, ny) => (ny > 0.4 ? "#cfcbe0" : "#fffefd"));
      put(cx + s, 9, "#d02432");
      rect(cx + s * 1.5 - 0.5, 12, 2, 1, "#d02432");
      rect(cx + s * 1.5 - 0.5, 13, 2, 1, "#f0b890");
    }
    rect(8, 7, 6, 5, "#eeeaf4");
    put(10, 7, "#d02432"); put(11, 7, "#d02432");
    // 赤いジャンパースカート
    for (let y = 10; y <= 18; y++) {
      const half = 2.5 + (y - 10) * 0.55;
      const dx = y > 14 ? sway : 0;
      for (let x = Math.round(10.5 - half) + dx; x <= Math.round(10.5 + half) - 1 + dx; x++) {
        put(x, y, x - dx < 9 ? "#ec4a3c" : x - dx > 13 ? "#a3162a" : "#d02432");
      }
    }
    line(8, 7, 8, 10, "#d02432"); line(13, 7, 13, 10, "#d02432");
    rect(8, 11, 6, 1, "#ffcb3d");
    rect(10, 12, 2, 4, "#ffcb3d");
    put(10, 13, "#2b5fb8"); put(11, 15, "#2b5fb8");
    // 回るように光る裾模様
    const lit = Math.floor(f / 4) % 6;
    for (let x = 5 + sway; x <= 16 + sway; x++) { put(x, 16, "#2a2f6e"); put(x, 17, "#2a2f6e"); put(x, 18, "#cf8d1e"); }
    for (let i = 0; i < 6; i++) {
      const x = 5 + i * 2 + sway + (i > 2 ? 1 : 0);
      put(x, 16 + (i % 2), i === lit ? "#ffffff" : i % 2 ? "#5ad0b0" : "#ff8a4a");
      if (i === lit) fx(x, 16 + (1 - i % 2), "#fff09a");
    }
    // 頭飾り
    rows(6, 2, { r: "#d02432", g: "#ffcb3d", w: "#fffefd", h: "#ec4a3c" }, ["...rr....", ".hrggrr..", "hrgrrgrrr", "rgrrrrgrr", "rwgwgwgwr"]);
    rows(6, 2, { r: "#d02432", g: "#ffcb3d", w: "#fffefd", h: "#ec4a3c" }, ["...hrrr...", ".hrggggrr.", "hrgrrrrgrr", "rgrrrrrrgr", ".gwgwwgwg."]);
    rect(10, 4, 2, 2, "#2b7fd8"); put(10, 4, "#8fd8ff");
    if (f % 24 < 8) star(10, 4, "#8fd8ff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sarafan_8bit;
},
function(){
const fustanella_8bit = (() => {
  // 白ひだスカートの衛兵服　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const sw = Math.sin(t * 2);
    const hop = Math.round(Math.abs(sw));
    // 脚と房付き靴
    for (const s of [-1, 1]) {
      const x = s < 0 ? 7 : 13;
      rect(x, 14, 2, 4, "#ebe8f2");
      rect(x, 15, 2, 1, "#2c2a3a");
      rect(x + (s < 0 ? -1 : 0), 18, 3, 1, "#dc3038");
      const px = s < 0 ? 5 : 15;
      rect(px, 17 - hop, 2, 2, "#2c2a3a"); put(px, 17 - hop, "#7a7890");
    }
    // 広い白袖
    const k = Math.round(sw * 0.7);
    for (const s of [-1, 1]) {
      const x = (v) => 10.5 + s * v;
      line(x(3.5), 7, x(6.5), 10 + k * s, "#fffefd");
      line(x(3.5), 8, x(5.5), 10 + k * s, "#ebe8f2");
      line(x(2.5), 8, x(4.5), 10 + k * s, "#c6c2da");
      put(x(6.5), 11 + k * s, "#f0b890");
    }
    // ひだスカート
    for (let y = 11; y <= 14; y++) {
      const half = 3 + (y - 11) * 1.2;
      for (let x = Math.ceil(10.5 - half); x <= Math.floor(10.5 + half); x++) {
        const stripe = (x + Math.floor(f / 4)) % 3;
        if (y === 14 && stripe === 0) continue;
        put(x, y, stripe === 0 ? "#9d99bc" : stripe === 1 ? "#ffffff" : "#ebe8f2");
      }
    }
    // 紺金の胴衣
    rect(8, 7, 6, 4, "#2f3f86");
    rect(10, 7, 2, 4, "#fffefd");
    put(9, 8, "#ffcb3d"); put(12, 8, "#ffcb3d"); put(9, 10, "#cf8d1e"); put(12, 10, "#cf8d1e"); put(10, 9, "#ffcb3d");
    rect(8, 11, 6, 1, "#dc3038");
    // 顔と帽子、房
    rect(9, 5, 4, 2, "#f0b890"); put(9, 5, "#251728"); put(12, 5, "#251728");
    rows(8, 2, { r: "#dc3038", h: "#ff6a58", d: "#7a1220" }, [".hrrr.", "hrrrrr", "dddddd"]);
    const tx = 15 + Math.round(sw * 0.8);
    line(13, 2, tx, 3, "#2c2a3a");
    line(tx, 3, tx, 6, "#4c4a60");
    put(tx, 4, "#ffcb3d");
    if (f % 16 < 6) fx(10, 2, "#fff09a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fustanella_8bit;
}
]);
