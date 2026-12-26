window.pixelBatch("5231-16bit",[
function(){
const sherwani_16bit = (() => {
  // 金刺繍のシェルワニ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const beam = 60 - (f / N) * 66;
    const gold = (y) => {
      const d = y - beam;
      return Math.abs(d) < 3 ? "p" : Math.abs(d) < 6 ? "o" : "n";
    };
    const g = (x, y) => px(x, y, gold(y));
    // 脚と靴
    for (const s of [-1, 1]) {
      part(() => {
        rect(34 + s * 5 - 3, 48, 7, 11, (x) => tone((x - (34 + s * 5 - 3)) / 6, "xyzw"));
      });
      part(() => {
        ell(34 + s * 7, 60, 5.5, 2.6, "mnop");
        px(34 + s * 12, 58, "n"); px(34 + s * 12, 57, "o");
      });
    }
    // 袖
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 10, 16, 34 + s * 17, 37, 4.6, 3.4, s < 0 ? "w" : "z");
        line(34 + s * 13, 20, 34 + s * 18, 35, s < 0 ? "z" : "y");
        for (let i = -3; i <= 3; i++) g(34 + s * 16 + i, 34 - s * Math.round(i * 0.3));
        for (let i = -3; i <= 3; i += 2) g(34 + s * 15 + i, 31 - s * Math.round(i * 0.3));
      });
      part(() => ell(34 + s * 18, 40, 2.6, 2.8, "vxy"));
    }
    // 上着
    part(() => {
      poly([[24, 12], [44, 12], [46, 28], [44, 34], [49, 53], [19, 53], [24, 34], [22, 28]], (x, y) => {
        const t = (x - 22) / 24;
        return t < 0.18 ? "w" : t > 0.85 ? "y" : t > 0.65 || (x === 27 && y > 36) || (x === 41 && y > 36) ? "z" : "w";
      });
      line(34, 14, 34, 52, "y");
      for (let y = 17; y <= 38; y += 4) { px(34, y, gold(y)); px(35, y, "m"); }
      // 唐草
      for (let y = 36; y <= 50; y++) {
        for (const s of [-1, 1]) {
          g(34 + s * (7 + Math.round(2.5 * Math.sin((y - 36) * 0.9))), y);
          if ((y - 36) % 4 === 1) { g(34 + s * 11, y); g(34 + s * 12, y - 1); g(34 + s * 3, y); g(34 + s * 4, y + 1); }
        }
      }
      for (let x = 20; x <= 48; x++) { g(x, 51); if (x % 3 === 0) g(x, 49); }
      for (let y = 16; y <= 30; y += 3) {
        g(32, y); g(36, y); g(30, y + 1); g(38, y + 1);
      }
    });
    // 立ち襟と首
    part(() => ell(34, 8, 3.6, 3.5, "vxy"));
    part(() => {
      poly([[28, 9], [33, 11], [35, 11], [40, 9], [41, 14], [27, 14]], "z");
      for (let x = 28; x <= 40; x++) g(x, 13);
      g(32, 11); g(36, 11);
    });
    // 赤い肩掛け
    part(() => {
      const w = Math.round(Math.sin(f / N * TAU));
      poly([[40, 11], [48, 13], [50, 25], [52 + w, 47], [44 + w, 48], [43, 26], [39, 17]], (x, y) => (x > 48 ? "b" : (x * 2 + y) % 11 === 0 ? "e" : x < 43 ? "d" : "c"));
      line(42, 14, 45, 45, "d");
      for (let x = 44; x <= 52; x++) { g(x + w, 45); if (x % 2 === 0) { px(x + w, 49, "o"); px(x + w, 50, "n"); } }
      for (let y = 16; y <= 42; y += 6) { g(47, y); g(46, y + 1); g(48, y + 1); g(47, y + 2); }
    });
    for (const [ox, k] of [[24, 0], [39, 1], [30, 2]]) {
      const y = Math.round(beam) + k * 2 - 2;
      if (y > 16 && y < 52 && f % 3 !== k) spark(ox, y, 2, "p");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sherwani_16bit;
},
function(){
const kariginu_16bit = (() => {
  // 公家の狩衣
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const fl = Math.round(3 * Math.sin(ph)), fr = Math.round(3 * Math.sin(ph - 1.2));
    const moegi = (x, y) => ((x * 2 + y * 3) % 17 === 0 || (x * 2 + y * 3) % 17 === 1 && y % 4 === 0 ? "j" : "i");
    // 指貫（紫の袴）と沓
    part(() => {
      poly([[25, 45], [43, 45], [47, 58], [36, 58], [34, 50], [32, 58], [21, 58]], (x) => (x % 5 === 0 ? "F" : x > 36 ? "G" : "H"));
    });
    for (const s of [-1, 1]) part(() => ell(34 + s * 8, 60, 5.5, 2.4, "K12"));
    // 大きな袖
    for (const s of [-1, 1]) {
      const d = s < 0 ? fl : fr;
      const X = (v) => 34 + s * v;
      part(() => {
        poly([[X(10), 24], [X(18), 27], [X(27), 33 - d], [X(28), 49 - d], [X(20), 52 - Math.round(d / 2)], [X(12), 46]], (x, y) => {
          const u = Math.abs(x - 34);
          if (u > 25) return "h";
          return Math.abs((u - 14) - (y - 36) * 0.35) < 1 || y > 49 - d ? "h" : moegi(x, y);
        });
        // 袖口の括り紐
        for (let y = 34 - d; y <= 48 - d; y++) {
          px(X(25), y, y % 3 ? "d" : "R");
        }
        line(X(25), 48 - d, X(23), 56 - d, "c"); line(X(25), 48 - d, X(27), 55 - d, "d");
        px(X(23), 57 - d, "o"); px(X(27), 56 - d, "o");
      });
    }
    // 身頃（肩の開きから下の衣がのぞく）
    part(() => {
      poly([[25, 26], [43, 26], [46, 48], [22, 48]], (x, y) => (x > 40 ? "h" : x < 25 ? "j" : moegi(x, y)));
      for (const s of [-1, 1]) {
        poly([[34 + s * 6, 26], [34 + s * 12, 25], [34 + s * 14, 30], [34 + s * 9, 34]], "w");
        line(34 + s * 9, 27, 34 + s * 11, 32, "c");
        line(34 + s * 10, 27, 34 + s * 12, 31, "d");
        line(34 + s * 6, 26, 34 + s * 9, 34, "g");
      }
      rect(24, 41, 21, 3, "g");
      rect(31, 41, 3, 8, "h"); rect(35, 41, 2, 7, "g");
      line(32, 42, 32, 48, "j");
    });
    // 顔
    part(() => {
      ell(34, 19, 8, 7.5, "yzzzw");
      for (const x of [30, 37]) {
        if (f % 48 > 44) rect(x, 20, 2, 1, "K");
        else { rect(x, 19, 2, 2, "K"); px(x, 19, "1"); }
        px(x, 16, "t"); px(x + 1, 16, "t");
      }
      rect(33, 23, 3, 1, "c");
      px(28, 22, "M"); px(29, 22, "M"); px(39, 22, "M"); px(40, 22, "M");
    });
    // 丸い襟
    part(() => {
      poly([[27, 25], [34, 28], [41, 25], [40, 29], [34, 31], [28, 29]], "h");
      line(28, 27, 34, 29, "j"); px(39, 27, "w");
    });
    // 烏帽子
    part(() => {
      poly([[26, 15], [27, 8], [31, 4], [38, 3], [42, 7], [42, 15], [38, 12], [30, 12]], (x, y) => (x < 30 && y < 12 ? "2" : x > 38 ? "K" : "1"));
      line(30, 6, 34, 4, "3");
      line(33, 8, 39, 8, "K"); line(32, 10, 40, 10, "K");
      rect(26, 13, 17, 2, "1");
    });
    line(27, 15, 29, 23, "K"); line(41, 15, 39, 23, "K");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kariginu_16bit;
},
function(){
const sheepskin_boots_16bit = (() => {
  // もこもこムートンブーツ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU * 2;
    const lift = [Math.max(0, Math.round(5 * Math.sin(ph))), Math.max(0, Math.round(-5 * Math.sin(ph)))];
    ell(34, 60, 27, 2.4, "34");
    const boot = (cx, base, up, back) => {
      const by = base - up;
      const jig = Math.round(1.2 * Math.sin(f / N * TAU * 4 + (back ? 2 : 0)));
      part(() => {
        poly([[cx - 8, by - 34], [cx + 9, by - 34], [cx + 11, by - 16], [cx + 11, by - 3], [cx - 7, by - 3], [cx - 8, by - 16]], (x, y) => {
          const t = (x - cx + 9) / 21;
          if ((x * 7 + y * 5) % 23 === 0) return back ? "v" : "x";
          return tone(t, back ? "tuvv" : "uvxx");
        });
        // つま先
        ell(cx - 8, by - 8, 10, 8, back ? "tuvvx" : "uvxxy");
        rect(cx - 8, by - 9, 14, 7, back ? "v" : "x");
        // 靴底
        poly([[cx - 17, by - 5], [cx + 11, by - 5], [cx + 11, by - 1], [cx + 8, by], [cx - 14, by], [cx - 17, by - 2]], (x, y) => (y >= by - 1 ? "t" : y === by - 5 ? "z" : "y"));
        for (let y = by - 28; y < by - 6; y += 2) px(cx + 3, y, back ? "y" : "z");
        for (let x = cx - 13; x < cx; x += 2) px(x, by - 12 + Math.round((x - cx + 7) * (x - cx + 7) / 18), back ? "y" : "z");
      });
      // 羊毛の縁
      part(() => {
        const top = by - 34;
        ell(cx + 0.5, top + 1, 10, 4, "yzww");
        for (let i = 0; i < 6; i++) ell(cx - 8 + i * 3.6, top + 2 + (i % 2 ? jig : -jig) * 0.6, 3.4, 3.6, back ? "yyzw" : "yzwwW");
        for (let i = 0; i < 5; i++) ell(cx - 6 + i * 3.4, top - 1 - (i % 2 ? -jig : jig) * 0.7, 3, 3, back ? "yzzw" : "zwwWW");
      });
    };
    boot(46, 55, lift[0], true);
    boot(25, 60, lift[1], false);
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(ph + i * Math.PI);
      if (lift[i] === 0 && s > -0.5 && s <= 0.1) {
        const x = i ? 25 : 46, y = i ? 59 : 54;
        for (const d of [-19, -21, 14, 16]) dust(x + d, y - (Math.abs(d) % 3), "4");
      }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sheepskin_boots_16bit;
},
function(){
const tepache_16bit = (() => {
  // パイナップルのテパチェ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 素焼きの壺（傾けて注ぐ）
    part(() => {
      seg(52, 10, 60, 17, 2.2, 2.2, (x, y) => (x + y < 74 ? "r" : "q"));
      seg(58, 17, 54, 22, 2, 2, "q");
    });
    part(() => {
      ell(46, 18, 13, 11.5, "uqqrs");
      line(40, 25, 52, 9, "u");
      line(43, 27, 56, 13, "u");
      for (let i = 0; i < 5; i++) { px(43 + i * 2.6, 23 - i * 2.6, "y"); px(45 + i * 2.6, 24 - i * 2.6, "y"); }
    });
    part(() => {
      seg(38, 17, 30, 20, 5, 3.5, (x, y) => (y < 18 ? "r" : "q"));
      seg(31, 17, 27, 25, 2.4, 2.4, (x, y) => (y < 20 ? "s" : "r"));
      seg(29, 20, 28, 23, 1, 1, "t");
    });
    // パイナップル
    for (const [dx, dy, c] of [[-7, -5, "g"], [7, -5, "g"], [-4, -10, "h"], [4, -10, "h"], [0, -12, "i"]]) {
      part(() => poly([[46, 36], [50 + dx, 36 + dy], [54, 36]], c));
    }
    part(() => {
      ell(50, 48, 10.5, 13, "mnnoo");
      for (let y = 36; y <= 60; y++) {
        for (let x = 40; x <= 60; x++) {
          const c = at(x, y);
          if (c !== "m" && c !== "n" && c !== "o") continue;
          if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) px(x, y, "v");
          else if ((x + y) % 6 === 3 && (x - y + 60) % 6 === 3) px(x, y, "t");
        }
      }
    });
    // グラス
    part(() => {
      poly([[10, 34], [35, 34], [32, 60], [13, 60]], (x, y) => {
        if (y < 39) return x > 31 ? "D" : "E";
        if (y > 56) return "D";
        return x < 15 ? "p" : x > 29 ? "n" : "o";
      });
      rect(11, 39, 23, 2, "p");
      for (let x = 11; x <= 33; x++) if ((x + Math.floor(f / 4)) % 4 < 2) px(x, 38, "w");
      // 回る氷
      for (let i = 0; i < 2; i++) {
        const a = ph + i * Math.PI, x = 22 + Math.round(6 * Math.cos(a)), y = 46 + Math.round(2.5 * Math.sin(a)) + i * 2;
        poly([[x - 4, y - 3], [x + 3, y - 4], [x + 4, y + 3], [x - 3, y + 4]], "p");
        line(x - 3, y - 3, x + 2, y - 3, "W"); line(x - 3, y - 3, x - 3, y + 2, "W");
        line(x + 3, y - 2, x + 3, y + 3, "n"); line(x - 2, y + 3, x + 3, y + 3, "n");
      }
      for (let i = 0; i < 7; i++) {
        const y = 55 - (f + i * 7) % 16, x = 15 + (i * 7) % 16;
        px(x, y, "w");
        if (i % 3 === 0) { px(x + 1, y, "p"); px(x, y - 1, "W"); }
      }
      line(13, 36, 15, 55, "W");
    });
    // 注ぐ流れ
    for (let y = 25; y < 40; y++) {
      const x = 26 - Math.round((y - 25) * (y - 25) / 50);
      dust(x - 1, y, "n"); dust(x, y, (y - f + 48) % 5 < 2 ? "p" : "o"); dust(x + 1, y, "o"); dust(x + 2, y, "m");
    }
    for (let i = 0; i < 5; i++) {
      const a = (f + i * 5) % 12;
      dust(21 + (i - 2) * 3 + Math.round((i - 2) * a / 6), 37 - Math.round(a * (12 - a) / 8), i % 2 ? "p" : "o");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tepache_16bit;
},
function(){
const mint_julep_16bit = (() => {
  // ミントジュレップ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const sway = Math.round(1.6 * Math.sin(ph * 2));
    // ストロー
    const sx = 16 + Math.round(5 * Math.cos(ph)), sy = 8 + Math.round(2 * Math.sin(ph));
    part(() => {
      seg(sx, sy, 30, 34, 1.7, 1.7, (x, y) => ((x + y * 2) % 8 < 4 ? "d" : "W"));
    });
    // ミント
    const leaf = (x, y, a, len, ramp) => {
      const dx = Math.cos(a), dy = Math.sin(a);
      part(() => {
        const mx = x + dx * len * 0.5, my = y + dy * len * 0.5;
        poly([[x, y], [mx - dy * len * 0.34, my + dx * len * 0.34], [x + dx * len, y + dy * len], [mx + dy * len * 0.34, my - dx * len * 0.34]], ramp[0]);
        poly([[x, y], [mx + dy * len * 0.34, my - dx * len * 0.34], [x + dx * len, y + dy * len]], ramp[1]);
        line(x, y, x + dx * len * 0.8, y + dy * len * 0.8, ramp[2]);
      });
    };
    seg(40, 30, 43, 17, 1, 1, "g");
    leaf(43, 20, -0.2 + sway * 0.08, 15, "ghi");
    leaf(42, 20, -2.6 + sway * 0.08, 11, "fgh");
    leaf(43, 17, -1.15 + sway * 0.1, 15, "hij");
    leaf(42, 18, -2.0 + sway * 0.1, 13, "ghi");
    leaf(39, 27, 0.15 - sway * 0.06, 15, "fgh");
    // 砕き氷の山
    part(() => {
      ell(33, 33, 17, 11, "DEEWW");
    });
    const ice = [[20, 32], [27, 27], [35, 25], [42, 30], [31, 32], [24, 35], [38, 34], [46, 34], [33, 29]];
    ice.forEach(([x, y], i) => {
      part(() => {
        poly([[x - 3, y], [x - 1, y - 3], [x + 3, y - 2], [x + 4, y + 2], [x, y + 4]], i % 2 ? "E" : "W");
        line(x, y + 3, x + 3, y + 1, "D");
      });
    });
    leaf(36, 33, -2.9 - sway * 0.05, 9, "ghi");
    leaf(38, 33, -0.7 + sway * 0.08, 11, "hij");
    // 銀の杯
    part(() => {
      poly([[15, 36], [52, 36], [47, 58], [20, 58]], (x, y) => {
        const l = 15 + (y - 36) * 0.23, t = (x - l) / (67 - l - l);
        return t > 0.14 && t < 0.24 ? "W" : tone(t, "2344555");
      });
    });
    part(() => {
      rect(14, 35, 40, 3, (x) => tone((x - 14) / 39, "3455W"));
      rect(19, 55, 30, 3, (x) => tone((x - 19) / 29, "2345W"));
      ell(33.5, 59, 16, 2.5, "2345");
    });
    rect(18, 40, 32, 1, "3");
    // 霜
    area(17, 41, 50, 54, (x, y) => {
      const c = at(x, y);
      if (!c || c === "K") return "";
      const h = (x * 13 + y * 29 + x * y) % 17;
      return h === 0 ? "W" : h === 5 ? "E" : "";
    });
    const gl = [[22, 45], [41, 50], [34, 27], [27, 52], [45, 42], [20, 32]];
    const i = Math.floor(f / 8);
    spark(gl[i][0], gl[i][1], [1, 1, 2, 3, 3, 2, 1, 1][f % 8], "E");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mint_julep_16bit;
},
function(){
const falooda_16bit = (() => {
  // バラ色のファルーダ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 脚と台
    part(() => {
      rect(31, 47, 7, 11, (x) => tone((x - 31) / 6, "DEW"));
      ell(34, 51, 5, 2.4, "CDEW");
    });
    part(() => ell(34, 59, 15, 3, "CDEEW"));
    // 高杯の中身
    const half = (y) => (y < 36 ? 17 - (y - 22) * 0.1 : 15.6 - (y - 36) * (y - 36) / 14);
    part(() => {
      area(17, 23, 51, 49, (x, y) => {
        const w = half(y), u = (x - 34) / w;
        if (Math.abs(u) > 1) return "";
        if (y < 26) return "E";
        if (y < 39) return u < -0.6 ? "R" : u > 0.65 ? "L" : "M";
        if (y < 43) return u > 0.7 ? "L" : "M";
        return u < -0.5 ? "L" : "J";
      });
      // 細麺
      for (let i = 0; i < 5; i++) {
        for (let x = 21; x <= 47; x++) {
          const y = 36 + i * 2 + Math.round(1.6 * Math.sin(x * 0.55 + i * 1.7 + ph));
          const c = at(x, y);
          if (c === "M" || c === "R" || c === "L") { px(x, y, i % 2 ? "w" : "z"); }
        }
      }
      // 沈む黒い小粒
      for (let i = 0; i < 18; i++) {
        const y = 28 + (i * 5 + Math.floor(f * (i % 2 ? 1 : 0.5))) % 24;
        const x = 22 + (i * 11) % 25 + Math.round(Math.sin(ph * 2 + i));
        const c = at(x, y);
        if (c && c !== "K" && c !== "E") { px(x, y, "1"); if (i % 3 === 0) px(x + 1, y, "K"); }
      }
      line(20, 25, 21, 36, "W"); line(21, 37, 24, 43, "W");
    });
    // 縁
    part(() => {
      rect(16, 23, 37, 3, (x) => tone((x - 16) / 36, "DEEW"));
    });
    // ウエハース
    part(() => {
      poly([[41, 22], [50, 5], [55, 8], [47, 23]], (x, y) => ((x + y) % 4 === 0 || (x - y + 80) % 5 === 0 ? "n" : "y"));
    });
    // とろける氷菓
    const melt = Math.round(3 + 3 * Math.sin(ph - 1));
    part(() => {
      ell(30, 17, 11, 9, "zwwWW");
      ell(30, 22, 13, 3.6, "yzww");
      seg(21, 23, 21, 26 + melt, 2, 1.6, "w");
      seg(39, 23, 39, 30 - melt, 1.8, 1.4, "z");
      for (const [x, y] of [[25, 14], [33, 19], [29, 11], [36, 15], [23, 19]]) px(x, y, "M");
      line(24, 12, 28, 10, "W");
    });
    part(() => {
      ell(31, 10, 6, 3, "JLM");
      seg(26, 10, 25, 14, 1.4, 1, "L");
      seg(36, 11, 37, 16, 1.4, 1, "L");
      px(29, 8, "R"); px(30, 8, "R");
    });
    part(() => ell(31, 6, 2.6, 2.4, "abcde"));
    line(32, 4, 35, 4, "g");
    const dy = (f % 24);
    if (dy < 9) { px(21, 29 + melt + dy, "w"); }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return falooda_16bit;
},
function(){
const pulque_jar_16bit = (() => {
  // 竜舌蘭の白酒プルケ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 取っ手
    part(() => {
      seg(46, 7, 59, 13, 2.2, 2.2, "q");
      seg(59, 13, 58, 27, 2.2, 2.2, "q");
      seg(58, 27, 52, 33, 2.2, 2.2, "u");
    });
    // 水差し
    part(() => {
      ell(45, 24, 13.5, 14, "uqqrs");
    });
    // 彩色の帯
    for (let y = 12; y <= 38; y++) {
      for (let x = 31; x <= 59; x++) {
        const c = at(x, y);
        if (c !== "u" && c !== "q" && c !== "r" && c !== "s") continue;
        const v = Math.round((y - 24) + (x - 45) * 0.45), u = Math.round((x - 45) - (y - 24) * 0.45);
        if (v >= -4 && v <= 3) {
          if (v === -4 || v === 3) px(x, y, "w");
          else px(x, y, Math.abs(((u + 60) % 8) - 4) + Math.abs(v + 0.5) < 3 ? (Math.abs(((u + 60) % 8) - 4) < 1 && v > -2 && v < 1 ? "o" : "W") : u > 8 ? "O" : "P");
        } else if (v === 7 && ((u + 60) % 4) < 2) px(x, y, "o");
      }
    }
    // 首と注ぎ口
    seg(37, 16, 30, 13, 5.4, 4, (x, y) => (y < 13 ? "s" : y < 18 ? "r" : "q"));
    part(() => {
      seg(31, 8, 26, 18, 2.4, 2.4, (x, y) => (y < 12 ? "s" : "r"));
      seg(29, 11, 27, 16, 1.2, 1.2, "w");
    });
    // 彩色した杯
    part(() => {
      for (let x = 9; x <= 39; x++) {
        const nx = (x - 24) / 17, depth = Math.round(14 * Math.sqrt(Math.max(0, 1 - nx * nx)));
        const t = (x - 9) / 30;
        for (let y = 43; y <= 46 + depth; y++) px(x, y, tone(t, "uqrs"));
        if (x % 6 < 3) px(x, 50 + (x % 6 === 1 ? -1 : 0), "w");
        px(x, 48, "P"); px(x, 52, "P");
        if (x % 6 === 4) { px(x, 50, "o"); px(x, 49, "o"); px(x, 51, "o"); }
      }
      ell(24, 61, 7, 1.6, "uq");
    });
    part(() => {
      ell(24, 43, 16, 4.5, "s");
      ell(24, 43, 13.5, 3.2, "W");
      ell(26, 44, 9, 1.8, "w");
      ell(17, 43, 3, 1.2, "5");
    });
    // ぽこりと浮く泡
    for (const [bx, off] of [[16, 0], [31, 16], [22, 32]]) {
      const k = (f + off) % 48;
      if (k < 10) px(bx, 43, "4");
      else if (k < 30) {
        const r = k < 18 ? 1.5 : 2.6;
        part(() => { ell(bx, 43 - r + 1, r, r, "5WW"); });
      } else if (k < 34) {
        for (const [ox, oy] of [[-3, -3], [3, -3], [0, -5]]) dust(bx + ox * (k - 29) / 2, 43 + oy * (k - 29) / 2, "W");
      }
    }
    // 糸を引くとろみ酒
    for (let y = 17; y <= 43; y++) {
      const x = 26 - Math.round(3 * Math.sqrt((y - 17) / 26));
      const w = (y - f * 2 + 96) % 12;
      const thick = w < 2 ? 2 : w < 5 ? 1 : 0;
      for (let i = -thick - 1; i <= thick + 1; i++) {
        dust(x + i, y, Math.abs(i) === thick + 1 ? "3" : i > 0 ? "5" : "W");
      }
    }
    for (let i = -5; i <= 5; i++) dust(23 + i, 43 + (Math.abs(i) > 3 ? 1 : 0) - ((f + i * 2 + 48) % 6 < 3 && Math.abs(i) < 3 ? 1 : 0), Math.abs(i) > 3 ? "5" : "W");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pulque_jar_16bit;
},
function(){
const birch_forest_16bit = (() => {
  // 白樺林の朝もや
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // 角を丸めた風景パネルの内側判定
  const inPanel = (x, y) => {
    if (x < 5 || x > 62 || y < 7 || y > 60) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 11 - y, y - 56);
    return dx * dx + dy * dy <= 18;
  };
  function scene(f) {
    const ph = f / N * TAU;
    area(5, 7, 62, 60, (x, y) => {
      if (!inPanel(x, y)) return "";
      if (y < 24) return (x + y) % 2 && y > 19 ? "w" : "E";
      if (y < 45) return (x + y) % 2 && y < 28 ? "E" : "w";
      if (y < 49) return (x + y) % 2 ? "j" : "w";
      if (y < 54) return (x * 3 + y) % 7 === 0 ? "h" : "i";
      return (x * 5 + y * 3) % 11 === 0 ? "i" : (x + y * 2) % 9 === 0 ? "g" : "h";
    });
    // 遠くの幹
    for (const [x, w] of [[14, 2], [26, 2], [38, 2], [53, 2]]) {
      area(x, 14, x + w - 1, 49, (px0, y) => ((y + x) % 9 === 0 ? "3" : "4"));
    }
    // 小道
    area(20, 49, 48, 60, (x, y) => (inPanel(x, y) && Math.abs(x - 34 - Math.sin(y * 0.3) * 3) < (y - 47) * 0.8 ? ((x + y * 3) % 7 === 0 ? "x" : "y") : ""));
    // 霧の帯
    area(5, 36, 62, 48, (x, y) => {
      const band = Math.sin((x + f * 57 / N) * TAU / 19) * 2 + 42;
      return inPanel(x, y) && Math.abs(y - band) < 3 && (x + y) % 2 === 0 ? "W" : "";
    });
    // 手前の白樺
    const trunks = [[9, 5, 57], [20, 4, 52], [44, 4, 53], [53, 6, 58]];
    trunks.forEach(([x, w, bottom], i) => {
      part(() => {
        area(x, 7, x + w - 1, bottom, (tx, y) => (inPanel(tx, y) ? (tx === x ? "W" : tx >= x + w - 2 ? (tx === x + w - 1 ? "4" : "5") : "W") : ""));
        for (let y = 17 + (i * 5) % 7; y < bottom - 1; y += 6) {
          const side = ((y + i) % 4) < 2;
          const len = 2 + (y * 3 + i) % Math.max(2, w - 2);
          for (let k = 0; k < len; k++) px(side ? x + k : x + w - 1 - k, y, k < 2 ? "K" : "1");
          px(side ? x : x + w - 1, y + 1, "1");
          px(x + 2, y + 3, "3");
        }
      });
    });
    line(23, 30, 28, 25, "4"); line(44, 34, 40, 30, "4");
    // 下草
    for (let x = 6; x <= 61; x += 3) {
      const y = 55 + (x * 7) % 5;
      if (inPanel(x, y)) { px(x, y, "g"); px(x + 1, y - 1, "i"); px(x + 1, y, "g"); }
    }
    for (const [x, y] of [[15, 57], [28, 56], [48, 57], [40, 58]]) { px(x, y, "p"); px(x + 1, y, "o"); }
    // 黄緑の葉
    const clumps = [[10, 14, 8, 6], [21, 11, 9, 5], [33, 12, 6, 4], [47, 12, 9, 6], [57, 17, 6, 6], [8, 24, 4, 4], [27, 18, 5, 3], [52, 25, 5, 3], [40, 9, 6, 3]];
    clumps.forEach(([cx, cy, rx, ry], i) => {
      const s = Math.round(Math.sin(ph + i * 1.3) * 0.8);
      area(cx - rx - 1, cy - ry, cx + rx + 1, cy + ry, (x, y) => {
        const nx = (x - cx - s) / rx, ny = (y - cy) / ry;
        const edge = ((x * 7 + y * 11) % 5) * 0.09;
        if (!inPanel(x, y) || nx * nx + ny * ny > 1 - edge + 0.15) return "";
        const h = ((x - s) * 3 + y * 5) % 8;
        if (ny + nx < -0.5) return h < 3 ? "j" : "i";
        if (ny > 0.35) return h < 3 ? "g" : "h";
        return h < 2 ? "j" : h < 4 ? "h" : "i";
      });
    });
    // 移ろう木漏れ日
    const sh = Math.sin(ph) * 8;
    area(5, 16, 62, 58, (x, y) => {
      if (!inPanel(x, y)) return "";
      const v = x + y * 0.6 - sh;
      const lit = (v > 35 && v < 40) || (v > 52 && v < 55);
      if (!lit || (x + y * 2) % 4) return "";
      const c = at(x, y);
      return c === "w" || c === "E" ? "p" : c === "i" || c === "h" ? "j" : c === "4" ? "p" : "";
    });
    // 渡る小鳥の影
    const bx = 8 + f * 52 / N, by = 29 + Math.round(3 * Math.sin(ph));
    const wing = [-3, -1, 1, -1][Math.floor(f / 3) % 4];
    const bird = [[0, 0], [1, 0], [-1, 0], [2, 0], [3, -1], [-1, wing < 0 ? -1 : 1], [-2, wing], [-3, wing], [1, wing < 0 ? -1 : 1], [0, wing], [-1, wing]];
    for (const [ox, oy] of bird) {
      const x = Math.round(bx + ox), y = by + oy;
      if (inPanel(x, y)) { px(x, y, "1"); px(x, y + 1, Math.abs(ox) < 2 ? "1" : "2"); }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return birch_forest_16bit;
},
function(){
const ukiyo_great_wave_16bit = (() => {
  // 逆巻く版画風の大波
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const inPanel = (x, y) => {
    if (x < 5 || x > 62 || y < 7 || y > 60) return false;
    const dx = Math.max(0, 8 - x, x - 59), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 10;
  };
  function scene(f) {
    const ph = f / N * TAU;
    const h = Math.round(2 * Math.sin(ph)), w = Math.round(1.5 * Math.cos(ph));
    const clip = (c) => (x, y) => (inPanel(x, y) ? (typeof c === "function" ? c(x, y) : c) : "");
    const P = (pts, c) => poly(pts, clip(c));
    area(5, 7, 62, 60, clip((x, y) => (y < 16 ? ((x + y) % 2 && y > 13 ? "y" : "z") : y < 36 ? ((x + y) % 2 && y < 19 ? "z" : "w") : y < 42 ? "z" : "y")));
    // 落款風の赤い札（文字なし）
    rect(53, 11, 5, 9, "c"); rect(54, 12, 3, 7, "d"); px(55, 14, "w"); px(55, 16, "w");
    // 遠くの山
    P([[34, 46], [43, 35], [46, 35], [56, 46]], "B");
    P([[40, 39], [43, 35], [46, 35], [49, 39], [46, 38], [44, 40], [42, 38]], "W");
    // 大波
    const crest = [[5, 25 - h], [9, 17 - h], [17, 11 - h], [27, 10 - h], [35, 13 - h], [41 + w, 18 - h], [43 + w, 24 - h], [37 + w, 21 - h], [30 + w, 20 - h], [25, 24 - h], [23, 31], [26, 39], [33, 45], [44, 50], [62, 48 + h], [62, 60], [5, 60]];
    part(() => {
      P(crest, (x, y) => {
        const r = Math.sqrt((x - 36) * (x - 36) + (y - 33 + h) * (y - 33 + h));
        const v = Math.floor(r - f / 4 + 120) % 6;
        return v === 0 ? "D" : v === 1 ? "C" : v < 4 ? "B" : "A";
      });
    });
    // 白い泡の帯と爪
    const foam = crest.slice(0, 7);
    part(() => {
      for (let i = 0; i < foam.length - 1; i++) {
        const [ax, ay] = foam[i], [bx, by] = foam[i + 1];
        seg(ax, ay + 2, bx, by + 2, 2.4, 2.4, clip("W"));
      }
    });
    const claws = [[12, 19], [19, 16], [27, 16], [34, 18], [40, 22], [43, 27]];
    claws.forEach(([cx, cy], i) => {
      const x = cx + (i > 2 ? w : 0), y = cy - h + Math.round(Math.sin(ph * 2 + i));
      part(() => {
        ell(x, y, 3, 2.4, clip("W") ? "W" : "");
        for (const [ox, oy] of [[-2, 4], [1, 5], [4, 3]]) {
          seg(x + ox * 0.3, y + 1, x + ox, y + oy, 1.3, 0.5, clip("W"));
          px(x + ox + 1, y + oy + 1, inPanel(x + ox + 1, y + oy + 1) ? "E" : "");
        }
      });
      px(x, y + 1, "E"); px(x + 1, y + 1, "E"); px(x - 1, y - 1, "E");
    });
    // 小舟
    const bh = Math.round(2 * Math.sin(ph - 1.4));
    part(() => {
      P([[28, 45 + bh], [32, 49 + bh], [52, 49 + bh - 1], [59, 43 + bh], [53, 54 + bh], [35, 55 + bh]], (x, y) => (y < 51 + bh ? "x" : (x % 5 === 0 ? "u" : "v")));
      line(31, 49 + bh, 55, 48 + bh, "y");
    });
    for (let i = 0; i < 4; i++) {
      const x = 36 + i * 4, y = 47 + bh;
      part(() => { ell(x, y - 1, 1.8, 2.2, i % 2 ? "AB" : "BC"); ell(x + 1, y - 3, 1.5, 1.5, "y"); });
    }
    // 手前の波
    part(() => {
      const top = (x) => 55 + Math.round(2.4 * Math.sin((x + f * 24 / N) * TAU / 24));
      area(5, 49, 62, 60, clip((x, y) => {
        const d = y - top(x);
        if (d < 0) return "";
        if (d < 2) return (x + Math.floor(f / 3)) % 7 === 0 ? "E" : "W";
        return d < 4 ? "C" : "B";
      }));
    });
    // 飛沫の玉
    const drops = [[46, 17], [50, 24], [47, 31], [52, 35], [39, 27], [44, 12], [32, 29], [56, 29]];
    drops.forEach(([dx, dy], i) => {
      const k = (f + i * 11) % 24;
      const x = dx + Math.round(k / 6) - 2, y = dy + Math.round((k - 8) * (k - 8) / 20) - 3;
      if (!inPanel(x, y) || k > 19) return;
      dust(x, y, "W");
      if (i % 2 === 0) { dust(x + 1, y, "W"); dust(x, y + 1, "E"); dust(x + 1, y + 1, "B"); }
      else dust(x, y + 1, "C");
    });
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ukiyo_great_wave_16bit;
},
function(){
const wisteria_tunnel_16bit = (() => {
  // 藤の花のトンネル
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const inPanel = (x, y) => {
    if (x < 6 || x > 61 || y > 61) return false;
    if (y >= 32) return y <= 59 || (x > 7 && x < 60);
    const nx = (x - 33.5) / 28, ny = (y - 32) / 27;
    return nx * nx + ny * ny <= 1;
  };
  function scene(f) {
    const ph = f / N * TAU;
    // 奥行き（地面・緑の壁・出口の光）
    area(6, 5, 61, 61, (x, y) => {
      if (!inPanel(x, y)) return "";
      const d = Math.sqrt((x - 33.5) * (x - 33.5) + (y - 36) * (y - 36) * 0.8);
      if (y < 42) {
        if (d < 5) return "W";
        if (d < 8) return "p";
        if (d < 11) return (x + y) % 2 ? "p" : "j";
        if (d < 17) return (x * 3 + y * 5) % 7 < 2 ? "j" : "h";
        return (x * 3 + y * 5) % 11 < 3 ? "g" : "f";
      }
      const half = (y - 40) * 1.15 + 4, u = Math.abs(x - 33.5);
      if (u < half) {
        const stripe = Math.floor(30 / (y - 38) * 3) % 2;
        if (u > half - 2) return "v";
        return y < 45 ? "w" : (x * 7 + y * 3) % 13 === 0 ? "H" : stripe ? "y" : "z";
      }
      return (x * 5 + y * 3) % 9 < 2 ? "h" : (x + y) % 7 === 0 ? "H" : "g";
    });
    // 支柱
    for (const s of [-1, 1]) {
      for (const [off, top, bot, wid] of [[11, 27, 45, 1], [20, 24, 55, 2]]) {
        const x = Math.round(33.5 + s * off);
        part(() => {
          rect(x - (wid >> 1), top, wid + 1, bot - top, (tx) => (tx <= x - (wid >> 1) ? "v" : "u"));
        });
      }
    }
    // 花房（奥から手前へ）
    const cluster = (x, y, len, wid, i, pale) => {
      const sway = Math.sin(ph + i * 0.35) * (len / 9);
      part(() => {
        for (let k = 0; k <= len; k++) {
          const t = k / len;
          const cx = x + Math.round(sway * t * t), r = wid * (1 - t * 0.75);
          area(cx - r, y + k, cx + r, y + k, (tx, ty) => {
            if (!inPanel(tx, ty)) return "";
            const o = tx - cx, v = (o + ty * 2 + i * 3 + 60) % 4;
            if (t > 0.82) return pale ? "H" : "F";
            if (o < 0 && v < 2) return pale ? "W" : "I";
            if (v === 3) return pale ? "H" : "G";
            return pale ? "I" : "H";
          });
        }
      });
    };
    const far = [[24, 22, 8], [29, 20, 7], [38, 21, 8], [43, 23, 9], [34, 19, 6]];
    far.forEach(([x, y, l], i) => cluster(x, y, l, 1.6, i + 3, i % 2 === 1));
    const mid = [[15, 19, 14], [21, 14, 12], [46, 14, 13], [52, 20, 14], [28, 12, 9], [40, 11, 10], [34, 9, 8]];
    mid.forEach(([x, y, l], i) => cluster(x, y, l, 2.6, i, i % 3 === 0));
    const near = [[9, 23, 19], [58, 23, 20], [15, 12, 13], [52, 11, 12]];
    near.forEach(([x, y, l], i) => cluster(x, y, l, 3.4, i + 6, i === 2));
    // 上の葉むら
    area(6, 5, 61, 24, (x, y) => {
      if (!inPanel(x, y)) return "";
      const lim = 9 + Math.abs(x - 33.5) * 0.12 + 2.2 * Math.sin(x * 0.9);
      const rim = !inPanel(x, y - 4) || y < lim;
      if (!rim) return "";
      const v = (x * 5 + y * 7) % 13;
      return v < 2 ? "i" : v < 5 ? "g" : v === 5 ? "H" : v === 6 ? "I" : "h";
    });
    // 出口のまたたきと舞う花びら
    const tw = [[30, 33], [37, 37], [33, 29], [36, 31], [29, 39], [34, 36]];
    const i = Math.floor(f / 8);
    spark(tw[i][0], tw[i][1], [1, 1, 2, 3, 3, 2, 1, 1][f % 8], "p");
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48;
      const x = 14 + (k * 17) % 40 + Math.round(Math.sin(t * 0.3 + k) * 2), y = 24 + Math.floor(t * 0.7);
      if (inPanel(x, y)) { dust(x, y, "I"); dust(x + 1, y, "H"); }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wisteria_tunnel_16bit;
}
]);
