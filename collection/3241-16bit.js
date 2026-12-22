window.pixelBatch("3241-16bit",[
function(){
const veterinarian_16bit = (() => {
  // 動物病院の獣医
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c4a78", "b": "#2a68a0", "c": "#3e88c8", "d": "#62a8e0", "e": "#90c8f4", "F": "#3a2214", "G": "#5a3a22", "H": "#7e5232", "I": "#a0703e", "L": "#14304e", "M": "#1c4468", "N": "#285c88", "O": "#3a76a4", "P": "#3a2c34", "Q": "#584a54", "R": "#7a6a74", "j": "#8c96b4", "k": "#b4bdd6", "l": "#d4daec", "m": "#eef1fa", "n": "#ffffff", "p": "#ffa8bc", "y": "#5a5a68", "z": "#c8ccd8" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.72 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = (f % 48) >= 21 && (f % 48) <= 22;
  const stroke = 2.4 + 2.4 * Math.sin(ph * 2);
  const hx = 25;
  human({
    cx: 24, bob: Math.round(0.5 + 0.5 * Math.sin(ph)) * 0, blink, hair: "FGHI", style: "short", top: "abcde", pants: "LMNO", shoes: "PQRS".slice(0, 3),
    mid() {
      // Vネックと胸ポケット
      poly([[hx - 4, 28], [hx + 4, 28], [hx, 34]], "u");
      poly([[hx - 4, 28], [hx - 1, 28], [hx, 31], [hx - 3, 29.5]], "v");
      rect(hx + 3, 38, 5, 4, "b");
      rect(hx + 3, 38, 5, 1, "e");
      // 聴診器
      oseg(hx - 3.5, 29, hx - 5.5, 38, 0.8, 0.8, "y", "K");
      oseg(hx + 3.5, 29, hx + 6, 36, 0.8, 0.8, "y", "K");
      oseg(hx - 5.5, 38, hx - 1, 42, 0.8, 0.8, "y", "K");
      oseg(hx + 6, 36, hx + 1, 42, 0.8, 0.8, "y", "K");
      oell(hx - 1, 43.5, 2.2, 2.2, "yzz");
      // 向こう側の腕（猫を支える）
      limb(hx + 7, 31, hx + 16, 43, 3, "abcde");
      // 抱かれた白猫
      const cx = 41, cy = 39;
      // しっぽ
      const tp = [[cx + 6, cy + 5], [cx + 11, cy + 7], [cx + 14, cy + 3], [cx + 14 + 1.5 * Math.sin(ph * 2), cy - 3]];
      chain(tp, [2.2, 2.2, 2, 1.7], lit("klmn"), "K");
      ol("K", () => ell(cx, cy, 8.4, 6.6, "jklmn"));
      oell(cx + 6, cy - 6.5, 5.6, 5, "jklmn");
      // 耳
      opoly([[cx + 2.5, cy - 8.5], [cx + 3.6, cy - 13.5], [cx + 7, cy - 10]], "m");
      opoly([[cx + 8, cy - 10.5], [cx + 11.5, cy - 13.5], [cx + 11.8, cy - 8]], "m");
      poly([[cx + 4, cy - 10], [cx + 4.4, cy - 12], [cx + 6, cy - 10.5]], "p");
      poly([[cx + 9.3, cy - 10.5], [cx + 11, cy - 12], [cx + 11, cy - 9.5]], "p");
      // 猫の顔
      rect(cx + 5, cy - 6.5, 1, 2, "K");
      rect(cx + 9, cy - 6.5, 1, 2, "K");
      rect(cx + 7, cy - 4, 1, 1, "p");
      rect(cx + 6, cy - 3, 3, 1, "j");
    },
    arms() {
      // 手前の腕（猫をなでる）
      limb(hx - 5, 31, hx - 1.5, 43, 3, "abcde");
      limb(hx - 1.5, 43, hx + 13 + stroke, 35.5, 2.8, "abcde");
      hand(hx + 13.5 + stroke, 34.8, "stuv");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return veterinarian_16bit;
},
function(){
const hairstylist_16bit = (() => {
  // 美容師
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "f": "#4a2c1c", "g": "#6e4228", "h": "#94602f", "i": "#c08848", "A": "#14101c", "B": "#2a2438", "C": "#403852", "D": "#5a5070", "L": "#24242c", "M": "#34343e", "N": "#4a4a58", "O": "#62627a", "P": "#1c1620", "Q": "#3a3038", "R": "#584c56", "y": "#6a3a1c", "z": "#a0642c", "w": "#d09048", "S": "#8a94a8", "T": "#d0d8e4", "U": "#ffffff" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.72 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 30 || f === 31;
  const open = 0.04 + 0.3 * (0.5 - 0.5 * Math.cos(ph * 2 + 0.6));
  const cx = 22, hx = cx + 1;
  human({
    cx, blink, hair: "fghi", style: "long", top: "abcde", pants: "LMNO", shoes: "PQR",
    back() {
      // 向こう側の腕と櫛
      limb(cx + 7, 31, cx + 13, 41, 3, "abcde");
      rect(cx + 12, 40.5, 10, 2, "B");
      for (let i = 0; i < 5; i++) rect(cx + 13 + i * 2, 42, 1, 2, "A");
      hand(cx + 12.5, 41.5, "stuv");
    },
    mid() {
      // エプロン
      rr(cx - 8, 32, cx + 8, 48, 3, "ABCD");
      seg(cx - 6, 29, cx - 6.5, 33, 1, 1, "C");
      seg(cx + 6, 29, cx + 6.5, 33, 1, 1, "C");
      rect(cx - 5, 36, 6, 4, "B"); rect(cx - 5, 36, 6, 1, "D");
      // 革のシザーケース
      rect(cx - 9, 42, 19, 2, "y"); rect(cx - 9, 42, 19, 1, "w");
      rr(cx + 2, 43, cx + 9, 53, 1.5, "yzw");
      rect(cx + 4, 46, 3, 1, "w");
      seg(cx + 5, 43, cx + 5.5, 39, 0.8, 0.8, "S");
      // 髪のハイライト
    },
    arms() {
      // はさみを構える手前の腕
      limb(cx - 5, 31, cx - 1, 41, 3, "abcde");
      limb(cx - 1, 41, cx + 14, 33, 2.8, "abcde");
      const px = cx + 19, py = 31.5;
      // 持ち手（リング）
      oell(px - 5.5, py - 1.5, 2.4, 2.4, "SSTU", "K");
      oell(px - 4.5, py + 3, 2.4, 2.4, "SSTU", "K");
      rect(Math.round(px - 5.5), Math.round(py - 1.5), 1, 1, "K");
      rect(Math.round(px - 4.5), Math.round(py + 3), 1, 1, "K");
      // 刃
      const a1 = -0.12 - open, a2 = -0.12 + open;
      ol("K", () => {
        seg(px - 1, py, px + 11 * Math.cos(a1), py + 11 * Math.sin(a1), 1.4, 0.5, "T");
        seg(px - 1, py + 0.5, px + 11 * Math.cos(a2), py + 0.5 + 11 * Math.sin(a2), 1.4, 0.5, "S");
      });
      oell(px, py + 0.3, 1.4, 1.4, "STU");
      hand(cx + 14, 33.2, "stuv");
    },
    front() {
      glint(hx - 8, 14, "i");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hairstylist_16bit;
},
function(){
const flightattendant_16bit = (() => {
  // 客室乗務員
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#101c3c", "b": "#1c2e5a", "c": "#2c4482", "d": "#4062a8", "e": "#6a8ad0", "F": "#8c1020", "G": "#c41c30", "H": "#f04050", "j": "#1c1420", "k": "#342838", "l": "#4e3e52", "m": "#6a566e", "S": "#aab4cc", "T": "#dce2f0", "U": "#ffffff", "P": "#2a1018", "Q": "#4a1c28", "R": "#6a2c3c", "y": "#c8a020", "z": "#ffe060" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.7 : 1.4, big ? 2.6 : 2.2, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        const rx0 = Math.round(ex) - 3, ry0 = Math.round(hy + 1.6) - 3;
        rect(rx0, ry0, 7, 1, "K"); rect(rx0, ry0 + 6, 7, 1, "K"); rect(rx0, ry0, 1, 7, "K"); rect(rx0 + 6, ry0, 1, 7, "K");
      }
      rect(Math.round(hx + 5.4) + 1, Math.round(hy + 1.6) - 1, 1, 1, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 36 || f === 37;
  const ext = kf(t, [[0, 0], [0.12, 0], [0.4, 1], [0.7, 1], [0.92, 0], [1, 0]]);
  const cx = 25, hx = cx + 1;
  human({
    cx, bob: 1, blink, hair: "jklm", style: "short", skirt: true, top: "abcde", hem: 47, shoes: "PQR", legSkin: "stuv",
    back() {
      limb(cx + 7, 31, cx + 9, 43, 3, "abcde");
      hand(cx + 9.3, 44, "STU");
    },
    mid() {
      // スカート
      poly([[cx - 9.5, 44], [cx + 9.5, 44], [cx + 12, 55], [cx - 12, 55]], (lx, ly) => {
        const v = 1 - (lx - cx + 12) / 24 * 0.85 + (Math.floor((lx + 40) / 3) % 2 ? 0.08 : -0.05);
        const k = Math.floor(v * 5);
        return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
      });
      ell(cx, 44.5, 9, 1.5, "b");
      // 襟とスカーフ
      poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u");
      poly([[cx - 6, 28], [cx - 2, 28], [cx + 1, 34], [cx - 2, 36]], "d");
      poly([[cx + 6, 28], [cx + 2, 28], [cx - 1, 34], [cx + 2, 36]], "c");
      opoly([[cx - 4, 29], [cx - 0.5, 31.5], [cx - 4.5, 34.5]], "G", "F");
      opoly([[cx + 4, 29], [cx + 0.5, 31.5], [cx + 4.5, 34.5]], "H", "F");
      oell(cx, 31.5, 1.6, 1.6, "GGH", "F");
      // 金のボタン
      rect(cx - 3, 38, 1, 1, "z"); rect(cx - 3, 42, 1, 1, "z");
    },
    arms() {
      const hxp = cx + 3 + 13 * ext, hyp = 35 + 1.5 * ext;
      limb(cx - 5, 31, cx - 3 + 3 * ext, 41 - 3 * ext, 3, "abcde");
      limb(cx - 3 + 3 * ext, 41 - 3 * ext, hxp, hyp, 2.7, "abcde");
      rect(Math.round(hxp - 2), Math.round(hyp + 1), 5, 1, "c");
      hand(hxp + 0.5, hyp - 0.2, "STU");
    },
    front() {
      // 丸い制帽
      ol("K", () => ell(hx - 1, 9.5, 9.4, 4.2, "abcd"));
      rect(hx - 9, 10, 17, 2, "F"); rect(hx - 9, 10, 17, 1, "G");
      rect(hx + 3, 7, 3, 3, "y"); rect(hx + 3, 7, 3, 1, "z");
      poly([[hx - 11, 12], [hx + 11, 12], [hx + 9, 13.5], [hx - 9, 13.5]], "a");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return flightattendant_16bit;
},
function(){
const photographer_16bit = (() => {
  // カメラマン
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6a5a38", "b": "#8a7648", "c": "#a8945c", "d": "#c8b278", "e": "#e4d098", "F": "#26262e", "G": "#3a3a46", "H": "#545462", "L": "#4a3820", "M": "#684e2c", "N": "#866638", "O": "#a68248", "f": "#2a1c14", "g": "#4a3224", "h": "#6e4a32", "i": "#8e6444", "P": "#2a1c18", "Q": "#4a342a", "R": "#6a5040", "j": "#1c2c58", "k": "#2c448c", "l": "#4468bc", "m": "#161620", "n": "#2a2a36", "o": "#444456", "p": "#6a6a84", "y": "#9ad8ff", "z": "#fff6c0" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.72 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 8 || f === 9;
  const flash = f >= 28 && f <= 33;
  const press = flash && f <= 30 ? 1 : 0;
  const cx = 19, hx = cx + 1, hy = 18;
  human({
    cx, blink, hair: "fghi", style: "short", bangs: 6, top: "FGH", pants: "LMNO", shoes: "PQR",
    back() {
      limb(cx + 7, 31, cx + 18, 30, 3, "FGH");
    },
    mid() {
      // カーキのベスト
      rr(cx - 9.5, 29, cx - 3, 46, 3, "abcde");
      rr(cx + 3, 29, cx + 9.5, 46, 3, "abcde");
      rect(cx - 8, 38, 4, 4, "b"); rect(cx - 8, 38, 4, 1, "e");
      rect(cx + 4, 38, 4, 4, "b"); rect(cx + 4, 38, 4, 1, "e");
      rect(cx - 9, 44, 19, 1, "a");
      rect(cx - 6, 30, 1, 1, "e");
    },
    arms() {
      limb(cx - 5, 31, cx + 2, 43, 3, "FGH");
      limb(cx + 2, 43, hx + 9, hy + 10 + press, 2.7, "FGH");
    },
    behindFace() {
      // 後ろ向きの帽子
    },
    front() {
      // 後ろ被りの帽子
      ol("K", () => ell(hx - 1.5, hy - 5, 10.6, 6.2, "jkl"));
      poly([[hx - 12, hy - 4], [hx - 8, hy - 8], [hx - 7, hy - 2.5]], "j");
      rect(hx - 12, hy - 4, 5, 1, "l");
      rect(hx - 3, hy - 10, 2, 1, "l");
      // 一眼レフ
      const dy = press;
      ol("K", () => rr(hx + 4, hy + dy - 1, hx + 19, hy + dy + 9, 1.8, "mnop"));
      rect(hx + 6, hy + dy - 4, 4, 3, "n"); rect(hx + 6, hy + dy - 4, 4, 1, "p");
      rect(hx + 13, hy + dy - 3, 3, 2, "o");
      ol("K", () => rr(hx + 19, hy + dy, hx + 26, hy + dy + 8, 1.2, "mno"));
      ell(hx + 25.5, hy + dy + 4, 1.4, 3, "y");
      rect(hx + 25, hy + dy + 2, 1, 2, "W");
      rect(hx + 22, hy + dy, 1, 8, "H");
      rect(hx + 6, hy + dy + 1, 9, 1, "p");
      // 手
      hand(hx + 9, hy + 10.5 + press, "stuv");
      hand(hx + 19, hy + 10.5, "stuv");
      if (flash) {
        const r = f <= 30 ? 5 : f === 31 ? 3 : 2;
        sparkle(hx + 27, hy + dy + 4, r, "W", "z");
      }
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return photographer_16bit;
},
function(){
const reporter_16bit = (() => {
  // 現場レポーター
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8a7452", "b": "#a89068", "c": "#c6ae84", "d": "#e0c9a0", "e": "#f4e4c0", "L": "#14224a", "M": "#1e3468", "N": "#2c4a8c", "O": "#4264b0", "f": "#2a1c24", "g": "#46303c", "h": "#684858", "i": "#8c6678", "P": "#3a2018", "Q": "#5a382c", "R": "#7a5444", "j": "#2c58b0", "k": "#4688e0", "l": "#8cc4ff", "m": "#d8dce8", "n": "#ffffff", "y": "#f0d860", "z": "#ffee98", "S": "#8a94a8", "T": "#d0d8e4" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.72 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 40 || f === 41;
  const mouth = (f % 8 < 4) ? 1 : 0;
  const push = 1.5 + 1.5 * Math.sin(ph * 2);
  const sway = Math.sin(ph * 2 - 0.8);
  const cx = 21, hx = cx + 1, hy = 18;
  const tail = [[hx - 8, hy - 3], [hx - 12, hy], [hx - 14 + sway * 2, hy + 5], [hx - 14 + sway * 3.5, hy + 10], [hx - 13 + sway * 4.5, hy + 14]];
  human({
    cx, blink, mouth, hair: "fghi", style: "short", tail, top: "abcde", pants: "LMNO", shoes: "PQR",
    back() {
      limb(cx + 7, 31, cx + 13, 41, 3, "abcde");
    },
    mid() {
      poly([[cx - 4, 28], [cx + 4, 28], [cx, 35]], "n");
      poly([[cx - 6, 28], [cx - 3, 28], [cx + 1, 34], [cx - 2, 40]], "c");
      poly([[cx + 6, 28], [cx + 3, 28], [cx - 1, 34], [cx + 2, 40]], "b");
      rect(cx - 7, 40, 4, 4, "b"); rect(cx - 7, 40, 4, 1, "e");
      rect(cx - 1, 40, 1, 6, "a");
      // メモ帳（奥の手）
      const nx = cx + 11, ny = 38;
      ol("K", () => rect(nx, ny, 9, 11, "n"));
      rect(nx + 1, ny + 3, 7, 1, "m"); rect(nx + 1, ny + 5, 7, 1, "m"); rect(nx + 1, ny + 7, 5, 1, "m");
      for (let i = 0; i < 4; i++) rect(nx + 1 + i * 2, ny - 1, 1, 3, "S");
      rect(nx, ny + 10, 9, 1, "T");
      hand(cx + 13, 43.5, "stuv");
    },
    arms() {
      limb(cx - 5, 31, cx + 2, 41, 3, "abcde");
      limb(cx + 2, 41, hx + 11 + push, 30.5, 2.8, "abcde");
      // マイク
      const mx = hx + 12 + push, my = 30;
      ol("K", () => seg(mx - 1, my + 1, mx + 6, my - 3, 1.6, 1.6, lit("jkl")));
      oell(mx + 8.5, my - 4.6, 3.6, 3.6, "jklm", "K");
      rect(Math.round(mx + 7), Math.round(my - 6.5), 2, 1, "n");
      hand(mx - 0.5, my + 1, "stuv");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return reporter_16bit;
},
function(){
const architect_16bit = (() => {
  // 建築家
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "F": "#7a0c1c", "G": "#b8182c", "H": "#e84458", "L": "#2a2a34", "M": "#3c3c4a", "N": "#54546a", "O": "#6e6e88", "f": "#241c18", "g": "#3e302a", "h": "#5c4a40", "i": "#7c665a", "P": "#3a2418", "Q": "#5a382a", "R": "#7a5240", "j": "#1c3c78", "k": "#2c5cb0", "l": "#5c8ee0", "m": "#a8c8ff", "y": "#a8742c", "z": "#e0a850", "w": "#ffd890" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.7 : 1.4, big ? 2.6 : 2.2, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        const rx0 = Math.round(ex) - 3, ry0 = Math.round(hy + 1.6) - 3;
        rect(rx0, ry0, 7, 1, "K"); rect(rx0, ry0 + 6, 7, 1, "K"); rect(rx0, ry0, 1, 7, "K"); rect(rx0 + 6, ry0, 1, 7, "K");
      }
      rect(Math.round(hx + 5.4) + 1, Math.round(hy + 1.6) - 1, 1, 1, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 38 || f === 39;
  const tap = kf(t, [[0, 0], [0.3, 0], [0.38, 1], [0.44, 0], [0.5, 0], [1, 0]]);
  const cx = 30, hx = cx + 1;
  human({
    cx, blink, glasses: true, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
    mid() {
      // 襟とサスペンダー
      poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u");
      poly([[cx - 5, 28], [cx - 1.5, 28], [cx, 33], [cx - 3, 31]], "e");
      poly([[cx + 5, 28], [cx + 1.5, 28], [cx, 33], [cx + 3, 31]], "d");
      for (const dx of [-5, 3.5]) { rect(cx + dx, 29, 2, 18, "G"); rect(cx + dx, 29, 1, 18, "H"); }
      rect(cx - 6, 46, 4, 2, "F"); rect(cx + 2.5, 46, 4, 2, "F");
      // 脇に抱えた青い図面と定規
      oseg(cx - 14, 57, cx - 10, 32, 3.8, 3.8, lit("jkl"), "K");
      oell(cx - 10, 32, 3.8, 2, "mmm", "K");
      rect(cx - 15, 49, 2, 8, "m");
      rect(cx - 12, 39, 4, 1, "j");
      oseg(cx - 17, 58, cx - 15, 40, 1, 1, "z", "K");
      seg(cx - 17, 58, cx - 15.2, 41, 0.5, 0.5, "w");
      limb(cx + 7, 31, cx + 8, 44, 3, "abcde");
    },
    arms() {
      // 図面を叩く手
      const hxp = cx - 9, hyp = 37 + 3 * tap;
      limb(cx - 6, 31, cx - 3, 41, 3, "abcde");
      limb(cx - 3, 41, hxp, hyp, 2.8, "abcde");
      hand(hxp - 0.5, hyp, "stuv");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return architect_16bit;
},
function(){
const lawyer_16bit = (() => {
  // 弁護士
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#101c3c", "b": "#1c2e5a", "c": "#2c4482", "d": "#4062a8", "e": "#6a8ad0", "F": "#7a0c1c", "G": "#b8182c", "H": "#e84458", "L": "#101c3c", "M": "#1c2e5a", "N": "#2c4482", "O": "#4062a8", "f": "#241c18", "g": "#3e302a", "h": "#5c4a40", "i": "#7c665a", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "I": "#4a2814", "J": "#6e4020", "j": "#92602c", "k": "#bc8444", "y": "#c8a020", "z": "#ffe060", "w": "#fff6c0" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.7 : 1.4, big ? 2.6 : 2.2, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.8 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 26 || f === 27;
  const sw = Math.sin(ph) * 0.9;
  const cx = 24, hx = cx + 1;
  human({
    cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
    back() {
      limb(cx + 7, 31, cx + 9, 44, 3, "abcde");
    },
    mid() {
      // 白シャツとネクタイ
      poly([[cx - 4.5, 28], [cx + 4.5, 28], [cx, 38]], "e");
      poly([[cx - 6, 28], [cx - 2.5, 28], [cx + 1.5, 37], [cx - 3, 41]], "c");
      poly([[cx + 6, 28], [cx + 2.5, 28], [cx - 1.5, 37], [cx + 3, 41]], "b");
      poly([[cx - 1.4, 30], [cx + 1.4, 30], [cx + 2, 33], [cx, 36], [cx - 2, 33]], "H");
      poly([[cx - 1.4, 34], [cx + 1.4, 34], [cx + 2.2, 44], [cx, 46], [cx - 2.2, 44]], "G");
      rect(cx - 1, 34, 1, 10, "H");
      // 金バッジ
      oell(cx - 5.5, 36, 1.7, 1.7, "yzw", "a");
      rect(cx - 8, 44, 16, 1, "a");
    },
    arms() {
      // 鞄を持つ腕（体の横にまっすぐ下ろす）
      const hxp = cx - 1 + sw * 0.4, hyp = 48;
      limb(cx - 5, 31, cx - 3, 40, 3, "abcde");
      limb(cx - 3, 40, hxp, hyp, 2.8, "abcde");
      const bx = cx - 9 + sw, by = 50;
      ol("K", () => rr(bx, by, bx + 18, by + 10.5, 2, "IJjk"));
      oseg(bx + 5, by - 0.5, bx + 7, by - 3, 0.7, 0.7, "y", "K");
      oseg(bx + 7, by - 3, bx + 11, by - 3, 0.7, 0.7, "y", "K");
      oseg(bx + 11, by - 3, bx + 13, by - 0.5, 0.7, 0.7, "y", "K");
      rect(bx + 7, by + 3, 4, 3, "y"); rect(bx + 7, by + 3, 4, 1, "z");
      rect(bx + 1, by + 5, 16, 1, "I");
      hand(hxp, hyp - 0.5, "stuv");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lawyer_16bit;
},
function(){
const judge_16bit = (() => {
  // 裁判官
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#0c0a14", "b": "#1c1828", "c": "#2e2840", "d": "#463e5c", "e": "#625a7c", "f": "#8a94ac", "g": "#b4bcd0", "h": "#dce2f0", "i": "#ffffff", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "I": "#4a2814", "J": "#6e4020", "j": "#92602c", "k": "#bc8444", "n": "#d8dce8", "o": "#ffffff" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.72 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = (f >= 30 && f <= 33);
  const swing = kf(t, [[0, 0.1], [0.2, -1.0], [0.35, -1.0], [0.45, 0.35], [0.5, 0.35], [0.56, 0.1], [0.7, 0.1], [1, 0.1]]);
  const cx = 26, hx = cx + 1;
  human({
    cx, blink, hair: "ghi", style: "short", bangs: -1, top: "abcde", pants: "abcd", shoes: "PQR", hem: 49,
    behindFace() {
      // 巻き毛
      for (const [dx, dy] of [[-10, 5], [-10.5, 10], [-8, 14]]) oell(hx + dx, 18 + dy - 4, 3.4, 3.4, "fghi", "K");
    },
    back() {
      limb(cx - 7, 31, cx - 11, 45, 4.2, "abcde");
    },
    mid() {
      // 法服のすそ（足元まで広がる）
      poly([[cx - 10, 44], [cx + 10, 44], [cx + 14, 58], [cx - 14, 58]], (lx, ly) => {
        const v = 1 - (lx - cx + 14) / 28 * 0.9 + (Math.floor((lx + 60) / 4) % 2 ? 0.07 : -0.05);
        const k = Math.floor(v * 5);
        return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
      });
      ell(cx, 44.5, 10, 1.6, "b");
      // 白い襟飾り
      poly([[cx - 4, 28], [cx + 4, 28], [cx + 2.5, 31], [cx - 2.5, 31]], "u");
      opoly([[cx - 4.5, 29], [cx - 0.5, 30], [cx - 1.5, 41], [cx - 5.5, 39]], "h", "g");
      opoly([[cx + 4.5, 29], [cx + 0.5, 30], [cx + 1.5, 41], [cx + 5.5, 39]], "h", "g");
      for (const y of [33, 36, 39]) { rect(cx - 4, y, 2, 1, "f"); rect(cx + 2, y, 2, 1, "f"); }
    },
    arms() {
      // 木槌を持つ右手（前へ振り下ろす）
      const px = cx + 14, py = 38;
      limb(cx + 5, 31, cx + 11, 40, 4.2, "abcde");
      xf(swing, px, py, 0, 0);
      ol("K", () => seg(px, py + 3, px, py - 9, 1.1, 1.1, "j"));
      ol("K", () => rr(px - 2.4, py - 14, px + 2.4, py - 6.5, 1.5, "IJjk"));
      xf(0, 0, 0, 0, 0);
      xf(0, 0, 0, 0, 0);
      hand(px, py + 1.2, "stuv");
      if (f >= 21 && f <= 25) { glint(px + 8, py - 3, "i"); glint(px + 9, py - 2, "h"); glint(px + 8, py - 1, "i"); glint(px + 11, py - 3, "h"); }
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return judge_16bit;
},
function(){
const dentist_16bit = (() => {
  // 歯科医師
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c5a7c", "b": "#2c7aa0", "c": "#4a9cc4", "d": "#74bee0", "e": "#a8def4", "f": "#201c28", "g": "#3a3444", "h": "#584e64", "i": "#78687c", "L": "#2c5a78", "M": "#3e7a9c", "N": "#5898ba", "O": "#78b4d4", "P": "#3a3a46", "Q": "#5a5a68", "R": "#7c7c8e", "S": "#8a94a8", "T": "#d0d8e4", "U": "#ffffff", "y": "#fff2a0", "z": "#ffe060", "w": "#fffce0", "j": "#8cd0f0" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.7 : 1.4, big ? 2.6 : 2.2, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        const rx0 = Math.round(ex) - 3, ry0 = Math.round(hy + 1.6) - 3;
        rect(rx0, ry0, 7, 1, "K"); rect(rx0, ry0 + 6, 7, 1, "K"); rect(rx0, ry0, 1, 7, "K"); rect(rx0 + 6, ry0, 1, 7, "K");
      }
      rect(Math.round(hx + 5.4) + 1, Math.round(hy + 1.6) - 1, 1, 1, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 12 || f === 13;
  const lampOn = f % 24 < 14;
  const tilt = kf(t, [[0, 0], [0.3, 0], [0.5, 0.55], [0.7, 0.55], [0.9, 0], [1, 0]]);
  const cx = 23, hx = cx + 1, hy = 18;
  human({
    cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
    back() {
      limb(cx + 7, 31, cx + 9, 44, 3, "abcde");
      hand(cx + 9, 45, "stuv");
    },
    mid() {
      poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u");
      poly([[cx - 5.5, 28], [cx - 1.5, 28], [cx + 1, 34], [cx - 2, 36]], "d");
      poly([[cx + 5.5, 28], [cx + 1.5, 28], [cx - 1, 34], [cx + 2, 36]], "c");
      rect(cx - 8, 39, 5, 5, "b"); rect(cx - 8, 39, 5, 1, "e");
      rect(cx - 7, 36, 1, 3, "S"); rect(cx - 6, 36, 1, 2, "W");
      rect(cx + 4, 42, 1, 1, "e");
    },
    arms() {
      const px = cx + 14, py = 35.5;
      limb(cx - 5, 31, cx + 1, 41, 3, "abcde");
      limb(cx + 1, 41, px, py, 2.8, "abcde");
      // 歯科用ミラー（手首で傾く）
      xf(-tilt * 0.9, px, py, 0, 0);
      ol("K", () => seg(px + 1, py - 1, px + 8, py - 6, 0.9, 0.9, "S"));
      oell(px + 10, py - 7.6, 3.3, 3.3, "SjTU", "K");
      rect(Math.round(px + 8.5), Math.round(py - 9.5), 1, 1, "U");
      xf(0, 0, 0, 0, 0);
      hand(px, py + 0.5, "stuv");
    },
    front() {
      // 額ライト
      ol("K", () => rr(hx - 9.5, 9.5, hx + 10.5, 11.6, 1, "TTU"));
      ol("K", () => ell(hx + 4.5, 9.6, 3.6, 3.4, lampOn ? "zyww" : "STTU"));
      if (lampOn) { glint(hx + 10, 6, "w"); glint(hx + 12, 5, "y"); glint(hx + 12, 8, "w"); }
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dentist_16bit;
},
function(){
const sommelier_16bit = (() => {
  // ソムリエ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "F": "#14101c", "G": "#2a2438", "H": "#403852", "I": "#5a5070", "f": "#2a2024", "g": "#463238", "h": "#664a50", "i": "#886a70", "L": "#1c1a24", "M": "#2c2a38", "N": "#403e52", "O": "#585670", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "y": "#c8a020", "z": "#ffe060", "w": "#fff6c0", "j": "#7a0a24", "k": "#b8123a", "l": "#e0305a", "m": "#d4ecf8", "n": "#f4fbff" };

  // ---- 人物の共通部品（右向きの全身・2.5頭身） ----
  const lit = (ramp) => (lx, ly, X, Y, t, rn, sg) => {
    const n = ramp.length, k = Math.floor((0.55 + 0.4 * sg - 0.25 * rn) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function limb(x0, y0, x1, y1, r, ramp) { ol("K", () => seg(x0, y0, x1, y1, r, r * 0.9, lit(ramp))); }
  function hand(x, y, skin) { oell(x, y, 2.4, 2.4, skin || "stuv"); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.5, 0.5, "K"); return; }
    ell(ex, ey, big ? 1.7 : 1.4, big ? 2.6 : 2.2, "K");
    rect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1, "W");
    rect(Math.round(ex), Math.round(ey) + 1, 1, 1, iris || "r");
  }
  function face(hx, hy, o) {
    ol("K", () => ell(hx + 0.5, hy + 1.2, 9.6, 9, o.skin || "stuv"));
    oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    // 髪（前髪）
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + (o.bangs || 0)], [hx + 6.5, hy - 2.6 + (o.bangs || 0)], [hx + 1.5, hy - 5.5 + (o.bangs || 0)], [hx - 3, hy - 2 + (o.bangs || 0)], [hx - 11, hy + 3]], (lx, ly) => {
        const n = hr.length, k = Math.floor((1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * n);
        return hr[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, "stuv");
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) {
        shape(ex - 4.4, hy - 3, ex + 4.4, hy + 6, (lx, ly) => { const nx = (lx - ex) / 3.9, ny = (ly - hy - 1.6) / 3.5, d = nx * nx + ny * ny; return d < 1 && d > 0.8 ? "K" : null; });
      }
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      glint(Math.round(hx + 1.5), Math.round(hy - 0.5), "W");
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.5, o.brow || "r");
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.5, 0.5, o.brow || "r");
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "x");
    rect(Math.round(hx + 10.8), Math.round(hy + 3.8), 1, 1, "s");
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); rect(Math.round(hx + 7.5), Math.round(hy + 7), 1, 1, "x"); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ol("K", () => ell(hx - 5, hy + 9, 8.6, 11.5, hr));
    if (o.style === "bun") ol("K", () => ell(hx - 7, hy - 10, 4.6, 4.6, hr));
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), lit(hr), "K");
    ol("K", () => ell(hx - 1, hy - 1.2, 11.4, 10.8, hr));
  }
  // o: cx, bob, blink, skin, hair, style, top, hem, pants, shoes, skirt
  //    back() 胴体の後ろ / mid() 胴体の前 / front() 頭の後ろ / arms() 腕
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      // 脚（細く短い）
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || "stuv");
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || "stuv");
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const blink = f === 6 || f === 7;
  const swirl = kf(t, [[0, 0], [0.15, 0], [0.5, 1], [0.8, 0], [1, 0]]);
  const gx = 0 + 2.2 * Math.sin(ph * 2) * swirl, gy = 1.2 * Math.cos(ph * 2) * swirl - 1.2 * swirl;
  const cx = 23, hx = cx + 1;
  human({
    cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
    back() {
      limb(cx + 7, 31, cx + 9, 44, 3, "abcde");
    },
    mid() {
      // 黒いベスト
      poly([[cx - 9.5, 29], [cx - 3, 29], [cx - 0.5, 38], [cx - 3, 46], [cx - 9.5, 46]], (lx, ly) => "FGH"[Math.min(2, Math.floor((lx - cx + 9.5) / 4.2))]);
      poly([[cx + 9.5, 29], [cx + 3, 29], [cx + 0.5, 38], [cx + 3, 46], [cx + 9.5, 46]], (lx, ly) => "FGH"[Math.max(0, 2 - Math.floor((cx + 9.5 - lx) / 4.2) + 0)] );
      poly([[cx - 3.5, 28], [cx + 3.5, 28], [cx, 33]], "u");
      // 蝶ネクタイ
      poly([[cx, 30.5], [cx - 3.2, 29], [cx - 3.2, 32.2]], "F");
      poly([[cx, 30.5], [cx + 3.2, 29], [cx + 3.2, 32.2]], "G");
      rect(cx - 0.5, 30, 2, 2, "H");
      rect(cx + 3, 39, 4, 1, "G");
      // 金バッジ
      oell(cx + 5.5, 35, 1.8, 1.8, "yzw", "F");
      // 長い白いソムリエエプロン
      poly([[cx - 8, 43], [cx + 8, 43], [cx + 9, 58], [cx - 9, 58]], (lx, ly) => {
        const v = 1 - (lx - cx + 9) / 18 * 0.75;
        const k = Math.floor(v * 5);
        return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
      });
      rect(cx - 8, 43, 17, 2, "b"); rect(cx - 8, 43, 17, 1, "e");
      rect(cx + 7, 44, 1, 13, "b");
      rect(cx - 8, 56, 17, 2, "b");
    },
    arms() {
      const px = cx + 14, py = 35.5;
      limb(cx - 5, 31, cx + 1, 41, 3, "FGHI");
      limb(cx + 1, 41, px, py, 2.8, "abcde");
      // ワイングラス
      const g0 = px + 1 + gx, g1 = py - 6 + gy;
      ol("K", () => ell(g0 + 2, g1 - 1, 5.2, 5.6, "mmnn"));
      seg(g0 + 2, g1 + 4, px + 1.4, py - 1, 0.5, 0.5, "m");
      ol("K", () => seg(px - 1, py + 1, px + 3.5, py + 1, 0.8, 0.8, "m"));
      // ワインの面
      const lv = g1 + 0.5 + 0.6 * Math.sin(ph * 4) * swirl;
      shape(g0 - 4, g1 - 6, g0 + 8, g1 + 6, (lx, ly) => {
        const nx = (lx - g0 - 2) / 5.2, ny = (ly - g1 + 1) / 5.6;
        if (nx * nx + ny * ny >= 0.78 || ly < lv) return null;
        return ly < lv + 1.4 ? "l" : (lx < g0 + 1 ? "k" : "j");
      });
      glint(Math.round(g0 - 1), Math.round(g1 - 4), "W");
      hand(px, py + 0.8, "stuv");
    }
  });
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sommelier_16bit;
}
]);
