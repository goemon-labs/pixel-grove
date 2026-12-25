window.pixelBatch("4931-16bit",[
function(){
const jollof_rice_16bit = (() => {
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
  // 鍋
  part(() => {
    ell(10, 46, 6, 4, DK.slice(1));
    ell(62, 46, 6, 4, DK.slice(1));
    ell(36, 48, 27, 18, DK.slice(0, 4));
    ell(36, 42, 28.5, 10, DK.slice(1));
    ell(36, 42, 26, 8, DK.slice(0, 2));
    line(14, 55, 22, 61, DK[4]); dot(13, 52, DK[4]);
  });
  // ご飯
  part(() => {
    ell(36, 39, 24, 10, OR.slice(0, 4));
    ell(34, 34, 17, 10, OR.slice(1, 4));
    for (let i = 0; i < 90; i++) {
      const x = 13 + (i * 29) % 47, y = 27 + (i * 17) % 21;
      shape(x, y, x + 1, y, () => i % 5 === 0 ? RD[2] : i % 3 === 0 ? OR[4] : OR[3], OR);
    }
    for (let i = 0; i < 11; i++) {
      const x = 16 + (i * 23) % 40, y = 30 + (i * 11) % 16;
      shape(x, y, x + 1, y + 1, () => i % 2 ? GR[3] : RD[1], OR.concat(RD));
    }
  });
  // 焼き鶏
  part(() => {
    tube(30, 30, 20, 24, 4, 2, IV);
    ell(17.5, 22, 2.8, 2.8, IV); ell(19, 26, 2.6, 2.6, IV);
  });
  part(() => {
    tube(36, 35, 29, 30, 9, 4.5, BR);
    line(30, 31, 40, 30, BR[0]); line(31, 37, 41, 36, BR[0]);
    line(32, 28, 37, 29, TN[4]); dot(31, 29, TN[4]);
  });
  // 揚げバナナ
  for (const q of [[50, 33, 0.5], [55, 40, 0.2], [45, 42, -0.3]]) {
    part(() => {
      xf(q[2], q[0], q[1]);
      ell(q[0], q[1], 7.5, 4.6, BR.slice(1));
      ell(q[0], q[1] - 0.5, 6, 3.2, GD.slice(1));
      dot(q[0] - 1, q[1] - 1, GD[1]); dot(q[0] + 1, q[1] - 1, GD[1]); dot(q[0], q[1], GD[1]);
      still();
    });
  }
  steam(22, 18, f, 12, 0);
  steam(43, 24, f, 18, 8);
  steam(56, 24, f, 14, 16);
  const s = f % 12;
  if (s < 6) {
    const k = Math.floor(f / 12);
    spark([20, 40, 26, 48][k], [38, 39, 43, 44][k], s > 1 && s < 4 ? 2 : 1, GD[4]);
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
return jollof_rice_16bit;
},
function(){
const remora_16bit = (() => {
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
  const wave = x => Math.sin(ph * 4 + x * 0.11) * Math.max(0, 46 - x) * 0.11;
  const half = x => x > 56 ? 11 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 56) / 11, 2))) : 3 + 8 * Math.pow(Math.max(0, (x - 12) / 44), 0.7);
  const cy = x => 39 + Math.round(wave(x));
  // 尾びれ
  part(() => {
    const y = cy(14);
    poly([[17, y], [8, y - 13], [4, y - 11], [8, y - 2], [8, y + 2], [4, y + 11], [8, y + 13]], DK[2]);
    for (const s of [-1, 1]) { line(14, y, 6, y + s * 10, DK[4]); line(13, y + s, 9, y + s * 11, DK[3]); }
  });
  // 背びれ・尻びれ
  part(() => {
    for (let x = 18; x < 38; x++) {
      const h = Math.round(6 * Math.sin((x - 18) / 20 * Math.PI) + 2);
      const top = cy(x) - half(x), bot = cy(x) + half(x);
      rect(x, Math.round(top) - h, 1, h + 2, x % 3 ? DK[2] : DK[4]);
      rect(x, Math.round(bot) - 1, 1, h + 1, x % 3 ? DK[2] : DK[4]);
    }
  });
  // 体
  part(() => {
    shape(12, 22, 67, 56, (x, y) => {
      const h = half(x), v = (y - cy(x)) / h;
      if (x < 12 || h <= 0 || Math.abs(v) > 1) return null;
      if (v < -0.68) return v < -0.86 ? DK[2] : DK[3];
      if (v < -0.28) return v < -0.5 ? WH[2] : WH[4];
      if (v < 0.22) return v < -0.12 ? DK[2] : DK[1];
      if (v < 0.56) return v < 0.4 ? WH[4] : WH[3];
      return v < 0.8 ? GY[2] : GY[1];
    });
  });
  // 小判形の吸盤
  part(() => {
    box(36, 24, 25, 8, GY, 4);
    ell(48.5, 28, 11, 2.8, GY.slice(2));
    for (let x = 40; x <= 57; x += 3) { line(x + 1, 26, x, 30, DK[2]); line(x + 2, 26, x + 1, 30, GY[4]); }
    line(39, 28, 58, 28, GY[1]);
  });
  // 胸びれ
  const flap = Math.round(Math.sin(ph * 4) * 2);
  part(() => {
    poly([[50, 41], [37, 49 + flap], [39, 52 + flap], [50, 46]], DK[2]);
    line(49, 43, 39, 50 + flap, DK[4]);
  });
  // 目と口
  part(() => { ell(58, 37, 4, 4, "#ffffff"); ell(59, 37, 2.6, 2.8, K); dot(58, 36, "#ffffff"); });
  line(62, 43, 66, 40, K); line(58, 43, 62, 43, K);
  line(51, 34, 49, 44, K);
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    const x = 62 - k * 9, y = 20 - t * 12 + k * 2;
    arc(x, y, 1.5 + (k % 2), 0, 6.3, BL[3]);
    glint(x - 1, y - 1, IC[3]);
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
return remora_16bit;
},
function(){
const nopperabo_16bit = (() => {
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
  const shake = (f < 16 || f >= 40) ? [0, 1, 0, -1][Math.floor(f / 2) % 4] : 0;
  const face = f >= 20 && f < 36;
  // 手を上げて顔をなでる
  let hx = 57, hy = 48;
  if (f >= 16 && f < 24) { hx = 44; hy = 30 - (f - 16) * 2; }
  else if (f >= 24 && f < 32) { hx = 56; hy = 40; }
  else if (f >= 32 && f < 40) { hx = 44; hy = 14 + (f - 32) * 2.4; }
  // 下駄と足
  for (const x of [31, 45]) {
    part(() => { box(x - 4, 61, 9, 4, SK, 2); box(x - 6, 64, 13, 2, BR); });
  }
  const sh = shake;
  // 浴衣
  part(() => {
    poly([[27, 31 + sh], [50, 31 + sh], [53, 45], [52, 62], [23, 62], [25, 45]], BL[1]);
    poly([[27, 33 + sh], [34, 31 + sh], [31, 61], [24, 61], [26, 45]], BL[2]);
    for (let y = 36; y < 60; y += 7) {
      for (let x = 27 + (y % 2) * 3; x < 51; x += 8) {
        shape(x - 1, y, x + 1, y, () => IC[2], BL);
        shape(x, y - 1, x, y + 1, () => IC[2], BL);
      }
    }
    line(38, 46, 36, 61, BL[0]);
    poly([[32, 31 + sh], [38, 40 + sh], [44, 31 + sh], [41, 31 + sh], [38, 35 + sh], [35, 31 + sh]], WH[3]);
    box(25, 43, 28, 7, RD, 1);
    line(26, 46, 51, 46, GD[3]);
  });
  // 頭
  xf(0, 0, 0, shake, 0);
  part(() => {
    tube(38, 28, 38, 33, 4, 4, SK.slice(1));
    ell(38, 19, 13, 14.5, SK);
    ell(25.5, 21, 2.2, 3, SK); ell(50.5, 21, 2.2, 3, SK);
    ell(33, 10, 3, 2, SK[4]);
    if (face) {
      for (const x of [32, 43]) {
        line(x - 1, 18, x + 1, 18, K); rect(x - 1, 19, 3, 3, K); dot(x - 1, 19, "#ffffff");
        line(x - 2, 15, x + 2, 14, BR[1]);
      }
      line(38, 21, 37, 24, SK[1]); line(37, 24, 39, 24, SK[1]);
      line(35, 27, 41, 27, RD[1]); line(36, 28, 40, 28, RD[2]);
    } else {
      ell(30, 25, 2.6, 1.6, PK[3]); ell(46, 25, 2.6, 1.6, PK[3]);
    }
  });
  still();
  // 提灯を持つ腕
  part(() => {
    tube(28, 35 + sh, 19, 41, 4.5, 4, BL);
    poly([[18, 40], [27, 39], [24, 49], [18, 47]], BL[1]);
    ell(17, 40, 3, 3, SK);
  });
  const sw = Math.round(Math.sin(ph * 2) * 1.6);
  part(() => { line(17, 38, 10, 34, BR[3]); line(17, 39, 10, 35, BR[1]); line(10, 35, 12 + sw, 42, K); });
  part(() => {
    ell(12 + sw, 51, 8, 10, f % 8 < 4 ? OR : ["#8a2f14", "#d9581b", "#ff8424", "#ffad42", "#ffe08a"]);
    for (const y of [46, 50, 54]) shape(4, y, 22, y, () => OR[1], OR);
    ell(12 + sw, 50, 2.6, 4, GD[4], OR.concat(["#d9581b", "#ff8424", "#ffad42", "#ffe08a"]));
    box(8 + sw, 40, 9, 3, DK); box(8 + sw, 60, 9, 3, DK);
  });
  // なでる腕
  part(() => {
    tube(48, 35 + sh, (48 + hx) / 2 + 6, (38 + hy) / 2 + 3, 4.5, 4, BL);
    tube((48 + hx) / 2 + 6, (38 + hy) / 2 + 3, hx + 2, hy + 3, 3.5, 2.5, BL);
  });
  part(() => {
    ell(hx, hy, 4.4, 4.6, SK);
    for (let k = -1; k <= 1; k++) line(hx + k * 2 - 1, hy - 4, hx + k * 2 - 1, hy - 1, SK[1]);
  });
  if (f < 16 || f >= 40) {
    const d = f % 4 < 2 ? 0 : 1;
    for (const s of [-1, 1]) { glint(38 + s * (18 + d), 30, GY[1]); glint(38 + s * (19 + d), 31, GY[1]); glint(38 + s * (19 + d), 32, GY[1]); glint(38 + s * (18 + d), 33, GY[1]); }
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
return nopperabo_16bit;
},
function(){
const cape_coat_16bit = (() => {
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
  const w = Math.sin(ph * 2), lift = (w + 1) / 2;
  const plaid = (x, y) => {
    const a = ((Math.floor(x) % 7) + 7) % 7, b = ((Math.floor(y) % 7) + 7) % 7;
    if (a === 3 || b === 3) return GD[3];
    if (a < 2 && b < 2) return DG[1];
    if (a < 2 || b < 2) return RD[1];
    return RD[3];
  };
  const hem = x => 62 + Math.round(Math.sin(x * 0.22 - ph * 4) * 2);
  // 裏地（背面）
  part(() => {
    const p = [[26, 14], [46, 14], [60, hem(60) - 2]];
    for (let x = 56; x >= 14; x -= 6) p.push([x, hem(x) + 1]);
    p.push([12, hem(12) - 2]);
    poly(p, plaid);
  });
  // 左前身頃
  part(() => {
    const p = [[27, 13], [35, 16], [33, 36], [31 - lift * 3, hem(31)]];
    for (let x = 25; x >= 11; x -= 7) p.push([x, hem(x)]);
    p.push([8, hem(8) - 4], [16, 30]);
    poly(p, (x, y) => x < 15 + (50 - y) * 0.2 ? DG[3] : x > 28 ? DG[1] : DG[2]);
    tube(22, 34, 17, hem(17) - 3, 1, 1, DG[1]);
    line(23, 36, 19, hem(19) - 4, DG[3]);
  });
  // 右前身頃（裾が翻る）
  const fx = 46 + lift * 16, fy = 56 - lift * 16;
  part(() => {
    const p = [[45, 13], [37, 16], [39, 36], [41, hem(41)], [48, hem(48)], [fx, fy], [56, 30]];
    poly(p, (x, y) => x > 50 ? DG[1] : x < 43 ? DG[3] : DG[2]);
    tube(48, 32, 49, 52, 1, 1, DG[1]);
  });
  part(() => {
    poly([[48, hem(48)], [fx, fy], [64, hem(62) - lift * 10], [56, hem(56) + 1]], plaid);
    tube(48, hem(48), fx, fy, 1.4, 1.4, DG.slice(1));
  });
  // 肩掛け
  part(() => {
    const d = Math.round(w);
    poly([[28, 11], [35, 17], [34, 36 + d], [24, 34], [12, 37 - d], [13, 26], [19, 15]], DG[2]);
    poly([[44, 11], [37, 17], [38, 36 - d], [48, 34], [60, 37 + d], [59, 26], [53, 15]], DG[2]);
    poly([[28, 12], [19, 16], [14, 27], [13, 34], [20, 24], [26, 17]], DG[3]);
    poly([[53, 17], [58, 26], [59, 35], [53, 33], [52, 24]], DG[1]);
    line(14, 36 - d, 24, 33, DG[4]); line(24, 33, 33, 35 + d, DG[4]);
    line(39, 35 - d, 48, 33, DG[3]); line(48, 33, 59, 36 + d, DG[3]);
    line(22, 20, 19, 30, DG[1]); line(48, 19, 52, 29, DG[1]);
  });
  // 襟
  part(() => { ell(36, 11, 8, 4, DG.slice(0, 3)); ell(36, 11, 5.5, 2.4, DK[0]); });
  part(() => { poly([[27, 8], [34, 13], [33, 20], [25, 14]], DG[3]); line(28, 9, 33, 13, DG[4]); });
  part(() => { poly([[45, 8], [38, 13], [39, 20], [47, 14]], DG[2]); line(44, 9, 39, 13, DG[4]); });
  // 金の留め金
  for (let x = 34; x <= 38; x++) dot(x, 23 + (x === 36 ? 1 : 0), x % 2 ? GD[1] : GD[3]);
  part(() => ell(31.5, 22, 3, 3, GD));
  part(() => ell(40.5, 22, 3, 3, GD));
  part(() => ell(32, 30, 2, 2, GD));
  if (f % 24 < 6) spark(30, 21, f % 24 < 3 ? 1 : 2, GD[4]);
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
return cape_coat_16bit;
},
function(){
const arepa_16bit = (() => {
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
  const hop = Math.round(Math.abs(Math.sin(ph * 3)) * 3);
  const corn = ["#a86a20", "#d9992f", "#f4bf48", "#ffd966", "#fff0a8"];
  const toast = (cx, cy, list) => list.forEach(q => {
    ell(cx + q[0], cy + q[1], q[2], q[2] * 0.6, BR[3], corn);
    ell(cx + q[0], cy + q[1], q[2] * 0.5, q[2] * 0.3, BR[2], BR);
  });
  // 下の生地
  part(() => {
    ell(36, 52, 29, 13, corn);
    ell(36, 47, 27, 6, corn.slice(2));
    toast(36, 55, [[-15, 1, 4], [3, 4, 5], [17, -1, 3.5]]);
  });
  // 裂き肉
  part(() => {
    ell(36, 44 - hop * 0.4, 25, 7, BR.slice(0, 3));
    for (let i = 0; i < 22; i++) {
      const x = 14 + (i * 13) % 43, y = 40 + (i * 7) % 9 - hop * 0.5;
      tube(x, y, x + 6, y + (i % 3) - 1, 0.7, 0.7, i % 3 ? BR[3] : BR[4]);
    }
  });
  // 手前の裂き肉
  const meat = ["#6e2418", "#a0412a", "#cc6a3c", "#eb9a60"];
  [[10, 43, 21, 39], [11, 39, 20, 45], [13, 46, 23, 44], [12, 41, 22, 42]].forEach((q, i) => {
    part(() => {
      const y = hop * (i % 2 ? 0.7 : 0.4);
      path([[q[0], q[1] - y], [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2 - 2 - y], [q[2], q[3] - y]], 1.6, 1.1, meat);
    });
  });
  // アボカド
  for (let k = 0; k < 3; k++) {
    part(() => {
      const x = 44 + k * 5, y = 43 - k + (k % 2 ? 1 : 0) - hop;
      xf(0.5, x, y);
      ell(x, y, 9, 4.6, DG.slice(1));
      ell(x, y - 0.8, 8, 3.4, LM.slice(1));
      ell(x - 1, y - 1.4, 5, 1.6, LM[4]);
      still();
    });
  }
  // 黒豆
  for (const q of [[28, 41], [35, 40], [27, 46], [38, 45], [32, 45]]) {
    part(() => {
      const y = q[1] - (q[0] % 4 ? hop : hop * 0.5);
      ell(q[0], y, 3.8, 3.3, DK.slice(0, 4));
      dot(q[0] - 1, y - 1, DK[4]); dot(q[0] - 2, y - 1, "#ffffff");
    });
  }
  // 上の生地
  part(() => {
    const top = 30 - hop;
    shape(8, top - 16, 64, top + 8, (x, y) => {
      const nx = (x - 36) / 27, ny = (y - top) / (y < top ? 13 : 6);
      const d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(corn, 0.12 - 0.3 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d));
    });
    toast(36, top - 3, [[-13, -2, 4.5], [2, -6, 3.5], [12, 1, 5], [-3, 3, 3]]);
    line(20, top - 8, 27, top - 10, corn[4]);
  });
  steam(20, 13, f, 7, 0);
  steam(38, 12, f, 8, 8);
  steam(54, 14, f, 9, 16);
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
return arepa_16bit;
},
function(){
const mime_artist_16bit = (() => {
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
  const stage = Math.floor(f / 12);
  const s = f % 12, ease = Math.min(1, s / 5);
  const posL = [[13, 33], [13, 22]], posR = [[59, 26], [59, 39]];
  const lerp = (a, b) => [a[0] + (b[0] - a[0]) * ease, a[1] + (b[1] - a[1]) * ease - Math.sin(ease * Math.PI) * 4];
  const L = stage === 0 ? lerp(posL[1], posL[0]) : stage === 1 ? posL[0] : stage === 2 ? lerp(posL[0], posL[1]) : posL[1];
  const R = stage === 0 ? posR[1] : stage === 1 ? lerp(posR[1], posR[0]) : stage === 2 ? posR[0] : lerp(posR[0], posR[1]);
  const lean = [-1, 1, -1, 1][stage];
  // 脚と靴
  part(() => {
    tube(32, 46, 27, 61, 4.5, 3.5, DK);
    tube(40, 46, 46, 61, 4.5, 3.5, DK);
    box(28, 43, 17, 8, DK, 2);
  });
  part(() => ell(25, 62, 7, 3, DK.slice(0, 4)));
  part(() => ell(48, 62, 7, 3, DK.slice(0, 4)));
  xf(0, 0, 0, lean, 0);
  // 胴
  part(() => {
    poly([[27, 30], [45, 30], [45, 45], [27, 45]], (x, y) => Math.floor((y - 30) / 3) % 2 ? DK[1] : x < 33 ? WH[4] : x > 41 ? WH[1] : WH[3]);
    box(27, 43, 19, 4, DK);
    line(30, 30, 31, 43, K); line(31, 30, 32, 43, DK[3]);
    line(42, 30, 41, 43, K); line(41, 30, 40, 43, DK[3]);
    dot(31, 42, GD[3]); dot(41, 42, GD[3]);
  });
  // 腕
  for (const q of [[28, L, -1], [44, R, 1]]) {
    part(() => {
      const hx = q[1][0] - lean, hy = q[1][1];
      const ex = (q[0] + hx) / 2, ey = Math.max(33, hy) + 6;
      const stripe = (x0, y0, x1, y1) => {
        for (let k = 0; k < 4; k++) {
          tube(x0 + (x1 - x0) * k / 4, y0 + (y1 - y0) * k / 4, x0 + (x1 - x0) * (k + 1) / 4, y0 + (y1 - y0) * (k + 1) / 4, 3, 3, k % 2 ? DK.slice(1, 4) : WH.slice(1));
        }
      };
      stripe(q[0], 33, ex, ey);
      stripe(ex, ey, hx, hy + 6);
    });
  }
  // 頭
  part(() => {
    tube(36, 27, 36, 30, 3, 3, WH.slice(1));
    ell(36, 19, 11, 11, WH.slice(1));
    ell(25.5, 20, 2, 2.6, WH.slice(1)); ell(46.5, 20, 2, 2.6, WH.slice(1));
    for (const x of [31, 41]) {
      line(x, 14, x, 16, K);
      if (f % 24 === 20 || f % 24 === 21) line(x - 1, 19, x + 1, 19, K);
      else { rect(x - 1, 18, 3, 3, K); dot(x - 1, 18, "#ffffff"); }
      line(x, 22, x, 23, K);
    }
    dot(36, 22, WH[0]);
    line(33, 25, 39, 25, RD[1]); line(34, 26, 38, 26, RD[2]);
    rect(28, 23, 3, 2, PK[3]); rect(42, 23, 3, 2, PK[3]);
  });
  // ベレー帽
  part(() => {
    ell(33, 9, 13, 4.6, DK);
    box(27, 9, 19, 3, DK, 1);
    ell(32, 5, 1.6, 1.6, DK.slice(1));
    ell(29, 7.5, 4, 1.2, DK[4]);
  });
  still();
  // 開いた手のひら
  for (const q of [L, R]) {
    const hx = q[0], hy = q[1], side = hx < 36 ? 1 : -1;
    part(() => {
      for (let k = 0; k < 4; k++) tube(hx - 4.5 + k * 3, hy, hx - 4.5 + k * 3, hy - 7 + (k === 0 || k === 3 ? 2 : 0), 1.2, 1.2, WH.slice(1));
      tube(hx + side * 3, hy + 4, hx + side * 8, hy, 1.5, 1.4, WH.slice(1));
      box(hx - 6, hy - 1, 12, 8, WH, 3);
      for (let k = 0; k < 3; k++) line(hx - 3 + k * 3, hy - 4, hx - 3 + k * 3, hy, WH[0]);
      box(hx - 4, hy + 7, 9, 3, DK, 1);
    });
  }
  if (s >= 5 && s < 10) {
    const q = stage % 2 === 0 ? L : R;
    if (stage === 0 || stage === 2) {
      for (let k = 0; k < 3; k++) { glint(q[0] - 6 - k, q[1] - 8 - k, BL[2]); glint(q[0] + 6 + k, q[1] - 8 - k, BL[2]); glint(q[0], q[1] - 10 - k, BL[2]); }
    } else {
      for (let k = 0; k < 3; k++) { glint(q[0] - 6 - k, q[1] - 8 - k, BL[2]); glint(q[0] + 6 + k, q[1] - 8 - k, BL[2]); glint(q[0], q[1] - 10 - k, BL[2]); }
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
return mime_artist_16bit;
},
function(){
const sprout_observation_16bit = (() => {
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
  const g2 = f < 30 ? 0.3 + 0.7 * f / 30 : f < 38 ? 1 : 1 - 0.7 * (f - 37) / 11;
  // 容器
  part(() => {
    box(14, 30, 45, 36, IC.slice(0, 3).concat([IC[3], IC[4]]), 7);
    box(17, 32, 39, 31, IC[3], 5);
  });
  // 湿った綿
  part(() => {
    for (const q of [[23, 56, 7], [32, 57, 8], [43, 56, 8], [50, 57, 6]]) ell(q[0], q[1], q[2], q[2] * 0.8, WH.slice(1));
    box(18, 56, 37, 7, WH.slice(0, 3).concat([WH[3], WH[4]]), 4);
    for (let i = 0; i < 16; i++) dot(19 + (i * 17) % 35, 54 + (i * 5) % 8, i % 3 ? WH[1] : IC[1]);
  });
  // 根
  part(() => {
    const p = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8 * Math.min(1, g2 * 1.2);
      p.push([33 - u * 7 + Math.sin(u * 7) * 2.5, 49 + u * 12]);
    }
    path(p, 2.2, 0.8, IV.slice(1));
    if (g2 > 0.6) { line(29, 53, 23, 55, IV[2]); line(30, 57, 36, 61, IV[2]); }
  });
  // 茎
  const top = 45 - g2 * 24, sway = Math.sin(ph * 2) * 1.5 * g2;
  part(() => {
    path([[36, 47], [39, 40], [38, (40 + top) / 2], [36 + sway, top]], 2.4, 1.8, LM.slice(1));
  });
  // 割れた豆
  part(() => {
    xf(-0.35, 34, 48);
    ell(31, 49, 7, 5.4, TN);
    still();
  });
  part(() => {
    xf(0.45, 40, 48);
    ell(41, 48.5, 5.5, 4.4, TN);
    still();
    dot(28, 47, TN[4]); dot(29, 46, "#ffffff");
  });
  // 双葉
  const sz = 0.3 + g2 * 0.75, cx = 36 + sway;
  for (const s of [-1, 1]) {
    part(() => {
      xf(-s * (0.95 - g2 * 0.6), cx, top);
      ell(cx + s * 9 * sz, top, 10 * sz, 6 * sz, GR);
      line(cx + s, top, cx + s * 15 * sz, top, GR[4]);
      still();
    });
  }
  part(() => ell(cx, top, 2.4, 2.4, LM));
  // ガラスの反射と縁
  part(() => { box(13, 29, 6, 4, IC, 2); });
  part(() => { box(54, 29, 6, 4, IC, 2); });
  line(18, 35, 18, 50, "#ffffff"); line(19, 36, 19, 44, "#ffffff"); line(54, 38, 54, 52, IC[2]);
  const t = (f % 24) / 24;
  spark(50, 38 + t * 14, 0, IC[1], BL[3]);
  glint(50, 37 + t * 14, BL[4]);
  if (f >= 28 && f < 40) spark(cx + 13, top - 8, f % 4 < 2 ? 2 : 1, GD[3]);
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
return sprout_observation_16bit;
},
function(){
const audiometry_headset_16bit = (() => {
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
  const left = f < 24, s = f % 24;
  const press = s >= 12 && s < 20;
  // ヘッドバンド
  part(() => {
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + i * Math.PI / 14;
      p.push([36 + Math.cos(a) * 18, 27 + Math.sin(a) * 20]);
    }
    path(p, 3, 3, GY);
  });
  part(() => {
    const p = [];
    for (let i = 3; i <= 11; i++) {
      const a = Math.PI + i * Math.PI / 14;
      p.push([36 + Math.cos(a) * 18, 27 + Math.sin(a) * 20]);
    }
    path(p, 3.8, 3.8, DK);
  });
  // コード
  part(() => {
    path([[18, 40], [15, 50], [20, 59], [28, 60], [32, 56]], 1.2, 1.2, DK.slice(1));
    path([[54, 40], [57, 50], [52, 59], [45, 60], [40, 56]], 1.2, 1.2, DK.slice(1));
  });
  // 耳当て
  for (const q of [[21, -1, BL], [51, 1, RD]]) {
    const x = q[0], d = q[1];
    part(() => { box(x - 3, 20, 7, 9, GY, 2); });
    part(() => { ell(x - d * 5, 35, 5, 11, DK); });
    part(() => {
      ell(x + d * 1, 35, 8, 13, q[2]);
      ell(x + d * 2, 35, 4.5, 8, q[2].slice(1));
      ell(x + d * 2, 35, 2, 3, GY);
    });
    const active = (d < 0) === left;
    if (active && s < 16) {
      for (let k = 0; k < 2; k++) {
        const r = 9 + ((s + k * 3) % 6);
        const a = d < 0 ? Math.PI : 0;
        arc(x + d * 1, 35, r, a - 0.6, a + 0.6, q[2][3]);
        arc(x + d * 1, 35, r + 1, a - 0.45, a + 0.45, q[2][2]);
      }
    }
  }
  // 応答ボタン
  const dy = press ? 2 : 0;
  part(() => { box(30, 37 + dy, 13, 8, press ? GD : RD, 4); dot(33, 39 + dy, "#ffffff"); dot(34, 39 + dy, "#ffffff"); });
  part(() => {
    box(28, 43, 17, 22, WH, 6);
    box(30, 43, 13, 4, GY, 1);
    ell(36.5, 54, 3.2, 3.2, press ? GD : DK);
    if (press) dot(35, 53, "#ffffff");
    line(31, 61, 41, 61, WH[1]);
  });
  if (press) {
    spark(27, 38, s % 4 < 2 ? 2 : 1, GD[3]);
    spark(46, 38, s % 4 < 2 ? 1 : 2, GD[3]);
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
return audiometry_headset_16bit;
},
function(){
const lizard_tail_16bit = (() => {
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
  const hop = Math.round(Math.abs(Math.sin(ph * 4)) * 3);
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60, v = 1 - u;
    const x = v * v * v * 17 + 3 * v * v * u * 40 + 3 * v * u * u * 72 + u * u * u * 40;
    const y = v * v * v * 54 + 3 * v * v * u * 71 + 3 * v * u * u * 34 + u * u * u * 11;
    const w = Math.sin(ph * 4 - u * 4.5) * 5 * u;
    const r = 0.8 + 10 * Math.pow(v, 0.8);
    pts.push([x + w, y + w * 0.4 - hop, r, 1 / (r * r)]);
  }
  part(() => {
    shape(6, 4, 69, 69, (x, y) => {
      let best = 1.0001, bi = -1;
      for (let i = 0; i <= 60; i++) {
        const p = pts[i], dx = x - p[0], dy = y - p[1], d = (dx * dx + dy * dy) * p[3];
        if (d < best) { best = d; bi = i; }
      }
      if (bi < 0) return null;
      const a = pts[Math.max(0, bi - 1)], b = pts[Math.min(60, bi + 1)], p = pts[bi];
      const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
      const u = ((x - p[0]) * -ty + (y - p[1]) * tx) / L / p[2];
      const lit = 0.55 - ((x - p[0]) * 0.55 + (y - p[1]) * 0.8) / p[2] * 0.5;
      if (Math.abs(u) < 0.16) return bi % 9 < 7 ? BL[3] : BL[4];
      if (Math.abs(Math.abs(u) - 0.56) < 0.13 && bi < 50) return lit > 0.5 ? BL[2] : BL[1];
      let k = Math.max(0, Math.min(4, Math.floor(lit * 5)));
      if ((Math.floor(bi / 3) + Math.floor((u + 1) * 3.5)) % 2 === 0) k = Math.max(0, k - 1);
      return LM[k];
    });
  });
  // 切り口
  const p = pts[0];
  part(() => {
    xf(-0.75, p[0], p[1]);
    ell(p[0] - 3, p[1] + 1, 6.5, 9.5, PK);
    ell(p[0] - 3.5, p[1] + 1, 4, 6.5, RD.slice(1));
    ell(p[0] - 4, p[1] + 1, 1.6, 2.4, IV);
    still();
  });
  const s = f % 12;
  spark(p[0] - 5, p[1] - 6, s < 6 ? 3 : 1, GD[4]);
  if (s >= 4) spark(p[0] + 4, p[1] + 10, s < 8 ? 1 : 2, GD[3]);
  const d = Math.sin(ph * 4) > 0 ? 0 : 2;
  arc(46, 22, 16 + d, -0.55, 0.15, GY[2]);
  arc(36, 33, 24 + d, 3.5, 4.1, GY[2]);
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
return lizard_tail_16bit;
},
function(){
const senbon_kuji_16bit = (() => {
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
  const p = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : 1 - (f - 35) / 13;
  const jump = f >= 16 && f < 36 ? Math.round(Math.abs(Math.sin((f - 16) * Math.PI / 10)) * 3) : 0;
  const up = p * 11 + jump;
  const boxes = [[7, 46, 12, BL], [20, 44, 11, GR], [31, 42, 12, RD], [44, 45, 10, PU], [54, 47, 11, TE]];
  // 台
  part(() => {
    box(5, 55, 62, 5, TN, 1);
    box(8, 60, 56, 6, BR, 1);
    for (let x = 12; x < 62; x += 8) rect(x, 61, 4, 4, (x % 16 === 12) ? RD[2] : WH[3]);
  });
  // ひも
  const knot = [36, 17];
  const col = [BL, GR, RD, PU, TE];
  boxes.forEach((b, i) => {
    const bx = b[0] + b[2] / 2, by = b[1] - (i === 2 ? up : 0);
    path([knot, [(knot[0] + bx) / 2 + (bx - 36) * 0.18, (knot[1] + by) / 2 - 2], [bx, by]], 0.9, 0.9, col[i][3]);
  });
  const pull = p * 4;
  boxes.forEach((b, i) => {
    const win = i === 2;
    const x = b[0], y = Math.round(b[1] - (win ? up : 0)), w = b[2], h = 55 - b[1];
    part(() => {
      box(x, y, w, h, b[3], 1);
      rect(x + Math.floor(w / 2) - 1, y, 3, h, win ? GD[3] : WH[3]);
      rect(x, y + Math.floor(h / 2), w, 2, win ? GD[2] : WH[2]);
    });
    part(() => {
      const cx = x + Math.floor(w / 2);
      ell(cx - 3, y - 1, 3, 2.2, win ? GD : WH.slice(1));
      ell(cx + 3, y - 1, 3, 2.2, win ? GD : WH.slice(1));
      ell(cx, y - 0.5, 1.6, 1.6, win ? GD[2] : WH[1]);
    });
  });
  // 束ねた房
  part(() => {
    [[-13, 8, BL], [-8, 12, GR], [8, 12, PU], [13, 8, TE]].forEach((t, i) => {
      const sx = Math.sin(ph * 2 + i) * 1.2;
      path([[36, 16], [36 + t[0] * 0.7, 11], [36 + t[0] + sx, 10 + t[1]]], 0.9, 0.9, t[2][3]);
      ell(36 + t[0] + sx, 12 + t[1], 2.2, 3, t[2]);
    });
  });
  part(() => { box(31, 15, 11, 6, GD, 2); });
  // 引く手
  const hy = 13 - pull;
  part(() => { tube(36, 16, 37, hy + 2, 1.2, 1.2, RD.slice(1)); });
  part(() => {
    tube(43, hy + 1, 54, hy + 1, 3.6, 4.4, SK);
    ell(40, hy + 1, 4.4, 4.2, SK);
    ell(36.5, hy + 2.5, 2.4, 1.8, SK.slice(1));
    ell(37, hy - 0.5, 2.6, 1.8, SK);
    line(39, hy + 3, 42, hy + 3, SK[1]);
  });
  part(() => { box(54, hy - 4, 10, 11, BL, 2); });
  if (f >= 16 && f < 36) {
    const r = f % 6 < 3 ? 3 : 1;
    spark(24, 25, r, GD[3]); spark(52, 30, 4 - r, GD[3]); spark(19, 36, r - 1, PK[3]); spark(57, 40, 3 - r, PK[3]);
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
return senbon_kuji_16bit;
}
]);
