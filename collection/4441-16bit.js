window.pixelBatch("4441-16bit",[
function(){
const autoclave_16bit = (() => {
  // 高圧蒸気滅菌器
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const press = f < 30 ? f / 30 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const venting = f >= 24 && f < 46;
    const shake = f >= 30 && f < 40 ? f % 2 : 0;
    // 脚
    part(() => { R(14, 61, 6, 5, "8"); R(48, 61, 6, 5, "8"); });
    // 本体
    part(() => {
      R(10, 31, 48, 29, cyl("rstuvu", 10, 57));
      E(34, 59, 23.5, 4.5, cyl("rstuv", 10, 57));
    });
    R(10, 55, 48, 2, cyl("rrst", 10, 57));
    for (let x = 15; x < 56; x += 8) { put(x, 59, "v"); put(x + 1, 59, "r"); }
    // 蓋
    part(() => { E(34, 31, 27, 7, cyl("rsttu", 7, 60)); });
    part(() => {
      E(34, 27, 25, 7, "stuvv");
      E(34, 25, 17, 4, "tuvvW");
    });
    for (const x of [11, 56]) part(() => {
      R(x - 2, 29, 5, 9, cyl("789t", x - 2, x + 2));
      E(x, 29, 3, 2.5, "789t");
    });
    // ハンドル
    part(() => {
      R(31, 16, 6, 9, cyl("stuv", 31, 36));
    });
    part(() => {
      each(20, 8, 48, 22, (x, y) => {
        const q = ((x - 34) / 14) * ((x - 34) / 14) + ((y - 15) / 6) * ((y - 15) / 6);
        return q <= 1 && q > 0.45 ? (y < 14 ? "9" : y < 18 ? "8" : "7") : null;
      });
      line([[22, 15], [46, 15]], 1, "8");
      line([[34, 10], [34, 20]], 1, "8");
      E(34, 15, 3.5, 3, "stuv");
    });
    line([[24, 12], [30, 10]], 0.5, "u");
    // 蒸気弁
    part(() => {
      R(50, 18 + shake, 5, 8, cyl("mnop", 50, 54));
      E(52, 17 + shake, 4, 2.5, "nopq");
    });
    // 圧力計
    part(() => { E(33, 45, 11, 11, "mnopq"); });
    part(() => { E(33, 45, 8.5, 8.5, "Z"); });
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (0.75 + k * 0.1875);
      put(33 + Math.cos(a) * 6.8, 45 + Math.sin(a) * 6.8, k > 5 ? "d" : "r");
    }
    const na = Math.PI * (0.78 + press * 1.3);
    L(33, 45, 33 + Math.cos(na) * 6.5, 45 + Math.sin(na) * 6.5, 1, 0.5, "c");
    E(33, 45, 1.6, 1.6, "K");
    R(31, 50, 5, 1, "t");
    // ランプ
    part(() => { E(50, 47, 2.5, 2.5, venting ? "bcde" : "HIJL"); });
    // 噴き出す蒸気
    if (venting) {
      for (let k = 0; k < 3; k++) {
        const s = ((f - 24 + k * 4) % 12) / 12;
        const x = 54 + s * 8 + (k % 2), y = 14 - s * 8;
        const r = 2.2 + s * 2.6;
        part(() => {
          E(x, y, r, r * 0.85, "uvWW");
          E(x - r * 0.6, y + r * 0.4, r * 0.6, r * 0.55, "uvW");
        });
      }
    } else {
      const s = (f % 12) / 12;
      part(() => { E(55 + s * 2, 13 - s * 4, 1.5 + s, 1.5 + s * 0.6, "uvW"); });
    }
    if (f % 24 < 8) spark(16, 38, 2, "F");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return autoclave_16bit;
},
function(){
const cooling_gel_sheet_16bit = (() => {
  // 冷却ジェルシート
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    // 熱が引いていく度合い（後半でまた上がって循環）
    const cool = f < 30 ? Math.min(1, f / 24) : f < 40 ? 1 : 1 - (f - 40) / 8;
    const calm = cool > 0.6;
    const breathe = Math.round(Math.sin(ph * 2) * 0.8);
    // 肩と寝間着
    part(() => {
      P([[11, 67], [14, 60], [23, 55], [49, 55], [58, 60], [61, 67]], vg("CDEF", 55, 67));
      for (let x = 16; x < 58; x += 9) { put(x, 64, "Z"); put(x + 1, 64, "Z"); }
      P([[27, 57], [36, 64], [45, 57], [40, 56], [32, 56]], "Z");
    });
    // 髪（後ろ）
    part(() => { E(36, 31 + breathe, 28, 26, "fghi"); });
    // 耳と顔
    part(() => { E(13, 39 + breathe, 4.5, 6, "klMA"); E(59, 39 + breathe, 4.5, 6, "klMA"); });
    const y0 = breathe;
    part(() => {
      E(36, 36 + y0, 22, 23, (x, y) => {
        const q = ((x - 32) / 24) * ((x - 32) / 24) + ((y - 31 - y0) / 25) * ((y - 31 - y0) / 25);
        if (cool < 0.3) return q < 0.55 ? "M" : q < 1 ? "l" : "k";
        return q < 0.55 ? "A" : q < 1 ? "M" : "l";
      });
    });
    // 前髪
    part(() => {
      P([[13, 34 + y0], [13, 20 + y0], [21, 10 + y0], [36, 6 + y0], [51, 10 + y0], [59, 20 + y0], [59, 34 + y0], [54, 23 + y0], [50, 18 + y0], [44, 20 + y0], [39, 16 + y0], [32, 20 + y0], [24, 17 + y0], [19, 24 + y0]], vg("ghhij", 6 + y0, 30 + y0));
      line([[21, 14 + y0], [30, 10 + y0]], 0.7, "j");
      line([[40, 10 + y0], [47, 12 + y0]], 0.7, "j");
    });
    // 冷却ジェルシート
    part(() => {
      P([[21, 21 + y0], [24, 19 + y0], [48, 19 + y0], [51, 21 + y0], [51, 29 + y0], [48, 31 + y0], [24, 31 + y0], [21, 29 + y0]], (x, y) => {
        const s = (x + y - Math.floor(f * 1.5) + 144) % 36;
        if (s < 3) return "W";
        return y < 23 + y0 ? "F" : y > 28 + y0 ? "E" : (x % 4 === 0 && y % 3 === 0 ? "5" : "F");
      });
      line([[24, 29 + y0], [48, 29 + y0]], 0.4, "E");
    });
    // 目と眉
    for (const ex of [26, 46]) {
      const dir = ex < 36 ? 1 : -1;
      if (calm) {
        line([[ex - 4, 40 + y0], [ex - 2, 38 + y0], [ex + 2, 38 + y0], [ex + 4, 40 + y0]], 0.6, "K");
        line([[ex - 4, 34 + y0], [ex + 3, 34 + y0]], 0.5, "g");
      } else {
        line([[ex - 3 * dir, 36 + y0], [ex + 2 * dir, 39 + y0], [ex - 3 * dir, 41 + y0]], 0.7, "K");
        line([[ex - 4 * dir, 35 + y0], [ex + 4 * dir, 33 + y0]], 0.5, "g");
      }
    }
    // 赤い頬
    for (const ex of [21, 51]) {
      E(ex, 45 + y0, 6 - cool * 2, 3.8 - cool * 1.4, cool < 0.35 ? "d" : cool < 0.7 ? "e" : "S");
      if (cool < 0.7) for (let k = -1; k <= 1; k++) { put(ex + k * 3 - 1, 46 + y0, "c"); put(ex + k * 3, 44 + y0, "c"); }
    }
    // 口
    if (calm) line([[32, 49 + y0], [34, 51 + y0], [38, 51 + y0], [40, 49 + y0]], 0.6, "a");
    else { E(36, 51 + y0, 3.5, 3, "a"); E(36, 52 + y0, 2, 1.4, "e"); }
    R(35, 44 + y0, 2, 2, "l");
    // 汗
    if (cool < 0.5) part(() => {
      const d = (f % 16) * 0.3;
      E(55, 34 + d, 2.3, 2.6, "EFFW");
      P([[53, 33 + d], [55, 28 + d], [57, 33 + d]], "F");
    });
    // 冷気の結晶
    const flake = (x, y, r) => {
      part(() => {
        line([[x - r, y], [x + r, y]], 0.5, "E");
        line([[x, y - r], [x, y + r]], 0.5, "E");
        line([[x - r + 1, y - r + 1], [x + r - 1, y + r - 1]], 0.4, "F");
        line([[x + r - 1, y - r + 1], [x - r + 1, y + r - 1]], 0.4, "F");
        put(x, y, "W");
      });
    };
    flake(9, 14 + Math.round(Math.sin(ph) * 2), 5);
    flake(62, 12 + Math.round(Math.sin(ph + 2) * 2), 4);
    flake(63, 52 + Math.round(Math.sin(ph + 4) * 2), 4);
    flake(8, 55 + Math.round(Math.sin(ph + 1) * 2), 3);
    if (calm) { spark(29, 22 + y0, f % 12 < 6 ? 2 : 3, "E"); spark(45, 27 + y0, 2, "E"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cooling_gel_sheet_16bit;
},
function(){
const squirrel_tail_16bit = (() => {
  // ふさふさリスの尾
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const puff = 1 + 0.07 * Math.sin(ph * 2);
    const sw = Math.sin(ph) * 2.2;
    // 渦を巻く尾の中心線
    const spine = [[30, 57, 5], [42, 58, 8], [51, 52, 11], [54, 41, 12.5], [52, 29, 13], [44, 19, 12], [33, 16, 11], [24, 20, 9.5], [21, 27, 7.5], [25, 32, 5.5], [31, 31, 3.5]];
    const pts = spine.map((q, k) => {
      const m = Math.min(1, k / 6);
      return [q[0] + sw * m, q[1] + Math.cos(ph) * m * 0.8, q[2] * (k > 1 ? puff : 1) * 0.94];
    });
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        L(a[0], a[1], b[0], b[1], a[2], b[2], "h");
        // 毛先
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        const nx = dy / len, ny = -dx / len, tx = dx / len, ty = dy / len;
        const s = i % 2 ? 1 : -1;
        for (const side of [1, -1]) {
          const bx = b[0] + nx * side * (b[2] - 2), by = b[1] + ny * side * (b[2] - 2);
          if (i > 1 && i < 9) P([[bx - tx * 4, by - ty * 4], [b[0] + nx * side * (b[2] + 2.6) + tx * (3 + s), b[1] + ny * side * (b[2] + 2.6) + ty * (3 + s)], [bx + tx * 3, by + ty * 3]], "h");
        }
      }
    });
    // 縞模様
    clip("h", () => {
      const off = (k, f2) => {
        const res = [];
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
          res.push([(a[0] + b[0]) / 2 + dy / len * (a[2] + b[2]) / 2 * k, (a[1] + b[1]) / 2 - dx / len * (a[2] + b[2]) / 2 * k]);
        }
        return res;
      };
      line(off(-0.75), 1.6, "j");
      line(off(-0.42), 1.8, "g");
      line(off(0.02), 2.3, "i");
      line(off(0.48), 1.8, "g");
      line(off(0.85), 1.4, "i");
      for (let k = 0; k < 40; k++) {
        const q = pts[2 + (k % 8)];
        const a = k * 2.4, d = q[2] * (0.25 + (k % 5) * 0.16);
        const x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d;
        line([[x, y], [x + 2, y - 1]], 0.4, k % 3 ? "j" : "f");
      }
    });
    // 体（小さなリス）
    part(() => { E(24, 51, 10.5, 11, "ghij"); });
    part(() => { E(20, 53, 5.5, 8, "xyzZ"); });
    part(() => {
      P([[18, 36], [18, 27], [23, 33]], "h");
      P([[28, 34], [31, 27], [31, 38]], "h");
      E(21, 41, 11, 9, "ghiij");
      E(15, 44, 6, 4.5, "yzZ");
    });
    put(19, 30, "S"); put(19, 31, "S"); put(29, 32, "S"); put(29, 33, "S");
    if (f >= 36 && f < 39) line([[17, 40], [20, 40]], 0.5, "K");
    else { E(19, 39.5, 2.3, 2.8, "K"); put(18, 38, "W"); put(19, 38, "W"); }
    E(10, 43, 1.6, 1.3, "K");
    E(19, 45, 2.2, 1.4, "S");
    put(11, 46, "g"); put(12, 47, "g"); put(13, 47, "g");
    part(() => { E(15, 53, 4, 2.5, "ijj"); });
    part(() => { E(18, 62, 6, 2.8, "ghij"); E(30, 61, 5.5, 3, "ghij"); });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([62, 12, 40][k], [14, 16, 7][k], s > 2 && s < 7 ? 2 : 1, "p");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return squirrel_tail_16bit;
},
function(){
const braided_hair_16bit = (() => {
  // 三つ編み
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const sw = Math.sin(ph) * 4;
    // 肩と服（後ろ姿）
    part(() => {
      P([[7, 66], [9, 54], [15, 47], [27, 43], [45, 43], [57, 47], [63, 54], [65, 66]], (x) => x < 16 ? "E" : x < 44 ? "D" : x < 57 ? "C" : "B");
      line([[16, 49], [20, 66]], 0.5, "C");
      line([[56, 49], [53, 66]], 0.5, "B");
    });
    part(() => {
      R(29, 34, 14, 10, cyl("klMA", 29, 42));
      P([[24, 43], [36, 49], [48, 43], [45, 40], [36, 44], [27, 40]], "Z");
    });
    // 耳と頭
    part(() => { E(17, 27, 3.5, 4.5, "klMA"); E(55, 27, 3.5, 4.5, "klMA"); });
    part(() => {
      E(36, 23, 19, 18, "fgghij");
      for (const [sx, sy] of [[21, 17], [27, 11], [45, 11], [51, 17], [19, 26], [53, 26]]) {
        line([[sx, sy], [(sx + 36) / 2, (sy + 38) / 2 - 1], [36, 37]], 0.45, "g");
      }
      // 光の輪
      const shift = Math.sin(ph) * 3;
      for (let x = 21; x <= 51; x++) {
        const y = 15 + ((x - 36 - shift) * (x - 36 - shift)) / 26;
        put(x, y, Math.abs(x - 33 - shift) < 8 ? "j" : "i");
        if ((x + 1) % 4 > 1) put(x, y + 1, "i");
      }
    });
    // 三つ編み
    const node = k => {
      const u = k / 6;
      return [36 + u * 8 + sw * u * u, 34 + k * 4.4];
    };
    for (let k = 0; k < 6; k++) {
      const [x, y] = node(k);
      const s = k % 2 ? 1 : -1;
      const w = 10 - k * 0.7;
      const shine = (Math.floor(f / 4) % 8) === k;
      part(() => {
        L(x + s * w * 0.7, y - 1.5, x - s * w * 0.25, y + 3, w * 0.55, w * 0.44, k % 2 ? "h" : "i");
        line([[x + s * w * 0.7, y - 2.5], [x - s * w * 0.1, y + 1]], 0.7, shine ? "A" : "j");
        line([[x + s * w * 0.6, y], [x, y + 3]], 0.45, "g");
      });
    }
    // 赤いリボンと毛先
    const [ex, ey] = node(6);
    part(() => {
      P([[ex - 2, ey], [ex + 3, ey], [ex + 7 + sw * 0.4, ey + 6], [ex + 2 + sw * 0.3, ey + 5], [ex + sw * 0.3, ey + 7], [ex - 4 + sw * 0.3, ey + 5]], vg("ghi", ey, ey + 7));
    });
    part(() => {
      P([[ex, ey], [ex - 9, ey - 4], [ex - 8, ey + 3]], vg("bcde", ey - 4, ey + 3));
      P([[ex, ey], [ex + 9, ey - 4], [ex + 9, ey + 3]], vg("bcde", ey - 4, ey + 3));
      P([[ex - 1, ey], [ex - 6, ey + 6], [ex - 3, ey + 7], [ex + 1, ey + 2]], "c");
      E(ex, ey, 2.8, 2.8, "bcde");
    });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([24, 52, 12][k], [13, 12, 34][k], s > 2 && s < 7 ? 3 : 2, "p");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return braided_hair_16bit;
},
function(){
const spinning_dizzy_eyes_16bit = (() => {
  // ぐるぐる回る目
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const wob = Math.round(Math.sin(ph * 2) * 1.2);
    const stars = [];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * TAU / 4;
      stars.push([36 + Math.cos(a) * 24, 13 + Math.sin(a) * 6, Math.sin(a)]);
    }
    const star = ([x, y, z]) => {
      const r = z > 0 ? 5.5 : 4;
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5;
        const d = k % 2 ? r * 0.48 : r;
        pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      part(() => { P(pts, (px, py) => px + py < x + y - 1 ? "q" : px + py < x + y + 2 ? "p" : "o"); });
    };
    stars.filter(s => s[2] <= 0).forEach(star);
    // 顔の上半分
    part(() => {
      E(36 + wob, 50, 30, 30, (x, y) => {
        if (y > 62) return null;
        const q = Math.hypot(x - 30 - wob, y - 42);
        return q < 17 ? "A" : q < 29 ? "M" : "l";
      });
      R(7 + wob, 61, 59, 3, "l");
    });
    // 髪
    part(() => {
      E(36 + wob, 50, 30.5, 30.5, (x, y) => {
        const edge = 32 + Math.abs(((x - wob + 3) % 12) - 6) * 1.1;
        if (y > edge + (Math.abs(x - 36 - wob) > 24 ? 12 : 0)) return null;
        return x + y < 58 + wob ? "j" : x + y < 76 ? "i" : x + y < 90 ? "h" : "g";
      });
      line([[18 + wob, 27], [27 + wob, 23]], 0.7, "A");
    });
    // 渦巻きの目
    for (const side of [0, 1]) {
      const cx = (side ? 49 : 23) + wob, cy = 48;
      part(() => { E(cx, cy, 11.5, 11.5, "uvWWW"); });
      const dir = side ? -1 : 1;
      let prev = null;
      for (let k = 0; k <= 60; k++) {
        const th = k / 60 * TAU * 2.4;
        const a = dir * (th + ph * 3);
        const r = 0.5 + k / 60 * 8.6;
        const q = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
        if (prev) line([prev, q], 0.75, "K");
        prev = q;
      }
      line([[cx - 8, cy - 15 + (side ? 2 : 0)], [cx + 8, cy - 15 + (side ? 0 : 2)]], 0.9, "f");
    }
    // ほっぺと青ざめ線
    for (const x of [30, 33, 36, 39, 42]) R(x + wob, 34 + (x % 2), 1, 5, "X");
    E(12 + wob, 58, 3, 1.6, "S"); E(60 + wob, 58, 3, 1.6, "S");
    // 汗
    const d = ((f % 24) / 24) * 8;
    part(() => {
      E(62, 33 + d, 3.5, 4, "DEFF");
      P([[59, 32 + d], [62, 25 + d], [65, 32 + d]], "E");
    });
    put(61, 32 + d, "W"); put(61, 33 + d, "W");
    stars.filter(s => s[2] > 0).forEach(star);
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spinning_dizzy_eyes_16bit;
},
function(){
const lemon_battery_16bit = (() => {
  // レモン電池
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const glow = (Math.floor(f / 6) % 2) === 0;
    const xs = [15, 36, 57];
    // 導線
    const wires = [
      [[11, 40], [8, 32], [13, 20], [24, 17], [32, 17]],
      [[19, 40], [21, 31], [27, 29], [32, 33], [32, 40]],
      [[40, 40], [42, 31], [48, 29], [53, 33], [53, 40]],
      [[61, 40], [64, 32], [59, 20], [48, 17], [40, 17]]
    ];
    // 机の板
    part(() => { R(5, 60, 62, 6, vg("fghi", 60, 66)); R(5, 60, 62, 1, "j"); });
    // レモン
    for (const x of xs) {
      part(() => {
        E(x, 52, 9.5, 8.5, "nopqq");
        E(x - 9, 52, 2, 2.2, "opq");
        E(x + 9, 52, 2, 2.2, "nop");
        for (const [ox, oy] of [[-4, 1], [1, 3], [3, -2], [-1, -4], [5, 3], [-6, 4]]) put(x + ox, 52 + oy, "o");
        put(x - 4, 47, "W"); put(x - 3, 47, "W"); put(x - 5, 48, "W");
      });
    }
    // 電極板
    for (const x of xs) {
      part(() => {
        R(x - 6, 39, 4, 11, cyl("mnjq", x - 6, x - 3));
      });
      part(() => {
        R(x + 2, 39, 4, 11, cyl("stuv", x + 2, x + 5));
      });
      R(x - 7, 50, 6, 1, "n"); R(x + 1, 50, 6, 1, "n");
    }
    wires.forEach((w, i) => {
      part(() => { line(w, 0.9, i % 2 ? "8" : "d"); });
    });
    // 流れる電気の粒
    const order = [[wires[3], 0], [wires[2], 0], [wires[1], 0], [wires[0], 0]];
    order.forEach(([w], i) => {
      const lens = [];
      let total = 0;
      for (let k = 1; k < w.length; k++) { lens.push(Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1])); total += lens[k - 1]; }
      for (let j = 0; j < 2; j++) {
        let s = (((f / 24) + j * 0.5 + i * 0.13) % 1);
        s = (1 - s) * total;
        let k = 0;
        while (k < lens.length - 1 && s > lens[k]) { s -= lens[k]; k++; }
        const u = s / lens[k];
        const x = Math.round(w[k][0] + (w[k + 1][0] - w[k][0]) * u), y = Math.round(w[k][1] + (w[k + 1][1] - w[k][1]) * u);
        spark(x, y, 1, "p");
      }
    });
    // 赤い灯
    part(() => {
      R(31, 19, 11, 4, cyl("stuv", 31, 41));
      R(33, 23, 2, 4, "s"); R(38, 23, 2, 4, "s");
    });
    part(() => {
      const ramp = glow ? "cdeS" : "abcd";
      E(36.5, 13, 6, 6, ramp);
      R(31, 13, 12, 6, cyl(ramp, 31, 42));
      R(30, 18, 14, 2, glow ? "d" : "b");
    });
    R(34, 10, 2, 3, glow ? "W" : "e");
    if (glow) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7], [0, -1]]) {
        for (let k = 9; k <= 11; k++) glint(36.5 + dx * k, 14 + dy * k * 0.9, k === 9 ? "q" : "e");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lemon_battery_16bit;
},
function(){
const periscope_16bit = (() => {
  // 潜望鏡
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const cloud = Math.round(Math.sin(ph) * 3);
    // 緑の紙筒
    part(() => {
      R(27, 8, 19, 56, cyl("GHIJL", 27, 45));
      R(12, 8, 18, 19, vg("GHIIJL", 8, 26));
      R(43, 45, 18, 19, vg("GHIIJL", 45, 63));
      P([[27, 8], [46, 8], [46, 12], [27, 26]], vg("HIJ", 8, 26));
    });
    // 折り目のテープ
    R(27, 28, 19, 2, cyl("opq", 27, 45));
    R(27, 42, 19, 2, cyl("opq", 27, 45));
    // 内部が見える切り口
    part(() => {
      R(31, 13, 11, 46, "7");
      R(16, 13, 16, 9, "7");
      R(41, 50, 16, 9, "7");
    });
    // 二枚の鏡
    part(() => {
      L(43, 11, 30, 24, 1.7, 1.7, (x, y) => ((x + y + (f >> 2)) % 7 < 2 ? "W" : "F"));
      L(43, 48, 30, 61, 1.7, 1.7, (x, y) => ((x + y + (f >> 2)) % 7 < 2 ? "W" : "F"));
    });
    // 光の道
    const path = [[15, 17], [36, 17], [36, 54], [56, 54]];
    line(path, 0.6, "o");
    const lens = [21, 37, 20];
    for (let j = 0; j < 4; j++) {
      let s = ((f / 48 + j / 4) % 1) * 78;
      let k = 0;
      while (k < 2 && s > lens[k]) { s -= lens[k]; k++; }
      const u = Math.min(1, s / lens[k]);
      const x = path[k][0] + (path[k + 1][0] - path[k][0]) * u, y = path[k][1] + (path[k + 1][1] - path[k][1]) * u;
      spark(Math.round(x), Math.round(y), 2, "p");
    }
    // 景色が映る窓
    const view = (cx, cy) => {
      part(() => { E(cx, cy, 8, 11.5, "nopq"); });
      part(() => {
        E(cx, cy, 6, 9.5, (x, y) => {
          const ridge = cy + 1 + Math.abs(x - cx + 1) * 0.9;
          const hill = cy + 5 - (x - cx) * 0.3;
          if (y > hill) return y > hill + 2 ? "H" : "J";
          if (y >= ridge - 2) return y < ridge - 0.5 ? "v" : "C";
          return y < cy - 4 ? "D" : "E";
        });
        E(cx + 2, cy - 5, 1.8, 1.8, "q");
        clip("DE", () => { E(cx - 2 + cloud * 0.6, cy - 3, 3.2, 1.6, "W"); });
      });
    };
    view(11, 17);
    view(61, 54);
    if (f % 24 < 8) spark(39, 14, 3, "F");
    if ((f + 12) % 24 < 8) spark(34, 56, 3, "F");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return periscope_16bit;
},
function(){
const chromosome_16bit = (() => {
  // 染色体
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const rock = Math.sin(ph) * 0.22;
    const cx = 27, cy = 37;
    const rot = (x, y) => [cx + x * Math.cos(rock) - y * Math.sin(rock), cy + x * Math.sin(rock) + y * Math.cos(rock)];
    // 二重らせんの糸
    const helix = k => {
      const u = k / 40;
      const x = 57 - Math.max(0, u - 0.7) * 56;
      const y = 7 + Math.min(u, 0.85) * 63 - Math.max(0, u - 0.85) * 40;
      const amp = 7 * (1 - Math.max(0, u - 0.65) * 2.6);
      const a = u * TAU * 2.4 - ph * 2;
      return [[x + Math.sin(a) * amp, y], [x - Math.sin(a) * amp, y], Math.cos(a)];
    };
    const strand = (front) => {
      for (let k = 1; k <= 40; k++) {
        const p = helix(k - 1), q = helix(k);
        for (const i of [0, 1]) {
          const isFront = (i === 0) === (q[2] > 0);
          if (isFront === front) L(p[i][0], p[i][1], q[i][0], q[i][1], front ? 1.6 : 1.2, front ? 1.6 : 1.2, i ? (front ? "4" : "2") : (front ? "S" : "Q"));
        }
      }
    };
    part(() => { strand(false); });
    for (let k = 2; k < 36; k += 3) {
      const h = helix(k);
      const mx = (h[0][0] + h[1][0]) / 2;
      if (Math.abs(h[0][0] - h[1][0]) > 4) {
        L(h[0][0], h[0][1], mx, h[0][1], 0.7, 0.7, k % 2 ? "p" : "L");
        L(mx, h[0][1], h[1][0], h[1][1], 0.7, 0.7, k % 2 ? "e" : "E");
      }
    }
    part(() => { strand(true); });
    // X字の染色体
    const arm = (ex, ey) => {
      part(() => {
        const a = rot(ex * 0.14, ey * 0.08), m = rot(ex * 0.6, ey * 0.55), b = rot(ex, ey);
        L(a[0], a[1], m[0], m[1], 3.6, 6.2, "X");
        L(m[0], m[1], b[0], b[1], 6.2, 5.6, "X");
        const s = ex < 0 ? 1 : -1;
        L(a[0] + 1.5, a[1], m[0] + 2, m[1], 1.5, 3, "V");
        L(m[0] + 2, m[1], b[0] + 2, b[1], 3, 2.5, "V");
        L(m[0] - 2, m[1] - 1, b[0] - 2, b[1] - 1, 2, 2, "Y");
        for (const u of [0.55, 0.85]) {
          const p = rot(ex * u - 4, ey * u - 4 * s * (ey < 0 ? -1 : 1)), q = rot(ex * u + 4, ey * u + 4 * s * (ey < 0 ? -1 : 1));
          clip("VXY", () => { line([p, q], 1, "U"); });
        }
        const h = rot(ex * 0.95 - 2, ey * 0.95 - 2);
        E(h[0], h[1], 2, 1.6, "O");
      });
    };
    arm(-15, -22);
    arm(14, -22);
    arm(-15, 22);
    arm(14, 22);
    part(() => { E(cx, cy, 4.5, 3.5, "UVXY"); });
    // 巻き付く糸
    const tip = rot(10, 12);
    part(() => {
      const w = Math.sin(ph * 2) * 2;
      line([helix(40)[0], [tip[0] + 6, tip[1] + 6 + w], [tip[0] - 2, tip[1] + 3], [tip[0] - 4, tip[1] - 2 - w * 0.5]], 0.9, "4");
    });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([9, 43, 9][k], [34, 8, 56][k], s > 2 && s < 7 ? 2 : 1, "O");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chromosome_16bit;
},
function(){
const mineral_specimen_case_16bit = (() => {
  // 鉱物標本箱
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const act = Math.floor(f * 9 / 48);
    const u = (f * 9 % 48) / 48;
    // ガラス蓋
    part(() => {
      P([[9, 23], [13, 6], [59, 6], [63, 23]], vg("ghij", 6, 23));
    });
    part(() => {
      P([[13, 21], [16, 9], [56, 9], [59, 21]], (x, y) => {
        const s = (x + y * 1 - f + 96) % 48;
        return s < 4 ? "W" : s < 6 || (s > 10 && s < 12) ? "v" : y < 14 ? "F" : "E";
      });
    });
    for (const x of [22, 48]) { R(x, 22, 4, 3, "p"); R(x, 22, 4, 1, "q"); }
    // 木箱
    part(() => {
      R(6, 25, 60, 36, vg("hij", 25, 60));
      R(6, 61, 60, 5, vg("fgh", 61, 66));
    });
    R(32, 61, 8, 4, "o"); R(33, 62, 6, 1, "q"); R(35, 63, 2, 2, "m");
    R(7, 25, 58, 1, "j");
    // 仕切り内
    for (let k = 0; k < 9; k++) {
      const x = 9 + (k % 3) * 19, y = 28 + Math.floor(k / 3) * 11;
      part(() => {
        R(x, y, 16, 9, "f");
        R(x + 1, y + 2, 14, 7, "y");
        R(x + 1, y + 7, 14, 2, "z");
      });
    }
    // 九つの小石
    const stones = [
      ["P", "c", "e", "S", 0], ["B", "C", "D", "F", 1], ["G", "I", "J", "L", 2],
      ["m", "o", "p", "q", 3], ["U", "V", "X", "O", 1], ["1", "2", "3", "5", 0],
      ["6", "7", "9", "u", 2], ["s", "u", "v", "W", 3], ["f", "h", "i", "j", 2]
    ];
    for (let k = 0; k < 9; k++) {
      const [a, b, c, d, form] = stones[k];
      const x = 17 + (k % 3) * 19;
      const rise = k === act ? Math.round(Math.sin(u * Math.PI) * 4) : 0;
      const y = 33 + Math.floor(k / 3) * 11 - rise;
      if (rise > 1) R(x - 3, 36 + Math.floor(k / 3) * 11 - 1, 7, 1, "x");
      part(() => {
        if (form === 0) {
          E(x, y, 5.5, 4, "" + a + b + c + d);
        } else if (form === 1) {
          P([[x - 6, y + 3], [x - 4, y - 2], [x - 2, y + 1], [x, y - 5], [x + 2, y], [x + 5, y - 3], [x + 6, y + 3]], b);
          P([[x - 2, y + 3], [x, y - 5], [x, y + 3]], c);
          P([[x - 5, y + 3], [x - 4, y - 2], [x - 4, y + 3]], c);
          P([[x + 3, y + 3], [x + 5, y - 3], [x + 6, y + 3]], a);
          put(x - 1, y - 2, d); put(x - 1, y - 1, d);
        } else if (form === 2) {
          P([[x - 5, y - 1], [x - 2, y - 4], [x + 3, y - 3], [x + 6, y + 1], [x + 2, y + 4], [x - 4, y + 3]], b);
          P([[x - 5, y - 1], [x - 2, y - 4], [x + 3, y - 3], [x, y]], c);
          P([[x, y], [x + 6, y + 1], [x + 2, y + 4]], a);
          put(x - 2, y - 2, d); put(x - 1, y - 3, d);
        } else {
          P([[x - 4, y - 4], [x + 3, y - 4], [x + 5, y - 2], [x + 5, y + 3], [x - 4, y + 3]], b);
          R(x - 4, y - 4, 7, 3, c);
          R(x + 3, y - 2, 3, 6, a);
          put(x - 3, y - 3, d); put(x - 2, y - 3, d); put(x - 3, y - 2, d);
        }
      });
      if (k === act) {
        spark(x - 3, y - 3, u > 0.2 && u < 0.8 ? 3 : 2, d === "W" ? "F" : d);
        if (u > 0.3 && u < 0.7) spark(x + 6, y + 1, 1, "q");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mineral_specimen_case_16bit;
},
function(){
const dirndl_dress_16bit = (() => {
  // ディアンドル
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const sw = Math.sin(ph) * 3.5;
    const fl = Math.cos(ph * 2);
    // 首飾りの下地と胸元
    part(() => { E(36, 13, 8, 4, "wxy"); E(36, 13, 5.5, 2.4, "8"); });
    // 膨らみ袖
    for (const side of [-1, 1]) {
      const x = 36 + side * 17;
      part(() => {
        E(x, 20, 9.5, 8.5, "tuvWW");
        line([[x - 2, 14], [x - 3, 22]], 0.4, "u");
        line([[x + 3, 15], [x + 4, 23]], 0.4, "u");
      });
      part(() => {
        R(x - 4 + side, 27, 9, 3, "d");
        E(x + side, 31, 5, 2.2, "uvW");
      });
    }
    // 白い上衣
    part(() => {
      P([[23, 14], [30, 12], [36, 20], [42, 12], [49, 14], [48, 26], [24, 26]], vg("uvW", 12, 26));
      line([[30, 13], [36, 20], [42, 13]], 0.8, "u");
    });
    // 緑の胴着
    part(() => {
      P([[23, 14], [27, 13], [30, 21], [36, 24], [42, 21], [45, 13], [49, 14], [46, 28], [45, 36], [27, 36], [26, 28]], (x) => x < 29 ? "J" : x < 39 ? "I" : x < 45 ? "H" : "G");
      line([[30, 22], [36, 25], [42, 22]], 0.5, "p");
    });
    R(33, 25, 7, 11, "G");
    for (let k = 0; k < 3; k++) {
      const y = 25 + k * 3;
      line([[33, y], [39, y + 3]], 0.45, "z");
      line([[39, y], [33, y + 3]], 0.45, "Z");
      put(32, y, "q"); put(40, y, "q");
    }
    // 赤いスカート
    const hem = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      hem.push([9 + u * 54 + sw, 61 + Math.sin(u * Math.PI) * 3 + Math.sin(u * TAU * 3 + ph * 2) * 1.6]);
    }
    part(() => {
      P([[27, 35], [45, 35], [53, 44], ...hem.slice().reverse(), [19, 44]], (x, y) => {
        const spread = 9 + (y - 35) * 0.8;
        const q = (x - 36 - sw * (y - 35) / 28) / spread;
        const w = Math.sin(q * 12 + Math.sin(ph) * 0.8);
        let k = 2 + (w > 0.55 ? 1 : w < -0.55 ? -1 : 0);
        if (q < -0.6) k++; else if (q > 0.6) k--;
        return "abcde"[Math.max(0, Math.min(4, k))];
      });
      for (let k = 1; k <= 10; k++) line([[hem[k - 1][0], hem[k - 1][1] - 4], [hem[k][0], hem[k][1] - 4]], 0.6, "p");
    });
    // 白い前掛け
    part(() => {
      P([[28, 37], [44, 37], [50 + sw * 0.8, 54 + fl], [46 + sw * 0.8, 57], [41 + sw * 0.8, 55], [36 + sw * 0.8, 58], [31 + sw * 0.8, 55], [26 + sw * 0.8, 57], [22 + sw * 0.8, 54 - fl]], (x, y) => x < 32 ? "Z" : x < 42 ? "z" : "y");
      line([[33, 40], [30 + sw * 0.6, 54]], 0.4, "y");
      line([[40, 40], [43 + sw * 0.6, 54]], 0.4, "x");
      for (let x = 27; x <= 46; x += 4) put(x + sw * 0.7, 52, "R");
    });
    // 腰紐とリボン
    part(() => { R(26, 35, 21, 3, vg("yzZ", 35, 37)); });
    part(() => {
      E(42, 36, 2, 2, "Z");
      E(39, 36, 2.6, 2, "yzZ");
      E(46, 36, 2.6, 2, "yzZ");
      line([[42, 37], [43 + sw * 0.4, 47]], 0.9, "Z");
      line([[43, 37], [47 + sw * 0.5, 45]], 0.9, "z");
    });
    // 首元の飾り
    E(36, 20, 1.6, 1.6, "p");
    put(36, 18, "n");
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([10, 62, 16][k], [42, 40, 9][k], s > 2 && s < 7 ? 2 : 1, "p");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dirndl_dress_16bit;
}
]);
