window.pixelBatch("4741-8bit",[
function(){
const neck_fan_8bit = (() => {
  // 首かけ扇風機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const bob = Math.round(Math.sin(ph) * 0.6);
    group(() => {
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, v = 1 - u;
        const x = v * v * v * 5.5 + 3 * v * v * u * 2 + 3 * v * u * u * 22 + u * u * u * 18.5;
        const y = v * v * v * 11 + 3 * v * v * u * 23 + 3 * v * u * u * 23 + u * u * u * 11 + bob;
        ell(x, y, 2, 2, (px, py) => (py < y ? "#c4e8f4" : "#98cce4"));
      }
    });
    for (const [x, s] of [[6, -1], [18, 1]]) {
      group(() => { ell(x, 10.5 + bob, 3.4, 3.6, "#98cce4"); });
      rect(x - 2, 9 + bob, 5, 3, "#243a5c"); rect(x - 1, 8 + bob, 3, 5, "#243a5c");
      const step = Math.floor(f / 2) % 2;
      for (const [dx, dy] of step ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + dx, 10 + bob + dy, "#c4e8f4");
      put(x, 10 + bob, "#ecfbff");
      const on = (f + (s > 0 ? 6 : 0)) % 12 < 7;
      put(x + s, 14 + bob, on ? "#a6ff70" : "#2c6a3a");
      for (let j = 0; j < 2; j++) {
        const u = (t * 3 + j / 2 + (s > 0 ? 0.15 : 0)) % 1;
        const y0 = 6.5 - u * 3;
        for (let k = 0; k < 3; k++) fx(x - 2 + j * 4 + (k === 1 ? (s > 0 ? 1 : -1) : 0), y0 - k, k === 2 ? "#82bce8" : "#3465c4");
      }
    }
    put(12, 19 + bob, "#3465c4"); put(11, 19 + bob, "#ffffff"); put(13, 19 + bob, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return neck_fan_8bit;
},
function(){
const fruit_punch_bowl_8bit = (() => {
  // フルーツポンチ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const half = y => 9 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 10) / 9.4, 2)));
    group(() => {
      rect(10, 18, 5, 3, "#82bce8");
      rect(7, 20, 11, 2, "#aedcf8");
    });
    group(() => {
      for (let y = 10; y <= 18; y++) {
        const w = half(y);
        for (let x = Math.ceil(12 - w); x <= Math.floor(12 + w); x++) put(x, y, x < 12 - w + 1.5 ? "#e4f6ff" : "#aedcf8");
      }
    });
    for (let y = 11; y <= 17; y++) {
      const w = half(y) - 1.4;
      for (let x = Math.ceil(12 - w); x <= Math.floor(12 + w); x++) put(x, y, x < 12 - w * 0.6 ? "#f4485a" : x > 12 + w * 0.6 || y > 15 ? "#a81634" : "#d8283e");
    }
    group(() => {
      line(14, 11, 19, 4, "#d2d6e4"); line(15, 11, 19, 5, "#a7abc0");
      rect(19, 3, 3, 2, "#a7abc0");
    });
    const fruit = [[6, 10, "#ffcb3d", "#fff09a"], [10, 11, "#8cd050", "#d4f490"], [15, 10, "#ffa030", "#ffd890"],
      [8, 14, "#f4ecd0", "#ffffff"], [14, 14, "#ffcb3d", "#fff09a"]];
    fruit.forEach(([x, y, c, hi], i) => {
      const b = Math.round(Math.sin(ph * 2 + i * 1.7) * 0.7);
      group(() => { rect(x, y + b, 3, 2, c); rect(x, y + b - 1, 3, 1, hi); }, "#6a0c24");
    });
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i / 4) % 1;
      fx(6 + i * 4 + Math.round(Math.sin(u * 8 + i) * 0.6), 17 - u * 5, "#ffc0c8");
    }
    for (let x = 3; x <= 21; x++) {
      const nx = (x - 12) / 9.4;
      const y = 10 + Math.round(2 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      put(x, y, x < 11 ? "#ffffff" : "#aedcf8");
    }
    put(5, 14, "#ffffff"); put(6, 16, "#ffffff"); put(7, 17, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return fruit_punch_bowl_8bit;
},
function(){
const moss_terrarium_8bit = (() => {
  // ガラスのテラリウム　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => { poly([[12, 3], [22, 9], [20, 19], [5, 19], [3, 9]], (x, y) => ((x + y) % 11 < 2 ? "#e4f6ff" : x > 16 ? "#a0d0e8" : "#c4e8f4")); });
    for (let x = 5; x <= 19; x++) {
      const y = Math.round(17 - Math.max(0, 1 - Math.pow((x - 10) / 6, 2)) * 5 - Math.max(0, 1 - Math.pow((x - 17) / 4, 2)) * 3);
      for (let j = y; j <= 16; j++) put(x, j, j === y ? "#a6e070" : (x * 11 + j * 7) % 5 === 0 ? "#23653a" : "#3a8f45");
    }
    rect(5, 17, 15, 2, "#75401f"); put(7, 17, "#a5602a"); put(12, 18, "#a5602a"); put(16, 17, "#a5602a");
    for (const [x, y, l, k] of [[8, 13, 5, 0], [10, 12, 6, 1], [17, 14, 4, 3]]) {
      const s = Math.round(Math.sin(ph + k * 0.9));
      line(x, y, x + s, y - l + 2, "#23653a");
      line(x + s, y - l + 2, x + s + (k % 2 ? 1 : -1), y - l, "#3a8f45");
    }
    rect(14, 15, 2, 2, "#ffffff"); put(16, 16, "#b6bcd6");
    rect(6, 15, 2, 1, "#ecd6b4");
    put(12, 12, "#fcecd0"); put(12, 13, "#fcecd0"); rect(11, 11, 3, 1, "#d4323a"); put(12, 10, "#ee5146");
    for (const [a, b, c, d] of [[12, 3, 3, 9], [12, 3, 21, 9], [3, 9, 5, 18], [21, 9, 19, 18], [12, 3, 8, 9], [12, 3, 16, 9], [3, 9, 8, 9], [21, 9, 16, 9]]) {
      line(a, b, c, d, "#362c48");
    }
    group(() => { rect(4, 19, 17, 3, "#221a30"); });
    rect(5, 19, 15, 1, "#766c8c"); rect(10, 21, 5, 1, "#ffcb3d");
    rect(11, 3, 3, 1, "#ffcb3d");
    for (const [x0, y0, y1, o] of [[5, 10, 17, 0], [19, 9, 15, 0.5]]) {
      const u = (t + o) % 1;
      const y = y0 + (y1 - y0) * u * u;
      fx(x0, y - 1, "#ffffff"); fx(x0, y, "#4f93e6"); fx(x0, y + 1, "#2a3f98");
    }
    fx(9, 7, "#ffffff"); fx(8, 8, "#ffffff");
    if (f % 24 < 8) spark(17, 7, "#4f93e6");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return moss_terrarium_8bit;
},
function(){
const fencing_mask_8bit = (() => {
  // フェンシングのマスク　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const hit = t >= 0.4 && t < 0.72;
    const shake = t >= 0.4 && t < 0.5 ? f % 2 : 0;
    const cx = 10 - shake;
    group(() => { poly([[cx - 6, 14], [cx + 7, 14], [cx + 8, 18], [cx + 4, 22], [cx - 3, 22], [cx - 7, 18]], "#d8def0"); });
    line(cx, 17, cx, 21, "#8f93b4"); line(cx - 5, 18, cx - 2, 20, "#b6bcd6"); line(cx + 5, 18, cx + 2, 20, "#b6bcd6");
    group(() => { ell(cx, 10, 7.4, 7.6, (x, y, nx, ny) => (nx + ny < -0.3 ? "#d2d6e4" : nx + ny > 0.6 ? "#585874" : "#a7abc0")); });
    ell(cx, 10.5, 5.6, 6.2, (x, y, nx, ny) => {
      const lit = nx + ny < -0.2;
      return (x + y) % 2 ? (lit ? "#d2d6e4" : "#7d8098") : (lit ? "#585874" : "#221a30");
    });
    rect(cx, 3, 1, 4, "#d2d6e4");
    rect(cx - 7, 10, 1, 3, "#d2d6e4"); rect(cx + 7, 10, 1, 3, "#7d8098");
    group(() => { rect(cx - 5, 16, 11, 2, "#3465c4"); });
    rect(cx - 1, 16, 3, 1, "#ffffff"); put(cx, 16, "#d4323a");
    group(() => { rect(17, 3, 5, 4, "#221a30"); rect(19, 7, 1, 2, "#362c48"); });
    rect(18, 4, 3, 2, hit ? "#54e05c" : "#1c4428"); put(18, 4, hit ? "#e8ffd8" : "#4a7a52");
    if (hit) {
      const r = f % 4 < 2 ? 0 : 1;
      fx(15 - r, 3, "#2c9a44"); fx(15 - r, 6, "#2c9a44"); fx(17, 8 + r, "#2c9a44"); fx(22, 8 + r, "#2c9a44");
    }
    let u;
    if (t < 0.4) u = Math.pow(t / 0.4, 2);
    else if (t < 0.55) u = 1;
    else u = Math.max(0, 1 - (t - 0.55) / 0.3);
    const tx = Math.round(18 - u * 4), ty = Math.round(14 - u * 2);
    group(() => {
      line(tx, ty, tx + 3, ty + 3, "#ffffff"); line(tx + 1, ty, tx + 3, ty + 2, "#b6bcd6");
      rect(tx + 2, ty + 3, 3, 2, "#ffcb3d");
      rect(tx + 3, ty + 5, 2, 3, "#362c48");
    });
    put(tx, ty, "#ffcb3d");
    if (hit && t < 0.58) {
      spark(tx - 1, ty - 1, "#ffd83c");
      if (f % 4 < 2) { fx(tx - 3, ty - 1, "#ffd83c"); fx(tx - 1, ty - 3, "#ffd83c"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return fencing_mask_8bit;
},
function(){
const saiga_8bit = (() => {
  // サイガ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        if (ex * ex + ey * ey <= r * r) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const p = ph * 2;
    const bob = Math.round(Math.sin(p) * 0.7);
    const leg = (hx, off, c) => {
      const a = p + off;
      const x = Math.round(hx + Math.sin(a) * 2), y = 20 - Math.round(Math.max(0, Math.cos(a)) * 2);
      group(() => {
        line(hx, 15 + bob, x, y, c);
        rect(x, y + 1, 2, 1, "#362c48");
      });
    };
    leg(6, 1.2, "#7a4a30");
    leg(11, 3.9, "#7a4a30");
    group(() => {
      ell(3.5, 11 + bob, 1.2, 1.5, "#fcecd0");
      ell(8, 13 + bob, 5.2, 3.2, (x, y, nx, ny) => (ny < -0.45 ? "#e4b474" : ny > 0.4 ? "#fcecd0" : "#c89058"));
      seg(11, 12 + bob, 13, 10 + bob, 1.6, "#c89058");
    });
    leg(4, 0, "#c89058");
    leg(9, 2.7, "#c89058");
    for (const [x, c] of [[16, "#c87814"], [12, "#f0a828"]]) {
      group(() => { line(x, 7 + bob, x, 5 + bob, c); line(x, 4 + bob, x - 1, 3 + bob, c); });
      put(x - 1, 3 + bob, "#fff0a8"); put(x, 5 + bob, "#8a4a0c");
    }
    group(() => { ell(14, 9 + bob, 3.4, 3, "#e4b474"); });
    const puff = Math.sin(ph * 4) > 0.3 ? 1 : 0;
    group(() => {
      seg(17, 9 + bob, 19, 11 + bob, 1.6, "#e4b474");
      ell(19, 12.5 + bob, 2.2 + puff * 0.6, 2.6, "#e4b474");
    });
    put(17, 8 + bob, "#e4b474"); put(18, 9 + bob, "#f6d49c");
    put(18, 14 + bob, "#4a2418"); put(20, 14 + bob, "#4a2418"); if (puff) put(18, 13 + bob, "#4a2418");
    group(() => { line(11, 7 + bob, 9, 5 + bob, "#c89058"); line(11, 6 + bob, 10, 5 + bob, "#ec8b98"); });
    rect(14, 8 + bob, 2, 2, "#251728"); put(14, 8 + bob, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const u = (t * 3 + i / 4) % 1;
      const x = 6 - u * 4, y = 21 - u * 1.5 - (i % 2);
      fx(x, y, "#b07e50"); if (u < 0.5) fx(x + 1, y, "#eac68a");
    }
    for (let i = 0; i < 2; i++) {
      const u = (t * 2 + i / 2) % 1;
      fxLine(2 + (1 - u) * 2, 6 + i * 3, 4 + (1 - u) * 2, 6 + i * 3, "#5b95cc");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return saiga_8bit;
},
function(){
const kicho_screen_8bit = (() => {
  // 几帳　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => { rect(11, 3, 3, 17, "#362c48"); });
    group(() => { poly([[6, 19], [19, 19], [22, 22], [3, 22]], "#221a30"); });
    rect(6, 19, 13, 1, "#766c8c"); rect(4, 21, 17, 1, "#e2a526");
    const silk = [["#d494ac", "#f4bcc8", "#ffe0e2"], ["#e0c894", "#fae8b8", "#fffbe4"]];
    for (let p = 0; p < 5; p++) {
      const x0 = Math.round(3 + p * 3.6);
      const sway = y => Math.round(Math.sin(ph - (y - 6) / 11 * 2.4 - p * 0.55) * 1.3 * Math.pow((y - 6) / 11, 2));
      group(() => {
        const hem = 17 + Math.round(Math.sin(ph - p * 1.1) * 0.8);
        for (let y = 6; y <= hem; y++) {
          for (let i = 0; i < 4; i++) {
            const v = Math.sin(i * 1.6 + (y - 6) * 0.3 + ph);
            put(x0 + i + sway(y), y, y === hem ? "#2b968a" : silk[p % 2][v > 0.45 ? 2 : v > -0.45 ? 1 : 0]);
          }
        }
      }, "#99506e");
      for (let y = 6; y <= 13; y++) put(x0 + 1 + sway(y) + (y > 10 ? Math.round(Math.sin(ph * 2 + p) * 0.7) : 0), y, y === 10 ? "#ffcb3d" : "#d4323a");
      put(x0 + 2 + sway(15), 15 - (p % 2), p % 2 ? "#3a8f45" : "#ffffff");
    }
    group(() => { rect(3, 4, 19, 2, "#221a30"); });
    rect(5, 4, 15, 1, "#766c8c");
    rect(3, 3, 2, 3, "#ffcb3d"); rect(20, 3, 2, 3, "#e2a526");
    rect(11, 3, 3, 1, "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return kicho_screen_8bit;
},
function(){
const mist_cooler_8bit = (() => {
  // 街角のミスト冷却塔　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => { ell(11.5, 20.5, 5, 1.6, "#a7abc0"); });
    group(() => { rect(10, 8, 4, 13, "#a7abc0"); });
    rect(10, 9, 1, 11, "#ffffff"); rect(11, 9, 1, 11, "#d2d6e4"); rect(13, 9, 1, 11, "#7d8098");
    rect(10, 17, 4, 1, "#4f93e6");
    put(12, 14, f % 16 < 8 ? "#a6ff70" : "#2c6a3a");
    group(() => {
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2;
        rect(Math.round(11.5 + Math.cos(a) * 6), Math.round(7 + Math.sin(a) * 2.2), 2, 2, Math.sin(a) < 0 ? "#d2d6e4" : "#a7abc0");
      }
      rect(11, 7, 2, 2, "#ffffff");
      rect(6, 8, 13, 1, "#7d8098");
    });
    for (const x of [7, 10, 14, 17]) put(x, 9, "#3465c4");
    const grow = 0.75 + 0.25 * Math.sin(ph);
    ["#ff6a70", "#ffe03c", "#48acec"].forEach((c, k) => {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        if (u > grow) break;
        const a = Math.PI * (1 + u);
        fx(17.5 + Math.cos(a) * (4.4 - k), 19 + Math.sin(a) * (4.4 - k), c);
      }
    });
    for (let i = 0; i < 12; i++) {
      const u = (t * 2 + i * 0.137) % 1;
      const s = i % 2 ? 1 : -1;
      const x = 11.5 + s * (6 + u * (2 + (i % 5) * 0.7)), y = 9 + u * (1 + (i % 7) * 1.1) - Math.sin(u * Math.PI) * 2;
      fx(x, y, "#82bce8");
      if (u > 0.25 && u < 0.75) { fx(x + s, y, "#aedcf8"); fx(x, y - 1, "#e4f6ff"); }
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 3 + i / 4) % 1;
      const x = 11.5 + (i - 1.5) * (2 + u * 2), y = 5 - u * 3 + u * u * 1.5;
      fx(x, y, "#4f93e6");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return mist_cooler_8bit;
},
function(){
const ginkgo_avenue_8bit = (() => {
  // 黄金の銀杏並木　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const yl = ["#8a5a0c", "#c48a10", "#eab81c", "#ffda38", "#fff184"];
    rect(3, 3, 18, 4, "#5b95cc"); rect(3, 7, 18, 3, "#82bce8"); rect(3, 10, 18, 3, "#aedcf8");
    rect(3, 13, 18, 9, (x, y) => ((x * 7 + y * 11) % 13 < 3 ? yl[3] : (x * 5 + y * 3) % 11 < 3 ? yl[1] : yl[2]));
    rect(10, 6, 5, 2, "#ffffff"); rect(12, 5, 2, 1, "#ffffff");
    poly([[11, 13], [13, 13], [19, 22], [5, 22]], (x, y) => (y < 16 ? "#c8c0c8" : "#aaa2b2"));
    line(10, 13, 4, 21, "#fae4b0"); line(13, 13, 20, 21, "#fae4b0");
    put(12, 15, "#ffffff"); put(12, 17, "#ffffff"); rect(12, 19, 1, 2, "#ffffff");
    const tree = (cx, cy, r, h) => group(() => {
      rect(cx, Math.round(cy + r), 1, h, "#75401f");
      ell(cx, cy, r, r * 1.2, (x, y, nx, ny) => {
        const n = (x * 17 + y * 31 + (x * y) % 5) % 11;
        const v = 0.68 - 0.3 * nx - 0.42 * ny + (n < 2 ? 0.25 : n > 8 ? -0.22 : 0);
        return yl[Math.max(1, Math.min(4, Math.floor(v * 5)))];
      });
    }, "#6a3c10");
    const s = Math.round(Math.sin(ph) * 0.6);
    tree(9, 10.5, 1.6, 2);
    tree(15, 10.5, 1.6, 2);
    tree(5 + s, 9, 3, 6);
    tree(19 - s, 9, 3, 6);
    for (let i = 0; i < 9; i++) {
      const u = (t + i * 0.618) % 1;
      const x = 4 + (i * 7) % 16 + Math.round(Math.sin(ph * 2 + i * 2)), y = 4 + u * 17;
      const flip = Math.floor(t * 8 + i) % 2;
      fx(x, y, yl[3]); fx(x + 1, y, flip ? yl[4] : yl[1]); fx(flip ? x : x + 1, y + 1, yl[0]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return ginkgo_avenue_8bit;
},
function(){
const oxbow_lake_8bit = (() => {
  // 三日月湖　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        if (ex * ex + ey * ey <= r * r) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => {
      poly([[3, 16], [7, 19], [18, 19], [22, 16], [22, 19], [18, 22], [7, 22], [3, 19]], (x, y) => ((x * 3 + y * 7) % 11 < 2 ? "#cf8840" : x > 17 ? "#4a2418" : "#a5602a"));
    });
    group(() => {
      poly([[7, 3], [18, 3], [22, 7], [22, 16], [18, 20], [7, 20], [3, 16], [3, 7]], (x, y) => {
        const h = (x * 13 + y * 29) % 19;
        return h < 2 ? "#439040" : h > 16 ? "#b8e474" : x + y < 20 ? "#8ccc58" : "#66b448";
      });
    });
    const river = [[3, 18], [6, 16], [9, 18], [12, 18], [15, 16], [18, 17], [21, 16]];
    for (let i = 0; i < 6; i++) seg(river[i][0], river[i][1], river[i + 1][0], river[i + 1][1], 1.2, "#eac68a");
    for (let i = 0; i < 6; i++) line(river[i][0], river[i][1], river[i + 1][0], river[i + 1][1], "#3888d8");
    const lake = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * (0.84 + 1.32 * i / 16);
      lake.push([12 + Math.cos(a) * 6, 11 + Math.sin(a) * 5.5]);
    }
    const wid = (c, ex) => {
      for (let i = 0; i < 16; i++) seg(lake[i][0], lake[i][1], lake[i + 1][0], lake[i + 1][1], 0.3 + 1.6 * Math.sin(Math.PI * (i + 0.5) / 16) + ex, c);
    };
    wid("#eac68a", 0.8);
    wid((x, y) => (y < 6 ? "#58a8ec" : "#2866b8"), 0);
    const cx = 12 + Math.round(Math.sin(ph) * 3);
    put(cx - 1, 6, "#ffffff"); put(cx, 6, "#ffffff"); put(cx + 1, 6, "#aedcf8"); put(cx, 5, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const u = (t + i / 4) % 1;
      const k = u * 6, j = Math.floor(k), m = k - j;
      const a = river[j], b = river[j + 1];
      fx(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, "#ffffff");
    }
    for (const [x, y] of [[12, 12], [20, 11], [4, 5]]) {
      group(() => { put(x, y + 2, "#75401f"); ell(x, y, 1.2, 1.2, "#23653a"); }, "#163f2c");
      put(x, y - 1, "#62b84e");
    }
    if (f % 24 < 10) spark(5, 10, "#aedcf8");
    if ((f + 12) % 24 < 10) spark(18, 12, "#aedcf8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return oxbow_lake_8bit;
},
function(){
const kazoo_8bit = (() => {
  // カズー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    group(() => {
      for (let x = 3; x <= 21; x++) {
        const u = (x - 3) / 18;
        const cy = 18.5 - u * 2.5 + bob;
        const h = 1.6 + 1.4 * Math.sin(u * Math.PI);
        const a = Math.round(cy - h), b = Math.round(cy + h);
        for (let y = a; y <= b; y++) put(x, y, y === a ? "#ff7a62" : y === b ? "#6a0c20" : y === b - 1 ? "#9c1a2c" : y === a + 1 ? "#ec4a42" : "#cc2c36");
        if (x === 6 || x === 18) for (let y = a; y <= b; y++) put(x, y, y < cy ? "#fff09a" : "#e2a526");
      }
    });
    rect(3, 18 + bob, 1, 2, "#2a0610");
    group(() => { rect(20, 14 + bob, 2, 5, "#ffcb3d"); });
    rect(21, 15 + bob, 1, 3, "#2a0610");
    group(() => {
      rect(9, 13 + bob, 7, 3, "#d8def0");
      rect(9, 13 + bob, 2, 3, "#ffffff");
      rect(14, 13 + bob, 2, 3, "#8f93b4");
    });
    const buzz = f % 2;
    group(() => { ell(12, 12 + bob, 4.4, 2, "#ffcb3d"); });
    rect(10, 12 + bob, 5, 1, "#fcecd0");
    rect(11, 11 + bob - buzz, 3, 1, "#fffaec");
    put(13, 12 + bob, buzz ? "#b08c70" : "#fcecd0");
    if (f % 4 < 2) {
      fx(7, 10, "#ffa030"); fx(8, 11, "#ffa030"); fx(17, 10, "#ffa030"); fx(16, 11, "#ffa030"); fx(12, 7, "#ffa030"); fx(12, 8, "#ffa030");
    } else {
      fx(6, 12, "#e87d1e"); fx(7, 12, "#e87d1e"); fx(17, 12, "#e87d1e"); fx(18, 12, "#e87d1e"); fx(9, 8, "#e87d1e"); fx(15, 8, "#e87d1e");
    }
    const cols = ["#8244b4", "#2b968a", "#d4323a"];
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = Math.round([16, 17, 6][i] + u * [2, 1, -2][i] + Math.sin(u * 6 + i) * 0.7);
      const y = Math.round(10 - Math.sin(u * Math.PI * 0.6) * 5);
      group(() => {
        rect(x - 1, y, 3, 2, cols[i]);
        rect(x + 1, y - 3, 1, 4, cols[i]);
        rect(x + 2, y - 3, i === 1 ? 2 : 1, i === 1 ? 1 : 2, cols[i]);
      });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return kazoo_8bit;
}
]);
