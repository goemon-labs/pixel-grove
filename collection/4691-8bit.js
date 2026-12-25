window.pixelBatch("4691-8bit",[
function(){
const go_kart_ride_8bit = (() => {
  // 遊園地ゴーカート　12fps・48コマ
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
    const sh = f % 4 < 2 ? 0 : 1;
    part(() => rect(3, 3 + sh, 1, 11 - sh, "#e4ecf8"));
    part(() => {
      for (let x = 0; x < 7; x++) {
        const o = Math.round(0.7 * Math.sin(x * 0.9 - a * 4) * Math.min(1, x / 3));
        ["#2458cc", "#2458cc", "#ffffff", "#ffffff", "#e83438", "#e83438"].forEach((c, j) => put(4 + x, 2 + sh + j + o, c));
      }
    });
    part(() => { rect(7, 9 + sh, 2, 5, "#34304c"); });
    part(() => { rect(9, 11 + sh, 5, 3, "#2458cc"); rect(9, 11 + sh, 2, 3, "#3c8cf4"); });
    part(() => art(9, 5 + sh, [".yyyy.", "yyyyyy", "yysssy", "yssKsK", "yysrss", ".ysss."], { y: "#ffcc20", s: "#ffd0a8", K: K, r: "#ff8d8a" }));
    part(() => { line(15, 10 + sh, 17, 13 + sh, "#8c98bc"); });
    part(() => { rect(12, 12 + sh, 3, 1, "#3c8cf4"); put(15, 11 + sh, "#ffcc20"); });
    part(() => {
      rect(4, 13 + sh, 5, 3, "#e83438");
      rect(8, 14 + sh, 8, 2, "#e83438");
      rect(15, 13 + sh, 3, 3, "#e83438");
      rect(17, 14 + sh, 3, 2, "#b81830");
      rect(5, 13 + sh, 3, 1, "#ff6a58"); put(16, 13 + sh, "#ff6a58");
      rect(10, 15 + sh, 4, 1, "#ffffff"); put(19, 14 + sh, "#ffe466");
    });
    const wheel = x => {
      part(() => { rect(x - 1, 14, 3, 5, "#34304c"); rect(x - 2, 15, 5, 3, "#34304c"); });
      put(x, 16, "#e83438");
      const [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 2) % 4];
      put(x + u, 16 + v, "#ffffff"); put(x - u, 16 - v, "#bcc8e0");
    };
    wheel(6);
    wheel(16);
    for (let k = 0; k < 2; k++) {
      const p = (f / 16 + k / 2) % 1;
      const x = 2, y = Math.round(13 - p * 5);
      dot(x, y, "#8c98bc"); dot(x - 1, y, "#bcc8e0");
      if (p > 0.4) { dot(x, y - 1, "#bcc8e0"); dot(x - 1, y - 1, "#8c98bc"); }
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
return go_kart_ride_8bit;
},
function(){
const bidet_toilet_seat_8bit = (() => {
  // 温水洗浄便座　12fps・48コマ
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
    let o = 1;
    if (f >= 30 && f < 36) o = 1 - (f - 30) / 6;
    else if (f >= 36 && f < 40) o = 0;
    else if (f >= 40) o = (f - 40) / 8;
    part(() => { rect(2, 10, 4, 9, "#e4ecf8"); rect(2, 10, 1, 9, "#ffffff"); rect(3, 11, 2, 1, "#bcc8e0"); });
    part(() => { rect(8, 16, 6, 2, "#bcc8e0"); rect(6, 18, 9, 2, "#e4ecf8"); });
    part(() => { rect(5, 13, 13, 2, "#f8faff"); rect(6, 15, 10, 1, "#e4ecf8"); rect(8, 16, 6, 1, "#bcc8e0"); });
    part(() => rect(5, 12, 13, 1, "#ffffff"));
    if (o > 0.6) {
      for (let x = 8; x <= 16; x++) dot(x, 11, (x + Math.floor(f / 3)) % 4 < 2 ? "#ffcb3d" : "#ff9c32");
      for (let k = 0; k < 3; k++) {
        const p = (f / 24 + k / 3) % 1;
        dot(9 + k * 3, 9 - Math.round(p * 3), "#ffb45c");
      }
    }
    const t = -o * 1.72;
    part(() => {
      line(5, 10, 5 + 9 * Math.cos(t), 10 + 9 * Math.sin(t), "#ffffff");
      line(6, 10, 6 + 9 * Math.cos(t), 10 + 9 * Math.sin(t), "#e4ecf8");
      line(7, 10, 7 + 8 * Math.cos(t), 10 + 8 * Math.sin(t), "#bcc8e0");
    });
    if (o >= 1) {
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, x = 8 + 9 * u, y = 11 - 22 * u * (1 - u);
        dot(x, y, (i + 96 - f) % 6 < 2 ? "#a0e0ff" : "#2c90e0");
      }
      dot(17 + Math.floor(f / 3) % 2, 9 - Math.floor(f / 2) % 2, "#3fa8ff");
    }
    part(() => {
      rect(12, 15, 8, 4, "#ffffff"); rect(12, 18, 8, 1, "#bcc8e0");
      rect(13, 16, 3, 2, f % 12 < 6 ? "#98f4b4" : "#34cc74");
      put(17, 16, "#3c8cf4"); put(18, 16, "#ff9c32"); put(17, 17, "#e83438");
    });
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
return bidet_toilet_seat_8bit;
},
function(){
const soy_milk_8bit = (() => {
  // できたて豆乳　12fps・48コマ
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
    part(() => {
      rect(4, 4, 3, 3, "#e0f4ff");
      rect(3, 7, 5, 1, "#e0f4ff");
      rect(2, 8, 7, 9, "#e0f4ff");
      rect(3, 6, 5, 1, "#fff4d8");
      rect(3, 8, 5, 8, "#fff4d8");
      rect(3, 8, 1, 8, "#ffffff");
      rect(2, 11, 7, 3, "#5cbc60");
      rect(4, 11, 3, 3, "#fff4d8");
      put(5, 12, "#c8ac78");
    });
    part(() => { rect(3, 2, 5, 2, "#3c8cf4"); rect(3, 2, 2, 1, "#a0d4ff"); rect(7, 2, 1, 2, "#2458cc"); });
    part(() => {
      rect(10, 12, 10, 3, "#ffffff");
      rect(11, 15, 8, 1, "#e4ecf8");
      rect(12, 16, 6, 1, "#bcc8e0");
      for (let x = 11; x < 20; x += 2) put(x, 14, "#3c8cf4");
    });
    part(() => { rect(11, 11, 8, 2, "#f6e6bc"); put(10, 12, "#e4ecf8"); put(19, 12, "#e4ecf8"); }, "#8c98bc");
    for (let x = 0; x < 5; x++) put(12 + x, 11 + Math.round(0.5 + 0.5 * Math.sin(x * 1.2 + a * 2)), "#fffcf0");
    for (let k = 0; k < 2; k++) {
      for (let j = 0; j < 6; j++) {
        const y = 8 - j, x = 13 + k * 4 + Math.round(Math.sin(j * 1.1 - a * 2 + k * 2));
        if ((j + 48 - f + k * 5) % 12 < 8) dot(x, y, "#9aa8c8");
      }
    }
    part(() => {
      for (let i = 0; i < 3; i++) { rect(2 + i * 3, 17 + (i > 0 ? 1 : 0), 3, 2, "#60b844"); put(3 + i * 3, 17 + (i > 0 ? 1 : 0), "#d8f490"); }
    });
    for (const [x, y] of [[11, 18], [15, 18]]) part(() => { rect(x, y, 2, 2, "#f8d470"); put(x, y, "#fff0a8"); put(x + 1, y + 1, "#dcac48"); });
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
return soy_milk_8bit;
},
function(){
const tapestry_wall_8bit = (() => {
  // 織りのタペストリー　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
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
    line(5, 3, 10.5, 1, "#cf8d1e");
    line(16, 3, 10.5, 1, "#cf8d1e");
    const wave = v => Math.round(Math.sin(v * 0.4 - a) * (v / 11));
    const motif = [
      "............",
      ".c.c....g...",
      "..c....ggg..",
      ".cc...gGggg.",
      "..ccccggggG.",
      "..cccc.gGg..",
      "..c..c..y...",
      "..c..c..y...",
      "............"
    ];
    part(() => {
      for (let v = 0; v < 11; v++) {
        const dx = wave(v);
        for (let u = 0; u < 14; u++) {
          let c = u === 0 || u === 13 || v === 10 ? "#2c448c" : "#b81830";
          if (v === 9) c = "#ffcb3d";
          const m = motif[v] && motif[v][u - 1];
          if (m === "c") c = "#fff0cc";
          if (m === "g") c = "#5cbc48";
          if (m === "G") c = "#a0dc5c";
          if (m === "y") c = "#ffcb3d";
          put(4 + u + dx, 5 + v, c);
        }
      }
    });
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 3 + wave(11), sw = Math.round(Math.sin(a * 2 - i * 0.9));
      put(x, 16, "#ffcb3d");
      put(x + 1, 16, "#cf8d1e");
      part(() => { put(x, 17, "#d02432"); put(x + 1, 17, "#ff6a58"); rect(x + sw, 18, 2, 2, "#d02432"); });
    }
    part(() => { rect(3, 4, 16, 1, "#d07f3c"); for (const x of [6, 14]) rect(x, 4, 2, 1, "#e8483c"); });
    part(() => { for (const x of [2, 18]) { rect(x, 3, 2, 3, "#ffcb3d"); put(x, 3, "#fff09a"); put(x + 1, 5, "#cf8d1e"); } });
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
return tapestry_wall_8bit;
},
function(){
const hockey_goalie_mask_8bit = (() => {
  // アイスホッケー守護者の面　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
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
    const hit = f >= 16 && f < 22;
    const k = hit ? -1 : 0;
    part(() => {
      const rows = [[6, 9], [4, 13], [3, 15], [2, 17], [2, 17], [2, 17], [2, 17], [2, 17], [2, 17], [3, 15], [3, 15], [4, 13], [4, 13], [5, 11], [6, 9], [8, 5]];
      rows.forEach(([x, w], j) => {
        rect(x + k, 4 + j, w, 1, "#f4f7ff");
        rect(x + w - 2 + k, 4 + j, 2, 1, "#aab8d4");
      });
      art(3 + k, 4, ["....ab..ba....", "..aaab..baaa..", ".aab......baa.", "..ab......ba.."], { a: "#2458cc", b: "#3c8cf4" });
      for (const [x, y] of [[3, 12], [4, 13], [4, 14], [5, 15], [17, 12], [16, 13], [16, 14], [15, 15]]) put(x + k, y, "#2458cc");
    });
    rect(5 + k, 8, 11, 8, "#1c1830"); rect(6 + k, 16, 9, 1, "#1c1830");
    const blink = f >= 40 && f < 42;
    for (const x of [7, 12]) {
      if (blink) rect(x + k, 10, 2, 1, "#ffd0a8");
      else { rect(x + k, 9, 2, 2, "#ffffff"); put(x + (x < 10 ? 1 : 0) + k, 10, "#2c90e0"); }
    }
    for (let y = 8; y <= 16; y++) put(10 + k, y, "#d8e0f0");
    rect(5 + k, 8, 11, 1, "#8c98bc");
    rect(4 + k, 12, 13, 1, "#d8e0f0");
    rect(5 + k, 15, 11, 1, "#d8e0f0");
    for (const x of [7, 13]) for (const y of [13, 14, 16]) put(x + k, y, "#8c98bc");
    let px, py;
    if (f < 16) { px = 18 - f * 0.15; py = 3 + f * 0.38; }
    else { const u = (f - 16) / 32; px = 15.6 + 2.4 * u + Math.sin(u * Math.PI) * 0.6; py = 9 + 6 * Math.sin(u * Math.PI) - 6 * u; }
    part(() => { rect(Math.round(px) - 1, Math.round(py), 3, 2, "#34304c"); put(Math.round(px) - 1, Math.round(py), "#8884ac"); put(Math.round(px), Math.round(py), "#54507c"); });
    if (hit) {
      const r = 2 + Math.floor((f - 16) / 2);
      for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        put(15 + u * r, 11 + v * r, u && v ? "#ff9c32" : "#ffe466");
      }
      put(15, 11, "#ffe466");
    }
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
return hockey_goalie_mask_8bit;
},
function(){
const gashadokuro_8bit = (() => {
  // がしゃどくろ　12fps・48コマ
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
    const lean = Math.round(Math.sin(a) * 0.6);
    const chat = f % 24 < 12 ? (f % 4 < 2 ? 2 : 0) : 1;
    part(() => {
      for (const [y, w] of [[16, 4], [18, 3], [20, 2]]) rect(11 - w, y, w * 2 + 1, 1, "#f0ead8");
      rect(11, 15, 1, 6, "#a098ac");
    });
    const reach = Math.round(0.5 + 0.5 * Math.sin(a * 2));
    for (const s of [-1, 1]) {
      const X = v => 11 + s * v;
      part(() => {
        line(X(5), 15, X(8), 14 + lean, "#d0c8c4");
        line(X(8), 14 + lean, X(8), 17, "#f0ead8");
        rect(X(8) - 1, 17, 3, 2, "#fffcf0");
        for (const d of [-1, 1]) line(X(8) + d, 19, X(8) + d, 19 + reach, "#fffcf0");
      });
    }
    part(() => {
      const jy = 12 + lean + chat;
      rect(7, jy, 9, 1, "#fffcf0"); rect(8, jy + 1, 7, 1, "#d0c8c4");
      for (let x = 8; x < 15; x += 2) put(x, jy, "#a098ac");
    });
    part(() => {
      art(5, 2 + lean, [
        "...wwwwww...",
        ".wwwwwwwww..",
        "wwwwwwwwwwd.",
        "wKKKwwwKKKd.",
        "wKbKwwwKbKd.",
        "wKKKwKwKKKd.",
        ".wwwKKKwwd..",
        "..wwwwwwd...",
        "..wdwdwdw..."
      ], { w: "#fffcf0", d: "#d0c8c4", K: "#1c1030", b: Math.floor(f / 3) % 2 ? "#a0f4ff" : "#3cc8f4" });
      put(11, 2 + lean, "#a098ac"); put(12, 3 + lean, "#a098ac"); put(11, 4 + lean, "#a098ac");
    });
    for (let i = 0; i < 4; i++) {
      const x = [3, 19, 3, 19][i], y = [5, 4, 10, 9][i] + Math.round(Math.sin(a * 2 + i * 1.6));
      const w = Math.round(Math.sin(a * 4 + i));
      part(() => {
        put(x + w, y - 1, "#3c8cf4"); rect(x - 1, y, 3, 2, "#62d4ff"); put(x, y, "#c0f8ff"); put(x, y + 1, "#ffffff");
      }, "#14206c");
    }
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
return gashadokuro_8bit;
},
function(){
const monpe_8bit = (() => {
  // もんぺ　12fps・48コマ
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
    const puff = Math.sin(a * 2), sw = Math.round(Math.sin(a) * 0.8);
    const rows = [[6, 16], [5, 17], [5, 17], [4, 18], [4, 18], [4, 18], [4, 18], [4, 18], [4, 18], [5, 17]];
    part(() => {
      rows.forEach(([x0, x1], j) => {
        const y = 6 + j, sh = j > 6 ? sw : 0, p = j >= 4 && j <= 7 && puff > 0.4 ? 1 : 0;
        const gap = j < 4 ? -1 : j < 6 ? 0 : 1;
        for (let x = x0 + sh - p; x <= x1 + sh + p; x++) {
          const d = x - sh - 11;
          if (Math.abs(d) <= gap) continue;
          put(x, y, x >= x1 + sh - 1 || d === gap + 1 ? "#1f285c" : "#3e5098");
        }
      });
    });
    line(11, 7, 11, 10, "#141838");
    for (const [x, y] of [[7, 8], [15, 8], [5, 11], [9, 12], [13, 11], [17, 12], [6, 14], [16, 14]]) {
      const xx = x + (y > 12 ? sw : 0);
      put(xx, y, "#ffffff"); put(xx - 1, y, "#8c9cd8"); put(xx + 1, y, "#8c9cd8"); put(xx, y - 1, "#8c9cd8"); put(xx, y + 1, "#8c9cd8");
    }
    for (const x of [4, 14]) part(() => { rect(x + sw, 16, 5, 4, "#2c3a7c"); rect(x + sw, 16, 5, 1, "#5870b8"); rect(x + 1 + sw, 18, 1, 2, "#141838"); rect(x + 3 + sw, 18, 1, 2, "#141838"); });
    part(() => { rect(6, 3, 11, 3, "#2c3a7c"); rect(6, 4, 11, 1, "#e8eefc"); });
    const t = Math.round(Math.sin(a * 2 - 1) * 0.8);
    part(() => { line(10, 5, 9 + t, 10, "#e83438"); line(12, 5, 13 + t, 9, "#b81830"); });
    part(() => { rect(8, 3, 3, 2, "#e83438"); rect(12, 3, 3, 2, "#e83438"); rect(10, 3, 3, 3, "#ff8070"); put(8, 3, "#ff8070"); put(14, 4, "#b81830"); });
    if (f % 24 < 9) { dot(3, 5, "#5870b8"); dot(2, 5, "#a0b0e0"); dot(4, 5, "#a0b0e0"); dot(3, 4, "#a0b0e0"); dot(3, 6, "#a0b0e0"); }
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
return monpe_8bit;
},
function(){
const harpy_eagle_8bit = (() => {
  // オウギワシ　12fps・48コマ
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
    const flap = Math.sin(a * 2);
    const tip = Math.round(10 - flap * 4);
    for (const s of [-1, 1]) {
      part(() => {
        for (let v = 3; v <= 9; v++) {
          const t = (v - 3) / 6;
          const top = Math.round(11 + (tip - 11) * t);
          const h = Math.round(7 - t * 3) - (v % 2);
          for (let y = top; y < top + h; y++) put(11 + s * v, y, y === top ? "#a09cb4" : y === top + 1 ? "#7c7894" : "#58546c");
        }
      });
    }
    part(() => { rect(9, 17, 5, 4, "#3c3850"); rect(9, 19, 5, 1, "#b4b4c4"); });
    part(() => {
      ell(11, 14, 4.4, 4.6, "#f4f4f8");
      rect(8, 11, 7, 3, "#262234");
      put(9, 16, "#b4b4c4"); put(11, 17, "#b4b4c4"); put(13, 16, "#b4b4c4");
    });
    part(() => rect(3, 19, 17, 1, "#a8602c"));
    for (const x of [8, 13]) part(() => { rect(x, 17, 2, 2, "#ffcc20"); rect(x - 1, 19, 4, 1, "#ffcc20"); put(x, 17, "#ffe878"); put(x - 1, 20, "#dc9c10"); put(x + 2, 20, "#dc9c10"); });
    const open = 0.75 + 0.25 * Math.sin(a * 2 + 1);
    [-2, -1, 0, 1, 2].forEach(i => {
      const t = -Math.PI / 2 + i * 0.6 * open;
      part(() => line(11 + 2.5 * Math.cos(t), 7 + 2.5 * Math.sin(t), 11 + 5 * Math.cos(t), 7 + 5 * Math.sin(t), i % 2 ? "#58546c" : "#a09cb4"));
    });
    part(() => { ell(11, 8, 4.4, 3.6, "#d8d8e0"); rect(8, 8, 7, 3, "#f4f4f8"); });
    const blink = f >= 36 && f < 39;
    for (const x of [8, 13]) {
      if (blink) rect(x, 8, 2, 1, K);
      else { rect(x, 7, 2, 2, K); put(x, 7, "#ffffff"); put(x + (x < 11 ? 0 : 1), 8, "#8c4410"); }
    }
    part(() => { rect(10, 9, 3, 2, "#58546c"); rect(10, 9, 3, 1, "#8c8ca4"); put(11, 11, "#262234"); });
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
return harpy_eagle_8bit;
},
function(){
const samgyetang_8bit = (() => {
  // サムゲタン　12fps・48コマ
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
    part(() => { rect(3, 18, 16, 2, "#a9562a"); rect(3, 18, 16, 1, "#d07f3c"); });
    part(() => {
      for (const [y, x, w] of [[12, 2, 18], [13, 2, 18], [14, 2, 18], [15, 3, 16], [16, 4, 14], [17, 6, 10]]) rect(x, y, w, 1, "#383448");
      rect(4, 14, 1, 2, "#8884a0"); put(5, 16, "#58546c");
    });
    part(() => { ell(10.5, 11.5, 9, 4.2, "#58546c"); ell(10.5, 11.8, 7.6, 3, "#fbf0d4"); });
    const bob = f % 12 < 6 ? 0 : 1;
    part(() => {
      ell(10, 10 + bob, 4.6, 2.8, "#f4d084");
      ell(8, 9.5 + bob, 2.5, 2, "#f4d084");
      rect(7, 8 + bob, 4, 1, "#fff6d4");
      line(12, 10 + bob, 15, 8 + bob, "#dca858");
      put(16, 7 + bob, "#fffcf0");
      put(10, 11 + bob, "#b47c34"); put(11, 10 + bob, "#dca858");
    });
    for (let x = 5; x <= 16; x++) put(x, 13 + Math.round(0.5 + 0.5 * Math.sin(x * 1.2 + a * 3)) - 0, "#fffaec");
    for (const [x, y] of [[4, 11], [14, 12 - bob], [8, 13]]) part(() => { rect(x, y, 2, 2, "#c42430"); put(x, y, "#ffb09c"); }, "#4c1420");
    put(12, 13, "#60b844"); put(11, 13, "#d8f490"); put(17, 11, "#e8cc90"); put(16, 12, "#c8a468");
    for (let i = 0; i < 2; i++) {
      const p = (f / 12 + i * 0.5) % 1, x = [6, 14][i];
      if (p < 0.6) { put(x, 14, "#ffffff"); if (p > 0.3) { put(x + 1, 14, "#ffffff"); put(x, 13, "#ffffff"); } }
    }
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 6; j++) {
        const y = 6 - j, x = 5 + k * 5 + Math.round(Math.sin(j * 1.1 - a * 2 + k * 2.2));
        if ((j + 48 - f + k * 7) % 12 < 7) dot(x, y, "#9aa8c8");
      }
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
return samgyetang_8bit;
},
function(){
const beignet_8bit = (() => {
  // 粉砂糖のベニエ　12fps・48コマ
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
    part(() => { ell(11, 17.5, 9.4, 2.6, "#8c98bc"); ell(11, 17, 8, 1.6, "#bcc8e0"); });
    const puff = (x, y) => part(() => {
      rect(x + 1, y, 6, 1, "#ffffff");
      rect(x, y + 1, 8, 4, "#f8b848");
      rect(x + 1, y + 5, 6, 1, "#bc6c18");
      rect(x, y + 1, 8, 1, "#ffffff");
      put(x + 1, y + 2, "#ffffff"); put(x + 2, y + 2, "#ffffff"); put(x + 5, y + 2, "#ffffff");
      rect(x + 3, y + 2, 2, 1, "#e0d8ec");
      rect(x + 7, y + 2, 1, 3, "#e09428");
      put(x + 2, y + 4, "#ffd880"); put(x + 4, y + 3, "#ffd880"); put(x + 6, y + 4, "#e09428");
    });
    puff(3, 12);
    puff(12, 12);
    puff(7, 7);
    const sh = Math.round(Math.sin(a * 4));
    part(() => { line(13 + sh, 3, 18 + sh, 2, "#a9562a"); });
    part(() => {
      rect(7 + sh, 2, 7, 1, "#e4ecf8");
      rect(7 + sh, 3, 7, 1, "#8c98bc");
      rect(8 + sh, 4, 5, 1, "#bcc8e0");
      for (let x = 9; x < 13; x += 2) put(x + sh, 3, "#4c5878");
    });
    for (let i = 0; i < 8; i++) {
      const p = (f / 24 + (i * 0.618) % 1) % 1;
      const x = 10 + Math.round(((i * 7) % 9 - 4) * (0.6 + p * 0.5));
      dot(x, 6 + Math.round(p * 3), i % 3 ? "#b8c4dc" : "#8c98bc");
    }
    if (f % 16 < 7) { dot(3, 8, "#ffffff"); dot(2, 8, "#ffb020"); dot(4, 8, "#ffb020"); dot(3, 7, "#ffb020"); dot(3, 9, "#ffb020"); }
    if ((f + 8) % 16 < 7) { dot(19, 7, "#ffffff"); dot(18, 7, "#ffb020"); dot(20, 7, "#ffb020"); dot(19, 6, "#ffb020"); dot(19, 8, "#ffb020"); }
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
return beignet_8bit;
}
]);
