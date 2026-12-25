window.pixelBatch("4501-8bit",[
function(){
const tandoori_chicken_8bit = (() => {
  // タンドリーチキン　12fps・48コマ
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
  const meat = (x, y) => {
    ell(x, y, 4, 3.2, "#b8321c");
    ell(x - 0.3, y - 0.5, 3.2, 2.4, "#e8561f");
    put(x - 2, y - 2, "#ffa040"); put(x - 1, y - 2, "#ffa040");
    put(x, y, "#6a1a14"); put(x + 1, y - 1, "#6a1a14"); put(x + 2, y + 1, "#6a1a14");
  };
  line(11, 8, 8, 11, "#fff2d8"); rect(7, 10, 2, 2, "#fff2d8"); put(7, 12, "#e6c49a");
  meat(14, 6);
  line(8, 13, 4, 14, "#fff2d8"); rect(3, 13, 2, 2, "#fff2d8"); put(3, 15, "#e6c49a");
  meat(10, 12);
  ell(15, 15.5, 3.6, 3.6, "#f4a91c");
  ell(15, 15.5, 2.7, 2.7, "#fff6c4");
  ell(15, 15.5, 1.8, 1.8, "#ffd93a");
  put(15, 14, "#fff6c4"); put(15, 17, "#fff6c4"); put(13, 15, "#fff6c4"); put(17, 15, "#fff6c4");
  art([".ppp.", "pw.wp", ".PPP."], 3, 17, { p: "#c860b8", w: "#f6dcf4", P: "#8a2a80" });
  const k = Math.floor(f / 8) % 3;
  const sp = [[10, 10], [15, 4], [12, 12]][k];
  if (f % 8 < 6) spark(sp[0], sp[1], f % 8 < 3 ? 1 : 0, "#ffe08a", "#ffffff");
  for (let i = 0; i < 3; i++) {
    const q = (f / 24 + i / 3) % 1;
    const x = 3 + i * 2.5 + Math.round(Math.sin(q * Math.PI * 2 + i)), y = 9 - q * 7;
    fx(x, y, "#aab4d4"); if (q < 0.6) fx(x, y + 1, "#c4cce4");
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
return tandoori_chicken_8bit;
},
function(){
const maned_wolf_8bit = (() => {
  // タテガミオオカミ　12fps・48コマ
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
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
  const ph = f / N * Math.PI * 2;
  const bob = Math.round(Math.sin(ph * 4) * 0.6);
  const leg = (x, p, far) => {
    const s = Math.round(Math.sin(ph * 2 + p) * 0.7), lift = Math.cos(ph * 2 + p) > 0.5 ? 1 : 0;
    fx(x, 13 + bob, far ? "#a8401c" : "#e8681e"); fx(x, 14 + bob, far ? "#a8401c" : "#e8681e");
    for (let y = 15 + bob; y <= 20 - lift; y++) fx(y > 17 ? x + s : x, y, far ? "#84606c" : "#3a2030");
    fx(x + s + 1, 20 - lift, far ? "#84606c" : "#3a2030");
  };
  leg(7, Math.PI, true); leg(15, 0, true);
  const w = Math.round(Math.sin(ph * 2));
  line(4, 10 + bob, 2, 12 + w, "#d85818"); put(2, 13 + w, "#fff6e8"); put(2, 14 + w, "#fff6e8");
  rect(4, 10 + bob, 11, 3, "#f07a24");
  rect(5, 12 + bob, 9, 1, "#c05018");
  rect(5, 10 + bob, 5, 1, "#ff9c40");
  leg(5, 0, false); leg(12, Math.PI, false);
  const tw = f % 24 > 17 && f % 24 < 21 ? 1 : 0;
  art([
    ".b.....b.",
    ".bb...bb.",
    ".bpo..pb.",
    "..ooooob.",
    "..ooooeoo.",
    ".kooooooon",
    "kkoooowww.",
    "kkkooww...",
    ".kkoow....",
    "..koo....."
  ], 10, 2 + bob, { b: "#b84418", p: "#ffd0b0", o: "#f07a24", e: "#170f1c", n: "#170f1c", k: "#3a2030", w: "#fffaf2" });
  if (tw) { put(11, 2 + bob, ""); put(12, 2 + bob, "#b84418"); }
  if (f % 32 > 28) put(16, 6 + bob, "#a03c14");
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
return maned_wolf_8bit;
},
function(){
const nurikabe_8bit = (() => {
  // ぬりかべ　12fps・48コマ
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
  const c = f % 24;
  const lift = c < 10 ? Math.round(Math.sin(c / 10 * Math.PI) * 1.4) : 0;
  const side = Math.floor(f / 24) ? 1 : -1;
  const y = -lift;
  for (const [x, s] of [[6, -1], [13, 1]]) {
    const l = s === side ? lift : 0;
    rect(x, 16 - l, 3, 3, "#8c90a4");
    rect(x - 1 + (s > 0 ? 1 : 0), 18 - l, 4, 2, "#a8acc0");
  }
  const sw = Math.round(Math.sin(f / N * Math.PI * 4));
  for (const [x, s] of [[4, -1], [17, 1]]) {
    line(x, 10 + y, x + s, 11 + y + sw * s, "#8c90a4");
    rect(x + s - (s < 0 ? 1 : 0), 12 + y + sw * s, 2, 2, "#a8acc0");
  }
  rect(5, 3 + y, 12, 14, "#9a9eb2");
  rect(5, 3 + y, 12, 1, "#c8ccda"); rect(5, 3 + y, 1, 13, "#c8ccda");
  rect(16, 4 + y, 1, 13, "#70748a"); rect(6, 16 + y, 11, 1, "#70748a");
  for (const [a, b] of [[8, 6], [13, 5], [14, 14], [7, 14], [15, 7]]) put(a, b + y, "#7c8096");
  line(7, 4 + y, 8, 5 + y, "#5c6076"); line(14, 15 + y, 13, 13 + y, "#5c6076");
  rect(13, 3 + y, 3, 1, "#5c9248"); put(16, 4 + y, "#8fc255"); put(5, 15 + y, "#5c9248"); put(6, 16 + y, "#8fc255");
  const open = !(f % 48 > 36 && f % 48 < 44);
  for (const x of [7, 12]) {
    rect(x, 7 + y, 3, 1, "#62667c");
    if (open) {
      rect(x, 8 + y, 3, 2, "#fffaf2");
      rect(x + 1, 8 + y, 2, 2, "#251728");
      rect(x, 8 + y, 3, 1, "#251728");
    } else rect(x, 9 + y, 3, 1, "#251728");
  }
  put(6, 11 + y, "#e09aa8"); put(15, 11 + y, "#e09aa8");
  rect(10, 11 + y, 2, 2, "#4a2a40"); put(10, 12 + y, "#d0687a");
  if (c >= 10 && c < 20) {
    const d = (c - 10) / 10, cx = side < 0 ? 7 : 14;
    for (const s of [-1, 1]) {
      const x = cx + s * (3 + d * 3), by = 19 - d * 2;
      fx(x, by, "#c4a478");
      if (d < 0.6) { fx(x + s, by, "#e2c9a0"); fx(x, by - 1, "#e2c9a0"); }
    }
  }
  if (f % 48 > 36) {
    const q = (f % 48 - 36) / 12, zx = Math.round(17 + q), zy = Math.round(4 - q * 3);
    for (const [i, j] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) fx(zx + i, zy + j, "#4a68d0");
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
return nurikabe_8bit;
},
function(){
const toji_brewer_8bit = (() => {
  // 酒蔵の杜氏　12fps・48コマ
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
  const s = Math.sin(ph * 2), c = Math.cos(ph * 2);
  const d = Math.round(s * 0.6);
  rect(2, 19, 8, 1, "#8a5a2c");
  rect(4, 16, 2, 2, "#1c3870"); rect(7, 16, 2, 2, "#1c3870");
  rect(4, 18, 3, 1, "#ffffff"); rect(7, 18, 3, 1, "#ffffff");
  rect(3 + d, 9, 6, 5, "#f4f4fc");
  rect(3 + d, 12, 7, 4, "#2c58a8");
  rect(3 + d, 12, 7, 1, "#e8c060");
  rect(3 + d, 13, 1, 3, "#1c3870");
  rect(4 + d, 4, 5, 5, "#f4bc8c");
  rect(4 + d, 3, 4, 1, "#46303c"); rect(3 + d, 5, 2, 3, "#46303c");
  rect(3 + d, 4, 7, 1, "#ffffff");
  put(2 + d, 3 + Math.round(s * 0.5), "#ffffff"); put(2 + d, 5 + Math.round(c * 0.5), "#ffffff");
  put(8 + d, 6, "#251728"); put(7 + d, 7, "#f08878"); put(8 + d, 8, "#8a3a30");
  // 桶
  ell(14.5, 12, 5, 2, "#8a5a2c");
  ell(14.5, 12, 3.8, 1.2, "#fbf6e6");
  const hx = 9 + Math.round(c), hy = 8 + Math.round(s * 0.7);
  line(hx - 1, hy - 3, 14.5 + c * 2.4, 12 + s * 0.6, "#c88c48");
  rect(Math.round(13.5 + c * 2.4), 12, 2, 1, "#ffffff");
  for (const [x, p] of [[11, 0], [17, 3], [13, 6]]) if ((f + p * 2) % 16 < 8) put(x, 11, "#ffffff");
  line(5 + d, 10, hx - 1, hy + 1, "#d8dcf0");
  line(7 + d, 10, hx, hy, "#ffffff");
  put(hx, hy - 1, "#f4bc8c"); put(hx, hy, "#f4bc8c");
  poly([[10, 13], [19, 13], [18, 19], [11, 19]], "#c88c48");
  rect(10, 13, 10, 1, "#e8b468");
  for (const x of [12, 15, 17]) line(x, 14, x, 19, "#9c6830");
  rect(10, 14, 10, 1, "#6a4a28"); rect(11, 17, 8, 1, "#6a4a28");
  for (let i = 0; i < 3; i++) {
    const q = (f / 24 + i / 3) % 1;
    const x = 12 + i * 3 + Math.round(Math.sin(q * Math.PI * 2 + i * 2) * 0.7), y = 9 - q * 7;
    fx(x, y, "#aab8dc"); if (q < 0.6) fx(x, y + 1, "#c8d4ea");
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
return toji_brewer_8bit;
},
function(){
const samue_8bit = (() => {
  // 作務衣　12fps・48コマ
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
  const w = Math.round(Math.sin(ph * 2)), w2 = Math.round(Math.sin(ph * 2 - 1.2));
  poly([[7, 12], [15, 12], [16 + w2, 19], [12 + w2, 19], [11, 15], [9 - w2, 19], [6 - w2, 19]], "#264a8c");
  line(8, 14, 7 - w2, 18, "#1a3266"); line(14, 14, 15 + w2, 18, "#1a3266");
  poly([[7, 2], [5, 3], [2 - Math.max(0, w), 8 + w], [4 - Math.max(0, w), 11 + w2], [7, 9]], "#3560ac");
  poly([[15, 2], [17, 3], [19 + Math.min(0, w2), 8 - w2], [18 + Math.min(0, w2), 11 - w], [15, 9]], "#2c509a");
  put(3, 9 + w, "#6e9ade"); put(18, 9 - w2, "#5080c8");
  rect(7, 2, 9, 11, "#3a68b4");
  rect(7, 12, 9, 1, "#264a8c");
  line(6, 5, 7, 10, "#14285a"); line(16, 5, 15, 10, "#14285a");
  line(8, 6, 8, 11, "#2c509a"); line(14, 8, 14, 11, "#2c509a");
  // えりの打ち合わせ
  line(9, 2, 11, 6, "#f0e2c4"); line(13, 2, 11, 6, "#f0e2c4");
  put(11, 2, "#c8a890"); put(11, 3, "#c8a890"); put(11, 4, "#c8a890"); put(10, 2, "#c8a890"); put(12, 2, "#c8a890");
  line(13, 4, 8, 10, "#1a3266");
  put(9, 9, "#f4dca8"); put(9, 10, "#cfae78");
  line(9, 10, 8 + w, 14, "#f4dca8"); line(10, 10, 10 + w2, 13, "#cfae78");
  rect(12, 9, 3, 2, "#264a8c"); rect(12, 9, 3, 1, "#e8d8b8");
  for (let i = 0; i < 2; i++) {
    const q = (f / 24 + i / 2) % 1;
    const x = Math.round(1 + q * 2), y = 14 + i * 3;
    if (q < 0.8) { fx(x, y, "#5ca8e4"); fx(x + 1, y, "#8cc8f0"); fx(x + 2, y - (w > 0 ? 1 : 0), "#8cc8f0"); }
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
return samue_8bit;
},
function(){
const spectroscope_8bit = (() => {
  // 分光器　12fps・48コマ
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
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  rect(10, 9, 2, 4, "#c8902c"); put(10, 9, "#ffe488");
  rect(7, 12, 8, 1, "#e8b840");
  poly([[4, 3], [18, 5], [18, 10], [4, 8]], "#4a4468");
  line(5, 4, 17, 6, "#8880b0");
  for (const x of [6, 11, 15]) {
    const o = Math.round((x - 4) / 7);
    line(x, 3 + o, x, 8 + o, "#e8b840"); put(x, 3 + o, "#ffe488");
  }
  rect(3, 4, 1, 4, "#fffef0");
  rect(18, 6, 2, 4, "#c8902c");
  rect(2, 14, 18, 6, "#2c2844");
  const BAND = ["#ff4858", "#ff9c28", "#ffe438", "#48d860", "#38c4f0", "#4868f0", "#a458e8"];
  const on = Math.floor(f / 4) % 12;
  for (let i = 0; i < 7; i++) {
    const x = 4 + i * 2;
    rect(x, 15, 2, 4, BAND[i]);
    if (on === i || on > 7) { rect(x, 15, 1, 3, "#ffffff"); }
    else put(x, 15, "#ffe8f0");
    if (on === i) { put(x, 14, "#ffffff"); put(x + 1, 14, "#ffffff"); put(x, 19, "#ffffff"); put(x + 1, 19, "#ffffff"); }
  }
  for (let i = 0; i < 3; i++) fx(1 + i, 1 + i + (i ? 1 : 0), "#fff080");
  const q = (f / 12) % 1;
  const p = Math.round(q * 2);
  fx(1 + p, 1 + p + (p ? 1 : 0), "#ffffff");
  for (let i = 0; i < 4; i++) {
    if ((i + Math.floor(f / 2)) % 4 < 2) fx(13 + i * 2, 12 + (i % 2), BAND[i * 2]);
  }
  if (f % 8 >= 4) spark(3, 3, 1, "#fff6a8", "#ffffff");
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
return spectroscope_8bit;
},
function(){
const ointment_tube_8bit = (() => {
  // 軟膏チューブ　12fps・48コマ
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
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  const c = (f + 26) % 48;
  const out = c < 32 ? c / 32 : 1;
  const sq = c < 32 && Math.sin(c / 32 * Math.PI) > 0.6 ? 1 : 0;
  poly([[2, 6], [6, 2], [15, 8], [15, 10], [13, 12], [11, 12]], "#c4cce0");
  line(6, 3, 14, 8, "#ffffff");
  line(3, 7, 11, 12, "#8c96b4");
  // 緑のラベル
  poly([[7 + sq, 4], [13, 7.5], [10, 12], [5, 8 + sq]], "#2cb878");
  line(7, 4, 12, 7, "#8ce8b8");
  rect(8, 6, 2, 4, "#ffffff"); rect(7, 7, 4, 2, "#ffffff");
  // 巻かれた後端
  rect(3, 4, 2, 3, "#8c96b4"); rect(4, 3, 2, 2, "#8c96b4");
  put(3 + Math.floor(f / 4) % 2, 5 - Math.floor(f / 4) % 2, "#e8ecf8");
  rect(14, 10, 2, 2, "#c4cce0"); put(15, 12, "#8c96b4"); put(16, 11, "#8c96b4");
  // クリーム
  const pts = [[16, 13], [17, 14], [17, 15], [16, 16], [14, 16], [13, 17], [13, 18], [14, 19], [15, 19], [16, 19], [17, 18]];
  const n = Math.round(out * pts.length);
  for (let i = 0; i < n; i++) { put(pts[i][0], pts[i][1], "#fffaf0"); put(pts[i][0] + 1, pts[i][1], "#ecdcc0"); }
  // 蓋
  rect(3, 15, 6, 5, "#1c9460");
  rect(3, 15, 6, 1, "#7ce0b0");
  rect(5, 15, 2, 1, "#0c5838");
  for (const x of [4, 6]) line(x, 17, x, 19, "#38c488");
  if (c >= 30 && c < 44) spark(18, 13, c % 6 < 3 ? 1 : 0, "#38b890", "#bff0d8");
  if (f % 24 < 8) spark(16, 4, f % 8 < 4 ? 1 : 0, "#58b8e8", "#d8f4ff");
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
return ointment_tube_8bit;
},
function(){
const pancreas_organ_8bit = (() => {
  // 膵臓　12fps・48コマ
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
  function spark(x, y, r, c, core) {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
  const beat = f % 24;
  const p = beat < 3 ? 0.5 : beat < 6 ? 0.25 : 0;
  const lobes = [[6, 13, 3.6, 3.4], [6, 15.5, 2.4, 2.4], [9, 11.5, 3.2, 3.2], [12, 10.5, 3, 3], [15, 8.5, 2.7, 2.7], [17, 6, 2.2, 2]];
  for (const [x, y, rx, ry] of lobes) ell(x, y, rx + p, ry + p, "#f4a838");
  for (const [x, y, rx, ry] of lobes) ell(x - 0.5, y - 0.6, rx * 0.65, ry * 0.6, "#ffcc50");
  for (const [x, y] of [[5, 12], [8, 9], [11, 9], [14, 7], [4, 14], [17, 5]]) put(x, y, "#fff0a0");
  for (const [x, y] of [[7, 16], [11, 13], [14, 11], [17, 8], [5, 11], [9, 14]]) put(x, y, "#d07820");
  const duct = [[5, 16], [6, 15], [6, 14], [7, 13], [8, 13], [9, 12], [10, 12], [11, 11], [12, 11], [13, 10], [14, 9], [15, 9], [16, 8], [16, 7], [17, 6]];
  for (const [x, y] of duct) put(x, y, "#48a866");
  put(8, 12, "#48a866"); put(9, 14, "#48a866"); put(12, 9, "#48a866"); put(14, 11, "#48a866");
  for (let k = 0; k < 3; k++) {
    const q = (f / 24 + k / 3) % 1;
    const i = Math.round((1 - q) * (duct.length - 1));
    put(duct[i][0], duct[i][1], "#e8ffc8");
  }
  for (let k = 0; k < 2; k++) {
    const q = (f / 24 + k / 2) % 1;
    const x = Math.round(5 - q * 2.4), y = Math.round(18 + q * q * 2);
    fx(x, y, "#48b870"); if (q > 0.3) fx(x, y - 1, "#a8f0b0");
  }
  if (beat < 8) spark(17, 2 + (beat < 4 ? 0 : 0), beat < 4 ? 1 : 0, "#f0b020", "#ffe278");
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
return pancreas_organ_8bit;
},
function(){
const water_slide_8bit = (() => {
  // ウォータースライダー　12fps・48コマ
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
  line(3, 6, 3, 17, "#98a4c0"); line(17, 9, 17, 17, "#98a4c0"); line(5, 13, 5, 17, "#98a4c0");
  ell(11, 17.5, 8.5, 2.3, "#2478c8");
  ell(11, 17, 7.5, 1.2, "#48b4ec");
  for (let i = 0; i < 3; i++) put(6 + i * 4 + Math.round(Math.sin(f / N * Math.PI * 4 + i)), 18, "#c8f0ff");
  const course = [[3, 3], [8, 4], [15, 5], [17, 7], [14, 9], [8, 9], [5, 11], [6, 13], [10, 14], [13, 16]];
  const pts = [];
  for (let i = 0; i < course.length - 1; i++) {
    const a = course[i], b = course[i + 1];
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k < n; k++) pts.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
  }
  pts.forEach(([x, y], k) => {
    const yellow = Math.floor(k / 4) % 2 === 0;
    put(x, y + 1, yellow ? "#e8a818" : "#1c60c0");
    put(x, y + 2, yellow ? "#c07808" : "#104488");
    put(x, y, yellow ? "#ffd838" : "#38a0f0");
    if (((k - Math.floor(f / 2)) % 4 + 4) % 4 === 0) put(x, y, "#ffffff");
  });
  const q = ((f + 14) % 48) / 36;
  if (q <= 1) {
    const [x, y] = pts[Math.round(q * (pts.length - 1))];
    rect(x - 1, y - 1, 4, 2, "#ff4860"); put(x - 1, y - 1, "#ffffff"); put(x + 2, y - 1, "#ffffff");
    rect(x, y - 3, 2, 2, "#ffcca0"); rect(x, y - 3, 2, 1, "#6a3420");
  }
  const s = (f + 14) % 48;
  const big = s >= 34 ? (s - 34) / 14 : -1;
  if (big >= 0) {
    for (let k = 0; k < 6; k++) {
      const a = Math.PI + (k + 0.5) / 6 * Math.PI, d = 2 + big * 5;
      const x = 14 + Math.cos(a) * d, y = 17 + Math.sin(a) * d + big * big * 4;
      fx(x, y, "#ffffff"); if (big < 0.6) fx(x, y + 1, "#48b4ec");
    }
  } else {
    const u = Math.floor(f / 3) % 3;
    fx(15 + u, 15 - (u === 1 ? 1 : 0), "#ffffff"); fx(12 - u, 15, "#8ee4fa");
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
return water_slide_8bit;
},
function(){
const massage_chair_8bit = (() => {
  // マッサージチェア　12fps・48コマ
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
  const sq = Math.round((Math.sin(ph * 2) + 1) * 0.5);
  poly([[7, 2], [14, 2], [17, 4], [16, 14], [5, 14], [4, 4]], "#dce0f0");
  rect(7, 3, 8, 11, "#342c48");
  rect(8, 2, 6, 3, "#4c4264"); put(8, 2, "#7a6c98"); put(9, 2, "#7a6c98");
  for (let i = 0; i < 4; i++) {
    const y = 6 + i * 2;
    const w = Math.sin(ph * 3 - i * 1.3);
    for (const x of [8, 12]) {
      put(x, y, w > 0.3 ? "#70c0ff" : "#6a5c88");
      put(x + 1, y, w > 0.3 ? "#3c8cf0" : "#4c4264");
      if (w > 0.7) { put(x, y - 1, "#c8f0ff"); put(x + 1, y - 1, "#70c0ff"); }
    }
  }
  rect(6, 13, 10, 3, "#4c4264"); rect(6, 13, 10, 1, "#7a6c98");
  rect(6, 16, 10, 4, "#c4c8dc");
  rect(7 + sq, 16, 3 - sq, 4, "#342c48"); rect(12, 16, 3 - sq, 4, "#342c48");
  for (const x of [3, 16]) {
    rect(x, 11, 3, 8, "#f4f6ff");
    rect(x, 10, 3, 2, "#4c4264");
    line(x + 1, 13, x + 1, 17, "#b4bcd4");
  }
  rect(17, 13, 2, 2, "#2a3a60"); put(17, 13, f % 16 < 8 ? "#50ff90" : "#287050"); put(18, 13, "#ffcc40");
  for (let k = 0; k < 2; k++) {
    const q = (f / 16 + k / 2) % 1;
    if (q > 0.8) continue;
    const y = 4 + k;
    for (let j = 0; j < 4; j++) { const o = j % 2; fx(2 - o, y + j, "#f89c28"); fx(19 + o, y + j, "#f89c28"); }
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
return massage_chair_8bit;
}
]);
