window.pixelBatch("4091-16bit",[
function(){
const handpan_drum_16bit = (() => {
  // ハンドパン
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#2a3a3a", g: "#4a5c4e", h: "#6f7f5c", i: "#9a9a62", j: "#c8b874", k: "#efe2a0", q: "#63d8d0", r: "#b6fff0" };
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
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const cx = 36, cy = 39;
      // 下側の胴
      part(() => {
        ell(cx, cy + 7, 30, 18, "fgh");
      });
      part(() => {
        ell(cx, cy + 3, 31, 18.5, "ffg");
        ell(cx, cy, 31, 18.5, "j");
        ell(cx, cy, 29.5, 17.3, "ghhiijk");
      });
      const notes = [];
      for (let k = 0; k < 7; k++) {
        const a = Math.PI / 2 + k * Math.PI * 2 / 7;
        notes.push([cx + Math.cos(a) * 20, cy + Math.sin(a) * 11.2]);
      }
      const step = Math.floor(f / 6) % 8;
      const order = [0, 3, 5, 1, 6, 2, 4];
      const lit = step === 7 ? -1 : order[step];
      notes.forEach(([x, y], k) => {
        const on = k === lit;
        ell(x, y, 6.2, 4.4, on ? "o" : "k");
        ell(x, y + 0.4, 5.4, 3.6, on ? "p" : "g");
        ell(x + 0.6, y + 1, 4.4, 2.8, on ? "w" : "h");
        ell(x - 0.3, y + 0.2, 2.4, 1.5, on ? "p" : "i");
      });
      // 中央の丸い山
      part(() => {
        ell(cx, cy, 8.5, 5.5, step === 7 ? "nop" : "ghij");
        ell(cx - 1, cy - 1.5, 5, 3.2, step === 7 ? "opw" : "ijk");
        px(cx - 3, cy - 3, "w");
      }, "f");
      // 同心円の響き
      const u = (f % 6) / 6;
      const [sx, sy] = lit < 0 ? [cx, cy] : notes[lit];
      for (let ring = 0; ring < 2; ring++) {
        const r = 6 + (u + ring) * 5;
        for (let a = 0; a < 6.28; a += 0.07) {
          const x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r * 0.65;
          const inside = ((x - cx) / 29) ** 2 + ((y - cy) / 17) ** 2 < 1;
          if (inside && (ring === 0 || Math.floor(a * 7) % 2)) fx(x, y, ring ? "q" : "r");
        }
      }
      // 上へ広がる音
      for (let k = 0; k < 3; k++) {
        const v = (f / 24 + k / 3) % 1;
        const rx = 8 + v * 20;
        for (let a = -2.3; a <= -0.84; a += 0.05) {
          const x = cx + Math.cos(a) * rx, y = 29 + Math.sin(a) * (6 + v * 17);
          if (y < 20 && (v < 0.65 || Math.floor(a * 14) % 2)) fx(x, y, v < 0.4 ? "r" : "q");
        }
      }
      if (lit >= 0 && u < 0.5) spark(Math.round(sx), Math.round(sy - 4), 2, "o", "w");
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
return handpan_drum_16bit;
},
function(){
const hurdy_gurdy_16bit = (() => {
  // ハーディ・ガーディ
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#5a2a10", g: "#8a4514", h: "#b9661c", i: "#e08f2c", j: "#ffbe58", q: "#3c2a30", r: "#6b4c48", s: "#8a93a8", t: "#c9d0de" };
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
      // 糸倉と渦巻き
      part(() => {
        seg(21, 43, 10, 38, 4, 2.6, "g");
        ell(10, 36, 5.5, 5.5, "ghij");
        ell(10.5, 36.5, 2.8, 2.8, "f");
        ell(11, 37, 1.3, 1.3, "j");
        for (const [x, y] of [[15, 34], [20, 36]]) {
          seg(x, y + 6, x, y, 0.9, 0.9, "q"); ell(x, y, 2.4, 2, "Vv");
          seg(x - 2, 46, x - 3, 51, 0.9, 0.9, "q"); ell(x - 3, 52, 2.4, 2, "Vv");
        }
      });
      // くびれのある胴（側板の厚み＋表板）
      const bodyShape = (dy, side) => {
        ell(28, 45 + dy, 11, 12, side);
        ell(48, 46 + dy, 15, 17, side);
        poly([[27, 34 + dy], [36, 39 + dy], [45, 30 + dy], [45, 62 + dy], [36, 53 + dy], [27, 56 + dy]], typeof side === "string" && side.length > 1 ? "i" : side);
      };
      part(() => bodyShape(3, "f"));
      part(() => bodyShape(0, "g"));
      part(() => {
        ell(28, 45, 9.5, 10.5, "hiij");
        ell(48, 46, 13.5, 15.5, "hiij");
        poly([[27, 36], [36, 41], [45, 32], [45, 60], [36, 51], [27, 54]], "i");
      }, "");
      // 響き穴
      for (const x of [31, 32]) { line(x, 50, x - 2, 52, "f"); line(x - 2, 52, x, 54, "f"); }
      for (const x of [43, 44]) { line(x, 54, x + 2, 56, "f"); line(x + 2, 56, x, 58, "f"); }
      // 緒止めと弦
      part(() => poly([[56, 42], [62, 40], [62, 51], [56, 49]], "q"));
      line(17, 43, 58, 43, "v");
      line(17, 46, 58, 47, "V");
      // 車輪カバー
      part(() => {
        const arch = [];
        for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += Math.PI / 10) arch.push([50 + Math.cos(a) * 5, 50 + Math.sin(a) * 14]);
        poly(arch, (x, y) => x < 48 ? "j" : x < 52 ? "h" : "g");
        line(45, 49, 55, 49, "o");
      });
      // 鍵の箱と、下に突き出た鍵
      const press = Math.floor(f / 4) % 6;
      const seq = [0, 2, 4, 1, 5, 3];
      part(() => {
        for (let k = 0; k < 6; k++) {
          const d = k === seq[press] ? -2 : 0;
          part(() => {
            rect(21 + k * 4, 46 + d, 2, 6, d ? "o" : "r");
            rect(20 + k * 4, 51 + d, 4, 3, d ? "p" : "v");
          });
        }
      }, "");
      part(() => {
        rect(19, 36, 26, 11, (x, y) => y < 38 ? "j" : y > 44 ? "g" : "h");
        rect(21, 40, 22, 3, "f");
        for (let k = 0; k < 6; k++) { rect(22 + k * 4, 40, 1, 2, "o"); }
        rect(19, 45, 26, 1, "o");
      });
      // 回るハンドル
      const a = ph * 2;
      const ex = 62 + Math.cos(a) * 2, ey = 45 + Math.sin(a) * 9;
      part(() => ell(59, 45, 3.5, 5, "stw"));
      part(() => {
        seg(60, 45, ex, ey, 1.6, 1.4, "t");
      });
      part(() => {
        ell(ex, ey, 2.8, 2.8, "abcde");
        px(Math.round(ex) - 1, Math.round(ey) - 1, "w");
      });
      // 漂う音符
      for (let k = 0; k < 3; k++) {
        const u = (f / N + k / 3) % 1;
        const x = Math.round(24 + k * 15 + u * 6 + Math.sin(u * 8 + k) * 2);
        const y = Math.round(27 - u * 17);
        if (u > 0.9) { fx(x, y, "p"); continue; }
        part(() => {
          ell(x, y, 2.3, 1.9, k === 1 ? "cde" : "nop");
          rect(x + 2, y - 6, 1, 7, k === 1 ? "d" : "o");
          rect(x + 3, y - 6, 2, 1, k === 1 ? "d" : "o");
          rect(x + 4, y - 5, 1, 2, k === 1 ? "d" : "o");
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
return hurdy_gurdy_16bit;
},
function(){
const instant_camera_16bit = (() => {
  // インスタントカメラ
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#3f6078", g: "#5f88a0", h: "#86b0c4", i: "#b0d2de", s: "#d5d8e4", t: "#eef0f6", q: "#1c2a48", r: "#2f4a78", u: "#6fb0e8", x: "#44b868", y: "#8a5ad0" };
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
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const t = (f / N + 0.55) % 1;
      const out = t < 0.14 ? 0 : t < 0.52 ? (t - 0.14) / 0.38 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
      // シャッターボタン
      const down = t > 0.02 && t < 0.14 ? 2 : 0;
      part(() => rect(46, 8 + down, 9, 5, (x, y) => y === 8 + down ? "e" : "c"));
      // 本体
      part(() => {
        const round = (x, y, c) => {
          const cx = Math.max(15, Math.min(57, x)), cy = Math.max(17, Math.min(43, y));
          return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 30 ? c : null;
        };
        rect(10, 12, 53, 37, (x, y) => round(x, y, y < 14 ? "w" : y < 33 ? (x > 58 ? "s" : "t") : y < 35 ? "w" : x > 58 ? "g" : y > 45 ? "g" : "h"));
      });
      // 虹色の帯
      ["d", "o", "p", "x", "u", "y"].forEach((c, k) => rect(30 + k * 2, 36, 2, 13, c));
      // 閃光窓とファインダー
      const flash = t < 0.1;
      part(() => {
        rect(14, 16, 12, 8, "g");
        rect(15, 17, 10, 6, (x, y) => flash ? "w" : (x + y) % 3 === 0 ? "w" : x < 20 ? "p" : "i");
      });
      part(() => {
        rect(47, 16, 11, 9, "q");
        rect(49, 18, 7, 5, "r");
        px(50, 19, "w"); px(51, 19, "u"); px(50, 20, "u");
      });
      ell(19, 29, 1.6, 1.6, "cd");
      // レンズ
      part(() => ell(36, 27, 13, 13, "stww"));
      part(() => ell(36, 27, 10.8, 10.8, "fgh"));
      part(() => {
        ell(36, 27, 8.2, 8.2, "q");
        ell(36.5, 27.5, 6.2, 6.2, "qqrr");
        ell(37, 28, 3.4, 3.4, "K");
        ell(32.5, 23.5, 2.2, 2.2, "w");
        px(40, 31, "u"); px(39, 32, "u");
      });
      // 排出口と写真
      part(() => rect(17, 46, 39, 3, "q"));
      const h = Math.round(out * 17);
      if (h > 0) {
        CL = (x, y) => y >= 48;
        const top = 48 + h - 17;
        part(() => {
          rect(21, top, 31, 18, (x, y) => x > 49 ? "V" : "v");
          rect(24, top + 3, 25, 11, (x, y) => y > top + 10 + Math.sin(x * 0.4) * 1.5 ? "x" : y > top + 7 && Math.abs(x - 34) < (y - top - 6) * 2 ? "r" : "u");
          ell(43, top + 6, 2.2, 2.2, "p");
        }, "");
        CL = null;
        line(20, 48, 20, 48 + h - 1, "K");
      }
      // 閃光
      if (flash) {
        const r = t < 0.05 ? 9 : 6;
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          for (let d = 3; d <= r; d++) fx(17 + Math.cos(a) * d, 16 + Math.sin(a) * d, d < 6 ? "w" : "p");
        }
        spark(18, 18, 6, "p", "w");
      } else if (t > 0.6 && t < 0.72) spark(57, 36, t < 0.63 || t > 0.69 ? 1 : 3, "p", "w");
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
return instant_camera_16bit;
},
function(){
const floppy_disk_16bit = (() => {
  // フロッピーディスク
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#14286e", g: "#2142a8", h: "#3367d6", i: "#5c95f0", j: "#9cc4ff", s: "#6b7288", t: "#a7aec2", u: "#d3d8e6", q: "#2a2438", r: "#4a3a52" };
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
      const t = f / N;
      const bob = Math.round(Math.sin(t * Math.PI * 4));
      const open = t < 0.15 ? 0 : t < 0.38 ? (t - 0.15) / 0.23 : t < 0.65 ? 1 : t < 0.88 ? 1 - (t - 0.65) / 0.23 : 0;
      const ease = open * open * (3 - 2 * open);
      xf(0, 0, 0, 0, bob);
      // 本体
      part(() => {
        poly([[10, 10], [55, 10], [63, 18], [63, 64], [10, 64]], "f");
        poly([[9, 8], [54, 8], [61, 15], [61, 62], [9, 62]], "h");
        rect(9, 8, 46, 2, "j");
        rect(9, 8, 2, 55, "i");
        rect(59, 16, 2, 47, "g");
        rect(11, 60, 50, 2, "g");
      });
      // シャッターの溝と磁気面
      part(() => rect(17, 10, 36, 19, "g"), "f");
      part(() => {
        rect(20, 12, 11, 15, "q");
        ell(31, 20, 10, 10, "q");
        rect(20, 12, 11, 15, (x, y) => (x + y) % 7 < 2 ? "r" : "q");
      });
      // 銀のシャッター
      const sx = Math.round(21 - ease * 4) + Math.round((1 - ease) * -2);
      const slide = Math.round(ease * 12);
      const x0 = 19 + 0 * sx + slide;
      part(() => {
        rect(x0, 9, 22, 19, (x, y) => y < 11 ? "w" : x > x0 + 19 ? "s" : y > 25 ? "s" : (x - y + 60) % 22 < 4 ? "u" : "t");
        rect(x0 + 13, 12, 6, 13, "q");
        rect(x0 + 14, 13, 4, 11, "h");
        line(x0 + 3, 14, x0 + 3, 23, "u");
        line(x0 + 6, 14, x0 + 6, 23, "s");
      });
      // 白いラベル
      part(() => {
        rect(16, 35, 39, 27, (x, y) => x > 52 ? "V" : "v");
        rect(16, 35, 39, 5, (x, y) => y === 35 ? "e" : "d");
        for (let y = 45; y < 60; y += 5) rect(19, y, 33, 1, "j");
      });
      for (const x of [12, 58]) { rect(x - 1, 55, 3, 4, "q"); px(x, 56, "i"); }
      poly([[55, 31], [59, 31], [57, 34]], "j");
      // 走る光沢
      const g0 = ((t * 2) % 1) * 150 - 30;
      rect(9, 8, 53, 55, (x, y) => {
        const d = x + y * 0.7 - g0;
        if (d < 0 || d > 4 || (x > 54 && y - 8 < x - 54)) return null;
        const label = x >= 16 && x < 55 && y >= 35;
        const shutter = x >= x0 && x < x0 + 22 && y < 28;
        if (label) return d < 3 ? (y < 40 ? "e" : "w") : null;
        if (shutter) return "w";
        return d > 1 && d < 3 ? "j" : d > 3 ? "i" : null;
      });
      xf();
      if (t > 0.38 && t < 0.56) spark(x0 + 3, 9 + bob, t < 0.42 || t > 0.52 ? 1 : 3, "o", "w");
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
return floppy_disk_16bit;
},
function(){
const jade_rough_16bit = (() => {
  // 翡翠の原石
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#0b4a36", g: "#127550", h: "#20a26c", i: "#52cc8c", j: "#a4ecc0", q: "#4e4a5c", r: "#76727e", s: "#9e9aa2", t: "#c6c2c4", u: "#e6e2de" };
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
      const T = f / N;
      // 岩の塊
      part(() => {
        poly([[5, 50], [9, 30], [20, 17], [33, 9], [48, 13], [62, 27], [67, 45], [60, 59], [44, 65], [22, 63], [9, 59]], "s");
        poly([[9, 30], [20, 17], [33, 9], [30, 24], [16, 36]], "u");
        poly([[33, 9], [48, 13], [40, 21], [30, 24]], "t");
        poly([[5, 50], [9, 30], [16, 36], [19, 52], [9, 59]], "t");
        poly([[9, 59], [19, 52], [34, 58], [44, 65], [22, 63]], "r");
        poly([[62, 27], [67, 45], [60, 59], [55, 46]], "r");
        poly([[44, 65], [60, 59], [55, 46], [42, 57]], "q");
        rect(5, 9, 63, 57, (x, y) => {
          const n = (x * 37 + y * 91 + x * y * 3) % 67;
          const inRock = y > 24 && y < 60 && x > 10 && x < 24;
          return inRock && n < 5 ? (n < 2 ? "u" : "r") : null;
        });
      });
      // 覗く翡翠
      const facets = [
        [[[29, 22], [42, 17], [44, 31], [33, 34]], "i"],
        [[[42, 17], [55, 27], [44, 31]], "h"],
        [[[29, 22], [33, 34], [20, 39]], "h"],
        [[[20, 39], [33, 34], [32, 50], [23, 50]], "g"],
        [[[33, 34], [44, 31], [47, 46], [32, 50]], "h"],
        [[[44, 31], [55, 27], [58, 42], [47, 46]], "g"],
        [[[32, 50], [47, 46], [42, 57], [31, 56]], "f"],
        [[[23, 50], [32, 50], [31, 56]], "f"],
        [[[47, 46], [58, 42], [53, 53], [42, 57]], "f"]
      ];
      part(() => {
        for (const [q, c] of facets) poly(q, c);
        line(29, 22, 42, 17, "j"); line(29, 22, 20, 39, "j"); line(42, 17, 55, 27, "i");
        line(29, 22, 33, 34, "j"); line(33, 34, 44, 31, "j"); line(33, 34, 32, 50, "i");
        line(44, 31, 47, 46, "i");
        poly([[33, 24], [39, 21], [40, 25], [34, 28]], "j");
        px(35, 24, "w"); px(36, 23, "w"); px(35, 25, "w");
      });
      // ゆっくり横切る光
      const g0 = T * 92 - 4;
      rect(20, 17, 39, 40, (x, y) => {
        const d = x + y * 0.55 - g0;
        if (d < 0 || d > 9) return null;
        let inside = false;
        for (const [q] of facets) {
          let hit = false;
          for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
            const [xi, yi] = q[i], [xj, yj] = q[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
          }
          if (hit) inside = true;
        }
        if (!inside) return null;
        const hi = y < 34, deep = y > 48;
        if (d > 2 && d < 6) return deep ? "i" : "j";
        return deep ? "h" : hi ? "j" : "i";
      });
      // 割れ目の影
      line(20, 39, 23, 50, "q"); line(23, 50, 31, 57, "q"); line(31, 57, 42, 58, "q");
      line(29, 21, 42, 16, "u"); line(55, 26, 59, 42, "u");
      // 欠け片
      part(() => poly([[52, 62], [56, 56], [63, 58], [64, 65], [56, 66]], (x, y) => y < 60 ? "i" : x < 58 ? "h" : "g"));
      part(() => poly([[7, 65], [10, 61], [15, 62], [16, 66]], (x, y) => y < 63 ? "u" : "s"));
      for (const [x, y, o] of [[36, 20, 0], [52, 35, 0.33], [26, 45, 0.66]]) {
        const u = (T * 2 + o) % 1;
        if (u < 0.3) spark(x, y, u < 0.08 || u > 0.22 ? 1 : 3, "j", "w");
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
return jade_rough_16bit;
},
function(){
const marble_block_16bit = (() => {
  // 大理石ブロック
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#6c7088", g: "#9296ac", h: "#b9bccb", i: "#d8dae4", j: "#eef0f5" };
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
      const T = f / N;
      const top = [[36, 8], [63, 21], [36, 36], [9, 21]];
      const left = [[9, 21], [36, 36], [36, 64], [9, 49]];
      const right = [[36, 36], [63, 21], [63, 49], [36, 64]];
      const g0 = T * 130 - 24;
      const shine = (x, y) => { const d = x + y - g0; return d >= 0 && d < 9 ? (d > 2 && d < 6 ? 2 : 1) : 0; };
      const tone = (ramp, base) => (x, y) => ramp[Math.min(ramp.length - 1, base + shine(x, y))];
      const vein = (pts, c, c2) => {
        for (let i = 1; i < pts.length; i++) {
          line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
          if (c2) line(pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], c2);
        }
      };
      part(() => {
        poly(top, tone("ijvww", 1));
        poly(left, tone("ghijv", 1));
        poly(right, tone("fghij", 1));
        vein([[19, 17], [27, 19], [32, 17], [41, 22], [46, 28]], "h", "i");
        vein([[32, 17], [38, 13], [47, 15]], "i");
        vein([[24, 26], [31, 27], [36, 31]], "i");
        vein([[10, 30], [16, 32], [19, 39], [27, 43], [29, 52], [35, 57]], "g", "h");
        vein([[19, 39], [22, 47], [20, 52]], "g");
        vein([[27, 43], [33, 42]], "h");
        vein([[38, 46], [45, 44], [48, 37], [56, 35], [62, 28]], "f", "g");
        vein([[45, 44], [49, 51], [55, 50]], "g");
        vein([[40, 57], [44, 54]], "g");
        line(9, 21, 36, 36, "w"); line(36, 36, 63, 21, "j"); line(36, 36, 36, 63, "j");
        line(36, 8, 9, 21, "w"); line(36, 8, 63, 21, "w");
      });
      // 欠けた角
      part(() => {
        poly([[56, 17], [64, 21], [64, 28], [58, 25]], "g");
        poly([[56, 17], [58, 25], [52, 22]], "h");
        poly([[9, 43], [15, 46], [13, 52], [9, 49]], "f");
      }, "f");
      // 足元の欠片
      part(() => poly([[50, 63], [54, 60], [58, 62], [56, 66], [51, 66]], (x, y) => y < 63 ? "j" : "h"));
      part(() => poly([[13, 61], [17, 59], [19, 63], [14, 63]], "h"));
      // 角のきらめき
      for (const [x, y, o] of [[36, 36, 0], [12, 21, 0.4], [50, 15, 0.68]]) {
        const u = (T - o + 1 - 0.34) % 1;
        if (u < 0.22) spark(x, y, u < 0.05 ? 2 : u < 0.15 ? 5 : 2, "p", "w");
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
return marble_block_16bit;
},
function(){
const login_bonus_calendar_16bit = (() => {
  // ログインボーナス表
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#2a3060", g: "#3f4a8a", h: "#6472b8", i: "#46c8f0", j: "#b6f0ff", q: "#1c8ab8" };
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
      // 金枠の盤
      part(() => {
        rect(6, 12, 61, 54, (x, y) => x < 8 || y < 14 ? "p" : x > 64 || y > 63 ? "m" : (x + y) % 9 < 3 ? "o" : "n");
      });
      part(() => rect(9, 15, 55, 48, "f"), "m");
      // 見出しの帯
      part(() => {
        poly([[13, 7], [59, 7], [55, 12], [59, 17], [13, 17], [17, 12]], (x, y) => y < 9 ? "e" : y > 14 ? "b" : "d");
        for (const x of [27, 36, 45]) spark5(x, 12);
      });
      function spark5(x, y) { rect(x - 2, y, 5, 1, "p"); rect(x - 1, y - 1, 3, 3, "p"); px(x, y - 2, "p"); px(x - 1, y + 2, "o"); px(x + 1, y + 2, "o"); }
      const stamped = t > 0.42;
      const hop = t > 0.42 && t < 0.66 ? Math.round(Math.sin((t - 0.42) / 0.24 * Math.PI) * 4) : 0;
      const coin = (x, y) => { ell(x, y, 4.6, 4.6, "m"); ell(x, y, 3.8, 3.8, "nop"); rect(x, y - 2, 1, 5, "m"); px(x - 2, y - 2, "w"); };
      const gem = (x, y) => {
        poly([[x - 5, y - 1], [x - 2, y - 4], [x + 2, y - 4], [x + 5, y - 1], [x, y + 5]], (lx, ly) => ly < y - 1 ? (lx < x ? "j" : "i") : lx < x ? "i" : "q");
        px(x - 2, y - 2, "w");
      };
      const box = (x, y) => {
        rect(x - 5, y - 3, 11, 8, (lx) => lx > x + 2 ? "b" : "c");
        rect(x - 5, y - 4, 11, 3, "d");
        rect(x - 5, y - 1, 11, 1, "m");
        rect(x - 1, y - 4, 3, 9, "o");
        px(x - 2, y - 5, "o"); px(x + 2, y - 5, "o");
      };
      const icons = [coin, coin, gem, box, coin, gem, coin, coin, box, gem, coin, box];
      const stampMark = (x, y) => {
        for (let a = 0; a < 6.29; a += 0.08) {
          px(x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, "d");
          px(x + Math.cos(a) * 4.8, y + Math.sin(a) * 4.8, "c");
        }
        line(x - 3, y, x - 1, y + 2, "e"); line(x - 1, y + 2, x + 3, y - 2, "e");
        line(x - 3, y + 1, x - 1, y + 3, "d"); line(x - 1, y + 3, x + 3, y - 1, "d");
      };
      const today = 6;
      const cell = (k, lift) => {
        const x = 11 + (k % 4) * 13, y = 19 + Math.floor(k / 4) * 14 - lift;
        const isToday = k === today;
        part(() => {
          const gold = isToday && stamped;
          rect(x, y, 12, 13, (lx, ly) => ly === y ? (gold ? "w" : "w") : ly > y + 10 ? (gold ? "n" : isToday ? "o" : "V") : gold ? (lx < x + 6 ? "p" : "o") : isToday ? "p" : "v");
        }, isToday ? "o" : "K");
        icons[k](x + 6, y + 6);
        if (k < today) {
          ell(x + 9, y + 10, 3.6, 3.6, "d");
          px(x + 7, y + 10, "w"); px(x + 8, y + 11, "w"); px(x + 9, y + 10, "w"); px(x + 10, y + 9, "w");
        }
        if (isToday && stamped) stampMark(x + 6, y + 6);
      };
      for (let k = 0; k < 12; k++) if (k !== today) cell(k, 0);
      cell(today, hop);
      const tx = 11 + (today % 4) * 13 + 6, ty = 19 + Math.floor(today / 4) * 14 + 6;
      // 振り下ろされる判子
      if (t > 0.14 && t < 0.42) {
        const u = Math.min(1, (t - 0.14) / 0.26);
        const y = Math.round(ty - 20 * (1 - u * u));
        const x = Math.round(tx + 9 * (1 - u));
        part(() => {
          cyl(x - 3, y - 12, 7, 8, "fgh");
          ell(x, y - 13, 5, 4, "abcde");
          rect(x - 6, y - 5, 13, 5, (lx, ly) => ly < y - 3 ? "e" : "c");
          rect(x - 6, y, 13, 2, "a");
        });
      }
      if (t > 0.42 && t < 0.72) {
        const u = (t - 0.42) / 0.3;
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 + 0.4, r = 8 + u * 9;
          spark(Math.round(tx + Math.cos(a) * r), Math.round(ty - hop + Math.sin(a) * r), u < 0.6 ? (k % 2 ? 2 : 1) : 0, "o", "w");
        }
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
return login_bonus_calendar_16bit;
},
function(){
const idea_lightbulb_burst_16bit = (() => {
  // ひらめきエフェクト
  const S = 72, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#f2a216", s: "#6b7288", t: "#a7aec2", u: "#d9deea", q: "#4cd0f0", r: "#ff6fa8" };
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
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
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
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const t = (f / N + 0.36) % 1;
      let s = 1, hop = 0;
      if (t < 0.14) { s = 0.45 + t / 0.14 * 0.75; hop = Math.round((1 - t / 0.14) * 8); }
      else if (t < 0.24) { s = 1.2 - (t - 0.14) / 0.1 * 0.25; hop = -1; }
      else if (t < 0.32) { s = 0.95 + (t - 0.24) / 0.08 * 0.05; }
      else if (t > 0.86) { s = 1 - (t - 0.86) / 0.14 * 0.55; hop = Math.round((t - 0.86) / 0.14 * 8); }
      const bright = t > 0.28 && t < 0.72;
      const flash = t > 0.3 && t < 0.4;
      const cx = 36, cy = Math.round(33 + hop);
      // 放射線
      if (t > 0.2 && t < 0.82) {
        const u = (t - 0.2) / 0.62;
        const inner = 19 + (u < 0.25 ? u * 8 : 2), len = u < 0.2 ? u * 35 : u < 0.7 ? 7 : 7 * (1 - (u - 0.7) / 0.3);
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 - Math.PI / 2;
          if (k === 4) continue;
          const l = k % 2 ? len * 0.7 : len;
          if (l < 1) continue;
          part(() => seg(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (inner + l), cy + Math.sin(a) * (inner + l), 1.7, 1.2, k % 2 ? "o" : "p"), "n");
        }
      }
      // 口金
      const r = 15 * s;
      const by = cy + r * 0.95;
      part(() => {
        const w = Math.max(5, Math.round(13 * s));
        cyl(cx - Math.floor(w / 2), Math.round(by), w, Math.max(4, Math.round(10 * s)), "stuw");
        for (let k = 1; k < 4; k++) line(cx - w / 2, by + k * 3 * s, cx + w / 2 - 1, by + k * 3 * s - 1, "s");
        ell(cx, by + 10.5 * s, 4 * s, 2.5 * s, "s");
      });
      // 電球
      part(() => {
        const body = flash ? "oppww" : bright ? "noopp" : "fnoop";
        poly([[cx - r * 0.75, cy + r * 0.5], [cx + r * 0.75, cy + r * 0.5], [cx + r * 0.42, by + 1], [cx - r * 0.42, by + 1]], flash ? "p" : "o");
        ell(cx, cy, r, r, body);
        poly([[cx - r * 0.6, cy + r * 0.62], [cx + r * 0.6, cy + r * 0.62], [cx + r * 0.42, by], [cx - r * 0.42, by]], flash ? "p" : "o");
      }, "m");
      // 中の光る芯
      const fil = flash ? "f" : "n";
      line(cx - 4 * s, by - 1, cx - 4 * s, cy + 1, fil);
      line(cx + 4 * s, by - 1, cx + 4 * s, cy + 1, fil);
      for (let k = 0; k < 8; k++) px(cx - 4 * s + k * s, cy + 1 - (k % 2) * 3 * s, flash ? "f" : bright ? "w" : "m");
      ell(cx - r * 0.45, cy - r * 0.45, r * 0.2, r * 0.3, "w");
      px(cx - r * 0.6, cy - r * 0.05, "w");
      // 星と粒
      const stars = [[13, 16, "q", 0], [59, 18, "r", 0.1], [11, 46, "r", 0.18], [61, 45, "q", 0.06], [23, 61, "o", 0.14], [50, 60, "o", 0.22]];
      for (const [x, y, c, o] of stars) {
        const u = (t - 0.28 - o * 0.5) / 0.5;
        if (u < 0 || u > 1) continue;
        const sx = Math.round(cx + (x - cx) * (0.65 + Math.min(1, u * 1.6) * 0.35));
        const sy = Math.round(33 + (y - 33) * (0.65 + Math.min(1, u * 1.6) * 0.35));
        spark(sx, sy, u < 0.12 ? 1 : u < 0.6 ? 3 : u < 0.8 ? 2 : 1, c, "w");
      }
      if (t > 0.55) {
        const u = (t - 0.55) / 0.45;
        for (let k = 0; k < 12; k++) {
          const a = k * 0.5236 + 0.26;
          const d = 19 + u * 9;
          const x = cx + Math.cos(a) * d, y = 34 + Math.sin(a) * d + u * u * 5;
          if (y < 66) { fx(x, y, k % 3 ? "o" : "p"); if (u < 0.6) fx(x + 1, y, "n"); }
        }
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
return idea_lightbulb_burst_16bit;
},
function(){
const oni_kanabo_16bit = (() => {
  // 鬼の金棒
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#1c1a2a", g: "#302e46", h: "#4a4a66", i: "#70728e", j: "#a4a8c0", q: "#d8dcea" };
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
      const t = f / N;
      const swing = 0.11 * Math.sin(ph * 2) + 0.03 * Math.sin(ph * 4);
      const ang = Math.PI / 4;
      // 房と紐（柄の端から下がる）
      const rot = (lx, ly, a) => [36 + (lx - 36) * Math.cos(a) - (ly - 36) * Math.sin(a), 34 + (lx - 36) * Math.sin(a) + (ly - 36) * Math.cos(a)];
      const [gx, gy] = rot(36, 68, ang + swing * 0.5);
      const sway = Math.sin(ph * 2 - 1.2) * 3;
      // 振りの軌跡
      if (Math.abs(Math.cos(ph * 2)) > 0.6) {
        const dir = Math.cos(ph * 2) > 0 ? -1 : 1;
        for (let k = 0; k < 2; k++) {
          for (let a = 0.05; a < 0.42; a += 0.025) {
            const rad = 30 - k * 8;
            const th = -Math.PI / 4 + swing + dir * (0.2 + a);
            fx(36 + Math.cos(th) * rad, 36 + Math.sin(th) * rad, a < 0.22 ? "j" : "i");
          }
        }
      }
      xf(ang + swing, 36, 36, -1, -2);
      // 本体（六角の三面）
      part(() => {
        poly([[26, 5], [31, 2], [41, 2], [46, 5], [39, 45], [33, 45]], (x, y) => {
          const w = 10 - (y - 4) * 0.17;
          const u = (x - 36) / w;
          return u < -0.4 ? "i" : u < -0.28 ? "j" : u < 0.35 ? "h" : u < 0.45 ? "i" : "g";
        });
        poly([[29, 5], [32, 2], [40, 2], [43, 5]], "j");
      });
      // 銀の鋲
      const lit = Math.floor(t * 20) % 10;
      const studs = [];
      for (let r = 0; r < 5; r++) {
        const y = 8 + r * 7.5, w = 8 - (y - 4) * 0.122;
        studs.push([36 - w * 0.62, y, r * 2], [36 + w * 0.22, y + 3.6, r * 2 + 1]);
      }
      for (const [x, y, k] of studs) {
        const on = k === 9 - lit;
        part(() => {
          ell(x, y, 1.8, 1.8, on ? "opww" : "ijqw");
        }, "f");
      }
      for (let r = 0; r < 5; r++) {
        const y = 9 + r * 7.5, w = 8 - (y - 4) * 0.122;
        ell(36 + w * 0.88, y, 1.3, 2, "j");
      }
      // 鍔
      part(() => rect(31, 45, 11, 4, (x, y) => y === 45 ? "p" : x < 36 ? "o" : "n"));
      // 赤い革の柄
      part(() => {
        cyl(33, 49, 7, 17, "abcde");
        for (let y = 49; y < 66; y++) for (let x = 33; x < 40; x++) if ((y * 2 + x) % 9 < 2) px(x, y, "a");
      });
      part(() => {
        rect(32, 65, 9, 4, (x, y) => y === 65 ? "p" : x < 36 ? "o" : "n");
        ell(36.5, 70, 2.5, 1.8, "n");
      });
      xf();
      // 房紐
      const tx = gx + sway, ty = gy;
      part(() => {
        seg(gx, gy, gx + 5 + sway * 0.5, gy - 2, 0.9, 0.9, "d");
        seg(gx + 5 + sway * 0.5, gy - 2, tx + 7, ty - 0, 0.9, 0.9, "d");
      });
      part(() => {
        const hx = tx + 7 + sway * 0.3;
        ell(hx, ty + 1, 2.4, 2.4, "mnop");
        for (let k = -2; k <= 2; k++) seg(hx + k * 0.6, ty + 3, hx + k * 1.6 + sway * 0.8, ty + 8 - Math.abs(k), 0.8, 0.8, k < 0 ? "d" : k > 0 ? "b" : "e");
      });
      for (const [x, y, k] of studs) {
        if (k !== 9 - lit) continue;
        const [sx, sy] = rot(x, y, ang + swing);
        spark(Math.round(sx), Math.round(sy), 3, "p", "w");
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
return oni_kanabo_16bit;
},
function(){
const alarm_bell_clock_16bit = (() => {
  // ベル目覚まし時計
  const S = 72, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#5a6078", g: "#868ea6", h: "#b4bbcd", i: "#dde1ec" };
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
      const ringing = f < 18;
      const jump = ringing ? [0, -2, -3, -2, 0, 0][f % 6] : 0;
      const hit = ringing ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
      const tilt = ringing ? hit * 0.045 : 0;
      xf(tilt, 36, 60, 0, jump);
      // 脚
      part(() => {
        for (const s of [-1, 1]) {
          seg(36 + s * 12, 57, 36 + s * 18, 64, 2.6, 2, s < 0 ? "c" : "b");
          ell(36 + s * 18.5, 64.5, 3, 2.5, "fghi");
        }
      });
      // 持ち手の弧
      part(() => {
        for (let a = -2.5; a <= -0.64; a += 0.04) seg(36 + Math.cos(a) * 17, 27 + Math.sin(a) * 18, 36 + Math.cos(a) * 17, 27 + Math.sin(a) * 18, 1.2, 1.2, "g");
      });
      // 銀のベル
      for (const s of [-1, 1]) {
        xf(tilt, 36, 60, hit === s ? s : 0, jump);
        part(() => {
          seg(36 + s * 11, 27, 36 + s * 16, 19, 1.5, 1.5, "f");
        });
        const bx = 36 + s * 17, by = 18;
        xf(tilt + s * 0.65, 36 + (s * 17), 18 + jump, hit === s ? s : 0, 0);
        part(() => {
          const dome = [];
          for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += Math.PI / 12) dome.push([bx + Math.cos(a) * 10, by + jump + 3 + Math.sin(a) * 11]);
          poly(dome, (x, y) => x < bx - 7 ? "h" : x < bx - 2 && y < by + jump ? "w" : x < bx + 3 ? "i" : x < bx + 7 ? "h" : "g");
          rect(bx - 11, by + jump + 3, 23, 3, (x, y) => y === by + jump + 3 ? "i" : "g");
          ell(bx, by + jump - 9, 2.2, 2, "no");
        });
        xf(tilt, 36, 60, 0, jump);
      }
      xf(tilt, 36, 60, 0, jump);
      // 叩き棒
      part(() => {
        seg(36, 25, 36 + hit * 6, 13, 1.1, 1.1, "g");
        ell(36 + hit * 6.5, 12, 3.2, 3.2, "fghi");
      });
      // 本体
      part(() => ell(36, 42, 21, 20.5, "abcdde"));
      part(() => ell(36, 42, 16.5, 16, "nop"), "a");
      part(() => {
        ell(36, 42, 14.5, 14, "V");
        ell(35.5, 41.5, 13.5, 13, "v");
      }, "m");
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        const x = 36 + Math.cos(a) * 11.5, y = 42 + Math.sin(a) * 11.2;
        px(x, y, "K");
        if (k % 3 === 0) px(36 + Math.cos(a) * 10.2, 42 + Math.sin(a) * 10, "K");
      }
      seg(36, 42, 31, 38, 1.1, 0.7, "K");
      seg(36, 42, 43, 36, 0.8, 0.5, "K");
      line(36, 42, 36 + Math.cos(ph) * 9, 42 + Math.sin(ph) * 9, "d");
      ell(36, 42, 1.8, 1.8, "no");
      px(26, 30, "w"); px(25, 31, "w"); px(24, 32, "w"); px(23, 34, "w"); px(23, 35, "w");
      xf();
      // 振動の線
      if (ringing) {
        for (const s of [-1, 1]) {
          const u = (f % 3) * 1.2;
          for (let a = -0.5; a <= 0.5; a += 0.07) {
            fx(36 + s * (26 + Math.cos(a) * 4 + u * 0.6), 34 + Math.sin(a) * 13, "n");
          }
          line2(36 + s * (26 + u), 50, 36 + s * (29 + u), 53);
        }
      }
      function line2(x0, y0, x1, y1) {
        for (let k = 0; k <= 4; k++) fx(x0 + (x1 - x0) * k / 4, y0 + (y1 - y0) * k / 4, "n");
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
return alarm_bell_clock_16bit;
}
]);
