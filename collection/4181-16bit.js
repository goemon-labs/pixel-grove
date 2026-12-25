window.pixelBatch("4181-16bit",[
function(){
const string_telephone_16bit = (() => {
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
    const ang = -0.62, co = Math.cos(ang), si = Math.sin(ang);
    const cup = (cx, cy, dir, ramp) => {
      part(() => turn(cx, cy, ang, 17, (x, y) => {
        const u = x * dir;
        if (u < -8 || u > 8) return null;
        const hw = 7.8 - u * 0.3;
        if (Math.abs(y) > hw) return null;
        const v = y / hw;
        if (u > -4 && u < 0) return v < -0.45 ? "#ffffff" : v < 0.4 ? "#f2eef4" : "#c4bcd0";
        if (u > 7) return v < 0 ? ramp[1] : ramp[0];
        return v < -0.55 ? ramp[3] : v < 0.05 ? ramp[2] : v < 0.55 ? ramp[1] : ramp[0];
      }));
      part(() => turn(cx, cy, ang, 17, (x, y) => {
        const u = x * dir + 8, d = (u / 3.6) ** 2 + (y / 10.8) ** 2;
        if (d > 1) return null;
        if (d > 0.62) return y < 0 ? "#ffffff" : "#d8d0e0";
        return y < -3 ? "#6c5a78" : y < 4 ? "#8f7c98" : "#c4b4c4";
      }));
    };
    const x0 = 18 + 8 * co, y0 = 47 + 8 * si, x1 = 50 - 8 * co, y1 = 21 - 8 * si;
    const wob = s => Math.sin(s * Math.PI) * Math.sin(s * TAU * 2 - t * 4) * 4;
    const at = s => [x0 + (x1 - x0) * s - si * wob(s), y0 + (y1 - y0) * s + co * wob(s)];
    part(() => {
      for (let i = 0; i < 24; i++) {
        const p = at(i / 24), q = at((i + 1) / 24);
        seg(p[0], p[1], q[0], q[1], 1.6, "#ffffff");
      }
    });
    cup(18, 47, 1, ["#8c1230", "#c01e36", "#ea3a40", "#ff7a66"]);
    cup(50, 21, -1, ["#1c3a8c", "#2458bc", "#3a82e4", "#7cc0ff"]);
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 12) % 24) / 24;
      const p = at(0.08 + s * 0.84);
      part(() => ell(p[0], p[1], 2.4, 2.4, ["#e8981a", "#ffd02e", "#fff6a0"]), "#8a4a12");
      px(p[0] - 1, p[1] - 1, "#ffffff");
    }
    const phase = Math.floor(f / 4) % 3;
    for (let k = 0; k <= phase; k++) {
      const r = 8 + k * 4;
      for (let q = -0.5; q <= 0.5; q += 0.08) px(50 - r * Math.sin(q - 0.2) * 0.9 - 2, 16 - r * Math.cos(q - 0.2) * 0.45 - 3 + k, "#f0a020");
      for (let q = -0.55; q <= 0.55; q += 0.1) px(30 - r * Math.cos(q) * 0.9, 56 + r * Math.sin(q) * 0.35 + k - 2, "#8fa4d8");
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
return string_telephone_16bit;
},
function(){
const tulip_windmill_field_16bit = (() => {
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
    part(() => rr(5, 6, 58, 56, 5, (x, y) => {
      if (y < 32) return y < 13 ? "#3f8fe0" : y < 20 ? "#5cacee" : y < 26 ? "#86c8f6" : "#bfe6fc";
      if (y < 35) return (x + y) % 5 < 2 ? "#4f9a3c" : "#6cb848";
      const depth = y - 29;
      const u = (x - 34) / depth * 5.2;
      const k = Math.floor(u + 30);
      const fr = u + 30 - k;
      if (fr > 0.72) return y % 3 === 0 ? "#2f6e30" : "#479a3a";
      const cols = [["#c81e34", "#ee3c40", "#ff7a66"], ["#e09a10", "#ffcc2a", "#fff08a"], ["#d24a86", "#ff76ac", "#ffb6d4"]][k % 3];
      const cell = depth < 12 ? 2 : depth < 22 ? 3 : 4;
      const sway = Math.round(Math.sin(t * 2 + k + y * 0.3) * 0.7);
      const a = (x + sway + 68) % cell, b = y % cell;
      if (b === 0 && a === 0) return cols[2];
      if (b === cell - 1 && cell > 2) return a === 1 ? "#479a3a" : cols[0];
      return cols[1];
    }));
    for (const c of [[14, 13, 1], [44, 22, 0.8]]) {
      const x = ((c[0] + f * (58 / N) - 5) % 58) + 5;
      for (const o of [0, -58]) {
        const clip = (cx, cy, rx, ry) => area(cx - rx, cy - ry, cx + rx, cy + ry, (i, j) => (i > 5 && i < 62 && j > 6 && ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1 ? (j > cy + 0.5 ? "#d2e6fa" : "#ffffff") : null));
        clip(x + o, c[1], 7 * c[2], 3 * c[2]);
        clip(x + o + 3, c[1] - 2, 4 * c[2], 3 * c[2]);
        clip(x + o - 4, c[1] + 1, 4 * c[2], 2.5 * c[2]);
      }
    }
    part(() => poly([[27, 45], [30, 24], [40, 24], [44, 45]], (x, y) => x < 32 ? "#ffffff" : x < 38 ? "#f2eadc" : "#c4b8ae"));
    part(() => poly([[28, 25], [31, 18], [35, 16], [39, 18], [42, 25]], (x, y) => x < 33 ? "#d8604a" : x < 38 ? "#b4402e" : "#842a26"));
    part(() => rr(33, 38, 5, 8, 2, "#8a4f26"));
    rect(34, 30, 3, 3, "#3a5a8c");
    px(34, 30, "#9fd4ff");
    const hx = 35, hy = 23;
    for (let k = 0; k < 4; k++) {
      const a = f / N * Math.PI + k * Math.PI / 2 + 0.55;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (r, w) => [hx + c * r - s * w, hy + s * r + c * w];
      part(() => {
        poly([P(5, 0), P(18, 0), P(18, 5.5), P(5, 5.5)], (x, y) => ((x + y) % 3 === 0 ? "#b08a60" : "#fbf0d4"));
        seg(hx, hy, hx + c * 18, hy + s * 18, 1.8, "#7a4a28");
      });
    }
    part(() => ell(hx, hy, 2.6, 2.6, ["#5a3420", "#8a5430", "#c48a50"]));
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 6 + (i % 2), y = 55 + (i * 3) % 5;
      const col = ["#ee3c40", "#ffcc2a", "#ff76ac"][i % 3];
      const sw = Math.round(Math.sin(t * 2 + i) * 0.8);
      seg(x, y + 2, x + sw, y - 1, 1, "#2f6e30");
      part(() => poly([[x + sw - 2.4, y - 5], [x + sw - 1, y - 3], [x + sw, y - 5.4], [x + sw + 1, y - 3], [x + sw + 2.6, y - 5], [x + sw + 2, y - 1], [x + sw - 2, y - 1]], col));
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
return tulip_windmill_field_16bit;
},
function(){
const pyramid_sunset_view_16bit = (() => {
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
    const sky = ["#3b2260", "#5c2c78", "#8a3a80", "#b84a70", "#de6254", "#f48440", "#ffa93c", "#ffcb52"];
    part(() => rr(5, 7, 58, 55, 5, (x, y) => {
      const v = (y - 7) / 6 + ((x + y) % 2 ? 0.18 : -0.18);
      return sky[Math.max(0, Math.min(7, Math.floor(v)))];
    }));
    area(20, 19, 48, 47, (x, y) => {
      const sx = x + Math.round(Math.sin(y * 0.9 - t * 3) * (y > 33 ? 1.2 : 0));
      const d = Math.hypot(sx - 34, y - 33);
      if (d > 13) return null;
      if (y > 36 && (y + Math.floor(f / 4)) % 4 === 0) return "#ff9a3c";
      return d > 11 ? "#ffc23c" : d > 7 ? "#ffe468" : "#fff7b8";
    });
    for (let i = 0; i < 6; i++) if ((f + i * 8) % 24 < 16) px(9 + (i * 23) % 50, 10 + (i * 5) % 9, "#ffe9ff");
    const clip = fn => (x, y) => (x >= 5 && x <= 62 ? fn(x, y) : null);
    part(() => poly([[34, 47], [49, 26], [63, 47]], clip((x, y) => (x < 49 ? (y % 4 === 0 ? "#8a3450" : "#a84250") : (y % 4 === 0 ? "#3f1c42" : "#4e2249")))), "#2c1438");
    part(() => poly([[5, 47], [19, 30], [35, 47]], clip((x, y) => (x < 19 ? (y % 4 === 0 ? "#8a3450" : "#a84250") : (y % 4 === 0 ? "#3f1c42" : "#4e2249")))), "#2c1438");
    area(5, 46, 62, 61, (x, y) => {
      const ridge = 46 + Math.sin(x * 0.13) * 1.5;
      if (y < ridge) return null;
      if ((x < 8 || x > 59) && y > 59) return null;
      const d = y - ridge + Math.sin(x * 0.2 + 1) * 3;
      return d < 1.5 ? "#ffb052" : d < 6 ? "#d8743c" : d < 10 ? "#a84c3a" : "#74303c";
    });
    const rows = [
      "..........ss.....",
      ".....m....sss....",
      "....mmm..ss......",
      "...mmmmm.ss......",
      "..mmmmmmmss......",
      ".smmmmmmmm.......",
      "s.mmmmmmmm......."
    ];
    for (let k = -1; k < 4; k++) {
      const ox = 9 + k * 20 - Math.round(f / N * 20), bob = (Math.floor(f / 3) + k + 4) % 2;
      const P = (x, y, c) => { if (x > 6 && x < 61) px(x, y, c); };
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(ox + 15 - i, 45 + j + bob, "#2c1030");
      });
      const step = (Math.floor(f / 3) + k + 4) % 2;
      const legs = step ? [[6, 0], [8, 1], [11, -1], [13, 0]] : [[6, -1], [8, 0], [11, 0], [13, 1]];
      for (const l of legs) for (let j = 0; j < 5; j++) P(ox + l[0] + (j > 2 ? l[1] : 0), 52 + j, "#2c1030");
      P(ox + 10, 45 + bob, "#c8344a"); P(ox + 9, 45 + bob, "#ffcb52");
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
return pyramid_sunset_view_16bit;
},
function(){
const spaceship_cockpit_16bit = (() => {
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
    part(() => rr(5, 6, 58, 56, 8, (x, y) => (y < 9 ? "#8d93b8" : x < 8 ? "#6c7199" : x > 59 ? "#3a3c60" : "#51557c")));
    const glass = [[14, 10], [54, 10], [59, 19], [57, 40], [11, 40], [9, 19]];
    part(() => poly(glass, (x, y) => ((x - 24) ** 2 + (y - 20) ** 2 < 150 && (x + y) % 2 ? "#1d1c48" : "#100f2e")), "#b4bad8");
    const inGlass = (x, y) => y > 10 && y < 40 && x > 9 + Math.max(0, 19 - y) * 0.6 && x < 59 - Math.max(0, 19 - y) * 0.6;
    area(36, 16, 56, 38, (x, y) => {
      const nx = (x - 45) / 9, ny = (y - 27) / 9, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.5 * nx - 0.5 * ny + 0.6 * Math.sqrt(1 - d);
      const land = Math.sin((x + f * 0) * 0.6 + Math.sin(y * 0.5) * 2) + Math.sin(y * 0.8 + x * 0.2) > 0.9;
      if (land) return v > 0.45 ? "#8ce07a" : v > 0 ? "#3fa86a" : "#1f5a5c";
      return v > 0.7 ? "#c4f0ff" : v > 0.4 ? "#4cb4f0" : v > 0 ? "#2870cc" : "#1a3a84";
    });
    for (let i = 0; i < 34; i++) {
      const a = i * 2.39996, p = ((i * 0.618) % 1 + f / N) % 1;
      const r = 3 + p * p * 34;
      for (let k = 0; k < (p > 0.7 ? 3 : p > 0.45 ? 2 : 1); k++) {
        const x = Math.round(30 + Math.cos(a) * (r - k)), y = Math.round(24 + Math.sin(a) * (r - k) * 0.7);
        if (inGlass(x, y) && Math.hypot(x - 45, y - 27) > 10) px(x, y, k ? "#7c8ae0" : p > 0.5 ? "#ffffff" : "#aab4f0");
      }
    }
    part(() => { seg(32, 10, 34, 13, 2, "#51557c"); poly([[30, 10], [38, 10], [36, 13], [32, 13]], "#6c7199"); });
    part(() => poly([[7, 40], [61, 40], [63, 56], [58, 61], [10, 61], [5, 56]], (x, y) => (y < 43 ? "#a4aacc" : y < 52 ? "#6c7199" : "#44466c")));
    const lamps = ["#ff5a5a", "#ffd23c", "#54e88a", "#4cc8ff", "#d478ff"];
    part(() => rr(25, 44, 18, 11, 2, "#14243a"));
    for (let i = 0; i < 7; i++) {
      const h = 2 + Math.round(3 + 3 * Math.sin(t * 2 + i * 1.7));
      rect(27 + i * 2, 53 - h, 1, h, "#54e8c0");
    }
    for (let i = 0; i < 10; i++) {
      const left = i < 5, x = left ? 10 + (i % 3) * 5 : 47 + ((i - 5) % 3) * 5, y = 45 + Math.floor((i % 5) / 3) * 5;
      const on = Math.floor(f / 4) % 6 === i % 6;
      part(() => rect(x, y, 3, 3, on ? lamps[i % 5] : "#33355a"));
      px(x, y, on ? "#ffffff" : lamps[i % 5]);
    }
    for (const s of [[15, 56], [45, 56]]) {
      part(() => rect(s[0], s[1], 8, 3, "#2a2c4c"));
      rect(s[0] + 1 + Math.floor(f / 6) % 5, s[1] + 1, 3, 1, "#ffb03c");
    }
    part(() => { seg(34, 58, 34, 62, 3, "#8d93b8"); ell(34, 57, 4, 2.5, ["#8c1830", "#d02c3a", "#ff6a58"]); });
    seg(13, 18, 20, 11, 1, "#6c78b8");
    seg(15, 22, 18, 19, 1, "#6c78b8");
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
return spaceship_cockpit_16bit;
},
function(){
const moving_lift_platform_16bit = (() => {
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
    const d = Math.round(4 * Math.sin(t));
    for (const cx of [21, 34, 47]) {
      const len = 10 + ((f + cx) % 4 < 2 ? 2 : 0) - (cx === 34 ? -2 : 0);
      const top = 42 + d;
      part(() => poly([[cx - 4.5, top], [cx + 4.5, top], [cx + 1, top + len], [cx, top + len + 3], [cx - 1, top + len]], (x, y) => {
        const e = Math.abs(x - cx), v = (y - top) / len;
        return e < 1.5 && v < 0.75 ? "#eaffff" : e < 2.6 && v < 1 ? "#6ee4ff" : "#2a86e8";
      }), "#1c3a8c");
    }
    part(() => poly([[10, 30 + d], [58, 30 + d], [53, 39 + d], [42, 43 + d], [26, 43 + d], [15, 39 + d]], (x, y) => {
      const crack = (x * 7 + (y - d) * 13) % 31 === 0;
      return crack ? "#4a4258" : x < 26 ? "#a49cae" : x < 44 ? "#857d94" : "#625a74";
    }));
    for (const cx of [21, 34, 47]) part(() => rr(cx - 5, 39 + d, 11, 6, 2, cyl(cx - 5, 11, ["#383c58", "#5c6284", "#9aa2c4", "#e0e6fa"])));
    part(() => poly([[11, 16 + d], [57, 16 + d], [63, 25 + d], [5, 25 + d]], (x, y) => {
      const yy = y - d;
      if (yy === 20 || (yy < 20 && (x + 3) % 14 === 0) || (yy > 20 && (x + 10) % 14 === 0)) return "#77708a";
      return yy < 19 ? "#d8d2dc" : (x * 5 + yy * 11) % 23 === 0 ? "#9a93a8" : "#bcb4c4";
    }));
    part(() => rect(5, 26 + d, 59, 3, (x, y) => (y === 26 + d ? "#f2f6ff" : "#a8b0d0")));
    part(() => rect(6, 30 + d, 57, 6, (x, y) => {
      const s = (x + y - d + Math.floor(f / 4)) % 12;
      if (s < 6) return y < 32 + d ? "#fff06a" : y < 34 + d ? "#ffc81e" : "#d8920c";
      return y < 32 + d ? "#454058" : "#2c2440";
    }));
    part(() => {
      rect(5, 29 + d, 4, 9, cyl(5, 4, ["#5c6284", "#9aa2c4", "#e0e6fa"]));
      rect(60, 29 + d, 4, 9, cyl(60, 4, ["#5c6284", "#9aa2c4", "#e0e6fa"]));
    });
    px(7, 31 + d, "#383c58"); px(7, 35 + d, "#383c58"); px(61, 31 + d, "#383c58"); px(61, 35 + d, "#383c58");
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16) % 24) / 24;
      const x = 14 + (i * 17) % 40 + Math.round(Math.sin(p * 5 + i));
      const y = 47 + d + p * (15 - d);
      if (y < 64) {
        px(x, y, p < 0.5 ? "#c4f8ff" : "#3a9cf0");
        if (p < 0.6) px(x, y - 1, "#3a9cf0");
      }
    }
    spark(17 + (f % 24), 18 + d, f % 24 < 12 ? 1 : 0, "#fff6c8", "#ffffff");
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
return moving_lift_platform_16bit;
},
function(){
const stone_circle_16bit = (() => {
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
    part(() => ell(34, 48, 29, 14, (x, y) => {
      const v = (x * 13 + y * 29) % 17;
      if (y > 56) return y > 59 ? "#5a3a2a" : "#76502e";
      return v === 0 ? "#b8e468" : v < 4 ? "#4f9a3c" : "#72bc46";
    }));
    const beam = k => {
      const phase = 0.5 + 0.5 * Math.sin(t + k);
      area(6, 6, 62, 46, (x, y) => {
        const u = x - (44 - (y - 6) * (0.45 + k * 0.32)) - k * 5;
        if (u < 0 || u > 3 + phase * 3 || y < 8 + k * 3) return null;
        return (x + y * 2 + Math.floor(f / 6)) % 4 === 0 ? "#fff7b0" : (x + y) % 5 === 0 ? "#ffd85a" : null;
      });
    };
    const stone = (cx, base, w, h, seed) => {
      part(() => poly([[cx - w / 2, base], [cx - w / 2 + 0.5, base - h + 3], [cx - w / 4, base - h], [cx + w / 4, base - h + 1], [cx + w / 2, base - h + 4], [cx + w / 2 + 0.5, base]], (x, y) => {
        const u = (x - cx) / w;
        if (y < base - h + 3 + ((x * 3 + seed) % 3)) return u < 0 ? "#a8dc58" : "#6aa83c";
        if ((x * 7 + y * 5 + seed) % 29 === 0) return "#6aa83c";
        if ((x * 3 + y * 11 + seed) % 19 === 0) return "#6a6478";
        return u < -0.2 ? "#d0ccd6" : u < 0.22 ? "#a29cac" : "#726a80";
      }));
    };
    stone(20, 40, 8, 22, 2);
    stone(34, 37, 9, 26, 5);
    stone(48, 40, 8, 21, 9);
    beam(0);
    beam(1);
    stone(10, 49, 9, 24, 3);
    stone(58, 49, 9, 25, 7);
    part(() => {
      ell(34, 50, 11, 4, "#6c647a");
      ell(34, 48, 11, 4, ["#8f889c", "#aaa4b6", "#ccc8d6", "#eceaf2"]);
    });
    px(29, 47, "#6aa83c"); px(30, 47, "#6aa83c"); px(38, 49, "#6aa83c");
    stone(17, 58, 9, 17, 11);
    stone(51, 58, 9, 18, 4);
    stone(34, 62, 8, 9, 6);
    for (let i = 0; i < 14; i++) {
      const p = (f + i * 7) % 24;
      if (p < 8) {
        const q = [[10, 28], [34, 14], [58, 27], [20, 22], [48, 23], [17, 45], [51, 44], [34, 46], [8, 40], [60, 44], [37, 24], [24, 52], [45, 52], [34, 56]][i];
        spark(q[0], q[1], p > 2 && p < 6 ? 2 : 1, "#d8ff8a", "#ffffff");
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 24 + i * 5, y = 44 - ((f + i * 10) % 48) / 48 * 26;
      px(x + Math.round(Math.sin(t * 2 + i) * 2), y, "#fff09a");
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
return stone_circle_16bit;
},
function(){
const mushroom_rock_16bit = (() => {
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
    const shift = Math.round(2.4 * Math.sin(t));
    const band = y => ((y + 70) % 9 < 2 ? 2 : (y + 70) % 9 < 5 ? 1 : 0);
    const rock = [["#c86a44", "#a44e36", "#763228", "#54222a"], ["#e08a56", "#bc6240", "#8c3e2c", "#62282a"], ["#f4b478", "#d28654", "#a25636", "#76342c"]];
    part(() => ell(34, 58, 28, 5.5, (x, y) => (y < 56 ? "#ffe6a4" : (x * 7 + y * 3) % 13 === 0 ? "#c4904e" : y < 60 ? "#f0c478" : "#d8a45e")));
    area(34, 55, 54, 62, (x, y) => (((x - 44 - shift * 3) / 10) ** 2 + ((y - 58) / 3) ** 2 <= 1 ? "#b47e48" : null));
    part(() => poly([[23, 58], [28, 50], [30, 40], [27, 31], [42, 31], [39, 40], [40, 50], [47, 58]], (x, y) => {
      const u = (x - 34) / 9 - shift * 0.08 + Math.sin(y * 0.7) * 0.12;
      return rock[band(y)][y < 37 ? 2 : u < -0.35 ? 0 : u < 0.3 ? 1 : u < 0.65 ? 2 : 3];
    }));
    part(() => poly([[6, 27], [8, 19], [15, 14], [22, 8], [35, 5], [46, 9], [52, 14], [60, 18], [62, 26], [55, 32], [44, 34], [36, 32], [26, 35], [13, 33]], (x, y) => {
      const under = y > 28 + Math.sin(x * 0.5);
      const v = -(x - 34) / 40 - (y - 19) / 17 + shift * (x - 34) * 0.004;
      const b = band(y + Math.round(Math.sin(x * 0.2) * 1.5));
      if (under) return rock[b][3];
      if ((x * 11 + y * 17) % 41 === 0) return rock[b][3];
      return rock[b][v > 0.6 ? 0 : v > -0.05 ? 1 : v > -0.7 ? 2 : 3];
    }));
    area(14, 7, 34, 16, (x, y) => (((x - 25 - shift) / 8) ** 2 + ((y - 11) / 2.4) ** 2 <= 1 && (x + y) % 2 ? "#ffd49a" : null));
    seg(17, 22, 23, 24, 1, "#76342c"); seg(23, 24, 25, 28, 1, "#76342c");
    seg(46, 17, 50, 22, 1, "#54222a");
    for (const q of [[13, 58, 5, 3.5], [53, 60, 3.5, 2.5], [21, 61, 2.5, 2]]) part(() => ell(q[0], q[1], q[2], q[3], ["#763228", "#a44e36", "#c86a44", "#e8a070"]));
    for (let i = 0; i < 22; i++) {
      const p = ((f + i * 13) % N) / N;
      const x = 8 + p * 52, y = 40 + (i * 7) % 22 + Math.sin(p * 9 + i) * 2;
      px(x, y, i % 3 ? "#f0c478" : "#ffe6a4");
      if (i % 4 === 0) { px(x - 1, y, "#d8a45e"); px(x - 2, y, "#d8a45e"); }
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
return mushroom_rock_16bit;
},
function(){
const abacus_counting_sticks_16bit = (() => {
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
    const ramps = [["#ff8a74", "#e83440", "#a01a34"], ["#7ccaff", "#2e82e0", "#1c4a9c"], ["#fff38a", "#ffc41e", "#c07a0c"], ["#96ee80", "#34b048", "#1c6c3a"]];
    const open = i => {
      const p = (f - (i < 0 ? 0 : i * 1.2) + N) % N;
      const e = x => x * x * (3 - 2 * x);
      if (p < 14) return 1;
      if (p < 24) return 1 - e((p - 14) / 10);
      if (p < 31) return 0;
      if (p < 39) return e((p - 31) / 8);
      return 1;
    };
    part(() => poly([[10, 47], [58, 47], [61, 53], [7, 53]], (x, y) => (y < 50 ? "#3a2a48" : "#54405e")));
    for (let i = 0; i < 11; i++) {
      const s = open(i), a = (i - 5) * (0.02 + s * 0.085);
      const px0 = 34 + (i - 5) * (1.7 - s * 0.7), py0 = 56;
      const len = 43 + ((i * 7) % 3) * (1 - s);
      const x1 = px0 + Math.sin(a) * len, y1 = py0 - Math.cos(a) * len;
      const c = ramps[i % 4];
      part(() => seg(px0, py0, x1, y1, 3, (x, y) => {
        const cross = (x - px0) * Math.cos(a) + (y - py0) * Math.sin(a);
        return cross < -0.6 ? c[0] : cross < 0.8 ? c[1] : c[2];
      }));
      px(x1, y1, "#ffffff");
    }
    const spread = open(-1);
    const bw = 10 + spread * 3;
    part(() => seg(34 - bw, 41 + spread, 34 + bw, 41 + spread, 3.4, (x, y) => (y < 41 + spread ? "#ffffff" : "#c8c2d8")));
    part(() => rr(7, 52, 55, 11, 2, (x, y) => (y < 54 ? "#ffe0a8" : x > 58 || y > 60 ? "#b07038" : (x + y * 3) % 17 < 2 ? "#d8975a" : "#eab474")));
    part(() => rr(23, 54, 23, 7, 2, "#fff4dc"));
    for (let k = 0; k < 4; k++) rect(26 + k * 5, 56, 3, 3, ramps[k][1]);
    if (f > 30 && f < 44) {
      spark(9, 14, f % 4 < 2 ? 2 : 1, "#ffc41e");
      spark(59, 14, f % 4 < 2 ? 1 : 2, "#ffc41e");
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
return abacus_counting_sticks_16bit;
},
function(){
const label_writer_16bit = (() => {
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
    const tape = (x, y) => {
      const u = x - 29;
      if (u < 2) return "#fff38a";
      if (u > 8) return "#c88a0c";
      return "#ffcc24";
    };
    const jit = f < 32 && f % 4 < 2 ? 0 : 1;
    if (f < 34) {
      const len = Math.min(20, 3 + Math.floor(f / 2) * 1.2);
      part(() => rect(29, 25 - Math.round(len), 11, Math.round(len) + 2, tape));
      const top = 25 - Math.round(len);
      for (let y = 22 + 0; y > top + 2; y -= 5) {
        rect(32, y - 1, 2, 2, "#3a2a48"); rect(36, y - 1, 2, 2, "#e83440");
      }
    } else {
      part(() => rect(29, 22, 11, 4, tape));
      const k = f - 34, a = k * 0.09, cx = 34 + k * 1.3, cy = 15 + k * k * 0.22;
      if (cy < 52) {
        part(() => turn(cx, cy, a, 14, (x, y) => (Math.abs(x) <= 5 && Math.abs(y) <= 9 ? (Math.abs(x) <= 1 && (Math.round(y) + 20) % 5 < 2 ? "#3a2a48" : x < -3 ? "#fff38a" : x > 3 ? "#c88a0c" : "#ffcc24") : null)));
      }
    }
    part(() => rr(13, 25, 43, 38, 9, (x, y) => (x < 17 || y < 28 ? "#ffffff" : x > 51 || y > 58 ? "#b4aecc" : "#ebe8f6")));
    part(() => rr(25, 24, 19, 4, 1, "#54586e"));
    rect(28, 25, 13, 1, "#14141e");
    if (f >= 32 && f < 36) spark(27, 22, 2, "#8fd8ff");
    part(() => rr(18, 30, 33, 12, 2, "#54607e"));
    rect(20, 32, 29, 8, "#b8ecc0");
    rect(20, 32, 29, 1, "#86c8a0");
    const n = 1 + Math.floor((f % 34) / 5);
    for (let i = 0; i < n; i++) {
      const gx = 22 + i * 4;
      const pat = [[0, 0], [1, 0], [2, 1], [0, 2], [1, 2], [i % 3, 3], [2 - (i % 2), 3]];
      for (const q of pat) px(gx + q[0], 34 + q[1], "#2c5448");
    }
    if (f % 8 < 4) rect(22 + n * 4, 37, 3, 1, "#2c5448");
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6; i++) {
        const x = 18 + i * 6 - (i === 5 ? 0 : 0), y = 45 + j * 5;
        const hit = f < 32 && (j * 6 + i) === (Math.floor(f / 3) * 7) % 18;
        const c = i === 5 ? ["#ff8a74", "#e83440"] : j === 2 && i === 0 ? ["#96ee80", "#34b048"] : ["#c4ccea", "#8890b8"];
        part(() => rect(x, y + (hit ? 1 : 0), 4, 3, (a, b) => (b === y + (hit ? 1 : 0) ? c[0] : c[1])), "#5a5478");
      }
    }
    part(() => rr(56, 33, 4, 12, 1, "#2e82e0"));
    seg(14 + jit, 62, 17 + jit, 62, 1, "#b4aecc");
    if (f < 32) {
      seg(22 - jit, 18, 25 - jit, 20, 1, "#8fa4d8");
      seg(46 + jit, 18, 43 + jit, 20, 1, "#8fa4d8");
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
return label_writer_16bit;
},
function(){
const sho_mouth_organ_16bit = (() => {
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
  function cyl(x0, w, r) {
    return (x) => tone(r, 1 - Math.abs((x - x0) / (w - 1) - 0.32) * 1.45);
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
    const hs = [18, 26, 34, 28, 20, 14, 22, 31, 38, 30, 21];
    const lit = Math.floor(f / 4) % 12;
    hs.forEach((h, i) => {
      const x = 17 + i * 3.3, top = Math.round(49 - h), on = lit === i;
      part(() => rect(Math.round(x), top, 3, h, (xx, y) => {
        const u = xx - Math.round(x);
        if (y === top) return "#5a3418";
        if (on) return u === 0 ? "#ffffff" : u === 1 ? "#fff6a0" : "#ffd23c";
        if ((y + i * 5) % 13 === 0) return "#8a5a24";
        return u === 0 ? "#f4d488" : u === 1 ? "#d8a850" : "#a47430";
      }), "#3c2014");
      if (on) spark(Math.round(x) + 1, top - 3, 2, "#ffd23c");
    });
    part(() => rect(15, 36, 39, 4, (x, y) => (y === 36 ? "#f4f6ff" : y === 39 ? "#7880a0" : "#bcc2da")));
    for (let i = 0; i < 6; i++) px(18 + i * 7, 37, "#7880a0");
    part(() => poly([[50, 51], [59, 49], [61, 56], [52, 58]], (x, y) => (y < 52 ? "#6c5888" : "#352440")));
    part(() => rect(59, 49, 4, 8, cyl(59, 4, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"])));
    part(() => ell(34, 52.5, 20, 9.5, ["#14101c", "#2a2038", "#46345a", "#7c6890", "#c8b8da"]));
    part(() => ell(34, 46, 19, 4.5, (x, y) => (y < 45 ? "#fff09a" : y < 48 ? "#ffcb3d" : "#cf8d1e")));
    part(() => ell(34, 45.5, 16, 2.6, "#241a30"));
    hs.forEach((h, i) => {
      const x = Math.round(17 + i * 3.3);
      rect(x, 42, 3, 4, (xx) => (lit === i ? "#ffd23c" : xx === x ? "#e8c070" : "#b4843c"));
    });
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.5;
      spark(34 - Math.round(Math.cos(a) * 12), 55 + Math.round(Math.sin(a) * 3), i === 2 ? 1 : 0, "#ffcb3d", "#fff09a");
    }
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const cy = 24 - p * 16, rx = 6 + p * 20, ry = 2 + p * 3;
      for (let q = 0; q < 40; q++) {
        if (p > 0.6 && q % 2) continue;
        const a = q / 40 * TAU;
        const x = Math.round(34 + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
        if (y > 2 && g[y * S + x] === undefined) px(x, y, p < 0.4 ? "#4ab8e8" : "#8fd8ff");
        else if (y > 2 && !g[y * S + x]) px(x, y, p < 0.4 ? "#4ab8e8" : "#8fd8ff");
      }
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
return sho_mouth_organ_16bit;
}
]);
