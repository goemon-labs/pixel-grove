window.pixelBatch("5981-8bit",[
function(){
const circus_interior_8bit = (() => {
  // サーカス天幕の内部　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#8c94ac", K: "#251728", W: "#ffffff", a: "#7a0e22", c: "#d92a35", n: "#b87a18", o: "#eeb02c", p: "#ffd84a",
    q: "#fff3a0", J: "#6cc450", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff", P: "#33205a", s: "#7a4224", v: "#d8b072",
    w: "#f2dcaa", x: "#fff6dc", l: "#f8c49a"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function get(x, y) { return g[Math.round(y) * S + Math.round(x)]; }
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
    poly([[11, 2], [14, 3], [21, 8], [21, 17], [2, 17], [2, 8], [8, 3]], (x, y) => {
      const stripe = Math.floor(Math.atan2(y + 1, x - 11) * 6.4 + 40) % 2;
      return stripe ? (y > 11 ? "a" : "c") : (y > 11 ? "v" : "x");
    });
    for (let x = 2; x <= 20; x++) {
      put(x, 10, "o");
      put(x, 11, x % 3 === 0 ? "n" : "p");
    }
    rect(2, 14, 19, 3, "P");
    for (let i = 0; i < 6; i++) {
      const x = 3 + i * 3, hop = (i + Math.floor(f / 6)) % 4 === 0 ? 1 : 0;
      put(x, 14 - hop, "l");
      put(x, 15 - hop, ["C", "p", "J"][i % 3]);
    }
    part(() => {
      ell(11, 18.5, 8.5, 2, "c");
      ell(11, 18, 6.5, 1, "w");
    });
    put(5 + Math.floor(f / 4) % 2, 20, "q");
    put(15 + Math.floor(f / 4) % 2, 20, "q");
    const s = Math.sin(ph) * 4;
    const beam = (sx, tx, c) => {
      poly([[sx, 5], [sx + 1, 5], [tx + 2.5, 18], [tx - 2.5, 18]], (x, y) => (x + y) % 2 === 0 ? c : get(x, y));
      rect(sx - 1, 4, 3, 2, "3");
      put(sx, 5, "q");
    };
    beam(4, 11 - s, "q");
    beam(18, 11 + s, "E");
    const bx = 11 + Math.round(Math.sin(ph) * 3), by = 8;
    line(10, 3, bx - 2, by, "K");
    line(12, 3, bx + 2, by, "K");
    rect(bx - 2, by, 5, 1, "p");
    part(() => {
      rect(bx - 1, by + 1, 3, 2, "l");
      rect(bx - 1, by + 3, 3, 3, "C");
      put(bx - 1, by + 6, "D"); put(bx + 1, by + 6, "D");
    });
    put(bx - 1, by + 1, "s"); put(bx, by + 1, "s"); put(bx + 1, by + 1, "s");
    if (f % 16 < 6) spark(6, 7, 1, "q");
    if ((f + 8) % 16 < 6) spark(17, 8, 1, "q");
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
return circus_interior_8bit;
},
function(){
const color_switch_blocks_8bit = (() => {
  // 赤青の切替足場　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5e6480", "3": "#8c94ac", K: "#251728", W: "#ffffff", a: "#7a0e22", b: "#b01228", c: "#d92a35", d: "#f2524a",
    n: "#b87a18", p: "#ffd84a", A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff"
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
    const redOn = f < 24;
    const t = f % 24;
    const press = t < 3 ? 2 : t < 6 ? 1 : 0;
    const block = (x, ramp, on) => {
      const y = 6 - (on && t < 6 ? 1 : 0);
      if (on) {
        part(() => {
          poly([[x, y + 3], [x + 2, y], [x + 9, y], [x + 7, y + 3]], ramp[3]);
          poly([[x + 6, y + 3], [x + 9, y], [x + 9, y + 7], [x + 6, y + 11]], ramp[0]);
          rect(x, y + 3, 7, 8, ramp[1]);
        });
        rect(x, y + 3, 7, 1, ramp[3]);
        rect(x, y + 3, 1, 8, ramp[2]);
        rect(x + 2, y + 5, 3, 4, ramp[2]);
        put(x + 2, y + 5, "W");
        put(x + 1, y + 4, "W");
        if (t < 10) spark(x + 3, y + 2, t < 5 ? 2 : 1, ramp[4]);
      } else {
        const march = Math.floor(f / 3);
        const edge = (x0, y0, x1, y1) => {
          const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let i = 0; i <= n; i++) {
            const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
            if ((px + py + march) % 3 < 2) dot(px, py, ramp[2]);
          }
        };
        edge(x, y + 3, x + 6, y + 3);
        edge(x, y + 3, x, y + 10);
        edge(x + 6, y + 3, x + 6, y + 10);
        edge(x, y + 10, x + 6, y + 10);
        edge(x, y + 3, x + 2, y);
        edge(x + 2, y, x + 8, y);
        edge(x + 8, y, x + 6, y + 3);
        edge(x + 8, y, x + 8, y + 7);
        edge(x + 8, y + 7, x + 6, y + 10);
      }
    };
    block(2, "abcdd", redOn);
    block(12, "ABCDE", !redOn);
    part(() => {
      rect(9, 18, 5, 2, "3");
      rect(7, 20, 9, 1, "2");
    });
    part(() => {
      ell(11, 16 + press, 3.5, 2, "p");
      rect(8, 17 + press, 7, 1, "n");
    });
    put(9, 15 + press, "W");
    rect(11, 16 + press, 2, 1, redOn ? "d" : "C");
    if (t < 8) {
      for (const s of [-1, 1]) {
        dot(11 + s * 6, 17, "p");
        dot(11 + s * 7, 16, "p");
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
return color_switch_blocks_8bit;
},
function(){
const wind_spinner_8bit = (() => {
  // 庭の回るきらめき飾り　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", b: "#b01228", d: "#f2524a", f: "#b94722", g: "#f0862a", h: "#ffb24a", n: "#b87a18",
    o: "#eeb02c", p: "#ffd84a", q: "#fff3a0", I: "#329a48", L: "#b4ea6c", C: "#3b7ad6", E: "#b4e2ff", R: "#8860bc",
    X: "#bc96e4", t: "#a86a36"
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
      rect(10, 11, 2, 9, "o");
      rect(11, 11, 1, 9, "n");
      rect(7, 20, 9, 1, "t");
    });
    const layer = (n, r, rot, curl, hi, lo) => {
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + rot;
        for (let u = 0.3; u <= 1.001; u += 0.07) {
          const b = a + curl * u * u;
          const x = Math.round(11 + Math.cos(b) * r * u), y = Math.round(10 + Math.sin(b) * r * u);
          put(x, y, u > 0.75 ? hi : lo);
          if (u < 0.8) put(x + (Math.sin(b) > 0 ? -1 : 1), y, "f");
        }
      }
    };
    part(() => layer(6, 8.5, f / 48 * TAU / 6 * 2, 1.1, "h", "g"));
    part(() => layer(6, 4.6, -f / 48 * TAU / 6 * 2 + 0.5, -1.0, "p", "o"));
    const hue = [["b", "d"], ["g", "h"], ["o", "q"], ["I", "L"], ["C", "E"], ["R", "X"]];
    const c = hue[Math.floor(f / 8) % 6];
    part(() => {
      ell(11, 10, 2.2, 2.2, c[0]);
      rect(10, 9, 2, 2, c[1]);
    });
    put(10, 9, "W");
    const tips = [[4, 3], [19, 6], [18, 17], [3, 15]];
    const i = Math.floor(f / 12);
    if (f % 12 < 8) spark(tips[i][0], tips[i][1], f % 12 < 4 ? 1 : 2, "q");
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
return wind_spinner_8bit;
},
function(){
const cabasa_8bit = (() => {
  // 玉鎖のカバサ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "3": "#8c94ac", "4": "#bcc4d6", K: "#251728", W: "#ffffff", p: "#ffd84a", C: "#3b7ad6", D: "#67b0f2",
    s: "#7a4224", t: "#a86a36", u: "#d09a58"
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
    const tw = Math.sin(ph * 2);
    const off = Math.round(tw * 2);
    part(() => {
      rect(9, 15, 4, 5, "t");
      rect(9, 15, 1, 5, "u");
      rect(12, 15, 1, 5, "s");
      rect(8, 19, 6, 2, "t");
      rect(8, 20, 6, 1, "s");
    });
    for (let y = 6; y <= 13; y++) {
      for (let x = 4; x <= 18; x++) {
        const row = (y - 6) >> 1;
        const u = ((x - off + row) % 3 + 3) % 3, v = (y - 6) % 2;
        let c = u === 2 ? "1" : u === 0 && v === 0 ? "W" : v === 0 ? "4" : "3";
        if (x > 15 && c === "W") c = "4";
        put(x, y, c);
      }
    }
    part(() => {
      rect(3, 4, 17, 2, "t");
      rect(3, 4, 17, 1, "u");
      rect(9, 2, 4, 2, "u");
    });
    part(() => {
      rect(3, 14, 17, 1, "u");
      rect(5, 15, 13, 1, "s");
    });
    if ((f % 12) < 6) spark(6 + Math.floor(f / 12) * 3, 8, 1, "W");
    const s = tw > 0 ? 1 : -1;
    if (Math.abs(tw) > 0.4) {
      const x = 11 + s * 10;
      dot(x, 7, "C"); dot(x, 8, "C"); dot(x - s, 16, "C"); dot(x, 17, "C"); dot(x, 12, "D"); dot(x, 11, "D");
    }
    if (f % 24 < 8) spark(17, 18, 1, "p");
    if ((f + 12) % 24 < 8) spark(4, 18, 1, "p");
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
return cabasa_8bit;
},
function(){
const electric_meat_grinder_8bit = (() => {
  // 電動ミートミンサー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", "9": "#ffc2d4", K: "#251728", W: "#ffffff",
    b: "#b01228", c: "#d92a35", d: "#f2524a", t: "#a86a36", u: "#d09a58"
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
    const push = Math.round(1 + Math.sin(ph * 2));
    part(() => {
      rect(7, 3 + push, 2, 5, "t");
      rect(5, 2 + push, 6, 1, "u");
    });
    part(() => {
      ell(6, 7, 1.6, 1.2, "c");
      ell(10, 7, 1.6, 1.2, "d");
    });
    part(() => {
      rect(3, 8, 11, 1, "5");
      rect(4, 9, 9, 1, "4");
      rect(6, 10, 5, 2, "3");
    });
    part(() => {
      rect(3, 15, 9, 6, "4");
      rect(3, 15, 2, 6, "5");
      rect(10, 15, 2, 6, "3");
    });
    put(7, 17, "d"); put(8, 17, "c"); put(7, 18, "c"); put(8, 18, "b");
    part(() => {
      rect(4, 11, 10, 1, "5");
      rect(4, 12, 10, 2, "4");
      rect(4, 14, 10, 1, "2");
    });
    part(() => ell(14, 12.5, 1.2, 3, "3"));
    put(14, 11, "1"); put(14, 13, "1"); put(13, 12, "1");
    [11, 13].forEach((y, i) => {
      const len = 2 + ((f + i * 8) % 16) / 16 * 3;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        put(16 + len * u, y + u * u * len * 0.9, (k + i + Math.floor(f / 3)) % 3 ? "d" : "9");
      }
    });
    const drop = (f % 16) / 16;
    put(19, 15 + drop * 3, "c");
    part(() => {
      ell(17, 19.5, 3.4, 1, "W");
    });
    part(() => {
      ell(17, 18.5, 2.4, 1.2, "c");
      put(16, 18, "d"); put(18, 19, "b"); put(17, 17, "d");
      put(18, 18, "9");
    });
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
return electric_meat_grinder_8bit;
},
function(){
const rocket_pencil_8bit = (() => {
  // ロケット鉛筆　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "9": "#ffc2d4", K: "#251728", W: "#ffffff", d: "#f2524a", n: "#b87a18", o: "#eeb02c", p: "#ffd84a",
    C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff", u: "#d09a58", v: "#d8b072"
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
    const piece = (x, y) => {
      part(() => {
        put(x, y, "1");
        rect(x - 1, y + 1, 3, 1, "v");
        rect(x - 2, y + 2, 5, 1, "u");
        rect(x - 2, y + 3, 5, 1, "d");
        put(x - 2, y + 3, "9");
      });
    };
    const push = f < 34 ? 0 : Math.min(4, (f - 33) * 0.7);
    rect(7, 6, 9, 12, "E");
    rect(7, 6, 1, 12, "D");
    rect(15, 6, 1, 12, "D");
    for (let k = 3; k >= 1; k--) piece(11, 2 + k * 4 - push);
    line(9, 7, 9, 16, "W");
    part(() => {
      rect(7, 6, 9, 1, "p");
      put(14, 6, "n"); put(15, 6, "n");
    });
    if (f < 8) piece(11, 2);
    else if (f < 14) {
      piece(11 + (f - 8), 2);
    } else if (f < 28) {
      const u = (f - 14) / 14;
      piece(17 + Math.sin(u * Math.PI) - u * u * 1, 2 + u * 15);
    } else if (f < 34) {
      piece(16 - (f - 28), 17);
    }
    if (f >= 34) piece(11, 6 - push);
    part(() => {
      rect(7, 18, 9, 2, "o");
      rect(7, 18, 2, 2, "p");
      rect(14, 18, 2, 2, "n");
      rect(8, 20, 7, 1, "n");
    });
    if (f >= 40) spark(11, 2, f < 44 ? 2 : 1, "p");
    if (f >= 8 && f < 14) { dot(6, 3, "C"); dot(5, 2, "C"); }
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
return rocket_pencil_8bit;
},
function(){
const boarding_bridge_8bit = (() => {
  // 空港の搭乗橋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", n: "#b87a18",
    o: "#eeb02c", p: "#ffd84a", J: "#6cc450", L: "#b4ea6c", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff"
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
    const ext = Math.round(1.5 - 1.5 * Math.cos(ph));
    const docked = ext >= 2;
    poly([[18, 2], [21, 2], [21, 21], [18, 21], [16.5, 15], [16.5, 6]], (x, y) => x < 18 ? "W" : x < 20 ? "5" : "4");
    rect(18, 3, 2, 2, "C");
    rect(18, 9, 2, 5, "3");
    put(18, 10, "D");
    rect(18, 16, 3, 1, "C");
    put(19, 19, "C");
    const lx = 7 + ext;
    part(() => {
      rect(lx - 1, 14, 1, 5, "4");
      rect(lx + 2, 14, 1, 5, "3");
      rect(lx - 2, 18, 6, 1, "o");
    });
    for (const wx of [lx - 2, lx + 3]) {
      part(() => ell(wx, 19.5, 1.2, 1.2, "1"));
      put(wx, 19.5, "4");
    }
    part(() => {
      rect(2, 8, 11 + ext, 7, "4");
      rect(2, 8, 11 + ext, 1, "5");
      rect(2, 14, 11 + ext, 1, "2");
    });
    for (let i = 0; i < 3; i++) {
      rect(3 + i * 3 + ext, 10, 2, 2, "C");
      put(3 + i * 3 + ext, 10, "E");
    }
    rect(2, 13, 11 + ext, 1, "B");
    for (let x = 13 + ext; x <= 17; x++) {
      const odd = (x - ext) % 2;
      rect(x, 7 + odd, 1, 9 - odd * 2, odd ? "3" : "1");
    }
    rect(12 + ext, 6, 2, 2, "2");
    rect(12 + ext, 4, 2, 2, docked ? "J" : "n");
    if (docked && f % 8 < 5) spark(12 + ext, 4, 2, "L");
    for (let i = 0; i < 3; i++) put(3 + i * 3, 8, (i + Math.floor(f / 4)) % 3 === 0 ? "p" : "n");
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
return boarding_bridge_8bit;
},
function(){
const gremlin_8bit = (() => {
  // 機械を壊すグレムリン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#bcc4d6", "7": "#d85484", K: "#251728", W: "#ffffff", a: "#7a0e22", c: "#d92a35", d: "#f2524a", g: "#f0862a",
    o: "#eeb02c", p: "#ffd84a", G: "#153f2e", I: "#329a48", J: "#6cc450", s: "#7a4224", t: "#a86a36", x: "#fff6dc"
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
    const bob = Math.round((Math.sin(ph * 2) + 1) / 2);
    const pull = Math.round(1 + Math.sin(ph));
    const flap = Math.round(Math.sin(ph * 2));
    part(() => {
      poly([[8, 7 + bob], [2, 2.5 + flap], [3, 9 + flap], [8, 12 + bob]], "I");
      poly([[14, 7 + bob], [21, 2.5 + flap], [20, 9 + flap], [14, 12 + bob]], "I");
    });
    line(4, 5 + flap, 6, 9 + bob, "7");
    line(18, 5 + flap, 16, 9 + bob, "7");
    part(() => {
      rect(8, 14, 7, 5, "I");
      rect(9, 15, 5, 4, "s");
      rect(10, 16, 3, 2, "t");
      rect(6, 19, 4, 2, "J");
      rect(13, 19, 4, 2, "J");
    });
    part(() => {
      ell(11, 9 + bob, 5.2, 4.8, "J");
      rect(10, 3 + bob, 3, 2, "I");
      put(11, 2 + bob, "I");
    });
    for (const ex of [8, 13]) {
      if (f % 24 > 21) rect(ex, 8 + bob, 2, 1, "G");
      else {
        rect(ex, 7 + bob, 2, 2, "p");
        put(ex + (ex < 11 ? 1 : 0), 8 + bob, "K");
      }
    }
    put(7, 6 + bob, "G"); put(8, 6 + bob, "G"); put(14, 6 + bob, "G"); put(15, 6 + bob, "G");
    put(9, 6 + bob, "G"); put(13, 6 + bob, "G");
    rect(8, 11 + bob, 7, 2, "a");
    for (let x = 8; x <= 14; x += 2) put(x, 11 + bob, "x");
    for (let x = 9; x <= 13; x += 2) put(x, 12 + bob, "x");
    part(() => {
      line(3, 10 + bob, 4, 13 + bob, "4");
      line(4, 14 + bob, 5, 16 + bob, "c");
      line(3, 14 + bob, 4, 16 + bob, "d");
      rect(5, 15, 3, 2, "J");
    });
    const gx = 17 + pull, gy = 15 - pull;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU + ph;
        put(gx + Math.cos(a) * 2.4, gy + Math.sin(a) * 2.4, "o");
      }
      ell(gx, gy, 1.4, 1.4, "p");
      put(gx, gy, "s");
    });
    part(() => rect(14, 15, 3, 2, "J"));
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 3) % 12) / 12;
      const a = -0.2 + k * 0.7;
      dot(17 + Math.cos(a) * (2 + t * 3), 17 + Math.sin(a) * (1 + t * 3), t < 0.3 ? "W" : t < 0.65 ? "p" : "g");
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
return gremlin_8bit;
},
function(){
const cartographer_8bit = (() => {
  // 地図を描く製図師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "4": "#bcc4d6", K: "#251728", W: "#ffffff", a: "#7a0e22", c: "#d92a35", d: "#f2524a",
    o: "#eeb02c", p: "#ffd84a", q: "#fff3a0", A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", s: "#7a4224", t: "#a86a36",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc", j: "#b06a4a", l: "#f8c49a"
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
    const bob = f % 24 < 12 ? 0 : 1;
    part(() => {
      poly([[7, 11 + bob], [15, 11 + bob], [17, 17], [5, 17]], (x) => x < 8 ? "C" : x > 14 ? "A" : "B");
    });
    rect(10, 11 + bob, 3, 2, "x");
    put(11, 13 + bob, "p"); put(11, 15, "p");
    part(() => {
      ell(11, 8 + bob, 4.2, 3.4, "l");
      rect(6, 6 + bob, 2, 5, "s");
      rect(15, 6 + bob, 2, 5, "s");
      rect(7, 4 + bob, 9, 2, "t");
    });
    part(() => {
      rect(8, 2 + bob, 7, 2, "c");
      rect(7, 4 + bob, 9, 1, "a");
    });
    line(15, 3 + bob, 18, 2, "W");
    put(19, 2, "4");
    for (const ex of [9, 13]) {
      for (const q of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(ex + q[0], 8 + bob + q[1], "2");
      put(ex, 8 + bob, f % 48 < 45 ? "K" : "j");
    }
    put(11, 8 + bob, "2");
    put(11, 10 + bob, "a"); put(12, 10 + bob, "a");
    part(() => {
      poly([[4, 15], [19, 15], [21, 19.5], [2, 19.5]], (x, y) => y < 16 ? "x" : "w");
      rect(2, 20, 19, 1, "t");
    });
    const coast = [[5, 18], [6, 17], [7, 18], [8, 17], [9, 18], [10, 19], [11, 18], [12, 18], [13, 17], [14, 18]];
    const i = Math.min(coast.length - 1, Math.floor(f / 40 * (coast.length - 1)));
    coast.forEach((q, n) => put(q[0], q[1], n <= i ? "B" : "v"));
    put(15, 16, "d");
    let px = coast[i][0], py = coast[i][1];
    if (f > 40) px = 14 - (f - 40) / 8 * 9;
    part(() => {
      line(6, 13 + bob, px - 1, py - 3, "C");
      rect(px - 1, py - 3, 2, 2, "l");
    });
    put(px, py - 1, "1");
    line(px - 2, py - 4, px - 4, py - 7, "W");
    put(px - 3, py - 6, "4");
    const spread = Math.round(1.5 + Math.sin(ph * 2) * 0.8);
    part(() => {
      line(17, 13, 17 - spread, 18, "o");
      line(17, 13, 17 + spread, 18, "o");
      rect(16, 12, 3, 2, "p");
    });
    part(() => {
      line(15, 13 + bob, 16, 13, "B");
      rect(16, 11, 2, 2, "l");
    });
    if (f % 16 < 6) spark(18, 11, 1, "q");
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
return cartographer_8bit;
},
function(){
const puffed_cheeks_8bit = (() => {
  // ぷくっと膨れた頬　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "8": "#f48aac", "9": "#ffc2d4", K: "#251728", W: "#ffffff", a: "#7a0e22", d: "#f2524a", p: "#ffd84a", B: "#2b4a9c",
    C: "#3b7ad6", D: "#67b0f2", r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58", k: "#e0986c", l: "#f8c49a",
    M: "#ffe0bc"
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
    let puff = 1;
    let finger = 24;
    if (f >= 10 && f < 18) finger = 24 - (f - 9) * 0.8;
    else if (f >= 18 && f < 30) finger = 18;
    else if (f >= 30 && f < 36) finger = 18 + (f - 29);
    const leak = f >= 18 && f < 32;
    if (leak) puff = 1 - (f - 17) * 0.07;
    else if (f >= 32) puff = (f - 31) / 16;
    else puff = f % 12 < 6 ? 1 : 0.85;
    puff = Math.max(0, Math.min(1, puff));
    const cr = 1.6 + 1.8 * puff;
    part(() => {
      rect(9, 17, 5, 2, "k");
      poly([[4, 21], [7, 18], [16, 18], [19, 21]], (x) => x < 7 ? "D" : x > 15 ? "B" : "C");
      rect(10, 18, 3, 1, "W");
    });
    part(() => {
      ell(11, 10, 6.6, 7, "l");
      ell(7, 13, cr, cr * 0.85, "l");
      ell(15, 13, cr, cr * 0.85, "l");
    });
    for (let y = 2; y <= 12; y++) {
      for (let x = 3; x <= 19; x++) {
        const dx = (x - 11) / 7.4, dy = (y - 9) / 7;
        if (dx * dx + dy * dy > 1) continue;
        if (y > 6 + Math.abs(((x + 1) % 5) - 2) * 0.7 && Math.abs(x - 11) < 6) continue;
        put(x, y, y < 4 && x < 11 ? "u" : x > 14 ? "s" : "t");
      }
    }
    for (const cx of [6, 16]) {
      ell(cx, 13, cr * 0.6, cr * 0.4, "8");
      put(cx - 1, 12, "9");
    }
    for (const ex of [8, 13]) {
      rect(ex, 9, 2, 1, "K");
      put(ex + (ex < 11 ? 1 : 0), 10, "K");
    }
    put(7, 7, "r"); put(8, 8, "r"); put(9, 8, "r");
    put(15, 7, "r"); put(14, 8, "r"); put(13, 8, "r");
    if (leak) {
      rect(10, 13, 3, 3, "a");
      put(11, 14, "d");
    } else {
      put(11, 13, "a");
      put(10, 14, "a"); put(12, 14, "a");
    }
    if (leak) {
      for (let k = 0; k < 3; k++) {
        const u = ((f - 18 + k * 3) % 9) / 9;
        const x = 9 - u * 6, y = 16 + u * 2.5 + (k - 1);
        part(() => ell(x, y, 0.6 + u, 0.5 + u * 0.8, "W"));
      }
    }
    if (finger < 22) {
      part(() => {
        rect(finger, 12, 21 - finger, 2, "M");
        rect(19, 12, 2, 5, "k");
      });
      if (f >= 18 && f < 24) spark(19, 9, 1, "p");
    }
    if (f < 14 || f > 40) {
      const s = f % 8 < 4 ? 0 : 1;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = 19 + d[0] * s, y = 3 + d[1] * s;
        dot(x + d[0], y + d[1], "d");
        dot(x + d[0] * 2, y + d[1], "d");
        dot(x + d[0], y + d[1] * 2, "d");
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
return puffed_cheeks_8bit;
}
]);
