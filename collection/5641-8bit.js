window.pixelBatch("5641-8bit",[
function(){
const moraine_lake_8bit = (() => {
  // 堆石がせき止めた湖　12fps・48コマ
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
    // 岩くずの土手に抱かれた乳青色の湖。峰の影がゆれ、小石が落ちる
    poly([[3, 11], [8, 3], [11, 8], [15, 4], [20, 11]], "#66749a");
    poly([[8, 3], [11, 8], [13, 11], [9, 11]], "#4c587c");
    for (const [x, y] of [[8, 3], [15, 4]]) {
      rect(x, y, 1, 1, "#ffffff");
      rect(x - 1, y + 1, 3, 1, "#ffffff");
      put(x - 1, y + 2, "#d4e0f4"); put(x + 1, y + 2, "#d4e0f4");
    }
    rect(3, 10, 18, 2, "#347450");
    for (let x = 4; x < 20; x += 3) put(x, 9, "#347450");
    ell(11.5, 14.5, 9, 4, "#64d4d8");
    const d = Math.round(Math.sin(t / 24 * Math.PI * 2));
    rect(7 + d, 12, 3, 1, "#3c8ca4"); put(8 + d, 13, "#3c8ca4");
    rect(14 - d, 12, 3, 1, "#3c8ca4"); put(15 - d, 13, "#48a4b8");
    rect(6 - d, 15, 3, 1, "#e0fcfc");
    rect(13 + d, 14, 3, 1, "#e0fcfc");
    rect(10 + d, 16, 3, 1, "#c0f0f0");
    // 土手の岩
    const rocks = [[3, 15], [19, 15], [4, 17], [17, 17], [7, 18], [14, 18], [10, 19]];
    rocks.forEach(([x, y], i) => {
      const c = i % 3 === 0 ? ["#80644c", "#a88c6c", "#d4bc98"] : ["#6e6a78", "#948e9a", "#c4bec8"];
      rect(x, y, 3, 2, c[1]);
      put(x, y, c[2]); put(x + 1, y, c[2]);
      put(x + 2, y + 1, c[0]); put(x + 1, y + 1, c[0]);
    });
    rect(6, 20, 12, 1, "#6e6a78");
    put(8, 20, "#948e9a"); put(12, 20, "#a88c6c"); put(15, 20, "#948e9a");
    const p = t < 30 ? t / 30 : 1;
    if (t < 36) {
      const px = Math.round(3 + p * 5), py = Math.round(13 + p * 3 - Math.abs(Math.sin(p * Math.PI * 3)) * 2 * (1 - p * 0.5));
      rect(px, py, 2, 2, "#dcac68");
      put(px, py, "#fff0b8"); put(px + 1, py + 1, "#80502c");
    } else {
      const r = 1 + (t - 36) * 0.25;
      for (let i = 0; i < 20; i++) {
        const th = i / 20 * Math.PI * 2;
        put(8 + Math.cos(th) * r, 15 + Math.sin(th) * r * 0.5, "#f0ffff");
      }
      if (t < 40) { fx(7, 13 - (t - 36) / 2, "#f0ffff"); fx(10, 13 - (t - 36) / 2, "#f0ffff"); }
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
return moraine_lake_8bit;
},
function(){
const prayer_flags_8bit = (() => {
  // 五色の祈祷旗　12fps・48コマ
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
    // 風が端から端へ伝わり、五色の小旗が順にはためく
    const COLS = [["#1c58c0", "#4c94f8"], ["#b8c0d8", "#ffffff"], ["#bc2028", "#f85848"], ["#1c9050", "#48d474"], ["#e4a010", "#ffd848"]];
    for (const x of [3, 20]) {
      rect(x, 4, 1, 16, "#9a622c");
      put(x, 3, "#fff09a");
    }
    function row(y0, shift) {
      const at = (x) => y0 + Math.round(1.6 * (1 - Math.pow((x - 11.5) / 8.5, 2)));
      for (let x = 4; x <= 19; x++) put(x, at(x), "#e8d0a0");
      for (let i = 0; i < 5; i++) {
        for (let dx = 0; dx < 3; dx++) {
          const x = 4 + i * 3 + dx + (i > 2 ? 1 : 0);
          const ph = t / 48 * Math.PI * 4 - (x + shift) * 0.55;
          const off = Math.round(Math.sin(ph) * 0.8);
          const c = COLS[(i + (shift ? 2 : 0)) % 5];
          const top = at(x) + 1;
          const bright = Math.cos(ph) > 0.2;
          for (let dy = 0; dy < 4; dy++) if (dy < 3 || dx !== 1) put(x, top + dy + (dy > 1 ? off : 0), dx === 2 || !bright ? c[0] : c[1]);
        }
      }
    }
    row(4, 0);
    row(11, 9);
    rect(3, 20, 18, 2, "#549844");
    rect(3, 20, 18, 1, "#90cc68");
    rect(4, 19, 3, 2, "#948e9a"); put(4, 19, "#c4bec8");
    rect(17, 19, 3, 2, "#948e9a"); put(17, 19, "#c4bec8");
    for (let k = 0; k < 2; k++) {
      const x = 6 + Math.floor((t + k * 24) % 48 / 4);
      fx(x, 18, "#b8d0f0"); fx(x + 1, 18, "#b8d0f0");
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
return prayer_flags_8bit;
},
function(){
const ondes_martenot_8bit = (() => {
  // 電子の波の鍵盤オンド　12fps・48コマ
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
    // 蓮形の響き板と木の鍵盤。輪がすべり、波形の光が流れる
    const slide = Math.sin(t / 48 * Math.PI * 2);
    const rx = 11 + Math.round(slide * 5);
    rect(6, 11, 2, 3, "#62301a");
    poly([[6, 12], [3, 9], [3, 5], [5, 7], [7, 3], [9, 7], [11, 5], [11, 9], [8, 12]], "#cc7c2c");
    poly([[7, 11], [5, 9], [7, 6], [9, 9]], "#fcd888");
    put(7, 8, "#8a4a1c"); put(7, 9, "#8a4a1c"); put(7, 10, "#8a4a1c");
    put(3, 5, "#f4b050"); put(7, 3, "#f4b050"); put(11, 5, "#f4b050");
    rect(15, 11, 2, 2, "#ffcb3d"); rect(18, 11, 2, 2, "#ffcb3d");
    put(15, 11, "#fff09a"); put(18, 11, "#fff09a");
    rect(4, 19, 2, 3, "#62301a"); rect(18, 19, 2, 3, "#62301a");
    rect(3, 13, 18, 6, "#8a4a24");
    rect(3, 13, 18, 1, "#c07c40");
    rect(4, 14, 16, 3, "#f8f4ec");
    for (let x = 5; x < 20; x += 2) rect(x, 14, 1, 2, x % 14 === 11 ? "#f8f4ec" : "#241c30");
    put(4 + Math.floor((rx - 6) / 2) * 2, 16, "#48c8ff");
    rect(4, 18, 16, 1, "#f4f4ff");
    rect(rx - 1, 17, 3, 3, "#ffcb3d");
    put(rx, 18, "#62301a");
    put(rx - 1, 17, "#fff8c0");
    const amp = 1 + (slide + 1) * 0.5;
    for (let x = 13; x <= 21; x++) {
      const env = Math.sin((x - 12) / 10 * Math.PI);
      const ph = x * (0.9 + (slide + 1) * 0.15) - t / 48 * Math.PI * 8;
      const y = Math.round(5 + Math.sin(ph) * amp * env);
      fx(x, y, "#2898e0"); fx(x, y + 1, "#70d8ff");
      if (x % 2 === 0) fx(x, Math.round(8.5 - Math.sin(ph + 1.6) * env), "#b878f0");
    }
    spark(13 + Math.floor(t * 2 % 28 / 4), 3, t % 8 < 4 ? 1 : 0, "#a8e8ff", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ondes_martenot_8bit;
},
function(){
const kipp_apparatus_8bit = (() => {
  // キップの気体発生装置　12fps・48コマ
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
    // 三つの球のガラス器具。液が上下し、金属片から泡が管へ抜ける
    const k = (Math.sin(t / 48 * Math.PI * 2) + 1) / 2;
    const cx = 9;
    // half は行ごとの半幅
    function bulb(y0, half, level) {
      half.forEach((h, j) => {
        const y = y0 + j;
        for (let x = cx - h; x <= cx + h; x++) {
          const right = x - cx >= h - 1 && h > 1;
          let c = right ? "#90bcd8" : "#dcf0fa";
          if (y >= level) c = y - level < 1 ? "#b0f8d0" : right ? "#28a070" : "#48c890";
          put(x, y, c);
        }
      });
      put(cx - half[1] + 1, y0 + 1, "#ffffff");
    }
    rect(5, 21, 9, 1, "#7c849c");
    bulb(15, [2, 3, 4, 4, 4, 3], Math.round(17 - (1 - k)));
    put(cx, 14, "#b0d4e8");
    bulb(9, [1, 3, 3, 3, 1], Math.round(13 - k * 3));
    put(cx, 8, "#b0d4e8");
    const topLv = Math.round(4 + k * 2);
    bulb(3, [1, 2, 2, 2, 1], topLv);
    rect(cx, topLv, 1, 16 - topLv, "#38b480");
    for (const [x, y] of [[7, 12], [11, 12], [8, 13], [10, 13]]) put(x, y, "#687088");
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 11) % 24;
      const y = 12 - Math.floor(p / 7);
      fx(7 + (i * 5) % 5, y, "#ffffff");
    }
    // 栓と導管
    line(13, 10, 17, 10, "#c4e4f4");
    line(17, 10, 19, 8, "#c4e4f4");
    line(19, 8, 19, 5, "#c4e4f4");
    rect(14, 9, 2, 3, "#d87c40");
    put(14, 9, "#f8b878");
    rect(17, 11, 1, 3, "#505874");
    rect(16, 13, 3, 2, "#e83c38");
    put(16, 13, "#ff9078");
    for (let i = 0; i < 2; i++) {
      const p = (t + i * 12) % 24;
      if (p < 12) put(12 + Math.floor(p / 3), 10, "#3888a8");
      fx(19 + (p % 12 < 6 ? 0 : 1) - i, 4 - Math.floor(p / 9), "#88c8e0");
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
return kipp_apparatus_8bit;
},
function(){
const ainu_attus_8bit = (() => {
  // アイヌ文様の樹皮衣　12fps・48コマ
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
    // 樹皮布の長衣に紺の切り伏せと白いとげ模様。袖と裾がゆれる
    const s1 = Math.sin(t / 48 * Math.PI * 2);
    const h = Math.round(s1 * 0.8);
    const sl = Math.round(s1 * 0.9);
    const sr = Math.round(Math.sin(t / 48 * Math.PI * 2 - 1) * 0.9);
    rect(3, 3, 18, 1, "#a87c54");
    put(3, 3, "#ffcb3d"); put(20, 3, "#ffcb3d");
    poly([[8, 4], [4, 5], [4 + sl, 12], [8 + sl, 12], [8, 9]], "#ac7844");
    poly([[15, 4], [19, 5], [19 + sr, 12], [15 + sr, 12], [15, 9]], "#ac7844");
    poly([[8, 4], [15, 4], [16, 12], [16 + h, 21], [7 + h, 21], [7, 12]], "#8c5a30");
    const navy = "#1c2858", W = "#f4f0e0";
    line(8, 6, 8, 12, "#5a3418"); line(15, 6, 15, 12, "#5a3418");
    // 襟
    line(9, 4, 11, 8, navy); line(10, 4, 12, 8, navy); line(14, 4, 12, 8, navy); line(13, 4, 11, 8, navy);
    // 袖口
    rect(4 + sl, 9, 4, 3, navy);
    rect(16 + sr, 9, 4, 3, navy);
    put(4 + sl, 11, W); put(5 + sl, 10, W); put(6 + sl, 11, W);
    put(17 + sr, 11, W); put(18 + sr, 10, W); put(19 + sr, 11, W);
    rect(7, 13, 10, 1, "#10183c");
    put(8, 13, W); put(11, 13, W); put(14, 13, W);
    rect(7 + h, 16, 10, 5, navy);
    for (const [x, y] of [[8, 17], [9, 17], [8, 18], [15, 17], [14, 17], [15, 18], [8, 20], [9, 20], [15, 20], [14, 20], [11, 18], [12, 18], [11, 19], [12, 19], [10, 19], [13, 18]]) put(x + h, y, W);
    put(7 + h, 16, "#8c5a30"); put(16 + h, 16, "#8c5a30");
    put(11 + h, 16, "#8c5a30"); put(12 + h, 16, "#8c5a30");
    put(9, 9, "#d4a46c"); put(14, 11, "#d4a46c"); put(5, 6, "#d4a46c"); put(17, 7, "#d4a46c");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ainu_attus_8bit;
},
function(){
const threshing_flail_8bit = (() => {
  // 麦打ちの唐竿　12fps・48コマ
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
    // 唐竿を振り下ろすと、麦の束から粒が跳ねる
    let a, b;
    if (t < 18) { a = -0.55 - (t / 18) * 0.55; b = -1.9 + Math.sin(t / 18 * Math.PI) * 0.4 - (t / 18) * 1.6; }
    else if (t < 24) { const p = (t - 17) / 7; a = -1.1 + p * p * 1.15; b = -3.5 + p * p * 4.9; }
    else if (t < 34) { a = 0.05; b = 1.45 + (t < 28 ? Math.sin((t - 24) / 4 * Math.PI) * -0.25 : 0); }
    else { const p = (t - 34) / 14; a = 0.05 - p * 0.6; b = 1.45 - p * 3.35; }
    const hit = t >= 23 && t < 40;
    poly([[4, 19], [19, 19], [20, 21], [3, 21]], "#b08838");
    for (let x = 5; x < 19; x += 4) rect(x, 21, 2, 1, "#8a6428");
    const sq = t >= 23 && t < 29 ? 1 : 0;
    for (let i = 0; i < 4; i++) line(8, 19, 19 - (i % 2), 15 + i + sq, i % 2 ? "#e8b838" : "#fcd860");
    line(11, 17 + sq, 12, 20, "#8a4a18");
    for (const [x, y] of [[18, 14], [19, 17], [16, 16]]) {
      rect(x, y + sq, 2, 2, "#fcd048");
      put(x, y + sq, "#fff0a0");
    }
    const gx = 3, gy = 13;
    const jx = Math.round(gx + Math.cos(a) * 11), jy = Math.round(gy + Math.sin(a) * 11);
    line(gx, gy, jx, jy, "#e4ac58");
    line(gx, gy + 1, jx, jy + 1, "#86501e");
    line(gx, gy, gx + Math.cos(a) * 3, gy + Math.sin(a) * 3, "#6a3818");
    const sx = jx + Math.cos(b) * 1.5, sy = Math.max(3, jy + Math.sin(b) * 1.5);
    const ex = jx + Math.cos(b) * 6.5, ey = Math.max(3, jy + Math.sin(b) * 6.5);
    const vert = Math.abs(Math.sin(b)) > 0.7;
    line(sx, sy, ex, ey, "#c8883c");
    line(sx + (vert ? 1 : 0), sy + (vert ? 0 : 1), ex + (vert ? 1 : 0), ey + (vert ? 0 : 1), "#86501e");
    put(ex, ey, "#4a2810");
    rect(jx, jy, 2, 2, "#d84830");
    put(jx, jy, "#ff9070");
    if (hit) {
      const p = t - 23;
      [[-3, -1.1], [-1.4, -1.4], [1, -1.2], [-4, -0.7], [2, -0.9]].forEach(([vx, vy]) => {
        const x = 15 + vx * p * 0.11;
        const y = 17 + vy * p * 0.9 + 0.09 * p * p;
        if (y < 19 && x > 2 && x < 21) put(x, y, "#ffe060");
      });
      if (p < 5) { fx(11, 14, "#ff8838"); fx(10, 13, "#ff8838"); fx(19, 12, "#ff8838"); fx(20, 11, "#ff8838"); }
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
return threshing_flail_8bit;
},
function(){
const graphene_layers_8bit = (() => {
  // 黒鉛の六角薄層　12fps・48コマ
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
    // 黒い六角網目の層。一番上がはがれて浮き、網目に光が走る
    const lift = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    function sheet(y0, peel, glow) {
      for (let j = 0; j < 5; j++) {
        const x0 = 3 + (4 - j);
        for (let i = 0; i < 14; i++) {
          const x = x0 + i;
          const up = i > 9 ? Math.round(peel * (i - 9) / 4 * 2) : 0;
          const y = y0 + j - up;
          const row = j % 4;
          const m = (i + (row > 1 ? 3 : 0)) % 6;
          const net = row === 0 || row === 2 ? m >= 1 && m <= 3 : m === 0 || m === 4;
          let c = "#282a40";
          if (net) {
            const wave = (x + j * 2 - t + 96) % 24;
            c = glow ? (wave < 2 ? "#ffffff" : wave < 5 ? "#58e8ff" : "#9ca4c4") : "#646a88";
          }
          put(x, y, c);
          if (j === 4) {
            put(x, y + 1, "#8890b4");
            if (up) for (let k = 2; k <= up + 1; k++) put(x, y + k, "#1c1c30");
          }
        }
      }
    }
    sheet(16, 0, false);
    for (let i = 0; i < 14; i++) put(3 + i, 19, "#0c0c1c");
    sheet(14, 0, false);
    const y = 7 - Math.round(lift * 2);
    sheet(y, 0.35 + lift * 0.65, true);
    [[3, 5], [20, 13], [3, 11]].forEach(([x, sy], i) => {
      const p = (t + i * 16) % 48;
      if (p < 16) spark(x, sy - Math.round(lift), p < 4 || p > 11 ? 0 : 1, "#70e8ff", "#ffffff");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return graphene_layers_8bit;
},
function(){
const tiltrotor_8bit = (() => {
  // 傾く翼端プロペラ機　12fps・48コマ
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
    // 翼端の大きな回転翼が上向きから前向きへ傾き、浮いて前へ進む
    const f = t < 14 ? 0 : t < 26 ? (t - 14) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const ang = (1 - f) * Math.PI / 2;
    const ox = Math.round(f);
    const oy = 1 - Math.round(Math.sin(t / 48 * Math.PI * 2) * 0.6 + f);
    function rotor(px, py, len, r, col) {
      const ux = Math.cos(ang), uy = -Math.sin(ang);
      const nx = -uy, ny = ux;
      const hx = px + ux * len, hy = py + uy * len;
      line(px, py, hx, hy, col);
      line(px + Math.round(nx), py + Math.round(ny), hx + Math.round(nx), hy + Math.round(ny), "#647090");
      const w = [1, 0.85, 0.65, 0.85][t % 4];
      for (let a = -r; a <= r; a++) fx(hx + nx * a, hy + ny * a, "#b8d4f8");
      for (let a = -Math.round(r * w); a <= Math.round(r * w); a++) {
        const tipC = Math.abs(a) >= Math.round(r * w);
        put(hx + nx * a, hy + ny * a, tipC ? "#ffc828" : "#e8f0ff");
        if (Math.abs(a) <= 2) put(hx + nx * a + Math.round(ux), hy + ny * a + Math.round(uy), "#70a0e0");
      }
      put(hx, hy, "#e83c38");
    }
    rotor(7 + ox, 11 + oy, 4, 3, "#485470");
    line(7 + ox, 11 + oy, 13 + ox, 15 + oy, "#485470");
    line(8 + ox, 11 + oy, 14 + ox, 15 + oy, "#647090");
    poly([[4 + ox, 10 + oy], [5 + ox, 10 + oy], [7 + ox, 15 + oy], [4 + ox, 16 + oy]], "#727e9a");
    rect(3 + ox, 10 + oy, 4, 1, "#a0acc8");
    poly([[4 + ox, 16 + oy], [8 + ox, 15 + oy], [17 + ox, 15 + oy], [19 + ox, 17 + oy], [19 + ox, 18 + oy], [9 + ox, 19 + oy], [6 + ox, 18 + oy]], "#9ca8c0");
    rect(8 + ox, 15 + oy, 9, 1, "#d8e0f0");
    for (let k = 0; k < 3; k++) put(8 + ox + k * 2, 17 + oy, "#285888");
    rect(16 + ox, 16 + oy, 3, 2, "#3c90d0");
    put(16 + ox, 16 + oy, "#c0ecff");
    put(9 + ox, 20 + oy - Math.round(f * 0.6), "#484c60");
    put(17 + ox, 20 + oy - Math.round(f * 0.6), "#484c60");
    rotor(13 + ox, 14 + oy, 5, 5, "#9ca8c0");
    if (f < 0.5) {
      for (let k = 0; k < 4; k++) fx(8 + k * 3, 21 + ((t + k * 3) % 6 < 3 ? 0 : 1), "#a8c4e8");
    } else {
      for (let k = 0; k < 3; k++) {
        const x = 5 - Math.floor((t * 2 + k * 5) % 14 / 5);
        fx(x, 18 + k, "#70a0e0"); fx(x + 1, 18 + k, "#70a0e0");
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
return tiltrotor_8bit;
},
function(){
const ice_house_8bit = (() => {
  // 茅葺きの氷室　12fps・48コマ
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
    // 茅葺きの氷室。戸が開くと冷気と氷の光がもれる
    const open = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    rect(3, 19, 18, 3, "#689c48");
    rect(3, 19, 18, 1, "#a0cc6c");
    poly([[11, 5], [12, 5], [16, 8], [19, 14], [20, 19], [18, 20], [5, 20], [3, 19], [4, 14], [7, 8]], "#bc9444");
    for (let i = 0; i < 34; i++) {
      const x = 4 + (i * 13) % 16, y = 7 + (i * 7) % 12;
      if (g[y * S + x] === "#bc9444") { put(x, y, i % 3 === 0 ? "#f4dc8c" : "#96702c"); if (i % 2) put(x, y + 1, "#96702c"); }
    }
    rect(6, 10, 12, 1, "#6a4818");
    rect(9, 5, 6, 2, "#98682c");
    line(9, 7, 14, 3, "#8a4a24");
    line(14, 7, 9, 3, "#8a4a24");
    put(9, 3, "#e4ac6c"); put(14, 3, "#e4ac6c");
    // 戸口
    poly([[7, 14], [11, 11], [12, 11], [16, 14]], "#62301a");
    rect(8, 14, 8, 6, "#62301a");
    rect(9, 14, 6, 6, open > 0 ? "#183c68" : "#3c1c10");
    if (open > 0) {
      rect(9, 17, 3, 3, "#60c0e8"); rect(12, 17, 3, 3, "#a8e8f8");
      rect(11, 14, 3, 3, "#80d4f0");
      put(9, 17, "#ffffff"); put(12, 17, "#ffffff"); put(11, 14, "#ffffff");
    }
    const w = Math.max(1, Math.round(6 * (1 - open * 0.85)));
    rect(9, 14, w, 6, "#9c5c2c");
    if (w > 2) {
      rect(11, 14, 1, 6, "#62301a");
      rect(9, 15, w, 1, "#3c3c48");
      rect(9, 18, w, 1, "#3c3c48");
      put(9 + w - 1, 17, "#ffcb3d");
    }
    rect(4, 20, 3, 2, "#948e9a"); rect(17, 20, 3, 2, "#948e9a");
    put(4, 20, "#c4bec8"); put(17, 20, "#c4bec8");
    rect(8, 20, 8, 1, "#c4bec8");
    if (open > 0.3) {
      for (let i = 0; i < 4; i++) {
        const p = (t + i * 5) % 18;
        const s = i % 2 ? 1 : -1;
        const x = Math.round(11.5 + s * (1.5 + p * 0.4)), y = 20 - Math.floor(p / 8) - (i > 1 ? 1 : 0);
        rect(x, y, 2, 1, p < 10 ? "#f0fcff" : "#b8e0f4");
      }
      spark(12, 15, t % 8 < 4 ? 1 : 0, "#a8f0ff", "#ffffff");
      spark(16, 10, t % 12 < 6 ? 1 : 0, "#a8f0ff", "#ffffff");
      spark(5, 12, (t + 6) % 12 < 6 ? 1 : 0, "#a8f0ff", "#ffffff");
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
return ice_house_8bit;
},
function(){
const battery_saver_8bit = (() => {
  // 省電力モード　12fps・48コマ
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
    // 橙の電池に緑の葉が芽を出して巻きつき、区切りが呼吸する
    const br = (1 - Math.cos(t / 24 * Math.PI * 2)) / 2;
    const grow = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    rect(10, 2, 4, 2, "#c8d0e0");
    rect(7, 4, 10, 17, "#fc8c1c");
    rect(7, 4, 10, 1, "#ffc468");
    rect(16, 5, 1, 16, "#d86810");
    rect(9, 6, 6, 13, "#241828");
    for (let i = 0; i < 4; i++) {
      const y = 16 - i * 3;
      const lv = (1 - Math.cos(t / 24 * Math.PI * 2 - i * 0.7)) / 2;
      const c = i < 2 ? (lv > 0.66 ? "#ffd048" : lv > 0.33 ? "#ffac28" : "#ff8c1c") : (i === 2 && br > 0.55 ? "#ac6028" : "#4c3844");
      rect(9, y, 6, 2, c);
      if (i < 2) rect(9, y, 6, 1, lv > 0.66 ? "#fff4b0" : lv > 0.33 ? "#ffd070" : "#ffac48");
    }
    const G = "#48c444", L = "#b4f478", D = "#229030";
    // つる
    line(5, 20, 16, 19, G);
    line(16, 19, 18, 15, D);
    line(18, 15, 15, 12, G);
    line(15, 12, 7, 11, G);
    line(7, 11, 5, 8, D);
    line(5, 8, 7, 4, G);
    const sw = Math.sin(t / 24 * Math.PI * 2) > 0 ? 1 : 0;
    const leaf = (x, y, dir, up) => {
      rect(x, y, 3, 2, G);
      put(x + (dir > 0 ? 3 : -1), y + up, G);
      put(x + 1, y, L);
      put(x + (dir > 0 ? 2 : 0), y + 1, D);
    };
    leaf(3, 17 + sw, -1, 0);
    leaf(17, 13 - sw, 1, 0);
    leaf(3, 9 - sw, -1, 0);
    const n = Math.round(grow * 2);
    line(16, 11, 17, 7, D);
    rect(17, 7 - n, 1 + (n > 0 ? 1 : 0), 1 + n, G);
    put(18, 6 - n, L);
    if (n > 1) put(19, 4, G);
    put(15, 8, G); put(16, 8, L);
    [[3, 4], [20, 10], [20, 20]].forEach(([x, y], i) => {
      const p = (t + i * 8) % 24;
      if (p < 12) spark(x, y, p < 3 || p > 8 ? 0 : 1, "#ffd048", "#fff4b0");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return battery_saver_8bit;
}
]);
