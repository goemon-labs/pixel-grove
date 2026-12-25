window.pixelBatch("4181-8bit",[
function(){
const string_telephone_8bit = (() => {
  // 糸電話　12fps・48コマ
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
    const at = q => {
      const w = Math.sin(q * Math.PI) * Math.sin(q * TAU - t * 4) * 1.7;
      return [8.5 + 6 * q + w * 0.7, 14 - 6 * q + w * 0.7];
    };
    for (let i = 0; i < 10; i++) {
      const a = at(i / 10), b = at((i + 1) / 10);
      line(a[0], a[1], b[0], b[1], "#ffffff");
    }
    poly([[2, 15], [7, 12], [11, 16], [8, 21]], (x, y) => (x + y < 21 ? "#ff7a66" : x + y < 25 ? "#ea3a40" : "#a01830"));
    line(2, 15, 7, 20, "#ffffff"); line(3, 15, 7, 19, "#8f7c98");
    poly([[12, 7], [15, 2], [21, 8], [16, 11]], (x, y) => (x + y < 21 ? "#7cc0ff" : x + y < 25 ? "#3a82e4" : "#1c3a8c"));
    line(15, 2, 20, 7, "#ffffff"); line(16, 4, 19, 7, "#8f7c98");
    line(6, 14, 9, 17, "#fff4f0"); line(14, 6, 17, 9, "#e8f4ff");
    for (let k = 0; k < 2; k++) {
      const q = ((f + k * 12) % 24) / 24;
      const c = at(q);
      rect(Math.round(c[0]), Math.round(c[1]), 2, 2, "#ffd02e");
      put(c[0], c[1], "#fff6a0");
    }
    const phase = Math.floor(f / 4) % 3;
    if (phase > 0) { dot(10, 3, "#f0a020"); dot(3, 10, "#f0a020"); }
    if (phase > 1) { dot(20, 13, "#8fa4d8"); dot(19, 14, "#8fa4d8"); dot(13, 20, "#8fa4d8"); dot(14, 19, "#8fa4d8"); }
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
return string_telephone_8bit;
},
function(){
const tulip_windmill_field_8bit = (() => {
  // 風車とチューリップ畑　12fps・48コマ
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

  function scene(f, t) {
    const inFrame = (x, y) => !((x === 2 || x === 20) && (y === 2 || y === 20));
    rect(2, 2, 19, 19, (x, y) => {
      if (!inFrame(x, y)) return null;
      if (y < 12) return y < 6 ? "#3f8fe0" : y < 9 ? "#5cacee" : "#bfe6fc";
      if (y === 12) return x % 3 ? "#6cb848" : "#4f9a3c";
      const u = (x - 11) / (y - 9) * 2.4, k = Math.floor(u + 30);
      if (u + 30 - k > 0.66) return "#2f6e30";
      const c = [["#ee3c40", "#ff7a66"], ["#ffcc2a", "#fff08a"], ["#ff76ac", "#ffb6d4"]][k % 3];
      return (y + Math.floor(f / 6) + k) % 4 === 0 ? c[1] : c[0];
    });
    for (const c of [[0, 4], [11, 9]]) {
      const x = 2 + (c[0] + Math.floor(f * 19 / N)) % 19;
      for (let i = 0; i < 4; i++) {
        const px = 2 + (x - 2 + i) % 19;
        if (inFrame(px, c[1])) put(px, c[1], "#ffffff");
        if (i === 1 || i === 2) put(px, c[1] - 1, "#ffffff");
      }
    }
    poly([[8.5, 15], [9.5, 8], [13, 8], [14, 15]], (x) => (x < 11 ? "#ffffff" : x < 13 ? "#f2eadc" : "#c4b8ae"));
    rect(10, 6, 3, 2, "#b4402e");
    rect(11, 13, 1, 2, "#8a4f26");
    for (let k = 0; k < 4; k++) {
      const a = f / N * Math.PI + k * Math.PI / 2 + 0.55, c = Math.cos(a), s = Math.sin(a);
      line(11 + c * 2 - s, 8 + s * 2 + c, 11 + c * 6 - s, 8 + s * 6 + c, "#fbf0d4");
      line(11, 8, 11 + c * 6.4, 8 + s * 6.4, "#7a4a28");
    }
    put(11, 8, "#ffcb3d");
    for (let i = 0; i < 4; i++) {
      const x = [4, 8, 13, 17][i], y = 17 + i % 2, col = ["#ee3c40", "#ffcc2a", "#ff76ac", "#ee3c40"][i];
      const sw = Math.round(Math.sin(t * 2 + i) * 0.7);
      put(x, y + 2, "#2f6e30");
      put(x - 1 + sw, y, col); put(x + 1 + sw, y, col);
      rect(x - 1 + sw, y + 1, 3, 1, col);
    }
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
return tulip_windmill_field_8bit;
},
function(){
const pyramid_sunset_view_8bit = (() => {
  // ピラミッドの夕景　12fps・48コマ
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

  function scene(f, t) {
    const sky = ["#3b2260", "#5c2c78", "#8a3a80", "#b84a70", "#de6254", "#f48440", "#ffa93c"];
    rect(2, 2, 19, 19, (x, y) => {
      if ((x === 2 || x === 20) && (y === 2 || y === 20)) return null;
      return sky[Math.max(0, Math.min(6, Math.floor((y - 2) / 2 + ((x + y) % 2 ? 0.2 : -0.2))))];
    });
    for (let y = 5; y <= 13; y++) {
      const sx = y > 9 ? Math.round(Math.sin(y * 1.8 - t * 3) * 0.7) : 0;
      for (let x = 5; x <= 17; x++) {
        const d = Math.hypot(x - 11, y - 9.5);
        if (d > 4.6 || (y > 10 && (y + Math.floor(f / 4)) % 3 === 0)) continue;
        put(x + sx, y, d > 3.5 ? "#ffc23c" : d > 2 ? "#ffe468" : "#fff7b8");
      }
    }
    for (let i = 0; i < 3; i++) if ((f + i * 16) % 24 < 16) put(4 + i * 7, 3 + i % 2, "#ffe9ff");
    poly([[10, 15], [16.5, 6], [22, 15]], (x) => (x > 20 ? null : x < 17 ? "#6c2450" : "#341236"));
    poly([[1, 15], [6.5, 8], [13, 15]], (x) => (x < 2 ? null : x < 7 ? "#6c2450" : "#341236"));
    rect(2, 14, 19, 7, (x, y) => {
      if ((x === 2 || x === 20) && y === 20) return null;
      const d = y - 14 + Math.sin(x * 0.55 + 1) * 1.2;
      return d < 1 ? "#ffd27a" : d < 4 ? "#f4984a" : d < 5.5 ? "#c8643c" : "#8c3c3c";
    });
    const camel = ["#.....", "##.#..", ".####."];
    const move = Math.floor(f * 9 / N);
    for (let k = 0; k < 3; k++) {
      const ox = 3 + k * 9 - move;
      const P = (x, y) => { if (x >= 2 && x <= 20) put(x, y, "#1c0a22"); };
      camel.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(ox + i, 14 + j);
      });
      const step = (Math.floor(f / 3) + k) % 2;
      for (const lx of step ? [1, 4] : [2, 3]) { P(ox + lx, 17); P(ox + lx, 18); }
    }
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
return pyramid_sunset_view_8bit;
},
function(){
const spaceship_cockpit_8bit = (() => {
  // 宇宙船の操縦窓　12fps・48コマ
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

  function scene(f, t) {
    rect(2, 2, 19, 19, (x, y) => {
      if ((x === 2 || x === 20) && (y <= 3 || y >= 19)) return null;
      return y < 4 ? "#8d93b8" : x < 4 ? "#6c7199" : x > 18 ? "#3a3c60" : "#51557c";
    });
    poly([[6, 4], [17, 4], [19, 7], [19, 13], [4, 13], [4, 7]], "#100f2e");
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39996, p = ((i * 0.618) % 1 + f / N) % 1, r = 1 + p * p * 10;
      const x = Math.round(9 + Math.cos(a) * r), y = Math.round(8 + Math.sin(a) * r * 0.7);
      if (x >= 5 && x <= 18 && y >= 5 && y <= 12) put(x, y, p > 0.5 ? "#ffffff" : "#7c8ae0");
    }
    ell(14.5, 8.5, 3.2, 3.2, (x, y, nx, ny) => (Math.sin(x * 1.7 + y * 0.6) + Math.sin(y * 1.9) > 0.8 ? "#5cc86a" : nx + ny < -0.6 ? "#c4f0ff" : nx + ny < 0.5 ? "#4cb4f0" : "#1a3a84"));
    rect(2, 14, 19, 1, "#a4aacc");
    rect(3, 19, 17, 2, "#44466c");
    rect(8, 15, 7, 4, "#14243a");
    for (let i = 0; i < 3; i++) {
      const h = 2 + Math.round(Math.sin(t * 2 + i * 2.1));
      rect(9 + i * 2, 18 - h + 1, 1, h, "#54e8c0");
    }
    const lamps = ["#ff5a5a", "#ffd23c", "#54e88a", "#4cc8ff", "#d478ff", "#ff5a5a"];
    [[4, 16], [6, 16], [4, 18], [16, 16], [18, 16], [18, 18]].forEach((q, i) => {
      put(q[0], q[1], Math.floor(f / 4) % 6 === i ? "#ffffff" : lamps[i]);
    });
    rect(11, 19, 1, 2, "#8d93b8");
    rect(10, 19, 3, 1, "#ff6a58");
    put(6, 7, "#6c78b8"); put(7, 6, "#6c78b8");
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
return spaceship_cockpit_8bit;
},
function(){
const moving_lift_platform_8bit = (() => {
  // 動く昇降床　12fps・48コマ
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
    const d = Math.round(1.4 * Math.sin(t));
    for (const cx of [6, 11, 16]) {
      const len = 3 + ((f + cx) % 4 < 2 ? 1 : 0) + (cx === 11 ? 1 : 0);
      rect(cx - 1, 14 + d, 3, len - 1, (x) => (x === cx ? "#eaffff" : "#6ee4ff"));
      put(cx, 13 + d + len, "#2a86e8");
    }
    poly([[4, 5 + d], [19, 5 + d], [21.5, 9 + d], [1.5, 9 + d]], (x, y) => {
      if (x < 2 || x > 20) return null;
      const yy = y - d;
      if ((yy < 7 && x % 6 === 3) || (yy >= 7 && x % 6 === 0)) return "#77708a";
      return yy < 7 ? "#d8d2dc" : "#bcb4c4";
    });
    rect(2, 9 + d, 19, 1, "#f2f6ff");
    rect(2, 10 + d, 19, 3, (x, y) => ((x + y - d + Math.floor(f / 4)) % 6 < 3 ? (y === 10 + d ? "#fff06a" : "#ffc81e") : "#2c2440"));
    rect(2, 10 + d, 1, 3, "#9aa2c4"); rect(20, 10 + d, 1, 3, "#9aa2c4");
    for (const cx of [6, 11, 16]) rect(cx - 1, 13 + d, 3, 1, "#5c6284");
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 6) % 24) / 24;
      dot([3, 9, 14, 19][i], 14 + d + p * (6 - d), p < 0.5 ? "#6ee4ff" : "#2a86e8");
    }
    if (f % 24 < 10) spark(4 + Math.floor(f % 24 * 1.5), 6 + d, 1, "#ffd85a");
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
return moving_lift_platform_8bit;
},
function(){
const stone_circle_8bit = (() => {
  // 環状列石　12fps・48コマ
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
    ell(11, 15, 9.4, 5.5, (x, y) => (y > 18 ? "#76502e" : (x * 5 + y * 3) % 11 === 0 ? "#b8e468" : (x * 3 + y * 7) % 7 === 0 ? "#4f9a3c" : "#72bc46"));
    const stone = (x, top, w, h, edge) => {
      if (edge) rect(x - 1, top - 1, w + 2, h + 2, (i, j) => {
        const side = i === x - 1 || i === x + w;
        const cap = j === top - 1 || j === top + h;
        if (side && !cap) return K;
        if (cap && !side) return K;
        return null;
      });
      rect(x, top, w, h, (i, j) => {
        if (j === top) return i === x ? "#a8dc58" : "#6aa83c";
        if (j === top + 1 && i === x + w - 1) return "#6aa83c";
        return i === x ? "#d0ccd6" : i === x + w - 1 ? "#726a80" : "#a29cac";
      });
    };
    stone(6, 5, 2, 8);
    stone(10, 3, 3, 9);
    stone(15, 5, 2, 8);
    stone(3, 8, 2, 9);
    stone(18, 8, 2, 9);
    ell(11, 14.5, 3.6, 1.5, (x, y) => (y < 15 ? "#eceaf2" : "#8f889c"));
    stone(6, 15, 2, 5, true);
    stone(15, 15, 2, 5, true);
    for (let i = 0; i < 6; i++) {
      if ((f + i * 4) % 8 < 5) dot(17 - i * 1.4, 3 + i * 2, i % 2 ? "#fff7b0" : "#ffd85a");
    }
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 6) % 24;
      const q = [[6, 4], [18, 7], [4, 9], [11, 18]][i];
      if (p < 8) spark(q[0], q[1], p > 2 && p < 6 ? 1 : 0, "#d8ff8a");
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
return stone_circle_8bit;
},
function(){
const mushroom_rock_8bit = (() => {
  // キノコ岩　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, t) {
    const shift = Math.round(1.2 * Math.sin(t));
    ell(11, 18.5, 9.4, 2.2, (x, y) => (y < 18 ? "#ffe6a4" : (x * 5 + y * 3) % 9 === 0 ? "#c4904e" : "#f0c478"));
    poly([[6.5, 19], [9, 16], [9.5, 12], [8.5, 10], [14.5, 10], [13.5, 12], [14, 16], [16.5, 19]], (x, y) => {
      if (y < 12) return "#763228";
      if (y === 15) return "#e08a56";
      return x < 10 ? "#c86a44" : x < 12 + shift ? "#a44e36" : "#763228";
    });
    poly([[2, 8], [3, 6], [6, 4], [8, 2], [14, 2], [17, 4], [20, 6], [21, 9], [18, 11], [13, 11.5], [9, 12], [4, 11]], (x, y) => {
      if (y > 9) return "#62282a";
      if (x + y * 2 < 14 + shift) return "#f4b478";
      if (y === 6) return "#8c3e2c";
      return x + y > 23 + shift ? "#a44e36" : x + y < 13 ? "#e08a56" : "#c86a44";
    });
    put(6, 7, "#763228"); put(7, 8, "#763228"); put(16, 5, "#54222a"); put(16, 6, "#54222a");
    rect(3, 18, 3, 2, (x, y) => (y === 18 ? "#e8a070" : "#a44e36"));
    rect(18, 19, 2, 1, "#c86a44");
    for (let i = 0; i < 7; i++) {
      const p = ((f + i * 13) % N) / N;
      const x = 2 + p * 19, y = 13 + (i * 3) % 7 + Math.sin(p * 9 + i) * 0.8;
      dot(x, y, i % 2 ? "#f0c478" : "#d8a45e");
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
return mushroom_rock_8bit;
},
function(){
const abacus_counting_sticks_8bit = (() => {
  // 数え棒セット　12fps・48コマ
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
    const cols = [["#ff8a74", "#e83440"], ["#7ccaff", "#2e82e0"], ["#fff38a", "#ffc41e"], ["#96ee80", "#34b048"]];
    const ease = x => x * x * (3 - 2 * x);
    const open = i => {
      const p = (f - i + N) % N;
      if (p < 14) return 1;
      if (p < 24) return 1 - ease((p - 14) / 10);
      if (p < 31) return 0;
      if (p < 39) return ease((p - 31) / 8);
      return 1;
    };
    for (let i = 0; i < 6; i++) {
      const s = open(i);
      const bx = 10.5 + (i - 2.5) * (1.9 - s * 0.4), tx = 10.5 + (i - 2.5) * (2 + s * 1.2);
      const ty = 3 + Math.abs(i - 2.5) * s * 0.8 + (i % 2) * (1 - s);
      const c = cols[i % 4];
      line(bx, 14, tx, ty, c[0]);
      line(bx + 1, 14, tx + 1, ty, c[1]);
      put(tx, ty, "#ffffff");
    }
    const w = 5 + Math.round(open(0));
    rect(11 - w, 12, w * 2 + 1, 1, "#ffffff");
    rect(2, 15, 19, 6, (x, y) => (y === 15 ? "#ffe0a8" : y === 20 || x === 20 ? "#b07038" : "#eab474"));
    rect(6, 17, 11, 3, "#fff4dc");
    for (let k = 0; k < 4; k++) put(8 + k * 2, 18, cols[k][1]);
    if (f > 30 && f < 44) {
      spark(3, 5, f % 4 < 2 ? 1 : 0, "#ffb81e");
      spark(19, 5, f % 4 < 2 ? 0 : 1, "#ffb81e");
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
return abacus_counting_sticks_8bit;
},
function(){
const label_writer_8bit = (() => {
  // ラベルライター　12fps・48コマ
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
  function turn(cx, cy, a, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const c = fn(dx * co + dy * si, dy * co - dx * si);
        if (c) put(x, y, c);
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
    const tape = (x) => (x === 9 ? "#fff38a" : x === 13 ? "#c88a0c" : "#ffcc24");
    if (f < 34) {
      const len = 2 + Math.floor(Math.min(5, f / 5));
      rect(9, 9 - len, 5, len, tape);
      for (let y = 8; y > 9 - len; y -= 2) { put(10, y, "#3a2a48"); put(12, y, "#e83440"); }
    } else {
      rect(9, 8, 5, 1, tape);
      const k = f - 34, cx = 11.5 + k * 0.35, cy = 5 + k * k * 0.07;
      if (cy < 16) turn(cx, cy, k * 0.11, (x, y) => (Math.abs(x) <= 2 && Math.abs(y) <= 3 ? (Math.abs(x) <= 0.5 && Math.abs(y) < 2 ? "#3a2a48" : x < -1 ? "#fff38a" : "#ffcc24") : null));
    }
    rect(4, 9, 14, 12, (x, y) => {
      if ((x === 4 || x === 17) && (y === 9 || y === 20)) return null;
      return x === 4 || y === 9 ? "#ffffff" : x === 17 || y === 20 ? "#b4aecc" : "#ebe8f6";
    });
    rect(8, 9, 7, 1, "#54586e");
    rect(6, 11, 10, 4, "#54607e");
    rect(7, 12, 8, 2, "#b8ecc0");
    const n = 1 + Math.floor((f % 34) / 9);
    for (let i = 0; i < n; i++) { put(7 + i * 2, 12, "#2c5448"); put(7 + i * 2, 13, "#2c5448"); }
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 4; i++) {
        const hit = f < 32 && j * 4 + i === (Math.floor(f / 3) * 3) % 8;
        const c = i === 3 ? "#e83440" : j === 1 && i === 0 ? "#34b048" : "#8890b8";
        put(6 + i * 3, 16 + j * 2, hit ? "#ffd23c" : c);
        put(7 + i * 3, 16 + j * 2, hit ? "#ffd23c" : c);
      }
    }
    rect(18, 12, 2, 5, "#2e82e0");
    if (f < 32 && f % 4 < 2) {
      dot(5, 5, "#8fa4d8"); dot(6, 6, "#8fa4d8");
      dot(17, 5, "#8fa4d8"); dot(16, 6, "#8fa4d8");
    }
    if (f >= 32 && f < 36) spark(8, 8, 1, "#8fd8ff");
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
return label_writer_8bit;
},
function(){
const sho_mouth_organ_8bit = (() => {
  // 笙　12fps・48コマ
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
    const hs = [7, 10, 12, 8, 7, 9, 11, 9];
    const lit = Math.floor(f / 6) % 8;
    hs.forEach((h, i) => {
      const x = 4 + i * 2, top = 14 - h, on = lit === i;
      rect(x, top, 1, h, (xx, y) => (on ? (y === top ? "#ffffff" : "#fff6a0") : y === top ? "#f4d488" : i < 4 ? "#d8a850" : "#a47430"));
      if (on) spark(x, top - 1, 1, "#ffb81e");
    });
    rect(4, 11, 15, 2, (x, y) => (y === 11 ? "#f4f6ff" : "#7880a0"));
    rect(18, 15, 3, 3, (x, y) => (x === 20 ? "#ffcb3d" : y === 15 ? "#6c5888" : "#352440"));
    ell(11, 16.5, 8, 4.2, (x, y, nx, ny) => (nx + ny < -0.7 ? "#7c6890" : nx + ny < 0.3 ? "#46345a" : "#2a2038"));
    rect(4, 14, 15, 1, "#ffcb3d");
    rect(6, 15, 11, 1, "#cf8d1e");
    put(6, 17, "#ffffff"); put(6, 18, "#c8b8da");
    for (let i = 0; i < 3; i++) put(8 + i * 3, 19 - (i !== 1), "#ffcb3d");
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const y = 6 - p * 4, rx = 6 + p * 3;
      for (const s of [-1, 1]) {
        dot(11 + s * rx, y, p < 0.5 ? "#4ab8e8" : "#8fd8ff");
        dot(11 + s * (rx - 0.6), y - 1, p < 0.5 ? "#4ab8e8" : "#8fd8ff");
      }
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
return sho_mouth_organ_8bit;
}
]);
