window.pixelBatch("4161-8bit",[
function(){
const juice_box_8bit = (() => {
  // 紙パックジュース　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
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
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const u = f % 24, sq = u < 12 ? Math.sin(u / 12 * Math.PI) : 0;
    const d = sq > 0.6 ? 1 : 0;
    part(() => poly([[15, 9], [20, 7], [20, 19], [15, 22]], "#c2501a"));
    part(() => { poly([[4, 9], [15, 9], [20, 7], [9, 7]], "#f4f6fd"); line(5, 9, 14, 9, "#ffd27a"); });
    part(() => {
      for (let y = 10; y <= 21; y++) {
        const in_ = y >= 13 && y <= 18 ? d : 0;
        rect(4 + in_, y, 12 - in_ * 2, 1, y >= 20 ? "#35994a" : "#ef7a22");
        put(4 + in_, y, y >= 20 ? "#6cc655" : "#ffa63a");
      }
    });
    ell(8.5, 14.5, 2.6, 2.6, "#ffc64a"); put(8, 13, "#ffe58c");
    ell(11.5, 17, 2.2, 2.2, "#ffe040"); put(11, 17, "#fff6b0"); put(12, 17, "#fff6b0"); put(11, 16, "#fff6b0"); put(11, 18, "#fff6b0");
    put(10, 12, "#35994a"); put(11, 11, "#6cc655"); put(12, 11, "#6cc655");
    part(() => {
      rect(10, 4, 2, 6, "#ffffff");
      line(11, 4, 17, 3, "#ffffff"); line(11, 5, 17, 4, "#dde3f2");
    });
    if (u < 14) {
      const s = u * 0.9;
      const x = s < 5 ? 11 : 11 + (s - 5), y = s < 5 ? 9 - s : 4 - (s - 5) / 6;
      put(x, y, "#ef7a22");
      if (s > 1) put(s < 6 ? 11 : x - 1, s < 6 ? y + 1 : y, "#ffa63a");
    }
    if (sq > 0.75) { dot(2, 13, "#c2501a"); dot(2, 17, "#c2501a"); dot(22, 12, "#c2501a"); dot(22, 16, "#c2501a"); }
    if (u > 14 && u < 20) spark(6, 11, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return juice_box_8bit;
},
function(){
const horchata_8bit = (() => {
  // オルチャータ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const b = Math.round(Math.sin(p) * 0.8), b2 = Math.round(Math.sin(p + 2.2) * 0.8);
    part(() => {
      line(13, 10, 17, 3, "#a25a2a"); line(14, 10, 18, 3, "#713a1e");
    });
    part(() => poly([[5, 7], [19, 7], [17, 22], [7, 22]], "#a6d6e8"));
    poly([[6, 9], [18, 9], [16, 21], [8, 21]], (x, y) => x < 10 ? "#fffaf0" : x > 14 ? "#d8c2a0" : "#f9eed6");
    for (const q of [[8, 11 + b], [13, 12 + b2], [10, 16 - b]]) {
      rect(q[0], q[1], 3, 3, "#d4e8f2");
      rect(q[0], q[1], 2, 2, "#ffffff");
      put(q[0] + 2, q[1] + 2, "#74aac8");
    }
    line(6, 8, 18, 8, "#eeddbe");
    for (const x of [7, 9, 10, 12, 15]) put(x, 8 + (x % 2), "#a25a2a");
    line(5, 7, 19, 7, "#ffffff");
    put(13, 9, "#713a1e"); put(14, 8, "#a25a2a");
    for (const q of [[5, 0], [19, 17], [9, 33]]) {
      const t = (f + q[1]) % 48;
      const y = 11 + (t < 20 ? 0 : (t - 20) * 0.45);
      if (y < 20) { const x = q[0] === 5 ? 7 : q[0] === 19 ? 16 : 9; dot(x, y, "#ffffff"); dot(x, y + 1, "#4a7aa0"); }
    }
    if (f % 24 < 5) spark(6, 5, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return horchata_8bit;
},
function(){
const beer_flight_8bit = (() => {
  // ビール飲み比べ　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    part(() => {
      rect(2, 18, 21, 2, "#cf8644");
      rect(2, 18, 21, 1, "#f0b872");
      rect(3, 20, 19, 1, "#a25a2a");
      rect(4, 21, 3, 1, "#713a1e"); rect(18, 21, 3, 1, "#713a1e");
    });
    const beers = [["#ffc21e", "#ffe264", "#e89c0c"], ["#dc7a12", "#f8a634", "#b4560a"], ["#9c3010", "#c85422", "#701c0c"], ["#2e181a", "#52302a", "#160c10"]];
    beers.forEach((b, i) => {
      const x = 3 + i * 5;
      const fo = Math.round(Math.sin(((f - i * 6 + 48) % 24) / 24 * Math.PI) * 2);
      part(() => {
        rect(x, 9, 4, 9, b[0]);
        rect(x, 9, 1, 9, b[1]);
        rect(x + 3, 9, 1, 9, b[2]);
        rect(x, 17, 4, 1, "#a6d6e8");
      });
      const t = ((f + i * 6) % 12) / 12;
      put(x + 1 + (i % 2), 16 - t * 6, i === 3 ? "#cf8644" : "#fff6bc");
      part(() => {
        const cr = i === 3 ? "#efd8ae" : "#fdf4da";
        rect(x, 8 - (fo > 1 ? 1 : 0), 4, 2 + (fo > 1 ? 1 : 0), cr);
        rect(x + 1, 7 - fo, 2, 2, cr);
        put(x + 1, 7 - fo, "#ffffff");
      });
    });
    if (f % 6 < 4) spark([4, 9, 14, 19][((f / 6) | 0) % 4], 3, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beer_flight_8bit;
},
function(){
const kusudama_ball_8bit = (() => {
  // くす玉　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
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
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    let open = 0;
    if (f >= 8 && f < 14) open = (f - 7) / 6;
    else if (f >= 14 && f < 38) open = 1;
    else if (f >= 38 && f < 46) open = 1 - (f - 37) / 9;
    const shake = f > 2 && f < 8 ? (f % 2 ? 1 : -1) : 0;
    const d = Math.round(open * 4);
    part(() => { rect(12, 2, 1, 3, "#cf8d1e"); rect(10, 3, 5, 1, "#d02432"); });
    if (open > 0) {
      const len = Math.round(open * 11);
      part(() => {
        rect(9, 9, 7, len, "#f4f6fd");
        rect(9, 9, 7, 1, "#d02432");
        for (let y = 11; y < 8 + len; y += 4) rect(11, y, 3, 2, "#ee4640");
      });
    }
    for (const s of [-1, 1]) {
      part(() => {
        ell(12, 10, 6.6, 6.4, (x, y) => {
          if (s < 0 ? x > 12 : x < 12) return null;
          return null;
        });
        for (let y = 4; y <= 16; y++) {
          for (let x = 5; x <= 19; x++) {
            if (s < 0 ? x > 12 : x <= 12) continue;
            const nx = (x - 12) / 7, ny = (y - 10) / 6.6;
            if (nx * nx + ny * ny > 1) continue;
            const v = -nx - ny;
            let c = v > 0.7 ? "#ffe36a" : v > -0.5 ? "#ffc436" : "#cf8d1e";
            if (open > 0.3 && Math.abs(x - 12.5) < 2) c = "#a3162a";
            put(x + s * d + shake, y, c);
          }
        }
        put(8 - (s < 0 ? d : 0) + shake, 6, "#fff6bc");
      });
    }
    if (open === 0) {
      part(() => { ell(12 + shake, 10, 2.2, 2.2, "#d02432"); put(11 + shake, 9, "#ff8a72"); });
      const sw = Math.round(Math.sin(f * TAU / 24));
      part(() => {
        rect(12 + shake, 17, 1, 1, "#ffffff"); rect(12 + shake, 18, 1, 1, "#d02432");
        poly([[11 + sw, 19], [14 + sw, 19], [15 + sw, 23], [10 + sw, 23]], "#ee4640");
        rect(11 + sw, 19, 3, 1, "#ffc436");
      });
    }
    if (f >= 9) {
      const cols = ["#ee4640", "#5a98ea", "#6cc655", "#ffc436", "#f2a9b6", "#9e68de"];
      const age = f - 9;
      for (let i = 0; i < 16; i++) {
        const vx = ((i * 11) % 19) - 9;
        const x = 12 + vx * Math.min(1, age / 8);
        const y = 7 + (i * 5) % 7 - Math.sin(Math.min(1, age / 8) * Math.PI) * 4 + age * (0.25 + (i % 4) * 0.08);
        if (y <= 22 && !(f > 40 && i % 2)) dot(x, y, cols[i % 6]);
      }
    }
    if (f >= 9 && f < 14) { spark(5, 4, 1); spark(19, 4, 1); }
    if (f < 6 && f % 6 < 4) spark(8, 6, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kusudama_ball_8bit;
},
function(){
const easter_eggs_8bit = (() => {
  // イースターエッグ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const rock = o => { const t = (f - o + 48) % 48; return t < 16 ? Math.round(Math.sin(t / 16 * TAU * 1.5) * 1.4 * (1 - t / 32)) : 0; };
    const egg = (x, y, rows, ink, o) => {
      const r = rock(o), h = rows.length;
      part(() => {
        rows.forEach((row, j) => {
          const dx = j < h / 3 ? r : j < h * 2 / 3 ? Math.round(r / 2 + (r > 0 ? 0.1 : -0.1)) : 0;
          art(x + dx, y + j, [row], ink);
        });
      });
    };
    egg(3, 8, ["..aa..", ".awaa.", "awaawa", "aaaaaa", "awaaab", "aaawab", "abaaab", ".bbbb."], { a: "#5a98ea", b: "#3567c4", w: "#ffffff" }, 0);
    egg(16, 8, ["..aa..", ".awaa.", "awcaaa", "caccac", "acaaca", "wwwwww", "abaaab", ".bbbb."], { a: "#6cc655", b: "#35994a", c: "#ffe36a", w: "#ffffff" }, 32);
    egg(8, 4, ["...aa...", "..aaaa..", ".awaaaa.", ".wwaaaa.", "wwwwwwww", "cccccccc", "aaaaaaab", "wwwwwwww", "aaaaaabb", ".aaaabb.", "..bbbb.."], { a: "#f2a9b6", b: "#d98296", c: "#ffc436", w: "#ffffff" }, 16);
    part(() => {
      poly([[2, 14], [6, 17], [9, 15], [12, 17], [15, 15], [18, 17], [23, 14], [20, 22], [5, 22]], "#68b834");
      line(3, 17, 8, 19, "#a4dc48"); line(9, 17, 15, 20, "#3a8a2a"); line(14, 18, 20, 16, "#a4dc48");
      line(6, 21, 12, 18, "#e0f488"); line(15, 21, 21, 18, "#3a8a2a"); line(8, 21, 17, 21, "#3a8a2a");
    });
    for (const q of [[[5, 10], 0], [[10, 7], 16], [[18, 10], 32]]) { const t = (f - q[1] + 48) % 48; if (t > 3 && t < 10) spark(q[0][0], q[0][1], 1); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return easter_eggs_8bit;
},
function(){
const lava_lamp_8bit = (() => {
  // ラバランプ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    part(() => poly([[9.5, 5], [15.5, 5], [18, 17], [7, 17]], (x, y) => x < 10 ? "#7a3cc4" : x > 14 ? "#431a7a" : "#5c28a0"));
    const blobs = [[12, 11 - Math.sin(p) * 4.4, 2.3], [11.4, 11 - Math.sin(p + 2.3) * 4.2, 1.6], [13.4, 11 - Math.sin(p + 4.4) * 4.6, 1.3], [12.5, 16.5, 3], [12.5, 5.5, 1.5]];
    for (let y = 5; y <= 16; y++) {
      const half = 2.6 + (y - 5) * 0.23;
      for (let x = 7; x <= 18; x++) {
        if (Math.abs(x - 12.5) > half) continue;
        let v = 0;
        for (const b of blobs) v += Math.pow(b[2] * b[2] / (Math.pow(x - b[0], 2) + Math.pow(y - b[1], 2) + 0.3), 2);
        if (v >= 0.8) put(x, y, v > 6 ? "#ffe08a" : v > 1.8 ? "#ffb040" : "#f8801e");
      }
    }
    line(10, 7, 9, 13, "#d2aaff");
    part(() => { rect(10, 3, 6, 2, "#8a93ac"); rect(10, 3, 3, 2, "#eef2fa"); });
    part(() => {
      poly([[6, 17], [19, 17], [16, 20], [9, 20]], (x, y) => x < 11 ? "#eef2fa" : x > 14 ? "#5d6580" : "#bcc4d6");
      poly([[9, 19], [16, 19], [19, 23], [6, 23]], (x, y) => x < 10 ? "#bcc4d6" : x > 14 ? "#5d6580" : "#8a93ac");
    });
    if (f % 16 < 8) { dot(5, 12 - (f % 16) / 2, "#ffb040"); dot(20, 15 - (f % 16) / 2, "#9e68de"); }
    if (f % 24 < 6) spark(10, 19, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lava_lamp_8bit;
},
function(){
const haniwa_figure_8bit = (() => {
  // 埴輪　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const p = f * TAU / N, sw = Math.cos(p * 2);
    const hop = Math.round(Math.abs(Math.sin(p * 2)));
    part(() => { rect(7, 20, 11, 2, "#c45c30"); rect(7, 20, 11, 1, "#f4a870"); });
    for (const s of [-1, 1]) {
      const u = (s * sw + 1) / 2;
      const X = v => 12 + s * v;
      const hy = Math.round(17 - u * 10) - hop;
      part(() => {
        const c = s < 0 ? "#e07c46" : "#c45c30";
        for (let k = 0; k < 2; k++) {
          line(X(4), 13 + k - hop, X(7), 14 + k - hop, c);
          line(X(7 + k), 14 - hop, X(8 + k), hy, c);
        }
        rect(Math.min(X(7), X(9)), hy - 1, 3, 2, c);
      });
    }
    part(() => {
      rect(9, 12 - hop, 7, 8 + hop, "#c45c30");
      rect(9, 12 - hop, 2, 8 + hop, "#e07c46");
      rect(14, 12 - hop, 2, 8 + hop, "#9c4022");
      for (let x = 9; x <= 15; x++) put(x, 17 - hop, x % 2 ? "#f4a870" : "#6e2a18");
    });
    for (let x = 9; x <= 15; x += 2) put(x, 13 - hop + (x === 11 || x === 13 ? 1 : 0), x % 4 === 1 ? "#6cc655" : "#d2f0f8");
    part(() => {
      rect(8, 5 - hop, 9, 7, "#c45c30");
      rect(9, 4 - hop, 7, 1, "#e07c46");
      rect(8, 5 - hop, 2, 7, "#e07c46");
      rect(15, 5 - hop, 2, 7, "#9c4022");
      rect(8, 5 - hop, 9, 1, "#f4a870");
      rect(11, 3 - hop, 3, 1, "#e07c46");
    });
    const blink = f === 22 || f === 23;
    for (const x of [10, 14]) {
      if (blink) put(x, 8 - hop, "#2a0e10");
      else rect(x, 7 - hop, 1, 2, "#2a0e10");
      put(x, 9 - hop, "#f47a60");
    }
    rect(12, 10 - hop, 1, f % 24 < 12 ? 2 : 1, "#2a0e10");
    if (f % 12 < 7) {
      const x = sw < 0 ? 4 : 19, y = 5 - (f % 12) / 3;
      for (const q of [[0, 0], [1, 0], [1, -1], [1, -2], [2, -2]]) dot(x + q[0], y + q[1], "#cf8d1e");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return haniwa_figure_8bit;
},
function(){
const chaise_longue_8bit = (() => {
  // 寝椅子　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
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
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N, sheen = 13 + Math.sin(p) * 7;
    const velvet = base => (x, y) => Math.abs(x - sheen + (y - 13) * 0.6) < 1.6 ? "#62c084" : base;
    part(() => {
      for (const q of [[4, -1], [19, 1], [8, -1], [15, 1]]) {
        const x = q[0], back = x === 8 || x === 15;
        const c = back ? "#cf8d1e" : "#ffc436";
        rect(x, 17, 2, 2, c);
        put(x + (q[1] < 0 ? 1 : 0), 19, c);
        if (!back) rect(x + (q[1] < 0 ? -1 : 1), 20, 2, 1, "#ffe36a");
      }
    });
    part(() => poly([[3, 7], [8, 7], [9, 11], [12, 14], [3, 14]], velvet("#1d704a")));
    part(() => { ell(5.5, 7.5, 3, 3, velvet("#2c925c")); rect(5, 7, 2, 2, "#ffc436"); put(5, 7, "#fff6bc"); });
    part(() => {
      for (let y = 13; y <= 15; y++) for (let x = 3; x <= 21; x++) put(x, y, velvet(y === 13 ? "#2c925c" : "#1d704a")(x, y));
      rect(3, 16, 19, 1, "#ffc436");
      for (let x = 5; x < 21; x += 3) put(x, 16, "#8a5412");
    });
    part(() => {
      rect(10, 10, 5, 3, "#d98296");
      rect(10, 10, 5, 1, "#ffd6dc");
      rect(11, 10, 1, 3, "#ffc436"); rect(14, 10, 1, 3, "#b75a74");
    });
    for (const q of [[12, 17, 0], [3, 11, 1.5]]) {
      const o = Math.round(Math.sin(p * 2 + q[2]));
      part(() => { put(q[0], q[1], "#cf8d1e"); rect(q[0] + o - (q[0] > 5 ? 0 : 1), q[1] + 1, 2, 2, "#ffe36a"); });
    }
    if (f % 24 < 6) spark(f < 24 ? 7 : 18, 15, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chaise_longue_8bit;
},
function(){
const kitchen_wagon_8bit = (() => {
  // キッチンワゴン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N, dx = Math.round(Math.sin(p));
    part(() => { line(18 + dx, 9, 20 + dx, 7, "#8a93ac"); rect(20 + dx, 7, 1, 4, "#3b354c"); });
    part(() => {
      rect(6 + dx, 6, 3, 4, "#35994a"); rect(7 + dx, 3, 1, 3, "#35994a"); put(7 + dx, 3, "#ffc436");
      put(6 + dx, 6, "#baee8a"); rect(6 + dx, 8, 3, 1, "#f4f6fd");
    });
    part(() => { rect(10 + dx, 7, 3, 3, "#ffa63a"); rect(10 + dx, 6, 3, 1, "#d02432"); put(10 + dx, 7, "#ffd27a"); });
    part(() => { ell(15.5 + dx, 8, 1.8, 1.8, "#d02432"); put(15 + dx, 7, "#ff8a72"); put(16 + dx, 5, "#35994a"); });
    part(() => {
      ell(8 + dx, 13.5, 1.8, 1.4, "#ffc436");
      rect(11 + dx, 12, 2, 3, "#3567c4");
    });
    part(() => {
      rect(7 + dx, 17, 5, 2, "#f4f6fd"); rect(7 + dx, 18, 5, 1, "#5a98ea");
      rect(13 + dx, 17, 3, 2, "#8a93ac");
    });
    // 棚と柱は輪郭を付けず、段の間を抜いて見せる
    for (let y = 8; y <= 20; y++) { dot(4 + dx, y, "#5d6580"); dot(18 + dx, y, "#5d6580"); }
    for (const y of [10, 15, 19]) {
      for (let x = 4; x <= 18; x++) { dot(x + dx, y, "#bcc4d6"); dot(x + dx, y + 1, "#5d6580"); }
    }
    const fl = Math.round(Math.sin(p * 2) * 0.7);
    part(() => {
      for (let y = 10; y <= 14; y++) for (let x = 14; x <= 16; x++) dot(x + dx + (y > 12 ? fl : 0), y, x === 15 || y === 10 ? "#d02432" : "#f2a9b6");
    });
    for (const x of [5, 17]) {
      part(() => {
        rect(x - 1 + dx, 21, 3, 2, "#3b354c");
        const k = (((f >> 2) % 4) + (x > 10 ? 1 : 0)) % 4;
        put(x - 1 + dx + [0, 1, 2, 1][k], 21 + [0, 0, 1, 1][k], "#dde3f2");
      });
    }
    if (f % 24 < 5) spark(7 + dx, 5, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kitchen_wagon_8bit;
},
function(){
const hanging_egg_chair_8bit = (() => {
  // 吊り下げ卵チェア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N, sw = Math.sin(p);
    const off = y => Math.round(sw * 1.7 * Math.max(0, y - 4) / 15);
    part(() => {
      for (const q of [[11, 5, 11, 3], [11, 3, 17, 2], [17, 2, 20, 6], [20, 6, 21, 13], [21, 13, 19, 21]]) line(q[0], q[1], q[2], q[3], "#5a5574");
      rect(6, 21, 16, 1, "#3b354c");
    });
    part(() => {
      for (let y = 5; y <= 19; y++) {
        for (let x = 4; x <= 18; x++) {
          const nx = (x - 11) / 6.8, ny = (y - 12) / 7.2;
          const r = nx * nx + ny * ny;
          if (r > 1) continue;
          let c = r > 0.55 ? ((x + y) % 3 === 0 ? "#8a4c22" : x + y < 21 ? "#f8cc80" : "#e0a04c") : y < 10 ? "#3c1c10" : "#5a2c14";
          put(x + off(y), y, c);
        }
      }
    });
    part(() => {
      ell(11 + off(11), 11, 2.8, 3, "#f4f6fd");
      ell(11 + off(15), 15.5, 4.2, 2, "#ffffff");
    });
    part(() => { ell(9 + off(13), 13.5, 1.6, 1.8, "#6cc4c4"); put(9 + off(13), 13, "#a8e4dc"); });
    line(10 + off(16), 16, 13 + off(16), 16, "#bcc5dc");
    if (f % 24 < 6) spark(f < 24 ? 4 : 17, 5, 1);
    if (Math.abs(Math.cos(p)) > 0.8) {
      const x = Math.cos(p) > 0 ? 2 : 19;
      dot(x, 10, "#8a93ac"); dot(x + (Math.cos(p) > 0 ? 1 : -1), 10, "#8a93ac"); dot(x, 15, "#8a93ac");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hanging_egg_chair_8bit;
}
]);
