window.pixelBatch("4161-16bit",[
function(){
const juice_box_16bit = (() => {
  const S = 72, DX = 2, DY = 3, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sq = f % 24 < 12 ? Math.sin((f % 24) / 12 * Math.PI) : 0;
    const d = sq * 3.4;
    // 側面
    part(() => {
      poly([[41, 22], [53, 17], [53 - d * 0.5, 38], [53, 57], [41, 62]], (x, y) => pick(OR, x > 49 ? 0.15 : 0.32));
    });
    // 正面
    part(() => {
      poly([[14, 22], [42, 22], [42 - d, 42], [42, 62], [14, 62], [14 + d, 42]], (x, y) => {
        if (y > 55) return x < 20 ? GR[3] : GR[2];
        return pick(OR, x < 18 + d ? 0.88 : x < 33 ? 0.66 : 0.46);
      });
      rect(14, 54, 29, 1, "#ffffff");
    });
    // 上の折り返し
    part(() => {
      poly([[14, 22], [42, 22], [53, 17], [26, 17]], WH[3]);
      poly([[14, 22], [42, 22], [42, 24], [14, 24]], OR[4]);
    });
    part(() => { poly([[42, 22], [53, 17], [51, 22], [43, 27]], OR[2]); });
    line(26, 18, 50, 18, WH[1]);
    // 果物の絵
    part(() => {
      ell(27 - d * 0.2, 41, 9, 9, ["#d9620c", "#f4870f", "#ffa82a", "#ffc64a", "#ffe58c"]);
      ell(27 - d * 0.2, 41, 2, 1, OR[2]);
    });
    part(() => {
      ell(33 - d * 0.2, 47, 6.5, 6.5, "#ffe040");
      ell(33 - d * 0.2, 47, 5, 5, "#fff6b0");
      for (let k = 0; k < 6; k++) line(33 - d * 0.2, 47, 33 - d * 0.2 + Math.cos(k * TAU / 6) * 4.4, 47 + Math.sin(k * TAU / 6) * 4.4, "#ffd21c");
    });
    part(() => { seg(27, 32, 33, 29, 0.8, GR[3], 2.4); ell(32, 30, 3.4, 2, GR); }, GR[0]);
    if (sq > 0.3) { line(17 + d, 34, 19 + d, 42, OR[1]); line(19 + d, 42, 17 + d, 50, OR[1]); line(40 - d, 33, 39 - d, 40, OR[1]); }
    // ストロー
    part(() => {
      seg(33, 20, 33, 9, 2.6, WH[3]);
      seg(33, 9, 46, 4.5, 2.6, WH[3]);
      seg(33, 20, 33, 9, 0.6, "#ffd9a0");
      seg(33, 9, 46, 4.5, 0.6, "#ffd9a0");
    });
    line(31, 10, 34, 11, MT[2]); line(31, 8, 35, 9, MT[2]);
    const u = (f % 24) / 24;
    for (let k = 0; k < 5; k++) {
      const s = u * 26 - k * 1.2;
      if (s < 0 || s > 24) continue;
      const x = s < 11 ? 33 : 33 + (s - 11), y = s < 11 ? 20 - s : 9 - (s - 11) * 0.35;
      rect(x - 1, y, 3, 1, OR[2]); dot(x, y - 1, OR[3]);
    }
    ell(33, 20, 3.5, 1.4, OUT); rect(32, 18, 3, 2, WH[2]);
    if (sq > 0.75) { for (const s of [[9, 40, -1], [58, 36, 1]]) { line(s[0], s[1], s[0] + s[2] * 3, s[1] - 2, OR[1]); line(s[0], s[1] + 4, s[0] + s[2] * 3, s[1] + 4, OR[1]); } }
    if (f % 24 > 14 && f % 24 < 20) spark(18, 27, 2);
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return juice_box_16bit;
},
function(){
const horchata_16bit = (() => {
  const S = 72, DX = 0, DY = 3, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const MK = ["#b89c7c", "#d8c2a0", "#eeddbe", "#f9eed6", "#fffaf0"];
    const bob = Math.sin(p), bob2 = Math.sin(p + 2.2);
    // ストロー代わりのシナモン棒
    part(() => {
      seg(38, 34, 52, 5, 2.8, WD[2]);
      seg(37, 33, 51, 5, 0.7, WD[4]);
      seg(40, 34, 53, 8, 0.6, WD[0]);
      ell(52, 5, 2.8, 2.4, WD[3]); ell(52, 5, 1.2, 1, WD[0]);
    });
    part(() => { poly([[16, 14], [50, 14], [46, 62], [20, 62]], x => (x < 22 ? CY[3] : x > 44 ? CY[1] : CY[2])); });
    poly([[18.5, 20], [47.5, 20], [44.5, 58], [21.5, 58]], (x, y) => pick(MK, x < 24 ? 0.85 : x < 36 ? 0.7 : x < 42 ? 0.5 : 0.32));
    rect(22, 58, 23, 2, CY[1]);
    for (const q of [[24, 27 + bob * 1.6, -0.25, 9], [35, 30 + bob2 * 1.6, 0.3, 8], [28, 39 - bob * 1.2, 0.15, 8]]) {
      xf(q[2] + Math.sin(p + q[0]) * 0.1, q[0] + 4, q[1] + 4);
      part(() => {
        rect(q[0], q[1], q[3], q[3], (x, y) => (x - q[0] < 2 || y - q[1] < 2 ? "#ffffff" : x - q[0] + (y - q[1]) > q[3] ? "#d4e8f2" : "#eaf8fd"));
      }, "#9ab4c8");
      xf();
    }
    // 表面とシナモン
    part(() => { ell(33, 21, 14.5, 3.6, MK[3]); ell(31, 20, 8, 1.8, MK[4]); }, MK[0]);
    for (const q of [[24, 21], [28, 20], [29, 22], [33, 21], [36, 19], [38, 22], [41, 21], [31, 19], [35, 23]]) { dot(q[0], q[1], WD[2]); dot(q[0] + 1, q[1], WD[3]); }
    part(() => { ell(33, 15, 17, 3.6, (x, y) => (Math.pow((x - 33) / 15.4, 2) + Math.pow((y - 15) / 2.4, 2) < 1 ? null : CY[4])); }, CY[0]);
    line(21, 23, 23, 54, "#ffffff"); line(22, 23, 24, 50, "#ffffff"); line(44, 25, 42, 45, CY[4]);
    // 水滴
    for (const q of [[20, 0], [41, 17], [27, 33], [45, 40]]) {
      const t = (f + q[1]) % 48;
      const y = 26 + (t < 20 ? 0 : (t - 20) * 1.15);
      if (y < 57) {
        glint(q[0], y, "#ffffff"); glint(q[0], y + 1, "#a6d6e8"); glint(q[0] - 1, y + 1, "#a6d6e8"); glint(q[0], y + 2, "#4a7aa0"); glint(q[0] - 1, y + 2, "#74aac8");
        if (t >= 24) { glint(q[0], y - 2, "#ffffff"); glint(q[0], y - 4, "#d2f0f8"); }
      }
    }
    if (f % 24 < 5) spark(19, 17, 2, "#a5d2ff");
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return horchata_16bit;
},
function(){
const beer_flight_16bit = (() => {
  const S = 76, DX = 3, DY = 2, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const beers = [["#e89c0c", "#ffc21e", "#ffe264"], ["#b4560a", "#dc7a12", "#f8a634"], ["#701c0c", "#9c3010", "#c85422"], ["#160c10", "#2e181a", "#52302a"]];
    // 木の台
    part(() => {
      rect(6, 48, 56, 8, (x, y) => (y < 50 ? WD[4] : (x * 1 + (y * 3 | 0)) % 17 < 3 ? WD[2] : WD[3]));
      rect(6, 54, 56, 2, WD[1]);
      ell(6, 52, 3, 3.8, WD[3]); ell(62, 52, 3, 3.8, WD[1]);
    });
    part(() => { rect(9, 56, 8, 4, WD[1]); rect(51, 56, 8, 4, WD[1]); });
    line(9, 50, 14, 50, WD[2]); line(24, 53, 38, 53, WD[1]); line(48, 51, 57, 51, WD[2]);
    beers.forEach((b, i) => {
      const x = 6 + i * 15;
      const cyc = ((f - i * 6 + 48) % 24) / 24;
      const fo = Math.sin(cyc * Math.PI);
      part(() => { poly([[x, 17], [x + 12, 17], [x + 10, 49], [x + 2, 49]], u => (u < x + 3 ? CY[3] : u > x + 9 ? CY[1] : CY[2])); });
      poly([[x + 1.5, 24], [x + 10.5, 24], [x + 9, 46.5], [x + 3, 46.5]], u => (u < x + 4 ? b[2] : u > x + 7.5 ? b[0] : b[1]));
      line(x + 2, 25, x + 3, 43, "#fff6d8");
      for (let k = 0; k < 4; k++) {
        const t = ((f * 1 + k * 12 + i * 6) % 24) / 24;
        const by = 44 - t * 18;
        dot(x + 4 + ((k * 3 + i) % 5), by, i === 3 ? "#a8724a" : "#fff6bc");
        if (k % 2 === 0) dot(x + 4 + ((k * 3 + i) % 5), by + 1, b[2]);
      }
      const cream = i === 3 ? ["#b48c60", "#d8b688", "#efd8ae", "#fbeccc"] : ["#cdbb96", "#eee0bc", "#fdf4da", "#ffffff"];
      part(() => {
        ell(x + 3, 21 - fo * 2.5, 3.4, 3.2 + fo, cream);
        ell(x + 9, 21 - fo * 1.8, 3.6, 3 + fo, cream);
        ell(x + 6, 19 - fo * 4, 4.4, 3.6 + fo * 1.4, cream);
        rect(x + 1, 21, 11, 4, cream[2]);
        rect(x + 1, 24, 11, 1, cream[1]);
        if (i % 2) rect(x + 9, 25, 2, 2 + fo * 3, cream[2]);
      }, "#8a6a48");
      if (cyc > 0.3 && cyc < 0.55) spark(x + 4, 15 - fo * 3, 2);
    });
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beer_flight_16bit;
},
function(){
const kusudama_ball_16bit = (() => {
  const S = 76, DX = 3, DY = 4, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    let open = 0;
    if (f >= 8 && f < 14) open = (f - 7) / 6;
    else if (f >= 14 && f < 38) open = 1;
    else if (f >= 38 && f < 46) open = 1 - (f - 37) / 9;
    const shake = f < 8 ? (f % 2 ? 1 : -1) * (f > 2 ? 1 : 0) : 0;
    // 吊り紐
    line(34, 2, 34, 7, GD[1]);
    part(() => { rect(29, 3, 11, 3, RD[2]); rect(29, 3, 11, 1, RD[4]); });
    // 垂れ幕と紙吹雪
    if (open > 0) {
      const len = f < 38 ? Math.min(30, (f - 8) * 3) : 30 * open;
      const wv = Math.sin(p * 3) * 1;
      part(() => {
        poly([[27, 20], [41, 20], [41 + wv, 20 + len], [34 + wv, 17 + len], [27 + wv, 20 + len]], x => (x < 31 ? WH[4] : x < 38 ? WH[3] : WH[1]));
        for (let y = 26; y < 17 + len; y += 7) { ell(34 + wv * (y - 20) / 30, y, 2.6, 2.6, RD); }
        rect(27, 20, 15, 2, RD[2]);
      });
      for (const s of [[-1, RD[3]], [1, BL[3]]]) {
        part(() => {
          const pts = [];
          for (let k = 0; k <= 8; k++) pts.push([34 + s[0] * (10 + k * 0.6) + Math.sin(k * 1.3 - p * 4 + s[0]) * 2, 22 + k * len / 9]);
          path(pts, 1.2, s[1]);
        });
      }
    }
    // 球の両半分
    for (const s of [-1, 1]) {
      xf(-s * open * 0.55, 34, 8, s * open * 5 + shake, open * -1);
      part(() => {
        ell(34, 23, 17, 16.5, (x, y) => {
          if ((x - 34) * s < 0) return null;
          const nx = (x - 34) / 17, ny = (y - 23) / 16.5;
          return pick(GD, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
        });
        ell(34, 23, 17, 16.5, (x, y) => {
          const u = (x - 34) * s, r = Math.hypot((x - 34) / 17, (y - 23) / 16.5);
          return u >= 0 && r > 0.6 && r < 0.68 ? GD[1] : null;
        });
        if (open > 0.3) ell(34, 23, 5, 15.5, (x) => ((x - 34) * s >= 0 ? RD[1] : null));
        rect(s < 0 ? 33 : 34, 8, 2, 31, GD[1]);
      });
      xf();
    }
    if (open === 0) {
      part(() => { ell(34 + shake, 23, 5, 5, RD); ell(34 + shake, 23, 2, 2, WH); });
    }
    // 紅白の房紐
    const sw = Math.sin(p * 2) * 2;
    const top = open > 0 ? 9 : 39;
    if (open === 0) {
      part(() => {
        for (let y = top; y < 53; y++) rect(33 + shake + sw * (y - top) / 14, y, 3, 1, ((y / 3) | 0) % 2 ? RD[2] : WH[4]);
      });
      part(() => {
        poly([[32 + sw, 52], [37 + sw, 52], [40 + sw * 1.4, 62], [29 + sw * 1.4, 62]], (x, y) => ((x | 0) % 3 === 0 ? RD[1] : RD[3]));
        rect(31 + sw, 52, 7, 2, GD[3]);
      });
    }
    if (f >= 9) {
      const cols = [RD[3], BL[3], GR[3], GD[3], PK[3], PU[3]];
      const age = f - 9;
      for (let i = 0; i < 34; i++) {
        const vx = ((i * 37) % 53) - 26;
        const x = 34 + vx * Math.min(1, age / 10) + Math.sin(age * 0.5 + i) * 1.5;
        const y = 18 + ((i * 17) % 13) - Math.sin(Math.min(1, age / 8) * Math.PI) * 9 + age * (0.7 + (i % 5) * 0.14);
        if (y > 64 || (f > 40 && i % 2)) continue;
        const c = cols[i % 6];
        glint(x, y, c); glint(x + 1, y, c); glint(x, y + ((i + f) % 2 ? 1 : -1), c);
      }
    }
    if (f >= 9 && f < 14) { spark(12, 12, 3); spark(56, 12, 3); }
    if (f < 8 && f % 6 < 4) spark(25, 15, 2);
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kusudama_ball_16bit;
},
function(){
const easter_eggs_16bit = (() => {
  const S = 70, DX = 1, DY = -5, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const straw = ["#1f5a24", "#3a8a2a", "#68b834", "#a4dc48", "#e0f488"];
    const nest = (front) => {
      for (let i = 0; i < 46; i++) {
        const x = 8 + (i * 23) % 52, y = front ? 49 + (i * 7) % 10 : 41 + (i * 5) % 6;
        const dx = 7 + (i % 4), dy = ((i * 3) % 7) - 3;
        seg(Math.max(5, x - dx / 2), y - dy / 2, Math.min(62, x + dx / 2), y + dy / 2, 0.7, straw[1 + (i % 4)]);
      }
    };
    part(() => { ell(34, 48, 28, 10, straw[1]); nest(false); });
    const egg = (cx, cy, rx, ry, R, kind, ang) => {
      xf(ang, cx, cy + ry);
      part(() => {
        ell(cx, cy, rx, ry, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const k = ny < 0 ? 1 - ny * ny * 0.0 : 1;
          const mx = nx / (ny < 0 ? 1 + ny * 0.24 : 1) * k;
          if (mx * mx + ny * ny > 1) return null;
          const v = -0.4 * mx - 0.52 * ny + 0.72 * Math.sqrt(1 - mx * mx - ny * ny);
          let C = R;
          if (kind === 0) {
            const u = ((x - cx + 40) % 7) - 3.5, w = ((y - cy + 40 + ((((x - cx + 40) / 7) | 0) % 2) * 3.5) % 7) - 3.5;
            if (u * u + w * w < 3.4) C = WH;
          } else if (kind === 1) {
            const w = (y - cy + 40) % 9;
            if (w < 2.4) C = WH; else if (w < 4) C = GD;
          } else {
            const z = Math.abs(((x - cx + 40) % 8) - 4) - 2;
            const w = y - cy - z;
            if (Math.abs(w) < 1.6) C = GD; else if (Math.abs(w - 6) < 1 || Math.abs(w + 6) < 1) C = WH;
          }
          return pick(C, v + 0.04);
        });
        ell(cx - rx * 0.42, cy - ry * 0.5, 1.6, 2.6, "#ffffff");
      });
      xf();
    };
    const rock = (o) => { const t = (f - o + 48) % 48; return t < 16 ? Math.sin(t / 16 * TAU * 1.5) * 0.24 * (1 - t / 16) : 0; };
    egg(20, 34, 10.5, 14, BL, 0, rock(0));
    egg(48, 34, 10.5, 14, GR, 2, rock(32));
    egg(34, 34, 12, 17, PK, 1, rock(16));
    part(() => {
      poly([[5, 46], [14, 52], [27, 49], [34, 53], [44, 49], [55, 52], [63, 46], [58, 58], [46, 62], [22, 62], [10, 57]], straw[1]);
      nest(true);
    }, straw[0]);
    const g_ = [[[16, 26], 0], [[30, 22], 16], [[44, 26], 32]];
    for (const q of g_) { const t = (f - q[1] + 48) % 48; if (t > 3 && t < 10) spark(q[0][0], q[0][1], t < 7 ? 3 : 2); }
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return easter_eggs_16bit;
},
function(){
const lava_lamp_16bit = (() => {
  const S = 72, DX = 1, DY = 3, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const LQ = ["#2a0e52", "#431a7a", "#5c28a0", "#7a3cc4", "#a466e4"];
    const half = y => 7 + (y - 9) * 0.19;
    part(() => {
      rect(21, 8, 27, 39, (x, y) => (Math.abs(x - 34) <= half(y) ? pick(LQ, 0.62 - (x - 34) / 40 + (y - 30) / 90) : null));
    });
    const s1 = Math.sin(p), s2 = Math.sin(p + 2.3), s3 = Math.sin(p + 4.4);
    const blobs = [[34 + Math.sin(p * 2) * 2, 29 - s1 * 15, 5.6 + Math.cos(p) * 0.8, 1 + 0.45 * Math.abs(Math.cos(p))],
      [31 + s2 * 1.5, 29 - s2 * 13, 4, 1 + 0.3 * Math.abs(Math.cos(p + 2.3))],
      [38 - s3 * 1.5, 30 - s3 * 15, 3.2, 1.1],
      [34, 46, 9.5, 0.55], [34, 10, 5, 0.5]];
    rect(20, 9, 29, 37, (x, y) => {
      if (Math.abs(x - 34) > half(y) - 1) return null;
      let v = 0, lx = 0, ly = 0;
      for (const b of blobs) {
        const dx = x - b[0], dy = (y - b[1]) / b[3];
        const w = b[2] * b[2] / (dx * dx + dy * dy + 0.5);
        v += w * w; lx += dx * w * w; ly += dy * w * w;
      }
      if (v < 0.9) return v > 0.62 ? "#c04c8c" : null;
      const sh = -(lx * 0.5 + ly * 0.6) / v / 6;
      return sh > 0.55 ? "#ffe08a" : sh > 0.2 ? "#ffb040" : sh > -0.35 ? "#f8801e" : "#d4501a";
    });
    for (let y = 12; y < 40; y++) { const w = half(y); dot(34 - w + 2, y, y < 30 ? "#e8ccff" : "#c496f4"); if (y > 16 && y < 30) dot(34 - w + 3, y, "#b684ee"); dot(34 + w - 2, y, LQ[4]); }
    // 上のふた
    part(() => { poly([[29, 3], [39, 3], [42, 9], [26, 9]], x => pick(MT, x < 30 ? 0.75 : x < 34 ? 0.95 : x < 38 ? 0.55 : 0.3)); });
    // 台座
    const metal = (cx, w) => x => { const u = (x - cx + w) / (2 * w); return pick(MT, tone(u)); };
    part(() => { poly([[21, 46], [47, 46], [42, 53], [26, 53]], metal(34, 13)); });
    part(() => { poly([[26, 53], [42, 53], [50, 62], [18, 62]], metal(34, 16)); });
    part(() => { rect(20, 45, 29, 2, metal(34, 14)); });
    rect(19, 61, 31, 1, MT[1]);
    line(29, 54, 24, 60, "#ffffff");
    if (f % 24 < 6) spark(31, 49, 2, "#bcc4d6");
    if (f % 16 < 8) { glint(12 + (f % 3), 30 - (f % 16), "#ffb040"); glint(56, 36 - (f % 16), "#c496f4"); }
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lava_lamp_16bit;
},
function(){
const haniwa_figure_16bit = (() => {
  const S = 74, DX = 2, DY = 4, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const CL = ["#6e2a18", "#9c4022", "#c45c30", "#e07c46", "#f4a870"];
    const sw = Math.cos(p * 2);
    const lean = sw * 0.07;
    const hop = -Math.abs(Math.sin(p * 2)) * 2 + 2;
    // 台
    part(() => { cyl(19, 55, 31, 6, CL); rect(19, 55, 31, 1, CL[4]); ell(34, 61, 15.5, 1.6, CL[1]); });
    xf(lean, 34, 55, 0, -hop);
    // 腕（左右が入れ替わって上下する）
    for (const s of [-1, 1]) {
      const u = (s * sw + 1) / 2;
      const ex = 34 + s * 22, ey = 37 - u * 3;
      const hx = 34 + s * (25 - u * 3), hy = 49 - u * 29;
      part(() => {
        seg(34 + s * 10, 34, ex, ey, 3.8, s < 0 ? CL[3] : CL[2], 3.4);
        seg(ex, ey, hx, hy, 3.4, s < 0 ? CL[3] : CL[2], 2.8);
        ell(hx, hy, 3.8, 3.6, CL);
      });
    }
    part(() => {
      cyl(23, 30, 23, 26, CL);
      rect(23, 45, 23, 3, x => ((x | 0) % 4 < 2 ? CL[4] : CL[1]));
      rect(23, 44, 23, 1, CL[0]); rect(23, 48, 23, 1, CL[0]);
    });
    // 首飾り
    for (let k = 0; k < 7; k++) part(() => ell(25.5 + k * 2.9, 32 + Math.sin(k / 6 * Math.PI) * 4, 1.6, 1.6, k % 2 ? CY : GR), CL[0]);
    // 頭
    part(() => {
      cyl(22, 12, 25, 18, CL);
      ell(34, 13, 12.5, 7, (x, y) => (y <= 13 ? pick(CL, 0.9 - (x - 22) / 36) : null));
    });
    part(() => { rect(21, 13, 27, 3, CL[3]); for (let x = 23; x < 47; x += 4) dot(x, 14, CL[0]); });
    part(() => { ell(34, 6, 5, 3, CL); });
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 13, 23, 2.6, 3.4, CL), CL[0]);
      dot(34 + s * 13, 23, CL[0]);
      const x = 34 + s * 6;
      if (f === 22 || f === 23) rect(x - 2, 21, 5, 1, "#2a0e10");
      else { ell(x, 21, 2.6, 3, "#2a0e10"); dot(x - 1, 20, "#ffd8b8"); }
    }
    ell(34, 27, 2.6, 2 + (f % 24 < 12 ? 0.6 : 0), "#2a0e10");
    rect(33, 22, 2, 3, CL[4]);
    rect(25, 25, 3, 2, "#f47a60"); rect(41, 25, 3, 2, "#f47a60");
    xf();
    if (f % 12 < 7) {
      const left = sw < 0;
      const x = left ? 10 : 57, y = 8 + (f % 12);
      glint(x, y, GD[2]); glint(x, y - 1, GD[2]); glint(x, y - 2, GD[2]); glint(x, y - 3, GD[2]); glint(x + 1, y - 3, GD[2]); glint(x + 2, y - 2, GD[2]); glint(x - 1, y, GD[2]); glint(x - 1, y + 1, GD[1]); glint(x, y + 1, GD[1]);
    }
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return haniwa_figure_16bit;
},
function(){
const chaise_longue_16bit = (() => {
  const S = 72, DX = 2, DY = 0, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const VL = ["#0c3428", "#135038", "#1d704a", "#2c925c", "#62c084"];
    const sheen = 34 + Math.sin(p) * 20;
    const velvet = b => (x, y) => {
      const d = Math.abs(x - sheen + (y - 40) * 0.6);
      return pick(VL, b + (d < 3 ? 0.36 : d < 7 ? 0.18 : 0));
    };
    // 金の猫脚
    for (const q of [[14, -1], [55, 1], [23, -1], [46, 1]]) {
      const x = q[0], s = q[1], back = x === 23 || x === 46;
      part(() => {
        const c = back ? GD[1] : GD[2];
        seg(x, 47, x + s * 3, 52, 2.8, c, 2);
        seg(x + s * 3, 52, x + s * 0.5, 56, 2, c, 1.2);
        seg(x + s * 0.5, 56, x + s * 3, back ? 56 : 59, 1.2, c, 1.8);
        if (!back) dot(x + s * 2, 49, GD[4]);
      });
    }
    // 背もたれ
    part(() => {
      poly([[8, 17], [20, 17], [23, 28], [30, 36], [30, 42], [8, 42]], velvet(0.42));
      for (const q of [[14, 24], [20, 30], [13, 33]]) { ell(q[0], q[1], 1.2, 1.2, VL[0]); dot(q[0] - 1, q[1] - 1, VL[4]); }
    });
    part(() => {
      ell(12, 16, 9, 7.5, velvet(0.55));
      ell(11, 16, 4.5, 4, VL[1]);
      ell(11, 16, 2.4, 2.2, GD[2]);
      dot(10, 15, GD[4]);
    });
    // 座面
    part(() => {
      rect(9, 36, 53, 8, velvet(0.62));
      ell(60, 40, 3.5, 4, velvet(0.42));
      rect(10, 36, 51, 1, VL[4]);
    });
    part(() => {
      rect(9, 44, 53, 4, GD[2]);
      rect(9, 44, 53, 1, GD[4]);
      for (let x = 13; x < 60; x += 6) { dot(x, 46, GD[0]); dot(x + 1, 46, GD[0]); }
    });
    // 丸い枕
    part(() => {
      seg(24, 31, 32, 31, 5.5, (x, y) => pick(PK, y < 29 ? 0.85 : y < 33 ? 0.62 : 0.35));
      rect(26, 26, 2, 11, GD[2]); rect(31, 26, 2, 11, GD[2]);
    });
    part(() => { ell(33, 31, 2.6, 5, PK[2]); ell(33, 31, 1, 1.6, GD[3]); });
    // 房飾り
    const tassel = (x, y, ph) => {
      const o = Math.sin(p * 2 + ph) * 2.2;
      line(x, y, x + o * 0.5, y + 4, GD[1]);
      part(() => {
        ell(x + o * 0.5, y + 4, 1.6, 1.6, GD[3]);
        poly([[x + o * 0.5 - 1, y + 5], [x + o * 0.5 + 2, y + 5], [x + o + 3, y + 11], [x + o - 2, y + 11]], (u) => ((u | 0) % 2 ? GD[2] : GD[3]));
      }, GD[0]);
    };
    tassel(34, 45, 0);
    tassel(8, 22, 1.5);
    for (let x = 30; x < 42; x += 3) line(x, 48, x + Math.sin(p * 2 + x) * 1, 51, GD[2]);
    if (f % 24 < 6) spark(f < 24 ? 16 : 54, 45, f % 24 > 1 && f % 24 < 4 ? 3 : 2);
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chaise_longue_16bit;
},
function(){
const kitchen_wagon_16bit = (() => {
  const S = 76, DX = 5, DY = 3, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const dx = Math.round(Math.sin(p) * 3);
    const spin = Math.sin(p) * 3 / 3.6;
    xf(0, 0, 0, dx, 0);
    for (const x of [12, 51]) part(() => cyl(x, 17, 3, 41, WH));
    // 取っ手
    part(() => { path([[52, 20], [58, 16], [60, 17], [60, 24], [53, 27]], 1.3, MT[3]); });
    part(() => { seg(60, 17, 60, 24, 1.8, BK[2]); });
    // 瓶
    part(() => {
      rect(17, 12, 7, 15, x => (x < 19 ? GR[4] : x < 22 ? GR[2] : GR[1]));
      rect(19, 7, 3, 5, GR[2]); rect(19, 5, 3, 2, GD[2]);
      rect(17, 18, 7, 5, WH[3]); rect(19, 19, 3, 3, RD[2]);
    });
    part(() => {
      rect(26, 17, 7, 10, x => (x < 28 ? OR[4] : x < 31 ? OR[3] : OR[2]));
      rect(26, 14, 7, 3, RD[2]); rect(26, 14, 7, 1, RD[4]);
    });
    part(() => { ell(39, 22, 5, 5, RD); line(39, 17, 40, 15, WD[1]); ell(42, 16, 2, 1.2, GR[3]); dot(37, 20, "#ffffff"); });
    part(() => { ell(47, 23, 4.6, 4, GD); dot(46, 21, "#ffffff"); });
    // 中段
    part(() => { ell(20, 39, 5.5, 3.6, GD); ell(26, 38, 4.2, 4.2, OR); ell(16, 40, 3, 2.6, GR); dot(25, 36, "#ffffff"); });
    part(() => {
      rect(33, 32, 5, 11, x => (x < 35 ? BL[4] : BL[2])); rect(34, 29, 3, 3, BL[3]); rect(34, 28, 3, 1, WH[3]);
    });
    part(() => { rect(41, 36, 8, 7, x => (x < 43 ? PK[4] : x < 47 ? PK[3] : PK[2])); rect(40, 35, 10, 2, WD[3]); });
    // 下段
    part(() => { rect(17, 49, 15, 6, x => (x < 20 ? WH[4] : WH[3])); rect(17, 51, 15, 1, BL[3]); rect(17, 53, 15, 1, BL[3]); });
    part(() => { ell(42, 52, 7, 5, MT); rect(35, 47, 15, 2, MT[3]); rect(40, 45, 4, 2, BK[2]); });
    for (const y of [27, 43, 55]) {
      part(() => {
        rect(10, y, 47, 3, x => (x < 24 ? WH[4] : x < 46 ? WH[3] : WH[2]));
        rect(10, y + 2, 47, 1, WH[1]);
      });
    }
    // 掛けた布巾
    const fl = Math.sin(p * 2) * 1.2;
    part(() => {
      poly([[44, 27], [54, 27], [55 + fl, 39], [50 + fl, 37], [45 + fl, 39]], (x) => (((x - fl * 0.5) | 0) % 4 < 2 ? RD[2] : WH[4]));
      rect(44, 27, 11, 2, RD[3]);
    });
    for (const x of [13, 53]) {
      part(() => rect(x - 1, 58, 3, 2, MT[1]));
      part(() => {
        ell(x, 60, 3.8, 3.8, BK[1]);
        ell(x, 60, 2.2, 2.2, MT[2]);
        for (let k = 0; k < 2; k++) { const a = spin * 3 + k * Math.PI / 2; line(x - Math.cos(a) * 2, 60 - Math.sin(a) * 2, x + Math.cos(a) * 2, 60 + Math.sin(a) * 2, WH[3]); }
        dot(x, 60, BK[0]);
      });
    }
    xf();
    if (Math.abs(Math.cos(p)) > 0.75) {
      const s = Math.cos(p) > 0 ? -1 : 1;
      const x = s < 0 ? 4 + dx : 61 + dx;
      for (const y of [47, 52]) for (let k = 0; k < 4; k++) glint(x + s * k * 0.8, y, MT[2]);
    }
    if (f % 24 < 5) spark(18 + dx, 14, 2, "#baee8a");
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kitchen_wagon_16bit;
},
function(){
const hanging_egg_chair_16bit = (() => {
  const S = 76, DX = 5, DY = 4, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), pool = [new Array(S * S), new Array(S * S)], post = [], rgb = {};
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 色の段階（暗い順）
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4640", "#ff8a72"];
  const GD = ["#8a5412", "#cf8d1e", "#ffc436", "#ffe36a", "#fff6bc"];
  const WH = ["#939cbc", "#bcc5dc", "#dde3f2", "#f4f6fd", "#ffffff"];
  const BK = ["#15101c", "#262031", "#3b354c", "#5a5574", "#8a87a8"];
  const BL = ["#16265c", "#23408c", "#3567c4", "#5a98ea", "#a5d2ff"];
  const NV = ["#111937", "#1d2a56", "#2b3e78", "#42609f", "#7590c6"];
  const GR = ["#123d2a", "#1f6a3a", "#35994a", "#6cc655", "#baee8a"];
  const WD = ["#4a2416", "#713a1e", "#a25a2a", "#cf8644", "#f0b872"];
  const SK = ["#9a5a46", "#c9805c", "#eeab7e", "#ffd0a4", "#ffe8cc"];
  const MT = ["#3a3f55", "#5d6580", "#8a93ac", "#bcc4d6", "#eef2fa"];
  const PK = ["#8a3a56", "#b75a74", "#d98296", "#f2a9b6", "#ffd6dc"];
  const PU = ["#2e1650", "#4c2782", "#7340b8", "#9e68de", "#d2aaff"];
  const OR = ["#8a3210", "#c2501a", "#ef7a22", "#ffa63a", "#ffd27a"];
  const CY = ["#4a7aa0", "#74aac8", "#a6d6e8", "#d2f0f8", "#ffffff"];

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) + DX), xb = Math.min(S - 1, Math.ceil(c) + DX);
    const ya = Math.max(0, Math.floor(b) + DY), yb = Math.min(S - 1, Math.ceil(d) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = fn(lx, ly);
        if (v) g[y * S + x] = v;
      }
    }
  }
  function map(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA) + DX, Math.round(OY + TY + dx * SA + dy * CA) + DY];
  }
  function dot(x, y, c) {
    const q = map(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列なら球の陰影、文字列ならベタ塗り
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => u < 0.1 ? 0.45 : u < 0.22 ? 0.7 : u < 0.34 ? 0.95 : u < 0.62 ? 0.62 : u < 0.82 ? 0.42 : 0.2;
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => pick(ramp, tone((lx - x + 0.5) / w)));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = 0; i < layer.length; i++) {
      if (layer[i]) under[i] = layer[i];
      else if (under[i]) {
        const x = i % S;
        if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) under[i] = oc || OUT;
      }
    }
  }
  // 輪郭の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c || "#ffc436" : "#fff6bc";
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }
  // 湯気や煙のふんわりした玉
  function puff(x, y, r, fill, edge) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + 0.2) glint(cx + i, cy + j, fill || "#ffffff");
        else if (d <= r + 1.1) glint(cx + i, cy + j, edge || "#8f9cc2");
      }
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sw = Math.sin(p) * 0.16;
    const RT = ["#5a2c14", "#8a4c22", "#bc7632", "#e0a04c", "#f8cc80"];
    // 支柱
    part(() => {
      path([[55, 60], [58, 45], [59, 28], [55, 13], [47, 5], [38, 3], [32, 5], [31, 8]], 1.8, BK[2]);
      path([[55, 59], [57, 45], [58, 28], [54, 13], [46, 5], [38, 3]], 0.4, BK[4]);
    });
    part(() => { ell(39, 61, 22, 2.4, (x, y) => (y < 60 ? BK[3] : x < 40 ? BK[2] : BK[1])); });
    xf(sw, 31, 7);
    line(31, 7, 31, 12, MT[3]);
    for (let y = 7; y < 12; y += 2) { dot(30, y, MT[1]); dot(32, y + 1, MT[1]); }
    // 籐の卵形
    part(() => {
      ell(31, 33, 20, 22, (x, y) => {
        const u = (x + y + 80) % 4, v = (x - y + 80) % 4;
        const l = 0.62 - (x - 31) / 55 - (y - 33) / 70;
        return pick(RT, l + (u < 1.3 ? 0.22 : v < 1.3 ? -0.2 : 0));
      });
    });
    part(() => ell(31, 35, 15, 17.5, (x, y) => ((x + 80) % 5 < 1.2 ? RT[1] : y < 27 ? "#3c1c10" : RT[0])), RT[4]);
    part(() => { ell(31, 33, 20, 22, (x, y) => (Math.pow((x - 31) / 18, 2) + Math.pow((y - 33) / 20, 2) > 1 ? ((x + y) % 4 < 2 ? RT[4] : RT[3]) : null)); });
    // 白いクッション
    part(() => { ell(31, 33, 10, 11, WH); });
    part(() => { ell(31, 46, 13.5, 6, WH); });
    part(() => {
      ell(24, 39, 5, 5.5, ["#2f6c7c", "#469aa4", "#6cc4c4", "#a8e4dc"]);
      dot(24, 39, WH[4]); dot(23, 38, WH[4]); dot(25, 40, WH[4]);
    });
    line(26, 33, 31, 35, WH[1]); line(31, 35, 36, 33, WH[1]); dot(31, 35, WH[0]);
    line(23, 48, 39, 48, WH[1]);
    xf();
    if (f % 24 < 6) spark(f < 24 ? 13 : 49, 14, 2);
    if (Math.abs(Math.cos(p)) > 0.8) {
      const s = Math.cos(p) > 0 ? 1 : -1;
      for (const q of [30, 38]) for (let k = 0; k < 3; k++) glint(31 - s * 24 - s * k - Math.sin(p) * 6, q + k * 0.3, MT[2]);
    }
  }

  function flush() {
    const d = img.data, edge = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) continue;
      const x = i % S;
      if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || base[i - S] || base[i + S]) edge[i] = 1;
    }
    for (let i = S; i < S * S; i++) if (!base[i] && !edge[i] && edge[i - S] === 1) edge[i] = 2;
    const set = (i, c) => {
      let v = rgb[c];
      if (!v) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (edge[i]) set(i, OUT);
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hanging_egg_chair_16bit;
}
]);
