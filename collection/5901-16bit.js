window.pixelBatch("5901-16bit",[
function(){
const egg_spoon_race_16bit = (() => {
  // スプーン卵運び競走
  const S = 76, N = 48, PX0 = 1, PY0 = 3;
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
    const run = f * Math.PI / 6 + 1.25;
    const bob = Math.round(Math.abs(Math.sin(run)) * 2) - 1;
    // ぐらり → 持ち直し
    const tip = ease(f, 14, 22) - ease(f, 27, 34);
    const save = ease(f, 19, 25) - ease(f, 30, 38);
    const hx = 50 + Math.round(save * 4), hy = 37 + bob + Math.round(save * 3);
    const limb = (x, y, a, c1, c2) => {
      const kx = x + Math.sin(a) * 7, ky = y + Math.cos(a) * 6;
      const b = a - 0.7 - 0.5 * Math.max(0, Math.cos(a));
      const ax = kx + Math.sin(b) * 7, ay = ky + Math.cos(b) * 7;
      part(() => {
        seg(x, y, kx, ky, 2.8, 2.2, c1);
        seg(kx, ky, ax, ay, 2, 1.8, c2);
        ell(ax + 1.5, ay + 1, 3.6, 2.4, "abcde");
      });
    };
    const s = Math.sin(run) * 0.8;
    limb(22, 47 + bob, -s, "F", "G");
    part(() => seg(24, 37 + bob, 15 - s * 4, 43 + bob, 2.2, 1.8, "G"));
    part(() => {
      poly([[18, 34 + bob], [30, 34 + bob], [32, 47 + bob], [16, 47 + bob]], x => x < 20 ? "D" : x > 28 ? "t" : "v");
      rect(17, 45 + bob, 14, 5, "7");
      rect(19, 45 + bob, 8, 2, "8");
      rect(21, 38 + bob, 7, 5, "o");
      rect(22, 39 + bob, 5, 1, "p");
    });
    limb(25, 48 + bob, s, "I", "H");
    part(() => {
      ell(24, 21 + bob, 13, 12.5, "fghhi");
      ell(27, 24 + bob, 10, 9, "GHIIJ");
      poly([[14, 20 + bob], [19, 11 + bob], [34, 12 + bob], [37, 20 + bob], [31, 17 + bob], [28, 20 + bob], [24, 16 + bob], [19, 22 + bob]], "h");
      seg(13, 17 + bob, 36, 15 + bob, 1.6, 1.6, "c");
      seg(13, 17 + bob, 6, 16 + bob + Math.round(Math.sin(run) * 2), 1.5, 1, "d");
      seg(13, 18 + bob, 7, 22 + bob - Math.round(Math.sin(run) * 2), 1.4, 0.8, "b");
      ell(17, 25 + bob, 2.4, 2.6, "H");
    });
    // 顔：目は卵を見つめる
    rect(28, 22 + bob, 2, 4, "K"); rect(34, 22 + bob, 2, 4, "K");
    dot(28, 22 + bob, "W"); dot(34, 22 + bob, "W");
    rect(25, 27 + bob, 3, 2, "R"); dot(36, 27 + bob, "R");
    if (tip > 0.3) ell(32, 29 + bob, 1.8, 2, "a");
    else line(30, 29 + bob, 33, 29 + bob, "a");
    part(() => {
      seg(27, 37 + bob, 35, 42 + bob, 2.4, 2.2, "v");
      seg(35, 42 + bob, hx - 12, hy + 4, 2, 1.7, "I");
      seg(hx - 14, hy + 5, hx - 3, hy + 1, 1.2, 1.2, "D");
      ell(hx + 2, hy, 7, 3.4, "BCDEW");
      ell(hx - 12, hy + 4, 2.6, 2.6, "GHIJ");
    });
    const ex = hx + 2 + tip * 5 + (f > 12 && f < 36 ? Math.sin(f * 1.9) * 0.8 : 0);
    const ey = hy - 7 + tip * 1;
    part(() => {
      xf(tip * 0.9, ex, ey);
      ell(ex, ey - 0.5, 5, 6.5, "stuvW");
      xf();
    });
    if (tip > 0.25) {
      over(() => { line(ex + 6, ey - 7, ex + 8, ey - 9, "8"); line(ex - 1, ey - 9, ex - 1, ey - 11, "8"); });
      part(() => { ell(40, 12 + bob, 2.2, 2.8, "789"); dot(40, 9 + bob, "9"); });
    }
    over(() => {
      const d = (f * 2) % 8;
      line(10 - d, 34, 13 - d, 34, "C");
      line(9 - (d + 4) % 8 + 2, 52, 12 - (d + 4) % 8 + 2, 52, "C");
      if (f % 12 < 6) ell(10, 61, 3, 2, "tu");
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
return egg_spoon_race_16bit;
},
function(){
const recliner_sofa_16bit = (() => {
  // 足乗せ付きリクライニング椅子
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
    const o = ease(f, 8, 18) - ease(f, 32, 43);
    // 足置き
    const a = o * 1.45;
    const px = 45 + o * 3, py = 43;
    const fx = px + Math.sin(a) * 9, fy = py + Math.cos(a) * 9;
    if (o > 0.2) part(() => { seg(42, 48, fx - 1, fy + 1, 1.2, 1.2, "B"); seg(44, 52, (px + fx) / 2, (py + fy) / 2, 1, 1, "C"); });
    part(() => {
      seg(px, py, fx, fy, 3.6, 3.6, "g");
      seg(px - 1, py - 1, fx - 1, fy - 1, 2.2, 2.2, "h");
      line(px - 1, py - 3, fx - 2, fy - 3, "j");
    });
    // 背もたれ
    part(() => {
      xf(-0.55 * o, 23, 42);
      ell(20, 18, 10, 9, "fghij");
      seg(20, 19, 23, 40, 9, 8.5, "g");
      seg(19, 19, 22, 38, 7, 6.5, "h");
      ell(19, 17, 7, 6, "hhij");
      seg(16, 26, 27, 25, 0.6, 0.6, "f");
      seg(17, 33, 29, 32, 0.6, 0.6, "f");
      line(14, 14, 17, 11, "j");
      dot(21, 20, "f"); dot(24, 29, "f"); dot(19, 29, "f");
      xf();
    });
    // 座面と台
    part(() => {
      poly([[16, 44], [48, 44], [47, 57], [17, 57]], (x, y) => y > 53 ? "f" : "g");
      rect(19, 57, 5, 4, "f"); rect(41, 57, 5, 4, "f");
    });
    part(() => {
      seg(24, 42, 44, 42, 5, 5, "h");
      seg(24, 40, 44, 40, 3, 3, "i");
      line(26, 37, 40, 37, "j");
    });
    // 手前の肘掛け
    part(() => {
      seg(18, 36, 40, 36, 4.5, 4.5, "h");
      seg(18, 34, 40, 34, 2.4, 2.4, "i");
      line(19, 32, 36, 32, "j");
      poly([[15, 37], [41, 37], [43, 55], [17, 55]], (x, y) => x < 20 ? "i" : y > 50 ? "g" : "h");
      ell(41, 37, 4.5, 4.8, "ghij");
    });
    ring(41, 37, 2.6, 2.8, 1, "g");
    line(21, 42, 37, 42, "g"); line(21, 50, 38, 50, "g");
    for (let x = 21; x < 40; x += 4) { dot(x, 44, "j"); dot(x + 1, 52, "g"); }
    // レバー
    const la = -0.5 + o * 1.3;
    part(() => {
      seg(33, 47, 33 + Math.sin(la) * 8, 47 - Math.cos(la) * 8, 1.2, 1, "C");
      ell(33 + Math.sin(la) * 8, 47 - Math.cos(la) * 8, 2.6, 2.6, "abcde");
      ell(33, 47, 2, 2, "BCDE");
    });
    if (f > 8 && f < 15) { spark(33, 33, 2); }
    if (f > 19 && f < 32) {
      const z = (f - 19) % 6;
      over(() => { line(52, 24 - z, 56, 24 - z, "8"); line(56, 24 - z, 52, 28 - z, "8"); line(52, 28 - z, 56, 28 - z, "8"); });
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
return recliner_sofa_16bit;
},
function(){
const cheese_foam_tea_16bit = (() => {
  // 塩チーズ泡のお茶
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
    const sink = Math.round(1.5 * Math.sin(ph));
    const w = y => 17 - (y - 14) * 0.09;
    // ストロー
    part(() => { seg(42, 24, 50, 6, 2.2, 2.2, (x, y) => (y % 6 < 3 ? "c" : "v")); });
    // ガラス
    part(() => {
      poly([[34 - w(12) - 1, 12], [34 + w(12) + 1, 12], [34 + w(60) + 1, 60], [34 - w(60) - 1, 60]], "D");
      ell(34, 59, 13.5, 4, "D");
    });
    // お茶
    poly([[34 - w(26) + 1, 24], [34 + w(26) - 1, 24], [34 + w(56), 56], [34 - w(56), 56]], (x, y) => {
      const u = (x - 34) / w(y);
      if (u < -0.7) return "o";
      if (u > 0.65) return "h";
      if (y > 48) return "h";
      return u < -0.35 ? "w" : y > 40 ? "i" : "n";
    });
    ell(34, 55.5, 12, 3, "h");
    // 氷
    const ice = (x, y, a) => {
      xf(a, x, y);
      rect(x - 5, y - 5, 10, 10, "n");
      rect(x - 4, y - 4, 8, 8, "o");
      line(x - 4, y - 4, x + 3, y - 4, "p"); line(x - 4, y - 4, x - 4, y + 3, "p");
      dot(x - 2, y - 2, "W");
      xf();
    };
    ice(28, 39 + Math.round(Math.sin(ph + 1)), 0.3);
    ice(40, 45 + Math.round(Math.sin(ph + 3)), -0.4);
    // 泡の層
    const foamB = 28 + sink;
    poly([[34 - w(14) + 1, 14], [34 + w(14) - 1, 14], [34 + w(foamB) - 1, foamB], [34 - w(foamB) + 1, foamB]], (x, y) => x > 43 ? "t" : y > foamB - 3 ? "p" : x < 22 ? "v" : "u");
    // とろりと沈む筋
    const drips = [[23, 0, 8], [30, 16, 11], [39, 30, 9], [45, 8, 6]];
    for (const [x, off, len] of drips) {
      const k = (f + off) % 48;
      const l = len * (k < 36 ? k / 36 : (48 - k) / 12);
      seg(x, foamB - 1, x, foamB + l, 1.6, 1.3, "p");
      if (l > 3) dot(x - 1, foamB + l - 1, "v");
    }
    part(() => {
      ell(34, 14 + Math.round(sink / 2), 15.5, 5, "tuuvv");
      ell(27, 12 + Math.round(sink / 2), 6, 3.2, "uvvW");
      ell(38, 12 + Math.round(sink / 2), 7, 3.6, "uuvW");
    }, "t");
    const salt = [[25, 13], [31, 15], [37, 11], [42, 15], [33, 10], [46, 13], [22, 15]];
    salt.forEach(([x, y], n) => {
      const k = (f + n * 7) % 24;
      rect(x, y + Math.round(sink / 2), 2, 1, "D");
      if (k < 8) spark(x, y + Math.round(sink / 2), k < 3 || k > 5 ? 1 : 3, "9", "W");
    });
    line(20, 18, 21, 50, "W"); line(21, 30, 21, 36, "v");
    line(47, 30, 46, 50, "0");
    seg(23, 58, 44, 58, 1, 1, "E");
    // 水滴
    const d = (f % 48) / 48;
    part(() => ell(19, 30 + d * 24, 1.4, 2, "90W"), "7");
    ell(48, 24, 1.2, 1.6, "W");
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
return cheese_foam_tea_16bit;
},
function(){
const whirligig_16bit = (() => {
  // 風で働く木の風車人形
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
    const t = f / 48;
    const sway = Math.sin(t * Math.PI * 4);
    // 台座と柱
    part(() => {
      rect(27, 40, 7, 20, (x) => x < 29 ? "i" : x > 31 ? "g" : "h");
      poly([[18, 58], [43, 58], [47, 63], [14, 63]], (x, y) => y < 60 ? "i" : "h");
    });
    // 風見の尾
    const tw = 8 + sway * 4;
    part(() => {
      seg(22, 41, 14, 45 + sway, 1, 1, "h");
      poly([[16, 44 + sway], [15 - tw, 39 + sway * 3], [17 - tw, 46 + sway * 2], [15 - tw, 54 + sway], [16, 48 + sway]], (x, y) => y < 45 + sway * 2 ? "d" : "b");
      line(15, 46 + sway, 18 - tw, 46 + sway * 2, "v");
    });
    part(() => {
      rect(12, 38, 50, 5, (x, y) => y < 40 ? "j" : y > 41 ? "h" : "i");
      for (let x = 16; x < 60; x += 9) dot(x, 40, "g");
    });
    part(() => { seg(19, 38, 19, 22, 2, 1.6, "h"); });
    // 羽根
    const rot = t * Math.PI * 4;
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2 + 0.4;
      part(() => {
        xf(a, 19, 21);
        rect(19, 20, 8, 2, "h");
        poly([[23, 20], [34, 14], [34, 20], [25, 22]], (x, y) => y < 18 ? (k % 2 ? "e" : "v") : (k % 2 ? "c" : "t"));
        xf();
      });
    }
    part(() => ell(19, 21, 3.5, 3.5, "mnop"));
    // 木こり（12コマで一振り）
    const c = f % 12;
    const sw = c < 6 ? -1.05 - 0.15 * Math.sin(c / 6 * Math.PI) : c < 8 ? -0.5 + (c - 6) * 0.9 : c < 10 ? 0.55 : 0.55 - (c - 9) * 0.55;
    const lean = sw > 0 ? 2 : 0;
    part(() => {
      seg(41, 31, 39, 37, 2, 1.8, "7");
      seg(44, 31, 46, 37, 2, 1.8, "8");
      rect(36, 36, 5, 2, "f"); rect(45, 36, 5, 2, "f");
    });
    part(() => {
      seg(42 + lean, 23, 42, 31, 4.6, 4, (x, y) => ((x + y) % 5 === 0 ? "a" : "c"));
      rect(39, 29, 7, 2, "f");
    });
    part(() => {
      ell(43 + lean, 15, 5.5, 5.5, "GHIJ");
      poly([[36 + lean, 13], [43 + lean, 5], [50 + lean, 11], [50 + lean, 13]], "3");
      line(37 + lean, 13, 50 + lean, 13, "4");
      poly([[41 + lean, 17], [49 + lean, 17], [46 + lean, 23], [42 + lean, 21]], "h");
    });
    dot(46 + lean, 15, "K"); dot(46 + lean, 16, "K");
    const sx = 44 + lean, sy = 24;
    const hx = sx + Math.cos(sw) * 9, hy = sy + Math.sin(sw) * 9;
    const tx = sx + Math.cos(sw) * 15, ty = sy + Math.sin(sw) * 15;
    // 丸太
    part(() => {
      rect(52, 31, 10, 7, (x) => x < 54 ? "i" : x > 59 ? "g" : "h");
      ell(56.5, 31, 5, 2.2, "j");
      ell(56.5, 31, 2.5, 1, "i");
    });
    part(() => {
      seg(sx - 2, sy + 1, tx, ty, 0.9, 0.9, "j");
      xf(sw, tx, ty);
      poly([[tx - 3, ty - 1], [tx + 2, ty - 1], [tx + 4, ty + 7], [tx - 4, ty + 6]], (x, y) => y > ty + 4 ? "E" : "C");
      xf();
    });
    part(() => { seg(sx - 2, sy, hx, hy, 2.2, 1.8, "d"); ell(hx, hy, 2, 2, "HIJ"); });
    if (c >= 8 && c < 11) {
      const d = c - 7;
      over(() => {
        rect(52 - d * 2, 27 - d * 2, 2, 2, "j"); rect(60 + d, 28 - d * 3, 2, 1, "j"); rect(56 + d, 25 - d * 2, 1, 2, "i");
      });
      spark(56, 29, 4 - d, "o", "W");
    }
    over(() => {
      const d = (f * 2) % 12;
      line(40 + d, 48, 46 + d, 48, "C"); line(36 + (d + 6) % 12, 53, 40 + (d + 6) % 12, 53, "D");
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
return whirligig_16bit;
},
function(){
const uneven_bars_16bit = (() => {
  // 段違い平行棒の回転
  const S = 76, N = 48, PX0 = 3, PY0 = 4;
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
    const HX = 28, HY = 31, LX = 47, LY = 44, A0 = -1.75;
    // 支柱
    part(() => { seg(HX, HY, HX - 10, 61, 1.2, 1.4, "C"); seg(HX, HY, HX + 7, 61, 1.2, 1.4, "B"); });
    part(() => { seg(LX, LY, LX - 6, 61, 1.2, 1.4, "C"); seg(LX, LY, LX + 9, 61, 1.2, 1.4, "B"); });
    part(() => { rect(8, 61, 56, 4, (x, y) => y < 63 ? "8" : "7"); });
    part(() => ell(HX, HY, 2.6, 2.6, "hijp"));
    part(() => ell(LX, LY, 2.6, 2.6, "hijp"));
    // 体操選手（a は体の伸びる向き。0 で真下）
    let gx, gy, a, bend = 0;
    if (f < 24) {
      gx = HX; gy = HY;
      a = A0 + Math.PI * 2 * ease(f, 0, 26);
      bend = 0.25 * Math.sin(a);
    } else if (f < 34) {
      const t = (f - 24) / 10;
      const a0 = A0 + Math.PI * 2 * ease(24, 0, 26);
      gx = HX + (LX - HX) * t; gy = HY + (LY - HY) * t - 14 * Math.sin(t * Math.PI);
      a = a0 + (Math.PI * 2 + 2.35 - a0) * t;
      bend = 1.8 * Math.sin(t * Math.PI);
    } else if (f < 38) {
      gx = LX; gy = LY;
      a = 2.35 + 0.45 * ease(f, 34, 38);
    } else {
      const t = (f - 38) / 10;
      gx = LX + (HX - LX) * t; gy = LY + (HY - LY) * t - 12 * Math.sin(t * Math.PI);
      a = 2.8 + (A0 + Math.PI * 2 - 2.8) * t;
      bend = -0.6 * Math.sin(t * Math.PI);
    }
    const dir = (r, q) => [r * Math.sin(q), r * Math.cos(q)];
    const sh = dir(6, a), hp = dir(15, a), kn = dir(6, a + bend), ft = dir(11.5, a + bend * 1.2);
    const Sx = gx + sh[0], Sy = gy + sh[1], Px = gx + hp[0], Py = gy + hp[1];
    const Kx = Px + kn[0], Ky = Py + kn[1], Ex = Px + ft[0], Ey = Py + ft[1];
    part(() => {
      seg(Px, Py, Kx, Ky, 2.9, 2.2, "H");
      seg(Kx, Ky, Ex, Ey, 2.1, 1.6, "I");
      ell(Ex, Ey, 1.8, 1.8, "v");
    });
    part(() => {
      seg(Sx, Sy, Px, Py, 4.4, 3.4, (x, y, X, Y, t) => t > 0.4 && t < 0.55 ? "o" : "Q");
      seg(Sx - 1, Sy - 1, (Sx + Px) / 2 - 1, (Sy + Py) / 2 - 1, 1, 1, "R");
    });
    const up = dir(1, a + Math.PI / 2);
    const hx = Sx + up[0] * 5.5, hy = Sy + up[1] * 5.5;
    part(() => {
      ell(hx, hy, 5.4, 5.4, "GHIJ");
      ell(hx - 0.5, hy - 2.5, 5.4, 3.6, "fgh");
      ell(hx - 5, hy - 2, 2.6, 2.6, "gh");
    });
    dot(hx + 1, hy + 1, "K"); dot(hx + 3, hy + 1, "K");
    part(() => { seg(gx, gy, Sx, Sy, 1.4, 1.7, "H"); ell(gx, gy, 1.8, 1.8, "v"); });
    // 白い粉
    const puff = (x, y, k) => {
      if (k < 0 || k > 8) return;
      over(() => {
        for (let n = 0; n < 9; n++) {
          const q = n * 0.7, r = 3 + k * (0.8 + (n % 3) * 0.35);
          const s = k < 3 ? 2 : 1;
          rect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * 0.7 + k * 0.4), s, s, n % 2 ? "E" : "D");
        }
      });
    };
    puff(HX, HY, f - 24); puff(LX, LY, f - 34); puff(HX, HY, f < 8 ? f : -1);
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
return uneven_bars_16bit;
},
function(){
const princess_cake_16bit = (() => {
  // 緑の丸いプリンセスケーキ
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
    const o = ease(f, 8, 18) - ease(f, 34, 44);
    const cx = 30, base = 50, R = 23, H = 27;
    const top = x => base - H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x - cx) / R, 2.4)));
    // 皿
    part(() => { ell(34, 54, 30, 9, "CDEEW"); });
    ring(34, 53.5, 25, 6.5, 1, "D");
    const green = (x, y) => {
      const nx = (x - cx) / R, ny = (y - base) / H;
      const v = -0.45 * nx - 0.6 * ny + 0.2 - (nx * nx + ny * ny > 0.82 ? 0.3 : 0);
      return v > 0.8 ? "5" : v > 0.22 ? "4" : v > -0.15 ? "3" : "2";
    };
    const dome = (x0, x1, fill, dx, dy) => {
      for (let x = x0; x <= x1; x++) {
        const t = top(x);
        const b = base + 3 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / R, 2)));
        for (let y = Math.round(t); y <= b; y++) dot(x + dx, y + dy, fill(x, y, t));
      }
    };
    // 断面：マジパン→クリーム→赤いジャム→スポンジ
    const inside = (x, y, t) => {
      const d = y - t;
      if (d < 2) return "4";
      if (y < 34) return "v";
      if (y < 37) return "d";
      if (y < 40) return "j";
      if (y < 43) return "v";
      if (y < 45) return "c";
      return y < 50 ? "j" : "i";
    };
    const cut = 38;
    part(() => {
      dome(7, cut - 1, green, 0, 0);
      if (o > 0.02) dome(cut - 6, cut - 1, inside, 0, 0);
      else dome(cut, 53, green, 0, 0);
    });
    if (o > 0.02) {
      const dx = Math.round(o * 11), dy = Math.round(o * 4);
      part(() => {
        dome(cut, cut + 5, inside, dx, dy);
        dome(cut + 6, 53, green, dx, dy);
      });
    } else {
      line(cut, top(cut) + 1, cut, 51, "3");
    }
    // 粉砂糖
    for (const [x, y] of [[16, 34], [22, 28], [13, 43], [26, 44], [19, 47], [33, 29]]) dot(x, y, "5");
    // 薔薇と葉
    part(() => {
      poly([[17, 27], [24, 21], [28, 26], [22, 29]], "2");
      poly([[34, 24], [41, 20], [43, 26], [37, 28]], "3");
      line(19, 27, 25, 25, "4"); line(36, 25, 41, 22, "5");
    });
    part(() => { ell(29, 21, 8, 6.5, "PQRT"); });
    ring(29, 20.5, 5.5, 4.2, 1, "Q");
    ring(30, 20, 3, 2.4, 1, "P");
    line(22, 23, 25, 26, "P"); line(33, 25, 36, 22, "Q");
    dot(26, 17, "T"); dot(27, 17, "v");
    // 生クリーム飾り
    for (let x = 12; x <= 34; x += 7) {
      const y = base + 3 * Math.sqrt(1 - Math.pow((x - cx) / R, 2));
      part(() => { ell(x, y, 3.2, 2.6, "tuvW"); dot(x, y - 3, "v"); });
    }
    const k = f % 24;
    if (k < 8) spark(16, 24, k < 4 ? 2 : 1);
    if (o > 0.9) spark(56, 24, f % 4 < 2 ? 3 : 2);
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
return princess_cake_16bit;
},
function(){
const detection_eye_16bit = (() => {
  // 発見される度合いの目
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
    const p = ease(f, 4, 30) - ease(f, 43, 47);
    const full = f >= 30 && f < 43;
    const sx = full ? (f % 2 ? 1 : -1) : 0;
    const cx = 34 + sx, cy = 34;
    // 外周ゲージ
    part(() => {
      ring(cx, cy, 28, 28, 6, (x, y, q) => {
        let a = (q + Math.PI / 2) / (Math.PI * 2);
        if (a < 0) a += 1;
        const d = Math.hypot(x - cx, y - cy);
        if (a <= p + 0.001 && p > 0.02) {
          const col = p < 0.4 ? "nop" : p < 0.7 ? "kww" : "bcd";
          if (full && f % 4 < 2) return d > 25.5 ? "d" : "e";
          return d > 26 ? col[0] : d > 23.5 ? col[1] : col[2];
        }
        return d > 26 ? "A" : "B";
      });
    });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8;
      line(cx + Math.cos(a) * 22.5, cy + Math.sin(a) * 22.5, cx + Math.cos(a) * 27.5, cy + Math.sin(a) * 27.5, "K");
    }
    const open = ease(f, 6, 30) - ease(f, 42, 47);
    part(() => ell(cx, cy, 19, 19, "yyy6"));
    const h = 11 * open;
    if (h < 1.5) {
      part(() => {
        for (let x = -14; x <= 14; x++) {
          const y = cy + 4 * (1 - x * x / 196);
          rect(cx + x, Math.round(y) - 1, 1, 3, Math.abs(x) < 8 ? "E" : "D");
        }
        for (const x of [-10, -4, 4, 10]) seg(cx + x, cy + 5, cx + x * 1.3, cy + 10, 0.9, 0.7, "D");
      });
    } else {
      const lid = x => h * Math.max(0, 1 - Math.pow((x - cx) / 16, 2));
      part(() => {
        for (let x = cx - 16; x <= cx + 16; x++) {
          const l = lid(x);
          for (let y = Math.round(cy - l); y <= Math.round(cy + l * 0.85); y++) {
            const r = Math.hypot(x - cx, y - cy);
            let c = y < cy - l + 2 ? "t" : "v";
            if (r < 8) c = full ? (r < 3 ? "W" : r < 5.5 ? "p" : "d") : p > 0.7 ? (r < 3 ? "K" : r < 6 ? "d" : "b") : p > 0.4 ? (r < 3 ? "K" : r < 6 ? "w" : "k") : (r < 3 ? "K" : r < 6 ? "o" : "n");
            dot(x, y, c);
          }
          dot(x, Math.round(cy - l) - 1, "D"); dot(x, Math.round(cy - l) - 2, "E");
          dot(x, Math.round(cy + l * 0.85) + 1, "C");
        }
      });
      if (!full && h > 5) { rect(cx - 3, cy - 4, 2, 2, "W"); dot(cx + 3, cy + 3, "W"); }
    }
    if (full) {
      spark(cx - 3, cy - 3, f % 4 < 2 ? 5 : 3, "o", "W");
      over(() => {
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + Math.PI / 4;
          const r = 28 + (f % 2);
          seg(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, 34 + Math.cos(a) * (r + 6), 34 + Math.sin(a) * (r + 6), 1.3, 0.7, f % 4 < 2 ? "d" : "o");
        }
      });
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
return detection_eye_16bit;
},
function(){
const monk_spade_16bit = (() => {
  // 武僧の月牙鏟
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
    const spin = Math.PI * 2 * ease(f, 14, 38);
    const a = -0.9 + spin;
    const jing = f < 14 || f >= 38 ? Math.sin(f * Math.PI / 3) * 2 : 0;
    const c = Math.cos(a), s = Math.sin(a);
    xf(a, 34, 34);
    part(() => {
      rect(13, 33, 42, 3, (x, y) => y < 34 ? "i" : y > 34.5 ? "g" : "h");
      for (const x of [15, 24, 42, 51]) { rect(x, 32, 3, 5, "n"); rect(x, 32, 3, 1, "p"); }
      rect(29, 33, 10, 3, (x, y) => (x + y) % 3 ? "c" : "a");
    });
    // 扇形の平刃
    part(() => {
      poly([[53, 31], [56, 32], [62, 24], [65, 29], [66, 34], [65, 39], [62, 44], [56, 36], [53, 37]], (x, y) => x > 62 ? "E" : y < 31 ? "D" : y > 37 ? "B" : "C");
      seg(55, 34, 61, 34, 0.7, 0.7, "E");
      ell(60, 34, 2, 2, "B");
    });
    // 三日月の刃
    part(() => {
      const moon = (x, y) => {
        const d1 = Math.hypot(x - 12, y - 34), d2 = Math.hypot(x - 3, y - 34);
        if (d1 > 10.5 || d2 < 10) return null;
        return d2 < 11.8 ? "E" : y < 30 ? "D" : y > 39 ? "B" : "C";
      };
      rect(0, 22, 24, 25, moon);
      rect(10, 32, 5, 5, "n");
      dot(11, 33, "p");
    });
    xf();
    // 金の輪
    const hang = (lx, side) => {
      const bx = 34 + (lx - 34) * c - side * 4 * s, by = 34 + (lx - 34) * s + side * 4 * c;
      const x = Math.round(bx + side * jing * 0.5), y = Math.round(by + 3);
      part(() => ring(x, y, 3.6, 3.8, 1.6, (px, py) => py < y ? "p" : "n"));
    };
    hang(51, 1); hang(47, -1); hang(17, 1); hang(22, -1);
    if (spin > 0.3 && spin < 6) {
      over(() => {
        for (let k = 0; k < 14; k++) {
          const q = a - 0.35 - k * 0.07;
          const col = k < 5 ? "9" : "0";
          if (k % 4 !== 3) {
            dot(34 + Math.cos(q) * 30, 34 + Math.sin(q) * 30, col);
            dot(34 - Math.cos(q) * 30, 34 - Math.sin(q) * 30, col);
          }
        }
      });
    } else {
      const k = f % 12;
      if (k < 5) {
        const x = 34 + Math.cos(a) * 16, y = 34 + Math.sin(a) * 16;
        spark(Math.round(x + 10), Math.round(y + 6), k < 3 ? 2 : 1);
        over(() => { line(52, 50, 55, 53, "o"); line(56, 47, 60, 48, "o"); });
      }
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
return monk_spade_16bit;
},
function(){
const chloroplast_16bit = (() => {
  // 光合成する葉緑体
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
    const b = Math.round(Math.sin(ph));
    part(() => ell(33, 39 + b, 29, 21, "12345"));
    ell(33, 39 + b, 26, 18, "2");
    ell(34, 40 + b, 25, 17, "333344");
    // つなぎの膜
    line(14, 40 + b, 54, 36 + b, "2"); line(16, 46 + b, 50, 46 + b, "2");
    const stacks = [[15, 5], [27, 7], [40, 6], [51, 4]];
    stacks.forEach(([x, n], s) => {
      const lit = (f + 48 - s * 12) % 48 < 12;
      const bottom = 45 + b + (s === 1 ? 7 : s === 2 ? 5 : 1);
      for (let k = 0; k < n; k++) {
        const y = bottom - k * 3;
        part(() => {
          ell(x, y, 5.6, 2.2, lit ? "4" : "2");
          ell(x, y - 0.8, 4.6, 1.3, lit ? "r" : "4");
          if (lit) dot(x - 2, y - 1, "W");
        }, "1");
      }
      if (lit) {
        const top = bottom - n * 3;
        spark(x + 4, top + 2, (f + 48 - s * 12) % 48 < 6 ? 3 : 1, "o", "W");
      }
    });
    // 太陽の粒
    stacks.forEach(([x, n], s) => {
      const k = (f + 48 - s * 12 + 10) % 48;
      if (k < 12) {
        const t = k / 11;
        const tx = x, ty = 44 - n * 3 + (s === 1 ? 7 : s === 2 ? 5 : 1);
        const px = tx - 12 * (1 - t), py = 7 + (ty - 7) * t;
        over(() => { line(px - 4, py - 6, px - 2, py - 3, "o"); ell(px, py, 3, 3, "nop"); dot(px - 1, py - 1, "W"); });
      }
    });
    // 泡
    for (let n = 0; n < 5; n++) {
      const k = (f + n * 10) % 48;
      const x = 48 + (n % 3) * 5 + Math.sin(k / 5 + n) * 2;
      const y = 30 - k * 0.5;
      const r = 1.6 + k / 24;
      over(() => { ring(x, y, r + 0.6, r + 0.6, 1.2, "8"); dot(x - 1, y - 1, "0"); });
    }
    // 太陽
    part(() => ell(10, 10, 5.5, 5.5, "nopp"));
    over(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + (f % 12) / 12 * Math.PI / 4;
        line(10 + Math.cos(a) * 7.5, 10 + Math.sin(a) * 7.5, 10 + Math.cos(a) * 8.5, 10 + Math.sin(a) * 8.5, "o");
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
return chloroplast_16bit;
},
function(){
const chef_toque_16bit = (() => {
  // 背高のコック帽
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
    const s = Math.sin(ph * 2) * 1.8, q = Math.round(Math.sin(ph * 2 + 1));
    part(() => {
      ell(21 + s, 22 + q, 11, 11, "stuvW");
      ell(47 + s, 22 - q, 11, 11, "stuvW");
    }, "s");
    part(() => ell(34 + s * 1.4, 17 - q, 13, 12, "tuvvW"), "s");
    // ひだのある胴
    part(() => {
      poly([[18, 46], [13 + s * 0.6, 27], [23 + s, 24], [34 + s, 28], [45 + s, 24], [55 + s * 0.6, 27], [50, 46]], (x, y) => {
        const u = (x - 34 - s * (46 - y) / 30) / (16 + (46 - y) * 0.25);
        const k = Math.floor((u + 1) * 5);
        const frac = (u + 1) * 5 - k;
        if (frac < 0.22 && y > 29) return "s";
        if (u > 0.55) return "t";
        return frac > 0.65 ? "u" : u < -0.5 ? "v" : frac > 0.35 ? "W" : "v";
      });
    }, "s");
    line(24 + s, 25, 27 + s, 30, "t"); line(45 + s, 25, 42 + s, 30, "t");
    // 帯
    part(() => {
      rect(17, 46, 34, 13, (x) => x < 21 ? "v" : x > 45 ? "t" : x > 39 ? "u" : "W");
      ell(34, 59, 17, 3, "tuv");
    });
    rect(18, 46, 32, 2, "t");
    rect(18, 54, 32, 1, "s");
    for (let x = 22; x < 48; x += 6) line(x, 49, x, 53, "u");
    // 湯気
    under(() => {
      for (const [x0, off] of [[6, 0], [62, 24]]) {
        const k = (f + off) % 48;
        const y = 46 - k * 0.55;
        for (let n = 0; n < 12; n++) {
          const x = x0 + Math.sin((n + k) / 2.6) * 2.4;
          rect(Math.round(x), Math.round(y - n), 2, 1, n < 4 ? "C" : "D");
        }
      }
    });
    const stars = [[8, 12, 0], [58, 8, 12], [61, 34, 24], [6, 38, 36]];
    for (const [x, y, off] of stars) {
      const k = (f + off) % 48;
      if (k < 20) spark(x, y, k < 4 || k > 15 ? 1 : k < 8 || k > 11 ? 3 : 4, "o", "p");
      else spark(x, y, 1, "n", "o");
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
return chef_toque_16bit;
}
]);
