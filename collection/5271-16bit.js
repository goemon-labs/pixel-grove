window.pixelBatch("5271-16bit",[
function(){
const articulated_bus_16bit = (() => {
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
    const ph = f * TAU / N;
    const stretch = Math.round(2 * Math.sin(ph * 2));
    const bend = Math.round(2 * Math.sin(ph * 2 + 1.4));
    const spin = f * TAU / 12;
    const BL = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
    const bounce = k => Math.floor((f + k * 6) / 6) % 2 ? -1 : 0;
    const rearX = 4 + Math.round(-stretch / 2), rearY = 19 + bounce(0) + bend;
    const frontX = 38 + Math.round(stretch / 2), frontY = 19 + bounce(1);
    // 蛇腹
    const x0 = rearX + 23, x1 = frontX + 1;
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0);
        const y = Math.round(rearY + (frontY - rearY) * u);
        const k = Math.floor(u * 9) % 2;
        rect(x, y + (k ? 3 : 1), 1, k ? 25 : 29, k ? "#1a1626" : "#4a4660");
        dot(x, y + (k ? 4 : 2), k ? "#3c3a52" : "#8a8ea8");
      }
    });
    const body = (x, y, w, front) => {
      part(() => {
        const nose = front ? 4 : 0;
        poly([[x + 2, y], [x + w - nose, y], [x + w, y + 7], [x + w, y + 32], [x, y + 32], [x, y + 2]], (px, py) => {
          if (py < y + 2.5) return "#e8ecf6";
          if (py < y + 4.5) return "#b9c0d4";
          if (py < y + 18) return BL[3];
          if (py < y + 21) return WHITE;
          if (py < y + 28) return BL[2];
          return BL[1];
        });
      });
      const count = front ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const wx = x + 2 + i * 7;
        part(() => { box(wx, y + 7, 6, 9, ["#2a50a8", "#8fd0ff", "#b4e0ff", "#e4f8ff"], 1); });
        line(wx + 1, y + 13, wx + 3, y + 9, WHITE);
      }
      if (front) {
        part(() => { rect(x + 17, y + 7, 7, 22, "#2c2840"); });
        rect(x + 18, y + 8, 2, 14, "#8fd0ff"); rect(x + 21, y + 8, 2, 14, "#8fd0ff");
        rect(x + w - 1, y + 9, 2, 8, "#e4f8ff");
        rect(x + w - 1, y + 25, 2, 3, GOLD[3]);
      } else {
        rect(x, y + 24, 2, 4, RED[3]);
      }
      rect(x + 1, y + 30, w - 2, 1, BL[0]);
    };
    body(rearX, rearY, 23, false);
    body(frontX, frontY, 25, true);
    // 屋根の機器
    part(() => { box(rearX + 5, rearY - 4, 12, 4, [GRAY[1], GRAY[2], GRAY[3], GRAY[4]], 1); box(frontX + 6, frontY - 4, 10, 4, [GRAY[1], GRAY[2], GRAY[3], GRAY[4]], 1); });
    // 車輪
    for (const [x, y] of [[rearX + 7, rearY + 32], [frontX + 7, frontY + 32], [frontX + 20, frontY + 32]]) {
      part(() => { ell(x, y, 5.6, 5.6, ["#16121e", "#2c2840", "#46405c", "#6a6484"]); });
      ell(x, y, 3, 3, GRAY[3]);
      for (let k = 0; k < 3; k++) line(x, y, x + Math.cos(spin + k * TAU / 3) * 2.6, y + Math.sin(spin + k * TAU / 3) * 2.6, GRAY[1]);
      dot(x, y, WHITE);
    }
    // 道路
    part(() => { rect(4, 59, 60, 4, "#5e5e7c"); rect(4, 59, 60, 1, "#8a8ea8"); });
    for (let x = 4; x < 64; x++) if ((x + f * 2) % 12 < 6) dot(x, 61, "#fff09a");
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 8) % 24) / 24;
      for (let i = 0; i < 4; i++) glint(14 - t * 10 + i, 8 + k * 3, GRAY[3]);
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
return articulated_bus_16bit;
},
function(){
const solar_car_16bit = (() => {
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
    const bob = Math.floor(f / 6) % 2 ? -1 : 0;
    const spin = f * TAU / 12;
    const wheel = (x, y, r) => {
      part(() => { ell(x, y, r, r, ["#16121e", "#2c2840", "#46405c", "#6a6484"]); });
      ell(x, y, r * 0.55, r * 0.55, GRAY[3]);
      for (let k = 0; k < 3; k++) line(x, y, x + Math.cos(spin + k * TAU / 3) * r * 0.5, y + Math.sin(spin + k * TAU / 3) * r * 0.5, GRAY[1]);
      dot(x, y, WHITE);
    };
    // 太陽
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph;
      for (let r = 8; r <= (k % 2 ? 9 : 10); r++) glint(13 + Math.cos(a) * r, 13 + Math.sin(a) * r, GOLD[2]);
    }
    part(() => { ell(13, 13, 5.5, 5.5, GOLD); });
    wheel(40, 51 + 0, 5);
    xf(0, 0, 0, 0, bob);
    // 車体
    part(() => {
      poly([[4, 44], [12, 41], [52, 36], [61, 39], [64, 44], [60, 50], [50, 52], [14, 51], [6, 48]], (x, y) => {
        if (y < 45) return "#f4f8ff";
        if (y < 47) return "#ff9c32";
        if (y < 49) return "#b9c0d4";
        return "#8a8ea8";
      });
    });
    // 屋根の電池板
    part(() => {
      poly([[5, 41], [19, 25], [33, 21], [50, 24], [61, 37], [62, 40], [50, 42], [8, 45]], "#e8ecf6");
    });
    const panel = [[9, 40], [20, 27], [33, 24], [48, 26], [58, 38], [48, 40], [10, 42]];
    const sweep = ((f * 2) % 48) / 48 * 90 - 10;
    poly(panel, (x, y) => {
      const sk = x + (y - 30) * 0.9;
      const gridX = ((Math.round(sk) % 7) + 7) % 7 === 0;
      const gridY = Math.round(y - (x - 34) * -0.06) % 5 === 0;
      const d = Math.abs(sk - sweep);
      if (gridX || gridY) return d < 4 ? "#e4f8ff" : "#63aef5";
      if (d < 2.5) return "#b4e0ff";
      if (d < 5) return "#3b7ddd";
      return y < 32 ? "#2a50a8" : "#1c2f6b";
    });
    // 操縦席の泡
    part(() => { ell(40, 24, 9, 7, ["#2a86a8", "#63d0e8", "#b4f0ff", "#e8fcff"]); rect(31, 27, 19, 2, "#f4f8ff"); });
    dot(36, 20, WHITE); dot(37, 20, WHITE); dot(36, 21, WHITE);
    rect(55, 43, 4, 2, GOLD[3]);
    rect(5, 45, 3, 2, RED[3]);
    line(16, 50, 46, 50, GRAY[1]);
    noxf();
    // 前後の車輪
    wheel(18, 52, 6);
    wheel(51, 52, 6);
    // 走る反射と速度線
    if (sweep > 8 && sweep < 56) sparkle(sweep, 29 + bob, f % 4 < 2 ? 3 : 2, BLUE[4]);
    for (let k = 0; k < 5; k++) {
      const t = ((f * 3 + k * 10) % 24) / 24;
      const y = [30, 56, 61, 35, 59][k];
      const x0 = [14, 34, 52, 10, 14][k];
      const x = x0 - t * 9;
      for (let i = 0; i < 5; i++) if (y > 55 || x + i < 9) glint(x + i, y, i < 2 ? "#63aef5" : "#b4e0ff");
    }
    for (let x = 8; x < 60; x++) if ((x + f * 3) % 16 < 8) glint(x, 60, GRAY[2]);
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
return solar_car_16bit;
},
function(){
const photo_mode_frame_16bit = (() => {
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
    let inset = 0, flash = 0, press = 0;
    if (f >= 16 && f < 28) inset = Math.round((f - 15) / 12 * 6);
    else if (f >= 28 && f < 36) { inset = 6; flash = f >= 30 ? 36 - f : 0; press = f < 33 ? 1 : 0; }
    else if (f >= 36 && f < 44) inset = Math.round((44 - f) / 8 * 6);
    const x0 = 5 + inset, x1 = 62 - inset, y0 = 5 + inset, y1 = 48 - Math.round(inset * 0.5);
    // 三分割の線
    for (let k = 1; k <= 2; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / 3), y = Math.round(y0 + (y1 - y0) * k / 3);
      for (let v = y0 + 2; v <= y1 - 2; v++) if (v % 4 < 3) glint(x, v, "#7c94c4");
      for (let u = x0 + 2; u <= x1 - 2; u++) if (u % 4 < 3) glint(u, y, "#7c94c4");
    }
    // 四隅の枠
    const corner = (x, y, sx, sy) => {
      part(() => {
        const hx = Math.min(x, x + sx * 12), vy = Math.min(y, y + sy * 12);
        rect(hx, Math.min(y, y + sy * 3), 13, 4, "#f4f8ff");
        rect(Math.min(x, x + sx * 3), vy, 4, 13, "#f4f8ff");
      }, { "#f4f8ff": [WHITE, "#8fa4d0"] });
    };
    corner(x0, y0, 1, 1); corner(x1, y0, -1, 1); corner(x0, y1, 1, -1); corner(x1, y1, -1, -1);
    // 中央のピント枠
    const lock = inset >= 6;
    const mx = 34, my = Math.round((y0 + y1) / 2), s = 8 - Math.round(inset / 3);
    const fc = lock ? GREEN[3] : GOLD[2];
    part(() => {
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          line(mx + a * s, my + b * s, mx + a * (s - 3), my + b * s, fc);
          line(mx + a * s, my + b * s, mx + a * s, my + b * (s - 3), fc);
        }
      }
    });
    rect(mx - 1, my, 3, 1, fc); rect(mx, my - 1, 1, 3, fc);
    // 電池と録画の印
    part(() => { ell(14, 14 + Math.round(inset * 0.6), 2, 2, f % 24 < 16 ? RED[3] : RED[1]); });
    part(() => {
      const by = 12 + Math.round(inset * 0.6);
      rect(49, by, 8, 5, "#f4f8ff"); rect(57, by + 1, 1, 3, "#f4f8ff");
      rect(50, by + 1, 6, 3, K); rect(50, by + 1, 4, 3, GREEN[3]);
    });
    // 撮影ボタン
    const R = press ? 6 : 8;
    part(() => { ell(34, 54, 9, 9, ["#8a8ea8", "#b9c0d4", "#f4f8ff", WHITE]); });
    part(() => { ell(34, 54, R - 2, R - 2, press ? ["#6e0f1e", "#a3162a", "#d02432"] : RED); });
    if (!press) { dot(31, 51, WHITE); dot(32, 51, WHITE); dot(31, 52, WHITE); }
    // ぱしゃっと光る
    if (flash > 0) {
      const r = flash * 3.6 - 1;
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16;
        const rr = i % 2 ? r * 0.45 : r * (i % 4 ? 0.75 : 1);
        p.push([mx + Math.cos(a) * rr, my + Math.sin(a) * rr]);
      }
      poly(p, "#fff6b0");
      ell(mx, my, r * 0.45, r * 0.45, WHITE);
      if (flash > 3) {
        for (let x = x0 + 4; x <= x1 - 4; x += 2) for (let y = y0 + 4; y <= y1 - 4; y += 2) glint(x, y, WHITE);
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
return photo_mode_frame_16bit;
},
function(){
const damage_direction_16bit = (() => {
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
    const cx = 34, cy = 34;
    const arc = (dir, age) => {
      if (age >= 30) return;
      const pop = age < 3 ? 3 - age : 0;
      const R = 28 - (age < 3 ? age - 1 : 0) * 0.6 + pop * 0.3;
      const half = 0.82;
      const thick = age < 3 ? 8 : age < 14 ? 7 : 6;
      const pal = age < 3 ? ["#ec3d3c", "#ff7a62", "#ffd0a8"] : age < 14 ? ["#a3162a", "#e82c34", "#ff7a62"] : age < 22 ? ["#6e0f1e", "#b01c2c", "#d8404a"] : ["#4c0a1a", "#7c1424", "#a3162a"];
      const fn = (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        let d = Math.atan2(dy, dx) - dir;
        d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
        if (d > half) return null;
        const w = thick * (1 - Math.pow(d / half, 2));
        const outer = Math.min(30.5, R + 2);
        if (r > outer || r < outer - w - 0.5) return null;
        const k = (outer - r) / Math.max(1, w);
        return k < 0.25 ? pal[2] : k < 0.65 ? pal[1] : pal[0];
      };
      if (age < 22) {
        part(() => { shape(3, 3, 64, 64, fn); });
      } else {
        for (let y = 3; y <= 64; y++) {
          for (let x = 3; x <= 64; x++) {
            const c = fn(x, y);
            if (c && (x + y) % 2 === 0 && (age < 26 || x % 2 === 0)) glint(x, y, c);
          }
        }
      }
      if (age < 8) {
        for (let k = -2; k <= 2; k++) {
          const a = dir + k * 0.22;
          const len = 4 - Math.abs(k);
          for (let i = 0; i < len; i++) glint(cx + Math.cos(a) * (15 - i - age * 0.5), cy + Math.sin(a) * (15 - i - age * 0.5), age < 3 ? "#ff7a62" : "#d02432");
        }
      }
    };
    const dirs = [0, Math.PI, Math.PI / 2];
    dirs.forEach((d, i) => arc(d, (f - i * 16 + N) % N));
    // 中央の点
    const hit = f % 16 < 3;
    part(() => { ell(cx, cy, 4, 4, hit ? ["#a3162a", "#ec3d3c", "#ff7a62", WHITE] : ["#8a8ea8", "#dce4f2", "#f4f8ff", WHITE]); });
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const g0 = hit ? 9 : 7;
      part(() => { line(cx + a * g0, cy + b * g0, cx + a * (g0 + 3), cy + b * (g0 + 3), "#f4f8ff"); });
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
return damage_direction_16bit;
},
function(){
const department_store_16bit = (() => {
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
    const ST = ["#8a6a5c", "#b4947c", "#d8bc9c", "#eed8b8", "#fff0d4"];
    const stone = (x, y, w, h) => {
      part(() => {
        box(x, y, w, h, [ST[1], ST[2], ST[3], ST[4]], 0);
      });
      for (let v = y + 4; v < y + h - 2; v += 4) {
        for (let u = x + 2; u < x + w - 2; u++) if ((u + v * 3) % 9 < 5) dot(u, v, ST[1]);
      }
    };
    const order = Math.floor(f / 4) % 12;
    const pane = (x, y, w, h, idx) => {
      const on = idx <= order && order < 11;
      part(() => {
        rect(x, y + 1, w, h - 1, on ? "#ffd456" : "#3b5a94");
        rect(x + 1, y, w - 2, 1, on ? "#ffd456" : "#3b5a94");
      });
      if (on) { rect(x, y + 1, w, 2, "#fff6b0"); rect(x, y + h - 2, w, 2, "#f48a25"); }
      else { line(x, y + 4, x + 2, y + 1, "#8fd0ff"); rect(x, y + h - 2, w, 2, "#2a4070"); }
      rect(x + Math.floor(w / 2), y, 1, h, on ? "#b4621c" : "#1c2f6b");
    };
    // 旗
    const wv = Math.round(Math.sin(f * TAU / 16));
    part(() => { seg(34, 3, 34, 10, 0.7, 0.7, GRAY[3]); });
    part(() => { poly([[35, 3], [41, 3 + wv], [45, 4 - wv], [44, 8 - wv], [40, 7 + wv], [35, 8]], RED[3]); });
    // 両翼と中央塔
    stone(5, 24, 19, 38);
    stone(44, 24, 19, 38);
    stone(21, 16, 26, 46);
    part(() => { poly([[20, 16], [34, 8], [48, 16]], ST[3]); });
    line(22, 15, 34, 9, ST[4]); line(34, 9, 46, 15, ST[1]);
    // 軒
    for (const [x, y, w] of [[4, 22, 20], [44, 22, 20], [19, 16, 30]]) {
      part(() => { rect(x, y, w, 3, ST[4]); rect(x, y + 2, w, 1, ST[0]); });
    }
    for (let x = 6; x < 24; x += 3) { dot(x, 25, ST[0]); dot(x + 39, 25, ST[0]); }
    // 丸時計
    part(() => { ell(34, 24, 6.5, 6.5, GOLD); });
    ell(34, 24, 4.6, 4.6, "#fffaf0");
    for (const [a, b] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) dot(34 + a, 24 + b, GRAY[1]);
    const m = f * TAU / N - Math.PI / 2;
    line(34, 24, 34 + Math.cos(m) * 3.4, 24 + Math.sin(m) * 3.4, K);
    line(34, 24, 32, 23, K);
    // 窓の列
    let i = 0;
    for (const x of [8, 16]) pane(x, 28, 5, 10, i++);
    for (const x of [24, 31, 39]) pane(x, 33, 5, 10, i++);
    for (const x of [47, 55]) pane(x, 28, 5, 10, i++);
    for (const x of [8, 16]) pane(x, 40, 5, 7, i++);
    for (const x of [47, 55]) pane(x, 40, 5, 7, i++);
    // 1階の飾り窓と入口
    const show = (x, c) => {
      part(() => { rect(x, 52, 14, 8, "#ffe9a8"); });
      rect(x, 58, 14, 2, WOOD[3]);
      rect(x + 3, 54, 3, 4, c); ell(x + 4, 53, 1.3, 1.3, c);
      rect(x + 9, 55, 3, 3, BLUE[2]); dot(x + 10, 54, GOLD[2]);
      line(x + 1, 56, x + 4, 53, WHITE);
    };
    show(7, RED[2]);
    show(47, GREEN[2]);
    part(() => { rect(27, 50, 14, 12, WOOD[1]); rect(28, 49, 12, 1, WOOD[1]); });
    rect(29, 51, 4, 10, "#ffd456"); rect(35, 51, 4, 10, "#ffd456");
    rect(29, 51, 4, 2, "#fff6b0"); rect(35, 51, 4, 2, "#fff6b0");
    dot(32, 56, K); dot(35, 56, K);
    // 赤い日よけ
    for (const [x, w] of [[5, 18], [45, 18], [24, 20]]) {
      part(() => {
        poly([[x + 2, 47], [x + w - 2, 47], [x + w, 52], [x, 52]], (px) => Math.floor((px - x) / 3) % 2 ? RED[4] : RED[2]);
        for (let k = 0; k < w - 1; k += 3) rect(x + k, 52, 2, 1, Math.floor(k / 3) % 2 ? RED[3] : RED[1]);
      });
    }
    part(() => { rect(3, 61, 62, 2, GRAY[2]); rect(3, 61, 62, 1, GRAY[3]); });
    if (order >= 9 && order < 11) { sparkle(10, 13, 2, GOLD[2]); sparkle(58, 15, f % 4 < 2 ? 3 : 2, GOLD[2]); }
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
return department_store_16bit;
},
function(){
const gerbera_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const PET = ["#b8430f", "#e4620f", "#fb8415", "#ffa62b", "#ffc85a"];
  const IN = ["#c94f0c", "#f07414", "#ff9a22", "#ffbd45", "#ffdf7a"];
  const GRN = ["#1d4a2c", "#2a6b35", "#3f8f3d", "#66b449", "#9ad65c"];
  const EYE = ["#8a4a10", "#c17a14", "#eeb01e", "#ffd93a", "#fff58a"];
  function scene(f) {
    const ph = f * TAU / N, sway = Math.round(1.4 * Math.sin(ph));
    const cx = 34 + sway, cy = 26;
    part(() => curve([33, 60], [37, 47], [cx, cy + 6], 3, 2.4, GRN));
    for (const d of [-1, 1]) {
      const b = [34 + d * 2, 55], tip = [34 + d * 21, 46 + d * 2 + Math.round(Math.sin(ph + d))];
      part(() => {
        poly([b, [34 + d * 8, 46], [34 + d * 16, 44 + d], tip, [34 + d * 14, 56], [34 + d * 6, 58]], GRN);
        line(b[0], b[1], tip[0] - d * 3, tip[1] + 1, "#2a6b35");
      });
    }
    const ring = (n, len, off, ramp, ol, wide, lag) => {
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + off;
        const open = 0.86 + 0.14 * Math.sin(ph - i * TAU / n + lag);
        const l = len * open, ca = Math.cos(a), sa = Math.sin(a) * 0.86;
        part(() => {
          seg(cx + ca * 4, cy + sa * 4, cx + ca * l * 0.72, cy + sa * l * 0.72, 1, wide, ramp);
          seg(cx + ca * l * 0.72, cy + sa * l * 0.72, cx + ca * l, cy + sa * l, wide, 0.9, ramp);
          line(cx + ca * 8, cy + sa * 8, cx + ca * l * 0.7, cy + sa * l * 0.7, ramp[1]);
        }, ol);
      }
    };
    ring(18, 21, 0.1, PET, "#8c2a0c", 2.5, 0);
    ring(14, 16, 0.32, IN, "#a8380a", 2.2, 1.6);
    ring(11, 11.5, 0.05, PET, "#a8380a", 1.7, 3.2);
    const r = 6.4 + 1.2 * Math.sin(ph);
    part(() => {
      ell(cx, cy, r, r * 0.9, EYE);
      for (let i = 0; i < 26; i++) {
        const rr = r * 0.82 * Math.sqrt((i + 0.5) / 26), a = i * 2.4;
        px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9, i % 2 ? "#a35f0e" : "#fff58a");
      }
      ell(cx, cy, 2, 1.7, "#7a3d0c");
      px(cx - 1, cy - 1, "#c17a14");
    }, "#7a2a08");
    if (f % 24 < 6) spark(cx - 14, cy - 15, f % 24 < 3 ? 1 : 2, "#fff6c0", "#ffd070");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gerbera_16bit;
},
function(){
const bougainvillea_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BR = ["#7a0f5e", "#a8147a", "#d4218f", "#f24aa6", "#ff86c4"];
  const WALL = ["#c9cbdc", "#e3e4ee", "#f4f3f6", "#ffffff"];
  const SIDE = ["#8d93b4", "#a7adca", "#c0c5da"];
  const LEAF = ["#1c4a35", "#2c6e42", "#47954a", "#78bd56"];
  const CL = [[18,17],[26,11],[36,12],[46,10],[54,15],[22,23],[33,19],[43,18],[15,28],[23,32],[32,27],[13,39],[21,42],[15,49],[20,54],[52,23]];
  function bract(x, y, s, rot) {
    part(() => {
      for (let k = 0; k < 3; k++) {
        const a = rot + k * TAU / 3;
        ell(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75, s, s * 0.72, BR, a);
        line(x, y, x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2, "#b81c80");
      }
      px(x, y, "#fff3b0"); px(x + 1, y, "#ffd45a");
    }, "#520a45");
  }
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(24, 16, 26, 45, (x, y) => x < 27 ? "#ffffff" : (y * 7 + x * 3) % 29 === 0 ? "#dcdde8" : y > 56 ? "#e3e4ee" : "#f4f3f6");
      poly([[50, 16], [61, 20], [61, 58], [50, 61]], (x, y) => y < 25 + (x - 50) / 3 ? SIDE[0] : (x + y * 3) % 17 === 0 ? SIDE[1] : SIDE[2]);
    });
    part(() => {
      rect(36, 36, 9, 13, "#2b5f9e");
      ell(40, 36, 4.4, 4, "#2b5f9e");
      rect(40, 33, 1, 16, "#8fc4ee");
      rect(36, 42, 9, 1, "#8fc4ee");
      line(37, 37, 38, 35, "#cfeaff");
    }, "#3a4a70");
    part(() => rect(34, 49, 13, 3, ["#8a4a34", "#b9684a", "#dd9066"]));
    part(() => curve([56, 16], [20, 6], [18, 30], 1.6, 1.2, ["#4a2a22", "#6e4430", "#946040"]));
    part(() => curve([18, 28], [10, 40], [18, 56], 1.2, 0.8, ["#4a2a22", "#6e4430", "#946040"]));
    for (let i = 0; i < 18; i++) {
      const x = [22,30,41,50,58,28,38,18,27,37,17,25,11,19,13,23,56,48][i];
      const y = [13,16,7,15,21,18,23,22,37,16,34,47,44,57,32,27,27,21][i];
      const dx = Math.round(Math.sin(ph + y * 0.14) * 1.1);
      part(() => ell(34 + (x - 34) * 0.93 + dx, 34 + (y - 34) * 0.93, 4, 2.4, LEAF, i * 1.3), "#14332a");
    }
    CL.forEach((c, i) => {
      const dx = Math.sin(ph + c[1] * 0.14) * 1.6, dy = Math.sin(ph * 2 + i) * 0.5;
      bract(Math.round(34 + (c[0] - 34) * 0.93 + dx), Math.round(34 + (c[1] - 34) * 0.93 + dy), i % 3 === 0 ? 3.6 : 3.1, i * 1.7 + Math.sin(ph + i) * 0.18);
    });
    for (let k = 0; k < 4; k++) {
      const q = ((f + k * 13) % N) / N;
      const x = [30, 24, 48, 16][k] - q * 6 + Math.sin(q * TAU * 2) * 3, y = [28, 36, 24, 46][k] + q * [34, 25, 36, 17][k];
      part(() => ell(x, y, 2.2, 1.3, BR, q * 9 + k), "#520a45");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bougainvillea_16bit;
},
function(){
const chestnut_burr_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const NUT = ["#3d160e", "#5e2412", "#8a3a18", "#b75a22", "#e28a3c"];
  const mix = (a, b, t) => {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    let r = 0;
    for (const s of [16, 8, 0]) r |= Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s;
    return "#" + (r | 0x1000000).toString(16).slice(1);
  };
  const GR = ["#2f5a22", "#4b7d28", "#74a834", "#a4cc48", "#d4ea72"];
  const BW = ["#4e2a14", "#7a4418", "#a86420", "#cf8c2e", "#f0bc52"];
  function nut(x, y, rx, ry, a) {
    part(() => {
      ell(x, y, rx, ry, NUT, a);
      ell(x - Math.sin(a) * ry * 0.62, y + Math.cos(a) * ry * 0.62, rx * 0.72, ry * 0.34, ["#b98a5a", "#dbb47e", "#f2d6a0"], a);
      px(x - 2, y - 3, "#ffd9a0"); px(x - 2, y - 2, "#fff0d0"); px(x - 3, y - 1, "#ffd9a0");
      px(x, y - ry - 1, "#e8c890");
    }, "#2a0e0a");
  }
  function scene(f) {
    const q = (f + 24) % N;
    const ripe = q < 8 ? 0 : q < 18 ? (q - 8) / 10 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const open = q < 12 ? 0 : q < 20 ? (q - 12) / 8 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const col = GR.map((c, i) => mix(c, BW[i], ripe));
    const cx = 34, cy = 30, sh = Math.round(Math.sin(q * TAU / 8) * (q >= 8 && q < 14 ? 1 : 0));
    part(() => curve([34, 15], [37, 9], [47, 7], 1.8, 1.4, ["#3d241a", "#6a4128", "#94603a"]));
    part(() => {
      poly([[38, 12], [45, 9], [54, 10], [63, 16], [54, 18], [46, 16]], ["#24502a", "#37743a", "#55a046", "#86c656"]);
      line(39, 12, 60, 15, "#2a5a2c");
    });
    const inside = (x, y) => {
      const v = (y - cy - 1) / 17;
      return Math.abs(x - cx - sh) < open * 15 * Math.sqrt(Math.max(0, 1 - v * v * 0.8)) * clamp((y - cy + 15) / 17, 0, 1);
    };
    const spread = open * 2.5;
    const spine = (a, len, front) => {
      const ca = Math.cos(a), sa = Math.sin(a), side = ca < 0 ? -1 : 1;
      const r = front ? 11 : 15.5, x = cx + sh + side * spread + ca * r, y = cy + sa * r;
      line(x, y, x + ca * len, y + sa * len, col[front ? 3 : 2]);
      px(x + ca * (len + 1), y + sa * (len + 1), col[4]);
    };
    for (let i = 0; i < 40; i++) spine(i * TAU / 40 + 0.04, 5 + (i % 3));
    if (open > 0) part(() => ell(cx + sh, cy + 1, 14, 15, ["#8a6a3a", "#b99458", "#dfc284", "#f4e2b0"]), col[0]);
    part(() => {
      for (const side of [-1, 1]) {
        ell(cx + sh + side * spread, cy, 17, 16.5, (x, y) => {
          if ((x - cx - sh - side * spread) * side < 0 || inside(x, y)) return null;
          const nx = (x - cx) / 19, ny = (y - cy) / 19;
          const v = 0.55 - 0.45 * nx - 0.5 * ny + (((x * 5 + y * 3) % 7) < 2 ? -0.22 : 0.08);
          return tone(col, v);
        });
      }
    }, col[0]);
    if (open > 0.05) {
      scan(10, 10, 58, 50, (x, y) => !inside(x, y) && (inside(x - 2, y) || inside(x + 2, y)) && T[y * S + x] ? "#f0dca4" : null);
    }
    for (let i = 0; i < 44; i++) {
      const a = i * 2.399, rr = 14.5 * Math.sqrt((i + 0.5) / 44);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (inside(Math.round(x), Math.round(y)) || inside(Math.round(x + Math.cos(a) * 3), Math.round(y + Math.sin(a) * 3))) continue;
      const ca = Math.cos(a), sa = Math.sin(a) - 0.15, sx = x + sh + (ca < 0 ? -spread : spread);
      line(sx, y, sx + ca * 3, y + sa * 3, col[i % 2 ? 4 : 1]);
    }
    if (open > 0.3) {
      nut(cx - 7, cy - 1, 5, 7, 0.35);
      nut(cx + 7, cy - 1, 5, 7, -0.35);
      let dy = 0, tilt = 0;
      if (q >= 24 && q < 34) { const k = (q - 24) / 10; dy = Math.round(k * k * 24); tilt = k * 0.7; }
      else if (q >= 34 && q < 40) { dy = 24 - [0, 3, 4, 3, 1, 0][q - 34]; tilt = 0.7; }
      if (q < 40) nut(cx + sh + Math.round(tilt * 6), cy + 6 + Math.round(dy * 0.88), 5, 6.5, tilt);
    }
    if (q >= 34 && q < 37) for (const d of [-1, 1]) spark(cx + 4 + d * (9 + q - 34), 61, 1, "#f0dca4");
    if (q >= 20 && q < 26) spark(cx - 8, cy - 4, q % 2 + 1, "#fff6d0", "#ffd070");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chestnut_burr_16bit;
},
function(){
const gladius_sword_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#4a5478", "#6d7aa2", "#98a8c8", "#c4d4ea", "#eef6ff"];
  const WOOD = ["#3f1c12", "#6a3018", "#964a22", "#c46c30", "#eb9a4c"];
  const HIDE = ["#4a1a16", "#76281c", "#a43c22", "#cf5a2c"];
  const D = Math.SQRT1_2;
  const P = (u, v) => [13 + u * D + v * D, 55 - u * D + v * D];
  const UV = (x, y) => [((x - 13) - (y - 55)) * D, ((x - 13) + (y - 55)) * D];
  function scene(f) {
    const q = (f + 10) % N;
    const sweep = q < 24 ? 20 + q * 2.4 : -99;
    const tight = f % 24 < 5 ? [0, 0.6, 0.8, 0.5, 0.2][f % 24] : 0;
    part(() => {
      poly([P(23, -5), P(27, -7), P(48, -5.4), P(56, -6), P(68, 0), P(56, 6), P(48, 5.4), P(27, 7), P(23, 5)], (x, y) => {
        const [u, v] = UV(x, y);
        if (Math.abs(u - sweep + v * 0.6) < 2) return "#ffffff";
        if (Math.abs(u - sweep + v * 0.6 + 4) < 1) return "#dff6ff";
        if (Math.abs(v) < 0.8 && u < 60) return "#eef6ff";
        if (v < -0.8) return Math.abs(v) > 4.4 ? "#eef6ff" : u % 17 < 1 ? "#98a8c8" : "#c4d4ea";
        return v > 4.4 ? "#98a8c8" : v < 2 ? "#4a5478" : "#6d7aa2";
      });
    });
    part(() => {
      const r = 3.2 - tight * 0.7, a = P(8, 0), b = P(21, 0);
      seg(a[0], a[1], b[0], b[1], r, r, HIDE);
      for (let k = 10; k <= 19; k += 3) {
        const c = P(k - 1, -r), d = P(k + 1, r);
        line(c[0], c[1], d[0], d[1], tight > 0.4 ? "#f08c48" : "#3f1410");
      }
    });
    part(() => {
      const a = P(22, -8), b = P(22, 8);
      seg(a[0], a[1], b[0], b[1], 3.4, 3.4, WOOD);
      const m = P(22, 0);
      ell(m[0], m[1], 2, 2, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    part(() => {
      const c = P(4, 0);
      ell(c[0], c[1], 6.4, 6.4, WOOD);
      line(c[0] - 3, c[1] + 1, c[0] + 2, c[1] + 3, "#6a3018");
      px(c[0] - 3, c[1] - 3, "#ffd09a"); px(c[0] - 2, c[1] - 3, "#ffd09a");
      const e = P(-1.5, 0);
      ell(e[0], e[1], 1.8, 1.8, ["#8a5412", "#cf8d1e", "#ffcb3d"]);
    });
    if (q >= 17 && q < 25) {
      const t = P(65, 0), r = [1, 2, 3, 4, 3, 3, 2, 1][q - 17];
      spark(Math.round(t[0]), Math.round(t[1]), r, "#ffffff", "#9fe0ff");
    }
    if (q >= 30 && q < 36) { const m = P(36, -4); spark(Math.round(m[0]), Math.round(m[1]), 1, "#ffffff"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gladius_sword_16bit;
},
function(){
const sasumata_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const POLE = ["#3f1c12", "#6a3018", "#964a22", "#c46c30", "#eb9a4c"];
  const IRON = ["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"];
  const TAS = ["#6e0f1e", "#a3162a", "#d82c30", "#ff5a48", "#ff8d69"];
  const D = Math.SQRT1_2;
  function scene(f) {
    const q = f % 24;
    const d = [3, 3, 3, 3, 3, 2.5, 2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5, -2, -2.5, -3, -3, -3, -3, -2, 0, 1.5, 2.5][q];
    const P = (u, v) => [14 + (u + d) * D + v * D, 58 - (u + d) * D + v * D];
    const sg = (a, b, r0, r1, c) => seg(a[0], a[1], b[0], b[1], r0, r1, c);
    part(() => {
      sg(P(-2, 0), P(43, 0), 2.3, 2.3, POLE);
      for (const u of [1, 13, 16, 19]) sg(P(u, -2), P(u + 1, 2), 1, 1, "#e8c070");
    });
    part(() => sg(P(-3, 0), P(0, 0), 3, 3, IRON));
    part(() => {
      const pts = [P(61, -11), P(51, -11), P(45, -8), P(43, 0), P(45, 8), P(51, 11), P(61, 11)];
      for (let i = 0; i < pts.length - 1; i++) sg(pts[i], pts[i + 1], 2.2, 2.2, IRON);
      sg(P(61, -11), P(65, -10), 2.2, 0.6, IRON);
      sg(P(61, 11), P(65, 10), 2.2, 0.6, IRON);
      for (const [u, v, du, dv] of [[53, -12, -3, -4], [53, 12, -3, 4]]) {
        sg(P(u, v), P(u + du, v + dv), 1.3, 0.4, ["#7f8cac", "#e8f2ff"]);
      }
      sg(P(36, 0), P(44, 0), 3.2, 3.2, IRON);
    });
    const fast = q >= 20 || q < 5;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const w = Math.sin(f * TAU / 8 + i * 1.7) * (fast ? 1.4 : 2.4);
        const a = P(38, 1 + i * 0.5), b = P(29 - i, 6 + i * 2 + w), c = P((fast ? 17 : 26) + i * 2, (fast ? 5 : 13) + i * 2 - w);
        curve(a, b, c, 1.7, 0.6, TAS);
      }
    });
    part(() => { const c = P(38, 1); ell(c[0], c[1], 3.2, 3.2, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]); });
    if (q < 7) {
      const t = P(q < 4 ? 63 : 56, q < 4 ? -10 : 11), m = P(46, -7);
      spark(Math.round(t[0]), Math.round(t[1]), [3, 4, 3, 2, 2, 1, 1][q], "#ffffff", "#9fe0ff");
      if (q < 4) spark(Math.round(m[0]), Math.round(m[1]), 1, "#ffffff");
    }
    if (q >= 22 || q < 3) {
      for (const [u, v] of [[14, -7], [24, -9], [4, -6]]) {
        const a = P(u, v), b = P(u - 7, v);
        for (let k = 0; k < 6; k++) glint(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6, "#c4d4ea");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sasumata_16bit;
}
]);
