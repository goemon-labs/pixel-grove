window.pixelBatch("4831-16bit",[
function(){
const tip_jar_button_16bit = (() => {
  // 投げ銭を送る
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
  const k = f % 24;
  const press = k < 4 ? 2 : 0;
  const hit = k >= 16 && k < 22;
  const sq = hit ? [2, 1, -2, -1, 1, 0][k - 16] : 0;
  // 瓶
  const x0 = 35 - sq, w = 28 + sq * 2, top = 30 + sq;
  part(() => {
    poly([[x0 + 4, top], [x0 + w - 4, top], [x0 + w, top + 6], [x0 + w, 60], [x0 + w - 3, 63], [x0 + 3, 63], [x0, 60], [x0, top + 6]], (x, y) => x < x0 + 3 ? "s" : x > x0 + w - 4 ? "r" : "J");
  }, "K");
  const coins = [[42, 59], [50, 60], [57, 58], [46, 55], [54, 54], [40, 53], [49, 50], [57, 49]];
  for (const c of coins) part(() => { ell(c[0], c[1], 4.6, 3, "mnoop"); rect(c[0] - 1, c[1] - 1, 3, 1, "n"); }, "m");
  rect(x0 + 2, top + 8, 2, 18, "W"); rect(x0 + 2, top + 29, 2, 3, "W");
  part(() => {
    box(x0 + 3, top - 4, w - 6, 5, "HIJ");
    rect(x0 + 7, top - 3, w - 14, 2, "0");
  });
  // ボタン
  part(() => {
    const y = 48 + press;
    rect(8, y + 2, 22, 13, "R"); rect(6, y + 4, 26, 9, "R");
  });
  part(() => {
    const y = 46 + press;
    rect(8, y, 22, 13, "U"); rect(6, y + 2, 26, 9, "U");
    rect(9, y + 1, 20, 2, "V"); rect(8, y + 10, 22, 2, "T");
    pix(14, y + 3, [".ww.ww.", "wwwwwww", "wwwwwww", ".wwwww.", "..www..", "...w..."]);
    ell(25, y + 6, 3, 3, "mnop");
  }, "R");
  if (press) { sparkle(5, 44, 2, "T", "U"); sparkle(31, 43, 2, "T", "U"); }
  // ハート
  for (let n = 0; n < 2; n++) {
    const u = ((f + 6 + n * 12) % 24) / 24;
    const x = (n ? 53 : 37) + Math.round(2 * Math.sin(u * 7)), y = 21 - Math.round(u * 15);
    if (u < 0.85) part(() => pix(x, y, u < 0.15 ? ["U.U", "UUU", ".U."] : [".UU.UU.", "UXUUUUU", "UUUUUUU", ".TUUUT.", "..TUT..", "...T..."]), "R");
  }
  // 飛ぶ硬貨
  if (k >= 2 && k < 18) {
    const u = (k - 2) / 15;
    const x = 19 + 30 * u, y = (1 - u) * (1 - u) * 41 + 2 * u * (1 - u) * -6 + u * u * 30;
    const rx = [5.5, 4, 2, 4][f % 4];
    part(() => {
      ell(x, y, rx, 5.5, "mnoop");
      if (rx > 3) rect(x, y - 2, 1, 5, "n");
    });
    for (let n = 1; n < 5; n++) {
      const v = u - n * 0.055;
      if (v > 0) glint(19 + 30 * v, (1 - v) * (1 - v) * 41 - 12 * v * (1 - v) + v * v * 30, n < 3 ? "n" : "o");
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
return tip_jar_button_16bit;
},
function(){
const bouillabaisse_16bit = (() => {
  // ブイヤベース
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
  // 持ち手
  for (const x of [9, 61]) part(() => { ell(x, 41, 5, 6, "HHIJ"); ell(x, 41, 2, 3, "0"); });
  // 鍋の胴
  part(() => {
    rect(9, 36, 52, 27, (x, y) => {
      const u = (x - 35) / 26;
      if (y > 57 && Math.abs(x - 35) > 26 - (y - 57) * 1.4) return null;
      return pick("abcde", 0.95 - Math.abs(u + 0.3) * 0.72 - (y > 58 ? 0.2 : 0));
    });
  });
  rect(12, 55, 47, 2, "o", "abcde");
  rect(14, 46, 2, 7, "e"); rect(14, 43, 2, 2, "w");
  part(() => ell(35, 36, 28, 11.5, "GHIJ"));
  part(() => ell(35, 36, 25, 9.5, "M"), "F");
  ell(35, 37, 24, 8.6, "NOOPP", "M");
  // 白身魚の頭
  part(() => {
    poly([[14, 36], [16, 27], [22, 22], [30, 25], [33, 34], [29, 39], [18, 40]], (x, y) => y < 27 ? "J" : x < 20 ? "I" : "w");
    poly([[20, 22], [24, 17], [28, 24]], "H");
    ell(21, 29, 3.4, 3.4, "opp"); ell(21.5, 29, 1.7, 1.9, "0"); dot(21, 28, "W");
    line(27, 27, 29, 33, "H"); line(28, 27, 30, 33, "I");
    line(16, 35, 21, 37, "G");
  });
  // 海老
  part(() => {
    const pts = [[55, 39], [56, 33], [53, 28], [47, 26], [42, 29], [41, 33]];
    for (let k = 0; k < 5; k++) {
      part(() => seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4.6 - k * 0.6, 4 - k * 0.6, (x, y) => y < pts[k + 1][1] + 0.5 ? "e" : "d"), "b");
    }
    poly([[41, 32], [37, 37], [41, 36], [43, 39], [44, 33]], "O");
    ell(55, 36, 1.4, 1.4, "0");
  });
  const tw = Math.round(Math.sin(ph * 2) * 1.5);
  line(55, 34, 61 + tw, 22, "d"); line(54, 32, 56 + tw, 19, "c");
  // 黒い二枚貝
  const clam = (x, y, open) => {
    part(() => {
      if (open > 0.3) {
        ell(x, y - open, 5.8, 3, "0FGF");
        ell(x, y - open + 1.2, 4.4, 1.7, "uvw");
        ell(x, y + 1, 4.6, 2.3, "OPQ");
      }
      ell(x, y + 3, 6, 3.3, "0FFGH");
      line(x - 4, y + 3, x - 1, y + 2, "H");
    });
  };
  const op = o => Math.max(0, Math.min(1, Math.sin(ph + o) * 2 + 0.5)) * 4;
  clam(36, 35, op(0));
  clam(23, 41, op(2.2));
  clam(48, 41, op(4.3));
  // 香草
  for (const q of [[33, 42], [42, 35], [52, 44], [15, 40], [38, 44]]) { pix(q[0], q[1], ["h.i", ".h."]); }
  part(() => rect(9, 45, 0, 0, "a"));
  steam(27, 22, 17, t * 2, 0);
  steam(38, 26, 20, t * 2 + 0.4, 2);
  steam(48, 20, 14, t * 2 + 0.7, 4);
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
return bouillabaisse_16bit;
},
function(){
const matamata_turtle_16bit = (() => {
  // マタマタ亀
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
  const reach = Math.max(0, Math.sin(ph - 0.6));
  const hx = 25 - Math.round(reach * 6);
  const suck = f >= 8 && f < 30;
  const bob = Math.round(Math.sin(ph * 2) * 0.6);
  const leg = Math.round(Math.sin(ph * 2) * 1.5);
  // 尾と奥脚
  seg(57, 47, 64, 50 + leg * 0.5, 2.5, 0.6, "2");
  seg(37, 46, 34 - leg, 57, 3.6, 3, "1");
  seg(52, 46, 55 + leg, 57, 3.6, 3, "1");
  // 首
  part(() => {
    seg(34, 43 + bob, hx + 6, 41 + bob, 5.8, 4.6, (x, y) => y < 41 ? "4" : y > 44 ? "2" : "3");
    for (let x = hx + 9; x < 33; x += 4) {
      pix(x, 46 + bob, ["55", ".u"]);
      dot(x + 1, 37 + bob, "2"); dot(x, 36 + bob, "4");
    }
    line(hx + 6, 43 + bob, 32, 45 + bob, "u");
  });
  // 手前脚
  for (const q of [[33, 30, -1], [52, 56, 1]]) {
    part(() => {
      const fx = q[1] + leg * q[2];
      seg(q[0] + 4, 49, fx, 59, 4.6, 3.6, "2345");
      for (let k = -1; k <= 1; k++) rect(fx + k * 3 - 1, 62, 2, 2, "u");
    });
  }
  // 甲羅
  part(() => {
    poly([[28, 47], [30, 36], [33, 27], [37, 30], [40, 21], [45, 27], [50, 19], [55, 29], [59, 27], [60, 36], [64, 45], [60, 49], [46, 52], [33, 51]], (x, y) => {
      const v = (44 - x) * 0.012 + (38 - y) * 0.028 + 0.5;
      return pick("12234", v);
    });
  });
  for (const q of [[36, 36, 33, 27], [45, 33, 40, 22], [54, 34, 50, 20], [58, 37, 59, 28]]) {
    poly([[q[0] - 5, q[1] + 4], [q[2], q[3]], [q[0] + 5, q[1] + 4], [q[0], q[1] + 7]], (x, y) => x < q[0] - (q[0] - q[2]) * 0.5 ? "4" : "2");
    line(q[2], q[3] + 1, q[0], q[1] + 7, "5");
    line(q[0] - 5, q[1] + 4, q[0], q[1] + 7, "1");
    line(q[0] + 5, q[1] + 4, q[0], q[1] + 7, "1");
  }
  part(() => {
    for (let k = 0; k < 6; k++) ell(33 + k * 5.6, 48 + Math.sin(k / 5 * Math.PI) * 2.5, 3.4, 2.8, "1345");
  }, "1");
  for (const q of [[39, 43], [48, 42], [56, 41], [33, 40]]) pix(q[0], q[1], ["hi.", ".gh"]);
  // 頭（枯れ葉形）
  part(() => {
    poly([[hx - 7, 40 + bob], [hx - 2, 37 + bob], [hx + 7, 31 + bob], [hx + 8, 35 + bob], [hx + 13, 35 + bob], [hx + 10, 40 + bob], [hx + 13, 45 + bob], [hx + 6, 46 + bob], [hx + 4, 49 + bob], [hx - 1, 45 + bob]], (x, y) => y < 39 + bob ? "4" : y > 43 + bob ? "2" : "3");
    line(hx - 3, 40 + bob, hx + 10, 37 + bob, "5");
    line(hx + 2, 39 + bob, hx + 6, 34 + bob, "2");
    line(hx + 3, 40 + bob, hx + 10, 43 + bob, "2");
    seg(hx - 6, 40 + bob, hx - 12, 39 + bob, 1.4, 1, "3");
    dot(hx - 12, 39 + bob, "1");
  });
  rect(hx - 1, 39 + bob, 3, 3, "Q"); rect(hx, 39 + bob, 2, 2, "0"); dot(hx, 39 + bob, "W");
  const open = suck && f % 6 < 4 ? 2 : 0;
  line(hx - 6, 43 + bob, hx + 5, 44 + bob + open, "1");
  if (open) { line(hx - 5, 44 + bob, hx + 2, 45 + bob, "a"); line(hx - 3, 45 + bob, hx + 1, 46 + bob, "a"); }
  // 小魚
  const u = f < 30 ? f / 30 : -1;
  const fish = (x, y, s) => part(() => {
    ell(x, y, 4.2 * s, 2.6 * s, "lqrs");
    poly([[x - 3 * s, y], [x - 6 * s, y - 3 * s], [x - 6 * s, y + 3 * s]], "q");
    dot(x + 2 * s, y - 1, "0");
  });
  if (u >= 0) {
    const s = u > 0.8 ? 0.65 : 1;
    fish(10 + u * u * (hx - 14), 53 - u * u * (8 - bob) + Math.round(Math.sin(f) * 0.8), s);
  } else if (f > 34) fish(10, 53 + Math.round(Math.sin(ph * 4)), Math.min(1, (f - 34) / 6 + 0.4));
  if (suck) {
    for (let k = 0; k < 3; k++) {
      const x = hx - 13 - ((k * 5 - f * 2 + 600) % 14);
      if (x > 2) { glint(x, 43 + k * 3 - 2, "r"); glint(x + 1, 43 + k * 3 - 2, "s"); }
    }
  }
  for (let k = 0; k < 3; k++) {
    const u2 = (t * 2 + k / 3) % 1;
    const x = 14 + k * 4, y = 30 - u2 * 18;
    glint(x, y, "r"); glint(x + 1, y, "r"); glint(x, y + 1, "r"); glint(x + 1, y + 1, "s");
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
return matamata_turtle_16bit;
},
function(){
const barong_16bit = (() => {
  // 聖獣バロン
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
  const clack = [0, 1, 3, 5, 5, 3, 0, 0][f % 8] * (f % 24 < 16 ? 1 : 0);
  const sw = Math.round(Math.sin(ph * 2) * 1.5);
  // 白いふさ毛
  const tufts = [[14, 34], [56, 34], [12, 44], [58, 44], [16, 53], [54, 53], [23, 58], [47, 58], [35, 59]];
  tufts.forEach((q, k) => {
    const d = Math.round(Math.sin(ph * 2 + k) * 1.2);
    part(() => {
      ell(q[0], q[1], 8, 7, "HIJwW");
      seg(q[0], q[1] + 3, q[0] + (q[0] - 35) * 0.12 + d, q[1] + 8, 4, 0.7, "J");
      line(q[0] - 2, q[1], q[0] - 1 + d, q[1] + 6, "I");
      line(q[0] + 3, q[1] - 1, q[0] + 3 + d, q[1] + 4, "I");
    }, "H");
  });
  // 耳飾り
  for (const s of [-1, 1]) {
    part(() => {
      const x = 35 + s * 22;
      poly([[x - s * 6, 20], [x + s * 6, 14], [x + s * 4, 22], [x + s * 8, 25], [x + s * 2, 28], [x + s * 3, 35], [x - s * 6, 31]], (px, py) => py < 24 ? "o" : "n");
      ell(x, 24, 3, 3, "abde");
      ell(x + sw * 0.5, 38, 2.2, 3, "nop");
    });
  }
  // 冠
  part(() => {
    for (let k = -3; k <= 3; k++) {
      const x = 35 + k * 6.5, y = 6 + Math.abs(k) * 2.6;
      part(() => { poly([[x - 4, 22], [x - 3, y + 5], [x, y], [x + 3, y + 5], [x + 4, 22]], (px) => px < x ? "o" : "n"); ell(x, y + 6, 1.6, 2, k % 2 ? "Zyz" : "bde"); }, "m");
    }
    poly([[17, 25], [21, 17], [49, 17], [53, 25]], (x, y) => y < 20 ? "p" : "o");
    rect(19, 22, 33, 2, "c");
  });
  // 顔
  part(() => {
    ell(35, 34, 17, 13.5, "abccde");
    rect(22, 40, 27, 5, "c");
  });
  // 下あご
  rect(22, 44, 27, 5 + clack, "0");
  rect(29, 46 + clack, 13, 3, "R");
  part(() => {
    poly([[20, 46 + clack], [25, 49 + clack], [46, 49 + clack], [51, 46 + clack], [49, 53 + clack], [42, 56 + clack], [28, 56 + clack], [21, 53 + clack]], (x, y) => y > 53 + clack ? "a" : "c");
    for (let x = 27; x <= 43; x += 4) rect(x, 48 + clack, 3, 2, "w");
    for (const x of [23, 46]) poly([[x - 1, 49 + clack], [x + 3, 49 + clack], [x + 1, 43 + clack]], "w");
    rect(27, 54 + clack, 17, 1, "o");
  });
  part(() => {
    for (let x = 23; x <= 45; x += 4) rect(x, 44, 3, 3, "w");
    for (const x of [24, 45]) poly([[x - 2, 44], [x + 3, 44], [x + 0.5, 51]], "w");
    rect(20, 42, 31, 2, "o");
  });
  // 鼻と目
  part(() => { ell(35, 37.5, 7, 4.5, "bcde"); }, "a");
  ell(32, 38, 1.6, 1.4, "0"); ell(38, 38, 1.6, 1.4, "0");
  for (const s of [-1, 1]) {
    const x = 35 + s * 8.5;
    part(() => ell(x, 30, 6, 5.5, "uwW"));
    ell(x - s * 0.5 + sw * 0.6, 30.5, 2.8, 2.8, "0");
    ell(x - s * 0.5 + sw * 0.6, 30.5, 1.6, 1.6, "O");
    dot(x - s + sw * 0.6, 29, "W");
    seg(x - s * 6, 23, x, 24, 1.2, 1.8, "o"); seg(x, 24, x + s * 7, 21.5, 1.8, 0.8, "o");
    line(x - 4, 25, x + 4, 25, "0");
  }
  // 鏡の飾り
  const mirrors = [[35, 20], [24, 20.5], [46, 20.5]];
  part(() => { for (const m of mirrors) ell(m[0], m[1], 3, 3, "qrsW"); }, "m");
  const which = (f >> 3) % 6;
  const sp = [[35, 19], [23, 20], [46, 20], [13, 23], [57, 23], [35, 12]][which];
  sparkle(sp[0], sp[1], [1, 2, 3, 4, 4, 3, 2, 1][f % 8], "p", "W");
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
return barong_16bit;
},
function(){
const fur_anorak_16bit = (() => {
  // 毛皮縁のアノラック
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
  const sw = Math.sin(ph * 2);
  // 袖
  for (const s of [-1, 1]) {
    part(() => {
      seg(35 + s * 14, 33, 35 + s * 22, 51, 6.5, 5.4, s < 0 ? "d" : "c");
      line(35 + s * 15, 37, 35 + s * 20, 50, s < 0 ? "e" : "b");
    });
    part(() => {
      seg(35 + s * 21.5, 48, 35 + s * 23.5, 52, 5.6, 5.6, (x, y) => (Math.round(x + y) % 4 < 2 ? "w" : "J"));
      seg(35 + s * 22.5, 50, 35 + s * 23, 51, 5.4, 5.4, (x, y) => (Math.round(x) % 3 === 0 ? "l" : "w"));
    });
    part(() => ell(35 + s * 23, 56, 4, 3.6, "1234"));
  }
  // 胴
  part(() => {
    poly([[22, 29], [48, 29], [52, 42], [53, 63], [17, 63], [18, 42]], (x, y) => x < 25 ? "e" : x > 46 ? "b" : x > 38 ? "c" : "d");
  });
  // 裾の刺繍帯
  rect(17, 52, 37, 8, "w");
  rect(17, 52, 37, 1, "l"); rect(17, 59, 37, 1, "l");
  for (let x = 19; x < 52; x += 6) pix(x, 54, ["..q..", ".qcq.", "qcocq", ".qcq."]);
  rect(34, 34, 2, 29, "a"); rect(34, 36, 2, 3, "o");
  for (const x of [23, 40]) { rect(x, 43, 8, 2, "a"); rect(x, 45, 8, 1, "e"); }
  // フード
  part(() => ell(35, 21, 18, 16, "abcde"));
  const fur = [];
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * Math.PI * 2;
    fur.push([35 + Math.cos(a) * 14, 23.5 + Math.sin(a) * 13, a, k]);
  }
  part(() => {
    for (const q of fur) {
      const w = Math.sin(ph * 2 + q[3] * 1.3);
      const low = q[1] > 22;
      ell(q[0], q[1], 4.2, 4, low ? "tuvw" : "uvwWW");
      seg(q[0], q[1], q[0] + Math.cos(q[2]) * 3 + w * 1.2, q[1] + Math.sin(q[2]) * 3, 2, 0.5, low ? "u" : "v");
      line(q[0], q[1], q[0] + Math.cos(q[2]) * 2 + w * 0.8, q[1] + Math.sin(q[2]) * 2, "u");
    }
  });
  part(() => ell(35, 23, 10.5, 10.5, "0"), "2");
  ell(35, 25, 8, 7, "a0000", "0");
  // ひも
  for (const s of [-1, 1]) {
    const x = 35 + s * 4, d = Math.round(sw * 1.4);
    line(x, 36, x + d, 45, "w");
    part(() => ell(x + d, 47, 2.4, 2.4, "uwW"));
  }
  // 雪
  const xs = [8, 13, 60, 56, 10, 61, 20, 50, 8, 58];
  for (let k = 0; k < xs.length; k++) {
    const u = (t + k * 0.137) % 1;
    const x = xs[k] + Math.round(Math.sin(u * 9 + k) * 2), y = 7 + u * 54;
    if (k % 3 === 0) sparkle(x, y, 2, "r", "q");
    else { glint(x, y, "r"); glint(x + 1, y, "s"); glint(x, y + 1, "q"); glint(x + 1, y + 1, "r"); }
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
return fur_anorak_16bit;
},
function(){
const khao_man_gai_16bit = (() => {
  // カオマンガイ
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
  // 皿
  part(() => { ell(35, 48, 30, 14.5, "IJJW"); });
  ell(35, 47, 26, 11.5, "IIJ");
  ell(35, 46.5, 25, 10.5, "WWW");
  // ご飯
  part(() => {
    ell(24, 40, 15, 12, "uvwWW");
    rect(10, 41, 29, 6, "v", "uvwW");
    for (let k = 0; k < 28; k++) {
      const x = 13 + (k * 13) % 23, y = 32 + (k * 7) % 15;
      shape(x, y, x + 1, y, () => (k % 3 ? "u" : "W"), "uvwW");
    }
  }, "t");
  // きゅうり
  for (let k = 0; k < 4; k++) {
    const x = 13 + k * 7.5, y = 51 + Math.sin(k / 3 * Math.PI) * 3;
    part(() => {
      ell(x, y, 5.2, 4.6, "g");
      ell(x, y, 4, 3.5, "j");
      ell(x, y, 2.3, 2, "v");
      dot(x - 1, y, "i"); dot(x + 1, y - 1, "i"); dot(x, y + 1, "i");
    });
  }
  // 蒸し鶏
  for (let k = 0; k < 5; k++) {
    const x = 33 + k * 5.6, y = 38 + k * 1.5;
    part(() => {
      poly([[x - 2, y - 8], [x + 4, y - 7], [x + 7, y + 7], [x + 2, y + 11], [x - 3, y + 9]], (px, py) => px < x + 1 ? "w" : "v");
      poly([[x - 3, y - 6], [x - 1, y - 9], [x + 4, y - 8], [x + 5, y - 4], [x + 2, y - 6]], "Q");
      line(x, y - 2, x + 2, y + 7, "u"); line(x - 1, y + 3, x, y + 7, "u");
    }, "3");
  }
  // かけたれ
  const run = Math.round(Math.sin(ph) * 1.5 + 1.5);
  part(() => {
    seg(34, 37, 42, 38, 2, 2.4, "2"); seg(42, 38, 51, 42, 2.4, 1.8, "2");
    seg(38, 39, 39, 43 + run, 1.3, 1.2, "2");
    seg(47, 41, 48, 47 + run, 1.3, 1.4, "2");
  }, "1");
  line(35, 36, 41, 37, "4"); line(43, 37, 49, 40, "3"); dot(37, 36, "5");
  // たれの小さじ
  part(() => {
    seg(50, 17, 62, 7, 1.6, 1.6, "HIJ"[1]);
    ell(46, 20, 7.5, 5, "GHIJ");
    ell(46, 19, 5.5, 2.8, "123");
  });
  const dy = (f % 12) / 12;
  line(41, 22, 41, 24, "2");
  part(() => ell(41, 25 + dy * dy * 9, 1.4, 2.2, "234"), "1");
  // 香菜
  part(() => { pix(29, 31, [".ii..", "ijhi.", ".hghi", "..h.."]); }, "f");
  pix(56, 50, ["c.", ".d"]); pix(59, 46, ["d"]);
  steam(14, 27, 17, t * 2, 0);
  steam(26, 23, 18, t * 2 + 0.45, 2);
  steam(60, 33, 14, t * 2 + 0.7, 4);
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
return khao_man_gai_16bit;
},
function(){
const ekiben_vendor_16bit = (() => {
  // 駅弁の立ち売り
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
  const bob = Math.round(Math.sin(ph * 4) * 0.8);
  const up = Math.round(Math.sin(ph * 2) * 2);
  // 脚
  for (const x of [23, 33]) {
    part(() => rect(x, 53, 7, 8, "k"));
    part(() => ell(x + 3, 61.5, 5, 2.6, "1223"));
  }
  // 法被
  part(() => {
    poly([[20, 30 + bob], [39, 30 + bob], [44, 55], [15, 55]], (x, y) => x > 36 ? "k" : "l");
    poly([[25, 30 + bob], [34, 30 + bob], [29.5, 40 + bob]], "w");
    rect(25, 30, 2, 25, "w"); rect(33, 30, 2, 25, "v");
  });
  // 左腕（箱を支える）
  part(() => seg(21, 33 + bob, 12, 43 + bob, 4.4, 3.8, "klq"));
  // 挙げた腕と弁当
  part(() => seg(39, 34 + bob, 52, 30 + up, 4.6, 3.8, "klq"));
  part(() => seg(52, 30 + up, 53, 23 + up, 2.8, 2.6, "789"));
  part(() => {
    box(46, 11 + up, 17, 10, "uvw");
    rect(52, 11 + up, 5, 10, "c"); rect(53, 11 + up, 1, 10, "e");
    rect(46, 14 + up, 17, 2, "d");
  });
  part(() => ell(53, 22 + up, 3.6, 2.8, "789"));
  // 頭
  part(() => ell(29, 20 + bob, 12, 11, "789"));
  rect(17, 18 + bob, 3, 7, "1"); rect(39, 18 + bob, 3, 7, "1");
  // 帽子
  part(() => {
    ell(29, 12.5 + bob, 12.5, 8, "klqr");
    rect(16, 13 + bob, 27, 4, "l");
    rect(17, 13 + bob, 25, 1, "o");
  });
  part(() => { ell(29, 17.5 + bob, 14, 2.6, "Fkl"); });
  ell(29, 10 + bob, 2.4, 2.4, "nop");
  // 顔
  const blink = f % 24 === 20 || f % 24 === 21;
  for (const x of [23, 33]) {
    if (blink) rect(x, 23 + bob, 3, 1, "0");
    else { rect(x, 21 + bob, 3, 4, "0"); dot(x, 21 + bob, "W"); }
  }
  rect(20, 25 + bob, 3, 2, "U"); rect(36, 25 + bob, 3, 2, "U");
  const shout = f % 12 < 7;
  if (shout) { ell(29.5, 27.5 + bob, 3, 2.6, "a"); rect(28, 28 + bob, 3, 1, "d"); }
  else line(28, 27 + bob, 31, 27 + bob, "a");
  // 首紐
  line(22, 30 + bob, 15, 42 + bob, "c"); line(23, 30 + bob, 16, 42 + bob, "a");
  line(36, 30 + bob, 44, 42 + bob, "c"); line(37, 30 + bob, 45, 42 + bob, "a");
  // 木箱と弁当の山
  const stack = (x, y, c, c2) => part(() => { box(x, y, 12, 5, c); rect(x + 5, y, 2, 5, c2); });
  stack(17, 37 + bob, "uvw", "h"); stack(31, 37 + bob, "uvw", "c");
  stack(17, 41 + bob, "abd", "o"); stack(31, 41 + bob, "1tu", "l");
  part(() => {
    box(11, 45 + bob, 38, 11, "234");
    rect(12, 50 + bob, 36, 1, "2");
    rect(14, 46 + bob, 2, 9, "5"); rect(44, 46 + bob, 2, 9, "5");
    ell(30, 50.5 + bob, 5, 4, "wwW"); ell(30, 50.5 + bob, 2, 1.8, "c");
  });
  for (const x of [13, 46]) part(() => ell(x, 45 + bob, 3, 2.6, "789"));
  // 呼び声の線
  if (shout) {
    const d = f % 12 < 3 ? 0 : 2;
    for (const s of [[14, 22, -1, -0.7], [13, 27, -1, 0], [15, 32, -1, 0.6]]) {
      for (let k = d; k < d + 6; k++) {
        const x = s[0] + s[2] * k, y = s[1] + s[3] * k;
        glint(x, y, "O"); glint(x, y + 1, "M");
      }
    }
  }
  if (f % 24 < 12) sparkle(62, 8 + up, f % 6 < 3 ? 2 : 1, "o", "p");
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
return ekiben_vendor_16bit;
},
function(){
const magdeburg_hemispheres_16bit = (() => {
  // マグデブルクの半球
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
  const tug = Math.max(0, Math.sin(ph * 2));
  const sh = tug > 0.6 ? (f % 2 ? 1 : -1) : 0;
  const pull = Math.round(tug * 2);
  const cy = 34 + sh;
  // 輪と綱
  for (const s of [-1, 1]) {
    const rx = 35 + s * (13.5 + pull * 0.5);
    const hx = 35 + s * (25 + pull);
    part(() => { ell(rx, cy, 3.6, 4.8, "mnop"); ell(rx, cy, 1.4, 2.4, "0"); });
    part(() => {
      for (let k = 0; k < 2; k++) {
        const y1 = k ? cy + 9 : cy - 9;
        seg(rx + s * 3, cy, hx, y1 * (tug * 0.25) + cy * (1 - tug * 0.25), 1.4, 1.4, (x, y) => ((Math.round(x * s + y) % 3 === 0) ? "t" : "u"));
      }
    });
    part(() => {
      seg(hx + s * 0.5, cy - 11, hx + s * 0.5, cy + 11, 2.6, 2.6, "1234");
      rect(hx - 2, cy - 4, 5, 2, "o"); rect(hx - 2, cy + 3, 5, 2, "o");
    });
  }
  // 半球
  part(() => {
    ell(35, cy, 12, 16, "mmnnoop");
  });
  rect(34, cy - 16, 3, 33, "1");
  rect(31, cy - 15, 3, 31, "o", "mnop");
  rect(37, cy - 15, 3, 31, "n", "mnop");
  for (let k = -2; k <= 2; k++) {
    for (const x of [32, 38]) { dot(x, cy + k * 6, "p"); dot(x, cy + k * 6 + 1, "m"); }
  }
  ell(28, cy - 7, 2.2, 4, "p"); rect(27, cy - 10, 2, 3, "W"); dot(28, cy - 2, "p");
  // 排気弁
  part(() => { rect(33, cy + 16, 5, 7, "n"); rect(31, cy + 23, 9, 3, "o"); });
  const gl = f % 24 < 12 ? f % 12 : -1;
  if (gl >= 0) sparkle(27 + gl * 1.4, cy + 8 - gl, gl < 3 || gl > 8 ? 1 : 2, "p", "W");
  // 台座
  part(() => { poly([[22, 61], [48, 61], [51, 64], [19, 64]], (x, y) => y < 62 ? "4" : "2"); });
  // 引っ張りの矢印
  if (tug > 0.2) {
    for (const s of [-1, 1]) {
      const x = 35 + s * (23 + pull), y = 14;
      for (let k = 0; k < 7; k++) { glint(x + s * k - s * 2, y, "c"); glint(x + s * k - s * 2, y + 1, "a"); }
      for (let k = 1; k < 4; k++) { glint(x + s * (4 - k), y - k, "c"); glint(x + s * (4 - k), y + 1 + k, "a"); }
    }
  }
  if (tug > 0.7) {
    for (const d of [-1, 1]) {
      const y = cy + d * 21;
      line(30, y, 28, y + d * 3, "o"); line(40, y, 42, y + d * 3, "o");
    }
    sparkle(35, cy - 23, 2 + (f % 2), "o", "p");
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
return magdeburg_hemispheres_16bit;
},
function(){
const portable_oxygen_cart_16bit = (() => {
  // 携帯酸素ボンベの台車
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
  const sw = Math.round(Math.sin(ph * 2));
  // 手引きの支柱
  part(() => {
    seg(15, 10, 22, 55, 1.8, 1.8, "GHIJ");
    seg(31, 10, 36, 55, 1.8, 1.8, "GHIJ");
    seg(15, 10, 31, 10, 2.4, 2.4, "0FG");
  });
  part(() => { seg(19, 34, 34, 34, 1.3, 1.3, "H"); seg(21, 55, 40, 57, 2, 2, "FGHI"); });
  // ボンベ
  part(() => {
    ell(30, 25, 9.5, 7, "fghij");
    cyl(21, 25, 19, 31, "fghij");
  });
  rect(21, 33, 19, 11, "w"); rect(37, 33, 3, 11, "u");
  ell(28, 38.5, 4, 4, "klq"); ell(28, 38.5, 2, 2, "W");
  rect(34, 36, 3, 1, "H"); rect(34, 39, 3, 1, "H");
  rect(23, 25, 2, 7, "j"); rect(23, 46, 2, 8, "j");
  part(() => rect(21, 47, 19, 3, "F"));
  // 調整器
  part(() => { cyl(27, 14, 7, 5, "GHIJ"); box(25, 11, 11, 5, "GHI"); });
  part(() => { ell(39, 14, 5, 5, "IJW"); });
  const a = -0.6 + Math.sin(ph) * 0.8;
  line(39, 14, 39 + Math.sin(a) * 3, 14 - Math.cos(a) * 3, "c"); dot(39, 14, "0");
  // 車輪
  for (const x of [18, 40]) {
    part(() => { ell(x, 57, 7, 7, "0FFG"); ell(x, 57, 3.6, 3.6, "IJ"); ell(x, 57, 1.4, 1.4, "G"); });
  }
  // 細い管とカニューレ
  const tube = [[32, 16], [41, 26], [45, 40], [52, 45], [58, 40], [56, 31 + sw], [51, 27 + sw]];
  part(() => {
    for (let k = 0; k < tube.length - 1; k++) seg(tube[k][0], tube[k][1], tube[k + 1][0], tube[k + 1][1], 1, 1, "r");
  }, "k");
  part(() => {
    seg(46, 25 + sw, 57, 25 + sw, 1.5, 1.5, "s");
    seg(46, 25 + sw, 45, 30 + sw, 1.2, 1, "r"); seg(57, 25 + sw, 59, 31 + sw, 1.2, 1, "r");
    rect(48, 20 + sw, 2, 5, "s"); rect(53, 20 + sw, 2, 5, "s");
  }, "k");
  // 空気の粒
  for (let k = 0; k < 6; k++) {
    const u = (t * 3 + k / 6) % 1;
    const x = (k % 2 ? 54 : 49) + Math.sin(u * 6 + k) * 2 + (k % 2 ? u * 7 : -u * 4), y = 18 + sw - u * 13;
    if (u < 0.55) sparkle(x, y, 1, "q", "s");
    else { glint(x, y, "r"); glint(x + 1, y, "q"); glint(x, y + 1, "q"); }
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
return portable_oxygen_cart_16bit;
},
function(){
const knee_joint_16bit = (() => {
  // 膝関節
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
  const bend = (1 - Math.cos(ph)) / 2;
  const a = bend * 0.95;
  const jx = 30, jy = 35;
  const R = (x, y) => [jx + (x - jx) * Math.cos(a) - (y - jy) * Math.sin(a), jy + (x - jx) * Math.sin(a) + (y - jy) * Math.cos(a)];
  // 大腿骨
  part(() => {
    seg(27, 10, 29, 25, 6, 5.6, "tuvwW");
    ell(27, 9, 8.5, 4, "uvwW");
    ell(25, 28, 9, 7, "tuvwW");
    ell(35, 28.5, 8, 6.5, "tuvwW");
  });
  // 大腿骨側の軟骨
  shape(14, 29, 46, 37, (x, y) => (y > 31.5 - (x - 30) * (x - 30) * 0.02 ? (y > 33.5 ? "q" : x < 29 ? "s" : "r") : null), "tuvwW");
  // 脛の骨と腓骨
  xf(a, jx, jy);
  part(() => {
    seg(20, 46, 21, 59, 2.4, 2.4, "tuvw");
    ell(21, 60, 3, 2.6, "tuvw");
    seg(30, 45, 30, 58, 5.4, 4.8, "tuvwW");
    ell(30, 44, 13, 5, "tuvwW");
    ell(30, 59, 7, 3.6, "uvwW");
  });
  part(() => {
    ell(23.5, 40.2, 7.5, 2.4, "qrs");
    ell(36.5, 40.2, 7.5, 2.4, "lqr");
  });
  xf();
  // 十字の靱帯
  const c1 = [26, 33], c2 = R(35, 41), d1 = [34, 33], d2 = R(25, 41);
  part(() => seg(d1[0], d1[1], d2[0], d2[1], 1.3, 1.3, "R" + "TU"), "R");
  part(() => seg(c1[0], c1[1], c2[0], c2[1], 1.4, 1.4, "TUV"), "R");
  // 内側の靱帯
  const m1 = [19, 26], m2 = R(19, 48);
  part(() => {
    const mx = (m1[0] + m2[0]) / 2 - 2.5 + bend, my = (m1[1] + m2[1]) / 2;
    seg(m1[0], m1[1], mx, my, 1.8, 2, "TUVX"); seg(mx, my, m2[0], m2[1], 2, 1.8, "TUVX");
  }, "R");
  // 膝のお皿と腱
  const k = [47 - Math.round(bend * 2), 29 + Math.round(bend * 5)];
  const top = [34, 14], low = R(35, 50);
  part(() => {
    seg(top[0], top[1], k[0], k[1] - 5, 1.6, 2, "TUV");
    seg(k[0], k[1] + 5, low[0], low[1], 2, 1.6, "TUV");
  }, "R");
  part(() => ell(k[0], k[1], 4.2, 7, "tuvwW"));
  // 動きの弧
  for (let n = 0; n < 9; n++) {
    const b = 1.3 - n * 0.09;
    const x = jx + 28 * Math.cos(b), y = jy + 28 * Math.sin(b);
    if (x < 62 && y < 62) { glint(x, y, n < 4 ? "q" : "r"); glint(x + 1, y, "r"); }
  }
  if (bend > 0.85) sparkle(55, 33, 2 + (f % 4 < 2 ? 1 : 0), "o", "p");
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
return knee_joint_16bit;
}
]);
