window.pixelBatch("5741-8bit",[
function(){
const finish_tape_8bit = (() => {
  // 歓喜のゴールテープ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", l: "#eab373", H: "#3fa64b", B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf", r: "#a83a10", x: "#e2621a", y: "#ff9427", T: "#9650b8", N: "#f0668a", O: "#ffb0bd" };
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
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t, ph) {
    const run = Math.sin(ph * 6);
    const bob = Math.round(Math.abs(run));
    const cut = f >= 12 && f < 44;
    const u = cut ? ease((f - 12) / 16) : 0;
    // 脚
    for (const d of [-1, 1]) {
      const lift = Math.round(Math.max(0, run * d) * 2);
      part(() => {
        line(11 + d * 2, 15 - bob, 11 + d * 3, 19 - lift, "u"); line(11 + d * 1, 15 - bob, 11 + d * 2, 19 - lift, "t");
        rect(11 + d * 3 - 1, 20 - lift, 3, 1, "o");
      });
    }
    // 上げた両腕
    for (const d of [-1, 1]) {
      part(() => {
        line(11 + d * 3, 10 - bob, 11 + d * 6, 8 - bob, "u"); line(11 + d * 6, 8 - bob, 11 + d * 7, 4 - bob + (run * d > 0 ? 1 : 0), "u");
        rect(11 + d * 7 - (d < 0 ? 1 : 0), 3 - bob + (run * d > 0 ? 1 : 0), 2, 2, "v");
      });
    }
    part(() => {
      rect(8, 10 - bob, 7, 4, "d"); rect(8, 10 - bob, 1, 4, "e"); rect(14, 10 - bob, 1, 4, "b");
      rect(8, 14 - bob, 7, 2, "C"); rect(11, 14 - bob, 4, 2, "B");
    });
    // 頭
    part(() => {
      ell(11, 6 - bob, 3.2, 3, "u");
      rect(9, 2, 5, 2 - bob, "i"); rect(8, 3 - bob, 7, 2, "i"); rect(8, 5 - bob, 7, 1, "o");
      put(10, 6 - bob, "K"); put(12, 6 - bob, "K"); put(9, 7 - bob, "O"); put(13, 7 - bob, "O");
      rect(10, 8 - bob, 3, 1, "a");
    });
    // ゴールテープ
    const ty = 11 - bob;
    if (!cut) {
      const slide = f >= 44 ? 1 - ease((f - 43) / 4) : 0;
      for (const d of [-1, 1]) {
        part(() => {
          const a = Math.round(slide * 8);
          for (let k = a; k <= 9; k++) rect(11 + d * k, ty + (k > 6 ? 1 : 0), 1, 2, "W");
        }, "3");
      }
    } else {
      for (const d of [-1, 1]) {
        part(() => {
          let px = 11 + d * 9, py = ty + 1;
          for (let k = 1; k <= 8; k++) {
            const q = k / 8;
            const x = 11 + d * (9 - q * (8 - u * 5));
            const y = ty + 1 + q * u * 6 + Math.sin(q * 6 - ph * 8 + d) * 1.2 * q * u;
            line(px, py, x, y, "W"); line(px, py + 1, x, y + 1, "4");
            px = x; py = y;
          }
        }, "3");
      }
      if (f < 18) { sparkle(11, ty + 1, "p"); glint(8, ty - 2, "p"); glint(14, ty - 2, "p"); }
    }
    // 紙吹雪
    const cols = ["d", "o", "D", "H", "N", "T"];
    for (let k = 0; k < 11; k++) {
      const a = (t * 2 + hash(k, 1)) % 1;
      const x = 2 + hash(k, 2) * 18 + Math.sin(ph * 3 + k), y = 1 + a * 19;
      glint(x, y, cols[k % 6]);
      if ((f + k * 3) % 8 < 4) glint(x + 1, y, cols[k % 6]);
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
return finish_tape_8bit;
},
function(){
const rosti_8bit = (() => {
  // かりかり芋のレシュティ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", t: "#e3a67c", u: "#ffcc9e", y: "#ff9427", Z: "#f6ecca" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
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
    const half = f % 24;
    const second = f >= 24;
    const u = Math.max(0, Math.min(1, (half - 8) / 12));
    const jump = Math.sin(u * Math.PI);
    const rot = Math.cos(u * Math.PI);
    const faceBrown = (rot > 0) !== second;
    // 鉄鍋と柄
    part(() => { line(16, 13, 20, 9, "2"); line(17, 14, 20, 11, "1"); put(20, 9, "3"); });
    part(() => { ell(10, 16, 8, 4.4, "2"); ell(10, 15, 8, 4, "3"); ell(10, 15, 6.8, 3.2, "6"); });
    line(4, 13, 7, 12, "4");
    // 脂
    for (let k = 0; k < 5; k++) if (((f >> 1) + k) % 4 === 0) put(5 + hash(k, 5) * 11, 14 + hash(k, 9) * 4, "q");
    // レシュティ
    const cy = Math.round(15 - jump * 9);
    const ry = Math.max(0.5, 2.8 * Math.abs(rot));
    part(() => {
      ell(10, cy + 1, 5.8, ry, "m");
      ell(10, cy, 5.8, ry, faceBrown ? "n" : "p");
      for (let k = 0; k < 16; k++) {
        const a = hash(k, 2) * 6.283, r = Math.sqrt(hash(k, 3)) * 0.9;
        const x = 10 + Math.cos(a) * r * 5.6, y = cy + Math.sin(a) * r * ry;
        const c = faceBrown ? ["m", "o", "j", "p"][k % 4] : ["o", "q", "n", "Z"][k % 4];
        put(x, y, c); put(x + 1, y, c);
      }
    }, "h");
    for (let k = 0; k < 5; k++) {
      const a = (t * 6 + hash(k, 11)) % 1;
      if (a < 0.6) glint(10 + (k - 2) * 3.4 + (k - 2) * a, 18 - Math.sin(a * 3.14) * (2 + k % 3), k % 2 ? "q" : "y");
    }
    if (jump < 0.2) {
      for (const [x, off] of [[6, 0], [11, 0.4], [15, 0.7]]) {
        const a = (t * 2 + off) % 1;
        for (let k = 0; k < 3; k++) { const y = 10 - a * 6 - k; glint(x + Math.round(Math.sin((y + f) * 0.8) * 0.7), y, a < 0.5 ? "4" : "3"); }
      }
    }
    if (u >= 1 && half < 23) sparkle(5, 12, "p");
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
return rosti_8bit;
},
function(){
const artificial_heart_8bit = (() => {
  // 人工心臓ポンプ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", p: "#ffe25a", F: "#14503a", H: "#3fa64b", J: "#c4ec7a", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", M: "#a8324f", O: "#ffb0bd" };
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
    const L = 0.5 + 0.5 * Math.tanh(Math.sin(ph * 3) * 2.5);
    // 土台
    part(() => {
      rect(4, 18, 15, 1, "5"); rect(3, 19, 17, 2, "3"); rect(3, 20, 17, 1, "2");
      for (let k = 0; k < 3; k++) put(9 + k * 2, 19, (f % 16) / 4 > k ? "J" : "F");
    });
    // 銀の管
    for (const [x0, x1, col, off] of [[6, 3, "c", 0], [15, 18, "d", 4]]) {
      part(() => {
        for (const d of [0, 1, 2]) line(x0 + d, 9, x1 + d * 0.5, 4, d === 0 ? "5" : d === 2 ? "3" : "4");
        rect(x1 - 1, 2, 4, 2, "4"); rect(x1 - 1, 2, 2, 1, "W");
      });
      const u = ((f + off) % 8) / 8;
      put(x0 + 1 + (x1 - x0 - 0.5) * u, 9 - 5 * u, col);
    }
    // ふたつの透明な室
    const chamber = (cx, amt, col, dark) => {
      const r = 3.2 + amt * 1.1, cy = 14;
      part(() => {
        ell(cx, cy, r, r, "Q");
        const level = Math.round(cy - 1 - amt * 1.5);
        for (let y = level; y <= cy + r; y++) {
          for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
            if (Math.hypot(x - cx, y - cy) <= r - 0.4) put(x, y, y === level ? "O" : x > cx + 1 || y > cy + 2 ? dark : col);
          }
        }
        put(cx - 2, cy - 1, "W"); put(cx - 2, cy, "W"); put(cx - 1, cy - 2, "W");
      });
    };
    chamber(6.5, L, "c", "b");
    chamber(15.5, 1 - L, "d", "M");
    part(() => { rect(4, 8, 6, 2, "4"); rect(5, 8, 2, 1, "W"); rect(13, 8, 6, 2, "4"); rect(14, 8, 2, 1, "W"); });
    rect(10, 13, 3, 2, "3"); rect(10, 13, 3, 1, "4");
    // 脈の波
    for (let x = 8; x <= 14; x++) {
      const k = (x + (f >> 1)) % 8;
      glint(x, 5 + (k === 3 ? -1 : k === 4 ? -2 : k === 5 ? 1 : 0), "H");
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
return artificial_heart_8bit;
},
function(){
const bath_bubbler_8bit = (() => {
  // お風呂の泡ジェット器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", p: "#ffe25a", i: "#73391f", l: "#eab373", H: "#3fa64b", J: "#c4ec7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427" };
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
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    const bulge = Math.sin(ph * 4);
    const surf = (x) => Math.round(9 - Math.exp(-Math.pow((x - 11) / 4, 2)) * (2.6 + bulge * 0.7) + Math.sin(x * 1.1 - ph * 3) * 0.5);
    // 浴槽
    poly([[2, 6], [5, 6], [5, 18], [6, 19], [17, 19], [18, 18], [18, 6], [21, 6], [20, 19], [18, 21], [5, 21], [3, 19]], "5");
    rect(2, 6, 3, 1, "W"); rect(18, 6, 3, 1, "W"); rect(2, 7, 1, 12, "W"); rect(20, 7, 1, 11, "4"); rect(5, 20, 13, 1, "3");
    // 湯
    for (let x = 5; x <= 17; x++) {
      const s = surf(x);
      for (let y = s; y <= 18; y++) put(x, y, y === s ? "Q" : y < s + 3 ? "E" : y < 16 ? "D" : "C");
    }
    // 底の本体
    part(() => {
      rect(6, 17, 11, 2, "4"); rect(7, 17, 9, 1, "5"); rect(5, 18, 13, 1, "3");
      for (let x = 8; x <= 14; x += 2) put(x, 17, "1");
      put(6, 18, f % 12 < 6 ? "J" : "H");
    });
    // 大小の泡
    for (let k = 0; k < 9; k++) {
      const a = (t * (2 + (k % 3 === 0 ? 1 : 0)) + hash(k, 1)) % 1;
      const x0 = 8 + hash(k, 2) * 6;
      const x = Math.round(x0 + (x0 - 11) * a * 0.8 + Math.sin(a * 12 + k) * 0.6);
      const y = Math.round(15 - (15 - surf(x)) * a);
      if (k % 3 === 0 && a > 0.3) { rect(x - 1, y, 3, 1, "Q"); rect(x, y - 1, 1, 3, "Q"); put(x, y, "E"); put(x - 1, y - 1, "W"); }
      else if (k % 3 === 1) { rect(x, y, 2, 2, "Q"); put(x, y, "W"); }
      else put(x, y, "W");
    }
    // はじける泡
    for (let k = 0; k < 4; k++) {
      const a = (t * 4 + k / 4) % 1;
      const x = 7 + ((k * 5) % 10), y = surf(x) - 2;
      if (a < 0.55) { glint(x, y, "W"); glint(x + 1, y, "E"); glint(x, y + 1, "E"); glint(x + 1, y + 1, "D"); }
      else { const d = a < 0.78 ? 1 : 2; glint(x - d, y - d, "D"); glint(x + d, y - d, "D"); glint(x, y - d - 1, "E"); }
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
return bath_bubbler_8bit;
},
function(){
const board_magnets_8bit = (() => {
  // 黒板の丸マグネット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", F: "#14503a", G: "#1f7a43", B: "#1d3a7a", D: "#3f9ce0", E: "#83cdf5", t: "#e3a67c", r: "#a83a10", x: "#e2621a", y: "#ff9427", N: "#f0668a" };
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
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t, ph) {
    // 深緑の小板
    part(() => { rect(2, 6, 18, 15, "j"); rect(2, 6, 18, 1, "l"); rect(2, 6, 1, 15, "k"); rect(2, 20, 18, 1, "i"); });
    rect(4, 8, 14, 11, "F");
    line(4, 12, 8, 8, "G"); line(4, 13, 9, 8, "G");
    rect(12, 19, 3, 1, "W"); rect(5, 19, 3, 1, "N");
    const magnet = (x, y, c, hi, dark, rx, ry) => {
      part(() => { ell(x, y + 1, rx, ry, dark); ell(x, y, rx, ry, c); put(x - 1, y - 1, "W"); put(x, y - 1, hi); put(x - 1, y, hi); });
    };
    magnet(7, 11, "d", "e", "a", 2.3, 2.3);
    magnet(8, 16, "D", "E", "B", 2.3, 2);
    // 飛んでくる黄色
    let x = 14, y = 13, rx = 2.6, ry = 2.6;
    if (f < 12) {
      const u = (f / 12) * (f / 12);
      x = 18 - 4 * u; y = 4 + 9 * u - Math.sin(u * 3.14);
    } else if (f < 24) {
      const k = f - 12;
      const sq = Math.cos(k * 1.3) * Math.exp(-k * 0.28);
      rx = 2.6 + sq * 1.2; ry = 2.6 - sq * 1.2;
    } else if (f >= 38) {
      const u = ease((f - 38) / 10);
      x = 14 + 4 * u; y = 13 - 9 * u;
    }
    magnet(Math.round(x), Math.round(y), "o", "p", "m", rx, ry);
    if (f < 12 && f > 2) { glint(x + 2, y - 3, "4"); glint(x + 3, y - 4, "4"); }
    if (f >= 12 && f < 18) {
      const r = 3.5 + (f - 12) * 0.5;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3;
        glint(14 + Math.cos(a) * r, 13 + Math.sin(a) * r, k % 2 ? "q" : "W");
      }
    }
    if (f >= 24 && f < 38 && f % 8 < 5) sparkle(16, 9, "p");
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
return board_magnets_8bit;
},
function(){
const klein_bottle_8bit = (() => {
  // 裏表のないクラインの壺　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", o: "#ffc22f", p: "#ffe25a", B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", N: "#f0668a" };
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
    // 首の道すじ: 上へ伸び、曲がって胴を突き抜け、底の口へ
    const neck = [[9, 11], [9, 6], [10, 4], [13, 3], [16, 4], [18, 6], [18, 10], [16, 12], [13, 13], [11, 15], [10, 18]];
    const tube = (from, to, edge, fill) => {
      part(() => {
        for (let k = from; k < to; k++) {
          const [a, b] = neck[k], [c, d] = neck[k + 1];
          line(a, b, c, d, fill, (x, y, col) => rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, col));
        }
        for (let k = from; k < to; k++) line(neck[k][0] - 1, neck[k][1], neck[k + 1][0] - 1, neck[k + 1][1], "Q");
      }, edge);
    };
    // 胴
    part(() => {
      poly([[7, 9], [12, 9], [13, 12], [17, 14], [18, 17], [16, 20], [12, 21], [7, 21], [3, 19], [2, 16], [4, 13], [7, 11]], "E");
      ell(8, 16.5, 4, 3, "Q");
    }, "B");
    tube(0, 7, "B", "D");
    tube(7, 10, "C", "D");
    // 突き抜ける穴と底の口
    put(16, 13, "B"); put(17, 12, "B"); rect(8, 20, 5, 1, "C"); rect(9, 19, 3, 1, "D");
    line(3, 16, 5, 13, "W"); put(16, 17, "W"); put(15, 19, "W");
    // 表から内へ巡る光
    const route = neck.concat([[7, 19], [4, 17], [6, 13], [9, 11]]);
    for (let n = 0; n < 2; n++) {
      const head = ((t + n * 0.5) % 1) * (route.length - 1);
      const at = (h) => {
        const v = ((h % (route.length - 1)) + route.length - 1) % (route.length - 1);
        const k = Math.floor(v), w = v - k;
        return [route[k][0] + (route[k + 1][0] - route[k][0]) * w, route[k][1] + (route[k + 1][1] - route[k][1]) * w];
      };
      for (const back of [1.4, 0.7]) { const p = at(head - back); glint(p[0], p[1], n ? "N" : "o"); }
      const p = at(head);
      sparkle(p[0], p[1], n ? "N" : "o");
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
return klein_bottle_8bit;
},
function(){
const park_bbq_hearth_8bit = (() => {
  // 公園の共同かまど　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2" };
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
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    // 煙
    for (let k = 0; k < 4; k++) {
      const a = (t * 2 + k / 4) % 1;
      const x = 11 + (k % 2 ? 2.5 : -2.5) * (1 - a * 0.3) + Math.sin(a * 6 + k) * 1.5;
      const y = 8 - a * 5;
      const r = (0.8 + a * 1.4) * (a > 0.75 ? (1 - a) * 4 : 1);
      if (r > 0.5) part(() => ell(x, y, r, r * 0.85, a < 0.5 ? "4" : "5"), "3");
    }
    // 焚き口と薪
    rect(5, 12, 13, 7, "6");
    part(() => { line(7, 18, 15, 17, "j"); line(8, 17, 15, 18, "i"); put(7, 18, "l"); put(15, 18, "k"); }, "h");
    // 炎
    const flames = [[8, 4, 0], [11, 6, 2], [14, 5, 4]];
    for (const [layer, col] of [[1, "c"], [0.72, "y"], [0.42, "p"]]) {
      for (const [x, h, off] of flames) {
        const hh = (h + Math.sin(ph * 5 + off)) * layer;
        const sway = Math.sin(ph * 4 + off * 2) * 0.9;
        const w = 2.4 * layer;
        poly([[x - w, 18], [x - w * 0.7, 17 - hh * 0.45], [x + sway, 17 - hh], [x + w, 17 - hh * 0.35], [x + w, 18]], col);
      }
    }
    // 石積み
    const stone = (x, y, w, h, k) => {
      const ramp = k % 3 === 0 ? ["V", "X", "Y"] : k % 3 === 1 ? ["2", "3", "4"] : ["8", "9", "0"];
      part(() => { rect(x, y, w, h, ramp[1]); rect(x, y, w, 1, ramp[2]); put(x + w - 1, y + h - 1, ramp[0]); });
    };
    stone(2, 13, 4, 3, 0); stone(17, 13, 4, 3, 1); stone(2, 16, 4, 3, 2); stone(17, 16, 4, 3, 0);
    stone(2, 19, 5, 2, 1); stone(7, 19, 4, 2, 0); stone(11, 19, 5, 2, 2); stone(16, 19, 5, 2, 1);
    // 黒い鉄網
    part(() => { rect(2, 11, 19, 1, "2"); for (let x = 4; x < 20; x += 3) { put(x, 10, "3"); put(x, 12, "1"); } });
    // 火の粉
    for (let n = 0; n < 5; n++) {
      const a = (t * 3 + hash(n, 4)) % 1;
      if (a < 0.8) glint(7 + hash(n, 6) * 9 + Math.sin(a * 8 + n), 10 - a * 8, a < 0.4 ? "p" : "y");
    }
    if (f % 24 >= 18 && f % 24 < 22) sparkle(f < 24 ? 16 : 6, 8, "o");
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
return park_bbq_hearth_8bit;
},
function(){
const platform_boots_8bit = (() => {
  // 超厚底ブーツ　12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", l: "#eab373", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427", P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0" };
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
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t, ph) {
    const step = (p) => {
      const q = p % 24;
      return q < 8 ? ease(q / 8) * 2 : q < 12 ? 2 : q < 15 ? 2 * (1 - (q - 12) / 3) : 0;
    };
    const boot = (x, lift, k) => {
      const y = -lift;
      // 甲と筒
      part(() => {
        rect(x, 4 + y, 6, 11, "R"); rect(x, 12 + y, 8, 3, "R");
        rect(x, 4 + y, 1, 11, "T"); rect(x + 5, 4 + y, 1, 8, "P"); rect(x + 6, 12 + y, 2, 1, "U");
        rect(x, 4 + y, 6, 1, "U");
        for (const yy of [6, 8, 10]) { rect(x + 2, yy + y, 3, 1, "W"); put(x + 3, yy + 1 + y, "7"); }
        rect(x, 12 + y, 5, 1, "7"); put(x + 2, 12 + y, "o");
      });
      // 段の厚い靴底
      part(() => {
        rect(x, 15 + y, 8, 2, "8"); rect(x, 17 + y, 8, 2, "7"); rect(x, 19 + y, 8, 2, "6");
        rect(x, 15 + y, 8, 1, "9");
        for (const sx of [1, 4, 6]) put(x + sx, 17 + y, (f + sx * 2 + k * 12) % 24 < 3 ? "W" : "4");
        for (const sx of [1, 4, 6]) put(x + sx, 20 + y, "8");
      });
      if ((f + k * 12) % 24 < 3) sparkle(x + 4, 17 + y, "5");
    };
    boot(3, Math.round(step(f)), 0);
    boot(12, Math.round(step(f + 12)), 1);
    for (const [p, x] of [[f % 24, 3], [(f + 12) % 24, 12]]) {
      if (p >= 15 && p < 22) {
        const d = Math.floor((p - 15) / 3);
        glint(x - 1 - d, 20 - d, "4"); glint(x + 8 + d, 20 - d, "4"); glint(x - 1 - d, 21 - d, "3"); glint(x + 8 + d, 21 - d, "3");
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
return platform_boots_8bit;
},
function(){
const luffa_fiber_8bit = (() => {
  // 乾いたへちまの繊維　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", o: "#ffc22f", p: "#ffe25a", h: "#4a2418", l: "#eab373", t: "#e3a67c", u: "#ffcc9e", x: "#e2621a", y: "#ff9427", V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca" };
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
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)));
    const mesh = (x, y, a, b) => (x + y * 2) % 4 === 0 || (x - y + 40) % 4 === 0 ? a : b;
    const fill = (pred, a, b, dy) => {
      for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) if (pred(x, y)) put(x, y, mesh(x, y - dy, a, b));
    };
    // 長い繊維の筒
    part(() => {
      poly([[2, 14], [10, 3 - hop], [14, 2], [17, 5], [15, 9 - hop], [8, 18 - hop], [4, 19 - hop]], "Y");
      const cells = g.slice();
      fill((x, y) => cells[y * S + x], "X", "Z", -hop);
      line(5, 18 - hop, 14, 8 - hop, "V");
    }, "h");
    part(() => { ell(13, 5 - hop, 3, 3, "Z"); ell(13, 5 - hop, 2, 2, "X"); put(12, 4 - hop, "h"); put(14, 5 - hop, "h"); put(13, 7 - hop, "h"); }, "V");
    // 輪切り
    const cy = 14 - Math.round(Math.max(0, Math.sin(ph * 2 - 1)));
    part(() => { ell(15, cy + 2, 5.4, 4, "V"); }, "h");
    part(() => {
      ell(15, cy, 5.4, 4.4, "Z");
      ell(15, cy, 4.2, 3.2, "Y");
      put(13, cy - 1, "h"); put(12, cy - 1, "V"); put(17, cy - 1, "h"); put(18, cy - 1, "V"); put(15, cy + 2, "h"); put(14, cy + 2, "V");
      put(15, cy - 2, "X"); put(14, cy, "X"); put(16, cy, "X"); put(15, cy, "Z"); put(17, cy + 1, "X"); put(13, cy + 1, "X");
    }, "h");
    // 落ちる黒い種
    for (let k = 0; k < 2; k++) {
      const a = (t * 2 + k / 2) % 1;
      const x = 9 - a * 4 + k * a * 3;
      const y = a < 0.6 ? 15 + 4 * Math.pow(a / 0.6, 2) : 19 - Math.sin((a - 0.6) / 0.4 * Math.PI) * 2;
      const flip = Math.floor(a * 16) % 2;
      part(() => { rect(x, y, flip ? 2 : 1, flip ? 1 : 2, "6"); put(x, y, "8"); });
    }
    if (f % 24 < 8) sparkle(4, 6, "p");
    if ((f + 12) % 24 < 8) sparkle(19, 8, "p");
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
return luffa_fiber_8bit;
},
function(){
const bucket_wheel_excavator_8bit = (() => {
  // 巨大な回転バケット掘削機　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", C: "#2767b8", E: "#83cdf5", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427" };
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
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    const wx = 7, wy = 11;
    // 土の山
    poly([[2, 21], [3, 18], [6, 16], [9, 19], [11, 21]], "j");
    put(5, 18, "k"); put(4, 19, "k"); put(8, 20, "i");
    // 履帯
    part(() => {
      rect(10, 19, 11, 2, "1"); rect(11, 18, 9, 1, "1");
      for (let x = 11; x < 20; x += 3) { put(x, 19, "4"); put(x + (f >> 1) % 3, 20, "3"); }
    });
    // 車体と塔
    part(() => { rect(12, 15, 9, 3, "o"); rect(12, 15, 9, 1, "p"); rect(12, 17, 9, 1, "n"); });
    part(() => { line(13, 15, 15, 4, "o"); line(17, 15, 15, 4, "n"); put(15, 10, "o"); put(14, 9, "o"); put(16, 12, "n"); });
    line(15, 4, 8, 9, "4"); line(16, 5, 20, 13, "3");
    part(() => { rect(17, 11, 4, 5, "o"); rect(17, 11, 4, 1, "p"); rect(18, 12, 3, 2, "C"); put(18, 12, "E"); });
    // 腕と流れる土
    part(() => { line(wx, wy, 14, 14, "o"); line(wx, wy + 1, 14, 15, "n"); });
    line(8, 15, 14, 18, "2");
    for (let k = 0; k < 2; k++) {
      const u = (k / 2 + t * 4) % 1;
      rect(8 + 5 * u, 14 + 3 * u, 2, 1, "k");
    }
    // 大車輪と刃付き桶
    const rot = -t * Math.PI * 2;
    for (let k = 0; k < 6; k++) {
      const a = rot + k * Math.PI / 3;
      const c = Math.cos(a), s = Math.sin(a);
      part(() => {
        rect(Math.round(wx + c * 4.6 - 0.5), Math.round(wy + s * 4.6 - 0.5), 2, 2, "3");
        put(wx + c * 4.6 - s * 1.6, wy + s * 4.6 + c * 1.6, "5");
      });
    }
    part(() => { ell(wx, wy, 3.4, 3.4, "o"); ell(wx, wy, 2.2, 2.2, "m"); });
    for (let k = 0; k < 4; k++) {
      const a = rot * 2 + k * Math.PI / 2;
      line(wx, wy, wx + Math.cos(a) * 2.4, wy + Math.sin(a) * 2.4, "p");
    }
    put(wx, wy, "4");
    // 削れる土
    for (let k = 0; k < 5; k++) {
      const a = (t * 4 + hash(k, 2)) % 1;
      glint(5 - a * 3 + hash(k, 3) * 3, 16 - Math.sin(a * 3.14) * 2 + a * 2, k % 2 ? "j" : "k");
    }
    const blink = f % 12 < 6;
    part(() => rect(14, 2, 3, 2, blink ? "d" : "a"));
    if (blink) { glint(12, 2, "y"); glint(18, 2, "y"); }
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
return bucket_wheel_excavator_8bit;
}
]);
