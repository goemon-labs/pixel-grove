window.pixelBatch("4321-16bit",[
function(){
const fireworks_artisan_16bit = (() => {
  // 花火職人
  const S = 76, OX = 4, OY = 4, N = 48;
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
  // 背後の小花火
  for (const [x, y, off, c, c2] of [[9, 14, 0, "d", "j"], [58, 11, 16, "O", "U"], [59, 36, 32, "X", "p"], [8, 40, 40, "H", "p"]]) {
    const t = (f + off) % 48;
    if (t < 24) {
      const r = 1 + Math.min(7, t * 0.55);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5;
        aura(x + Math.cos(a) * r, y + Math.sin(a) * r, t > 16 && k % 2 ? c2 : c);
        if (t < 18) aura(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65, c2);
      }
      if (t < 6) sparkle(x, y, 2, c, "W");
    }
  }
  const b = Math.round(wob(f, 2) * 0.6 + 0.4);
  // 脚
  for (const x of [23, 37]) {
    part(() => { rect(x, 52, 9, 8, cyl(x, x + 8, "12")); ell(x + 4, 61, 6, 2.6, "uv"); line(x + 4, 60, x + 4, 63, "t"); });
  }
  // 半纏
  part(() => {
    poly([[20, 30], [48, 30], [53, 55], [15, 55]], (x) => cyl(15, 53, "LLMN")(x));
    poly([[27, 30], [41, 30], [36, 44], [32, 44]], "v");
    line(26, 31, 31, 55, "v"); line(27, 31, 32, 55, "v"); line(42, 31, 37, 55, "v"); line(41, 31, 36, 55, "v");
    for (let x = 17; x <= 49; x += 4) { rect(x, 51, 2, 2, "v", "LMN"); }
  });
  // 頭
  part(() => {
    ell(34, 19 + b, 15, 14, "1112");
    ell(34, 22 + b, 13, 11.5, "78899");
    for (const x of [20, 48]) ell(x, 23 + b, 2.6, 3, "78");
    poly([[21, 17 + b], [25, 11 + b], [43, 11 + b], [47, 17 + b], [40, 16 + b], [34, 18 + b], [28, 16 + b]], "1");
  });
  for (const x of [27, 39]) {
    rect(x, 22 + b, 3, 4, "K"); dot(x, 22 + b, "W");
    line(x - 1, 19 + b, x + 3, 19 + b + (x < 34 ? 1 : -1), "A");
  }
  dot(24, 27 + b, "e"); dot(25, 27 + b, "e"); dot(43, 27 + b, "e"); dot(44, 27 + b, "e");
  line(31, 28 + b, 34, 30 + b, "a"); line(34, 30 + b, 37, 28 + b, "a"); line(32, 28 + b, 36, 28 + b, "v");
  // 鉢巻き
  part(() => {
    seg(21, 14 + b, 34, 10 + b, 2.4, 2.4, "v"); seg(34, 10 + b, 47, 14 + b, 2.4, 2.4, "v");
    for (let x = 23; x < 47; x += 4) { const y = 10 + b + Math.abs(x - 34) * 0.3; line(x, y + 1, x + 1, y - 1, "N"); }
    ell(48, 12 + b, 2.8, 2.6, "tvW");
    const w = Math.round(wob(f, 4));
    poly([[49, 11 + b], [56, 6 + b + w], [55, 11 + b + w]], "v"); poly([[49, 13 + b], [57, 16 + b - w], [53, 18 + b - w]], "u");
  });
  // 花火玉
  part(() => {
    ell(34, 46, 13.5, 13, "CDEjv");
    for (let y = 33; y <= 59; y++) {
      const u = (y - 46) / 13, w = Math.sqrt(Math.max(0, 1 - u * u));
      dot(34 - 6 * w, y, "C", "DEj"); dot(34 + 7 * w, y, "C", "DEj");
    }
    for (let x = 20; x <= 48; x++) {
      const u = (x - 34) / 13.5;
      const y = 47 + 3 * Math.sqrt(Math.max(0, 1 - u * u));
      dot(x, y, "d", "CDEjv"); dot(x, y + 1, "c", "CDEjv"); dot(x, y + 2, "b", "CDEj");
    }
  });
  // 腕と手
  for (const d of [-1, 1]) {
    part(() => { seg(34 + d * 13, 33, 34 + d * 19, 42, 4.6, 4.6, "M"); seg(34 + d * 19, 42, 34 + d * 16, 50, 4.6, 3.8, "M"); line(34 + d * 14, 30, 34 + d * 21, 40, "N"); });
    part(() => { ell(34 + d * 13, 50, 4.2, 4.6, "789"); line(34 + d * 10, 49, 34 + d * 13, 49, "7"); line(34 + d * 10, 51, 34 + d * 13, 51, "7"); });
  }
  // 導火線
  part(() => { rect(35, 33, 6, 3, "1"); seg(39, 33, 43, 30, 1, 1, "E"); seg(43, 30, 48, 32, 1, 1, "E"); seg(48, 32, 49, 35, 1, 1, "E"); });
  const fx = 50, fy = 36;
  sparkle(fx, fy, 2 + (f % 4 < 2 ? 1 : 0), f % 6 < 3 ? "i" : "o", "q");
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 3) % 8, a = k * 1.7 + Math.floor((f + k * 3) / 8);
    glint(fx + Math.cos(a) * (2 + t * 0.7), fy + Math.sin(a) * (2 + t * 0.7), t < 4 ? "p" : "h");
  }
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
return fireworks_artisan_16bit;
},
function(){
const lighthouse_keeper_16bit = (() => {
  // 灯台守
  const S = 74, OX = -2, OY = 3, N = 48;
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
  const lx = 53, ly = 30;
  const turn = wob(f, 1);
  // 回る灯の光
  const dir = Math.cos(f * Math.PI * 2 / N);
  for (const side of [-1, 1]) {
    const power = Math.max(0, side * turn + 0.45);
    const len = Math.round(3 + power * 5);
    for (const tilt of [-0.55, 0, 0.55]) {
      for (let r = 8; r < 8 + len; r++) {
        if (r % 4 === 3) continue;
        const a = tilt + dir * 0.18;
        aura(lx + side * Math.cos(a) * r, ly + Math.sin(a) * r, r < 13 ? "o" : "n");
        if (tilt === 0 && power > 0.7) aura(lx + side * Math.cos(a) * r, ly + Math.sin(a) * r + 1, "p");
      }
    }
  }
  const sway = wob(f, 3);
  for (const x of [15, 29]) {
    part(() => { rect(x, 52, 9, 8, cyl(x, x + 8, "123")); ell(x + 3, 61, 6, 2.8, "AB C".replace(" ", "")); dot(x + 1, 60, "D"); });
  }
  // 上着
  part(() => {
    poly([[15, 31], [38, 31], [44, 56], [8, 56]], (x) => cyl(8, 44, "LLMN")(x));
    line(26, 36, 26, 55, "L"); line(27, 36, 27, 55, "N");
    for (const y of [44, 50]) { ell(23, y, 1.8, 1.8, "nop"); ell(31, y, 1.8, 1.8, "nop"); }
    line(11, 49, 17, 49, "L"); line(35, 49, 41, 49, "L");
  });
  part(() => { seg(15, 33, 11, 46, 4.6, 3.8, "M"); line(12, 35, 9, 45, "N"); });
  part(() => { ell(11, 49, 3.6, 3.6, "789"); });
  // 顔
  part(() => {
    ell(26, 22, 12, 11, "78899");
    ell(14, 23, 2.6, 3.4, "78"); ell(38, 23, 2.6, 3.4, "78");
    ell(15, 19, 3, 4, "tu"); ell(37, 19, 3, 4, "tu");
  });
  for (const x of [20, 30]) {
    rect(x, 20, 2, 3, "K"); dot(x, 20, "W");
    seg(x - 2, 17, x + 3, 16 + (x < 25 ? 1 : -0.5), 1.4, 1.4, "v");
  }
  // ひげ
  part(() => {
    const s = sway * 3;
    poly([[14, 24], [20, 27], [26, 26], [32, 27], [38, 24], [39, 33], [36 + s * 0.5, 39], [33 + s, 37], [30 + s, 45], [26 + s * 0.8, 40], [22 + s, 43], [19 + s * 0.5, 37], [15 + s * 0.3, 38], [13, 31]], "v");
    line(17, 29, 18 + s * 0.6, 36, "t"); line(23, 31, 23 + s * 0.8, 39, "t"); line(30, 31, 30 + s * 0.8, 40, "t"); line(35, 29, 35 + s * 0.4, 35, "s");
    line(20, 31, 21 + s * 0.5, 34, "W"); line(27, 33, 28 + s * 0.8, 37, "W");
  });
  part(() => { seg(26, 27, 19, 30, 2.6, 1, "W"); seg(26, 27, 33, 30, 2.6, 1, "W"); });
  part(() => { ell(26, 25, 3.2, 2.8, "678"); dot(25, 24, "9"); });
  // 帽子
  part(() => {
    poly([[13, 14], [14, 7], [20, 4], [32, 4], [38, 7], [39, 14]], (x) => cyl(13, 39, "LMMN")(x));
    rect(13, 12, 27, 3, "1");
    seg(14, 15, 38, 15, 1.4, 1.4, "K");
    line(17, 6, 24, 5, "O");
    ell(26, 9, 3, 2.8, "nopq"); dot(26, 9, "m");
  });
  // 灯を掲げる腕
  part(() => { seg(37, 34, 47, 34, 4.6, 4, "M"); seg(47, 34, 52, 23, 4, 3.4, "M"); line(38, 31, 46, 30, "N"); });
  // 手提げ灯
  part(() => {
    seg(48, 25, 53, 17, 1, 1, "n"); seg(53, 17, 58, 25, 1, 1, "n");
    poly([[47, 26], [50, 22], [56, 22], [59, 26]], "n"); line(49, 25, 52, 23, "p");
    rect(47, 26, 13, 14, "n");
    rect(49, 27, 9, 12, "o");
    ell(53 + Math.round(turn * 2), 33, 3.6, 5, "pqqWW");
    line(53, 27, 53, 38, "n", "op");
    rect(46, 39, 15, 3, cyl(46, 60, "mnop")); rect(48, 42, 11, 2, "m");
    line(47, 27, 47, 38, "p"); line(59, 27, 59, 38, "m"); line(47, 26, 59, 26, "p");
  });
  part(() => { ell(52, 19, 3.8, 3.8, "789"); line(50, 20, 54, 20, "7"); });
  if (Math.abs(turn) > 0.85) sparkle(53 + Math.round(turn * 2), 33, 4, "p", "W");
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
return lighthouse_keeper_16bit;
},
function(){
const nursery_teacher_16bit = (() => {
  // 保育士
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
  const t = f % 24;
  const bow = t < 6 ? 0 : t < 18 ? Math.sin((t - 6) / 12 * Math.PI) : 0;
  const b = Math.round(wob(f, 2) * 0.5 + 0.5);
  // 脚
  for (const x of [17, 29]) {
    part(() => { rect(x, 53, 7, 7, cyl(x, x + 6, "LMN")); ell(x + 3, 61, 5, 2.6, "abc".length ? "VXY" : "V"); });
  }
  // 後ろ髪
  part(() => {
    ell(26, 20 + b, 18, 16, "ABCD");
    ell(9, 26 + b + Math.round(wob(f, 2, 1)), 5, 8, "ABCD");
  });
  // 服
  part(() => { poly([[18, 33], [34, 33], [39, 55], [13, 55]], (x) => cyl(13, 39, "nopp")(x)); });
  part(() => { seg(18, 35, 12, 48, 4, 3.2, "o"); line(15, 36, 10, 46, "p"); });
  part(() => { ell(12, 50, 3.2, 3.2, "789"); });
  // 前掛け
  part(() => {
    poly([[20, 36], [32, 36], [33, 42], [37, 56], [15, 56], [19, 42]], (x) => cyl(15, 37, "XYYZ")(x));
    line(20, 36, 19, 32, "X"); line(32, 36, 33, 32, "X");
    line(19, 43, 33, 43, "X");
    line(16, 54, 36, 54, "Z");
  });
  for (let k = 0; k < 5; k++) {
    const a = k * Math.PI * 2 / 5 - Math.PI / 2;
    ell(26 + Math.cos(a) * 3, 49 + Math.sin(a) * 3, 2.2, 2.2, "v");
  }
  ell(26, 49, 2, 2, "op"); dot(21, 52, "H"); dot(22, 51, "I"); dot(31, 51, "I"); dot(30, 52, "H");
  // 顔
  part(() => { ell(26, 22 + b, 13.5, 12, "78999"); });
  part(() => {
    poly([[11, 22 + b], [13, 10 + b], [22, 5 + b], [34, 6 + b], [41, 14 + b], [41, 23 + b], [36, 15 + b], [30, 13 + b], [28, 17 + b], [24, 13 + b], [17, 15 + b], [13, 27 + b]], "C");
    line(16, 11 + b, 24, 8 + b, "D"); line(29, 8 + b, 36, 12 + b, "D"); line(22, 9 + b, 18, 13 + b, "E");
  });
  part(() => { ell(37, 11 + b, 3, 2.6, "XYZ"); dot(37, 11 + b, "p"); });
  for (const x of [20, 32]) {
    line(x - 2, 23 + b, x, 21 + b, "K"); line(x, 21 + b, x + 2, 23 + b, "K");
  }
  ell(17, 27 + b, 2.6, 1.6, "Y"); ell(35, 27 + b, 2.6, 1.6, "Y");
  ell(26, 29 + b, 4, 3.4, "a", "789"); ell(26, 31 + b, 2.6, 1.4, "e", "a"); rect(23, 25 + b, 7, 3, "9", "a");
  // 指人形の腕
  part(() => { seg(34, 36, 43, 46, 4.4, 3.4, "o"); seg(43, 46, 51, 43, 3.4, 3, "o"); line(35, 33, 43, 42, "p"); });
  part(() => { ell(52, 42, 4.2, 4, "789"); });
  // うさぎの指人形
  const dx = -Math.round(bow * 6), dy = Math.round(bow * 6);
  part(() => { poly([[49, 30], [56, 30], [57, 41], [48, 41]], "O"); line(50, 32, 50, 40, "P"); line(48, 40, 57, 40, "N"); });
  for (const [ox, lean] of [[-4, -2], [4, 3]]) {
    part(() => {
      const bx = 53 + ox * 0.8 + dx, by = 20 + dy;
      const ex = bx + lean - bow * 6, ey = by - 11 + bow * 8;
      seg(bx, by, ex, ey, 2.6, 2.2, "v");
      seg(bx + (ex - bx) * 0.2, by + (ey - by) * 0.2, ex, ey + 1, 1, 0.8, "Y");
    });
  }
  part(() => {
    const x = 53 + dx, y = 24 + dy;
    ell(x, y, 8, 7, "tuvWW");
    if (bow > 0.5) { line(x - 5, y + 1, x - 3, y + 1, "K"); line(x + 1, y + 1, x + 3, y + 1, "K"); }
    else { rect(x - 4, y - 2, 2, 3, "K"); rect(x + 2, y - 2, 2, 3, "K"); dot(x - 4, y - 2, "W"); dot(x + 2, y - 2, "W"); }
    dot(x - 1, y + 2, "X"); dot(x, y + 2, "X"); dot(x - 2, y + 4, "a"); dot(x - 1, y + 3, "a"); dot(x, y + 3, "a"); dot(x + 1, y + 4, "a");
    dot(x - 5, y + 2, "Y"); dot(x + 4, y + 2, "Y");
  });
  if (bow > 0.4) { sparkle(61, 15, 2, "X", "Z"); sparkle(45, 10, 1, "o", "p"); }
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
return nursery_teacher_16bit;
},
function(){
const manga_artist_16bit = (() => {
  // 漫画家
  const S = 76, OX = 3, OY = 5, N = 48;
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
  const b = Math.round(Math.abs(wob(f, 8)));
  // 体
  part(() => {
    poly([[19, 33], [43, 33], [50, 50], [13, 50]], (x) => cyl(13, 50, "FGHI")(x));
    line(26, 34, 31, 40, "F"); line(36, 34, 31, 40, "F");
  });
  // 頭
  part(() => {
    ell(30, 19 + b, 16, 14, "1112");
    for (const [x, y, ex, ey] of [[18, 12, 11, 9], [23, 8, 20, 3], [33, 7, 36, 3], [42, 11, 49, 9], [45, 18, 50, 21]]) {
      seg(x, y + b, ex, ey + b, 3, 0.6, "1");
    }
    line(20, 9 + b, 30, 6 + b, "3");
  });
  part(() => {
    ell(30, 23 + b, 12.5, 11, "78999");
    poly([[18, 18 + b], [42, 18 + b], [39, 20 + b], [35, 17 + b], [31, 21 + b], [27, 17 + b], [22, 20 + b]], "1");
  });
  part(() => {
    rect(16, 13 + b, 29, 4, cyl(16, 44, "bcde"));
    ell(16, 15 + b, 2.6, 2.6, "cde");
    poly([[15, 16 + b], [7, 20 + b + Math.round(wob(f, 4))], [11, 23 + b]], "c");
  });
  // 眼鏡
  for (const x of [24, 36]) {
    ell(x, 24 + b, 5.6, 5, "K"); ell(x, 24 + b, 4.4, 3.8, "P");
    rect(x - 1, 23 + b, 3, 3, "K"); dot(x - 1, 23 + b, "W");
    const g = (f % 24) - 4;
    if (g > -4 && g < 4) { line(x + g - 1, 26 + b, x + g + 2, 22 + b, "W", "PK"); }
  }
  line(29, 23 + b, 31, 23 + b, "K");
  ell(19, 30 + b, 2, 1.3, "Y"); ell(41, 30 + b, 2, 1.3, "Y");
  line(27, 31 + b, 29, 30 + b, "a"); line(29, 30 + b, 31, 31 + b, "a"); line(31, 31 + b, 33, 30 + b, "a");
  // 机
  part(() => {
    poly([[8, 44], [58, 44], [65, 55], [3, 55]], (x, y) => (y > 52 ? "D" : "E"));
    line(10, 45, 56, 45, "j");
    rect(3, 55, 63, 4, "C"); line(3, 55, 65, 55, "j");
    rect(6, 59, 5, 4, "B"); rect(57, 59, 5, 4, "B");
  });
  // 原稿
  part(() => {
    poly([[17, 45], [40, 45], [43, 55], [14, 55]], "v");
    line(20, 47, 27, 47, "1"); line(27, 47, 27, 50, "1"); line(19, 50, 27, 50, "1"); line(20, 47, 19, 50, "1");
    line(30, 47, 38, 47, "1"); line(38, 47, 39, 50, "1");
    line(19, 52, 34, 52, "3"); ell(23, 49, 1.4, 1.2, "2");
  });
  // めくれる原稿の束
  const t = f % 24;
  part(() => { poly([[46, 47], [58, 47], [60, 54], [46, 54]], "5"); poly([[46, 46], [57, 46], [59, 52], [46, 52]], "v"); line(48, 48, 55, 48, "3"); line(48, 50, 56, 50, "3"); });
  if (t < 14) {
    const u = t / 14, a = u * Math.PI;
    part(() => {
      const ex = 52 + Math.cos(a) * 9, ey = 46 - Math.sin(a) * 22;
      poly([[50, 47], [ex, ey], [ex + 4, ey + 7], [55, 52]], "W");
      line(51, 47, ex, ey + 2, "4"); line(53, 49, ex + 2, ey + 5, "4");
    });
  }
  // ペンを走らせる手
  const hx = 34 + Math.round(wob(f, 8) * 4), hy = 46 + Math.round(wob(f, 16) * 1);
  part(() => { seg(44, 36, 49, 44, 4.4, 3.6, "H"); seg(49, 44, hx + 4, hy + 1, 3.6, 2.8, "H"); line(45, 33, 51, 42, "I"); });
  part(() => { seg(hx - 4, hy + 5, hx + 2, hy - 10, 1.3, 1.3, "L"); line(hx - 1, hy - 3, hx + 2, hy - 10, "N"); dot(hx - 4, hy + 6, "K"); });
  part(() => { ell(hx + 1, hy, 4.4, 3.8, "789"); line(hx - 2, hy - 1, hx + 1, hy - 2, "9"); line(hx - 2, hy + 2, hx + 1, hy + 2, "7"); });
  part(() => { seg(18, 36, 13, 47, 4.2, 3.4, "H"); ell(16, 48, 4.2, 3, "789"); });
  for (const off of [0, 12]) {
    const s = (f + off) % 24;
    if (s < 14) {
      const d = off ? 1 : -1;
      const x = 30 + d * (19 + s * 0.6), y = 16 - Math.sin(s / 14 * Math.PI) * 6 + s * 0.4;
      glint(x, y - 2, "N"); glint(x - 1, y - 1, "N"); glint(x, y - 1, "P"); glint(x + 1, y - 1, "N");
      glint(x - 1, y, "N"); glint(x, y, "O"); glint(x + 1, y, "N"); glint(x, y + 1, "N");
    }
  }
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
return manga_artist_16bit;
},
function(){
const zashiki_warashi_16bit = (() => {
  // 座敷童子
  const S = 72, OX = 2, OY = 3, N = 48;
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
  const pale = f % 24 >= 14 && f % 24 < 22;
  const float = Math.round(wob(f, 2) * 1.2);
  const t = f % 24;
  const bounce = Math.round(Math.sin(t / 24 * Math.PI) * 13);
  const squash = t < 2 || t > 22 ? 1 : 0;
  const red = pale ? "cdeYZ" : "abcde";
  const hair = pale ? "2334" : "1112";
  const skin = pale ? "899vv" : "78999";
  const Y0 = float;
  // ほのかな光と人魂
  for (let k = 0; k < 18; k++) {
    const a = k * Math.PI / 9 + f * Math.PI * 2 / N;
    if ((k + Math.floor(f / 3)) % 3 === 0) aura(32 + Math.cos(a) * 27, 34 + Math.sin(a) * 28, pale ? "T" : "O");
  }
  for (const [x, y, ph] of [[9, 14, 0], [58, 22, 3]]) {
    const by = y + Math.round(wob(f, 2, ph) * 3);
    part(() => { ell(x, by, 3.4, 3.4, "RSTU"); seg(x, by - 2, x + Math.round(wob(f, 4, ph) * 2), by - 8, 2.2, 0.5, "T"); });
  }
  // 素足
  for (const x of [25, 39]) {
    part(() => { rect(x - 2, 52 + Y0, 5, 6, skin[1]); ell(x, 59 + Y0, 4.5, 2.6, skin.slice(1, 4)); });
  }
  // 着物
  part(() => { poly([[23, 34 + Y0], [41, 34 + Y0], [47, 55 + Y0], [17, 55 + Y0]], (x) => cyl(17, 47, pale ? "OPPU" : "MNOO")(x)); line(19, 51 + Y0, 45, 51 + Y0, "v"); for (let x = 22; x < 45; x += 6) dot(x, 53 + Y0, "v"); });
  // ちゃんちゃんこ
  part(() => {
    poly([[22, 33 + Y0], [29, 33 + Y0], [31, 40 + Y0], [31, 49 + Y0], [17, 49 + Y0]], (x) => cyl(17, 47, red)(x));
    poly([[35, 33 + Y0], [42, 33 + Y0], [47, 49 + Y0], [33, 49 + Y0], [33, 40 + Y0]], (x) => cyl(17, 47, red)(x));
    line(29, 34 + Y0, 31, 40 + Y0, "v"); line(31, 40 + Y0, 31, 48 + Y0, "v"); line(35, 34 + Y0, 33, 40 + Y0, "v"); line(33, 40 + Y0, 33, 48 + Y0, "v");
    for (const [x, y] of [[22, 45], [26, 38], [40, 40], [42, 46]]) { dot(x, y + Y0, "p"); dot(x + 1, y + Y0, "p"); dot(x, y + 1 + Y0, "p"); }
  });
  // 後ろ髪と顔
  part(() => { ell(32, 19 + Y0, 17, 15, hair); rect(15, 19 + Y0, 35, 13, hair[1]); });
  part(() => { ell(32, 23 + Y0, 13, 11.5, skin); });
  part(() => {
    poly([[18, 16 + Y0], [22, 9 + Y0], [42, 9 + Y0], [47, 16 + Y0], [47, 19 + Y0], [18, 19 + Y0]], hair[1]);
    rect(15, 17 + Y0, 5, 15, hair[1]); rect(45, 17 + Y0, 5, 15, hair[1]);
    for (let x = 23; x <= 43; x += 5) line(x, 17 + Y0, x, 19 + Y0, hair[0]);
    line(22, 9 + Y0, 30, 7 + Y0, hair[3]); line(34, 7 + Y0, 40, 9 + Y0, hair[3]); line(21, 12 + Y0, 27, 10 + Y0, "4");
    line(16, 20 + Y0, 16, 27 + Y0, hair[3]);
  });
  part(() => { ell(45, 11 + Y0, 3, 2.6, red); });
  const look = bounce > 7;
  for (const x of [25, 36]) {
    rect(x, 22 + Y0, 4, 5, "K"); dot(x, 22 + Y0 + (look ? 0 : 1), "W"); dot(x + 1, 22 + Y0 + (look ? 0 : 1), "W"); dot(x + 2, 25 + Y0, "2");
  }
  ell(22, 29 + Y0, 2.6, 1.6, "Y"); ell(43, 29 + Y0, 2.6, 1.6, "Y");
  line(30, 29 + Y0, 32, 31 + Y0, "a"); line(32, 31 + Y0, 34, 29 + Y0, "a");
  // 毬
  const my = 45 + Y0 - bounce + squash;
  part(() => {
    const rx = 9 + squash, ry = 9 - squash;
    ell(32, my, rx, ry, "bcdee");
    for (let k = -8; k <= 8; k++) {
      const w = Math.sqrt(Math.max(0, 1 - (k / 9) ** 2));
      dot(32 + k, my + 3 * w, "p", "bcde"); dot(32 + k, my - 3 * w, "H", "bcde");
      dot(32 + 4 * w, my + k, "v", "bcde"); dot(32 - 4 * w, my + k, "v", "bcde");
    }
    ell(32, my, 2, 2, "opq"); dot(29, my - 6, "W"); dot(28, my - 5, "Z");
  });
  // 腕と手
  const hy = 47 + Y0 - Math.round(bounce * 0.35);
  for (const d of [-1, 1]) {
    part(() => { seg(32 + d * 11, 36 + Y0, 32 + d * 14, hy - 2, 3.8, 4.2, red[2]); line(32 + d * 12, 36 + Y0, 32 + d * 15, hy - 4, red[3]); });
    part(() => { ell(32 + d * 11, hy + 2, 3.4, 3.2, skin.slice(1, 4)); });
  }
  if (pale) { sparkle(52, 44, 2, "T", "U"); sparkle(11, 38, 1, "T", "U"); }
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
return zashiki_warashi_16bit;
},
function(){
const genbu_tortoise_16bit = (() => {
  // 玄武
  const S = 68, OX = 0, OY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const w = sin(ph * 2);
  // 奥の脚と蛇の首
  seg(24, 48, 22, 56, 4, 3.5, "opq");
  seg(49, 47, 52, 54, 4, 3.5, "opq");
  const neck = [[50, 40], [57, 31], [53 + w, 22], [42 - w, 21], [35 + w, 16], [31 + w, 13]];
  layer(() => {
    chain(neck, 3.6, 3, "RSTU");
    for (let k = 1; k < 5; k++) px(neck[k][0], neck[k][1], "U");
  });
  // 蛇の頭
  const hx = R(28 + w), hy = 12;
  layer(() => {
    ell(hx, hy, 6.5, 4.8, "RSTTU");
    ell(hx - 4, hy + 1, 3.5, 2.6, "STU");
  });
  px(hx - 1, hy - 2, "h"); px(hx - 1, hy - 1, "I"); px(hx - 2, hy - 2, "h");
  px(hx - 6, hy, "R"); line(hx - 6, hy + 2, hx - 2, hy + 2, "R");
  if (t % 12 < 6) {
    const len = t % 12 < 2 || t % 12 > 3 ? 3 : 5;
    for (let k = 0; k < len; k++) glint(hx - 8 - k, hy + 2, "d");
    glint(hx - 8 - len, hy + 1, "d"); glint(hx - 8 - len, hy + 3, "d");
  }
  // 甲羅
  layer(() => {
    for (let y = 24; y <= 47; y++) {
      for (let x = 12; x <= 56; x++) {
        const nx = (x - 35) / 21, ny = (y - 47) / 22, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, tone("IopqS", -0.3 * nx - 0.5 * ny + 0.5 * Math.sqrt(1 - d)));
      }
    }
    const hex = [[28, 33], [39, 33], [44, 40], [34, 42], [23, 40]];
    line(28, 33, 39, 33, "I"); line(39, 33, 43, 39, "I"); line(43, 39, 37, 44, "I");
    line(37, 44, 28, 44, "I"); line(28, 44, 23, 39, "I"); line(23, 39, 28, 33, "I");
    line(28, 33, 24, 28, "I"); line(39, 33, 43, 28, "I"); line(43, 39, 53, 39, "I");
    line(23, 39, 15, 40, "I"); line(33, 33, 33, 25, "I");
    line(29, 34, 36, 34, "r"); line(24, 39, 27, 35, "q"); px(hex[1][0] - 1, 34, "s");
  });
  layer(() => {
    seg(16, 47, 54, 47, 2.6, 2.6, "oqrs");
    for (let x = 20; x < 54; x += 6) line(x, 46, x, 49, "o");
  });
  // 胴に巻き付く蛇
  layer(() => {
    chain([[57, 33], [50, 39 + w], [40, 38], [31, 36 - w], [22, 31], [17, 33]], 2.4, 3.4, "RSTU");
    for (let x = 23; x < 52; x += 5) px(x, x < 33 ? 33 + R((x - 23) / 3) : 38, "h");
  });
  layer(() => chain([[55, 46], [60, 50], [59, 56], [55 + w * 2, 58]], 2.2, 0.8, "RSTU"));
  // 手前の脚
  layer(() => {
    seg(19, 49, 17, 56, 4.5, 4, "opqr");
    seg(43, 50, 45, 57, 4.5, 4, "opqr");
    for (const x of [14, 17, 20, 42, 45, 48]) px(x, x > 30 ? 60 : 59, "X");
  });
  // 亀の頭
  layer(() => {
    seg(19, 45, 13, 42, 4, 4, "opqr");
    ell(12, 41, 7, 6, "opqrs");
  });
  if (t % 24 > 20) line(8, 39, 11, 39, "I");
  else { rect(8, 38, 3, 3, "h"); rect(9, 38, 1, 3, "I"); px(8, 38, "W"); }
  line(6, 44, 12, 45, "o"); px(6, 41, "o");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return genbu_tortoise_16bit;
},
function(){
const quetzalcoatl_16bit = (() => {
  // ケツァルコアトル
  const S = 75, OX = 5, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const bob = R(1.6 * sin(ph));
  const flap = sin(ph * 2);
  const y = v => v + bob;
  // 翼
  function wing(sx, dir) {
    const lift = R(flap * 5);
    const X = v => sx + dir * v;
    layer(() => {
      for (let k = 4; k >= 0; k--) {
        const ex = X(25 - k * 3.6), ey = y(13 - lift + k * 7);
        seg(X(7), y(27 - lift * 0.4 + k * 1.5), ex, ey, 4, 2, ["opqr", "abcde"][k % 2]);
        px(ex, ey, "h");
      }
    });
    layer(() => {
      poly([[X(1), y(33)], [X(5), y(21 - lift * 0.5)], [X(17), y(15 - lift)], [X(26), y(11 - lift)], [X(18), y(23 - lift * 0.6)], [X(11), y(32)]], "q");
      seg(X(4), y(23 - lift * 0.5), X(24), y(12 - lift), 2, 1, "qrs");
      for (let k = 0; k < 3; k++) line(X(7 + k * 4), y(26 - k * 3 - lift * 0.5), X(10 + k * 4), y(22 - k * 3 - lift * 0.7), "s");
    });
  }
  wing(36, 1);
  wing(28, -1);
  // とぐろ
  layer(() => {
    chain([[14, y(53)], [22, y(59)], [42, y(60)], [52, y(54)], [46, y(48)]], 2.2, 5, "opqrs");
    for (let k = 0; k < 6; k++) line(22 + k * 4, y(61), 24 + k * 4, y(62), "h");
  });
  layer(() => {
    chain([[46, y(48)], [30, y(52)], [19, y(47)], [24, y(41)], [36, y(41)]], 5, 5, "opqrs");
    for (let k = 0; k < 5; k++) line(22 + k * 5, y(50), 24 + k * 5, y(52), "h");
    for (let k = 0; k < 4; k++) line(25 + k * 6, y(46), 27 + k * 6, y(47), "c");
  });
  // 尾の羽飾り
  layer(() => {
    seg(14, y(53), 7, y(46 + flap * 2), 2.5, 1, "abcde");
    seg(14, y(53), 6, y(53 + flap), 2.5, 1, "fghi");
    seg(14, y(53), 9, y(59), 2.2, 1, "opqr");
  });
  layer(() => {
    chain([[36, y(41)], [41, y(34)], [35, y(28)], [30, y(22)]], 5, 4.2, "opqrs");
    chain([[33, y(41)], [38, y(34)], [32, y(28)], [28, y(24)]], 1.8, 1.8, "ghi");
  });
  // 首まわりの羽飾り
  layer(() => {
    for (let k = 0; k < 7; k++) {
      const a = -1.9 + k * 0.52 + 0.08 * sin(ph * 3 + k);
      seg(30, y(20), 30 + cos(a) * 14, y(20 + sin(a) * 13), 3, 1.2, ["abcde", "fghi", "bcde"][k % 3]);
    }
  });
  layer(() => {
    ell(27, y(19), 8, 7, "opqrs");
    ell(19, y(21), 6.5, 4.5, "pqrs");
  });
  const open = t % 24 < 8;
  if (open) {
    layer(() => seg(25, y(26), 15, y(28), 2.6, 1.6, "opq"));
    line(15, y(25), 24, y(24), "a"); px(16, y(24), "W"); px(20, y(24), "W");
  } else line(13, y(23), 25, y(23), "o");
  rect(24, y(16), 4, 4, "h"); rect(25, y(16), 2, 4, "I"); px(24, y(16), "W");
  line(22, y(15), 29, y(14), "o"); px(14, y(19), "o");
  spark(52, y(56), t % 24 < 12 ? 2 : 1, "i", "h");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return quetzalcoatl_16bit;
},
function(){
const gnome_fairy_16bit = (() => {
  // 大地の小人ノーム
  const S = 74, OX = 4, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const hop = t % 24 < 12 ? R(sin((t % 12) * PI / 12) * 2) : 0;
  const tip = R(3 * sin(ph * 2));
  const y = v => v - hop;
  // つるはし
  layer(() => seg(19, y(50), 52, y(19), 1.8, 1.8, "zABC"));
  layer(() => {
    chain([[52, y(19)], [45, y(12)], [36, y(10)]], 3, 0.6, "DEFGH");
    chain([[52, y(19)], [59, y(26)], [61, y(36)]], 3, 0.6, "DEFG");
    ell(52, y(19), 3.6, 3.6, "DEFGH");
  });
  // 脚とブーツ
  layer(() => {
    ell(25, 59, 7, 3.8, "yzAB");
    ell(40, 59, 7, 3.8, "yzAB");
  });
  // 胴
  layer(() => {
    poly([[22, y(37)], [43, y(37)], [47, 57 - hop], [18, 57 - hop]], (x) => x < 25 ? "r" : x > 39 ? "p" : "q");
    rect(19, y(51), 28, 3, "z");
    rect(30, y(51), 5, 3, "h");
  });
  // 顔
  layer(() => {
    ell(20, y(30), 3.5, 4, "klm");
    ell(44, y(30), 3.5, 4, "jkl");
    ell(32, y(29), 12, 9, "klmmn");
  });
  // ひげ
  layer(() => {
    poly([[20, y(32)], [44, y(32)], [44, y(41)], [39, y(47)], [35, y(46)], [32, y(52)], [28, y(46)], [24, y(47)], [20, y(40)]], (x, yy) => x + yy - y(0) < 62 ? "W" : x > 39 ? "F" : "H");
    ell(22, y(37), 4, 4, "GHW");
    ell(42, y(37), 4, 4, "FGH");
    line(26, y(40), 28, y(46), "G"); line(33, y(42), 32, y(49), "G"); line(38, y(39), 36, y(45), "G");
  });
  layer(() => {
    ell(26, y(34), 6.5, 3, "GHW");
    ell(38, y(34), 6.5, 3, "GHW");
  });
  layer(() => ell(32, y(31), 4, 3.6, "jkeP"));
  if (t % 24 > 20) { line(25, y(27), 28, y(27), "J"); line(36, y(27), 39, y(27), "J"); }
  else {
    rect(25, y(25), 4, 4, "I"); rect(35, y(25), 4, 4, "I");
    rect(25, y(25), 2, 2, "W"); rect(35, y(25), 2, 2, "W");
  }
  // 帽子
  layer(() => {
    poly([[18, y(20)], [23, y(13)], [28, y(8)], [34 + tip, y(5)], [34, y(9)], [40, y(12)], [46, y(20)]], (x, yy) => x < 26 ? "d" : x > 37 ? "b" : "c");
    seg(34, y(7), 36 + tip * 1.6, y(5), 2.6, 1.6, "bcde");
    seg(18, y(19), 46, y(19), 2, 2, "abcde");
    line(26, y(14), 29, y(10), "e");
  });
  // 手
  layer(() => ell(20, y(46), 4, 4, "klmn"));
  layer(() => ell(44, y(45), 3.5, 3.5, "jklm"));
  // きのこ
  function shroom(x, base, rx, grow) {
    layer(() => {
      seg(x, base - 1, x, base - 4 - grow, 2, 1.8, "VXY");
      ell(x, base - 6 - grow, rx, 3.6, "abcde");
      px(x - 2, base - 7 - grow, "W"); px(x + 1, base - 8 - grow, "W"); px(x + 2, base - 5 - grow, "Y");
    });
  }
  shroom(10, 62, 6, R(1 + sin(ph)));
  shroom(55, 62, 6.5, R(1 - sin(ph)) * 2);
  shroom(49, 62, 3.5, -1);
  rect(5, 62, 55, 1, (x) => x % 5 < 2 ? "r" : "q");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return gnome_fairy_16bit;
},
function(){
const greenhouse_vinyl_16bit = (() => {
  // ビニールハウス
  const S = 71, OX = 2, OY = -5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const fl = x => R(sin(ph * 2 + x * 0.3) * 0.9);
  // 地面
  poly([[5, 52], [26, 62], [63, 49], [42, 41]], (x, y) => (x + y * 2) % 7 < 2 ? "z" : "A");
  // 側面の膜
  const front = [20, 37], rise = a => [front[0] + cos(a) * 15, 55 - sin(a) * 27];
  layer(() => {
    for (let x = 20; x <= 61; x++) {
      const k = (x - 20) / 41;
      const top = 28 - k * 9 + (k > 0.05 && k < 0.95 ? fl(x) : 0);
      for (let y = R(top); y <= R(56 - k * 9); y++) {
        const q = (y - top) / (56 - k * 9 - top);
        let c = q < 0.14 ? "W" : q < 0.34 ? "H" : (x + y) % 2 ? "G" : "x";
        if (q >= 0.34 && (x + y) % 2 === 0) c = q > 0.8 ? "p" : "x";
        px(x, y, c);
      }
    }
    // 中に並ぶ苺
    for (let row = 0; row < 2; row++) {
      for (let x = 36 + row * 2; x < 59; x += 6) {
        const y = R(50 - (x - 20) * 0.22 - row * 7);
        rect(x - 2, y - 1, 5, 2, "q"); px(x - 1, y - 2, "r"); px(x + 1, y - 2, "r");
        rect(x - 1, y + 1, 3, 2, "c"); px(x, y + 3, "b"); px(x - 1, y + 1, "e");
      }
    }
  });
  // 骨組み
  for (const k of [0.34, 0.67, 1]) {
    const x = 20 + k * 41, top = 28 - k * 9, base = 56 - k * 9;
    line(x, top + 1, x + 1, top + 8, "F"); line(x + 1, top + 8, x + 1, base, "F");
  }
  line(21, 29, 60, 20, "W");
  // 正面の入口
  layer(() => {
    poly([[5, 55], [5, 43], [8, 35], [13, 30], [20, 28], [27, 30], [32, 35], [35, 43], [35, 55]], (x, y) => y < 37 ? "H" : "o");
    poly([[9, 55], [9, 43], [13, 36], [20, 33], [27, 36], [31, 43], [31, 55]], (x, y) => y > 48 ? "z" : "R");
    // 入口の奥の苺の列
    for (const [x, y] of [[13, 46], [20, 43], [27, 46], [12, 52], [28, 52]]) {
      ell(x, y, 3.5, 2.5, "pqrs");
      rect(x - 1, y + 1, 2, 3, "c"); px(x - 1, y + 1, "P");
    }
    line(20, 29, 20, 55, "F");
  });
  for (let k = 0; k < 12; k++) {
    const a = rise(k * PI / 12), b = rise((k + 1) * PI / 12);
    seg(a[0], a[1], b[0], b[1], 1.4, 1.4, "EGW");
  }
  // 朝露のきらめき
  const dew = [[26, 31], [45, 26], [55, 31], [10, 36]];
  const n = Math.floor(t / 12);
  spark(dew[n][0], dew[n][1], t % 12 < 3 || t % 12 > 8 ? 1 : 3, "x", "w");
  glint(dew[(n + 2) % 4][0], dew[(n + 2) % 4][1], "w");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return greenhouse_vinyl_16bit;
},
function(){
const thatched_tea_stall_16bit = (() => {
  // 峠の茶屋
  const S = 76, OX = 0, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const wave = x => R(sin(ph * 2 - x * 0.7) * 1.4);
  // 店の奥と柱
  layer(() => {
    rect(12, 26, 30, 28, (x, y) => y < 32 ? "y" : x % 8 === 0 ? "y" : "z");
    rect(19, 33, 24, 10, (x, y) => y % 5 === 4 ? "B" : "y");
    for (const x of [22, 30, 38]) { rect(x, 35, 4, 3, "X"); rect(x + 1, 34, 2, 1, "V"); }
  });
  layer(() => {
    rect(14, 25, 3, 34, (x) => x === 14 ? "C" : "A");
    rect(39, 25, 3, 34, (x) => x === 39 ? "B" : "z");
  });
  // 茅葺き屋根
  layer(() => {
    poly([[5, 29], [12, 10], [38, 10], [46, 29]], (x, y) => {
      const s = (x * 3 + Math.floor(y / 6) * 2) % 5;
      return y % 6 === 4 ? "f" : s === 0 ? "g" : s === 3 && y < 24 ? "i" : y > 24 ? "g" : "h";
    });
    seg(13, 10, 37, 10, 3, 3, "yzAB");
    for (let x = 16; x < 37; x += 7) line(x, 8, x, 12, "y");
    for (let x = 7; x < 46; x += 3) line(x, 29, x, 30, "f");
  });
  // 旗布
  layer(() => rect(5, 31, 2, 30, "A"));
  layer(() => {
    for (let x = 7; x <= 14; x++) {
      const d = R(wave(x) * (x - 7) / 6);
      rect(x, 32 + d, 1, 16, (xx, y) => y - d < 35 ? "H" : y - d > 45 ? "H" : xx > 11 ? "t" : "u");
      if (x > 8 && x < 13) rect(x, 38 + d, 1, 3, "H");
    }
  });
  // 毛氈の腰掛け
  layer(() => {
    rect(17, 51, 30, 3, "e");
    rect(17, 54, 30, 4, (x) => x % 6 === 0 ? "b" : "c");
    for (const x of [19, 43]) rect(x, 58, 3, 5, "z");
  });
  // 急須と湯呑み
  layer(() => {
    ell(26, 48, 5, 3.8, "pqrs");
    seg(30, 47, 34, 45, 1.3, 1, "qr");
    rect(25, 43, 3, 2, "p"); line(20, 46, 20, 49, "q");
  });
  layer(() => { rect(36, 47, 4, 4, "X"); rect(36, 47, 4, 1, "q"); });
  for (let k = 0; k < 3; k++) {
    const u = ((t + k * 8) % 24) / 24;
    const x = 34 + sin(u * 6 + k) * 2, y = 43 - u * 11;
    glint(x, y, "W"); glint(x, y - 1, "H");
    if (u < 0.6) glint(x + 1, y, "G");
  }
  // 野点傘
  layer(() => rect(51, 22, 2, 41, "A"));
  layer(() => {
    poly([[33, 34], [38, 24], [45, 18], [52, 16], [59, 18], [66, 24], [71, 34]], (x, y) => {
      const s = (x - 52) / (y - 13);
      return Math.floor(s * 2.6 + 30) % 2 ? (x < 52 ? "d" : "c") : (x < 52 ? "c" : "b");
    });
    line(34, 33, 70, 33, "a");
    for (let x = 36; x < 70; x += 4) px(x, 33, "h");
    for (let x = 36; x < 70; x += 4) line(x, 34, x, 35, "c");
    rect(50, 13, 4, 3, "h"); px(50, 13, "i");
  });
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return thatched_tea_stall_16bit;
}
]);
