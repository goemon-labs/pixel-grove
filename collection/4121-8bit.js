window.pixelBatch("4121-8bit",[
function(){
const kabuki_actor_8bit = (() => {
  // 歌舞伎役者　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, r: "#d02428", R: "#f04434", d: "#8a0c1a", w: "#ffffff", s: "#e4d8e4", p: "#5e2c90", P: "#8446b8", g: "#1e8464", y: "#ffcb3d", Y: "#fff09a", q: "#cf8d1e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const hx = Math.round(Math.sin(t)), hy = Math.round(0.6 * Math.cos(t));
    const a = t + 1.9;
    const ex = 10.5 + 7 * Math.sin(a), ey = 9 - 6 * Math.cos(a);
    const mx = 10.5 + 8 * Math.sin(t + 1), my = 8 - 7 * Math.cos(t + 1);
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, v = 1 - u;
      const x = v * v * (10.5 + hx) + 2 * u * v * mx + u * u * ex, y = v * v * 6 + 2 * u * v * my + u * u * ey;
      ell(x, y, 2.4 - u * 1.4, 2.4 - u * 1.4, u > 0.75 ? "R" : "r");
    }
    poly([[6, 12], [2, 14], [2, 18.4], [7, 17]], "p"); poly([[15, 12], [19, 14], [19, 18.4], [14, 17]], "p");
    put(4, 15, "y"); put(3, 16, "y"); put(17, 15, "y"); put(18, 16, "y");
    poly([[7, 12], [14, 12], [16, 19.4], [5, 19.4]], "g");
    paint(["wrrrrw", ".wrrw.", "yyyyyy", "yrrrry", ".yrry."], 8, 14);
    put(6, 18, "y"); put(15, 18, "y");
    paint(["w.w", "www", ".ww"], 3, 11);
    rect(5 + hx, 7 + hy, 1, 7, "r"); rect(16 + hx, 7 + hy, 1, 7, "r"); rect(6 + hx, 12 + hy, 1, 3, "d"); rect(15 + hx, 12 + hy, 1, 3, "d");
    const eye = f % 24 > 16;
    paint([
      "..KKKKKK..",
      ".KrrrrrrK.",
      "KrrryyrrrK",
      "KrwwwwwwrK",
      "KrrrwwrrrK",
      "KrwKwwKwrK",
      "KrrwwwwrrK",
      "KrwwsswwrK",
      ".KwwddwwK.",
      "..KwwwwK..",
      "...KKKK..."
    ], 6 + hx, 3 + hy);
    if (eye) { put(10 + hx, 9 + hy, "w"); put(9 + hx, 9 + hy, "K"); put(11 + hx, 9 + hy, "w"); put(12 + hx, 9 + hy, "K"); glint(18, 18, 1, "#ffb52e"); glint(3, 4, 1, "#ffb52e"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kabuki_actor_8bit;
},
function(){
const flamenco_dancer_8bit = (() => {
  // フラメンコダンサー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, d: "#8e1024", r: "#c41c2e", R: "#ea3238", p: "#ff8a7a", s: "#fcc59b", S: "#eaa07a", h: "#241830", H: "#564068", y: "#ffcb3d" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const turn = Math.sin(t), lean = Math.round(turn);
    const hem = (top, base, w, ph) => {
      const cx = 10.5;
      for (let y = top; y <= base + 1; y++) {
        const u = (y - top) / (base - top);
        const half = 2 + (w - 2) * u;
        for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
          const side = (x - cx) / w;
          const wave = Math.round(0.9 * Math.sin(x * 1.3 - t * 3 + ph));
          const lift = Math.round(Math.max(0, side * turn) * 2.4);
          const yy = base + wave - lift;
          if (y < yy) put(x - Math.round(lean * u * 0.5), y, (x + (lean > 0 ? 1 : 0)) % 4 === 0 ? "d" : "r");
          else if (y === yy) put(x - Math.round(lean * u * 0.5), y, "p");
        }
      }
    };
    paint(["hh.", "hhh", ".hh", ".h."], 5 + lean, 6);
    hem(11, 18, 8.6, 0);
    hem(11, 15, 6, 2.1);
    const sx = 10 + lean;
    put(sx - 3, 10, "s"); put(sx - 4, 11, "s"); put(sx - 4, 12, "s"); put(sx - 3, 13, "s"); put(sx - 2 + lean, 13, "s");
    paint(["sRrrRs", ".RrrR.", "..rr.."], sx - 2, 9);
    paint([
      ".KKKKK.",
      "KhHhhhK",
      "KhsssshK".slice(0, 7),
      "KhKsKhK",
      "KhsssSK",
      ".KsrsK.",
      "..KKK.."
    ], sx - 3, 3);
    paint([".R.", "RyR", ".R."], sx + 1, 3);
    if (f % 24 > 18) { put(sx - 1, 6, "s"); put(sx + 1, 6, "s"); put(sx - 1, 7, "K"); put(sx + 1, 7, "K"); }
    put(sx + 3, 8, "y");
    const ax = 16 + Math.round(1.3 * turn);
    line(sx + 3, 10, sx + 5, 9, "s"); line(sx + 5, 9, ax, 4, "s"); put(ax - 1, 2, "s"); put(ax, 3, "s"); put(ax, 2, "s");
    glint(3, 4, Math.sin(t * 2), "#ffb52e");
    glint(18, 11, Math.sin(t * 2 + 2.4), "#ffb52e");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flamenco_dancer_8bit;
},
function(){
const cheerleader_8bit = (() => {
  // チアリーダー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, h: "#d08428", H: "#ffd870", s: "#fcc59b", S: "#eaa07a", b: "#3d72c8", B: "#2c4a94", w: "#ffffff", y: "#ffc531", Y: "#fff09a", q: "#d8971c", r: "#e0485a", p: "#ff8a80" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const jump = Math.abs(Math.sin(t * 2)), y0 = -Math.round(jump);
    const up = (1 + Math.sin(t * 2)) / 2;
    const sw = Math.round(Math.sin(t * 4));
    const k = jump > 0.6 ? 1 : 0;
    paint(["hh.", "Hhh", ".hh", ".h."], 13, 3 + y0 + (sw > 0 ? 1 : 0));
    for (const d of [-1, 1]) {
      const X = (v) => (d < 0 ? 10 - v : 11 + v);
      line(X(1), 15 + y0, X(1 + k), 17 + y0, "s");
      put(X(1 + k), 18 + y0, "w"); put(X(2 + k), 18 + y0, "w"); put(X(1 + k), 19 + y0, "b"); put(X(2 + k), 19 + y0, "b");
    }
    paint([".bwwb.", ".wbbw.", "bwbbwb", "wbwwbw"], 8, 11 + y0);
    paint([
      "..KKKK..",
      ".KhHhhK.",
      "KhHhhhhK",
      "KhhsshhK",
      "KsKssKsK",
      "KspsspsK",
      ".KsrrsK.",
      "..KKKK.."
    ], 7, 3 + y0);
    put(12, 3 + y0, "b"); put(13, 3 + y0, "w"); put(14, 3 + y0, "b"); put(13, 2 + y0, "b");
    const arm = (d, u) => {
      const X = (v) => (d < 0 ? 10 - v : 11 + v);
      const py = Math.round(15 - 9 * u) + y0;
      line(X(2), 11 + y0, X(4), 12 - Math.round(3 * u) + y0, "s");
      line(X(4), 12 - Math.round(3 * u) + y0, X(5), py + 1, "s");
      paint([".KyK.", "KYyqK", "yyYyy", "KqyYK", ".KyK."], d < 0 ? 2 : 15, py - 2);
    };
    arm(-1, up);
    arm(1, 1 - up);
    glint(3, 19, Math.sin(t * 4), "#ffb52e");
    glint(18, 19, Math.sin(t * 4 + 3), "#ffb52e");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cheerleader_8bit;
},
function(){
const hikyaku_runner_8bit = (() => {
  // 飛脚　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, n: "#2e4488", N: "#4664b0", d: "#1e2c60", w: "#ffffff", s: "#fcc59b", S: "#d08a64", h: "#2e2238", b: "#8a4a24", k: "#5a2c34", y: "#ffcb3d", r: "#d02432", o: "#d8bc94" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const PH = t * 3 + 1.25;
    const bob = -Math.round(Math.abs(Math.cos(PH)));
    const leg = (ph, c) => {
      const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      const fx2 = Math.round(11 + s * 4.5), fy = Math.round(18.4 - lift * 3);
      const kx = Math.round(11 + s * 2.5 + 1), ky = Math.round(16 - lift + bob * 0.5);
      line(10.5, 14 + bob, kx, ky, c); line(11.5, 14 + bob, kx + 1, ky, c);
      line(kx, ky, fx2, fy, c);
      put(fx2, fy + 1, "b"); put(fx2 + 1, fy + 1, "b"); put(fx2 + 1, fy, "w");
    };
    leg(PH + Math.PI, "S");
    leg(PH, "s");
    const by = 9 + bob;
    paint([".nnnn.", "Nnwnnn", "Nnnwnd", "wwwwww", "nwnwnd", "d.nnn."], 8, by);
    const boxY = by + (Math.sin(PH * 2) > 0.3 ? 1 : 0) - 4;
    line(3, boxY + 2, 18, by + 3, "b");
    paint(["KKKKKK", "kkrkkk", "yyryyy", "kkrkkk", "kkrkkk"], 2, boxY - 2);
    paint(["nnn", "..ss"], 13, by + 2);
    const hy = by - 7;
    paint([
      "..hh...",
      ".KhhKK.",
      "KhhhhhK",
      "wwwwwww",
      "KhssKsK",
      "KhsssSK",
      ".KssrK.",
      "..KKK.."
    ], 10, hy + 1);
    const wv = Math.round(Math.sin(PH * 2));
    put(9, hy + 4, "w"); put(8, hy + 4 + wv, "w"); put(8, hy + 6 - wv, "w"); put(9, hy + 5, "w");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 8) % 16) / 16;
      const x = Math.round(6 - q * 3), y = Math.round(18 - q * 2);
      if (q < 0.8) { fx(x, y, "#f0dcb8"); fx(x + 1, y, "#d8bc94"); fx(x, y + 1, "#d8bc94"); if (q > 0.3) fx(x - 1, y - 1, "#c4ac88"); }
    }
    for (let i = 0; i < 2; i++) {
      const x = 4 - (f * 2 + i * 7) % 9 / 3;
      fx(x, 11 + i * 3, "#8fa8d4"); fx(x + 1, 11 + i * 3, "#8fa8d4");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hikyaku_runner_8bit;
},
function(){
const nekomata_8bit = (() => {
  // 猫又　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, n: "#412660", N: "#5c3a82", d: "#2a1842", l: "#b498d4", L: "#d8c4ee", w: "#ffffff", u: "#3d72c8", y: "#ffe466", p: "#e06c94", f: "#2a86ff", F: "#5cc4ff", c: "#c8f4ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const bob = Math.sin(t * 2) > 0.5 ? 1 : 0;
    const tail = (d, ph) => {
      const a = Math.sin(t * 2 + ph), b = Math.cos(t * 2 + ph);
      const X = (v) => (d < 0 ? 10 - v : 11 + v);
      const ex = Math.round(7 + a), ey = Math.round(11 + b);
      line(X(2), 18, X(6), 18, "N"); line(X(6), 18, X(8), 16, "N"); line(X(8), 16, X(8), 14, "N");
      line(X(8), 14, X(ex), ey, "N");
      line(X(3), 19, X(6), 19, "N"); line(X(9), 16, X(9), 14, "N");
      put(X(ex), ey, "F"); put(X(ex), ey - 1, "c"); put(X(ex + 1), ey, "F");
    };
    tail(-1, 0);
    tail(1, 2.4);
    for (const x of [7, 12]) { rect(x, 16, 3, 3, "n"); rect(x, 19, 3, 1, "d"); }
    ell(10.5, 13.5 + bob * 0.5, 3.4, 3.8, "n");
    rect(9, 13 + bob, 4, 4, "l"); rect(10, 14 + bob, 2, 3, "L");
    const paw = Math.round(Math.sin(t * 2));
    paint(["nn", ".L"], 6, 13 + paw); paint(["nn", "L."], 14, 13 - paw);
    const blink = f % 24 > 20;
    paint([
      "KK.......KK",
      "KpKKKKKKKpK",
      "KnwwwuwwwnK",
      "KwuwwwwwuwK",
      "KwNNNNNNNwK",
      "KwyKNNNyKwK",
      "KwyKNpNyKwK",
      ".KwNNLNNwK.",
      "..KwwwwwK..",
      "...KKKKK..."
    ], 5, 3 + bob);
    if (blink) for (const x of [7, 12]) { put(x, 8 + bob, "N"); put(x + 1, 8 + bob, "N"); put(x, 9 + bob, "y"); put(x + 1, 9 + bob, "y"); }
    const flame = (x, y, ph) => {
      const fy = Math.round(y + Math.sin(t * 2 + ph)), w = Math.round(Math.sin(t * 6 + ph));
      fx(x + w, fy - 2, "#5cc4ff"); fx(x, fy - 1, "#5cc4ff"); fx(x - 1, fy, "#2a86ff"); fx(x, fy, "#c8f4ff"); fx(x + 1, fy, "#2a86ff"); fx(x, fy + 1, "#2a86ff");
    };
    flame(3, 6, 0);
    flame(18, 5, 2.1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return nekomata_8bit;
},
function(){
const kirin_beast_8bit = (() => {
  // 麒麟　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", a: "#8a1222", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#e0621c", g: "#ff9c32", i: "#8a5230", v: "#ffe6cc", G: "#2a9a52", H: "#6fd45a", C: "#3f86d8", x: "#b478e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const bob = Math.round(Math.sin(ph * 2));
  const wv = (k) => Math.sin(ph * 2 - k * 0.9);
  const lift = Math.round(Math.sin(ph * 2 + 1));
  // 五色の尾
  ["r", "o", "H", "C", "x"].forEach((c, i) => {
    const x = 16 + (wv(i) > 0.3 ? 1 : 0);
    rect(x, 4 + i * 2, 3, 2, c);
    put(x - 1, 5 + i * 2, c);
  });
  // 奥の脚
  rect(9, 14, 1, 3, "n");
  rect(16, 14, 1, 3, "n");
  // 胴と首
  part(() => {
    ell(11.5, 12 + bob, 4.8, 2.6, "o");
    rect(7, 10 + bob, 3, 3, "o");
    rect(9, 13 + bob, 4, 1, "v");
    put(11, 11 + bob, "n"); put(13, 12 + bob, "n"); put(14, 10 + bob, "n");
  });
  // 後ろ脚と、高く上げた前足
  part(() => {
    line(14, 13 + bob, 14, 16, "o");
    rect(13, 16, 2, 1, "i");
  });
  part(() => {
    line(7, 13 + bob, 3, 12 + lift, "o");
    line(3, 12 + lift, 3, 14 + lift, "o");
    rect(2, 15 + lift, 2, 1, "i");
  });
  // たてがみ
  ["r", "g", "H", "C", "x"].forEach((c, i) => {
    const x = 9 + i, y = 5 + i + bob + (wv(i) > 0.5 ? -1 : 0);
    rect(x, y, 2, 2, c);
  });
  // 竜の顔と一本角
  part(() => art(2, 5 + bob, [
    "..GGGG..",
    ".HHWKGG.",
    "HHHHHGGG",
    "KHHHHGG.",
    ".aaaaG..",
    "..ooo..."
  ]));
  line(7, 4 + bob, 10, 3 + bob, "p");
  put(11, 3 + bob, "p");
  // 炎の雲
  const cloud = (x, y, k) => part(() => {
    rect(x, y + 1, 6, 1, "f");
    rect(x + 1, y, 4, 1, "g");
    put(x + 2, y, "p"); put(x + 3, y, "o");
    put(x + 4 + (Math.sin(ph * 2 + k) > 0 ? 1 : 0), y - 1, "d");
  });
  cloud(4, 18, 0);
  cloud(12, 18, 2);
  if (Math.floor(f / 6) % 2) spark(2, 12, 1, "o"); else spark(19, 16, 1, "o");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kirin_beast_8bit;
},
function(){
const karakasa_kozo_8bit = (() => {
  // 唐傘小僧　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", a: "#8a1222", r: "#d02432", d: "#ff5a4c", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886", u: "#f8c8a4", q: "#3c1f5c", w: "#7a42b0", x: "#b478e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const t = f % 24;
  const air = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
  const hop = -Math.round(air * 2);
  const squash = t >= 16 ? Math.round(Math.sin((t - 16) / 8 * Math.PI)) : 0;
  const Y = hop + squash;
  const hw = air > 0.5 ? 6 : squash ? 9 : 8;
  const top = 5 + Y;
  // 一本足と下駄
  rect(10, 12 + Y, 2, 18 + hop - (12 + Y), "u");
  rect(7, 18 + hop, 8, 1, "j");
  rect(8, 19 + hop, 2, 1, "i");
  rect(12, 19 + hop, 2, 1, "i");
  put(10, 17 + hop, "r"); put(11, 17 + hop, "r");
  // 傘
  const half = [1.5, 3, 0.62 * hw, 0.75 * hw, 0.82 * hw, 0.9 * hw, 0.96 * hw, hw, hw];
  half.forEach((h, j) => {
    const x0 = Math.ceil(10.5 - h), x1 = Math.floor(10.5 + h);
    for (let x = x0; x <= x1; x++) {
      if (j === 8 && (x - x0) % 4 > 1) continue;
      const u = (x - 10.5) / h;
      put(x, top + j, u < -0.6 ? "x" : u > 0.55 ? "q" : "w");
    }
  });
  put(10, top - 1, "k"); put(11, top - 1, "k");
  put(14, top + 2, "q"); put(15, top + 3, "q");
  put(5, top + 6, "l");
  // 一つ目
  if (f >= 40 && f < 43) {
    rect(9, top + 3, 4, 1, "x");
    rect(8, top + 4, 6, 1, "K");
  } else {
    const look = Math.round(Math.sin(ph));
    art(8, top + 1, [
      ".WWWW.",
      "WWWWWW",
      "WWWWWW",
      "WWWWWW",
      ".WWWW."
    ]);
    art(9 + look, top + 2, [
      ".rr.",
      "rKKr",
      ".rr."
    ]);
  }
  // 口と長い舌
  rect(8, top + 7, 6, 1, "a");
  put(8, top + 7, "W");
  const sw = Math.round(Math.sin(ph * 2 - 0.8));
  part(() => {
    rect(11, top + 7, 2, 2, "d");
    rect(12, top + 9, 2, 2, "d");
    rect(13 + (sw > 0 ? 1 : 0), top + 11, 3, 2, "d");
    put(14 + sw, top + 10, "r");
    put(12, top + 8, "r");
  });
  if (t >= 16 && t < 21) { spark(3, 19, 1, "R"); spark(18, 19, 1, "R"); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return karakasa_kozo_8bit;
},
function(){
const jackalope_8bit = (() => {
  // ジャッカロープ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886", v: "#ffe6cc", z: "#e8649a", Y: "#ff9cc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const tilt = Math.round(Math.sin(ph));
  const tw = f % 12 < 6 && f % 3 === 0 ? 1 : 0;
  // 耳（手前と奥）
  const ear = (xs, y0) => xs.forEach((x, j) => {
    const dx = j < 3 ? tilt : 0;
    put(x + dx, y0 + j, "j");
    put(x + 1 + dx, y0 + j, j ? "Y" : "j");
    put(x + 2 + dx, y0 + j, j ? "j" : "");
  });
  part(() => ear([15, 14, 13, 12, 11, 10], 4));
  part(() => ear([10, 10, 9, 9, 8, 8, 8], 2));
  part(() => art(2, 8, [
    "...jjjj...........",
    "..jkkkkj..........",
    ".jkkkkkkj.........",
    ".kkkkkkkkjjjj.....",
    ".kkkkkkkjjkkkkj...",
    "llkkkkkjjkkkkkkj..",
    ".lllkkjjkkkkkkkjRR",
    "...llkkkkkjjjkkjWW",
    "...vvlkkkjkkkkkjR.",
    "....klkkkjkkkkkj..",
    "....kl.ikjkkkkj...",
    "...lll..illlllk..."
  ]));
  // 鹿の角
  const antler = ["l...l", "l..l.", ".ll..", "..l.l", "..ll.", "..l..", "..l.."];
  part(() => antler.forEach((row, j) => art(2 + (j < 3 ? Math.max(0, tilt) : 0), 2 + j, [row])));
  // 目・ほっぺ・鼻
  if (f >= 30 && f < 33) rect(4, 12, 3, 1, "h");
  else art(4, 11, ["WK", "KK"]);
  rect(7, 13, 2, 1, "Y");
  put(2, 13 - tw, "z");
  put(3, 15 - tw, "h");
  dot(1, 14 - tw, "Q");
  dot(1, 16, "Q");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jackalope_8bit;
},
function(){
const triumphal_arch_8bit = (() => {
  // 凱旋門　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", B: "#2f52a8", C: "#3f86d8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  // 本体と柱
  rect(3, 11, 5, 8, "R");
  rect(14, 11, 5, 8, "R");
  rect(8, 11, 1, 1, "R");
  rect(13, 11, 1, 1, "Q");
  for (const x of [4, 15]) {
    rect(x, 12, 1, 6, "W");
    rect(x + 1, 12, 1, 6, "Q");
    rect(x, 18, 3, 1, "W");
  }
  rect(2, 19, 6, 1, "Q");
  rect(14, 19, 6, 1, "Q");
  // 上部の彫刻帯
  rect(2, 6, 18, 1, "W");
  rect(3, 7, 16, 3, "R");
  rect(2, 10, 18, 1, "W");
  const light = 3 + Math.floor(f / 3);
  for (let x = 4; x <= 17; x += 3) {
    const hit = Math.abs(x + 0.5 - light) < 2.5;
    rect(x, 7, 2, 2, hit ? "p" : "Q");
    put(x, 9, hit ? "o" : "V");
  }
  // 三色の布
  ["B", "B", "W", "W", "r", "r"].forEach((c, i) => {
    const w = Math.sin(ph * 3 - i * 0.6);
    const col = c === "B" && w > 0.4 ? "C" : c === "r" && w > 0.4 ? "d" : c === "W" && w < -0.4 ? "R" : c;
    rect(8 + i, 11, 1, 6 + Math.round(w * 0.8), col);
  });
  // 屋上の旗
  for (const x of [4, 14]) {
    rect(x, 2, 1, 4, "n");
    ["C", "W", "d"].forEach((c, i) => {
      rect(x + 1 + i, 2 + (Math.sin(ph * 3 - i * 1.6) > 0.2 ? 1 : 0), 1, 2, c);
    });
  }
  if (f % 24 < 8) spark(Math.min(light, 18), 6, 1, "p");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return triumphal_arch_8bit;
},
function(){
const sake_brewery_8bit = (() => {
  // 造り酒屋　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", U: "#48445e", r: "#d02432", o: "#ffcb3d", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886", F: "#17603a", G: "#2a9a52", H: "#6fd45a", A: "#1f2a63", B: "#2f52a8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.4) dot(x, y, fill);
        else if (d <= r + 0.4) dot(x, y, edge);
      }
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  // 煙突
  rect(14, 3, 3, 4, "i");
  rect(14, 3, 3, 1, "U");
  // 壁と柱
  rect(3, 10, 16, 10, "W");
  rect(3, 17, 16, 3, "T");
  rect(3, 10, 1, 10, "i");
  rect(18, 10, 1, 10, "h");
  rect(7, 12, 9, 8, "h");
  rect(10, 16, 2, 4, "o");
  // 黒い瓦屋根
  part(() => {
    for (let j = 0; j < 5; j++) {
      const x0 = 4 - Math.ceil(j / 2), x1 = 17 + Math.ceil(j / 2);
      for (let x = x0; x <= x1; x++) put(x, 5 + j, j === 0 ? "V" : x % 3 === 0 ? "V" : "T");
    }
    rect(2, 9, 18, 1, "U");
    for (let x = 2; x < 20; x += 2) put(x, 9, "Q");
  });
  // 紺の暖簾
  for (let i = 0; i < 3; i++) {
    const sw = Math.round(Math.sin(ph * 2 - i * 0.9) * 0.8);
    const x = 9 + i * 2;
    rect(x, 11, 2, 2, "A");
    rect(x + sw, 13, 1, 3, "B");
  }
  rect(9, 11, 6, 1, "k");
  put(11, 12, "W"); put(12, 12, "W");
  // 杉玉
  part(() => {
    ell(5.5, 13.5, 2.6, 2.6, "G");
    put(4, 12, "H"); put(5, 12, "H"); put(4, 13, "H");
    put(7, 15, "F"); put(6, 16, "F"); put(5, 14, "F");
  });
  // 木樽
  part(() => {
    rect(15, 14, 5, 6, "j");
    rect(15, 14, 5, 1, "l");
    rect(15, 15, 5, 1, "h");
    rect(15, 18, 5, 1, "h");
    rect(17, 16, 2, 2, "r");
  });
  // 湯気
  for (let k = 0; k < 2; k++) {
    const p = ((f + k * 24) % 48) / 48;
    puff(16 + p * 3, 2.5 - p, 0.7 + Math.sin(p * Math.PI) * 0.9, "W", "Q");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sake_brewery_8bit;
}
]);
