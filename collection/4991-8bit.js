window.pixelBatch("4991-8bit",[
function(){
const hair_follicle_8bit = (() => {
  // 毛根の断面　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const beat = f % 12 < 3 ? 1 : 0;
    rect(2, 9, 19, 1, "#e8a47c");
    rect(2, 10, 19, 1, "#ffd0a8");
    rect(2, 11, 19, 1, "#d87c7c");
    rect(2, 12, 19, 7, "#f49a9c");
    rect(2, 19, 19, 2, "#e8b040");
    for (let x = 3; x <= 19; x += 3) { put(x, 19, "#ffe068"); put(x + 1, 20, "#f8c438"); }
    line(2, 16, 6, 15, "#d02c3c"); line(6, 15, 11, 19, "#d02c3c");
    line(2, 17, 5, 17, "#4464c8"); line(5, 17, 9, 19, "#4464c8");
    for (const [x, y] of [[4, 13], [6, 12], [17, 16], [19, 14]]) put(x, y, "#d46478");
    line(9, 9, 12, 15, "#b85068", 3);
    sep(() => {
      ell(13, 15, 3 + beat * 0.5, 2.8 + beat * 0.5, "#dc7884");
      ell(13, 15, 1.6, 1.4, "#5c2c2c");
    });
    sep(() => { rect(12, 17, 3, 2, "#e43c50"); put(12, 17, "#ff8088"); });
    sep(() => {
      rect(15, 11, 3, 3, "#ffd83c"); rect(17, 12, 3, 3, "#e8b418"); rect(16, 10, 2, 1, "#fff48c");
      put(15, 11, "#fff48c"); put(14, 12, "#ffd83c");
    });
    const g1 = f < 36 ? f / 36 : (48 - f) / 12;
    const top = 6 - Math.round(4 * g1);
    const lean = Math.round(Math.sin(ph));
    sep(() => {
      line(12, 14, 9, 8, "#2a2030", 2);
      line(9, 8, 7 + lean, top, "#2a2030", 2);
    });
    line(12, 14, 9, 8, "#80708c"); put(8, 7, "#80708c");
    put(3, 9, "#ffe4cc"); put(4, 9, "#ffe4cc"); put(16, 9, "#ffe4cc"); put(17, 9, "#ffe4cc");
    if (beat) { spark(9, 16, "#ffb0b8"); spark(18, 18, "#ffb0b8"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hair_follicle_8bit;
},
function(){
const bungee_tower_8bit = (() => {
  // バンジージャンプ台　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    rect(2, 20, 19, 1, "#449c44");
    rect(13, 20, 7, 1, "#4cb4e8");
    line(3, 19, 5, 6, "#c84428"); line(9, 19, 7, 6, "#c84428");
    for (const y of [8, 12, 16]) { line(4, y, 8, y + 3, "#f06c34"); line(8, y, 4, y + 3, "#f06c34"); rect(4, y, 5, 1, "#ffa45c"); }
    sep(() => {
      rect(2, 4, 11, 1, "#f4f6ff"); rect(2, 5, 11, 1, "#707898");
      rect(13, 4, 5, 1, "#b4bcd8");
    });
    rect(5, 2, 1, 2, "#707898"); rect(6, 2, 3, 1, "#ffd83c"); put(6, 3, "#ffd83c");
    let y;
    if (f < 12) y = 5 + (f / 11) ** 2 * 8;
    else if (f < 38) { const t = f - 12; y = 9.5 + 3.5 * Math.cos(t * Math.PI / 6.5) * Math.exp(-t / 18); }
    else { const t = (f - 38) / 10; const a = 9.5 + 3.5 * Math.cos(26 * Math.PI / 6.5) * Math.exp(-26 / 18); y = a + (5 - a) * t; }
    y = Math.round(y);
    const x = 16 + (f >= 12 && f < 38 ? Math.round(1.4 * Math.sin((f - 12) / 5) * Math.exp(-(f - 12) / 20)) : 0);
    for (let yy = 5; yy <= y; yy++) {
      const u = (yy - 5) / Math.max(1, y - 5);
      const zig = y < 9 ? (yy % 2 ? 1 : -1) : 0;
      put(Math.round(16 + (x - 16) * u) + zig, yy, yy % 2 ? "#f8d038" : "#c89820");
    }
    const arm = f % 8 < 4 ? 0 : 1;
    sep(() => {
      rect(x, y + 1, 1, 2, "#3c5cb0");
      rect(x - 1, y + 2, 3, 3, "#e43c44");
      put(x - 2, y + 3, "#f8c49a"); put(x - 3, y + 4 + arm, "#f8c49a");
      put(x + 2, y + 3, "#f8c49a"); put(x + 3, y + 5 - arm, "#f8c49a");
      rect(x - 1, y + 5, 3, 1, "#f8c49a");
      rect(x - 1, y + 6, 3, 1, "#ffd83c");
    });
    if (f >= 6 && f < 14) for (const s of [-4, 4]) { fx(x + s, y - 3, "#8cc8f0"); fx(x + s, y - 2, "#8cc8f0"); fx(x + s, y - 1, "#8cc8f0"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bungee_tower_8bit;
},
function(){
const electric_mosquito_coil_8bit = (() => {
  // 液体蚊取り器　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    ell(8, 19, 6, 1, "#dce2f4");
    rect(3, 12, 11, 7, "#f4f6ff");
    rect(12, 12, 2, 7, "#b8c0dc");
    rect(4, 10, 9, 2, "#ffffff");
    rect(11, 10, 2, 2, "#dce2f4");
    rect(6, 8, 5, 2, "#dce2f4");
    rect(6, 9, 5, 1, "#586488");
    sep(() => rect(5, 14, 7, 5, "#b4e0ec"));
    for (let x = 5; x <= 11; x++) {
      const top = 15 + Math.round(0.6 + 0.6 * Math.sin(x * 0.9 + ph * 2));
      put(x, top, "#d8fff4");
      for (let y = top + 1; y <= 18; y++) put(x, y, x > 10 ? "#4c9cb0" : "#74d0c4");
    }
    rect(8, 14, 1, 4, "#8a6c50");
    put(6 + Math.floor(f / 16) * 2, 18 - Math.floor((f % 16) / 6), "#ffffff");
    put(5, 14, "#ffffff");
    const lit = f % 16 < 12;
    sep(() => { rect(7, 11, 3, 2, lit ? "#34e070" : "#1c9450"); put(7, 11, lit ? "#b4ffc8" : "#54c87c"); });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 2 + p * 4.5;
      for (let a = -2.4; a <= -0.7; a += 0.8 / r) fx(8 + Math.cos(a) * r, 8 + Math.sin(a) * r, p < 0.5 ? "#6cc8e8" : "#a8e0f4");
    }
    const u = f / 48;
    const mx = Math.round(17 + 1.6 * Math.sin(u * Math.PI));
    const my = Math.round(12 - 6 * Math.sin(u * Math.PI) + Math.sin(ph * 5));
    const w = f % 4 < 2;
    sep(() => {
      rect(mx - 1, my, 3, 2, "#443c54"); rect(mx - 2, my - 1, 2, 2, "#74688c");
      put(mx, my - (w ? 3 : 2), "#d4ecff"); put(mx + 1, my - (w ? 3 : 2), "#d4ecff"); put(mx, my - 1, "#d4ecff");
    });
    put(mx - 2, my - 1, "#ff5c4c");
    fx(mx - 3, my + 1, "#251728"); fx(mx - 1, my + 3, "#251728"); fx(mx + 1, my + 3, "#251728");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_mosquito_coil_8bit;
},
function(){
const hirezake_8bit = (() => {
  // 炙りひれ酒　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const t = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    const lift = Math.round(6 * t);
    ell(11, 19, 8, 1.2, "#c8884c");
    rect(5, 20, 13, 1, "#9c5c2c");
    sep(() => {
      rect(5, 11, 13, 6, "#40589c");
      rect(6, 17, 11, 2, "#40589c");
      rect(15, 12, 3, 5, "#2c3c6c");
      rect(6, 12, 1, 4, "#a4c0f0");
      rect(5, 14, 13, 1, "#e4e8f4");
      for (let x = 8; x <= 16; x += 3) { put(x, 17, "#c8d4f4"); put(x + 1, 16, "#c8d4f4"); }
    });
    rect(5, 10, 13, 1, "#6484c4");
    rect(6, 11, 11, 1, "#ffc83c");
    put(7, 11, "#fff4b0"); put(8, 11, "#ffe884");
    if (lift > 1) sep(() => {
      art(12, 4, [
        "....bbb",
        "d.dbbbb",
        "ddblbb.",
        ".dblbl.",
        ".bblbl.",
        ".blblb.",
        "bblbb.."
      ], { d: "#3c1c10", b: "#b87430", l: "#e8b464" });
    });
    if (t > 0.9) {
      const k = f - 16;
      const h = k < 4 ? 1 + k : k > 14 ? Math.max(1, 5 - (k - 14)) : 4 + (f % 2);
      const s = [0, 1, 0, -1][f % 4];
      sep(() => {
        rect(7, 9, 6, 2, "#2c74f0");
        line(7, 9, 7 + s, 10 - h, "#2c74f0");
        line(10, 9, 10 + s, 9 - h, "#2c74f0", 2);
        line(9, 10, 9 + s, 10 - h, "#5cd0ff", 2);
        rect(9, 9, 3, 2, "#e0fcff");
      });
    }
    const ly = 10 - lift, lx = 11 - Math.round(2 * t);
    sep(() => {
      rect(lx - 6, ly - 1, 13, 2, "#40589c");
      rect(lx - 4, ly - 2, 9, 1, "#6484c4");
      rect(lx - 6, ly, 13, 1, "#e4e8f4");
      rect(lx - 2, ly - 3, 5, 1, "#2c3c6c");
      rect(lx - 1, ly - 4, 3, 1, "#6484c4");
      put(lx - 4, ly - 1, "#a4c0f0");
    });
    for (const [x, k] of [[2, 12], [20, 0]]) {
      const p = ((f + k) % 24) / 24;
      fx(x + Math.round(Math.sin(p * 6.3)), 9 - p * 6, "#ffffff");
      if (p < 0.65) fx(x + Math.round(Math.sin(p * 6.3 + 1)), 10 - p * 6, "#bfc9e0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hirezake_8bit;
},
function(){
const fukusuke_doll_8bit = (() => {
  // 福助人形　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const t = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
    const b = t * t * (3 - 2 * t);
    const d = Math.round(3 * b);
    rect(3, 18, 17, 2, "#e8484c"); rect(4, 20, 15, 1, "#c02838");
    put(2, 19, "#f8c428"); put(2, 20, "#c88c10"); put(20, 19, "#f8c428"); put(20, 20, "#c88c10");
    sep(() => {
      rect(5, 17, 13, 2, "#585884");
      rect(8, 13, 7, 4, "#eef0fa");
      for (const x of [7, 11, 15]) put(x, 18, "#7878a0");
    });
    const sy = 13 + Math.round(1.4 * b);
    sep(() => {
      for (let i = 0; i < 4; i++) {
        rect(3 + i, sy + i, 7 - i, 1, "#20848c");
        rect(13, sy + i, 7 - i, 1, "#20848c");
      }
    });
    rect(3, sy, 6, 1, "#f8d048"); rect(14, sy, 6, 1, "#f8d048");
    put(6, sy + 2, "#f4f6ff"); put(16, sy + 2, "#f4f6ff");
    rect(8, 16, 7, 1, "#e8b838");
    sep(() => { rect(8, 17, 3, 2, "#fcd8bc"); rect(12, 17, 3, 2, "#fcd8bc"); });
    const hy = 8 + d;
    sep(() => { rect(4, hy, 2, 3, "#e8b494"); rect(17, hy, 2, 3, "#e8b494"); });
    sep(() => {
      ell(11, hy, 5.8, 5 - b * 0.6, "#fcd8bc");
      for (let y = hy - 5; y <= hy - 2 + d; y++) {
        for (let x = 5; x <= 17; x++) {
          const edge = Math.abs(x - 11) > 4 ? 1 : 0;
          if (y <= hy - 3 + d + edge && ((x - 11) / 5.8) ** 2 + ((y - hy) / (5 - b * 0.6)) ** 2 <= 1.08) put(x, y, "#2c2440");
        }
      }
    });
    put(8, hy - 3, "#8878a8"); put(9, hy - 4 + Math.round(b), "#8878a8");
    const ky = 2 + d * 2;
    sep(() => { rect(10, ky, 3, 2, "#2c2440"); rect(10, ky + 2, 3, 1, "#f4f6ff"); });
    const ey = hy + Math.round(b);
    for (const x of [8, 13]) {
      if (b > 0.35) rect(x, ey + 2, 2, 1, "#251728");
      else { rect(x, ey, 2, 2, "#251728"); put(x, ey, "#ffffff"); }
    }
    put(7, ey + 2, "#f89090"); put(15, ey + 2, "#f89090");
    rect(10, ey + 3, 3, 1, "#b02830");
    if (f >= 30 && f < 46) {
      const k = f - 30;
      spark(3 + (k >> 3), 7 - (k >> 2), "#ffcf3f");
      spark(19 - (k >> 3), 9 - (k >> 2), "#ffcf3f");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fukusuke_doll_8bit;
},
function(){
const corner_flag_8bit = (() => {
  // コーナーフラッグ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    [[9, 5], [6, 11], [2, 19], [2, 19], [4, 17], [7, 13], [10, 7], [12, 3]].forEach(([x, w], i) => {
      rect(x, 13 + i, w, 1, i % 4 < 2 ? "#52b848" : "#3c9c3c");
    });
    line(2, 16, 8, 17, "#f8fcff"); line(8, 17, 10, 14, "#f8fcff"); line(8, 17, 13, 20, "#f8fcff");
    put(14, 15, "#8ce064"); put(17, 17, "#8ce064"); put(4, 14, "#8ce064");
    rect(4, 16, 3, 1, "#2c7c30");
    sep(() => { rect(5, 4, 1, 13, "#c8d0e8"); rect(4, 2, 3, 2, "#f8c428"); put(4, 2, "#fff09c"); });
    sep(() => {
      for (let x = 6; x <= 15; x++) {
        const u = (x - 6) / 9;
        const wy = Math.round(1.4 * Math.sin((x - 6) * 0.7 - ph * 3) * u);
        const y0 = Math.round(4 + u * 2 + wy), y1 = Math.round(11 - u * 3 + wy);
        for (let y = y0; y <= y1; y++) put(x, y, y - y0 > (y1 - y0) / 2 ? (wy > 0 ? "#b01828" : "#e42c34") : (wy > 0 ? "#d89810" : "#ffcc24"));
      }
    });
    let bx = 11, by = 16, spin = 0;
    if (f >= 14 && f < 34) {
      const u = (f - 14) / 20;
      bx = 11 + 7 * u + 1.5 * Math.sin(u * Math.PI);
      by = 16 - 40 * u * (1 - u) - 3 * u;
      spin = Math.floor(f / 2) % 2;
      for (let k = 1; k <= 3; k++) {
        const v = Math.max(0, u - k * 0.09);
        fx(11 + 7 * v + 1.5 * Math.sin(v * Math.PI), 16 - 40 * v * (1 - v) - 3 * v + 2, k < 2 ? "#e4f2ff" : "#a8c8f0");
      }
    } else if (f >= 34) {
      const u = (f - 34) / 14;
      bx = 18 - 7 * u;
      by = 13 + 3 * u - Math.abs(Math.sin(u * Math.PI * 3)) * 3 * (1 - u);
      spin = Math.floor(f / 2) % 2;
    }
    bx = Math.round(bx); by = Math.round(by);
    sep(() => art(bx - 2, by - 2, spin ? [
      ".kww.",
      "kwwwk",
      "wwkww",
      "kwwwk",
      ".wwk."
    ] : [
      ".www.",
      "wwkww",
      "wkkkw",
      "wwkwv",
      ".vvv."
    ], { w: "#ffffff", v: "#c4cce4", k: "#302840" }));
    if (f >= 13 && f < 18) { spark(8, 16, "#ffcf3f"); fx(7, 19, "#c8e8a8"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return corner_flag_8bit;
},
function(){
const azuki_arai_8bit = (() => {
  // 小豆洗い　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const s = Math.round(Math.sin(ph * 4));
    rect(2, 17, 19, 2, "#46a8dc"); rect(3, 19, 17, 2, "#2c78bc");
    for (let i = 0; i < 4; i++) {
      const x = 2 + (i * 5 + Math.floor(f * 19 / 48)) % 19;
      put(x, 17 + (i % 3), "#d4f6ff"); put(x + 1, 17 + (i % 3), "#d4f6ff");
    }
    for (const x of [3, 19]) sep(() => { ell(x, 16, 1.5, 1.2, "#9894ac"); put(x - 1, 15, "#c4c0d4"); });
    sep(() => { rect(8, 10, 7, 3, "#80582c"); rect(6, 13, 11, 4, "#5c3c1c"); put(10, 11, "#e0d4b4"); put(12, 11, "#e0d4b4"); put(11, 12, "#e0d4b4"); });
    sep(() => { rect(4, 7, 2, 2, "#a8886c"); rect(17, 7, 2, 2, "#a8886c"); });
    sep(() => { ell(11, 7, 5.2, 4.5, "#e8ccac"); rect(9, 3, 4, 1, "#ccaa88"); });
    const wob = Math.round(Math.sin(ph * 2));
    for (const [x, y, dx] of [[6, 5, -1], [16, 5, 1]]) { line(x, y, x + dx * 3, y - 1 + wob, "#eef0fa"); line(x, y + 1, x + dx * 3, y + 3 - wob, "#eef0fa"); }
    put(10, 2, "#eef0fa"); put(12, 2, "#eef0fa");
    const blink = f >= 36 && f < 39;
    for (const x of [7, 13]) {
      if (blink) rect(x, 7, 3, 1, "#251728");
      else { rect(x, 6, 3, 3, "#ffffff"); rect(x + 1 + s, 7, 1, 2, "#251728"); rect(x, 5, 3, 1, "#7c6450"); }
    }
    put(11, 8, "#a8886c");
    rect(9, 10, 5, 2, "#8a2c34"); put(10, 10, "#fffbe8"); put(12, 10, "#fffbe8");
    const zx = 11 + s;
    sep(() => {
      for (let y = 13; y <= 17; y++) {
        const w = y < 15 ? 6 : y < 16 ? 5 : y < 17 ? 4 : 3;
        for (let x = zx - w; x <= zx + w; x++) put(x, y, (x - zx + y) % 2 ? "#a06820" : "#f0c068");
      }
      rect(zx - 6, 13, 13, 1, "#ffe09c");
      for (let x = zx - 4; x <= zx + 4; x++) put(x, 13, x % 2 ? "#e8606c" : "#a82434");
    });
    sep(() => { rect(zx - 7, 13, 2, 2, "#e8ccac"); rect(zx + 6, 13, 2, 2, "#e8ccac"); });
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 3) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      fx(zx + dir * (4 + i + p * 3), 12 - Math.sin(p * Math.PI) * (2 + i % 2) + p * 2, "#e8405c");
      const q = ((f + i * 3 + 6) % 12) / 12;
      fx(11 + dir * (7 + q * 3), 16 - Math.sin(q * Math.PI) * (3 + i % 2), q < 0.5 ? "#e0faff" : "#6cc8f0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return azuki_arai_8bit;
},
function(){
const fez_hat_8bit = (() => {
  // 房付きフェズ帽　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const a = 0.17 * Math.sin(ph);
    const off = y => Math.round(a * (17 - y));
    for (let x = 4; x <= 16; x++) fx(x, 21, "#8a86a4");
    for (let y = 7; y <= 18; y++) {
      const u = (y - 7) / 11;
      const lo = Math.round(5 - u * 2), hi = Math.round(15 + u * 2);
      const x0 = y === 18 ? lo + 2 : lo, x1 = y === 18 ? hi - 2 : hi;
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) / (x1 - x0);
        put(x + off(y), y, k < 0.12 ? "#9c182c" : k < 0.45 ? "#e85058" : k < 0.7 ? "#c42838" : k < 0.88 ? "#9c182c" : "#741022");
      }
    }
    for (let x = 4; x <= 16; x++) put(x + off(16), x < 7 || x > 13 ? 15 : 16, "#741022");
    sep(() => {
      rect(6 + off(5), 5, 9, 1, "#c42838");
      rect(5 + off(6), 6, 11, 1, "#c42838");
      rect(6 + off(7), 7, 9, 1, "#9c182c");
      rect(7 + off(5), 5, 4, 1, "#e85058");
    });
    const sw = -Math.sin(ph - 0.9);
    const top = [10 + off(6), 6];
    const knot = [top[0] + 7, 6];
    const end = [knot[0] + Math.round(Math.sin(sw * 0.75) * 4), knot[1] + Math.round(Math.cos(sw * 0.75) * 5)];
    sep(() => {
      line(top[0], top[1], top[0] + 4, top[1] - 2, "#342840");
      line(top[0] + 4, top[1] - 2, knot[0], knot[1], "#342840");
      line(knot[0], knot[1], end[0], end[1], "#342840");
      rect(top[0] - 1, top[1] - 1, 3, 2, "#64547c");
    });
    const dx = Math.sin(sw);
    sep(() => {
      for (let k = -1; k <= 1; k++) {
        line(end[0], end[1] + 1, end[0] + dx * 5 + k * 1.4, end[1] + 6, k ? "#342840" : "#64547c");
      }
      rect(end[0] - 1, end[1], 3, 2, "#ffd44c"); put(end[0] - 1, end[1], "#fff4ac");
    });
    if (f % 24 < 8) spark(7 + off(10), 10, "#ff9ca0");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fez_hat_8bit;
},
function(){
const blue_flycatcher_8bit = (() => {
  // オオルリ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const sing = f % 24 >= 6 && f % 24 < 18;
    const u = sing ? 1 : 0;
    const open = sing && f % 6 < 4;
    sep(() => {
      line(2, 18, 6, 17, "#84502c", 2); line(6, 17, 13, 17, "#84502c", 2); line(13, 17, 19, 15, "#84502c", 2);
      line(14, 18, 17, 19, "#5c3418");
    });
    for (const [x, y, k] of [[19, 13, 0], [18, 19, 1], [3, 20, 2]]) {
      const w = Math.round(Math.sin(ph + k * 2));
      sep(() => { rect(x - 1 + w, y, 3, 1, "#6cc44c"); put(x + w, y - 1, "#a8e470"); });
    }
    const flick = f % 24 < 4 ? -1 : 0;
    sep(() => { line(7, 13, 2, 17 + flick, "#1c34a4", 2); line(8, 14, 3, 18 + flick, "#101c64"); });
    sep(() => ell(10, 12, 4 + u * 0.5, 4 + u * 0.5, "#2c58dc"));
    sep(() => {
      for (let y = 10; y <= 16; y++) {
        for (let x = 9; x <= 15; x++) {
          if (x + y >= 22 && ((x - 11.5) / (3 + u)) ** 2 + ((y - 13) / (3.2 + u * 0.5)) ** 2 <= 1.05) put(x, y, y > 14 ? "#c8d0e8" : "#ffffff");
        }
      }
    });
    const hy = 7 - u;
    sep(() => ell(12, hy, 3.8, 3.6, "#2c58dc"));
    rect(10, hy - 3, 4, 1, "#9cd4ff"); put(9, hy - 2, "#4c8cf8");
    rect(12, hy + 2, 4, 2, "#18102c"); rect(13, hy + 4, 3, 1 + u, "#18102c"); put(12, hy + 2, "#34284c");
    rect(13, hy - 1, 2, 2, "#141024"); put(13, hy - 1, "#ffffff");
    if (open) {
      sep(() => { rect(16, hy - 1, 2, 1, "#484060"); put(18, hy - 2, "#484060"); rect(16, hy + 2, 2, 1, "#241c38"); put(18, hy + 3, "#241c38"); });
      put(16, hy + 1, "#f07484");
    } else {
      sep(() => { rect(16, hy, 2, 2, "#484060"); put(18, hy + 1, "#241c38"); });
    }
    sep(() => { line(9, 9, 6, 14, "#1c34a4", 2); put(5, 15, "#101c64"); });
    line(9, 10, 7, 14, "#4c8cf8");
    put(9, 17, "#f0a0a8"); put(12, 17, "#f0a0a8");
    for (let i = 0; i < 2; i++) {
      const p = ((f + 18 + i * 24) % 48) / 48;
      const x = 18 + Math.round(Math.sin(p * 7)), y = Math.round(1 + p * 8);
      const c = i ? "#f0589c" : "#ffb024";
      fx(x + 1, y, c); fx(x + 2, y + 1, c); fx(x + 1, y + 1, c); fx(x + 1, y + 2, c); fx(x, y + 2, c);
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return blue_flycatcher_8bit;
},
function(){
const smorrebrod_8bit = (() => {
  // 北欧のオープンサンド　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const w = k => Math.round(Math.sin(ph * 2 + k));
    rect(2, 14, 19, 3, "#4c2818");
    rect(3, 17, 17, 2, "#4c2818");
    rect(6, 19, 11, 2, "#321808");
    rect(2, 14, 19, 1, "#a86c3c");
    rect(3, 15, 17, 1, "#7c4828");
    for (const [x, y] of [[4, 17], [9, 18], [14, 17], [17, 16], [12, 19]]) put(x, y, "#c49464");
    for (const x of [4, 8, 15, 19]) sep(() => { ell(x, 13.5, 2, 1.2, "#48a834"); put(x - 1, 13, "#b8f070"); put(x + 1, 13, "#78d048"); }, "#2c7428");
    const egg = (x, y) => sep(() => {
      art(x - 2, y - 1, [".www.", "wwyww", "vyoyv", ".vvv."], { w: "#ffffff", v: "#e4e6f2", y: "#ffc820", o: "#e88c0c" });
    }, "#8a86a4");
    const shrimp = (x, y, dir) => sep(() => {
      art(x - 2, y - 2, dir > 0 ? [
        ".ppp.",
        "plllp",
        "pd.lp",
        "r..pp"
      ] : [
        ".ppp.",
        "plllp",
        "pl.dp",
        "pp..r"
      ], { p: "#ff7c64", l: "#ffd8c4", d: "#ff9c84", r: "#f4503c" });
    }, "#a83428");
    shrimp(6, 10 + w(1), -1);
    shrimp(16, 10 + w(3), 1);
    shrimp(12, 7 + w(5), 1);
    put(10, 5 + w(5), "#f4503c"); put(9, 4 + w(5), "#f4503c");
    egg(6, 13 + w(0));
    egg(15, 13 + w(2));
    egg(11, 11 + w(4));
    sep(() => {
      art(5, 4 + w(2), [".yyy.", "yllly", "ylyly", "yllly", ".yyy."], { y: "#f8d428", l: "#fff8b4" });
    });
    sep(() => {
      const k = w(1);
      line(15, 8, 16 + k, 2, "#2c7428");
      line(17, 9, 19 + k, 5, "#2c7428");
      for (const [x, y] of [[15 + k, 3], [14, 4], [17 + k, 3], [17, 5], [18 + k, 5], [20 + k, 6], [19, 7]]) put(x, y, "#78d048");
      put(16 + k, 2, "#b8f070"); put(19 + k, 4, "#b8f070");
    }, "#2c7428");
    put(10, 15, "#e42c40"); put(18, 14, "#e42c40");
    [[4, 8], [19, 8], [14, 11], [9, 7]].forEach(([x, y], i) => {
      if ((f + i * 12) % 48 < 8) spark(x, y, "#ffcf3f");
    });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return smorrebrod_8bit;
}
]);
