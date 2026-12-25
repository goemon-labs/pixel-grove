window.pixelBatch("4301-16bit",[
function(){
const mentaiko_rice_16bit = (() => {
  // 明太子ご飯
  const S = 68, OX = -1, OY = -1, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(34, 36, 27, 7, "MNOP");
  ell(34, 36, 24, 5, "LM");
  // ご飯
  part(() => {
    ell(34, 34, 23, 12, "stuvW");
    ell(25, 33, 11, 9, "tuvW");
    for (let k = 0; k < 46; k++) {
      const x = 14 + (k * 17) % 41, y = 25 + (k * 11) % 16;
      line(x, y, x + 1, y + (k % 2), k % 3 ? "W" : "s", "tuv");
    }
  });
  // 茶碗の手前
  part(() => {
    const body = cyl(7, 61, "LMNOP");
    poly([[7, 36], [61, 36], [59, 45], [52, 54], [44, 59], [24, 59], [16, 54], [9, 45]], (x, y) => {
      const lip = 36 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27.5) ** 2));
      if (y < lip - 1) return null;
      if (y < lip + 1) return x < 40 ? "P" : "O";
      return body(x);
    });
    for (let x = 12; x < 58; x += 8) {
      const y = 48 + (x > 22 && x < 46 ? 2 : 0);
      line(x, y, x + 2, y - 2, "v", "LMNOP");
      line(x + 2, y - 2, x + 4, y, "v", "LMNOP");
      dot(x + 2, y + 2, "P", "LMNOP");
    }
    rect(25, 59, 19, 4, cyl(25, 43, "LMN"));
  });
  // 明太子
  part(() => {
    seg(20, 30, 33, 25, 4.5, 7, "b");
    seg(33, 25, 47, 27, 7, 3.5, "b");
    seg(20, 29, 33, 24, 3, 5.5, "c", "b");
    seg(33, 24, 46, 26, 5.5, 2, "c", "b");
    seg(22, 27, 33, 22, 1.5, 3, "d", "c");
    seg(33, 22, 43, 24, 3, 1, "d", "c");
    line(25, 25, 32, 21, "e"); line(33, 21, 37, 21, "e");
    for (let k = 0; k < 30; k++) {
      const x = 20 + (k * 7) % 27, y = 21 + (k * 13) % 11;
      const lit = (Math.floor(f / 4) + k) % 6 === 0;
      dot(x, y, lit ? "j" : (k % 2 ? "e" : "a"), "bcde");
      if (lit) { dot(x, y - 1, "q", "bcdej"); dot(x + 1, y, "i", "bcde"); }
    }
  });
  // ちぎれた粒
  part(() => { ell(50, 31, 3.5, 3, "bcde"); dot(49, 30, "j"); });
  dot(54, 34, "d"); dot(17, 34, "d");
  steam(23, 17, f, 0, 12); steam(36, 14, f, 9, 9); steam(47, 17, f, 16, 11);
  if (f % 12 < 6) sparkle(30, 23, 1, "q", "W");
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mentaiko_rice_16bit;
},
function(){
const kiritanpo_hotpot_16bit = (() => {
  // きりたんぽ鍋
  const S = 76, OX = 3, OY = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(7, 39, 5, 4, "123"); ell(61, 39, 5, 4, "123");
  ell(34, 37, 28, 12, "1234");
  ell(34, 37, 24, 9, "mnop");
  const bob = k => Math.round(wob(f, 4, k));
  // 舞茸
  part(() => {
    const d = bob(0);
    ell(18, 30 + d, 6, 5, "ABCD"); ell(24, 27 + d, 5, 5, "BCDE"); ell(15, 35 + d, 5, 4, "ABCD");
    for (let k = 0; k < 7; k++) dot(13 + k * 2, 29 + d + (k % 3) * 2, "t", "ABCDE");
  });
  // きりたんぽ
  const tube = (x0, y0, x1, y1, d) => part(() => {
    seg(x0, y0 + d, x1, y1 + d, 4.6, 4.6, "t");
    seg(x0 - 1, y0 + d - 1, x1 - 1, y1 + d - 1, 3.2, 3.2, "u", "t");
    seg(x0 - 2, y0 + d - 1, x1 - 2, y1 + d - 1, 1.4, 1.4, "v", "u");
    for (const t of [0.22, 0.52, 0.8]) {
      const x = x0 + (x1 - x0) * t, y = y0 + d + (y1 - y0) * t;
      seg(x - 1, y + 1, x + 3, y - 1, 1.4, 1.4, "D", "tuv");
      dot(x + 1, y, "C", "D"); dot(x + 2, y, "C", "D");
    }
    ell(x1, y1 + d, 4, 4, "vv"); ell(x1, y1 + d, 2.4, 2.4, "C"); dot(x1, y1 + d, "A");
  });
  tube(30, 39, 38, 18, bob(1));
  tube(41, 40, 52, 24, bob(2.5));
  // 芹
  part(() => {
    const d = bob(4);
    for (const [x, y] of [[45, 40], [50, 37], [55, 39], [52, 42], [23, 42]]) {
      line(x, y + d + 4, x + 1, y + d, "G");
      ell(x - 1, y + d - 1, 3, 2.4, "GHIJ"); ell(x + 3, y + d, 2.6, 2.2, "GHI");
    }
  });
  // 鶏肉
  part(() => { const d = bob(3); ell(19, 40 + d, 6, 4.5, "DEjv"); dot(17, 39 + d, "v"); line(19, 42 + d, 22, 41 + d, "D"); });
  part(() => { const d = bob(5); ell(32, 42 + d, 6, 4, "DEjv"); line(30, 43 + d, 34, 43 + d, "D"); });
  // 鍋の手前
  part(() => {
    const body = cyl(6, 62, "11234");
    poly([[6, 38], [62, 38], [60, 48], [53, 58], [45, 62], [23, 62], [15, 58], [8, 48]], (x, y) => {
      const lip = 37 + 11 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 28.5) ** 2));
      if (y < lip - 2) return null;
      if (y < lip) return x < 38 ? "4" : "3";
      return body(x);
    });
    for (let x = 14; x < 50; x++) dot(x, 55 + Math.round(Math.sin(x * 0.7)), x % 5 < 3 ? "D" : "C", "1234");
  });
  for (let k = 0; k < 7; k++) {
    const t = (f + k * 5) % 16;
    const x = [13, 27, 39, 57, 25, 46, 37][k], y = [40, 44, 44, 40, 37, 44, 38][k];
    if (t < 5) { glint(x, y, "q"); glint(x + 1, y, "p"); }
    else if (t < 10) { glint(x, y - 1, "q"); glint(x - 1, y, "p"); glint(x + 1, y, "p"); glint(x, y + 1, "n"); }
    else if (t < 12) { glint(x - 2, y - 1, "q"); glint(x + 2, y - 1, "q"); }
  }
  steam(15, 22, f, 3, 14); steam(29, 14, f, 12, 9); steam(58, 24, f, 19, 14);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kiritanpo_hotpot_16bit;
},
function(){
const hoto_noodles_16bit = (() => {
  // ほうとう
  const S = 72, OX = 2, OY = 1, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  // 立てた木の蓋
  part(() => {
    ell(56, 38, 7, 19, "BCDE");
    ell(55, 38, 5, 17, "CDEj");
    line(55, 22, 55, 54, "C", "DEj");
    seg(59, 30, 59, 46, 2, 2, "B");
    line(58, 30, 58, 45, "D");
  });
  seg(8, 37, 6, 29, 2, 2, "2"); seg(48, 37, 50, 29, 2, 2, "1");
  ell(28, 37, 23, 10, "1234");
  ell(28, 37, 20, 8, "mnoE");
  const bob = k => Math.round(wob(f, 4, k));
  const noodle = (x0, y0, len, amp, ph) => part(() => {
    for (let k = 0; k <= len; k++) {
      const y = y0 + Math.round(amp * Math.sin(k * 0.35 + ph)) + bob(ph);
      rect(x0 + k, y, 1, 4, "u");
      dot(x0 + k, y, "v"); dot(x0 + k, y + 3, "t");
    }
  });
  noodle(12, 33, 24, 2, 0);
  part(() => {
    const d = bob(2);
    ell(19, 30 + d, 7, 4, "ABCD"); ell(19, 33 + d, 3, 3, "stu");
  });
  const squash = (x, y, d) => part(() => {
    poly([[x - 7, y + d + 3], [x - 3, y + d - 5], [x + 6, y + d - 2], [x + 5, y + d + 5]], "i");
    poly([[x - 5, y + d + 2], [x - 2, y + d - 3], [x + 4, y + d - 1], [x + 1, y + d + 2]], "j", "i");
    line(x - 3, y + d - 5, x + 6, y + d - 2, "G"); line(x - 3, y + d - 4, x + 6, y + d - 1, "H");
    dot(x - 2, y + d - 1, "o"); dot(x - 1, y + d - 1, "o");
  });
  squash(33, 30, bob(1));
  squash(41, 37, bob(3));
  part(() => {
    const d = bob(5);
    for (const [x, y] of [[12, 34], [18, 37]]) { ell(x, y + d, 3.4, 2.8, "GHIJ"); ell(x, y + d, 1.3, 1.1, "vv"); }
  });
  noodle(20, 39, 22, 2, 2.4);
  noodle(8, 40, 18, 1.6, 4.2);
  // 箸ですくい上げた麺
  const lift = bob(1.5);
  part(() => {
    for (const x of [17, 23]) {
      for (let y = 22; y <= 40; y++) {
        const w = Math.round(Math.sin(y * 0.45 + x) * 1.6);
        rect(x + w + lift, y + lift, 4, 1, "u"); dot(x + w + lift, y + lift, "v"); dot(x + w + 3 + lift, y + lift, "t");
      }
    }
  });
  part(() => {
    seg(7 + lift, 15 + lift, 30 + lift, 25 + lift, 0.6, 1, "D");
    seg(8 + lift, 20 + lift, 30 + lift, 28 + lift, 0.6, 1, "C");
  });
  part(() => {
    const body = cyl(5, 51, "11234");
    poly([[5, 38], [51, 38], [50, 49], [43, 58], [36, 61], [20, 61], [13, 58], [6, 49]], (x, y) => {
      const lip = 37 + 9.5 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 23.5) ** 2));
      if (y < lip - 2) return null;
      if (y < lip) return x < 32 ? "5" : "3";
      return body(x);
    });
    for (let x = 10; x <= 46; x += 6) dot(x, 52, "4", "1234");
    rect(16, 61, 4, 2, "1"); rect(36, 61, 4, 2, "1");
  });
  steam(14, 23, f, 0, 16); steam(27, 20, f, 8, 15); steam(40, 23, f, 16, 16);
  steam(21, 19, f, 13, 13); steam(34, 16, f, 2, 10);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hoto_noodles_16bit;
},
function(){
const imo_kenpi_16bit = (() => {
  // 芋けんぴ
  const S = 68, OX = -2, OY = -1, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  const stick = (x0, y0, x1, y1) => part(() => {
    seg(x0, y0, x1, y1, 2.2, 2.2, "n");
    seg(x0 - 0.6, y0 - 0.3, x1 - 0.6, y1 - 0.3, 1.3, 1.3, "o", "n");
    line(x0 - 1, y0, x1 - 1, y1, "p", "o");
    dot(x1, y1, "q"); dot(x1 - 1, y1, "p");
  });
  stick(25, 36, 14, 14); stick(31, 36, 27, 9); stick(41, 36, 52, 13);
  stick(36, 36, 41, 8); stick(22, 36, 9, 24); stick(46, 36, 59, 25);
  stick(28, 36, 19, 10); stick(39, 36, 34, 12); stick(43, 36, 47, 18);
  stick(33, 36, 35, 17); stick(23, 36, 22, 18);
  // 紙袋
  part(() => {
    const body = cyl(13, 55, "CDDEj");
    poly([[13, 31], [17, 28], [21, 32], [26, 28], [31, 32], [36, 28], [41, 32], [46, 28], [51, 32], [55, 29], [52, 63], [16, 63]], (x) => body(x));
    line(16, 37, 53, 37, "C"); line(16, 38, 53, 38, "j", "DE");
    line(21, 39, 19, 60, "C"); line(48, 39, 50, 60, "C");
  });
  // 丸い芋の印
  part(() => {
    ell(34, 50, 10, 9, "tuv");
    seg(29, 53, 39, 47, 2.6, 3.4, "V");
    seg(29, 52, 38, 46, 1.2, 1.8, "X", "V");
    dot(32, 49, "Y"); dot(33, 49, "Y");
    ell(41, 45, 2.6, 1.8, "HIJ"); dot(28, 54, "B");
  });
  // 飛び出す一本
  const t = f % 24, up = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
  const cx = 51 + Math.round(up * 4), cy = 27 - Math.round(up * 18);
  const ang = -1.1 + (t < 16 ? t / 16 * Math.PI : 0);
  stick(cx - Math.cos(ang) * 6, cy - Math.sin(ang) * 6 + 2, cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6 + 2);
  // 飴のつや
  const s = (f % 24) * 3 + 8;
  for (let y = 7; y < 30; y++) {
    const x = s - (y - 7);
    if ("nop".indexOf(peek(x, y)) >= 0) { glint(x, y, "W"); glint(x + 1, y, "q"); }
  }
  if (f % 24 >= 16) sparkle(12, 10, 2, "p", "W");
  if (f % 24 < 8) sparkle(58, 41, 2, "p", "W");
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return imo_kenpi_16bit;
},
function(){
const yatsuhashi_16bit = (() => {
  // 生八ツ橋
  const S = 72, OX = 1, OY = 0, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(34, 47, 30, 16, "ABCD");
  ell(34, 45, 27, 13, "CDEj");
  for (let k = 0; k < 4; k++) {
    const y = 40 + k * 5;
    line(14 + k * 3, y, 30 + k * 6, y + 1, "D", "Ej");
  }
  const sweet = (cx, by, ramp, idx) => {
    const t = (f - idx * 6 + N) % 24;
    const d = t < 3 ? 2 : t < 6 ? -2 : t < 9 ? 1 : 0;
    part(() => {
      const top = by - 22 + d, w = 14 + (d > 0 ? 1 : 0) - (d < 0 ? 1 : 0);
      // 餡
      poly([[cx - w + 1, by], [cx + w - 1, by], [cx + w - 3, by + 4], [cx - w + 3, by + 4]], "1");
      poly([[cx - w + 2, by], [cx + w - 2, by], [cx + w - 4, by + 2], [cx - w + 4, by + 2]], "A");
      dot(cx - 6, by + 2, "3"); dot(cx - 2, by + 1, "2"); dot(cx + 5, by + 2, "2"); dot(cx - 5, by + 2, "2");
      poly([[cx - w - 1, by], [cx - 2, top + 1], [cx, top], [cx + 2, top + 1], [cx + w + 1, by], [cx + w - 2, by + 1], [cx - w + 2, by + 1]], (x, y) => {
        const u = (x - cx) * 0.7 + (y - by + 11);
        return ramp[u < -7 ? 3 : u < 5 ? 2 : u < 13 ? 1 : 0];
      });
      line(cx - w + 3, by - 2, cx - 2, top + 3, ramp[3], ramp);
      line(cx - w + 3, by - 1, cx + w - 4, by - 1, ramp[1], ramp);
      for (let k = 0; k < 16; k++) {
        const x = cx - 8 + (k * 7) % 17, y = by - 14 + d + (k * 5) % 12;
        dot(x, y, k % 2 ? ramp[0] : ramp[3], ramp.slice(1, 3));
      }
    });
    if (t >= 3 && t < 7) sparkle(cx - 3, by - 12, 1, "q", "W");
  };
  sweet(21, 33, "CDEj", 0);
  sweet(47, 33, "GHIJ", 1);
  sweet(20, 52, "GHIJ", 3);
  sweet(46, 52, "CDEj", 2);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yatsuhashi_16bit;
},
function(){
const panettone_16bit = (() => {
  // パネトーネ
  const S = 68, OX = -2, OY = -2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  const t = f % 48;
  const ease = v => v * v * (3 - 2 * v);
  const dx = Math.round(7 * (t < 8 ? 0 : t < 18 ? ease((t - 8) / 10) : t < 34 ? 1 : t < 44 ? 1 - ease((t - 34) / 10) : 0));
  // 本体
  part(() => {
    ell(26, 29, 20, 21, "fgDEj");
    rect(8, 28, 37, 11, cyl(8, 44, "gDEj"));
    ell(20, 17, 6, 3, "Ej");
    line(17, 14, 27, 24, "f", "gDEj"); line(35, 13, 25, 23, "f", "gDEj");
    for (const [x, y] of [[15, 24], [30, 14], [37, 24], [21, 32], [33, 32], [12, 33], [25, 20]]) {
      rect(x, y, 3, 2, "a"); dot(x, y, "c");
    }
    for (const [x, y] of [[23, 12], [40, 31], [28, 27], [17, 19]]) { rect(x, y, 2, 2, "H"); dot(x, y, "J"); }
    for (const [x, y] of [[36, 18], [13, 29]]) { rect(x, y, 2, 2, "o"); dot(x, y, "q"); }
  });
  part(() => {
    const body = cyl(8, 44, "BCDEE");
    poly([[7, 37], [45, 37], [42, 62], [10, 62]], (x) => ((x - 8) % 5 === 0 ? "B" : body(x)));
    line(8, 37, 45, 37, "j");
  });
  part(() => {
    rect(8, 45, 37, 6, cyl(8, 44, "abcde"));
    line(9, 46, 43, 46, "e", "cde");
  });
  part(() => {
    poly([[25, 47], [16, 41], [15, 52]], "d"); poly([[27, 47], [36, 41], [37, 52]], "c");
    poly([[24, 49], [20, 59], [23, 57], [26, 60], [27, 49]], "c");
    line(17, 43, 23, 47, "e"); line(34, 43, 29, 46, "e");
    line(19, 49, 23, 48, "a"); line(33, 49, 29, 48, "a");
    ell(26, 48, 3.5, 3.5, "bcde");
  });
  // 切り分けた一切れ
  part(() => {
    const x = 45 + dx;
    poly([[x, 16], [x + 5, 17], [x + 9, 22], [x + 11, 30], [x + 11, 57], [x, 57]], (px, py) => (py < 19 || px > x + 9 ? "g" : px > x + 8 ? "D" : px < x + 3 ? "q" : "p"));
    for (const [a, b] of [[3, 24], [6, 33], [2, 41], [7, 46], [4, 52], [8, 27]]) {
      dot(x + a, b, "n"); dot(x + a + 1, b, "o");
    }
    for (const [a, b, c] of [[5, 27, "a"], [2, 34, "H"], [6, 40, "a"], [3, 47, "i"], [7, 52, "a"], [4, 20, "i"]]) {
      rect(x + a, b, 2, 2, c);
    }
    rect(x, 55, 12, 7, (px) => ((px - x) % 4 === 0 ? "B" : "D"));
    line(x, 55, x + 11, 55, "j");
  });
  if (dx >= 6 && t % 8 < 5) sparkle(56, 11, 2, "p", "W");
  if (t < 8) sparkle(16, 13, 2, "p", "W");
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return panettone_16bit;
},
function(){
const pierogi_dumplings_16bit = (() => {
  // ピエロギ
  const S = 68, OX = -1, OY = -2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(34, 43, 29, 19, "345W");
  ell(34, 43, 26, 16, "N");
  ell(34, 43, 24, 14.5, "45555");
  const piero = (cx, cy, rx, ry) => part(() => {
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (1.02 + k * 0.12);
      ell(cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), 2.6, 2.6, "tuv");
    }
    shape(cx - rx, cy - ry, cx + rx, cy + 3, (x, y) => {
      const nx = (x - cx) / (rx - 2), ny = (y - cy) / (y > cy ? 3 : ry - 2), q = nx * nx + ny * ny;
      if (q >= 1) return null;
      const v = -0.45 * nx - 0.5 * ny + 0.6 * Math.sqrt(1 - q);
      return v > 0.75 ? "v" : v > 0.2 ? "u" : "t";
    });
    for (let k = 1; k < 8; k++) {
      const a = Math.PI * (1.02 + k * 0.12);
      line(cx + Math.cos(a) * (rx - 3), cy + Math.sin(a) * (ry - 3), cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), "s");
    }
    ell(cx - 2, cy - 1, 3, 2, "j", "uv"); dot(cx - 3, cy - 2, "q");
    dot(cx + 4, cy - 3, "E", "uvt"); dot(cx + 5, cy - 2, "E", "uvt");
  });
  piero(23, 34, 13, 14);
  piero(45, 33, 13, 14);
  piero(20, 50, 13, 13);
  // 炒め玉ねぎ
  part(() => {
    for (const [x, y] of [[36, 45], [40, 43], [33, 50], [44, 46], [38, 52], [34, 40]]) {
      seg(x - 2, y, x + 2, y - 1, 1.5, 1.5, "n"); dot(x - 1, y - 1, "o"); dot(x, y - 1, "o"); dot(x + 2, y, "m");
    }
  });
  // 白いクリーム
  part(() => {
    ell(47, 50, 10, 6, "45vWW");
    ell(47, 45, 6, 4, "5vWW");
    seg(48, 43, 51, 39, 2, 0.6, "v");
    line(42, 50, 49, 52, "5");
  });
  part(() => {
    for (const [x, y] of [[47, 44], [33, 46], [41, 49], [24, 30], [46, 28], [20, 46]]) {
      line(x, y, x + 3, y - 2, "H"); dot(x, y - 2, "I"); dot(x + 2, y + 1, "G"); dot(x + 1, y - 2, "J");
    }
  });
  // とろけるバター
  const drip = Math.floor((f % 24) / 3);
  part(() => {
    poly([[30, 24], [36, 21], [42, 24], [36, 27]], "p");
    poly([[30, 24], [36, 27], [36, 31], [30, 28]], "o");
    poly([[36, 27], [42, 24], [42, 28], [36, 31]], "n");
    seg(33, 29, 33, 31 + drip, 1.4, 1.4, "o"); dot(33, 32 + drip, "p");
    line(33, 23, 36, 22, "q");
  });
  const s = (f % 24) * 2;
  glint(12 + s, 36 + Math.round(wob(f, 2)), "W");
  if (f % 16 < 8) sparkle(34, 22, 2, "p", "W");
  if (f % 16 >= 8) sparkle(52, 43, 1, "P", "W");
  steam(20, 17, f, 4, 9); steam(50, 17, f, 16, 9);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pierogi_dumplings_16bit;
},
function(){
const satay_skewers_16bit = (() => {
  // サテ
  const S = 74, OX = 3, OY = 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  part(() => {
    poly([[3, 49], [10, 38], [24, 32], [44, 31], [58, 36], [65, 42], [57, 54], [42, 61], [22, 62], [10, 58]], (x, y) => (x * 0.4 + y > 64 ? "G" : x * 0.4 + y > 52 ? "H" : "I"));
    line(3, 49, 63, 42, "J");
    for (let x = 12; x < 58; x += 9) {
      line(x, 48, x + 7, 36, "H", "I"); line(x, 49, x + 6, 60, "F", "GH");
    }
  });
  const skewer = (x0, y0, x1, y1) => {
    part(() => seg(x0, y0, x1, y1, 1.2, 1.2, "j"));
    for (const t of [0.42, 0.61, 0.8]) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      part(() => {
        ell(x, y, 5.2, 4.6, "BCDE");
        line(x - 3, y + 1, x + 1, y - 3, "A", "BCDE");
        line(x, y + 3, x + 3, y, "A", "BCD");
        dot(x - 2, y - 2, "j");
      });
    }
  };
  skewer(6, 50, 36, 17);
  skewer(12, 57, 49, 22);
  skewer(20, 61, 60, 32);
  // ピーナッツだれ
  part(() => {
    ell(50, 50, 13, 6, "45W");
    ell(50, 50, 10.5, 4.2, "mnD");
    shape(37, 50, 63, 63, (x, y) => {
      const nx = (x - 50) / 13;
      if (Math.abs(nx) > 1) return null;
      const top = 50 + 5.5 * Math.sqrt(1 - nx * nx), bot = 50 + 12 * Math.sqrt(1 - nx * nx * 0.7);
      return y >= top && y <= bot ? cyl(37, 63, "345W")(x) : null;
    });
    line(40, 58, 60, 58, "N");
    dot(46, 49, "E"); dot(47, 49, "E"); dot(53, 51, "E"); dot(50, 48, "o"); dot(55, 49, "B");
  });
  // 持ち上げた一本からたれが垂れる
  const lift = Math.round(wob(f, 2));
  part(() => seg(65 - 2, 17 + lift, 41, 40 + lift, 1.2, 1.2, "j"));
  part(() => {
    for (const [x, y] of [[53, 26], [47, 32]]) { ell(x, y + lift, 5.2, 4.8, "BCDE"); line(x - 2, y + lift + 1, x + 2, y + lift - 3, "A", "BCDE"); }
    ell(46, 35 + lift, 4.5, 3.5, "mnD"); ell(51, 28 + lift, 3, 2.5, "mnD"); dot(45, 33 + lift, "j"); dot(50, 27 + lift, "j");
  });
  const t = f % 16;
  if (t < 8) {
    part(() => { seg(45, 38 + lift, 45, 39 + lift + Math.floor(t / 2), 1, 1.3, "n"); });
  } else {
    const y = 43 + (t - 8);
    if (y < 50) part(() => { ell(45, y, 1.8, 2.4, "mnD"); });
    else { glint(42, 48, "D"); glint(48, 48, "D"); glint(45, 47, "E"); }
  }
  steam(14, 27, f, 0, 17); steam(27, 17, f, 11, 11); steam(8, 34, f, 17, 18);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return satay_skewers_16bit;
},
function(){
const arancini_balls_16bit = (() => {
  // アランチーニ
  const S = 72, OX = 1, OY = 1, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(34, 56, 30, 8, "345W");
  const crumbs = (cx, cy, r) => {
    for (let k = 0; k < 34; k++) {
      const x = cx - r + (k * 7) % (2 * r), y = cy - r + (k * 11) % (2 * r);
      dot(x, y, "j", "no"); dot(x + 1, y + 1, "m", "no"); dot(x, y - 1, "p", "o");
    }
  };
  // 円錐の揚げ団子
  part(() => {
    const body = cyl(7, 37, "mnnoo");
    poly([[20, 6], [23, 8], [30, 20], [37, 35], [34, 43], [22, 46], [10, 43], [7, 35], [13, 20], [18, 8]], (x) => body(x));
    line(17, 12, 11, 29, "p"); line(18, 13, 13, 28, "q");
    crumbs(22, 27, 15);
  });
  part(() => { ell(52, 47, 11, 11, "mnnoo"); crumbs(52, 47, 11); dot(47, 42, "q"); dot(48, 41, "q"); });
  const t = f % 48;
  const lift = Math.round(3 - 3 * Math.cos(t / 48 * Math.PI * 2));
  const ux = 46 + Math.round(lift * 0.5), uy = 24 - lift;
  // 割れた団子の下半分
  part(() => {
    shape(10, 47, 40, 62, (x, y) => {
      const nx = (x - 25) / 14, ny = (y - 47) / 14, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      const v = -0.45 * nx - 0.4 * ny + 0.6 * Math.sqrt(1 - q);
      return v > 0.6 ? "o" : v > 0.1 ? "n" : "m";
    });
    crumbs(25, 53, 9);
    ell(25, 47, 14, 6, "E");
    ell(25, 47, 12.5, 4.8, "q");
    ell(25, 47, 8, 3.4, "abcde");
    dot(21, 46, "H"); dot(28, 47, "i"); dot(24, 48, "I"); dot(30, 46, "j");
  });
  // 持ち上がった上半分
  part(() => {
    shape(ux - 12, uy - 12, ux + 12, uy + 6, (x, y) => {
      const u = (x - ux) * 0.94 + (y - uy) * 0.34, v = (y - uy) * 0.94 - (x - ux) * 0.34;
      const nx = u / 12, ny = v / (v < 0 ? 12 : 4.5), q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (v > -4 && (u / 11) ** 2 + (v / 4) ** 2 < 1) {
        const c = (u / 6.5) ** 2 + (v / 2.4) ** 2;
        return c < 0.4 ? "d" : c < 1 ? "c" : "q";
      }
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
      return l > 0.75 ? "p" : l > 0.35 ? "o" : l > 0 ? "n" : "m";
    });
    crumbs(ux, uy - 6, 7);
  });
  // 伸びるチーズ
  part(() => {
    for (const [x0, y0, x1, y1, sag, th] of [[25, 46, ux - 5, uy, 2, 1.7], [31, 47, ux + 2, uy + 4, 5, 1.3], [21, 47, ux - 8, uy - 2, -1, 0.7]]) {
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
        const r = th * (1.4 - Math.sin(u * Math.PI) * 0.7);
        seg(x, y, x, y, r, r, "p");
        dot(x - 0.6, y - 0.6, "q", "p");
      }
    }
  });
  const g = (f % 12) / 12;
  glint(25 + (ux - 30) * g, 46 + (uy - 46) * g + Math.sin(g * Math.PI) * 2, "W");
  steam(9, 22, f, 2, 12); steam(58, 36, f, 14, 14);
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return arancini_balls_16bit;
},
function(){
const pao_de_queijo_16bit = (() => {
  // ポンデケージョ
  const S = 74, OX = 2, OY = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  let L = base;
  const post = [], back = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a3014", g: "#bd4c1c", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a",
    L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", P: "#a4daff",
    Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", U: "#d0fff4",
    V: "#a8346a", X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc",
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6",
    6: "#a85c48", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function dot(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    const k = y * S + x;
    if (over && (!L[k] || over.indexOf(L[k]) < 0)) return;
    L[k] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 + 0.5); y++) {
      for (let x = Math.ceil(x0 - 0.5); x <= Math.floor(x1 + 0.5); x++) {
        const c = fn(x, y);
        if (c) dot(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 円柱状の陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const k = Math.floor(Math.cos(((x - x0) / (x1 - x0) - 0.35) * 2.4) * n * 0.999);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 下の絵との境目に輪郭線を引きながら重ねる
  function part(draw) {
    const prev = L, top = new Array(S * S).fill("");
    L = top; draw(); L = prev;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && prev[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) prev[k] = "K";
    }
    for (let k = 0; k < S * S; k++) if (top[k]) prev[k] = top[k];
  }
  // 輪郭処理の後に載せる光・湯気など
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const peek = (x, y) => base[(y + OY) * S + x + OX] || "-";
  // 透明な場所にだけ描く背後の光
  function aura(x, y, c) { back.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy, q = dx * dx + dy * dy;
        if (q > r * r) continue;
        glint(x, y, q > (r - 1) * (r - 1) ? (dx + dy > 0 ? "3" : "4") : "5");
      }
    }
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.28) * 2, y - t * rise, 1.1 + Math.sin(t * Math.PI) * 1.7);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
  ell(34, 41, 28, 8, "BCD");
  const bun = (x, y, r) => part(() => {
    ell(x, y, r, r - 1, "noppq");
    dot(x - 3, y + 1, "E", "nop"); dot(x - 2, y + 1, "E", "nop"); dot(x + 3, y - 3, "E", "nop");
    dot(x + 2, y + 3, "D", "nop"); dot(x + 4, y + 2, "E", "nop"); dot(x - 4, y - 2, "W", "pq");
  });
  bun(17, 36, 10); bun(51, 36, 10); bun(34, 33, 11); bun(25, 42, 9); bun(44, 42, 9);
  // 籠
  part(() => {
    poly([[6, 42], [62, 42], [53, 62], [15, 62]], (x, y) => {
      const row = Math.floor((y - 42) / 4), cell = Math.floor((x + row * 3) / 6);
      const u = (x + row * 3) % 6, v = (y - 42) % 4;
      if (v === 3) return "B";
      if (u === 0) return "B";
      return (cell + row) % 2 ? (v === 0 ? "D" : "C") : (v === 0 ? "j" : u < 3 ? "E" : "D");
    });
    seg(6, 42, 62, 42, 2.4, 2.4, (x) => ((x % 5) < 2 ? "C" : "E"));
    line(6, 40, 62, 40, "j", "E");
  });
  // 二つに割れる一個
  const t = f % 48;
  const sep = Math.round(t < 6 ? 0 : t < 20 ? (t - 6) / 14 * 7 : t < 32 ? 7 : t < 42 ? (42 - t) / 10 * 7 : 0);
  const half = dir => part(() => {
    const cx = 34 + dir * sep, cy = 17;
    shape(cx - 11, cy - 10, cx + 11, cy + 10, (x, y) => {
      const nx = (x - cx) / 11, ny = (y - cy) / 10, q = nx * nx + ny * ny;
      const edge = sep ? Math.round(Math.sin(y * 1.3) * 0.8) : 0;
      if (q >= 1 || (x - cx - edge) * dir < 0) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
      return v > 0.78 ? "q" : v > 0.3 ? "p" : v > -0.1 ? "o" : "n";
    });
    if (sep) {
      ell(cx + dir * 2, cy, 2.4, 7.5, "v", "nopq");
      dot(cx + dir * 2, cy - 3, "t"); dot(cx + dir * 1, cy + 2, "t"); dot(cx + dir * 2, cy + 4, "q");
    }
    dot(cx + dir * 6, cy - 4, "E"); dot(cx + dir * 5, cy + 3, "D"); dot(cx + dir * 7, cy, "E");
  });
  if (sep > 1) {
    part(() => {
      for (const [y, sag] of [[13, 1], [19, 3], [23, 1]]) {
        for (let x = 34 - sep; x <= 34 + sep; x++) {
          const u = (x - 34) / sep;
          const yy = y + Math.round(sag * (1 - u * u));
          dot(x, yy, "q"); if (sep < 5 || Math.abs(u) > 0.5) dot(x, yy + 1, "p");
        }
      }
    });
  }
  half(-1); half(1);
  if (sep > 2) { steam(34, 9, f, 0, 5); steam(31, 10, f, 12, 6); }
  else { steam(22, 20, f, 4, 13); steam(48, 20, f, 16, 13); }
  if (f % 16 < 8) sparkle(12, 29, 2, "q", "W");
}

  function put(x, y, c) {
    const o = (y * S + x) * 4, p = rgb[c], d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  const inner = q => q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1;
  function flush() {
    img.data.fill(0);
    const g = base;
    for (const q of back) if (inner(q)) put(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) put(x, y, c);
      }
    }
    for (const q of post) if (inner(q)) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    L = base;
    post.length = 0;
    back.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pao_de_queijo_16bit;
}
]);
