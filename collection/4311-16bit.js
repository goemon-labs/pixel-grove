window.pixelBatch("4311-16bit",[
function(){
const musk_ox_16bit = (() => {
  // ジャコウウシ
  const S = 76, OX = 4, OY = 0, N = 48;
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
  const wind = k => Math.round(1.6 * wob(f, 3, k));
  // 脚
  for (const [x, r] of [[25, "st"], [34, "tu"], [48, "st"], [56, "tu"]]) {
    part(() => { rect(x, 50, 5, 11, cyl(x, x + 4, r)); rect(x - 1, 60, 6, 3, "1"); dot(x, 60, "2"); });
  }
  // 胴と長い毛
  part(() => {
    ell(40, 32, 23, 19, "ABBCD");
    ell(31, 26, 14, 15, "ABCCD");
    for (let x = 19; x <= 61; x += 3) {
      const len = 52 + ((x * 7) % 5);
      seg(x + 1, 34, x + wind(x * 0.2), len, 2.6, 0.7, x % 2 ? "B" : "A");
    }
    for (let x = 21; x <= 60; x += 5) {
      line(x, 36 + (x % 3), x - 1 + wind(x * 0.2), 49 + (x % 4), "C", "AB");
    }
    ell(46, 22, 12, 6, "DDEE", "ABCD");
    for (let k = 0; k < 16; k++) {
      const x = 22 + (k * 13) % 37, y = 19 + (k * 7) % 20;
      line(x, y, x + 2, y + 3, k % 2 ? "A" : "D", "BC");
    }
  });
  // しっぽ
  part(() => seg(61, 29, 63 + wind(2) * 0.5, 42, 2.4, 0.8, "B"));
  const nod = Math.round(wob(f, 1));
  // 頭
  part(() => {
    ell(19, 32 + nod, 11, 13, "ABBC");
    for (let x = 11; x <= 27; x += 3) seg(x, 38 + nod, x + wind(x) * 0.6, 50 + nod + (x % 4), 2, 0.6, "A");
  });
  part(() => {
    ell(17, 39 + nod, 6.5, 6.5, "123");
    ell(17, 42 + nod, 5.5, 3.5, "34");
    dot(14, 42 + nod, "K"); dot(15, 42 + nod, "K"); dot(19, 42 + nod, "K"); dot(20, 42 + nod, "K");
    line(14, 45 + nod, 20, 45 + nod, "1");
  });
  for (const ex of [12, 22]) {
    part(() => { rect(ex, 31 + nod, 3, 3, "K"); dot(ex, 31 + nod, "W"); });
  }
  // 曲がった角
  const horn = dir => part(() => {
    const X = v => 17 + dir * v;
    seg(X(1), 22 + nod, X(9), 26 + nod, 3.8, 3.2, "t");
    seg(X(9), 26 + nod, X(12), 34 + nod, 3.2, 2.2, "t");
    seg(X(12), 34 + nod, X(14), 34 + nod, 2.2, 1.6, "u");
    seg(X(14), 34 + nod, X(14), 27 + nod, 1.6, 0.6, "v");
    line(X(1), 20 + nod, X(8), 23 + nod, "v", "t");
    line(X(3), 20 + nod, X(3), 25 + nod, "s", "tv"); line(X(6), 22 + nod, X(5), 27 + nod, "s", "tv");
  });
  horn(-1); horn(1);
  part(() => { ell(17, 22 + nod, 4.5, 3.6, "stu"); line(17, 19 + nod, 17, 25 + nod, "s"); });
  // 白い息
  const t = f % 24;
  if (t < 16) {
    puff(12 - t * 0.4, 47 + nod + t * 0.35, 2.2 + t * 0.14);
    if (t > 5) puff(13 - (t - 6) * 0.45, 44 + nod, 2);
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
return musk_ox_16bit;
},
function(){
const japanese_pika_16bit = (() => {
  // エゾナキウサギ
  const S = 74, OX = 4, OY = 4, N = 48;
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
  // 岩
  part(() => {
    poly([[4, 56], [9, 48], [20, 45], [40, 46], [55, 44], [63, 52], [61, 62], [8, 63]], "3");
    poly([[9, 48], [20, 45], [40, 46], [55, 44], [58, 49], [38, 52], [18, 51]], "4");
    line(12, 48, 22, 46, "5"); line(38, 47, 54, 46, "5");
    poly([[44, 52], [63, 52], [61, 62], [40, 63]], "2");
    line(18, 51, 24, 62, "2"); line(38, 52, 44, 63, "1"); line(24, 57, 32, 56, "2");
    for (const [x, y] of [[8, 55], [11, 58], [53, 45], [56, 47], [30, 60], [50, 57]]) {
      ell(x, y, 3, 2, "GHI");
    }
  });
  const t = f % 24;
  const hop = t < 12 ? Math.round(5 * Math.sin(t / 12 * Math.PI)) : 0;
  const call = t >= 2 && t < 11;
  const Y0 = -hop;
  part(() => {
    ell(41, 36 + Y0, 18, 14, "BCDE");
    ell(36, 42 + Y0, 11, 8, "Etu", "BCDE");
    for (let k = 0; k < 18; k++) {
      const x = 32 + (k * 7) % 24, y = 26 + (k * 5) % 17 + Y0;
      line(x, y, x + 1, y + 1, k % 2 ? "C" : "E", "CDE");
    }
  });
  part(() => { ell(50, 46 + Y0, 8, 4, "CDE"); ell(56, 47 + Y0, 3, 2, "tu"); });
  // 耳
  for (const [x, y] of [[17, 14], [35, 13]]) {
    part(() => {
      ell(x, y + Y0, 7, 7, "BCDj");
      ell(x, y + 1 + Y0, 4, 4, "67");
      dot(x - 1, y + Y0, "8"); dot(x + 1, y + 2 + Y0, "B");
    });
  }
  part(() => {
    ell(26, 27 + Y0, 15, 13, "BCDEj");
    ell(22, 34 + Y0, 9, 6, "Etuv", "BCDEj");
    line(30, 16 + Y0, 34, 19 + Y0, "E", "CD");
  });
  for (const x of [18, 32]) {
    if (call) { line(x - 2, 25 + Y0, x, 23 + Y0, "K"); line(x, 23 + Y0, x + 2, 25 + Y0, "K"); }
    else { ell(x, 24 + Y0, 3, 3.4, "K"); dot(x - 1, 23 + Y0, "W"); dot(x, 23 + Y0, "W"); dot(x + 1, 25 + Y0, "A"); }
  }
  ell(14, 31 + Y0, 2.4, 1.6, "Y"); ell(36, 31 + Y0, 2.4, 1.6, "Y");
  rect(23, 29 + Y0, 4, 2, "A"); dot(24, 31 + Y0, "A"); dot(25, 31 + Y0, "A");
  if (call) {
    part(() => { ell(25, 36 + Y0, 4, 4.5, "a"); ell(25, 38 + Y0, 2.6, 2, "Y"); dot(24, 33 + Y0, "v"); dot(26, 33 + Y0, "v"); });
  } else {
    line(22, 33 + Y0, 24, 32 + Y0, "A"); line(25, 32 + Y0, 27, 33 + Y0, "A");
  }
  for (const [a, b, c, d] of [[14, 31, 5, 29], [14, 33, 6, 35], [36, 33, 44, 36]]) line(a, b + Y0, c, d + Y0, "s");
  for (const x of [22, 36]) part(() => { ell(x, 46 + Y0, 4, 3, "DEu"); dot(x - 1, 47 + Y0, "B"); dot(x + 1, 47 + Y0, "B"); });
  if (call) {
    const r = t % 4 < 2 ? 0 : 1;
    for (const [a, b, c, d] of [[8, 19, 4, 16], [8, 25, 3, 25], [12, 13, 10, 8]]) {
      line(a - r, b + Y0 + 1, c - r, d + Y0 + 1, "N");
    }
    part(() => { ell(51, 14, 2.6, 2.2, "NOP"); line(53, 14, 53, 6, "N"); line(54, 6, 58, 9, "O"); });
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
return japanese_pika_16bit;
},
function(){
const horned_frog_16bit = (() => {
  // ベルツノガエル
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
  const t = f % 48;
  const open = t >= 20 && t < 36 ? Math.round(11 * Math.sin((t - 20) / 16 * Math.PI)) : 0;
  const puffT = t < 20 ? Math.round(3 * Math.abs(wob(f, 4))) : 0;
  const up = Math.round(open * 0.5);
  // 後ろ足
  for (const [x, d] of [[11, -1], [57, 1]]) {
    part(() => { ell(x, 52, 8, 8, "FGHI"); ell(x + d * 2, 59, 7, 3, "GHI"); dot(x - 2, 50, "C"); dot(x - 1, 50, "C"); dot(x + 2, 54, "C"); });
  }
  // 体
  part(() => {
    ell(34, 41, 27, 19, "FGHIJ");
  });
  const top = 39 - up;
  // 角と目
  const eyes = () => {
    for (const [cx, d] of [[18, -1], [50, 1]]) {
      part(() => {
        const y = 23 - up;
        poly([[cx - 5, y - 4], [cx + d * 7, y - 16], [cx + 5, y - 4]], "D");
        line(cx + d * 6, y - 14, cx - d, y - 6, "E");
        ell(cx, y, 9, 8.5, "GHIJ");
        ell(cx, y, 6, 5.5, "nop");
        rect(cx - 3, y - 1, 7, 3, "K"); rect(cx - 1, y - 3, 3, 7, "K", "nop");
        dot(cx - 3, y - 3, "W"); dot(cx - 2, y - 3, "W"); dot(cx - 3, y - 2, "W");
      });
    }
  };
  // 模様
  for (const [x, y, rx, ry] of [[34, 27, 4, 8], [13, 36, 6, 4], [55, 36, 6, 4], [24, 32, 4, 3], [45, 31, 4, 4]]) {
    ell(x, y - up, rx + 1, ry + 1, "J", "FGHIJ");
    ell(x, y - up, rx, ry, "BCD", "FGHIJ");
  }
  for (const [x, y] of [[29, 20], [40, 21], [9, 43], [59, 43], [20, 30], [49, 28]]) { dot(x, y - up, "C"); dot(x + 1, y - up, "D"); }
  eyes();
  dot(31, 33 - up, "F"); dot(37, 33 - up, "F");
  // のどと腹
  part(() => {
    ell(34, 52, 17 + puffT, 7 + puffT * 0.7, "stuvv");
    dot(27, 53, "s"); dot(40, 54, "s"); dot(33, 56, "s");
  });
  // 大きな口
  if (open > 1) {
    part(() => {
      ell(34, 42, 22, open + 1, "a");
      ell(34, 42 + open * 0.45, 13, Math.max(1, open * 0.5), "XY");
      ell(34, 42 - open * 0.3, 17, Math.max(1, open * 0.35), "A");
      for (let x = 16; x <= 52; x += 4) dot(x, 42 - Math.floor(open * Math.sqrt(Math.max(0, 1 - ((x - 34) / 22) ** 2))) + 1, "v", "aA");
    });
    for (let x = 12; x <= 56; x++) dot(x, 42 - (open + 1) * Math.sqrt(Math.max(0, 1 - ((x - 34) / 22.5) ** 2)) - 1, "J", "FGHIJBCD");
  } else {
    for (let x = 9; x <= 59; x++) {
      const y = 45 - Math.round(((x - 34) / 25) ** 2 * 7);
      dot(x, y, "K"); dot(x, y - 1, "J", "GHI"); dot(x, y + 1, "u", "FGHI");
    }
  }
  // 前足
  for (const x of [17, 51]) {
    part(() => {
      seg(x, 49, x, 59, 4.5, 3.5, "H");
      line(x - 2, 51, x - 2, 57, "I");
      for (const d of [-4, 0, 4]) { ell(x + d, 61, 2.4, 2, "HIJ"); }
    });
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
return horned_frog_16bit;
},
function(){
const blue_footed_booby_16bit = (() => {
  // アオアシカツオドリ
  const S = 70, OX = -2, OY = 0, N = 48;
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
  const s = wob(f, 3);
  const lL = Math.round(Math.max(0, s) * 9), lR = Math.round(Math.max(0, -s) * 9);
  const sway = Math.round(s * 1.4);
  // 尾
  part(() => { poly([[40, 36], [63, 49], [58, 50], [55, 47], [54, 51], [38, 45]], "B"); line(43, 40, 60, 48, "C"); });
  const leg = (x, lift, d) => {
    part(() => {
      seg(x, 43, x + d * lift * 0.4, 52 - lift * 0.5, 2.2, 1.8, "R");
      seg(x + d * lift * 0.4, 52 - lift * 0.5, x + d, 58 - lift, 1.8, 1.8, "R");
    });
    part(() => {
      const y = 57 - lift, cx = x + d;
      const tilt = lift > 2 ? 2 : 0;
      poly([[cx - 2, y - 1], [cx + 2, y - 1], [cx + 11, y + 6 - tilt], [cx + 6, y + 4], [cx + 3, y + 7], [cx, y + 4], [cx - 3, y + 7], [cx - 6, y + 4], [cx - 11, y + 6 - tilt], [cx - 7, y + 2]], "S");
      line(cx - 1, y, cx - 8, y + 4, "T"); line(cx, y, cx, y + 3, "T"); line(cx + 1, y, cx + 8, y + 4, "T");
      line(cx - 3, y + 1, cx - 3, y + 5, "R"); line(cx + 3, y + 1, cx + 3, y + 5, "R");
    });
  };
  leg(25, lL, -1);
  leg(43, lR, 1);
  // 体
  part(() => {
    ell(34 + sway, 33, 13, 16, "stuvW");
    ell(34 + sway, 24, 8, 10, "tuvW");
  });
  // 翼
  for (const d of [-1, 1]) {
    part(() => {
      const X = v => 34 + sway + d * v;
      const flap = Math.round(Math.abs(s) * 4);
      poly([[X(9), 23], [X(15), 28], [X(18 + flap), 45 - flap], [X(14 + flap), 43 - flap], [X(12), 48 - flap], [X(10), 36]], "C");
      line(X(10), 24, X(15), 32, "D"); line(X(15), 32, X(17 + flap), 43 - flap, "B"); line(X(12), 34, X(13), 45 - flap, "B");
      dot(X(12), 28, "E"); dot(X(13), 31, "E"); dot(X(11), 32, "B");
    });
  }
  // 頭
  const hx = 34 + sway * 2;
  part(() => {
    ell(hx, 14, 9, 9, "stuvW");
    for (let k = 0; k < 16; k++) {
      const x = hx - 6 + (k * 5) % 13, y = 6 + (k * 3) % 9;
      line(x, y, x, y + 2, k % 3 ? "D" : "C", "stuvW");
    }
  });
  for (const d of [-1, 1]) {
    part(() => { ell(hx + d * 5, 13, 2.6, 2.6, "nop"); rect(hx + d * 5 - 1, 12, 2, 3, "K"); dot(hx + d * 5 - 1, 12, "W"); });
  }
  part(() => {
    poly([[hx - 3, 14], [hx + 3, 14], [hx + 2, 22], [hx, 30], [hx - 2, 22]], "3");
    poly([[hx - 3, 14], [hx, 14], [hx, 29], [hx - 2, 22]], "4");
    line(hx - 1, 15, hx - 1, 20, "5"); line(hx, 19, hx, 28, "2");
  });
  if (f % 16 < 8) sparkle(11, 12, 2, "O", "P");
  else sparkle(57, 17, 2, "O", "P");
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
return blue_footed_booby_16bit;
},
function(){
const oriental_stork_16bit = (() => {
  // コウノトリ
  const S = 76, OX = 4, OY = 7, N = 48;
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
  const bend = t < 10 ? 0 : t < 20 ? ease((t - 10) / 10) : t < 36 ? 1 : t < 46 ? 1 - ease((t - 36) / 10) : 0;
  const clack = (t >= 20 && t < 36 && t % 4 < 2) || (t < 8 && t % 4 < 2);
  // 巣の奥
  ell(34, 56, 27, 7, "ABC");
  // 脚
  for (const [x, c] of [[37, "b"], [45, "d"]]) {
    part(() => {
      seg(x, 40, x - 2, 48, 1.4, 1.4, c); seg(x - 2, 48, x - 1, 55, 1.4, 1.4, c);
      ell(x - 2, 48, 1.9, 1.9, c);
    });
  }
  const mix = (a, b) => a + (b - a) * bend;
  const mx = mix(20, 25), my = mix(27, 18);
  // 黒い風切り羽
  part(() => {
    poly([[42, 29], [55, 32], [63, 42], [58, 42], [59, 46], [52, 44], [44, 42]], "1");
    line(46, 33, 61, 41, "2"); line(46, 37, 56, 43, "2"); line(48, 31, 55, 34, "3");
  });
  part(() => {
    ell(39, 33, 16, 11, "stuvW");
    seg(31, 34, mx, my, 5, 3.2, "v");
    line(34, 34, 48, 38, "t", "uvW"); line(37, 37, 46, 41, "s", "tuvW");
    dot(31, 36, "t"); dot(32, 37, "t");
  });
  // 首と頭
    const hx = mix(21, 33), hy = mix(14, 12);
  part(() => {
    seg(29, 33, mx, my, 5.5, 3.2, "v");
    seg(mx, my, hx, hy, 3.2, 3.2, "v");
    seg(29, 36, mx + 1, my + 3, 2.5, 1.2, "t", "v");
    ell(hx, hy, 5, 4.6, "uvW");
  });
  const ang = mix(Math.PI * 0.9, -Math.PI * 0.16);
  const bx = Math.cos(ang), by = Math.sin(ang);
  const beak = (turn, len, th) => part(() => {
    const a = ang + turn, cx = Math.cos(a), cy = Math.sin(a);
    seg(hx + bx * 4, hy + by * 4, hx + cx * len, hy + cy * len, th, 0.6, "1");
  });
  const openA = clack ? 0.2 : 0.03;
  beak(-openA, 17, 2.2);
  beak(openA, 15, 1.4);
  line(hx + bx * 6, hy + by * 6 - 1, hx + bx * 12, hy + by * 12 - 1, "3", "1");
  ell(hx + bx * 2, hy - 1, 3, 2.6, "cd");
  dot(hx + bx * 2, hy - 1, "K"); dot(hx + bx * 2 - 1, hy - 2, "W");
  // 巣の手前
  part(() => {
    for (let k = 0; k < 34; k++) {
      const x = 9 + (k * 17) % 46, y = 52 + (k * 7) % 9;
      const dx = 5 + (k % 4) * 2, dy = (k % 5) - 2;
      seg(x - dx / 2, y - dy / 2, x + dx, y + dy, 1.1, 1.1, ["C", "D", "B", "E", "C"][k % 5]);
    }
    line(5, 53, 14, 57, "D"); line(54, 58, 62, 52, "C");
  });
  if (clack) {
    const x = hx + bx * 17, y = hy + by * 17;
    for (const s of [-1, 1]) {
      const px = -by * s, py = bx * s;
      for (const k of [-2, 2]) line(x + px * 4 + bx * k, y + py * 4 + by * k, x + px * 6 + bx * k * 1.8, y + py * 6 + by * k * 1.8, "O");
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
return oriental_stork_16bit;
},
function(){
const japanese_bell_cricket_16bit = (() => {
  // スズムシ
  const S = 74, OX = 2, OY = 3, N = 48;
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
  const chirp = f % 24 < 18;
  const q = chirp ? (f % 2 ? 1 : -1) : 0;
  const raise = chirp ? 0 : 3;
  const legs = (dy, col) => {
    part(() => {
      seg(38, 46 + dy, 52, 34 + dy, 3.4, 2, col);
      seg(52, 34 + dy, 60, 57 + dy, 1.4, 1.1, col);
      line(60, 57 + dy, 64, 59 + dy, col);
    });
    part(() => { seg(27, 47 + dy, 21, 53 + dy, 1.4, 1.2, col); seg(21, 53 + dy, 16, 59 + dy, 1.2, 1, col); line(16, 59 + dy, 12, 59 + dy, col); });
    part(() => { seg(33, 49 + dy, 33, 55 + dy, 1.4, 1.2, col); seg(33, 55 + dy, 38, 61 + dy, 1.2, 1, col); line(38, 61 + dy, 42, 61 + dy, col); });
  };
  legs(-3, "A");
  // 立てた翅
  const wing = (cx, cy, rx, ry, ramp, vein) => part(() => {
    ell(cx, cy, rx, ry, ramp);
    poly([[31, 43], [cx - rx + 2, cy + 3], [cx + rx - 4, cy + 7]], ramp[1]);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (1.12 + k * 0.19);
      line(32, 41, cx + Math.cos(a) * (rx - 2), cy + Math.sin(a) * (ry - 2), vein, ramp);
    }
    ell(cx + 3, cy - 1, 5, 4, vein, ramp);
    ell(cx + 3, cy - 1, 3.6, 2.8, ramp[2], vein);
  });
  wing(47 + q, 27 + raise - q, 15, 14, "BCDE", "B");
  wing(36 - q, 23 + raise + q, 14, 16, "CDEj", "C");
  // 腹と胸
  part(() => {
    ell(41, 46, 18, 9, "AABC");
    for (const x of [38, 44, 50, 55]) line(x, 40, x - 3, 53, "K", "ABC");
  });
  part(() => { seg(55, 49, 64, 47, 1.2, 0.8, "B"); seg(54, 51, 62, 55, 1.2, 0.8, "B"); });
  part(() => { ell(26, 44, 8, 8, "1ABC"); line(23, 39, 28, 38, "D"); });
  part(() => {
    ell(16, 44, 7, 7.5, "1ABC");
    ell(14, 42, 2.8, 2.8, "K"); dot(13, 41, "W"); dot(14, 41, "4");
    dot(12, 49, "u"); seg(12, 49, 9, 53, 1, 0.7, "v");
  });
  legs(0, "B");
  // 白い触角
  const sw = wob(f, 2);
  const feeler = (pts) => part(() => {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], "W");
  });
  feeler([[14, 37], [8, 27], [5 + sw, 17], [7 + sw * 2, 8], [13 + sw * 2, 4]]);
  feeler([[18, 37], [17, 24], [20 + sw, 12], [27 + sw * 2, 5]]);
  // 音の線
  if (chirp) {
    const r = Math.floor((f % 6) / 2);
    for (const [x, y, d] of [[55, 13, 1], [24, 24, -1]]) {
      for (let k = 0; k <= r; k++) {
        const R = 3 + k * 3;
        for (let a = -0.7; a <= 0.7; a += 0.12) {
          const px = x + d * Math.cos(a) * R, py = y - Math.abs(Math.sin(a)) * 0 + Math.sin(a) * R - (d > 0 ? k : 0);
          if (d > 0) glint(px, py, k === r ? "O" : "N");
          else glint(px - 1, py - 3, k === r ? "O" : "N");
        }
      }
    }
    part(() => { ell(59, 27 - (f % 12) / 3, 2.4, 2, "NOP"); line(61, 27 - (f % 12) / 3, 61, 21 - (f % 12) / 3, "N"); });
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
return japanese_bell_cricket_16bit;
},
function(){
const weevil_16bit = (() => {
  // ゾウムシ
  const S = 76, OX = 4, OY = 5, N = 48;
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
  const nose = wob(f, 3);
  const step = Math.round(wob(f, 6) * 2);
  const bob = Math.round(Math.abs(wob(f, 6)));
  // どんぐり
  part(() => {
    ell(31, 52, 25, 11, "BCDEj");
    poly([[4, 50], [9, 48], [9, 55]], "C");
    line(12, 56, 40, 60, "C", "DEj");
    line(16, 45, 26, 43, "q"); line(14, 47, 17, 46, "q");
  });
  part(() => {
    ell(52, 51, 10, 12, "ABCD");
    for (let y = 40; y < 63; y++) {
      for (let x = 42; x < 63; x++) {
        if ((x + y) % 5 === 0 || (x - y + 60) % 5 === 0) dot(x, y, "A", "BCD");
        else if ((x + y) % 5 === 1 && (x - y + 60) % 5 === 1) dot(x, y, "E", "BCD");
      }
    }
    seg(60, 49, 65, 45, 1.6, 1.2, "B");
  });
  const leg = (x0, y0, kx, ky, fx, fy, col) => part(() => {
    seg(x0, y0, kx, ky, 2, 1.5, col); seg(kx, ky, fx, fy, 1.5, 1, col); line(fx, fy, fx - 3, fy, col);
  });
  leg(28, 33, 23 - step, 31, 22 - step, 42, "Q");
  leg(36, 35, 36 + step, 33, 33 + step, 42, "Q");
  leg(47, 33, 56 - step, 31, 58 - step, 41, "Q");
  // 腹
  part(() => {
    ell(43, 24 - bob, 17, 15, "QRSTU");
    for (const off of [-9, -2, 5, 11]) {
      for (let x = 27; x <= 59; x++) {
        const u = (x - 43) / 17;
        dot(x, 24 - bob + off * Math.sqrt(Math.max(0, 1 - u * u)) + u * 2, "R", "ST");
      }
    }
    ell(37, 16 - bob, 3.6, 2.6, "U"); dot(36, 15 - bob, "W"); dot(37, 15 - bob, "W");
    for (const [x, y] of [[46, 19], [52, 25], [42, 30], [49, 33], [33, 25]]) { dot(x, y - bob, "J"); dot(x + 1, y - bob, "I"); }
  });
  part(() => { ell(27, 29 - bob, 8, 8.5, "QRSTU"); dot(25, 24 - bob, "W"); });
  // 長い口先
  const tx = 5 - nose * 0.5, ty = 37 + nose * 7;
  const mx = 11, my = 28 + nose * 3;
  part(() => {
    seg(19, 29 - bob, mx, my, 3.4, 2.4, "R");
    seg(mx, my, tx, ty, 2.4, 1.7, "R");
    line(18, 26 - bob, mx, my - 1, "T"); line(mx, my - 1, tx + 1, ty - 1, "S");
    ell(tx, ty, 1.8, 1.8, "Q");
  });
  part(() => { ell(21, 29 - bob, 6.5, 6.5, "QRSTU"); });
  part(() => { ell(20, 28 - bob, 2.8, 2.8, "K"); dot(19, 27 - bob, "W"); });
  // 折れた触角
  const ant = (ex, ey, kx, ky, col) => part(() => {
    seg(mx + 2, my - 1, ex, ey, 0.8, 0.8, col);
    seg(ex, ey, kx, ky, 0.8, 0.8, col);
    ell(kx, ky, 2.4, 2.4, "QRS");
  });
  ant(10, 14 + nose * 2, 3 + nose, 18 + nose * 3, "1");
  ant(17, 10 + nose * 2, 11, 6 + nose * 2, "2");
  leg(29, 34, 22 + step, 39, 17 + step, 44, "R");
  leg(39, 37, 39 - step, 42, 34 - step, 46, "R");
  leg(49, 35, 54 + step, 39, 50 + step, 45, "R");
  if (f % 16 < 6) sparkle(54, 10, 2, "T", "U");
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
return weevil_16bit;
},
function(){
const sea_pen_16bit = (() => {
  // ウミエラ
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
  const bend = y => { const u = (56 - y) / 50; return 34 + wob(f, 2, -u * 2.2) * 4.5 * u; };
  // 羽状の枝
  for (let k = 8; k >= 0; k--) {
    const y = 14 + k * 4.4;
    const len = [11, 15, 19, 21, 23, 23, 21, 17, 12][k];
    const glow = (Math.floor(f / 3) + k) % 8;
    for (const d of [-1, 1]) {
      const x0 = bend(y);
      const wave = wob(f, 3, -k * 0.6 + (d > 0 ? 1.2 : 0)) * 2;
      part(() => {
        const mx = x0 + d * len * 0.6, my = y - len * 0.12 + wave * 0.5;
        const ex = x0 + d * len, ey = y - len * 0.42 + wave;
        seg(x0, y + 2, mx, my, 2.7, 2.5, "h");
        seg(mx, my, ex, ey, 2.5, 0.9, "i");
        line(x0 + d * 2, y + 1, mx, my - 1, "j");
        line(mx, my - 1, ex, ey, glow < 2 ? "q" : "j");
        line(x0 + d * 3, y + 4, mx, my + 2, "g", "hi");
        for (let n = 3; n < len - 2; n += 4) {
          const u = n / len;
          dot(x0 + d * n, y - len * 0.42 * u * u - 1 + wave * u, "p", "hij");
        }
      });
      if (glow === 0) sparkle(x0 + d * len, y - len * 0.42 + wave - 1, 1, "p", "q");
    }
  }
  // 軸
  part(() => {
    for (let y = 58; y >= 9; y--) {
      const r = y > 46 ? 3.6 : 1.4 + (y - 9) / 37 * 1.8;
      seg(bend(y), y, bend(y - 1), y - 1, r, r, "i");
      dot(bend(y) - 1, y, "j", "i"); dot(bend(y) + 1, y, "g", "i"); dot(bend(y) + 2, y, "g", "i");
      if (y % 4 === 0) dot(bend(y) - 1, y, "p");
    }
    ell(bend(8), 9, 2.6, 3.6, "hijpq");
  });
  // 砂地
  part(() => {
    ell(34, 61, 22, 5, "DEjv");
    for (let k = 0; k < 16; k++) dot(16 + (k * 13) % 37, 58 + (k * 3) % 6, k % 2 ? "C" : "v", "DEj");
    ell(17, 59, 3, 2, "234"); ell(50, 60, 2.6, 2, "XYZ");
  });
  for (let k = 0; k < 5; k++) {
    const t = (f + k * 11) % 48;
    const x = [8, 59, 12, 55, 6][k], y = [44, 36, 20, 8, 56][k] - t / 6;
    if (t < 30) { glint(x, y, "T"); if (t % 10 < 5) { glint(x - 1, y, "O"); glint(x + 1, y, "O"); glint(x, y - 1, "O"); glint(x, y + 1, "O"); } }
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
return sea_pen_16bit;
},
function(){
const glyptodon_16bit = (() => {
  // グリプトドン
  const S = 76, OX = 4, OY = 2, N = 48;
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
  const tail = wob(f, 2);
  const out = Math.round(2.5 + 2.5 * wob(f, 1, -Math.PI / 2) + 0.5);
  // とげ付きの尾
  const ex = 60, ey = 27 + tail * 6;
  part(() => {
    seg(46, 42, 55, 43 + tail * 2, 5.5, 4, "D");
    seg(55, 43 + tail * 2, ex, ey, 4, 3, "D");
    for (const u of [0.3, 0.7]) line(46 + u * 9 - 1, 38 + u * 2, 46 + u * 9 + 1, 47 + u * 2, "C", "D");
  });
  part(() => {
    for (const [dx, dy] of [[-5, -5], [3, -6], [5, 1], [1, 6], [-6, 3]]) {
      poly([[ex + dy * 0.4, ey - dx * 0.4], [ex + dx * 1.15, ey + dy * 1.15], [ex - dy * 0.4, ey + dx * 0.4]], "u");
      seg(ex, ey, ex + dx, ey + dy, 1.6, 0.5, "u");
    }
    ell(ex, ey, 4.8, 4.8, "BCDE");
  });
  const leg = (x, c) => part(() => {
    rect(x, 46, 8, 13, cyl(x, x + 7, c));
    ell(x + 3, 59, 5, 3, c);
    dot(x, 61, "u"); dot(x + 3, 61, "u"); dot(x + 6, 61, "u");
  });
  leg(21, "ABC"); leg(47, "ABC");
  // 頭
  const hx = 16 - out;
  part(() => {
    seg(22, 42, hx, 40, 6.5, 6, "D");
    ell(hx, 40, 8.5, 8, "BCDEj");
    ell(hx - 3, 44, 5, 4, "CDE");
    poly([[hx - 2, 32], [hx + 5, 30], [hx + 8, 36]], "C");
    line(hx - 4, 34, hx + 3, 33, "B"); line(hx - 2, 32, hx - 2, 35, "B"); line(hx + 1, 32, hx + 2, 36, "B");
    ell(hx - 2, 39, 2.2, 2.4, "K"); dot(hx - 3, 38, "W");
    dot(hx - 7, 43, "A"); dot(hx - 6, 43, "A");
    line(hx - 7, 46, hx - 1, 46, "A");
  });
  leg(14, "BCDE"); leg(39, "BCDE");
  // 甲羅
  const shell = (x, y) => {
    const u = (x - 36) / 18;
    return y <= 47 + 3 * (1 - u * u);
  };
  part(() => {
    shape(18, 8, 54, 52, (x, y) => {
      const nx = (x - 36) / 18, ny = (y - 34) / (y < 34 ? 24 : 22), q = nx * nx + ny * ny;
      if (q >= 1 || !shell(x, y)) return null;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
      let k = lum > 0.8 ? 4 : lum > 0.5 ? 3 : lum > 0.15 ? 2 : lum > -0.2 ? 1 : 0;
      const wx = Math.asin(nx) * 17, wy = Math.asin(ny) * 20;
      const row = Math.round(wy / 6);
      const col = Math.round((wx - (row & 1) * 3.5) / 7);
      const dx = wx - col * 7 - (row & 1) * 3.5, dy = wy - row * 6;
      const d = Math.max(Math.abs(dx), Math.abs(dy) * 0.9 + Math.abs(dx) * 0.45);
      if (d > 2.8) k = Math.max(0, k - 2);
      else if (d < 1.2 && dx + dy < 0.5) k = Math.min(4, k + 1);
      return "ABCDE"[k];
    });
    for (let x = 19; x <= 53; x += 5) {
      const u = (x - 36) / 18;
      ell(x, 46 + 3 * (1 - u * u), 3, 2.6, "DEu");
    }
    dot(24, 17, "u"); dot(25, 16, "u"); dot(26, 16, "j");
  });
  if (f % 24 < 8) sparkle(45, 11, 2, "p", "W");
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
return glyptodon_16bit;
},
function(){
const iguanodon_16bit = (() => {
  // イグアノドン
  const S = 74, OX = 2, OY = 1, N = 48;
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
  const tail = wob(f, 2);
  const wave = wob(f, 4);
  const breathe = Math.round(wob(f, 2, 1) * 0.6);
  // 尾
  part(() => {
    seg(38, 42, 51, 48, 8, 5.5, "H");
    seg(51, 48, 59, 45 + tail * 2, 5.5, 3, "H");
    seg(59, 45 + tail * 2, 63, 34 + tail * 6, 3, 1, "H");
    seg(40, 46, 52, 51, 4, 2.5, "G", "H");
    seg(52, 51, 59, 48 + tail * 2, 2.5, 1.2, "G", "H");
    line(41, 36, 52, 43, "I"); line(52, 43, 59, 41 + tail * 2, "I");
    for (const [x, y] of [[44, 41], [50, 45], [56, 44]]) { dot(x, y, "F"); dot(x + 1, y + 1, "F"); }
  });
  // 奥の脚と腕
  const leg = (x, y, ramp) => part(() => {
    ell(x, y, 8, 10, ramp);
    seg(x + 1, y + 6, x + 4, y + 13, 4, 2.8, ramp[1]);
    seg(x + 4, y + 13, x + 1, y + 16, 2.8, 2.6, ramp[1]);
    seg(x + 2, y + 17, x - 6, y + 17, 2.6, 2, ramp[1]);
    for (const d of [-7, -4, -1]) dot(x + d, y + 18, "u");
  });
  leg(42, 43, "FGH");
  const arm = (sx, sy, ang, ramp) => {
    const hx = sx - 14, hy = sy + 4 + ang * 2;
    part(() => {
      seg(sx, sy, sx - 6, sy + 8, 3.6, 2.8, ramp);
      seg(sx - 6, sy + 8, hx, hy, 2.8, 2.6, ramp);
    });
    part(() => {
      ell(hx, hy, 3.8, 3.6, ramp);
      seg(hx - 2, hy + 1, hx - 5, hy + 3, 1.3, 0.8, ramp);
      seg(hx - 1, hy + 2, hx - 3, hy + 6, 1.3, 0.8, ramp);
    });
    part(() => {
      const a = -2.1 + ang * 0.5;
      seg(hx + 1, hy - 1, hx + 1 + Math.cos(a) * 8, hy - 1 + Math.sin(a) * 8, 2.3, 0.5, "u");
      line(hx, hy - 2, hx + Math.cos(a) * 6, hy - 2 + Math.sin(a) * 6, "v", "u");
    });
  };
  arm(34, 31, -wave, "G");
  // 胴と首と頭
  part(() => {
    seg(33, 29 + breathe, 39, 42, 10.5, 12, "H");
    seg(33, 29, 25, 17, 8, 5.5, "H");
    seg(29, 30, 34, 45, 6.5, 8, "o", "H");
    seg(28, 27, 21, 19, 4, 3, "o", "H");
    for (let y = 22; y < 54; y += 4) line(18, y, 40, y + 4, "n", "o");
    seg(37, 23, 46, 39, 2.5, 2.5, "I", "H");
    for (const [x, y] of [[42, 33], [44, 43], [38, 28], [46, 37], [35, 22]]) { rect(x, y, 2, 2, "G"); }
  });
  part(() => {
    ell(23, 14, 10, 8, "GHHIJ");
    seg(19, 16, 8, 18, 6, 4, "H");
    seg(19, 14, 9, 15.5, 2.5, 1.5, "I", "H");
    ell(7, 19, 3.6, 4, "stu");
    line(5, 21, 18, 21, "F");
    dot(10, 16, "F"); dot(11, 16, "F");
  });
  part(() => {
    ell(23, 12, 3.4, 3.4, "op");
    rect(22, 11, 2, 3, "K"); dot(22, 11, "W");
  });
  line(20, 7, 26, 8, "F");
  leg(31, 44, "GHI");
  arm(31, 36, wave, "I");
  if (f % 12 < 6) { sparkle(10, 29, 2, "p", "W"); }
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
return iguanodon_16bit;
}
]);
