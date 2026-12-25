window.pixelBatch("4841-16bit",[
function(){
const mirror_house_16bit = (() => {
  // 鏡の館ミラーハウス
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 屋根
  part(() => {
    poly([[35, 7], [63, 24], [7, 24]], (x, y) => {
      const k = Math.floor(((x - 35) / (y - 4)) * 2.6 + 20);
      return k % 2 ? (x > 38 ? "B" : "C") : (x > 38 ? "u" : "w");
    });
  });
  for (let x = 7; x < 62; x += 7) part(() => ell(x + 3.5, 24, 3.8, 3.8, (x / 7 | 0) % 2 ? "BCD" : "nop"));
  part(() => { rect(34, 5, 2, 4, "n"); poly([[36, 4], [44 + Math.sin(ph * 3), 6], [36, 9]], "d"); });
  // 壁
  part(() => box(9, 27, 53, 34, "BCD"));
  // 入口と鏡
  part(() => rect(14, 30, 43, 31, "0"), "n");
  const st = Math.sin(ph * 2);
  const panels = [[15, 31, 12, 29, 1], [28, 33, 15, 25, 0], [44, 31, 12, 29, 2]];
  const fig = (cx, base, s, st_, c, c2) => {
    const h = 17 * s * (1 + st_ * 0.18), w = s * (1 - st_ * 0.14);
    ell(cx, base - h + 3.5 * s, 4 * w, 4 * s, c);
    poly([[cx - 3 * w, base - h + 7 * s], [cx + 3 * w, base - h + 7 * s], [cx + 4.5 * w, base - h * 0.2], [cx - 4.5 * w, base - h * 0.2]], c);
    rect(cx - 3 * w, base - h * 0.2, Math.max(1, Math.round(2 * w)), Math.max(1, Math.round(h * 0.2)), c);
    rect(cx + 1.5 * w, base - h * 0.2, Math.max(1, Math.round(2 * w)), Math.max(1, Math.round(h * 0.2)), c);
    if (c2 && s > 0.6) { dot(cx - 1.5 * w, base - h + 3 * s, c2); dot(cx + 1.5 * w, base - h + 3 * s, c2); }
  };
  panels.forEach(p => {
    const x = p[0], y = p[1], w = p[2], h = p[3];
    part(() => {
      rect(x, y, w, h, (px, py) => pick("klqr", 0.15 + 0.6 * (py - y) / h));
    }, "I");
    for (let n = 2; n >= 0; n--) {
      const s = [1, 0.72, 0.5][n];
      const off = p[4] === 1 ? n * 2.6 : p[4] === 2 ? -n * 2.6 : (n === 1 ? 4 : n === 2 ? -4 : 0);
      const fst = Math.sin(ph * 2 - n * 0.9 - p[4]);
      const save = g;
      g = new Array(S * S).fill("");
      fig(x + w / 2 + off, y + h - 2 - n * 3, s, fst, n === 0 ? "A" : n === 1 ? "l" : "q", n === 0 ? "s" : null);
      const layer = g;
      g = save;
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (layer[j * S + i]) g[j * S + i] = layer[j * S + i];
    }
  });
  // 鏡面を走る光
  const sweep = (f % 24) * 4;
  shape(15, 31, 55, 59, (x, y) => {
    const d = x + (y - 31) * 0.6 - 4 - sweep;
    return (d >= 0 && d < 3) || (d >= 5 && d < 6) ? "s" : null;
  }, "klqr");
  for (const x of [27, 43]) rect(x, 30, 1, 31, "H");
  // 床と柱の電球
  part(() => rect(7, 61, 57, 3, (x, y) => y < 62 ? "I" : "G"));
  for (let k = 0; k < 4; k++) {
    for (const x of [11, 59]) {
      const on = (k + (f >> 2)) % 3 === 0;
      ell(x + 0.5, 33 + k * 7.5, 1.8, 1.8, on ? "pW" : "mn");
    }
  }
  if (f % 24 < 12) sparkle(18, 34, f % 12 < 6 ? 2 : 1, "s", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mirror_house_16bit;
},
function(){
const lint_remover_16bit = (() => {
  // 毛玉取り機
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const mv = Math.round(Math.sin(ph) * 7);
  // 毛糸の布
  part(() => {
    poly([[8, 46], [61, 44], [64, 61], [60, 63], [9, 63], [5, 58]], (x, y) => {
      const i = (Math.round(x) + 600) % 5, j = (Math.round(y) + (i < 2 || i > 3 ? 0 : 0)) % 4;
      const v = i === 0 ? "Y" : (i + j) % 4 === 0 ? "z" : i === 4 ? "Z" : "y";
      return y > 59 ? "Z" : v;
    });
  });
  for (let x = 9; x < 61; x += 4) rect(x, 62, 2, 2, "Y");
  // 布の上の毛玉
  for (const q of [[13, 50], [20, 57], [53, 49], [58, 56], [31, 59], [46, 59]]) {
    if (Math.abs(q[0] - (27 + mv)) > 11) part(() => ell(q[0], q[1], 2.6, 2.4, "Zzs"), "Y");
  }
  xf(0, 0, 0, mv, 0);
  // 刃のある頭
  part(() => ell(27, 46, 14, 9, "FGHIJ"));
  part(() => ell(27, 47.5, 11.5, 6.5, "HIJW"), "F");
  shape(15, 41, 39, 55, (x, y) => ((Math.round(x + (f % 4)) % 4 === 0 && Math.round(y) % 3 === 0) || (Math.round(x + (f % 4)) % 4 === 2 && Math.round(y) % 3 === 1) ? "F" : null), "IJW");
  // 透明な室
  part(() => {
    poly([[18, 24], [37, 20], [40, 40], [33, 43], [21, 43], [16, 38]], (x, y) => x < 20 ? "W" : x > 34 ? "r" : "s");
  });
  const balls = [[0, 6, 2.6], [2.1, 5, 2.2], [4.2, 6.5, 2], [1.1, 2.5, 1.8], [3.3, 3, 2.4]];
  balls.forEach((b, k) => {
    const a = b[0] + ph * 4 * (k % 2 ? 1 : 1);
    part(() => ell(28 + Math.cos(a) * b[1], 32 + Math.sin(a) * b[1], b[2], b[2], k % 2 ? "Zyz" : "TUV"), "q");
  });
  rect(20, 26, 2, 11, "W"); rect(20, 39, 2, 2, "W");
  // 本体と持ち手
  part(() => {
    seg(31, 21, 47, 11, 8, 6, "abcde");
    seg(47, 11, 50, 10, 6, 5.5, "abcde");
  });
  part(() => poly([[17, 24], [37, 18], [39, 23], [18, 29]], (x, y) => y < 23 ? "d" : "c"));
  part(() => { ell(36, 17, 3.2, 3.2, "IJW"); ell(36, 17, 1.4, 1.4, "h"); }, "a");
  line(41, 11, 48, 7, "e");
  xf();
  // 吸い込まれる毛玉
  for (let k = 0; k < 3; k++) {
    const u = (t * 4 + k / 3) % 1;
    const x = 27 + mv + (k - 1) * 15 * (1 - u), y = 57 - u * 12;
    if (u < 0.85) { const r = u > 0.6 ? 1 : 2; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) <= r) glint(x + i, y + j, i + j < 0 ? "z" : "Z"); }
  }
  for (let k = 0; k < 3; k++) {
    const x = 50 + mv * 0.5 + k * 3, y = 27 + k * 6;
    if ((f + k * 4) % 12 < 8) for (let n = 0; n < 5; n++) glint(x + n, y, "I");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return lint_remover_16bit;
},
function(){
const hiyashi_ame_16bit = (() => {
  // 冷やし飴
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const bob = Math.round(Math.sin(ph * 2) * 1.5);
  // 持ち手
  part(() => {
    ell(49, 39, 13, 14, "qrsW");
    ell(48, 39, 7, 8.5, "0");
  });
  for (let y = 30; y < 49; y++) for (let x = 40; x < 56; x++) if (g[y * S + x] === "0") g[y * S + x] = "";
  // ジョッキ
  part(() => {
    poly([[10, 20], [48, 20], [46, 60], [42, 63], [16, 63], [12, 60]], (x, y) => x < 15 ? "W" : x > 43 ? "r" : "s");
  });
  // 飴色の液
  rect(14, 25, 30, 31, (x, y) => {
    const surf = 26 + Math.round(Math.sin(x * 0.3 + ph * 2) * 0.8);
    if (y < surf) return null;
    if (y === surf || y === surf + 1) return "Q";
    const u = (x - 29) / 15;
    return pick("MNOOPP", 0.95 - Math.abs(u + 0.25) * 0.75);
  });
  // 底の厚み
  rect(15, 57, 28, 4, "r"); rect(17, 58, 14, 2, "s"); rect(18, 58, 5, 1, "W");
  // 氷
  const ice = (x, y, a) => {
    xf(a, x, y);
    part(() => {
      box(x - 7, y - 7, 14, 14, "PQv");
      rect(x - 4, y - 4, 6, 5, "v");
      rect(x - 4, y - 4, 2, 2, "W");
      line(x - 1, y + 3, x + 4, y - 2, "w");
    }, "N");
    xf();
  };
  ice(36, 40 - bob, -0.25 + Math.sin(ph * 2) * 0.06);
  ice(23, 30 + bob, 0.28 - Math.sin(ph * 2) * 0.1);
  // しょうが風味の泡
  for (let k = 0; k < 6; k++) {
    const u = (t * 2 + k / 6) % 1;
    dot(17 + (k * 11) % 25, 55 - u * 25, "Q");
  }
  // 飲み口
  part(() => { ell(29, 20, 20.5, 4.5, "rsW"); ell(29, 20, 17, 2.8, "Q"); ell(29, 21, 15, 1.6, "P"); }, "q");
  rect(13, 27, 2, 22, "W"); rect(13, 52, 2, 3, "W"); rect(17, 29, 1, 8, "Q");
  // 水滴
  for (const q of [[18, 0.1, 30], [41, 0.55, 28], [11, 0.8, 34], [34, 0.35, 40]]) {
    const u = (t + q[1]) % 1;
    const y = q[2] + u * u * (60 - q[2]);
    part(() => pix(q[0], y, ["s.", "Ws", "sq"]), "l");
    dot(q[0], y - 3, "W");
  }
  // 生姜
  part(() => { ell(55, 59, 8, 4.6, "tuv"); ell(60, 54, 3.4, 4, "tuv"); ell(50, 56, 3, 3, "uvw"); });
  line(53, 56, 55, 62, "t"); line(59, 57, 60, 61, "t");
  // 氷の鳴る光
  if (f % 24 < 8) { sparkle(14, 12, 1 + (f % 4 < 2 ? 2 : 1), "o", "p"); }
  if (f % 24 > 10 && f % 24 < 18) { sparkle(48, 12, 2 + (f % 2), "r", "s"); }
  line(22, 11, 24, 14, "n"); line(29, 8, 29, 13, "n"); line(36, 11, 34, 14, "n");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hiyashi_ame_16bit;
},
function(){
const fairy_light_jar_16bit = (() => {
  // 電飾の光る瓶
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 瓶の胴
  part(() => {
    ell(35, 39, 25.5, 24.5, "s");
    rect(23, 12, 25, 8, "s");
  });
  ell(35, 39, 23, 22, "1AAkk");
  rect(25, 15, 21, 6, "k");
  // 銅線
  const wire = [[35, 14], [31, 22], [21, 27], [29, 31], [46, 27], [52, 35], [40, 39], [19, 38], [16, 47], [30, 46], [47, 47], [51, 52], [38, 53], [23, 53], [28, 58], [43, 58]];
  for (let k = 0; k < wire.length - 1; k++) {
    const a = wire[k], b = wire[k + 1];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 3;
    line(a[0], a[1], mx, my, "3"); line(mx, my, b[0], b[1], "4");
  }
  // ガラスの反射
  for (let y = 27; y < 50; y++) {
    const x = 35 - Math.round(Math.sqrt(Math.max(0, 1 - ((y - 39) / 22) * ((y - 39) / 22))) * 21);
    rect(x, y, 2, 1, y < 33 ? "W" : "s");
  }
  rect(48, 56, 4, 2, "r"); rect(53, 50, 2, 4, "r");
  // 首と蓋
  part(() => box(21, 16, 29, 5, "rsW"), "q");
  part(() => {
    box(22, 7, 27, 10, "234");
    rect(22, 9, 27, 1, "5"); rect(22, 13, 27, 1, "2");
    for (let x = 25; x < 47; x += 4) dot(x, 11, "1");
  });
  line(19, 19, 14, 14, "3"); line(14, 14, 11, 16, "3"); ell(11, 17, 2.4, 2.4, "nop");
  // 灯り
  const lamps = [[31, 22], [21, 27], [37, 29], [46, 27], [52, 35], [40, 39], [28, 36], [19, 38], [16, 47], [30, 46], [39, 47], [47, 47], [51, 52], [38, 53], [23, 53], [28, 59], [43, 58]];
  lamps.forEach((q, k) => {
    const v = (f - k * 5 + 96) % 24;
    const on = v < 9, mid = v >= 9 && v < 13;
    const x = q[0], y = q[1];
    if (on) {
      pix(x - 2, y - 2, ["..n..", ".opo.", "npWpn", ".opo.", "..n.."]);
      if (v > 1 && v < 7) { glint(x - 3, y, "n"); glint(x + 3, y, "n"); glint(x, y - 3, "n"); glint(x, y + 3, "n"); }
    } else if (mid) pix(x - 1, y - 1, [".n.", "npn", ".n."]);
    else pix(x, y, ["nm", "m."]);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fairy_light_jar_16bit;
},
function(){
const discus_throw_16bit = (() => {
  // 円盤投げの円盤
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const x = 37 + Math.round(8 * Math.sin(ph)), y = 33 - Math.round(12 * Math.cos(ph));
  const tilt = -0.28 + 0.14 * Math.cos(ph);
  xf(tilt, x, y);
  // 側面の厚み
  part(() => {
    ell(x, y + 5, 18.5, 9.5, "FFG");
    rect(x - 18, y, 37, 6, (px) => (px < x - 9 ? "H" : px > x + 9 ? "F" : "G"));
  });
  // 金属の輪
  part(() => ell(x, y, 19, 10.5, "GHIJJ"));
  part(() => ell(x, y, 15.8, 8.4, "23445"), "G");
  // 回る木目
  const rot = f / 24 * Math.PI * 2;
  for (let k = 0; k < 8; k++) {
    const a = rot + k * Math.PI / 4;
    const c = Math.cos(a), s = Math.sin(a);
    line(x + c * 8, y + s * 4, x + c * 14.5, y + s * 7.6, k % 2 ? "2" : "3");
  }
  ell(x + Math.cos(rot) * 11.5, y + Math.sin(rot) * 6.5, 2.4, 1.6, "abde");
  ell(x - Math.cos(rot) * 11.5, y - Math.sin(rot) * 6.5, 2.4, 1.6, "klqr");
  // 中心の金具
  part(() => ell(x, y, 8, 4.4, "GHIJW"), "1");
  ell(x, y, 3.4, 2, "mnop");
  for (let k = 0; k < 4; k++) {
    const a = rot + k * Math.PI / 2;
    dot(x + Math.cos(a) * 5.5, y + Math.sin(a) * 2.8, "F");
  }
  xf();
  // 軌道の風（円盤に重ならない所だけ）
  const air = (X, Y, c) => {
    const i = Math.round(Y) * S + Math.round(X);
    if (!g[i] && !g[i - 1] && !g[i + 1] && !g[i - S] && !g[i + S]) glint(X, Y, c);
  };
  for (let n = 1; n < 22; n++) {
    const p = ph - n * 0.11;
    const X = 37 + 8 * Math.sin(p), Y = 33 - 12 * Math.cos(p);
    const c = n < 7 ? "q" : n < 14 ? "r" : "I";
    for (const o of [[-15, 8], [-6, 12], [3, 14]]) {
      if (n > 3 && (n + o[0]) % 9 !== 0) { air(X + o[0], Y + o[1], c); if (n < 9) air(X + o[0], Y + o[1] + 1, c); }
    }
  }
  if (f % 16 < 8) sparkle(x - 13, y - 5, f % 8 < 4 ? 3 : 2, "s", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return discus_throw_16bit;
},
function(){
const sifaka_16bit = (() => {
  // 横跳びシファカ
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const hop = Math.abs(Math.sin(ph * 2));
  const x = 35 + Math.round(6 * Math.sin(ph));
  const lift = Math.round(hop * 7);
  const dir = Math.cos(ph) >= 0 ? 1 : -1;
  const y = 11 - lift;
  const squash = hop < 0.3 ? 2 : 0;
  const lag = Math.sin(ph * 4 - 1);
  // 尾
  const tx = x - dir * 7;
  const pts = [[tx, y + 36], [tx - dir * 7, y + 43], [tx - dir * 11, y + 39 - lag * 3], [tx - dir * 12, y + 30 - lag * 5], [tx - dir * 9, y + 24 - lag * 6]];
  part(() => {
    for (let k = 0; k < 4; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 3.4 - k * 0.2, 3.2 - k * 0.2, "uvwW");
  });
  // 脚
  for (const s of [-1, 1]) {
    const kx = x + s * (11 + (hop < 0.3 ? 2 : 0)), ky = y + 39 + squash - Math.round(hop * 2);
    const fx = x + s * 8 + dir * Math.round(hop * 3), fy = y + 48 - (s === dir ? Math.round(hop * 4) : 0);
    part(() => {
      seg(x + s * 4, y + 33, kx, ky, 4.6, 3.6, "uvwW");
      seg(kx, ky, fx, fy, 3.4, 2.4, "uvwW");
    });
    part(() => { ell(fx + s * 2, fy + 1.5, 4.4, 2.4, "01F"); });
  }
  // 腕（両手を上げる）
  const wave = Math.round(Math.sin(ph * 4) * 2);
  for (const s of [-1, 1]) {
    const ex = x + s * 13, ey = y + 22 + squash;
    const hx = x + s * 15, hy = y + 9 + squash + s * wave;
    part(() => {
      seg(x + s * 6, y + 24 + squash, ex, ey, 4, 3.2, "uvwW");
      seg(ex, ey, hx, hy, 3, 2.2, "uvwW");
    });
    part(() => { ell(hx, hy - 1, 3, 3, "01F"); pix(hx - 2, hy - 5, ["F.F.F", "1.1.1"]); });
  }
  // 胴
  part(() => {
    ell(x, y + 30 + squash, 9.5, 11 - squash * 0.5, "uvwWW");
    for (let k = -1; k <= 1; k++) line(x + k * 3, y + 27 + Math.abs(k) + squash, x + k * 3, y + 30 + Math.abs(k) + squash, "v");
  });
  // 頭
  const hy = y + 14 + squash;
  for (const s of [-1, 1]) part(() => { ell(x + s * 10, hy - 6, 4, 4.4, "vwW"); ell(x + s * 10, hy - 5.5, 1.8, 2.2, "G"); });
  part(() => ell(x, hy, 11.5, 10.5, "uvwWW"));
  ell(x, hy - 5, 8.5, 5.5, "1233");
  part(() => ell(x, hy + 2, 7.5, 6.5, "0FF"), "1");
  for (const s of [-1, 1]) {
    ell(x + s * 3.6 + dir * 0.5, hy, 2.4, 2.4, "nop");
    rect(x + s * 3.6 + dir * 0.5 - 0.5, hy - 1, 2, 2, "0");
    dot(x + s * 3.6 + dir * 0.5 - 0.5, hy - 1, "W");
  }
  ell(x + dir * 0.5, hy + 5, 3.4, 2.6, "FGH");
  rect(x - 1 + dir * 0.5, hy + 3, 3, 2, "0");
  // 舞う毛
  for (let k = 0; k < 6; k++) {
    const u = (t * 4 + k / 6) % 1;
    const fx = x - dir * (10 + u * 10 + (k % 3) * 2), fy = y + 14 + k * 5 - u * 5;
    if (u < 0.7) { glint(fx, fy, "t"); glint(fx + dir, fy, "u"); }
  }
  // 着地の土ぼこり
  if (hop < 0.35) {
    for (const s of [-1, 1]) {
      const d = 14 + Math.round(hop * 14);
      for (let i = 0; i < 4; i++) { glint(x + s * (d + i), 63 - (i === 1 || i === 2 ? 1 : 0), "t"); glint(x + s * (d + i), 64 - (i === 1 || i === 2 ? 1 : 0), "u"); }
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sifaka_16bit;
},
function(){
const nagamochi_chest_16bit = (() => {
  // 長持
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const u = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
  const open = Math.round(u * u * (3 - 2 * u) * 14);
  const creak = (f > 6 && f < 18) ? (f % 2) : 0;
  // 担ぎ棒
  const pole = () => part(() => {
    seg(8, 60, 62, 60, 2.6, 2.6, "1234");
    for (const x of [8, 62]) ell(x, 60, 2.6, 2.8, "nop");
  });
  // 箱の内側と錦
  if (open > 0) {
    part(() => rect(9, 33 - open, 52, open + 3, "0"));
    part(() => rect(10, 34 - Math.min(open, 9), 50, Math.min(open, 9) + 2, (x, y) => {
      const i = (Math.round(x) + 600) % 10, j = (Math.round(y) + 600) % 6;
      if (Math.abs(i - 5) + Math.abs(j - 3) < 3) return Math.floor(x / 10) % 2 ? "p" : "z";
      return x < 27 ? "c" : x < 44 ? "C" : "Z";
    }));
    if (open > 5) {
      for (let k = 0; k < 4; k++) {
        const x = 16 + k * 13, y = 30 - open * 0.5 - ((f + k * 5) % 12);
        sparkle(x, y < 6 ? 6 : y, (f + k * 3) % 12 < 6 ? 2 : 1, "o", "p");
      }
    }
  }
  // 蓋
  const ly = 24 - open + creak;
  part(() => {
    poly([[10, ly], [60, ly], [64, ly + 9], [6, ly + 9]], (x, y) => (y < ly + 2 ? "4" : y > ly + 7 ? "1" : "3"));
    rect(6, ly + 9, 59, 3, "2");
    for (const x of [13, 33, 53]) rect(x, ly, 5, 12, (px, py) => (py < ly + 2 ? "G" : px < x + 1 ? "H" : "F"));
    for (const x of [15, 35, 55]) { dot(x, ly + 3, "J"); dot(x, ly + 8, "J"); }
  });
  // 箱
  part(() => {
    box(8, 36, 55, 19, "123");
    for (let y = 41; y < 54; y += 5) for (let x = 10; x < 60; x += 9) rect(x + (y % 2) * 4, y, 5, 1, "2");
  });
  part(() => {
    for (const x of [8, 58]) { box(x, 36, 5, 19, "0FG"); }
    for (const x of [8, 49]) rect(x, 36, 14, 4, "F");
    for (const x of [8, 49]) rect(x, 51, 14, 4, "F");
    rect(21, 36, 4, 19, "F"); rect(46, 36, 4, 19, "F");
  });
  for (const q of [[10, 38], [60, 38], [10, 52], [60, 52], [22, 38], [47, 38], [22, 52], [47, 52]]) dot(q[0], q[1], "J");
  part(() => { ell(35.5, 43, 5.5, 5.5, "FGHI"); ell(35.5, 43, 2.2, 2.2, "no"); rect(35, 43, 2, 4, "0"); });
  for (const x of [16, 55]) part(() => { ell(x, 46, 3.4, 4, "FGH"); ell(x, 46.5, 1.6, 2, "1"); }, "1");
  part(() => { rect(12, 55, 5, 3, "F"); rect(54, 55, 5, 3, "F"); });
  pole();
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nagamochi_chest_16bit;
},
function(){
const led_bulletin_16bit = (() => {
  // 電光掲示板
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 支柱
  part(() => { cyl(31, 42, 8, 19, "FGHI"); });
  part(() => { box(24, 59, 22, 5, "FGH"); });
  part(() => { box(27, 43, 16, 4, "FGH"); });
  // 上の雨よけと太陽電池
  part(() => {
    poly([[18, 7], [52, 7], [56, 13], [14, 13]], (x, y) => ((Math.round(x) % 6 === 0 || y === 10) ? "q" : "k"));
  });
  part(() => cyl(33, 12, 4, 5, "FGHI"));
  // 筐体
  part(() => box(6, 16, 59, 28, "FGH"));
  part(() => rect(9, 19, 53, 22, "0"), "1");
  // 絵柄（矢印と雨雲）
  const arrow = [
    ".......##......",
    ".......###.....",
    "##########.....",
    "###########....",
    "############...",
    "###########....",
    "##########.....",
    ".......###.....",
    ".......##......"];
  const cloud = [
    ".....####......",
    "...########....",
    "..##########...",
    ".#############.",
    "###############",
    ".#############."];
  const W = 52, scroll = Math.round(t * W);
  for (let cy = 0; cy < 10; cy++) {
    for (let cx = 0; cx < 26; cx++) {
      const sx = (cx + 6 + Math.round(t * 34)) % 34;
      let c = null;
      const ay = cy, ax = sx - 1;
      if (ax >= 0 && ax < 15 && ay >= 0 && ay < 9 && arrow[ay][ax] === "#") c = "o";
      const rx = sx - 18;
      if (rx >= 0 && rx < 15) {
        if (cy < 6 && cloud[cy][rx] === "#") c = "i";
        if (cy > 6 && (rx + 1) % 4 === (cy === 7 ? 2 : cy === 8 ? 1 : 0) && rx > 0 && rx < 14) c = "j";
      }
      const x = 10 + cx * 2, y = 20 + cy * 2;
      if (c) { dot(x, y, c === "o" ? "p" : c); dot(x + 1, y, c === "o" ? "o" : "h"); dot(x, y + 1, c === "o" ? "o" : "h"); dot(x + 1, y + 1, c === "o" ? "P" : "g"); }
      else dot(x, y, "F");
    }
  }
  for (const q of [[7, 17], [62, 17], [7, 41], [62, 41]]) dot(q[0], q[1], "J");
  const on = f % 12 < 6;
  part(() => ell(11, 11, 3.4, 3.4, on ? "Ooop" : "MMNO"));
  part(() => ell(59, 11, 3.4, 3.4, on ? "MMNO" : "Ooop"));
  rect(10, 14, 3, 2, "G"); rect(58, 14, 3, 2, "G");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return led_bulletin_16bit;
},
function(){
const throne_hall_carpet_16bit = (() => {
  // 赤絨毯の王座の間
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 壁と床
  rect(6, 6, 58, 34, (x, y) => ((Math.round(y) % 5 === 0 || (Math.round(x) + (Math.floor(y / 5) % 2) * 4) % 9 === 0) ? "F" : "G"));
  rect(6, 40, 58, 24, (x, y) => {
    const d = (x - 35) / (y - 30);
    return (Math.floor(d * 4 + 40) + (y > 52 ? 1 : y > 45 ? 0 : 1)) % 2 ? "H" : "I";
  });
  rect(6, 40, 58, 1, "F");
  // 中央の窓
  ell(35.5, 14, 6, 6, "0"); rect(30, 14, 12, 7, "0");
  ell(35.5, 14, 4.6, 4.6, "r"); rect(31, 14, 10, 6, "r");
  ell(34, 12, 2.4, 2, "s"); rect(35, 9, 1, 11, "2"); rect(31, 15, 10, 1, "2");
  // 窓の光
  const wide = Math.round(Math.sin(ph) * 1.5);
  shape(10, 18, 60, 60, (x, y) => {
    const l = 30 - (y - 17) * 0.75, r = 30 - (y - 17) * 0.45 + wide;
    const l2 = 40 + (y - 17) * 0.45 - wide, r2 = 40 + (y - 17) * 0.75;
    return ((x >= l && x <= r) || (x >= l2 && x <= r2)) && (x + y) % 2 === 0 ? "v" : null;
  }, "FGHI");
  // 段と絨毯
  part(() => { box(21, 41, 29, 3, "GIJ"); box(18, 44, 35, 3, "GIJ"); });
  poly([[29, 40], [42, 40], [55, 64], [16, 64]], (x, y) => {
    const hw = 6.5 + (y - 40) * 0.54, dx = Math.abs(x - 35.5);
    if (dx > hw - 1) return "n";
    if (dx > hw - 2.5) return "o";
    return y === 44 || y === 47 ? "a" : dx < hw * 0.45 ? "c" : "b";
  });
  // 玉座
  part(() => {
    poly([[28, 41], [28, 26], [31, 24], [35.5, 21], [40, 24], [43, 26], [43, 41]], (x, y) => (x < 30 ? "p" : x > 41 ? "n" : "o"));
  });
  part(() => { rect(31, 26, 10, 11, "b"); rect(32, 27, 4, 9, "c"); });
  for (const q of [[33, 29], [38, 29], [35, 32], [33, 35], [38, 35]]) dot(q[0], q[1], "o");
  for (const x of [28, 43]) ell(x, 25, 2.2, 2.2, "nop");
  ell(35.5, 22, 2, 2, "bde");
  part(() => { rect(25, 35, 5, 6, "n"); rect(42, 35, 5, 6, "n"); ell(27, 34.5, 2.8, 2.4, "nop"); ell(44, 34.5, 2.8, 2.4, "nop"); });
  part(() => { rect(30, 37, 12, 2, "d"); rect(30, 39, 12, 2, "o"); });
  // 垂れ幕
  for (const x of [18, 47]) {
    part(() => {
      for (let y = 9; y < 33; y++) {
        const d = y > 14 ? Math.round(Math.sin(y * 0.3 - ph * 2 + x) * 0.8) : 0;
        const notch = y > 28 ? y - 28 : 0;
        for (let i = 0; i < 7; i++) if (Math.abs(i - 3) >= notch - 1 || !notch) dot(x + i + d, y, i < 2 ? "c" : i > 4 ? "a" : "b");
      }
      rect(x - 1, 8, 9, 2, "o");
    });
    pix(x + 1, 16, ["o.o.o", "ooooo", ".ooo.", "..n.."]);
  }
  // 柱
  for (const q of [[13, 5, 41], [52, 5, 41], [6, 8, 56], [56, 8, 56]]) {
    const x = q[0], w = q[1], b = q[2];
    part(() => {
      cyl(x, 9, w, b - 9, "GHIJW");
      for (let i = x + 2; i < x + w - 1; i += 2) rect(i, 13, 1, b - 17, "H");
      box(x - (w > 6 ? 0 : 1), 6, w + (w > 6 ? 0 : 2), 4, "nop");
      box(x - (w > 6 ? 0 : 1), b - 3, w + (w > 6 ? 0 : 2), 4, "nop");
    });
  }
  rect(6, 6, 58, 3, "2"); rect(6, 8, 58, 1, "o");
  // 燭台
  for (const q of [[18, 48], [52, 48], [23, 37], [47, 37]]) {
    const x = q[0], y = q[1], big = y > 40;
    part(() => {
      rect(x - 1, y, 3, big ? 9 : 5, "n"); rect(x - 3, y + (big ? 9 : 5), 7, 2, "o");
      rect(x - 2, y - 1, 5, 2, "o"); rect(x - 1, y - (big ? 5 : 3), 3, big ? 4 : 2, "w");
    });
    const fl = (f + x) % 6, top = y - (big ? 6 : 4);
    part(() => pix(x - 1, top - 4, fl < 2 ? [".p.", ".o.", "opo", "OpO", ".O."] : fl < 4 ? ["p..", ".o.", "opo", "OpO", ".O."] : ["..p", ".oo", "opo", "OpO", ".O."]), "M");
    if (big) for (const s of [[-4, -3], [4, -3], [0, -12]]) if ((fl + s[0] + 6) % 3) glint(x + s[0], top + s[1], "Q");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return throne_hall_carpet_16bit;
},
function(){
const sea_stack_16bit = (() => {
  // 海に立つ奇岩
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 後ろの波
  part(() => {
    rect(8, 49, 55, 12, (x, y) => (y < 50 + Math.sin(x * 0.35 + ph * 2) * 1.5 ? null : "l"));
  }, "k");
  // 岩
  part(() => {
    poly([[18, 58], [21, 47], [20, 40], [25, 33], [23, 26], [27, 18], [30, 13], [39, 12], [45, 17], [44, 25], [48, 31], [46, 39], [51, 46], [53, 58]], (x, y) => {
      const n = Math.sin(x * 0.9 + Math.sin(y * 0.5) * 2) + Math.sin(y * 0.8 + x * 0.3);
      const v = x < 29 ? 3 : x < 38 ? 2 : 1;
      const k = v + (n > 1.1 ? 1 : n < -0.9 ? -1 : 0);
      return ["0", "1", "1", "2", "3", "4"][k];
    });
  });
  for (const q of [[[29, 22], [33, 30], [31, 39]], [[41, 27], [38, 36], [41, 47]], [[26, 42], [29, 48], [27, 55]]]) {
    line(q[0][0], q[0][1], q[1][0], q[1][1], "0"); line(q[1][0], q[1][1], q[2][0], q[2][1], "0");
    line(q[0][0] - 1, q[0][1], q[1][0] - 1, q[1][1], "3");
  }
  for (const q of [[22, 34, 8], [39, 33, 8], [24, 46, 6]]) { line(q[0], q[1], q[0] + q[2], q[1] + 1, "4"); line(q[0], q[1] + 1, q[0] + q[2], q[1] + 2, "1"); }
  // 頂の緑
  part(() => {
    ell(30, 14, 6.5, 4.5, "fghij");
    ell(40, 14, 6.5, 4.5, "fghi");
    ell(35, 10, 7, 5, "fghij");
    rect(27, 16, 2, 4, "g"); rect(43, 17, 2, 5, "g"); rect(34, 17, 2, 3, "h");
  }, "f");
  for (const q of [[30, 11], [37, 8], [40, 13], [27, 14], [34, 13]]) pix(q[0], q[1], ["j.j", ".i."]);
  // 手前の波
  part(() => {
    for (let x = 5; x <= 64; x++) {
      const top = Math.round(54 + Math.sin(x * 0.3 - ph * 3) * 2.4);
      const bot = 63 - (x < 8 ? (8 - x) * 2 : x > 61 ? (x - 61) * 2 : 0);
      for (let y = top; y <= bot; y++) {
        const d = y - top;
        dot(x, y, d < 1 ? "s" : d < 2 ? "r" : d < 4 ? "q" : (x + y * 3 + f) % 13 < 3 ? "q" : d < 7 ? "l" : "k");
      }
    }
  }, "k");
  // 砕ける白波
  const surge = (Math.sin(ph * 3) + 1) / 2;
  for (const s of [[19, -1], [52, 1]]) {
    const x = s[0], d = s[1];
    part(() => {
      ell(x, 55, 5 + surge * 2, 3 + surge * 2.4, "sJWW");
      ell(x + d * 5, 56, 3 + surge, 2 + surge * 1.4, "sWW");
      ell(x - d * 4, 56, 3.4, 2.4 + surge, "sWW");
    }, "q");
    for (let k = 0; k < 5; k++) {
      const u = (t * 3 + k / 5 + (d > 0 ? 0.3 : 0)) % 1;
      const px = x + d * (k * 2 - 2) + d * u * 6, py = 52 - Math.sin(u * Math.PI) * (6 + k % 3 * 3);
      glint(px, py, "W"); glint(px + 1, py, "s"); glint(px, py + 1, "r");
    }
  }
  for (let x = 28; x < 46; x += 3) ell(x, 55.5 + Math.sin(x + ph * 3), 2.2, 1.6, "sW");
  // 海鳥
  for (let k = 0; k < 3; k++) {
    const a = ph + k * Math.PI * 2 / 3;
    const x = Math.round(35 + Math.cos(a) * 24), y = Math.round(22 + Math.sin(a) * 9 + (k - 1) * 3);
    const up = (f + k * 3) % 12 < 6;
    const dir = Math.sin(a) > 0 ? -1 : 1;
    part(() => {
      pix(x - 5, y - 3, up ? ["JW.......WJ", ".WW.....WW.", "..WWW.WWW..", "....WWW....", ".....W....."] : ["...........", "....WWW....", "..WWWWWWW..", ".WW..W..WW.", "JW.......WJ"]);
      dot(x + dir * 2, y, "W"); dot(x + dir * 3, y, "P");
    }, "F");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sea_stack_16bit;
}
]);
