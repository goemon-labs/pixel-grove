window.pixelBatch("3081-16bit",[
function(){
const chabudai_table_16bit = (() => {
  // ちゃぶ台
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3e140c", b: "#5f2113", c: "#842f1b", d: "#a8452a", e: "#c9613b", f: "#e6845a", g: "#ffb68a",
    W: "#fff0dc", m: "#8a6a2a", n: "#d9b24a", o: "#fff0a0"
  };
  const N = 48;
  function scene(f) {
    const sweep = -30 + 110 * f / N;
    // 脚
    const leg = (x0, y0, x1, y1, r, back) => {
      seg(x0, y0, x1, y1, r, r * 0.8, (lx, ly, x, y, t) => (back ? (lx < x0 ? "b" : "a") : (lx < (x0 + x1) / 2 - 0.5 ? "d" : lx < (x0 + x1) / 2 + 1 ? "c" : "b")));
      ell(x1, y1 + 0.5, r * 0.9, r * 0.55, back ? "ab" : "abc");
    };
    leg(24, 40, 21, 55, 2.1, true);
    leg(44, 40, 47, 55, 2.1, true);
    leg(16, 38, 9, 61, 3, false);
    leg(52, 38, 59, 61, 3, false);
    // 脚の留め金
    dot(16, 41, "n"); dot(17, 41, "n"); dot(51, 41, "n"); dot(52, 41, "n");
    // 天板の厚み
    ell(34, 33, 29, 12.5, "a");
    rect(5, 27, 58, 6, (lx, ly) => {
      const nx = (lx - 34) / 29;
      if (Math.abs(nx) > 1) return null;
      return Math.abs(nx) > 0.97 ? "b" : (nx < -0.5 ? "d" : nx < 0.3 ? "c" : "b");
    });
    ell(34, 33, 29, 12.5, "abbc", "a");
    // 天板
    const CX = 34, CY = 27, RX = 29, RY = 13.5;
    shape(CX - RX, CY - RY, CX + RX, CY + RY, (lx, ly, x, y) => {
      const nx = (lx - CX) / RX, ny = (ly - CY) / RY;
      const d2 = nx * nx + ny * ny;
      if (d2 >= 1) return null;
      const d = Math.sqrt(d2);
      // 縁の面取り
      if (d > 0.93) return nx + ny * 0.6 < 0 ? "g" : "d";
      const lit = -0.4 * nx - 0.5 * ny + 0.5;
      let k = lit > 0.62 ? 4 : lit > 0.42 ? 3 : lit > 0.22 ? 2 : 1;
      // 木目（同心の年輪）
      const ring = d * 7.5 + 0.9 * Math.sin(nx * 5 + ny * 2);
      const fr = ring - Math.floor(ring);
      if (fr < 0.16) k -= 1;
      // つや
      const df = (lx + ly * 1.6) - sweep;
      if (Math.abs(df) < 2.1 && d < 0.88) k = Math.min(6, k + 2);
      else if (Math.abs(df) < 3.4 && d < 0.88) k += 1;
      return "bcdefgW"[Math.max(0, Math.min(6, k))];
    });
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chabudai_table_16bit;
},
function(){
const hanging_scroll_16bit = (() => {
  // 掛け軸
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#4e6a4a", b: "#6f9068", c: "#93b88a", d: "#b8d6aa", e: "#d9ecc9",
    p: "#d8c79e", q: "#efe2c0", r: "#fbf4dc", W: "#ffffff",
    i: "#22222e", j: "#4a4a5c", k: "#7a7a8e", l: "#a9a9b8",
    R: "#c41c18", S: "#ff5a40", m: "#5a3318", n: "#8a5426", o: "#bf8040", t: "#e8b070", G: "#d9a82c", H: "#fff08a",
    z: "#3b3322"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.05 * Math.sin(ph);
    xf(th, 34, 60, 0, 0);
    const wob = Math.round(1.5 * Math.sin(ph + 1));
    // 吊り紐
    seg(34, 9, 25, 17, 0.6, 0.6, "n");
    seg(34, 9, 43, 17, 0.6, 0.6, "n");
    ell(34, 8.5, 2, 2, "no");
    // 天の軸（上の棒）
    rect(21, 15, 26, 3, (lx, ly) => (ly === 15 ? "o" : ly === 16 ? "n" : "m"));
    // 掛け軸の本体（緑の裂地）
    rect(22, 18, 24, 40, (lx, ly) => {
      const u = lx - 22;
      const wrinkle = (Math.round((ly - 18) * 0.5 + 2 * Math.sin(ph) + lx * 0.2)) % 6 === 0;
      let k = u < 2 ? 3 : u < 5 ? 2 : u > 21 ? 0 : 1;
      if (wrinkle) k = Math.max(0, k - 1);
      if (ly < 20 && u > 1) k = Math.min(4, k + 1);
      return "abcde"[k];
    });
    rect(22, 18, 24, 1, "a");
    // 風帯（上の左右の飾り帯）
    rect(26, 18, 1, 1, "e");
    // 和紙の絵
    rect(26, 22, 16, 31, (lx, ly) => {
      const u = lx - 26;
      const wrinkle = (Math.round((ly - 22) * 0.6 + lx * 0.15 + 3 * Math.sin(ph))) % 7 === 0;
      return wrinkle ? "p" : (u < 2 ? "q" : "r");
    });
    rect(26, 22, 16, 1, "p");
    // 墨の山並み
    poly([[26, 44], [28, 38], [31, 32], [33, 36], [36, 28], [39, 35], [42, 33], [42, 44]], (lx, ly) => (ly < 31 ? "k" : ly < 36 ? "j" : "i"), null);
    poly([[26, 53], [26, 45], [29, 41], [33, 45], [38, 40], [42, 44], [42, 53]], (lx, ly) => (ly < 44 ? "l" : ly < 49 ? "k" : "j"));
    rect(26, 50, 16, 3, "l");
    // 赤い丸印
    ell(37, 27, 2.6, 2.6, "RRS");
    // 巻き込みの線
    rect(26, 53, 16, 1, "q");
    // 下の軸木
    rect(20, 58, 28, 4, (lx, ly) => (ly === 58 ? "t" : ly === 59 ? "o" : ly === 60 ? "n" : "m"));
    ell(19, 60, 2.4, 3, "mnoG");
    ell(49, 60, 2.4, 3, "mnoG");
    dot(18, 59, "H");
    xf(0, 0, 0, 0, 0);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hanging_scroll_16bit;
},
function(){
const ikebana_vase_16bit = (() => {
  // 生け花
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#120d1a", b: "#241b30", c: "#3a2d4c", d: "#5a4a74", e: "#8a78a8", f: "#c3b6dc",
    w: "#1f5f86", x: "#2f86ad", y: "#5cb8d8", z: "#a6e6f2", W: "#ffffff",
    g: "#16421f", h: "#23692e", i: "#35a044", j: "#63cf62", k: "#a8f08a",
    m: "#4a2a14", n: "#6e4220", o: "#966030",
    F: "#7a0a1c", G: "#b8102a", H: "#e6243a", I: "#ff5a62", J: "#ffa0a0", Y: "#ffe04a", Z: "#d99a14"
  };
  const N = 48;
  function leaf(x0, y0, x1, y1, wd) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / L * wd, ny = dx / L * wd;
    poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], (lx, ly) => {
      const s = (lx - x0) * (-dy / L) + (ly - y0) * (dx / L);
      return s < -0.5 ? "j" : s > 0.8 ? "g" : "i";
    });
    seg(x0, y0, x1, y1, 0.4, 0.3, "h");
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 1.6), s3 = Math.sin(ph + 3.1);
    // 水盤
    ell(34, 53, 26, 8.5, "abcd");
    rect(8, 49, 52, 4, (lx, ly) => {
      const nx = (lx - 34) / 26;
      if (Math.abs(nx) > 1) return null;
      return nx < -0.4 ? "d" : nx < 0.3 ? "c" : "b";
    });
    ell(34, 52.5, 26, 8.5, "bbcde");
    ell(34, 49.5, 24.5, 6.4, "e");
    ell(34, 50, 22.5, 5.4, "wxxy");
    // 水面のきらめき
    const sp = [[22, 50], [44, 51], [32, 52], [50, 49]];
    sp.forEach((p, i) => {
      const t = (f + i * 12) % 48;
      if (t < 10) glint(p[0], p[1], t < 5 ? "z" : "W");
      if (t > 3 && t < 7) glint(p[0] + 1, p[1], "z");
    });
    // 剣山の根元
    ell(30, 50, 3, 1.6, "ghi");
    // 枝（椿）
    const fx = 27 + Math.round(s2 * 0.6), fy = 21;
    seg(31, 50, 30, 38, 1.4, 1.1, "n");
    seg(30, 38, fx + 1, fy + 6, 1.1, 0.9, "n");
    // 葉の枝（右斜め上へ）
    seg(32, 50, 40, 34, 1.2, 0.8, "n");
    seg(40, 34, 51 + Math.round(s1), 22, 0.8, 0.5, "n");
    seg(40, 34, 44, 20, 0.6, 0.4, "n");
    const t1x = 52 + Math.round(s1 * 1.5), t1y = 17;
    leaf(41, 36, 55 + Math.round(s1), 32, 3.6);
    leaf(46, 29, t1x + 3, 17 + Math.round(s2 * 0.5), 3.8);
    leaf(40, 33, 33 + Math.round(s3), 22, 3.4);
    leaf(43, 24, 43 + Math.round(s2 * 1.5), 8 + Math.round(s3 * 0.5), 3.4);
    leaf(31, 42, 17 + Math.round(s3), 40, 3.4);
    leaf(31, 45, 44, 44 + Math.round(s1 * 0.5), 3);
    // 椿の花
    const cx = fx, cy = fy;
    ell(cx, cy, 11, 9.5, "FGGH");
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.2;
      ell(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 4.6, 5.4, 5, "FGHHI");
    }
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 0.4;
      ell(cx + Math.cos(a) * 3, cy + Math.sin(a) * 2.7, 3.7, 3.5, "GHIIJ");
    }
    ell(cx, cy, 3.2, 3, "ZYYY");
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9;
      dot(cx + Math.round(Math.cos(a) * 2), cy + Math.round(Math.sin(a) * 2), k % 2 ? "F" : "Z");
    }
    dot(cx - 1, cy - 1, "W");
    glint(cx - 7, cy - 6, "J");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ikebana_vase_16bit;
},
function(){
const karesansui_tile_16bit = (() => {
  // 枯山水
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#a79f8e", b: "#c9c1b0", c: "#e6e0d2", d: "#f6f2e8", e: "#fffbee", W: "#ffffff", y: "#fff0b8",
    m: "#3a2410", n: "#5a3a1c", o: "#7e5428", p: "#a8793c",
    r: "#2f3230", s: "#4d514c", t: "#737870", u: "#9a9f96", v: "#c0c4ba",
    g: "#234f22", h: "#3c7a30", i: "#62a846", j: "#93d466", k: "#c6f08c",
    q: "#8e8672"
  };
  const N = 48;
  function scene(f) {
    const sweep = -20 + 110 * f / N;
    const TY = 16, BY = 50;
    // 木枠の厚み（手前）
    poly([[7, BY], [61, BY], [61, 58], [7, 58]], (lx, ly) => (ly < BY + 1 ? "p" : ly < BY + 3 ? "o" : ly < 57 ? "n" : "m"));
    // 砂面（奥が狭い台形）
    poly([[13, TY], [55, TY], [61, BY], [7, BY]], (lx, ly, x, y) => {
      const tt = (ly - TY) / (BY - TY);
      const cx = 34 + (lx - 34) / (0.72 + 0.28 * tt);
      const cy = TY + tt * (BY - TY) * 1.0;
      const d1 = Math.sqrt((cx - 25) * (cx - 25) * 0.6 + (cy - 38) * (cy - 38) * 1.0);
      const d2 = Math.sqrt((cx - 48) * (cx - 48) * 0.6 + (cy - 43) * (cy - 43) * 1.0);
      const d = Math.min(d1 - 4, d2 + 1.5);
      const wave = 0.5 * Math.sin(cx * 0.35);
      const r = (d + wave) / 5.2;
      const fr = r - Math.floor(r);
      const lit = Math.abs((lx + ly * 1.2) - sweep) < 6;
      const rim = lx < 14 + (ly - TY) * -0.26 + 0 && false;
      if (ly === TY) return "b";
      if (fr < 0.3) return lit ? "b" : "a";
      if (fr < 0.42) return lit ? "e" : "c";
      return lit ? "e" : "d";
    });
    // 木枠の上面フチ（左右）
    rect(7, BY, 54, 1, "p");
    seg(13, TY, 7, BY, 0.6, 0.6, "o");
    seg(55, TY, 61, BY, 0.6, 0.6, "n");
    // 石の影
    ell(26, 46, 13, 3, "a", "abcde");
    ell(49, 47, 8, 2.4, "a", "abcde");
    // 大きな苔石
    ell(25, 36, 11, 10, "rrstuv");
    ell(24, 31, 9, 5, "ghijk", "rstuv");
    ell(30, 38, 4, 2, "ghi", "rstuv");
    ell(18, 40, 3, 2, "hij", "rstuv");
    // 小さな苔石
    ell(49, 43, 6.5, 5.5, "rrstuv");
    ell(48, 40, 5, 2.8, "ghijk", "rstuv");
    
    // 石と苔のつや
    const gl = Math.abs(f - 24) < 6;
    if (gl) glint(19, 29, "W");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return karesansui_tile_16bit;
},
function(){
const bamboo_fence_16bit = (() => {
  // 竹垣
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#123d1e", b: "#1f5a2a", c: "#2f8040", d: "#4aa856", e: "#7fd070", f: "#b4eea0", W: "#f4ffe8",
    n: "#8bbf70", o: "#cde8a8",
    r: "#1a1410", s: "#3a2c20", t: "#6a5238", u: "#a07e54"
  };
  const N = 48;
  const V = [14, 34, 54], HY = [15, 34, 53];
  function bambooV(cx, y0, y1, hl, nodes) {
    rect(cx - 3, y0, 7, y1 - y0 + 1, (lx, ly) => {
      const u = lx - (cx - 3);
      for (const n of nodes) {
        if (ly === n) return u === 0 || u === 6 ? "b" : "o";
        if (ly === n + 1) return "a";
        if (ly === n - 1) return u < 3 ? "e" : "c";
      }
      let k = u === 0 ? 0 : u === 1 ? 2 : u === 2 ? 3 : u === 3 ? 3 : u === 4 ? 2 : u === 5 ? 1 : 0;
      if (u === 2 && ly >= hl && ly < hl + 8) return "W";
      if (u === 1 && ly >= hl && ly < hl + 8) return "f";
      return "abcdef"[k + 0] === undefined ? "c" : "abcde"[k + 1 > 4 ? 4 : k + 1];
    });
  }
  function bambooH(cy, x0, x1, hl, nodes) {
    rect(x0, cy - 3, x1 - x0 + 1, 7, (lx, ly) => {
      const u = ly - (cy - 3);
      for (const n of nodes) {
        if (lx === n) return u === 0 || u === 6 ? "b" : "o";
        if (lx === n + 1) return "a";
        if (lx === n - 1) return u < 3 ? "e" : "c";
      }
      const k = u === 0 ? 0 : u === 1 ? 2 : u === 2 ? 3 : u === 3 ? 3 : u === 4 ? 2 : u === 5 ? 1 : 0;
      if (u === 2 && lx >= hl && lx < hl + 8) return "W";
      if (u === 1 && lx >= hl && lx < hl + 8) return "f";
      return "abcde"[k + 1 > 4 ? 4 : k + 1];
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const vn = [[24, 47], [8, 31, 54], [20, 43]];
    const hn = [[24, 46], [10, 36, 56], [22, 44]];
    // 縦竹
    V.forEach((x, i) => {
      const hl = 4 + Math.round(((f + i * 16) % 48) * 56 / 48) - 4;
      bambooV(x, 5, 61, hl % 64, vn[i]);
      // 竹の頭（切り口）
      rect(x - 3, 5, 7, 2, (lx) => (lx - (x - 3) === 0 || lx - (x - 3) === 6 ? "b" : "o"));
    });
    // 横竹（手前）
    HY.forEach((y, i) => {
      const hl = 4 + Math.round(((f + i * 16 + 8) % 48) * 56 / 48);
      bambooH(y, 5, 62, hl, hn[i]);
    });
    // しゅろ縄の結び目
    const sw = Math.round(Math.sin(ph) * 1.3), sw2 = Math.round(Math.sin(ph + 1.8) * 1.3);
    V.forEach((x, i) => HY.forEach((y, j) => {
      // 巻き
      rect(x - 4, y - 4, 9, 2, (lx, ly) => (((lx + ly) & 1) ? "r" : "s"));
      rect(x - 4, y - 1, 9, 1, "r");
      rect(x - 4, y + 1, 9, 2, (lx, ly) => (((lx + ly) & 1) ? "s" : "r"));
      rect(x - 4, y + 3, 9, 1, "r");
      rect(x - 4, y - 2, 9, 1, "t");
      rect(x - 4, y + 2, 9, 1, "t");
      // 結び目と垂れた端
      ell(x + 1, y, 2.3, 2.3, "rstu");
      const ss = (i + j) & 1 ? sw : sw2;
      seg(x + 2, y + 2, x + 4 + ss, y + 6, 0.8, 0.5, "t");
      seg(x + 4 + ss, y + 6, x + 3 + ss * 2, y + 8, 0.5, 0.4, "s");
    }));
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bamboo_fence_16bit;
},
function(){
const engawa_veranda_16bit = (() => {
  // 縁側
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2e1a0e", b: "#4a2c16", c: "#6e4524", d: "#946138", e: "#b9844d",
    f: "#a87040", g: "#c48a50", h: "#dba466", i: "#f0c27c", j: "#ffe0a6", k: "#fff1c8",
    l: "#a6dcf0", m: "#c4ecf6", n: "#e0f6f2",
    o: "#2f6a34", p: "#4a9a46", q: "#74c460", r: "#a6e07c", s: "#d4f4a0",
    t: "#e87aa0", u: "#f6a4c2", v: "#ffd0e0", w: "#fff0f6", x: "#5a3a24",
    y: "#8a8a92", z: "#b4b4bc", A: "#5c5c68", W: "#ffffff"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    // 庭の空と地面
    rect(5, 6, 58, 56, (lx, ly) => {
      if (ly < 20) return "l";
      if (ly < 28) return "m";
      if (ly < 36) return "n";
      return ((lx * 3 + ly * 7) % 5 === 0) ? "q" : (ly < 40 ? "o" : "p");
    });
    // 生け垣と木
    ell(15, 34, 11, 6.5, "opqr");
    ell(30, 36, 9, 5, "opqr");
    ell(53, 36, 8, 5, "opqr");
    seg(46, 44, 46, 26, 2.2, 1.3, "x");
    seg(46, 33, 40, 26, 1, 0.8, "x");
    ell(46, 17, 11, 9, "tuvw");
    ell(37, 22, 7, 6, "tuvw");
    ell(55, 22, 7, 6, "tuvw");
    ell(46, 25, 8, 5, "tuuv");
    // 飛び石
    ell(23, 42, 5.5, 2.2, "AyzzW");
    ell(36, 41, 4.5, 1.9, "Ayzz");
    // 縁側の床板
    rect(5, 44, 58, 14, (lx, ly) => {
      if (ly === 47 || ly === 51 || ly === 56) return "c";
      const row = ly < 47 ? 0 : ly < 51 ? 1 : ly < 56 ? 2 : 3;
      if ((lx + row * 13) % 27 === 0) return "c";
      const base = ly === 44 ? "d" : ["g", "g", "h", "h"][row];
      if ((lx * 7 + ly * 3) % 13 === 0) return "f";
      return base;
    });
    // 差し込む光
    const L1 = { f: "g", g: "h", h: "i", c: "f", d: "e" };
    const L2 = { f: "h", g: "i", h: "j", c: "g", d: "g", i: "k" };
    const T = pulse > 0.5 ? L2 : L1;
    poly([[14, 44], [36, 44], [54, 57], [28, 57]], (lx, ly, x, y) => T[g[y * S + x]] || null);
    // 手前の縁板
    rect(5, 58, 58, 4, (lx, ly) => (ly === 58 ? "e" : ly === 59 ? "d" : ly === 60 ? "c" : "b"));
    // 柱
    rect(5, 6, 8, 56, (lx) => (lx < 6 ? "a" : lx < 8 ? "d" : lx < 10 ? "c" : lx < 12 ? "b" : "a"));
    rect(55, 6, 8, 56, (lx) => (lx < 56 ? "a" : lx < 58 ? "c" : lx < 60 ? "d" : lx < 62 ? "c" : "a"));
    rect(8, 6, 1, 56, "e");
    rect(58, 6, 1, 56, "e");
    // 梁
    rect(5, 6, 58, 9, (lx, ly) => (ly === 6 ? "e" : ly < 9 ? "d" : ly < 12 ? "c" : ly < 14 ? "b" : "a"));
    rect(13, 15, 42, 1, "c");
    rect(13, 16, 42, 1, (lx) => (lx % 2 ? "m" : "n"));
    // 舞い散る花びらとほこり
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      glint(38 + Math.round(8 * Math.sin(ph * 2 + i * 2) + i * 3), 24 + Math.round(t * 22), i % 2 ? "v" : "u");
    }
    for (let i = 0; i < 6; i++) {
      const t = (f / 48 + i / 6) % 1;
      const x = 17 + Math.round(t * 28 + 2 * Math.sin(ph * 2 + i * 2)), y = 18 + Math.round(t * 30);
      glint(x, y, (f + i * 5) % 6 < 3 ? "W" : "k");
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return engawa_veranda_16bit;
},
function(){
const mt_fuji_dawn_16bit = (() => {
  // 赤富士
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2b2260", b: "#4b2c78", c: "#7a3b84", d: "#b24a7a", e: "#e0705f", f: "#ff9f5a", g: "#ffc870", h: "#ffe3a0",
    r: "#6e0c26", s: "#a3142e", t: "#d02a30", u: "#f2503a", v: "#ff7a48", w: "#ffb070",
    S: "#c9b6d8", T: "#f0d8e6", U: "#fff0f0", V: "#ffffff", P: "#8a5a9a",
    m: "#a85a1c", n: "#d98a28", o: "#ffc24c", p: "#ffe58a", q: "#fff6c8", Y: "#fff08a"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const X0 = 5, X1 = 62, Y0 = 7, Y1 = 61;
    // 朝焼けの空
    rect(X0, Y0, X1 - X0 + 1, Y1 - Y0 + 1, (lx, ly) => {
      const t = ly - Y0;
      const band = "aabbccddeeffgh"[Math.min(13, Math.floor(t / 3.2))];
      return band;
    });
    // 朝日
    const sx = 52, sy = 30;
    ell(sx, sy, 8 + glow, 8 + glow, "gh");
    ell(sx, sy, 5, 5, "opq");
    // 富士山
    const PX = 33, PY = 13;
    rect(X0, PY, X1 - X0 + 1, Y1 - PY + 1, (lx, ly) => {
      const dy = ly - PY;
      const hw = 2 + 0.5 * dy + 0.0042 * dy * dy;
      const dx = lx - PX;
      if (Math.abs(dx) > hw) return null;
      const nx = dx / hw;
      // 雪冠
      const snowEdge = 11 + 3.2 * Math.sin(lx * 0.9) + 2.2 * Math.sin(lx * 0.35 + 1) - Math.abs(nx) * 2;
      if (dy < snowEdge) {
        const lit = nx < 0.1;
        if (dy < 2 && glow > 0.5) return "V";
        return lit ? (nx < -0.4 ? "U" : "T") : (nx > 0.55 ? "P" : "S");
      }
      // 山肌
      const gully = ((Math.round(nx * 7 + dy * 0.18) % 3) === 0) && dy > 12;
      let k = nx < -0.65 ? 5 : nx < -0.3 ? 4 : nx < 0.05 ? 3 : nx < 0.4 ? 2 : nx < 0.75 ? 1 : 0;
      if (gully) k = Math.max(0, k - 1);
      return "rstuvw"[k];
    });
    // 山頂のきらめき
    glint(29, 12, glow > 0.5 ? "V" : "U");
    // たなびく雲海
    const wrap = (x0, y, rx, ry, sp) => {
      const x = ((x0 + sp * f * 68 / N) % 80 + 80) % 80 - 6;
      ell(x, y, rx, ry, "mnop");
    };
    const gold = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, "mnop");
    const sp = 68 / N * 0.0 + 68 / 68;
    for (let i = 0; i < 6; i++) {
      const t = (f / N + i / 6) % 1;
      const xx = -10 + t * 86;
      gold(xx, 49 + (i % 2) * 3, 15, 4);
      gold(xx + 9, 46 + (i % 3), 10, 3);
    }
    rect(X0, 54, X1 - X0 + 1, 8, (lx, ly) => (ly < 57 ? ((lx + ly) % 3 === 0 ? "n" : "m") : "m"));
    for (let i = 0; i < 5; i++) {
      const t = (f / N + i / 5 + 0.1) % 1;
      gold(-10 + t * 86, 58 + (i % 2), 11, 2.4);
    }
    // 枠の外を消す
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (x < X0 || x > X1 || y < Y0 || y > Y1) g[y * S + x] = "";
    }
    [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]].forEach((c) => {
      g[c[1] * S + c[0]] = "";
    });
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mt_fuji_dawn_16bit;
},
function(){
const bamboo_lantern_16bit = (() => {
  // 竹灯籠
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#0f3a1c", b: "#1b5a2a", c: "#2c8038", d: "#46a84c", e: "#78d06a", f: "#b6ee94", W: "#f4ffe8",
    n: "#c9e0a0", o: "#e8f4c0",
    g: "#7a3a08", h: "#c26a10", i: "#ff9d1c", j: "#ffcf3a", k: "#fff08a", l: "#fffbd0",
    p: "#7a9a2c", q: "#a6c43c", r: "#d4e060"
  };
  const N = 48;
  const HOLES = [[34, 38, 1], [34, 31, 0], [40.5, 35, 0], [38, 43, 0], [30, 43, 0], [27.5, 35, 0]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const fl = 0.5 + 0.5 * Math.sin(ph) + 0.18 * Math.sin(ph * 3 + 1);
    const lv = fl > 1.0 ? 2 : fl > 0.5 ? 1 : 0;
    const yc = (x) => 12 + (x - 20) * 0.28;
    // 竹筒
    rect(20, 10, 29, 53, (lx, ly) => {
      const u = lx - 20;
      if (ly < yc(lx)) return null;
      if (ly > 61) return null;
      if (ly >= 59) return u === 0 || u === 28 ? "a" : (ly === 59 ? "n" : "b");
      for (const nd of [50, 22 + (lx > 34 ? 0 : 0)]) {
        if (nd === 22) continue;
        if (ly === nd) return u < 1 || u > 27 ? "b" : "o";
        if (ly === nd + 1) return "a";
        if (ly === nd - 1) return u < 14 ? "e" : "c";
      }
      const v = u / 28;
      const k = v < 0.08 ? 0 : v < 0.2 ? 1 : v < 0.34 ? 3 : v < 0.45 ? 4 : v < 0.6 ? 3 : v < 0.78 ? 2 : v < 0.92 ? 1 : 0;
      return "abcdef"[k + 1 > 5 ? 5 : k + 1] === undefined ? "c" : ("abcdef"[k]);
    });
    rect(20, 10, 29, 53, (lx, ly, x, y) => {
      if (ly < yc(lx) || ly >= 59) return null;
      const u = lx - 20;
      if (u === 12 || u === 13) { if (ly > 52 && ly < 58) return "f"; }
      return null;
    });
    // 竹の筋（繊維）
    rect(21, 12, 27, 47, (lx, ly, x, y) => {
      const c = g[y * S + x];
      if (!c || ly < yc(lx) + 2) return null;
      if ((lx * 5 + ly) % 11 === 0 && ly < 50) return c === "c" ? "b" : (c === "e" ? "d" : null);
      return null;
    });
    // 透かし穴の周りのぼんやりした光
    for (const h of HOLES) {
      const R = lv === 2 ? 7 : lv === 1 ? 5.5 : 4;
      const tab = { a: "b", b: "c", c: "d", d: "e", e: "f", f: "n", n: "o", o: "o" };
      rect(Math.floor(h[0] - R), Math.floor(h[1] - R), Math.ceil(R * 2) + 1, Math.ceil(R * 2) + 1, (lx, ly, x, y) => {
        const d = Math.sqrt((lx - h[0]) * (lx - h[0]) + (ly - h[1]) * (ly - h[1]));
        if (d > R) return null;
        const c = g[y * S + x];
        if (!tab[c]) return null;
        let r = tab[c];
        if (d < R * 0.6 && tab[r]) r = tab[r];
        return r;
      }, "abcdefno");
    }
    // 穴（花形）
    const hole = (cx, cy, r) => {
      ell(cx, cy, r + 1, r + 1, "g");
      ell(cx, cy, r, r, lv === 2 ? "ijkl" : lv === 1 ? "hijk" : "hijj");
    };
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      hole(34 + Math.cos(a) * 4.6, 37 + Math.sin(a) * 4.6, 2.3);
    }
    hole(34, 37, 2.1);
    hole(26, 28, 1.3); hole(43, 26, 1.3);
    hole(27, 47, 1.3); hole(42, 46, 1.3);
    // 斜めの切り口と中の光
    xf(Math.atan(0.28), 34, yc(34), 0, 0);
    ell(34, yc(34), 14.6, 4.6, "bcdn");
    ell(34, yc(34) + 0.4, 12.6, 3.6, lv === 2 ? "ijkll" : lv === 1 ? "hijkl" : "hijjk");
    xf(0, 0, 0, 0, 0);
    // 灯りのきらめき
    if (lv === 2) { glint(34, 5, "k"); glint(33, 6, "j"); glint(35, 6, "j"); }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bamboo_lantern_16bit;
},
function(){
const tanuki_ceramic_16bit = (() => {
  // 信楽焼のたぬき
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3a2010", b: "#5c3418", c: "#7e4a22", d: "#a2652e", e: "#c98443", f: "#e6a860",
    g: "#b8864e", h: "#d8aa70", i: "#f0cc94", j: "#fff0c8", W: "#ffffff",
    m: "#6a4a1c", n: "#9a7430", o: "#cba24a", p: "#f0d078", q: "#fff0a8",
    B: "#1f4a6a", C: "#3a7aa0", D: "#7ac0e4", E: "#cdf0ff",
    R: "#c8283c", S: "#e8707c", T: "#6a5030", U: "#8a6a40", V: "#efe4c4", Z: "#ffd0c0"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.055 * Math.sin(ph);
    xf(th, 34, 61, 0, 0);
    // 足
    ell(24, 58, 8.5, 3.6, "abcd");
    ell(44, 58, 8.5, 3.6, "abcd");
    // 胴
    ell(34, 43, 21, 18, "abbcdef");
    // 徳利を持つ腕（向かって右）
    seg(46, 36, 50, 45, 3.6, 3.2, "d");
    // 徳利
    rect(52, 31, 4, 7, (lx) => (lx < 53 ? "D" : lx < 55 ? "C" : "B"));
    ell(54, 31, 3, 1.4, "BCD");
    ell(54, 45, 6.5, 9, "BCCDDE");
    rect(51, 43, 7, 4, (lx, ly) => (ly === 43 || ly === 46 ? "B" : "V"));
    ell(50, 46, 3.6, 3.3, "cdef");
    // 腹
    ell(34, 47, 15.5, 13.5, "ghhiij");
    dot(34, 50, "g"); dot(33, 50, "g"); dot(35, 50, "g");
    // 通い帳を持つ腕（向かって左）
    seg(22, 38, 18, 45, 3.6, 3.2, "c");
    rect(8, 36, 11, 14, (lx, ly) => (lx === 8 || ly === 36 ? "U" : lx > 17 ? "V" : "T"));
    rect(9, 38, 6, 5, "V");
    rect(10, 40, 4, 1, "m");
    seg(9, 37, 9, 49, 0.5, 0.5, "R");
    ell(19, 46, 3.6, 3.3, "cdef");
    // 腹のつや
    const gx = 28 + Math.round(5 * Math.sin(ph));
    ell(gx, 42, 3.2, 2, "W", "ghij");
    // 頭
    ell(21, 15, 4.5, 4.5, "abcd");
    ell(47, 15, 4.5, 4.5, "abcd");
    ell(21, 15.5, 2.2, 2.2, "Zfh");
    ell(47, 15.5, 2.2, 2.2, "Zfh");
    ell(34, 24, 15, 12.5, "abcdeef");
    // 目の周りの黒い模様
    ell(26.5, 22, 5.6, 5.8, "b");
    ell(41.5, 22, 5.6, 5.8, "b");
    // 目
    ell(26.5, 22, 4.4, 4.6, "W");
    ell(41.5, 22, 4.4, 4.6, "W");
    ell(27.2, 22.6, 3, 3.3, "K");
    ell(40.8, 22.6, 3, 3.3, "K");
    dot(26, 21, "W"); dot(40, 21, "W");
    // 口まわり
    ell(34, 29, 8.5, 6, "hhiij");
    ell(34, 26.2, 2.8, 1.8, "KKb");
    seg(34, 28, 34, 30, 0.5, 0.5, "K");
    seg(30, 31, 34, 32.5, 0.5, 0.5, "K");
    seg(34, 32.5, 38, 31, 0.5, 0.5, "K");
    ell(23, 28, 2.4, 1.6, "S"); ell(45, 28, 2.4, 1.6, "S");
    // 笠
    ell(34, 13.5, 24, 5, "mnnop");
    poly([[16, 12.5], [52, 12.5], [34, 5.5]], (lx, ly) => {
      const t = (lx - 16) / 36;
      const k = t < 0.2 ? 4 : t < 0.45 ? 3 : t < 0.7 ? 2 : 1;
      return ((Math.round(lx * 0.7 + ly) % 4) === 0 ? "mnop"[Math.max(0, k - 2)] : "mnopq"[k - 0 > 4 ? 4 : k]);
    });
    ell(34, 6, 2.4, 1.2, "nop");
    xf(0, 0, 0, 0, 0);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tanuki_ceramic_16bit;
},
function(){
const komodaru_barrel_16bit = (() => {
  // 菰樽
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#6a4a1a", b: "#97702a", c: "#c29c44", d: "#e2c264", e: "#f6e294",
    r: "#6e0c12", s: "#a8161c", t: "#dc2c24", u: "#ff6a48", v: "#ffb090",
    m: "#5a3c1c", n: "#8e6830", o: "#c49c58", p: "#ecd088",
    g: "#5a3416", h: "#8a5a2a", i: "#b88040", j: "#dcac62", k: "#f6d68e", W: "#ffffff", Y: "#fff08a"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const dist = Math.min(f, N - f);
    const hit = dist < 4 ? 1 - dist / 4 : 0;
    let th;
    if (f < 4) th = 0.1 * Math.sin(f / 4 * Math.PI);
    else if (f < 30) { const t = (f - 4) / 26; th = 0.5 * (1 - Math.cos(t * Math.PI)) / 2; }
    else if (f < 38) th = 0.5;
    else if (f < 42) { const t = (f - 38) / 4; th = 0.5 * (1 - t * t); }
    else th = 0;
    // 樽の胴
    const CY = 43;
    rect(8, 26, 52, 36, (lx, ly) => {
      const hw = 21 + 2.4 * (1 - Math.pow((ly - CY) / 17, 2));
      const dx = lx - 34;
      if (Math.abs(dx) > hw) return null;
      const nx = dx / hw;
      const bot = 57 + 3.2 * Math.sqrt(Math.max(0, 1 - nx * nx));
      if (ly > bot) return null;
      const cs = Math.sqrt(Math.max(0, 1 - nx * nx));
      // 縄
      for (const y0 of [30, 53]) {
        const ry = y0 + 2.6 * cs;
        const dy = ly - ry;
        if (dy > -2 && dy < 2) {
          if (dy < -1) return "p";
          if (dy > 1) return "m";
          return ((lx + ly) % 4 < 2) ? "o" : "n";
        }
      }
      for (const vx of [21, 46]) {
        const ddx = lx - vx;
        if (ddx > -1.6 && ddx < 1.6 && ly > 30 && ly < 55) {
          if (ddx < -0.6) return "p";
          if (ddx > 0.6) return "m";
          return ((lx + ly) % 4 < 2) ? "o" : "n";
        }
      }
      // 赤い帯
      if (ly >= 37 && ly <= 46) {
        if (ly === 37 || ly === 46) return "e";
        let k = nx < -0.55 ? 3 : nx < -0.1 ? 3 : nx < 0.45 ? 2 : 1;
        if (hit > 0.3 && k > 1) k = Math.min(4, k + 1);
        const wv = (lx % 6 === 0 || (lx + ly) % 12 === 0) ? 1 : 0;
        return "rstuvv"[Math.max(0, k - wv)];
      }
      // わら
      let k = nx < -0.6 ? 4 : nx < -0.25 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0;
      if (lx % 3 === 0 && ly % 7 !== 0) k = Math.max(0, k - 1);
      if ((lx * 5 + ly * 11) % 17 === 0) k = Math.min(5, k + 1);
      return "abcde"[Math.min(4, k)];
    });
    // 鏡ぶた
    ell(34, 26, 23, 7.6, "gh");
    shape(11, 18, 57, 34, (lx, ly) => {
      const nx = (lx - 34) / 22, ny = (ly - 26) / 7.2, d2 = nx * nx + ny * ny;
      if (d2 >= 1) return null;
      const d = Math.sqrt(d2);
      if (d > 0.93) return "h";
      if (d > 0.88) return "g";
      const lit = -0.5 * nx - 0.6 * ny + 0.5;
      let k = lit > 0.75 ? 3 : lit > 0.5 ? 2 : lit > 0.3 ? 1 : 0;
      const ring = Math.sin(d * 18 + nx * 1.5);
      if (ring > 0.85) k = Math.max(0, k - 1);
      if (hit > 0.2 && nx > 0.1 && ny < 0.3) k = Math.min(4, k + 1);
      return "ghijk"[k + (k < 4 ? 0 : 0)] || "k";
    });
    // 木槌
    const PXm = 60, PYm = 14;
    xf(th, PXm, PYm, 0, 0);
    seg(60, 14, 43, 19, 1.5, 1.7, (lx, ly, x, y, t) => (ly < 15.5 + (lx - 60) * -0.29 - 1 ? "j" : "i"));
    const H = [43, 19], v = [-0.959, 0.282], p = [0.282, 0.959];
    const pts = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map((s) => [H[0] + p[0] * 6.2 * s[0] + v[0] * 4.8 * s[1], H[1] + p[1] * 6.2 * s[0] + v[1] * 4.8 * s[1]]);
    poly(pts, (lx, ly) => {
      const t = ((lx - H[0]) * p[0] + (ly - H[1]) * p[1]) / 6.2;
      const s = ((lx - H[0]) * v[0] + (ly - H[1]) * v[1]) / 4.8;
      if (t > 0.78 || t < -0.8) return "g";
      return s > 0.35 ? "k" : s > -0.3 ? "j" : "i";
    });
    xf(0, 0, 0, 0, 0);
    if (hit > 0.2) {
      const a = hit > 0.7 ? 3 : 2;
      sparkle(41, 27, a, "W", "Y");
      glint(31, 28, "Y"); glint(50, 29, "k");
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return komodaru_barrel_16bit;
}
]);
