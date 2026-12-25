window.pixelBatch("4511-8bit",[
function(){
const zaisu_8bit = (() => {
  // 座椅子　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(x, y, c);
      }
    }
    p.forEach((a, i) => line(a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  poly([[2, 16], [11, 19], [19, 16], [19, 17], [11, 20], [2, 17]], "#2c6c3c");
  poly([[2, 16], [10, 13], [19, 16], [11, 19]], "#c8d880");
  line(6, 16, 10, 17, "#a0b458"); line(12, 17, 16, 16, "#a0b458");
  const c = (f + 8) % 48;
  let r = 0;
  if (c >= 16 && c < 22) r = (c - 16) / 6;
  else if (c >= 22 && c < 34) r = 1;
  else if (c >= 34 && c < 42) r = 1 - (c - 34) / 8;
  if (c === 22 || c === 23) r = 0.9;
  const bx = Math.round(2 * r), by = Math.round(5 * r);
  poly([[10, 11], [15, 13], [17 + bx, 4 + by], [16 + bx, 2 + by], [12 + bx, 2 + by], [11 + bx, 3 + by]], "#3c5cbc");
  line(12 + bx, 3 + by, 15 + bx, 3 + by, "#8cacf4");
  line(11 + bx * 0.5, 6 + by * 0.5, 15 + bx * 0.5, 7 + by * 0.5, "#24388c");
  poly([[4, 13], [10, 15], [10, 17], [4, 15]], "#24388c");
  poly([[10, 15], [15, 13], [15, 15], [10, 17]], "#1c2c6c");
  poly([[4, 13], [9, 11], [15, 13], [10, 15]], "#5c80d8");
  line(9, 11, 15, 13, "#251728");
  put(8, 13, "#24388c"); put(11, 13, "#24388c");
  put(15, 13, "#aab0c4");
  if (c >= 22 && c < 28) {
    const d = Math.floor((c - 22) / 3);
    fx(18 + d, 7, "#f89820"); fx(19, 6 - d, "#f89820"); fx(19, 12, "#f89820"); fx(20, 13 - d, "#f89820");
  }
  if (c < 12) spark(3, 6, c % 6 < 3 ? 1 : 0, "#f0b828", "#ffe27a");
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return zaisu_8bit;
},
function(){
const thai_tea_8bit = (() => {
  // タイティー　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  ell(10.5, 18.5, 7, 1.4, "#b48040");
  rect(6, 4, 10, 14, "#f07818");
  rect(7, 18, 8, 1, "#a8d0e8");
  rect(14, 9, 2, 9, "#c85408");
  rect(6, 14, 1, 4, "#ffa030");
  for (let x = 6; x < 16; x++) {
    const u = (x - 10.5) / 5;
    const edge = Math.round(6.5 + Math.sin(u * 4 + ph * 2) * 1.1 + Math.sin(u * 9 - ph) * 0.5);
    for (let y = 4; y <= edge; y++) put(x, y, x > 13 ? "#f0d8b0" : "#fff6e4");
    put(x, edge + 1, "#ffbc60");
  }
  for (let k = 0; k < 10; k++) {
    const q = k / 10, a = q * Math.PI * 4 + ph * 2, rad = 3.6 * (1 - q * 0.7);
    put(10.5 + Math.cos(a) * rad, 12 + q * 2 + Math.sin(a) * rad * 0.4, "#ffe4bc");
  }
  for (const [x, y, p] of [[7, 6, 0], [11, 7, 2], [8, 14, 4], [12, 13, 1]]) {
    const yy = y + Math.round(Math.sin(ph * 2 + p) * 0.7);
    rect(x, yy, 2, 2, y < 10 ? "#cce8f8" : "#ffc070");
    put(x, yy, "#ffffff");
  }
  rect(6, 3, 10, 1, "#d8f0fc");
  line(12, 9, 13, 3, "#20b078"); line(13, 2, 17, 2, "#38d090"); put(13, 3, "#38d090");
  line(7, 8, 7, 12, "#fff0d8"); put(7, 14, "#ffffff");
  for (let i = 0; i < 2; i++) {
    const q = (f / N + i / 2) % 1;
    fx(i ? 17 : 4, Math.round(8 + i * 3 + q * 6), "#68b8ec");
  }
  if (f % 24 < 8) spark(3, 5, f % 8 < 4 ? 1 : 0, "#f89830", "#ffd890");
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return thai_tea_8bit;
},
function(){
const tsunami_tower_8bit = (() => {
  // 津波避難タワー　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  rect(3, 19, 15, 1, "#77747e");
  line(8, 11, 8, 18, "#44689c"); line(11, 11, 11, 18, "#44689c");
  line(5, 11, 3, 18, "#8cbcf0"); line(13, 11, 15, 18, "#6498d8");
  line(5, 12, 13, 15, "#5080c0"); line(13, 12, 5, 15, "#5080c0");
  line(4, 16, 14, 18, "#5080c0"); line(14, 16, 4, 18, "#5080c0");
  line(4, 15, 14, 15, "#c8dcf8");
  for (let i = 0; i < 5; i++) rect(15 + i, 11 + i * 2, 2, 2, i % 2 ? "#a8b0c8" : "#dce4f4");
  line(16, 9, 20, 16, "#d83040"); put(16, 10, "#d83040"); put(20, 17, "#d83040");
  rect(3, 9, 14, 2, "#dce4f4"); rect(3, 10, 14, 1, "#a8b0c8");
  for (const x of [5, 9, 13]) put(x, 10, "#d83040");
  for (const x of [3, 6, 11, 16]) put(x, 8, "#5080c0");
  rect(3, 7, 14, 1, "#8cbcf0");
  for (const [x, c] of [[6, "#ff9c32"], [9, "#38b860"]]) {
    rect(x, 5, 2, 2, "#f0b080"); rect(x, 7, 2, 2, c); put(x + 1, 5, "#251728");
  }
  const on = f % 12 < 6;
  rect(12, 6, 4, 1, "#a8b0c8");
  rect(12, 4, 4, 2, on ? "#ff3c3c" : "#a81c28"); rect(13, 3, 2, 1, on ? "#ff3c3c" : "#a81c28");
  put(12 + Math.floor(f / 3) % 4, 4, on ? "#ffffff" : "#ff9088");
  if (on) {
    fx(10, 4, "#ffb020"); fx(11, 1, "#ffb020"); fx(16, 1, "#ffb020"); fx(18, 4, "#ffb020"); fx(17, 4, "#ff5a40");
  }
  line(2, 2, 2, 8, "#dce4f4");
  for (let u = 0; u < 6; u++) {
    const w = Math.round(Math.sin(u / 1.2 - ph * 6) * 0.6 * Math.min(1, u / 2));
    for (let v = 0; v < 4; v++) put(3 + u, 2 + v + w, (u < 3) === (v < 2) ? "#ee3848" : "#ffffff");
  }
  for (let x = 1; x < 21; x++) {
    if (x > 2 && x < 17) continue;
    const y = Math.round(19 + Math.sin(x * 1.1 - ph * 4) * 0.6);
    fx(x, y - 1, "#ffffff"); fx(x, y, "#48b4ec"); fx(x, y + 1, "#2478c8");
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return tsunami_tower_8bit;
},
function(){
const flower_bouquet_8bit = (() => {
  // 花束ブーケ　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(x, y, c);
      }
    }
    p.forEach((a, i) => line(a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  for (const [x, y, dx, dy] of [[5, 8, -1, -1], [16, 8, 1, -1], [5, 11, -1, 0], [16, 11, 1, 0], [9, 4, -0.5, -1]]) {
    line(x, y, x + dx * 3, y + dy * 3, "#3c9838"); line(x, y + 1, x + dx * 2, y + 1 + dy * 2, "#64c048");
  }
  ell(10.5, 9, 7, 4, "#3c9838");
  const flower = (x, y, i, c, d, core) => {
    const op = Math.max(0, Math.min(1, 0.5 + Math.sin(ph - i * Math.PI * 2 / 7) * 1.2));
    if (op > 0.6) {
      ell(x, y, 2.4, 2.4, c);
      put(x - 2, y - 1, ""); put(x - 1, y - 1, d); put(x + 1, y + 1, d);
      put(x, y, core);
    } else {
      rect(x - 1, y - 1, 3, 3, d); put(x, y - 1, c); put(x - 1, y, c); put(x, y, c);
      if (op > 0.25) { put(x, y - 2, c); put(x + 2, y, c); }
    }
  };
  flower(7, 5, 0, "#ffffff", "#ccd6f0", "#ffc020");
  flower(13, 4, 1, "#ff8cb4", "#e0507c", "#fff0a0");
  flower(4, 9, 2, "#ffe048", "#e8a018", "#c06810");
  flower(17, 9, 3, "#ffffff", "#ccd6f0", "#ffc020");
  flower(10, 8, 5, "#ff8cb4", "#e0507c", "#fff0a0");
  flower(14, 9, 6, "#ffe048", "#e8a018", "#c06810");
  // 薄紙
  poly([[4, 11], [8, 13], [11, 11], [11, 19], [9, 19]], "#e8d0b0");
  poly([[17, 11], [13, 13], [11, 11], [11, 19], [12, 19]], "#fff0d8");
  line(7, 13, 9, 17, "#c8a880"); line(14, 13, 12, 17, "#c8a880");
  const w = Math.round(Math.sin(ph * 2));
  line(10, 15, 7 + w, 19, "#d82840"); line(11, 15, 14 - w, 19, "#d82840");
  rect(6, 13, 4, 3, "#f04058"); rect(12, 13, 4, 3, "#f04058");
  put(7, 14, "#a81830"); put(14, 14, "#a81830"); put(6, 13, "#ff8890"); put(12, 13, "#ff8890");
  rect(10, 14, 2, 2, "#c81c38");
  for (let i = 0; i < 4; i++) {
    const q = (f / N + i / 4) % 1;
    const x = [2, 18, 3, 17][i] + Math.round(Math.sin(q * Math.PI * 4 + i)), y = Math.round(2 + q * 16);
    const c = ["#f8649c", "#ff8cb4", "#f8b818", "#f8649c"][i];
    fx(x, y, c); fx(x + (Math.sin(q * 20) > 0 ? 1 : 0), y + 1, c);
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return flower_bouquet_8bit;
},
function(){
const numbering_stamp_8bit = (() => {
  // ナンバリングスタンプ　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(x, y, c);
      }
    }
    p.forEach((a, i) => line(a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  const c = (f + 40) % 48;
  let d = 0;
  if (c < 6) d = c / 2;
  else if (c < 16) d = 3;
  else if (c < 22) d = 3 - (c - 16) / 2;
  const step = Math.floor(((f + 40) % 48 >= 8 ? f + 40 : f - 8 + 48) / 8) % 6;
  const y = Math.round(d);
  poly([[2, 17], [6, 16], [19, 16], [17, 19], [2, 19]], "#f4ecdc");
  line(2, 19, 17, 19, "#ccc0a8");
  if (c >= 6) {
    for (const x of [14, 17]) { rect(x, 17, 2, 2, "#e02440"); put(x + 1, 17 + (x % 2), "#ff98a0"); }
  }
  ell(8.5, 3.5 + y, 3.4, 1.9, "#3c3454");
  put(7, 2 + y, "#cbc6e4"); put(8, 2 + y, "#8c84ac");
  rect(7, 5 + y, 4, 2, "#2a2440");
  rect(3, 7 + y, 12, 2, "#c4ccdc"); rect(3, 7 + y, 12, 1, "#ffffff");
  rect(3, 9 + y, 2, 6, "#98a2bc"); rect(13, 9 + y, 2, 6, "#98a2bc");
  rect(5, 9 + y, 8, 4, "#dce2f0");
  for (let w = 0; w < 3; w++) {
    const x = 6 + w * 2 + (w > 1 ? 1 : 0);
    const off = (step + w * 2 + (w === 2 && c >= 8 && c < 14 ? c : 0)) % 3;
    put(x, 9 + y + off, "#2a2440"); put(x, 9 + y + (off + 2) % 4, "#2a2440");
  }
  rect(8, 9 + y, 1, 4, "#8890a8"); rect(11, 9 + y, 1, 4, "#8890a8");
  put(4, 11 + y, "#3c3454"); put(13, 11 + y, "#3c3454");
  rect(5, 13 + y, 8, 1, "#98a2bc");
  rect(5, 14 + y, 8, 2, "#a8182c"); rect(5, 14 + y, 8, 1, "#d8344a");
  if (c >= 8 && c < 20) {
    fx(17, 9 + y, "#ff9a20"); fx(18, 10 + y, "#ff9a20"); fx(18, 11 + y, "#ff9a20"); fx(17, 12 + y, "#ff9a20");
    fx(16, 12 + y, "#ff9a20"); fx(17, 13 + y, "#ff9a20");
  }
  if (c >= 6 && c < 12) {
    const k = Math.floor((c - 6) / 3);
    fx(2 - k, 15 - k, "#ffb020"); fx(3 - k, 14 - k, "#ffb020");
  }
  if (c >= 22 && c < 36) spark(17, 5, c % 6 < 3 ? 2 : 1, "#f0b828", "#ffe890");
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return numbering_stamp_8bit;
},
function(){
const desert_bazaar_8bit = (() => {
  // 砂漠の市場通り　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(x, y, c);
      }
    }
    p.forEach((a, i) => line(a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  for (let y = 2; y < 20; y++) {
    for (let x = 4; x < 18; x++) {
      if (y < 9 && ((x - 10.5) / 7.5) ** 2 + ((y - 9) / 7.4) ** 2 > 1) continue;
      put(x, y, y < 6 ? "#f8b060" : y < 9 ? "#ffd080" : "#ffe4a8");
    }
  }
  rect(12, 4, 2, 2, "#fff8e0");
  rect(8, 9, 6, 7, "#e0a064");
  ell(10.5, 8.5, 2.4, 2, "#3ca8b0"); put(10, 7, "#a8ece4"); put(10, 5, "#ffd850");
  rect(10, 12, 2, 4, "#5a2c20");
  poly([[7, 15], [14, 15], [18, 19], [3, 19]], "#c48a58");
  put(9, 17, "#ecc48c"); put(12, 18, "#ecc48c"); put(11, 16, "#a86a40");
  poly([[2, 5], [6, 6], [6, 16], [2, 19]], "#c47c4c");
  poly([[19, 4], [15, 6], [15, 16], [19, 19]], "#a86040");
  rect(3, 8, 2, 3, "#4a2420"); rect(17, 8, 2, 3, "#3c1c1c");
  put(3, 16, "#e0a064"); put(4, 14, "#985838"); put(17, 15, "#884c34");
  const awning = (x, y, w, c1, c2, p) => {
    for (let i = 0; i < w; i++) {
      const stripe = Math.floor(i / 2) % 2 ? c2 : c1;
      put(x + i, y, stripe); put(x + i, y + 1, stripe);
      if ((i + Math.floor((f + p) / 6)) % 3 === 0) put(x + i, y + 2, stripe);
    }
  };
  awning(2, 11, 6, "#cc2840", "#fff4d0", 0);
  awning(14, 10, 6, "#1c86b4", "#fff4d0", 6);
  awning(6, 4, 10, "#9c44ac", "#f49018", 12);
  const pile = (x, c, l) => {
    put(x + 1, 15, l); rect(x, 16, 3, 1, c); put(x + 1, 16, l);
    rect(x - 1, 17, 5, 3, "#a47c48"); rect(x - 1, 17, 5, 1, c); rect(x - 1, 19, 5, 1, "#7a5430");
  };
  pile(4, "#d83828", "#ff7c50");
  pile(15, "#e8a818", "#ffdc50");
  for (const [x, y, p] of [[7, 8, 0], [14, 7, 2]]) {
    const lit = Math.sin(ph * 4 + p) > -0.2;
    put(x, y - 1, "#5a2c20"); rect(x, y, 1, 2, lit ? "#fff070" : "#e89020"); put(x, y + 2, "#5a2c20");
    if (lit) { fx(x - 1, y, "#ffc040"); fx(x + 1, y, "#ffc040"); }
  }
  for (let i = 0; i < 3; i++) {
    const q = (f / N + i / 3) % 1;
    fx(Math.round(7 + q * 7 + i), Math.round(13 + Math.sin(q * Math.PI * 2 + i) * 1.4), "#fffbe0");
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return desert_bazaar_8bit;
},
function(){
const sumo_dohyo_8bit = (() => {
  // 相撲の土俵　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(x, y, c);
      }
    }
    p.forEach((a, i) => line(a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  poly([[3, 13], [18, 13], [20, 19], [1, 19]], "#d49858");
  rect(2, 18, 18, 2, "#a86c3c");
  ell(10.5, 15.5, 7, 2.6, "#f4d478");
  ell(10.5, 15.5, 5, 1.4, "#e8b470");
  for (const [x, y] of [[4, 15], [6, 14], [9, 13], [13, 13], [16, 15], [14, 17], [10, 18], [7, 17]]) put(x, y, "#c89838");
  rect(9, 15, 1, 2, "#ffffff"); rect(12, 15, 1, 2, "#ffffff");
  poly([[2, 6], [7, 2], [14, 2], [19, 6]], "#2c8c58");
  line(6, 4, 8, 3, "#60c888"); for (const x of [6, 10, 14]) line(x, 4, x, 5, "#1c6840");
  rect(7, 2, 8, 1, "#c88c48"); put(6, 2, "#f4d478"); put(15, 2, "#f4d478");
  rect(2, 6, 18, 1, "#e8b468");
  rect(3, 7, 16, 2, "#8038b8");
  for (const x of [5, 9, 12, 16]) put(x, 7, "#ffffff");
  const COL = [["#18a050", "#50d878"], ["#e02434", "#ff7068"], ["#e4e8f4", "#ffffff"], ["#3c3450", "#6c6484"]];
  [3, 6, 15, 18].forEach((x, i) => {
    const s = Math.round(Math.sin(ph * 2 + i * 1.3) * 0.8);
    const len = i === 1 || i === 2 ? 11 : 13;
    line(x, 9, x, len - 2, COL[i][0]);
    put(x, len - 1, "#ffd040");
    rect(x - (s < 0 ? 1 : 0), len, 1 + Math.abs(s), 2, COL[i][0]);
    put(x + s, len + 2, COL[i][0]); put(x, len, COL[i][1]);
  });
  for (let i = 0; i < 12; i++) {
    const q = (f / 24 + i * 0.083) % 1;
    const x = Math.round(10.5 + (i - 5.5) * (0.4 + q * 0.8)), y = Math.round(15 - Math.sin(q * Math.PI) * (3 + (i * 7) % 4) + q * 2);
    fx(x, y, "#ffffff");
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return sumo_dohyo_8bit;
},
function(){
const rainbow_bridge_8bit = (() => {
  // 虹の架け橋　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  const bob = Math.round(Math.sin(ph) * 0.7);
  const BANDS = ["#f43848", "#ff9028", "#ffe038", "#40cc58", "#30b8f0", "#3c64e0", "#9c50d8"];
  const LIT = ["#ff98a0", "#ffc880", "#fff4a8", "#a8f0a8", "#a8e8ff", "#90acff", "#d4a0ff"];
  for (let y = 3; y <= 16; y++) {
    for (let x = 1; x <= 20; x++) {
      const dx = x - 10.5, dy = y - 15, d = Math.hypot(dx, dy);
      if (d > 10 || d <= 3) continue;
      const i = Math.min(6, Math.floor(10 - d));
      const a = Math.atan2(dy, dx) / Math.PI;
      const m = (((a * 6 - f / 8 + i * 0.12) % 3) + 3) % 3;
      put(x, y, m < 0.5 ? LIT[i] : BANDS[i]);
    }
  }
  for (const [cx, s] of [[5, 1], [16, -1]]) {
    const y = 15 + bob * s;
    art(["..www..", ".wwwww.", "wwwwwww", "wwwwwww", ".sssss."], cx - 3, y - 2, { w: "#ffffff", s: "#c0ccf0" });
    put(cx - 1, y, "#3c4478"); put(cx + 1, y, "#3c4478");
    put(cx - 2, y + 1, "#ffa0b8"); put(cx + 2, y + 1, "#ffa0b8");
  }
  for (const [x, y, p] of [[3, 7, 0], [6, 3, 5], [16, 3, 9], [19, 8, 2], [10, 14, 11], [11, 19, 3]]) {
    const c = (f + p) % 16;
    const yy = y - Math.floor(c / 8);
    if (c < 3) fx(x, yy, "#f8b820");
    else if (c < 7) spark(x, yy, 1, "#f8b820", "#ffe878");
    else if (c < 9) fx(x, yy, "#f8b820");
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return rainbow_bridge_8bit;
},
function(){
const gamelan_gong_8bit = (() => {
  // ガムランの鐘　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }

  function scene(f) {
  const beat = Math.floor(f / 8) % 3, c = f % 8;
  const big = f % 48 < 8;
  rect(3, 4, 2, 11, "#c42830"); rect(17, 4, 2, 11, "#c42830");
  rect(3, 9, 2, 1, "#f0b828"); rect(17, 9, 2, 1, "#f0b828");
  rect(2, 3, 18, 2, "#e03c3c"); rect(2, 4, 18, 1, "#f0b828");
  rect(8, 2, 6, 1, "#e03c3c"); rect(10, 2, 2, 1, "#ffe060");
  put(2, 2, "#ffe060"); put(19, 2, "#ffe060");
  put(8, 5, "#a86818"); put(13, 5, "#a86818");
  ell(10.5, 8.5, 3.6, 3.6, big ? "#f8c838" : "#c88c28");
  ell(10.5, 8.5, 2.5, 2.5, big ? "#ffe868" : "#e8b040");
  rect(10, 8, 2, 2, big ? "#ffffff" : "#ffe488");
  put(8, 7, "#ffe488"); put(9, 6, "#ffe488");
  rect(2, 16, 18, 3, "#c42830"); rect(2, 16, 18, 1, "#f0b828");
  rect(3, 19, 2, 1, "#8a1420"); rect(17, 19, 2, 1, "#8a1420");
  for (const x of [5, 10, 15]) put(x + 1, 17, "#ffd850");
  [3, 9, 15].forEach((x, i) => {
    const hit = beat === i && c < 4;
    const y = 14 + (hit && c < 2 ? 1 : 0);
    rect(x, y, 4, 16 - y, "#c87c28");
    rect(x, y, 4, 1, "#f0a840");
    rect(x + 1, y - 1, 2, 1, hit ? "#fff4a0" : "#a86020");
  });
  [3, 9, 15].forEach((x, i) => {
    const up = beat === i ? [0, 0, 1, 1, 2, 2, 2, 2][c] : (beat + 1) % 3 === i ? [2, 2, 2, 2, 2, 2, 1, 0][c] : 2;
    const y = 12 - up;
    line(x + 2, y, x + 4, y - 2, "#f0b828");
    rect(x + 1, y, 2, 1, "#ffffff");
    if (beat === i && c < 6) {
      const r = 1 + Math.floor(c / 2), col = c < 3 ? "#ffd830" : "#ffa820";
      fx(x + 1 - r, 13, col); fx(x + 2 + r, 13, col); fx(x + 1 - r, 14 - r, col); fx(x + 2 + r, 14 - r, col);
    }
  });
  if (big) {
    const r = 4 + Math.floor((f % 8) / 3);
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2;
      if (k % 2) fx(10.5 + Math.cos(a) * r, 8.5 + Math.sin(a) * r, "#ffd030");
    }
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return gamelan_gong_8bit;
},
function(){
const beach_ball_8bit = (() => {
  // ビーチボール　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭線を付けない粒・きらめき
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
  const u = (f % 24) / 24;
  const h = 4 * u * (1 - u);
  const near = u < 0.09 || u > 0.91;
  const rx = near ? 7.4 : h > 0.5 ? 6.2 : 6.5, ry = near ? 5.4 : h > 0.5 ? 6.7 : 6.5;
  const cy = 17 - ry - Math.round(h * 3);
  const spin = f / 48 * Math.PI * 2;
  const sw = 6 - h * 3;
  for (let x = Math.round(10.5 - sw); x <= Math.round(10.5 + sw); x++) fx(x, 20, h > 0.5 ? "#98a0bc" : "#545c80");
  const COL = [["#ff4c54", "#c82038"], ["#ffffff", "#c4ccdc"], ["#3894f0", "#1c58b0"], ["#ffd838", "#e09818"]];
  for (let y = 1; y < 20; y++) {
    for (let x = 1; x < 21; x++) {
      const nx = (x - 10.5) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const a = nx * Math.cos(0.38) + ny * Math.sin(0.38), b = -nx * Math.sin(0.38) + ny * Math.cos(0.38);
      const zz = b * Math.sin(0.55) + nz * Math.cos(0.55), yy = b * Math.cos(0.55) - nz * Math.sin(0.55);
      const lon = Math.atan2(a, zz) + spin;
      let k = Math.floor((((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 8) % 4;
      if (yy < -0.9) k = 1;
      put(x, y, COL[k][nx * 0.6 + ny * 0.8 > 0.45 ? 1 : 0]);
    }
  }
  put(10.5 - rx * 0.5, cy - ry * 0.5, "#ffffff"); put(10.5 - rx * 0.5 + 1, cy - ry * 0.5, "#ffffff");
  put(10.5 - rx * 0.5, cy - ry * 0.5 + 1, "#ffffff");
  if (near) {
    for (const [x, y] of [[2, 17], [1, 16], [19, 17], [20, 16], [1, 19], [2, 19], [19, 19], [20, 19]]) fx(x, y, "#ffa818");
  } else if (u < 0.35) {
    for (const x of [6, 11, 15]) { fx(x, Math.round(cy + ry + 2), "#6c94d8"); fx(x, Math.round(cy + ry + 3), "#8ab0e8"); }
  }
}

  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return beach_ball_8bit;
}
]);
