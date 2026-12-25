window.pixelBatch("4081-16bit",[
function(){
const water_ring_game_16bit = (() => {
  // ウォーターリングゲーム
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#1c5f8f", g: "#2f8fc4", h: "#59bfe4", i: "#9be2f4", j: "#cdf4fb", q: "#3aa655", r: "#8fe06a", s: "#8b4fc0", t: "#c794ee" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const t = f / N;
      // 本体
      part(() => {
        const round = (x, y) => {
          const cx = Math.max(19, Math.min(53, x)), cy = Math.max(11, Math.min(60, y));
          return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 36;
        };
        rect(13, 5, 47, 62, (x, y) => !round(x, y) ? null : x < 16 || y < 8 ? "i" : x > 56 || y > 63 ? "f" : y > 49 ? "g" : "h");
      });
      // 水の窓
      part(() => {
        rect(17, 9, 39, 40, (x, y) => y < 12 ? "w" : y < 26 ? "j" : y < 41 ? "i" : "h");
      }, "f");
      // 棒
      part(() => {
        for (const x of [28, 44]) {
          cyl(x - 1, 24, 3, 22, "noop");
          ell(x, 24, 1.5, 1.5, "p");
          rect(x - 4, 45, 9, 3, (lx) => lx < x ? "o" : "n");
        }
      }, "g");
      // 漂う輪
      const lift = t < 0.08 ? 0 : t < 0.36 ? Math.sin((t - 0.08) / 0.28 * Math.PI / 2) : 0.5 + 0.5 * Math.cos((t - 0.36) / 0.64 * Math.PI);
      const rings = [["c", "e", 23, 43, 26, 0], ["o", "p", 34, 45, 32, 1.7], ["q", "r", 49, 43, 24, 3.1], ["s", "t", 39, 33, 17, 4.4], ["b", "d", 28, 29, 13, 5.5]];
      for (const [c1, c2, x0, y0, h, ph0] of rings) {
        const x = x0 + 3 * Math.sin(t * Math.PI * 4 + ph0) * (0.3 + lift);
        const y = y0 - h * lift;
        const squash = 2.2 + 1.2 * Math.abs(Math.sin(t * Math.PI * 4 + ph0));
        part(() => rect(Math.round(x) - 6, Math.round(y) - 5, 13, 11, (lx, ly) => {
          const nx = lx - x, ny = ly - y;
          const o = nx * nx / 30 + ny * ny / (squash * squash + 2);
          const i = nx * nx / 6.5 + ny * ny / Math.max(1, (squash - 1.6) * (squash - 1.6));
          if (o > 1 || i < 1) return null;
          return ny < 0 ? c2 : c1;
        }));
      }
      // 泡
      if (t > 0.04 && t < 0.6) {
        const u = (t - 0.04) / 0.56;
        for (let k = 0; k < 11; k++) {
          const x = 36 + ((k * 7) % 13 - 6) * (0.5 + u * 2) + Math.sin(k + f * 0.5);
          const y = 46 - u * (20 + (k * 5) % 17);
          fx(x, y, "w");
          if (k % 3 === 0) { fx(x + 1, y, "w"); fx(x, y + 1, "h"); fx(x + 1, y + 1, "w"); }
        }
      }
      // ガラスの反射
      for (let k = 0; k < 14; k++) fx(20 + Math.floor(k / 3), 28 - k, "w");
      for (let k = 0; k < 6; k++) fx(23 + Math.floor(k / 3), 20 - k, "w");
      // ボタン
      const down = t > 0.02 && t < 0.18 ? 2 : 0;
      part(() => ell(36, 58, 8.5, 6, "f"));
      part(() => {
        ell(36, 56 + down, 6.5, 4.5, "abcde");
        px(33, 54 + down, "w"); px(34, 54 + down, "w");
      });
      part(() => {
        ell(22, 57, 2.5, 2.5, "mnop");
        ell(50, 57, 2.5, 2.5, "mnop");
      });
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_ring_game_16bit;
},
function(){
const senbon_torii_path_16bit = (() => {
  // 千本鳥居の小道
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#10291f", g: "#1d4a30", h: "#2f6e3c", i: "#52984a", j: "#8cc25e", q: "#4b4f60", r: "#6e7386", s: "#9599a8", t: "#c2c4cc", x: "#ff7a2e", y: "#c23a12", z: "#ffa352" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      const inPanel = (x, y) => {
        const cx = Math.max(10, Math.min(61, x)), cy = Math.max(10, Math.min(61, y));
        return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 26;
      };
      CL = inPanel;
      // 森
      rect(5, 5, 62, 62, (x, y) => (x * 7 + y * 3) % 17 < 3 ? "g" : "f");
      const leaves = [[9, 12], [16, 8], [8, 24], [17, 20], [62, 13], [55, 8], [63, 26], [54, 20], [10, 37], [61, 39], [20, 30], [51, 30], [9, 50], [63, 52], [27, 9], [45, 8], [36, 7], [22, 39], [50, 39]];
      leaves.forEach(([x, y], k) => ell(x, y, 7, 6, k % 3 ? "fgghi" : "fghij"));
      // 奥の明かり
      const glow = 0.5 + 0.5 * Math.sin(ph * 2);
      ell(36, 32, 8 + glow * 2, 9 + glow * 2, "i");
      ell(36, 32, 5 + glow, 7 + glow, "j");
      ell(36, 33, 3 + glow, 5, "p");
      // 石畳
      poly([[33, 36], [39, 36], [61, 67], [11, 67]], (x, y) => {
        const d = y - 34, row = Math.floor(Math.sqrt(d) * 2.6);
        const prev = Math.floor(Math.sqrt(d - 1) * 2.6);
        if (row !== prev && y > 37) return "q";
        const w = Math.max(3, d * 0.34);
        if (Math.abs(((x - 36 + (row % 2) * w / 2 + 200) % w)) < 1) return "q";
        return row % 3 === 0 ? "t" : x > 44 ? "r" : "s";
      });
      // 鳥居（奥から手前へ）
      for (const s of [0.2, 0.3, 0.44, 0.64, 0.95]) {
        const hw = 25 * s, top = 33 - 26 * s, bot = 35 + 29 * s;
        const th = Math.max(1, Math.round(4.6 * s));
        const l = Math.round(36 - hw * 0.82), r = Math.round(36 + hw * 0.82);
        const y0 = Math.round(top), yb = Math.round(bot);
        const far = s < 0.4;
        part(() => {
          for (const x of [l, r - th + 1]) {
            rect(x, y0 + th, th, yb - y0 - th, (lx) => lx === x && th > 2 ? "z" : lx === x + th - 1 && th > 1 ? "y" : far ? "x" : "d");
            rect(x - (s > 0.4 ? 1 : 0), yb - th, th + (s > 0.4 ? 2 : 0), th, "K");
          }
          rect(l - 1, y0 + th + Math.round(5 * s), r - l + 3, Math.max(1, th - 1), (lx, ly) => ly < y0 + th + 5 * s + 1 ? "x" : "c");
          const w = Math.round(hw);
          rect(36 - w, y0, w * 2 + 1, th, (lx, ly) => ly === y0 && th > 2 ? "z" : far ? "x" : "d");
          rect(36 - w - 1, y0 - Math.max(1, th - 2), w * 2 + 3, Math.max(1, th - 2), "K");
          rect(36 - w - 1, y0 - Math.max(1, th - 2) - 1, 3, 1, "K");
          rect(36 + w - 1, y0 - Math.max(1, th - 2) - 1, 3, 1, "K");
          if (s > 0.4) rect(35, y0 + th, 3, Math.round(5 * s), "c");
        }, s < 0.25 ? "" : "K");
      }
      // 木漏れ日の粒
      for (let k = 0; k < 14; k++) {
        const u = (f / N + k * 0.137) % 1;
        const x = 12 + (k * 23) % 49 + Math.sin(ph + k) * 2;
        const y = 12 + (k * 13) % 34 + u * 14;
        const on = Math.sin(u * Math.PI);
        if (on > 0.75) spark(Math.round(x), Math.round(y), 1, "o", "w");
        else if (on > 0.3) fx(x, y, "p");
      }
      CL = null;
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return senbon_torii_path_16bit;
},
function(){
const sky_lantern_night_16bit = (() => {
  // 天灯の夜空
  const S = 72, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#141a40", g: "#1f2a5c", h: "#2f3f7c", i: "#48589a", j: "#0d1028", q: "#7d2f1a", r: "#d8561c", s: "#ff8f26", t: "#ffc24a", u: "#ffe58a", y: "#8fa0d8" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const T = f / N;
      CL = (x, y) => {
        const cx = Math.max(10, Math.min(61, x)), cy = Math.max(10, Math.min(61, y));
        return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 26;
      };
      rect(5, 5, 62, 62, (x, y) => {
        const d = y + ((x + y) % 2) * 3;
        return d < 24 ? "f" : d < 42 ? "g" : d < 56 ? "h" : "i";
      });
      for (let k = 0; k < 22; k++) {
        const x = 8 + (k * 37) % 56, y = 8 + (k * 17) % 40;
        const on = Math.sin(T * Math.PI * 4 + k * 1.7);
        px(x, y, on > 0.5 ? "w" : on > -0.3 ? "y" : "i");
      }
      const lantern = (cx, cy, w, h, lit) => {
        part(() => {
          const half = w / 2;
          shapeLantern(cx, cy, half, h, lit);
        }, "q");
      };
      function shapeLantern(cx, cy, half, h, lit) {
        const top = cy - Math.floor(h / 2);
        for (let j = 0; j < h; j++) {
          const v = j / (h - 1);
          let w = half * (v < 0.3 ? 0.65 + v * 1.17 : 1 - (v - 0.3) * 0.55);
          w = Math.max(1, Math.round(w));
          for (let x = -w; x <= w; x++) {
            const e = Math.abs(x) / w;
            let c = v > 0.7 && e < 0.55 ? "u" : e < 0.35 ? (lit ? "u" : "t") : e < 0.75 ? (v > 0.45 ? "t" : "s") : "r";
            if (v < 0.2 && e > 0.3) c = "r";
            px(cx + x, top + j, c);
          }
        }
        for (let x = -Math.round(half * 0.55); x <= Math.round(half * 0.55); x++) px(cx + x, top + h, "q");
        px(cx, top + h - 1, "w");
        if (half > 4) { px(cx, top + h - 2, "p"); px(cx - 1, top + h - 1, "p"); px(cx + 1, top + h - 1, "p"); }
      }
      // 遠くの小さな灯籠
      [[13, 0.1], [27, 0.55], [46, 0.8], [58, 0.35], [36, 0.28], [20, 0.83]].forEach(([x, o], k) => {
        const u = (T + o) % 1;
        const y = Math.round(70 - u * 70);
        lantern(x + Math.round(Math.sin(T * Math.PI * 4 + k)), y, 4, 5, false);
      });
      // 大きな灯籠
      [[22, 0.62, 13, 16], [50, 0.2, 15, 18], [38, 0.95, 9, 11], [57, 0.68, 8, 10], [13, 0.3, 9, 11]].forEach(([x, o, w, h], k) => {
        const u = (T + o) % 1;
        const y = Math.round(78 - u * 88);
        const sx = x + Math.round(1.6 * Math.sin(T * Math.PI * 4 + k * 2));
        lantern(sx, y, w, h, Math.sin(T * Math.PI * 12 + k * 2) > 0);
      });
      // 山の影
      part(() => {
        poly([[4, 67], [4, 57], [15, 48], [23, 56], [36, 51], [49, 61], [58, 53], [68, 60], [68, 67]], (x, y) => y > 61 ? "j" : "f");
      }, "i");
      for (const [x, y] of [[14, 62], [18, 63], [44, 64], [47, 63], [59, 62]]) fx(x, y, (x + Math.floor(f / 6)) % 3 ? "s" : "t");
      CL = null;
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sky_lantern_night_16bit;
},
function(){
const firefly_stream_16bit = (() => {
  // 蛍舞う夜の小川
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#0e1730", g: "#182850", h: "#24407a", i: "#3a62a4", j: "#7fa6dc", k: "#102a26", l: "#1c4a34", q: "#2f6b3c", r: "#59924a", s: "#3c4258", t: "#626a84", u: "#98a0b8", y: "#d8ff5a", z: "#8ccc30" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const T = f / N, ph = T * Math.PI * 2;
      CL = (x, y) => {
        const cx = Math.max(10, Math.min(61, x)), cy = Math.max(10, Math.min(61, y));
        return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 26;
      };
      rect(5, 5, 62, 62, (x, y) => y < 17 ? "f" : y < 25 + (x + y) % 2 ? "g" : "h");
      for (let k = 0; k < 9; k++) px(9 + (k * 29) % 53, 7 + (k * 11) % 15, Math.sin(ph * 2 + k) > 0 ? "j" : "i");
      ell(53, 15, 6, 6, "Vvvw");
      px(51, 14, "V"); px(54, 17, "V"); px(55, 13, "V");
      // 遠くの木立
      [[8, 25, 9], [18, 28, 7], [27, 30, 6], [46, 30, 6], [56, 28, 8], [66, 25, 8]].forEach(([x, y, r]) => ell(x, y, r, r, "kkkl"));
      // 草の岸
      rect(5, 31, 62, 36, (x, y) => {
        const n = (x * 5 + y * 11) % 19;
        return n < 2 ? "q" : y > 50 ? (n < 4 ? "l" : "k") : "l";
      });
      // 小川
      const mid = (y) => 36 + 9 * Math.sin((y - 31) * 0.13 + 0.3) - 3;
      const wid = (y) => 3 + (y - 31) * 0.55;
      rect(5, 31, 62, 36, (x, y) => {
        const d = x - mid(y), w = wid(y);
        if (Math.abs(d) > w) return null;
        if (Math.abs(d) > w - 1.5) return "f";
        const wave = (y * 3 - f / 2 + Math.floor((x + 3 * Math.sin(y * 0.7)) / 4) * 5 + 480) % 12;
        if (wave < 1 && (x + y * 7) % 9 < 5) return "j";
        if (wave < 2) return "i";
        return Math.abs(d) < w * 0.5 ? "h" : "g";
      });
      // 月の映り込み
      for (let y = 34; y < 62; y += 3) {
        const x = Math.round(mid(y) + 3 + Math.sin(ph * 2 + y));
        for (let k = 0; k < 4 - (y % 2); k++) px(x + k, y, y % 2 ? "V" : "v");
      }
      // 石と白い水
      for (const [x, y, rx, ry] of [[30, 46, 6, 4], [43, 55, 5, 3.5], [24, 60, 7, 4.5]]) {
        part(() => { ell(x, y, rx, ry, "sstu"); px(x - 2, y - 2, "u"); }, "f");
        for (let k = -rx; k <= rx; k++) {
          if ((k + Math.floor(f / 3) + 60) % 4 < 2) fx(x + k, y + ry + (Math.abs(k) > rx - 2 ? -1 : 0), "j");
          if ((k + Math.floor(f / 3) + 60) % 5 === 0) fx(x + k, y + ry + 1, "w");
        }
      }
      // 草むら
      const tuft = (x, y, h) => {
        for (let k = -3; k <= 3; k++) {
          const sway = Math.sin(ph + x + k) * 1.2;
          line(x + k, y, x + k * 1.8 + sway, y - h + Math.abs(k) * 1.5, k % 2 ? "r" : "q");
        }
      };
      tuft(12, 44, 9); tuft(58, 41, 8); tuft(10, 63, 13); tuft(62, 62, 14); tuft(54, 66, 9);
      // 蛍
      [[15, 33], [24, 22], [47, 27], [58, 46], [35, 39], [13, 52], [50, 58], [39, 18], [60, 31]].forEach(([x0, y0], k) => {
        const x = Math.round(x0 + 3.5 * Math.sin(ph + k * 2.1));
        const y = Math.round(y0 + 3 * Math.sin(ph * 2 + k * 1.3));
        const on = Math.sin(ph * 2 + k * 2.4);
        if (on > 0.3) {
          fx(x, y, "w"); fx(x + 1, y, "y"); fx(x, y + 1, "y"); fx(x + 1, y + 1, "y");
          fx(x - 1, y, "z"); fx(x - 1, y + 1, "z"); fx(x + 2, y, "z"); fx(x + 2, y + 1, "z");
          fx(x, y - 1, "z"); fx(x + 1, y - 1, "z"); fx(x, y + 2, "z"); fx(x + 1, y + 2, "z");
          if (on > 0.8) { fx(x - 3, y, "q"); fx(x + 4, y + 1, "q"); fx(x, y - 3, "q"); fx(x + 1, y + 4, "q"); }
          if (y > 33 && Math.abs(x - mid(y + 6)) < wid(y + 6) - 2) { fx(x, y + 6, "z"); fx(x + 1, y + 6, "z"); fx(x, y + 8, "r"); }
        } else if (on > -0.5) { fx(x, y, "z"); fx(x + 1, y, "z"); }
        else fx(x, y, "q");
      });
      CL = null;
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firefly_stream_16bit;
},
function(){
const cloud_platform_16bit = (() => {
  // 雲の足場
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#5b83b4", g: "#86b4dc", h: "#b3daf2", i: "#dcf1fc" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      const bob = Math.round(2.4 * Math.sin(ph));
      xf(0, 0, 0, 0, bob);
      const puff = (x, y, rx, ry) => ell(x, y, rx, ry, "fghiww");
      // 下のふくらみ
      part(() => puff(21, 45, 11, 10), "g");
      part(() => puff(51, 44, 12, 10), "g");
      part(() => puff(36, 48, 14, 12), "g");
      part(() => puff(13, 37, 8.5, 8), "g");
      part(() => puff(59, 36, 8, 8), "g");
      part(() => puff(27, 40, 10, 8), "h");
      part(() => puff(46, 39, 11, 8), "h");
      // 平らな上面
      part(() => {
        ell(36, 30, 29, 8.5, "h");
        ell(36, 29, 28, 7, "i");
        ell(34, 28, 25, 5.5, "w");
        for (const [x, y] of [[18, 28], [30, 25], [44, 30], [52, 26], [26, 31]]) rect(x, y, 5, 1, "i");
      }, "g");
      xf();
      // ちぎれて戻る小雲
      const out = 0.5 - 0.5 * Math.cos(ph);
      const small = (x, y, s) => {
        part(() => {
          ell(x - s * 0.8, y + 1, s, s * 0.8, "ghiw");
          ell(x + s * 0.9, y + 1, s * 0.9, s * 0.7, "ghiw");
          ell(x, y - 1, s * 1.1, s, "ghiww");
        });
      };
      small(Math.round(17 - out * 6), Math.round(55 + out * 5 + Math.sin(ph * 2)), 3.4);
      small(Math.round(55 + out * 5), Math.round(54 + out * 3 - Math.sin(ph * 2)), 4);
      small(Math.round(54 + out * 4), Math.round(17 - out * 4), 2.8);
      // きらめき
      if (f % 24 < 12) spark(17, 17 + bob, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "o", "p");
      else spark(36, 66 - 3, f % 24 < 16 || f % 24 > 20 ? 1 : 2, "h", "w");
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloud_platform_16bit;
},
function(){
const stepping_stones_16bit = (() => {
  // 飛び石の小川
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#1a4f86", g: "#2674b4", h: "#3d9cd8", i: "#7cc8ee", q: "#4a4e62", r: "#70758a", s: "#9a9fb0", t: "#c3c7d2", u: "#e2e5ea", x: "#2f6b32", y: "#56a03c", z: "#9ad252" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const T = f / N, ph = T * Math.PI * 2;
      // 岸と水
      part(() => ell(36, 38, 30, 27, "x"));
      part(() => ell(36, 37, 29, 25, "y"), "x");
      part(() => {
        ell(36, 38, 25.5, 22, "f");
        ell(36, 39, 24.5, 20, "g");
        ell(34, 40, 20, 15, "h");
      }, "f");
      // 流れ
      for (let k = 0; k < 16; k++) {
        const u = (T + k * 0.29) % 1;
        const y = 21 + (k * 11) % 35;
        const x = 12 + u * 46;
        const nx = (x + 2 - 36) / 24, ny = (y - 38) / 19;
        if (nx * nx + ny * ny < 0.95) {
          const yy = y + Math.round(Math.sin(u * 9 + k));
          for (let j = 0; j < 4; j++) fx(x + j, yy - (j > 1 ? 1 : 0), j === 1 || j === 2 ? "w" : "i");
        }
      }
      const stones = [[20, 51, 9, 6], [32, 41, 8.5, 5.5], [43, 33, 8, 5], [52, 24, 7.5, 4.8]];
      stones.forEach(([x, y, rx, ry], k) => {
        // 波紋
        const u = (T * 2 + k * 0.27) % 1;
        const gr = 1.2 + u * 3.4;
        for (let a = 0; a < 6.28; a += 0.09) {
          if (u > 0.5 && Math.floor(a * 6) % 2) continue;
          fx(x + Math.cos(a) * (rx + gr), y + 2 + Math.sin(a) * (ry + gr * 0.6), u < 0.45 ? "w" : "i");
        }
      });
      stones.forEach(([x, y, rx, ry], k) => {
        part(() => {
          ell(x, y + 3, rx, ry, "q");
          ell(x, y, rx, ry, "rsttu");
        });
        px(x - 3, y - 2, "u"); px(x - 2, y - 2, "u"); px(x + 2, y + 1, "r"); px(x + 3, y, "r");
        if (k % 2 === 0) { ell(x + rx * 0.45, y + ry * 0.35, 3.2, 2, "xyz"); px(x + rx * 0.45 - 3, y + ry * 0.35, "y"); }
      });
      // 草と苔と花
      const tuft = (x, y) => {
        part(() => {
          for (let k = -2; k <= 2; k++) {
            seg(x + k, y, x + k * 2.6 + Math.sin(ph + x) * 1.2, y - 9 + Math.abs(k) * 2.5, 1.2, 0.5, k < 1 ? "z" : "y");
          }
          ell(x, y, 4.5, 2.5, "xyz");
        });
      };
      tuft(14, 27); tuft(22, 19); tuft(58, 50); tuft(49, 58); tuft(11, 41);
      for (const [x, y] of [[16, 22], [55, 55], [44, 61]]) {
        part(() => { rect(x - 1, y, 3, 1, "w"); rect(x, y - 1, 1, 3, "w"); px(x, y, "o"); });
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stepping_stones_16bit;
},
function(){
const tea_field_rows_16bit = (() => {
  // 茶畑の畝
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#14391f", g: "#215a2b", h: "#338034", i: "#55a93a", j: "#86cc48", k: "#c4ec6c", q: "#5c3820", r: "#85562c", s: "#ad7a40", t: "#d0a060" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const T = f / N;
      // 土地の断面と斜面
      part(() => {
        poly([[5, 24], [36, 13], [67, 24], [67, 54], [36, 66], [5, 54]], "r");
        poly([[5, 50], [36, 61], [36, 66], [5, 54]], "r");
        poly([[36, 61], [67, 50], [67, 54], [36, 66]], "q");
      });
      part(() => {
        poly([[5, 22], [36, 11], [67, 22], [67, 49], [36, 61], [5, 49]], (x, y) => (x * 3 + y * 5) % 13 === 0 ? "t" : "s");
      });
      // 畝
      const wave = T * 90 - 15;
      for (let row = 0; row < 5; row++) {
        const base = 19 + row * 8.6;
        const x0 = row === 0 ? 17 : 10, x1 = row === 0 ? 55 : 62;
        const yAt = (x) => base + 2.2 * Math.sin((x - 8) / 56 * Math.PI) * -1 + (x - 36) * 0.06;
        part(() => {
          for (let x = x0; x <= x1; x += 4) {
            const y = yAt(x);
            ell(x, y, 5, 4.4, "ffgghh");
          }
          for (let x = x0 - 4; x <= x1 + 4; x++) {
            const y = Math.round(yAt(x));
            for (let dy = -4; dy <= 2; dy++) {
              const edge = x < x0 - 2 || x > x1 + 2;
              if (edge && (dy < -2 || dy > 0)) continue;
              const n = (x * 7 + (dy + 9) * 13 + row * 5) % 11;
              let lvl = dy < -2 ? 3 : dy < 0 ? 2 : dy < 2 ? 1 : 0;
              if (n < 2) lvl += 1; else if (n > 8) lvl -= 1;
              const d = Math.abs(x + row * 7 - wave);
              if (d < 7 && dy < 2) lvl += d < 3.5 ? 2 : 1;
              if ((x + row * 2) % 6 === 0 && dy > -3) lvl -= 1;
              px(x, y + dy, "fghijk"[Math.max(0, Math.min(5, lvl))]);
            }
          }
        }, "f");
      }
      // 風の葉と光
      for (let k = 0; k < 4; k++) {
        const u = (T + k * 0.25) % 1;
        const x = 9 + u * 52, y = 9 + k * 3 + Math.sin(u * 12 + k) * 2;
        fx(x, y, "k"); fx(x + 1, y, "j"); fx(x + 1, y - 1, "j"); fx(x + 2, y - 1, "h");
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_field_rows_16bit;
},
function(){
const tanzaku_paper_16bit = (() => {
  // 短冊と色紙
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#b8486e", g: "#e66f98", h: "#ff9dbd", i: "#ffd0de", q: "#2f78a8", r: "#54aed6", s: "#8fd6ee", t: "#cdf0fa", x: "#3f8a46" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      // 色紙
      xf(-0.07, 25, 41, 0, 0);
      part(() => {
        rect(8, 23, 35, 38, (x, y) => (x - 8 + y - 23) % 7 < 3 ? "o" : "n");
        rect(8, 23, 35, 1, "p");
        rect(8, 23, 1, 38, "p");
        rect(42, 23, 1, 38, "m");
        rect(8, 60, 35, 1, "m");
      });
      part(() => {
        rect(11, 26, 29, 32, (x, y) => (x * 5 + y * 9) % 23 === 0 ? "V" : "v");
        // もみじと流水の絵
        const leaf = (cx, cy, r, c1, c2) => {
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
            seg(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.7, 0.4, k < 2 ? c2 : c1);
          }
          px(cx, cy, "o");
        };
        leaf(29, 36, 7.5, "d", "b");
        leaf(19, 43, 5.5, "e", "c");
        line(20, 30, 27, 33, "m");
        for (let x = 11; x < 40; x++) {
          px(x, 50 + Math.round(2 * Math.sin(x * 0.4)), "r");
          px(x, 54 + Math.round(2 * Math.sin(x * 0.4 + 1.5)), "s");
        }
      }, "m");
      // 金縁の光
      const g0 = (f % 48) * 2 - 10;
      rect(8, 23, 35, 38, (x, y) => {
        const d = x - 8 + y - 23 - g0;
        const border = x < 11 || x > 39 || y < 26 || y > 57;
        return border && d >= 0 && d < 5 ? (d === 2 ? "w" : "p") : null;
      });
      xf();
      // 短冊
      const slip = (ax, len, ang, turn, c, dark) => {
        xf(ang, ax, 8, 0, 0);
        line(ax, 8, ax, 16, "n");
        const w = Math.max(2, Math.abs(Math.cos(turn)) * 6);
        const back = Math.cos(turn) < 0;
        part(() => {
          rect(Math.round(ax - w), 16, Math.round(w) * 2 + 1, len, (x, y) => {
            if (back) return x < ax ? dark[1] : dark[0];
            if (x < ax - w * 0.5) return c[3];
            if (x > ax + w * 0.55) return c[1];
            return c[2];
          });
          if (!back && w > 3) {
            for (let j = 0; j < 4; j++) {
              const y = 24 + j * 8, x = ax + (j % 2 ? 1.5 : -1.5) * Math.cos(turn);
              px(x, y, "w"); px(x - 1, y, c[3]); px(x + 1, y, c[3]); px(x, y - 1, c[3]); px(x, y + 1, c[3]);
            }
            rect(Math.round(ax - w), 16 + len - 5, Math.round(w) * 2 + 1, 2, "o");
          }
          rect(Math.round(ax - w), 16, Math.round(w) * 2 + 1, 2, "o");
        });
        ell(ax, 17, 1.2, 1.2, "K");
        ell(ax, 8, 1.8, 1.8, "cd");
        xf();
      };
      slip(46, 39, 0.09 * Math.sin(ph), ph, "fghi", "fg");
      slip(59, 43, 0.07 * Math.sin(ph + 1.7) - 0.02, ph + 2.2, "qrst", "qr");
      if (f % 24 > 14) spark(10, 18, f % 24 > 17 && f % 24 < 21 ? 3 : 1, "o", "w");
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tanzaku_paper_16bit;
},
function(){
const date_stamp_rotary_16bit = (() => {
  // 回転日付印
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#3b3f55", g: "#636a84", h: "#939bb2", i: "#c3cadb", j: "#eef2f8", q: "#3a2c3c", r: "#5c4452", s: "#8a6c70", x: "#e8502a", y: "#a82c14" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const t = (f / N + 0.62) % 1;
      const down = t < 0.25 ? 0 : t < 0.36 ? (t - 0.25) / 0.11 : t < 0.48 ? 1 : t < 0.62 ? 1 - (t - 0.48) / 0.14 : 0;
      const marked = t >= 0.36;
      const slide = t > 0.9 ? Math.round((t - 0.9) / 0.1 * 64) : 0;
      // 紙片（印が付いた紙は左へ抜け、次の紙が右から入る）
      CL = (x, y) => x >= 6 && x <= 65;
      const paper = (dx, mark) => {
        part(() => {
          poly([[14 + dx, 52], [61 + dx, 52], [58 + dx, 65], [9 + dx, 65]], (x, y) => y > 64 ? "V" : "v");
          for (let y = 56; y < 65; y += 4) line(13 + dx, y, 21 + dx, y, "i");
          if (mark) {
            const cx = 36 + dx, cy = 59;
            shapeMark(cx, cy);
          }
        });
      };
      function shapeMark(cx, cy) {
        for (let a = 0; a < 6.29; a += 0.06) {
          px(cx + Math.cos(a) * 11, cy + Math.sin(a) * 5.5, "x");
          px(cx + Math.cos(a) * 10, cy + Math.sin(a) * 4.8, "d");
        }
        line(cx - 8, cy - 2, cx + 8, cy - 2, "x");
        line(cx - 8, cy + 2, cx + 8, cy + 2, "x");
        for (const k of [-4, -2, 1, 2, 4]) px(cx + k, cy, "c");
        px(cx - 1, cy - 4, "x"); px(cx + 1, cy + 4, "x");
      }
      paper(-slide, marked);
      if (slide) paper(64 - slide, false);
      CL = null;
      // 印本体
      const dy = Math.round(down * 14) - 2;
      xf(0, 0, 0, 0, dy);
      // 持ち手
      part(() => {
        cyl(32, 17, 9, 9, "qqrs");
        ell(36.5, 13, 10, 7, "qqrrs");
        ell(33, 9, 3, 2, "s");
        px(32, 8, "i"); px(33, 8, "h");
      });
      part(() => cyl(29, 24, 15, 4, "ghij"));
      // 金属枠
      part(() => {
        rect(20, 27, 33, 4, (x, y) => y === 27 ? "j" : y === 30 ? "g" : "i");
        cyl(20, 30, 5, 18, "ghij");
        cyl(48, 30, 5, 18, "fghi");
      });
      // 回転ゴム輪
      const turn = t > 0.62 && t < 0.86 ? Math.floor((t - 0.62) * 60) : 0;
      for (let k = 0; k < 4; k++) {
        const x = 25 + k * 6;
        part(() => {
          rect(x, 32, 5, 22 - 4, (lx, ly) => {
            const v = (ly + turn * (k === 3 ? 1 : 0) + k * 2) % 4;
            const edge = ly < 34 || ly > 47;
            if (v === 0) return "K";
            if (edge) return "q";
            return v === 1 ? "s" : lx === x ? "s" : "r";
          });
          rect(x + 1, 39, 3, 4, "v");
          px(x + 2, 40, "y"); px(x + 2, 41, "y"); px(x + 1 + (k % 3), 40, "y");
        });
      }
      part(() => {
        ell(22, 40, 3, 3, "ghij");
        ell(51, 40, 3, 3, "ghij");
        px(22, 40, "f"); px(51, 40, "f");
      });
      part(() => rect(23, 49, 27, 3, (x, y) => y === 49 ? "e" : y === 50 ? "x" : "y"));
      xf();
      // 押した瞬間の衝撃
      if (t >= 0.36 && t < 0.46) {
        for (const s of [-1, 1]) {
          const u = (t - 0.36) * 60;
          for (let k = 0; k < 3; k++) {
            fx(36 + s * (20 + u + k), 58 - k, "o");
            fx(36 + s * (19 + u + k), 52 - k * 2, "n");
          }
        }
      }
      if (t > 0.62 && t < 0.78) spark(54, 17, t < 0.66 || t > 0.74 ? 1 : 3, "o", "w");
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return date_stamp_rotary_16bit;
},
function(){
const harpsichord_16bit = (() => {
  // チェンバロ
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#0f2b28", g: "#1a4a3e", h: "#2b6e52", i: "#46946a", q: "#5a3320", r: "#8a5530", x: "#f48fb1", y: "#c94f7c", z: "#6fb356" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      // 脚
      part(() => {
        for (const x of [13, 37, 58]) {
          seg(x, 52, x, 57, 2.6, 1.6, "o");
          seg(x, 57, x, 64, 1.6, 1.2, "g");
          rect(x - 2, 64, 5, 2, "n");
        }
      });
      // 開いた蓋
      part(() => {
        poly([[9, 36], [9, 9], [18, 5], [27, 9], [31, 18], [41, 22], [52, 24], [55, 29], [55, 36]], "o");
        poly([[11, 34], [11, 11], [18, 7], [25, 10], [29, 20], [40, 24], [51, 26], [53, 30], [53, 34]], (x, y) => y < 22 ? "i" : "h");
      });
      // 蓋の花の絵
      for (const [x, y, r] of [[18, 17, 4], [27, 27, 3.4], [15, 28, 2.6]]) {
        for (let k = 0; k < 5; k++) {
          const a = k * 1.2566 - 1.57;
          ell(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.6, r * 0.6, k < 2 ? "y" : "x");
        }
        ell(x, y, 1.6, 1.6, "op");
      }
      for (const [x, y] of [[22, 22], [23, 23], [32, 29], [33, 28], [37, 30], [20, 27], [21, 28], [13, 21], [43, 29], [45, 30]]) { px(x, y, "z"); px(x + 1, y, "z"); }
      line(55, 34, 40, 22, "n");
      // 胴
      part(() => {
        poly([[6, 37], [10, 34], [55, 34], [61, 36], [65, 41], [65, 53], [6, 53]], (x, y) => y < 40 ? "g" : y > 50 ? "f" : x > 60 ? "g" : "h");
        rect(7, 37, 58, 1, "i");
        rect(6, 40, 60, 1, "o");
        rect(6, 52, 60, 1, "n");
        rect(56, 43, 7, 1, "n"); rect(56, 49, 7, 1, "n");
        rect(56, 43, 1, 7, "n"); rect(62, 43, 1, 7, "n");
        ell(59.5, 46.5, 2, 2, "op");
      });
      // 二段の鍵盤
      const press = Math.floor(f / 3) % 16;
      const order = [0, 4, 8, 2, 10, 6, 12, 14, 1, 5, 9, 3, 11, 7, 13, 15];
      const keys = (y, h, x0, n, lit) => {
        part(() => {
          rect(x0 - 2, y - 1, n * 3 + 4, h + 2, "q");
          for (let k = 0; k < n; k++) {
            const d = k === lit ? 1 : 0;
            rect(x0 + k * 3, y + d, 2, h - d, d ? "p" : "w");
            rect(x0 + k * 3 + 2, y, 1, h, "V");
            if (d) rect(x0 + k * 3, y, 2, 1, "n");
          }
          for (let k = 0; k < n - 1; k++) if (k % 7 !== 2 && k % 7 !== 6) rect(x0 + k * 3 + 2, y, 2, h - 2, "K");
        });
      };
      keys(41, 5, 12, 13, order[press] % 13);
      keys(47, 5, 9, 14, order[(press + 7) % 16] % 14);
      // 金の装飾
      for (const x of [8, 9]) { px(x, 44, "o"); px(x, 49, "o"); }
      // 立ち昇る音符
      for (let k = 0; k < 3; k++) {
        const u = (f / N + k / 3) % 1;
        const x = Math.round(39 + k * 9 + Math.sin(u * 9 + k) * 2.5);
        const y = Math.round(29 - u * 18);
        if (u > 0.92) { fx(x, y, "p"); continue; }
        part(() => {
          ell(x, y, 2.4, 1.9, "nop");
          rect(x + 2, y - 7, 1, 7, "o");
          if (k % 2) { rect(x + 3, y - 7, 2, 1, "o"); rect(x + 4, y - 6, 1, 2, "o"); }
          else { rect(x + 2, y - 7, 5, 2, "o"); ell(x + 5, y - 1, 2.2, 1.8, "nop"); rect(x + 6, y - 7, 1, 6, "o"); }
        });
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harpsichord_16bit;
}
]);
