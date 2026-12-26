window.pixelBatch("5171-16bit",[
function(){
const dhow_boat_16bit = (() => {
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
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const WD = ["#3e1c10", "#6a3418", "#9a5424", "#c87c38", "#eeaa60"];
  const SAIL = ["#b89a6c", "#d8bc88", "#f0dcae", "#fff4d4"];
  const SEA = ["#143c7c", "#1c5cac", "#2c88d8", "#64c0f0", "#d4f4ff"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    const puff = Math.sin(ph * 2 + 1) * 2;
    // 帆柱
    part(() => seg(36, 47 + bob, 34, 8 + bob, 1.8, WD.slice(1)));
    // 三角帆(斜めの帆桁に張る)
    const tipX = 62, tipY = 4 + bob, lowX = 7, lowY = 38 + bob;
    part(() => {
      const pts = [tipX, tipY];
      for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(tipX + (54 - tipX) * u + Math.sin(u * Math.PI) * (5 + puff), tipY + (41 + bob - tipY) * u); }
      for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(54 + (lowX - 54) * u, 41 + bob + (lowY - 41 - bob) * u + Math.sin(u * Math.PI) * (3 + puff)); }
      poly(pts, (x, y) => {
        const along = ((x - lowX) * (tipX - lowX) + (y - lowY) * (tipY - lowY)) / ((tipX - lowX) ** 2 + (tipY - lowY) ** 2);
        const off = ((x - lowX) * -(tipY - lowY) + (y - lowY) * (tipX - lowX)) / Math.hypot(tipX - lowX, tipY - lowY);
        return off < 4 ? SAIL[3] : off < 14 + puff ? SAIL[2] : off < 25 ? SAIL[1] : SAIL[0];
      });
    });
    for (const u of [0.28, 0.5, 0.72]) {
      let p = null;
      for (let i = 0; i <= 10; i++) {
        const v = i / 10;
        const ax = lowX + (tipX - lowX) * u, ay = lowY + (tipY - lowY) * u;
        const x = ax + (54 - ax) * v + Math.sin(v * Math.PI) * puff, y = ay + (41 + bob - ay) * v + Math.sin(v * Math.PI) * 2;
        if (p) line(p[0], p[1], x, y, "#c8a874");
        p = [x, y];
      }
    }
    part(() => seg(lowX - 2, lowY + 1, tipX + 1, tipY - 1, 1.3, WD));
    // 旗
    const fl = Math.round(Math.sin(ph * 4));
    part(() => poly([34, 3 + bob, 24, 4 + bob + fl, 27, 6 + bob + fl, 23, 9 + bob + fl, 34, 9 + bob], "#e0383c"));
    part(() => line(34, 3 + bob, 34, 9 + bob, WD[3]));
    // 船体
    part(() => {
      poly([3, 41 + bob, 9, 45 + bob, 18, 48 + bob, 48, 48 + bob, 57, 45 + bob, 65, 39 + bob, 62, 50 + bob, 55, 57 + bob, 43, 61 + bob, 24, 61 + bob, 13, 56 + bob, 7, 49 + bob], (x, y) => {
        const u = y - bob - Math.sin((x - 3) / 62 * Math.PI) * 3;
        return u < 45 ? WD[4] : u < 47 ? WD[1] : u < 51 ? WD[3] : u < 52 ? WD[1] : u < 55 ? WD[2] : u < 56 ? WD[0] : WD[1];
      });
    });
    part(() => rect(52, 41 + bob, 10, 4, (i, j) => j === 0 ? WD[4] : i % 4 === 1 && j > 1 ? "#ffd878" : WD[2]));
    for (const x of [18, 27, 36, 45]) { px(x, 53 + bob, "#ffd878"); px(x + 1, 53 + bob, "#c89430"); }
    // 青い波
    part(() => {
      shape(2, 52, 66, 67, (x, y) => {
        const top = 58 + Math.sin(x * 0.35 + ph * 4) * 1.8;
        if (y < top || Math.hypot((x - 34) / 32, (y - 57) / 9.5) > 1) return null;
        return y < top + 1.5 ? SEA[3] : y < top + 3.5 ? SEA[2] : y < 64 ? SEA[1] : SEA[0];
      });
    });
    for (let i = 0; i < 5; i++) {
      const x = 8 + ((i * 13 - f * 13 / 12 + 65) % 52);
      line(x, 62 + (i % 2) * 2, x + 4, 62 + (i % 2) * 2, SEA[3]);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 3) % 12) / 12;
      fx(8 - t * 4 + i, 55 - Math.sin(t * Math.PI) * 5 + i, SEA[4]); fx(60 + t * 4, 58 - Math.sin(t * Math.PI) * 3 - i, SEA[4]);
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
return dhow_boat_16bit;
},
function(){
const ornithopter_16bit = (() => {
  const S = 76, N = 24;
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
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const WD = ["#4a2410", "#7a4420", "#ac6c32", "#dc9c54"];
  const CL = ["#b08c64", "#d8b888", "#f2dcb0", "#fff4d8"];
  const BR = ["#7a500c", "#b88418", "#e8b830", "#ffe478"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const flap = Math.sin(ph);
    const lift = Math.round(-Math.cos(ph) * 2.5);
    const cx = 34, cy = 33 + lift;
    // 翼
    for (const d of [-1, 1]) {
      const sh = [cx + d * 5, cy - 2];
      const el = [cx + d * 18, cy - 12 - flap * 10];
      const tip = [cx + d * 31, cy - 6 - flap * 20];
      const f1 = [cx + d * 26, cy + 6 - flap * 13], f2 = [cx + d * 19, cy + 6 - flap * 8], f3 = [cx + d * 10, cy + 9 - flap * 3];
      const back = [cx + d * 4, cy + 7];
      const n1 = [(tip[0] + f1[0]) / 2 - d * 3, (tip[1] + f1[1]) / 2 - 3];
      const n2 = [(f1[0] + f2[0]) / 2, (f1[1] + f2[1]) / 2 - 4];
      const n3 = [(f2[0] + f3[0]) / 2, (f2[1] + f3[1]) / 2 - 4];
      const n4 = [(f3[0] + back[0]) / 2, (f3[1] + back[1]) / 2 - 4];
      part(() => {
        poly([...sh, ...el, ...tip, ...n1, ...f1, ...n2, ...f2, ...n3, ...f3, ...n4, ...back], (x, y) => {
          const r = Math.abs(x - cx);
          return r < 10 ? CL[1] : r < 19 ? CL[3] : r < 27 ? CL[2] : CL[1];
        });
      });
      for (const p of [f1, f2, f3]) line(el[0], el[1], p[0], p[1], WD[2]);
      part(() => { seg(sh[0], sh[1], el[0], el[1], 1.8, WD); seg(el[0], el[1], tip[0], tip[1], 1.3, WD); });
      part(() => ell(el[0], el[1], 2.2, 2.2, BR));
    }
    // 尾翼
    part(() => poly([cx - 3, cy + 12, cx + 3, cy + 12, cx + 11, cy + 27, cx + 4, cy + 24, cx, cy + 28, cx - 4, cy + 24, cx - 11, cy + 27], (x) => x < cx - 3 ? CL[2] : x > cx + 3 ? CL[1] : CL[3]));
    line(cx, cy + 12, cx, cy + 27, WD[2]); line(cx - 1, cy + 13, cx - 9, cy + 26, WD[2]); line(cx + 1, cy + 13, cx + 9, cy + 26, WD[2]);
    // 木の胴枠
    part(() => poly([cx - 7, cy - 6, cx + 7, cy - 6, cx + 9, cy + 8, cx + 4, cy + 15, cx - 4, cy + 15, cx - 9, cy + 8], (x, y) => x < cx - 4 ? WD[3] : x > cx + 4 ? WD[1] : y > cy + 8 ? WD[1] : WD[2]));
    part(() => { seg(cx, cy - 6, cx, cy - 16, 1.3, WD); });
    part(() => ell(cx, cy - 17, 3, 3, ["#8a1420", "#d03038", "#ff7060"]));
    // 歯車
    const gear = (x, y, r, rot, teeth) => {
      part(() => {
        shape(x - r - 2, y - r - 2, x + r + 2, y + r + 2, (xx, yy) => {
          const d = Math.hypot(xx - x, yy - y), a = Math.atan2(yy - y, xx - x) + rot;
          const rr = r + (Math.cos(a * teeth) > 0 ? 1.5 : 0);
          return d <= rr ? (d < r * 0.35 ? WD[0] : xx + yy < x + y - 2 ? BR[3] : xx + yy > x + y + 3 ? BR[1] : BR[2]) : null;
        });
      });
      px(x, y, BR[3]);
    };
    gear(cx - 2, cy + 1, 5.5, ph / 8 * 8 / 8, 8);
    gear(cx + 5, cy + 7, 3.2, -ph / 6, 6);
    // 足踏み
    const pd = Math.round(Math.sin(ph * 2) * 2.5);
    for (const d of [-1, 1]) {
      part(() => seg(cx + d * 4, cy + 12, cx + d * 8, cy + 20 + d * pd, 1.1, ["#4a5270", "#8a94b4", "#d0d8ec"]));
      part(() => rect(cx + d * 9 - 3, cy + 20 + d * pd, 7, 3, (i, j) => j === 0 ? WD[3] : WD[1]));
    }
    // 風の筋
    if (flap < 0.2 && Math.cos(ph) < 0.6) {
      for (const d of [-1, 1]) { line(cx + d * 18, cy + 22, cx + d * 18, cy + 27, "#8cc0f0"); line(cx + d * 24, cy + 18, cx + d * 24, cy + 22, "#8cc0f0"); }
    }
    if (f % 12 < 6) spark(cx - 4, cy - 2, 1, "#ffe478");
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
return ornithopter_16bit;
},
function(){
const wind_direction_hud_16bit = (() => {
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

  const FRAME = ["#2c3c6c", "#44609c", "#6c90cc", "#b0d0f8"];
  const GOLD = ["#8a5408", "#d08c10", "#ffc428", "#ffe878"];
  const BARC = [["#1c7c48", "#38c470", "#a0f4b8"], ["#1c6cac", "#30a8ec", "#a8e8ff"], ["#a83c10", "#f07420", "#ffc070"]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const cx = 25, cy = 34;
    // 向きが切り替わる矢印
    const dirs = [-0.7, 0.9, 2.7, -0.7];
    const k = (f / 16) | 0, t = f % 16;
    const e = t < 8 ? 0 : (t - 7) / 8;
    let from = dirs[k], to = dirs[k + 1];
    let diff = to - from; if (diff < 0) diff += Math.PI * 2;
    const a = from + diff * (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e)) + (e === 0 ? Math.sin(t * 1.7) * 0.06 : 0);
    // 円い枠
    part(() => ell(cx, cy, 23, 23, (x, y, nx, ny) => nx + ny < -0.6 ? FRAME[3] : nx + ny > 0.7 ? FRAME[0] : FRAME[2]));
    part(() => ell(cx, cy, 18.5, 18.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.8 ? "#101c40" : nx + ny > 0.4 ? "#1c2c58" : "#263a70"));
    for (let i = 0; i < 8; i++) {
      const b = i * Math.PI / 4;
      const r0 = i % 2 ? 15.5 : 13.5;
      line(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, cx + Math.cos(b) * 16.5, cy + Math.sin(b) * 16.5, i % 2 ? "#5c78bc" : "#e0f0ff");
    }
    for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; part(() => ell(cx + Math.cos(b) * 21, cy + Math.sin(b) * 21, 1.8, 1.8, GOLD)); }
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    part(() => {
      poly([...P(16, 0), ...P(4, -8), ...P(4, 0)], GOLD[3]);
      poly([...P(16, 0), ...P(4, 8), ...P(4, 0)], GOLD[1]);
      poly([...P(5, -3), ...P(-9, -3), ...P(-9, 0), ...P(5, 0)], GOLD[2]);
      poly([...P(5, 0), ...P(-9, 0), ...P(-9, 3), ...P(5, 3)], GOLD[1]);
      poly([...P(-6, -2), ...P(-12, -7), ...P(-15, -7), ...P(-11, 0), ...P(-15, 7), ...P(-12, 7), ...P(-6, 2)], "#ff6a50");
    });
    part(() => ell(cx, cy, 3.4, 3.4, FRAME));
    px(cx - 1, cy - 1, "#ffffff");
    // 三段の風の帯
    const strength = [[1, 0.55, 0.25], [1, 0.9, 0.5], [0.7, 0.4, 0.15], [1, 1, 0.95]];
    for (let i = 0; i < 3; i++) {
      const y = 46 - i * 13;
      const v = strength[k][i] + (strength[(k + 1) % 4][i] - strength[k][i]) * e;
      const len = Math.round(4 + v * 12);
      part(() => rect(50, y, 17, 9, "#1c2448"));
      const col = BARC[i];
      rect(51, y + 1, Math.min(15, len), 7, (x, j) => j < 2 ? col[2] : j > 4 ? col[0] : col[1]);
      // 風の流線
      const o = (f + i * 5) % 16;
      for (let x = 0; x < 4; x++) {
        const xx = 51 + ((o + x) % 16);
        if (xx < 51 + Math.min(15, len)) px(xx, y + 3 + (x > 1 ? 0 : 1), "#ffffff");
      }
    }
    // 外を舞う風
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 44, y = 6 + i * 2.5 + Math.sin(u * 12) * 2;
      if (i === 1) continue;
      for (let j = 0; j < 7; j++) fx(x + j, y + Math.round(Math.sin((j + f) * 0.6)), j > 4 ? "#d8f4ff" : "#58b4ec");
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
return wind_direction_hud_16bit;
},
function(){
const double_jump_mark_16bit = (() => {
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

  const BOOT = ["#6a1c14", "#a83020", "#dc4c2c", "#f8783c", "#ffac6c"];
  const CLOUD = ["#6c94d4", "#a0c4f0", "#d4eaff", "#ffffff"];
  function scene(f) {
    // 靴の高さ: 下の輪を蹴る→上昇→中の輪を蹴る→さらに上昇→降りる
    const ys = [20, 23, 26, 28, 26, 21, 17, 15, 14, 15, 17, 19, 20, 19, 16, 11, 7, 5, 4, 3, 3, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19];
    const y = Math.max(3, ys[f] - 2);
    const kick1 = f >= 2 && f < 12, kick2 = f >= 12 && f < 22;
    const cloudRing = (cx, cy, rx, ry, press, pop, n, r) => {
      const list = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + Math.PI / n;
        list.push([cx + Math.cos(a) * (rx + pop), cy + Math.sin(a) * (ry + pop * 0.4) + press, Math.sin(a)]);
      }
      list.sort((p, q) => p[2] - q[2]);
      for (const [x, yy, s] of list) part(() => ell(x, yy, r + s * 0.6, r * 0.82 + s * 0.4, CLOUD));
    };
    const pop1 = kick1 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 2] : 0;
    const pop2 = kick2 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 12] : 0;
    cloudRing(34, 57, 23, 6.5, kick1 && f < 7 ? 1 : 0, pop1, 18, 3.6);
    cloudRing(34, 46, 16, 4.5, kick2 && f < 16 ? 1 : 0, pop2, 14, 2.9);
    // 靴
    part(() => {
      poly([20, y + 1, 34, y + 1, 35, y + 10, 42, y + 13, 50, y + 15, 53, y + 19, 52, y + 23, 19, y + 23, 18, y + 14], (x, yy) => {
        return x < 24 ? BOOT[3] : x > 45 && yy < y + 19 ? BOOT[4] : yy > y + 19 ? BOOT[1] : BOOT[2];
      });
    });
    part(() => rect(18, y, 19, 5, (i, j) => j === 0 ? "#fff4d0" : j === 4 ? "#c89c60" : "#f0d498"));
    part(() => rect(18, y + 22, 36, 4, (i, j) => j === 0 ? "#f0d498" : j === 3 && i % 5 < 2 ? "#251728" : "#8a5c34"));
    for (let i = 0; i < 3; i++) { line(32 + i, y + 8 + i * 3, 38 + i * 2, y + 8 + i * 3, "#fff4d0"); px(31 + i, y + 8 + i * 3, "#ffd040"); }
    line(21, y + 7, 21, y + 17, BOOT[4]);
    part(() => ell(27, y + 14, 3.5, 3.5, ["#a86c08", "#e8a814", "#ffdc48", "#fff4a8"]));
    // 小さな羽
    const wg = f % 8 < 4 ? 0 : 2;
    part(() => {
      for (let i = 0; i < 3; i++) seg(19, y + 11 + i * 3, 9 + i * 3, y + 6 + i * 4 + wg * (i === 0 ? 1.5 : 0.7), 2.1, ["#9cb4e0", "#d8e8ff", "#ffffff"]);
    });
    // 速度の線
    if ((f >= 4 && f < 9) || (f >= 13 && f < 19)) {
      for (const [x, l] of [[24, 7], [36, 10], [47, 6]]) line(x, y + 28, x, y + 28 + l, "#ffc428");
    }
    if (pop1 > 2) for (const d of [-1, 1]) { line(34 + d * 27, 50, 34 + d * 31, 47, "#ffc428"); line(34 + d * 28, 56, 34 + d * 32, 56, "#ffc428"); }
    if (pop2 > 2) for (const d of [-1, 1]) { line(34 + d * 21, 39, 34 + d * 25, 36, "#ffc428"); line(34 + d * 22, 44, 34 + d * 26, 44, "#ffc428"); }
    if (f >= 19 && f < 28) { spark(12, 12, f < 22 || f > 25 ? 2 : 3, "#ffd040"); spark(57, 9, f < 23 ? 3 : 2, "#ffd040"); }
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
return double_jump_mark_16bit;
},
function(){
const nagaya_16bit = (() => {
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

  const TILE = ["#232c48", "#384670", "#54689c", "#8298c8"];
  const WD = ["#3c2012", "#663a1e", "#94592c", "#c08446", "#e4b070"];
  const STONE = ["#585668", "#848296", "#b0aec0", "#dcdae8"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 壁
    part(() => rect(3, 24, 51, 32, (i, j) => (i % 5 === 0) ? WD[1] : j < 3 ? WD[1] : WD[2]));
    // 三つの引き戸
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 16;
      const lit = f >= 6 + i * 8 && f < 36 + i * 4;
      part(() => rect(x, 30, 13, 24, WD[3]));
      rect(x + 1, 31, 11, 16, (a, b) => (a === 5 || a === 6) ? WD[1] : (a === 2 || a === 9 || b % 4 === 3) ? (lit ? "#d8902c" : "#9c9cb4") : lit ? (b < 8 ? "#ffd458" : "#fff0a0") : (b < 8 ? "#d4d4e4" : "#eceaf4"));
      rect(x + 1, 48, 11, 5, (a, b) => b === 0 ? WD[4] : a % 3 === 2 ? WD[1] : WD[2]);
      px(x + 4, 42, WD[0]); px(x + 8, 42, WD[0]);
    }
    // 土台と踏み石
    part(() => rect(2, 56, 53, 4, (i, j) => (i + (j > 1 ? 4 : 0)) % 9 === 0 ? STONE[0] : j === 0 ? STONE[3] : j === 3 ? STONE[1] : STONE[2]));
    // 瓦屋根
    part(() => {
      poly([10, 8, 49, 8, 56, 24, 2, 24], (x, y) => {
        const v = (x + 1) % 5;
        return v === 0 ? TILE[0] : v === 1 ? TILE[3] : (y % 6 === 0) ? TILE[0] : v === 4 ? TILE[1] : TILE[2];
      });
    });
    part(() => { rect(9, 6, 42, 3, (i, j) => j === 0 ? TILE[3] : j === 2 ? TILE[0] : TILE[1]); ell(9, 7, 2.5, 3, TILE); ell(51, 7, 2.5, 3, TILE); });
    part(() => { for (let x = 4; x <= 54; x += 5) ell(x, 24.5, 2, 2.2, TILE); });
    part(() => rect(2, 28, 53, 2, (i, j) => j ? WD[0] : WD[3]));
    // 井戸
    part(() => { rect(52, 34, 2, 19, WD[3]); rect(65, 34, 2, 19, WD[2]); });
    part(() => poly([52, 29, 66, 29, 68, 35, 50, 35], (x, y) => y < 31 ? WD[4] : x % 4 === 0 ? WD[1] : WD[3]));
    part(() => { line(59, 36, 59, 42, "#d8b878"); px(58, 37, STONE[2]); px(60, 37, STONE[2]); });
    part(() => rect(57, 43 + Math.round(Math.sin(ph * 2)), 5, 5, (i, j) => j === 1 ? STONE[1] : i < 2 ? WD[4] : WD[2]));
    part(() => {
      rect(50, 51, 19, 11, (i, j) => (j === 5 || (i + (j > 5 ? 3 : 0)) % 6 === 0) ? STONE[0] : i < 6 ? STONE[2] : i > 13 ? STONE[1] : STONE[2]);
    });
    part(() => rect(49, 49, 20, 3, (i, j) => j === 0 ? STONE[3] : STONE[2]));
    // 物干しと洗濯物
    part(() => { line(2, 33, 2, 59, WD[3]); });
    const clothes = [[4, "#e8f4ff", "#a8c4e8", 9, 9], [16, "#e85050", "#a82838", 7, 11], [26, "#3c78d0", "#24509c", 10, 8]];
    for (let x = 2; x <= 40; x++) px(x, 33 + Math.round(Math.sin(x / 40 * Math.PI) * 2), "#f4e0b0");
    clothes.forEach(([x, c, d, w, h], k) => {
      const sway = Math.sin(ph * 2 + k * 1.6) * 2.5;
      const top = 34 + Math.round(Math.sin((x + w / 2) / 40 * Math.PI) * 2);
      part(() => {
        for (let j = 0; j < h; j++) {
          const o = Math.round(sway * j / h);
          rect(x + o, top + j, w, 1, (i) => (k === 0 && j % 4 === 2) ? d : i >= w - 2 ? d : c);
        }
      });
      px(x + 1, top - 1, WD[4]); px(x + w - 2, top - 1, WD[4]);
    });
    // 朝顔の鉢
    part(() => { rect(44, 57, 6, 5, (i, j) => j === 0 ? "#e0884c" : "#b05c30"); });
    part(() => { ell(47, 54, 3.5, 3, ["#1f5a2c", "#348a3a", "#6cc44c"]); });
    px(45, 53, "#7c5ce0"); px(46, 53, "#c8b0ff"); px(48, 55, "#e06098");
    // 夕の光
    if (f % 16 < 8) spark(62, 13, f % 16 < 4 ? 2 : 3, "#ffd458");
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
return nagaya_16bit;
},
function(){
const charcoal_kiln_16bit = (() => {
  // 山の炭焼き窯
  const PAL = {
    K: "#251728", a: "#4a2a22", b: "#714232", c: "#98603f", d: "#bd8655", e: "#d9ab72",
    m: "#4d4a5c", n: "#77748a", o: "#a5a2b4", p: "#d3d0dc", r: "#b0261c", s: "#f2601f",
    t: "#ffad2e", u: "#ffe978", w: "#a9b2c8", x: "#d8dfec", y: "#ffffff", z: "#1d0f16",
    h: "#8a5128", i: "#c4843f", j: "#f0c27a", q: "#5f8a3a"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    // 煙（奥から順に）
    for (let k = 2; k >= 0; k--) {
      const p = (t + k / 3) % 1;
      const x = 29 + Math.sin(p * 5) * 4 + p * 6, y = 24 - p * 14;
      const r = 2.2 + Math.sin(p * Math.PI * 0.85) * 3.4;
      part(() => {
        ell(x, y, r, r * 0.85, "wxxyy");
        ell(x + r * 0.7, y + 1, r * 0.6, r * 0.55, "wxy");
      });
    }
    // 土の窯
    part(() => {
      area(5, 27, 51, 58, (x, y) => {
        const nx = (x - 28) / 23, ny = (y - 58) / 31, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const v = -0.45 * nx - 0.45 * ny + 0.6 * Math.sqrt(1 - d);
        let k = Math.max(0, Math.min(4, Math.floor(v * 5)));
        if ((x * 7 + y * 13) % 17 === 0 && k > 0) k--;
        if ((x * 11 + y * 5) % 29 === 0 && k < 4) k++;
        return "abcde"[k];
      });
    });
    // 埋め込みの石
    for (const [x, y, r] of [[13, 44, 3], [19, 35, 2.5], [41, 39, 3], [45, 50, 2.5], [33, 33, 2]]) {
      part(() => ell(x, y, r + 0.6, r, "mnop"));
    }
    // 煙穴
    part(() => ell(28, 28, 6, 2.6, "bcd"));
    ell(28, 28, 3.6, 1.2, "z");
    // 裾の石組み
    for (let i = 0; i < 7; i++) {
      part(() => ell(8 + i * 7, 58 + (i % 2), 4.4, 3.2, "mnop"));
    }
    // 焚き口
    part(() => {
      ell(28, 49, 9, 9, "mnno");
      rect(19, 49, 19, 10, "mnn");
    });
    part(() => {
      ell(28, 50, 6, 6, "z");
      rect(22, 50, 13, 9, "z");
    });
    for (let i = -2; i <= 2; i++) {
      const h = 7 - Math.abs(i) * 1.5 + 2.2 * Math.sin(f * TAU / 12 + i * 2.1);
      poly([[28 + i * 2.4 - 2, 59], [28 + i * 2 + Math.sin(f * TAU / 16 + i), 57 - h], [28 + i * 2.4 + 2, 59]], "s");
      if (h > 5) line(28 + i * 2.2, 57, 28 + i * 2, 59 - h * 0.7, "t");
    }
    rect(25, 57, 7, 2, "u");
    rect(23, 58, 11, 1, "r");
    // 薪の束
    for (const [x, y] of [[49, 56], [57, 56], [53, 50]]) {
      part(() => {
        seg(x - 2, y - 2, x + 1, y - 1, 4, 4, "abc");
        ell(x, y, 4, 4, "h");
        ell(x, y, 3, 3, "j");
        ell(x, y, 1.6, 1.6, "i");
        put(x, y, "h");
      });
    }
    line(50, 47, 56, 52, "u");
    line(49, 48, 55, 53, "t");
    if (f % 16 < 8) glint(31 + (f % 8) * 0.5, 45 - (f % 8), "t");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return charcoal_kiln_16bit;
},
function(){
const hyacinth_16bit = (() => {
  // 水栽培のヒヤシンス
  const PAL = {
    K: "#251728", a: "#3b1a6e", b: "#5d2ea3", c: "#8246cf", d: "#a86bf0", e: "#d3a8ff",
    g: "#1f5c32", h: "#35873a", i: "#62b646", j: "#a9df6a", l: "#5a8fc4", m: "#86bce6",
    n: "#b9e0f8", o: "#e8f8ff", w: "#ffffff", r: "#b9ad9a", s: "#f4eedc", p: "#6b2f55",
    q: "#9c4a70", t: "#d07c8c", y: "#ffe36a"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N, grow = (1 - Math.cos(ph)) / 2;
    const sway = Math.round(Math.sin(ph) * 1);
    // ガラス瓶
    part(() => {
      poly([[22, 37], [46, 37], [39, 45], [29, 45]], "lmnno");
      poly([[29, 43], [39, 43], [47, 49], [49, 54], [48, 60], [44, 63], [24, 63], [20, 60], [19, 54], [21, 49]], "mnno");
    });
    // 水
    area(20, 47, 48, 62, (x, y) => {
      const i = y * S + x;
      if (g[i] === "K" || !g[i]) return null;
      const surf = 48 + Math.round(Math.sin(x * 0.4 + ph * 2) * 0.6);
      if (y < surf) return null;
      if (y === surf) return "o";
      return x > 40 || y > 59 ? "l" : "m";
    });
    // 白い根
    for (let k = 0; k < 6; k++) {
      const x0 = 29 + k * 2, len = 8 + grow * 7 + (k % 3) * 1.5;
      let px = x0, py = 39;
      for (let j = 1; j <= len; j++) {
        const nx = x0 + (k - 2.5) * j * 0.33 + Math.sin(j * 0.55 + k + ph) * 1.2;
        const ny = 39 + j * 1.05;
        if (ny > 61) break;
        line(px, py, nx, ny, k % 2 ? "s" : "r");
        px = nx; py = ny;
      }
      put(px, py, "w");
    }
    // 瓶の反射
    line(23, 51, 22, 56, "w");
    line(23, 57, 25, 60, "w");
    line(26, 39, 29, 42, "w");
    line(45, 52, 46, 57, "n");
    // 葉
    part(() => path(bez([30, 33], [13, 28], [13 + sway, 11], 8), 4, 0.8, "ghij"));
    part(() => path(bez([38, 33], [56, 29], [54 + sway, 13], 8), 4, 0.8, "ghij"));
    part(() => path(bez([32, 33], [22, 30], [21, 20], 6), 3, 0.8, "ghi"));
    // 球根
    part(() => {
      ell(34, 35, 9, 6, "pqqtt");
      poly([[29, 33], [34, 27], [39, 33]], "qt");
    });
    line(30, 34, 31, 39, "p");
    line(37, 33, 38, 38, "p");
    // 花茎
    part(() => seg(34, 30, 34 + sway, 12, 2, 1.6, "ghi"));
    // 小花（下から順に開く）
    const list = [
      [27, 27], [41, 27], [34, 28], [28, 22], [40, 22], [34, 23], [29, 17], [39, 17],
      [34, 18], [30, 12], [38, 12], [34, 13], [34, 8]
    ];
    const open = 3 + grow * 11;
    list.forEach(([x, y], i) => {
      const s = Math.max(0, Math.min(1, open - i));
      const dx = x + (y < 20 ? sway : 0);
      part(() => {
        if (s > 0.5) {
          for (let k = 0; k < 6; k++) {
            const a = k * TAU / 6 + 0.3;
            seg(dx, y, dx + Math.cos(a) * 4, y + Math.sin(a) * 3.6, 1.7, 0.8, i % 2 ? "bcde" : "abcd");
          }
          ell(dx, y, 1.6, 1.6, "e");
          put(dx, y, "y");
        } else {
          ell(dx, y, 2.4 + s * 2, 3 + s, "abcd");
        }
      });
    });
    if (f % 24 < 6) sparkle(46, 9, 1 + (f % 24 > 2 ? 1 : 0), "e", "w");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hyacinth_16bit;
},
function(){
const azalea_bush_16bit = (() => {
  // 満開のツツジ
  const PAL = {
    K: "#251728", a: "#123d2a", b: "#1f5e35", c: "#338a3c", d: "#58b244", e: "#93d65c",
    p: "#a81f62", q: "#e0428a", r: "#f872ac", s: "#ffacce", w: "#ffffff", h: "#5a3424",
    i: "#8a5636", y: "#ffd83a", o: "#d98a14", v: "#cfe8ff", x: "#8fb6e8"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      seg(30, 59, 28, 50, 3, 2, "hi");
      seg(36, 59, 40, 50, 3, 2, "hi");
      seg(33, 59, 34, 50, 2.5, 2, "hhi");
    });
    // 葉の塊
    part(() => {
      for (const [x, y, rx, ry] of [[34, 40, 23, 17], [17, 46, 11, 10], [51, 46, 11, 10], [22, 32, 11, 10], [46, 32, 11, 10], [34, 27, 13, 9], [27, 50, 12, 8], [43, 50, 12, 8]]) {
        ell(x, y, rx, ry, "abcd");
      }
    });
    for (let i = 0; i < 46; i++) {
      const x = 12 + (i * 29) % 45, y = 24 + (i * 17) % 32;
      if (g[y * S + x] && g[y * S + x] !== "K") {
        line(x, y, x + 1, y - 1, i % 3 ? "d" : "a");
        put(x + 1, y - 2, i % 3 ? "e" : "b");
      }
    }
    // 漏斗形の花
    const fl = [
      [33, 24, 0], [21, 29, 1], [46, 29, 2], [13, 42, 3], [29, 36, 4], [42, 39, 5],
      [54, 43, 6], [21, 48, 7], [35, 50, 8], [48, 52, 9]
    ];
    for (const [x, y, k] of fl) {
      const dx = Math.round(Math.sin(ph * 2 + k * 1.3)), dy = Math.round(Math.sin(ph * 2 + k * 2.1) * 0.6);
      const cx = x + dx, cy = y + dy;
      part(() => {
        for (let j = 0; j < 5; j++) {
          const a = -Math.PI / 2 + j * TAU / 5 + (k % 3 - 1) * 0.25;
          ell(cx + Math.cos(a) * 3.3, cy + Math.sin(a) * 3, 2.8, 2.6, k % 3 === 1 ? "qrss" : "pqrs");
        }
        ell(cx, cy, 2.6, 2.4, "q");
      });
      put(cx, cy, "p");
      put(cx, cy - 3, "p");
      line(cx, cy, cx + 2, cy + 2, "w");
      put(cx + 3, cy + 2, "y");
      line(cx, cy, cx + 3, cy, "s");
    }
    // 蜂
    const bx = Math.round(34 + 23 * Math.cos(ph)), by = Math.round(18 + 5 * Math.sin(ph * 2));
    const dir = Math.sin(ph) > 0 ? -1 : 1;
    const flap = f % 4 < 2 ? 0 : 2;
    part(() => {
      ell(bx - dir, by - 4 + flap, 2.6, 3 - flap * 0.6, "xvw");
      ell(bx + dir * 2, by - 3 + flap, 2, 2.4 - flap * 0.5, "xvv");
    });
    part(() => {
      ell(bx, by, 4.6, 3.3, "oyy");
      rect(bx - dir * 2, by - 3, 1, 7, "K");
      rect(bx, by - 3, 1, 7, "K");
      ell(bx + dir * 4, by, 2.2, 2.2, "h");
    });
    put(bx + dir * 4, by - 1, "w");
    put(bx - dir * 5, by, "K");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return azalea_bush_16bit;
},
function(){
const crepuscular_rays_16bit = (() => {
  // 雲間の天使のはしご
  const PAL = {
    K: "#251728", a: "#3f4570", b: "#5d6794", c: "#8791b8", d: "#b6bfda", e: "#e4e9f6",
    o: "#e89a2c", p: "#ffc447", q: "#ffe47a", r: "#fff6bd", w: "#ffffff"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 光の筋
    const ox = 34, oy = 14;
    const rays = [[-0.82, 0.07, 0], [-0.43, 0.085, 1.7], [-0.02, 0.1, 3.4], [0.41, 0.085, 5.1], [0.8, 0.07, 2.5]];
    area(5, 27, 62, 61, (x, y) => {
      const a = Math.atan2(x - ox, y - oy);
      for (const [c, w, k] of rays) {
        const width = w * (1 + 0.45 * Math.sin(ph * 2 + k));
        const d = Math.abs(a - c - 0.025 * Math.sin(ph + k)) / width;
        const end = 58 + 3 * Math.sin(ph + k * 2);
        if (d > 1.2 || y > end) continue;
        if (d > 0.85) { if ((x + y) % 2 === 0) back(x, y, "p"); continue; }
        if (y > end - 5 && (x + y) % 2) { back(x, y, "p"); continue; }
        back(x, y, d < 0.3 && y < 46 ? "r" : d < 0.6 ? "q" : "p");
      }
      return null;
    });
    for (let k = 0; k < 7; k++) {
      const p = (f / N + k / 7) % 1;
      const a = rays[1 + k % 3][0];
      const y = 56 - p * 24;
      glint(ox + Math.tan(a) * (y - oy), y, "w");
    }
    // 雲
    const bob = Math.round(Math.sin(ph));
    part(() => {
      for (const [x, y, r] of [[13, 24, 8], [21, 16, 10], [27, 25, 6], [11, 29, 5]]) ell(x - bob * 0.5, y, r, r * 0.82, "abcde");
      ell(17 - bob * 0.5, 28, 13, 5, "abbc");
    });
    part(() => {
      for (const [x, y, r] of [[53, 25, 9], [46, 17, 10], [41, 26, 6], [57, 30, 5]]) ell(x + bob * 0.5, y, r, r * 0.82, "abcde");
      ell(50 + bob * 0.5, 29, 12, 5, "abbc");
    });
    part(() => {
      ell(34, 10, 9, 5, "bcde");
      ell(27, 12, 6, 4, "bcd");
      ell(41, 12, 6, 4, "bcd");
    });
    // 雲の切れ目の光
    const open = Math.sin(ph * 2);
    poly([[31, 14], [37, 13], [39 + open, 18], [46, 23], [40, 26], [41 + open, 31], [34, 29], [27 - open, 32], [28, 25], [22, 22], [29 - open, 19]], "q");
    ell(34, 22, 6 + open * 0.6, 5, "qrrw");
    for (let i = S; i < S * S - S; i++) {
      if (g[i] && "abcde".includes(g[i])) {
        const lit = v => g[v] === "q" || g[v] === "r";
        if (lit(i - 1) || lit(i + 1) || lit(i - S) || lit(i + S)) g[i] = "p";
      }
    }
    if (f % 24 < 8) sparkle(34, 19, 1 + (f % 8 > 3 ? 1 : 0), "r", "w");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crepuscular_rays_16bit;
},
function(){
const tomahawk_16bit = (() => {
  // 投げ斧トマホーク
  const PAL = {
    K: "#251728", a: "#5a2f1c", b: "#8a4c27", c: "#b97637", d: "#e0a65a", m: "#3c4256",
    n: "#69728c", o: "#9ea9c2", p: "#d5deee", w: "#ffffff", r: "#a4222a", s: "#e0483a",
    t: "#2a8c8a", u: "#55c2b4", y: "#ffe28a", x: "#f4ead2"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let ang = 0.62, cx = 33, cy = 34;
    if (f < 16) {
      ang += Math.sin(f * TAU / 16) * 0.09;
      cy += Math.round(Math.sin(f * TAU / 16));
    } else {
      const u = (f - 16) / 32;
      const e = u * u * (3 - 2 * u);
      ang += e * TAU * 3;
      cx += Math.round(Math.sin(u * TAU) * 3);
      cy -= Math.round(Math.sin(u * Math.PI) * 3);
      if (u > 0.12 && u < 0.9) {
        for (let k = 0; k < 26; k++) {
          const a = ang - 0.5 - k * 0.06;
          if (k % 7 < 5) {
            back(cx + Math.sin(a) * 21, cy - Math.cos(a) * 21, k < 12 ? "o" : "p");
            back(cx - Math.sin(a) * 17, cy + Math.cos(a) * 17, k < 12 ? "o" : "p");
          }
        }
      }
    }
    const co = Math.cos(ang), si = Math.sin(ang);
    const R = (x, y) => [cx + (x * co - y * si) * 0.88, cy + (x * si + y * co) * 0.88];
    const P = pts => pts.map(q => R(q[0], q[1]));
    const sg = (x0, y0, x1, y1, r0, r1, c) => {
      const a = R(x0, y0), b = R(x1, y1);
      seg(a[0], a[1], b[0], b[1], r0, r1, c);
    };
    // 柄
    part(() => {
      sg(0, -20, 0, 21, 2.4, 2.8, "abcd");
      sg(0, 22, 1, 23, 3, 3, "abc");
    });
    // 背の突起
    part(() => poly(P([[-2, -18], [-10, -15], [-2, -11]]), "mnop"));
    // 鉄刃
    part(() => poly(P([[1, -19], [7, -18], [12, -24], [16, -18], [16, -11], [12, -5], [7, -11], [1, -11]]), "mnnoop"));
    const e0 = P([[12, -23], [15, -18], [15, -11], [12, -6]]);
    for (let i = 0; i < 3; i++) line(e0[i][0], e0[i][1], e0[i + 1][0], e0[i + 1][1], i === 1 ? "w" : "p");
    part(() => sg(-1, -15, 4, -15, 3, 3, "mno"));
    const rv = R(1, -15);
    put(rv[0], rv[1], "y");
    // 革巻き
    part(() => {
      sg(0, 11, 0, 19, 3.2, 3.2, "abb");
    });
    for (let k = 0; k < 4; k++) {
      const a = R(-2, 12 + k * 2), b = R(2, 11 + k * 2);
      line(a[0], a[1], b[0], b[1], "c");
    }
    part(() => sg(-2, -9, 2, -9, 1.8, 1.8, "rs"));
    // 羽飾り
    const base = R(-2, -8);
    const sw = f < 16 ? Math.sin(f * TAU / 16) * 2 : -Math.sin((f - 16) / 32 * TAU * 2) * 4;
    for (const [off, len, c1, c2] of [[-6, 13, "t", "u"], [-1, 16, "r", "s"]]) {
      const ex = base[0] + off + sw, ey = base[1] + len;
      const mx = base[0] + off * 0.5, my = base[1] + 5;
      line(base[0], base[1], mx, my, "a");
      part(() => {
        seg(mx, my, (mx + ex) / 2, (my + ey) / 2, 1, 2.6, c1 + c2);
        seg((mx + ex) / 2, (my + ey) / 2, ex, ey, 2.6, 0.8, c1 + c2);
      });
      line(mx, my, ex, ey, "x");
      put(ex, ey, "K");
    }
    if (f >= 3 && f < 11) {
      const q = R(14, -16);
      sparkle(q[0], q[1], f < 5 || f > 8 ? 1 : 3, "y", "w");
    }
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tomahawk_16bit;
}
]);
