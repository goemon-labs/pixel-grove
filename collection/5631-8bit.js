window.pixelBatch("5631-8bit",[
function(){
const uv_dish_sterilizer_8bit = (() => {
  // 紫外線の食器消毒庫　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // ガラス扉が閉じると青紫の光が満ち、星がきらめく
    const open = t < 6 ? 1 : t < 12 ? 1 - (t - 5) / 7 : t < 40 ? 0 : (t - 39) / 9;
    const lit = t >= 13 && t < 40;
    const pulse = lit && Math.floor(t / 4) % 2 === 0;
    rect(5, 21, 2, 1, "#5a6078"); rect(17, 21, 2, 1, "#5a6078");
    rect(4, 3, 16, 18, "#bcc4d8");
    rect(4, 3, 16, 1, "#ffffff");
    rect(19, 4, 1, 17, "#8c94ac");
    rect(6, 5, 12, 11, lit ? (pulse ? "#a078ff" : "#8458e8") : "#54607c");
    rect(6, 10, 12, 1, "#d0d8e8");
    for (const x of [7, 9, 11]) {
      rect(x, 6, 1, 4, "#ffffff");
      put(x, 6, "#c4ccdc");
    }
    rect(13, 7, 2, 3, "#f06858"); rect(16, 7, 2, 3, "#38b8a8");
    rect(13, 7, 2, 1, "#f4f8ff"); rect(16, 7, 2, 1, "#f4f8ff");
    for (const x of [7, 11]) {
      rect(x, 12, 3, 1, "#ffffff");
      rect(x, 13, 3, 2, lit ? "#c0b8f0" : "#ccd4e4");
      put(x + 1, 13, "#e87858");
    }
    rect(15, 11, 2, 4, "#a8d8f0"); put(15, 11, "#ffffff");
    // 操作部
    rect(6, 18, 12, 2, "#8890a8");
    put(7, 18, lit ? "#60ffe0" : "#386860");
    put(9, 18, lit ? "#c8a0ff" : "#584878");
    rect(12, 18, 5, 1, "#30384c");
    if (lit) rect(12, 18, Math.min(5, Math.floor((t - 13) / 5) + 1), 1, "#80f0ff");
    // 左蝶番のガラス扉
    const w = Math.round(12 - open * 10);
    const sk = Math.round(open);
    const x0 = 5, x1 = 5 + w;
    line(x0, 5, x1, 4 + (1 - sk), "#e4ecfc");
    line(x0, 15, x1, 15 + sk, "#aab2cc");
    line(x0, 5, x0, 15, "#e4ecfc");
    line(x1, 5 - sk, x1, 15 + sk, "#e4ecfc");
    if (w > 4) {
      rect(x1 - 1, 9, 1, 4, "#ffffff");
      const gl = lit ? "#f0e0ff" : "#d8f0ff";
      put(6, 8, gl); put(7, 7, gl); put(8, 6, gl);
    }
    if (lit) {
      [[7, 8], [15, 6], [12, 13], [16, 13]].forEach(([x, y], i) => {
        const p = (t + i * 5) % 12;
        if (p < 8) spark(x, y, p < 2 || p > 5 ? 0 : 1, i % 2 ? "#e0c8ff" : "#a8e8ff", "#ffffff");
      });
      for (let k = 0; k < 4; k++) {
        fx(2, 5 + k * 4 + (t % 4 >> 1), "#a878ff");
        fx(21, 5 + k * 4 + ((t + 2) % 4 >> 1), "#a878ff");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return uv_dish_sterilizer_8bit;
},
function(){
const water_brush_8bit = (() => {
  // 水を含む携帯水筆　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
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
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 胴を押すと穂先から水がにじみ、色の輪がふわっと広がる
    const sq = t >= 10 && t < 30 ? Math.sin((t - 10) / 20 * Math.PI) : 0;
    ell(10.5, 18.5, 8, 2.8, "#fffdf6");
    const q = (t - 16 + 48) % 48;
    [["#48b8f0", 0], ["#f078b0", 7], ["#a880f0", 14]].forEach(([col, d]) => {
      const a = q - d;
      if (a < 0 || a >= 24) return;
      const rx = 2 + a * 0.24, ry = 0.9 + a * 0.08;
      for (let i = 0; i < 40; i++) {
        const th = i / 40 * Math.PI * 2;
        put(10.5 + Math.cos(th) * rx * 0.95, 18.4 + Math.sin(th) * ry * 0.85, col);
      }
    });
    rect(7, 18, sq > 0.4 ? 4 : 2, 1, "#48b8f0");
    // 軸に沿った座標で筆を塗る（穂先→尻）
    for (let y = 2; y < 20; y++) {
      for (let x = 6; x < 22; x++) {
        const u = ((x - 7) - (y - 17)) / 2, v = (x - 7) + (y - 17);
        if (u < 0 || u > 13.5) continue;
        const av = Math.abs(v);
        let c = null;
        if (u < 4) {
          if (av <= 0.6 + u * 0.4) c = u < 1.5 ? "#48b8f0" : v < 0 ? "#9880a8" : "#40304c";
        } else if (u < 5.5) {
          if (av <= 2) c = v < 0 ? "#58a0e8" : "#2858a0";
        } else if (u < 11.5) {
          const half = u >= 7 && u <= 9.5 && sq > 0.45 ? 1 : 2;
          if (av <= half) c = v < -0.5 ? "#ffffff" : v > 1 ? "#8cb4d0" : "#6cc8f4";
          if (c === "#6cc8f4" && (Math.floor(u * 2) - Math.floor(t / 3) + 48) % 6 === 0) c = "#e4f8ff";
        } else if (av <= 2) {
          c = v < 0 ? "#58a0e8" : "#2858a0";
        }
        if (c) put(x, y, c);
      }
    }
    if (sq > 0.1) {
      const dy = Math.floor(((t - 10) % 8) / 3);
      rect(5, 14 + dy, 1, 2, "#80d8ff");
      fx(12, 8, "#f08848"); fx(11, 7, "#f08848");
      fx(19, 11, "#f08848"); fx(20, 12, "#f08848");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return water_brush_8bit;
},
function(){
const rail_switch_lever_8bit = (() => {
  // 線路の手動転てつてこ　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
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
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // てこを倒すと細いレールの先がかちりと横へ切り替わる
    const k = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const sw = Math.round(k * 2);
    const clack = (t >= 18 && t < 23) || (t >= 40 && t < 45);
    poly([[4, 7], [9, 7], [10, 21], [3, 21]], "#6e6a78");
    for (let i = 0; i < 26; i++) {
      const x = 3 + (i * 37) % 8, y = 8 + (i * 23) % 14;
      if (g[y * S + x]) put(x, y, i % 2 ? "#948e9a" : "#4c4854");
    }
    for (const [y, x0, w] of [[9, 3, 8], [13, 3, 8], [17, 3, 9], [20, 3, 9]]) {
      rect(x0, y, w, 1, "#b07838");
    }
    line(4 + sw, 7, 4, 21, "#ffffff");
    line(7 + sw, 7, 8, 21, "#ffffff");
    line(8 + sw, 16, 13, 18, "#c8d0e0");
    // 台座とてこ
    rect(12, 17, 8, 4, "#484858");
    rect(12, 17, 8, 1, "#9c9cb0");
    put(13, 19, "#e8e8f0"); put(18, 19, "#e8e8f0");
    const a = -0.45 + k * 0.85 + (clack ? (t % 2 ? 0.08 : -0.05) : 0);
    const px = 16, py = 16, ux = Math.sin(a), uy = -Math.cos(a);
    line(px, py, px + ux * 7, py + uy * 7, "#c8d0e4");
    line(px + 1, py, px + 1 + ux * 7, py + uy * 7, "#585c70");
    const ex = px + ux * 7, ey = py + uy * 7;
    line(ex, ey, ex + ux * 2.5, ey + uy * 2.5, "#ff6a50");
    line(ex + 1, ey, ex + 1 + ux * 2.5, ey + uy * 2.5, "#c02820");
    const wx = Math.round(px + ux * 4.5), wy = Math.round(py + uy * 4.5);
    ell(wx + 0.5, wy, 2.2, 2.4, "#262636");
    put(wx - 1, wy - 1, "#80809c");
    rect(wx, wy, 2, 1, "#ffd23c");
    if (clack) {
      fx(4 + sw, 4, "#ffcb3d"); fx(3 + sw, 3, "#ffcb3d");
      fx(8 + sw, 4, "#ffcb3d"); fx(9 + sw, 3, "#ffcb3d");
      fx(6 + sw, 4, "#ffcb3d"); fx(6 + sw, 3, "#ffcb3d");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return rail_switch_lever_8bit;
},
function(){
const konaki_jiji_8bit = (() => {
  // 重くなる子泣きじじい　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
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
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 泣き声の波を出しながら、石のように重く灰色に沈む
    const stone = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 42 ? 1 : 1 - (t - 41) / 7;
    const sink = Math.round(stone * 2);
    const cry = t < 24;
    const b = cry ? Math.floor(t / 3) % 2 : 0;
    const oy = sink + b;
    poly([[8, 12 + oy], [15, 12 + oy], [18, 17 + oy], [18, 19], [5, 19], [5, 17 + oy]], "#c49440");
    for (let x = 6; x < 19; x += 2) {
      line(x, 15 + oy, x, 19, "#96682a");
      put(x, 20, "#ecc460");
    }
    rect(7, 14 + oy, 10, 1, "#7a4c1c");
    rect(7, 20, 3, 1, "#f0b890");
    rect(14, 20, 3, 1, "#f0b890");
    // 頭
    rect(4, 7 + oy, 2, 3, "#e09c7c");
    rect(18, 7 + oy, 2, 3, "#e09c7c");
    ell(11.5, 8 + oy, 6.2, 5, "#f8c4a0");
    rect(9, 4 + oy, 5, 1, "#ffdec0");
    for (const [x, y] of [[5, 5], [6, 4], [4, 6], [18, 5], [17, 4], [19, 6]]) put(x, y + oy, "#f4f4f8");
    put(11, 3 + oy, "#ffffff"); put(12, 3 + oy, "#ffffff");
    put(10, 5 + oy, "#c88468"); put(11, 5 + oy, "#c88468"); put(12, 5 + oy, "#c88468"); put(13, 5 + oy, "#c88468");
    rect(7, 6 + oy, 3, 1, "#ffffff");
    rect(14, 6 + oy, 3, 1, "#ffffff");
    if (cry) {
      for (const [x, y] of [[7, 7], [8, 8], [9, 8], [7, 9], [16, 7], [15, 8], [14, 8], [16, 9]]) put(x, y + oy, K);
      rect(10, 10 + oy, 4, 3, "#7a1828");
      rect(11, 12 + oy, 2, 1, "#f06070");
      put(10, 10 + oy, "#ffffff");
      const d = Math.floor((t % 8) / 2);
      rect(7, 10 + oy, 1, 2, "#80d0ff");
      put(6, 11 + d + oy, "#80d0ff");
      rect(16, 10 + oy, 1, 2, "#80d0ff");
      put(17, 11 + ((d + 2) % 4) + oy, "#80d0ff");
    } else {
      rect(7, 8 + oy, 3, 1, K);
      rect(14, 8 + oy, 3, 1, K);
      rect(10, 11 + oy, 4, 1, "#7a1828");
      put(9, 12 + oy, "#7a1828"); put(14, 12 + oy, "#7a1828");
    }
    rect(11, 9 + oy, 2, 1, "#c07860");
    put(8, 10 + oy, "#f8908a"); put(15, 10 + oy, "#f8908a");
    rect(8, 15 + oy, 2, 2, "#ffdec0");
    rect(14, 15 + oy, 2, 2, "#ffdec0");
    if (stone > 0) {
      const level = 22 - stone * 22;
      for (let i = 0; i < S * S; i++) {
        const c = g[i];
        if (!c || c === K || Math.floor(i / S) < level) continue;
        const n = parseInt(c.slice(1), 16);
        const v = ((n >> 16) * 3 + ((n >> 8) & 255) * 5 + (n & 255) * 2) / 10;
        g[i] = v > 215 ? "#d4d6dc" : v > 170 ? "#aeb0ba" : v > 125 ? "#888a96" : v > 80 ? "#646674" : "#444654";
      }
    }
    rect(3, 21, 18, 1, "#8c7048");
    if (stone > 0.6) {
      const r = Math.floor((t % 6) / 2);
      fx(3, 19 - r, "#a8a0a0"); fx(20, 19 - r, "#a8a0a0");
      put(13, 4 + oy, "#444654"); put(12, 5 + oy, "#444654"); put(13, 6 + oy, "#444654");
    }
    if (cry) {
      const p = Math.floor((t % 8) / 4);
      const col = p ? "#b090f0" : "#8060d0";
      for (const [x, y] of [[3, 5], [2, 6], [2, 7], [2, 8], [3, 9]]) {
        fx(x + 1 - p, y + 2 * p, col);
        fx(22 - x + p, y + 2 * p, col);
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return konaki_jiji_8bit;
},
function(){
const butcher_shopkeeper_8bit = (() => {
  // 精肉店の店主　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 縞の前掛けの店主が包丁を手に、包み紙の肉を差し出して笑う
    const bob = Math.sin(t / 24 * Math.PI * 2) > 0.4 ? 1 : 0;
    const give = Math.round((1 - Math.cos(t / 48 * Math.PI * 2)) / 2);
    rect(9, 19, 2, 1, "#2c3860"); rect(13, 19, 2, 1, "#2c3860");
    rect(8, 20, 3, 2, "#6c442c"); rect(13, 20, 3, 2, "#6c442c");
    rect(8, 13 + bob, 8, 6 - bob, "#eef2fa");
    for (let x = 9; x < 15; x += 2) rect(x, 14 + bob, 1, 5 - bob, "#3458a8");
    rect(8, 15 + bob, 8, 1, "#203470");
    // 包丁
    line(8, 14 + bob, 5, 15 + bob, "#eef2fa");
    rect(3, 7 + bob, 4, 6, "#c8d2e4");
    rect(3, 7 + bob, 1, 6, "#ffffff");
    put(5, 8 + bob, "#3c4664");
    rect(5, 13 + bob, 2, 2, "#70401c");
    rect(4, 14 + bob, 2, 2, "#f8bc94");
    // 顔と帽子
    rect(8, 7 + bob, 8, 6, "#f8bc94");
    rect(7, 9 + bob, 1, 2, "#e29474"); rect(16, 9 + bob, 1, 2, "#e29474");
    rect(8, 7 + bob, 8, 1, "#6c3c18");
    put(8, 8 + bob, "#6c3c18"); put(15, 8 + bob, "#6c3c18");
    rect(8, 3 + bob, 8, 4, "#eef2fa");
    rect(7, 3 + bob, 1, 2, "#eef2fa"); rect(16, 3 + bob, 1, 2, "#c8d2e4");
    rect(9, 3 + bob, 3, 1, "#ffffff");
    rect(8, 6 + bob, 8, 1, "#3458a8");
    const smile = t >= 16 && t < 40;
    if (smile) {
      for (const x of [9, 13]) { put(x, 10 + bob, K); put(x + 1, 9 + bob, K); put(x + 2, 10 + bob, K); }
    } else {
      rect(10, 9 + bob, 1, 2, K); rect(13, 9 + bob, 1, 2, K);
    }
    put(8, 11 + bob, "#f88880"); put(15, 11 + bob, "#f88880");
    rect(10, 11 + bob, 4, 1, "#ffffff");
    rect(11, 12 + bob, 2, 1, "#8a1c28");
    // 差し出す肉
    const mx = give, my = bob + give;
    line(15, 14 + bob, 16 + mx, 16 + my, "#eef2fa");
    rect(14 + mx, 13 + my, 6, 4, "#e8c88c");
    rect(14 + mx, 16 + my, 6, 1, "#c8a064");
    rect(15 + mx, 13 + my, 4, 3, "#e04458");
    put(16 + mx, 14 + my, "#ffe8e0"); put(17 + mx, 14 + my, "#ff8c94");
    rect(16 + mx, 17 + my, 2, 1, "#f8bc94");
    if (t % 24 < 6) spark(3, 8 + bob, t % 24 < 2 || t % 24 > 3 ? 0 : 1, "#fff09a", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return butcher_shopkeeper_8bit;
},
function(){
const body_temp_gauge_8bit = (() => {
  // 寒暖の体温ゲージ　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 雪と太陽の間を針が揺れ、端で青や赤に点滅する
    const v = Math.max(-1, Math.min(1, Math.sin(t / 48 * Math.PI * 2) * 1.15));
    const blink = Math.floor(t / 3) % 2 === 0;
    const cold = v <= -0.98 && blink, hot = v >= 0.98 && blink;
    rect(3, 6, 18, 13, cold ? "#40a8ff" : hot ? "#ff4838" : "#8890b0");
    rect(3, 6, 18, 1, cold ? "#c0ecff" : hot ? "#ffc0a0" : "#d8dcf0");
    rect(4, 7, 16, 11, "#28284c");
    const cols = ["#3480f0", "#30c8e0", "#38c868", "#f8b820", "#f04830"];
    const starts = [4, 7, 10, 14, 17, 20];
    for (let i = 0; i < 5; i++) {
      rect(starts[i], 14, starts[i + 1] - starts[i], 3, cols[i]);
    }
    // 雪の結晶
    const sc = cold ? "#ffffff" : "#90d8ff";
    for (let k = -2; k <= 2; k++) { put(7 + k, 10, sc); put(7, 10 + k, sc); }
    for (const [x, y] of [[5, 8], [9, 8], [5, 12], [9, 12], [6, 9], [8, 9], [6, 11], [8, 11]]) put(x, y, sc);
    put(7, 10, "#ffffff");
    // 太陽
    const ray = Math.floor(t / 6) % 2;
    const rays = ray ? [[14, 8], [18, 8], [14, 12], [18, 12]] : [[16, 8], [16, 12], [14, 10], [18, 10]];
    for (const [x, y] of rays) put(x, y, "#ffa828");
    rect(15, 9, 3, 3, hot ? "#ff6830" : "#ffd840");
    put(16, 10, "#fff8b0");
    // 針
    const nx = Math.round(11.5 + v * 6.4);
    rect(nx - 1, 12, 3, 1, "#f4f6ff");
    rect(nx, 13, 1, 4, "#ffffff");
    rect(8, 20, 8, 2, "#a4a8c8");
    rect(8, 20, 8, 1, "#dce0f4");
    rect(6, 3, 3, 3, cold ? "#90d8ff" : "#34549c");
    put(6, 3, cold ? "#ffffff" : "#7890c8");
    rect(15, 3, 3, 3, hot ? "#ff9070" : "#8c3c44");
    put(15, 3, hot ? "#ffffff" : "#c07880");
    if (cold) { spark(3, 3, 1, "#90d8ff", "#ffffff"); spark(3, 20, 1, "#90d8ff", "#ffffff"); }
    if (hot) { spark(20, 3, 1, "#ff8060", "#fff0b0"); spark(20, 20, 1, "#ff8060", "#fff0b0"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return body_temp_gauge_8bit;
},
function(){
const mizugumo_8bit = (() => {
  // 忍びの水上歩行具　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 木の輪の浮き板二枚。紐が揺れ、水面に交互の波紋が広がる
    ell(11.5, 12, 9, 8.6, "#48a4d8");
    ell(10, 10.5, 6, 4.5, "#5cb8e4");
    for (let i = 0; i < 6; i++) {
      const x = 4 + (i * 9) % 14, y = 5 + (i * 5) % 14;
      const d = Math.round(Math.sin(t / 24 * Math.PI * 2 + i));
      if (g[y * S + x + d] && g[y * S + x + d + 1]) rect(x + d, y, 2, 1, "#98e0f8");
    }
    function float(cx, cy, phase) {
      const p = (t + phase) % 48;
      const press = p < 24 ? Math.sin(p / 24 * Math.PI) : 0;
      const y = cy + Math.round(press);
      if (p < 36) {
        const a = p % 18;
        const rx = 6 + a * 0.12, ry = 4.4 + a * 0.08;
        for (let i = 0; i < 48; i++) {
          const th = i / 48 * Math.PI * 2;
          const x = Math.round(cx + Math.cos(th) * rx), yy = Math.round(cy + Math.sin(th) * ry);
          if (g[yy * S + x]) put(x, yy, a < 10 ? "#e4f8ff" : "#98e0f8");
        }
      }
      ell(cx, y, 5.6, 4.1, "#251728");
      ell(cx, y + 1, 4.6, 3.1, "#6a3814");
      ell(cx, y, 4.6, 3.1, "#c88434");
      ell(cx, y, 2.8, 1.8, "#2c6898");
      put(cx - 3, y - 2, "#f0b458"); put(cx - 2, y - 2, "#f0b458");
      put(cx - 4, y, "#5a2c10"); put(cx + 4, y, "#5a2c10"); put(cx, y + 3, "#5a2c10"); put(cx, y - 3, "#5a2c10");
      const sway = Math.round(Math.sin(t / 12 * Math.PI * 2 + phase) * 0.8);
      rect(cx - 1, y, 3, 1, "#f0b458");
      line(cx - 3, y - 1, cx - 1 + sway, y - 2, "#f4ecd0");
      line(cx + 3, y - 1, cx + 1 + sway, y - 2, "#f4ecd0");
      put(cx, y - 1, "#f4ecd0");
      put(cx, y, "#e03838");
      put(cx + sway, y + 1, "#e03838");
    }
    float(9, 8, 0);
    float(14, 16, 24);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mizugumo_8bit;
},
function(){
const tonometer_puff_8bit = (() => {
  // 眼圧検査の空気噴射器　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 緑の目印が点滅し、空気がぷしゅっと出て輪が広がる
    const puff = t >= 20 && t < 40 ? t - 20 : -1;
    const kick = puff >= 0 && puff < 4 ? 1 : 0;
    rect(3, 20, 18, 2, "#78849e");
    rect(3, 20, 18, 1, "#b0bcd4");
    // あご台
    rect(3, 4, 2, 16, "#e2e8f2"); rect(8, 4, 2, 16, "#b8c0d4");
    rect(3, 3, 7, 2, "#4484c0"); rect(3, 3, 7, 1, "#90c4ec");
    rect(5, 6, 3, 2, "#48a8b0");
    rect(3, 15, 7, 2, "#2c5c94");
    rect(4, 15, 5, 1, "#ffffff");
    // 本体
    rect(16, 16, 3, 4, "#b8c0d4");
    const k = kick;
    rect(14 + k, 5, 6, 12, "#e2e8f2");
    rect(14 + k, 5, 6, 1, "#ffffff");
    rect(14 + k, 16, 6, 1, "#8890a8");
    rect(16 + k, 7, 4, 5, "#243c60");
    const h = Math.floor(t / 4) % 3;
    put(16 + k, 10, "#60ffc0"); put(17 + k, 9 - (h === 1 ? 1 : 0), "#60ffc0"); put(18 + k, 10 - (h === 2 ? 2 : 0), "#60ffc0"); put(19 + k, 10, "#60ffc0");
    put(17 + k, 14, "#ff6058"); put(19 + k, 14, "#ffd040");
    // レンズ
    rect(12 + k, 6, 3, 8, "#505c78");
    rect(12 + k, 7, 2, 6, "#1c5484");
    put(12 + k, 7, "#e0f8ff");
    const on = Math.floor(t / 6) % 2 === 0;
    rect(12 + k, 9, 2, 2, on ? "#60ff70" : "#208848");
    if (on) { fx(11 + k, 9, "#a0ffa0"); fx(11 + k, 10, "#a0ffa0"); }
    rect(12 + k, 15, 3, 2, "#8890b0");
    if (puff >= 0) {
      const x = 11 - Math.min(5, Math.floor(puff / 3));
      const r = 1 + Math.min(3, Math.floor(puff / 4));
      const col = puff < 12 ? "#ffffff" : "#a8d8f8";
      for (let i = 0; i < 24; i++) {
        const th = i / 24 * Math.PI * 2;
        put(x + Math.cos(th) * r * 0.6, 14 + Math.sin(th) * r, col);
      }
      if (puff < 8) { fx(11, 17, "#70b8f0"); fx(10, 18, "#70b8f0"); fx(11, 12, "#70b8f0"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tonometer_puff_8bit;
},
function(){
const fax_machine_8bit = (() => {
  // 受話器付きファックス　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 通信灯が点滅し、絵の描かれた紙がゆっくり出てくる
    const u = (t + 30) % 48;
    const out = u < 36 ? Math.floor(u * 9 / 35) : u < 44 ? 9 : 9 - (u - 43) * 2;
    const len = Math.max(1, Math.min(9, out));
    const top = 12 - len;
    rect(9, top, 10, len, "#fcfcff");
    const pic = ["........", "......o.", "..r..ooo", ".rrr..o.", "rrrrr...", ".yby..g.", ".ybyggg."];
    const pal = { o: "#ff9828", r: "#e04848", y: "#f8c860", b: "#8a5028", g: "#48a840" };
    for (let j = 0; j < pic.length; j++) {
      for (let i = 0; i < 8; i++) if (pic[j][i] !== "." && top + 1 + j < 12) put(10 + i, top + 1 + j, pal[pic[j][i]]);
    }
    rect(5, 21, 2, 1, "#6c5840"); rect(18, 21, 2, 1, "#6c5840");
    rect(4, 12, 16, 9, "#ecdcb0");
    rect(4, 12, 16, 1, "#fff8da");
    rect(4, 20, 16, 1, "#c8b488");
    rect(9, 12, 10, 1, "#4c3c2c");
    // 受話器
    rect(8, 13, 1, 7, "#a89470");
    rect(4, 10, 3, 10, "#ecdcb0");
    rect(3, 9, 4, 3, "#fff8da");
    rect(3, 17, 4, 3, "#fff8da");
    put(4, 10, "#9c8864"); put(4, 18, "#9c8864");
    rect(6, 12, 1, 5, "#c8b488");
    // 画面とボタン
    rect(10, 14, 6, 3, "#387060");
    const n = Math.floor(t / 4) % 4;
    for (let k = 0; k < 3; k++) put(11 + k * 2, 15, k <= n ? "#b0f0c0" : "#20483c");
    for (let r = 0; r < 1; r++) {
      for (let c = 0; c < 4; c++) {
        put(10 + c * 2, 18, t % 48 < 8 && (t >> 1) === c ? "#ffc040" : "#585c70");
      }
    }
    rect(17, 14, 2, 2, "#58e088");
    const blink = Math.floor(t / 4) % 2 === 0;
    put(17, 18, blink ? "#60ff80" : "#286848");
    put(18, 18, blink ? "#783030" : "#ff5848");
    if (blink) spark(17, 18, 1, "#b0ffc0", "#60ff80");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return fax_machine_8bit;
},
function(){
const captain_cabin_8bit = (() => {
  // 帆船の船長室　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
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
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 船の揺れで海が傾き、吊りランプの光が動く船長室
    const roll = Math.sin(t / 48 * Math.PI * 2);
    const lx = 12 + Math.round(roll * 2);
    rect(3, 3, 18, 18, "#64301a");
    for (let x = 4; x < 21; x += 3) rect(x, 5, 1, 12, "#4a2010");
    rect(3, 3, 18, 2, "#8c4c28");
    rect(3, 17, 18, 4, "#8a4c24");
    rect(3, 19, 18, 1, "#3c1c10");
    for (let y = 6; y <= 12; y++) {
      for (let x = 5; x <= 18; x++) {
        if (y === 6 && (x < 8 || x > 15)) continue;
        const horizon = 9 + Math.round(roll * (x - 11.5) * 0.22);
        let c = y < horizon ? (y < horizon - 1 ? "#68b0f0" : "#d8f0ff") : y === horizon ? "#3890c8" : "#2470a8";
        if (y > horizon && (x + Math.floor(t / 4) + y * 3) % 6 === 0) c = "#a8e8f0";
        put(x, y, c);
      }
    }
    for (const x of [8, 15]) rect(x, 6, 1, 7, "#c8883c");
    rect(5, 13, 14, 1, "#f8cc78");
    // 地図の卓
    rect(6, 20, 2, 1, "#3c1c10"); rect(16, 20, 2, 1, "#3c1c10");
    poly([[6, 15], [17, 15], [19, 17], [4, 17]], "#a86428");
    rect(4, 18, 16, 1, "#5a2c10");
    rect(7, 15, 8, 3, "#f4dca4");
    put(8, 16, "#5a9868"); put(9, 16, "#5a9868"); put(11, 17, "#d04038"); put(12, 16, "#d04038"); put(13, 16, "#d04038");
    rect(16, 15, 2, 2, "#ffcb3d");
    put(16 + Math.round((roll + 1) / 2), 15, "#d02432");
    // 吊りランプ
    line(12, 5, lx, 7, "#d8c088");
    rect(lx - 1, 7, 3, 1, "#cf8d1e");
    rect(lx - 1, 8, 3, 3, "#ffe060");
    put(lx, t % 6 < 3 ? 9 : 8, "#ffffff");
    put(lx, t % 6 < 3 ? 8 : 9, "#fff8c0");
    rect(lx - 1, 11, 3, 1, "#cf8d1e");
    for (const [dx, dy] of [[-3, 7], [-3, 10], [3, 7], [3, 10], [0, 12]]) fx(lx + dx, dy + (t % 12 < 6 ? 0 : 1), "#ffe490");
    rect(3, 5, 1, 12, "#3c1c10"); rect(20, 5, 1, 12, "#3c1c10");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return captain_cabin_8bit;
}
]);
