window.pixelBatch("5031-16bit",[
function(){
const speed_camera_16bit = (() => {
  // 速度取締カメラ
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
  const PAL = {"K":"#251728","a":"#353a4c","b":"#565e74","c":"#7f89a0","d":"#aab3c6","e":"#d8deea","l":"#0e1a3c","m":"#1f4a86","n":"#4a9ad8","w":"#ffffff","r":"#c3142c","s":"#ff3b3b","t":"#ff9a78","u":"#1c2140","v":"#333b68","x":"#55619a","y":"#ffe98a","h":"#4a4656","i":"#6a6676"};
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
    const p = (f + 14) % 48;
    const flash = p >= 22 && p <= 26;
    begin();
    rect(5, 60, 62, 6, (x, y) => (y === 60 ? "i" : (x + 4) % 14 < 7 && y === 63 ? "e" : "h"));
    end();
    // 支柱
    begin();
    cyl(22, 36, 9, 25, "abcdecb");
    rect(18, 57, 17, 4, "b"); rect(18, 57, 17, 1, "d");
    rect(20, 40, 13, 3, "c"); rect(20, 40, 13, 1, "e");
    end();
    // 箱
    begin();
    poly([[9, 13], [46, 13], [52, 9], [15, 9]], "e");
    poly([[46, 13], [52, 9], [52, 33], [46, 38]], "b");
    rect(9, 13, 37, 26, (x, y) => (y < 15 ? "e" : x < 11 ? "d" : y > 35 ? "b" : "c"));
    end();
    begin();
    poly([[7, 12], [46, 12], [48, 16], [7, 17]], "d");
    line(7, 12, 46, 12, "e");
    end();
    const lens = (cx, cy, r) => {
      begin();
      ell(cx, cy, r, r, "abde");
      ell(cx, cy, r - 2, r - 2, "a");
      ell(cx, cy, r - 3, r - 3, "llmn");
      put(cx - 2, cy - 2, "w"); put(cx - 1, cy - 2, "w"); put(cx - 2, cy - 1, "w"); put(cx + 2, cy + 2, "n");
      end();
    };
    lens(19, 27, 8);
    lens(36, 27, 7);
    put(27, 36, "s"); put(28, 36, "r"); put(12, 36, "a"); put(43, 36, "a"); put(43, 19, "a");
    // フラッシュ灯
    begin();
    rect(27, 3 + 1, 15, 8, (x, y) => (y === 4 ? "d" : "b"));
    rect(29, 6, 11, 4, flash ? "y" : "r");
    line(29, 6, 39, 6, flash ? "w" : "s");
    end();
    if (flash) {
      const k = p - 22, R = [11, 14, 12, 8, 4][k];
      for (let d = 7; d <= R + 6; d++) {
        glint(34 + d, 8, d % 2 ? "s" : "t"); glint(34 - d, 8, d % 2 ? "s" : "t");
        if (d < R + 3) { glint(34 + d, 8 + Math.round(d * 0.6), "t"); glint(34 - d * 0.8, 8 - Math.round(d * 0.3), "s"); }
      }
      if (k < 3) { sparkle(34, 8, 5 - k, "y", "w"); sparkle(52, 22, 3, "s", "w"); sparkle(58, 40, 2, "t", "w"); }
    }
    // 通り過ぎる車影
    const cx = Math.round(94 - p * 2.5);
    const clip = (pts, c) => poly(pts.map((q) => [Math.max(5, Math.min(66, q[0])), q[1]]), c);
    if (cx > -10 && cx < 82) {
      begin();
      clip([[cx - 16, 52], [cx - 9, 51], [cx - 4, 44], [cx + 8, 44], [cx + 13, 51], [cx + 17, 53], [cx + 17, 60], [cx - 17, 60], [cx - 17, 55]], "v");
      clip([[cx - 7, 51], [cx - 3, 46], [cx + 1, 46], [cx + 1, 51]], "x");
      clip([[cx + 3, 46], [cx + 7, 46], [cx + 10, 51], [cx + 3, 51]], "x");
      clip([[cx - 16, 53], [cx + 16, 53], [cx + 16, 55], [cx - 16, 55]], "x");
      for (const w of [cx - 10, cx + 10]) if (w > 9 && w < 62) { ell(w, 60, 4.5, 4.5, "u"); ell(w, 60, 1.8, 1.8, "d"); }
      if (cx - 16 >= 5 && cx - 16 < 64) rect(cx - 16, 55, 2, 2, "y");
      end();
      for (let k = 0; k < 3; k++) {
        const x = cx + 20 + k * 2, y = 47 + k * 5;
        for (let i = 0; i < 6 - k; i++) if (x + i < 67) glint(x + i, y, "x");
      }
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
return speed_camera_16bit;
},
function(){
const tetrapod_16bit = (() => {
  // 消波ブロック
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
  const PAL = {"K":"#251728","a":"#4c4a58","b":"#6e6b76","c":"#94909a","d":"#b8b4b8","e":"#dcd8d4","m":"#0f3468","n":"#175a9e","o":"#2486cc","p":"#4cb6e8","q":"#a4e4fa","w":"#ffffff","g":"#5c7a5a"};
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
    const ph = f * TAU / 48;
    const pod = (cx, cy, s, tilt) => {
      const leg = (a, len) => {
        const x = cx + Math.cos(a) * len * s, y = cy + Math.sin(a) * len * s;
        begin();
        tube(cx, cy, x, y, 7.6 * s, 4.6 * s, "abcde");
        ell(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 4 * s, 4 * s, "cde");
        end();
      };
      leg(-Math.PI / 2 + tilt, 17);
      leg(Math.PI * 0.86 + tilt, 16);
      leg(Math.PI * 0.14 + tilt, 16);
      begin();
      ell(cx, cy + 1, 7.5 * s, 7.5 * s, "abcde");
      tube(cx, cy + 1, cx + 2 * s, cy + 9 * s, 6 * s, 5.2 * s, "abcd");
      ell(cx + 2 * s, cy + 9.5 * s, 5 * s, 4.4 * s, "bcde");
      end();
      for (let k = 0; k < 9; k++) put(cx - 6 + (k * 7) % 13, cy - 8 + (k * 11) % 17, k % 2 ? "b" : "e");
    };
    pod(36, 27, 0.9, 0.04);
    pod(22, 41, 0.84, -0.25);
    pod(50, 41, 0.84, 0.28);
    // 打ち寄せる波
    const surf = (x) => 52 + 2.6 * Math.sin(x * 0.24 + ph * 2) + 1.2 * Math.sin(x * 0.55 - ph);
    begin();
    for (let x = 5; x <= 66; x++) {
      const edge = x < 9 ? 9 - x : x > 62 ? x - 62 : 0;
      const top = Math.round(surf(x)) + edge, bot = 65 - edge;
      for (let y = top; y <= bot; y++) {
        const d = y - top;
        let c = d === 0 ? "w" : d === 1 ? "q" : d < 4 ? "p" : d < 7 ? "o" : d < 10 ? "n" : "m";
        if (d > 3 && (x * 2 + y * 5 + f) % 24 < 3) c = "p";
        put(x, y, c);
      }
    }
    end();
    // 脚の間で砕けるしぶき
    const splash = (sx, sy, off) => {
      const t = ((f + off) % 24) / 24;
      if (t > 0.75) return;
      for (let k = 0; k < 11; k++) {
        const a = -Math.PI / 2 + (k - 5) * 0.23, v = 12 + (k * 5) % 9;
        const x = sx + Math.cos(a) * v * t * 0.8, y = sy + Math.sin(a) * v * t * 1.6 + 14 * t * t;
        glint(x, y, t < 0.4 ? "w" : "q");
        if (k % 2 === 0 && t < 0.5) { glint(x + 1, y, "q"); glint(x, y + 1, "p"); }
      }
      if (t < 0.4) { ell(sx, sy, 3 + t * 8, 2 + t * 4, "w"); ell(sx + 3, sy + 1, 2, 2, "q"); }
    };
    splash(31, 51, 4);
    splash(56, 51, 16);
    splash(15, 52, 13);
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
return tetrapod_16bit;
},
function(){
const toll_gate_16bit = (() => {
  // 料金所のゲート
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
  const PAL = {"K":"#251728","a":"#4a5068","b":"#747c94","c":"#a4acc0","d":"#d2d8e4","e":"#f6f8fc","m":"#143a66","n":"#2c6ea8","o":"#62b0dc","q":"#b8e8f8","r":"#a8182c","s":"#e8343c","t":"#ff7a68","u":"#1c5c8c","v":"#2c86b8","x":"#4cb4d8","g":"#1c8a42","h":"#48e070","i":"#c8ffb8","y":"#ffd24a","j":"#4a4656","k":"#6a6676"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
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

  function scene(f) {
    const k = f < 10 ? 0 : f < 22 ? (f - 10) / 12 : f < 32 ? 1 : f < 44 ? 1 - (f - 32) / 12 : 0;
    const go = f >= 7 && f < 34;
    const ang = -1.15 * (k * k * (3 - 2 * k));
    begin();
    rect(4 + 1, 59, 62, 6, (x, y) => (y === 59 ? "k" : y === 62 && x > 36 && x % 8 < 4 ? "y" : "j"));
    end();
    // 料金所
    begin();
    rect(9, 20, 24, 40, (x, y) => (x < 11 ? "e" : x > 29 ? "c" : "d"));
    rect(9, 47, 24, 13, (x) => (x < 11 ? "x" : x > 29 ? "u" : "v"));
    rect(9, 47, 24, 2, "e");
    end();
    begin();
    rect(12, 25, 18, 18, "b");
    rect(13, 26, 16, 16, (x, y) => ((x + y) % 19 < 3 ? "q" : (x + y) % 19 < 6 ? "o" : y > 36 ? "m" : "n"));
    line(21, 26, 21, 41, "d");
    rect(12, 43, 18, 2, "e");
    end();
    rect(14, 52, 12, 5, "u"); rect(15, 53, 10, 1, "x");
    // 屋根
    begin();
    poly([[9, 9], [34, 9], [39, 18], [5, 18]], (x, y) => (y < 11 ? "t" : x % 6 === 0 ? "r" : "s"));
    rect(5, 18, 35, 3, "r");
    rect(5, 18, 35, 1, "t");
    end();
    // 灯
    begin();
    rect(33, 24, 9, 17, "a");
    rect(33, 24, 9, 1, "b");
    ell(37, 28, 2.8, 2.8, go ? "a" : "rsst");
    ell(37, 36, 2.8, 2.8, go ? "ghhi" : "a");
    end();
    if (go) { glint(43, 34, "h"); glint(44, 36, "h"); glint(43, 38, "h"); glint(46, 36, "i"); }
    else { glint(43, 26, "s"); glint(44, 28, "s"); glint(43, 30, "s"); }
    // 遮断棒
    const px = 39, py = 48, len = 26;
    const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
    begin();
    seg(px, py, ex, ey, 2.4, 2, (x, y, t) => (Math.floor(t * 6) % 2 === 0 ? "s" : "e"));
    seg(px, py - 1, ex, ey - 1, 0.6, 0.6, (x, y, t) => (Math.floor(t * 6) % 2 === 0 ? "t" : "e"));
    end();
    begin();
    rect(34, 46, 10, 15, (x) => (x < 36 ? "y" : x > 41 ? "r" : "y"));
    for (let y = 50; y < 60; y += 5) line(34, y + 2, 43, y - 1, "a");
    rect(33, 59, 12, 2, "b");
    ell(39, 48, 3, 3, "abde");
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
return toll_gate_16bit;
},
function(){
const exit_light_16bit = (() => {
  // 緑の避難誘導灯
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
  const PAL = {"K":"#251728","a":"#2c3448","b":"#59647c","c":"#98a4b8","d":"#d4dce8","e":"#f4f8fc","g":"#0c5a3a","h":"#128a52","i":"#22b468","j":"#7ce8a8","k":"#c4f8d4","l":"#e4ffe8","w":"#ffffff"};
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
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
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

  function scene(f) {
    const ph = f * TAU / 24;
    const glow = Math.sin(ph);
    // 吊り金具
    begin();
    rect(21, 8, 4, 12, "b"); rect(47, 8, 4, 12, "b");
    line(21, 8, 21, 19, "d"); line(47, 8, 47, 19, "d");
    rect(17, 6, 38, 4, (x, y) => (y === 6 ? "d" : "c"));
    end();
    begin();
    rect(7, 18, 58, 39, (x, y) => (y < 20 ? "e" : y > 53 ? "b" : x < 9 ? "d" : "c"));
    end();
    begin();
    rect(11, 22, 50, 31, (x, y) => {
      const dx = (x - 36) / 27, dy = (y - 37) / 18;
      return pick("jkl", 1.15 - (dx * dx + dy * dy) * 0.75 + glow * 0.28, x, y);
    });
    end("h");
    // 扉
    rect(45, 25, 13, 28, "g");
    rect(47, 27, 9, 26, "l");
    poly([[47, 27], [50, 29], [50, 51], [47, 53]], "i");
    rect(43, 51, 2, 2, "h");
    // 走る人
    const step = Math.floor(f / 8);
    const x = 17 + step * 5;
    const pose = Math.floor(f / 4) % 2;
    const man = (x0, c, c2) => {
      const limb = (ax, ay, bx, by, r) => seg(x0 + ax, ay, x0 + bx, by, r, r, (px) => (px < 58 ? c : null));
      ell(x0 + 5, 28, 3.2, 3.2, c);
      limb(3, 33, 0, 41, 2.6);
      if (pose === 0) {
        limb(3, 33, 8, 36, 1.4); limb(8, 36, 11, 34, 1.3);
        limb(2, 33, -3, 34, 1.4); limb(-3, 34, -5, 38, 1.3);
        limb(1, 41, 7, 44, 1.9); limb(7, 44, 7, 50, 1.6);
        limb(0, 41, -3, 46, 1.9); limb(-3, 46, -8, 48, 1.6);
      } else {
        limb(3, 33, 6, 37, 1.4); limb(6, 37, 9, 38, 1.3);
        limb(2, 33, -1, 36, 1.4); limb(-1, 36, -1, 39, 1.3);
        limb(1, 41, 3, 46, 1.9); limb(3, 46, 1, 50, 1.6);
        limb(0, 41, 0, 46, 1.9); limb(0, 46, -4, 46, 1.6);
      }
      if (c2) limb(3, 32, 1, 38, 0.6);
    };
    man(x, "h", true);
    // 足元の影と流れる線
    for (let i = 0; i < 3; i++) if (x - 14 + i * 2 > 11) line(x - 14 + i * 2, 33 + i * 5, x - 11 + i * 2, 33 + i * 5, "i");
    line(12, 52, 44, 52, "j");
    if (glow > 0.3) {
      for (let i = 0; i < 4; i++) { glint(9 + i * 17, 60, "j"); glint(10 + i * 17, 61 + (glow > 0.8 ? 1 : 0), "i"); }
      glint(5, 30, "j"); glint(5, 44, "j"); glint(67, 30, "j"); glint(67, 44, "j");
    }
    put(14, 55, "h"); put(15, 55, glow > 0 ? "j" : "i");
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
return exit_light_16bit;
},
function(){
const hanfu_robe_16bit = (() => {
  // 漢服の襦裙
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
  const PAL = {"K":"#251728","a":"#2c6c74","b":"#479c98","c":"#72c4b4","d":"#a6e2cc","e":"#d8f8e4","f":"#f6fff6","r":"#8c142c","s":"#c4243c","t":"#ee4a50","u":"#ff8c78","y":"#ffd052","o":"#c48a24","p":"#ffb4c4","w":"#ffffff"};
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

  function scene(f) {
    const ph = f * TAU / 48;
    const w = Math.sin(ph * 2), w2 = Math.sin(ph * 2 - 1.2);
    // 裙
    begin();
    const hem = [];
    for (let i = 0; i <= 12; i++) {
      const x = 15 + i * 3.5 + w * 2 * (i / 12) + w2 * 1.2;
      hem.push([x, 62 + 1.8 * Math.sin(i * 1.5 - ph * 3)]);
    }
    poly([[27, 31], [45, 31]].concat(hem.reverse()), (x, y) => {
      const u = (x - 36) / (9 + (y - 31) * 0.4);
      const s = Math.sin(u * 11 + Math.sin(y * 0.12 - ph * 2) * 1.2);
      return s > 0.6 ? "e" : s > -0.2 ? "d" : s > -0.75 ? "c" : "b";
    });
    for (let x = 17; x < 57; x += 2) {
      for (let y = 56; y < 62; y++) if (g[y * S + x] && !g[(y + 2) * S + x]) { put(x, y, "y"); break; }
    }
    end();
    // 長い袖
    const sleeve = (dir, sw) => {
      const X = (d) => 36 + dir * d;
      begin();
      const pts = spline([[X(6), 14], [X(16), 18], [X(24), 26], [X(27) + sw * 0.8, 35], [X(27) + sw * 1.3, 47], [X(21) + sw * 1.3, 50], [X(15) + sw, 45], [X(13), 35], [X(8), 27]], true, 5);
      poly(pts, (x, y) => {
        const s = Math.sin((x * dir) * 0.55 - y * 0.35 + sw * 0.4);
        const lit = dir < 0 ? 1 : 0;
        return s > 0.55 ? (lit ? "f" : "e") : s > -0.3 ? (lit ? "e" : "d") : "c";
      });
      seg(X(25) + sw * 1.1, 42, X(20) + sw * 1.4, 47, 2.2, 2.2, "s", "cdef");
      seg(X(25) + sw * 1.1, 41, X(20) + sw * 1.4, 46, 0.5, 0.5, "y", "s");
      end();
    };
    sleeve(-1, w * 2.2);
    sleeve(1, w2 * 2.2);
    // 上衣
    begin();
    poly([[28, 10], [44, 10], [51, 16], [46, 25], [45, 32], [27, 32], [26, 25], [21, 16]], (x) => (x < 30 ? "e" : x > 42 ? "c" : "d"));
    end();
    // 交差する襟
    poly([[31, 9], [41, 9], [36, 19]], "f");
    seg(42, 10, 29, 27, 2.3, 2.3, "s");
    seg(41, 9, 29, 25, 0.5, 0.5, "u");
    seg(30, 10, 36, 18, 2.3, 2.3, "s");
    seg(31, 9, 37, 17, 0.5, 0.5, "u");
    line(33, 9, 36, 14, "K"); line(39, 9, 36, 14, "K");
    // 胸高の紅帯
    begin();
    rect(26, 26, 21, 6, (x, y) => (y === 26 ? "u" : y === 31 ? "r" : x > 42 ? "s" : "t"));
    rect(26, 29, 21, 1, "y");
    end();
    begin();
    seg(34, 31, 31 + w * 2, 50, 1.4, 2, "t");
    seg(37, 31, 40 + w2 * 2.5, 53, 1.4, 2, "s");
    seg(30 + w * 2, 49, 31 + w * 2, 51, 1.8, 1.8, "y");
    seg(40 + w2 * 2.5, 52, 41 + w2 * 2.5, 54, 1.8, 1.8, "y");
    end();
    begin();
    ell(31, 28, 3.5, 2.5, "rstu");
    ell(40, 28, 3.5, 2.5, "rstu");
    ell(35.5, 29, 2, 2, "oyy");
    end();
    // 舞う花びら
    const petal = (x, off) => {
      const t = ((f + off) % 48) / 48;
      const px = x + Math.sin(t * TAU * 2) * 3, py = 8 + t * 52;
      glint(px, py, "p"); glint(px + 1, py, "u"); glint(px, py - 1, "w");
    };
    petal(10, 5); petal(62, 28); petal(58, 44);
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
return hanfu_robe_16bit;
},
function(){
const toga_drape_16bit = (() => {
  // 古代のトーガ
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
  const PAL = {"K":"#251728","a":"#77708e","b":"#a49cb8","c":"#ccc6da","d":"#ece8f2","e":"#ffffff","p":"#4a1660","q":"#76269a","r":"#a84cc8","g":"#2c6a30","h":"#4c9c3c","i":"#90d45c","y":"#ffd24a","o":"#b87c1c","s":"#a89070","t":"#cbb48c","u":"#ead9b2","v":"#f8edd0","m":"#5a3018","n":"#8c5228","k":"#c08448"};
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
    const ph = f * TAU / 48;
    const w = (k) => Math.sin(ph * 2 - k);
    // 衣装掛けの首と台
    begin();
    cyl(32, 6, 9, 8, "mnkn");
    ell(36, 6, 6, 2.4, "mnk");
    end();
    // 下衣（チュニック）
    begin();
    poly([[30, 11], [33, 14], [39, 14], [42, 11], [53, 14], [62, 27], [54, 32], [50, 24], [51, 60], [21, 60], [22, 24], [18, 29], [11, 25], [19, 14]], (x) => (x < 27 ? "v" : x < 46 ? "u" : "t"));
    line(30, 12, 33, 15, "o"); line(33, 15, 39, 15, "o"); line(39, 15, 42, 12, "o");
    line(55, 30, 61, 26, "o"); line(51, 18, 50, 26, "s"); line(45, 17, 47, 24, "t");
    end();
    // 体に巻く布
    const hem = [];
    for (let i = 0; i <= 10; i++) hem.push([16 + i * 4 + w(i * 0.4) * 1.3, 63 + 1.6 * Math.sin(i * 1.7 - ph * 3)]);
    begin();
    poly([[17, 14], [27, 12], [34, 23], [43, 29], [52, 30], [54 + w(1) * 1.5, 45]].concat(hem.slice().reverse()).concat([[18 + w(2) * 1.5, 44], [18, 27]]), (x, y) => {
      const s = Math.sin((x - 22) * 0.45 - (y - 10) * 0.08 + Math.sin(y * 0.14 - ph * 2) * 1.2);
      return s > 0.7 ? "e" : s > 0 ? "d" : s > -0.7 ? "c" : "b";
    });
    path(hem.map((q) => [q[0], q[1] - 3]), "r", "bcde");
    path(hem.map((q) => [q[0], q[1] - 2]), "q", "bcde");
    path(hem.map((q) => [q[0], q[1] - 1]), "p", "bcde");
    end();
    // 斜めに重なるひだ
    const fold = (pts, thick) => {
      const s = spline(pts, false, 10);
      begin();
      for (let i = 1; i < s.length; i++) seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, "d");
      for (let i = 1; i < s.length; i++) {
        line(s[i - 1][0], s[i - 1][1] - thick + 1, s[i][0], s[i][1] - thick + 1, "e", "d");
        line(s[i - 1][0], s[i - 1][1] + thick - 2, s[i][0], s[i][1] + thick - 2, "q", "cd");
        line(s[i - 1][0], s[i - 1][1] + thick - 1, s[i][0], s[i][1] + thick - 1, "p", "cd");
      }
      end("a");
    };
    fold([[21, 17], [24, 34], [34, 45 + w(2) * 1.5], [52, 37]], 3.6);
    fold([[22, 16], [28, 28], [39, 36 + w(1)], [53, 29]], 4);
    fold([[23, 14], [30, 22], [39, 28], [51, 25]], 3);
    // 肩から垂れる端
    const sw = w(0.5) * 2;
    begin();
    poly([[15, 16], [26, 11], [27, 22], [23 + sw, 40], [24 + sw * 1.4, 54], [11 + sw * 1.4, 51], [13 + sw, 36]], (x) => {
      const s = Math.sin(x * 0.8 - sw * 0.6);
      return s > 0.4 ? "e" : s > -0.4 ? "d" : "c";
    });
    seg(16, 18, 13 + sw, 36, 1.4, 1.4, "q");
    seg(13 + sw, 36, 11 + sw * 1.4, 50, 1.4, 1.4, "q");
    seg(11 + sw * 1.4, 50, 24 + sw * 1.4, 53, 1.4, 1.4, "q");
    line(13 + sw * 1.4, 49, 22 + sw * 1.4, 51, "r");
    line(15 + sw, 36, 13 + sw * 1.4, 48, "r");
    end();
    // 月桂の小枝と留め具
    begin();
    line(12, 18, 30, 9, "o");
    end();
    const leaf = (x, y, dx, dy) => { begin(); tube(x, y, x + dx, y + dy, 2, 0.7, "ghi"); end("g"); };
    leaf(15, 16, -6, -2); leaf(16, 17, -2, 6); leaf(19, 15, -3, -7); leaf(24, 12, -1, -7); leaf(25, 13, 5, 3); leaf(27, 11, 4, -5);
    begin();
    ell(21, 14, 3.6, 3.6, "ooyy");
    put(20, 13, "e");
    end();
    const k = Math.floor(f / 8) % 3, sp = [[11, 9], [27, 5], [33, 16]][k];
    if (f % 8 < 5) sparkle(sp[0], sp[1], f % 8 === 2 ? 3 : 2, "y", "e");
    if (f % 24 < 8) sparkle(60, 11, 1 + (f % 2), "r", "e");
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
return toga_drape_16bit;
},
function(){
const cowboy_boots_16bit = (() => {
  // ウエスタンブーツ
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
  const PAL = {"K":"#251728","a":"#3c1a14","b":"#632c18","c":"#8e441e","d":"#b86428","e":"#dc8c3c","h":"#f8bc68","t":"#ffe4a8","m":"#4c5470","n":"#8890a8","o":"#c4cce0","w":"#ffffff","y":"#ffd858","k":"#1e1018"};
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
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), N0 = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * N0 + (dx || 0), cy + (q[0] - cx) * N0 + (q[1] - cy) * C + (dy || 0)]);
  }

  function scene(f) {
    const p = f % 24;
    const lift = p < 10 ? Math.round(3.5 * Math.sin(p / 10 * Math.PI)) : 0;
    const boot = (dx, dy, tilt, dark, spur) => {
      const R = (pts) => rot(pts, 16, 60, tilt, dx, dy);
      const C = dark ? { s: "c", hi: "d", lo: "b", deep: "a", st: "h" } : { s: "d", hi: "e", lo: "c", deep: "b", st: "t" };
      // かかと
      begin();
      poly(R([[43, 55], [55, 54], [54, 64], [45, 64]]), "a");
      poly(R([[45, 62], [54, 62], [54, 65], [45, 65]]), "k");
      const hl = R([[45, 57], [53, 56]]);
      path(hl, "c");
      end();
      // 胴と甲
      begin();
      const outline = R([[31, 9], [37, 13], [43, 10], [49, 13], [55, 9], [54, 24], [52, 37], [55, 48], [55, 56], [43, 57], [37, 61], [27, 62], [15, 62], [7, 60], [12, 56], [22, 51], [31, 45], [33, 36], [33, 24]]);
      poly(outline, (x, y) => {
        const u = x - dx;
        if (y > 58 + dy) return C.deep;
        return u > 50 ? C.lo : u > 45 ? C.s : u > 37 ? C.hi : u > 34 ? C.s : y > 50 + dy && u > 24 ? C.s : C.hi;
      });
      end();
      const P = (pts, c) => path(spline(R(pts), false, 8), c);
      P([[32, 11], [37, 15], [43, 12], [49, 15], [54, 11]], C.st);
      // 縫い取り模様
      P([[43, 18], [38, 22], [37, 28], [41, 30], [43, 27], [40, 25]], C.st);
      P([[43, 18], [48, 22], [49, 28], [45, 30], [43, 27], [46, 25]], C.st);
      P([[36, 33], [40, 37], [43, 41], [46, 37], [50, 33]], C.st);
      P([[43, 31], [43, 36]], C.st);
      P([[33, 43], [38, 47], [43, 50], [49, 47], [54, 43]], C.deep);
      P([[13, 58], [20, 55], [25, 56], [31, 53], [37, 55]], C.st);
      P([[9, 61], [27, 61], [37, 59], [43, 55], [55, 55]], C.lo);
      const sh = R([[36, 40], [35, 46], [25, 53], [16, 58]]);
      path(sh.slice(1), C.hi === "e" ? "h" : "e");
      if (!spur) return;
      // 拍車
      const s = R([[52, 52], [58, 54], [44, 52]]);
      begin();
      seg(s[2][0], s[2][1], s[0][0] + 2, s[0][1], 1.2, 1.2, "n");
      seg(s[0][0] + 1, s[0][1], s[1][0], s[1][1], 1.5, 1.2, "o");
      end();
      const cx = s[1][0], cy = s[1][1] + 1, a0 = f * TAU / 24;
      begin();
      for (let i = 0; i < 6; i++) {
        const a = a0 + i * TAU / 6;
        seg(cx, cy, cx + Math.cos(a) * 5.5, cy + Math.sin(a) * 5.5, 1.3, 0.5, i % 2 ? "o" : "n");
      }
      ell(cx, cy, 2.2, 2.2, "mnow");
      put(cx, cy, "m");
      end();
    };
    boot(-2, -6, 0.0, true, false);
    boot(2, -2, -lift * 0.028, false, true);
    if (p >= 10 && p < 15) {
      const k = p - 10;
      sparkle(46 - k, 64, 2, "y", "w");
      glint(60 + k / 2, 64 - k, "y"); glint(40 - k, 65, "t"); glint(54 + k, 65, "t"); glint(64, 62 - k, "t");
    }
    if (f % 16 < 4) sparkle(40, 16, 1 + (f % 2), "y", "w");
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
return cowboy_boots_16bit;
},
function(){
const tricorne_hat_16bit = (() => {
  // 三角帽子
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
  const PAL = {"K":"#251728","a":"#14101c","b":"#2a2638","c":"#433e56","d":"#605a78","e":"#857e9c","y":"#ffd24c","z":"#fff2a4","o":"#b47a1c","q":"#8d92b4","r":"#c4c8de","s":"#eceef8","w":"#ffffff","R":"#c8283c","T":"#801430"};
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
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), N0 = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * N0 + (dx || 0), cy + (q[0] - cx) * N0 + (q[1] - cy) * C + (dy || 0)]);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.1 * Math.sin(ph);
    const sway = Math.sin(ph * 2 - 0.8);
    const R = (pts) => rot(pts, 36, 48, tilt);
    const gold = (pts, thick) => {
      const s = R(spline(pts, false, 10));
      for (let i = 1; i < s.length; i++) seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, "y");
      path(s.map((q) => [q[0], q[1] + 1]), "o", "y");
      for (let i = 3; i < s.length; i += 6) put(s[i][0], s[i][1] - 1, "z");
    };
    // 山（低く平たい丸み）
    begin();
    poly(R(spline([[17, 42], [18, 30], [25, 23], [36, 21], [47, 23], [54, 30], [55, 42], [36, 46]], true, 6)), (x, y) => {
      const nx = (x - 31) / 22, ny = (y - 24) / 15, d = nx * nx + ny * ny;
      return d < 0.1 ? "e" : d < 0.35 ? "d" : d < 0.9 ? "c" : "b";
    });
    path(R(spline([[19, 33], [27, 30], [36, 29], [45, 30], [53, 33]], false, 8)), "a");
    path(R(spline([[19, 34], [27, 31], [36, 30], [45, 31], [53, 34]], false, 8)), "T");
    end();
    // 羽根
    const quill = R(spline([[23, 46], [18, 35], [18 + sway, 24], [25 + sway * 2, 14], [38 + sway * 3, 9]], false, 8));
    const featherFlip = () => {
      begin();
      for (let i = 3; i < quill.length; i++) {
        const t = i / (quill.length - 1), q = quill[i];
        const len = 9 * Math.sin(Math.min(1, t * 0.9 + 0.08) * Math.PI) + 1;
        const n = quill[Math.min(quill.length - 1, i + 1)], m = quill[i - 1];
        const d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
        const ux = (n[0] - m[0]) / d, uy = (n[1] - m[1]) / d;
        if (i % 4 !== 0) {
          seg(q[0], q[1], q[0] + (uy - ux * 0.5) * len, q[1] + (-ux - uy * 0.5) * len, 1.4, 0.6, i % 4 === 1 ? "r" : "s");
          seg(q[0], q[1], q[0] - (uy + ux * 0.5) * len * 0.6, q[1] + (ux - uy * 0.5) * len * 0.6, 1.3, 0.6, i % 4 === 3 ? "w" : "s");
        }
        ell(q[0], q[1], 2, 2, "s");
      }
      path(quill, "q");
      end("q");
    };
    featherFlip();
    // 折り上げたつば（左右の面と手前の角）
    const flap = (pts, fn) => { begin(); poly(R(spline(pts, true, 6)), fn); };
    flap([[8, 31], [17, 35], [28, 41], [36, 47], [44, 41], [55, 35], [64, 31], [56, 46], [46, 53], [36, 58], [26, 53], [16, 46]], (x, y) => (x < 30 ? (y < 44 ? "d" : "c") : x < 44 ? "c" : y < 44 ? "c" : "b"));
    path(R([[36, 49], [36, 56]]), "a");
    path(R(spline([[14, 39], [23, 47], [33, 53]], false, 8)), "b");
    path(R(spline([[58, 39], [49, 47], [39, 53]], false, 8)), "a");
    gold([[9, 31], [18, 35], [28, 41], [36, 47], [44, 41], [54, 35], [63, 31]], 1.3);
    end();
    gold([[9, 33], [17, 46], [27, 54], [36, 58], [45, 54], [55, 46], [63, 33]], 1);
    // 帽章
    const c = R([[22, 45]])[0];
    begin();
    ell(c[0], c[1], 5, 5, "TRR");
    ell(c[0], c[1], 2.6, 2.6, "ooyz");
    end();
    const g0 = R([[55, 35], [36, 58], [17, 35]])[Math.floor(f / 16) % 3];
    if (f % 16 < 5) sparkle(g0[0], g0[1], f % 16 === 2 ? 3 : 2, "y", "w");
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
return tricorne_hat_16bit;
},
function(){
const gaiwan_tea_16bit = (() => {
  // 蓋碗の工夫茶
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
  const PAL = {"K":"#251728","a":"#6e7ca4","b":"#a8b6d4","c":"#d6e0f0","d":"#f2f6fc","e":"#ffffff","u":"#14286c","v":"#2448ac","x":"#5a86dc","o":"#a8600c","p":"#e09418","q":"#ffc83c","r":"#fff094","s":"#dce4f4","t":"#aab8d8"};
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
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), N0 = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * N0 + (dx || 0), cy + (q[0] - cx) * N0 + (q[1] - cy) * C + (dy || 0)]);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.46 + 0.035 * Math.sin(ph * 2);
    const CX = 27, CY = 29;
    const R = (pts) => rot(pts.map((q) => [q[0] + CX, q[1] + CY]), CX, CY, tilt);
    const porcelain = (x, y) => {
      const C = Math.cos(tilt), N0 = Math.sin(tilt);
      const u = (x - CX) * C + (y - CY) * N0;
      return u < -11 ? "d" : u < -7 ? "e" : u < 5 ? "d" : u < 10 ? "c" : "b";
    };
    // 受け皿
    begin();
    poly(R(spline([[-19, 12], [-10, 10], [10, 10], [19, 12], [12, 18], [0, 19], [-12, 18]], true, 6)), porcelain);
    path(R(spline([[-16, 13], [-8, 16], [0, 17], [8, 16], [16, 13]], false, 8)), "v");
    end();
    // 碗
    begin();
    poly(R(spline([[-18, -7], [-6, -8], [6, -8], [18, -7], [15, 2], [10, 10], [6, 13], [-6, 13], [-10, 10], [-15, 2]], true, 6)), porcelain);
    path(R([[-16, -4], [-6, -3], [6, -3], [16, -4]]), "v");
    path(R(spline([[-12, 3], [-8, 0], [-4, 4], [0, 1], [4, 5], [8, 1], [12, 3]], false, 8)), "u");
    path(R(spline([[-10, 6], [-5, 8], [0, 5], [5, 8], [10, 6]], false, 8)), "x");
    for (const q of R([[-8, 3], [0, 4], [8, 4], [-4, 0], [4, 1]])) { ell(q[0], q[1], 1.6, 1.6, "v"); put(q[0], q[1], "x"); }
    path(R([[-7, 11], [7, 11]]), "v");
    path(R([[-17, -7], [17, -7]]), "e");
    end();
    // ずれた蓋
    begin();
    poly(R(spline([[-19, -9], [-16, -13], [-8, -16], [0, -16], [8, -13], [11, -9], [-4, -8]], true, 6)), porcelain);
    path(R([[-16, -11], [-4, -10], [9, -11]]), "v");
    for (const q of R([[-10, -13], [-2, -13], [5, -12]])) ell(q[0], q[1], 1.3, 1.3, "x");
    end();
    begin();
    poly(R([[-9, -20], [0, -20], [-2, -16], [-7, -16]]), "d");
    path(R([[-9, -19], [0, -19]]), "v");
    end();
    // 小杯
    const lip = R([[17, -6]])[0];
    const surf = 49;
    begin();
    poly(spline([[41, 49], [53, 47], [65, 49], [62, 59], [58, 63], [48, 63], [44, 59]], true, 6), (x) => (x < 45 ? "d" : x < 48 ? "e" : x < 57 ? "d" : x < 61 ? "c" : "b"));
    rect(49, 63, 9, 3, "b");
    ell(53, surf, 11, 3.6, "e");
    ell(53, surf + 0.4, 9, 2.4, "p");
    ell(52, surf + 0.2, 5, 1.4, "q");
    path(spline([[44, 55], [48, 58], [53, 55], [58, 58], [62, 54]], false, 8), "v");
    ell(53, 57, 1.6, 1.6, "u");
    end();
    // 細い茶の筋
    const stream = spline([[lip[0] - 1, lip[1]], [lip[0] + 4, lip[1] + 1], [lip[0] + 7, lip[1] + 7], [52, surf]], false, 12);
    begin();
    for (let i = 1; i < stream.length; i++) seg(stream[i - 1][0], stream[i - 1][1], stream[i][0], stream[i][1], 1.1, 1.1, "q");
    for (let i = 0; i < stream.length; i++) if ((i - f * 3 + 480) % 10 < 4) put(stream[i][0], stream[i][1], "r");
    end("o");
    const rip = f % 8;
    glint(50 - rip / 2, surf, "r"); glint(54 + rip / 2, surf, "r");
    if (rip < 4) { glint(49 - rip, surf - 2 - rip, "q"); glint(56 + rip, surf - 2 - rip, "q"); }
    // 湯気
    const steam = (x, y0, off, h) => {
      for (let k = 0; k < h; k++) {
        const t = (k + f / 2) % h;
        const y = y0 - t, sx = x + Math.sin(t * 0.45 + off) * 2.4;
        if ((k % 7) < 4) { glint(sx, y, "s"); glint(sx + 1, y, t > h * 0.6 ? "t" : "s"); }
      }
    };
    steam(52, 41, 0, 18);
    steam(60, 43, 2.5, 14);
    steam(42, 17, 4, 12);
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
return gaiwan_tea_16bit;
},
function(){
const kvass_16bit = (() => {
  // ライ麦の微発泡クワス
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
  const PAL = {"K":"#251728","a":"#4c2016","b":"#7a3820","c":"#a8582c","d":"#d0803c","e":"#eeac60","f":"#ffd89a","m":"#3a1008","n":"#6c2408","o":"#a44408","p":"#d8740c","q":"#ffb038","r":"#fff0b8","g":"#2c140c","h":"#4c2814","i":"#784624","j":"#a46c38","k":"#c89458","w":"#ffffff"};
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

  function scene(f) {
    // 取っ手
    begin();
    for (let a = 0; a < 40; a++) {
      const t = -1.9 + a * 0.1;
      ell(12.5 - Math.cos(t) * 5.5, 43 + Math.sin(t) * 10, 3, 3, "bcde");
    }
    end();
    // 丸い陶の杯
    begin();
    poly(spline([[10, 28], [30, 26], [50, 28], [53, 40], [50, 54], [42, 63], [30, 65], [18, 63], [10, 54], [7, 40]], true, 8), (x, y) => {
      const nx = (x - 30) / 24, ny = (y - 42) / 25;
      const v = 0.62 - nx * 0.42 - ny * 0.3 - nx * nx * 0.35;
      return pick("abcde", v, x, y);
    });
    for (let x = 8; x <= 53; x++) {
      const yy = 42 + Math.round(3 * Math.sin((x - 30) / 14 + 1.57));
      put(x, yy, "f"); put(x, yy + 1, "e");
      if (x % 6 < 3) put(x, yy + 4 + (x % 6 === 1 ? 1 : 0), "a");
      put(x, yy + 7, "a");
    }
    ell(17, 36, 2, 4, "f", "cde");
    end();
    begin();
    ell(30, 28, 22, 8, "ccdef");
    ell(30, 28.5, 18.5, 5.8, "n");
    ell(30, 29.5, 17, 4.8, "o");
    ell(26, 30, 9, 2.6, "p");
    ell(23, 30, 4, 1.2, "q");
    end();
    // 表面の泡
    const bubble = (x, y, r) => {
      ell(x, y, r, r, "q");
      if (r >= 2) { ell(x, y, r - 1, r - 1, "p"); put(x - 1, y - 1, "r"); }
      else put(x, y, "r");
    };
    for (let k = 0; k < 9; k++) {
      const x = 15 + k * 3.8, y = 25.5 + (k * 5) % 7 * 0.9;
      const t = (f + k * 7) % 24;
      if (t < 16) bubble(x, y, t < 6 ? 1 : 2);
    }
    // のぼって縁で弾ける泡
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 14 + (k * 13) % 33 + Math.sin(t * 7 + k) * 1.6;
      const y = 27 - t * 18;
      if (t < 0.72) {
        glint(x, y, "q");
        if (k % 2) { glint(x + 1, y, "p"); glint(x, y - 1, "r"); glint(x + 1, y - 1, "q"); }
      } else {
        for (const d of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, 1]]) glint(x + d[0], y + d[1], t < 0.86 ? "r" : "q");
      }
    }
    // 黒パン
    begin();
    poly(spline([[41, 48], [45, 40], [54, 38], [62, 41], [65, 48], [62, 52], [63, 64], [53, 66], [43, 64], [44, 52]], true, 6), "h");
    poly(spline([[44, 47], [47, 43], [54, 41], [61, 43], [63, 48], [59, 50], [60, 62], [53, 63], [46, 62], [47, 50]], true, 6), (x, y) => ((x * 7 + y * 3) % 11 === 0 ? "i" : (x * 3 + y * 5) % 13 === 0 ? "k" : "j"));
    for (const q of [[49, 46], [56, 48], [52, 55], [57, 59], [49, 59]]) { put(q[0], q[1], "g"); put(q[0] + 1, q[1] - 1, "g"); put(q[0], q[1] + 1, "k"); }
    path([[45, 41], [54, 39], [62, 41]], "i");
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
return kvass_16bit;
}
]);
