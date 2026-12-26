window.pixelBatch("5381-8bit",[
function(){
const balsam_pods_8bit = (() => {
  // はじけるホウセンカの実　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, sw = Math.round(Math.sin(a) * 0.8);
    const G = "#3a9a46", L = "#94c232", D = "#246a3a";
    line(9, 19, 10, 12, L); line(10, 12, 9 + sw, 6, L);
    line(10, 19, 11, 14, D);
    art(["gg....", ".gGg..", "..gggd"], 3, 15, { g: G, G: "#66c455", d: D });
    art(["....gg", "..gGg.", "dggg.."], 11, 16, { g: G, G: "#66c455", d: D });
    art(["gg...", "gGgg.", "..ggd"], 4, 8, { g: G, G: "#66c455", d: D });
    line(10, 11, 14, 9, D);
    for (const [x, y] of [[10 + sw, 4], [5 + sw, 5]]) {
      part(() => {
        art([".r.r.", "rrhrr", ".ryr.", "..r.."], x - 2, y - 2, { r: "#d93438", h: "#f4604a", y: "#ffd858" });
      }, "#6e0f24");
    }
    function pod(x, y, s) {
      part(() => {
        if (s < 0.7) { rect(x, y - 1, 2, 3, L); return; }
        art([".ll.", "lhll", "lhdl", "lhdl", "lldl", ".ll.", ".l.."], x - 1, y - 3, { l: L, h: "#c4e250", d: "#649428" });
      }, "#173f2c");
    }
    if (f < 20 || f >= 42) {
      const j = f > 11 && f < 20 ? (f % 2 ? 1 : 0) : 0;
      pod(14 + j, 12, f >= 42 ? (f - 41) * 0.14 : 1);
    } else {
      const t = f - 20;
      const c = t < 2 ? 0 : 1;
      part(() => {
        if (!c) art(["l..l", "l..l", ".ll."], 12, 9, { l: L });
        else {
          art(["ll.", "l.l", "..l", ".l."], 11, 8, { l: "#c4e250" });
          art([".ll", "l.l", "l..", ".l."], 15, 10, { l: L });
          art(["l..", "l.l", ".l."], 13, 13, { l: L });
        }
      }, "#173f2c");
      if (t < 17) {
        for (let i = 0; i < 8; i++) {
          const q = i * TAU / 8 + 0.3, r = 2 + t * (0.55 + (i % 3) * 0.12);
          const x = 14 + Math.cos(q) * r, y = 11 + Math.sin(q) * r + t * t * 0.012;
          if (x >= 2 && x <= 19 && y >= 2 && y <= 19) part(() => { put(x, y, "#8c4c28"); if (i % 2) put(x, y - 1, "#dc9c58"); });
        }
      }
      if (t < 4) spark(14, 11, 3 - Math.floor(t / 2), "#eeb030");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return balsam_pods_8bit;
},
function(){
const mirage_oasis_8bit = (() => {
  // 揺らぐ蜃気楼　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const fade = Math.max(0, Math.sin(a - 1.6));
    ell(3.8, 10, 1.6, 1.6, "#ffd858");
    const base = g;
    g = blank();
    part(() => {
      rect(5, 2, 13, 2, "#50a8f0"); rect(7, 4, 9, 1, "#50a8f0");
      put(7 + Math.round(Math.sin(a)), 3, W); put(12 + Math.round(Math.sin(a + 2)), 2, W); put(14, 3, W);
    }, "#24489c");
    function palm(x, y, len) {
      part(() => {
        line(x, y, x, y + len * 0.5, "#b87038"); line(x + 1, y + len * 0.5, x + 1, y + len, "#8c4c28");
      });
      part(() => {
        art([".gg.gg.", "ggggggg", "g.gog.g", "g..g..g"], x - 2, y + len - 1, { g: "#3a9a46", o: "#f08228" });
      }, "#173f2c");
    }
    palm(7, 5, 4);
    palm(14, 4, 7);
    const top = g;
    g = base;
    for (let y = 2; y <= 14; y++) {
      const dx = Math.round(Math.sin(y * 0.9 - a * 3) * (0.4 + fade * 1.3));
      if (fade > 0.2 && ((y + Math.floor(f / 2)) % 5) < fade * 3.2) continue;
      for (let x = 2; x <= 19; x++) if (top[y][x]) put(x + dx, y, top[y][x]);
    }
    const o = Math.floor(f / 3) % 4;
    for (let x = 4; x < 18; x++) if ((x + o) % 4 < 2) glint(x, 15, x < 11 ? "#eeb030" : "#2f74d4");
    poly([[2, 18], [5, 16], [9, 17], [14, 16], [19.5, 18], [19.5, 19.9], [2, 19.9]], "#eac68a");
    rect(3, 19, 16, 1, "#cda066");
    line(5, 17, 8, 18, "#fbe6b8"); line(14, 17, 17, 18, "#fbe6b8");
    part(() => { rect(4, 13, 1, 4, "#3a9a46"); put(3, 15, "#3a9a46"); put(3, 14, "#66c455"); }, "#173f2c");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mirage_oasis_8bit;
},
function(){
const lichen_rock_8bit = (() => {
  // 岩を彩る地衣類　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, grow = (1 - Math.cos(a)) / 2;
    poly([[2, 19.9], [2, 15], [4, 11], [8, 8], [13, 7], [17, 10], [19.5, 15], [19.5, 19.9]], "#767c92");
    poly([[4, 11], [8, 8], [13, 7], [17, 10], [13, 11], [8, 12]], "#a0a8ba");
    poly([[16, 10], [19.5, 15], [19.5, 19.9], [15, 19.9], [14, 13]], "#50546c");
    line(8, 12, 7, 15, "#50546c"); line(7, 15, 9, 18, "#50546c");
    const rock = g.map(r => r.slice());
    function patch(x, y, r, c, m) {
      const R = r * (0.7 + 0.45 * grow);
      for (let j = 2; j <= 19; j++) {
        for (let i = 2; i <= 19; i++) {
          const d = Math.hypot(i - x, (j - y) * 1.15);
          if (d <= R && rock[j][i]) g[j][i] = d > R - 1 ? c : m;
        }
      }
    }
    patch(6, 14, 2.6, "#ffab46", "#c4561c");
    patch(12, 10, 2.2, "#c8e4b8", "#5e8c76");
    patch(11, 16, 2.8, "#c8e4b8", "#5e8c76");
    patch(16.5, 15, 2.2, "#ffab46", "#f08228");
    function cup(x, y, h) {
      const H = Math.round(h * grow);
      part(() => {
        rect(x, y - H, 1, H + 1, "#90bc98");
        art(["ccc", ".c."], x - 1, y - H - 2, { c: "#c8e4b8" });
        if (grow > 0.6) { put(x - 1, y - H - 2, "#d93438"); put(x + 1, y - H - 2, "#d93438"); }
      }, "#24403c");
    }
    cup(7, 8, 2);
    cup(15, 7, 3);
    part(() => { put(2, 19, "#3a9a46"); put(3, 19, "#66c455"); put(3, 18, "#3a9a46"); put(18, 19, "#66c455"); put(19, 19, "#3a9a46"); }, "#173f2c");
    if (f % 24 < 8) spark(11, 4, 1 - Math.floor((f % 24) / 4), "#eeb030");
    if ((f + 12) % 24 < 8) spark(19, 6, 1 - Math.floor(((f + 12) % 24) / 4), "#94c232");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lichen_rock_8bit;
},
function(){
const shotel_blade_8bit = (() => {
  // 三日月形の曲剣ショーテル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 0.8);
    const cx = 10.3, cy = 10.6 + bob, R = 6.9, a0 = 150 * Math.PI / 180, span = 200 * Math.PI / 180;
    const g0 = (f % 24) / 24, s0 = g0 * 1.15 - 0.07;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        let q = Math.atan2(y - cy, x - cx) - a0;
        if (q < -0.15) q += TAU;
        const s = q / span, d = Math.hypot(x - cx, y - cy) - R;
        if (s > 1) continue;
        const w = 1.55 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, s), 2.4)), 0.7) + 0.3;
        if (Math.abs(d) <= w) put(x, y, Math.abs(s - s0) < 0.07 ? W : d > 0.35 ? "#dce0ee" : d < -0.5 ? "#767c92" : "#a0a8ba");
      }
    }
    const sp = Math.min(0.97, g0 * 1.15), q = a0 + span * sp;
    spark(cx + Math.cos(q) * (R + 1), cy + Math.sin(q) * (R + 1), 1, "#50a8f0");
    const hx = cx + Math.cos(a0) * R, hy = cy + Math.sin(a0) * R;
    part(() => {
      line(hx, hy, hx + 2.5, hy + 4.3, "#8c4c28"); line(hx + 1, hy, hx + 3.5, hy + 4.3, "#b87038");
    });
    part(() => { line(hx - 2, hy + 1.6, hx + 2, hy - 0.7, "#ffd858"); put(hx, hy + 0.5, "#d93438"); });
    part(() => { rect(hx + 2, hy + 4, 2, 2, "#eeb030"); });
    const t = (f + 24) % 48;
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (let k = 0; k < 2; k++) {
        const from = Math.floor(Math.max(0, u - 0.5) * 2 * 12), to = Math.floor(Math.min(1, u * 2) * 12);
        for (let i = from; i < to; i++) {
          const v = i / 12, m = 1 - v;
          glint(m * m * (13 + k * 2) + 2 * m * v * (20 + k) + v * v * (11 + k * 3), m * m * (11 + k) + 2 * m * v * 16 + v * v * 20, i > to - 3 ? "#50a8f0" : "#2f74d4");
        }
      }
    } else {
      glint(15, 15, "#2f74d4"); glint(16, 16, "#2f74d4"); glint(17, 13, "#50a8f0"); glint(18, 14, "#50a8f0");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shotel_blade_8bit;
},
function(){
const speargun_8bit = (() => {
  // 水中銃　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 0.6);
    const P = (s, n) => [3.5 + s * 0.866 + n * 0.5, 13 + bob - s * 0.5 + n * 0.866];
    const L = (s0, n0, s1, n1, c) => { const p = P(s0, n0), q = P(s1, n1); line(p[0], p[1], q[0], q[1], c); };
    const fired = f >= 12 && f < 36;
    let shift = 0;
    if (f >= 12 && f < 18) shift = (f - 11) * 0.67;
    else if (f >= 18 && f < 24) shift = 4;
    else if (f >= 24 && f < 36) shift = 4 * (36 - f) / 12;
    part(() => {
      L(-1, 0, 4, 0, "#40384e"); L(-1, 1, 4, 1, "#40384e"); L(-1, 2, 0, 3, "#2c2438");
      L(3, 2, 2, 6, "#40384e"); L(4, 2, 3, 6, "#5a526c");
    });
    put(P(7, 3)[0], P(7, 3)[1], "#f08228");
    part(() => {
      L(3, 0, 14, 0, "#5a526c"); L(3, 1, 14, 1, "#40384e");
      L(13.5, -0.5, 14.5, 2, "#a0a8ba");
    });
    part(() => {
      if (!fired) { L(5, -2.6, 14.5, -0.6, "#f08228"); put(P(5, -2.6)[0], P(5, -2.6)[1], "#ffab46"); }
      else {
        const w = Math.sin(f * 2.2) * Math.max(0, 20 - f) * 0.12;
        L(14.5, 1, 12.5 + w, 4.5, "#f08228"); L(12.5 + w, 4.5, 9, 3, "#c4561c");
      }
    });
    const tail = 4 + shift * 2, tip = 15 + shift;
    part(() => {
      L(tail, -1.6, tip, -1.6, "#dce0ee");
      const p = P(tip, -1.6);
      poly([[p[0] + 3, p[1] - 1.8], [p[0] - 1, p[1] - 2.4], [p[0] + 1, p[1] + 1.6]], W);
      put(p[0] + 1, p[1] - 1, W);
    });
    if (f >= 12) {
      const t = f - 12;
      for (let i = 0; i < 6; i++) {
        const s = 8 + i * 2.2;
        if (s > 14 + shift || t > 20 + i * 2) continue;
        const q = P(s, -3 + Math.sin(i * 2.1 + t * 0.6));
        const y = q[1] - t * 0.18 - (i % 2);
        glint(q[0], y, "#2f74d4");
        if (i % 2) { glint(q[0] - 1, y, "#50a8f0"); glint(q[0], y - 1, "#a4e0ff"); }
      }
    }
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, x = 13 + i * 3 + Math.round(Math.sin(a * 3 + i * 2) * 0.6), y = 20 - t * 0.2;
      glint(x, y, "#2f74d4");
      if (i === 1) { glint(x + 1, y, "#50a8f0"); glint(x, y - 1, "#a4e0ff"); }
    }
    if (f >= 12 && f < 15) spark(P(15, -1.6)[0], P(15, -1.6)[1], 2, "#50a8f0");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speargun_8bit;
},
function(){
const taotie_8bit = (() => {
  // 青銅に宿る饕餮　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const open = f < 16 ? 0 : f < 22 ? (f - 15) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const o = Math.round(open * 3);
    const glow = f >= 10 && f < 40;
    const G = "#cca444", D = "#765624";
    rect(3, 3, 16, 16, "#163e3e");
    for (const [x, y] of [[4, 17], [7, 17], [14, 17], [17, 17], [10, 3], [11, 3]]) put(x, y, "#306c60");
    // 角と耳
    part(() => {
      for (const m of [false, true]) {
        const rows = [".ggg...", "gdd.gg.", "g....gg", "gg.g.gg", ".gg..g."];
        art(m ? rows.map(r => r.split("").reverse().join("")) : rows, m ? 13 : 2, 2, { g: G, d: D });
      }
    });
    // 下あご
    part(() => {
      rect(6, 14 + o, 10, 2, "#348a74");
      rect(8, 16 + o, 6, 1, "#5cb494");
    });
    if (o > 0) part(() => {
      rect(6, 13, 10, o + 1, "#2c0c14");
      rect(9, 13 + o, 4, 1, "#d93438");
    });
    part(() => {
      put(7, 13 + o, "#fbe6b8"); put(14, 13 + o, "#fbe6b8");
    });
    // 顔
    part(() => {
      art([
        ".vvvv..vvvv.",
        "vggggvvggggv",
        "vvvvvggvvvvv",
        "vvvvvggvvvvv",
        "vvvvvvvvvvvv",
        "vvvvhvvhvvvv",
        "vvvdhhhhdvvv",
        ".vvvvvvvvvv."
      ], 5, 6, { v: "#348a74", g: G, h: "#5cb494", d: "#143c3c" });
    });
    for (const x of [6, 13]) {
      const iris = glow ? (f % 6 < 3 ? "#d93438" : "#f4604a") : "#eac68a";
      rect(x, 8, 3, 3, iris);
      put(x + 1, 9, glow ? "#ffd858" : "#2c1810");
      put(x, 8, W);
      if (glow && f % 12 < 6) { glint(x + 1, 7, "#f4604a"); glint(x === 6 ? 5 : 16, 9, "#f4604a"); }
    }
    rect(6, 13, 10, 1, "#eac68a");
    put(8, 13, "#a87848"); put(11, 13, "#a87848"); put(13, 13, "#a87848");
    put(6, 14, W); put(15, 14, W);
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return taotie_8bit;
},
function(){
const homunculus_8bit = (() => {
  // フラスコの中の小人　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 0.9);
    ell(10.5, 12.5, 7.8, 7.4, "#c4e8f4");
    rect(8, 4, 6, 3, "#c4e8f4");
    for (let y = 8; y <= 19; y++) {
      const top = 8 + Math.round(Math.sin(a * 2) * 0.5);
      for (let x = 3; x <= 18; x++) {
        if (Math.hypot((x - 10.5) / 6.9, (y - 12.5) / 6.6) <= 1 && y >= top) put(x, y, y === top ? "#d4f8ec" : y < 16 ? "#74c8c8" : "#56acb8");
      }
    }
    part(() => { rect(7, 4, 8, 1, "#b4dcec"); });
    part(() => { rect(9, 2, 4, 2, "#b87038"); put(9, 2, "#dc9c58"); });
    const y = bob, tap = f % 12 < 6;
    const blink = f % 24 >= 20 && f % 24 < 23;
    part(() => {
      art([
        "....w..",
        ".wwwww.",
        "wwwwwww",
        "wwwwwww",
        "wwwwwww",
        ".wwwww.",
        "..www..",
        "..www..",
        ".ww.ww."
      ], 6, 8 + y, { w: "#fbf8ff" });
      line(11, 15 + y, 14, 15 + y, "#e8e4f0");
      line(14, 15 + y, tap ? 16 : 14, 13 + y, "#e8e4f0");
      if (tap) rect(16, 12 + y, 2, 2, "#fbf8ff");
      put(6, 15 + y, "#e8e4f0");
    }, "#3c4c78");
    for (const x of [7, 10]) {
      if (blink) rect(x, 12 + y, 2, 1, K);
      else { rect(x, 11 + y, 1, 2, K); put(x + 1, 11 + y, K); put(x + 1, 12 + y, K); put(x, 11 + y, W); }
    }
    put(6, 13 + y, "#ff9ebc"); put(12, 13 + y, "#ff9ebc");
    put(9, 13 + y, "#8c4860");
    if (tap) { const r = f % 12 < 3 ? 0 : 1; glint(20, 10 + y - r, "#56acb8"); glint(20, 12 + y, "#56acb8"); glint(20, 14 + y + r, "#56acb8"); }
    [[5, 0], [15, 13], [14, 34], [4, 27]].forEach(b => {
      const t = (f + b[1]) % 48, by = 18 - t * 0.19;
      put(b[0], by, "#d4f8ec");
    });
    put(5, 10, W); put(4, 11, W); put(4, 12, W);
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homunculus_8bit;
},
function(){
const amphisbaena_8bit = (() => {
  // 双頭蛇アンフィスバエナ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const spin = f / N * TAU, R = 6.2, c = 10.5;
    const at = (q, r) => [c + Math.cos(q + spin) * r, c + Math.sin(q + spin) * r];
    const h0 = -Math.PI / 2 - 0.85, h1 = -Math.PI / 2 + 0.85, len = TAU - (h1 - h0);
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        let q = Math.atan2(y - c, x - c) - spin - h1;
        q = ((q % TAU) + TAU) % TAU;
        const u = q / len, d = Math.hypot(x - c, y - c) - R;
        if (u > 1) continue;
        const w = 1.1 + Math.sin(u * Math.PI) * 0.6;
        if (Math.abs(d) <= w) put(x, y, d < -0.5 ? "#ffd858" : Math.floor(u * 14) % 3 === 0 && d > 0 ? "#3e7424" : d > 0.8 ? "#d4f264" : "#96d034");
      }
    }
    const phase = f % 16 < 8;
    [[h0, 1, phase], [h1, -1, !phase]].forEach(([q, dir, out]) => {
      const H = (along, side) => at(q + dir * along / R, R + side);
      if (out) {
        for (const [al, sd] of [[2.8, 0], [3.8, 0], [4.6, -0.8], [4.6, 0.8]]) { const p = H(al, sd); glint(p[0], p[1], "#d93438"); }
      }
      part(() => {
        const p = H(0, 0), s = H(1.4, 0);
        ell(p[0], p[1], 2.2, 2.2, "#96d034");
        ell(s[0], s[1], 1.6, 1.6, "#96d034");
      }, "#244a1c");
      const e = H(0.6, 0.9), e2 = H(0.6, -1);
      put(e[0], e[1], K); put(e2[0], e2[1], "#ffd858");
    });
    if (f % 16 === 8 || f % 16 === 9) spark(c, c, 2, "#eeb030");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amphisbaena_8bit;
},
function(){
const krampus_8bit = (() => {
  // 鎖を鳴らすクランプス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const b = Math.round(Math.max(0, Math.sin(a * 2)) * 0.8), sw = Math.sin(a * 2);
    const F = "#40324a", H = "#5c4a66";
    // 背の籠
    part(() => {
      poly([[13, 8 + b], [19.9, 7 + b], [19, 16 + b], [14, 16 + b]], "#cda066");
      for (let y = 9; y < 16; y += 2) rect(13, y + b, 7, 1, "#8c4c28");
      rect(16, 8 + b, 1, 8, "#a87848");
      rect(13, 7 + b, 7, 1, "#b87038");
    });
    part(() => { line(17, 6 + b, 18, 4 + b, "#8c4c28"); line(15, 6 + b, 15, 5 + b, "#62321f"); });
    // 脚とひづめ
    part(() => { rect(7, 16, 2, 3, F); rect(12, 16, 2, 3, F); });
    part(() => { rect(6, 19, 3, 1, "#a0a8ba"); rect(12, 19, 3, 1, "#a0a8ba"); });
    part(() => { ell(10.5, 14 + b, 4.4, 3.4, F); put(9, 14 + b, H); put(12, 15 + b, H); put(8, 16 + b, H); });
    // 角
    part(() => {
      art([".tt.......tt.", "tt.........tt", "t...........t", "tt.........tt", ".tt.......tt."], 4, 2 + b, { t: "#eac68a" });
    });
    part(() => {
      art([
        "..fffff..",
        ".fhfffhf.",
        "fffffffff",
        "ffsssssff",
        "fsyksykss",
        ".sssssss.",
        "..skkks.."
      ], 6, 5 + b, { f: F, h: H, s: "#985058", y: "#ffd858", k: "#24060e" });
      put(10, 10 + b, "#c07468"); put(11, 10 + b, "#c07468");
    });
    put(9, 11 + b, W); put(11, 11 + b, W);
    const tx = Math.round(Math.sin(a * 3));
    part(() => { rect(10, 12 + b, 2, 2, "#d93438"); rect(10 + tx, 14 + b, 2, 2, "#f4604a"); }, "#6e0f24");
    // 腕と鎖
    const hx = 4 + Math.round(sw * 0.6), hy = 13 + b - Math.round(Math.abs(sw));
    part(() => { line(8, 12 + b, hx, hy, F); line(8, 13 + b, hx, hy + 1, F); });
    let x = hx, y = hy + 2;
    for (let i = 0; i < 5; i++) {
      put(x, y, i % 2 ? "#767c92" : "#ccd2de");
      x += Math.sin(a * 2 - i * 0.6) * 0.6 * (i / 4 + 0.3); y += 1;
    }
    part(() => { rect(hx - 1, hy, 3, 2, "#a0a8ba"); });
    if (f % 12 < 3) { glint(1, 16, "#eeb030"); glint(2, 18, "#eeb030"); }
    // 白い息
    const t = f % 24;
    if (t < 18) {
      const bx = 5 - t * 0.18, by = 9 + b - t * 0.15;
      part(() => {
        put(bx, by, W); put(bx - 1, by, "#dce0ee");
        if (t > 4) { put(bx, by - 1, W); put(bx - 1, by - 1, W); }
      }, "#8c8cb0");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return krampus_8bit;
},
function(){
const tea_stone_mill_8bit = (() => {
  // 抹茶を挽く茶臼　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    part(() => { ell(10.5, 17, 8.6, 2.6, "#8c4c28"); rect(5, 17, 12, 1, "#62321f"); });
    part(() => {
      rect(4, 13, 14, 3, "#454458"); ell(10.5, 16, 6.6, 1, "#454458");
      rect(4, 13, 3, 3, "#62627a"); rect(15, 13, 3, 3, "#2e2c3e");
    });
    part(() => { ell(10.5, 12.5, 6.4, 1.5, "#88c02c"); put(6, 12, "#b4e04c"); put(9, 13, "#e0f890"); put(14, 12, "#b4e04c"); }, "#3c6418");
    part(() => {
      rect(6, 7, 10, 5, "#62627a");
      rect(6, 7, 2, 5, "#8c8ea4"); rect(14, 7, 2, 5, "#454458");
      rect(7, 6, 8, 1, "#8c8ea4");
      for (let x = 8; x < 14; x += 2) put(x, 11, "#2e2c3e");
    });
    put(9, 7, "#2e2c3e"); put(10, 7, "#2e2c3e");
    // 横柄
    const hx = 10.5 + Math.cos(a) * 7.4, hy = 8 + Math.sin(a) * 2.2;
    part(() => { line(10.5 + Math.cos(a) * 4, 8 + Math.sin(a), hx, hy, "#b87038"); });
    part(() => { line(hx, hy, hx, hy - 4, "#eac68a"); put(hx, hy - 4, "#fbe6b8"); });
    // 舞い落ちる粉
    for (let i = 0; i < 8; i++) {
      const t = (f * 2 + i * 11) % 48 / 48;
      const side = i % 2 ? 1 : -1;
      glint(10.5 + side * (5 + (i % 3) + t * 2), 13 + t * t * 5, i % 3 ? "#5c9020" : "#88c02c");
    }
    const grow = (1 - Math.cos(a)) / 2;
    part(() => {
      for (const [x, s] of [[4, 1], [17, -1]]) {
        rect(x - 2, 19, 5, 1, "#88c02c"); rect(x - 1, 18, 3, 1, "#b4e04c");
        if (grow > 0.5) put(x, 17, "#e0f890");
      }
      rect(9, 19, 4, 1, "#88c02c");
    }, "#3c6418");
    if (f % 16 < 6) spark(16, 16, 1 - Math.floor(f % 16 / 3), "#88c02c");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tea_stone_mill_8bit;
}
]);
