window.pixelBatch("4941-16bit",[
function(){
const food_waste_dryer_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const open = f < 14;
  const dry = f >= 32;
  // 開いた蓋
  if (open) {
    part(() => {
      xf(0.5, 54, 25);
      box(20, 19, 34, 7, GR, 3);
      box(31, 16, 12, 4, DG, 1);
      still();
    });
  }
  // 本体
  part(() => {
    box(16, 24, 40, 38, WH, 7);
    box(16, 24, 40, 9, GR, 4);
    rect(17, 33, 38, 2, DG[2]);
  });
  part(() => box(20, 61, 8, 4, DK));
  part(() => box(44, 61, 8, 4, DK));
  if (open) {
    part(() => { ell(36, 26, 15, 3.6, DK.slice(0, 3)); });
  } else {
    part(() => {
      box(18, 18, 36, 8, GR, 4);
      box(30, 15, 12, 4, DG, 1);
      line(23, 20, 33, 20, GR[4]);
    });
  }
  // 中が見える丸窓
  part(() => { ell(36, 46, 14.5, 14.5, GY); });
  part(() => { ell(36, 46, 11.5, 11.5, DK.slice(0, 3)); });
  const inside = DK.slice(0, 3);
  if (f >= 8 && !dry) {
    const a0 = f * Math.PI / 6;
    [[OR, 4, 2.4], [LM, 4, 3], [GD, 3.4, 2], [GR, 3.6, 2.6], [RD, 2.4, 2.4]].forEach((q, i) => {
      const a = a0 + i * 1.26, x = 36 + Math.cos(a) * 6.5, y = 46 + Math.sin(a) * 6.5;
      xf(a, x, y); ell(x, y, q[1], q[2], q[0]); still();
    });
    arc(36, 46, 10, a0, a0 + 1.2, WH[2]);
    arc(36, 46, 10, a0 + 3.14, a0 + 4.3, WH[2]);
  } else {
    part(() => {
      ell(36, 55, 9, 5.5, BR.slice(1));
      for (let i = 0; i < 26; i++) dot(29 + (i * 11) % 15, 52 + (i * 7) % 5, i % 3 ? TN[2] : TN[4]);
    });
    if (dry) for (let i = 0; i < 6; i++) glint(30 + (i * 5) % 13, 40 + ((f * 2 + i * 7) % 12), TN[3]);
  }
  line(28, 40, 32, 36, IC[2]); line(27, 43, 29, 41, IC[3]);
  // 表示灯
  const lamp = dry ? GR : open ? BL : f % 6 < 3 ? OR : GD;
  part(() => ell(48.5, 29, 2.8, 2.8, lamp));
  glint(48, 28, "#ffffff");
  line(21, 29, 30, 29, GR[4]);
  line(20, 37, 20, 55, "#ffffff");
  // 落ちる野菜くず
  if (f < 12) {
    const y = 8 + f * 1.5;
    xf(0, 0, 0, 13 - f * 0.9, 0);
    part(() => { tube(28, y, 33, y + 4, 3, 0.8, OR); line(27, y - 2, 24, y - 4, GR[3]); });
    part(() => { xf(0.6 + f * 0.2, 39, y - 1); ell(39, y - 1, 5, 2.8, LM); line(35, y - 1, 43, y - 1, LM[4]); still(); });
    part(() => { path([[43, y + 6], [46, y + 3], [49, y + 6], [48, y + 9]], 1.2, 1.2, GD); });
    still();
  }
  if (dry && f % 8 < 4) { spark(10, 30, 2, GR[3]); spark(61, 45, 1, GR[3]); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_waste_dryer_16bit;
},
function(){
const makgeolli_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const brass = ["#8a5a10", "#c28c18", "#edba28", "#ffdb48", "#fff6a6"];
  const milk = ["#b9a98e", "#d9ccb0", "#efe6cf", "#fbf6e6", "#ffffff"];
  const bob = Math.round(Math.sin(ph * 2));
  // 浅い椀
  part(() => {
    ell(43, 60, 15, 6, brass.slice(0, 3));
    shape(19, 54, 67, 65, (x, y) => {
      const nx = (x - 43) / 23, ny = (y - 54) / 11;
      if (y < 54 || nx * nx + ny * ny > 1) return null;
      return pick(brass, 0.6 - nx * 0.45 - ny * 0.25);
    });
    ell(43, 54, 23, 6.5, brass.slice(1));
    ell(43, 54.5, 20, 4.8, milk.slice(1, 4));
  });
  const rr = (f % 12) / 12;
  shape(24, 50, 62, 59, (x, y) => {
    const d = Math.hypot((x - 50) / (3 + rr * 9), (y - 55) / (1 + rr * 2.5));
    return d > 0.75 && d < 1.05 ? milk[1] : null;
  }, milk);
  xf(0.3, 24, 28, 0, bob);
  // 持ち手
  part(() => {
    path([[12, 24], [11, 13], [18, 8], [28, 8], [35, 13], [36, 22]], 2.2, 2.2, GY);
    path([[16, 9.5], [23, 7.5], [30, 9.5]], 2.8, 2.8, BR);
  });
  // 注ぎ口
  part(() => { path([[34, 32], [42, 28], [47, 23]], 4.2, 2.4, brass); });
  // やかん本体
  part(() => {
    ell(23, 30, 17, 14, brass);
    box(9, 36, 29, 8, brass, 4);
    ell(14, 33, 4, 3.4, brass[1], brass);
    ell(13, 32, 2.4, 2, brass[3], brass);
    ell(31, 38, 3, 2, brass[1], brass);
    ell(19, 22, 4, 2.4, brass[4], brass);
  });
  part(() => { ell(23, 18.5, 10, 3.6, brass); ell(23, 14.5, 2.8, 2.6, BR); });
  const tip = fwd(48, 22);
  still();
  // 注ぐ流れ
  part(() => {
    const p = [[tip[0], tip[1]], [tip[0] + 3, tip[1] + 3], [tip[0] + 4, tip[1] + 11], [51, 54]];
    path(p, 1.8, 2.4, milk.slice(1));
  });
  for (let k = 0; k < 3; k++) {
    const t = ((f * 2 + k * 8) % 24) / 24;
    dot(tip[0] + 3 + t * 1.5, tip[1] + 3 + t * (50 - tip[1]), "#ffffff");
  }
  ell(51, 54.5, 4 + (f % 4 < 2 ? 1 : 0), 1.8, milk[4]);
  // はじける泡
  [[30, 54, 0], [37, 56, 5], [58, 54, 9], [44, 57, 13], [34, 52, 18], [60, 56, 21]].forEach(q => {
    const t = (f + q[2]) % 24;
    if (t < 14) {
      const r = 1 + Math.floor(t / 6);
      ell(q[0], q[1], r + 0.4, r + 0.4, milk[1]);
      ell(q[0], q[1], r - 0.4, r - 0.4, milk[3]);
      dot(q[0] - 1, q[1] - 1, "#ffffff");
    } else if (t < 18) {
      glint(q[0] - 3, q[1] - 2, milk[1]); glint(q[0] + 3, q[1] - 2, milk[1]); glint(q[0], q[1] - 4, milk[1]);
    }
  });
  if (f % 16 < 6) spark(56, 45, f % 16 < 3 ? 1 : 2, GD[3]);
  if ((f + 8) % 16 < 6) spark(63, 36, 1, GD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return makgeolli_16bit;
},
function(){
const obidome_netsuke_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const sw = Math.sin(ph) * 3.5;
  const tw = (f >= 20 && f < 32) ? [0, -0.18, -0.3, -0.1, 0.05, -0.22, -0.3, -0.15, 0, 0.05, 0, 0][f - 20] : 0;
  const breath = Math.sin(ph * 2) * 0.6;
  // 組紐
  const braid = (p, r) => {
    part(() => {
      path(p, r, r, RD.slice(1));
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i], b = p[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
        for (let k = 0; k < n; k++) {
          const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
          line(x - 1, y - 1, x + 1, y + 1, RD[0]);
          dot(x, y - 1, RD[4]);
        }
      }
    });
  };
  const bx = 46 + sw * 0.6;
  braid([[bx, 22], [bx - 8 + sw, 13], [bx - 4 + sw, 6], [bx + 6 + sw, 6], [bx + 9 + sw, 12], [bx, 22]], 1.4);
  braid([[bx, 24], [49 + sw * 0.3, 31], [46, 39]], 1.5);
  braid([[bx + 1, 24], [57 + sw, 28], [61 + sw, 37]], 1.2);
  part(() => { poly([[59 + sw, 37], [63 + sw, 37], [66 + sw * 0.8, 47], [57 + sw * 0.8, 47]], RD[2]); box(58 + sw, 35, 7, 4, GD, 1); for (let k = 0; k < 4; k++) line(59 + sw + k * 2, 40, 58 + sw * 0.8 + k * 2.4, 46, RD[1]); });
  part(() => {
    ell(bx, 22, 5.5, 5.5, TE);
    line(bx - 4, 23, bx + 4, 21, GD[3]);
    dot(bx - 2, 19, "#ffffff"); dot(bx - 1, 19, TE[4]);
  });
  // 体
  part(() => {
    ell(39, 50 - breath * 0.5, 24, 16 + breath, IV);
    ell(54, 54, 9, 9, IV.slice(0, 4));
    arc(52, 55, 10, 2.6, 4.6, IV[1]);
    line(38, 62, 50, 62, IV[1]);
  });
  part(() => ell(62, 50, 5, 5, IV));
  // 奥の耳
  part(() => {
    xf(-0.32 + tw * 0.5, 30, 40);
    ell(42, 36, 13, 4.2, IV.slice(0, 4));
    still();
  });
  // 頭
  part(() => {
    ell(24, 50, 15, 13, IV);
    ell(15, 55, 7, 6, IV.slice(1));
  });
  // 手前の耳
  part(() => {
    xf(-0.02 + tw, 28, 41);
    ell(42, 41, 15, 5.2, IV);
    ell(43, 41.5, 11, 2.2, PK.slice(2));
    still();
  });
  // 眠る顔
  line(15, 49, 17, 51, BR[1]); line(17, 51, 21, 51, BR[1]); line(21, 51, 23, 49, BR[1]);
  dot(16, 52, BR[1]); dot(19, 52, BR[1]);
  rect(10, 54, 3, 2, PK[1]); line(11, 56, 11, 58, BR[2]); line(11, 58, 14, 59, BR[2]);
  ell(21, 56, 2.6, 1.6, PK[3]);
  // 前足と彫り線
  part(() => ell(20, 63, 6, 3, IV));
  part(() => ell(32, 63, 6, 3, IV));
  line(19, 62, 19, 65, IV[1]); line(31, 62, 31, 65, IV[1]);
  arc(47, 52, 9, 3.4, 4.6, IV[1]);
  dot(30, 45, "#ffffff"); dot(31, 44, "#ffffff");
  const z = f % 24;
  if (z < 16) {
    const x = 9 + z * 0.3, y = 36 - z * 0.7;
    glint(x, y, BL[2]); glint(x + 1, y, BL[2]); glint(x + 2, y, BL[2]); glint(x + 1, y + 1, BL[2]); glint(x, y + 2, BL[2]); glint(x + 1, y + 2, BL[2]); glint(x + 2, y + 2, BL[2]);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return obidome_netsuke_16bit;
},
function(){
const baseball_base_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const off = f < 12 ? -4 + 4 * Math.sin(f / 12 * Math.PI / 2) : f < 36 ? 0 : -4 * (f - 36) / 12;
  const bump = f >= 11 && f < 23 ? [-2, -3, -2, 0, 1, 0, -1, -1, 0, 0, 0, 0][f - 11] : 0;
  const dirt = ["#6e3a1e", "#95542a", "#bd7438", "#d99650", "#f0bb74"];
  part(() => {
    ell(36, 55, 31, 12, dirt);
    for (let i = 0; i < 40; i++) {
      const x = 9 + (i * 23) % 55, y = 47 + (i * 7) % 17;
      shape(x, y, x + 1, y, () => i % 3 ? dirt[1] : dirt[4], dirt);
    }
    line(8, 58, 30, 62, dirt[1]); line(10, 55, 28, 58, dirt[1]);
  });
  // 塁
  xf(0, 0, 0, 0, bump);
  part(() => {
    poly([[30, 49], [47, 58], [47, 63], [30, 54]], WH[1]);
    poly([[47, 58], [66, 49], [66, 54], [47, 63]], WH[0]);
    poly([[30, 49], [49, 40], [66, 49], [47, 58]], WH[3]);
    poly([[35, 49], [49, 43], [61, 49], [47, 55]], WH[4]);
    line(31, 49, 47, 57, WH[2]);
  });
  still();
  // 足
  xf(0, 0, 0, off, 0);
  part(() => {
    tube(18, 19, 25, 31, 7.5, 6.5, WH.slice(1));
    line(13, 18, 21, 34, RD[2]); line(14, 18, 22, 34, RD[2]);
  });
  part(() => {
    tube(24, 31, 34, 39, 5.6, 4.6, BL.slice(0, 4));
    line(22, 35, 27, 28, WH[3]); line(23, 36, 28, 29, WH[2]);
  });
  part(() => {
    xf(0.5, 41, 43, off, 0);
    box(32, 37, 17, 11, DK, 4);
    ell(48, 43.5, 8, 5.5, DK);
    box(32, 47, 25, 4, GY, 1);
    for (let k = 0; k < 5; k++) poly([[34 + k * 5, 50], [38 + k * 5, 50], [36 + k * 5, 55]], GY[4]);
    for (let k = 0; k < 3; k++) line(41 + k * 3, 38, 40 + k * 3, 41, WH[4]);
    line(34, 40, 38, 39, DK[4]);
  });
  still();
  // 土煙
  const t = f < 12 ? f / 12 * 0.4 : (f - 12) / 36;
  const dust = ["#b0855c", "#cfa678", "#e6c69a", "#f4ddb8"];
  [[17, 50, 5.5, -5, -8], [24, 54, 4.5, -2, -4], [12, 56, 3.5, -2, -3], [56, 40, 3, 3, -10], [31, 57, 3, 0, 3]].forEach((q, i) => {
    if (i === 3 && (f < 11 || f > 34)) return;
    const s = Math.sin(Math.min(1, t * 1.1 + 0.25) * Math.PI);
    const r = q[2] * (0.45 + 0.65 * s), x = q[0] + q[3] * t, y = q[1] + q[4] * t;
    ell(x, y, r, r * 0.75, dust);
    ell(x + r * 0.9, y + 1, r * 0.6, r * 0.5, dust);
    ell(x - r * 0.6, y - r * 0.6, r * 0.45, r * 0.45, dust);
    glint(x - r - 2, y - 2, dust[1]); glint(x + r, y - r - 1, dust[1]);
  });
  if (f >= 11 && f < 30) {
    for (let k = 0; k < 6; k++) {
      const u = (f - 11) / 18, a = -2.6 + k * 0.42;
      glint(48 + Math.cos(a) * 20 * u, 42 + Math.sin(a) * 26 * u + 18 * u * u, dirt[k % 2 + 1]);
    }
    if (f < 18) { spark(62, 36, 3, GD[3]); spark(55, 30, 1, GD[3]); }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return baseball_base_16bit;
},
function(){
const finless_porpoise_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const skin = ["#56627e", "#7b89a6", "#a3b1c9", "#c6d2e2", "#e6eef7"];
  const bob = Math.round(Math.sin(ph * 2) * 2);
  let sx = 1;
  if (f >= 30) {
    const c = Math.cos((f - 30) / 18 * Math.PI * 2);
    sx = Math.abs(c) < 0.45 ? (c < 0 ? -0.45 : 0.45) : c;
  }
  const flip = Math.sin(ph * 4) * 3;
  const tilt = Math.sin(ph * 2 + 1) * 0.08;
  xf(tilt, 32, 39, 0, bob, sx);
  // 尾びれ
  part(() => {
    poly([[14, 39], [6, 27 + flip], [10, 28 + flip], [15, 34], [17, 39]], skin[2]);
    poly([[14, 40], [7, 49 + flip], [12, 49 + flip], [17, 43], [17, 39]], skin[1]);
    line(14, 38, 8, 30 + flip, skin[3]);
  });
  // 奥の胸びれ
  part(() => { tube(43, 45, 49, 56, 3, 1, skin.slice(0, 3)); });
  // 体
  part(() => {
    tube(13, 39, 36, 37, 3, 12, skin);
    ell(39, 37, 18, 15, skin);
  });
  shape(20, 37, 56, 52, (x, y) => {
    const nx = (x - 41) / 16, ny = (y - 48) / 7;
    return nx * nx + ny * ny < 1 ? (y > 49 ? skin[3] : skin[4]) : null;
  }, skin);
  // 顔
  if (sx > 0) {
    if (f % 24 === 14 || f % 24 === 15) line(46, 35, 50, 35, K);
    else { ell(48, 35, 2.8, 3.2, K); dot(47, 34, "#ffffff"); dot(47, 33, "#ffffff"); }
    line(45, 30, 49, 29, skin[1]);
    line(47, 44, 50, 45, K); line(50, 45, 55, 42, K); dot(46, 43, K);
    ell(45, 40.5, 2.6, 1.5, PK[3]);
    ell(36, 27, 6, 2.6, skin[4]);
    dot(52, 30, skin[4]);
  }
  // 手前の胸びれ
  part(() => { tube(34, 45, 29 - flip * 0.4, 56, 4, 1.2, skin); });
  still();
  // 水の輪
  if (f < 30) {
    for (let k = 0; k < 2; k++) {
      const t = (f - k * 10) / 20;
      if (t < 0 || t > 1) continue;
      const x = 56 + t * 5, y = 40 - t * 20 + bob, rx = 2 + t * 2, ry = 3 + t * 3.5;
      shape(x - rx - 2, y - ry - 2, x + rx + 2, y + ry + 2, (px, py) => {
        const d = Math.hypot((px - x) / (rx + 1), (py - y) / (ry + 1));
        const e = Math.hypot((px - x) / Math.max(1, rx - 1.2), (py - y) / Math.max(1, ry - 1.2));
        return d <= 1 && e > 1 ? (py < y ? IC[3] : BL[3]) : null;
      });
    }
  }
  [[10, 16, 0], [20, 61, 17], [58, 57, 31], [27, 11, 40]].forEach(q => {
    const t = ((f + q[2]) % 48) / 48;
    arc(q[0], q[1] - t * 6, 1.6, 0, 6.3, BL[3]);
    glint(q[0] - 1, q[1] - t * 6 - 1, IC[3]);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return finless_porpoise_16bit;
},
function(){
const water_bed_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const water = ["#1b3f94", "#2766c4", "#3b93e6", "#6cc0f6", "#c4ecff"];
  const surf = x => 39 + Math.sin(ph * 3 - x * 0.2) * 3.2 * Math.sin(Math.max(0, Math.min(1, (x - 11) / 49)) * Math.PI) - 1;
  // ヘッドボードと足板
  part(() => { box(5, 22, 9, 40, BR, 3); box(7, 26, 4, 20, TN, 2); });
  part(() => { box(60, 36, 7, 26, BR, 3); });
  part(() => { box(5, 61, 7, 6, BR, 1); });
  part(() => { box(60, 61, 7, 6, BR, 1); });
  // 水のマット
  part(() => {
    shape(12, 30, 62, 55, (x, y) => {
      const t = surf(x), edge = x < 15 ? 15 - x : x > 59 ? x - 59 : 0;
      if (y < t + edge || y > 55 - edge * 0.5) return null;
      const d = y - t;
      if (d < 2) return water[4];
      if (d < 5) return water[3];
      if (y > 51) return water[0];
      if (Math.sin(x * 0.35 + y * 0.5 - ph * 4) > 0.86) return water[3];
      return y > 47 ? water[1] : water[2];
    });
    line(16, 48, 16, 52, water[4]); line(58, 47, 58, 51, water[3]);
  });
  // 泡
  [[22, 0, 1.6], [31, 13, 2.2], [42, 29, 1.6], [52, 7, 2], [37, 38, 1.2], [47, 20, 1.2]].forEach(q => {
    const t = ((f + q[1]) % 48) / 48;
    const x = q[0] + Math.sin(t * 12) * 1.5, y = 52 - t * (50 - surf(q[0]));
    ell(x, y, q[2] + 0.5, q[2] + 0.5, water[4], water);
    ell(x + 0.4, y + 0.4, q[2] - 0.5, q[2] - 0.5, water[2], water);
  });
  // 枠
  part(() => {
    box(10, 54, 53, 8, BR, 1);
    line(14, 58, 58, 58, BR[1]);
    for (let x = 20; x < 60; x += 12) ell(x, 57.5, 1.4, 1.4, GD);
  });
  // 枕
  const py = surf(23) - 4;
  part(() => {
    xf((surf(30) - surf(16)) * 0.03, 23, py);
    ell(23, py, 11, 6.4, WH);
    box(15, py - 3, 17, 8, WH, 4);
    line(19, py - 1, 27, py - 2, "#ffffff"); line(17, py + 2, 29, py + 2, WH[1]);
    still();
  });
  // 跳ねるしずく
  [[36, 0], [48, 16], [54, 32]].forEach(q => {
    const t = ((f + q[1]) % 24) / 24;
    if (t < 0.7) {
      const u = t / 0.7;
      const x = q[0] + u * 4, y = surf(q[0]) - 3 - Math.sin(u * Math.PI) * 12;
      part(() => { ell(x, y, 1.8, 2.2, water.slice(2)); });
    }
  });
  if (f % 16 < 8) spark(30, 24, f % 16 < 4 ? 1 : 2, IC[2]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return water_bed_16bit;
},
function(){
const sos_emergency_post_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const yel = ["#8a5a08", "#c48a0c", "#f0b814", "#ffd828", "#fff07a"];
  const glow = f % 12 < 6;
  // 土台
  part(() => { box(20, 62, 33, 5, GY, 2); });
  part(() => { box(25, 58, 23, 5, DK, 1); });
  // 柱
  part(() => {
    box(26, 24, 21, 35, yel, 3);
    for (let x = 27; x < 46; x++) for (let y = 52; y < 56; y++) dot(x, y, Math.floor((x + y) / 3) % 2 ? DK[1] : yel[3]);
    line(29, 27, 29, 49, yel[4]);
  });
  // 赤い押しボタン
  part(() => { ell(36.5, 33, 8, 8, WH.slice(1)); });
  part(() => {
    ell(36.5, 33, 5.6, 5.6, glow ? ["#c01c28", "#ee3030", "#ff5a48", "#ff9078", "#ffd0b0"] : RD);
    dot(34, 30, "#ffffff"); dot(35, 30, "#ffffff"); dot(34, 31, "#ffffff");
  });
  // 受話口
  part(() => {
    box(30, 43, 14, 8, GY, 2);
    for (let y = 45; y <= 49; y += 2) line(32, y, 41, y, DK[1]);
  });
  // 青い灯
  part(() => { box(27, 20, 19, 5, GY, 1); });
  const lamp = ["#14287a", "#1e48c0", "#2a78ee", "#54b0ff", "#c8ecff"];
  part(() => {
    shape(29, 6, 44, 19, (x, y) => {
      const nx = (x - 36.5) / 7.5, ny = (y - 15) / 9;
      if (ny < 0 && nx * nx + ny * ny > 1) return null;
      if (Math.abs(nx) > 1) return null;
      const sweep = Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI + 0.5;
      const d = Math.abs(((sweep - (f % 12) / 12) % 1 + 1) % 1);
      if (d < 0.14) return lamp[4];
      if (d < 0.28) return lamp[3];
      return nx > 0.45 ? lamp[0] : nx < -0.4 ? lamp[2] : lamp[1];
    });
    dot(33, 9, "#ffffff"); dot(32, 10, "#ffffff");
  });
  // 広がる波
  for (let k = 0; k < 2; k++) {
    const r = 12 + ((f + k * 6) % 12);
    arc(36.5, 14, r, -0.45, 0.45, lamp[3]);
    arc(36.5, 14, r, Math.PI - 0.45, Math.PI + 0.45, lamp[3]);
    arc(36.5, 14, r + 1, -0.3, 0.3, lamp[2]);
    arc(36.5, 14, r + 1, Math.PI - 0.3, Math.PI + 0.3, lamp[2]);
  }
  if (glow) {
    for (const s of [-1, 1]) {
      glint(36.5 + s * 14, 33, RD[3]); glint(36.5 + s * 15, 33, RD[3]); glint(36.5 + s * 16, 33, RD[3]);
      glint(36.5 + s * 13, 27, RD[3]); glint(36.5 + s * 14, 26, RD[3]);
      glint(36.5 + s * 13, 39, RD[3]); glint(36.5 + s * 14, 40, RD[3]);
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sos_emergency_post_16bit;
},
function(){
const mine_tunnel_rails_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const rock = ["#241c30", "#3a3048", "#54475f", "#716279", "#958598"];
  // 岩肌
  part(() => {
    box(6, 7, 60, 59, rock[2], 9);
    for (let i = 0; i < 70; i++) {
      const x = 8 + (i * 31) % 57, y = 9 + (i * 19) % 55, r = 2.5 + (i % 4);
      ell(x, y, r, r * 0.75, rock.slice(1), rock);
    }
  });
  // 奥へ続く坑道
  const hole = (x0, x1, y0, y1, c) => {
    box(x0, y0 + 6, x1 - x0, y1 - y0 - 6, c);
    ell((x0 + x1 - 1) / 2, y0 + 7, (x1 - x0) / 2, 7, c);
  };
  hole(14, 59, 12, 64, rock[1]);
  hole(21, 52, 18, 54, rock[0]);
  hole(28, 45, 24, 46, "#160f22");
  hole(33, 40, 29, 42, "#0c0814");
  // 地面
  poly([[10, 65], [31, 41], [42, 41], [63, 65]], "#4a3426");
  poly([[16, 65], [33, 42], [40, 42], [57, 65]], "#5e432c");
  for (let k = 0; k < 6; k++) {
    const u = [0.02, 0.2, 0.42, 0.68, 0.84, 0.95][k];
    const y = 64 - u * 21, hw = 18 - u * 15;
    box(Math.round(36.5 - hw), Math.round(y), Math.round(hw * 2) + 1, k < 3 ? 3 : 2, BR.slice(0, 4).concat([BR[3]]));
  }
  for (const s of [-1, 1]) {
    tube(36.5 + s * 13, 65, 36.5 + s * 2, 42, 1.4, 0.5, GY);
    line(36.5 + s * 13 - 1, 64, 36.5 + s * 2, 42, GY[4]);
  }
  // 支柱（奥から手前）
  const frame = (x0, x1, top, bot, w, c) => {
    part(() => {
      cyl(x0, top, w, bot - top, c);
      cyl(x1 - w, top, w, bot - top, c);
      box(x0 - 1, top - w + 1, x1 - x0 + 2, w, c, 1);
      tube(x0 + w - 1, top + w + 1, x0 + w + 2, top, 1, 1, c);
      tube(x1 - w, top + w + 1, x1 - w - 3, top, 1, 1, c);
      for (let y = top + 4; y < bot - 2; y += 7) { dot(x0 + 1, y, c[0]); dot(x1 - 2, y + 2, c[0]); }
    });
  };
  frame(28, 46, 29, 46, 2, BR.slice(0, 4).concat([BR[3]]));
  frame(21, 53, 23, 54, 3, BR);
  frame(11, 63, 17, 66, 5, BR);
  // 青い鉱石
  const ores = [[9, 30, 0], [63, 40, 12], [17, 47, 24], [56, 25, 36], [9, 52, 30], [50, 52, 6]];
  ores.forEach(o => {
    const x = o[0], y = o[1];
    part(() => {
      poly([[x - 3, y + 3], [x - 2, y - 3], [x, y - 1], [x + 1, y + 3]], BL[3]);
      poly([[x - 1, y + 3], [x + 2, y - 5], [x + 4, y], [x + 3, y + 3]], BL[2]);
      line(x + 2, y - 3, x, y + 2, BL[4]);
      dot(x - 2, y - 1, IC[3]);
    });
    const t = (f + o[2]) % 24;
    if (t < 8) spark(x + 2, y - 4, t > 2 && t < 6 ? 3 : 1, BL[4]);
  });
  // 吊り灯
  const a = Math.sin(ph * 2) * 0.28;
  xf(a, 36, 17);
  part(() => {
    line(36, 17, 36, 25, GY[2]);
    box(32, 24, 9, 3, DK, 1);
    box(32, 27, 9, 9, f % 8 < 4 ? GD : ["#a0661a", "#d99a20", "#ffc636", "#ffe668", "#fffbd0"], 2);
    rect(35, 29, 3, 5, "#fffbd0");
    box(31, 35, 11, 3, DK, 1);
  });
  const c = fwd(36.5, 31);
  still();
  for (let k = 0; k < 8; k++) {
    const q = k * Math.PI / 4 + 0.39, r = 9 + (f % 8 < 4 ? 0 : 1);
    glint(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, GD[3]);
    glint(c[0] + Math.cos(q) * (r + 1), c[1] + Math.sin(q) * (r + 1), GD[2]);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mine_tunnel_rails_16bit;
},
function(){
const raised_bog_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const red = ["#5a1a2a", "#8a2c34", "#b4463c", "#d8694a", "#f39a68"];
  const moss = ["#28421c", "#406622", "#62902c", "#8fba38", "#c6e25a"];
  // 泥炭の土台
  part(() => {
    ell(36, 54, 31, 13, BR.slice(0, 4));
    ell(36, 49, 31, 12, moss.slice(0, 4));
  });
  const mound = (x, y, rx, ry, c) => {
    part(() => {
      ell(x, y, rx, ry, c);
      for (let i = 0; i < rx * ry / 3; i++) {
        const dx = ((i * 7.3) % (rx * 2)) - rx, dy = ((i * 4.7) % (ry * 1.6)) - ry * 0.8;
        shape(Math.round(x + dx), Math.round(y + dy), Math.round(x + dx), Math.round(y + dy), () => i % 2 ? c[4] : c[1], c.slice(2));
      }
    });
  };
  mound(16, 43, 11, 8, red);
  mound(31, 39, 12, 8, moss);
  mound(50, 40, 13, 9, red);
  mound(60, 50, 6, 6, moss);
  mound(11, 53, 6, 5, moss);
  // 小池
  part(() => {
    ell(27, 52, 15, 7.5, BL.slice(1, 3).concat([BL[2]]));
    ell(27, 53, 12, 5, BL.slice(1, 4));
  });
  for (let k = 0; k < 2; k++) {
    const t = ((f + k * 12) % 24) / 24;
    shape(12, 45, 42, 60, (x, y) => {
      const d = Math.hypot((x - 27) / (3 + t * 10), (y - 52) / (1.2 + t * 4.4));
      return d > 0.82 && d < 1.05 ? IC[2] : null;
    }, BL);
  }
  line(19, 50, 24, 49, "#ffffff");
  // 木道
  [[58, 63], [54, 59], [49, 55], [44, 50], [40, 45]].forEach((q, i) => {
    part(() => {
      const w = 7 - i * 0.7, x = q[0], y = q[1];
      poly([[x - w, y - 1], [x + w * 0.5, y - 5 + i * 0.4], [x + w, y - 1], [x - w * 0.5, y + 3 - i * 0.3]], TN[2]);
      line(x - w + 1, y - 1, x + w * 0.4, y - 4 + i * 0.4, TN[4]);
      line(x - w * 0.4, y + 2 - i * 0.3, x + w - 1, y - 1, BR[3]);
    });
  });
  // 綿毛の草
  [[11, 46, 18, 0], [17, 40, 26, 1], [25, 37, 17, 2], [44, 37, 13, 3], [54, 38, 20, 4], [59, 46, 17, 5]].forEach(q => {
    const s = Math.sin(ph * 2 + q[3] * 0.9) * 2.5;
    const x = q[0] + s, y = q[1] - q[2];
    part(() => { path([[q[0], q[1]], [q[0] + s * 0.3, q[1] - q[2] * 0.55], [x, y]], 0.8, 0.8, LM[2]); });
    part(() => {
      ell(x, y, 4, 3.4, WH.slice(1));
      ell(x - 2.4, y + 1.6, 2, 2, WH.slice(1));
      ell(x + 2.4, y - 1.2, 2.2, 2, WH.slice(1));
    });
  });
  const t = (f % 48) / 48;
  glint(12 + t * 46, 14 + Math.sin(t * 19) * 3, "#ffffff");
  glint(13 + t * 46, 14 + Math.sin(t * 19) * 3, WH[1]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return raised_bog_16bit;
},
function(){
const quena_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const bam = ["#7a3f10", "#ad6518", "#d98f28", "#f2b445", "#ffdc80"];
  xf(0.34, 32, 36);
  // 竹の管
  part(() => {
    cyl(26, 7, 13, 59, bam);
    // 切り欠き
    shape(29, 6, 36, 13, (x, y) => Math.hypot((x - 32.5) / 3.6, (y - 7) / 5.5) < 1 ? (y < 8 ? K : BR[0]) : null);
    line(29, 10, 32, 13, bam[4]); line(36, 10, 33, 13, bam[1]);
  });
  for (const y of [25, 57]) {
    part(() => { box(25, y, 15, 3, bam, 1); });
  }
  line(29, 28, 29, 34, "#ffffff"); line(29, 59, 29, 63, bam[4]);
  // 織り紐
  part(() => {
    box(25, 16, 15, 8, RD, 1);
    for (let x = 26; x < 39; x++) {
      dot(x, 18 + (x % 4 < 2 ? 0 : 1), GR[3]);
      dot(x, 21 + (x % 4 < 2 ? 1 : 0), GR[2]);
    }
    for (let x = 27; x < 39; x += 4) dot(x, 20, GD[3]);
  });
  // 指穴
  const step = Math.floor(f / 4) % 12;
  const closed = step <= 6 ? step : 12 - step;
  const holes = [30, 35, 40, 45, 49.5, 54];
  holes.forEach((y, i) => {
    ell(33, y, 2.3, 2, BR[0]);
    ell(33, y - 0.3, 1.4, 1.1, DK[0]);
    if (i < closed) {
      part(() => {
        tube(33, y, 38.5, y + 0.6, 2, 2.1, SK);
        ell(32.5, y, 1.2, 1.2, SK[4]);
      });
    }
  });
  const knot = fwd(26, 22);
  still();
  // 房
  const s = Math.sin(ph * 2) * 2.5;
  part(() => {
    path([[knot[0], knot[1]], [knot[0] - 8, knot[1] + 4], [knot[0] - 10 + s, knot[1] + 16]], 1.2, 1.2, RD.slice(1));
    path([[knot[0], knot[1]], [knot[0] - 4, knot[1] + 8], [knot[0] - 4 + s, knot[1] + 14]], 1.2, 1.2, GR.slice(1));
  });
  for (const q of [[-10, 16, RD], [-4, 14, GR]]) {
    part(() => {
      const x = knot[0] + q[0] + s, y = knot[1] + q[1];
      poly([[x - 2, y], [x + 2, y], [x + 3.5, y + 9], [x - 3.5, y + 9]], q[2][2]);
      box(x - 2, y - 1, 5, 3, GD, 1);
      line(x - 1, y + 3, x - 2, y + 8, q[2][3]);
    });
  }
  // 風の音符
  [[0, TE], [16, PU], [32, BL]].forEach(q => {
    const t = ((f + q[0]) % 48) / 48;
    const x = 50 + t * 10 + Math.sin(t * 9) * 3, y = 13 + t * 40;
    part(() => {
      ell(x, y + 7, 3.2, 2.6, q[1]);
      rect(Math.round(x) + 2, Math.round(y), 2, 7, q[1][2]);
      tube(x + 3, y, x + 6, y + 4, 1, 0.6, q[1][3]);
    });
    for (let i = 0; i < 9; i++) glint(48 + t * 8 + i, 9 + t * 34 + Math.sin(i * 0.7 + ph * 4) * 1.5, IC[i < 5 ? 1 : 2]);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return quena_16bit;
}
]);
