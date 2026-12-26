window.pixelBatch("5151-16bit",[
function(){
const carved_bear_16bit = (() => {
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 1; y += 2;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const WOOD = ["#1f110f", "#35201a", "#4c2e22", "#6a4330", "#8c5d3e", "#b58055"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const flap = Math.round(2 * Math.sin(ph * 4));
    // 台座
    part(() => {
      poly([9, 55, 60, 55, 63, 58, 6, 58], "#c99254");
      rect(6, 58, 58, 4, (i, j) => j === 0 ? "#a96f3c" : (i * 3 + j * 7) % 17 < 4 ? "#6f4224" : "#8a572f");
    });
    // 奥の脚
    part(() => { seg(27, 40, 25, 54, 4, WOOD.slice(0, 3)); seg(48, 40, 46, 54, 4, WOOD.slice(0, 3)); });
    // 胴
    part(() => {
      ell(40, 34, 22, 15, WOOD);
      ell(31, 30, 13, 13, WOOD);
    });
    // 手前の脚
    part(() => { seg(33, 40, 34, 52, 5, WOOD); ell(32, 53, 6.5, 3, WOOD); });
    part(() => { ell(52, 39, 9, 9, WOOD); seg(55, 42, 55, 52, 4.5, WOOD); ell(53, 53, 6.5, 3, WOOD); });
    for (const x of [28, 31, 34, 50, 53, 56]) px(x, 54, "#d9b184");
    // 尾
    part(() => ell(61, 31, 2.5, 3, WOOD));
    // 頭
    part(() => { ell(26, 17, 4, 4.5, WOOD); });
    part(() => {
      ell(20, 27, 11, 10, WOOD);
      seg(17, 30, 9, 34, 4.5, WOOD);
    });
    part(() => ell(19, 18, 3.5, 4, WOOD));
    px(19, 18, "#24130f"); px(19, 19, "#24130f"); px(20, 19, "#24130f");
    // 目と鼻
    rect(15, 25, 2, 2, "#0d0708"); px(15, 25, "#ffffff");
    rect(5, 31, 3, 2, "#0d0708"); px(5, 31, "#9a7a70");
    // 鑿跡
    for (const [x, y, l] of [[36, 27, 4], [44, 25, 4], [52, 28, 3], [40, 34, 5], [48, 34, 3], [30, 34, 3], [56, 35, 3], [35, 41, 4], [44, 42, 4], [23, 23, 3], [26, 29, 3], [31, 45, 2], [55, 46, 2]]) {
      line(x, y, x + l, y - 2, "#b58055");
      line(x + 1, y + 1, x + l, y, "#2b1814");
    }
    // 鮭
    part(() => {
      poly([23, 37, 29, 33 + flap, 27, 39, 30, 45 + flap, 22, 41], "#d9776a");
      poly([4, 37, 8, 34, 16, 34, 24, 37, 24, 41, 16, 44, 9, 43, 4, 40], (x, y) =>
        y < 37 ? "#546b83" : y < 39 ? "#9fb6c4" : y < 41 ? "#f09a86" : "#ffd3bd");
      poly([14, 44, 19, 43, 18, 47], "#d9776a");
    });
    line(9, 35, 9, 42, "#4a5a70");
    px(6, 37, "#0d0708"); px(7, 37, "#ffffff");
    line(4, 40, 8, 40, "#7d3f45");
    for (const x of [12, 15, 18, 21]) { px(x, 36, "#33445a"); px(x + 1, 38, "#e8f4f8"); }
    // 上あごが鮭をくわえる
    part(() => seg(17, 31, 10, 33, 2, WOOD.slice(2)));
    rect(5, 31, 3, 2, "#0d0708"); px(5, 31, "#9a7a70");
    px(12, 35, "#fff4e0"); px(16, 34, "#fff4e0");
    // 背を流れる艶
    const s = 24 + Math.round(f * 40 / N);
    for (let x = s; x < s + 8; x++) {
      for (let y = 17; y < 36; y++) {
        const i = y * S + x;
        if (x < 62 && main[i] && main[i] !== K && WOOD.indexOf(main[i]) >= 2 && main[i - 2 * S] === K) {
          px(x, y, "#e3b07c"); px(x, y + 1, "#c48f61");
          break;
        }
      }
    }
    if (f < 12) spark(47, 14, f < 4 || f > 7 ? 1 : 2, "#ffe2a8");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carved_bear_16bit;
},
function(){
const balafon_16bit = (() => {
  const S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const BAMBOO = ["#6e5222", "#a07a2c", "#cda443", "#eccf74"];
  const BAR = ["#5d2a1c", "#8c4327", "#b8622f", "#dc8a45", "#f4b566"];
  const GOURD = ["#7a3512", "#a95418", "#d57d22", "#f2a93a", "#ffd673"];
  function scene(f) {
    const beat = (f / 6) | 0, step = f % 6;
    const hits = [0, 4, 2, 5, 1, 6, 3, 5];
    const hit = hits[beat % 8];
    const barX = (i) => 7 + i * 8;
    const barY = (i) => 25 + i * 1;
    // 脚
    part(() => { seg(6, 32, 8, 60, 2, BAMBOO); seg(62, 36, 60, 60, 2, BAMBOO); });
    part(() => seg(8, 56, 60, 56, 1.4, BAMBOO));
    // 瓢箪
    for (let i = 0; i < 7; i++) {
      const rang = hit === i && step < 5;
      const sh = rang ? [1, -1, 1, -1, 0][step] : 0;
      const r = 5.6 - i * 0.35;
      const x = barX(i) + 2 + sh, y = 41 + i * 0.7;
      part(() => {
        rect(x - 1, y - 6, 3, 5, "#8a4a1c");
        ell(x, y + r - 2, r, r + 1.2, GOURD);
      });
      px(x - 1, y + r - 2, "#ffe9a8");
      if (rang) { fx(x - 2, y + 2 * r + 3, "#ffd673"); fx(x + 2, y + 2 * r + 3, "#ffd673"); fx(x, y + 2 * r + 4, "#ffd673"); }
    }
    // 竹枠
    part(() => seg(4, 28, 64, 34, 2, BAMBOO));
    // 木の音板
    for (let i = 0; i < 7; i++) {
      const down = hit === i && step < 2 ? 1 : 0;
      const x = barX(i), y = barY(i) + down, h = 17 - i;
      part(() => {
        rect(x, y, 6, h, (a, b) => a === 0 ? BAR[4] : a === 5 ? BAR[1] : b === 0 ? BAR[4] : (b + i) % 5 === 3 && a > 1 ? BAR[2] : BAR[3]);
        rect(x, y + h - 2, 6, 2, BAR[1]);
      });
      px(x + 2, y + 2, "#3a1a14"); px(x + 3, y + 2, "#3a1a14");
      px(x + 2, y + h - 4, "#3a1a14"); px(x + 3, y + h - 4, "#3a1a14");
      if (hit === i && step < 3) rect(x + 1, y + 1, 4, 3, "#ffe3a0");
    }
    // 撥
    const mallet = (tx, ty, side) => {
      part(() => {
        seg(tx + side * 8, ty - 12, tx, ty, 1, ["#9a6a34", "#d9a760", "#f3cf8c"]);
      });
      part(() => ell(tx, ty, 3.2, 3.2, ["#7d1f28", "#c43a3a", "#ef6a50", "#ffb08a"]));
    };
    const lift = [0, 3, 8, 11, 9, 4][step];
    const cur = beat % 2;
    const leftHit = hits[(cur ? beat + 1 : beat) % 8], rightHit = hits[(cur ? beat : beat + 1) % 8];
    mallet(barX(leftHit) + 2, barY(leftHit) - 2 - (cur ? 11 - lift * 0.7 : lift), -1);
    mallet(barX(rightHit) + 3, barY(rightHit) - 2 - (cur ? lift : 11 - lift * 0.7), 1);
    if (step < 3) {
      const x = barX(hit) + 2, y = barY(hit) - 5 - step;
      fx(x - 4, y, "#ffc94a"); fx(x - 5, y - 1, "#ffc94a"); fx(x + 5, y, "#ffc94a"); fx(x + 6, y - 1, "#ffc94a");
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balafon_16bit;
},
function(){
const nyckelharpa_16bit = (() => {
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 2; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const WOOD = ["#5a2c18", "#8a4a22", "#b86c2e", "#dc9444", "#f5bd6c"];
  const DARK = ["#2e1710", "#4e2a1a", "#724226", "#946038"];
  function note(x, y, c) {
    px(x, y + 4, c); px(x + 1, y + 4, c); px(x, y + 5, c); px(x + 1, y + 5, c);
    for (let j = 0; j < 5; j++) px(x + 2, y + j, c);
    px(x + 3, y, c); px(x + 4, y + 1, c); px(x + 4, y + 2, c);
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 軸線: 胴(左下)から糸倉(右上)へ
    const at = (t, o) => [10 + t * 0.86 - o * 0.51, 55 - t * 0.51 - o * 0.86];
    const pts = (list) => { const r = []; for (const [t, o] of list) r.push(...at(t, o)); return r; };
    const bar = (t0, o0, t1, o1, r, c) => { const a = at(t0, o0), b = at(t1, o1); seg(a[0], a[1], b[0], b[1], r, c); };
    // 肩掛けの帯
    part(() => {
      const a = at(3, 2), b = at(56, 2);
      let p = a;
      for (let i = 1; i <= 16; i++) {
        const u = i / 16;
        const q = [a[0] + (b[0] - a[0]) * u - Math.sin(u * Math.PI) * 13, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 16];
        seg(p[0], p[1], q[0], q[1], 1.3, ["#6d1f2c", "#a93340", "#d8585a"]);
        p = q;
      }
    });
    // 木の鍵
    for (let i = 0; i < 6; i++) {
      const down = ((f / 4) | 0) % 6 === (i * 5) % 6 ? 2 : 0;
      const t = 27 + i * 4.4;
      part(() => bar(t, -4, t, -10 + down, 1.2, down ? ["#d9a15a", "#ffd995", "#fff0c4"] : ["#8a5a30", "#c08a4c", "#eac07a"]));
    }
    // 胴
    part(() => {
      poly(pts([[0, 4], [3, 10], [11, 11], [16, 6], [20, 6], [25, 9], [30, 7], [31, -6], [24, -10], [18, -6], [14, -6], [9, -11], [2, -10], [-1, -4]]), (x, y) => {
        const o = -(x - 10) * 0.51 - (y - 55) * 0.86;
        return o > 6 ? WOOD[4] : o > 1 ? WOOD[3] : o > -5 ? WOOD[2] : WOOD[1];
      });
    });
    // 棹と鍵箱
    part(() => bar(27, 0, 54, 0, 4, DARK.concat("#b8844e")));
    part(() => bar(27, -2.5, 50, -2.5, 1.8, WOOD));
    // 糸倉の渦巻き
    part(() => {
      const c = at(60, 1);
      ell(c[0], c[1], 4.5, 4.5, WOOD);
      bar(53, 0, 58, 0, 2.6, WOOD);
    });
    const c = at(60, 1);
    px(c[0], c[1], DARK[0]); px(c[0] + 1, c[1], DARK[0]); px(c[0] + 1, c[1] + 1, DARK[0]); px(c[0] - 1, c[1] - 1, DARK[0]);
    part(() => { bar(54, 4, 54, 8, 1.4, DARK); bar(50, -4, 50, -8, 1.4, DARK); });
    // 弦
    for (const o of [3, 0.8, -1.2]) {
      const a = at(5, o), b = at(54, o);
      line(a[0], a[1], b[0], b[1], "#f4ead2");
    }
    part(() => bar(6, -5, 6, 6, 1.3, DARK));
    // 響孔と駒
    for (const o of [6, -7]) { bar(12, o, 17, o - 0.5, 0.6, DARK[0]); }
    bar(14, -3, 14, 5, 0.8, "#f8dca4");
    // 短い弓
    const slide = Math.round(7 * Math.sin(ph * 4));
    const a = [9 + slide * 0.5, 35 + slide * 0.86], b = [27 + slide * 0.5, 62 - 2 + slide * 0.86 * 0.2];
    const bx0 = 12 + slide * 0.55, by0 = 30 + slide * 0.75, bx1 = 28 + slide * 0.55, by1 = 55 + slide * 0.75;
    part(() => seg(bx0 - 3, by0 + 2, bx1 - 3, by1 + 2, 0.6, "#fff6e0"));
    part(() => {
      seg(bx0, by0, (bx0 + bx1) / 2 + 2, (by0 + by1) / 2 - 1, 1.1, DARK);
      seg((bx0 + bx1) / 2 + 2, (by0 + by1) / 2 - 1, bx1, by1, 1.1, DARK);
      seg(bx0, by0, bx0 - 3, by0 + 2, 1, DARK[2]);
    });
    part(() => rect(bx1 - 4, by1 - 1, 4, 4, (i, j) => j === 0 ? "#f5bd6c" : "#8a4a22"));
    // 流れる音符
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % N) / N;
      const x = 24 - u * 17 + Math.sin(u * 7) * 2, y = 27 - u * 20;
      if (u < 0.85) part(() => note(x, y, ["#3f8fd6", "#e0558a", "#e8a21e"][i]));
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nyckelharpa_16bit;
},
function(){
const kagura_suzu_16bit = (() => {
  const S = 72, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 2; y += 2;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const GOLD = ["#7a4a0c", "#b87614", "#e8aa26", "#ffd54a", "#fff2a8"];
  const RIB = [["#2c6a3a", "#48a050", "#8ad06a"], ["#a8780c", "#e8b420", "#ffe268"], ["#9a1c2c", "#dc3440", "#ff7a6a"], ["#8d93ab", "#e4e6f0", "#ffffff"], ["#43247a", "#7446b4", "#a87ee0"]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const shake = Math.round(3 * Math.sin(ph * 3) * (f < 24 ? 1 : 0.35));
    // 五色の布
    for (const i of [0, 4, 1, 3, 2]) {
      part(() => {
        for (let y = 38; y <= 62; y++) {
          const u = (y - 38) / 24;
          const x = 34 + (i - 2) * (2.5 + u * 10) + Math.sin(ph * 3 - u * 4 + i) * 3 * u + shake * (0.6 - u);
          const w = 2.5 + u * 2.3;
          const fold = Math.sin(u * 8 - ph * 3 + i * 2);
          rect(x - w / 2, y, w + 1, 1, RIB[i][fold > 0.45 ? 2 : fold < -0.45 ? 0 : 1]);
        }
      });
    }
    // 柄
    part(() => {
      seg(34 + shake * 0.4, 40, 34 + shake, 8, 2.2, ["#6a2a18", "#a8482a", "#d8744a"]);
    });
    part(() => { rect(30 + shake * 0.4, 36, 9, 4, (i, j) => j === 0 ? GOLD[4] : j === 3 ? GOLD[1] : GOLD[3]); });
    part(() => ell(34 + shake, 7, 3, 3, GOLD));
    // 三段の輪と鈴
    const tiers = [[14, 8, 4], [23, 12, 5], [32, 16, 7]];
    tiers.forEach(([y, rx, n], t) => {
      const ox = shake * (1 - t * 0.2);
      part(() => {
        shape(34 + ox - rx, y - 4, 34 + ox + rx, y + 4, (x, yy) => {
          const nx = (x - 34 - ox) / rx, ny = (yy - y) / 3.5, d = nx * nx + ny * ny;
          return d <= 1 && d > 0.55 ? (ny < 0 ? GOLD[2] : GOLD[1]) : null;
        });
      });
      for (let k = 0; k < n; k++) {
        const bx = 34 + ox - rx + k * (2 * rx / (n - 1));
        const jig = f < 24 ? ((f + k + t) % 4 < 2 ? 0 : 1) : 0;
        const by = y + 2.5 + Math.sin(k / (n - 1) * Math.PI) * 2.5 + jig;
        part(() => ell(bx, by, 3.1, 3.3, GOLD));
        px(bx - 1, by - 1, "#ffffff");
        px(bx - 1, by + 2, "#4a2a08"); px(bx, by + 2, "#4a2a08"); px(bx + 1, by + 2, "#4a2a08");
      }
    });
    const spots = [[18, 36], [50, 20], [22, 14], [52, 35], [44, 9], [15, 24]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 6) % 36;
      if (t < 9) spark(spots[k][0] + shake, spots[k][1], t < 3 || t > 5 ? 1 : 3, "#ffd54a");
    }
    if (f < 24 && f % 8 < 4) {
      for (const s of [-1, 1]) { line(34 + s * 22, 22, 34 + s * 25, 20, "#e8aa26"); line(34 + s * 23, 28, 34 + s * 27, 28, "#e8aa26"); }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kagura_suzu_16bit;
},
function(){
const cuica_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const STEEL = ["#4a5470", "#6f7d9c", "#9aa9c4", "#c6d4e8", "#f2f8ff"];
  const SKIN = ["#a8784c", "#cda06c", "#e9c590", "#fbe2b4"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const rub = Math.round(4 * Math.sin(ph * 3));
    const shk = Math.abs(rub) < 3 ? (f % 2 ? 1 : -1) : 0;
    const bands = (x, y) => {
      const u = (y - 17) / 38;
      return u < 0.1 ? STEEL[2] : u < 0.22 ? STEEL[4] : u < 0.34 ? STEEL[3] : u < 0.62 ? STEEL[2] : u < 0.76 ? STEEL[1] : u < 0.88 ? STEEL[3] : STEEL[0];
    };
    // 胴
    part(() => {
      ell(47 + shk, 34, 10, 19, (x, y) => SKIN[y < 24 ? 3 : y < 42 ? 2 : 1]);
      poly([25, 15, 47 + shk, 15, 47 + shk, 53, 25, 53], bands);
      ell(25, 34, 12, 19, bands);
    });
    // 皮の縁金
    part(() => {
      shape(36, 13, 60, 55, (x, y) => {
        const nx = (x - 47 - shk) / 10.5, ny = (y - 34) / 19.5, d = nx * nx + ny * ny;
        return d <= 1 && d > 0.62 && x >= 47 + shk - 2 ? (y < 28 ? STEEL[4] : y < 42 ? STEEL[2] : STEEL[1]) : null;
      });
    });
    for (const [x, y] of [[44, 18], [43, 34], [44, 50]]) part(() => { rect(x - 8, y - 1, 9, 3, (i, j) => j === 0 ? STEEL[4] : STEEL[1]); rect(x, y - 2, 3, 5, "#e8b84a"); });
    // 開いた面と内側の皮
    part(() => ell(25, 34, 10, 17, (x, y, nx, ny) => nx * nx + ny * ny > 0.78 ? (ny < 0 ? "#dce8f8" : "#8797b8") : "#3a2c40"));
    ell(27, 34, 6.5, 12.5, (x, y, nx, ny) => ny + nx < -0.4 ? "#a8784c" : "#cda06c");
    const wave = (f % 6) / 6;
    ell(27, 34, 2 + wave * 4, 3 + wave * 8, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? "#fbe2b4" : null);
    ell(27, 34, 1.8, 2.5, "#6a4428");
    // 細い棒とこする手
    part(() => seg(27, 34, 7, 45 + shk, 1.2, ["#8a5a22", "#d8a04c", "#ffd88a"]));
    const hx = 14 - rub, hy = 41 + rub * 0.55;
    part(() => {
      ell(hx, hy, 4.5, 4, ["#b8c4dc", "#e2e8f6", "#ffffff"]);
      seg(hx - 1, hy + 3, hx - 4, hy + 8, 2.2, ["#8a98bc", "#c4cee4", "#eef2fc"]);
    });
    part(() => { seg(hx - 4, hy + 11, hx - 5, hy + 14, 3.4, ["#1f4a80", "#2f70b4", "#58a0dc"]); });
    part(() => ell(hx - 3.5, hy + 8.5, 3.4, 3.2, ["#c07850", "#eaa878", "#ffd0a4"]));
    // 脚
    part(() => { seg(30, 53, 28, 60, 1.5, STEEL); seg(46, 52, 49, 60, 1.5, STEEL); });
    // 曲線の音
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 12) % 36) / 36;
      const bx = 33 + i * 9 + u * 6, by = 13 - u * 6 - (i === 1 ? 1 : 0);
      const c = ["#e0558a", "#2f9ad6", "#e8a21e"][i];
      if (u < 0.8) {
        part(() => {
          for (let k = 0; k <= 9; k++) {
            const x = bx + k, y = by + Math.sin(k * 0.8 + ph * 3) * 2.5;
            px(x, y, c); px(x, y + 1, c);
          }
          ell(bx - 1, by + Math.sin(ph * 3) * 2.5 + 1, 1.8, 1.8, c);
        });
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cuica_16bit;
},
function(){
const climbing_monkey_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const FUR = ["#4a2414", "#73391c", "#a0582a", "#c87c3c", "#e8a45c"];
  const FACE = ["#c08a5c", "#e8b886", "#ffdcae"];
  const BAR = ["#5a3418", "#8a5626", "#bd8040", "#e8b468"];
  function scene(f) {
    const up = f < 36;
    const step = (f / 6) | 0;
    const cyc = up ? (step % 2) : 0;
    const my = up ? 45 - step * 4 - (f % 6 > 2 ? 2 : 0) : 21 + Math.round(24 * Math.pow((f - 36 + 1) / 12, 1.6));
    const ring = f >= 30 && f < 42;
    const swing = ring ? [2, -2][((f / 2) | 0) % 2] : 0;
    // 上の棒
    part(() => seg(13, 8, 55, 8, 3, BAR));
    part(() => { ell(12, 8, 3.5, 4, BAR); ell(56, 8, 3.5, 4, BAR); });
    // 紐
    const lx = (y) => 30 - (y - 10) * 0.16, rx = (y) => 38 + (y - 10) * 0.16;
    for (const sx of [lx, rx]) {
      for (let y = 11; y <= 62; y++) { px(sx(y), y, (y % 4) < 2 ? "#f1d9a8" : "#c29a62"); px(sx(y) + 1, y, "#a67c46"); }
    }
    for (const [x, c] of [[lx(62), "#d8333c"], [rx(62), "#2f70b4"]]) part(() => ell(x + 0.5, 61, 3.5, 3.5, c === "#d8333c" ? ["#8a1c28", c, "#ff7a6a"] : ["#1c3f70", c, "#6ab0ee"]));
    // 鈴
    part(() => {
      ell(49 + swing, 15, 4.5, 4.5, ["#8a5a0c", "#c88a14", "#f2bc30", "#ffe474"]);
      rect(44 + swing, 17, 11, 2, "#c88a14");
    });
    px(47 + swing, 13, "#ffffff"); px(49 + swing, 20, "#4a2a08"); px(49 + swing, 21, "#4a2a08");
    if (ring) { for (const [a, b, c, d] of [[56, 13, 60, 11], [56, 18, 61, 19], [43, 13, 41, 11]]) line(a, b, c, d, "#f2bc30"); }
    // 尾
    const y = my;
    part(() => {
      let ax = 37, ay = y + 14;
      for (let i = 1; i <= 14; i++) {
        const a = i * 0.34;
        const bx = 42 + Math.sin(a - 0.9) * (9 - i * 0.3), by = y + 12 + Math.cos(a - 0.9) * -(6 - i * 0.2) + 6;
        seg(ax, ay, bx, by, 1.4, FUR.slice(1));
        ax = bx; ay = by;
      }
    });
    // 手足
    const limb = (x0, y0, x1, y1) => {
      part(() => { seg(x0, y0, (x0 + x1) / 2 + (x1 < 34 ? -4 : 4), (y0 + y1) / 2 + 2, 2.6, FUR); seg((x0 + x1) / 2 + (x1 < 34 ? -4 : 4), (y0 + y1) / 2 + 2, x1, y1, 2.4, FUR); });
      part(() => ell(x1, y1, 3, 2.8, FACE));
    };
    const a = cyc ? 0 : 5;
    limb(30, y + 4, lx(y - 8 + a), y - 8 + a);
    limb(38, y + 4, rx(y - 3 - a), y - 3 - a);
    limb(31, y + 12, lx(y + 16 - a), y + 16 - a);
    limb(37, y + 12, rx(y + 11 + a), y + 11 + a);
    // 胴
    part(() => ell(34, y + 8, 7, 8.5, FUR));
    ell(34, y + 10, 3.8, 4.8, FACE);
    // 頭
    part(() => { ell(26, y - 3, 3.5, 3.8, FUR); ell(42, y - 3, 3.5, 3.8, FUR); });
    px(26, y - 3, "#e8b886"); px(42, y - 3, "#e8b886"); px(26, y - 2, "#e8b886"); px(42, y - 2, "#e8b886");
    part(() => ell(34, y - 3, 8, 7.5, FUR));
    ell(31.5, y - 3, 3.4, 3.4, "#ffdcae"); ell(36.5, y - 3, 3.4, 3.4, "#ffdcae"); ell(34, y + 0.5, 4.8, 3.2, "#ffdcae");
    for (const ex of [31, 36]) {
      if (up) { rect(ex, y - 4, 2, 2, "#251728"); px(ex, y - 4, "#ffffff"); }
      else { px(ex - 1, y - 3, "#251728"); px(ex, y - 4, "#251728"); px(ex + 1, y - 4, "#251728"); px(ex + 2, y - 3, "#251728"); }
    }
    px(33, y - 1, "#8a5030"); px(35, y - 1, "#8a5030");
    line(32, y + 1, 36, y + 1, "#8a3030");
    px(34, y + 2, "#e05060");
    if (!up && f < 45) for (const x of [26, 42]) line(x, y - 16, x, y - 11, "#9ab0d0");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_monkey_16bit;
},
function(){
const play_vegetables_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const RAD = ["#aeb4cc", "#d4d8e8", "#f2f3fa", "#ffffff"];
  const BERRY = ["#8a1028", "#bf1d34", "#e8343e", "#ff6a5c", "#ffa08c"];
  const LEAF = ["#1f5a2c", "#348a3a", "#5cb844", "#9ade60"];
  const WD = ["#7a4a20", "#a86e32", "#d29a50", "#f0c478", "#ffe2a4"];
  function scene(f) {
    // 包丁の高さと割れ幅
    let ky, gap;
    if (f < 10) { ky = 0; gap = 0; }
    else if (f < 14) { ky = [6, 14, 22, 26][f - 10]; gap = f === 13 ? 1 : 0; }
    else if (f < 20) { ky = 26; gap = [3, 5, 6, 5, 5, 5][f - 14]; }
    else if (f < 28) { ky = 26 - (f - 19) * 3; gap = 5; }
    else if (f < 36) { ky = 0; gap = 5; }
    else if (f < 41) { ky = 0; gap = [4, 3, 1, 0, 0][f - 36]; }
    else { ky = 0; gap = 0; }
    // まな板
    part(() => {
      poly([8, 47, 60, 47, 65, 55, 3, 55], (x, y) => (y === 50 && x % 13 < 8) || (y === 53 && x % 11 < 6) ? "#dca65c" : "#f0c478");
      rect(3, 56, 63, 5, (i, j) => j === 0 ? WD[2] : j === 4 ? WD[0] : WD[1]);
    });
    // 大根
    const radish = (side) => {
      const off = side * gap;
      part(() => {
        const cut = 29;
        const clip = (x) => side < 0 ? x - off <= cut : x - off > cut;
        shape(3, 30, 66, 52, (x, y) => {
          if (!clip(x)) return null;
          const lx = x - off;
          const nx = (lx - 27) / 19, ny = (y - 43) / 8.5;
          if (nx * nx + ny * ny > 1) {
            const tx = (lx - 10) / 10, ty = (y - 45) / 3;
            if (tx * tx + ty * ty > 1) return null;
          }
          return tone(RAD, 0.62 - ny * 0.55);
        });
      });
      if (side > 0) {
        for (const [x, y] of [[36, 41], [33, 46], [41, 45]]) line(x + off, y, x + 3 + off, y, "#aeb4cc");
      } else {
        for (const [x, y] of [[15, 43], [20, 47], [22, 39]]) line(x + off, y, x + 3 + off, y, "#aeb4cc");
      }
      if (gap > 1) {
        const x = side < 0 ? 28 + off : 31 + off;
        part(() => ell(x, 43, 2.6, 8, "#e8cfa0"));
        rect(x - 1, 39, 2, 8, "#5cb844");
        rect(x - 1, 41, 2, 4, "#e8cfa0");
      }
    };
    radish(-1); radish(1);
    // 葉
    part(() => {
      const bx = 45 + gap;
      for (const [x, y, rx, ry] of [[bx + 6, 36, 4, 6], [bx + 10, 41, 6, 4], [bx + 8, 47, 5, 3.5]]) {
        seg(bx, 43, x, y, 1.3, LEAF.slice(1));
        ell(x, y, rx, ry, LEAF);
      }
    });
    line(46 + gap, 43, 55 + gap, 41, "#c8f088"); line(46 + gap, 42, 51 + gap, 36, "#c8f088");
    // 苺
    part(() => {
      shape(5, 45, 23, 61, (x, y) => {
        const u = (y - 47) / 13;
        if (u < 0 || u > 1) return null;
        const w = u < 0.3 ? 6 + u * 8 : 8.4 * (1 - (u - 0.3) * 1.15);
        const d = (x - 14) / Math.max(1, w);
        if (Math.abs(d) > 1) return null;
        return tone(BERRY, 0.56 - d * 0.3 - (u - 0.4) * 0.45);
      });
    });
    for (const [x, y] of [[11, 50], [16, 51], [13, 54], [18, 49], [15, 57], [9, 52]]) px(x, y, "#ffe06a");
    part(() => { poly([8, 46, 14, 43, 20, 46, 17, 49, 14, 47, 11, 49], "#5cb844"); seg(14, 45, 15, 41, 1, "#348a3a"); });
    // 包丁
    const kx = 29, y0 = 9 + ky;
    part(() => {
      poly([kx - 4, y0, kx + 7, y0, kx + 7, y0 + 15, kx + 3, y0 + 19, kx - 4, y0 + 20], (x, y) => x < kx - 2 || y > y0 + 16 ? WD[4] : x > kx + 4 ? WD[2] : WD[3]);
    });
    part(() => { seg(kx + 1, y0 - 1, kx + 1, y0 - 6, 1.8, ["#3a1c10", "#6a3418", "#9c5428"]); rect(kx - 2, y0 - 1, 7, 2, "#3a1c10"); });
    line(kx - 4, y0 + 19, kx + 2, y0 + 18, "#fff8e0");
    line(kx + 1, y0 + 3, kx + 1, y0 + 12, "#d29a50"); line(kx + 3, y0 + 6, kx + 3, y0 + 14, "#d29a50");
    if (f >= 13 && f < 17) {
      for (const s of [-1, 1]) { line(29 + s * 8, 32, 29 + s * 12, 27, "#ffb02e"); line(29 + s * 10, 36, 29 + s * 16, 34, "#ffb02e"); }
    }
    if (f >= 39 && f < 45) spark(29, 33, f < 41 || f > 43 ? 2 : 4, "#ffd54a");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_vegetables_16bit;
},
function(){
const paper_dollset_16bit = (() => {
  const S = 72, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const CARD = "#fbf4e6";
  const DRESS = [
    ["#a81c48", "#e0407a", "#ff86ac", "#ffd0de"],
    ["#1c4f8a", "#2f80cc", "#66b8f2", "#c4ecff"],
    ["#2c6a30", "#4ea044", "#8cd064", "#fff09a"]
  ];
  function cloth(k, cx, cy, sq) {
    const c = DRESS[k];
    part(() => {
      for (const s of [-1, 1]) {
        rect(cx + s * 8 * sq - 2, cy - 2, 5, 4, CARD);
        rect(cx + s * 11 * sq - 2, cy + 14, 5, 4, CARD);
      }
    });
    part(() => {
      const w = (v) => cx + v * sq;
      if (k === 0) poly([w(-6), cy - 3, w(-2), cy - 1, w(2), cy - 1, w(6), cy - 3, w(9), cy + 3, w(5), cy + 5, w(5), cy + 8, w(12), cy + 20, w(-12), cy + 20, w(-5), cy + 8, w(-5), cy + 5, w(-9), cy + 3], (x) => x < cx - 5 ? c[2] : x > cx + 5 ? c[0] : c[1]);
      else if (k === 1) {
        poly([w(-6), cy - 3, w(6), cy - 3, w(11), cy + 8, w(7), cy + 10, w(6), cy + 6, w(6), cy + 10, w(-6), cy + 10, w(-6), cy + 6, w(-7), cy + 10, w(-11), cy + 8], (x, y) => (y - cy) % 4 === 0 ? c[3] : x > cx + 3 ? c[0] : c[1]);
        poly([w(-7), cy + 10, w(7), cy + 10, w(8), cy + 21, w(2), cy + 21, w(0), cy + 14, w(-2), cy + 21, w(-8), cy + 21], "#4a4a78");
      } else {
        poly([w(-7), cy - 3, w(-2), cy, w(2), cy, w(7), cy - 3, w(8), cy + 8, w(11), cy + 20, w(-11), cy + 20, w(-8), cy + 8], (x, y) => (x + y) % 7 === 0 && y > cy + 4 ? c[3] : x < cx - 4 ? c[2] : c[1]);
      }
    });
    if (k === 0) { rect(cx - 5 * sq, cy + 8, 11 * sq, 2, c[3]); for (let i = -9; i <= 9; i += 4) px(cx + i * sq, cy + 17, c[3]); }
    if (k === 1) { px(cx, cy + 1, "#ffd54a"); px(cx, cy + 5, "#ffd54a"); }
    if (k === 2) { rect(cx - 7 * sq, cy + 8, 15 * sq, 2, "#ffd54a"); ell(cx, cy + 3, 1.5, 1.5, "#ffffff"); }
  }
  function scene(f) {
    const k = (f / 20) | 0, t = f % 20;
    const cx = 27;
    // 台紙の型
    part(() => {
      ell(cx, 18, 14, 13, CARD);
      poly([cx - 7, 28, cx + 7, 28, cx + 15, 45, cx + 11, 47, cx + 7, 39, cx + 8, 60, cx - 8, 60, cx - 7, 39, cx - 11, 47, cx - 15, 45], CARD);
      rect(cx - 13, 58, 27, 6, "#e6d8bc");
    });
    // 髪
    part(() => { ell(cx, 17, 11.5, 11, ["#3a1c14", "#5e2e1c", "#88482a", "#b86c3a"]); ell(cx - 10, 24, 3, 5, ["#3a1c14", "#5e2e1c", "#88482a"]); ell(cx + 10, 24, 3, 5, ["#3a1c14", "#5e2e1c", "#88482a"]); });
    // 体
    part(() => {
      for (const s of [-1, 1]) {
        seg(cx + s * 5, 31, cx + s * 11, 44, 2, ["#d8906c", "#f4b890", "#ffd8b4"]);
        seg(cx + s * 3, 42, cx + s * 4, 57, 2.2, ["#d8906c", "#f4b890", "#ffd8b4"]);
      }
      rect(cx - 5, 30, 11, 15, "#f4b890");
    });
    rect(cx - 5, 31, 11, 13, "#ffffff");
    part(() => { ell(cx - 4.5, 59, 3.5, 2.5, "#c22c3c"); ell(cx + 4.5, 59, 3.5, 2.5, "#c22c3c"); });
    part(() => ell(cx, 21, 8.5, 8, (x, y, nx, ny) => ny > 0.6 || nx > 0.7 ? "#f4b890" : "#ffd8b4"));
    part(() => poly([cx - 10, 18, cx - 8, 11, cx, 8, cx + 8, 11, cx + 10, 18, cx + 3, 15, cx - 1, 18, cx - 4, 15], "#88482a"));
    line(cx - 5, 11, cx + 1, 10, "#d08a50");
    for (const ex of [cx - 4, cx + 3]) {
      if (f % 30 > 27) line(ex, 22, ex + 1, 22, "#3a1c14");
      else { rect(ex, 21, 2, 3, "#3a1c14"); px(ex, 21, "#ffffff"); }
    }
    px(cx - 6, 25, "#ff8a8a"); px(cx - 5, 25, "#ff8a8a"); px(cx + 5, 25, "#ff8a8a"); px(cx + 6, 25, "#ff8a8a");
    line(cx - 1, 26, cx + 1, 26, "#c2404c");
    // 着ている服
    const prev = (k + 2) % 3;
    cloth(t < 9 ? prev : k, cx, 33, 1);
    // 飛んでくる服
    if (t < 9) {
      const u = t / 9;
      const x = 57 + (cx - 57) * u, y = 33 - Math.sin(u * Math.PI) * 15;
      cloth(k, x, y, 0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * 2)));
    }
    // 次の服
    part(() => rect(48, 37, 18, 26, "#d9c8a4"));
    cloth((k + 1) % 3, 56.5, 41, 0.6);
    if (t >= 9 && t < 15) { spark(cx - 15, 34, t < 11 ? 3 : 2, "#ffd54a"); spark(cx + 15, 48, t < 11 ? 2 : 3, "#ffd54a"); }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_dollset_16bit;
},
function(){
const button_spinner_16bit = (() => {
  const S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const HUE = [["#9a1c34", "#e0384c", "#ff8078"], ["#b87410", "#f4b028", "#ffe474"], ["#1c6a48", "#30a86c", "#7ce0a0"], ["#1c4a94", "#3078d8", "#78bcff"]];
  const WD = ["#6a3a1a", "#9c5c28", "#cc8a44", "#f0bc74"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const speed = Math.abs(Math.sin(ph * 2));
    const hx = 4 + (1 - pull) * 5;
    const cx = 34, cy = 34;
    const ang = -Math.cos(ph * 2) * 9;
    // 紐
    for (const s of [-1, 1]) {
      const end = cx + s * (30 - (1 - pull) * 3);
      const twist = 1 - pull;
      for (const o of [-1, 1]) {
        let prev = null;
        for (let i = 0; i <= 20; i++) {
          const u = i / 20;
          const x = cx + s * 14 + (end - cx - s * 14) * u;
          const y = cy + o * (1.5 + 8 * (1 - u)) + o * Math.sin(u * 16 + ph * 4) * 3 * twist * Math.sin(u * Math.PI);
          if (prev) { line(prev[0], prev[1], x, y, o < 0 ? "#fff0c8" : "#e8a850"); line(prev[0], prev[1] + 1, x, y + 1, o < 0 ? "#e8c888" : "#b87830"); }
          prev = [x, y];
        }
      }
    }
    // 取っ手
    for (const s of [-1, 1]) {
      const x = cx + s * (30 - (1 - pull) * 3);
      part(() => seg(x, cy - 9, x, cy + 9, 2.8, WD));
      part(() => { ell(x, cy - 10, 3, 2.5, WD); ell(x, cy + 10, 3, 2.5, WD); });
    }
    // 円盤
    part(() => {
      ell(cx, cy, 14, 14, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        const lit = -0.5 * nx - 0.6 * ny;
        const t = lit > 0.25 ? 2 : lit < -0.3 ? 0 : 1;
        if (d > 0.82) return ["#7a3c80", "#b464b8", "#eaa0e4"][t];
        let a = Math.atan2(ny, nx) + ang;
        if (speed > 0.75) {
          const q = Math.floor(d * 9 + f) % 4;
          return (Math.floor((a + d * 3) * 3) % 5 === 0) ? "#fff6d8" : HUE[q][1];
        }
        a = ((a % 6.2832) + 6.2832) % 6.2832;
        return HUE[Math.floor(a / 1.5708) % 4][t];
      });
    });
    shape(cx - 12, cy - 12, cx + 12, cy + 12, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return d > 7 && d <= 8.2 ? (x + y < cx + cy ? "#5a2c60" : "#ffd0f4") : null;
    });
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      const c = Math.cos(speed > 0.75 ? 0.785 : -ang), s = Math.sin(speed > 0.75 ? 0.785 : -ang);
      const x = cx + dx * c - dy * s, y = cy + dx * s + dy * c;
      part(() => ell(x, y, 2.4, 2.4, "#3a2040"));
      px(x + 1, y + 1, "#eaa0e4");
    }
    line(cx - 11, cy - 6, cx - 6, cy - 11, "#ffffff");
    if (speed > 0.6) {
      for (const [a0, r] of [[2.2, 19], [5.3, 19], [0.6, 19], [3.9, 19]]) {
        for (let i = 0; i < 9; i++) {
          const a = a0 + i * 0.07 + ph * 3;
          px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05, i < 4 ? "#9ac8f4" : "#5a90d8");
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return button_spinner_16bit;
},
function(){
const catcher_gear_16bit = (() => {
  const S = 76, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const LEA = ["#4a200f", "#7a3618", "#a85224", "#d27834", "#f0a458"];
  const PAD = ["#122650", "#1f4280", "#3064b0", "#5090dc"];
  const STEEL = ["#59627c", "#8c96b0", "#c4ccdc", "#f4f8ff"];
  function scene(f) {
    let bx = null, by = 0, close = 0;
    if (f < 12) { bx = 60 - f * 1.2; by = 8 + f * f * 0.16; }
    else if (f < 24) { close = f < 14 ? 1 : f < 22 ? 2 : 1; }
    const hit = f >= 12 && f < 17;
    const kx = hit ? [2, -1, 1, 0, 0][f - 12] : 0;
    // 胸当て
    part(() => {
      poly([6, 34, 14, 31, 18, 36, 24, 36, 28, 31, 35, 34, 32, 46, 33, 60, 21, 63, 9, 60, 10, 46], (x, y) => x > 26 ? PAD[1] : x < 13 ? PAD[3] : PAD[2]);
    });
    for (const y of [42, 49, 56]) { line(11, y, 31, y, PAD[0]); line(11, y + 1, 31, y + 1, PAD[3]); }
    line(21, 38, 21, 61, PAD[0]);
    part(() => { seg(7, 34, 4, 44, 1.5, "#2a2438"); seg(34, 34, 38, 44, 1.5, "#2a2438"); });
    // マスク
    part(() => {
      ell(21, 18, 15, 16, (x, y, nx, ny) => nx * nx + ny * ny > 0.56 ? (nx + ny < -0.5 ? PAD[3] : nx + ny > 0.6 ? PAD[0] : PAD[2]) : "#2c2036");
    });
    part(() => { ell(21, 6, 8, 3, LEA); ell(21, 30, 7, 3.2, LEA); });
    for (const y of [12, 18, 24]) part(() => { seg(10, y, 32, y, 1, STEEL); });
    for (const x of [16, 26]) part(() => seg(x, 10, x, 27, 0.8, STEEL.slice(1)));
    // ミット
    const mx = 46 + kx, my = 44;
    part(() => seg(mx + 8, my + 10, mx + 11, my + 15, 5, LEA.slice(0, 4)));
    part(() => ell(mx, my, 17.5 - close, 17, LEA));
    shape(mx - 18, my - 18, mx + 18, my + 18, (x, y) => {
      const d = Math.hypot((x - mx) / (14 - close), (y - my) / 14);
      return d > 0.9 && d <= 1 && (x + y) % 3 !== 0 ? "#ffd596" : null;
    });
    if (close < 2) {
      part(() => ell(mx - 1, my + 1, 8.5 - close * 3, 8.5 - close, (x, y, nx, ny) => ny + nx < -0.3 ? LEA[0] : LEA[1]));
      // 親指と網
      part(() => ell(mx - 11 + close * 4, my - 8 + close, 5.5, 8, LEA.slice(1)));
      part(() => { seg(mx - 8 + close * 3, my - 13, mx - 1, my - 15, 1.2, LEA[2]); seg(mx - 7 + close * 3, my - 8, mx - 1, my - 14, 1, LEA[3]); });
    } else {
      part(() => ell(mx - 6, my - 1, 9, 13, LEA.slice(1)));
      part(() => ell(mx + 4, my - 4, 7, 11, LEA.slice(1)));
      line(mx - 1, my - 14, mx - 2, my + 12, LEA[0]);
      for (let y = -10; y < 8; y += 4) line(mx - 3, my + y, mx + 1, my + y + 1, "#ffd596");
    }
    // 白球
    const ball = (x, y) => {
      part(() => ell(x, y, 5.2, 5.2, ["#a8b0c8", "#d6dcec", "#ffffff", "#ffffff"]));
      line(x - 3, y - 2, x - 2, y + 3, "#d8343c"); line(x + 2, y - 3, x + 3, y + 2, "#d8343c");
    };
    if (bx !== null) {
      for (let i = 1; i <= 2; i++) { fx(bx + 3 + i * 3, by - 3 - i * 1.5, "#8ab4ee"); fx(bx + 4 + i * 3, by - 4 - i * 1.5, "#8ab4ee"); }
      ball(bx, by);
    } else if (close === 1) ball(mx, my - 1);
    else if (f >= 24) {
      const u = (f - 24) / 12;
      ball(mx - 1, my + 1 - Math.sin(u * Math.PI) * 5);
    }
    if (hit) {
      for (const [a, b, c, d] of [[-16, -16, -21, -21], [0, -21, 0, -27], [15, -15, 20, -20], [19, -2, 23, -3]]) {
        line(mx + a, my + b, mx + c, my + d, "#ffb428"); line(mx + a + 1, my + b, mx + c + 1, my + d, "#ffe474");
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return catcher_gear_16bit;
}
]);
