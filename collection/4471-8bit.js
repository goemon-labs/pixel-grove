window.pixelBatch("4471-8bit",[
function(){
const polo_mallet_8bit = (() => {
  // ポロのマレット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", t: "#d9ab78", T: "#f2cf9c", n: "#8a5c3c", r: "#d02c38", R: "#6e0f1e", w: "#9c5528", W2: "#c47a38", v: "#72391f", y: "#ffc930", l: "#dbe2f0", g: "#35984a", G: "#66c255", e: "#1d6b3c", s: "#8fa0c8", q: "#c47a38" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const keys = [[0, 0.12], [6, 0.1], [18, -0.44], [21, -0.44], [24, -0.1], [29, 0.44], [33, 0.44], [42, 0.12], [48, 0.12]];
  let a = 0.12;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const p = keys[i - 1], q = keys[i];
    const k = (f - p[0]) / (q[0] - p[0]);
    a = p[1] + (q[1] - p[1]) * k * k * (3 - 2 * k);
    break;
  }
  const at = (r, off) => [11 + Math.sin(a) * r + Math.cos(a) * off, 3 + Math.cos(a) * r - Math.sin(a) * off];
  part(() => {
    rect(2, 20, 19, 1, "g");
    for (let x = 3; x < 20; x += 3) { put(x, 20, "G"); put(x + 1, 20, "e"); }
  });
  // 球
  let bx = 15, by = 18;
  if (f >= 24 && f < 34) { const t = f - 24; bx = 15 + t * 0.9; by = 18 - t * 1.5 + t * t * 0.07; }
  else if (f >= 34 && f < 46) bx = 15 + (46 - f) * 0.4;
  if (!(f >= 30 && f < 34)) part(() => { art([".W.", "WWl", ".l."], Math.round(bx) - 1, Math.round(by) - 1); });
  // 柄と握り
  part(() => { line(...at(0, 0), ...at(12, 0), "t"); });
  part(() => { line(...at(0, 0), ...at(3, 0), "r"); put(...at(1, 0), "R"); });
  // 木の槌頭
  part(() => {
    poly([at(12, -4.5), at(12, 4.5), at(15, 4.5), at(15, -4.5)], "w");
    line(...at(12.5, -3), ...at(12.5, 3), "q");
    for (const s of [-3.5, 3.5]) line(...at(12, s), ...at(15, s), "y");
    line(...at(14.5, -2), ...at(14.5, 2), "v");
  });
  if (f >= 24 && f < 33) {
    const t = f - 24;
    if (t < 4) spark(15, 17, t < 2 ? 2 : 1, "y");
    for (let i = 0; i < 5; i++) {
      const x = 13 + (i - 2) * t * 0.45, y = 19 - (3 + (i * 3) % 4) * t * 0.3 + t * t * 0.18;
      if (y < 20) glow(x, y, i % 2 ? "w" : "n");
    }
  }
  if (f >= 21 && f < 28) for (let k = 1; k <= 3; k++) glow(...at(13 - k * 2, -6), "s");
}

  return function(frame = 0) {
    const f = (((frame + 16) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return polo_mallet_8bit;
},
function(){
const swim_start_block_lane_8bit = (() => {
  // 競泳プール台　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#1c2f6b", b: "#2555a8", c: "#3484d4", d: "#5db4ee", e: "#b4e6ff", g: "#848996", G: "#a8acb4", s: "#cdd7e8", S: "#9fabc6", t: "#6f7a9c", r: "#d02c38", R: "#ff8a74" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  part(() => { rect(3, 8, 17, 3, "G"); for (let x = 4; x < 20; x += 3) put(x, 9, "g"); });
  part(() => {
    for (let y = 11; y <= 20; y++) {
      const k = (y - 11) / 9, x0 = Math.round(3 - k), x1 = Math.round(19 + k);
      for (let x = x0; x <= x1; x++) {
        const w = Math.sin(x * 0.9 + y * 1.6 - ph * 2) + Math.sin(x * 0.55 - y * 1.3 + ph);
        put(x, y, w > 1.55 ? "e" : w > 1 ? "d" : w < -1.3 || y === 11 ? "b" : "c");
      }
    }
  });
  // コースロープ
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = 11 + s * Math.round(6 + i * 0.3);
      const on = Math.floor((i + Math.floor(f / 8)) / 2) % 2;
      put(x, 12 + i, on ? "W" : "r");
      put(x + s, 12 + i, on ? "s" : "R");
    }
  }
  // 飛び込み台
  part(() => { rect(8, 5, 7, 7, "S"); line(9, 6, 9, 10, "s"); line(13, 6, 13, 10, "t"); });
  part(() => { rect(7, 2, 9, 2, "s"); line(6, 4, 16, 4, "S"); line(7, 2, 15, 2, "W"); for (const x of [9, 11, 13]) put(x, 3, "t"); });
  rect(10, 7, 3, 3, "r"); put(10, 7, "R");
  line(6, 7, 7, 8, "s"); line(16, 7, 15, 8, "s");
  // 水しぶき
  const t = f - 8;
  if (t >= 0 && t < 30) {
    const k = t / 30;
    const rr = 2 + k * 6;
    for (let q = 0; q < 24; q++) {
      const an = q * Math.PI / 12;
      if (k < 0.8) glow(11 + rr * Math.cos(an), 17 + rr * 0.34 * Math.sin(an), k < 0.4 ? "W" : "e");
    }
    const h = Math.sin(Math.min(1, t / 20) * Math.PI);
    if (h > 0.15) {
      part(() => {
        for (const [dx, m] of [[-2, 0.5], [0, 1], [2, 0.6]]) line(11 + dx, 17, 11 + dx + Math.sign(dx), 17 - Math.round(h * 5 * m), "e");
        line(8, 17, 14, 17, "W"); line(9, 16, 13, 16, "W"); line(9, 18, 13, 18, "e");
      });
    }
    for (let i = 0; i < 6; i++) {
      const u = t * 0.4, x = 11 + (i - 2.5) * 0.45 * u * 1.6, y = 15 - (1.6 + (i * 5) % 7 * 0.15) * u + u * u * 0.2;
      if (y < 18 && y > 10 && x > 3 && x < 19) glow(x, y, "W");
    }
  }
  if ((f + 4) % 24 < 8) spark(19, 3, 1, "d");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return swim_start_block_lane_8bit;
},
function(){
const pole_vault_8bit = (() => {
  // 棒高跳び　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#14286a", b: "#1e42a0", c: "#2e66d0", d: "#4c92ee", e: "#9cccff", o: "#c25216", O: "#ee7a1e", s: "#cdd7e8", S: "#6f7a9c", y: "#ffc930", r: "#d02c38", R: "#ee4b45", k: "#f2b890", h: "#5c2f23", B: "#383046", p: "#f2ead0" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  part(() => { line(2, 20, 20, 20, "o"); line(3, 20, 19, 20, "O"); });
  part(() => {
    poly([[10, 15], [19, 15], [20, 16], [11, 16]], "d");
    rect(11, 17, 10, 3, "c"); line(11, 19, 20, 19, "b"); line(12, 18, 19, 18, "W");
    rect(10, 16, 1, 3, "a"); line(14, 17, 14, 19, "b"); line(17, 17, 17, 19, "b");
  });
  // 支柱と横木
  const shake = f >= 28 && f < 33 ? f % 2 : 0;
  part(() => { line(15, 3, 15, 15, "S"); });
  part(() => { for (let i = 0; i <= 4; i++) put(15 - i, 8 + Math.round(i / 2) + shake, i % 2 ? "r" : "y"); });
  part(() => { line(10, 5, 10, 18, "s"); rect(9, 19, 3, 1, "S"); });
  // 選手
  const keys = [
    [0, 5, 15, 0], [6, 6, 15, 0.15], [13, 8, 12, 1.3], [19, 9, 7, 2.6], [24, 12, 5, 1.6],
    [29, 16, 7, 0.4], [34, 16, 13, -1.2], [36, 16, 14, -1.5], [38, 16, 13, -1.4], [41, 16, 14, -1.3], [48, 5, 15, 0]
  ];
  let x = 5, y = 15, a = 0;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const p = keys[i - 1], q = keys[i], k = (f - p[0]) / (q[0] - p[0]);
    x = p[1] + (q[1] - p[1]) * k; y = p[2] + (q[2] - p[2]) * k; a = p[3] + (q[3] - p[3]) * k;
    break;
  }
  const B = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
  // 棒
  let pole;
  if (f < 8) pole = [[x - 3, y + 1], [x + 2, y], [x + 6, y - 2 + Math.floor(f / 3)]];
  else if (f < 22) {
    const hand = B(1, -2), k = Math.sin((f - 8) / 14 * Math.PI);
    pole = [[9, 19], [(9 + hand[0]) / 2 - 4 * k, (19 + hand[1]) / 2 - 1], hand];
  } else if (f < 40) {
    const k = Math.min(1, (f - 22) / 12);
    pole = [[9, 19], [9 - 3 * k, 14], [9 - 6 * k, 9 + 10 * k]];
  } else {
    const k = (f - 40) / 8;
    pole = [[9 - 7 * k, 19 - 3 * k], [3 + 2 * k, 14 + 2 * k], [3 + 6 * k, 19 - 6 * k]];
  }
  part(() => {
    let prev = pole[0];
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const n = [u * u * pole[0][0] + 2 * u * t * pole[1][0] + t * t * pole[2][0], u * u * pole[0][1] + 2 * u * t * pole[1][1] + t * t * pole[2][1]];
      line(prev[0], prev[1], n[0], n[1], "p");
      prev = n;
    }
  });
  const run = f < 8 ? Math.round(Math.sin(f * Math.PI / 2)) : 0;
  part(() => {
    line(...B(0, 1), ...B(-1 - run, 4), "k");
    line(...B(0, 1), ...B(1 + run, 4), "k");
    put(...B(-1 - run, 4), "W"); put(...B(1 + run, 4), "W");
    line(...B(0, -1), ...B(0, 0), "r"); line(...B(1, -1), ...B(1, 0), "R");
    line(...B(0, 1), ...B(1, 1), "B");
    line(...B(0, -3), ...B(1, -3), "k"); line(...B(0, -2), ...B(1, -2), "k");
    line(...B(0, -4), ...B(1, -4), "h"); put(...B(0, -3), "h");
    put(...B(2, -1), "k");
  });
  if (f >= 35 && f < 40) { const t = f - 35; spark(12 - Math.floor(t / 2), 14 - t, 1, "d"); spark(20, 14 - t, 1, "d"); }
  if (f >= 23 && f < 31) spark(19, 4, f < 25 || f > 28 ? 1 : 2, "y");
}

  return function(frame = 0) {
    const f = (((frame + 17) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return pole_vault_8bit;
},
function(){
const punching_mitts_8bit = (() => {
  // パンチングミット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", r: "#d02c38", R: "#ff8a74", d: "#201a28", e: "#342c42", f: "#4e4462", g: "#847a9e", y: "#ffc930", o: "#f06a1e", l: "#dbe2f0" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  function pop(t) { return t < 0 || t > 10 ? 0 : t < 3 ? t / 3 : t < 6 ? 1 : (10 - t) / 4; }
  const lk = pop(f % 24 - 2), rk = pop((f + 12) % 24 - 2);
  function mitt(s, c, hi, lo, k) {
    const cx = 11 + s * (5 - Math.round(k)), cy = 10 + Math.round(k) + Math.round(Math.sin(ph * 2 + s) * 0.6);
    const big = k > 0.6 ? 0.6 : 0;
    part(() => {
      rect(cx - 2 + s, cy + 4, 5, 20 - cy - 3, c);
      line(cx - 2 + s, 18, cx + 2 + s, 18, "l");
      line(cx - 2 + s, 20, cx + 2 + s, 20, lo);
    });
    part(() => {
      ell(cx, cy, 3.8 + big, 5 + big, c);
      ell(cx - s * (3 + big), cy + 2, 1.2, 2.2, c);
      line(cx - 2, cy - 4, cx, cy - 5, hi); put(cx - 3, cy - 2, hi);
      line(cx + 2, cy + 4, cx + 3, cy + 2, lo);
    });
    art([".WWW.", "WrrrW", "WrWrW", "WrrrW", ".WWW."], cx - 2, cy - 3);
  }
  const left = () => mitt(-1, "r", "R", "a", lk);
  const right = () => mitt(1, "e", "g", "d", rk);
  if (lk >= rk) { right(); left(); }
  else { left(); right(); }
  function impact(x, y, t) {
    if (t < 3 || t > 9) return;
    const r = 2 + Math.floor((t - 3) / 3);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
      glow(x + dx * r, y + dy * r, "y");
      glow(x + dx * (r + 1), y + dy * (r + 1), "o");
    }
    if (t < 6) spark(x, y, 2, "y");
  }
  impact(7, 4, f % 24);
  impact(15, 4, (f + 12) % 24);
}

  return function(frame = 0) {
    const f = (((frame + 5) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return punching_mitts_8bit;
},
function(){
const dosojin_statue_8bit = (() => {
  // 道祖神の石像　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#356b30", M: "#549238", n: "#82b842", N: "#bade68", a: "#4c4e58", b: "#6e7078", c: "#93959a", d: "#b6b7b6", e: "#d8d8d0", r: "#d02c38", R: "#ff8a74", p: "#e8a0a0", w: "#c47a38", y: "#ffc930", Y: "#ffe466", u: "#3484d4", g: "#35984a" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  part(() => {
    poly([[2, 19], [2, 10], [4, 5], [7, 2], [11, 2], [14, 5], [15, 9], [15, 19]], "b");
    line(3, 10, 3, 17, "c"); line(14, 8, 14, 18, "a");
    // 苔
    line(6, 3, 11, 3, "M"); line(7, 2, 10, 2, "n"); put(8, 2, "N"); put(5, 4, "M"); put(12, 4, "m");
    line(2, 11, 2, 14, "m"); line(15, 13, 15, 17, "M"); put(3, 18, "M"); put(4, 19, "n"); put(13, 19, "M");
  });
  // 寄り添う二体
  for (const [x, lean] of [[3, 1], [10, -1]]) {
    const h = x + Math.max(0, lean) - (lean < 0 ? 1 : 0);
    part(() => {
      rect(x, 12, 5, 7, "c");
      art([".eee.", "eeddd", "ddddd", "ddddd", ".ddd."], h, 6);
    });
    put(h + 1, 8, "K"); put(h + 3, 8, "K");
    put(h, 9, "p"); put(h + 4, 9, "p"); put(h + 2, 10, "a");
    rect(h, 11, 5, 2, "r"); line(h + 1, 11, h + 3, 11, "R"); rect(h + 1, 13, 3, 1, "r");
    put(x + 1, 16, "b"); put(x + 2, 15, "b"); put(x + 3, 16, "b");
  }
  // 台座
  part(() => { rect(2, 19, 15, 2, "c"); line(2, 19, 16, 19, "d"); put(5, 20, "M"); put(12, 20, "m"); });
  // 風車
  part(() => { line(18, 11, 18, 20, "w"); });
  const step = Math.floor(f / 3) % 4;
  const blades = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const cols = ["r", "y", "u", "g"];
  part(() => {
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = blades[k];
      const c = cols[(k - step + 4) % 4];
      put(18 + dx, 8 + dy, c); put(18 + dx * 2, 8 + dy * 2, c);
      put(18 + dx - dy, 8 + dy + dx, c);
    }
    put(18, 8, "Y");
  });
  // 草
  [[2, 0], [8, 2], [15, 3], [20, 5]].forEach(([x, i]) => {
    const w = Math.round(Math.sin(ph * 2 + i * 1.3));
    part(() => { line(x, 20, x + w, 17, "n"); put(x + (x < 19 ? 1 : -1), 20, "M"); put(x + (x < 19 ? 1 : -1), 19, "M"); });
  });
  art([".W.", "WYW"], 10, 19);
  if ((f + 6) % 24 < 8) spark(17, 3, 1, "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return dosojin_statue_8bit;
},
function(){
const moving_walkway_8bit = (() => {
  // 動く歩道　12fps・10コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const at = (u, v) => [3 + 12 * u + 5 * v, 13 - 8 * u + 7 * v];
    poly([at(0, 1), at(1, 1), [20.4, 13.4], [8.4, 21.6]], "#a9b4cc");
    poly([at(0, 0), at(0, 1), [8.4, 21.6], [3, 14.6]], "#6d7896");
    for (let y = 4; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      const u = (7 * (x - 3) - 5 * (y - 13)) / 124, v = (8 * (x - 3) + 12 * (y - 13)) / 124;
      if (u < -0.03 || u > 1.03 || v < -0.03 || v > 1.03) continue;
      let c;
      if (v < 0.14 || v > 0.86) c = "#ffd23a";
      else c = (((u * 3 - t / 10) % 1) + 1) % 1 < 0.45 ? "#4b536f" : "#8d99b6";
      put(x, y, c);
    }
    outline();
    for (const v of [0, 1]) {
      const q = at(0, v);
      for (let k = 0; k <= 12; k++) {
        const x = q[0] + k, y = Math.round(q[1] - 8 * k / 12) - 2;
        put(x, y - 1, K);
        put(x, y, (k - Math.floor(t / 2) + 10) % 5 === 0 ? "#8a8cb0" : "#2e2b3f");
        put(x, y + 1, "#eef2fc");
      }
      put(q[0] - 1, q[1] - 2, K);
      put(q[0] + 13, q[1] - 10, K);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 10) + 10) % 10;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return moving_walkway_8bit;
},
function(){
const car_wash_machine_8bit = (() => {
  // 自動洗車機　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function rnd(n) {
    const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453;
    return v - Math.floor(v);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    rect(3, 20, 18, 2, "#9aa2c0");
    for (const x of [3, 19]) { rect(x, 6, 2, 14, "#2f7ad8"); rect(x, 6, 1, 14, "#5aa8f5"); }
    rect(3, 3, 18, 4, "#2f7ad8");
    rect(4, 3, 16, 1, "#5aa8f5");
    for (let i = 0; i < 5; i++) put(6 + i * 3, 5, (Math.floor(t / 5) + i) % 3 === 0 ? "#fff27a" : "#e8892a");
    const cx = 12 + Math.round(Math.sin(TAU * t / 60));
    poly([[cx - 4, 15], [cx - 2.4, 10.4], [cx + 3, 10.4], [cx + 5, 15]], "#e32f3c");
    rect(cx - 2, 12, 2, 2, "#b8ecff");
    rect(cx + 1, 12, 2, 2, "#b8ecff");
    rect(cx - 5, 15, 11, 4, "#e32f3c");
    rect(cx - 4, 15, 9, 1, "#ff6a5c");
    put(cx + 5, 16, "#fff6a0");
    put(cx - 5, 16, "#ffb14a");
    for (const side of [-1, 1]) {
      const bx = 12 + side * 6 - side * Math.round(Math.abs(Math.sin(TAU * t / 30)));
      for (let y = 7; y <= 18; y++) {
        const k = (y + Math.floor(t / 3)) % 4;
        for (let i = -1; i <= 1; i++) {
          if (i !== 0 && k === 3) continue;
          put(bx + i, y, (y + side * i + 40 - Math.floor(t / 3)) % 4 < 2 ? (i < 0 ? "#9af3e2" : "#35c9c0") : (i < 0 ? "#fff08a" : "#ffc22e"));
        }
      }
    }
    for (const wx of [cx - 3, cx + 3]) {
      rect(wx - 1, 18, 3, 3, "#332d45");
      put(wx + [0, 1, 0, -1][Math.floor(t / 3) % 4], 19 + [-1, 0, 1, 0][Math.floor(t / 3) % 4], "#80799a");
      put(wx, 19, "#d6deee");
    }
    outline();
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 13) % 30) / 30;
      const side = i % 2 ? 1 : -1;
      const x = 12 + side * (3 + rnd(i) * 3 + p * 2);
      const y = 10 + rnd(i + 20) * 7 - Math.sin(p * Math.PI) * 3;
      if (i % 3 === 0) { put(x, y, "#d8f4ff"); put(x, y + 1, "#48aef0"); }
      else { put(x, y, "#ffffff"); if (i % 3 === 1) { put(x + 1, y, "#f4fdff"); put(x, y + 1, "#b5e2f8"); } }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return car_wash_machine_8bit;
},
function(){
const glow_spin_top_8bit = (() => {
  // 光る電飾コマ　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const sway = Math.sin(TAU * t / 30);
    const off = (y) => Math.round(sway * 1.4 * (21 - y) / 16);
    const hues = ["#ff4f62", "#ff9d2e", "#ffe84a", "#4fe06a", "#3fc4ff", "#a878ff"];
    for (let y = 17; y <= 21; y++) {
      const half = Math.max(0, Math.round((21 - y) * 0.8));
      for (let i = -half; i <= half; i++) put(12 + i + off(y), y, i < 0 ? "#dbe3f2" : "#8a93b4");
    }
    for (let y = 9; y <= 18; y++) for (let x = 2; x <= 22; x++) {
      const dx = (x - off(y) - 12) / 8, dy = (y - 13.5) / 4.2;
      const r = Math.hypot(dx, dy);
      if (r > 1.06) continue;
      let c = dy > 0.55 ? "#6fb6d8" : "#dffaff";
      if (r > 0.52) {
        const k = Math.floor(Math.atan2(dy, dx) / TAU * 12 + t / 2.5 + 120);
        c = k % 2 ? "#b4e9f4" : hues[(k + Math.floor(t / 10)) % 6];
      }
      put(x, y, c);
    }
    rect(10 + off(12), 12, 5, 2, "#a9b4cc");
    for (let y = 6; y <= 12; y++) { put(11 + off(y), y, "#ffffff"); put(12 + off(y), y, "#dbe3f2"); put(13 + off(y), y, "#8a93b4"); }
    const h = off(4);
    rect(11 + h, 3, 3, 3, "#ec3f66");
    put(11 + h, 3, "#ff7f98");
    outline();
    for (let i = 0; i < 3; i++) {
      const base = t * TAU / 20 + i * TAU / 3;
      for (let k = 0; k < 4; k++) {
        const a = base - k * 0.14;
        if (Math.sin(a) > -0.35) put(12 + Math.cos(a) * 9.2, 14.5 + Math.sin(a) * 6, hues[(i * 2 + Math.floor(t / 5)) % 6]);
      }
    }
    for (let i = 0; i < 2; i++) {
      const p = (t + i * 10) % 20;
      if (p < 10) spark([4, 19][i], [6, 5][i], hues[(i * 2 + Math.floor(t / 10)) % 6], p > 2 && p < 7);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return glow_spin_top_8bit;
},
function(){
const bouncing_head_clown_8bit = (() => {
  // 首ばねピエロ　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const sw = Math.sin(TAU * t / 30);
    const dx = Math.round(2.4 * sw);
    const cx = 12 + dx, cy = 9 + Math.round(0.6 * Math.cos(TAU * t / 15));
    rect(6, 19, 13, 2, "#2f73d0");
    rect(6, 19, 13, 1, "#ffd84a");
    for (const x of [8, 12, 16]) put(x, 20, "#ffe66a");
    for (let y = 18; y >= cy + 5; y--) {
      const k = (18 - y) / Math.max(1, 14 - cy);
      const x = Math.round(12 + dx * k * k);
      if (y % 2 === 0) rect(x - 2, y, 5, 1, "#e4eaf7");
      else rect(x - 1, y, 3, 1, "#68718f");
    }
    for (const d of [-1, 1]) {
      rect(cx + d * 5 - 1, cy - 1, 3, 4, "#f47a24");
      put(cx + d * 6, cy - 2, "#ffa23c");
    }
    ell(cx, cy, 4.4, 4, "#ffe3c6");
    for (let i = -4; i <= 4; i++) put(cx + i, cy + 4, (i + 40) % 4 < 2 ? "#ffffff" : "#ffcc32");
    const blink = t % 30 >= 27;
    for (const d of [-1, 1]) {
      put(cx + d * 2, cy, K);
      put(cx + d * 2, cy - 1, blink ? "#ffe3c6" : K);
      put(cx + d * 3, cy + 1, "#ff8f8f");
    }
    put(cx - 2, cy + 2, "#c92338");
    rect(cx - 1, cy + 3, 3, 1, "#c92338");
    put(cx + 2, cy + 2, "#c92338");
    rect(cx, cy + 1, 2, 2, "#e32f3c");
    put(cx, cy + 1, "#ff6a5c");
    const tip = cx + Math.round(1.2 * Math.sin(TAU * t / 30 - 1.1));
    poly([[cx - 4.4, cy - 2], [tip - 0.2, cy - 7], [tip + 0.4, cy - 7], [cx + 4.4, cy - 2]], "#2fbb8e");
    put(cx - 1, cy - 4, "#fff6b0");
    put(cx + 2, cy - 3, "#fff6b0");
    rect(cx - 4, cy - 3, 9, 1, "#ec3f66");
    rect(tip - 1, cy - 7, 2, 2, "#ffcc32");
    put(tip - 1, cy - 7, "#fff08a");
    outline();
    if (Math.abs(sw) > 0.75) {
      const d = sw > 0 ? -1 : 1;
      for (const y of [cy - 3, cy + 6]) { put(cx + d * 7, y, "#7fa0d8"); put(cx + d * 8, y, "#7fa0d8"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return bouncing_head_clown_8bit;
},
function(){
const windup_marching_soldier_8bit = (() => {
  // ぜんまい行進兵　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const step = Math.sin(TAU * t / 20);
    const bob = Math.abs(step) > 0.7 ? -1 : 0;
    const kw = Math.abs(Math.cos(TAU * t / 15));
    rect(15, 13 + bob, 3, 2, "#f0b428");
    const ry = Math.round(kw * 2);
    for (const d of [-1, 1]) {
      rect(18, 13 + bob + d * ry + (d > 0 ? 0 : 0), 3, 2, "#ffdf5a");
      put(19, 13 + bob + d * ry + (d > 0 ? 1 : 0), "#a86a12");
    }
    [[8, step], [12, -step]].forEach(([x, v]) => {
      const lift = Math.max(0, Math.round(v * 2));
      rect(x + 1, 17, 2, 3 - lift, "#e4e4f2");
      rect(x, 20 - lift, 3, 2, "#2e2b3f");
    });
    rect(8, 12 + bob, 8, 6, "#2a5cc4");
    rect(8, 12 + bob, 2, 1, "#ffdf5a");
    rect(14, 12 + bob, 2, 1, "#ffdf5a");
    rect(8, 3 + bob + 1, 7, 4, "#35304a");
    rect(9, 4 + bob, 1, 3, "#545074");
    put(11, 4 + bob, "#e32f3c");
    rect(8, 7 + bob, 7, 1, "#f0b428");
    rect(8, 8 + bob, 7, 4, "#ffd9a8");
    put(9, 9 + bob, K);
    put(13, 9 + bob, K);
    put(8, 10 + bob, "#ff8170");
    put(14, 10 + bob, "#ff8170");
    rect(10, 11 + bob, 3, 1, "#b9784a");
    rect(8, 15 + bob, 8, 3, "#e32f3c");
    rect(8, 14 + bob, 8, 1, "#f4eede");
    for (let x = 8; x < 16; x++) put(x, 16 + bob + (x % 2), "#ffdf5a");
    [[-1, step], [1, -step]].forEach(([d, v]) => {
      const up = Math.max(0, Math.round(v * 2));
      const hx = d < 0 ? 6 : 17, hy = 14 + bob - up;
      line(d < 0 ? 7 : 16, 12 + bob, hx, hy, "#4c8ae8");
      put(hx, hy, "#ffd9a8");
      line(hx - d, hy, hx - d * 3, 13 + bob, "#eab27a");
    });
    outline();
    if (Math.abs(step) < 0.35) for (const x of [5, 18]) put(x, 10, "#f0a020");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return windup_marching_soldier_8bit;
}
]);
