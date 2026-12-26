window.pixelBatch("5911-16bit",[
function(){
const candle_snuffer_16bit = (() => {
  // ろうそくの火消し鐘
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const down = ease(f, 8, 18) - ease(f, 24, 32);
    const out = f >= 18 && f < 42;
    // 燭台
    part(() => {
      ring(43, 55, 7, 6, 2.2, "n");
      ell(25, 56, 18, 6, "mnnop");
      ell(25, 54.5, 13, 3.5, "nop");
      rect(19, 50, 12, 5, (x) => x < 22 ? "p" : x > 27 ? "n" : "o");
    });
    part(() => {
      rect(19, 33, 12, 18, (x) => x < 22 ? "v" : x > 27 ? "t" : "u");
      ell(25, 33, 6, 2.4, "uvW");
      seg(21, 33, 21, 40, 1.4, 1.7, "v");
      seg(28, 34, 28, 37, 1.2, 1.5, "u");
    }, "s");
    line(25, 32, 25, 30, "f");
    dot(25, 29, out ? (f < 30 ? "k" : "y") : "o");
    if (!out) {
      const grow = f >= 42 ? (f - 41) / 6 : 1;
      const w = Math.sin(f * Math.PI / 4) * 1.2;
      part(() => {
        const h = 11 * grow;
        ell(25, 26, 4 * grow, 4.5 * grow, "k");
        poly([[21.5 + (1 - grow) * 3, 26], [25 + w, 27 - h - 3], [28.5 - (1 - grow) * 3, 26]], "k");
        ell(25, 27, 2.6 * grow, 4 * grow, "o");
        ell(25, 28, 1.4 * grow, 2.4 * grow, "p");
      }, "a");
      if (grow === 1) {
        const k = f % 12;
        over(() => { if (k < 6) { dot(15, 24, "o"); dot(35, 22, "o"); dot(25, 9, "o"); } else { dot(16, 19, "w"); dot(34, 27, "w"); } });
      }
    }
    // 煙
    if (f >= 25 && f < 43) {
      const k = f - 25;
      const len = Math.min(24, 4 + k * 2.2);
      over(() => {
        for (let n = 0; n < len; n++) {
          const y = 27 - n - k * 0.3;
          const x = 25 - Math.sin(n / 3.4 - k / 4) * (n / 4.5) - n * 0.15;
          if (k > 12 && n % 4 < (k - 12) / 2) continue;
          rect(Math.round(x), Math.round(y), n > 6 ? 2 : 1, 1, n < 8 ? "B" : n < 16 ? "C" : "D");
        }
      });
    }
    // 火消し
    const bx = 47 - down * 22, by = 16 + down * 12;
    part(() => {
      seg(bx + 2, by - 6, bx + 17, by - 13, 1.4, 1.4, "n");
      line(bx + 3, by - 8, bx + 16, by - 14, "p");
      ell(bx + 18, by - 13.5, 3, 3, "hij");
    });
    part(() => {
      poly([[bx - 2, by - 8], [bx + 2, by - 8], [bx + 5, by - 4], [bx + 6, by + 2], [bx + 8, by + 5], [bx - 8, by + 5], [bx - 6, by + 2], [bx - 5, by - 4]], (x) => x < bx - 3 ? "p" : x < bx ? "o" : x < bx + 4 ? "n" : "m");
      rect(bx - 8, by + 4, 17, 2, "n");
      line(bx - 7, by + 4, bx - 1, by + 4, "p");
      ell(bx, by - 8.5, 2.4, 2, "nop");
    });
    if (f >= 18 && f < 22) over(() => { const d = f - 17; dot(14 - d, 32, "o"); dot(37 + d, 31, "o"); dot(13, 27 - d, "w"); });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return candle_snuffer_16bit;
},
function(){
const tractor_beam_16bit = (() => {
  // 吸い上げる光線
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const half = y => 8 + (y - 15) * 0.47;
    // 光の円すい
    under(() => {
      poly([[26, 15], [42, 15], [34 + half(60), 60], [34 - half(60), 60]], (x, y) => {
        const u = Math.abs(x - 34) / half(y);
        if (u > 0.9) return "q";
        if (u < 0.35) return (x + y) % 2 ? "r" : null;
        return (x % 2 === 0 && y % 2 === 0) || (x % 4 === 1 && y % 2) ? "q" : null;
      });
      ell(34, 59, 24, 4.5, "q");
      ell(34, 59, 18, 3, "r");
    });
    const ringAt = (front) => {
      for (let n = 0; n < 3; n++) {
        const y = 57 - ((f * 1.0 + n * 16) % 48) * 0.82;
        const rx = half(y) - 1;
        ring(34, y, rx, 4, 1.6, (x, yy) => (yy >= y) === front ? (front ? "r" : "l") : null);
      }
    };
    under(() => ringAt(false));
    // 浮かぶ箱（回転）
    const t = ((f + 20) % 48) / 48;
    const cy = 52 - t * 29, size = t > 0.85 ? 7 * (1 - (t - 0.85) * 3) : t < 0.1 ? 4 + t * 30 : 7;
    const cx = 34 + Math.sin(t * Math.PI * 4) * 2;
    part(() => {
      const a = t * Math.PI * 4;
      xf(Math.sin(a) * 0.3, cx, cy);
      const k = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      const l = Math.cos(k) * size, r = Math.sin(k) * size;
      const x0 = cx - (l + r), mid = x0 + 2 * l, x1 = cx + (l + r);
      poly([[x0, cy - size * 0.8], [mid, cy - size * 0.55], [mid, cy + size], [x0, cy + size * 0.75]], "i");
      poly([[mid, cy - size * 0.55], [x1, cy - size * 0.8], [x1, cy + size * 0.75], [mid, cy + size]], "h");
      poly([[x0, cy - size * 0.8], [cx, cy - size * 1.15], [x1, cy - size * 0.8], [mid, cy - size * 0.55]], "j");
      line(x0, cy, mid, cy + size * 0.2, "n"); line(mid, cy + size * 0.2, x1, cy, "m");
      line(mid, cy - size * 0.5, mid, cy + size, "f");
      xf();
    });
    over(() => ringAt(true));
    // 発光装置
    part(() => {
      ell(34, 9, 9, 6, "XYZW");
      ell(34, 13, 20, 5, "ABCDE");
    });
    part(() => ell(34, 16, 9, 2.4, "qrrW"));
    for (let k = 0; k < 5; k++) rect(19 + k * 7, 12, 2, 2, (Math.floor(f / 4) + k) % 3 === 0 ? "r" : "l");
    for (let n = 0; n < 7; n++) {
      const y = 56 - ((f * 1.0 + n * 7) % 48) * 0.8;
      const x = 34 + Math.sin(n * 2.4) * (half(y) - 4);
      over(() => { dot(x, y, "W"); dot(x, y + 1, "r"); dot(x, y + 2, "q"); });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tractor_beam_16bit;
},
function(){
const fulgurite_16bit = (() => {
  // 稲妻の化石フルグライト
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const p = (f % 24) / 18;
    const branches = [
      [[33, 56, 0], [30, 47, 0.14], [35, 39, 0.28], [31, 29, 0.45], [35, 20, 0.62], [32, 12, 0.8], [36, 6, 0.95]],
      [[35, 39, 0.28], [44, 34, 0.45], [47, 25, 0.62], [56, 20, 0.8], [58, 12, 0.95]],
      [[31, 29, 0.45], [22, 26, 0.62], [17, 17, 0.8], [9, 14, 0.95]],
      [[30, 47, 0.14], [19, 41, 0.35], [11, 34, 0.55]],
      [[47, 25, 0.62], [57, 30, 0.8]],
      [[22, 26, 0.62], [23, 15, 0.85]]
    ];
    const glow = d => {
      const q = p - d;
      return q > -0.04 && q < 0.09 ? 2 : q >= 0.09 && q < 0.22 ? 1 : 0;
    };
    part(() => {
      branches.forEach((pts, b) => {
        for (let k = 0; k < pts.length - 1; k++) {
          const a = pts[k], c = pts[k + 1];
          const r0 = b === 0 ? 5.2 - k * 0.45 : 3.4 - k * 0.3;
          seg(a[0], a[1], c[0], c[1], r0, r0 - 0.5, (x, y, X, Y, t) => {
            const d = a[2] + (c[2] - a[2]) * t;
            const gl = glow(d);
            const lx = x - (a[0] + (c[0] - a[0]) * t), ly = y - (a[1] + (c[1] - a[1]) * t);
            const side = lx + ly * 0.5;
            if (gl === 2) return side < 0.5 ? "W" : "0";
            if (gl === 1) return side < -1 ? "0" : side > 1.5 ? "8" : "9";
            const n = (X * 7 + Y * 13) % 11;
            if (n === 0) return "v";
            if (n === 3) return "g";
            return side < -1.8 ? "u" : side < 0 ? "t" : side < 1.8 ? "i" : "h";
          });
          const mx = (a[0] + c[0]) / 2 + (k % 2 ? r0 - 0.5 : 0.5 - r0), my = (a[1] + c[1]) / 2;
          ell(mx, my, 2.1, 1.8, glow((a[2] + c[2]) / 2) ? "9" : "hijt");
        }
      });
    }, "g");
    // 先端の穴と輝き
    const tips = [[36, 6], [58, 12], [9, 14], [11, 34], [57, 30], [23, 15]];
    const depth = [0.95, 0.95, 0.95, 0.55, 0.8, 0.85];
    tips.forEach(([x, y], n) => {
      ell(x, y, 2.2, 1.8, "j");
      ell(x, y, 1.2, 1, glow(depth[n]) ? "W" : "g");
      if (glow(depth[n]) === 2) spark(x, y, 3, "9", "W");
      else if (glow(depth[n]) === 1) spark(x, y, 2, "8", "0");
    });
    // 砂
    part(() => {
      poly([[4, 62], [12, 57], [22, 55], [30, 52], [36, 54], [46, 53], [56, 58], [64, 62], [60, 64], [8, 64]], (x, y) => {
        const n = (x * 5 + y * 11) % 13;
        if (n === 0) return "p";
        if (n === 5) return "i";
        return y > 61 ? "i" : y < 56 || x < 24 ? "p" : "j";
      });
    }, "g");
    part(() => { ell(50, 58, 4, 2.4, "hij"); ell(17, 59, 3, 2, "hij"); }, "h");
    if (p < 0.2) over(() => { line(26, 54, 23, 50, "0"); line(41, 52, 44, 48, "0"); });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fulgurite_16bit;
},
function(){
const vein_viewer_16bit = (() => {
  // 血管を映す光の装置
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const lx = Math.round(34 + 13 * Math.sin(f * Math.PI * 2 / 48));
    // 腕
    part(() => {
      poly([[3, 44], [18, 42], [34, 45], [47, 48], [53, 45], [58, 44], [62, 46], [60, 49], [65, 49], [65, 53], [64, 56], [56, 59], [46, 58], [32, 60], [16, 62], [3, 62]], (x, y) => {
        const lit = Math.abs(x - lx) < 13;
        const edge = y < 47 ? 0 : y > 57 ? 2 : 1;
        return lit ? "543"[edge] : "JIH"[edge];
      });
    });
    line(56, 52, 64, 52, "G"); line(57, 55, 62, 55, "G");
    // 血管
    const veins = [
      [3, 53, 14, 52], [14, 52, 24, 55], [24, 55, 36, 53], [36, 53, 47, 54], [47, 54, 56, 49],
      [14, 52, 21, 47], [21, 47, 31, 48], [24, 55, 30, 59], [36, 53, 42, 49], [47, 54, 55, 56], [31, 48, 37, 46], [10, 53, 16, 59]
    ];
    for (const [x0, y0, x1, y1] of veins) {
      for (let k = 0; k <= 16; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / 16), y = Math.round(y0 + (y1 - y0) * k / 16 + Math.sin(k / 2.5) * 0.8);
        const d = Math.abs(x - lx);
        if (d < 13) { dot(x, y, "1"); if (d < 9) dot(x, y + 1, "2"); }
      }
    }
    // 緑の光
    under(() => {
      poly([[lx - 7, 23], [lx + 7, 23], [lx + 13, 44], [lx - 13, 44]], (x, y) => {
        const u = Math.abs(x - lx) / (7 + (y - 23) * 0.29);
        if (u > 0.86) return "4";
        return (x + y * 2) % 4 === 0 ? "5" : u < 0.4 && (x + y) % 4 === 0 ? "r" : null;
      });
    });
    // スタンドと装置
    part(() => {
      seg(62, 10, 62, 36, 1.4, 1.4, "C");
      seg(lx + 10, 11, 62, 10, 1.6, 1.6, "D");
      ell(61, 37, 3.4, 2.4, "BCD");
    });
    part(() => {
      poly([[lx - 10, 8], [lx - 6, 5], [lx + 8, 5], [lx + 12, 8], [lx + 12, 18], [lx + 8, 21], [lx - 8, 21], [lx - 10, 18]], (x, y) => y < 9 ? "W" : x < lx - 6 ? "v" : x > lx + 7 || y > 17 ? "D" : "E");
    });
    part(() => { rect(lx - 7, 21, 15, 3, "B"); rect(lx - 5, 23, 11, 1, "5"); }, "K");
    rect(lx - 6, 9, 9, 6, "6"); line(lx - 4, 13, lx - 2, 11, "4"); line(lx - 2, 11, lx + 1, 12, "4");
    rect(lx + 6, 10, 3, 3, f % 12 < 6 ? "4" : "2"); dot(lx + 6, 10, "5");
    rect(lx - 6, 17, 3, 1, "B"); rect(lx - 1, 17, 3, 1, "B");
    over(() => {
      line(lx - 11, 43, lx + 11, 43, "r");
    });
    spark(lx + Math.round(Math.sin(f / 3) * 5), 44, 1, "r", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vein_viewer_16bit;
},
function(){
const rosin_lump_16bit = (() => {
  // 琥珀色の松やに塊
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const fall = f >= 20 && f < 44;
    const k = f - 20;
    // 樹脂の塊（面ごとに色分け）
    part(() => {
      poly([[9, 40], [15, 21], [28, 10], [43, 13], [54, 25], [58, 44], [50, 56], [22, 57]], "k");
      poly([[15, 21], [28, 10], [31, 25], [18, 33]], "o");
      poly([[28, 10], [43, 13], [41, 27], [31, 25]], "p");
      poly([[43, 13], [54, 25], [41, 27]], "w");
      poly([[9, 40], [15, 21], [18, 33], [20, 45]], "w");
      poly([[18, 33], [31, 25], [41, 27], [39, 45], [20, 45]], "w");
      poly([[21, 33], [31, 28], [36, 30], [28, 42], [22, 42]], "o");
      poly([[41, 27], [54, 25], [58, 44], [39, 45]], "h");
      poly([[44, 30], [52, 30], [52, 40]], "k");
      poly([[9, 40], [20, 45], [22, 57]], "k");
      poly([[20, 45], [39, 45], [34, 57], [22, 57]], "k");
      poly([[39, 45], [58, 44], [50, 56], [34, 57]], "h");
      poly([[40, 48], [52, 47], [47, 53], [39, 54]], "g");
    }, "g");
    for (const [x0, y0, x1, y1] of [[15, 21, 31, 25], [31, 25, 41, 27], [31, 25, 28, 10], [41, 27, 43, 13], [41, 27, 39, 45], [20, 45, 39, 45], [18, 33, 31, 25]]) line(x0, y0, x1, y1, "p");
    line(39, 45, 34, 56, "n"); line(24, 49, 30, 53, "w"); line(46, 34, 49, 41, "n");
    // 透ける内側の泡
    dot(27, 37, "p"); dot(34, 40, "W"); dot(46, 37, "o"); dot(25, 19, "W"); rect(33, 33, 2, 2, "p");
    // 走る光
    const s = (f % 24) * 5 - 20;
    over(() => {
      for (let y = 12; y < 55; y++) {
        const x = s + 40 - Math.round(y * 0.6);
        const inside = x > 14 + Math.max(0, 26 - y) * 0.9 && x < 52 - Math.max(0, 22 - y) * 1.2 && y < 54;
        if (inside) { dot(x, y, "W"); if (y % 3) dot(x + 1, y, "p"); }
      }
    });
    // ぱきりと落ちる小片
    const cx = fall ? 52 + Math.min(6, k * 0.6) : 51;
    const cy = fall ? 17 + Math.min(38, k * k * 0.45) : 17;
    const a = fall ? Math.min(3.6, k * 0.4) : 0;
    const back = f >= 44 ? (f - 43) / 5 : 1;
    part(() => {
      xf(a, cx, cy);
      const z = back;
      poly([[cx - 5 * z, cy - 4 * z], [cx + 2 * z, cy - 5 * z], [cx + 6 * z, cy + 2 * z], [cx - 1, cy + 4 * z]], (x, y) => y < cy - 1 ? "o" : x > cx + 1 ? "k" : "w");
      line(cx - 4 * z, cy - 3 * z, cx + 1, cy - 4 * z, "p");
      xf();
    }, "g");
    if (f >= 19 && f < 23) spark(48, 20, 23 - f, "o", "W");
    // 白い粉
    part(() => {
      poly([[4, 62], [9, 56], [15, 52], [21, 55], [27, 61], [27, 63], [4, 63]], (x, y) => x < 15 && y < 60 ? "W" : y > 60 ? "t" : "v");
      ell(33, 61, 5, 2.4, "tuvW");
    }, "s");
    for (const [x, y] of [[29, 56], [8, 52], [42, 61], [46, 63], [20, 50]]) rect(x, y, 2, 1, "D");
    if (f % 16 < 6) spark(13, 17, f % 16 < 3 ? 3 : 2);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rosin_lump_16bit;
},
function(){
const glass_bottom_boat_16bit = (() => {
  // 海中をのぞく遊覧船
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const b = Math.round(Math.sin(ph) * 1.5);
    // 屋根と柱
    part(() => {
      for (const x of [14, 28, 43, 54]) rect(x, 14 + b, 2, 16, "C");
    });
    part(() => {
      poly([[9, 16 + b], [15, 8 + b], [52, 8 + b], [60, 16 + b]], (x) => Math.floor((x + 2) / 6) % 2 ? "d" : "v");
      for (let x = 9; x < 60; x += 6) ell(x + 3, 16 + b, 3.4, 2.8, Math.floor((x + 5) / 6) % 2 ? "c" : "u");
    });
    // 乗客
    const who = (x, hair, shirt) => {
      part(() => {
        rect(x - 4, 26 + b, 9, 6, shirt);
        ell(x, 23 + b, 4, 4, "GHIJ");
        ell(x, 21 + b, 4.4, 2.6, hair);
      });
      dot(x - 1, 24 + b, "K"); dot(x + 2, 24 + b, "K");
    };
    who(21, "fgh", "o"); who(36, "mno", "4"); who(49, "fgg", "Q");
    // 船体
    part(() => {
      poly([[3, 29 + b], [65, 29 + b], [59, 56 + b], [50, 62 + b], [18, 62 + b], [9, 55 + b]], (x, y) => y < 31 + b ? "W" : y < 35 + b ? "v" : y < 38 + b ? "c" : "7");
    });
    line(5, 34 + b, 63, 34 + b, "t");
    // 船底の透明窓
    part(() => {
      poly([[10, 39 + b], [58, 39 + b], [55, 54 + b], [48, 59 + b], [20, 59 + b], [13, 53 + b]], (x, y) => y < 43 + b ? "9" : y > 53 + b ? "7" : "8");
    }, "D");
    // 砂とサンゴ
    for (let x = 17; x < 52; x++) rect(x, 57 + b - (x % 7 < 3 ? 1 : 0), 1, 3, x % 5 ? "j" : "i");
    const coral = (x, c, c2) => {
      line(x, 57 + b, x, 49 + b, c); line(x + 1, 57 + b, x + 1, 50 + b, c);
      line(x, 54 + b, x - 3, 51 + b, c); line(x - 3, 51 + b, x - 3, 49 + b, c);
      line(x + 1, 53 + b, x + 4, 50 + b, c); dot(x, 49 + b, c2); dot(x - 3, 48 + b, c2); dot(x + 4, 49 + b, c2);
    };
    coral(19, "Q", "T"); coral(46, "k", "o");
    ell(33, 57 + b, 5, 3, "UVM");
    for (const x of [27, 38, 52]) for (let y = 0; y < 8; y++) dot(x + Math.round(Math.sin(y / 1.6 + ph * 2 + x)), 57 + b - y, y > 4 ? "4" : "3");
    // 魚
    const fish = (off, y, dir, c, c2, sp) => {
      const x = dir > 0 ? 8 + ((f * sp + off) % 52) : 60 - ((f * sp + off) % 52);
      const clip = (px, py, col) => { if (px >= 13 && px <= 55) dot(px, py + b, col); };
      for (let i = -4; i <= 4; i++) {
        const h = i * i > 9 ? 1 : i * i > 3 ? 2 : 2;
        for (let j = -h; j <= h; j++) clip(x + i * dir, y + j, j < 0 ? c : c2);
      }
      for (let j = -2; j <= 2; j++) clip(x - 5 * dir, y + j, c);
      clip(x - 6 * dir, y - 2, c); clip(x - 6 * dir, y + 2, c);
      clip(x + 2 * dir, y - 1, "K"); clip(x - 1 * dir, y, "v"); clip(x - 1 * dir, y - 1, "v"); clip(x - 1 * dir, y + 1, "v");
    };
    fish(18, 45, 1, "w", "k", 52 / 48);
    fish(40, 51, -1, "p", "o", 52 / 48);
    fish(2, 47, -1, "T", "R", 52 / 48);
    line(14, 41 + b, 22, 41 + b, "0"); line(14, 42 + b, 14, 47 + b, "0");
    dot(52, 46 - (f % 12) / 2 + b, "0");
    // 波
    over(() => {
      for (let x = 2; x <= 65; x++) {
        const y = Math.round(38 + Math.sin(x / 4 - ph * 3) * 1.4);
        if (x < 10 || x > 58) {
          dot(x, y, "0"); dot(x, y + 1, "9"); dot(x, y + 2, "8"); dot(x, y + 3, (x + f) % 5 ? "7" : "9");
        } else if ((x + Math.floor(f / 3)) % 9 < 4) {
          dot(x, y, "0");
        }
      }
    });
    if (f % 24 < 8) spark(60, 25 + b, 2);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glass_bottom_boat_16bit;
},
function(){
const bowling_hall_16bit = (() => {
  // 巨大ピンのボウリング場
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    // 本体
    part(() => {
      rect(6, 40, 56, 21, (x) => x < 10 ? "v" : x > 55 ? "t" : "u");
    });
    part(() => {
      rect(4, 34, 60, 8, (x, y) => y < 36 ? "9" : y > 39 ? "7" : "8");
    });
    part(() => rect(3, 61, 62, 3, "C"));
    // 入口
    part(() => {
      rect(26, 46, 16, 15, "B");
      rect(28, 48, 5, 13, "9"); rect(35, 48, 5, 13, "9");
      line(28, 52, 32, 48, "0"); line(35, 52, 39, 48, "0");
      dot(32, 55, "o"); dot(35, 55, "o");
    });
    for (const x of [10, 45]) {
      part(() => {
        rect(x, 47, 13, 9, "p");
        rect(x, 52, 13, 4, "o");
        rect(x + 6, 47, 1, 9, "h");
        line(x + 1, 50, x + 4, 47, "v");
      });
      rect(x - 1, 56, 15, 2, "C");
    }
    for (let x = 6; x < 62; x++) if (x % 8 < 4) rect(x, 42, 1, 3, "c");
    rect(6, 42, 56, 1, "d");
    // 巨大ピン看板
    part(() => { rect(24, 30, 20, 4, (x) => x < 34 ? "D" : "C"); });
    part(() => {
      ell(34, 23, 9.5, 11, "DEvWW");
      poly([[30, 16], [31, 10], [37, 10], [38, 16]], (x) => x > 35 ? "E" : "W");
      ell(34, 8, 5.5, 5.5, "DEvWW");
      rect(28, 29, 13, 3, (x) => x > 37 ? "D" : "E");
    }, "K");
    for (let x = 30; x <= 38; x++) { dot(x, 13, x > 35 ? "b" : "d"); dot(x, 15, x > 35 ? "b" : "d"); }
    dot(31, 6, "W"); line(28, 19, 27, 24, "W");
    // 玉の形の灯り（転がるように順番に点灯）
    const head = Math.floor(f / 4) % 12;
    for (let n = 0; n < 8; n++) {
      const x = 8 + n * 7.4;
      const d = (head - n + 12) % 12;
      const on = d < 3;
      part(() => {
        ell(x, 34, 3.4, 3.4, on ? (d === 0 ? "oppW" : "nopp") : "UUVM");
        dot(x - 1, 33, on ? "f" : "U"); dot(x + 1, 33, on ? "f" : "U"); dot(x, 35, on ? "f" : "U");
      });
      if (d === 0) spark(Math.round(x), 28, 1, "o", "p");
    }
    // 両脇の球の飾り
    for (const [x, c, off] of [[9, "abcde", 0], [59, "6789", 24]]) {
      part(() => {
        ell(x, 27, 5.5, 5.5, c);
        const a = (f + off) * Math.PI / 12;
        dot(x + Math.cos(a) * 2, 27 + Math.sin(a) * 2, "K");
        dot(x + Math.cos(a + 2.1) * 2, 27 + Math.sin(a + 2.1) * 2, "K");
        dot(x + Math.cos(a + 4.2) * 2, 27 + Math.sin(a + 4.2) * 2, "K");
      });
    }
    const k = f % 24;
    if (k < 8) spark(50, 9, k < 4 ? 3 : 2, "o", "p");
    else if (k > 11 && k < 20) spark(17, 14, k < 16 ? 2 : 3, "o", "p");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bowling_hall_16bit;
},
function(){
const tuatara_16bit = (() => {
  // 第三の目をもつムカシトカゲ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const lift = ease(f, 8, 22) - ease(f, 32, 46);
    const br = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    // 岩
    part(() => {
      poly([[4, 62], [8, 55], [20, 52], [44, 53], [58, 55], [64, 62], [58, 64], [10, 64]], (x, y) => y < 56 ? "C" : y > 60 ? "A" : "B");
      line(20, 57, 27, 60, "A"); line(45, 56, 50, 61, "A");
    });
    // 奥の脚
    part(() => { seg(24, 44, 17, 50, 3, 2, "1"); seg(40, 44, 45, 51, 2.6, 2, "1"); });
    // 尾
    part(() => {
      const wag = Math.sin(f * Math.PI / 24) * 2;
      seg(23, 43 + br, 12, 50, 7, 4.5, "2");
      seg(12, 50, 4, 46 + wag, 4.5, 2.2, "2");
      seg(4, 46 + wag, 6, 38 + wag * 1.5, 2.2, 0.8, "3");
      seg(21, 40 + br, 11, 47, 3, 1.8, "3");
    });
    // 胴
    part(() => {
      ell(31, 41 + br, 16, 10.5, "12334");
      ell(32, 46 + br, 11, 4, "stt");
    });
    const hx = 48 + lift * 1, hy = 37 - lift * 15;
    // 首
    part(() => {
      seg(40, 41 + br, hx - 3, hy + 2, 8, 6, "3");
      seg(43, 45 + br, hx - 1, hy + 5, 3, 3, "t");
    });
    // とげ
    const spine = [[8, 45], [13, 44], [18, 38], [23, 33], [28, 31], [33, 31], [38, 32]];
    spine.forEach(([x, y], n) => {
      const yy = y + (n > 1 ? br : 0);
      part(() => poly([[x - 2.5, yy + 2], [x - 1, yy - 4], [x + 2.5, yy + 1]], (px, py) => py < yy - 1 ? "v" : "j"), "g");
    });
    for (let k = 1; k < 3; k++) {
      const t = k / 3;
      const x = 39 + (hx - 8 - 39) * t, y = 32 + br + (hy - 4 - 32) * t;
      part(() => poly([[x - 2.5, y + 2], [x - 2, y - 4], [x + 2, y]], "j"), "g");
    }
    // 頭
    part(() => {
      ell(hx, hy, 10, 8, "12344");
      ell(hx + 7, hy + 2, 7.5, 5, "2344");
    });
    line(hx + 1, hy + 4, hx + 13, hy + 3, "1");
    for (let x = 3; x < 13; x += 3) dot(hx + x, hy + 5, "v");
    dot(hx + 12, hy, "K");
    ell(hx + 3, hy - 1, 3.4, 3.4, "K");
    ell(hx + 3, hy - 1, 2.4, 2.4, "o");
    if (f % 48 === 40 || f % 48 === 41) rect(hx + 1, hy - 2, 5, 3, "2");
    else { rect(hx + 3, hy - 3, 1, 5, "K"); dot(hx + 2, hy - 2, "W"); }
    line(hx - 1, hy - 5, hx + 6, hy - 4, "1");
    // 第三の目
    const gl = f % 24 < 12;
    part(() => ell(hx - 3, hy - 6, 2.4, 2.2, gl ? "YZW" : "XY"), "1");
    if (gl) spark(Math.round(hx - 3), Math.round(hy - 6), f % 24 < 3 || f % 24 > 8 ? 3 : 5, "Y", "Z");
    // 手前の脚
    const leg = (x, y, x2, fx) => {
      part(() => {
        seg(x, y + br, x2, y + 6, 4.5, 3, "3");
        seg(x2, y + 6, fx, 55, 2.8, 2.4, "3");
        ell(fx + 1.5, 55.5, 4.5, 2, "234");
      });
      dot(fx + 6, 56, "v"); dot(fx + 3, 57, "v"); dot(fx, 57, "v");
    };
    leg(23, 45, 29, 24);
    leg(40, 45, 45, 44);
    // まだら模様
    for (const [x, y] of [[20, 39], [25, 37], [31, 35], [37, 38], [28, 42], [17, 43], [10, 50], [34, 41], [23, 42]]) {
      rect(x, y + br, 2, 1, "5");
      dot(x + 1, y + 1 + br, "2");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tuatara_16bit;
},
function(){
const underwater_drone_16bit = (() => {
  // 水中探査ドローン
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const b = Math.round(Math.sin(ph) * 2.5);
    // 吊りケーブル
    part(() => {
      for (let y = 6; y <= 24 + b; y++) {
        const x = 27 + Math.sin(y / 4 - ph * 2) * 2.5 * clamp((24 - y) / 12) - (24 - y) * 0.3;
        rect(Math.round(x), y, 2, 1, "B");
      }
    });
    // 奥の推進器
    part(() => { rect(12, 25 + b, 14, 9, (x, y) => y < 28 + b ? "C" : "A"); ell(12, 29 + b, 3, 4.6, "ABC"); });
    // 機体
    part(() => {
      poly([[17, 27 + b], [22, 23 + b], [48, 23 + b], [57, 30 + b], [57, 45 + b], [52, 49 + b], [20, 49 + b], [16, 45 + b]], (x, y) => y < 26 + b ? "p" : y < 40 + b ? "o" : y < 45 + b ? "n" : "m");
    });
    line(21, 31 + b, 44, 31 + b, "n"); line(21, 30 + b, 44, 30 + b, "p");
    rect(20, 25 + b, 4, 1, "v");
    for (const x of [20, 43]) { dot(x, 34 + b, "m"); dot(x, 44 + b, "m"); }
    for (let x = 33; x < 44; x += 3) line(x, 34 + b, x - 2, 39 + b, "6");
    // 下のそり
    part(() => {
      seg(22, 49 + b, 20, 54 + b, 1.2, 1.2, "B"); seg(49, 49 + b, 51, 54 + b, 1.2, 1.2, "B");
      seg(15, 55 + b, 56, 55 + b, 1.6, 1.6, "A");
    });
    line(17, 54 + b, 52, 54 + b, "C");
    // 手前の推進器
    part(() => {
      rect(14, 37 + b, 16, 11, (x, y) => y < 40 + b ? "D" : y > 44 + b ? "B" : "C");
      ell(30, 42 + b, 3, 6, "BCD");
    });
    part(() => ell(14, 42.5 + b, 3.6, 6, "AAB"));
    const s = f % 4;
    line(14, 38 + b + s, 14, 47 + b - s, "D"); line(12 + s, 42 + b, 16 - s, 42 + b, "D");
    rect(19, 41 + b, 8, 2, "8");
    // 前面のレンズと灯り
    part(() => ell(55, 36 + b, 7, 8, "ABCDE"));
    part(() => ell(56, 36 + b, 4.6, 5.4, "6678"));
    rect(54, 33 + b, 2, 2, "W"); dot(58, 39 + b, "9");
    part(() => ell(52, 25 + b, 4, 3.4, "opvW"));
    part(() => ell(52, 48 + b, 3, 2.6, "opvW"));
    if (f % 16 < 6) spark(55, 34 + b, f % 16 < 3 ? 4 : 2, "9", "W");
    // 前方の光
    under(() => {
      poly([[55, 22 + b], [65, 14 + b], [65, 27 + b], [56, 27 + b]], (x, y) => (x + y) % 3 === 0 ? "p" : null);
      poly([[54, 49 + b], [65, 50 + b], [63, 60 + b], [53, 51 + b]], (x, y) => (x + y) % 3 === 0 ? "p" : null);
    });
    // 泡
    for (let n = 0; n < 9; n++) {
      const k = (f * 1.0 + n * 16 / 3) % 24;
      const x = 11 - k * 0.3 + Math.sin(n * 3 + k / 3) * 1.5;
      const y = (n % 2 ? 42 : 30) + b - k * 0.7 + (n % 3) * 2;
      const r = 1.4 + (n % 3) * 0.6;
      over(() => { ring(x, y, r + 0.5, r + 0.5, 1.2, "9"); dot(x - 1, y - 1, "W"); });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return underwater_drone_16bit;
},
function(){
const lantern_alley_16bit = (() => {
  // 赤ちょうちんの横丁
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", y: "#453049", z: "#6a5578",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72",
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", "0": "#c4ecff",
    A: "#3b3f55", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    F: "#a8513a", G: "#d97e55", H: "#f2a877", I: "#ffcda0", J: "#ffe8cc",
    P: "#a63468", Q: "#df5c8c", R: "#ff94b4", T: "#ffcada",
    U: "#4c2c78", V: "#7d52b8", M: "#b792e8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc",
    l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c",
    k: "#f4761c", w: "#ffa62e"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let buf = g;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X + PX0); e = Math.max(e, X + PX0); b = Math.min(b, Y + PY0); f = Math.max(f, Y + PY0);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX0 - OX - TX, dy = y - PY0 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - PX0, y - PY0);
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA) + PX0, Y = Math.round(OY + TY + dx * SA + dy * CA) + PY0;
    if (X >= 0 && Y >= 0 && X < S && Y < S) buf[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return ramp.length === 1 ? ramp : pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 楕円の輪（th は太さ）
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      const mx = (lx - cx) / (rx - th), my = (ly - cy) / (ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(lx, ly, Math.atan2(ny, nx)) : c;
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = buf, layer = new Array(S * S).fill("");
    buf = layer; fn(); buf = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) prev[i] = layer[i];
        else if (prev[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) prev[i] = oc;
      }
    }
  }
  // 輪郭なしで背面／前面に描く（光・煙・きらめき用）
  function under(fn) { const prev = buf; buf = back; fn(); buf = prev; }
  function over(fn) { const prev = buf; buf = top; fn(); buf = prev; }
  function spark(x, y, r, c = "p", c2 = "W") {
    over(() => {
      dot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2;
        dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
      }
    });
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  function scene(f) {
    // 夕空
    part(() => {
      poly([[20, 6], [48, 6], [43, 42], [25, 42]], (x, y) => y < 13 ? "U" : y < 19 ? "V" : y < 25 ? "Q" : y < 31 ? "R" : y < 37 ? "w" : "o");
    });
    rect(23, 17, 8, 2, "R"); rect(37, 23, 8, 2, "T");
    // 奥の屋根並み
    poly([[24, 42], [24, 34], [29, 34], [29, 37], [33, 37], [33, 32], [38, 32], [38, 36], [44, 35], [44, 42]], "y");
    dot(26, 37, "o"); dot(35, 35, "o"); dot(41, 39, "p");
    // 道
    part(() => {
      poly([[25, 42], [43, 42], [62, 63], [6, 63]], (x, y) => {
        const row = Math.floor((y - 42) / 4);
        if ((y - 42) % 4 === 0) return "A";
        return (x + row * 5) % 9 === 0 ? "A" : y > 54 ? "B" : "z";
      });
    });
    // 両側の建物
    const wall = (m) => {
      const X = x => m ? 68 - x : x;
      part(() => {
        poly([[X(4), 8], [X(25), 20], [X(25), 43], [X(4), 62]], "g");
        poly([[X(4), 30], [X(20), 34], [X(20), 47], [X(4), 59]], m ? "w" : "o");
        for (const x of [8, 13, 18]) line(X(x), 33, X(x), 52 - x * 0.3, "g");
        line(X(4), 44, X(20), 41, "h");
        poly([[X(3), 5], [X(27), 19], [X(27), 23], [X(3), 13]], "y");
        line(X(3), 5, X(27), 19, "z");
        for (const x of [8, 13, 18, 23]) line(X(x), 8 + x * 0.55, X(x), 11 + x * 0.55, "A");
        line(X(23), 24, X(23), 44, "f");
      });
      // 暖簾
      const sw = x => Math.round(Math.sin(f * Math.PI / 12 + x / 5));
      part(() => {
        poly([[X(4), 26], [X(21), 31], [X(21), 40 + sw(21)], [X(4), 39 + sw(4)]], m ? "7" : "b");
        for (const x of [9, 15]) line(X(x), 30 + x * 0.2, X(x), 41, "K");
        ell(X(12), 33, 2, 2, "v");
        line(X(4), 26, X(21), 31, m ? "8" : "d");
      });
    };
    wall(false); wall(true);
    // 提灯（手前ほど大きい）
    const lamp = (x, y, r, off) => {
      const fl = [2, 2, 1, 2, 0, 1, 2, 2][Math.floor((f + off) / 3) % 8];
      const dx = Math.round(Math.sin(f * Math.PI / 24 + off) * 0.8);
      line(x, y - r - 3, x + dx, y - r, "f");
      part(() => {
        ell(x + dx, y, r, r * 1.2, fl === 2 ? "bcdde" : fl ? "bccde" : "abccd");
        rect(Math.round(x + dx - r * 0.55), Math.round(y - r * 1.25), Math.round(r * 1.1) + 1, 2, "y");
        rect(Math.round(x + dx - r * 0.55), Math.round(y + r * 1.05), Math.round(r * 1.1) + 1, 2, "y");
        if (r > 3) {
          line(x + dx - r + 2, y - 2, x + dx + r - 2, y - 2, "a");
          line(x + dx - r + 2, y + 3, x + dx + r - 2, y + 3, "a");
          ell(x + dx, y, r * 0.35, r * 0.55, fl === 2 ? "p" : "o");
        } else {
          dot(x + dx, y, fl === 2 ? "p" : "o");
        }
      });
    };
    lamp(28, 27, 2.4, 5); lamp(40, 27, 2.4, 11);
    lamp(21, 24, 3.4, 9); lamp(47, 24, 3.4, 2);
    lamp(11, 22, 5.6, 0); lamp(57, 22, 5.6, 13);
    // 串焼き台と煙
    part(() => {
      rect(46, 52, 16, 9, (x, y) => y < 54 ? "C" : "A");
      for (let x = 48; x < 60; x += 4) { line(x, 48, x + 1, 52, "j"); ell(x, 49, 1.8, 1.6, "ghi"); ell(x + 1, 52, 1.8, 1.4, "ghi"); }
    });
    for (let x = 48; x < 61; x += 2) dot(x, 55, (x + f) % 6 < 3 ? "k" : "o");
    over(() => {
      for (let n = 0; n < 6; n++) {
        const k = (f + n * 8) % 48;
        const y = 46 - k * 0.55, x = 52 - k * 0.3 + Math.sin(k / 5 + n) * 3;
        const r = 1 + k / 16;
        ell(x, y, r, r * 0.8, k < 20 ? "u" : "t");
        if (k >= 30) dot(x, y, "s");
      }
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        c = top[i] || c || back[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill(""); back.fill(""); top.fill("");
    buf = g;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lantern_alley_16bit;
}
]);
