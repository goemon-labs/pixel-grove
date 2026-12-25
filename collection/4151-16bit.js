window.pixelBatch("4151-16bit",[
function(){
const indian_sari_16bit = (() => {
  const S = 68, DX = -6, DY = 1, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const MG = ["#5e0c46", "#8e1462", "#c01f80", "#e53e9c", "#ff86c4"];
    const w = Math.sin(p), w2 = Math.sin(p - 1.4), w3 = Math.sin(p * 2 - 2);
    const HR = ["#1a0f1c", "#2c1a2c", "#47283c", "#6c4054"];
    // 後ろへなびく垂れ布
    part(() => {
      const pts = [[33, 23], [43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3], [47 + w2, 45], [40, 36]];
      poly(pts, (x, y) => pick(MG, 0.55 + 0.35 * Math.sin((x - y) * 0.45 - p * 2)));
      path([[43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2]], 1.1, GD[2]);
      path([[62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3]], 1.6, GD[1]);
    });
    ell(31, 14, 10.5, 10.5, HR);
    part(() => ell(41, 10, 4.5, 4.5, HR));
    // スカート
    part(() => {
      poly([[23, 34], [38, 34], [42, 46], [46, 60], [12, 60], [18, 46]], (x, y) => {
        const u = (x - 29) / (1 + (y - 30) * 0.5);
        return pick(MG, 0.56 - u * 0.18 + 0.22 * Math.sin(u * 11));
      });
      poly([[14, 54], [44, 54], [45, 56], [13, 56]], x => ((x | 0) % 4 < 2 ? GD[3] : GD[1]));
      poly([[13, 57], [45, 57], [46, 60], [12, 60]], GD[2]);
      for (let x = 16; x < 44; x += 6) { dot(x, 51, GD[3]); dot(x - 1, 50, GD[2]); dot(x + 1, 50, GD[2]); dot(x, 49, GD[1]); }
    });
    // 胴と腕
    part(() => {
      rect(27, 22, 7, 5, SK[2]);
      poly([[22, 26], [39, 26], [37, 35], [24, 35]], (x) => pick(PU, 0.75 - (x - 22) * 0.028));
      rect(24, 32, 14, 3, SK[2]);
    });
    part(() => {
      seg(22, 28, 18, 38, 2.6, SK[3], 2);
      seg(18, 38, 24, 42, 2, SK[2], 1.8);
      seg(22, 27, 20, 31, 3, PU[3]);
      rect(19, 39, 2, 4, GD[3]);
    });
    part(() => {
      poly([[34, 23], [42, 24], [28, 37], [22, 34]], (x, y) => pick(MG, 0.6 + 0.3 * Math.sin((x + y) * 0.6)));
      line(34, 24, 22, 34, GD[3]);
      line(42, 24, 28, 37, GD[2]);
      line(41, 24, 27, 37, GD[2]);
    });
    // 顔
    part(() => {
      ell(29.5, 16, 7.6, 7.6, SK[3]);
      poly([[21, 14], [23, 7], [31, 5], [38, 8], [39, 15], [33, 10], [30, 9], [26, 12]], HR[1]);
      line(25, 9, 29, 7, HR[3]);
    });
    const blink = f === 30 || f === 31;
    for (const x of [26, 33]) {
      if (blink) rect(x - 1, 17, 3, 1, OUT);
      else { rect(x - 1, 15, 2, 3, OUT); dot(x - 1, 15, "#ffffff"); }
    }
    rect(29, 12, 2, 2, RD[2]);
    rect(23, 19, 2, 1, PK[2]); rect(35, 19, 2, 1, PK[2]);
    rect(29, 21, 2, 1, RD[2]);
    rect(21, 19, 1, 3, GD[3]); rect(38, 19, 1, 3, GD[3]);
    const gl = [[50, 29], [17, 57], [61, 50], [30, 58], [30, 30], [41, 58]];
    const k = (f / 8) | 0;
    if (f % 8 < 5) spark(gl[k][0], gl[k][1], f % 8 === 2 ? 3 : 2);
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
return indian_sari_16bit;
},
function(){
const tailcoat_16bit = (() => {
  const S = 70, DX = 0, DY = 1, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const sw = Math.sin(p) * 3, sw2 = Math.sin(p - 1) * 3;
    // 尾
    for (const s of [-1, 1]) {
      const o = s < 0 ? sw : sw2;
      part(() => {
        poly([[34 + s * 3, 32], [34 + s * 15, 33], [34 + s * 15 + o * 0.5, 46], [34 + s * 12 + o, 62], [34 + s * 6 + o, 61], [34 + s * 2 + o * 0.4, 46]],
          (x, y) => pick(BK, 0.42 - s * 0.1 + 0.25 * Math.sin((x - o * (y - 32) / 30) * 0.7)));
        line(34 + s * 13, 36, 34 + s * 11 + o * 0.8, 58, s < 0 ? BK[4] : BK[3]);
      });
    }
    // 袖
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 15, 13, 34 + s * 23, 27, 5, s < 0 ? BK[2] : BK[1], 4);
        seg(34 + s * 23, 27, 34 + s * 22, 40, 4, s < 0 ? BK[2] : BK[1], 3.4);
        line(34 + s * 17, 13, 34 + s * 25, 27, BK[3]);
        rect(34 + s * 22 - 3, 42, 6, 3, WH[3]);
        dot(34 + s * 22 + s, 39, GD[3]);
      });
    }
    // 胴
    part(() => {
      poly([[25, 6], [43, 6], [51, 11], [48, 24], [46, 37], [22, 37], [20, 24], [17, 11]], x => pick(BK, x < 25 ? 0.55 : x < 40 ? 0.4 : 0.22));
      line(21, 11, 27, 8, BK[4]);
    });
    part(() => {
      poly([[28, 5], [40, 5], [37, 28], [34, 34], [31, 28]], x => (x > 36 ? WH[1] : WH[3]));
      poly([[30, 26], [38, 26], [36, 33], [34, 36], [32, 33]], WH[2]);
      dot(34, 19, BK[2]); dot(34, 23, BK[2]); dot(34, 29, MT[1]);
    });
    // 襟
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 6, 5], [34 + s * 11, 10], [34 + s * 9, 13], [34 + s * 12, 16], [34 + s * 3, 29], [34 + s * 3.5, 13]], s < 0 ? BK[3] : BK[2]);
        line(34 + s * 10, 16, 34 + s * 4, 26, BK[4]);
      });
    }
    // 蝶結び
    part(() => {
      poly([[25, 8], [33, 11], [33, 13], [25, 16]], WH[4]);
      poly([[43, 8], [35, 11], [35, 13], [43, 16]], WH[2]);
      line(27, 11, 31, 12, WH[1]); line(41, 11, 37, 12, WH[0]);
      rect(32, 10, 5, 5, WH[3]);
    });
    // 胸の花
    part(() => {
      ell(22.5, 22, 2, 1.5, GR[2]);
      for (let k = 0; k < 5; k++) ell(24 + Math.cos(k * 1.26 - 1.57) * 2.6, 19 + Math.sin(k * 1.26 - 1.57) * 2.6, 2.3, 2.3, RD);
      ell(24, 19, 1.4, 1.4, RD[0]);
      dot(23, 18, RD[4]);
    });
    const bt = [[29, 33], [39, 33], [30, 38], [38, 38]];
    for (const b of bt) part(() => { rect(b[0] - 1, b[1] - 1, 3, 3, GD[2]); dot(b[0] - 1, b[1] - 1, GD[4]); });
    const k = (f / 12) | 0;
    if (f % 12 < 6) spark(bt[k][0] - 1, bt[k][1] - 1, f % 12 === 2 || f % 12 === 3 ? 3 : 2);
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
return tailcoat_16bit;
},
function(){
const jinbei_wear_16bit = (() => {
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
    const sw = Math.sin(p) * 2.4, sw2 = Math.sin(p - 1.2) * 2.4;
    const cloth = (base_) => (x, y) => {
      const u = ((x | 0) + ((((y | 0) / 6) | 0) % 2) * 3 + 60) % 6, v = ((y | 0) + 60) % 6;
      const hit = (u === 2 && v >= 1 && v <= 3) || (v === 2 && u >= 1 && u <= 3);
      if (hit) return x > 42 ? "#aab8e0" : "#eef2ff";
      return pick(NV, base_ + 0.12 * Math.sin(x * 0.35 + y * 0.12 - p));
    };
    // 下衣
    part(() => {
      poly([[22, 40], [46, 40], [49 + sw2 * 0.4, 61], [37, 61], [34, 49], [31, 61], [19 + sw2 * 0.4, 61]], cloth(0.42));
      rect(18, 58, 33, 1, NV[4]);
    });
    // 袖
    part(() => {
      poly([[21, 9], [9 - sw * 0.3, 21 + sw], [8 - sw, 31 + sw], [18, 34 + sw * 0.5], [23, 22]], cloth(0.6));
      line(9 - sw, 30 + sw, 18, 33 + sw * 0.5, WH[2]);
    });
    part(() => {
      poly([[47, 9], [59 + sw2 * 0.3, 21 - sw2], [60 + sw2, 31 - sw2], [50, 34 - sw2 * 0.5], [45, 22]], cloth(0.34));
      line(59 + sw2, 30 - sw2, 50, 33 - sw2 * 0.5, WH[1]);
    });
    // 上衣
    part(() => {
      poly([[21, 9], [28, 6], [40, 6], [47, 9], [47, 28], [49 + sw * 0.5, 46], [19 + sw * 0.5, 46], [21, 28]], cloth(0.5));
      line(21, 44, 47, 44, NV[3]);
    });
    // 衿
    part(() => {
      poly([[28, 6], [40, 6], [34, 19]], NV[0]);
      seg(27, 6, 40, 30, 2.2, WH[3]);
      seg(40, 30, 41 + sw * 0.4, 45, 2.2, WH[3]);
    });
    part(() => {
      seg(41, 6, 34.5, 18, 2.2, WH[2]);
      line(28, 7, 38, 26, WH[1]);
    });
    // 脇の結び紐
    part(() => {
      ell(38, 31, 3, 2, WH[3]);
      ell(46, 30, 3, 2, WH[2]);
      seg(42, 31, 39 + sw, 42, 1.1, WH[3]);
      seg(42, 31, 46 + sw2, 43, 1.1, WH[2]);
      ell(42, 31, 2, 2, WH);
    });
    const o = (f * 1.2) % 24;
    if (o < 14) { for (let i = 0; i < 6; i++) glint(3 + o * 0.6 + i, 45 + Math.sin(i) * 1.4, i < 3 ? "#7fc8e8" : "#c4ecff"); }
    const o2 = ((f + 24) * 1.2) % 24;
    if (o2 < 14) { for (let i = 0; i < 6; i++) glint(52 + o2 * 0.5 + i, 8 + Math.sin(i + 2) * 1.4, i < 3 ? "#7fc8e8" : "#c4ecff"); }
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
return jinbei_wear_16bit;
},
function(){
const cats_cradle_16bit = (() => {
  const S = 76, DX = 3, DY = 0, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const a = [[[18, 16], [50, 16]], [[18, 46], [50, 46]], [[18, 16], [34, 34], [50, 46]], [[50, 16], [34, 34], [18, 46]], [[18, 26], [34, 16], [50, 26]], [[18, 36], [34, 46], [50, 36]]];
    const b = [[[18, 16], [50, 36]], [[18, 46], [50, 26]], [[18, 26], [34, 12], [50, 46]], [[50, 16], [34, 50], [18, 36]], [[18, 46], [34, 12], [50, 46]], [[18, 16], [34, 50], [50, 16]]];
    const ease = t => t * t * (3 - 2 * t);
    const m = f < 18 ? 0 : f < 24 ? ease((f - 17) / 7) : f < 42 ? 1 : 1 - ease((f - 41) / 7);
    const mix = (u, v) => [u[0] + (v[0] - u[0]) * m, u[1] + (v[1] - u[1]) * m];
    const moving = m > 0 && m < 1;
    const wig = moving ? Math.round(Math.sin(f * 2.1)) : 0;
    const strings = a.map((s, i) => {
      const t = b[i];
      const s3 = s.length === 3 ? s : [s[0], [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], s[1]];
      const t3 = t.length === 3 ? t : [t[0], [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2], t[1]];
      return s3.map((q, j) => mix(q, t3[j]));
    });
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => {
        seg(X(24), 52, X(22), 63, 5.5, SK[s < 0 ? 2 : 1], 5);
      });
      part(() => { rect(X(23) - 6, 57, 13, 6, s < 0 ? BL[2] : GR[2]); rect(X(23) - 6, 57, 13, 1, s < 0 ? BL[4] : GR[4]); });
      part(() => {
        ell(X(24), 41, 7, 13, SK);
        seg(X(21), 50, X(14), 55, 3, SK[3], 2.4);
      });
      const fy = [16, 26, 36, 46];
      fy.forEach((y, i) => {
        part(() => {
          const d = i % 2 ? wig : -wig;
          seg(X(25), y + 6, X(16), y + d, 2.8, SK[s < 0 ? 3 : 2], 2.3);
          dot(X(16), y - 1 + d, SK[4]);
        });
      });
    }
    part(() => {
      for (const s of strings) path(s, 0.8, RD[3]);
      for (const s of strings) line(s[0][0], s[0][1] - 1, s[1][0], s[1][1] - 1, RD[4]);
    }, "#6e0f1e");
    for (const y of [16, 26, 36, 46]) { rect(17, y - 1, 3, 3, RD[2]); rect(49, y - 1, 3, 3, RD[2]); dot(17, y - 1, RD[4]); dot(49, y - 1, RD[4]); }
    if (f >= 23 && f < 29) spark(34, 8, f < 26 ? 3 : 2);
    if (f >= 47 || f < 5) spark(34, 56, 2);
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
return cats_cradle_16bit;
},
function(){
const stilts_takeuma_16bit = (() => {
  const S = 72, DX = 1, DY = 4, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const BM = ["#3f6a1c", "#5f9424", "#8cc232", "#b6e04a", "#e4f79a"];
    [[21, 1, Math.sin(p)], [47, -1, -Math.sin(p)]].forEach(q => {
      const x = q[0], s = q[1], lift = Math.max(0, q[2]) * 6;
      xf(s * Math.max(0, q[2]) * 0.07, x, 58, 0, -lift);
      part(() => {
        cyl(x - 3, 9, 7, 52, BM);
        for (const y of [19, 33, 50]) {
          rect(x - 4, y, 9, 2, BM[3]);
          rect(x - 4, y + 2, 9, 1, BM[0]);
          rect(x + 2, y, 3, 2, BM[1]);
        }
        ell(x, 9, 3.4, 2, BM[4]);
        ell(x, 9, 1.6, 1, BM[1]);
      });
      part(() => {
        poly([[x + s * 2, 41], [x + s * 10, 41], [x + s * 10, 45], [x + s * 3, 52], [x + s * 2, 52]], RD[1]);
        poly([[x + s * 2, 45], [x + s * 8, 45], [x + s * 3, 49]], RD[0]);
        rect(Math.min(x + s * 3, x + s * 11), 39, 9, 4, RD[3]);
        rect(Math.min(x + s * 3, x + s * 11), 39, 9, 1, RD[4]);
      });
      part(() => {
        rect(x - 4, 40, 9, 2, "#e8d4a0");
        rect(x - 4, 43, 9, 2, "#e8d4a0");
        rect(x - 4, 49, 9, 2, "#e8d4a0");
        line(x - 3, 42, x + 3, 42, "#a88a54");
        line(x - 3, 45, x + 3, 48, "#c8ac72");
      });
      xf();
    });
    for (const q of [[21, f - 24], [47, f]]) {
      const t = (q[1] + 48) % 48;
      if (t < 9) {
        for (const s of [-1, 1]) puff(q[0] + s * (6 + t), 60 - t * 0.5, t < 5 ? 1 : 0, "#f0dcb4", "#a88a64");
      }
    }
    if (f % 24 > 6 && f % 24 < 12) spark(f < 24 ? 45 : 19, 14, 2);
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
return stilts_takeuma_16bit;
},
function(){
const ohajiki_marbles_16bit = (() => {
  const S = 72, DX = 4, DY = -2, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const disc = (x, y, rx, ry, R, stripe, ph) => {
      part(() => {
        ell(x, y + 2, rx, ry, R[0]);
        ell(x, y, rx, ry, R);
        ell(x, y, rx - 2.5, ry - 2, (u, v) => {
          const s = v - y + Math.sin((u - x) * 0.55 + ph) * 2.4;
          if (Math.abs(s) < 1.1) return stripe[0];
          if (Math.abs(s - 2.4) < 0.7) return stripe[1];
          return R[u - x + v - y > 1 ? 3 : 2];
        });
        ell(x - rx * 0.45, y - ry * 0.45, 2.2, 1.3, "#ffffff");
        dot(x + rx * 0.45, y + ry * 0.4, R[4]);
      });
    };
    // 時間割: 弾く(10) → 滑る → 当たる(19) → 戻る(30-)
    const ease = t => t * t * (3 - 2 * t);
    let slide = 0, push = 0;
    if (f >= 10 && f < 19) slide = Math.pow((f - 9) / 10, 0.7);
    else if (f >= 19 && f < 32) slide = 1;
    else if (f >= 32) slide = 1 - ease((f - 31) / 17);
    if (f >= 19 && f < 27) push = 1 - Math.pow(1 - (f - 18) / 9, 2);
    else if (f >= 27 && f < 32) push = 1;
    else if (f >= 32) push = 1 - ease((f - 31) / 17);
    disc(20, 16, 9, 7, GD, [RD[2], "#ffffff"], 1);
    disc(52, 49, 9, 7, GR, ["#ffffff", GD[2]], 2.5);
    disc(42 + push * 9, 28 - push * 5, 9.5, 7.5, BL, [GD[3], "#ffffff"], 0.4);
    disc(21 + slide * 11, 45 - slide * 9, 10, 8, RD, ["#ffffff", GD[3]], 3.6 + slide * 6);
    // 弾く指
    const pull = f < 7 ? f / 7 : f < 10 ? 1 : f < 12 ? -0.6 : f < 18 ? -0.6 * (1 - (f - 12) / 6) : 0;
    const fx = 13 - pull * 3, fy = 53 + pull * 2.5;
    part(() => {
      seg(5, 61, 12, 60, 4.5, SK[1], 4.5);
      seg(9, 59, 20, 59, 3.6, SK[2], 3);
    });
    part(() => {
      ell(10, 58, 6.5, 5.5, SK);
      seg(10, 56, fx + 1, fy - 1, 3.2, SK[3], 2.6);
      dot(fx + 2, fy - 3, SK[4]); dot(fx + 3, fy - 3, "#ffffff");
    });
    if (f >= 19 && f < 25) {
      const r = f - 18;
      spark(40, 28 + 3, r < 3 ? 4 : 2);
      for (const d of [[-1, -1], [1, 1], [-1, 0.3], [0.3, 1.2]]) {
        for (let k = 0; k < 2; k++) glint(39 + d[0] * (5 + r + k), 33 + d[1] * (5 + r + k), GD[2]);
      }
    }
    if (f >= 10 && f < 17) for (let k = 0; k < 5; k++) { glint(14 + k + (f - 10), 39 - k * 0.2 - (f - 10), "#9fb0d8"); }
    if (f % 24 < 4) spark(f < 24 ? 16 : 55, f < 24 ? 12 : 46, 2);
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
return ohajiki_marbles_16bit;
},
function(){
const electric_coffee_mill_16bit = (() => {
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
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40;
    const jx = run ? (f % 2) : 0;
    xf(0, 0, 0, run ? (f % 4 < 2 ? 0 : 1) : 0, 0);
    // ホッパー
    part(() => {
      poly([[20, 7], [48, 7], [44, 27], [24, 27]], x => (x < 26 ? CY[3] : x > 41 ? CY[1] : CY[2]));
    });
    const top = 12 + t * 9;
    const beans = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) beans.push([23 + c * 4.6 + (r % 2) * 2.2, 25 - r * 3.2]);
    beans.forEach((b, i) => {
      const hop = run && b[1] < top + 4 ? Math.round(Math.sin(i * 2.3 + f * 1.3)) : 0;
      const half = 9.5 + (26 - b[1]) * 0.18;
      if (b[1] >= top && Math.abs(b[0] - 34) < half) {
        part(() => {
          ell(b[0] + (hop ? jx : 0), b[1] + hop, 2.4, 1.9, WD);
          line(b[0] - 1, b[1] + hop + 0.5, b[0] + 1, b[1] + hop - 0.5, WD[0]);
        }, "#3a1c12");
      }
    });
    line(23, 9, 26, 24, "#ffffff"); line(24, 9, 27, 22, "#ffffff"); line(45, 9, 42, 23, CY[3]);
    part(() => { rect(18, 4, 32, 4, x => pick(BK, x < 30 ? 0.65 : 0.4)); rect(19, 4, 30, 1, BK[4]); rect(29, 2, 10, 2, BK[2]); });
    // 本体
    part(() => {
      cyl(17, 27, 34, 34, BK);
      rect(17, 27, 34, 2, MT[2]);
      rect(17, 29, 34, 1, BK[0]);
    });
    part(() => { rect(20, 32, 18, 3, MT[2]); rect(20, 32, 18, 1, MT[4]); });
    part(() => { ell(44, 34, 3.4, 3.4, MT); line(44, 34, 46, 32, BK[0]); });
    dot(22, 33, run ? "#6cff8a" : GR[1]); dot(23, 33, run ? "#baee8a" : GR[1]);
    // 粉受け
    part(() => { rect(21, 39, 26, 19, BK[0]); });
    part(() => { rect(23, 42, 22, 15, x => (x < 26 ? "#8fb4cc" : "#4f6684")); });
    const h = 2 + t * 9;
    poly([[23, 57], [45, 57], [45, 55 - h * 0.3], [34, 56 - h], [23, 55 - h * 0.3]], (x, y) => ((x * 7 + y * 3 | 0) % 5 === 0 ? WD[3] : x > 37 ? WD[1] : WD[2]));
    if (run) {
      for (let y = 40; y < 56 - h; y++) {
        const k = (y - f * 2 + 96) % 4;
        if (k < 3) { dot(33 + ((y + f) % 2), y, WD[3]); if (k === 0) dot(35 - ((y + f) % 3), y, WD[2]); }
      }
    }
    line(24, 43, 24, 52, "#ffffff"); line(26, 43, 26, 46, "#d2f0f8");
    part(() => { rect(31, 39, 6, 2, MT[3]); });
    part(() => { rect(19, 60, 6, 2, BK[1]); rect(43, 60, 6, 2, BK[1]); });
    xf();
    if (run && f % 4 < 2) { for (const s of [-1, 1]) { line(34 + s * 20, 36, 34 + s * 22, 34, MT[2]); line(34 + s * 20, 42, 34 + s * 23, 42, MT[2]); } }
    if (f % 24 < 5) spark(20, 30, 2, "#bcc4d6");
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
return electric_coffee_mill_16bit;
},
function(){
const handy_fan_16bit = (() => {
  const S = 72, DX = 0, DY = 1, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const cx = 27, cy = 25;
    const DP = PK;
    // 持ち手
    part(() => {
      seg(27, 44, 27, 58, 4.6, x => pick(DP, x < 25 ? 0.85 : x < 29 ? 0.6 : 0.35), 5.2);
      rect(23, 56, 9, 1, DP[1]);
    });
    part(() => { rect(22, 61, 11, 2, DP[1]); });
    part(() => { ell(27, 50, 2.2, 3, DP[4]); dot(27, 50, DP[1]); });
    part(() => { rect(24, 43, 7, 3, DP[1]); });
    // 丸い枠
    part(() => ell(cx, cy, 20, 20, DP));
    part(() => ell(cx, cy, 16.5, 16.5, (x, y) => (y + x < cy + cx - 10 ? "#5b6890" : "#404a70")));
    const ang = f * Math.PI / 4;
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      // 残像
      seg(cx, cy, cx + Math.cos(a0 - 0.5) * 11, cy + Math.sin(a0 - 0.5) * 11, 1.5, "#6f86b4", 4);
    }
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      part(() => {
        seg(cx, cy, cx + Math.cos(a0) * 10, cy + Math.sin(a0) * 10, 2, (x, y, t) => pick(CY, 0.35 + t * 0.5), 5);
        seg(cx + Math.cos(a0 + 0.25) * 6, cy + Math.sin(a0 + 0.25) * 6, cx + Math.cos(a0 + 0.2) * 11, cy + Math.sin(a0 + 0.2) * 11, 0.8, "#ffffff");
      }, "#2c3554");
    }
    for (let k = 0; k < 8; k++) {
      const a1 = k * TAU / 8 + 0.2;
      line(cx + Math.cos(a1) * 6, cy + Math.sin(a1) * 6, cx + Math.cos(a1) * 17, cy + Math.sin(a1) * 17, DP[3]);
    }
    part(() => { ell(cx, cy, 5.5, 5.5, DP); ell(cx - 1.5, cy - 1.5, 1.4, 1.4, "#ffffff"); });
    // 風
    [[13, 0], [23, 9], [32, 3], [42, 13]].forEach((w, i) => {
      const o = (f * 2 + w[1]) % 16;
      const x0 = 45 + o, y0 = w[0] + (i % 2 ? 1 : 0);
      for (let k = 0; k < 9; k++) {
        const x = x0 + k, y = y0 + Math.round(Math.sin((k + o) * 0.6));
        if (x < 65) { glint(x, y, k > 5 ? "#d9f6ff" : "#6fc4ec"); glint(x, y + 1, "#3b87bc"); }
      }
    });
    if (f % 16 < 5) spark(14, 12, 2, "#ffd6dc");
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
return handy_fan_16bit;
},
function(){
const rice_polisher_16bit = (() => {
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
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40;
    // 投入口
    part(() => { poly([[19, 8], [49, 8], [45, 23], [23, 23]], x => (x < 26 ? CY[3] : x > 42 ? CY[1] : CY[2])); });
    const top = 11 + t * 8;
    const RB = ["#8a5a24", "#b9843a", "#dcac54", "#f4d084"];
    poly([[21.5, top + 1], [28, top - 1], [34, top + t * 4], [40, top - 1], [46.5, top + 1], [44, 23], [24, 23]], (x, y) => {
      const row = (((y | 0) + (run && y < top + 4 ? f >> 2 : 0)) / 2) | 0;
      const u = ((x | 0) + row * 2 + (row % 3)) % 4;
      return u === 0 ? RB[0] : (y | 0) % 2 ? RB[1] : u === 1 ? RB[3] : RB[2];
    });
    line(22, 10, 25, 21, "#ffffff"); line(23, 10, 25, 18, "#ffffff");
    part(() => { rect(17, 5, 34, 3, x => (x < 40 ? WH[3] : WH[1])); rect(28, 2, 12, 3, WH[2]); rect(29, 2, 10, 1, WH[4]); });
    // 本体
    part(() => {
      cyl(13, 23, 42, 38, WH);
      rect(13, 23, 42, 2, WH[4]);
      rect(13, 37, 42, 1, WH[0]);
    });
    part(() => { rect(18, 27, 22, 7, MT[0]); rect(19, 28, 20, 5, "#263a54"); });
    for (let i = 0; i < 5; i++) rect(21 + i * 3.5, 30, 2, 2, run && ((f >> 2) % 5) >= i ? "#7cf0ff" : "#4a6a88");
    part(() => { ell(47, 30, 3.2, 3.2, run && f % 8 < 6 ? ["#1f9a4a", "#38d060", "#6cff8a", "#d8ffd8"] : GR); });
    if (run && f % 8 < 6) { glint(51, 26, "#6cff8a"); glint(52, 25, "#6cff8a"); glint(43, 26, "#6cff8a"); }
    // 米受け引き出し
    part(() => { rect(17, 40, 34, 18, MT[1]); });
    part(() => { rect(19, 42, 30, 15, x => (x < 23 ? "#86a8c4" : "#52708e")); });
    const h = 2 + t * 10;
    poly([[19, 57], [49, 57], [49, 55 - h * 0.25], [34, 56 - h], [19, 55 - h * 0.25]], (x, y) => ((x * 5 + y * 3 | 0) % 6 === 0 ? WH[1] : x > 39 ? WH[2] : WH[4]));
    if (run) for (let y = 40; y < 56 - h; y++) if ((y - f * 2 + 96) % 3 < 2) { dot(33 + ((y + f) % 2), y, "#ffffff"); dot(35, y + 1, WH[2]); }
    line(20, 43, 20, 52, "#d2f0f8");
    part(() => { rect(28, 38, 12, 3, WH[2]); rect(29, 38, 10, 1, WH[4]); });
    part(() => { rect(16, 60, 7, 2, MT[1]); rect(45, 60, 7, 2, MT[1]); });
    if (f % 24 < 5) spark(16, 26, 2, "#a5d2ff");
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
return rice_polisher_16bit;
},
function(){
const yuzu_tea_16bit = (() => {
  const S = 70, DX = -1, DY = -3, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const YT = ["#a85a06", "#d8860c", "#f4ac18", "#ffca36", "#ffe680"];
    // 取っ手
    part(() => { ell(45, 39, 10, 11, (x, y) => (Math.pow((x - 45) / 6, 2) + Math.pow((y - 39) / 7, 2) < 1 ? null : y < 36 ? CY[3] : CY[2])); });
    part(() => {
      ell(27, 40, 21, 20, (x, y) => {
        if (y < 27) return null;
        const u = (x - 27) / 21;
        return u < -0.82 ? CY[3] : u > 0.8 ? CY[1] : CY[2];
      });
      rect(10, 26, 35, 6, CY[2]);
    });
    // お茶
    ell(27, 40, 18, 17.5, (x, y) => (y < 30 ? null : pick(YT, 0.62 - (x - 27) / 46 - (y - 44) / 60)));
    rect(11, 30, 33, 7, x => (x < 17 ? YT[3] : YT[2]));
    part(() => { ell(27.5, 29, 17, 4.5, YT[3]); ell(25, 28.5, 10, 2.2, YT[4]); }, CY[0]);
    // 柚子の皮
    for (let i = 0; i < 6; i++) {
      const a = p + i * TAU / 6;
      const inside = i % 2;
      const x = 27.5 + Math.cos(a) * (inside ? 9 : 11);
      const y = inside ? 41 + Math.sin(a) * 6 + i : 29 + Math.sin(a) * 2.6;
      const d = a * 2 + i;
      part(() => {
        seg(x - Math.cos(d) * 2.6, y - Math.sin(d) * 1.4, x + Math.cos(d) * 2.6, y + Math.sin(d) * 1.4, 1.3, "#ffe83a");
        dot(x, y - 1, "#fffbc0");
      }, "#b9690a");
    }
    line(12, 33, 12, 46, "#ffffff"); line(13, 34, 13, 44, "#ffffff"); line(14, 49, 17, 53, "#ffffff"); line(40, 35, 40, 41, CY[4]);
    part(() => { ell(27.5, 27, 19, 5, (x, y) => (Math.pow((x - 27.5) / 17, 2) + Math.pow((y - 27) / 3.6, 2) < 1 ? null : y < 27 ? CY[3] : CY[4])); });
    // 木の小匙
    part(() => {
      seg(55, 57, 63, 38, 1.6, WD[3], 1.8);
      seg(55, 57, 62, 41, 0.5, WD[4]);
    });
    part(() => { ell(53, 58, 5.5, 4, WD); ell(53, 57, 3.2, 2, WD[1]); ell(53, 57.5, 2, 1.2, GD[2]); });
    // 湯気
    for (let k = 0; k < 3; k++) {
      const rise = ((f + k * 16) % 48) / 48;
      const top = 19 - rise * 9, len = Math.round(9 * Math.sin(rise * Math.PI)) + 1;
      for (let j = 0; j < len; j++) {
        const y = top + 5 - j;
        const x = 17 + k * 10 + Math.sin(j * 0.75 - p * 3 + k * 2) * 1.8;
        if (y > 23) continue;
        glint(x, y, "#ffffff"); glint(x + 1, y, "#c3cce6"); glint(x + 2, y, "#8f9cc2"); glint(x - 1, y, "#8f9cc2");
      }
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
return yuzu_tea_16bit;
}
]);
