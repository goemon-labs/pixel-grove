window.pixelBatch("4681-8bit",[
function(){
const magnet_tiles_8bit = (() => {
  // 磁石タイルの城　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const R = ["#8c1430", "#ff5a50", "#ffd0c8"], B = ["#14308c", "#3c8cf4", "#d0ecff"], Y = ["#a06408", "#ffcc20", "#fff8c4"];
    const sq = (x, y, c) => part(() => { rect(x, y, 5, 5, c[1]); rect(x + 1, y + 4, 4, 1, c[0]); rect(x + 4, y + 1, 1, 4, c[0]); put(x + 1, y + 1, c[2]); put(x + 2, y + 1, c[2]); put(x + 1, y + 2, c[2]); });
    const tri = (x, y, c) => part(() => { put(x + 2, y, c[1]); rect(x + 1, y + 1, 3, 2, c[1]); rect(x, y + 3, 5, 1, c[1]); rect(x + 3, y + 3, 2, 1, c[0]); put(x + 2, y + 1, c[2]); });
    sq(4, 16, B); sq(9, 16, Y); sq(14, 16, B);
    rect(11, 18, 2, 3, "#5a3008");
    const pieces = [[4, 11, 0, R], [14, 11, 0, R], [9, 11, 0, B], [4, 7, 1, Y], [14, 7, 1, Y], [9, 6, 0, R], [9, 2, 1, B]];
    pieces.forEach(([x, y, k, c], i) => {
      let oy = 0, ox = 0, snap = false;
      if (f >= 20) {
        const off = 20 + (6 - i), on = 29 + i * 2.5;
        if (f >= off && f < on - 3) return;
        if (f >= on - 3 && f < on) { oy = -Math.round((on - f) * 0.7); ox = x < 9 ? -1 : x > 9 ? 1 : 0; }
        else if (f >= on && f < on + 2) snap = true;
      }
      const yy = Math.max(2, y + oy);
      if (k) tri(x + ox, yy, c); else sq(x + ox, yy, c);
      if (snap) {
        const px = x < 9 ? x - 1 : x + 5, py = y + 1;
        dot(px, py, "#ffffff"); dot(px - 1, py, "#ffb020"); dot(px + 1, py, "#ffb020"); dot(px, py - 1, "#ffb020"); dot(px, py + 1, "#ffb020");
      }
    });
    if (f < 20) {
      const star = (x, y, c) => { dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); };
      if (f % 10 < 6) star(4, f >= 10 ? 5 : 3, "#ffb020");
      if ((f + 5) % 10 < 6) star(18, f >= 10 ? 4 : 2, "#3c8cf4");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return magnet_tiles_8bit;
},
function(){
const tarai_bune_8bit = (() => {
  // たらい舟　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, pal[r[i]]); });
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const rock = Math.round(Math.sin(a)), bob = Math.round(Math.sin(a * 2) * 0.6);
    ell(11, 16, 9.4, 3.6, "#2478bc");
    ell(11, 16, 8, 2.6, "#3096d4");
    const p = (f / 24) % 1;
    for (let t = 0; t < TAU; t += 0.1) if (Math.sin(t * 6) > 0) put(11 + (7.5 + p * 1.8) * Math.cos(t), 16 + (2.4 + p * 1.2) * Math.sin(t), p < 0.5 ? "#e0f8ff" : "#8cd8f4");
    const cx = 11 + rock, y = bob;
    part(() => { ell(cx, 12 + y, 7, 2.4, "#d49640"); ell(cx, 12 + y, 5.5, 1.4, "#5c3018"); });
    const hx = cx - 1;
    part(() => { rect(hx - 2, 9 + y, 5, 4, "#2c448c"); rect(hx - 3, 10 + y, 7, 3, "#2c448c"); put(hx, 9 + y, "#fff0de"); rect(hx - 2, 11 + y, 5, 1, "#d02432"); });
    part(() => art(hx - 3, 2 + y, [".wwwww.", "wwwwwww", "wbbbbbw", "sssssss", "sKsssKs", "rsssssr", ".ssrss."], { w: "#ffffff", b: "#2c448c", s: "#ffdcbc", K: K, r: "#ff9a8a" }));
    part(() => {
      rect(cx - 7, 13 + y, 15, 2, "#ac6c2c");
      rect(cx - 6, 15 + y, 13, 2, "#ac6c2c");
      rect(cx - 4, 17 + y, 9, 1, "#7c441e");
      rect(cx - 6, 13 + y, 3, 4, "#d49640");
      rect(cx + 5, 13 + y, 2, 4, "#7c441e");
      for (const x of [-2, 2]) rect(cx + x, 13 + y, 1, 4, "#7c441e");
      rect(cx - 6, 15 + y, 13, 1, "#f8d868");
    });
    const ox = cx + 6 + Math.round(Math.sin(a * 2)), oy = 16 + Math.round(Math.cos(a * 2));
    part(() => { line(hx + 3, 10 + y, ox, oy, "#f4c06a"); rect(ox, oy, 2, 2, "#d49640"); put(ox + 1, oy + 2, "#d49640"); });
    put(hx + 3, 10 + y, "#ffdcbc");
    for (let i = 0; i < 3; i++) put(ox - 3 + i * 2, 18 - Math.round(Math.abs(Math.sin(a * 2 + i))), "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return tarai_bune_8bit;
},
function(){
const cave_dwelling_rock_8bit = (() => {
  // 奇岩の洞窟住居　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const cone = (cx, top, w) => part(() => {
      for (let y = top; y <= 18; y++) {
        const h = Math.round(1 + (w - 1) * Math.pow((y - top) / (18 - top), 0.8));
        rect(cx - h, y, h * 2 + 1, 1, "#f2e2c4");
        rect(cx + h - 1, y, 2, 1, "#b89c8c");
        put(cx - h, y, "#fff6e0");
      }
    });
    const cap = (cx, y) => part(() => { put(cx, y - 2, "#946858"); rect(cx - 1, y - 1, 3, 1, "#946858"); rect(cx - 2, y, 5, 1, "#6c4844"); put(cx - 1, y - 1, "#b88c70"); });
    cone(17, 11, 3); cap(17, 11);
    cone(5, 13, 3); cap(5, 13);
    cone(11, 7, 4); cap(11, 7);
    const win = (x, y, i) => {
      const l = (f + i * 11) % 48;
      part(() => { rect(x, y, 2, 2, l < 30 ? "#ffd04a" : l < 36 ? "#ff9c32" : "#ffe890"); }, "#5a3840");
    };
    win(10, 10, 0);
    win(4, 15, 1);
    win(17, 14, 2);
    part(() => { rect(10, 15, 3, 4, "#6a3420"); put(11, 14, "#6a3420"); put(12, 16, "#ffcb3d"); }, "#7c5c54");
    part(() => rect(2, 19, 19, 1, "#dcbc88"));
    const bird = (x, y, up) => part(() => {
      rect(x - 1, y, 3, 1, "#ffffff"); put(x + 2, y - 1, "#ffffff"); put(x + 3, y - 1, "#ff9c32");
      put(x, y + (up ? -1 : 1), "#c4cce0"); put(x - 1, y + (up ? -2 : 1), "#c4cce0");
    });
    bird(Math.round(4 + Math.sin(a)), Math.round(4 + Math.cos(a)), f % 12 < 6);
    bird(Math.round(16 - Math.sin(a)), Math.round(3 + Math.sin(a * 2) * 0.6), (f + 6) % 12 < 6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return cave_dwelling_rock_8bit;
},
function(){
const dragon_blood_tree_8bit = (() => {
  // 竜血樹　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const sw = Math.round(Math.sin(a));
    part(() => { rect(5, 19, 12, 1, "#d8ac68"); rect(4, 19, 2, 1, "#b4884c"); });
    part(() => {
      rect(9, 12, 4, 6, "#9c8070");
      rect(8, 18, 6, 1, "#9c8070");
      rect(9, 12, 1, 6, "#c0a890");
      rect(12, 12, 1, 7, "#745850");
    });
    for (const x of [4, 8, 13, 17]) part(() => { line(10.5 + (x - 10.5) * 0.15, 13, x + sw, 8, "#9c8070"); });
    line(9, 12, 6, 8, "#c0a890"); line(12, 12, 15, 8, "#745850"); line(10, 11, 10, 8, "#c0a890");
    part(() => {
      const rows = [[7, 8], [5, 12], [3, 16], [2, 18], [2, 18]];
      rows.forEach(([x, w], j) => rect(x + sw, 2 + j, w, 1, ["#84cc58", "#4ca448", "#4ca448", "#2c7c40", "#1a5838"][j]));
      for (let x = 3; x < 20; x += 3) put(x + sw, 7, "#1a5838");
      for (let x = 4; x < 19; x += 4) { put(x + sw, 4, "#a8e468"); put(x + 2 + sw, 5, "#0f3a2c"); }
      for (const x of [8, 11]) put(x + sw, 3, "#a8e468");
    });
    rect(10, 14, 2, 2, "#c81c30");
    put(10, 14, "#ff9a8a");
    const p = f % 24;
    if (p < 8) rect(11, 16, 1, 1 + Math.floor(p / 4), "#f04040");
    else if (p < 20) put(11, 16 + Math.round((p - 8) * (p - 8) / 45), "#f04040");
    rect(p >= 18 ? 9 : 10, 19, p >= 18 ? 5 : 3, 1, "#c81c30");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return dragon_blood_tree_8bit;
},
function(){
const electric_eel_8bit = (() => {
  // デンキウナギ　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const at = u => [6 + 13 * u, 11 + (1.4 + 3.6 * u) * Math.sin(u * TAU * 1.1 - a + 0.5)];
    const rad = u => u < 0.55 ? 2.5 - u * 0.9 : Math.max(0.6, 2 - (u - 0.55) * 3.4);
    for (let i = 24; i >= 3; i--) { const u = i / 24, p = at(u); ell(p[0], p[1] + rad(u) * 0.8, 0.8, rad(u) * 0.6 + 0.3, "#5c8480"); }
    part(() => {
      for (let i = 24; i >= 0; i--) { const u = i / 24, p = at(u); ell(p[0], p[1], rad(u), rad(u), "#466050"); }
      for (let i = 3; i <= 22; i++) { const u = i / 24, p = at(u); put(p[0], p[1] - rad(u) * 0.6, i % 4 ? "#66846a" : "#94ac88"); }
      for (let i = 0; i <= 8; i++) { const u = i / 24, p = at(u); put(p[0], p[1] + rad(u) * 0.7, "#ff9c32"); }
    });
    const h = at(0), hx = Math.round(h[0]), hy = Math.round(h[1]);
    part(() => {
      ell(hx - 0.5, hy, 3.5, 3, "#466050");
      rect(hx - 3, hy + 1, 6, 2, "#ff9c32");
      rect(hx - 2, hy - 3, 3, 1, "#66846a");
    });
    rect(hx - 2, hy - 2, 2, 2, "#ffffff");
    put(hx - 2, hy - 1, K);
    put(hx - 3, hy + 1, K); put(hx - 2, hy + 1, K);
    const step = Math.floor(f / 3);
    for (let k = 0; k < 4; k++) {
      const u = ((k * 0.27 + step * 0.13) % 1) * 0.85 + 0.12, p = at(u);
      const s = (k + step) % 2 ? -1 : 1;
      const x = Math.min(18, Math.round(p[0])), y = Math.round(p[1] + s * (rad(u) + 2));
      dot(x, y, "#ffb020"); dot(x + 1, y + s, "#ffe440"); dot(x, y + s * 2, "#ffb020");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return electric_eel_8bit;
},
function(){
const wiener_schnitzel_8bit = (() => {
  // ウィーン風カツレツ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, pal[r[i]]); });
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    part(() => { ell(11, 15, 9.4, 5, "#bcc8e0"); ell(11, 15, 8, 3.8, "#ffffff"); });
    const w = Math.floor(f / 6) % 2;
    part(() => {
      for (let x = 2; x <= 19; x++) {
        const n = (x - 10.5) / 9, h = Math.sqrt(Math.max(0, 1 - n * n)) * 4.3;
        const top = Math.round(13.5 - h + 0.5 * Math.sin(x * 1.3 + a * 2));
        const bot = Math.round(13.5 + h + 0.5 * Math.sin(x * 1.7 - a * 2));
        for (let y = top; y <= bot; y++) {
          const v = (x * 3 + y * 5 + w * 2) % 11;
          put(x, y, y === bot ? "#bc6c18" : y === top ? "#ffe084" : v === 0 ? "#ffe084" : v === 4 || v === 7 ? "#e09428" : "#f8bc48");
        }
      }
    });
    part(() => art(4, 11, [".aaa.", "awbwa", "abwba", "awbwa", ".aaa."], { a: "#f0c010", b: "#ffe030", w: "#fffbd0" }));
    put(13, 15, "#4ca448"); put(14, 14, "#2c7c40"); put(15, 15, "#4ca448");
    const sq = f % 24 < 8 ? 1 : 0;
    part(() => {
      art(12, 2 + sq, ["..aaaa.", ".awaaaa", "aaaaaaa", "bccccdb"], { a: "#ffe030", w: "#ffffff", b: "#dc9c10", c: "#fffbd0", d: "#ffc81a" });
    });
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      const x = 12 - Math.round(p * 2), y = 6 + Math.round(p * p * 5);
      dot(x, y, "#f0c010"); dot(x, y + 1, "#c89008");
    }
    if (f % 16 < 7) { dot(3, 6, "#ffffff"); dot(2, 6, "#ffb020"); dot(4, 6, "#ffb020"); dot(3, 5, "#ffb020"); dot(3, 7, "#ffb020"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return wiener_schnitzel_8bit;
},
function(){
const juggler_street_8bit = (() => {
  // 大道芸のジャグラー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
  function art(x, y, rows, pal) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, pal[r[i]]); });
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const bob = Math.round(Math.sin(a * 3) * 0.6);
    const cols = [["#d42c3c", "#ff6a58"], ["#2458cc", "#3c8cf4"], ["#30a048", "#60d060"]];
    const clubs = back => cols.forEach((c, i) => {
      const t = (f / 48 + i / 3 + 0.08) % 1;
      if ((t >= 0.75) !== back) return;
      const u = back ? (t - 0.75) * 4 : t / 0.75;
      const x = back ? 18.5 - 15 * u : 3.5 + 15 * u;
      const y = back ? 13 + Math.sin(u * Math.PI) : 13 - 10 * Math.sin(u * Math.PI);
      const r = Math.floor(t * 12) / 12 * TAU * 3 - 0.8, ux = Math.cos(r), uy = Math.sin(r);
      part(() => {
        line(x - ux * 1.8, y - uy * 1.8, x, y, "#ffffff");
        line(x, y, x + ux * 1.8, y + uy * 1.8, c[0]);
        rect(Math.round(x + ux * 1.3 - 0.5), Math.round(y + uy * 1.3 - 0.5), 2, 2, c[0]);
        put(Math.round(x + ux * 1.3 - 0.5), Math.round(y + uy * 1.3 - 0.5), c[1]);
      });
    });
    clubs(true);
    part(() => { rect(9, 17, 2, 3, "#2c387c"); rect(13, 17, 2, 3, "#2c387c"); rect(9, 17, 6, 1, "#4454a8"); });
    part(() => { rect(7, 20, 4, 1, "#a05030"); rect(13, 20, 4, 1, "#a05030"); });
    part(() => {
      rect(9, 13 + bob, 6, 4 - bob, "#ffffff");
      rect(9, 13 + bob, 2, 4 - bob, "#d42c3c"); rect(13, 13 + bob, 2, 4 - bob, "#c81c30");
      put(10, 15, "#ffcb3d"); put(13, 15, "#ffcb3d");
    });
    for (const s of [-1, 1]) {
      const hy = 15 + Math.round(Math.sin(a * 3 + (s > 0 ? Math.PI : 0)));
      const sx = s < 0 ? 8 : 15, hx = s < 0 ? 5 : 18;
      part(() => line(sx, 14 + bob, hx, hy, "#eef2fc"));
      part(() => rect(hx - (s < 0 ? 1 : 0), hy - 1, 2, 2, "#ffd0a8"));
    }
    part(() => art(8, 8 + bob, ["ssssssss", "sKssssKs", "sKssssKs", "rssmmssr", ".ssssss."], { s: "#ffd0a8", K: K, r: "#ff8d8a", m: "#c8404c" }));
    part(() => { rect(9, 5 + bob, 6, 2, "#30986c"); rect(9, 6 + bob, 6, 1, "#ffcb3d"); rect(7, 7 + bob, 10, 1, "#1f6c48"); put(10, 5 + bob, "#50c090"); });
    clubs(false);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return juggler_street_8bit;
},
function(){
const moon_phase_model_8bit = (() => {
  // 月の満ち欠け模型　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    part(() => { rect(6, 19, 11, 2, "#a9562a"); rect(6, 19, 11, 1, "#f0ad5c"); });
    part(() => { rect(10, 13, 3, 6, "#ffcb3d"); rect(12, 13, 1, 6, "#cf8d1e"); });
    part(() => { ell(11, 12.5, 7, 4.5, "#2c387c"); ell(11, 12.5, 5.5, 3.2, "#3c4c98"); });
    const balls = [];
    for (let i = 0; i < 8; i++) {
      const t = a + i * TAU / 8 + Math.PI / 2;
      balls.push({ t, x: Math.round(11 + 8 * Math.cos(t)), y: Math.round(10 + 6.5 * Math.sin(t)) });
    }
    balls.sort((p, q) => p.y - q.y);
    const ball = b => part(() => {
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const nz = Math.sqrt(Math.max(0, 1 - (u * u + v * v) / 2.6));
        const l = -u / 1.6 * Math.cos(b.t) - nz * Math.sin(b.t);
        put(b.x + u, b.y + v, l > 0.02 ? (l > 0.5 ? "#ffffff" : "#fff4cc") : "#6c6488");
      }
    });
    balls.filter(b => b.y < 11).forEach(b => { line(11, 12, b.x, b.y + 1, "#cf8d1e"); ball(b); });
    const glow = Math.floor(f / 4) % 2;
    for (const [u, v] of [[-4, 0], [4, 0], [0, -4], [-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      dot(11 + u * (glow ? 1 : 0.8), 10 + v * (glow ? 1 : 0.8), "#ffb020");
    }
    part(() => { ell(11, 10, 2.6, 2.6, "#ffe466"); rect(10, 9, 2, 2, "#ffffff"); rect(10, 13, 3, 1, "#cf8d1e"); }, "#a85a10");
    balls.filter(b => b.y >= 11).forEach(ball);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return moon_phase_model_8bit;
},
function(){
const blood_collection_tubes_8bit = (() => {
  // 採血管スタンド　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const caps = [["#a81c84", "#ff94d8"], ["#189854", "#98f4b4"], ["#2458cc", "#a0d4ff"], ["#a81c84", "#ff94d8"]];
    let lift = 0, ang = 0;
    if (f >= 6 && f < 14) lift = (f - 6) / 8;
    else if (f >= 14 && f < 38) { lift = 1; ang = Math.sin((f - 14) / 24 * TAU * 2); }
    else if (f >= 38 && f < 46) lift = 1 - (f - 38) / 8;
    const tube = (x, y, c, tilt) => part(() => {
      for (let j = 0; j < 12; j++) {
        const o = Math.round(tilt * (5 - j) / 5);
        if (j < 3) { rect(x + o, y + j, 3, 1, c[0]); put(x + o, y + j, c[1]); }
        else {
          rect(x + o, y + j, 3, 1, j < 6 ? "#e0f4ff" : "#b81830");
          put(x + o, y + j, j < 6 ? "#ffffff" : "#e03c48");
        }
      }
    });
    rect(2, 12, 18, 1, "#bcc8e0");
    [0, 2, 3].forEach(i => tube(3 + i * 4, 6, caps[i], 0));
    tube(7, 6 - Math.round(lift * 4), caps[1], ang * 1.4);
    part(() => { rect(2, 14, 18, 2, "#ffffff"); rect(2, 15, 18, 1, "#3c8cf4"); });
    part(() => { rect(3, 16, 2, 2, "#bcc8e0"); rect(17, 16, 2, 2, "#bcc8e0"); });
    part(() => { rect(2, 18, 18, 2, "#e4ecf8"); rect(2, 19, 18, 1, "#8c98bc"); });
    if (f % 24 < 9) { dot(20, 4, "#ffffff"); dot(19, 4, "#3c8cf4"); dot(21, 4, "#3c8cf4"); dot(20, 3, "#3c8cf4"); dot(20, 5, "#3c8cf4"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return blood_collection_tubes_8bit;
},
function(){
const cochlea_inner_ear_8bit = (() => {
  // 内耳のうずまき管　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const ring = (cx, cy, rx, ry) => part(() => {
      for (let t = 0; t < TAU; t += 0.1) {
        const x = cx + rx * Math.cos(t), y = cy + ry * Math.sin(t);
        put(x, y, "#e47c94");
      }
    }, "#8c3454");
    ring(7, 5.5, 2.6, 3.4);
    ring(5, 10, 3, 2.2);
    ring(11.5, 6, 3.2, 2.4);
    part(() => { ell(8, 10, 2.6, 2.6, "#e47c94"); line(9, 11, 12, 13, "#e47c94"); line(9, 12, 12, 14, "#e47c94"); });
    part(() => { ell(13.5, 13.5, 6.2, 6, "#ffa8b4"); ell(12, 11.5, 2.5, 1.5, "#ffd4d4"); });
    const sp = u => {
      const r = 4.8 - 4.4 * u, t = Math.PI * 0.95 + u * TAU * 1.75;
      return [13.5 + r * Math.cos(t), 13.5 + r * Math.sin(t)];
    };
    for (let i = 0; i <= 80; i++) { const p = sp(i / 80); put(p[0], p[1], "#bc5474"); }
    for (let k = 0; k < 2; k++) {
      const u = (f / 48 + k / 2) % 1, p = sp(u), q = sp(Math.max(0, u - 0.06));
      put(q[0], q[1], "#ffb45c");
      put(p[0], p[1], "#ffffff");
      put(p[0] - 1, p[1], "#fff09a"); put(p[0] + 1, p[1], "#fff09a"); put(p[0], p[1] - 1, "#fff09a"); put(p[0], p[1] + 1, "#fff09a");
    }
    for (let k = 0; k < 2; k++) {
      const c = Math.floor(f / 4) % 2 === k ? "#3fa8ff" : "#90a8d0";
      const x = 2 + k * 3;
      dot(x, 15 - k, c); dot(x + 1, 16 - k, c); dot(x + 1, 17 - k, c); dot(x + 1, 18 - k, c); dot(x, 19 - k, c);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return cochlea_inner_ear_8bit;
}
]);
