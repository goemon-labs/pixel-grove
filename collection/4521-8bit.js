window.pixelBatch("4521-8bit",[
function(){
const smart_watch_8bit = (() => {
  // スマートウォッチ　12fps・48コマ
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
  poly([[7, 2], [14, 2], [15, 5], [6, 5]], "#2c4c98");
  poly([[6, 16], [15, 16], [14, 19], [7, 19]], "#2c4c98");
  line(8, 2, 7, 4, "#5c84d8"); line(8, 19, 7, 17, "#5c84d8");
  put(10, 18, "#14244c"); put(11, 18, "#14244c");
  rect(18, 8, 1, 3, "#c4ccde"); rect(18, 12, 1, 2, "#8a92ac");
  rect(5, 4, 12, 14, "#4a4660"); rect(4, 5, 14, 12, "#4a4660");
  rect(5, 4, 11, 1, "#8c88a8"); rect(4, 5, 1, 11, "#8c88a8");
  rect(6, 5, 10, 12, "#07060c"); rect(5, 6, 12, 10, "#07060c");
  const rings = [[4.3, 6, "#ff3c6c", "#5a1830", 0], [2.8, 4.3, "#8cf028", "#2c4818", 1.7], [1.4, 2.8, "#28d8f8", "#104058", 3.4]];
  for (let y = 5; y < 17; y++) {
    for (let x = 5; x < 17; x++) {
      const d = Math.hypot(x - 10.5, y - 10.5);
      for (const [r0, r1, on, off, p] of rings) {
        if (d <= r0 || d > r1) continue;
        const amount = 0.55 + 0.4 * Math.sin(ph - p);
        const a = ((Math.atan2(x - 10.5, 10.5 - y) / (Math.PI * 2)) + 1) % 1;
        put(x, y, a <= amount ? on : off);
      }
    }
  }
  const beat = f % 12 < 3;
  rect(10, 10, 2, 2, beat ? "#ffffff" : "#ff6a8a");
  const q = (f % 24) / 24;
  const bounce = Math.round(Math.abs(Math.sin(q * Math.PI * 2)) * 2 * (1 - q));
  const y = 4 - bounce;
  rect(15, y, 4, 2, "#ff9418"); rect(16, y - 1, 2, 4, "#ff9418"); put(16, y, "#ffffff"); put(17, y + 1, "#e86808");
  if (f % 24 < 8) { const k = Math.floor((f % 24) / 4); fx(19 + k, y - 2, "#f8a820"); fx(20, y + 1, "#f8a820"); fx(16, Math.max(1, y - 3), "#f8a820"); }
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
return smart_watch_8bit;
},
function(){
const agate_slice_8bit = (() => {
  // 瑪瑙の輪切り　12fps・48コマ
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
  const edge = a => 1 + 0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5 + 2);
  const info = (x, y, cy) => {
    const nx = (x - 10.5) / 8.8, ny = (y - cy) / 7.8;
    const a = Math.atan2(ny, nx);
    return [a, Math.hypot(nx, ny) / edge(a)];
  };
  for (let y = 2; y < 20; y++) {
    for (let x = 2; x < 20; x++) {
      if (info(x, y, 11.5)[1] <= 1) put(x, y, x < 10 ? "#7a5a4c" : "#553c38");
    }
  }
  for (let y = 2; y < 19; y++) {
    for (let x = 2; x < 20; x++) {
      const [a, d] = info(x, y, 10);
      if (d > 1) continue;
      const w = d + 0.028 * Math.sin(a * 7 + d * 9);
      const glow = (((w * 2.2 - f / 24) % 1) + 1) % 1 < 0.16;
      let c;
      if (w > 0.87) c = ["#90705c", "#b49478"];
      else if (w > 0.73) c = ["#f08820", "#ffb848"];
      else if (w > 0.60) c = ["#fff0e0", "#ffffff"];
      else if (w > 0.46) c = ["#8ca4c4", "#b8d0ec"];
      else if (w > 0.33) c = ["#e86c18", "#ff9c38"];
      else c = ["#e4e4f0", "#ffffff"];
      put(x, y, c[glow || x + y < 17 ? 1 : 0]);
    }
  }
  art(["..w..", ".wwb.", "wwbbp", ".bbp.", "..p.."], 8, 8, { w: "#ffffff", b: "#90c8ec", p: "#8c84cc" });
  put(10, 9, "#c4e4ff"); put(12, 9, "#c4e4ff");
  for (let k = 0; k < 4; k++) {
    const a = ph - k * 0.2;
    put(10.5 + Math.cos(a) * 6.6 * edge(a), 10 + Math.sin(a) * 5.8 * edge(a), k < 2 ? "#ffffff" : "#ffe8b8");
  }
  spark(Math.round(10.5 + Math.cos(ph) * 6.6 * edge(ph)), Math.round(10 + Math.sin(ph) * 5.8 * edge(ph)), 1, "#ffe8b8", "#ffffff");
  const tw = [[9, 8], [13, 7], [11, 13]][Math.floor(f / 16) % 3];
  if (f % 16 < 8) spark(tw[0], tw[1], f % 16 < 4 ? 1 : 0, "#d8f0ff", "#ffffff");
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
return agate_slice_8bit;
},
function(){
const hand_mirror_8bit = (() => {
  // 手鏡　12fps・48コマ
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
  // 握り
  line(9, 12, 4, 17, "#d89820"); line(9, 13, 5, 17, "#f4bc30"); line(8, 12, 4, 16, "#ffd850");
  ell(3.5, 17.5, 2, 2, "#f4bc30"); put(3, 17, "#fff0a0"); put(4, 18, "#c07c10");
  ell(8.5, 13.5, 2, 2, "#c8881c"); put(8, 13, "#ffd850");
  ell(12.5, 8, 6.8, 6.8, "#f4bc30");
  ell(12.5, 8, 5.8, 5.8, "#ffd850");
  ell(12.5, 8, 4.9, 4.9, "#a86818");
  const sweep = ((f + 6) % 48) * 0.7 - 8;
  for (let y = 4; y <= 12; y++) {
    for (let x = 8; x <= 17; x++) {
      const dx = x - 12.5, dy = y - 8;
      if (dx * dx + dy * dy > 16.5) continue;
      const d = dx + dy * 0.9;
      let c = dx * 0.5 + dy > 1.2 ? "#68a4dc" : dx * 0.5 + dy > -1.6 ? "#94ccf4" : "#c4e8ff";
      if (Math.abs(d - sweep) < 1.1) c = "#ffffff";
      put(x, y, c);
    }
  }
  put(10, 7, "#ffffff"); put(11, 6, "#ffffff"); put(12, 5, "#ffffff");
  for (const [x, y] of [[12, 2], [6, 8], [18, 8], [12, 14]]) {
    put(x, y, "#f04c6c"); put(x + 1, y, "#ff98a8");
  }
  const c = f % 48;
  if (c >= 14 && c < 30) spark(15, 6, c < 18 || c > 25 ? 1 : c % 4 < 2 ? 3 : 2, "#ffd830", "#ffffff");
  for (const [x, y, p] of [[4, 5, 0], [6, 2, 9], [17, 16, 18], [13, 18, 30], [2, 11, 38]]) {
    const s = (f + p) % 24;
    if (s < 9) spark(x, y, s < 3 || s > 5 ? 0 : 1, "#f8b820", "#ffe878");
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
return hand_mirror_8bit;
},
function(){
const shadow_clone_8bit = (() => {
  // 分身の残像　12fps・48コマ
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

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  const sway = Math.round(Math.sin(ph * 4));
  const shake = f % 4 < 2 ? 0 : (Math.floor(f / 4) % 2 ? 1 : -1);
  const open = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : f < 42 ? 0 : (f - 42) / 6;
  const NIN = [
    "..nnnn..",
    ".nnnnnn.",
    ".nsssss.",
    ".nsesse.",
    ".nnnnnn.",
    "..rrrr..",
    "nnnnnnnn",
    "nnnssnnn",
    "n.nnnn.n",
    "s.rrrr.s",
    "..nnnn..",
    ".nn..nn.",
    ".nn..nn.",
    ".kk..kk."
  ];
  const clone = (dx, dy, odd) => {
    if (open < 0.15) return;
    const x0 = 7 + dx, y0 = 5 + dy;
    const on = (i, j) => j >= 0 && j < NIN.length && i >= 0 && i < 8 && NIN[j][i] !== ".";
    const dot = (x, y, c) => {
      const i = y * S + x;
      if (!(g[i] || g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) fx(x, y, c);
    };
    for (let j = 0; j < NIN.length; j++) {
      for (let i = 0; i < 8; i++) {
        if (!on(i, j)) continue;
        if (!on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1)) dot(x0 + i, y0 + j, "#2c6ce0");
        else dot(x0 + i, y0 + j, (i + j) % 2 === odd ? "#a8e4ff" : "#58a8f8");
      }
    }
  };
  art(NIN, 7 + shake, 5, { n: "#3c346c", s: "#f4bc8c", e: "#251728", r: "#e83848", k: "#1c1830" });
  clone(Math.round(-6 * open), 0, 0);
  clone(Math.round(6 * open), 0, 1);
  clone(Math.round(Math.sin(ph * 3) * 2 * open), Math.round(-3 * open), 0);
  put(8 + shake, 6, "#6c60a8"); put(9 + shake, 5, "#6c60a8");
  put(6 + shake, 10, "#e83848"); put(5 + shake, 10 + sway, "#e83848"); put(4 + shake, 11 + sway, "#b01c34");
  for (let x = 6; x < 16; x++) fx(x, 20, "#6870a0");
  if (f >= 32 && f < 46) {
    const q = (f - 32) / 14;
    for (let i = 0; i < 5; i++) {
      const s = i - 2;
      const x = Math.round(10.5 + s * (2 + q * 2)), y = Math.round(18 - (i % 2) * 2 - q * 4);
      fx(x, y, "#c8ccf0");
      if (q < 0.7) { fx(x + 1, y, "#e6e8f8"); fx(x, y - 1, "#ffffff"); fx(x + 1, y - 1, "#e6e8f8"); }
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const q = (f / 16 + i / 4) % 1;
      const x = (i < 2 ? 3 : 17) + (i % 2) * 2, y = Math.round(19 - q * 2);
      fx(x, y, "#c0c4e4"); if (q < 0.5) fx(x - 1, y, "#e6e8f8");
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
return shadow_clone_8bit;
},
function(){
const dog_sled_8bit = (() => {
  // 犬ぞり　12fps・48コマ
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
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  const bob = Math.round(Math.sin(ph * 6) * 0.6);
  line(12, 6, 17, 13 + bob, "#8a4820"); line(12, 11, 14, 14 + bob, "#8a4820");
  // そり
  line(14, 19, 19, 19, "#8c98b4"); put(20, 18, "#ccd6ea"); put(13, 18, "#ccd6ea");
  line(15, 16 + bob, 15, 18, "#8a5a2c"); line(18, 16 + bob, 18, 18, "#8a5a2c");
  poly([[14, 15 + bob], [20, 15 + bob], [19, 17 + bob], [15, 17 + bob]], "#d89848");
  line(19, 9 + bob, 19, 15 + bob, "#d89848"); put(18, 9 + bob, "#f0bc68"); put(20, 9 + bob, "#f0bc68");
  rect(15, 12 + bob, 3, 3, "#d83448"); line(16, 12 + bob, 16, 14 + bob, "#ffd050"); put(15, 12 + bob, "#ff8a80");
  const dog = (y, x, fur, light, p) => {
    const run = Math.sin(ph * 4 + p) > 0 ? 1 : 0;
    const wag = Math.sin(ph * 4 + p + 1) > 0 ? 1 : 0;
    const ear = Math.sin(ph * 3 + p) > 0.8 ? 1 : 0;
    put(x + 1, y + ear, fur); put(x + 3, y, fur);
    art([
      ".fff.....",
      "nwkfrffff",
      ".wwwrwwwf"
    ], x, y + 1, { f: fur, w: light, k: "#251728", n: "#251728", r: "#e83848" });
    put(x + 9, y + 2 - wag, fur); put(x + 9, y + 1 - wag, light);
    for (const [lx, d] of [[3, -run], [5, run], [7, -run], [9, run]]) fx(x + lx + d - 1, y + 4, "#4a3448");
  };
  dog(2, 3, "#6c6484", "#f4f4fc", 4.2);
  dog(8, 2, "#98a0bc", "#ffffff", 2.1);
  dog(14, 3, "#e08c38", "#fff0d0", 0);
  for (let x = 2; x < 21; x++) if ((x + f) % 7 < 5) fx(x, 20, "#9cb8ec");
  for (let i = 0; i < 4; i++) {
    const q = (f / 12 + i / 4) % 1;
    const x = [10, 19, 13, 18][i] + q * 2, y = 18 - q * (2 + (i % 3));
    fx(x, y, "#b4ccf0"); if (q < 0.5) fx(x + 1, y, "#ffffff");
  }
  for (let i = 0; i < 4; i++) {
    const q = (f / 24 + i / 4) % 1;
    fx(Math.round(20 - q * 6), Math.round(1 + i * 2 + q * 3), "#8cb4f0");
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
return dog_sled_8bit;
},
function(){
const save_crystal_8bit = (() => {
  // セーブポイントの結晶　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff", R: "#2fc0b4", T: "#b4fbe8", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  const get = (x, y) => g[y * S + x];
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f / N * TAU));
    // 金の台座
    art(["....pppppp....", "..ppoRTTRopp..", ".nooppppppoon.", "mnoopppooonnmm", ".mmnnnnnnnmmm."], 4, 14);
    // 回転する菱形の結晶
    const top = 3 + bob;
    const edge = Math.round(Math.cos(f / N * Math.PI / 2 * 4 + 0.6) * 2.4);
    for (let j = 0; j <= 10; j++) {
      const w = j <= 4 ? Math.round(j * 0.9) : Math.round((10 - j) * 0.65);
      for (let x = 10 - w; x <= 11 + w; x++) {
        const left = x < 10.5 + edge * w / 4;
        put(x, top + j, j <= 4 ? (left ? "E" : "C") : (left ? "D" : "B"));
      }
      put(Math.round(10.5 + edge * w / 4), top + j, j <= 4 ? "W" : "E");
    }
    put(9, top + 2, "W");
    // 昇る光の輪
    for (let k = 0; k < 2; k++) {
      const t = (f / N + k / 2) % 1;
      const cy = 14 - t * 8, rx = 8 - t * 1.5;
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * TAU, x = Math.round(10.5 + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * 1.5);
        if (Math.sin(a) > 0.3 || !get(x, y)) dot(x, y, k ? "D" : "R");
      }
    }
    spark(4, 4, f % 24 < 12 ? 1 : 0, "D");
    spark(17, 7, (f + 12) % 24 < 12 ? 1 : 0, "D");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return save_crystal_8bit;
},
function(){
const tulou_fortress_8bit = (() => {
  // 客家の円形土楼　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", o: "#ffcb3d", p: "#ffe878", c: "#d02432", e: "#ff7a62", w: "#fff4dc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const cx = 10;
    // 黄土の外壁
    for (let x = 2; x <= 18; x++) {
      const nx = (x - cx) / 8.4, e = Math.sqrt(1 - nx * nx) * 4;
      for (let y = 7; y <= Math.round(13.5 + e); y++) put(x, y, x < 5 ? "h" : x < 9 ? "i" : x < 13 ? "j" : x < 16 ? "i" : "h");
      put(x, Math.round(13.5 + e), "G");
    }
    // 小窓
    [[3, 12], [5, 13], [7, 14], [13, 14], [15, 13], [17, 12], [5, 15], [15, 15]].forEach((q, k) => {
      put(q[0], q[1], (k + Math.floor(f / 8)) % 4 ? "p" : "f");
    });
    // 正門
    art([".fff.", "fgggf", "fgfgf", "fgfgf"], 8, 14);
    // 瓦の輪屋根と中庭
    ell(10, 7.5, 8.4, 5.4, (nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      const tile = Math.floor((Math.atan2(ny, nx) + Math.PI) / TAU * 26) % 2;
      return d > 0.86 ? "F" : d > 0.66 ? (tile ? "H" : "I") : "G";
    });
    const glow = Math.sin(f / N * TAU * 3);
    ell(10, 7.8, 4.6, 2.9, (nx, ny) => (nx * nx + ny * ny < 0.4 + 0.15 * glow ? "p" : "j"));
    art(["..c..", ".ccc.", ".www."], 8, 6);
    put(10, 8, f % 16 < 8 ? "o" : "p");
    // 揺れる赤い提灯
    const sw = Math.round(Math.sin(f / N * TAU));
    for (const x of [6, 14]) {
      put(x, 14, "f");
      rect(x - (sw < 0 ? 1 : 0) , 15, 2, 2, "c");
      put(x + (sw < 0 ? -1 : 0), 15, "e");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tulou_fortress_8bit;
},
function(){
const mimosa_branch_8bit = (() => {
  // ミモザの枝　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", g: "#733828", h: "#a55a30", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const s = Math.round(Math.sin(ph) * 0.8);
    // 銀緑の羽状の葉
    const frond = (x0, y0, x1, y1, sw) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, x = Math.round(x0 + (x1 - x0) * t + sw * t), y = Math.round(y0 + (y1 - y0) * t);
        put(x, y, "t");
        if (i % 2 === 0 && i > 0) { put(x, y - 1, "v"); put(x + 1, y, "u"); put(x - 1, y + 1, "s"); }
      }
    };
    frond(13, 5, 4, 3, s);
    frond(12, 7, 3, 11, s);
    frond(14, 6, 17, 13, s);
    // 枝
    line(18, 2, 13, 6, "h"); line(13, 6, 9, 12, "g"); line(9, 12, 8, 16, "g"); line(18, 3, 14, 6, "g");
    // ふわふわの花の玉
    [[9, 5], [13, 10], [5, 9], [9, 11], [14, 15], [5, 15], [9, 17]].forEach((q, k) => {
      const x = q[0] + (q[1] > 9 ? s : 0), y = q[1] + Math.round(Math.sin(ph + k * 1.3) * 0.6);
      layer(() => { art(["opo", "pqo", "oon"], x - 1, y - 1); }, "g");
    });
    // 舞う花粉
    for (let k = 0; k < 5; k++) {
      const t = (f / N + k * 0.37) % 1;
      const x = 3 + (k * 7) % 14 + Math.sin(t * TAU + k), y = 8 + (k * 5) % 8 + t * 4;
      dot(x, y, t < 0.5 ? "o" : "n");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mimosa_branch_8bit;
},
function(){
const blowgun_tube_8bit = (() => {
  // 吹き矢の筒　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78", c: "#d02432", d: "#ec3d3c", o: "#ffcb3d", p: "#ffe878", C: "#2f88d8", E: "#b8ecff", w: "#fff4dc", I: "#b9bfd2" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 竹の吹き筒
    for (let i = 0; i <= 10; i++) {
      const x = 2 + i, y = Math.round(12 - i * 0.7);
      const band = i === 0 || i === 10 ? "o" : i === 5 ? "d" : null;
      put(x, y - 1, band || "v");
      put(x, y, band || "u");
      put(x, y + 1, band ? "c" : "t");
      put(x, y + 2, band ? "c" : "s");
    }
    // 飾り紐の房
    const sw = Math.round(Math.sin(ph));
    line(6, 11, 6 + sw, 13, "c");
    rect(5 + sw, 14, 3, 1, "o");
    rect(5 + sw, 15, 3, 3, "d");
    put(6 + sw, 16, "c"); put(6 + sw, 17, "c");
    // 腰筒と羽根付きの矢
    layer(() => {
      line(13, 9, 13, 12, "j"); line(16, 8, 16, 12, "j");
      art([".d.", "dwd"], 12, 9);
      art([".t.", "twt"], 15, 8);
      art(["jjjjjjj", "ccccccc", "ghooihg", "ghiijhg", "ccccccc", ".ghihg."], 11, 13);
    });
    // 飛び出す矢と風
    const t = ((f + 5) % 24) / 24;
    if (t < 0.6) {
      const k = Math.round(t * 8);
      const x = 13 + Math.min(k, 4), y = 4 - Math.round(Math.min(k, 4) * 0.5);
      put(x, y, "j"); put(x + 1, y - 1, "I"); put(x - 1, y + 1, "d");
      dot(x - 3, y + 1, "C"); dot(x - 4, y + 2, "C");
    } else {
      const r = Math.round((t - 0.6) * 8);
      dot(14 + r, 3 - Math.min(1, r), "C"); dot(15 + r, 5, "C");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blowgun_tube_8bit;
},
function(){
const yatate_brush_8bit = (() => {
  // 矢立　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0", c: "#d02432", X: "#171120", G: "#565b78", H: "#858ca6", w: "#fff4dc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const t = f / N;
    const out = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.55 ? 0 : t < 0.7 ? (t - 0.55) / 0.15 : 1;
    // 筆
    const k = Math.round(out * 4);
    if (k > 0) {
      for (let i = 0; i <= k; i++) put(12 + i, 9 - Math.round(i * 0.8), i === k ? "c" : "j");
      const x = 13 + k, y = 8 - Math.round(k * 0.8);
      put(x, y, "X"); put(x + 1, y - 1, "X"); put(x, y - 1, "G"); put(x + 1, y, "X");
    }
    // 真鍮の筆筒
    for (let i = 0; i <= 7; i++) {
      const x = 7 + i, y = Math.round(14 - i * 0.7);
      const band = i === 4 || i === 7;
      put(x, y - 1, band ? "q" : "p");
      put(x, y, band ? "p" : "o");
      put(x, y + 1, band ? "n" : "n");
      put(x, y + 2, "m");
    }
    // 墨壺
    layer(() => {
      ell(6, 14.5, 4, 3.6, (nx, ny) => (nx + ny < -0.6 ? "p" : nx + ny < 0.2 ? "o" : nx + ny < 0.9 ? "n" : "m"));
      rect(4, 10, 5, 2, "o");
      rect(5, 10, 3, 1, "X");
      put(4, 14, "q");
    });
    // 開く蓋
    const open = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.5 ? 0 : t < 0.6 ? (t - 0.5) / 0.1 : 1;
    const a = open * 1.9;
    layer(() => {
      for (let i = 0; i <= 5; i++) {
        const x = 3 + Math.cos(a) * i, y = 9 - Math.sin(a) * i;
        put(x, y, i === 5 ? "p" : "o"); put(x, y + (open < 0.5 ? -1 : 0) , "o"); put(x + (open >= 0.5 ? -1 : 0), y, "n");
      }
    });
    // 墨の点
    if (t > 0.7 || t < 0.3) {
      const u = ((t + 0.3) % 1) / 0.6;
      if (u < 0.65) {
        const y = 8 + u * u * 24;
        if (y < 17) { put(18, y, "X"); put(17, y + 1, "X"); put(18, y + 1, "X"); }
      }
      if (u > 0.5) rect(16, 18, Math.min(3, 1 + Math.floor((u - 0.5) * 6)), 1, "X");
    }
    spark(12, 16, f % 24 < 8 ? 1 : -1, "o");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yatate_brush_8bit;
}
]);
