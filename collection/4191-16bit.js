window.pixelBatch("4191-16bit",[
function(){
const morin_khuur_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function cyl(x0, w, r) {
    return (x) => tone(r, 1 - Math.abs((x - x0) / (w - 1) - 0.32) * 1.45);
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const green = ["#14503c", "#1e7450", "#30a066", "#7cd894"];
    part(() => rect(31, 16, 7, 22, cyl(31, 7, ["#4a2418", "#7a3e22", "#a85e30", "#d8925a"])));
    part(() => {
      poly([[35, 5], [38, 2.8], [39, 8]], "#e4dcea");
      poly([[29, 20], [30, 11], [27, 10], [20, 16], [16, 15], [16, 11], [24, 6], [30, 5], [31, 2.8], [34, 6], [39, 9], [41, 15], [40, 21]], (x, y) => (x + y > 52 ? "#c4b8cc" : x + y < 34 ? "#ffffff" : "#f2ecf4"));
    });
    seg(36, 7, 40, 13, 2.4, "#8c7ca0");
    seg(38, 13, 39, 19, 2, "#8c7ca0");
    seg(34, 8, 36, 12, 1, "#b4a8c0");
    rect(27, 8, 2, 3, K); px(27, 8, "#ffffff");
    px(18, 12, "#5a3a50");
    seg(17, 14, 21, 13, 1, "#c4808c");
    for (const q of [[23, 24, 31, 25], [45, 29, 38, 30]]) {
      part(() => { seg(q[0], q[1], q[2], q[3], 2.4, "#c47a38"); ell(q[0], q[1], 2.5, 3, ["#5a2c18", "#9a5428", "#d8924c"]); });
    }
    part(() => poly([[19, 34], [49, 34], [55, 62], [13, 62]], (x, y) => {
      const left = 19 - (y - 34) * 0.214, right = 49 + (y - 34) * 0.214;
      if (x < left + 2.5 || y < 36) return "#ffcb3d";
      if (x > right - 2.5 || y > 59) return "#b47814";
      const v = (x - left) / (right - left) + (y - 34) / 70;
      return tone(green, 1.14 - v);
    }));
    for (const s of [-1, 1]) {
      const cx = 34 + s * 10;
      seg(cx, 39, cx + s * 2, 42, 1.6, K);
      seg(cx + s * 2, 42, cx, 46, 1.6, K);
      px(cx + s, 39, "#ffcb3d"); px(cx + s, 46, "#ffcb3d");
    }
    part(() => rr(29, 54, 11, 3, 1, "#f4eef4"));
    part(() => rr(31, 59, 7, 3, 1, "#7a3e22"));
    for (const [sx, c] of [[32, "#ffffff"], [36, "#fff0c8"]]) {
      for (let y = 22; y <= 54; y++) {
        const v = Math.round(Math.sin((y - 22) / 32 * Math.PI) * Math.sin(t * 8 + (sx === 32 ? 0 : 2)) * 1.3);
        px(sx + v, y, c);
        px(sx + v + 1, y, "#4a2a30");
      }
    }
    const bx = Math.round(5 * Math.sin(t * 2));
    part(() => seg(14 + bx, 52, 55 + bx, 47, 2, (x, y, s) => (s < 0.3 ? "#a85e30" : "#d8925a")));
    seg(16 + bx, 54, 53 + bx, 50, 1, "#fff8e4");
    part(() => rr(11 + bx, 50, 5, 6, 1, "#5a2c18"));
    const note = (x, y, c) => {
      part(() => { ell(x, y, 2.4, 1.8, c); rect(x + 1, y - 7, 2, 7, c); seg(x + 2, y - 7, x + 5, y - 4, 1.4, c); });
    };
    note(9, 33 - (f % 24) / 3, "#4ab8e8");
    note(52, 20 - ((f + 12) % 24) / 3, "#ff76ac");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morin_khuur_16bit;
},
function(){
const wind_chime_bars_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    seg(14, 14, 34, 6, 1.4, "#8a6a4a");
    seg(54, 14, 34, 6, 1.4, "#8a6a4a");
    part(() => ell(34, 7, 2.6, 2.6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]));
    const gold = ["#9a6010", "#d8961e", "#ffcf3c", "#fff6b4"];
    for (let i = 0; i < 10; i++) {
      const x = 9 + i * 5.4, len = 36 - i * 2.1;
      const d = ((f - i * 3) % N + N) % N;
      const env = d < 20 ? 1 - d / 20 : 0;
      const sw = Math.sin(d * 0.8) * 3.2 * env;
      const x0 = Math.round(x), top = 22, bot = Math.round(top + len);
      seg(x0 + 1, 17, x0 + 1 + sw * 0.2, top, 1, "#c8c0dc");
      part(() => poly([[x0 + sw * 0.2, top], [x0 + 3 + sw * 0.2, top], [x0 + 3 + sw, bot], [x0 + sw, bot]], (xx, y) => {
        const u = xx - Math.round(x0 + sw * (0.2 + 0.8 * (y - top) / len));
        if (d < 6 && (y + d * 5) % 17 < 5) return u < 2 ? "#ffffff" : "#fff6b4";
        return u <= 0 ? gold[3] : u === 1 ? gold[2] : u === 2 ? gold[1] : gold[0];
      }), "#4a2410");
      px(x0 + 1 + sw * 0.2, top + 1, "#5a3418");
      if (d < 8) spark(Math.round(x0 + 1 + sw), bot + 2, d < 4 ? 2 : 1, "#ffcf3c");
    }
    part(() => rr(5, 12, 58, 7, 3, (x, y) => (y < 14 ? "#e8b070" : y > 16 ? "#7a3e22" : (x * 3 + y * 7) % 23 < 4 ? "#a85e30" : "#c4783c")));
    for (let i = 0; i < 10; i++) px(10 + i * 5.4, 16, "#4a2418");
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % N) / N;
      const x = 7 + p * 53, y = 60 - p * 12 + Math.round(Math.sin(p * 12 + k) * 2);
      spark(Math.round(x), Math.round(y), k % 2, "#ffb81e", "#fff09a");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wind_chime_bars_16bit;
},
function(){
const boombox_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function cyl(x0, w, r) {
    return (x) => tone(r, 1 - Math.abs((x - x0) / (w - 1) - 0.32) * 1.45);
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const beat = f % 8 < 2 ? 2 : f % 8 < 4 ? 1 : 0;
    const silver = ["#6a6e90", "#989ebc", "#c8cee4", "#f2f5ff"];
    part(() => seg(52, 26, 59, 12, 1.4, "#c8cee4"));
    part(() => ell(59, 12, 1.8, 1.8, "#e83440"));
    part(() => {
      rect(15, 17, 4, 10, cyl(15, 4, silver));
      rect(49, 17, 4, 10, cyl(49, 4, silver));
      rr(15, 15, 38, 6, 2, (x, y) => (y < 17 ? "#6c6888" : "#3a3450"));
    });
    part(() => { rect(10, 58, 9, 3, "#3a3450"); rect(49, 58, 9, 3, "#3a3450"); });
    part(() => rr(5, 25, 58, 34, 5, (x, y) => (y < 28 ? silver[3] : y < 33 ? silver[2] : y > 54 ? silver[0] : x > 59 ? silver[1] : y > 48 ? silver[1] : silver[2])));
    for (let i = 0; i < 5; i++) {
      const down = Math.floor(f / 12) % 5 === i ? 1 : 0;
      part(() => rect(21 + i * 6, 27 + down, 4, 3 - down, i === 0 ? "#e83440" : "#54587a"));
    }
    for (const cx of [18, 49]) {
      part(() => ell(cx, 44, 11.5, 11.5, (x, y) => (x + y < cx + 42 ? "#46405e" : "#6c6888")));
      part(() => ell(cx, 44, 8.5 + beat * 0.6, 8.5 + beat * 0.6, ["#1c1830", "#2e2846", "#48406a", "#7a70a0"]));
      part(() => ell(cx, 44, 3.5 + beat * 0.5, 3.5 + beat * 0.5, ["#8a8eac", "#c8cee4", "#ffffff"]));
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU;
        px(cx + Math.cos(a) * 6.6, 44 + Math.sin(a) * 6.6, k >= 6 && k < 10 ? "#a89ed0" : "#5a5280");
      }
    }
    part(() => rr(30, 33, 9, 13, 1, "#2e2846"));
    rect(31, 35, 7, 9, "#f4e4c0");
    rect(31, 35, 7, 2, "#e8703c");
    for (const cy of [39, 43]) {
      rect(33, cy - 1, 3, 3, "#3a3450");
      const q = [[33, cy - 1], [35, cy - 1], [35, cy + 1], [33, cy + 1]][Math.floor(f / 3) % 4];
      px(q[0], q[1], "#ffffff");
    }
    part(() => rect(29, 50, 11, 5, "#20283c"));
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.round(1.4 + 1.4 * Math.sin(t * 6 + i * 2));
      rect(30 + i * 2, 54 - h, 1, h, i > 2 ? "#ffd23c" : "#54e88a");
    }
    const note = (x, y, c) => part(() => { ell(x, y, 2.6, 2, c); rect(x + 1, y - 7, 2, 7, c); seg(x + 2, y - 7, x + 5, y - 4, 1.4, c); });
    const b = p => Math.round(Math.abs(Math.sin(t * 3 + p)) * 3);
    note(8, 21 - b(0), "#ff76ac");
    note(28, 14 - b(1.6), "#4ab8e8");
    note(41, 14 - b(3.1), "#ffc41e");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boombox_16bit;
},
function(){
const pager_beeper_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const buzz = f % 32 < 24;
    const dx = buzz ? [-2, 0, 2, 0][f % 4] : 0;
    const blue = ["#14327c", "#2058b4", "#3684e0", "#78c0ff", "#d0f0ff"];
    part(() => rr(20 + dx, 11, 28, 8, 3, (x, y) => (y < 14 ? "#e0e6fa" : "#8890b0")));
    part(() => rr(11 + dx, 16, 46, 40, 10, (x, y) => {
      const u = x - dx;
      if (y > 51 || u > 53) return blue[0];
      if (u < 15 || y < 19) return blue[3];
      if (y > 45 && ((u > 18 && u < 27 && y < 50) || (u - y) % 11 === 0)) return "#2a6ac0";
      if ((u + y * 2) % 29 === 0) return "#2a6ac0";
      return blue[2];
    }));
    seg(15 + dx, 30, 15 + dx, 42, 1, blue[4]);
    seg(17 + dx, 19, 26 + dx, 18, 1, blue[4]);
    part(() => rr(17 + dx, 22, 34, 19, 3, "#2c3050"));
    const glow = buzz && f % 8 < 5;
    rect(19 + dx, 24, 30, 15, (x, y) => (y < 26 ? (glow ? "#8ce878" : "#4c9460") : x - dx > 45 - (y - 24) && x - dx < 49 - (y - 24) ? (glow ? "#f0ffd8" : "#90d098") : glow ? "#c4ff9c" : "#70b878"));
    let last = 31;
    for (let x = 21; x <= 46; x++) {
      const u = x + f * 2;
      const y = Math.round(31 + (buzz ? Math.sin(u * 0.7) * 4 * (0.5 + 0.5 * Math.sin((x - 21) / 25 * Math.PI)) : 0));
      seg(x + dx, last, x + dx, y, 1, "#1c4a34");
      last = y;
    }
    for (let k = 0; k < 3; k++) rect(21 + dx + k * 3, 36, 2, 2, "#1c4a34");
    for (const x of [22, 36]) {
      const down = !buzz && f % 8 < 4 && x === 36 ? 1 : 0;
      part(() => rr(x + dx, 45 + down, 11, 6 - down, 2, (a, b) => (b < 47 + down ? "#ffffff" : b > 48 ? "#989ebc" : "#d0d6ea")));
    }
    part(() => ell(50 + dx, 45, 2.2, 2.2, buzz && f % 4 < 2 ? "#ff5a4a" : "#8c1830"));
    part(() => { seg(48 + dx, 56, 52 + dx, 60, 1.6, "#c8cee4"); seg(52 + dx, 60, 56 + dx, 59, 1.6, "#c8cee4"); });
    if (buzz) {
      const out = Math.floor(f / 3) % 2;
      for (const s of [-1, 1]) {
        for (let y = 24; y <= 46; y++) {
          const x = 34 + s * (27 + out + Math.round(Math.sin(y * 0.9 + f) * 1.2));
          rect(x, y, 1, 1, "#f0a020");
          rect(x + s, y, 1, 1, "#ffd23c");
        }
      }
      seg(12, 14, 8, 9, 1.6, "#f0a020");
      seg(56, 14, 60, 9, 1.6, "#f0a020");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pager_beeper_16bit;
},
function(){
const roof_tiles_kawara_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const ibushi = ["#2c3048", "#444a68", "#60698a", "#828cac", "#aab4d0", "#d8e0f4", "#ffffff"];
    const sweep = f / N * 96 - 14;
    const layerTile = (x0, y0, w, phase) => {
      const top = x => y0 + Math.round(Math.sin((x - x0) / 15 * TAU + phase) * 3.4);
      const shade = (x, y, base) => {
        const slope = Math.cos((x - x0) / 15 * TAU + phase);
        let k = base - Math.round(slope * 1.6);
        const d = Math.abs(x + (y - y0) * 0.6 - sweep);
        if (d < 2) k += 2;
        else if (d < 5) k += 1;
        return ibushi[Math.max(0, Math.min(6, k))];
      };
      part(() => area(x0, y0 - 5, x0 + w - 1, y0 + 16, (x, y) => {
        const r = y - top(x);
        if (r < 0 || r > 12) return null;
        if (r > 8) return shade(x, y, r > 10 ? 1 : 2);
        if (r === 8) return "#20223a";
        if (r === 0) return shade(x, y, 4);
        return shade(x, y, 3);
      }));
    };
    layerTile(12, 13, 49, 0.6);
    layerTile(8, 25, 51, 0.6);
    layerTile(14, 38, 49, 0.6);
    part(() => rr(10, 51, 52, 9, 3, (x, y) => {
      const k = y < 53 ? 4 : y > 57 ? 1 : 2;
      return ibushi[Math.abs(x - sweep - 3) < 3 ? k + 2 : k];
    }));
    part(() => ell(19, 48, 14, 14, (x, y) => {
      const d = Math.hypot(x - 19, y - 48);
      const light = (19 - x) + (48 - y);
      const glint = Math.abs(x + (y - 48) * 0.6 - sweep) < 3 ? 2 : 0;
      let k = d > 11 ? 3 : d > 9 ? 1 : d > 7.5 ? 4 : 2;
      k += light > 7 ? 1 : light < -7 ? -1 : 0;
      return ibushi[Math.max(0, Math.min(6, k + glint))];
    }));
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 - 0.5;
      const hx = 19 + Math.cos(a) * 3.4, hy = 48 + Math.sin(a) * 3.4;
      ell(hx, hy, 2.2, 2.2, "#c4cee6");
      for (let k = 0; k < 8; k++) {
        const q = a + k * 0.2;
        px(19 + Math.cos(q) * (3.6 + k * 0.28), 48 + Math.sin(q) * (3.6 + k * 0.28), "#c4cee6");
      }
      px(hx - 1, hy - 1, "#ffffff");
    }
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      px(19 + Math.cos(a) * 10, 48 + Math.sin(a) * 10, "#d8e0f4");
    }
    const q = [[30, 11], [50, 23], [23, 35], [46, 38], [14, 41], [55, 52]];
    q.forEach((p, i) => {
      const d = Math.abs(p[0] - sweep);
      if (d < 8) spark(p[0], p[1], d < 3 ? 3 : 1, "#d8f4ff");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roof_tiles_kawara_16bit;
},
function(){
const rock_salt_block_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t);
    const salt = ["#b4546a", "#d8786c", "#f09c7c", "#ffbe98", "#ffdcbc", "#fff0dc"];
    const facet = (pts, base) => poly(pts, (x, y) => {
      const d = Math.hypot(x - 33, (y - 38) * 1.15);
      let k = base;
      if (d < 7 + pulse * 5) k += (d < 3 + pulse * 4 ? 2 : (x + y) % 2 ? 2 : 1);
      else if (d < 12 + pulse * 5 && (x + y) % 2 === 0) k += 1;
      if ((x * 7 + y * 13) % 37 === 0) k += 1;
      return salt[Math.min(5, k)];
    });
    part(() => {
      facet([[13, 24], [28, 27], [27, 56], [12, 49], [9, 36]], 2);
      facet([[28, 27], [48, 23], [51, 53], [27, 56]], 1);
      facet([[48, 23], [58, 32], [56, 47], [51, 53]], 0);
      facet([[13, 24], [23, 10], [35, 14], [28, 27]], 3);
      facet([[35, 14], [44, 8], [48, 23], [28, 27]], 4);
      facet([[44, 8], [58, 32], [48, 23]], 2);
    });
    seg(13, 24, 28, 27, 1, "#fff0dc");
    seg(28, 27, 48, 23, 1, "#ffdcbc");
    seg(28, 27, 27, 55, 1, "#ffdcbc");
    seg(28, 27, 35, 14, 1, "#fff0dc");
    seg(48, 23, 51, 52, 1, "#f09c7c");
    seg(35, 14, 48, 23, 1, "#ffffff");
    seg(32, 38, 38, 46, 1, "#ffdcbc");
    seg(38, 46, 46, 43, 1, "#ffdcbc");
    seg(16, 32, 18, 44, 1, "#ffdcbc");
    for (const c of [[[5, 56], [10, 49], [17, 53], [18, 60], [8, 61]], [[45, 54], [53, 49], [59, 55], [55, 62], [47, 60]], [[22, 58], [27, 55], [31, 59], [28, 63], [23, 62]]]) {
      part(() => poly(c, (x, y) => (y < c[1][1] + 4 ? salt[4] : x < c[2][0] - 3 ? salt[2] : salt[1])));
      seg(c[0][0] + 1, c[0][1], c[1][0], c[1][1] + 1, 1, "#fff0dc");
    }
    for (const q of [[37, 62], [41, 59], [62, 61], [33, 63]]) part(() => rect(q[0], q[1] - 1, 2, 2, salt[3]));
    const stars = [[23, 12], [44, 10], [13, 25], [48, 24], [56, 33], [28, 28], [11, 50], [53, 51]];
    stars.forEach((p, i) => {
      const d = (f + i * 17) % 24;
      if (d < 9) spark(p[0], p[1], d < 3 || d > 5 ? 1 : 3, "#fff6e0");
    });
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const a = i * 1.05 + 3.4;
      px(33 + Math.cos(a) * (24 + p * 6), 34 + Math.sin(a) * (24 + p * 4), "#ffbe78");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rock_salt_block_16bit;
},
function(){
const auto_battle_toggle_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function turn(cx, cy, a, reach, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    area(cx - reach, cy - reach, cx + reach, cy + reach, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * co + dy * si, dy * co - dx * si);
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const gold = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const p = f % 24 < 8 ? 1 : 0;
    part(() => ell(34, 34, 28 + p * 0.6, 28 + p * 0.6, (x, y) => {
      const v = (34 - x) + (34 - y) + (f % 24 < 8 ? 14 : f % 24 < 16 ? 4 : 0);
      return v > 26 ? gold[3] : v > -6 ? gold[2] : v > -26 ? gold[1] : gold[0];
    }));
    part(() => ell(34, 34, 23.5, 23.5, (x, y) => {
      const d = Math.hypot(x - 34, y - 34);
      if (d > 21) return y < 34 ? "#14327c" : "#78c0ff";
      const v = Math.hypot(x - 27, y - 24);
      return v < 9 ? "#4ca0f4" : v < 19 ? "#2e78d8" : v < 29 ? "#2258b4" : "#1a3e8c";
    }));
    const sword = dir => {
      part(() => turn(34, 34, dir * 0.72, 19, (x, y) => {
        if (y >= -17 && y < 5) {
          const hw = y < -12 ? (y + 18) * 0.5 : 2.6;
          if (Math.abs(x) <= hw) return x < -0.6 ? "#ffffff" : x < 0.6 ? "#aab4d0" : "#d0d8ee";
          return null;
        }
        if (y >= 5 && y < 8) return Math.abs(x) <= 6 ? (y < 6 ? "#fff09a" : "#cf8d1e") : null;
        if (y >= 8 && y < 13) return Math.abs(x) <= 1.6 ? (Math.round(y) % 2 ? "#a0342c" : "#d8584a") : null;
        if (Math.hypot(x, y - 14.5) <= 2.3) return "#ffcb3d";
        return null;
      }));
    };
    sword(-1);
    sword(1);
    const rot = f / N * TAU;
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI - 0.3;
      part(() => {
        area(6, 6, 62, 62, (x, y) => {
          const d = Math.hypot(x - 34, y - 34);
          if (d < 16.5 || d > 20.5) return null;
          let q = (Math.atan2(y - 34, x - 34) - a0) % TAU;
          if (q < 0) q += TAU;
          if (q > 1.9) return null;
          return q < 0.6 ? "#4ad8b0" : d > 19 ? "#c4fff0" : "#8cf4d4";
        });
        const a1 = a0 + 1.85;
        const P = (r, a) => [34 + Math.cos(a) * r, 34 + Math.sin(a) * r];
        poly([P(13, a1), P(24, a1), P(18.5, a1 + 0.5)], "#c4fff0");
      }, "#0e2460");
    }
    if (p) {
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2;
        spark(Math.round(34 + Math.cos(a) * 29), Math.round(34 + Math.sin(a) * 29), f % 8 < 4 ? 2 : 1, "#ffcb3d");
      }
    }
    const s = (f % 24) - 12;
    if (s >= 0 && s < 8) spark(34, 34, s < 4 ? 3 : 1, "#fff6b4");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return auto_battle_toggle_16bit;
},
function(){
const soap_bubble_swarm_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const hues = ["#ff9ad8", "#c49cff", "#80c4ff", "#7cf0d8", "#c8f48c", "#ffe68c", "#ffb09c"];
    const list = [
      [20, 10, 0.34], [46, 9, 0.62], [36, 7, 0.06], [50, 6.5, 0.2], [16, 6, 0.74], [32, 8.5, 0.48], [45, 5, 0.88], [24, 5, 0.14]
    ];
    list.forEach((b, i) => {
      const p = (b[2] + f / N) % 1;
      const x = b[0] + Math.sin(p * TAU * 2 + i) * 3;
      const y = 52 - p * 37;
      if (p < 0.84) {
        const r = b[1] * Math.min(1, 0.4 + p * 2.2);
        const rx = r + Math.sin(t * 4 + i) * 0.6, ry = r - Math.sin(t * 4 + i) * 0.6;
        part(() => ell(x, y, rx, ry, (xx, yy) => {
          const nx = (xx - x) / rx, ny = (yy - y) / ry, d = nx * nx + ny * ny;
          const a = Math.atan2(ny, nx) / TAU + 1 + f / N + i * 0.17;
          const hue = hues[Math.floor(a * 7) % 7];
          if (d > 0.66) return hue;
          if (d > 0.4) return (xx + yy) % 2 ? hue : "#d8f0ff";
          return nx + ny > 0.3 ? "#c4e4ff" : "#e8f8ff";
        }), "#4a5494");
        const hx = Math.round(x - r * 0.42), hy = Math.round(y - r * 0.45);
        rect(hx, hy, r > 6 ? 3 : 2, 2, "#ffffff");
        if (r > 6) { px(hx - 1, hy + 2, "#ffffff"); px(hx - 1, hy + 3, "#ffffff"); }
        px(x + r * 0.45, y + r * 0.45, "#ffffff");
      } else {
        const k = (p - 0.84) / 0.16;
        const reach = 3 + k * 7;
        for (let q = 0; q < 8; q++) {
          const a = q * TAU / 8 + 0.3;
          const sx = x + Math.cos(a) * reach, sy = y + Math.sin(a) * reach;
          if (sy > 1) { px(sx, sy, hues[(q + i) % 7]); px(sx + Math.cos(a), sy + Math.sin(a), "#4a5494"); }
        }
        const r = k < 0.5 ? 4 : 2;
        part(() => poly([[x, y - r - 1], [x + 1.6, y - 1.4], [x + r + 1, y], [x + 1.6, y + 1.6], [x, y + r + 1], [x - 1.4, y + 1.6], [x - r - 1, y], [x - 1.4, y - 1.4]], "#ffe25a"), "#b4641e");
        px(x, y, "#ffffff");
      }
    });
    for (let i = 0; i < 5; i++) {
      const p = (f / N + i * 0.2) % 1;
      const x = 10 + i * 12, y = 60 - p * 30;
      px(x, y, "#80c4ff"); px(x + 1, y, "#c49cff"); px(x, y + 1, "#7cf0d8");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soap_bubble_swarm_16bit;
},
function(){
const ruyi_staff_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function turn(cx, cy, a, reach, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    area(cx - reach, cy - reach, cx + reach, cy + reach, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * co + dy * si, dy * co - dx * si);
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const L = 30 + 6 * Math.sin(t), a = Math.PI / 4;
    const growing = Math.cos(t);
    const gold = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffff"];
    const glint = -L + ((f % 24) / 24) * L * 2;
    part(() => turn(34, 34, a, 40, (x, y) => {
      if (Math.abs(y) > L - 3 || Math.abs(x) > 3.6) return null;
      if (Math.abs(y - glint) < 2 && x < 1) return "#ff9a80";
      return x < -2 ? "#e8485a" : x < -0.8 ? "#ff6a68" : x < 1.2 ? "#c01c38" : x < 2.4 ? "#8c1230" : "#60102c";
    }));
    for (const s of [-1, 1]) {
      part(() => turn(34, 34, a, 44, (x, y) => {
        const u = y * s - (L - 11);
        if (u < 0 || u > 11) return null;
        const hw = u < 2 || (u > 8 && u < 11) ? 5.4 : 4.2;
        if (Math.abs(x) > hw) return null;
        let k = x < -3 ? 2 : x < -1 ? 3 : x < 1.6 ? 2 : x < 3.4 ? 1 : 0;
        if (u > 3 && u < 8 && Math.abs(Math.abs(x) - (u % 2 ? 1 : 2.2)) < 0.7) k = 0;
        if (Math.abs(y - glint) < 3) k = Math.min(4, k + 2);
        return gold[k];
      }));
    }
    for (const s of [-1, 1]) {
      const ex = 34 - Math.sin(a) * L * s, ey = 34 + Math.cos(a) * L * s;
      const d = (f + (s > 0 ? 12 : 0)) % 24;
      if (d < 9) spark(Math.round(ex), Math.round(ey), d < 3 || d > 5 ? 2 : 4, "#fff09a");
      if (Math.abs(growing) > 0.5) {
        const dir = growing > 0 ? -1 : 1;
        for (const off of [-9, 9]) {
          const bx = 34 - Math.sin(a) * (L - 7) * s + Math.cos(a) * off;
          const by = 34 + Math.cos(a) * (L - 7) * s + Math.sin(a) * off;
          const vx = -Math.sin(a) * s * dir, vy = Math.cos(a) * s * dir;
          seg(bx, by, bx + vx * 6, by + vy * 6, 1.2, "#f0a020");
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const y = -L + p * L * 2, off = (i % 2 ? 1 : -1) * (7 + Math.sin(p * TAU) * 2);
      px(34 + Math.cos(a) * off - Math.sin(a) * y, 34 + Math.sin(a) * off + Math.cos(a) * y, "#ff8a3c");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ruyi_staff_16bit;
},
function(){
const mosquito_net_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const sway = x => Math.sin(x * 0.17 - t) * 1.8;
    for (const q of [[12, 17, 6, 5], [56, 17, 62, 5], [20, 11, 17, 4], [48, 11, 51, 4]]) {
      seg(q[0], q[1], q[2], q[3], 1, "#b4343c");
      part(() => ell(q[2], q[3], 1.4, 1.4, "#ffcb3d"));
    }
    part(() => area(6, 16, 62, 62, (x, y) => {
      const k = (y - 17) / 40;
      const sx = sway(y * 0.9) * k;
      if (x < 12 - k * 4 + sx || x > 56 + k * 4 + sx) return null;
      if (y < 17 || y > 58 + sway(x)) return null;
      const u = x - Math.round(sx * 1.5);
      const fold = Math.sin(u * 0.42 + sway(x) * 0.4);
      const mesh = (u % 3 === 0 || y % 3 === 0);
      const bed = y > 45 && x > 14 && x < 54 && y < 57;
      const pillow = ((x - 22) / 7) ** 2 + ((y - 45) / 3.6) ** 2 < 1;
      if (pillow) return mesh ? "#c8ecc4" : "#ffffff";
      if (bed) {
        const quilt = y > 48 && x > 18;
        if (!quilt) return mesh ? "#b4dcb4" : "#eef8ee";
        return mesh ? "#a8d4ac" : y > 53 ? "#d8ecdc" : "#ffffff";
      }
      if (fold > 0.7) return mesh ? "#a4e084" : "#d4f8ac";
      if (fold < -0.6) return mesh ? "#4c9a54" : "#72bc66";
      return mesh ? "#72bc66" : "#a4e084";
    }), "#245c34");
    part(() => poly([[20, 10], [48, 10], [56, 17], [12, 17]], (x, y) => (x % 3 === 0 || y % 3 === 0 ? "#8cd074" : "#d4f8ac")), "#245c34");
    part(() => {
      seg(20, 10, 48, 10, 2, "#c82c3c");
      seg(20, 10, 12, 17, 2, "#e8444c");
      seg(48, 10, 56, 17, 2, "#c82c3c");
      rect(11, 16, 47, 3, (x, y) => (y === 16 ? "#ff7a70" : y === 17 ? "#e83440" : "#a81c34"));
    });
    for (const s of [0, 1]) {
      part(() => {
        for (let y = 19; y <= 56; y += 1) {
          const k = (y - 17) / 40, sx = sway(y * 0.9) * k;
          const x = Math.round((s ? 56 + k * 4 : 12 - k * 4) + sx);
          rect(x - 1, y, 2, 1, s ? "#c82c3c" : "#e8444c");
        }
      });
    }
    part(() => area(5, 52, 63, 63, (x, y) => {
      if (x < 8 + sway(52) || x > 60 + sway(52)) return null;
      const r = y - Math.round(58 + sway(x));
      return r < -1 || r > 1 ? null : r === -1 ? "#ff7a70" : r === 0 ? "#e83440" : "#a81c34";
    }), "#5a1428");
    for (let i = 0; i < 3; i++) {
      const d = (f + i * 16) % 48;
      const x = 6 + d * 0.3 + i * 2, y = 30 + i * 9 + Math.round(Math.sin(d * 0.4) * 2);
      if (d < 14) seg(x - 1, y, x + 2, y, 1, "#8fd8ff");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mosquito_net_16bit;
}
]);
