window.pixelBatch("4191-8bit",[
function(){
const morin_khuur_8bit = (() => {
  // 馬頭琴　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const sx = x + 0.013, sy = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, t) {
    rect(10, 7, 3, 6, (x) => (x === 10 ? "#d8925a" : x === 11 ? "#a85e30" : "#7a3e22"));
    // 白い馬の頭
    const head = [
      "....w.w.",
      "...wwwws",
      "..wwwwwss",
      ".wwKwwwss",
      "wwwwwwwss",
      "pww..wwws",
      ".....wwws"
    ];
    const pal = { w: "#ffffff", s: "#a898bc", K: K, p: "#e89aa8" };
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(6 + i, 2 + j, pal[row[i]]);
    });
    rect(7, 10, 3, 1, "#c47a38"); rect(13, 11, 3, 1, "#c47a38");
    poly([[7, 13], [16, 13], [19, 21], [4, 21]], (x, y) => {
      if (y === 13) return "#ffcb3d";
      if (y === 20) return "#b47814";
      const l = 7 - (y - 13) * 0.375, r = 16 + (y - 13) * 0.375;
      if (x < l + 1) return "#ffcb3d";
      if (x > r - 1) return "#b47814";
      return x < 9 ? "#7cd894" : x < 13 ? "#30a066" : "#1e7450";
    });
    put(7, 16, K); put(7, 17, K); put(15, 16, K); put(15, 17, K);
    for (const sx of [10, 12]) {
      for (let y = 9; y <= 19; y++) {
        const v = Math.round(Math.sin((y - 9) / 10 * Math.PI) * Math.sin(t * 8 + (sx === 10 ? 0 : 2)) * 0.8);
        put(sx + v, y, sx === 10 ? "#ffffff" : "#fff0c8");
      }
    }
    rect(9, 19, 5, 1, "#f4eef4");
    const bx = Math.round(2 * Math.sin(t * 2));
    line(5 + bx, 18, 17 + bx, 15, "#d8925a");
    rect(4 + bx, 17, 2, 3, "#5a2c18");
    const note = (x, y, c) => { dot(x, y, c); dot(x - 1, y, c); dot(x, y - 1, c); dot(x, y - 2, c); dot(x + 1, y - 2, c); };
    note(4, 11 - Math.floor((f % 24) / 4), "#2e82e0");
    note(19, 9 - Math.floor(((f + 12) % 24) / 4), "#e8488c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return morin_khuur_8bit;
},
function(){
const wind_chime_bars_8bit = (() => {
  // ウインドチャイム　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    line(5, 5, 11, 2, "#8a6a4a");
    line(17, 5, 11, 2, "#8a6a4a");
    put(11, 2, "#ffcb3d");
    for (let i = 0; i < 8; i++) {
      const x = 4 + i * 2, len = Math.round(11 - i * 0.8);
      const d = ((f - i * 3) % N + N) % N;
      const sw = d < 16 ? Math.round(Math.sin(d * 0.8) * (1 - d / 16) * 1.3) : 0;
      const flash = d < 6;
      for (let j = 0; j < len; j++) {
        const ox = j > len * 0.55 ? sw : 0;
        put(x + ox, 8 + j, flash && (j + d) % 5 < 2 ? "#ffffff" : j === 0 ? "#fff6b4" : i % 2 ? "#d8961e" : "#ffcf3c");
      }
      if (d < 6) spark(x + sw, 8 + len + 1, d < 3 ? 1 : 0, "#ffb81e");
    }
    rect(2, 5, 19, 3, (x, y) => (y === 5 ? "#e8b070" : y === 7 ? "#7a3e22" : "#c4783c"));
    for (let i = 0; i < 8; i++) put(4 + i * 2, 6, "#4a2418");
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % N) / N;
      dot(3 + p * 17, 20 - p * 4 + Math.sin(p * 12 + k) * 0.8, k % 2 ? "#ffb81e" : "#ffd85a");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return wind_chime_bars_8bit;
},
function(){
const boombox_8bit = (() => {
  // ラジカセ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f, t) {
    const beat = f % 8 < 3;
    line(17, 9, 20, 3, "#c8cee4");
    put(20, 3, "#e83440");
    rect(6, 7, 11, 1, "#6c6888");
    rect(6, 8, 1, 2, "#989ebc"); rect(16, 8, 1, 2, "#989ebc");
    rect(2, 10, 19, 10, (x, y) => {
      if ((x === 2 || x === 20) && (y === 10 || y === 19)) return null;
      return y === 10 ? "#f2f5ff" : y === 19 ? "#6a6e90" : x === 20 ? "#989ebc" : "#c8cee4";
    });
    rect(4, 20, 3, 1, "#3a3450"); rect(16, 20, 3, 1, "#3a3450");
    put(9, 10, "#e83440");
    for (let i = 1; i < 4; i++) put(9 + i * 1.5, 10, "#54587a");
    for (const cx of [6, 16]) {
      ell(cx, 15, 3.6, 3.6, "#3a3450");
      ell(cx, 15, beat ? 2.4 : 1.6, beat ? 2.4 : 1.6, "#7a70a0");
      put(cx, 15, "#ffffff");
    }
    rect(10, 12, 3, 4, "#f4e4c0");
    rect(10, 12, 3, 1, "#e8703c");
    const r = Math.floor(f / 3) % 2;
    put(10, 14 - r, "#3a3450"); put(12, 13 + r, "#3a3450");
    rect(10, 17, 3, 2, "#20283c");
    for (let i = 0; i < 3; i++) put(10 + i, 18 - (Math.sin(t * 6 + i * 2) > 0 ? 1 : 0), "#54e88a");
    const note = (x, y, c) => { rect(x - 1, y, 2, 2, c); rect(x, y - 3, 1, 3, c); put(x + 1, y - 2, c); };
    const b = p => Math.round(Math.abs(Math.sin(t * 3 + p)) * 1.4);
    note(4, 7 - b(0), "#ff76ac");
    note(11, 6 - b(1.6), "#4ab8e8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return boombox_8bit;
},
function(){
const pager_beeper_8bit = (() => {
  // ポケットベル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, t) {
    const buzz = f % 32 < 24;
    const dx = buzz ? [-1, 0, 1, 0][f % 4] : 0;
    rect(8 + dx, 4, 8, 3, (x, y) => (y === 4 ? "#e0e6fa" : "#8890b0"));
    rect(4 + dx, 6, 16, 13, (x, y) => {
      const u = x - dx;
      if ((u === 4 || u === 19) && (y === 6 || y === 18)) return null;
      return y === 18 || u === 19 ? "#14327c" : y === 6 || u === 4 ? "#78c0ff" : "#3684e0";
    });
    rect(6 + dx, 8, 12, 7, "#2c3050");
    const glow = buzz && f % 8 < 5;
    rect(7 + dx, 9, 10, 5, glow ? "#c4ff9c" : "#70b878");
    let last = 11;
    for (let x = 0; x < 10; x++) {
      const y = 11 + (buzz ? Math.round(Math.sin((x + f * 2) * 0.9) * 1.6) : 0);
      line(7 + dx + x, Math.abs(y - last) > 1 ? (y + last) / 2 : y, 7 + dx + x, y, "#1c4a34");
      last = y;
    }
    for (const x of [7, 12]) {
      const down = !buzz && f % 8 < 4 && x === 12;
      rect(x + dx, 16, 3, 2, (a, b) => (down ? "#989ebc" : b === 16 ? "#ffffff" : "#d0d6ea"));
    }
    put(17 + dx, 16, buzz && f % 4 < 2 ? "#ff5a4a" : "#8c1830");
    line(16 + dx, 20, 18 + dx, 20, "#c8cee4");
    if (buzz) {
      const o = Math.floor(f / 3) % 2;
      for (let y = 9; y <= 15; y++) {
        const w = (y + o) % 4 < 2 ? 0 : 1;
        dot(2 - w, y, "#f0a020");
        dot(20 + w, y, "#f0a020");
      }
      dot(5, 4, "#f0a020"); dot(4, 3, "#f0a020");
      dot(18, 4, "#f0a020"); dot(19, 3, "#f0a020");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return pager_beeper_8bit;
},
function(){
const roof_tiles_kawara_8bit = (() => {
  // 屋根瓦　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const ibushi = ["#2c3048", "#444a68", "#60698a", "#828cac", "#aab4d0", "#d8e0f4", "#ffffff"];
    const sweep = f / N * 36 - 6;
    const shade = (x, y, base) => {
      const d = Math.abs(x + y * 0.5 - sweep - 4);
      return ibushi[Math.max(0, Math.min(6, base + (d < 1 ? 2 : d < 2.5 ? 1 : 0)))];
    };
    const layer = (x0, y0, w) => {
      for (let x = x0; x < x0 + w; x++) {
        const k = (x - x0) % 5;
        const top = y0 + [1, 0, 0, 1, 2][k];
        for (let r = 0; r < 4; r++) put(x, top + r, r === 3 ? "#20223a" : shade(x, top + r, [4, 4, 3, 2, 1][k] - (r > 1 ? 1 : 0)));
      }
    };
    layer(6, 3, 15);
    layer(4, 8, 16);
    layer(6, 13, 15);
    rect(8, 18, 13, 3, (x, y) => shade(x, y, y === 18 ? 4 : y === 20 ? 1 : 2));
    ell(7.5, 15.5, 6, 6, K);
    ell(7.5, 15.5, 5, 5, (x, y) => {
      const d = Math.hypot(x - 7.5, y - 15.5);
      return shade(x, y, d > 3.8 ? (x + y < 23 ? 4 : 2) : d > 2.8 ? 1 : 3);
    });
    for (const q of [[7, 14], [8, 14], [9, 15], [9, 16], [8, 17], [7, 16], [6, 15], [6, 16]]) put(q[0], q[1], shade(q[0], q[1], 5));
    [[9, 4], [17, 9], [12, 14], [18, 18]].forEach((p) => {
      const d = Math.abs(p[0] + p[1] * 0.5 - sweep - 4);
      if (d < 3) spark(p[0], p[1], d < 1.5 ? 1 : 0, "#d8f4ff");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return roof_tiles_kawara_8bit;
},
function(){
const rock_salt_block_8bit = (() => {
  // 岩塩の塊　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const sx = x + 0.013, sy = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t);
    const salt = ["#b4546a", "#d8786c", "#f09c7c", "#ffbe98", "#ffdcbc", "#fff0dc"];
    const facet = (pts, base) => poly(pts, (x, y) => {
      const d = Math.hypot(x - 11, y - 12);
      let k = base;
      if (d < 1.6 + pulse * 1.8) k += 2;
      else if (d < 3 + pulse * 2.4 && (x + y) % 2 === 0) k += 1;
      return salt[Math.min(5, k)];
    });
    facet([[3, 7], [9, 8], [8.5, 18], [4, 16], [2, 11]], 2);
    facet([[9, 8], [16, 7], [17, 17], [8.5, 18]], 1);
    facet([[16, 7], [20.5, 10], [20, 15], [17, 17]], 0);
    facet([[3, 7], [7, 2], [12, 4], [9, 8]], 3);
    facet([[12, 4], [15, 2], [16, 7], [9, 8]], 4);
    facet([[15, 2], [20.5, 10], [16, 7]], 2);
    line(9, 8, 15, 7, "#fff0dc");
    line(9, 9, 9, 17, "#ffdcbc");
    line(9, 8, 12, 4, "#fff0dc");
    put(12, 12, "#ffdcbc"); put(13, 13, "#ffdcbc"); put(14, 13, "#ffdcbc");
    for (const c of [[3, 18, 4, 3], [15, 17, 5, 4], [9, 19, 3, 2]]) {
      rect(c[0] - 1, c[1] - 1, c[2] + 2, 1, K);
      rect(c[0], c[1], c[2], c[3], (x, y) => ((x === c[0] || x === c[0] + c[2] - 1) && y === c[1] ? K : y === c[1] ? salt[4] : x < c[0] + c[2] / 2 ? salt[2] : salt[1]));
    }
    [[7, 3], [15, 3], [3, 8], [18, 10]].forEach((p, i) => {
      const d = (f + i * 7) % 24;
      if (d < 9) spark(p[0], p[1], d < 3 || d > 5 ? 1 : 2, "#ffd28a");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return rock_salt_block_8bit;
},
function(){
const auto_battle_toggle_8bit = (() => {
  // オート戦闘ボタン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const gold = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const lift = f % 24 < 8 ? 6 : f % 24 < 16 ? 2 : 0;
    ell(11, 11, 9.6, 9.6, (x, y) => {
      const v = (11 - x) + (11 - y) + lift;
      return v > 9 ? gold[3] : v > -2 ? gold[2] : v > -10 ? gold[1] : gold[0];
    });
    ell(11, 11, 8.3, 8.3, (x, y) => (x + y < 18 ? "#2e78d8" : x + y < 27 ? "#2258b4" : "#1a3e8c"));
    const rot = f / N * TAU;
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI;
      for (let q = 0; q <= 1.7; q += 0.1) put(11 + Math.cos(a0 + q) * 6.8, 11 + Math.sin(a0 + q) * 6.8, "#6cf0c8");
      const a1 = a0 + 1.9;
      for (const r of [5.6, 6.8, 7.8]) put(11 + Math.cos(a1) * r, 11 + Math.sin(a1) * r, "#e0fff6");
      put(11 + Math.cos(a1 + 0.25) * 6.8, 11 + Math.sin(a1 + 0.25) * 6.8, "#e0fff6");
    }
    for (const s of [-1, 1]) {
      // 刃
      line(11 - s * 4, 7, 11 + s * 2, 13, "#ffffff");
      line(11 - s * 3, 7, 11 + s * 2, 12, "#aab4d0");
      // 鍔と柄
      line(11 + s, 14, 11 + s * 3, 12, "#ffcb3d");
      put(11 + s * 3, 14, "#d8584a");
      put(11 + s * 4, 15, "#ffcb3d");
    }
    const s = (f % 24) - 12;
    if (s >= 0 && s < 8) spark(11, 11, s < 4 ? 2 : 1, "#fff6b4");
    if (f % 24 < 8) {
      for (const q of [[3, 3], [19, 3], [3, 19], [19, 19]]) spark(q[0], q[1], f % 8 < 4 ? 1 : 0, "#ffb81e");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return auto_battle_toggle_8bit;
},
function(){
const soap_bubble_swarm_8bit = (() => {
  // シャボン玉の群れ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const hues = ["#ff7ac8", "#a878ff", "#4ca8ff", "#38d0b0", "#8cd850", "#ffc41e", "#ff8a6a"];
    const list = [[7, 4.2, 0.08], [16, 3.4, 0.33], [8, 3, 0.58], [15.5, 3.2, 0.75]];
    list.forEach((b, i) => {
      const p = (b[2] + f / N) % 1;
      const x = Math.round(b[0] + Math.sin(p * TAU * 2 + i) * 1.1);
      const y = Math.round(17.5 - p * 12);
      if (p < 0.84) {
        const r = b[1] * Math.min(1, 0.5 + p * 2.5);
        for (let j = -6; j <= 6; j++) {
          for (let k = -6; k <= 6; k++) {
            const d = Math.hypot(k, j);
            if (d > r + 0.9) continue;
            const a = (Math.atan2(j, k) / TAU + 1 + f / N) % 1;
            dot(x + k, y + j, d > r ? "#4a5494" : d > r - 1.1 ? hues[(i * 2 + (a < 0.5 ? 0 : 1)) % 7] : k + j > 1 ? "#b8dcff" : "#e8f8ff");
          }
        }
        dot(x - r * 0.4, y - r * 0.4, "#ffffff");
        dot(x - r * 0.4 + 1, y - r * 0.4, "#ffffff");
      } else {
        const k = (p - 0.84) / 0.16;
        const reach = 2 + k * 1.5;
        for (let q = 0; q < 4; q++) {
          const a = q * TAU / 4 + 0.8;
          dot(x + Math.cos(a) * reach, y + Math.sin(a) * reach, hues[(q * 2 + i) % 7]);
        }
        spark(x, y, k < 0.5 ? 2 : 1, "#ffb81e");
      }
    });
    for (let i = 0; i < 3; i++) {
      const p = (f / N + i * 0.33) % 1;
      dot(4 + i * 7, 21 - p * 8, hues[i * 2 + 1]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return soap_bubble_swarm_8bit;
},
function(){
const ruyi_staff_8bit = (() => {
  // 如意棒　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const L = Math.round(6.8 + 1.3 * Math.sin(t)), growing = Math.cos(t);
    const gold = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const glint = -L + Math.floor((f % 24) / 24 * L * 2);
    for (let i = -L; i <= L; i++) {
      const x = 11 + i, y = 11 - i;
      const cap = Math.abs(i) > L - 3;
      const hi = Math.abs(i - glint) < 2;
      if (cap) {
        put(x - 1, y, gold[hi ? 3 : 2]); put(x, y - 1, gold[3]);
        put(x, y, gold[hi ? 3 : 2]); put(x + 1, y, gold[1]); put(x, y + 1, gold[1]);
        if (Math.abs(i) === L - 1) { put(x, y, gold[0]); put(x - 1, y, gold[0]); }
      } else {
        put(x, y - 1, hi ? "#ff9a80" : "#e8485a"); put(x - 1, y, hi ? "#ff9a80" : "#e8485a");
        put(x, y, "#c01c38"); put(x + 1, y, "#60102c"); put(x, y + 1, "#8c1230");
      }
    }
    for (const s of [-1, 1]) {
      const d = (f + (s > 0 ? 12 : 0)) % 24;
      if (d < 9) spark(11 + L * s, 11 - L * s, d < 3 || d > 5 ? 1 : 2, "#ffb81e");
      if (Math.abs(growing) > 0.6) {
        const e = (L - 1) * s;
        for (const o of [-3, 3]) {
          dot(11 + e + o, 11 - e + o, "#f0a020");
          dot(11 + e + o - s, 11 - e + o + s, "#f0a020");
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const y = -6 + ((f + i * 12) % N) / N * 12, off = (i % 2 ? 4 : -4);
      dot(11 + y + off, 11 - y + off, "#ff8a3c");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return ruyi_staff_8bit;
},
function(){
const mosquito_net_8bit = (() => {
  // 蚊帳　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, t) {
    const sway = x => Math.sin(x * 0.45 - t);
    for (const q of [[5, 6, 2, 2], [17, 6, 20, 2], [8, 4, 7, 2], [14, 4, 15, 2]]) {
      line(q[0], q[1], q[2], q[3], "#b4343c");
      put(q[2], q[3], "#ffcb3d");
    }
    for (let y = 6; y <= 19; y++) {
      const k = (y - 6) / 13;
      const off = Math.round(sway(y * 0.9) * k * 0.9);
      const l = Math.round(5 - k * 2) + off, r = Math.round(17 + k * 2) + off;
      for (let x = l; x <= r; x++) {
        const mesh = (x - off) % 2 === 0 && y % 2 === 0;
        const fold = Math.sin((x - off) * 1.1 + sway(x) * 0.5);
        let c = fold > 0.6 ? "#d4f8ac" : fold < -0.6 ? "#72bc66" : "#a4e084";
        if (mesh) c = "#4c9a54";
        if (y >= 14 && y <= 17 && x > 5 && x < 17) c = mesh ? "#b4dcb4" : y === 14 ? (x < 10 ? "#ffffff" : c) : "#ffffff";
        put(x, y, c);
      }
      put(l, y, "#e8444c"); put(r, y, "#c82c3c");
    }
    rect(8, 4, 7, 1, "#d4f8ac");
    rect(6, 5, 11, 1, "#8cd074");
    line(8, 4, 5, 6, "#e8444c");
    line(14, 4, 17, 6, "#c82c3c");
    rect(5, 6, 13, 1, "#ff7a70");
    rect(5, 7, 13, 1, "#a81c34");
    for (let x = 3; x <= 19; x++) {
      const y = Math.round(19.5 + sway(x) * 0.6);
      put(x, y, "#e83440");
    }
    for (let i = 0; i < 2; i++) {
      const d = (f + i * 24) % 48;
      if (d < 14) { dot(2 + d * 0.15, 10 + i * 6, "#8fd8ff"); dot(1 + d * 0.15, 10 + i * 6, "#8fd8ff"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return mosquito_net_8bit;
}
]);
