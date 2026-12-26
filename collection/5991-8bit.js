window.pixelBatch("5991-8bit",[
function(){
const clear_ball_walk_8bit = (() => {
  // 水上の透明大玉歩き　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "8": "#f48aac", K: "#251728", W: "#ffffff", a: "#7a0e22", b: "#b01228", d: "#f2524a", p: "#ffd84a", B: "#2b4a9c",
    C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff", t: "#a86a36", j: "#b06a4a", l: "#f8c49a"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const roll = Math.round(Math.sin(ph) * 1.4);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const cx = 11 + roll, cy = 10 + bob, R = 8;
    part(() => {
      ell(11, 18, 9.3, 2.4, "C");
      ell(11, 17, 7, 1, "D");
    });
    part(() => ell(cx, cy, R - 0.2, R - 0.2, "D"));
    ell(cx, cy, R - 1.3, R - 1.3, "E");
    const tumble = f >= 22 && f < 38;
    let ang = 0;
    if (tumble) {
      if (f < 27) ang = (f - 21) * 0.3;
      else if (f < 32) ang = 1.55;
      else ang = 1.55 - (f - 31) * 0.24;
    }
    const step = tumble ? 0 : Math.round(Math.sin(ph * 6));
    const ox = cx, oy = cy + 2;
    const rot = (x, y) => [ox + x * Math.cos(ang) - y * Math.sin(ang), oy + x * Math.sin(ang) + y * Math.cos(ang)];
    const limb = (x0, y0, x1, y1, c) => {
      const a = rot(x0, y0), b = rot(x1, y1);
      line(a[0], a[1], b[0], b[1], c);
    };
    part(() => {
      limb(-1, 2, -2 - step, 4, "B");
      limb(1, 2, 2 + step, 4, "B");
      limb(-1, 0, -4, -1 + step, "l");
      limb(1, 0, 4, -1 - step, "l");
      for (const x of [-1, 0, 1]) limb(x, -1, x, 2, x > 0 ? "b" : "d");
    });
    const h = rot(0, -4);
    part(() => {
      ell(h[0], h[1], 2.3, 2.2, "l");
      const t = rot(0, -5.6);
      ell(t[0], t[1], 2, 0.8, "t");
    });
    const e1 = rot(-1, -4), e2 = rot(1, -4), m = rot(0, -2.6);
    put(e1[0], e1[1], tumble ? "j" : "K");
    put(e2[0], e2[1], tumble ? "j" : "K");
    if (tumble) put(m[0], m[1], "a");
    put(cx - 5, cy - 2, "W"); put(cx - 5, cy - 3, "W"); put(cx - 4, cy - 4, "W"); put(cx - 3, cy - 5, "W");
    put(cx + 4, cy + 4, "W");
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU + Math.sin(ph) * 1.6 + 0.7;
      put(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, k % 2 ? "p" : "8");
    }
    poly([[3, 17], [8, 18], [11, 17.5], [15, 18], [20, 17], [17, 20], [5, 20]], (x, y) => y < 19 ? "D" : "C");
    const w = Math.floor(f / 4) % 6;
    put(5 + w, 19, "E"); put(12 + w, 20, "E");
    if (tumble && f < 34) {
      const t = (f - 22) / 12;
      for (let k = 0; k < 4; k++) {
        const x = cx + (k - 1.5) * (4 + t * 2), y = 17 - Math.sin(t * Math.PI) * (2 + k % 2);
        dot(x, y, "W");
        dot(x, y + 1, "D");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return clear_ball_walk_8bit;
},
function(){
const baby_playpen_8bit = (() => {
  // ベビーサークル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "8": "#f48aac", K: "#251728", W: "#ffffff", c: "#d92a35", d: "#f2524a", n: "#b87a18", o: "#eeb02c", p: "#ffd84a",
    J: "#6cc450", L: "#b4ea6c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff", r: "#4a2418", t: "#a86a36", u: "#d09a58",
    w: "#f2dcaa", x: "#fff6dc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const cols = ["d", "p", "J", "D", "8"];
    poly([[5, 8], [18, 8], [21, 20], [2, 20]], (x, y) => (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? "x" : "w");
    for (let i = 0; i < 5; i++) rect(5 + i * 3, 4, 1, 5, cols[(i + 2) % 5]);
    rect(4, 3, 15, 1, "u");
    line(4, 4, 2, 12, "t");
    line(18, 4, 20, 12, "t");
    part(() => {
      rect(4, 8, 4, 4, "c");
      put(5, 9, "d"); put(6, 9, "d"); put(5, 10, "d");
    });
    part(() => {
      rect(9, 10, 3, 3, "C");
      put(10, 11, "E");
    });
    const bx = 16 + Math.sin(ph) * 2;
    part(() => ell(bx, 10, 2.2, 2.2, "J"));
    put(bx + Math.cos(bx * 1.6), 10 + Math.sin(bx * 1.6), "x");
    put(bx - 1, 9, "L");
    part(() => rect(2, 14, 19, 1, "u"));
    for (let i = 0; i < 5; i++) rect(5 + i * 3, 15, 2, 5, cols[i]);
    rect(2, 20, 19, 1, "t");
    for (const x of [2, 19]) {
      part(() => {
        rect(x, 13, 2, 8, "t");
        rect(x, 12, 2, 2, "d");
      });
    }
    const sw = Math.round(Math.sin(ph * 3) * (f < 24 ? 1.4 : 0.6));
    put(11, 15, "r");
    part(() => {
      rect(10 + sw, 16, 3, 2, "p");
      rect(9 + sw, 18, 5, 1, "o");
    });
    put(10 + sw, 16, "W");
    put(11 + sw * 2, 19, "n");
    if (f < 24 && f % 8 < 5) {
      dot(7, 16, "W"); dot(6, 17, "W"); dot(15, 16, "W"); dot(16, 17, "W");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return baby_playpen_8bit;
},
function(){
const bamboo_sake_8bit = (() => {
  // 青竹の筒燗酒　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", d: "#f2524a", g: "#f0862a", p: "#ffd84a",
    H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c", D: "#67b0f2", E: "#b4e2ff", s: "#7a4224", t: "#a86a36",
    u: "#d09a58", w: "#f2dcaa"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    part(() => {
      poly([[2, 16], [12, 16], [11, 21], [3, 21]], (x) => x < 4 ? "u" : x > 9 ? "s" : "t");
    });
    part(() => {
      for (let i = 0; i < 3; i++) ell(3.5 + i * 3.5, 15.5, 1.5, 1, "1");
    });
    for (let i = 0; i < 3; i++) {
      const hot = (Math.floor(f / 4) + i * 3) % 4;
      put(3 + i * 3.5, 15, hot ? "g" : "p");
      put(4 + i * 3.5, 16, "d");
    }
    part(() => {
      for (let y = 2; y <= 16; y++) {
        for (let x = 2; x <= 16; x++) {
          const t = ((x - 5) - (y - 13)) / 16, s = ((x - 5) + (y - 13)) / 1.414;
          if (t < 0 || t > 0.95 || Math.abs(s) > 2.9) continue;
          let c = s < -1.4 ? "L" : s < 1.1 ? "J" : "I";
          if (Math.abs(t - 0.22) < 0.05 || Math.abs(t - 0.66) < 0.05) c = "H";
          put(x, y, c);
        }
      }
    });
    part(() => {
      poly([[10, 4], [13, 3], [17, 8], [15, 10]], "L");
    });
    line(12, 5, 15, 8, "w");
    line(12, 6, 14, 8, "w");
    part(() => {
      rect(13, 16, 8, 5, "J");
      rect(13, 16, 2, 5, "L");
      rect(19, 16, 2, 5, "I");
      rect(13, 19, 8, 1, "H");
    });
    part(() => {
      rect(13, 15, 8, 2, "w");
      rect(14, 15, 6, 1, "E");
    });
    const sway = Math.round(Math.sin(ph * 4) * 0.5);
    for (let y = 9; y <= 15; y++) {
      const x = 16 + (y > 9 ? 1 : 0) + (y > 11 ? sway : 0);
      put(x, y, (y - Math.floor(f / 2) + 99) % 3 === 0 ? "W" : "D");
    }
    put(15 + f % 8 / 2, 15, "W");
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const bx = [6, 19, 3][k], by = [7, 13, 11][k];
      for (let i = 0; i < 3; i++) {
        const y = by - t * 4 - i;
        dot(bx + Math.sin((i + f * 0.5) * 1.1 + k), y, t < 0.5 ? "5" : "4");
      }
    }
    if (f % 24 < 8) spark(7, 10, 1, "L");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return bamboo_sake_8bit;
},
function(){
const rubber_chicken_8bit = (() => {
  // 鳴くゴムのニワトリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", a: "#7a0e22", c: "#d92a35", d: "#f2524a", f: "#b94722", g: "#f0862a", h: "#ffb24a",
    o: "#eeb02c", p: "#ffd84a", C: "#3b7ad6", D: "#67b0f2", j: "#b06a4a", l: "#f8c49a", M: "#ffe0bc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const t = f % 24;
    const sq = t < 4 ? t / 4 : t < 14 ? 1 : t < 18 ? (18 - t) / 4 : 0;
    const big = sq > 0.5;
    const jit = sq === 1 && f % 2 ? 1 : 0;
    for (const x of [6, 11]) {
      line(x + 1, 17, x, 20, "g");
      put(x - 1, 20, "g"); put(x + 1, 20, "g");
    }
    part(() => {
      ell(9, 15, 4.4 + sq * 0.5, 3.2, "p");
      poly([[8, 8], [12, 8], [12 - sq, 14], [8 + sq, 14]], "p");
    });
    ell(7, 16, 2, 1.2, "o");
    part(() => ell(10 + jit, 7, 3.6 + sq * 0.5, 3.4, "p"));
    part(() => {
      put(8 + jit, 3 - (big ? 1 : 0), "d");
      put(10 + jit, 2, "d");
      put(12 + jit, 3 - (big ? 1 : 0), "c");
      rect(8 + jit, 3, 5, 1, "c");
    });
    const open = Math.round(sq * 2);
    part(() => {
      rect(14 + jit, 7, 3 + (big ? 1 : 0), 2, "g");
      rect(14 + jit, 7, 2, 1, "h");
      if (open) rect(14 + jit, 9 + open, 3, 1, "f");
    });
    if (open) rect(14 + jit, 9, 2, open, "a");
    put(12 + jit, 11 + open, "c"); put(12 + jit, 12 + open, "c");
    [[8, 6], [12, 6]].forEach((e, i) => {
      const x = e[0] + jit + (i ? 0 : -(big ? 1 : 0)), y = e[1] - (big ? 1 : 0);
      if (big) {
        rect(x - 1, y - 1, 3, 3, "W");
        put(x, y, "K");
      } else {
        rect(x - 1, y, 2, 2, "W");
        put(x, y + 1, "K");
      }
    });
    const hx = 15 - Math.round(sq * 2);
    part(() => {
      rect(hx, 12, 5, 6, "l");
      rect(hx - 4, 13, 4, 1, "M");
      rect(hx - 3, 15, 3, 1, "M");
      rect(hx - 2, 17, 3, 1, "l");
    });
    rect(hx - 3, 14, 4, 1, "j");
    rect(hx - 2, 16, 3, 1, "j");
    part(() => {
      poly([[hx + 3, 12], [21, 15], [21, 20], [17, 20], [hx + 2, 17]], (x, y) => y < 16 ? "D" : "C");
    });
    if (sq > 0.2) {
      const r = (f % 6) < 3 ? 0 : 1;
      for (const q of [[18, 3], [19, 4], [19, 5], [19, 6], [18, 7]]) dot(q[0] + r, q[1], r ? "C" : "g");
      for (const q of [[4, 4], [3, 5], [3, 6], [3, 7], [4, 8]]) dot(q[0] - r, q[1], r ? "C" : "g");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return rubber_chicken_8bit;
},
function(){
const skydiving_8bit = (() => {
  // 大空のスカイダイビング　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "3": "#8c94ac", K: "#251728", W: "#ffffff", c: "#d92a35", d: "#f2524a", g: "#f0862a", h: "#ffb24a",
    p: "#ffd84a", J: "#6cc450", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff", l: "#f8c49a"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    let open = 0;
    if (f >= 18 && f < 24) open = (f - 17) / 6;
    else if (f >= 24 && f < 42) open = 1;
    else if (f >= 42) open = Math.max(0, 1 - (f - 41) / 6);
    const hang = open > 0.6;
    const sway = hang ? Math.round(Math.sin(ph * 2)) : 0;
    const flut = f % 4 < 2 ? 0 : 1;
    const cx = 11 + sway, cy = Math.round(11 + Math.min(1, open * 1.4) * 3);
    const cloud = (x, y) => {
      if (y < 3 || y > 19) return;
      part(() => {
        rect(x, y, 5, 2, "W");
        rect(x + 1, y - 1, 2, 1, "W");
        rect(x, y + 1, 5, 1, "E");
      });
    };
    const scroll = f < 24 ? f : 24 + (f - 24) / 3;
    cloud(2, Math.round(20 - (scroll * 18 / 32) % 18));
    cloud(16, Math.round(20 - (scroll * 18 / 32 + 9) % 18));
    if (open < 0.6) {
      for (let k = 0; k < 4; k++) {
        const x = [5, 8, 15, 18][k];
        const y = 19 - ((f * 2 + k * 5) % 16);
        dot(x, y, "D");
        dot(x, y + 1, "D");
      }
    }
    if (open > 0) {
      const w = 3.5 + open * 5.5, h = 2 + open * 4, top = 2 + (1 - open) * 4;
      for (const k of [-1, 1]) line(cx + k * w * 0.8, top + h, cx + k * 2, cy - 1, "3");
      part(() => {
        for (let y = 2; y <= top + h + 1; y++) {
          for (let x = 2; x <= 20; x++) {
            const nx = (x - cx) / w, ny = (y - top - h) / h;
            if (nx * nx + Math.min(0, ny) * Math.min(0, ny) > 1.05) continue;
            if (ny > 0 && (x - cx + 20) % 4 === 0) continue;
            const gore = Math.max(0, Math.min(4, Math.floor((nx + 1) * 2.5)));
            put(x, y, ["d", "h", "p", "J", "C"][gore]);
          }
        }
      });
    }
    const hx = hang ? 4 : 7, hy = hang ? -5 : -2 + flut;
    part(() => {
      line(cx - 2, cy + 1, cx - hx, cy + hy, "g");
      line(cx + 2, cy + 1, cx + hx, cy + (hang ? hy : -2 + 1 - flut), "g");
      line(cx - 1, cy + 4, cx - (hang ? 2 : 5), cy + 6 - (hang ? 0 : flut), "C");
      line(cx + 1, cy + 4, cx + (hang ? 2 : 5), cy + 6 - (hang ? 0 : 1 - flut), "C");
    });
    put(cx - hx, cy + hy, "l");
    put(cx + hx, cy + (hang ? hy : -2 + 1 - flut), "l");
    part(() => {
      rect(cx - 2, cy + 1, 5, 4, "g");
      rect(cx - 2, cy + 1, 1, 4, "h");
    });
    rect(cx - 1, cy + 3, 3, 1, "1");
    part(() => {
      rect(cx - 2, cy - 4, 5, 2, "c");
      rect(cx - 1, cy - 5, 3, 1, "d");
      rect(cx - 2, cy - 2, 5, 2, "l");
    });
    rect(cx - 2, cy - 2, 2, 1, "D");
    rect(cx + 1, cy - 2, 2, 1, "D");
    put(cx, cy - 2, "1");
    if (f >= 22 && f < 28) {
      spark(3, 7, 2, "p");
      spark(19, 7, 2, "p");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return skydiving_8bit;
},
function(){
const ayu_shioyaki_8bit = (() => {
  // 串打ちの鮎の塩焼き　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", a: "#7a0e22",
    d: "#f2524a", g: "#f0862a", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0", u: "#d09a58"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    part(() => {
      ell(11, 19.5, 8.5, 1.2, "1");
    });
    for (let i = 0; i < 5; i++) {
      const k = (Math.floor(f / 4) + i * 3) % 4;
      put(4 + i * 3.5, 19, k ? "g" : "p");
      put(5 + i * 3.5, 20, k > 1 ? "d" : "a");
    }
    line(10, 17, 10, 19, "u");
    const bend = [1, 2, 2, 2, 1, 0, -1, -2, -2, -2, -1, 0, 0, 0];
    const half = [0, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1];
    part(() => {
      for (let i = 0; i < 12; i++) {
        const c = 11 + bend[i], w = half[i], y = 3 + i;
        for (let j = -w; j <= w; j++) put(c + j, y, j === -w && w ? "2" : j < 0 ? "3" : j === 0 ? "4" : j < w ? "5" : "W");
        if (i > 3 && i < 10) put(c, y, "p");
      }
      poly([[10, 14.5], [12, 14.5], [16, 17.5], [11.5, 16.5], [7, 17.5]], "o");
    });
    put(11, 5, "K"); put(10, 5, "p");
    put(12, 7, "2"); put(11, 8, "2");
    put(8, 9, "n"); put(7, 10, "n");
    put(12, 2, "u");
    put(7, 12, "u"); put(14, 8, "u");
    const salt = [[13, 4], [14, 6], [10, 8], [9, 11], [10, 13]];
    salt.forEach((s, i) => {
      put(s[0], s[1], "W");
      if ((f + i * 10) % 24 < 4) spark(s[0], s[1], 1, "q");
    });
    const d = (f % 16) / 16;
    if (d < 0.35) put(13, 11, "o");
    else dot(14, 12 + (d - 0.35) * 10, "p");
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 13; i++) {
        const y = 16 - i;
        if ((i + k * 3 - Math.floor(f / 3) + 48) % 8 > 3) continue;
        dot((k ? 19 : 3) + Math.sin(i * 0.8 - ph * 3 + k * 2) * 1.2, y, i < 7 ? "3" : "4");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return ayu_shioyaki_8bit;
},
function(){
const air_cannon_box_8bit = (() => {
  // 段ボール空気砲　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#bcc4d6", K: "#251728", W: "#ffffff", c: "#d92a35", d: "#f2524a", o: "#eeb02c", p: "#ffd84a", B: "#2b4a9c",
    C: "#3b7ad6", s: "#7a4224", t: "#a86a36", u: "#d09a58", v: "#d8b072", w: "#f2dcaa", l: "#f8c49a", M: "#ffe0bc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const hit = f >= 4 && f < 10;
    const squash = hit ? 1 : 0;
    const fly = f >= 8 ? (f - 8) / 20 : -1;
    let tilt = 0;
    if (f >= 27 && f < 33) tilt = (f - 26) / 6;
    else if (f >= 33 && f < 40) tilt = 1;
    else if (f >= 40) tilt = 1 - (f - 39) / 9;
    const tx = 17 + tilt * 2, ty = 8 + tilt * 5;
    part(() => {
      line(17, 19, tx, ty, "t");
      rect(15, 20, 5, 1, "s");
    });
    part(() => {
      const w = 2.8 - tilt, h = 3.6 - tilt * 1.6;
      ell(tx, ty, w, h, "W");
      ell(tx, ty, w * 0.7, h * 0.7, "d");
      ell(tx, ty, w * 0.3, h * 0.3, "W");
      put(tx, ty, "c");
    });
    part(() => {
      poly([[2 + squash, 10], [5 + squash, 7], [13, 7], [10, 10]], "v");
      poly([[10, 10], [13, 7], [13, 16], [10, 20]], "t");
      rect(2 + squash, 10, 9 - squash, 10, "u");
      rect(2 + squash, 10, 9 - squash, 1, "w");
    });
    rect(5 + squash, 8, 7 - squash, 1, "o");
    rect(6, 11, 2, 4, "w");
    put(3 + squash, 18, "s"); put(4 + squash, 17, "s"); put(5 + squash, 18, "s");
    ell(11.5, 13, 1, 2.4, "K");
    const px = hit ? 4 : 2;
    part(() => {
      rect(px, 12, 3, 4, "l");
      put(px + 3, 12, "M");
      line(px, 16, px + 1, 19, "C");
      line(px + 1, 16, px + 2, 19, "B");
    });
    if (hit) {
      dot(8, 11, "W"); dot(9, 13, "W"); dot(8, 17, "W"); dot(1, 9, "d"); dot(1, 17, "d");
    }
    if (fly >= 0 && fly <= 0.85) {
      const x = 13 + fly * 5, ry = 2.5 + fly * 3, rx = 1 + fly;
      part(() => {
        for (let k = 0; k < 14; k++) {
          const an = k / 14 * TAU;
          put(x + Math.cos(an) * rx, 13 - fly * 4 + Math.sin(an) * ry, an > 1.5 && an < 4.5 ? "4" : "W");
        }
      });
    }
    if (f >= 28 && f < 42) {
      const k = (f - 28) / 14;
      for (let i = 0; i < 3; i++) dot(15 + i * 2.5 - k * 2, 5 - k * 2 + (i % 2), k < 0.5 ? "W" : "4");
    }
    if (f >= 27 && f < 34) spark(18, 4, 2, "p");
    if (f < 4 || f > 34) {
      const k = (f % 12) / 12;
      dot(13 + k * 2, 11 - k * 2, "W");
      dot(14 + k * 2, 11 - k * 2, "4");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return air_cannon_box_8bit;
},
function(){
const crochet_shawl_8bit = (() => {
  // かぎ編みの三角ショール　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#bcc4d6", "9": "#ffc2d4", K: "#251728", W: "#ffffff", n: "#b87a18", p: "#ffd84a", q: "#fff3a0", P: "#33205a",
    Q: "#563a8c", R: "#8860bc", X: "#bc96e4"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const sway = i => Math.round(Math.sin(ph * 2 - i * 0.9));
    const knots = [[3, 6], [5, 10], [8, 13], [11, 16], [14, 13], [17, 10], [19, 6]];
    knots.forEach((q, i) => {
      const s = sway(i);
      part(() => {
        put(q[0], q[1] + 1, "Q");
        put(q[0] + s, q[1] + 2, "X");
        put(q[0] + s, q[1] + 3, "R");
        put(q[0] + s, q[1] + 4, i % 2 ? "X" : "R");
      });
    });
    part(() => {
      poly([[2, 4], [7, 5], [11, 6], [15, 5], [21, 4], [11.5, 17.5]], (x, y) => {
        const d = Math.abs(x - 11) / 10 + (y - 4) / 13;
        return d > 0.85 ? "Q" : x < 8 ? "X" : "R";
      });
    });
    const flowers = [[5, 6], [17, 6], [8, 9], [14, 9], [11, 12]];
    flowers.forEach(q => {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(q[0] + d[0], q[1] + d[1], "9");
      put(q[0], q[1], "P");
    });
    for (const q of [[11, 9], [7, 7], [15, 7], [9, 12], [13, 12], [11, 15]]) put(q[0], q[1], "X");
    part(() => {
      for (let x = 6; x <= 16; x++) {
        const u = (x - 11) / 5;
        rect(x, 3 + Math.round((1 - u * u) * 3), 1, 2, x % 2 ? "X" : "R");
      }
    });
    part(() => {
      line(8, 8, 14, 6, "4");
      ell(11, 7, 1.4, 1.4, "p");
    });
    put(10, 6, "W");
    put(12, 8, "n");
    const t = f % 24;
    if (t < 9) spark(11, 7, t < 3 || t > 5 ? 1 : 3, "q");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return crochet_shawl_8bit;
},
function(){
const patient_lift_8bit = (() => {
  // 介護用の移乗リフト　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", "8": "#f48aac", "9": "#ffc2d4", K: "#251728",
    n: "#b87a18", H: "#1f6b3c", J: "#6cc450", L: "#b4ea6c", T: "#125a60", U: "#1f9490", V: "#5cd0bc", B: "#2b4a9c",
    C: "#3b7ad6", E: "#b4e2ff", x: "#fff6dc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const up = 0.5 - 0.5 * Math.cos(ph);
    const ex = 15, ey = 8 - up * 5;
    part(() => {
      rect(3, 18, 18, 1, "4");
      rect(3, 19, 18, 1, "3");
    });
    for (const x of [3, 11, 19]) {
      part(() => ell(x + 0.5, 20, 1, 0.8, "1"));
    }
    part(() => {
      rect(4, 7, 3, 11, "4");
      rect(4, 7, 1, 11, "5");
      rect(6, 7, 1, 11, "3");
      rect(4, 14, 3, 4, "C");
    });
    rect(2, 5, 3, 1, "1");
    part(() => line(6, 14, 10, (7 + ey) / 2 + 2, "3"));
    part(() => {
      line(6, 7, ex, ey, "C");
      line(6, 8, ex, ey + 1, "B");
    });
    put(6, 7, "E");
    const sw = Math.round(Math.sin(ph * 2) * 0.8);
    const hx = ex + sw, hy = Math.round(ey) + 3;
    line(ex, ey + 1, hx, hy, "2");
    part(() => rect(hx - 4, hy, 9, 1, "4"));
    const sy = hy + 6;
    line(hx - 4, hy + 1, hx - 4, sy - 2, "n");
    line(hx + 4, hy + 1, hx + 4, sy - 2, "n");
    part(() => {
      poly([[hx - 5, sy - 2], [hx + 6, sy - 2], [hx + 3, sy + 2.5], [hx - 2, sy + 2.5]], (x) => x < hx - 1 ? "V" : x > hx + 2 ? "T" : "U");
    });
    const fl = Math.round(Math.sin(ph * 4) * 0.6);
    part(() => ell(hx, sy - 2 - fl, 2.8, 1.4, "8"));
    put(hx - 1, sy - 3 - fl, "9"); put(hx, sy - 3 - fl, "x");
    put(5, 15, f % 12 < 7 ? "L" : "H");
    const rising = f < 24;
    const ay = 10 + (f % 8 < 4 ? 0 : rising ? -1 : 1);
    const dir = rising ? 1 : -1;
    dot(2, ay, "J");
    dot(1, ay + dir, "J"); dot(2, ay + dir, "J");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return patient_lift_8bit;
},
function(){
const velvet_worm_8bit = (() => {
  // ビロードのカギムシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#bcc4d6", "8": "#f48aac", K: "#251728", W: "#ffffff", I: "#329a48", J: "#6cc450", C: "#3b7ad6", P: "#33205a",
    Q: "#563a8c", R: "#8860bc", X: "#bc96e4"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    rect(2, 20, 19, 1, "I");
    rect(3, 20, 5, 1, "J"); rect(12, 20, 6, 1, "J");
    const wave = x => Math.round(Math.sin(x * 0.55 - ph * 2) * 0.8);
    const top = x => (x < 4 ? 12 : x < 11 ? 10 : x < 13 ? 9 : 9) + wave(x);
    part(() => {
      for (let x = 2; x <= 14; x++) {
        const t = top(x), b = x < 3 ? 14 : 15;
        for (let y = t; y <= b; y++) put(x, y, y <= t + 1 ? "X" : y >= b - 1 ? "Q" : "R");
      }
    });
    for (let x = 4; x <= 12; x += 3) {
      put(x, top(x) + 2, "C");
      put(x + 1, top(x + 1) + 1, "R");
    }
    [3, 6, 9, 12].forEach((x, i) => {
      const s = Math.sin(ph * 4 - i * 1.6);
      const dx = Math.round(s * 0.8), lift = s > 0.5 ? 1 : 0;
      rect(x, 16, 2, 1, "R");
      rect(x + dx, 17, 2, 3 - lift, "Q");
      put(x + dx, 19 - lift, "X");
    });
    const hy = 10 + wave(14);
    const w = Math.round(Math.sin(ph * 3));
    part(() => {
      line(13, hy - 3, 11 + w, hy - 6, "R");
      put(10 + w, hy - 7, "X"); put(11 + w, hy - 7, "X");
    });
    part(() => ell(15, hy, 3.6, 3.4, "R"));
    rect(13, hy - 3, 3, 1, "X");
    part(() => {
      line(17, hy - 3, 18 + w, hy - 6, "R");
      put(18 + w, hy - 7, "X"); put(19 + w, hy - 7, "X");
    });
    rect(16, hy - 1, 2, 2, "K");
    put(16, hy - 1, "W");
    put(14, hy + 1, "8"); put(15, hy + 1, "8");
    put(18, hy + 1, "P");
    const t = f % 24;
    if (t >= 4 && t < 18) {
      const len = Math.min(1, (t - 3) / 6);
      const fade = t > 13 ? (t - 13) / 5 : 0;
      for (let k = 0; k < 2; k++) {
        for (let i = Math.floor(fade * 8); i <= len * 8; i++) {
          const u = i / 8;
          dot(19 + u * 2, hy + 2 + u * (k ? 6 : 3) + Math.sin(u * 7 + k * 3) * 0.8, i % 2 ? "4" : "W");
        }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return velvet_worm_8bit;
}
]);
