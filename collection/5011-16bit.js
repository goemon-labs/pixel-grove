window.pixelBatch("5011-16bit",[
function(){
const heart_eyes_16bit = (() => {
  // ハートになった両目
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const t = f % 24;
    const beat = [2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0, 1, 1][t];
    const s = 5.7 + beat * 0.5;
    function heart(cx, cy, r, ramp) {
      area(cx - r * 1.4, cy - r * 1.3, cx + r * 1.4, cy + r * 1.4, (x, y) => {
        const X = (x - cx) / r, Y = (cy - y) / r + 0.1;
        const q = X * X + Y * Y - 1;
        if (q * q * q - X * X * Y * Y * Y > 0) return null;
        return pick(ramp, 0.55 - X * 0.28 + Y * 0.25);
      });
    }
    for (const side of [-1, 1]) {
      const cx = 33.5 + side * 14.5;
      // 眉
      part(() => curve(cx - 11 * side * -1, 14 - beat * 0.5, cx, 8 - beat * 0.5, cx - 10 * side, 15 - beat * 0.5, 1.2, 2, lin("QRT", cx, 16, cx, 6)));
      // 白目（アーモンド形）
      const top = x => 33 - 12.5 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / 13.5, 2)), 0.6);
      const bottom = x => 33 + 11.5 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / 13.5, 2)), 0.7);
      part(() => area(cx - 13, 20, cx + 13, 45, (x, y) => (y >= top(x) && y <= bottom(x) ? (y < top(x) + 4 ? "6" : "8") : null)));
      part(() => heart(cx, 33.5, s, "112233"));
      heart(cx, 33.5, s * 0.55, "2234");
      rect(cx - 5, 29, 3, 3, "W"); dot(cx - 2, 32, "W"); rect(cx + 3, 36, 2, 2, "4");
      // まつ毛
      part(() => {
        for (let x = cx - 13; x < cx + 13; x++) seg(x, top(x), x + 1, top(x + 1), 0.8, 0.8, "0");
        seg(cx + side * 12, 29, cx + side * 17, 25, 1.4, 0.4, "0");
        seg(cx + side * 10, 24, cx + side * 14, 19, 1.3, 0.4, "0");
        seg(cx + side * 6, 22, cx + side * 8, 17, 1.1, 0.4, "0");
      });
      curve(cx - 8, 45, cx, 47, cx + 8, 45, 0.5, 0.5, "q");
      for (let i = 0; i < 4; i++) {
        seg(cx - 7 + i * 4, 52, cx - 9 + i * 4, 55, 0.9, 0.9, beat > 1 ? "2" : "3");
      }
    }
    for (let k = 0; k < 6; k++) {
      const u = (f + k * 8) % 24;
      const x = [8, 58, 30, 38, 16, 52][k] + Math.round(Math.sin(u / 4 + k) * 2);
      const y = [18, 20, 14, 52, 62, 62][k] - u * 0.45;
      if (u < 8) spark(x, Math.round(y), 1, "3", "W");
      else if (u < 18) { fx(x, y, "3"); fx(x + 2, y, "3"); fx(x, y + 1, "2"); fx(x + 1, y + 1, "3"); fx(x + 2, y + 1, "2"); fx(x + 1, y + 2, "2"); }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return heart_eyes_16bit;
},
function(){
const crookes_tube_16bit = (() => {
  // クルックス管の陰極線
  const S = 72, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const fl = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0][f % 12];
    // 台
    part(() => {
      seg(21, 36, 24, 55, 2.2, 2.2, lin("mno", 27, 46, 19, 46));
      seg(48, 40, 45, 55, 2.2, 2.2, lin("mno", 50, 46, 42, 46));
    });
    part(() => {
      poly([[14, 55], [54, 55], [58, 62], [10, 62]], lin("QRTU", 45, 64, 28, 52));
      rect(10, 62, 49, 3, "Q");
    });
    // ガラス管
    const outline = [[5, 24], [14, 23], [26, 20], [38, 11], [48, 8], [57, 11], [62, 19], [63, 28], [60, 38], [52, 44], [42, 44], [28, 36], [14, 33], [5, 32]];
    part(() => poly(outline, (x, y) => {
      const d = Math.hypot(x - 54, y - 26);
      if (d < 9) return fl ? "P" : "O";
      if (d < 14) return fl ? "O" : "N";
      if (d < 19) return "M";
      return y < 27 ? "M" : "L";
    }));
    // 陰極線
    for (const [ex, ey] of [[53, 12], [61, 22], [61, 33], [52, 41]]) {
      for (let k = 0; k < 40; k++) {
        const u = k / 40, x = Math.round(12 + (ex - 12) * u), y = Math.round(28 + (ey - 28) * u);
        if ((k - f) % 6 === 0 || (k - f + 60) % 6 === 0) dot(x, y, "P");
        else if ((k + f) % 2 === 0 || fl) dot(x, y, "O");
      }
    }
    // 十字の影
    const sh = fl ? "M" : "L";
    poly([[52, 17], [57, 16], [57, 23], [61, 23], [61, 30], [57, 30], [57, 37], [52, 38], [52, 30], [48, 30], [48, 23], [52, 23]], sh);
    // 十字の金属板
    part(() => {
      poly([[35, 20], [39, 20], [39, 25], [43, 25], [43, 30], [39, 30], [39, 35], [35, 35], [35, 30], [31, 30], [31, 25], [35, 25]], lin("BCDE", 42, 36, 32, 20));
      seg(37, 34, 37, 40, 0.8, 0.8, "B");
    });
    // ガラスの反射と縁
    curve(40, 13, 49, 8, 57, 14, 0.7, 0.7, "J");
    curve(7, 26, 18, 25, 30, 20, 0.5, 0.5, "J");
    dot(59, 17, "W"); dot(60, 19, "W");
    part(() => { rect(3, 23, 6, 11, lin("ABCD", 6, 36, 6, 21)); });
    part(() => ell(12, 28, 2.4, 4, "BCDE"));
    part(() => curve(3, 28, 0, 46, 14, 57, 0.9, 0.9, "c"));
    part(() => curve(37, 40, 38, 50, 34, 57, 0.9, 0.9, "0"));
    if (fl) { spark(12, 28, 2, "P", "W"); fx(46, 4, "P"); fx(62, 10, "P"); fx(64, 40, "O"); }
    else spark(12, 28, 1, "O", "P");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crookes_tube_16bit;
},
function(){
const leyden_jar_16bit = (() => {
  // ライデン瓶
  const S = 72, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const t = f % 16;
    const zap = t < 6;
    // ガラス瓶
    part(() => {
      rect(17, 26, 34, 36, (x, y) => pick("HIIJJEJ", 1 - Math.abs((x - 17) / 33 - 0.28) * 1.3));
      ell(33.5, 26, 16.5, 5, "HIJ");
      ell(33.5, 61, 16.5, 4, "HI");
    });
    // 金属箔
    part(() => {
      rect(17, 36, 34, 25, cyl("mmnnooj", 17, 50));
      ell(33.5, 60, 16.5, 3.5, cyl("mmnno", 17, 50));
    });
    for (let k = 0; k < 14; k++) {
      const x = 20 + (k * 11) % 29, y = 39 + (k * 7) % 19;
      seg(x, y, x + 2, y - 1, 0.4, 0.4, k % 2 ? "j" : "n");
    }
    seg(22, 29, 22, 33, 0.7, 0.7, "W"); seg(22, 39, 22, 56, 0.7, 0.7, "j");
    curve(18, 36, 33, 40, 50, 36, 0.5, 0.5, t < 8 ? "J" : "E");
    // 木の蓋
    part(() => {
      rect(21, 19, 26, 7, cyl("QRTUV", 21, 46));
      ell(33.5, 19, 12.5, 3, "RTU");
      ell(33.5, 25, 12.5, 2.2, cyl("QRT", 21, 46));
    });
    // 真鍮の棒と端子
    part(() => rect(32, 10, 4, 10, cyl("mnoj", 32, 35)));
    part(() => ell(33.5, 16, 4, 2, "mnoj"));
    part(() => ell(33.5, 8, 6.5, 6.5, "mnnooj"));
    rect(31, 5, 2, 2, "W");
    // 火花
    if (zap) {
      for (const s of [-1, 1]) {
        let x = 33.5 + s * 8, y = 8;
        for (let k = 0; k < 4; k++) {
          const nx = x + s * (4 + (k % 2)), ny = y + ((k + (f >> 1)) % 2 ? -3 : 4) + k;
          for (let u = 0; u <= 5; u++) {
            const px0 = Math.round(x + (nx - x) * u / 5), py0 = Math.round(y + (ny - y) * u / 5);
            fx(px0, py0 + 1, "H"); fx(px0, py0, k < 2 ? "W" : "I");
          }
          x = nx; y = ny;
        }
        spark(Math.round(x), Math.round(y), 2, "H", "W");
      }
      for (let y = 30; y < 60; y += 4) { fx(14, y + (t % 3), "I"); fx(53, y + 2 - (t % 3), "I"); }
    } else {
      spark(44, 4, t % 4 < 2 ? 2 : 1, "I", "W");
      spark(20, 12, t % 4 < 2 ? 1 : 2, "I", "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leyden_jar_16bit;
},
function(){
const voltaic_pile_16bit = (() => {
  // ボルタの電堆
  const S = 70, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const lit = Math.floor(f / 3) % 8;
    // 導線（後ろ）
    part(() => {
      curve(30, 7, 58, -1, 58, 25, 1.2, 1.2, "c");
      seg(58, 25, 55, 31, 1.2, 1.2, "c");
    });
    part(() => {
      curve(38, 55, 62, 62, 56, 41, 1.2, 1.2, "0");
    });
    // 台座
    part(() => {
      rect(9, 57, 40, 5, cyl("QRTU", 9, 48));
      ell(28.5, 62, 20, 2.6, cyl("QRT", 9, 48));
      ell(28.5, 57, 20, 3.4, "RTUV");
    });
    // 円板の層
    for (let k = 0; k < 11; k++) {
      const y = 52 - k * 4;
      const type = k % 3;
      const ramp = [["f", "f", "g", "h", "i"], ["B", "C", "D", "E", "W"], ["5", "V", "V", "u", "u"]][type === 0 ? 0 : type === 1 ? 1 : 2].join("");
      const on = Math.floor(k * 8 / 11) === lit;
      const r = type === 2 ? 14 : 16;
      part(() => {
        const fn = on ? cyl("oojjW", 28 - r, 28 + r) : cyl(ramp, 28 - r, 28 + r);
        rect(29 - r, y, r * 2, 3, fn);
        ell(28.5, y + 3, r - 0.3, 2.2, fn);
        ell(28.5, y, r - 0.3, 2.6, on ? "ojjW" : ramp);
      });
      if (on) { fx(9, y + 1, "o"); fx(8, y + 1, "j"); fx(48, y + 1, "o"); fx(49, y + 1, "j"); }
    }
    // 支柱と上の蓋
    part(() => {
      rect(10, 9, 3, 48, cyl("QRTU", 10, 12));
      rect(45, 9, 3, 48, cyl("QRT", 45, 47));
    });
    part(() => {
      rect(9, 8, 40, 3, cyl("QRTU", 9, 48));
      ell(28.5, 8, 20, 3, "RTUV");
    });
    part(() => ell(29, 6, 4, 2.4, "mnoj"));
    // 火花ギャップ
    part(() => { ell(55, 31, 2.6, 2.6, "mnoj"); ell(56, 41, 2.6, 2.6, "mnoj"); });
    const t = f % 12;
    if (t < 6) {
      const pts = [[55, 33], [57, 35], [54, 37], [56, 39]];
      for (let k = 0; k < 3; k++) for (let u = 0; u <= 3; u++) {
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u / 3, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u / 3;
        fx(x, y, "W"); fx(x + 1, y, "I");
      }
      spark(56, 36, t < 3 ? 6 : 4, "H", "W");
    } else spark(56, 36, 1, "I", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return voltaic_pile_16bit;
},
function(){
const chladni_plate_16bit = (() => {
  // クラドニ図形の振動板
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const stroke = Math.round(Math.sin(f / N * TAU * 6) * 6);
    // 支柱
    part(() => {
      rect(26, 53, 7, 8, cyl("ABCD", 26, 32));
      ell(29.5, 61, 13, 3.4, "9ABC");
    });
    // 板
    part(() => {
      rect(5, 52, 50, 3, "9");
      rect(5, 4, 50, 48, lin("990XX", 66, 74, -6, -8));
    });
    seg(6, 5, 53, 5, 0.4, 0.4, "Y"); seg(6, 5, 6, 50, 0.4, 0.4, "Y");
    const A = [3, 5], B = [1, 4];
    let mix = 0, jump = 0;
    if (f >= 20 && f < 28) { jump = Math.sin((f - 20) / 8 * Math.PI); mix = f < 24 ? 0 : 1; }
    else if (f >= 28 && f < 44) mix = 1;
    else if (f >= 44) { jump = Math.sin((f - 44) / 4 * Math.PI) || 0.2; mix = f < 46 ? 1 : 0; }
    const [n, m] = mix ? B : A;
    const val = (u, v) => Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
    for (let y = 8; y <= 48; y++) {
      for (let x = 9; x <= 50; x++) {
        const u = (x - 8) / 43, v = (y - 7) / 43;
        const e = 0.01;
        const w = val(u, v);
        const gx = (val(u + e, v) - w) / e, gy = (val(u, v + e) - w) / e;
        const dist = Math.abs(w) / (Math.hypot(gx, gy) + 0.6) * 43;
        const h = ((x * 73 + y * 151 + ((x * y) % 7) * 31) >>> 0) % 100;
        if (dist < 0.95) {
          if (jump > 0.3) {
            const ox = ((h + f * 3) % 7) - 3, oy = ((h * 3 + f * 5) % 7) - 3;
            if (h % 3) fx(x + Math.round(ox * jump), y + Math.round(oy * jump - jump * 2), h % 2 ? "u" : "V");
          } else dot(x, y, h < 14 ? "V" : h < 50 ? "u" : "8");
        } else if (dist < 2.2 && (h + f) % 19 === 0) fx(x, y - (f % 2), "V");
      }
    }
    // 弓
    const by = 30 + stroke;
    part(() => {
      curve(62, by - 24, 68, by, 62, by + 24, 1.3, 1.3, lin("QRTU", 68, by, 58, by));
    });
    part(() => seg(57, by - 23, 57, by + 23, 1, 1, "7"));
    part(() => { seg(57, by - 23, 62, by - 24, 1.2, 1.2, "R"); rect(56, by + 20, 8, 5, "Q"); });
    dot(59, by + 22, "8");
    if (Math.abs(stroke) < 5) {
      fx(55, by - 2, "j"); fx(54, by - 4, "o"); fx(54, by + 2, "o"); fx(53, by, "j");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chladni_plate_16bit;
},
function(){
const stirling_engine_16bit = (() => {
  // スターリングエンジン
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const a = f / N * TAU * 3;
    const fl = Math.round(Math.sin(f / N * TAU * 8) * 1.4);
    // 木の台
    part(() => {
      poly([[5, 55], [63, 55], [66, 58], [2, 58]], lin("TUV", 60, 60, 20, 54));
      rect(2, 58, 65, 6, lin("QRT", 34, 66, 34, 56));
    });
    // 支え
    part(() => {
      rect(33, 33, 5, 23, cyl("ABCD", 33, 37));
      rect(48, 28, 5, 28, cyl("mnoj", 48, 52));
    });
    // アルコールランプ
    part(() => { ell(16, 52, 7, 4.5, "HIJE"); rect(13, 45, 7, 4, cyl("mnoj", 13, 19)); });
    dot(12, 51, "W"); dot(13, 50, "W");
    part(() => {
      poly([[12, 45], [20, 45], [19, 41], [16 + fl, 34], [13, 40]], "g");
      poly([[14, 45], [18, 45], [17, 41], [16 + fl, 37], [14, 41]], "o");
      rect(15, 42, 2, 3, "j");
    });
    // ガラス筒と置換ピストン
    const dp = Math.round(Math.sin(a) * 4);
    part(() => {
      rect(5, 23, 30, 11, (x, y) => (y < 26 ? "J" : y < 31 ? "I" : "H"));
      ell(6, 28, 3, 5.5, "HIJ");
    });
    part(() => rect(13 + dp, 25, 12, 7, lin("BCDE", 18, 34, 18, 23)));
    seg(25 + dp, 28, 34, 28, 0.8, 0.8, "B");
    seg(8, 24, 30, 24, 0.4, 0.4, "W"); seg(8, 25, 14, 25, 0.4, 0.4, "W");
    part(() => { rect(32, 21, 6, 15, cyl("mnooj", 32, 37)); });
    // 動力ピストン
    const pp = Math.round(Math.cos(a) * 3);
    part(() => seg(38, 16 + pp, 36, 13, 1, 1, "B"));
    // 弾み車
    const cx = 50, cy = 24, R = 15;
    part(() => {
      area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d <= R && d >= R - 4 ? lin("mmnooj", cx + 11, cy + 12, cx - 11, cy - 12)(x, y) : null;
      });
    });
    part(() => {
      for (let k = 0; k < 5; k++) {
        const b = a + k * TAU / 5;
        seg(cx, cy, cx + Math.cos(b) * (R - 3), cy + Math.sin(b) * (R - 3), 1.2, 1.2, k === 0 ? "j" : "n");
      }
    });
    const px1 = cx + Math.cos(a) * 6, py1 = cy + Math.sin(a) * 6;
    part(() => ell(cx, cy, 3.6, 3.6, "mnoj"));
    // クランクと連接棒
    part(() => rect(24, 8 + pp, 10, 9, cyl("ABCDE", 24, 33)));
    part(() => rect(23, 13, 12, 8, cyl("mnoj", 23, 34)));
    part(() => seg(30, 9 + pp, px1, py1, 1.2, 1.2, "D"));
    part(() => { ell(px1, py1, 2, 2, "BCDE"); ell(30, 9 + pp, 2, 2, "BCDE"); });
    for (let k = 0; k < 3; k++) {
      const b = a - 0.35 - k * 0.22;
      if (k < 2) fx(cx + Math.cos(b) * (R + 2.5), cy + Math.sin(b) * (R + 2.5), "D");
      fx(cx + Math.cos(b + Math.PI) * (R + 2.5), cy + Math.sin(b + Math.PI) * (R + 2.5), "D");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stirling_engine_16bit;
},
function(){
const stone_skipping_16bit = (() => {
  // 水切り遊び
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const t = f / N, g = (f + 28) % N;
    // 池
    part(() => {
      ell(33.5, 46, 31, 16, (x, y) => {
        const d = Math.hypot((x - 33.5) / 31, (y - 46) / 16);
        if (d > 0.9) return y < 46 ? "F" : "G";
        return y < 38 ? "G" : y < 52 ? "H" : "I";
      });
    });
    for (let k = 0; k < 12; k++) {
      const x = 9 + (k * 17) % 46 + Math.round(Math.sin(t * TAU * 2 + k) * 2), y = 35 + (k * 7) % 23;
      seg(x, y, x + 3, y, 0.4, 0.4, k % 3 ? "I" : "J");
    }
    const hits = [[52, 47], [35, 43], [20, 39]];
    const times = [8, 22, 34];
    // 波紋
    hits.forEach(([hx, hy], k) => {
      const age = (g - times[k] + N) % N;
      if (age < 26) {
        const rx = 3 + age * 0.3;
        for (const [m, c] of [[1, age < 14 ? "W" : "J"], [0.55, "J"]]) {
          if (m < 1 && age < 5) continue;
          for (let a = 0; a < TAU; a += 0.09) {
            if (age > 18 && Math.floor(a * 5) % 2) continue;
            dot(hx + Math.cos(a) * rx * m, hy + Math.sin(a) * rx * m * 0.45, c);
          }
        }
      }
      if (age < 6) {
        const h = [4, 7, 8, 7, 5, 3][age];
        for (let s = -2; s <= 2; s++) {
          const x = hx + s * (2 + age * 0.6), y = hy - h + Math.abs(s) * 2;
          fx(x, y, "W"); fx(x, y + 1, "J"); if (!(s % 2)) fx(x, y + 2, "I");
        }
      }
    });
    // 石
    const path = [[0, 55, 22], [8, 52, 45], [22, 35, 41], [34, 20, 37], [48, 5, 30]];
    function pos(u) {
      u = ((u % N) + N) % N;
      let k = 0;
      while (k < 3 && u >= path[k + 1][0]) k++;
      const p = path[k], q = path[k + 1], s = (u - p[0]) / (q[0] - p[0]);
      const h = [0, 22, 17, 12][k];
      let x = p[1] + (q[1] - p[1]) * s, y = p[2] + (q[2] - p[2]) * s - Math.sin(s * Math.PI) * h;
      if (k === 0) x = 55 - 3 * s, y = 20 + 25 * s * s;
      return [x, y];
    }
    const [x, y] = pos(g);
    for (let k = 1; k <= 5; k++) {
      const [qx, qy] = pos(g - k * 1.2);
      if (Math.abs(qx - x) < 25) fx(qx + 2, qy, k < 3 ? "W" : "I");
    }
    part(() => ell(x, y, 8, 4.6, "ABCCDE"));
    dot(x - 3, y - 2, "W"); dot(x - 2, y - 2, "E"); dot(x + 2, y + 1, "B");
    // 草と小石
    part(() => {
      curve(9, 56, 7, 47, 5, 43, 1.4, 0.5, "N");
      curve(11, 57, 11, 48, 13, 41, 1.4, 0.5, "O");
      curve(13, 58, 16, 52, 19, 50, 1.3, 0.5, "M");
    });
    part(() => { ell(12, 58, 7, 3.6, "BCD"); ell(56, 57, 5, 3, "ABC"); });
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stone_skipping_16bit;
},
function(){
const hopscotch_16bit = (() => {
  // けんけんぱの輪
  const S = 74, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    part(() => poly([[13, 3], [54, 3], [62, 63], [5, 63]], (x, y) => {
      const h = ((x * 37 + y * 91 + (x * y) % 13 * 7) >>> 0) % 29;
      return h === 0 ? "D" : h < 4 ? "B" : y < 24 ? "B" : "C";
    }));
    part(() => poly([[5, 63], [62, 63], [62, 66], [5, 66]], "A"));
    const step = Math.floor(f / 8) % 6;
    function ring(cx, cy, rx, ry, on) {
      for (let a = 0; a < TAU; a += 0.07) {
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        if (on) {
          fx(x, y, "o"); fx(x + (Math.cos(a) > 0 ? -1 : 1), y, "j");
        } else {
          dot(x, y, Math.floor(a * 9) % 7 ? "8" : "6");
          dot(x + (Math.cos(a) > 0 ? -1 : 1), y, "7");
        }
      }
    }
    function foot(cx, cy, c, c2) {
      const x = Math.round(cx), y = Math.round(cy);
      part(() => {
        ell(x, y + 2, 3, 4, c);
        rect(x - 3, y - 5, 2, 2, c);
        dot(x, y - 5, c); dot(x + 2, y - 4, c); dot(x + 4, y - 2, c);
      });
      dot(x - 1, y, c2); dot(x - 1, y + 1, c2);
    }
    // 下から けん、けん、ぱ、けん
    const rings = [[[33.5, 54]], [[33.5, 40]], [[24, 26], [43, 26]], [[33.5, 13]]];
    rings.forEach((group, k) => group.forEach(([cx, cy]) => ring(cx, cy, 8.8, k === 3 ? 6.4 : 7.2, step === k)));
    // 置いた石
    part(() => ell(40, 14, 3.6, 2.8, "ABCDE"));
    dot(39, 13, "W");
    rings.forEach((group, k) => {
      if (step < k) return;
      const now = step === k;
      if (k === 2) { foot(24, 26, now ? "o" : "3", now ? "j" : "4"); foot(43, 26, now ? "o" : "3", now ? "j" : "4"); }
      else foot(k === 3 ? 30 : 33.5, group[0][1] - 1, now ? "o" : "3", now ? "j" : "4");
      if (now && f % 8 < 4) {
        for (const [cx, cy] of group) { spark(Math.round(cx) - 9, cy - 6, 2, "o", "W"); spark(Math.round(cx) + 9, cy + 5, 1, "j", "W"); }
      }
    });
    // チョーク
    part(() => seg(50, 56, 56, 52, 1.8, 1.8, lin("I J4".replace(" ", ""), 54, 58, 51, 51)));
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hopscotch_16bit;
},
function(){
const tug_of_war_16bit = (() => {
  // 綱引きの大綱
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const dx = Math.round(Math.sin(ph * 2) * 6);
    const strain = Math.sin(ph * 4);
    const sag = x => Math.round(Math.sin(x / 67 * Math.PI) * (2 - Math.abs(strain) * 2));
    // 地面
    part(() => ell(33.5, 57, 29, 5, lin("RTUV", 40, 64, 26, 50)));
    seg(33, 53, 33, 61, 0.6, 0.6, "7");
    for (let k = 0; k < 10; k++) dot(10 + (k * 13) % 48, 55 + (k * 3) % 5, "R");
    // 大綱
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const y = 30 + sag(x);
        for (let j = -5; j <= 5; j++) {
          const u = (((x - dx + j) % 7) + 7) % 7;
          const shade = j < -2 ? "V" : j < 2 ? "U" : "T";
          dot(x, y + j, u === 0 ? "R" : u === 1 ? (j < 2 ? "T" : "R") : shade);
        }
      }
    });
    // 赤いリボン
    const rx = 33 + dx, ry = 30 + sag(33 + dx);
    const wave = Math.round(Math.sin(ph * 6) * 2);
    part(() => {
      poly([[rx - 2, ry + 3], [rx - 8 - wave, ry + 20], [rx - 4 - wave, ry + 18], [rx - 2 - wave, ry + 22], [rx + 2, ry + 4]], lin("abcd", rx + 2, ry + 18, rx - 6, ry + 5));
      poly([[rx, ry + 3], [rx + 8 - wave, ry + 19], [rx + 4 - wave, ry + 18], [rx + 3 - wave, ry + 22], [rx - 2, ry + 4]], lin("abc", rx + 8, ry + 18, rx - 2, ry + 5));
    });
    part(() => rect(rx - 3, ry - 6, 7, 13, cyl("abcde", rx - 3, rx + 3)));
    part(() => ell(rx, ry, 3.4, 3.4, "bcde"));
    // 手と袖
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      const hx = X(19) + Math.round(dx * 0.4), hy = 30 + sag(hx);
      part(() => {
        seg(hx + s * 2, hy + 3, X(26), 45, 4, 4.6, lin("rstu", X(18), 48, X(30), 32));
      });
      part(() => seg(X(24), 42, X(26), 48, 5.4, 5.6, s < 0 ? lin("FGHI", 10, 52, 2, 40) : lin("abcd", 66, 52, 56, 40)));
      part(() => {
        ell(hx, hy + 1, 7, 8, "rsttu");
      });
      for (let k = 0; k < 4; k++) {
        part(() => seg(hx - 5 + k * 3.4, hy - 7, hx - 5 + k * 3.4, hy - 1, 1.7, 1.7, "t"));
        dot(hx - 5 + k * 3.4, hy - 7, "u");
      }
      part(() => seg(hx - s * 4, hy + 6, hx + s * 2, hy + 3, 2.4, 2.2, "s"));
      if (Math.abs(strain) > 0.7) {
        fx(hx - 3, hy - 13, "I"); fx(hx - 3, hy - 12, "H"); fx(hx + s * 4, hy - 12, "I"); fx(hx + s * 4, hy - 11, "H");
      }
    }
    // 砂ぼこり
    for (let k = 0; k < 12; k++) {
      const t = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
      const x = 33.5 + s * (12 + (k % 3) * 4 + t * 0.6), y = 56 - Math.sin(t / 16 * Math.PI) * (5 + k % 4) ;
      fx(x, y, t < 6 ? "V" : "U");
      if (t < 8) { fx(x + 1, y, "U"); fx(x, y + 1, "T"); }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tug_of_war_16bit;
},
function(){
const beetle_wrestling_16bit = (() => {
  // 虫相撲の丸太土俵
  const S = 74, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const push = Math.round(Math.sin(ph * 4) * 1.5);
    const up = f >= 16 && f < 36 ? Math.round(Math.sin((f - 16) / 20 * Math.PI) * 10) : 0;
    // 丸太
    part(() => {
      rect(8, 42, 50, 18, (x, y) => pick("QQRRTUT", 1 - Math.abs((y - 42) / 17 - 0.3) * 1.3));
      ell(58, 51, 4, 8.6, "QR");
    });
    for (let k = 0; k < 16; k++) {
      const x = 14 + (k * 17) % 40, y = 45 + (k * 5) % 13;
      seg(x, y, x + 3 + k % 3, y, 0.4, 0.4, "Q");
    }
    part(() => ell(9, 51, 6.6, 9, "UUV"));
    for (const r of [0.68, 0.34]) {
      for (let a = 0; a < TAU; a += 0.12) dot(9 + Math.cos(a) * 6.6 * r, 51 + Math.sin(a) * 9 * r, "T");
    }
    dot(9, 51, "R");
    part(() => { curve(44, 59, 46, 63, 50, 62, 1.4, 1, "R"); });
    part(() => ell(48, 63, 3, 1.8, "MNO"));
    // カブトムシ（左）
    const lx = 17 + push, ly = 35;
    part(() => {
      for (const [a, b] of [[-7, -10], [0, -1], [7, 9]]) {
        curve(lx + a, ly + 2, lx + b, ly + 3, lx + b, 43, 1.2, 0.8, "Q");
      }
    });
    part(() => ell(lx - 2, ly - 2, 9, 8, "QQRRTU"));
    curve(lx - 9, ly - 4, lx - 4, ly - 10, lx + 2, ly - 8, 0.5, 0.5, "V");
    seg(lx - 2, ly - 9, lx + 1, ly + 4, 0.4, 0.4, "Q");
    part(() => ell(lx + 7, ly, 4.4, 5, "QRRT"));
    dot(lx + 8, ly - 1, "W"); dot(lx + 8, ly, "K");
    const hy = ly - 12 - up * 0.3;
    part(() => {
      curve(lx + 9, ly - 1, lx + 15, ly - 2, lx + 13, hy, 2, 1.2, lin("QRT", lx + 16, ly, lx + 8, ly - 8));
      seg(lx + 13, hy, lx + 10, hy - 4, 1.2, 0.8, "T");
      seg(lx + 13, hy, lx + 16, hy - 4, 1.2, 0.8, "R");
    });
    // クワガタ（右）
    const rx = 50 + push, ry = 35 - up;
    const tilt = Math.round(up * 0.35);
    part(() => {
      for (const [a, b] of [[-6, -9], [1, 2], [7, 10]]) {
        curve(rx + a, ry + 2, rx + b, ry + 2 - (up ? 2 : 0), rx + b + (up ? 2 : 0), up ? ry + 9 : 43, 1.2, 0.8, "0");
      }
    });
    part(() => ell(rx + 3, ry - 1 + tilt * 0.5, 8, 7.6, "990XY"));
    curve(rx + 1, ry - 7 + tilt * 0.5, rx + 6, ry - 7 + tilt * 0.5, rx + 9, ry - 2 + tilt * 0.5, 0.5, 0.5, "6");
    seg(rx + 4, ry - 7 + tilt, rx + 1, ry + 5, 0.4, 0.4, "9");
    part(() => ell(rx - 6, ry - tilt * 0.3, 4.4, 4.8, "90XY"));
    dot(rx - 7, ry - 2, "W"); dot(rx - 7, ry - 1, "K");
    part(() => {
      curve(rx - 9, ry - 3, rx - 14, ry - 12, rx - 18, ry - 4, 1.6, 0.7, "X");
      seg(rx - 14, ry - 8, rx - 14, ry - 4, 0.7, 0.5, "X");
    });
    part(() => curve(rx - 9, ry + 2, rx - 14, ry + 8, rx - 18, ry + 1, 1.6, 0.7, "0"));
    if (up > 6) {
      spark(34, 12, 3, "o", "W"); spark(20, 18, 1, "j", "W");
      for (const x of [44, 49, 54]) { fx(x, 41, "D"); fx(x, 40 - (f % 2), "E"); }
    } else if (Math.abs(push) > 0) {
      spark(34, 33, 2, "o", "j"); fx(31, 14, "h"); fx(31, 15, "h"); fx(36, 15, "h"); fx(35, 16, "h");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beetle_wrestling_16bit;
}
]);
