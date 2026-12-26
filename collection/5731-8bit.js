window.pixelBatch("5731-8bit",[
function(){
const survey_total_station_8bit = (() => {
  // 測量用の光波測距儀　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", H: "#3fa64b", E: "#83cdf5", Q: "#d4f3ff", s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", N: "#f0668a" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }

  function scene(f, t, ph) {
    const tilt = -0.12 + 0.4 * Math.sin(ph);
    const yaw = Math.cos(ph * 2);
    const px = 10, py = 9;
    // 三脚
    part(() => { line(10, 15, 10, 20, "j"); line(11, 15, 11, 19, "i"); });
    part(() => { line(9, 15, 5, 20, "k"); line(8, 15, 4, 20, "j"); });
    part(() => { line(12, 15, 16, 20, "j"); line(13, 15, 17, 20, "i"); });
    part(() => rect(7, 14, 8, 2, "3"));
    // 本体と持ち手
    part(() => { rect(8, 3, 6, 1, "4"); rect(8, 4, 1, 2, "3"); rect(13, 4, 1, 2, "3"); });
    part(() => {
      rect(7, 6, 8, 8, "o"); rect(7, 6, 1, 8, "p"); rect(14, 6, 1, 8, "n");
      rect(9, 12, 4, 1, "E");
    });
    // 望遠鏡
    const dir = yaw >= -0.3 ? 1 : -1;
    const half = 4 + 1.2 * Math.abs(yaw);
    const cs = Math.cos(tilt) * dir, sn = Math.sin(tilt);
    const ax = px - cs * half, ay = py - sn * half, bx = px + cs * half, by = py + sn * half;
    part(() => {
      for (const d of [-1, 0, 1]) line(ax, ay + d, bx, by + d, d < 0 ? "p" : d > 0 ? "n" : "o");
      rect(ax - (dir > 0 ? 1 : 0), ay - 1, 2, 3, "2");
      rect(bx - (dir > 0 ? 0 : 1), by - 2, 2, 5, "1");
      put(bx + dir, by, "E"); put(bx + dir, by - 1, "Q");
    });
    put(px, py, "2");
    // 光と反射点
    const lx = bx + dir * 2.5, ly = by;
    const len = Math.min(9, dir > 0 ? (20 - lx) / Math.cos(tilt) : (lx - 2) / Math.cos(tilt));
    for (let k = 0; k < len; k++) glint(lx + cs * k, ly + sn * k, (k - (f >> 1) + 96) % 4 < 2 ? "d" : "N");
    const ex = lx + cs * len, ey = ly + sn * len;
    if (f % 8 < 4) sparkle(ex, ey, "N"); else glint(ex, ey, "d");
    const u = (t * 3) % 1;
    glint(ex + (lx - ex) * u, ey + (ly - ey) * u - 2, "H");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return survey_total_station_8bit;
},
function(){
const frozen_pond_rink_8bit = (() => {
  // 凍った池の冬景色　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", p: "#ffe25a", h: "#4a2418", i: "#73391f", l: "#eab373", F: "#14503a", G: "#1f7a43", B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    // 空と雪原
    poly([[2, 4], [4, 2], [19, 2], [21, 4], [21, 19], [19, 21], [4, 21], [2, 19]], "5");
    for (let y = 2; y <= 8; y++) for (let x = 2; x <= 20; x++) if (g[y * S + x]) put(x, y, y < 6 ? "B" : y < 8 ? "8" : "9");
    ell(4, 10, 4, 2, "W"); ell(18, 10, 5, 2, "W");
    // 雪の木立
    const tree = (x, y, h) => {
      part(() => {
        const ws = [0, 1, 2, 1, 2, 3, 3];
        for (let j = 0; j < h; j++) {
          rect(x - ws[j], y - h + j, ws[j] * 2 + 1, 1, "G");
          if (ws[j]) rect(x + 1, y - h + j, ws[j], 1, "F");
        }
        put(x, y - h, "W"); put(x - 1, y - h + 1, "W"); put(x - 2, y - h + 4, "W");
        put(x, y, "h");
      }, "7");
    };
    tree(6, 11, 7); tree(16, 11, 7); tree(11, 10, 4);
    // 氷面と滑った跡
    part(() => { ell(11, 15.5, 8, 3.6, "D"); ell(11, 16, 6.6, 2.6, "E"); }, "C");
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2;
      const d = (k - f * 40 / 48 + 80) % 40;
      put(11 + 5.6 * Math.sin(a), 16 + 1.8 * Math.sin(a * 2), d > 34 ? "W" : d > 26 ? "Q" : "D");
    }
    const a = t * Math.PI * 2;
    sparkle(11 + 5.6 * Math.sin(a), 16 + 1.8 * Math.sin(a * 2), "Q");
    // 橙の灯り
    for (const [lx, ph0] of [[3, 0], [19, 2]]) {
      const big = Math.sin(ph * 3 + ph0) > 0;
      part(() => { rect(lx, 14, 1, 5, "1"); rect(lx - 1, 11, 3, 3, "y"); put(lx, 12, big ? "W" : "p"); });
      if (big) { glint(lx, 9, "z"); glint(lx + (lx < 11 ? 2 : -2), 12, "z"); }
    }
    for (let k = 0; k < 9; k++) {
      const fall = (t + hash(k, 7)) % 1;
      glint(3 + hash(k, 3) * 16 + Math.sin(ph * 2 + k), 3 + fall * 16, "W");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return frozen_pond_rink_8bit;
},
function(){
const lava_tube_8bit = (() => {
  // 溶岩が抜けた洞道　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", h: "#4a2418", i: "#73391f", l: "#eab373", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", r: "#a83a10", x: "#e2621a", y: "#ff9427", Z: "#f6ecca" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    poly([[2, 13], [3, 7], [7, 3], [12, 2], [17, 4], [20, 9], [21, 14], [20, 20], [15, 21], [6, 21], [2, 19]], "8");
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) if (g[y * S + x] && hash(x, y) > 0.83) put(x, y, x + y < 20 ? "0" : "7");
    // 奥へ続く筋の輪
    ell(11, 12.5, 7.4, 7.8, "i");
    ell(11.3, 12, 6.2, 6.6, "7");
    ell(11.6, 11.5, 4.8, 5.2, "h");
    ell(12, 11, 3.2, 3.6, "K");
    // 床
    poly([[4, 18], [8, 16], [15, 16], [19, 18], [17, 21], [5, 21]], "i");
    // 天窓と光の柱
    part(() => { ell(13, 5, 2.6, 1.2, "Q"); rect(12, 5, 3, 1, "W"); }, "6");
    for (let y = 7; y <= 18; y++) {
      const mid = 13 - (y - 7) * 0.38;
      for (let x = Math.round(mid - 2); x <= Math.round(mid + 1); x++) {
        if ((x + y + (f >> 3)) % 2 === 0) put(x, y, "E");
        else if (x === Math.round(mid)) put(x, y, "Q");
      }
    }
    ell(9, 19, 3.5, 1, "Z");
    // 岩と苔
    part(() => { ell(4, 18, 2.4, 2, "9"); ell(18, 18, 2.6, 2.2, "9"); });
    for (const [x, y] of [[3, 16], [4, 16], [5, 17], [17, 16], [18, 16], [19, 17], [4, 8], [5, 7], [19, 11], [18, 10], [8, 3]]) put(x, y, (x + y) % 2 ? "H" : "I");
    // しずく
    for (const [x, y0, off] of [[6, 7, 0], [17, 8, 0.5]]) {
      const a = (t * 2 + off) % 1;
      if (a < 0.75) { const y = y0 + 8 * (a / 0.75) * (a / 0.75); glint(x, y, "E"); glint(x, y - 1, "Q"); }
      else { glint(x - 1, y0 + 8, "E"); glint(x + 1, y0 + 8, "E"); }
    }
    for (let k = 0; k < 3; k++) {
      const y = 7 + (t + k / 3) % 1 * 11;
      glint(13 - (y - 7) * 0.38 + Math.sin(k * 5 + ph), y, "W");
    }
    if (f % 24 < 6) sparkle(17, 18, "J");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return lava_tube_8bit;
},
function(){
const cuckoo_clock_8bit = (() => {
  // からくり鳩時計　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", b: "#a3162a", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", Z: "#f6ecca" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t, ph) {
    const sw = Math.sin(ph * 4);
    const openA = ease((f - 8) / 4) * (1 - ease((f - 34) / 4));
    const bird = ease((f - 11) / 5) * (1 - ease((f - 30) / 5));
    // 松ぼっくりの重りと振り子
    for (const [x, d] of [[7, 1], [15, -1]]) {
      const len = 17 + Math.round(Math.sin(ph) * d);
      line(x, 14, x, len, "n");
      part(() => { rect(x - 1, len, 3, 3, "j"); put(x, len + 3, "i"); put(x, len, "k"); put(x - 1, len + 2, "i"); put(x + 1, len + 1, "i"); });
    }
    const bx = Math.round(11 + sw * 2.4);
    line(11, 15, bx, 18, "k");
    part(() => { rect(bx - 1, 18, 3, 3, "o"); put(bx - 1, 18, "q"); put(bx + 1, 20, "n"); });
    // 小屋
    part(() => { rect(6, 8, 11, 8, "j"); rect(6, 8, 2, 8, "k"); rect(15, 8, 2, 8, "i"); rect(5, 15, 13, 2, "k"); });
    // 文字盤
    part(() => {
      ell(11, 12, 2.7, 2.7, "Z");
      line(11, 12, 11 + Math.sin(ph) * 2, 12 - Math.cos(ph) * 2, "1");
      put(12, 12, "1"); put(11, 12, "c");
    }, "h");
    // 屋根
    part(() => {
      line(11, 2, 3, 8, "k"); line(11, 3, 3, 9, "i"); line(11, 2, 19, 8, "j"); line(11, 3, 19, 9, "h");
    });
    poly([[11, 3], [17, 8.5], [5, 8.5]], "i");
    // 扉と小鳥
    rect(9, 5, 5, 4, "6");
    if (openA < 0.5) {
      rect(9, 5, 2, 4, "k"); rect(12, 5, 2, 4, "l"); rect(11, 5, 1, 4, "h"); put(10, 7, "p"); put(12, 7, "p");
    } else {
      rect(8, 5, 1, 4, "k"); rect(14, 5, 1, 4, "j");
    }
    // 木の葉の彫り
    for (const [x, y] of [[4, 11], [3, 12], [4, 13], [5, 12], [18, 11], [19, 12], [18, 13], [17, 12]]) put(x, y, y < 13 ? "I" : "G");
    put(4, 12, "H"); put(18, 12, "H");
    if (bird > 0.15) {
      const y = Math.round(8 - bird * 2), sing = f % 6 < 3;
      part(() => {
        rect(9, y - 1, 5, 3, "y"); rect(10, y - 2, 3, 1, "y"); rect(12, y, 2, 1, "x");
        put(10, y - 1, "K");
        put(8, y - 1 + (sing ? 0 : 1), "p"); put(7, y - 1 + (sing ? -1 : 1), "p");
        if (sing) put(8, y + 1, "x");
      });
      if (bird > 0.9 && f % 8 < 5) { glint(4, y - 2, "p"); glint(3, y - 3, "p"); glint(18, y - 2, "p"); glint(19, y - 3, "p"); }
    }
    part(() => rect(10, 2, 3, 2, "o"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return cuckoo_clock_8bit;
},
function(){
const vuvuzela_8bit = (() => {
  // 応援のブブゼラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", a: "#6e0f1e", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", i: "#73391f", l: "#eab373", t: "#e3a67c", u: "#ffcc9e", x: "#e2621a", y: "#ff9427", z: "#ffc163", R: "#663089", T: "#9650b8", U: "#c98ae0" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }

  function scene(f, t, ph) {
    const j = f % 2;
    // 長いまっすぐな管と広がるベル
    part(() => {
      poly([[2, 18], [11, 8 + j], [14, 11 + j], [4, 20]], "o");
      line(3, 18, 11, 10 + j, "p");
      line(5, 19, 13, 11 + j, "n");
      poly([[9, 10 + j], [10, 4 + j], [18, 12 + j], [12, 13 + j]], "o");
    });
    // ベル口
    part(() => {
      poly([[9, 4 + j], [11, 2 + j], [20, 11 + j], [18, 13 + j]], "q");
      line(11, 5 + j, 17, 11 + j, "m");
      line(12, 5 + j, 17, 10 + j, "m");
    }, "n");
    // 吹き口
    part(() => { rect(2, 18, 3, 3, "n"); put(2, 18, "q"); put(3, 19, "o"); });
    // 音の輪
    for (let k = 0; k < 2; k++) {
      const a = (t * 4 + k / 2) % 1;
      const r = 4 + a * 4.5;
      for (let i = -7; i <= 7; i++) {
        const ang = -Math.PI / 4 + i / 7 * (0.85 - a * 0.25);
        glint(14 + Math.cos(ang) * r, 9 + j + Math.sin(ang) * r, a < 0.35 ? "x" : a < 0.7 ? "y" : "z");
      }
    }
    for (let k = 0; k < 2; k++) {
      const a = (t * 2 + k * 0.5) % 1;
      const x = 4 + k * 13 + Math.sin(a * 7), y = k ? 20 - a * 3 : 10 - a * 6;
      glint(x, y, "R"); glint(x + 1, y, "T"); glint(x + 1, y - 1, "T"); glint(x + 1, y - 2, "U"); glint(x + 2, y - 2, "U");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return vuvuzela_8bit;
},
function(){
const expressive_brows_8bit = (() => {
  // 表情ゆたかな眉毛　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "4": "#bcc6dc", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", h: "#4a2418", i: "#73391f", j: "#9d5a2c", l: "#eab373", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf", r: "#a83a10", x: "#e2621a", y: "#ff9427", N: "#f0668a", O: "#ffb0bd" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t, ph) {
    // 表情: 驚き・怒り・困り（各16コマ）
    const poses = [{ in: 8, out: 8, mid: 7, gap: 2 }, { in: 11, out: 6, mid: 9, gap: 1 }, { in: 7, out: 11, mid: 8, gap: 2 }];
    const g2 = (f + 4) % 48;
    const i = Math.floor(g2 / 16), u = ease((g2 % 16) / 4);
    const a = poses[(i + 2) % 3], b = poses[i];
    const m = (k) => Math.round(a[k] + (b[k] - a[k]) * u);
    const bounce = g2 % 16 >= 4 && g2 % 8 < 2 ? 1 : 0;
    // 顔
    ell(11, 11.5, 8.4, 8.6, "u");
    ell(10, 9, 5, 4, "v");
    rect(2, 11, 1, 4, "t"); rect(20, 11, 1, 4, "t");
    for (let x = 6; x <= 16; x++) put(x, 20, "t");
    poly([[3, 9], [4, 5], [8, 2], [15, 2], [18, 5], [20, 9], [17, 6], [13, 4.5], [8, 4.5], [5, 6]], "i");
    // 目
    const blink = g2 % 16 === 10;
    for (const ex of [6, 14]) {
      if (blink) rect(ex, 14, 3, 1, "K");
      else {
        rect(ex, 13, 3, 3, "W");
        rect(ex + (ex < 11 ? 1 : 0), 13 + (i === 0 ? 0 : 1), 2, 2, "K");
        put(ex + 1, 13 + (i === 0 ? 0 : 1), "W");
      }
    }
    rect(4, 16, 2, 1, "O"); rect(17, 16, 2, 1, "O");
    // 口
    if (i === 0) { rect(10, 17, 3, 3, "a"); put(11, 19, "N"); }
    else if (i === 1) { rect(9, 18, 5, 1, "a"); put(8, 19, "a"); put(14, 19, "a"); }
    else { for (let x = 8; x <= 14; x++) put(x, 18 + (x % 2), "a"); }
    // 太い眉
    const iy = m("in") + bounce, oy = m("out") + bounce, my = m("mid") + bounce, gap = m("gap");
    for (const d of [-1, 1]) {
      const X = (v) => 11 + d * v;
      part(() => {
        for (const k of [0, 1]) {
          line(X(gap), iy + k, X(gap + 3), my + k, "h");
          line(X(gap + 3), my + k, X(gap + 6), oy + k, "h");
        }
        put(X(gap + 2), Math.round((iy + my * 2) / 3), "j");
      });
    }
    if (i === 1 && u > 0.6) { for (const [x, y] of [[17, 2], [19, 2], [17, 4], [19, 4], [16, 2], [20, 2], [16, 4], [20, 4]]) glint(x, y, "c"); }
    // 小さな汗
    const k = (f % 16) / 16;
    if (k < 0.85) {
      for (const d of [-1, 1]) {
        const x = 11 + d * (7 + k * 3), y = 5 - Math.sin(k * 3.14) * 2 + k * 3;
        glint(x, y - 1, "E"); glint(x, y, "D"); glint(x + d, y, "Q");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return expressive_brows_8bit;
},
function(){
const hide_and_seek_8bit = (() => {
  // 木陰のかくれんぼ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", a: "#6e0f1e", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a", B: "#1d3a7a", C: "#2767b8", s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", O: "#ffb0bd" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }

  function scene(f, t, ph) {
    const counting = f < 26;
    const look = f < 28 ? 0 : f < 36 ? -1 : f < 44 ? 1 : 0;
    const peek = Math.round(Math.sin(ph * 3));
    // 地面
    rect(3, 20, 17, 1, "H"); rect(5, 19, 13, 1, "I");
    // 隠れる子の頭とくつ
    part(() => { rect(16 + peek, 9, 4, 5, "u"); rect(15 + peek, 7, 5, 3, "i"); put(19 + peek, 6, "i"); put(18 + peek, 11, "K"); put(18 + peek, 13, "O"); });
    part(() => { rect(17, 16, 2, 2, "C"); rect(17, 18, 3, 2, "c"); put(19, 18, f % 24 < 6 ? "5" : "e"); });
    // 幹と葉
    part(() => {
      poly([[12, 6], [17, 6], [17, 18], [19, 21], [10, 21], [12, 18]], "j");
      rect(12, 7, 1, 12, "k"); rect(16, 7, 1, 12, "i"); rect(14, 10, 1, 3, "h"); put(14, 16, "h");
    });
    const s = Math.round(Math.sin(ph) * 0.8);
    part(() => {
      ell(11 + s, 5, 3, 2.4, "H"); ell(17 + s, 5, 3, 2.4, "G"); ell(14 + s, 4, 3.4, 2.4, "H");
      for (const [x, y] of [[10, 4], [13, 3], [14, 3], [16, 4], [12, 5]]) put(x + s, y, "I");
      put(11 + s, 3, "J");
    });
    // 鬼
    const hop = !counting && f % 8 < 4 ? 1 : 0;
    part(() => { rect(4, 18, 2, 3, "B"); rect(8, 18, 2, 3, "B"); });
    part(() => { rect(3, 15 - hop, 8, 4, "o"); rect(3, 15 - hop, 1, 4, "p"); rect(10, 15 - hop, 1, 4, "n"); });
    const hx = 7 + look, hy = 11 - hop + (counting ? 1 : 0);
    part(() => {
      ell(hx, hy, 3.8, 3.4, "u");
      rect(hx - 3, hy - 4, 7, 2, "8"); rect(hx - 4, hy - 2, 2, 3, "7"); rect(hx + 3, hy - 2, 2, 2, "7"); rect(hx - 2, hy - 2, 3, 1, "7");
    });
    if (counting) {
      part(() => { line(3, 16, hx - 3, hy + 2, "y"); line(10, 16, hx + 3, hy + 2, "x"); });
      for (const d of [-1, 1]) {
        part(() => {
          const x = hx + d * 2 - 1;
          rect(x, hy, 3, 2, "u");
          put(x, hy - 2, "u"); put(x, hy - 1, "u"); put(x + 1, hy - 2, "t"); put(x + 1, hy - 1, "t"); put(x + 2, hy - 2, "u"); put(x + 2, hy - 1, "u");
        }, "s");
      }
      put(hx, hy + 3, "a");
      const n = Math.min(3, Math.floor(f / 8) + 1);
      for (let k = 0; k < n; k++) part(() => rect(2 + k * 3, 3 - (f % 8 < 3 && k === n - 1 ? 1 : 0), 2, 2, "p"));
    } else {
      rect(hx - 2 + look, hy, 1, 2, "K"); rect(hx + 2 + look, hy, 1, 2, "K");
      put(hx + look, hy + 2, "a");
      if (f < 34) { part(() => { rect(6, 2, 2, 3, "c"); rect(6, 6, 2, 1, "c"); }); }
      else { for (const [x, y] of [[5, 3], [6, 2], [7, 2], [8, 3], [7, 4], [6, 5], [6, 7]]) glint(x, y, "B"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return hide_and_seek_8bit;
},
function(){
const ladder_shelf_8bit = (() => {
  // はしご型の飾り棚　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", T: "#9650b8", U: "#c98ae0", X: "#b8a27c", Z: "#f6ecca" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }

  function scene(f, t, ph) {
    // はしごの支柱
    part(() => { line(5, 2, 2, 20, "k"); line(6, 2, 3, 20, "j"); line(16, 2, 19, 20, "j"); line(17, 2, 20, 20, "i"); });
    // 棚板
    for (const [y, a, b] of [[7, 4, 18], [13, 3, 19], [19, 2, 20]]) {
      part(() => { rect(a, y, b - a + 1, 1, "l"); rect(a, y + 1, b - a + 1, 1, "j"); });
    }
    // 上段: 小瓶と鉢植え
    rect(7, 4, 2, 3, "E"); put(7, 3, "k"); put(8, 3, "k"); put(7, 4, "W");
    rect(12, 5, 4, 2, "x"); rect(12, 5, 4, 1, "y");
    rect(12, 3, 4, 2, "H"); put(13, 2, "I"); put(12, 3, "I"); put(14, 3, "J");
    // 中段: 本
    rect(6, 9, 2, 4, "c"); put(6, 10, "p"); rect(8, 10, 2, 3, "D"); put(8, 11, "Z"); rect(10, 9, 2, 4, "o"); put(10, 10, "q");
    // 下段: 瓶と鉢
    rect(6, 15, 3, 4, "T"); rect(7, 14, 1, 1, "X"); put(6, 16, "U");
    rect(12, 17, 4, 2, "4"); rect(12, 18, 4, 1, "D"); rect(12, 15, 4, 2, "H"); put(13, 15, "I");
    // そよぐ蔓
    const vine = (x, y, len, off) => {
      for (let k = 0; k <= len; k++) {
        const sx = Math.round(x + Math.sin(ph * 2 - k * 0.4 + off) * 1.1 * k / len);
        put(sx, y + k, "G");
        if (k % 3 === 2) put(sx + (k % 2 ? 1 : -1), y + k, "I");
      }
    };
    vine(15, 6, 8, 0); vine(17, 8, 7, 2);
    if (f % 24 < 8) sparkle(10, 3, "Q");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return ladder_shelf_8bit;
},
function(){
const kompot_8bit = (() => {
  // 果実ごと煮たコンポート水　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", i: "#73391f", l: "#eab373", B: "#1d3a7a", E: "#83cdf5", Q: "#d4f3ff", x: "#e2621a", y: "#ff9427", z: "#ffc163", T: "#9650b8", U: "#c98ae0", N: "#f0668a", O: "#ffb0bd" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }

  function scene(f, t, ph) {
    const tip = Math.round(Math.sin(ph) * 0.6);
    // 取っ手
    line(16, 3, 20, 5, "E"); line(20, 5, 20, 11, "E"); line(20, 11, 17, 13, "E");
    // 傾いた水差し
    part(() => {
      poly([[8, 6 + tip], [14, 2], [19, 8], [19, 12], [16, 15], [12, 15], [9, 11]], "Q");
      poly([[9, 9], [19, 9], [19, 12], [16, 15], [12, 15], [9, 11]], "c");
      rect(10, 9, 9, 1, "O");
      line(12, 14, 16, 14, "b");
    }, "B");
    // 浮き沈みする果実
    for (const [x, y, c, hi, off] of [[11.5, 11, "T", "U", 0], [16, 10.5, "y", "z", 2], [14, 12.5, "x", "z", 4]]) {
      const by = y + Math.sin(ph * 2 + off) * 0.9;
      part(() => { ell(x, by, 1.4, 1.4, c); put(x - 0.5, by - 0.5, hi); }, "a");
    }
    line(10, 6, 13, 3, "W");
    // 杯
    const surf = Math.round(16 - 1.5 * (0.5 - 0.5 * Math.cos(ph)));
    part(() => {
      poly([[2, 12], [10, 12], [9, 21], [3, 21]], "Q");
      for (let y = surf; y <= 19; y++) rect(3, y, 7, 1, y === surf ? "O" : "c");
      rect(9, surf + 1, 1, 19 - surf, "b");
      line(3, 13, 3, 18, "W");
    }, "B");
    part(() => ell(6.5 + Math.sin(ph), 18, 1, 1, "T"), "a");
    // 注ぎ
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const x = 8 - 2 * u, y = 7 + tip + (surf - 7 - tip) * u * u;
      put(x, y, Math.sin(k - ph * 8) > 0.4 ? "O" : "c");
      put(x + 1, y, "b");
    }
    for (let k = 0; k < 3; k++) {
      const u = (t * 4 + k / 3) % 1;
      const d = k % 2 ? 1 : -1;
      glint(6 + d * (1 + u * 2), surf - 1 - Math.sin(u * 3.14) * 2, "N");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return kompot_8bit;
},
function(){
const rag_doll_8bit = (() => {
  // 手縫いの布人形　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", h: "#4a2418", i: "#73391f", l: "#eab373", B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", Q: "#d4f3ff", s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", M: "#a8324f", N: "#f0668a", O: "#ffb0bd", Z: "#f6ecca" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }

  function scene(f, t, ph) {
    const lean = Math.round(Math.sin(ph) * 1.2);
    const hx = 11 + lean;
    // おさげ
    for (const d of [-1, 1]) {
      const sw = Math.round(Math.sin(ph * 2 + d) * 0.7);
      part(() => {
        rect(hx + d * 6 - 1, 7, 3, 3, "c"); rect(hx + d * 7 - 1 + sw, 10, 3, 3, "d"); rect(hx + d * 7 - 1 + sw, 13, 2, 1, "p");
        put(hx + d * 6, 8, "e"); put(hx + d * 7 + sw, 11, "b"); put(hx + d * 7 + sw, 14, "c");
      });
    }
    // 脚とくつ
    for (const d of [-1, 1]) {
      const flap = Math.round(Math.max(0, Math.sin(ph * 4) * d) * 1.6);
      part(() => { for (const k of [0, 1]) line(11 + d * 2, 17 + k, 11 + d * 6, 18 + k - flap, "Z"); put(11 + d * 4, 18 - Math.round(flap / 2), "N"); put(11 + d * 4, 19 - Math.round(flap / 2), "N"); });
      part(() => { rect(11 + d * 7 - 1, 18 - flap, 3, 3, "i"); put(11 + d * 7, 19 - flap, "Z"); });
    }
    // 腕と服
    for (const d of [-1, 1]) {
      const hy = 16 + Math.round(Math.sin(ph * 2 + d * 1.5) * 0.6);
      part(() => { line(11 + d * 2, 14, 11 + d * 6, hy, "D"); line(11 + d * 2, 15, 11 + d * 5, hy, "C"); rect(11 + d * 6 - (d < 0 ? 1 : 0), hy, 2, 2, "u"); });
    }
    part(() => {
      poly([[9, 13], [14, 13], [17, 19], [6, 19]], "D");
      rect(13, 16, 2, 2, "o"); put(9, 17, "Q"); put(11, 15, "Q"); put(8, 18, "Q"); put(12, 18, "Q");
      put(10, 13, "W"); put(11, 13, "c"); put(12, 13, "W");
    });
    // 顔
    part(() => ell(hx, 8, 5, 4.4, "u"));
    part(() => {
      rect(hx - 4, 2, 9, 2, "d"); rect(hx - 5, 4, 11, 2, "c"); rect(hx - 5, 6, 2, 2, "c"); rect(hx + 4, 6, 2, 2, "c");
      put(hx - 2, 6, "c"); put(hx + 2, 6, "c"); put(hx - 2, 3, "e"); put(hx + 2, 3, "e"); put(hx, 4, "b"); put(hx, 5, "b");
    });
    rect(hx - 3, 7, 2, 2, "1"); put(hx - 3, 7, "3");
    rect(hx + 2, 7, 2, 2, "B"); put(hx + 2, 7, "D");
    put(hx - 4, 10, "O"); put(hx + 4, 10, "O");
    put(hx - 1, 10, "a"); put(hx, 11, "a"); put(hx + 1, 10, "a");
    if (f % 24 < 8) sparkle(19, 4, "O");
    if ((f + 12) % 24 < 8) sparkle(3, 3, "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return rag_doll_8bit;
}
]);
