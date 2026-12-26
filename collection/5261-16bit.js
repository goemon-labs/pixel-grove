window.pixelBatch("5261-16bit",[
function(){
const croquet_set_16bit = (() => {
  const S = 76, PX = 6, PY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 芝
    part(() => {
      poly([[5, 49], [10, 45], [59, 45], [63, 49], [63, 58], [58, 62], [9, 62], [5, 58]], (x, y) => {
        if (y > 58) return WOOD[1];
        if (y > 57) return GREEN[0];
        return Math.floor((x + y * 0.6) / 7) % 2 ? GREEN[2] : "#4cbc4a";
      });
    });
    for (let i = 0; i < 16; i++) {
      const x = 8 + (i * 19) % 52, y = 47 + (i * 7) % 9;
      dot(x, y, GREEN[4]); dot(x, y + 1, GREEN[1]); dot(x + 1, y + 1, GREEN[3]);
    }
    // 木槌の角度
    let a;
    if (f < 10) a = 0.25 * Math.sin(f / 10 * Math.PI / 2);
    else if (f < 13) a = 0.25 - (f - 9) / 3 * 0.45;
    else if (f < 24) a = -0.2;
    else if (f < 36) a = -0.2 * (36 - f) / 12;
    else a = 0;
    // 球の位置
    let b1 = 27, b2 = 54;
    if (f >= 12 && f < 28) b1 = 27 + (f - 12) / 16 * 14;
    else if (f >= 28 && f < 40) { b1 = 41; b2 = 54 + Math.sin((f - 28) / 12 * Math.PI / 2) * 4; }
    else if (f >= 40) { const u = (f - 40) / 8; b1 = 41 - 14 * u; b2 = 58 - 4 * u; }
    // 小門（丸いアーチ。奥の脚を先に描く）
    const WIRE = ["#8a8ea8", "#dce4f2", WHITE];
    part(() => {
      seg(33, 48, 33, 35, 1.2, 1.2, "#b9c0d4");
      seg(33, 35, 36, 30, 1.2, 1.2, "#dce4f2");
      seg(36, 30, 41, 29, 1.2, 1.2, "#dce4f2");
    });
    const ball = (x, ramp, dist) => {
      part(() => { ell(x, 50, 5, 5, ramp); });
      const r = dist / 4;
      dot(x + Math.cos(r - 1) * 2.5, 50 + Math.sin(r - 1) * 2.5, WHITE);
      dot(x - Math.cos(r) * 3, 50 - Math.sin(r) * 3, ramp[0]);
    };
    ball(b1, RED, b1 - 27);
    ball(b2, ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"], b2 - 54);
    // 小門（手前）
    part(() => {
      seg(41, 29, 46, 32, 1.3, 1.3, WIRE[1]);
      seg(46, 32, 48, 38, 1.3, 1.3, WIRE[1]);
      seg(48, 38, 48, 57, 1.3, 1.3, WIRE[1]);
    });
    line(47, 37, 47, 56, WHITE);
    // 木槌
    xf(a, 13, 9);
    part(() => { seg(13, 9, 13, 46, 1.6, 1.6, WOOD); });
    part(() => { seg(13, 9, 13, 16, 2.3, 2.3, ["#16182e", "#2c3050", "#444a78", "#7078a8"]); });
    part(() => { box(7, 44, 14, 9, [WOOD[1], WOOD[3], WOOD[4], "#ffd08a"], 2); });
    rect(9, 44, 2, 9, RED[2]); rect(17, 44, 2, 9, RED[2]);
    noxf();
    if (f >= 12 && f < 16) sparkle(21, 45, 3, GOLD[2]);
    if (f >= 28 && f < 32) sparkle(47, 43, 3, GOLD[2]);
    if (f >= 14 && f < 28) for (let i = 0; i < 6; i++) glint(b1 - 7 - i, 52, i < 3 ? WHITE : GREEN[4]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return croquet_set_16bit;
},
function(){
const artistic_swim_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph * 2 + 1.6);
    const sink = Math.round(4 - 4 * Math.cos(ph));
    const twist = Math.cos(ph * 2);
    const SK = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8", "#ffe8cc"];
    const swimmer = (cx, hipY, size, o) => {
      const spread = 0.5 + o * 7 * size * (0.55 + 0.45 * Math.abs(twist));
      for (const s of [-1, 1]) {
        const kx = cx + s * (2 + spread * 0.5), ky = hipY - 17 * size + o * 4 * size;
        const fx = cx + s * (1.8 + spread), fy = hipY - 34 * size + o * 11 * size;
        part(() => {
          seg(cx + s * 2, hipY, kx, ky, 4.4 * size, 2.8 * size, SK);
          seg(kx, ky, fx, fy, 3 * size, 1.6 * size, SK);
          seg(fx, fy, fx + s * o * 3, fy - 6 * size + o * 2, 1.7 * size, 0.8, SK);
        });
      }
      part(() => { ell(cx, hipY + 2, 7 * size, 6 * size, ["#6a1858", "#a82478", "#e04498", "#ff86c0"]); });
      dot(cx - 2, hipY - 1, WHITE); dot(cx + 1, hipY, GOLD[3]); dot(cx - 1, hipY + 2, GOLD[2]);
    };
    swimmer(22, 47 + sink, 1, open);
    swimmer(46, 47 + sink, 1, open);
    // 水面
    part(() => {
      poly([[5, 50], [11, 47], [22, 48], [34, 47], [46, 48], [57, 47], [63, 50], [61, 57], [52, 62], [16, 62], [7, 57]], (x, y) => {
        const w = y + Math.sin(x * 0.4 + ph * 3) * 1.4;
        return w < 49.5 ? BLUE[4] : w < 53 ? BLUE[3] : w < 58 ? BLUE[2] : BLUE[1];
      });
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const rx = 9 + t * 18, ry = 2 + t * 6;
      for (let i = 0; i < 100; i++) {
        const a = i * TAU / 100;
        if (i % 20 < 6) continue;
        const x = 34 + Math.cos(a) * (rx + 2), y = 53 + Math.sin(a) * ry;
        dot(x, y, t < 0.55 ? "#e4f6ff" : BLUE[4]);
      }
    }
    for (let k = 0; k < 8; k++) {
      const t = ((f * 2 + k * 6) % 24) / 24;
      const s = k % 2 ? 1 : -1;
      glint(34 + s * (8 + t * (8 + k)), 47 - Math.sin(t * Math.PI) * (6 + k % 3 * 3), k % 3 ? "#b4e0ff" : WHITE);
    }
    if (open > 0.9) { sparkle(9, 18, 2, GOLD[2]); sparkle(59, 18, 2, GOLD[2]); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return artistic_swim_16bit;
},
function(){
const garnet_crystals_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const GA = ["#3c0616", "#6e0a22", "#a0102e", "#cc2440", "#ff5c6c", "#ffb4b8"];
    const RK = ["#33304a", "#4e4c66", "#6c6c86", "#9094a8", "#b8bccc"];
    // 母岩
    part(() => {
      poly([[5, 50], [11, 37], [22, 33], [34, 38], [48, 31], [58, 38], [63, 50], [57, 60], [42, 62], [18, 61], [8, 58]], RK[2]);
      poly([[5, 50], [11, 37], [22, 33], [20, 46]], RK[4]);
      poly([[22, 33], [34, 38], [20, 46]], RK[3]);
      poly([[48, 31], [58, 38], [46, 45], [34, 38]], RK[3]);
      poly([[58, 38], [63, 50], [57, 60], [50, 50]], RK[1]);
      poly([[8, 58], [20, 52], [42, 55], [57, 60], [42, 62], [18, 61]], RK[1]);
    });
    for (let i = 0; i < 40; i++) {
      const x = 9 + (i * 23) % 50, y = 40 + (i * 13) % 20;
      dot(x, y, i % 3 ? RK[1] : RK[4]);
    }
    // 十二面体ふうの結晶
    const gems = [[20, 30, 10], [45, 23, 13], [33, 45, 11], [52, 46, 7], [13, 47, 6]];
    const order = [1, 0, 2, 3, 4];
    const now = Math.floor(f / 9.6);
    gems.forEach(([cx, cy, r], i) => {
      const on = order[now] === i;
      const out = [], inn = [];
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 - Math.PI / 2 + (i % 2 ? 0.18 : -0.12);
        out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05]);
        inn.push([cx + Math.cos(a + 0.35) * r * 0.55, cy + Math.sin(a + 0.35) * r * 0.55]);
      }
      const tone = [3, 2, 1, 1, 2, 4];
      part(() => {
        poly(out, GA[2]);
        for (let k = 0; k < 6; k++) {
          const n = (k + 1) % 6;
          let c = tone[k];
          if (on && (Math.floor(f / 2) % 6 === k)) c = Math.min(5, c + 2);
          poly([out[k], out[n], inn[n], inn[k]], GA[c]);
        }
        poly(inn, GA[on ? 4 : 3]);
      });
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        line(inn[k][0], inn[k][1], inn[n][0], inn[n][1], k > 3 || k === 0 ? GA[4] : GA[1]);
      }
      dot(cx - r * 0.3, cy - r * 0.25, GA[5]); dot(cx - r * 0.3 + 1, cy - r * 0.25, GA[5]); dot(cx - r * 0.3, cy - r * 0.25 + 1, WHITE);
      if (on) {
        const u = f - Math.ceil(now * 9.6);
        sparkle(cx - r * 0.3, cy - r * 0.4, u < 2 ? 2 : u < 6 ? 4 : 1, "#ffb4b8");
      }
    });
    // 走る小さな星
    const t = (f % 24) / 24;
    sparkle(6 + t * 54, 16 - Math.sin(t * Math.PI) * 9, 1, "#ff8a98");
    for (let k = 1; k < 5; k++) glint(6 + (t - k * 0.035) * 54, 16 - Math.sin((t - k * 0.035) * Math.PI) * 9, k < 3 ? "#ff5c6c" : "#a0102e");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return garnet_crystals_16bit;
},
function(){
const velvet_bolt_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const VL = ["#2e0828", "#52103e", "#7c1850", "#a82462", "#d44a80", "#f48cb0"];
    const sheen = (f / N) * 76 - 14;
    const lit = (base, s) => {
      const d = Math.abs(s - sheen);
      return VL[Math.max(0, Math.min(5, base + (d < 3 ? 2 : d < 7 ? 1 : 0)))];
    };
    // 垂れた布
    part(() => {
      poly([[9, 27], [40, 40], [42, 55], [46, 60], [37, 58], [30, 62], [23, 58], [15, 61], [8, 56], [10, 42]], (x, y) => {
        const w = Math.sin((x - (y - 30) * 0.12) * 0.62);
        const base = w > 0.55 ? 3 : w > -0.2 ? 2 : w > -0.7 ? 1 : 0;
        return lit(base, x + (y - 40) * 0.3);
      });
    });
    for (let x = 9; x < 46; x++) {
      let y = 62;
      while (y > 40 && !at(x, y)) y--;
      if (y > 50) dot(x, y, x % 2 ? VL[4] : VL[5]);
    }
    // 反（斜めの筒）
    const ax = 14, ay = 20, bx = 50, by = 34, R = 13;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const corner = (t, v) => [ax + ux * t - uy * v, ay + uy * t + ux * v];
    part(() => {
      poly([corner(0, -R), corner(L, -R), corner(L, R), corner(0, R)], (x, y) => {
        const t = (x - ax) * ux + (y - ay) * uy, v = (-(x - ax) * uy + (y - ay) * ux) / R;
        const base = v < -0.82 ? 3 : v < -0.45 ? 4 : v < 0.1 ? 3 : v < 0.55 ? 2 : v < 0.8 ? 1 : 0;
        return lit(base, t * 1.3 + v * 4);
      });
      ell(ax, ay, 6, R - 0.6, VL[2]);
    });
    // 毛足のつぶ
    for (let i = 0; i < 70; i++) {
      const q = corner((i * 29) % 37, ((i * 17) % 23) - 11);
      const X = Math.round(q[0]), Y = Math.round(q[1]);
      if (at(X, Y) === VL[3]) dot(X, Y, VL[4]);
      else if (at(X, Y) === VL[2]) dot(X, Y, VL[1]);
    }
    // 端の断面（巻きと芯）
    const ang = Math.atan2(uy, ux);
    xf(ang, bx, by);
    part(() => {
      ell(bx, by, 7, R, VL[3]);
      ell(bx, by, 5.6, R - 2, VL[1]);
      ell(bx, by, 4.6, R - 4, VL[3]);
      ell(bx, by, 3.6, R - 6, VL[1]);
      ell(bx, by, 2.8, 4.8, CREAM[1]);
      ell(bx, by, 1.6, 2.8, WOOD[0]);
    });
    noxf();
    part(() => {
      poly([[9, 27], [16, 30], [17, 45], [13, 52], [9, 46]], (x, y) => lit(x < 12 ? 4 : x < 14 ? 3 : 1, x + (y - 40) * 0.3));
    });
    const q = corner(Math.max(2, Math.min(L - 3, sheen / 1.3 + 4)), -8);
    if (sheen > 0 && sheen < 46) sparkle(q[0], q[1], f % 6 < 3 ? 3 : 2, "#f48cb0");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return velvet_bolt_16bit;
},
function(){
const plastic_pellets_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const COL = [["#a3162a", "#ec3d3c", "#ff9a8a"], ["#2a50a8", "#4a94ee", "#b4e0ff"], ["#23753a", "#4cbc4a", "#c4f07a"],
      ["#cf8d1e", "#ffcb3d", "#fff6b0"], ["#661a90", "#a45cd8", "#e0b4ff"], ["#a9b4cc", "#f4f8ff", WHITE]];
    const grow = Math.round(2 + 2 * Math.sin(ph));
    const peak = 40 - grow;
    const pellet = (x, y, k) => {
      const c = COL[k % COL.length];
      rect(x, y, 3, 2, c[1]);
      dot(x, y, c[2]);
      dot(x + 2, y + 1, c[0]);
    };
    // 漏斗
    part(() => {
      poly([[11, 8], [57, 8], [41, 23], [41, 29], [27, 29], [27, 23]], (x, y) => {
        if (x < 22) return GRAY[4];
        if (x < 31) return GRAY[3];
        if (x > 45) return GRAY[1];
        return GRAY[2];
      });
      ell(34, 8, 23, 4, GRAY[3]);
      ell(34, 8, 20, 2.6, GRAY[0]);
    });
    // 投入口の中の粒
    for (let i = 0; i < 22; i++) {
      const x = 17 + (i * 11) % 32, y = 7 + (i * 3) % 3;
      pellet(x, y - ((i + Math.floor(f / 4)) % 5 === 0 ? 1 : 0), i * 5 + 1);
    }
    rect(27, 25, 15, 2, GRAY[1]); rect(27, 24, 15, 1, GRAY[4]);
    for (const x of [23, 44]) { dot(x, 15, GRAY[0]); dot(x, 14, WHITE); }
    // 山
    part(() => {
      poly([[5, 62], [8, 57], [20, 50], [29, peak + 1], [34, peak - 1], [40, peak + 2], [49, 51], [60, 57], [63, 62]], "#7c4a70");
    });
    for (let row = 0; row < 14; row++) {
      const y = 60 - row * 2;
      for (let col = 0; col < 20; col++) {
        const x = 5 + col * 3 + (row % 2);
        if (y >= 0 && at(x, y) && at(x + 1, y) && at(x + 2, y)) {
          pellet(x, y, (row * 7 + col * 5 + ((row * col) % 3)));
        }
      }
    }
    // 落ちる粒
    for (let i = 0; i < 16; i++) {
      const t = ((f * 3 + i * 9) % 48) / 48;
      const y = 29 + t * t * (peak - 28);
      const x = 32 + ((i * 7) % 9) - 4 + ((i % 3) - 1) * t * 3;
      if (y < peak) part(() => { pellet(Math.round(x), Math.round(y), i); });
    }
    // 跳ねる粒と光
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      glint(35 + s * (5 + t * 14), peak - Math.sin(t * Math.PI) * 6 + t * 8, COL[i][1]);
    }
    const spots = [[18, 53], [46, 50], [32, 45], [55, 57]];
    const sp = spots[Math.floor(f / 12) % 4];
    if (f % 12 < 6) sparkle(sp[0], sp[1], f % 12 === 3 ? 3 : 2, GOLD[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plastic_pellets_16bit;
},
function(){
const body_pillow_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 30) % 48;
    const squeeze = t < 20 ? 0 : t < 28 ? (t - 20) / 8 : t < 36 ? 1 : t < 42 ? 1 - (t - 36) / 6 * 1.2 : -0.2 * (48 - t) / 6;
    const puff = Math.max(0, squeeze);
    const FUR = ["#4c4a66", "#6e6e8c", "#9498b0", "#bcc2d4", "#e0e4f0"];
    const A = [21, 23], B = [50, 48];
    // しっぽ
    const wag = Math.sin(f * TAU / N * 2) * 2;
    part(() => {
      seg(51, 50, 58, 45, 4, 3.4, FUR);
      seg(58, 45, 58 + wag, 34, 3.4, 3, FUR);
    });
    // 長い胴
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const d = (u - 0.55) / 0.17;
        const r = 11.5 - squeeze * 5 * Math.exp(-d * d) + puff * 1.2 * (Math.exp(-(u - 0.2) * (u - 0.2) / 0.02) + Math.exp(-(u - 0.92) * (u - 0.92) / 0.02));
        const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u;
        ell(x, y, r, r, FUR[2]);
      }
    }, { "#9498b0": ["#bcc2d4", "#6e6e8c"] });
    // おなかと縞
    seg(27, 36, 34, 43, 3, 3.4, FUR[4], [FUR[2], FUR[3], FUR[1]]);
    seg(34, 43, 45, 51, 3.4, 3, FUR[4], [FUR[2], FUR[3], FUR[1]]);
    for (let k = 0; k < 4; k++) {
      const x = 33 + k * 5, y = 29 + k * 4.3;
      const s = k === 2 ? squeeze * 2.5 : 0;
      seg(x + 7 - s, y - 4 + s, x + 2, y + 1, 1.3, 1, FUR[1], [FUR[2], FUR[3]]);
    }
    if (puff > 0.3) {
      line(33, 40, 37, 36, FUR[1]);
      line(38, 46, 43, 40, FUR[1]);
    }
    // 足
    part(() => { ell(22, 43, 4.5, 4, FUR); ell(42, 56, 5, 4, FUR); });
    for (const [x, y] of [[21, 44], [23, 45], [41, 57], [43, 58]]) dot(x, y, FUR[0]);
    // 頭
    part(() => {
      poly([[7, 16], [8, 4], [18, 10]], FUR[2]);
      poly([[24, 9], [35, 6], [34, 19]], FUR[2]);
      ell(21, 21, 15.5, 13.5, FUR);
    });
    poly([[10, 12], [10, 7], [15, 10]], "#ff9cb4");
    poly([[27, 10], [32, 9], [32, 15]], "#ff9cb4");
    ell(21, 27, 7.5, 5.5, FUR[4]);
    for (let k = -1; k <= 1; k++) seg(21 + k * 4, 9, 21 + k * 3.4, 13 - (k ? 1 : 0), 1, 0.7, FUR[0]);
    for (const x of [13, 28]) {
      if (puff > 0.5) { line(x - 2, 19, x + 1, 21, K); line(x + 1, 21, x - 2, 23, K); }
      else { line(x - 3, 21, x - 1, 23, K); line(x - 1, 23, x + 1, 23, K); line(x + 1, 23, x + 3, 21, K); }
    }
    rect(20, 24, 3, 2, "#e0587c"); dot(21, 26, "#e0587c");
    line(21, 27, 19, 29, K); line(19, 29, 17, 28, K); line(21, 27, 23, 29, K); line(23, 29, 25, 28, K);
    ell(11, 27, 2.6, 1.6, "#ff9cb4"); ell(31, 27, 2.6, 1.6, "#ff9cb4");
    for (const s of [-1, 1]) {
      line(21 + s * 12, 25, 21 + s * 17, 24, WHITE);
      line(21 + s * 12, 28, 21 + s * 17, 30, WHITE);
    }
    // ハート
    if (puff > 0.5) {
      const up = (t - 28) * 0.4;
      for (const [hx, hy] of [[47, 17 - up], [56, 26 - up * 0.6]]) {
        for (const [a, b] of [[-2, -1], [-1, -2], [1, -2], [2, -1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
          glint(hx + a, hy + b, a === -1 && b === -1 ? WHITE : "#ff5c8a");
        }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return body_pillow_16bit;
},
function(){
const toothpick_holder_16bit = (() => {
  const S = 72, PX = 6, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let bow = 0, lift = 0;
    const smooth = u => u * u * (3 - 2 * u);
    const t = (f + 28) % 48;
    if (t < 8) bow = 0;
    else if (t < 16) bow = smooth((t - 8) / 8);
    else if (t < 24) { bow = 1 - smooth((t - 16) / 8); lift = 1; }
    else if (t < 36) { lift = 1; bow = -0.25; }
    else if (t < 44) { bow = smooth((t - 36) / 8) * 1.25 - 0.25; lift = 1; }
    else { bow = 1 - smooth((t - 44) / 4); }
    const PICK = ["#c8964c", "#ffe4a8"];
    // 筒の中の楊枝
    part(() => { ell(46, 37, 12, 3.6, WOOD[0]); });
    const picks = [[39, 24, 42, 38], [44, 19, 45, 38], [50, 22, 48, 38], [56, 27, 52, 38], [47, 26, 50, 38]];
    picks.forEach((p, i) => {
      if (i === 0 && lift) return;
      part(() => { seg(p[0], p[1], p[2], p[3], 0.9, 1.1, PICK[1]); });
      line(p[0] + 1, p[1] + 2, p[2] + 1, p[3], PICK[0]);
    });
    // 木の筒
    part(() => {
      const body = x => x < 38 ? WOOD[3] : x < 41 ? WOOD[4] : x < 50 ? WOOD[3] : x < 55 ? WOOD[2] : WOOD[1];
      poly([[33.5, 38], [39, 40.5], [46, 41], [53, 40.5], [58.5, 38], [57, 59], [52, 62], [40, 62], [35, 59]], body);
    });
    for (let x = 34; x <= 58; x++) {
      const d = (x - 46) / 12.5, y = Math.round(38 + 3 * Math.sqrt(Math.max(0, 1 - d * d)));
      dot(x, y, WOOD[4]);
      dot(x, y + 5, WOOD[0]); dot(x, y + 6, GOLD[2]); dot(x, y + 7, WOOD[0]);
      if (y + 17 < 61) { dot(x, y + 17, WOOD[0]); }
    }
    for (let k = 0; k < 3; k++) {
      const x = 39 + k * 7;
      dot(x, 52, GOLD[3]); dot(x - 1, 53, GOLD[2]); dot(x + 1, 53, GOLD[2]); dot(x, 54, GOLD[1]); dot(x, 53, WOOD[0]);
    }
    // 止まり台
    part(() => { box(4, 50, 30, 6, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]], 2); box(9, 56, 5, 6, [WOOD[0], WOOD[1], WOOD[2], WOOD[3]], 0); });
    // 鳥
    const BD = ["#1c5a78", "#2a86a8", "#3cb4c8", "#70dcdc", "#c0f8f0"];
    seg(19, 43, 18, 49, 1, 1, GOLD[1]); seg(25, 43, 26, 49, 1, 1, GOLD[1]);
    rect(15, 49, 6, 1, GOLD[2]); rect(24, 49, 6, 1, GOLD[2]);
    xf(bow * 0.75, 22, 44);
    part(() => { poly([[13, 34], [3, 24], [5, 35], [13, 43]], BD[1]); line(5, 27, 13, 37, BD[3]); });
    part(() => {
      ell(21, 36, 11, 10, BD);
      ell(27, 25, 9, 8.5, BD);
    });
    ell(26, 38, 6, 7, CREAM[3], [BD[0], BD[1], BD[2], BD[3], BD[4]]);
    part(() => { ell(17, 36, 7, 5, BD); });
    line(13, 37, 21, 39, BD[0]); line(14, 34, 21, 36, BD[4]);
    ell(30, 23, 2.3, 2.7, K); dot(29, 22, WHITE); dot(30, 22, WHITE);
    ell(28, 29, 2.3, 1.5, "#ff9a8a");
    line(25, 17, 22, 13, BD[2]); line(27, 17, 27, 13, BD[3]);
    part(() => { poly([[35, 23], [43, 27], [35, 30]], GOLD[2]); });
    line(36, 27, 41, 27, GOLD[0]);
    if (lift) {
      part(() => { seg(36, 33, 46, 20, 0.9, 1.1, PICK[1]); });
    }
    noxf();
    if (t >= 26 && t < 36) sparkle(56, 12, t % 4 < 2 ? 3 : 2, GOLD[2]);
    if (t >= 28 && t < 34) sparkle(8, 14, 2, BLUE[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toothpick_holder_16bit;
},
function(){
const rewind_clock_fx_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cx = 34, cy = 34;
    part(() => {
      ell(cx, cy, 24, 24, GOLD);
    });
    part(() => {
      ell(cx, cy, 20, 20, "#cdeeff");
      ell(cx - 1, cy - 1, 17, 17, "#e4f8ff");
    });
    // 回る内側の渦
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 26; i++) {
        const a = k * TAU / 3 - ph * 2 + i * 0.075;
        const r = 5 + i * 0.5;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i < 9 ? "#b4e0ff" : "#8fcaf6");
      }
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12;
      const big = k % 3 === 0;
      seg(cx + Math.cos(a) * (big ? 14.5 : 16.5), cy + Math.sin(a) * (big ? 14.5 : 16.5), cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, big ? 1.1 : 0.6, big ? 1.1 : 0.6, BLUE[1]);
    }
    // 逆回転する針
    const hand = (a, len, w, col) => {
      part(() => {
        seg(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, w, 0.7, col);
      });
    };
    for (let k = 3; k >= 1; k--) {
      const a = -Math.PI / 2 - ph * 4 + k * 0.22;
      line(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, k === 1 ? BLUE[2] : BLUE[3]);
    }
    hand(-Math.PI / 2 - ph * 4, 16, 1.6, BLUE[0]);
    hand(Math.PI - 0.5 - ph, 11, 2.2, "#3a2468");
    part(() => { ell(cx, cy, 3, 3, GOLD); });
    dot(cx - 1, cy - 1, WHITE);
    // 上の竜頭
    part(() => { box(31, 5, 7, 5, [GOLD[0], GOLD[1], GOLD[2], GOLD[3]], 1); });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.39;
      dot(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, GOLD[3]);
    }
    // 吸い込まれる残像の輪
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const r = 31 - t * 6;
      const col = t < 0.35 ? BLUE[1] : t < 0.7 ? BLUE[2] : BLUE[3];
      for (let i = 0; i < 150; i++) {
        const a = i * TAU / 150 - ph + k;
        if (i % 50 < 22) continue;
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
        if (i % 50 > 40) glint(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), col);
      }
    }
    // 昇る砂粒
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 11) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      const x = cx + s * (19 + (i * 5) % 12) + Math.sin(t * TAU + i) * 1.5;
      const y = 63 - t * 56 - (i % 4);
      glint(x, y, i % 3 ? GOLD[2] : GOLD[1]);
      glint(x, y + 1, GOLD[0]);
      if (i % 4 === 0) glint(x + 1, y, GOLD[3]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rewind_clock_fx_16bit;
},
function(){
const ofuda_storm_16bit = (() => {
  const S = 76, PX = 4, PY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cx = 34, cy = 34;
    const lerp = (a, b, u) => a + (b - a) * u;
    let aim = 0, red = 0, rad = 21;
    if (f >= 24 && f < 30) aim = (f - 24) / 6;
    else if (f >= 30 && f < 36) { aim = 1; red = 1; rad = 21 - (f - 29) * 0.7; }
    else if (f >= 36 && f < 40) { aim = 1; red = 1; rad = 17 + (f - 35) * 1.6; }
    else if (f >= 40) { const u = (48 - f) / 8; aim = u; rad = 21 + 2.4 * u; }
    // 渦の筋
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 30; i++) {
        const a = k * TAU / 4 + ph * 2 + i * 0.07;
        const r = 5 + i * 0.34;
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, red ? (i < 15 ? "#ffcb3d" : "#ff5a48") : (i < 15 ? "#e0b4ff" : "#9c6cd0"));
      }
    }
    const n = 7;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n + ph;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      const swirl = a + 0.5 + 0.3 * Math.sin(ph * 3 + k * 2);
      const inward = a + Math.PI / 2;
      let d = inward - swirl;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      xf(swirl + d * aim, x, y);
      const X = Math.round(x), Y = Math.round(y);
      part(() => {
        poly([[X - 4, Y - 8], [X + 4, Y - 8], [X + 4, Y + 8], [X - 4, Y + 8]], red ? "#fff0d4" : "#fffdf4");
        rect(X + 3, Y - 8, 2, 17, red ? "#ffb4a0" : "#dcd4c4");
      });
      const ink = red ? "#ff2a1e" : "#c8242c";
      rect(X - 2, Y - 6, 5, 1, ink);
      rect(X, Y - 6, 1, 12, ink);
      line(X - 2, Y - 3, X + 2, Y - 3, ink);
      line(X - 2, Y - 3, X - 2, Y - 1, ink);
      line(X + 2, Y - 1, X - 2, Y + 2, ink);
      line(X - 2, Y + 4, X + 2, Y + 4, ink);
      dot(X - 2, Y + 6, ink); dot(X + 2, Y + 6, ink);
      noxf();
    }
    if (red) {
      part(() => {
        const r = 3 + (f - 30) * 0.35;
        ell(cx, cy, r, r, "#ff3a28");
        ell(cx, cy, r * 0.65, r * 0.65, "#ffcb3d");
        ell(cx, cy, r * 0.3, r * 0.3, WHITE);
      });
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + ph + TAU / 14;
        for (let r = 9; r < 17; r++) glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r % 2 ? "#ff5a48" : "#ffcb3d");
      }
    } else {
      part(() => { ell(cx, cy, 3, 3, ["#661a90", "#a45cd8", "#e0b4ff", WHITE]); });
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - ph * 2;
      if ((f + i * 3) % 12 < 6) glint(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, red ? "#ff5a48" : "#ffcb3d");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ofuda_storm_16bit;
},
function(){
const car_carrier_16bit = (() => {
  const S = 74, PX = 3, PY = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const spin = f * TAU / 12;
    const STEEL = ["#4a4864", "#74788e", "#a8aec2", "#e0e4f0"];
    const car = (x, y, c) => {
      part(() => {
        poly([[x + 4, y], [x + 13, y], [x + 16, y + 4], [x + 18, y + 5], [x + 18, y + 9], [x, y + 9], [x, y + 5], [x + 2, y + 4]], (px, py) => py < y + 1.5 ? c[3] : py > y + 7.5 ? c[0] : py < y + 5 ? c[2] : c[1]);
      });
      rect(x + 4, y + 2, 4, 3, "#b4e0ff"); rect(x + 10, y + 2, 4, 3, "#63aef5");
      dot(x + 4, y + 2, WHITE); dot(x + 10, y + 2, WHITE);
      dot(x + 17, y + 6, GOLD[3]); dot(x, y + 6, RED[3]);
      part(() => { ell(x + 4, y + 9, 2.4, 2.4, "#2c2840"); ell(x + 14, y + 9, 2.4, 2.4, "#2c2840"); });
      dot(x + 4, y + 9, GRAY[3]); dot(x + 14, y + 9, GRAY[3]);
    };
    const j = k => Math.floor((f + k * 5) / 4) % 2 ? -1 : 0;
    // 支柱
    part(() => {
      for (const x of [5, 25, 45]) seg(x, 26, x, 47, 1.1, 1.1, STEEL);
      seg(25, 30, 35, 46, 0.7, 0.7, STEEL);
    });
    car(6, 36 + j(0), ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    car(26, 36 + j(1), ["#174a2c", "#23753a", "#3aa845", "#c4f07a"]);
    part(() => { box(3, 29, 44, 3, [STEEL[0], STEEL[2], STEEL[2], STEEL[3]], 0); });
    car(5, 17 + j(2), ["#6e0f1e", "#a3162a", "#ec3d3c", "#ff9a8a"]);
    car(26, 17 + j(3), ["#661a90", "#8a3cc0", "#a45cd8", "#e0b4ff"]);
    // 下の荷台
    part(() => { box(3, 47, 46, 5, [STEEL[0], STEEL[1], STEEL[2], STEEL[3]], 1); });
    for (let x = 6; x < 46; x += 5) rect(x, 49, 2, 1, STEEL[0]);
    // 運転席
    part(() => {
      poly([[48, 26], [58, 26], [63, 36], [63, 53], [47, 53], [47, 27]], (x, y) => y < 28 ? BLUE[4] : y > 49 ? BLUE[1] : x > 59 ? BLUE[2] : BLUE[3]);
    });
    part(() => { poly([[50, 30], [57, 30], [60, 37], [50, 37]], (x, y) => x + y < 87 ? "#e4f8ff" : "#63aef5"); });
    line(48, 40, 62, 40, WHITE);
    line(52, 39, 52, 49, BLUE[1]);
    rect(54, 43, 3, 1, K);
    rect(61, 45, 2, 3, GOLD[3]);
    rect(58, 50, 6, 3, STEEL[2]); rect(58, 50, 6, 1, STEEL[3]);
    part(() => { seg(46, 25, 46, 45, 1.2, 1.2, STEEL); });
    // 車輪
    for (const x of [11, 22, 39, 55]) {
      part(() => { ell(x, 55, 5.6, 5.6, ["#16121e", "#2c2840", "#46405c", "#6a6484"]); });
      ell(x, 55, 3, 3, GRAY[3]);
      for (let k = 0; k < 3; k++) line(x, 55, x + Math.cos(spin + k * TAU / 3) * 2.6, 55 + Math.sin(spin + k * TAU / 3) * 2.6, GRAY[1]);
      dot(x, 55, WHITE);
    }
    // 路面の流れ
    for (let k = 0; k < 6; k++) {
      const x = 62 - ((f * 3 + k * 12) % 60);
      for (let i = 0; i < 4; i++) glint(x + i, 63, GRAY[2]);
    }
    if (f % 24 < 8) sparkle(52, 31, f % 24 < 4 ? 2 : 1, BLUE[4]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return car_carrier_16bit;
}
]);
