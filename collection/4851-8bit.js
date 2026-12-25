window.pixelBatch("4851-8bit",[
function(){
const kantele_8bit = (() => {
  // カンテレ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const beat = Math.floor(f / 12), age = f % 12;
    const which = [1, 4, 0, 3][beat];
    poly([[2, 8], [18, 2], [20, 5], [19, 17], [15, 19], [2, 13]], (x, y) => y < 8.5 - (x - 2) * 0.36 ? "#fff2d4" : x > 17 ? "#b98a5c" : y > 12 + (x - 8) * 0.45 ? "#dcb987" : "#f2dcae");
    rect(15, 16, 2, 2, "#4a2c28");
    for (let k = 0; k < 5; k++) {
      const y0 = 9 + k, y1 = 5 + k * 2.4, amp = k === which && age < 8 ? [1, -1][age % 2] : 0;
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        px(4 + 12 * u, y0 + (y1 - y0) * u + amp * Math.sin(u * Math.PI), amp ? "#ffffff" : "#7f8fb0");
      }
      px(17, y1, "#4e5874");
    }
    rect(3, 9, 1, 5, "#9aa8c4");
    const hx = [8, 10, 7, 9][beat], dip = age < 3 ? -1 : 0;
    part(() => {
      rect(hx, 17 + dip, 4, 2, "#ffc9a4");
      rect(hx, 15 + dip, 1, 2, "#ffc9a4");
      rect(hx + 3, 19 + dip, 3, 1 - dip, "#3b5f9e");
    });
    if (age < 8) {
      const y = 9 + which * 1.6 - age * 0.8;
      spark(10 - age * 0.5, y, "#8fe4ff");
      fx(12 + age * 0.6, y + 1, "#c8f6ff"); fx(9 + age * 0.3, y - 2, "#5fb8f0");
    }
    spark(4, 3 + (beat % 2), "#8fe4ff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kantele_8bit;
},
function(){
const pata_pata_boards_8bit = (() => {
  // ぱたぱた板返し　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const PAPER = ["#f2555a", "#3fa0ea", "#ffc328", "#3fc470", "#bd6fe0"];
    const half = Math.floor(f / 24);
    const boards = [];
    for (let i = 0; i < 4; i++) {
      const p = Math.max(0, Math.min(1, ((f % 24) - i * 3 - 2) / 9));
      const side = (half + (p >= 0.5 ? 1 : 0)) % 2;
      const h = Math.max(1, Math.round(3 * Math.abs(Math.cos(Math.PI * p))));
      const x = 6 + (i % 2) + Math.round(2 * Math.sin(Math.PI * p)) + Math.round(Math.sin(t * TAU + i * 0.9) * 0.6);
      boards.push({ x, cy: 4 + i * 4.4, h, side, i, p });
    }
    for (let i = 0; i < 3; i++) {
      const a = boards[i], b = boards[i + 1];
      line(a.x + 2, a.cy, b.x + 2, b.cy, "#f4e3c0");
      line(a.x + 9, a.cy, b.x + 9, b.cy, "#f4e3c0");
    }
    for (const b of boards) {
      const y = Math.round(b.cy - b.h / 2);
      part(() => {
        rect(b.x, y, 12, b.h, PAPER[(b.i + b.side * 2) % 5]);
        if (b.h > 1) { rect(b.x, y, 1, b.h, "#c99558"); rect(b.x + 11, y, 1, b.h, "#c99558"); }
        if (b.h > 2) {
          if (b.side === 0) rect(b.x + 5, y + 1, 2, 1, "#fff6dc");
          else { px(b.x + 3, y + 1, "#fff6dc"); px(b.x + 8, y + 1, "#fff6dc"); }
          px(b.x + 2, y, "#ffffff");
        }
      });
      if (b.p > 0.3 && b.p < 0.75) spark(b.x + 13, b.cy - 1, "#ffe466");
    }
    const top = boards[0], lift = (f % 24) < 6 ? -1 : 0;
    part(() => {
      rect(top.x - 2, 2 + lift, 4, 2, "#ffc9a4");
      rect(top.x - 1, 6 + lift, 3, 1, "#e8a583");
      rect(2, 3 + lift, 2, 3, "#d9455a");
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pata_pata_boards_8bit;
},
function(){
const airstair_truck_8bit = (() => {
  // 空港のタラップ車　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const top = 8 - Math.round(1.5 - 1.5 * Math.cos(t * TAU));
    const stair = x => Math.round(x > 16 ? top : 13 + (top - 13) * (x - 7) / 9);
    part(() => {
      rect(12, stair(12) + 3, 2, 12 - stair(12), "#8b95b6");
      for (let x = 7; x <= 19; x++) {
        const y = stair(x);
        px(x, y, x % 2 ? "#ffffff" : "#5d6788");
        px(x, y + 1, "#f4f8ff");
        px(x, y + 2, "#2f7fd0");
      }
    });
    part(() => {
      rect(2, 14, 18, 3, "#f4f8ff"); rect(2, 15, 18, 1, "#2f7fd0"); rect(7, 16, 13, 1, "#aeb8d4");
      rect(2, 9, 5, 7, "#f4f8ff"); rect(3, 10, 3, 3, "#4f9ecf"); px(3, 10, "#bff0ff"); px(4, 10, "#bff0ff");
      px(2, 14, "#ffe466"); px(19, 14, "#ff5a4a");
    });
    for (let x = 8; x <= 19; x++) fx(x, stair(x) - 3, "#5d6788");
    for (const x of [8, 12, 16, 19]) { fx(x, stair(x) - 2, "#7d86a8"); fx(x, stair(x) - 1, "#7d86a8"); }
    const on = Math.floor(f / 4) % 3;
    part(() => { rect(3, 7, 3, 2, on === 1 ? "#fff6a0" : "#ffae10"); });
    if (on === 0) { fx(2, 5, "#e09000"); fx(6, 5, "#e09000"); }
    if (on === 1) { fx(4, 5, "#e09000"); fx(4, 4, "#e09000"); fx(1, 7, "#e09000"); }
    for (const wx of [5, 15]) {
      part(() => {
        rect(wx - 1, 16, 3, 4, "#46425c"); rect(wx - 2, 17, 5, 2, "#46425c");
        rect(wx - 1, 17, 3, 2, "#c7d2ee");
        px(wx + Math.round(Math.cos(t * TAU * 2)), 17.5 + Math.sin(t * TAU * 2) * 0.6, "#3f4868");
      });
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return airstair_truck_8bit;
},
function(){
const photo_studio_retro_8bit = (() => {
  // 町の写真館　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const flash = (f >= 10 && f < 16) || (f >= 34 && f < 38);
    rect(15, 3, 2, 4, "#b9563e"); rect(15, 3, 2, 1, "#e0805a");
    rect(4, 9, 15, 10, "#b4e4c4"); rect(18, 9, 1, 10, "#78b894");
    part(() => {
      for (let y = 2; y <= 8; y++) {
        const hw = Math.round((y - 2) * 1.3) + 1;
        rect(11 - hw, y, hw * 2 + 1, 1, y % 2 ? "#b2485a" : "#d2606a");
      }
      rect(2, 9, 18, 1, "#f6f0dc");
    });
    rect(9, 5, 5, 4, "#f6f0dc"); rect(10, 6, 3, 2, "#2a2438"); px(11, 7, "#bff0ff"); px(12, 6, "#ffe466");
    part(() => {
      rect(5, 11, 8, 7, "#f6f0dc");
      rect(6, 12, 6, 5, flash ? "#fffbe0" : "#543a62");
      for (const [x, y, c] of [[6, 13, "#e0563e"], [10, 12, "#3f7fc0"]]) {
        rect(x, y, 2, 1, "#ffcf4a"); rect(x, y + 1, 2, 1, "#ffc9a4"); rect(x, y + 2, 2, 1, c);
      }
    }, "#8a5638");
    part(() => {
      rect(15, 12, 3, 7, "#b86a48"); rect(15, 13, 3, 2, "#8ccadc"); px(15, 16, "#ffe466");
    });
    for (let i = 0; i < 5; i++) rect(14 + i, 10, 1, i % 2 ? 1 : 2, i % 2 ? "#fff4e0" : "#d2505a");
    rect(3, 19, 17, 1, "#d4cede");
    px(5, 18, "#35945a"); px(6, 18, "#6ac878"); px(12, 18, "#35945a"); px(13, 18, "#6ac878");
    if (flash) {
      spark(8, 14, "#fff6a0");
      for (const [a, b] of [[-2, -2], [2, 2], [2, -2], [-2, 2]]) fx(8 + a, 14 + b, "#ffffff");
    }
    spark(3, 3, f % 24 < 12 ? "#ffe466" : "#c8a840");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return photo_studio_retro_8bit;
},
function(){
const anvil_cloud_8bit = (() => {
  // かなとこ雲　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const b = Math.round(Math.sin(t * TAU));
    const zap = (f >= 8 && f < 14) || (f >= 30 && f < 36);
    const lit = zap && f % 3 !== 2;
    part(() => {
      ell(11, 9, 4.5 + b * 0.4, 4, ["#8b94bc", "#dbe4f6", "#ffffff"]);
      ell(7, 11.5, 4, 3, ["#8b94bc", "#dbe4f6", "#ffffff"]);
      ell(15, 11.5, 4, 3, ["#6a729c", "#b4bedc", "#dbe4f6"]);
      rect(5, 12, 12, 3, "#8b94bc"); rect(6, 14, 10, 1, "#6a729c");
      rect(2 + (b < 0 ? 1 : 0), 2, 18 - (b < 0 ? 2 : 0), 2, "#ffffff");
      rect(3, 4, 16, 1, "#f6faff");
      rect(5, 5, 12, 1, "#dbe4f6");
      rect(7, 6, 8, 1, "#b4bedc");
    }, "#4a5078");
    if (lit) { ell(11, 10, 3, 2.5, "#fff6c0"); rect(10, 9, 3, 3, "#ffffff"); }
    for (let k = 0; k < 5; k++) {
      const y = 16 + (Math.floor(f / 2) + k * 3) % 4;
      const x = 6 + k * 3 - Math.floor((y - 16) / 2);
      fx(x, y, "#4f8fe0"); fx(x, y - 1, "#9fd4ff");
    }
    if (zap) {
      const d = f < 20 ? 0 : 2;
      part(() => {
        line(12 + d, 10, 9 + d, 15, "#ffd830"); line(9 + d, 15, 12 + d, 15, "#ffd830"); line(12 + d, 15, 9 + d, 19, "#fffbd0");
        px(11 + d, 10, "#fffbd0");
      }, "#a86800");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return anvil_cloud_8bit;
},
function(){
const moussaka_8bit = (() => {
  // ムサカ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    ell(10.5, 15.5, 9.6, 4.5, ["#aab4d4", "#dce4f6", "#f6f8ff"]);
    ell(10.5, 15.5, 7.6, 3, "#f6f8ff");
    const layer = d => ["#fff3cc", "#b0482a", "#8a3020", "#6a2a7a", "#e8d49a", "#a84028", "#5a2068"][Math.max(0, Math.min(6, d))];
    part(() => {
      poly([[5, 9], [13, 11], [13, 18], [5, 16]], (x, y) => layer(Math.floor(y - 9 - (x - 5) * 0.25)));
      poly([[13, 11], [18, 8], [18, 15], [13, 18]], (x, y) => {
        const c = layer(Math.floor(y - 11 + (x - 13) * 0.6));
        return { "#fff3cc": "#e8d098", "#b0482a": "#8a3020", "#e8d49a": "#c4a870", "#a84028": "#7a2a1e" }[c] || c;
      });
    });
    part(() => {
      poly([[5, 9], [10, 6], [19, 8], [13, 11.5]], "#ffd868");
      rect(8, 8, 2, 1, "#c8741c"); rect(13, 7, 2, 1, "#e8a23c"); rect(14, 9, 2, 1, "#c8741c"); px(11, 10, "#e8a23c");
    }, "#8a5418");
    rect(10, 7, 2, 1, "#35944a"); px(11, 6, "#6ac860"); px(12, 8, "#1f6030");
    [[7, 9], [16, 8], [11, 9]].forEach(([x, y], k) => {
      const a = (f + k * 5) % 16;
      if (a < 4) px(x, y, "#fff8dc");
      else if (a < 10) { px(x, y, "#ffffff"); px(x + 1, y, "#ffe9a0"); px(x, y + 1, "#c87a20"); }
      else if (a < 12) { fx(x - 1, y - 2, "#fff8dc"); fx(x + 1, y - 2, "#fff8dc"); }
    });
    for (let k = 0; k < 3; k++) {
      const x = 6 + k * 5, ph = (f + k * 16) % 24;
      for (let d = 0; d < 3; d++) {
        const y = 5 - Math.floor(ph / 8) - d;
        fx(x + Math.round(Math.sin((d * 2 + ph / 2) * TAU / 8)), y, d < 2 ? "#ffffff" : "#b8c4e0");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return moussaka_8bit;
},
function(){
const umibozu_8bit = (() => {
  // 海坊主　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const rise = Math.round(1.4 * Math.sin(t * TAU));
    const ph = t * TAU * 2;
    function wave(base, phase, cols) {
      part(() => {
        for (let x = 2; x <= 19; x++) {
          const y0 = Math.round(base + 1.1 * Math.sin(x * 0.8 + phase));
          const y1 = x < 3 || x > 18 ? 18 : 19;
          for (let y = y0; y <= y1; y++) px(x, y, cols[Math.min(3, y - y0)]);
        }
      }, "#0c1c3c");
    }
    wave(13, -ph, ["#bfeaff", "#3878ac", "#20548c", "#163a6a"]);
    const cy = 10 - rise;
    part(() => {
      ell(10.5, cy, 7.5, 8, ["#161226", "#221c3a", "#4a4478"]);
      rect(3, cy, 16, 10, "#1a1630");
      rect(3, cy, 1, 8, "#322a52");
    }, "#05040c");
    px(6, cy - 5, "#c8c8f0"); px(7, cy - 6, "#8a88c0"); px(6, cy - 4, "#6c68a4");
    for (const ex of [5, 13]) {
      if (f >= 30 && f < 33) { rect(ex, cy, 4, 1, "#ffd830"); continue; }
      rect(ex, cy - 1, 4, 3, "#ffd418"); rect(ex + 1, cy - 2, 2, 5, "#ffd418");
      rect(ex + (ex < 10 ? 2 : 1), cy, 1, 2, "#1a1020"); px(ex + 1, cy - 1, "#ffffff");
    }
    rect(9, cy + 4, 4, 1, "#6a2a58");
    wave(16 - rise * 0.4, ph, ["#ffffff", "#4a9cd4", "#2a6fb0", "#1c4c86"]);
    for (let k = 0; k < 4; k++) {
      const a = (f + k * 6) % 24, side = k % 2 ? 1 : -1;
      if (a < 14) fx(10.5 + side * (7.5 + a * 0.15), 14 - a * 0.6 + a * a * 0.03, a < 7 ? "#ffffff" : "#7fc8f0");
    }
    if (f % 16 < 8) spark(3, 3, "#8c9ce0"); else spark(18, 4, "#8c9ce0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return umibozu_8bit;
},
function(){
const peacock_spider_8bit = (() => {
  // クジャクハエトリグモ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const bob = Math.round(Math.sin(t * TAU * 4) * 0.6);
    const tilt = 0.14 * Math.sin(t * TAU * 2);
    const step = Math.floor(f / 6) % 2;
    part(() => {
      for (let y = 2; y <= 13; y++) for (let x = 2; x <= 19; x++) {
        const dx = x - 10.5, dy = y - 11.5;
        const a = Math.atan2(dy, dx) - tilt, r = Math.hypot(dx, dy);
        if (r > 9.6) continue;
        const stripe = Math.abs(Math.sin(a * 4));
        px(x, y, r > 8.3 ? "#f4f0ff" : r > 6.8 ? (stripe > 0.6 ? "#ff5a28" : "#ff9a20") : r > 5.6 ? "#ffe048"
          : stripe > 0.7 ? "#ff6a30" : stripe > 0.4 ? "#30e0c0" : "#2a8ce8");
      }
    });
    const tw = Math.floor(f / 3);
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI + 0.4 + k * 0.58 + tilt;
      if ((tw + k) % 4 === 0) spark(10.5 + Math.cos(a) * 7, 11.5 + Math.sin(a) * 7, "#d8fff8");
    }
    for (const s of [-1, 1]) {
      const up = (s < 0) === (step === 0);
      const X = d => 10.5 + s * d;
      part(() => {
        line(X(4.5), 14 + bob, X(7.5), up ? 10 : 13, "#8a6a60");
        line(X(7.5), up ? 10 : 13, X(8.5), up ? 8 : 12, "#ffffff");
        line(X(4.5), 16 + bob, X(7.5), up ? 17 : 16, "#8a6a60");
        line(X(7.5), up ? 17 : 16, X(8.5), up ? 18 : 19, "#8a6a60");
      });
    }
    part(() => { ell(10.5, 14.5 + bob, 5.5, 4, ["#5a4048", "#806058", "#a88470"]); });
    rect(8, 11 + bob, 2, 1, "#e84830"); rect(12, 11 + bob, 2, 1, "#e84830");
    for (const x of [7, 12]) {
      rect(x, 13 + bob, 3, 3, "#140c1c");
      px(x, 13 + bob, "#ffffff"); px(x + 2, 15 + bob, "#b8d8ff");
    }
    px(6, 16 + bob, "#ff8a80"); px(15, 16 + bob, "#ff8a80");
    rect(8, 18 + (step ? 0 : bob), 2, 2, "#fff4e8"); rect(12, 18 + (step ? bob : 0), 2, 2, "#fff4e8");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return peacock_spider_8bit;
},
function(){
const laksa_8bit = (() => {
  // ラクサ麺　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 色が配列なら [陰, 地, 光] で左上から照らす
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        px(x, y, typeof c === "string" ? c : c[nx + ny > 0.55 ? 0 : nx + ny < -0.6 ? 2 : 1]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.02, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const lift = Math.round(Math.sin(t * TAU));
    part(() => {
      poly([[2, 12], [20, 12], [18, 16], [14, 19], [8, 19], [4, 16]], (x, y) => x < 6 ? "#70b0f0" : x > 15 ? "#3264b4" : "#4a88d8");
      for (const x of [6, 9, 12, 15]) px(x, 16, "#f4f8ff");
    });
    part(() => {
      ell(10.5, 12, 8.8, 3.4, "#eef2fc");
      ell(10.5, 12, 7.2, 2.3, "#f0701c");
    });
    for (let x = 7; x <= 14; x++) px(x, 12 + Math.round(Math.sin(x * 1.6) * 0.6), "#fff4d8");
    part(() => {
      rect(14, 10, 4, 3, "#fffdf6"); rect(15, 10, 2, 2, "#ffc420");
    }, "#c86010");
    part(() => {
      rect(4, 10, 3, 1, "#ff8a48"); rect(3, 11, 2, 2, "#ee5a28"); rect(4, 13, 3, 1, "#c83818"); px(5, 10, "#fff0e0"); px(3, 12, "#fff0e0");
    }, "#7a2010");
    rect(8, 14, 2, 1, "#58c050"); px(12, 13, "#2f8c3c"); rect(12, 14, 2, 1, "#58c050"); px(16, 13, "#e83028");
    const hy = 6 - lift;
    part(() => {
      for (let y = hy; y <= 12; y++) {
        const w = Math.round(Math.sin(y * 1.2 - t * TAU * 4) * 0.6);
        px(8 + w, y, "#fff4d8"); px(9 + w, y, "#e0b468"); px(10 + w, y, "#f8dc9c"); px(11 + w, y, "#e0b468");
      }
    }, "#a85820");
    line(6, hy + 1, 19, 2 - Math.min(0, lift), "#c8743c");
    line(7, hy - 1, 19, 5 - lift, "#8c4424");
    for (let k = 0; k < 2; k++) {
      const x = k ? 17 : 3, ph = (f + k * 12) % 24;
      for (let d = 0; d < 4; d++) fx(x + Math.round(Math.sin((d * 2 + ph) * TAU / 8) * 0.8), 8 - d - Math.floor(ph / 8), d < 3 ? "#ffffff" : "#b8c4e0");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return laksa_8bit;
},
function(){
const cave_explorer_8bit = (() => {
  // 洞窟探検家　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;  // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 別の層に描き、縁取りして重ねる
  function part(fn, edge = K) {
    const under = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = edge;
    }
  }
  // 輪郭を付けない光・湯気など
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const dir = Math.sin(t * TAU);
    const bob = f % 24 < 12 ? 0 : 1;
    const look = Math.round(dir);
    for (let y = 2; y <= 19; y++) px(16, y, y % 3 ? "#d8a860" : "#a87438");
    part(() => {
      rect(7, 17, 2, 2, "#c4621c"); rect(12, 17, 2, 2, "#a84c14");
      rect(5, 19, 4, 1, "#74503c"); rect(12, 19, 4, 1, "#74503c");
      rect(6, 14 + bob, 9, 4 - bob, "#ec8a2c"); rect(6, 14 + bob, 1, 3, "#ffb050");
      rect(7, 17, 7, 1, "#4a3428"); px(10, 17, "#ffd048"); px(8, 15 + bob, "#6c4428"); px(12, 16, "#6c4428");
    });
    part(() => {
      rect(6, 9 + bob, 9, 5, "#ffc49c"); rect(5, 10 + bob, 11, 2, "#ffc49c");
    });
    for (const x of [8, 12]) { rect(x + look, 10 + bob, 1, 2, "#2a1828"); }
    px(7 + look, 12 + bob, "#ff8a80"); px(13 + look, 12 + bob, "#ff8a80"); px(10 + look, 13 + bob, "#8c3428");
    part(() => {
      rect(7, 3 + bob, 7, 1, "#ffe460"); rect(6, 4 + bob, 9, 1, "#ffc81c"); rect(5, 5 + bob, 11, 3, "#ffc81c");
      rect(3, 8 + bob, 15, 1, "#e49c08"); rect(7, 4 + bob, 2, 1, "#fff4a8");
    });
    const lx = 10 + Math.round(dir * 3);
    part(() => { rect(lx, 5 + bob, 3, 3, "#8490ac"); rect(lx + 1, 5 + bob, 1, 3, "#fff8b0"); rect(lx, 6 + bob, 3, 1, "#fff8b0"); px(lx + 1, 6 + bob, "#ffffff"); }, "#54607c");
    const s = dir >= 0 ? 1 : -1, reach = Math.round(Math.abs(dir) * 6);
    for (let d = 2; d < 2 + reach; d++) {
      const w = Math.floor(d / 3) + 1;
      for (let k = -w; k <= w; k++) {
        const x = lx + 1 + s * d, y = 6 + bob + k;
        if ((x + y) % 2 === 0 && !(x >= 4 && x <= 16 && y >= 3 + bob && y <= 13 + bob)) fx(x, y, Math.abs(k) === w ? "#ffd848" : "#fff4a0");
      }
    }
    part(() => { rect(14, 13 + bob, 2, 2, "#ec8a2c"); rect(15, 13 + bob, 3, 2, "#74503c"); });
    for (const [x, o] of [[2, 0], [19, 12]]) {
      const a = (f + o) % 24, y = 2 + Math.round(a * a * 0.035);
      if (a < 22) { fx(x, y - 1, "#dff6ff"); fx(x, y, "#5cc0f4"); }
      else { fx(x - 1, 19, "#5cc0f4"); fx(x + 1, 19, "#5cc0f4"); fx(x, 18, "#dff6ff"); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return cave_explorer_8bit;
}
]);
