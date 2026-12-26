window.pixelBatch("5921-16bit",[
function(){
const bubble_platform_16bit = (() => {
  // ぷかぷか浮かぶ泡の足場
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
    const bubble = (x, y, rx, ry) => {
      over(() => {
        ring(x, y, rx + 1, ry + 1, 1.2, "7");
        ring(x, y, rx, ry, 2.4, (px, py, q) => {
          const k = Math.floor((q / (Math.PI * 2) + 1 + f / 48) * 8) % 8;
          return ["9", "Z", "0", "p", "T", "R", "M", "9"][k];
        });
        ring(x, y, rx - 3.5, ry - 3, 1.2, (px, py, q) => q > 0.3 && q < 2 ? "0" : q > -2.9 && q < -2 ? "Z" : null);
        seg(x - rx * 0.55, y - ry * 0.25, x - rx * 0.25, y - ry * 0.58, 1.3, 1.3, "W");
        dot(x - rx * 0.62, y + 1, "W");
        dot(x + rx * 0.45, y + ry * 0.45, "W");
      });
    };
    // 乗ると沈んで弾む泡
    const j = (f % 24) / 24;
    const air = j < 0.25 ? 0 : Math.sin((j - 0.25) / 0.75 * Math.PI);
    const press = j < 0.25 ? Math.sin(j / 0.25 * Math.PI) : 0;
    const by = 48 + press * 4;
    bubble(18, by + Math.sin(ph) * 1, 15 + press * 1.5, 12 - press * 2.5);
    // 中くらいの泡
    bubble(51, 39 + Math.sin(ph + 2) * 2, 13, 12);
    // 割れて生まれる泡
    const cx = 33, cy = 14 + Math.sin(ph + 4) * 1.5;
    if (f < 26) bubble(cx, cy, 11, 10);
    else if (f < 32) {
      const d = f - 26;
      over(() => {
        for (let n = 0; n < 10; n++) {
          const a = n * Math.PI / 5;
          const r = 10 + d * 1.4;
          seg(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, cx + Math.cos(a) * (r + 2.5 - d * 0.3), cy + Math.sin(a) * (r + 2.5 - d * 0.3) * 0.85, 0.8, 0.8, n % 2 ? "9" : "R");
        }
      });
      if (d < 3) spark(cx, Math.round(cy), 5 - d, "9", "W");
    } else if (f >= 36) {
      const s = ease(f, 36, 47);
      bubble(cx, cy, 4 + 7 * s, 3.5 + 6.5 * s);
    } else {
      spark(cx, Math.round(cy), 2, "9", "W");
    }
    // ぴょんぴょん跳ねる小鳥
    const top = by - (12 - press * 2.5) - 5;
    const y = top - air * 9;
    const x = 18;
    part(() => {
      ell(x, y, 6.5, 6 - press, "nopp");
      seg(x - 5, y, x - 9, y - 1 - air * 3, 2, 1, "o");
      line(x - 2, y + 6 - press, x - 2, y + 7 - press, "k"); line(x + 2, y + 6 - press, x + 2, y + 7 - press, "k");
      poly([[x + 5, y - 1], [x + 10, y + 1], [x + 5, y + 3]], "k");
      line(x - 1, y - 8 + press, x + 1, y - 6 + press, "o");
    });
    rect(x + 1, Math.round(y - 3), 2, 3, "K"); dot(x + 1, y - 3, "W");
    rect(x + 1, Math.round(y + 1), 2, 1, "R");
    // 小さな泡
    for (let n = 0; n < 3; n++) {
      const k = (f + n * 16) % 48;
      const px = [39, 62, 34][n] + Math.sin(k / 6) * 2, py = 62 - k * 0.45;
      over(() => { ring(px, py, 2.6, 2.6, 1.3, "9"); dot(px - 1, py - 1, "W"); });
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
return bubble_platform_16bit;
},
function(){
const ship_figurehead_16bit = (() => {
  // 船首の女神像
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
    const wind = Math.sin(ph * 2);
    // 船首の板
    part(() => {
      poly([[3, 27], [14, 29], [24, 34], [36, 38], [44, 37], [38, 46], [30, 56], [22, 62], [3, 62]], (x, y) => {
        const v = y - x * 0.18;
        if (Math.floor(v) % 7 === 0) return "f";
        return v < 33 ? "i" : v < 46 ? "h" : "g";
      });
    });
    part(() => { seg(3, 27, 15, 29, 1.8, 1.8, "o"); seg(15, 29, 36, 39, 1.8, 1.8, "o"); });
    line(3, 26, 15, 28, "p"); line(15, 28, 35, 38, "p");
    for (const [x, y] of [[8, 40], [17, 45]]) { part(() => { ell(x, y, 3.6, 3.6, "mnop"); ell(x, y, 2, 2, "6"); }); }
    // 舳先の棒
    part(() => { seg(30, 36, 62, 27, 2, 1, "g"); line(34, 34, 60, 27, "i"); });
    // 渦巻き飾り
    part(() => { ring(35, 44, 6, 6, 2.4, "o"); ell(35, 44, 1.8, 1.8, "mnop"); seg(29, 45, 24, 56, 1.4, 0.8, "n"); });
    // 金髪（後ろ）
    part(() => {
      seg(43, 15, 32, 17 + wind * 1.5, 5.5, 4, "n");
      seg(32, 17 + wind * 1.5, 22, 15 - wind * 2, 4, 1, "n");
      seg(41, 18, 31, 24 + wind, 4, 2.5, "o");
      seg(31, 24 + wind, 23, 23 + wind * 2.5, 2.5, 0.8, "o");
      line(39, 14, 28, 16 + wind, "p"); line(38, 20, 30, 23 + wind, "p");
    }, "m");
    // 衣
    part(() => {
      poly([[42, 22], [52, 24], [50, 32], [44, 42], [39, 46], [30, 40], [34, 32]], (x, y) => x - y * 0.4 > 34 ? "9" : x - y * 0.4 > 27 ? "8" : "7");
      line(40, 32, 35, 40, "7"); line(45, 33, 40, 44, "7"); line(47, 30, 45, 38, "9");
    });
    line(30, 40, 39, 46, "o"); line(31, 39, 39, 45, "p"); line(39, 46, 44, 42, "o");
    line(43, 32, 49, 31, "o"); line(43, 33, 49, 32, "n");
    // 胸もと
    part(() => { seg(47, 22, 48, 27, 3.6, 3.4, "8"); });
    line(44, 23, 48, 26, "o"); line(48, 26, 51, 23, "o");
    // 腕
    part(() => { seg(45, 25, 39, 31, 2.2, 1.8, "I"); seg(39, 31, 33, 33, 1.8, 1.4, "H"); });
    ring(39, 31, 2.4, 2.4, 1, "o");
    // 顔
    part(() => {
      ell(49, 16, 6.5, 7, "HIIJ");
      poly([[41, 15], [43, 8], [50, 7], [56, 11], [56, 15], [51, 11], [46, 13], [44, 20]], (x, y) => y < 10 ? "p" : "o");
    }, "m");
    line(51, 16, 53, 16, "K"); dot(53, 17, "K"); dot(51, 19, "R"); dot(52, 19, "R"); line(53, 21, 54, 21, "c");
    line(44, 10, 53, 9, "m"); ell(50, 8, 1.6, 1.6, "9"); dot(49, 7, "W");
    // 波しぶき
    part(() => {
      for (let x = 3; x <= 62; x += 1) {
        const top = 58 + Math.sin(x / 4.5 - ph * 3) * 2 - (x > 24 && x < 38 ? 3 : 0);
        for (let y = Math.round(top); y <= 63; y++) dot(x, y, y - top < 1.5 ? "0" : y - top < 3 ? "9" : y > 61 ? "7" : "8");
      }
    }, "6");
    for (let n = 0; n < 11; n++) {
      const k = (f + n * 7) % 16;
      const dir = n % 2 ? 1 : -0.6;
      const x = 32 + dir * (k * (0.9 + (n % 3) * 0.45)) + (n % 4);
      const y = 57 - k * (2 - (n % 3) * 0.3) + k * k * 0.11;
      over(() => { rect(Math.round(x), Math.round(y), k < 9 ? 2 : 1, k < 9 ? 2 : 1, n % 3 ? "9" : "0"); });
    }
    if (f % 24 < 8) spark(36, 41, f % 24 < 4 ? 3 : 1, "o", "W");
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
return ship_figurehead_16bit;
},
function(){
const darbuka_16bit = (() => {
  // 杯形太鼓ダラブッカ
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
    const lit = Math.floor(f / 4) % 3;
    const beat = f % 6;
    // 胴
    part(() => {
      const prof = y => y < 34 ? 19 - Math.pow((y - 24) / 10, 2) * 2 : y < 44 ? 17 - (y - 34) * 0.95 : y < 52 ? 7.5 : 7.5 + (y - 52) * 0.85;
      for (let y = 26; y <= 61; y++) {
        const r = prof(y);
        for (let x = Math.round(31 - r); x <= Math.round(31 + r); x++) {
          const u = (x - 31) / r;
          dot(x, y, u < -0.75 ? "C" : u < -0.45 ? "E" : u < 0.25 ? "D" : u < 0.7 ? "C" : "B");
        }
      }
      ell(31, 60.5, 15, 3.5, "BCD");
    });
    const band = (y, h, r, c) => { rect(31 - r, y, r * 2 + 1, h, (x) => x > 31 + r * 0.6 ? "m" : x < 31 - r * 0.6 ? "p" : c); };
    band(28, 2, 19, "o"); band(41, 2, 10, "o"); band(50, 2, 8, "o"); band(57, 2, 12, "o");
    // 象嵌（順に光る）
    const inlay = (x, y, g) => {
      const on = g % 3 === lit;
      poly([[x - 3, y], [x, y - 4], [x + 3, y], [x, y + 4]], on ? "Z" : "X");
      rect(x - 1, y - 1, 3, 3, on ? "W" : "6");
      dot(x, y, on ? "p" : "Y");
    };
    [16, 24, 31, 38, 46].forEach((x, n) => inlay(x, 35, n));
    for (let n = 0; n < 5; n++) rect(24 + n * 3 + (n > 2 ? 1 : 0), 45, 2, 3, n % 3 === lit ? "p" : "b");
    for (let n = 0; n < 4; n++) {
      const on = n % 3 === lit;
      poly([[22 + n * 5, 56], [24 + n * 5, 53], [26 + n * 5, 56]], on ? "p" : "b");
    }
    for (let x = 15; x < 48; x += 4) dot(x, 30, (x >> 2) % 3 === lit ? "W" : "m");
    // 皮
    part(() => { ell(31, 24, 20, 8, "mnop"); });
    part(() => { ell(31, 23, 18, 6.5, "tuvvW"); }, "n");
    ring(31, 23, 10, 3.6, 1, "u");
    for (let x = 14; x <= 48; x += 6) { const y = 24 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 31) / 20, 2))); dot(x, y - 0.5, "f"); }
    // 打つ手
    part(() => {
      seg(63, 6, 52, 9, 4.5, 3.6, "7");
      ell(49, 11, 6, 5, "GHIJ");
    });
    const hit = Math.floor(f / 6) % 4;
    for (let n = 3; n >= 0; n--) {
      const k = (f - n * 2 + 48) % 8;
      const d = k < 2 ? 1 : k === 2 || k === 7 ? 0.5 : 0;
      const bx = 45 + n * 2.6, by = 10 + n * 1.4;
      const tx = 25 + n * 5.5, ty = 14 + d * 7 + n * 0.8;
      part(() => {
        const mx = (bx + tx) / 2, my = (by + ty) / 2 - 4;
        seg(bx, by, mx, my, 2.4, 2, "H");
        seg(mx, my, tx, ty, 2, 1.7, "I");
        dot(tx - 1, ty, "J");
      }, "F");
      if (k < 2) over(() => { ring(tx, 23 + n * 0.3, 4 + k * 2, 2 + k, 1, "o"); });
    }
    part(() => seg(50, 14, 43, 17 + (hit % 2), 2.4, 1.7, "H"), "F");
    // 音符
    const note = (x, y, c) => { over(() => { ell(x, y, 2, 1.6, c); line(x + 2, y, x + 2, y - 6, c); line(x + 2, y - 6, x + 4, y - 4, c); }); };
    note(7, 18 - (f % 24) / 3, "V");
    note(59, 40 - ((f + 12) % 24) / 3, "Q");
    if (beat < 3) over(() => { line(8, 27, 5, 25, "o"); line(10, 33, 6, 34, "o"); });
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
return darbuka_16bit;
},
function(){
const sushi_rice_robot_16bit = (() => {
  // シャリ玉の成形ロボ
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
    const c = f % 16;
    const PX = 45, PY = 55, RX = 16, RY = 5.5;
    // 本体
    part(() => {
      poly([[7, 24], [10, 21], [34, 21], [37, 24], [37, 60], [7, 60]], (x, y) => x < 11 ? "W" : x > 31 ? "D" : y < 25 ? "v" : "E");
      rect(9, 60, 6, 3, "B"); rect(29, 60, 6, 3, "B");
    });
    // 米びつ
    part(() => {
      poly([[10, 6], [32, 6], [30, 20], [12, 20]], "0");
      poly([[12, 11], [18, 9], [25, 12], [31, 10], [30, 20], [12, 20]], (x, y) => (x * 3 + y * 5) % 7 === 0 ? "t" : (x + y * 3) % 5 === 0 ? "W" : "v");
    }, "7");
    line(13, 8, 14, 17, "W"); dot(16, 8, "W");
    part(() => { rect(8, 3, 26, 4, (x, y) => y < 5 ? "8" : "7"); });
    part(() => { rect(11, 20, 20, 3, "C"); });
    // 操作部
    part(() => { rect(11, 28, 20, 10, "6"); });
    for (let n = 0; n < 3; n++) rect(13 + n * 6, 30, 4, 3, Math.floor(f / 8) % 3 === n ? "Z" : "X");
    line(13, 35, 28, 35, "8"); line(13, 35, 13 + (c / 15) * 15, 35, "r");
    part(() => ell(15, 45, 3.4, 3.4, "abcde"));
    part(() => ell(25, 45, 3.4, 3.4, "1345"));
    line(9, 52, 34, 52, "D");
    for (let x = 12; x < 34; x += 4) line(x, 55, x, 57, "C");
    // 取り出し口
    part(() => {
      poly([[35, 30], [51, 30], [53, 36], [53, 39], [39, 39], [35, 38]], (x, y) => y < 33 ? "E" : "D");
      rect(42, 39, 9, 2, "B");
    });
    // 皿
    part(() => {
      ell(PX, PY + 2, RX + 3, RY + 2.5, "CCD");
      ell(PX, PY, RX + 3, RY + 2, "DEW");
    });
    ring(PX, PY, RX - 3, RY - 1, 1, "8");
    for (let n = 0; n < 6; n++) {
      const a = n * Math.PI / 3 + f * Math.PI / 24;
      rect(Math.round(PX + Math.cos(a) * (RX + 0.5)), Math.round(PY + Math.sin(a) * (RY + 0.5)), 2, 1, "7");
    }
    const rice = (x, y, sq) => {
      part(() => {
        ell(x, y, 5.6 + sq, 4 - sq, "tuvvW");
        dot(x - 2, y - 1, "W"); dot(x + 1, y + 1, "t"); dot(x + 3, y - 1, "u"); dot(x - 3, y + 1, "u");
      }, "h");
    };
    // 皿の上のシャリ（奥→手前の順）
    const step = ease(f % 16, 9, 16);
    const balls = [];
    for (let k = 1; k <= 3; k++) {
      const a = -Math.PI / 2 + (k + step) * Math.PI / 2;
      balls.push([PX + Math.cos(a) * 11, PY + Math.sin(a) * 4.5 - 2, 0]);
    }
    if (c >= 7) {
      const ang = -Math.PI / 2 + step * Math.PI / 2;
      balls.push([PX + Math.cos(ang) * 11, PY + Math.sin(ang) * 4.5 - 2, c < 9 ? 1.2 : 0]);
    }
    balls.sort((a, b) => a[1] - b[1]);
    for (const [x, y, sq] of balls) rice(Math.round(x), Math.round(y), sq);
    if (c < 7) {
      const y = 41 + Math.max(0, c - 2) * Math.max(0, c - 2) * 0.36;
      rice(46, Math.min(48, y), c < 3 ? -0.3 : 0);
    }
    // 湯気
    over(() => {
      for (const [x0, off] of [[58, 0], [62, 16], [55, 30]]) {
        const k = (f + off) % 24;
        const y = 46 - k * 0.8;
        for (let n = 0; n < 7; n++) {
          if (k > 18 && n % 2) continue;
          dot(x0 + Math.sin((n + k) / 2) * 1.6, y - n, n < 3 ? "C" : "D");
        }
      }
    });
    if (c >= 7 && c < 11) spark(54, 46, 11 - c, "o", "W");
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
return sushi_rice_robot_16bit;
},
function(){
const light_box_16bit = (() => {
  // 絵を写すトレース台
  const S = 76, N = 48, PX0 = 1, PY0 = 8;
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
    const prog = ease(f, 2, 38);
    const fade = f >= 44 ? (f - 43) / 5 : 0;
    const pulse = f % 24 < 12;
    // 光の縁
    under(() => {
      const glow = [[13, 9], [61, 9], [67, 54], [1, 54]];
      poly([[12, 13], [56, 13], [64, 52], [4, 52]], () => null);
      for (let k = 0; k < 9; k++) {
        const x = 14 + k * 5;
        if ((k + Math.floor(f / 4)) % 2) line(x, glow[0][1], x, glow[0][1] + 2, "0");
      }
      for (let k = 0; k < 6; k++) {
        const t = k / 6 + 0.05;
        if ((k + Math.floor(f / 4)) % 2) {
          line(9 - t * 6, 18 + t * 34, 11 - t * 6, 18 + t * 34, "0");
          line(59 + t * 6, 18 + t * 34, 57 + t * 6, 18 + t * 34, "0");
        }
      }
    });
    // 薄い台
    part(() => {
      poly([[4, 53], [64, 53], [62, 58], [6, 58]], (x) => x < 10 ? "D" : x > 56 ? "A" : "B");
      poly([[13, 14], [55, 14], [64, 53], [4, 53]], "D");
    });
    poly([[15, 16], [53, 16], [60, 50], [8, 50]], (x, y) => pulse ? "0" : (x + y) % 2 ? "0" : "E");
    line(8, 50, 60, 50, "W"); line(15, 16, 8, 50, "W");
    rect(32, 55, 5, 2, "9"); dot(33, 55, "W");
    // 紙
    part(() => {
      poly([[20, 19], [50, 19], [55, 47], [14, 47]], "v");
    }, "9");
    poly([[24, 23], [46, 23], [49, 43], [20, 43]], "W");
    // 下絵（ねこ）
    const path = [
      [26, 37], [25, 31], [26, 23], [31, 27], [36, 26], [40, 27], [45, 23], [45, 31], [44, 37], [40, 42], [30, 42], [26, 37]
    ];
    const details = [
      [[30, 33], [31, 31], [32, 33]], [[38, 33], [39, 31], [40, 33]], [[34, 35], [36, 35], [35, 37], [34, 35]],
      [[35, 37], [33, 39], [31, 38]], [[35, 37], [37, 39], [39, 38]], [[29, 36], [20, 35]], [[41, 36], [50, 35]]
    ];
    const strokes = [path].concat(details);
    let total = 0;
    for (const s of strokes) for (let i = 1; i < s.length; i++) total += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    let done = 0, tip = [26, 37];
    for (const s of strokes) {
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1], b = s[i];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = Math.ceil(len * 2);
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          const x = Math.round(a[0] + (b[0] - a[0]) * t), y = Math.round(a[1] + (b[1] - a[1]) * t);
          const drawn = done + len * t <= prog * total;
          if (drawn) {
            tip = [x, y];
            if (fade < 0.5 || (x + y) % 2) dot(x, y, fade > 0.5 ? "C" : "y");
          } else if ((x + y) % 2) {
            dot(x, y, "9");
          }
        }
        done += len;
      }
    }
    // 鉛筆
    const back = ease(f, 38, 47);
    const px = tip[0] + (26 - tip[0]) * back + Math.sin(back * Math.PI) * 6;
    const py = tip[1] + (37 - tip[1]) * back - Math.sin(back * Math.PI) * 6;
    part(() => {
      seg(px + 4, py - 5, px + 14, py - 18, 2.8, 2.8, (x, y) => ((x - px) * 13 + (y - py) * 10) < 0 ? "p" : "o");
      line(px + 5, py - 5, px + 14, py - 17, "n");
      poly([[px, py], [px + 2, py - 7], [px + 7, py - 3]], "j");
      poly([[px, py], [px + 1, py - 3], [px + 3, py - 2]], "y");
      seg(px + 14, py - 18, px + 15, py - 19.5, 2.8, 2.8, "C");
      seg(px + 16, py - 20.5, px + 16.5, py - 21, 2.6, 2.6, "R");
    });
    if (f >= 36 && f < 44) spark(19, 22, f < 40 ? 3 : 2, "9", "W");
    if (f % 12 < 6) spark(57, 41, 2, "8", "W");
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
return light_box_16bit;
},
function(){
const hydrogen_station_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    // 土台
    B(6, 56, 57, 6, "78909", 1);
    // 丸い貯蔵筒
    part(() => {
      E(50, 20, 10, 8, "12345");
      C(40, 20, 21, 33, "12345");
      E(50, 52, 10, 4, "1233");
      R(40, 26, 21, 3, x => x < 52 ? "I" : "H");
      R(40, 45, 21, 3, x => x < 52 ? "I" : "H");
      E(50, 36, 4.5, 4.5, "GHIJ5");
      D(48, 34, "5"); D(49, 34, "5");
    });
    part(() => { R(47, 8, 7, 4, "9"); R(45, 7, 11, 2, "0"); });
    // 給気機
    part(() => {
      B(8, 17, 23, 40, "GHIIJ", 3);
      B(6, 12, 27, 7, "FGHIJ", 3);
    });
    part(() => B(11, 21, 17, 25, "67778", 2));
    const level = Math.min(4, Math.floor(t * 6));
    const spots = [[19, 42, 3.4], [16, 36, 2.6], [22, 32, 3], [18, 26, 2.8]];
    spots.forEach((s, k) => {
      const on = k < level;
      E(s[0], s[1], s[2], s[2], on ? "HIJJ5" : "7889");
      if (on) D(s[0] - 1, s[1] - 1, "5");
    });
    R(11, 49, 17, 2, "G");
    R(13, 52, 3, 2, level >= 4 ? "D" : "B"); R(18, 52, 3, 2, "o");
    // 太いホース
    const bez = (u) => {
      const v = 1 - u;
      return [v * v * v * 30 + 3 * v * v * u * 43 + 3 * v * u * u * 33 + u * u * u * 40,
        v * v * v * 40 + 3 * v * v * u * 44 + 3 * v * u * u * 66 + u * u * u * 37];
    };
    part(() => {
      const pos = (t * 2) % 1;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40, p = bez(u), bulge = Math.max(0, 1 - Math.abs(u - pos) / 0.14);
        E(p[0], p[1], 2.1 + 1.6 * bulge, 2.1 + 1.6 * bulge, bulge > 0.5 ? "89IJ" : "6789");
      }
    });
    part(() => { B(37, 31, 7, 9, "89009", 2); R(39, 27, 3, 4, "o"); });
    if (level >= 4) { spark(58, 9, 2, "J", "5"); spark(36, 9, 1, "I", "5"); }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return hydrogen_station_16bit;
},
function(){
const ammit_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const breathe = Math.round(Math.sin(ph * 2) * 0.6);
    const snap = f % 24;
    const open = snap < 10 ? ease(snap / 8) : snap < 12 ? 1 : snap < 13 ? 0.3 : 0;
    // 尾
    part(() => { S(12, 52, 7, 46, 3, 2, "8"); S(7, 46, 8, 39, 2, 1.2, "9"); E(8, 37, 2.6, 3.4, "fghi"); });
    // 河馬の尻
    part(() => {
      E(18, 47, 12, 12, "LM890");
      E(14, 55, 4, 5, "L789");
      E(23, 57, 6.5, 4, "L899");
      D(20, 59, "3"); D(23, 60, "3"); D(26, 59, "3");
    });
    // 獅子の胸と前脚
    part(() => {
      E(31, 43, 10, 12, "ghiij");
      S(29, 46, 29, 57, 3.3, 3.3, "h");
      S(37, 45, 38, 57, 3.5, 3.5, "i");
      E(30, 58, 4.5, 3, "hijj"); E(40, 58, 4.8, 3, "hijj");
      D(39, 60, "f"); D(42, 60, "f"); D(29, 60, "f"); D(32, 60, "f");
    });
    part(() => {
      for (let k = 0; k < 13; k++) {
        const a = k / 13 * TAU;
        E(30 + Math.cos(a) * 9, 29 + Math.sin(a) * 10 + breathe, 4.2, 4.2, "Vwwx".replace("x", "X"));
      }
      E(30, 29 + breathe, 9.5, 10.5, "wXYY");
    });
    // 鰐の頭
    part(() => rot(open * 0.42, 33, 30, () => {
      P([[31, 28], [52, 30], [52, 33], [45, 35], [31, 35]], (x, y) => y > 32 ? "E" : "C");
      for (let x = 37; x <= 49; x += 4) { D(x, 28, "5"); D(x, 29, "5"); }
    }, 0, breathe));
    if (open > 0.3) P([[34, 29 + breathe], [48, 30 + breathe], [46, 30 + breathe + open * 6], [34, 31 + breathe]], "a");
    part(() => rot(-open * 0.12, 33, 28, () => {
      E(34, 22, 8.5, 8, "ABCDE");
      P([[35, 19], [51, 22], [55, 24], [55, 29], [34, 30]], (x, y) => y < 23 ? "D" : y < 27 ? "C" : "B");
      E(52, 24, 3.5, 3, "BCDE");
      D(53, 22, "K"); D(52, 22, "K");
      for (let x = 38; x <= 52; x += 4) { D(x, 30, "5"); D(x, 31, "4"); D(x + 1, 30, "5"); }
      for (let x = 41; x <= 47; x += 3) D(x, 24, "A");
      E(34, 16, 3.8, 3.5, "BCDE");
      R(33, 15, 4, 4, "p"); R(35, 15, 1, 4, "K"); D(33, 15, "5");
    }, 0, breathe));
    // 天秤
    const tilt = Math.round(2 * Math.sin(ph));
    part(() => {
      E(55, 59, 7, 2.6, "mnop");
      C(54, 37, 3, 22, "mnopq");
      E(55, 35, 2.4, 2.4, "mnopq");
    });
    part(() => S(48, 39 + tilt, 62, 39 - tilt, 1, 1, "o"));
    for (const side of [[49, tilt, 0], [60, -tilt, 1]]) {
      const x = side[0], y = 39 + side[1];
      L(x, y + 1, x - 3, y + 9, "n"); L(x, y + 1, x + 3, y + 9, "n");
      part(() => P([[x - 4, y + 10], [x + 4, y + 10], [x + 2, y + 13], [x - 2, y + 13]], (a, b) => b < y + 11 ? "p" : "n"));
      if (side[2]) part(() => { S(x - 2, y + 8, x + 2, y + 5, 1.3, 1, "5"); D(x, y + 7, "2"); });
      else part(() => { E(x - 1, y + 7, 1.8, 1.8, "bcde"); E(x + 1.5, y + 7, 1.8, 1.8, "abcd"); P([[x - 3, y + 8], [x + 3, y + 8], [x, y + 10]], "c"); });
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ammit_16bit;
},
function(){
const bellhop_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const bow = ease(Math.sin(ph) * 1.3);
    const roll = Math.round(Math.sin(ph) * 1.5);
    // 真鍮の台車
    part(() => {
      S(38 + roll, 53, 38 + roll, 17, 1.2, 1.2, "o");
      S(59 + roll, 53, 59 + roll, 17, 1.2, 1.2, "n");
      S(38 + roll, 17, 43 + roll, 11, 1.2, 1.2, "o");
      S(43 + roll, 11, 54 + roll, 11, 1.2, 1.2, "p");
      S(54 + roll, 11, 59 + roll, 17, 1.2, 1.2, "n");
      E(48.5 + roll, 10, 2.2, 2.2, "mnopq");
    });
    part(() => { B(40 + roll, 37, 19, 16, "fghij", 2); R(44 + roll, 37, 2, 16, "f"); R(53 + roll, 37, 2, 16, "f"); R(48 + roll, 43, 3, 3, "p"); });
    part(() => { B(42 + roll, 25, 15, 11, "QRSTU", 2); R(47 + roll, 22, 5, 3, "8"); R(42 + roll, 30, 15, 2, "Q"); D(45 + roll, 28, "5"); });
    part(() => B(36 + roll, 52, 27, 5, "mnopq", 1));
    for (const wx of [40, 59]) part(() => { E(wx + roll, 59, 3, 3, "6789"); D(wx + roll, 59, "3"); });
    // 脚
    part(() => {
      S(16, 45, 15, 56, 3, 3, "a");
      S(24, 45, 25, 56, 3, 3, "b");
      E(16, 59, 4.5, 2.6, "6678"); E(27, 59, 4.5, 2.6, "6789");
    });
    // 上体（お辞儀）
    rot(bow * 0.36, 20, 46, () => {
      part(() => {
        B(11, 30, 19, 18, "abcde", 4);
        R(19, 31, 2, 15, "a");
        for (let y = 33; y <= 43; y += 5) { R(23, y, 2, 2, "p"); R(16, y, 2, 2, "o"); }
        R(12, 44, 17, 2, "o");
      });
      part(() => {
        E(21, 21, 10, 10, "rstuv");
        E(14, 20, 5, 8, "fghh");
        E(20, 14, 9, 4, "fghh");
        E(16, 23, 2, 2.6, "stu");
        const blink = bow > 0.8;
        if (blink) { R(23, 21, 3, 1, "K"); R(29, 21, 2, 1, "K"); }
        else { R(23, 20, 2, 3, "K"); R(28, 20, 2, 3, "K"); D(23, 20, "5"); D(28, 20, "5"); }
        D(23, 25, "y"); D(22, 25, "y"); D(30, 25, "y");
        R(26, 26, 3, 1, "a");
      });
      part(() => {
        B(14, 6, 15, 8, "abcde", 2);
        R(14, 11, 15, 2, "o"); R(14, 11, 7, 2, "p");
        E(21, 6, 2, 1.6, "nopq");
      });
    });
    const hx = 37 + roll, hy = 35;
    const sx = 20 + Math.cos(bow * 0.36) * 4 + Math.sin(bow * 0.36) * 11;
    const sy = 46 + Math.sin(bow * 0.36) * 4 - Math.cos(bow * 0.36) * 11;
    part(() => { S(sx, sy, (sx + hx) / 2, hy + 4, 3, 2.6, "c"); S((sx + hx) / 2, hy + 4, hx - 2, hy, 2.6, 2.2, "c"); S(hx - 5, hy + 1.5, hx - 3, hy + 0.5, 2.4, 2.4, "o"); });
    part(() => E(hx, hy, 2.8, 2.8, "2345"));
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bellhop_16bit;
},
function(){
const finger_frame_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const b1 = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    const b2 = Math.round(Math.max(0, Math.sin(ph * 2 - 1.2)) * 2);
    const skin = (edge, light) => (x, y) => {
      const v = edge(x, y);
      return v < light - 1.5 ? "u" : v > light + 2 ? "s" : "t";
    };
    // 腕と袖
    part(() => S(17, 51, 10, 58, 6, 5.5, "t"));
    part(() => { P([[5, 55], [13, 63], [19, 58], [10, 49]], "H"); P([[9, 50], [18, 59], [21, 56], [12, 47]], "4"); L(7, 56, 12, 61, "I"); });
    part(() => S(51, 17, 58, 10, 6, 5.5, "t"));
    part(() => { P([[55, 5], [63, 13], [58, 19], [49, 10]], "c"); P([[50, 9], [59, 18], [56, 21], [47, 12]], "4"); L(56, 7, 61, 12, "e"); });
    // 左手：人差し指が上、親指が右
    part(() => S(17, 47, 17, 19 - b1, 5.2, 3.6, skin((x) => x, 16)));
    part(() => S(20, 52, 42 + b1, 52, 5.4, 3.7, skin((x, y) => y, 52)));
    part(() => P([[11, 42], [22, 40], [27, 46], [27, 53], [21, 58], [12, 55], [9, 48]], skin((x, y) => x * 0.4 + y * 0.6, 35)));
    for (const k of [[23, 41.5], [26, 45.5], [27.5, 50]]) part(() => S(k[0] - 4, k[1] - 1, k[0], k[1], 2.5, 2.7, (x, y) => y < k[1] - 1 ? "v" : "u"));
    R(16, 16 - b1, 3, 4, "v"); D(16, 20 - b1, "z"); D(17, 20 - b1, "z");
    R(39 + b1, 50, 4, 2, "v"); D(38 + b1, 50, "z"); D(38 + b1, 51, "z");
    L(15, 30, 19, 30, "s"); L(33, 50, 33, 54, "s");
    // 右手：人差し指が下、親指が左
    part(() => S(51, 21, 51, 49 + b2, 5.2, 3.6, skin((x) => x, 50)));
    part(() => S(48, 16, 26 - b2, 16, 5.4, 3.7, skin((x, y) => y, 16)));
    part(() => P([[57, 26], [46, 28], [41, 22], [41, 15], [47, 10], [56, 13], [59, 20]], skin((x, y) => x * 0.4 + y * 0.6, 32)));
    for (const k of [[45, 26.5], [42, 22.5], [40.5, 18]]) part(() => S(k[0] + 4, k[1] + 1, k[0], k[1], 2.5, 2.7, (x, y) => y < k[1] - 1 ? "v" : "u"));
    R(50, 49 + b2, 3, 4, "v"); D(51, 48 + b2, "z"); D(52, 48 + b2, "z");
    R(26 - b2, 14, 4, 2, "v"); D(30 - b2, 14, "z"); D(30 - b2, 15, "z");
    L(49, 38, 53, 38, "s"); L(35, 14, 35, 18, "s");
    // 枠の中の光
    const sweep = 40 + ease(t * 1.6) * 56;
    if (t < 0.65) {
      for (let y = 25; y <= 43; y++) {
        for (let x = 25; x <= 43; x++) {
          const d = x + y - sweep;
          if ((d >= 0 && d < 3) || d === -3) G(x, y, d === 1 ? "5" : "J");
        }
      }
    }
    const r = Math.round(Math.max(0, Math.sin(ph * 2 + 0.5)) * 5);
    spark(34, 34, r, "I", "5");
    if (r > 2) { spark(27, 28, 1, "J", "5"); spark(42, 40, 2, "I", "5"); }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return finger_frame_16bit;
},
function(){
const apple_bobbing_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const dip = ease(Math.sin(ph) * 1.2);
    const slide = ease((dip - 0.35) / 0.5);
    const bob = (k) => Math.round(Math.sin(ph * 2 + k) * 1.2);
    // 桶の内側と水
    part(() => {
      E(34, 43, 28, 9, "ghij");
      E(34, 43, 25, 7, "GHHI");
    });
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 17 + bob(k * 2);
      L(x, 46 + (k % 2), x + 5, 46 + (k % 2), "J");
    }
    const apple = (x, y) => part(() => {
      E(x - 2, y, 4.6, 5, "abcde"); E(x + 2, y, 4.6, 5, "abcde");
      L(x, y - 5, x + 1, y - 8, "f");
      E(x + 4, y - 7, 2.6, 1.6, "BCD");
      D(x - 4, y - 2, "5"); D(x - 3, y - 3, "z");
    });
    apple(16, 42 + bob(1));
    apple(52, 41 + bob(3));
    apple(32 + Math.round(slide * 11), 45 + bob(0) - Math.round(Math.sin(slide * Math.PI) * 2));
    // 顔
    const fy = Math.round(dip * 14);
    part(() => {
      E(29, 16 + fy, 12, 11, "rstuv");
      E(29, 9 + fy, 12.5, 6.5, "fghij");
      E(19, 14 + fy, 4, 7, "fghi"); E(39, 13 + fy, 3.5, 6, "fghi");
      E(18, 19 + fy, 2, 2.5, "stu");
      if (slide > 0.5) { R(23, 16 + fy, 3, 4, "K"); R(33, 16 + fy, 3, 4, "K"); D(23, 16 + fy, "5"); D(33, 16 + fy, "5"); }
      else { L(22, 18 + fy, 24, 16 + fy, "K"); L(24, 16 + fy, 26, 18 + fy, "K"); L(32, 18 + fy, 34, 16 + fy, "K"); L(34, 16 + fy, 36, 18 + fy, "K"); }
      R(21, 20 + fy, 3, 2, "y"); R(36, 20 + fy, 3, 2, "y");
      E(29.5, 23 + fy, 3, 2.4, "a");
      D(29, 24 + fy, "y"); D(30, 24 + fy, "y");
    });
    // 桶の胴（手前）
    part(() => {
      P([[6, 44], [10, 61], [58, 61], [62, 44], [58, 47], [48, 50], [34, 52], [20, 50], [10, 47]], (x, y) => {
        const u = Math.round(x - 6) % 8;
        if (u === 0) return "g";
        return x < 16 ? "h" : x < 34 ? (u < 4 ? "j" : "i") : x < 50 ? "i" : "h";
      });
      for (const y of [52, 58]) for (let x = 8; x <= 60; x++) {
        const c = y + Math.round(2 * (1 - Math.pow((x - 34) / 28, 2)));
        if (x > 9 && x < 59) { D(x, c, x < 34 ? "0" : "9"); D(x, c + 1, "7"); }
      }
    });
    // 水はね
    if (slide > 0.05 && dip > 0.35) {
      const s = slide;
      for (const d of [[22, -1, 14], [26, -0.3, 10], [44, 0.6, 12], [48, 1, 9], [18, -1.3, 8]]) {
        const x = d[0] + d[1] * s * 6, y = 40 - Math.sin(s * 2.4) * d[2];
        part(() => { E(x, y, 1.5, 2, "IJ5"); });
      }
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return apple_bobbing_16bit;
}
]);
