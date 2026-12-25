window.pixelBatch("4621-8bit",[
function(){
const tamahagane_8bit = (() => {
  // 玉鋼　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 9, CY = 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    // ごつごつした鋼の塊
    poly([[2, 16], [2.5, 10], [5, 8.5], [6, 4.5], [10, 5], [12, 2], [15, 5], [19, 4.5], [20, 9], [22, 12], [20, 14], [21, 18], [18, 22], [13, 20], [9, 22], [4, 20]], "B");
    poly([[5, 9], [6, 4.5], [10, 5], [11, 10], [6, 11]], "H");
    poly([[10, 5], [12, 2], [15, 5], [14, 10], [11, 10]], "I");
    poly([[15, 5], [19, 4.5], [20, 9], [14, 10]], "H");
    poly([[2.5, 10], [6, 11], [11, 10], [8, 15], [2, 16]], "G");
    poly([[11, 10], [14, 10], [17, 13], [13, 15], [8, 15]], "I");
    poly([[20, 9], [22, 12], [20, 14], [17, 13], [14, 10]], "G");
    poly([[2, 16], [8, 15], [9, 22], [4, 20]], "F");
    // 折れた断面
    poly([[13, 15], [17, 13], [16.5, 16], [19, 21], [13, 20]], "H");
    [[14, 17, "J"], [15, 16, "F"], [14, 19, "F"], [16, 19, "W"], [17, 20, "I"], [15, 18, "I"]].forEach(q => px(q[0], q[1], q[2]));
    // 虹色の焼け色
    line(5, 9, 8, 6, "N"); line(6, 10, 9, 7, "D"); px(7, 10, "O");
    line(15, 6, 18, 8, "X"); line(14, 7, 17, 9, "x"); px(18, 6, "o");
    line(3, 14, 5, 17, "2"); line(3, 13, 4, 14, "M");
    line(18, 11, 20, 13, "3"); px(17, 10, "2");
    // 赤熱の脈打ち
    [[[5, 11], [8, 12], [9, 15], [13, 15], [12, 18], [11, 21]], [[9, 15], [5, 17], [3, 17]], [[14, 10], [16, 13], [20, 13]], [[11, 10], [14, 10]]].forEach((c, i) => {
      for (let k = 0; k < c.length - 1; k++) {
        const hot = heat + 0.25 * Math.sin(ph * 4 + k + i);
        line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], hot > 0.85 ? "o" : hot > 0.6 ? "Y" : hot > 0.35 ? "V" : hot > 0.15 ? "d" : "b");
      }
    });
    [[11, 4, 0], [7, 8, 16], [18, 16, 32]].forEach(q => {
      const t = (f + q[2]) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 0 : 1, "E");
    });
    if (heat > 0.6) for (let k = 0; k < 3; k++) {
      const t = (f + k * 9) % 24;
      glint(4 + k * 7, 5 - Math.floor(t / 7), t < 12 ? "Y" : "V");
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tamahagane_8bit;
},
function(){
const glass_shatter_8bit = (() => {
  // ガラス割れの衝撃　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 6, CY = 15;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const t = f / N;
    let d = 0;
    if (t > 0.1 && t <= 0.5) d = 1 - Math.pow(1 - (t - 0.1) / 0.4, 3);
    else if (t > 0.5 && t <= 0.65) d = 1;
    else if (t > 0.65 && t < 0.95) d = (1 + Math.cos((t - 0.65) / 0.3 * Math.PI)) / 2;
    const c = 11.5;
    const angs = [0, 0.95, 1.9, 2.75, 3.6, 4.5, 5.4, TAU];
    const radii = [10.2, 7.4, 10.4, 7.8, 10, 7.6, 9.6, 10.2];
    // 回りながら飛び散る破片
    for (let k = 0; k < 7; k++) {
      const mid = (angs[k] + angs[k + 1]) / 2;
      const q = [[c, c], [c + Math.cos(angs[k]) * radii[k], c + Math.sin(angs[k]) * radii[k]],
        [c + Math.cos(mid) * (radii[k] + 1), c + Math.sin(mid) * (radii[k] + 1)],
        [c + Math.cos(angs[k + 1]) * radii[k + 1], c + Math.sin(angs[k + 1]) * radii[k + 1]]];
      const gx = c + Math.cos(mid) * 5.5, gy = c + Math.sin(mid) * 5.5;
      const spin = d * (k % 2 ? 1 : -1) * (0.5 + (k % 3) * 0.25), sc = 1 - d * 0.38, dist = d * 3.2;
      const pts = q.map(p => {
        const x = (p[0] - gx) * sc, y = (p[1] - gy) * sc;
        return [gx + x * Math.cos(spin) - y * Math.sin(spin) + Math.cos(mid) * dist,
          gy + x * Math.sin(spin) + y * Math.cos(spin) + Math.sin(mid) * dist];
      });
      poly(pts, ["E", "D", "E"][k % 3]);
      const mx = gx + Math.cos(mid) * dist, my = gy + Math.sin(mid) * dist;
      const lit = (k + Math.floor(f / 3)) % 4 === 0;
      px(mx, my, lit ? "W" : "J"); px(mx + 1, my - 1, lit ? "W" : "J");
    }
    // 放射状の白いひび
    for (let k = 0; k < 7; k++) {
      const r = radii[k] * (1 - d * 0.7);
      line(c + 1, c + 1, c + 1 + Math.cos(angs[k]) * (r - 1), c + 1 + Math.sin(angs[k]) * (r - 1), "C");
      line(c, c, c + Math.cos(angs[k]) * r, c + Math.sin(angs[k]) * r, "W");
    }
    ell(c, c, 1.6, 1.6, "W");
    spark(12, 12, d < 0.3 ? 4 : f % 24 < 12 ? 3 : 2, "J");
    if (d > 0.3) for (let k = 0; k < 7; k++) {
      const a = k * TAU / 7 + 0.3, r = 2 + d * (3 + (k * 3) % 8);
      glint(c + Math.cos(a) * r, c + Math.sin(a) * r, (k + f) % 5 === 0 ? "W" : "C");
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return glass_shatter_8bit;
},
function(){
const vintage_classic_car_8bit = (() => {
  // 丸目のクラシックカー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 7, CY = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const j = f % 4 < 2 ? 0 : 1;
    // 排気
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      const x = 20 + t * 0.06, y = 17 - t * 0.35;
      if (t < 8) rect(Math.round(x), Math.round(y), 2, 2, "I");
      else if (t < 18) { rect(Math.round(x), Math.round(y), 2, 2, "J"); px(x, y, "H"); }
      else glint(x, y, "H");
    }
    // 幌と風防
    poly([[11, 6 + j], [13, 4 + j], [19, 4 + j], [21, 7 + j], [21, 13 + j], [18, 13 + j], [18, 7 + j], [11, 7 + j]], "X");
    rect(13, 4 + j, 6, 1, "T"); rect(19, 8 + j, 2, 5, "R"); rect(15, 5 + j, 1, 2, "Q");
    rect(10, 7 + j, 1, 5, "o"); rect(16, 7 + j, 1, 5, "n"); px(12, 10 + j, "E"); px(13, 9 + j, "D");
    rect(16, 10 + j, 3, 3, "Q");
    // 深緑の車体
    rect(4, 12 + j, 17, 5, "h"); rect(5, 11 + j, 7, 1, "i"); rect(10, 12 + j, 11, 1, "i");
    rect(11, 14 + j, 10, 1, "o"); rect(12, 15 + j, 7, 2, "g"); px(17, 15 + j, "p");
    rect(3, 12 + j, 2, 5, "I"); px(3, 13 + j, "H"); px(3, 15 + j, "H");
    // 車輪と曲線の泥除け
    [6, 17].forEach(x => {
      ell(x, 18.5, 3.4, 3.2, "6");
      ell(x, 18.5, 1.8, 1.8, "J");
      const a = -ph * 4;
      px(x + Math.round(Math.cos(a)), 18.5 + Math.round(Math.sin(a)), "H");
      px(x, 19, "G");
      art(x - 4, 14 + j, ["..iiiii..", ".ihhhhhg.", "ig.....gg"]);
    });
    rect(10, 18 + j, 3, 1, "7");
    // 丸い前照灯
    rect(2, 11 + j, 3, 3, "o"); px(3, 12 + j, "p"); px(2, 11 + j, "W");
    if (f % 24 < 12) { glint(1, 10 + j, "p"); glint(1, 12 + j, "p"); glint(1, 14 + j, "p"); }
    const t = f % 48;
    if (t < 9) spark(6 + t, 12 + j, t < 3 || t > 5 ? 0 : 1, "j");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return vintage_classic_car_8bit;
},
function(){
const evolution_button_8bit = (() => {
  // 進化の光ボタン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 10;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const c = 11.5;
    const rainbow = ["d", "Y", "o", "i", "3", "D", "C", "N", "x"];
    const R = 9.6 + (pulse > 0.5 ? 0.6 : 0);
    // 回る虹色の縁
    for (let y = 1; y < 23; y++) {
      for (let x = 1; x < 23; x++) {
        const q = Math.hypot(x - c, y - c);
        if (q > R) continue;
        const a = ((Math.atan2(y - c, x - c) / TAU + 1 - f / N * 2) % 1 + 1) % 1;
        px(x, y, rainbow[Math.floor(a * 9) % 9]);
      }
    }
    ell(c, c, 8, 8, "n");
    ell(c, c, 6.8, 6.8, "M");
    // 螺旋の紋
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 16; i++) {
        const q = 2 + i * 0.3, a = arm * TAU / 3 + i * 0.16 - ph * 2;
        px(c + Math.cos(a) * q, c + Math.sin(a) * q, i > 10 ? "N" : "O");
      }
    }
    if (pulse > 0) ell(c, c, 2 + pulse * 2, 2 + pulse * 2, "O");
    // 上向き三重矢印
    const lift = f % 12 < 6 && f % 12 >= 2 ? 1 : 0;
    [0, 1, 2].forEach(k => {
      const y = 7 + k * 4 - lift;
      const col = Math.floor(f / 4) % 3 === 2 - k ? "W" : "o";
      const w = k === 0 ? 3 : 4;
      for (let i = 0; i < w; i++) {
        px(11 - i, y + i, col); px(12 + i, y + i, col);
        if (i < 2) { px(11 - i, y + i + 1, col === "W" ? "p" : "n"); px(12 + i, y + i + 1, col === "W" ? "p" : "n"); }
      }
    });
    // 弾ける光
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const a = k * TAU / 8 + 0.4, q = 10 + t * 3;
      glint(c + Math.cos(a) * q, c + Math.sin(a) * q, t < 0.5 ? "W" : rainbow[k]);
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return evolution_button_8bit;
},
function(){
const white_mausoleum_8bit = (() => {
  // 白亜のドーム霊廟　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 12;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    // 四本の細い塔
    [[3, 6], [6, 8], [17, 8], [20, 6]].forEach((q, k) => {
      const x = q[0], top = q[1], c = k === 1 || k === 2 ? "I" : "J";
      rect(x, top, 1, 15 - top, c);
      rect(x - (k < 2 ? 0 : 1), top + 1, 2, 1, "W");
      rect(x - (k < 2 ? 0 : 1), top + 5, 2, 1, "H");
      px(x, top - 1, "o");
    });
    // 本堂
    rect(8, 10, 8, 5, "J"); rect(8, 10, 8, 1, "H"); rect(14, 11, 2, 4, "I");
    rect(11, 11, 2, 1, "B"); rect(10, 12, 4, 3, "A"); px(11, 13, "o");
    px(8, 12, "A"); px(15, 12, "A"); px(8, 13, "A"); px(15, 13, "A");
    // 玉ねぎ形の丸屋根
    art(8, 3, [
      "...WW...",
      "..WWJJ..",
      ".WWJJJI.",
      "WWJJJJII",
      "WJJJJIIH",
      "WJJJJIIH",
      ".JJJIIH."
    ]);
    px(11, 2, "o"); px(12, 2, "n"); px(10, 5, "v");
    // 基壇
    rect(2, 15, 20, 2, "J"); rect(2, 16, 20, 1, "H");
    // 水路と揺れる映り込み
    const src = g.slice();
    const tint = { H: "B", I: "C", J: "D", W: "E", A: "A", o: "3", n: "2", v: "E" };
    rect(2, 17, 20, 5, "B");
    for (let y = 17; y <= 21; y++) {
      const off = Math.round(Math.sin(y * 1.3 + ph * 3) * 0.8);
      for (let x = 2; x <= 21; x++) {
        const c = src[(16 - (y - 17) * 3) * S + x + off];
        if (c && (y + Math.floor(f / 4)) % 4) px(x, y, tint[c] || "B");
      }
    }
    [[4, 18], [17, 20], [9, 21]].forEach((q, k) => {
      const x = q[0] + Math.round(1.4 * Math.sin(ph * 2 + k));
      px(x, q[1], "E"); px(x + 1, q[1], "D");
    });
    [[5, 3, 0], [18, 2, 24]].forEach(q => {
      const t = (f + q[2]) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 0 : 1, "p");
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return white_mausoleum_8bit;
},
function(){
const peony_botan_8bit = (() => {
  // 牡丹の大輪　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", c: "#d02432", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    t: "#95512c", u: "#bd7a3e", D: "#1f6a3a", E: "#349a45", F: "#62c653", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa",
    R: "#ffc0d4", S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da"
  };
  let g = new Array(S * S).fill("");
  const post = [];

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
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    const cx = 10, cy = 11;
    part(() => {
      poly([[2, 17], [6, 15], [10, 17], [8, 18], [9, 20], [5, 19], [4, 20]], (x, y) => y < 18 ? "F" : "E");
      poly([[11, 17], [15, 15], [20, 17], [17, 18], [17, 20], [14, 19], [12, 20]], (x, y) => y < 18 ? "F" : "E");
      line(4, 18, 8, 17, "D"); line(13, 17, 18, 17, "D");
    });
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 - 1.57, d = 3.9 + open * 0.8;
      part(() => ell(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, 3, 2.6, (x, y) => (y < cy - 3 ? "R" : y > cy + 4 ? "P" : "Q")));
    }
    part(() => ell(cx, cy, 4.3 + open * 0.3, 3.8, (x, y) => (y > cy + 1 ? "O" : "P")));
    for (const [x, y] of [[-2, -2], [-1, -3], [2, -2], [3, 0], [-3, 0], [1, 3], [-2, 2]]) put(cx + x, cy + y, "Q");
    part(() => { ell(cx, cy, 1.8 + open * 0.4, 1.5 + open * 0.3, "o"); put(cx, cy, "p"); put(cx - 1, cy - 1, "q"); put(cx + 1, cy - 1, "p"); });
    const near = Math.max(0, Math.sin(ph));
    const bx = Math.round(18 - near * 2), by = Math.round(4 + near * 2);
    const w = t % 6 < 3 ? 2 : 1;
    part(() => {
      rect(bx - w, by - 1, w, 2, "V"); rect(bx + 1, by - 1, w, 2, "U");
      put(bx - 1, by + 1, "T"); put(bx + 1, by + 1, "T");
      line(bx, by - 1, bx, by + 1, "S");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return peony_botan_8bit;
},
function(){
const katar_dagger_8bit = (() => {
  // 握り刃ジャマダハル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", t: "#95512c", u: "#bd7a3e", M: "#b4ecff"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t) {
    const thrust = t < 8 ? t / 8 : t < 16 ? 1 : t < 26 ? 1 - (t - 16) / 10 : t < 30 ? -1 : t < 40 ? -1 + (t - 30) / 10 : 0;
    const d = Math.round(thrust);
    const X = x => x + d, Y = y => y - d;
    part(() => {
      line(X(7), Y(10), X(3), Y(14), "p"); line(X(8), Y(10), X(3), Y(15), "o");
      line(X(12), Y(15), X(8), Y(19), "o"); line(X(12), Y(16), X(8), Y(20), "n");
    });
    part(() => {
      line(X(5), Y(13), X(9), Y(17), "d"); line(X(5), Y(14), X(8), Y(17), "c");
    });
    part(() => {
      poly([[X(20), Y(1.5)], [X(15.5), Y(13.5)], [X(8.5), Y(6.5)]], (x, y) => (x - d + y + d < 22 ? "5" : "4"));
      line(X(13), Y(9), X(19), Y(3), "W"); line(X(14), Y(10), X(17), Y(7), "3");
      line(X(12), Y(9), X(14), Y(7), "o"); line(X(13), Y(11), X(15), Y(9), "n");
    });
    part(() => {
      line(X(7), Y(8), X(14), Y(15), "p"); line(X(7), Y(9), X(13), Y(15), "o");
      put(X(10), Y(11), "d"); put(X(11), Y(12), "b");
    });
    if (t >= 7 && t < 17) spark(19 + d, 3 - d, t < 9 || t > 14 ? 1 : 3, "p");
    if (t >= 6 && t < 12) for (let k = 0; k < 3; k++) { glint(11 - k, 3 + k, "M"); glint(20 - k, 12 + k, "M"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return katar_dagger_8bit;
},
function(){
const tomi_winnower_8bit = (() => {
  // 唐箕　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5c6484", "5": "#eef4ff", K: "#251728", c: "#d02432", d: "#ec3d3c", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c",
    o: "#f2ae2c", p: "#ffd548", q: "#fff29a", r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562"
  };
  let g = new Array(S * S).fill("");
  const post = [];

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
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    part(() => {
      for (const x of [3, 10, 14]) { rect(x, 15, 2, 6, "t"); rect(x, 15, 1, 6, "u"); }
      rect(5, 18, 10, 1, "s");
    });
    part(() => { rect(7, 8, 10, 8, "u"); rect(10, 8, 1, 8, "t"); rect(13, 8, 1, 8, "t"); rect(7, 15, 10, 1, "s"); rect(15, 10, 2, 4, "r"); });
    part(() => {
      poly([[6, 2], [18, 2], [14, 8], [11, 8]], (x, y) => (x < 10 ? "v" : x > 14 ? "t" : "u"));
      rect(7, 2, 11, 1, "v");
      for (let x = 8; x < 17; x++) put(x, 3, x % 2 ? "o" : "p");
    });
    part(() => { ell(7, 12, 5.2, 5.2, "t"); ell(7, 12, 3.8, 3.8, "u"); line(7, 9, 7, 15, "s"); line(4, 12, 10, 12, "s"); });
    const a = ph * 2 - 1.2;
    const hx = 7 + Math.cos(a) * 3, hy = 12 + Math.sin(a) * 3;
    line(7, 12, hx, hy, "2"); put(7, 12, "5");
    part(() => rect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2, "d"));
    part(() => { ell(12.5, 20, 3.5, 1.6, "p"); put(11, 20, "o"); put(14, 20, "o"); put(12, 19, "q"); });
    for (let i = 0; i < 2; i++) { const u = (t + i * 6) % 12 / 12; glint(12 + i, 16 + u * 2.5, "q"); }
    for (let i = 0; i < 8; i++) {
      const u = ((t * 2 + i * 12) % 48) / 48;
      glint(18 + u * 3, 11 + (i * 3) % 4 - u * 3 + u * u * 6, i % 3 ? "o" : "n");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tomi_winnower_8bit;
},
function(){
const seat_selection_map_8bit = (() => {
  // 座席を選ぶ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", W: "#ffffff", o: "#f2ae2c", z: "#f6c09a",
    A: "#ffdcb8", E: "#349a45", F: "#62c653", J: "#2f78d4", L: "#55b4f0", T: "#4a3180", U: "#7250b4"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t) {
    part(() => { rect(3, 2, 17, 19, "5"); rect(2, 3, 19, 17, "5"); rect(3, 20, 17, 1, "4"); });
    for (let x = 4; x <= 18; x++) {
      const y = Math.round(3 + ((x - 11) / 7) ** 2 * 2);
      put(x, y, "U"); put(x, y + 1, "T");
    }
    const sel = t < 24 ? [3, 1] : [1, 2];
    const u = t % 24;
    const pos = (c, r) => [3 + c * 3, 8 + r * 3];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const [x, y] = pos(c, r);
        const taken = ((c * 7 + r * 5) % 11 === 0 || (c === 4 && r === 3)) && !(c === sel[0] && r === sel[1]);
        rect(x, y, 2, 1, taken ? "3" : "L"); rect(x, y + 1, 2, 1, taken ? "2" : "J");
      }
    }
    const [sx, sy] = pos(sel[0], sel[1]);
    if (u >= 9) {
      const y = sy - (u < 17 ? Math.round(Math.sin((u - 9) / 8 * Math.PI) * 2) : 0);
      part(() => { rect(sx - 1, y - 1, 4, 4, "F"); rect(sx - 1, y + 2, 4, 1, "E"); put(sx - 1, y, "W"); put(sx, y + 1, "W"); put(sx + 1, y, "W"); put(sx + 2, y - 1, "W"); });
      if (u < 15) { glint(sx - 3, sy - 2, "o"); glint(sx + 4, sy - 2, "o"); glint(sx - 3, sy + 3, "o"); }
    }
    const press = u < 6 ? Math.ceil((6 - u) / 3) : u < 14 ? 0 : Math.min(2, u - 13);
    part(() => map([".A....", ".A....", ".AAzz.", "AAAAAz", ".zAAAz", "..zzz."], sx + press, sy + 1 + press));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return seat_selection_map_8bit;
},
function(){
const jijimi_8bit = (() => {
  // 海鮮チヂミ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", q: "#fff29a", t: "#95512c",
    u: "#bd7a3e", E: "#349a45", R: "#ffc0d4"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    const lift = Math.round((0.5 - 0.5 * Math.cos(ph + 2)) * 4);
    const cx = 11, cy = 13;
    part(() => { ell(cx, 15, 9.6, 5.6, "4"); ell(cx, 14, 8.6, 5, "5"); });
    const inSlice = (x, y) => { const a = Math.atan2((y - cy) / 5, (x - cx) / 8); return a > -1.5 && a < -0.15; };
    const has = (x, y) => ((x - cx) / 8.2) ** 2 + ((y - cy) / 5.3) ** 2 <= 1;
    function cake(slice, dy) {
      part(() => {
        for (let y = 2; y <= 20; y++) {
          for (let x = 2; x <= 20; x++) {
            const sy = y + dy;
            if (has(x, sy) && inSlice(x, sy) === slice) {
              const rim = ((x - cx) / 8.2) ** 2 + ((sy - cy) / 5.3) ** 2 > 0.68;
              put(x, y, rim ? "h" : (x + sy * 3) % 7 === 0 ? "q" : "o");
            } else if (has(x, sy - 1) && inSlice(x, sy - 1) === slice) put(x, y, "g");
          }
        }
        const top = (x, y, c) => { if (inSlice(x, y) === slice) put(x, y - dy, c); };
        for (const [x, y] of [[5, 12], [6, 11], [9, 16], [10, 16], [14, 15], [15, 14], [10, 10], [15, 11], [16, 12]]) top(x, y, "E");
        for (const [x, y] of [[7, 14], [13, 17], [16, 13], [12, 10], [13, 11]]) top(x, y, "d");
        for (const [x, y] of [[8, 11], [12, 14], [14, 10]]) { top(x - 1, y + 1, "e"); top(x - 1, y, "e"); top(x, y - 0, "R"); top(x + 1, y, "e"); top(x + 1, y + 1, "c"); }
      });
    }
    cake(false, 0);
    cake(true, lift);
    if (lift > 2) for (let k = 0; k < 2; k++) { const y = 7 - lift + (t + k * 4) % 8 / 2; glint(17 + k * 3, y, "4"); glint(18 + k * 3, y - 1, "3"); }
    if (t % 24 < 6) spark(5, 11, 1, "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jijimi_8bit;
}
]);
