window.pixelBatch("5021-16bit",[
function(){
const mochi_maker_16bit = (() => {
  // 自動もちつき機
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
    const spin = ph * 3;
    const stretch = Math.max(0, Math.sin(ph * 2));
    // 本体
    part(() => {
      poly([[11, 37], [57, 37], [54, 60], [14, 60]], cyl("55677788", 11, 57));
      ell(34, 60, 20, 3.4, cyl("55667", 11, 57));
    });
    part(() => { rect(16, 62, 7, 3, "A"); rect(45, 62, 7, 3, "A"); });
    part(() => rect(22, 47, 24, 10, lin("667", 40, 57, 26, 47)));
    rect(24, 49, 11, 6, "L"); rect(25, 50, 9, 4, "M");
    for (let k = 0; k < 4; k++) if (k <= Math.floor(f / 12)) rect(26 + k * 2, 51, 1, 2, "P");
    part(() => ell(40, 52, 2.8, 2.8, "abcde"));
    dot(39, 51, "4");
    // 透明なふた
    part(() => {
      area(12, 8, 56, 37, (x, y) => {
        const nx = (x - 34) / 21, ny = (y - 37) / 27, d = nx * nx + ny * ny;
        return d > 1 ? null : d > 0.82 ? "I" : "J";
      });
    });
    part(() => ell(34, 9, 7, 3, "CDE"));
    // 臼の中
    part(() => ell(34, 36, 19, 3.6, "ABC"));
    // 回る餅
    const h = Math.round(stretch * 9);
    const sx = Math.cos(spin) * 4;
    part(() => {
      ell(34, 33, 14 - h * 0.35, 6, "567788");
      ell(34 + sx, 29 - h * 0.3, 9 - h * 0.25, 6, "567788");
      if (h > 1) {
        seg(34 + sx, 29, 34 - sx * 0.8, 27 - h, 4.5 - h * 0.2, 2, "7");
        ell(34 - sx * 0.8, 26 - h, 4, 3.4, "6788");
      }
    });
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3;
      const x = 34 + Math.cos(a) * 9, y = 31 + Math.sin(a) * 3;
      seg(x, y, x + 2, y + (Math.cos(a) > 0 ? 1 : -1), 0.5, 0.5, "5");
    }
    dot(30 + sx, 27 - h * 0.3, "W"); dot(31 + sx, 26 - h * 0.3, "W"); dot(32 + sx, 26 - h * 0.3, "W");
    part(() => ell(34, 37.5, 23.5, 2.8, cyl("BCDEW", 11, 57)));
    // ふたの反射
    curve(17, 29, 19, 16, 29, 13, 0.8, 0.8, "W");
    dot(16, 32, "W"); dot(33, 12, "W");
    curve(51, 27, 50, 20, 45, 16, 0.4, 0.4, "W");
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x0 = [8, 58, 52][k], y0 = 28 - t * 0.3;
      for (let j = 0; j < 8; j++) {
        const x = x0 + Math.sin((j + t) / 2.2) * 2, y = y0 - j;
        if (t < 36 || j % 2) { fx(x, y, "8"); fx(x + 1, y, t < 24 ? "D" : "E"); }
      }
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
return mochi_maker_16bit;
},
function(){
const soft_serve_machine_16bit = (() => {
  // ソフトクリーム製造機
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
    const g = (f + 34) % N;
    const grow = g < 36 ? g / 36 : 1;
    const down = g < 36;
    // 本体
    part(() => rect(27, 5, 34, 56, cyl("BCDDEW", 27, 60)));
    part(() => { rect(25, 3, 38, 6, cyl("ABCDE", 25, 62)); rect(25, 59, 38, 5, cyl("ABCD", 25, 62)); });
    part(() => rect(33, 13, 22, 15, lin("GHI", 56, 30, 36, 12)));
    // 窓の中のアイス
    part(() => {
      poly([[40, 22], [48, 22], [44, 27]], "U");
      ell(44, 21, 5, 2.4, "677");
      ell(44, 18.5, 3.6, 2.2, "678");
      ell(44, 16.5, 2, 1.8, "788");
    });
    for (let k = 0; k < 3; k++) part(() => ell(36 + k * 8, 34, 2.4, 2.4, ["abde", "mnoj", "MNOP"][k]));
    part(() => rect(33, 42, 22, 12, "B"));
    for (let y = 45; y < 53; y += 3) seg(35, y, 52, y, 0.4, 0.4, "A");
    seg(58, 12, 58, 55, 0.5, 0.5, "W");
    // 注ぎ口
    part(() => {
      rect(12, 14, 16, 9, cyl("ABCDE", 12, 27));
      rect(15, 23, 9, 4, cyl("ABCD", 15, 23));
    });
    // レバー
    const ang = down ? Math.min(1, g / 4) : Math.max(0, 1 - (g - 36) / 4);
    const lx = 27 - ang * 8, ly = 4 + ang * 3;
    part(() => seg(27, 17, lx, ly + 2, 1.4, 1.4, "D"));
    part(() => ell(lx, ly + 1, 3.4, 3.4, "abcde"));
    dot(lx - 1, ly, "4");
    // コーン
    part(() => poly([[10, 47], [29, 47], [20, 65], [19, 65]], lin("mTUV", 30, 56, 12, 48)));
    for (let k = -2; k <= 3; k++) {
      for (let y = 49; y < 63; y++) {
        for (const x of [20 + k * 5 + (y - 55) * 0.6, 19 + k * 5 - (y - 55) * 0.6]) {
          const half = (65 - y) * 0.5;
          if (Math.abs(x - 19.5) < half - 0.5) dot(x, y, "R");
        }
      }
    }
    part(() => rect(9, 45, 22, 3, cyl("TUVi", 9, 30)));
    // 白い渦
    const tiers = [[19.5, 43, 11.5, 3.8], [20, 38.5, 9, 3.4], [19, 34.5, 6.4, 3]];
    tiers.forEach(([x, y, rx, ry], k) => {
      const a = Math.min(1, Math.max(0, grow * 3 - k));
      if (a <= 0.1) return;
      part(() => ell(x, y, rx * (0.4 + 0.6 * a), ry, "5667788"));
    });
    if (grow >= 1) {
      part(() => curve(19, 33, 17, 28, 23, 28, 2.6, 0.6, lin("678", 22, 33, 17, 28)));
      const s = f % 12 < 6 ? 2 : 1;
      spark(27, 29, s + 1, "o", "j"); spark(8, 37, s, "j", "W");
    }
    if (down) {
      const tip = grow < 0.33 ? 43 : grow < 0.66 ? 38 : grow < 1 ? 33 : 29;
      part(() => seg(19.5, 28, 19.5 + Math.sin(f) * 0.6, tip, 2, 2, "7"));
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
return soft_serve_machine_16bit;
},
function(){
const hand_dryer_16bit = (() => {
  // ハンドドライヤー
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
    const flip = Math.floor(f / 12) % 2;
    const sway = Math.round(Math.sin(f / N * TAU * 4) * 2);
    // 本体
    part(() => {
      poly([[14, 3], [53, 3], [57, 7], [57, 22], [52, 26], [15, 26], [10, 22], [10, 7]], lin("567778", 58, 30, 18, 2));
    });
    part(() => rect(12, 22, 44, 3, "5"));
    part(() => rect(21, 25, 26, 3, "A"));
    seg(14, 7, 14, 19, 0.6, 0.6, "W"); seg(16, 5, 36, 5, 0.6, 0.6, "W");
    part(() => rect(25, 10, 17, 7, lin("667", 40, 17, 28, 10)));
    seg(28, 13, 38, 13, 0.5, 0.5, "B");
    const green = f % 24 >= 8;
    part(() => ell(50, 16, 2.6, 2.6, green ? "NOOP" : "LLMM"));
    if (green) { fx(46, 16, "P"); fx(54, 16, "P"); fx(50, 12, "P"); fx(50, 20, "P"); dot(49, 15, "W"); }
    // 風
    for (let k = 0; k < 6; k++) {
      const x = 20 + k * 5.6;
      for (let y = 30; y < 45; y++) {
        const u = (y - f * 2 + k * 5 + 960) % 10;
        const xx = x + (k - 2.5) * (y - 30) * 0.14 + Math.sin((y + f) / 3) * 0.7;
        if (u < 6) { fx(xx, y, u < 2 ? "J" : "H"); if (u > 1 && u < 5) fx(xx + 1, y, "I"); }
      }
    }
    // 手
    const hx = 33 + sway, s = flip ? -1 : 1;
    part(() => seg(hx + s * 13, 60, hx + s * 23, 62, 5.6, 5.6, lin("FGHI", hx + s * 20, 68, hx + s * 20, 54)));
    part(() => {
      seg(hx + s * 4, 55, hx + s * 15, 60, 7.5, 5, "s");
      ell(hx + s * 3, 54, 10, 8.4, flip ? "rsstt" : "rsttu");
    });
    for (let k = 0; k < 4; k++) {
      const y = 48 + k * 4.4, len = [14, 17, 16, 12][k];
      part(() => seg(hx - s * 3, y + 1, hx - s * (len + 3), y - 1, 2.4, 2, k % 2 ? "s" : "t"));
      if (flip) { dot(hx - s * (len + 2), y - 2, "4"); dot(hx - s * (len + 1), y - 2, "4"); }
      else dot(hx - s * (len - 1), y - 2, "u");
    }
    part(() => curve(hx + s * 6, 52, hx + s * 2, 43, hx - s * 6, 43, 3, 2.3, "t"));
    if (!flip) { curve(hx - 1, 51, hx + 4, 54, hx + 3, 60, 0.4, 0.4, "r"); curve(hx - 2, 56, hx + 2, 57, hx + 4, 55, 0.4, 0.4, "r"); }
    else { dot(hx - 2, 50, "u"); dot(hx - 2, 55, "u"); dot(hx - 2, 59, "u"); }
    // 飛ぶ水滴
    for (let k = 0; k < 8; k++) {
      const t = (f + k * 3) % 12, d = k % 2 ? 1 : -1;
      const x = 33.5 + d * (12 + (k % 4) * 2 + t * 0.9), y = 46 - (k % 3) * 4 + t * t * 0.09 - t * 0.8;
      fx(x, y, "I"); fx(x, y + 1, "H"); fx(x - 1, y + 1, "J"); fx(x + 1, y + 1, "G"); fx(x, y + 2, "G");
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
return hand_dryer_16bit;
},
function(){
const butsudan_16bit = (() => {
  // 金箔の仏壇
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
    const fl = [0, 1, 1, 0, -1, -1, 0, 0][f % 8];
    // 外箱
    part(() => {
      poly([[17, 9], [24, 4], [43, 4], [50, 9]], lin("990X", 48, 12, 24, 3));
      rect(17, 9, 34, 50, "0");
    });
    part(() => rect(15, 8, 38, 4, cyl("990XY", 15, 52)));
    seg(17, 9, 50, 9, 0.4, 0.4, "o");
    // 金の内陣
    part(() => rect(20, 14, 28, 36, (x, y) => pick("mnnooj", 1 - Math.hypot((x - 33.5) / 22, (y - 27) / 30))));
    part(() => {
      poly([[20, 14], [48, 14], [48, 19], [44, 18], [39, 21], [34, 18], [29, 21], [24, 18], [20, 19]], "n");
    });
    seg(21, 15, 47, 15, 0.4, 0.4, "j");
    // 光背と仏像
    part(() => ell(33.5, 27, 7, 8, "ooj"));
    part(() => {
      ell(33.5, 24.5, 2.8, 3, "mnno");
      poly([[30, 28], [37, 28], [40, 35], [27, 35]], lin("mno", 40, 36, 30, 27));
    });
    part(() => ell(33.5, 36.5, 7.5, 2, "mnoj"));
    // 段
    part(() => { rect(23, 39, 22, 3, cyl("abcd", 23, 44)); rect(20, 46, 28, 4, cyl("abcd", 20, 47)); });
    seg(23, 39, 44, 39, 0.4, 0.4, "j"); seg(20, 46, 47, 46, 0.4, 0.4, "j");
    // 灯明
    for (const x of [23, 44]) {
      part(() => { rect(x, 34, 2, 5, "7"); rect(x - 1, 38, 4, 2, "n"); });
      part(() => { ell(x + 0.5 + fl * 0.4, 30.5, 1.6, 2.8 + fl * 0.4, "h"); });
      dot(x + 0.5, 31, "j"); dot(x + 0.5 + fl, 30, "W");
      fx(x - 3, 31, fl > 0 ? "j" : "o"); fx(x + 4, 31, fl < 0 ? "j" : "o");
    }
    // 花
    for (const [x, c] of [[25, "3"], [42, "8"]]) {
      part(() => rect(x - 2, 44, 5, 3, cyl("FGHI", x - 2, x + 2)));
      part(() => { ell(x - 2, 43, 2, 1.4, "N"); ell(x + 3, 43, 2, 1.4, "M"); });
      dot(x - 2, 41, c); dot(x, 40, c); dot(x + 2, 42, c);
      dot(x - 1, 42, c); dot(x + 1, 43, c); dot(x, 41, "o");
    }
    // 香炉と線香
    part(() => { rect(29, 45, 10, 4, cyl("mnoj", 29, 38)); ell(33.5, 45, 5, 1.6, "D"); });
    seg(33, 39, 33, 44, 0.4, 0.4, "M"); dot(33, 39, "e");
    for (let j = 0; j < 26; j++) {
      const x = 33 + Math.sin(j / 3.2 - f / N * TAU * 3) * (0.6 + j * 0.12), y = 38 - j;
      if (j < 17 || (j + f) % 3) fx(x, y, j < 12 ? "7" : "6");
    }
    // 引き出し
    part(() => rect(20, 52, 28, 6, "9"));
    seg(21, 52, 46, 52, 0.4, 0.4, "o"); rect(32, 54, 4, 2, "o");
    // 開いた扉
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => poly([[X(17), 11], [X(30), 6], [X(30), 62], [X(17), 57]], lin("990XY", X(32), 66, X(14), 10)));
      part(() => poly([[X(19), 15], [X(28), 12], [X(28), 55], [X(19), 52]], lin("mno", X(30), 56, X(18), 14)));
      part(() => poly([[X(20.5), 18], [X(26.5), 16], [X(26.5), 51], [X(20.5), 49]], "0"));
      part(() => ell(X(23.5), 33, 2.4, 3.4, "noj"));
      dot(X(18), 34, "j"); dot(X(18), 35, "o");
    }
    part(() => { rect(14, 59, 40, 4, cyl("990XY", 14, 53)); });
    seg(15, 59, 52, 59, 0.4, 0.4, "o");
    spark(f % 24 < 12 ? 40 : 27, f % 24 < 12 ? 20 : 29, f % 6 < 3 ? 2 : 1, "j", "W");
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
return butsudan_16bit;
},
function(){
const wingback_chair_16bit = (() => {
  // 耳付きの安楽椅子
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
    const green = (x0, y0, x1, y1) => lin("LLMMMNN", x0, y0, x1, y1);
    // 脚
    part(() => {
      for (const [x, s] of [[15, -1], [52, 1]]) {
        curve(x, 52, x + s * 3, 57, x + s * 1, 63, 2.6, 1.3, lin("QRT", x + 4, 58, x - 3, 56));
      }
      seg(21, 53, 21, 59, 1.4, 1, "Q"); seg(46, 53, 46, 59, 1.4, 1, "Q");
    });
    // 背もたれと耳
    part(() => {
      poly([[17, 8], [23, 4], [34, 3], [45, 4], [51, 8], [50, 42], [18, 42]], green(56, 44, 18, 2));
    });
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => poly([[X(15), 7], [X(23), 8], [X(26), 14], [X(25), 24], [X(20), 30], [X(19), 40], [X(15), 40], [X(14), 22]], green(X(14) + 14, 40, X(14) - 2, 4)));
      curve(X(17), 10, X(23), 12, X(21), 24, 0.5, 0.5, "N");
    }
    for (const [x, y] of [[26, 12], [34, 12], [42, 12], [30, 19], [38, 19], [26, 26], [34, 26], [42, 26]]) {
      dot(x, y, "L"); dot(x + 1, y, "L"); dot(x, y - 1, "O");
      dot(x - 2, y + 2, "M"); dot(x + 3, y + 2, "M");
    }
    // 座面
    part(() => {
      rect(15, 42, 38, 12, cyl("LMMNM", 15, 52));
    });
    part(() => {
      ell(33.5, 41, 17, 4.6, "LMMNNO");
    });
    seg(17, 46, 50, 46, 0.5, 0.5, "O");
    for (let x = 18; x < 51; x += 4) dot(x, 51, "o");
    // 肘掛け
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => poly([[X(15), 37], [X(26), 35], [X(26), 55], [X(17), 55]], green(X(20) + 9, 56, X(20) - 6, 34)));
      part(() => ell(X(22), 35.5, 7.4, 4.8, "LMMNNO"));
      part(() => ell(X(23), 37, 3.6, 3.6, "LMNN"));
      dot(X(23), 37, "o");
      for (let y = 43; y < 54; y += 3) dot(X(18), y, "o");
    }
    // 肘掛けの本
    part(() => poly([[43, 30], [55, 27], [66, 30], [66, 33], [55, 35], [43, 33]], lin("abc", 62, 36, 46, 28)));
    part(() => {
      poly([[44, 28], [50, 25], [55, 28], [55, 32], [44, 31]], "7");
      poly([[55, 28], [60, 25], [65, 28], [65, 31], [55, 32]], "6");
    });
    seg(55, 28, 55, 32, 0.5, 0.5, "5");
    for (let k = 0; k < 2; k++) {
      seg(47, 28 + k * 2, 52, 29 + k * 2, 0.3, 0.3, "C");
      seg(58, 29 + k * 2, 62, 28 + k * 2, 0.3, 0.3, "C");
    }
    const t = f % 24;
    if (t >= 6 && t < 18) {
      const a = (t - 6) / 11 * Math.PI;
      const ex = 55 + Math.cos(a) * 10, ey = 27 - Math.sin(a) * 9;
      part(() => poly([[55, 28], [(55 + ex) / 2, ey - 2], [ex, ey], [ex, ey + 3], [(55 + ex) / 2, ey + 2], [55, 32]], lin("78", 55, 32, ex, ey)));
    }
    if (f % 48 < 8) spark(10, 8, f % 4 < 2 ? 2 : 1, "j", "W");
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
return wingback_chair_16bit;
},
function(){
const spiral_stair_16bit = (() => {
  // 鉄の螺旋階段
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#16131f","b":"#2f2c3d","c":"#4e4b62","d":"#7d7a94","e":"#5a2e1c","f":"#8a4a24","g":"#b86e32","h":"#dc9a4c","i":"#f4c47a","y":"#ffd23e","z":"#fff3a0","o":"#c9861c","w":"#ffffff"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 円筒状の陰影（左寄りに光）
  function cyl(x0, y0, w, h, ramp, over) {
    const n = ramp.length;
    rect(x0, y0, w, h, (x) => {
      const v = 1 - Math.abs((x - x0 + 0.5) / w - 0.3) / 0.7;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const lit = Math.floor(((f + 12) % 48) / 3) - 1;
    const at = (i) => {
      const a = 1.2 - (13 - i) * 0.54, y = 58 - i * 3.1;
      return { i, a, y, front: Math.sin(a) > 0, x: 36 + Math.cos(a) * 21, z: y + Math.sin(a) * 6 };
    };
    const steps = [];
    for (let i = 0; i < 14; i++) steps.push(at(i));
    const tread = (s) => {
      const on = s.i === lit, near = s.i === lit - 1;
      const pt = (da, r) => [36 + Math.cos(s.a + da) * r, s.y + Math.sin(s.a + da) * r * 0.3];
      const l = pt(-0.29, 25), m = pt(0, 26), r = pt(0.29, 25), c = [36, s.y];
      begin();
      for (let k = 3; k >= 1; k--) poly([[c[0], c[1] + k], [l[0], l[1] + k], [m[0], m[1] + k], [r[0], r[1] + k]], on ? "o" : "e");
      poly([c, l, m, r], on ? "y" : near ? "i" : s.front ? "h" : "g");
      line(l[0], l[1], m[0], m[1], on ? "z" : s.front ? "i" : "h");
      line(m[0], m[1], r[0], r[1], on ? "z" : s.front ? "i" : "h");
      line(36, s.y, pt(0.1, 20)[0], pt(0.1, 20)[1], on ? "z" : "e");
      end();
    };
    const rail = (s) => {
      begin();
      if (s.i % 2 === 1) line(s.x, s.z, s.x, s.z - 9, s.front ? "c" : "b");
      if (s.i < 13) {
        const n = steps[s.i + 1];
        if (n.front === s.front) seg(s.x, s.z - 9, n.x, n.z - 9, 0.9, 0.9, s.front ? "d" : "c");
      }
      put(s.x, s.z - 10, s.i === lit ? "z" : "d");
      end(s.front ? "K" : null);
    };
    ell(36, 62, 13, 3.5, "abcd");
    for (const s of steps) if (!s.front) { tread(s); rail(s); }
    begin();
    cyl(33, 10, 7, 52, "abcdcb");
    for (let y = 16; y < 60; y += 11) rect(32, y, 9, 2, "c");
    ell(36, 9, 4.5, 4.5, "abcdw");
    end();
    for (const s of steps) if (s.front) { tread(s); rail(s); }
    if (lit >= 0 && lit < 14) {
      const s = steps[lit];
      const x = 36 + Math.cos(s.a) * 17, y = s.y + Math.sin(s.a) * 5 - 3;
      sparkle(x, y, 2, "y", "w");
      glint(x + 4, y - 4, "z"); glint(x - 4, y - 2, "y");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spiral_stair_16bit;
},
function(){
const lectern_stand_16bit = (() => {
  // 革表紙を開く書見台
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#3d1d17","b":"#63301c","c":"#8c4a25","d":"#b56c31","e":"#da9a50","l":"#5b141f","m":"#8e2230","n":"#b93a3c","p":"#c8a577","q":"#e8d0a0","r":"#fbeac4","s":"#fffaea","y":"#ffd04a","o":"#c98a22","R":"#e23c4a","T":"#9c1c38"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 円筒状の陰影（左寄りに光）
  function cyl(x0, y0, w, h, ramp, over) {
    const n = ramp.length;
    rect(x0, y0, w, h, (x) => {
      const v = 1 - Math.abs((x - x0 + 0.5) / w - 0.3) / 0.7;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }

  function scene(f) {
    // 台座と一本脚
    begin();
    poly([[22, 60], [50, 60], [56, 65], [16, 65]], "c");
    rect(16, 64, 41, 2, "b");
    line(22, 60, 50, 60, "e");
    end();
    begin();
    cyl(31, 42, 11, 19, "abcdecb");
    ell(36, 49, 7.5, 3.5, "abcde");
    rect(29, 58, 15, 2, "d");
    rect(29, 43, 15, 2, "d");
    end();
    // 斜めの天板
    begin();
    poly([[9, 13], [63, 13], [66, 40], [6, 40]], (x, y) => ((y + Math.floor(x / 9)) % 6 === 0 ? "b" : "c"));
    poly([[6, 40], [66, 40], [66, 45], [6, 45]], "b");
    line(6, 40, 66, 40, "e");
    line(10, 13, 62, 13, "d");
    end();
    // 革表紙
    begin();
    poly([[11, 15], [33, 18], [36, 20], [39, 18], [61, 15], [65, 40], [39, 41], [36, 43], [33, 41], [7, 40]], "m");
    line(12, 15, 33, 18, "n"); line(39, 18, 60, 15, "n"); line(8, 40, 33, 41, "l"); line(39, 41, 64, 40, "l");
    put(9, 38, "y"); put(63, 38, "y"); put(13, 16, "y"); put(59, 16, "y");
    end();
    // 開いた頁
    begin();
    poly([[13, 16], [22, 14], [31, 16], [36, 20], [36, 39], [30, 36], [21, 35], [10, 37]], (x, y) => (x > 32 ? "q" : x < 15 ? "s" : "r"));
    poly([[36, 20], [41, 16], [50, 14], [59, 16], [62, 37], [51, 35], [42, 36], [36, 39]], (x, y) => (x < 40 ? "q" : "r"));
    for (let k = 0; k < 4; k++) {
      path([[16 - k / 2, 21 + k * 4], [23, 19 + k * 4], [31, 21 + k * 4]], "p");
      path([[41, 21 + k * 4], [49, 19 + k * 4], [56, 21 + k * 4]], "p");
    }
    rect(42, 19, 4, 4, "o"); put(43, 20, "y"); put(44, 21, "y");
    line(36, 20, 36, 38, "p");
    line(10, 38, 35, 40, "p"); line(37, 40, 62, 38, "p");
    end();
    // めくれる頁
    const p = (f + 40) % 48;
    if (p < 30) {
      const a = p / 30 * Math.PI, c = Math.cos(a), h = Math.sin(a);
      const ex = 36 + 24 * c, lift = 10 * h;
      const mx = 36 + 14 * c, mt = 16 - lift * 1.05;
      begin();
      poly([[36, 20], [mx, mt], [ex, 16 - lift * 0.6], [ex + 2 * c, 37 - lift * 0.6], [mx, 37 - lift], [36, 39]], c > 0.2 ? "s" : c > -0.4 ? "q" : "r");
      path([[36, 20], [mx, mt], [ex, 16 - lift * 0.6]], "s");
      if (Math.abs(c) > 0.5) for (let k = 0; k < 3; k++) line(36 + 5 * c, 24 + k * 4 - lift * 0.4, 36 + 19 * c, 22 + k * 4 - lift * 0.7, "p");
      end("p");
    }
    // しおり紐
    const sw = Math.sin(f * TAU / 24);
    begin();
    seg(36, 38, 36, 45, 1.2, 1.2, "R");
    seg(36, 45, 37 + sw * 3, 56, 1.2, 1.4, "R");
    seg(36, 40, 36, 45, 0.5, 0.5, "T");
    poly([[35 + sw * 3, 55], [40 + sw * 3, 55], [41 + sw * 3.6, 60], [38 + sw * 3.3, 58], [35 + sw * 3.6, 60]], "T");
    end();
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lectern_stand_16bit;
},
function(){
const french_curve_16bit = (() => {
  // 雲形定規
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#8a4508","b":"#c46c0c","c":"#e8920f","d":"#ffb327","e":"#ffd05a","h":"#fff0b0","w":"#ffffff","u":"#1f48b8","v":"#3d86f0","x":"#9fd4ff","y":"#ffd23a","o":"#e08a1c","t":"#eec79a","g":"#4a4a5c","p":"#ff7d94"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const fit = (p) => p.map((q) => [35 + (q[0] - 36) * 0.88, 34 + (q[1] - 34) * 0.92]);
    const shape = fit(spline([[8, 14], [18, 7], [33, 8], [46, 13], [58, 10], [65, 18], [61, 27], [50, 26], [43, 30], [42, 37], [48, 44], [44, 52], [34, 50], [28, 39], [18, 34], [8, 26]], true, 6));
    poly(shape, (x, y) => {
      const v = (x + y) % 27;
      if (v < 3) return "e";
      return pick("cd", 1 - (x * 0.4 + y) / 66, x, y);
    });
    path(shape.concat([shape[0]]), "b", "cde");
    const inner = shape.map((q) => [q[0], q[1] + 1]);
    path(inner.slice(0, 34), "h", "cdeb");
    // くりぬき穴
    const hole = (pts) => {
      const h = fit(spline(pts, true, 6));
      path(h.concat([h[0]]).map((q) => [q[0] + 1, q[1] + 1]), "h", "bcde");
      poly(h, "");
      path(h.concat([h[0]]), "a", "bcdeh");
    };
    hole([[16, 18], [25, 13], [34, 17], [32, 24], [26, 23], [20, 27], [15, 24]]);
    hole([[41, 19], [50, 16], [56, 19], [50, 22], [44, 23]]);
    hole([[33, 34], [36, 31], [37, 39], [40, 46], [35, 45]]);
    line(14, 15, 18, 12, "w"); line(20, 11, 22, 11, "w"); line(54, 15, 58, 18, "w");
    // 青い曲線と鉛筆
    const route = fit(spline([[6, 34], [13, 39], [22, 43], [27, 52], [33, 58], [43, 60], [51, 53], [52, 46], [47, 39], [48, 33], [53, 31], [57, 33]], false, 10));
    const t = Math.min(1, ((f + 22) % 48) / 40);
    const n = Math.max(1, Math.round(t * (route.length - 1)));
    const done = route.slice(0, n + 1);
    path(done.map((q) => [q[0], q[1] + 1]), "u");
    path(done, "v");
    const tip = route[n];
    const tx = tip[0], ty = tip[1];
    begin();
    poly([[tx, ty], [tx + 2, ty - 6], [tx + 6, ty - 2]], "t");
    poly([[tx + 2, ty - 6], [tx + 8, ty - 12], [tx + 12, ty - 8], [tx + 6, ty - 2]], "y");
    line(tx + 5, ty - 4, tx + 10, ty - 10, "o");
    poly([[tx + 8, ty - 12], [tx + 9, ty - 13], [tx + 13, ty - 9], [tx + 12, ty - 8]], "p");
    put(tx, ty, "g"); put(tx + 1, ty - 1, "g");
    end();
    if (t >= 1) sparkle(58, 40, 2 + (f % 2), "v", "w");
    else glint(tx - 2, ty + 1, "x");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return french_curve_16bit;
},
function(){
const braille_slate_16bit = (() => {
  // 点字盤と点筆
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#3f4458","b":"#6b728c","c":"#99a2bc","d":"#c6cee0","e":"#eef2fc","p":"#cdb98c","q":"#ecdcae","r":"#fdf2cc","s":"#fffcee","h":"#63301c","i":"#9c5428","j":"#cd8038","k":"#f2b462","w":"#ffffff","y":"#ffd84a"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 立体的な棒（ramp は暗→明、左上から光）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    seg(x0, y0, x1, y1, r0, r1, (x, y, t) => {
      const r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    begin();
    poly([[10, 21], [61, 21], [63, 65], [9, 65]], (x, y) => (x < 13 || y < 24 ? "s" : y > 61 ? "q" : "r"));
    end();
    const bump = (x, y) => { put(x, y, "w"); put(x + 1, y, "s"); put(x, y + 1, "q"); put(x + 1, y + 1, "p"); put(x + 2, y + 1, "p"); put(x + 1, y + 2, "p"); };
    for (const x of [15, 22, 28, 41, 48, 55]) bump(x, 24);
    // 金属枠
    begin();
    rect(7, 29, 58, 29, (x, y) => (y < 31 ? "e" : y > 55 ? "a" : y > 53 ? "b" : x < 9 ? "d" : (x + y) % 23 < 4 ? "d" : "c"));
    rect(5, 33, 3, 6, "b"); rect(5, 48, 3, 6, "b");
    for (const x of [9, 61]) for (const y of [32, 51]) { rect(x, y, 2, 2, "e"); put(x + 1, y + 1, "a"); }
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        const x = 13 + c * 12, y = 32 + r * 12;
        rect(x, y, 10, 10, "r");
        rect(x, y, 10, 1, "a"); rect(x, y, 1, 10, "a");
        rect(x + 1, y + 1, 9, 1, "p");
        rect(x, y + 9, 10, 1, "e"); rect(x + 9, y, 1, 10, "d");
      }
    }
    end();
    const spot = (c, d) => [15 + c * 12 + (d % 2) * 4, 45 + Math.floor(d / 2) * 3 - 1];
    const top = [[0, 0], [0, 2], [0, 3], [1, 0], [1, 1], [1, 4], [2, 0], [2, 3], [2, 4], [3, 1], [3, 2], [3, 4]];
    for (const q of top) { const p = spot(q[0], q[1]); bump(p[0], p[1] - 11); }
    const seq = [[0, 0], [0, 2], [0, 4], [0, 1], [1, 0], [1, 3], [1, 2], [2, 1], [2, 2], [2, 4], [3, 0], [3, 3]];
    const step = Math.floor(f / 4), phase = f % 4;
    const count = step + (phase >= 1 ? 1 : 0);
    for (let k = 0; k < count; k++) { const p = spot(seq[k][0], seq[k][1]); bump(p[0], p[1]); }
    const target = spot(seq[step][0], seq[step][1]);
    const lift = [3, 0, 1, 4][phase];
    const tx = target[0] + lift * 0.4, ty = target[1] - lift;
    begin();
    tube(tx, ty, tx + 2, ty - 11, 0.6, 1.4, "abde");
    tube(tx + 2, ty - 11, tx + 3, ty - 16, 2, 2, "abce");
    ell(tx + 4, ty - 22, 6.5, 6.8, "hhijk");
    end();
    glint(tx + 2, ty - 25, "w"); glint(tx + 1, ty - 24, "w");
    if (phase === 1) {
      glint(target[0] - 3, target[1] - 1, "y"); glint(target[0] - 2, target[1] - 3, "y"); glint(target[0] + 4, target[1] + 1, "y");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return braille_slate_16bit;
},
function(){
const slide_rule_16bit = (() => {
  // 計算尺
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#8c6c42","b":"#c3a46c","c":"#e2c890","d":"#f6e5b4","e":"#fff6d8","m":"#4a5068","n":"#7c86a0","o":"#b4bed4","p":"#e8eefa","k":"#3a2a28","r":"#e8323c","g":"#7ec4dc","h":"#bfe8f4","w":"#ffffff","y":"#ffe060"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const off = Math.round(4 * Math.sin(ph));
    const ticks = (x0, x1, y, dir, gap, long) => {
      let n = 0;
      for (let x = x0; x <= x1; x += gap, n++) line(x, y, x, y + dir * (n % long === 0 ? 4 : n % 2 === 0 ? 2 : 1), "k");
    };
    const stick = (x, y, w, h) => {
      rect(x, y, w, h, (px, py) => (py === y ? "e" : py >= y + h - 2 ? "b" : "d"));
    };
    begin();
    stick(10, 19, 52, 12);
    ticks(16, 56, 30, -1, 2, 5);
    for (let x = 17; x < 56; x += 7) { put(x, 22, "a"); put(x + 1, 22, "a"); put(x, 23, "a"); }
    line(16, 21, 56, 21, "c");
    end();
    begin();
    stick(10 + off, 32, 52, 11);
    ticks(14 + off, 58 + off, 32, 1, 3, 4);
    ticks(15 + off, 57 + off, 42, -1, 2, 5);
    for (let x = 19; x < 54; x += 9) { put(x + off, 37, "r"); put(x + off + 1, 37, "r"); }
    end();
    begin();
    stick(10, 44, 52, 13);
    ticks(16, 56, 44, 1, 3, 3);
    for (let x = 18; x < 56; x += 8) { put(x, 51, "a"); put(x, 52, "a"); put(x + 1, 52, "a"); }
    rect(10, 57, 52, 2, "a");
    end();
    for (const x of [8, 60]) {
      begin();
      rect(x, 19, 5, 12, (px) => (px === x ? "p" : px > x + 3 ? "n" : "o"));
      rect(x, 44, 5, 15, (px) => (px === x ? "p" : px > x + 3 ? "n" : "o"));
      for (const y of [22, 27, 47, 54]) { put(x + 2, y, "m"); put(x + 2, y - 1, "w"); }
      end();
    }
    // 透明カーソル
    const cx = 36 + Math.round(15 * Math.sin(ph + 1.7));
    const glass = { d: "h", e: "w", b: "g", c: "h" };
    for (let y = 18; y <= 59; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const c = g[y * S + x];
        if (glass[c]) g[y * S + x] = glass[c];
        else if (!c || c === "K") g[y * S + x] = (x + y) % 3 === 0 ? "h" : c || "g";
      }
    }
    begin();
    for (const y of [14, 59]) {
      rect(cx - 9, y, 19, 5, (px, py) => (py === y ? "p" : py > y + 2 ? "n" : "o"));
      put(cx - 7, y + 2, "m"); put(cx + 7, y + 2, "m");
    }
    end();
    line(cx - 8, 19, cx - 8, 58, "o"); line(cx + 8, 19, cx + 8, 58, "n");
    line(cx - 9, 19, cx - 9, 58, "K"); line(cx + 9, 19, cx + 9, 58, "K");
    line(cx, 19, cx, 58, "r");
    const gy = 20 + (f * 3) % 38;
    line(cx - 6, gy + 3, cx - 3, gy, "w");
    line(cx - 6, gy + 5, cx - 4, gy + 3, "w");
    if (f % 24 < 6) sparkle(cx + 7, 16, 2, "y", "w");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return slide_rule_16bit;
}
]);
