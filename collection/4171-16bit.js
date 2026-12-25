window.pixelBatch("4171-16bit",[
function(){
const bobsleigh_16bit = (() => {
  const S = 74, DX = 2, DY = 2, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const tilt = Math.sin(p) * 0.1;
    const bob = f % 6 < 3 ? 0 : 1;
    // 氷の筋
    for (let i = 0; i < 7; i++) {
      const x = 62 - ((f * 3 + i * 11) % 56);
      const y = 53 + (i % 4) * 2.6;
      for (let k = 0; k < 8 && x + k < 64; k++) glint(x + k, y, k < 3 ? "#e8fbff" : i % 2 ? "#7cc8ee" : "#aee2f6");
    }
    xf(tilt, 34, 45, 0, bob);
    // 刃
    part(() => {
      path([[8, 50], [13, 54], [54, 54], [62, 48]], 1.1, MT[3]);
      line(14, 53, 53, 53, "#ffffff");
      rect(19, 47, 3, 7, MT[1]); rect(45, 47, 3, 7, MT[1]);
    });
    // 乗り手
    const rider = (x, y, H, V, J) => {
      part(() => { poly([[x - 7, y + 17], [x - 5, y + 6], [x + 2, y + 5], [x + 9, y + 10], [x + 8, y + 18]], u => pick(J, u < x - 2 ? 0.8 : u < x + 4 ? 0.55 : 0.3)); });
      part(() => {
        ell(x, y, 8, 7.5, H);
        seg(x - 5, y - 4, x + 3, y - 6, 0.7, "#ffffff");
      });
      part(() => { poly([[x + 1, y - 2], [x + 8, y - 1], [x + 7, y + 3], [x + 2, y + 3]], V[1]); line(x + 3, y - 1, x + 6, y, V[3]); dot(x + 3, y, "#ffffff"); });
    };
    rider(19, 24, WH, NV, BL);
    rider(36, 23, GD, BK, WH);
    // 車体
    part(() => {
      poly([[6, 33], [13, 30], [24, 33], [42, 33], [52, 36], [59, 41], [63, 45], [58, 48], [46, 49], [10, 49], [6, 45]], (x, y) => pick(RD, y < 36 ? 0.85 : y < 40 ? 0.64 : y < 45 ? 0.45 : 0.22));
      line(12, 32, 23, 35, RD[4]); line(24, 35, 42, 35, RD[4]); line(43, 35, 58, 42, "#ffb8a8");
    });
    part(() => { poly([[8, 41], [40, 40], [60, 44], [56, 46], [38, 43], [8, 44]], WH[4]); });
    part(() => { ell(29, 36, 3, 2, GD); });
    part(() => { ell(52, 40.5, 3.6, 1.8, BL); });
    line(12, 47, 45, 47, RD[0]);
    xf();
    // 雪しぶき
    for (let i = 0; i < 14; i++) {
      const t = ((f * 2 + i * 7) % 24) / 24;
      const x = 14 - t * 11 + (i % 3) * 2, y = 51 - Math.sin(t * Math.PI * 0.8) * (8 + (i % 5) * 3) + (i % 2) * 2;
      puff(x + 1, y, t < 0.35 ? 1 : 0, "#ffffff", "#7cb4dc");
    }
    for (let i = 0; i < 4; i++) {
      const x = 60 - ((f * 4 + i * 17) % 48), y = 8 + i * 4 + (i % 2) * 2;
      for (let k = 0; k < 7; k++) glint(x + k, y, k < 4 ? "#aee2f6" : "#7cc8ee");
    }
    if (f % 16 < 5) spark(57, 51, 2, "#a5d2ff");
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
return bobsleigh_16bit;
},
function(){
const ski_goggles_16bit = (() => {
  const S = 74, DX = 4, DY = 5, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const fy = Math.round(Math.sin(p) * 1.6);
    xf(Math.sin(p) * 0.04, 34, 34, 0, fy);
    // ベルト
    for (const s of [-1, 1]) {
      part(() => {
        const pts = [[34 + s * 22, 27], [34 + s * 29, 30], [34 + s * 29, 39], [34 + s * 22, 43]];
        poly(pts, (x, y) => (y < 31 ? NV[3] : y < 33 ? RD[3] : y < 36 ? WH[3] : y < 38 ? RD[2] : NV[2]));
      });
    }
    part(() => {
      path([[10, 26], [13, 15], [22, 8], [34, 6], [46, 8], [55, 15], [58, 26]], 3.4, NV[2]);
      path([[10, 26], [13, 15], [22, 8], [34, 6], [46, 8], [55, 15], [58, 26]], 1.2, WH[3]);
      path([[13, 17], [22, 9], [34, 7], [46, 9], [55, 17]], 0.4, RD[3]);
    });
    const frame_ = [[8, 24], [13, 19], [24, 17], [44, 17], [55, 19], [60, 24], [60, 41], [55, 50], [46, 53], [39, 50], [34, 44], [29, 50], [22, 53], [13, 50], [8, 41]];
    part(() => poly(frame_, (x, y) => (y < 23 ? WH[4] : y > 46 ? WH[1] : x > 52 ? WH[2] : WH[3])));
    const lens = [[12, 26], [17, 23], [26, 21.5], [42, 21.5], [51, 23], [56, 26], [56, 40], [52, 46], [45, 49], [40, 46], [34, 39], [28, 46], [23, 49], [16, 46], [12, 40]];
    const bow = ["#7a2ad0", "#3858e4", "#16a8e8", "#20d0a0", "#8ce040", "#ffe040", "#ff9428", "#f4486c"];
    part(() => {
      poly(lens, (x, y) => {
        const i = Math.floor((x * 0.5 + y * 1.0 - 28) / 4.6);
        return bow[Math.max(0, Math.min(7, i))];
      });
      // 雪山の映り込み
      const shift = ((f * 1.0) % 48) - 24;
      poly(lens, (x, y) => {
        const u = ((x - shift * 0.4 + 96) % 24) - 12;
        const ridge = 34 + Math.abs(u) * 0.9;
        if (y > ridge && y < ridge + 7) return y < ridge + 2.4 ? "#ffffff" : u < 0 ? "#d4ecff" : "#8fb4ec";
        return null;
      });
      const gx = 34 + shift * 1.8;
      poly(lens, (x, y) => { const d = x + y * 0.8 - gx - 28; return (d > 0 && d < 4) || (d > 6 && d < 8) ? "#ffffff" : null; });
    }, NV[1]);
    line(14, 27, 20, 23, "#ffffff"); line(14, 28, 17, 26, "#ffffff");
    for (const x of [27, 34, 41]) rect(x - 2, 18, 4, 1, MT[2]);
    part(() => { ell(10.5, 33, 2.4, 6, WH[2]); ell(57.5, 33, 2.4, 6, WH[1]); });
    xf();
    for (let i = 0; i < 9; i++) {
      const x = 4 + ((i * 23) % 60) + Math.sin(p * 2 + i) * 2, y = 3 + ((f * (i % 2 ? 2 : 1) + i * 17) % 48) * 1.25;
      const c = "#5aa8e0";
      glint(x, y, "#ffffff"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
      if (i % 3 === 0) { glint(x - 1, y - 1, "#aee2f6"); glint(x + 1, y + 1, "#aee2f6"); glint(x + 1, y - 1, "#aee2f6"); glint(x - 1, y + 1, "#aee2f6"); }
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
return ski_goggles_16bit;
},
function(){
const boxing_ring_16bit = (() => {
  const S = 76, DX = 3, DY = 5, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const flex = Math.sin(p * 4) * (f < 24 ? 3 * (1 - f / 24) : 0);
    // 台
    part(() => { poly([[3, 45], [63, 45], [61, 60], [5, 60]], x => pick(BL, x < 20 ? 0.45 : x < 46 ? 0.3 : 0.2)); });
    part(() => { poly([[12, 27], [52, 27], [63, 46], [3, 46]], (x, y) => (y < 31 ? BL[2] : BL[3])); });
    rect(4, 46, 59, 2, WH[3]);
    ell(32, 36, 12, 4.6, BL[4]); ell(32, 36, 9, 3.2, BL[3]); ell(32, 36, 3, 1.4, WH[4]);
    for (let x = 12; x < 56; x += 8) { rect(x, 51, 4, 6, RD[2]); rect(x, 51, 4, 1, RD[4]); }
    const post_ = (x, y, h, C) => part(() => {
      cyl(x - 2, y - h, 5, h + 1, MT);
      rect(x - 3, y - h + 3, 7, h - 9, u => pick(C, tone((u - x + 3.5) / 7)));
      ell(x, y - h - 1, 2.8, 2.4, GD);
    });
    const ropes = (a, b, hs, bx, by) => {
      [RD[3], WH[4], BL[3]].forEach((c, i) => {
        part(() => {
          const ya = a[1] - hs[0] + i * hs[0] * 0.27, yb = b[1] - hs[1] + i * hs[1] * 0.27;
          path([[a[0], ya], [(a[0] + b[0]) / 2 + bx * flex, (ya + yb) / 2 + by * flex + 1], [b[0], yb]], 0.5, c);
        });
      });
    };
    post_(13, 29, 13, WH);
    post_(51, 29, 13, WH);
    ropes([13, 29], [51, 29], [12, 12], 0, -0.7);
    ropes([13, 29], [5, 48], [12, 15], -0.6, 0);
    ropes([51, 29], [61, 48], [12, 15], 0.6, 0);
    post_(5, 48, 17, RD);
    post_(61, 48, 17, BL);
    ropes([5, 48], [61, 48], [14, 14], 0, 1);
    // ゴング
    const ring = f < 20;
    const jig = ring && f % 4 < 2 ? 1 : 0;
    line(52, 13, 55, 5, MT[1]); line(55, 5, 61, 5, MT[1]);
    part(() => { rect(57, 4, 8, 2, MT[3]); line(61, 6, 61, 8, MT[2]); });
    part(() => {
      ell(60 + jig, 14, 6, 6, GD);
      ell(60 + jig, 14, 3, 3, GD[1]);
      ell(59 + jig, 13, 1.4, 1.4, GD[4]);
    });
    if (ring) {
      const r = 8 + (f % 6);
      for (let a = 2.3; a < 4; a += 0.12) glint(60 + Math.cos(a) * r, 14 + Math.sin(a) * r, GD[2]);
      if (f % 8 < 5) spark(57, 11, 3);
    }
    if (f >= 28 && f < 34) spark(5, 30, 2);
    if (f >= 36 && f < 42) spark(13, 15, 2);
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
return boxing_ring_16bit;
},
function(){
const shot_put_ball_16bit = (() => {
  const S = 76, DX = 2, DY = 6, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    const SD = ["#6c3c1c", "#96582a", "#bc7a3c", "#da9c58", "#f2c484"];
    // 投てき円の土
    part(() => {
      ell(34, 52, 29, 10.5, (x, y) => ((x * 7 + y * 13 | 0) % 11 === 0 ? SD[4] : (x * 3 + y * 5 | 0) % 7 === 0 ? SD[1] : y < 47 ? SD[2] : SD[3]));
    });
    ell(34, 52, 29, 10.5, (x, y) => {
      const r = Math.pow((x - 34) / 29, 2) + Math.pow((y - 52) / 10.5, 2);
      return r > 0.72 ? (y > 55 ? WH[3] : WH[2]) : null;
    });
    // 球の高さ: 持ち上がって落ちる
    let h = 0, sq = 0;
    if (f < 14) h = 0;
    else if (f < 26) h = 13 * Math.sin((f - 14) / 12 * Math.PI / 2);
    else if (f < 30) h = 13;
    else if (f < 36) h = 13 * (1 - Math.pow((f - 29) / 7, 2));
    else h = 0;
    if (f >= 36 && f < 40) sq = [3, 2, 1, 0][f - 36];
    if (f >= 36) { ell(34, 52, 19, 5.5, SD[1]); ell(34, 52, 15, 3.8, SD[0]); }
    else if (f < 14) { ell(34, 52, 19, 5.5, SD[1]); ell(34, 52, 15, 3.8, SD[0]); }
    else ell(34, 52, 17 - h * 0.45, 4.5 - h * 0.1, SD[0]);
    const cx = 34, cy = 33 - h + sq, rx = 20 + sq * 0.8, ry = 20 - sq * 0.8;
    const IR = ["#1e2132", "#31364c", "#484f68", "#676f8a", "#939bb4", "#d4daea"];
    part(() => {
      ell(cx, cy, rx, ry, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = -0.42 * nx - 0.54 * ny + 0.66 * nz - 0.05;
        if (ny > 0.55 && nz < 0.6) v += 0.14;
        if ((x * 11 + (y - cy + 40) * 7 | 0) % 23 === 0) v -= 0.14;
        const sh = -16 + ((f * 2) % 48) * 0.9;
        const d = (x - cx) + (y - cy) * 0.5 - sh;
        if (d > 0 && d < 3.4 && nz > 0.35) v += 0.22;
        return pick(IR, v);
      });
      ell(cx - 8, cy - 9, 4, 2.8, IR[5]);
      ell(cx - 9, cy - 10, 1.8, 1.2, "#ffffff");
    });
    // 砂しぶき
    if (f >= 36) {
      const t = (f - 36) / 12;
      for (let i = 0; i < 18; i++) {
        const s = i % 2 ? 1 : -1;
        const x = 34 + s * (14 + (i % 5) * 1.5 + t * (7 + (i % 4) * 3));
        const y = 52 - Math.sin(t * Math.PI) * (5 + (i % 6) * 2.6);
        if (i % 3 === 0 && t < 0.75) puff(x, y, 1, SD[4], SD[1]);
        else { glint(x, y, SD[2]); glint(x + 1, y, SD[3]); glint(x, y + 1, SD[1]); }
      }
      if (f < 41) for (const s of [-1, 1]) { line(34 + s * 25, 42, 34 + s * 29, 39, SD[1]); line(34 + s * 22, 36, 34 + s * 24, 32, SD[1]); }
    }
    if (f % 24 > 3 && f % 24 < 10) spark(cx - 9, cy - 10, f % 24 > 5 && f % 24 < 8 ? 4 : 2, "#d4daea");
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
return shot_put_ball_16bit;
},
function(){
const karakuri_clock_tower_16bit = (() => {
  const S = 76, DX = 3, DY = 6, N = 48, TAU = Math.PI * 2, OUT = "#251728";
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
    if (f >= 6 && f < 12) open = (f - 5) / 6;
    else if (f >= 12 && f < 40) open = 1;
    else if (f >= 40 && f < 46) open = 1 - (f - 39) / 7;
    const BR = ["#5c2418", "#8a3a24", "#b45434", "#d4724a", "#ee9c70"];
    // 柱と土台
    part(() => { cyl(28, 52, 13, 9, BR); });
    part(() => { rect(21, 59, 27, 3, x => (x < 34 ? MT[3] : MT[2])); rect(21, 59, 27, 1, MT[4]); });
    // 本体
    part(() => {
      rect(16, 17, 37, 36, (x, y) => {
        const row = ((y | 0) / 4) | 0;
        if ((y | 0) % 4 === 0 || ((x | 0) + row * 3) % 8 === 0) return BR[1];
        return x < 22 ? BR[3] : x > 46 ? BR[1] : BR[2];
      });
    });
    part(() => { rect(14, 52, 41, 3, x => (x < 34 ? GD[3] : GD[2])); });
    // 扉の中
    part(() => { rect(20, 36, 29, 15, "#2a1630"); rect(20, 36, 29, 3, "#4a2a4c"); });
    // 人形の楽隊
    const dolls = [[25, RD, 0], [34, BL, 1], [43, GR, 2]];
    for (const q of dolls) {
      const turn = Math.cos(p * 4 + q[2] * 2);
      const y = 41 + (Math.sin(p * 6 + q[2] * 2) > 0 || open === 0 ? 0 : 1);
      const x = q[0];
      part(() => {
        poly([[x - 2, y + 2], [x + 3, y + 2], [x + 4, y + 7], [x - 3, y + 7]], u => (u < x ? q[1][3] : q[1][2]));
        ell(x, y, 3, 3, SK[3]);
        rect(x - 3, y - 4, 7, 2, q[1][2]); rect(x - 1, y - 5, 3, 1, GD[3]);
      });
      const look = Math.round(turn);
      dot(x - 1 + look, y, OUT); dot(x + 1 + look, y, OUT);
      if (q[2] === 0) { ell(x + look * 2, y + 5, 2, 2, GD[2]); dot(x + look * 2, y + 5, WH[4]); }
      else if (q[2] === 1) { line(x - 3, y + 4, x + 3 + look, y + 3, GD[3]); ell(x + 3 + look, y + 3, 1.2, 1.6, GD[2]); }
      else { rect(x - 2, y + 4, 5, 3, WH[3]); line(x - 2, y + 4, x + 2, y + 4, RD[2]); line(x - 2, y + 6, x + 2, y + 6, RD[2]); line(x + look * 3, y + 2, x + look, y + 4, WD[4]); }
    }
    // 扉
    const dw = Math.round(14 * (1 - open));
    for (const s of [-1, 1]) {
      const w = Math.max(3, dw);
      const x = s < 0 ? 20 - (open > 0.5 ? 2 : 0) : 49 - w + (open > 0.5 ? 2 : 0);
      part(() => {
        rect(x, 36, w, 15, u => (u - x < 1 ? WD[4] : s < 0 ? WD[3] : WD[2]));
        if (w > 6) { rect(x + 2, 38, w - 4, 4, WD[1]); rect(x + 2, 44, w - 4, 5, WD[1]); }
        dot(s < 0 ? x + w - 2 : x + 1, 43, GD[3]);
      });
    }
    part(() => { rect(18, 34, 33, 2, GD[2]); rect(18, 34, 33, 1, GD[4]); });
    // 屋根
    part(() => {
      poly([[34, 3], [59, 19], [9, 19]], (x, y) => {
        const tile = ((x | 0) + (((y | 0) / 3) | 0) * 2) % 5 === 0 || (y | 0) % 3 === 0;
        return x < 34 ? (tile ? NV[2] : BL[2]) : tile ? NV[1] : NV[2];
      });
      line(34, 3, 10, 19, BL[4]);
    });
    part(() => { rect(10, 18, 49, 2, GD[2]); });
    // 時計
    part(() => { ell(34, 22, 11, 11, GD); });
    part(() => { ell(34, 22, 8.5, 8.5, WH[4]); });
    for (let k = 0; k < 12; k++) dot(34 + Math.sin(k * TAU / 12) * 7, 22 - Math.cos(k * TAU / 12) * 7, k % 3 ? MT[2] : OUT);
    line(34, 22, 34 + Math.sin(p) * 6.4, 22 - Math.cos(p) * 6.4, OUT);
    line(34, 22, 38, 19, RD[2]); line(34, 23, 38, 20, RD[2]);
    rect(33, 21, 3, 3, GD[1]);
    // 鐘
    for (const s of [-1, 1]) {
      const x = 34 + s * 24;
      const a = Math.sin(p * 6) * 0.45 * open * s;
      line(34 + s * 17, 25, x, 25, BK[2]); line(34 + s * 17, 26, x, 26, BK[2]);
      xf(a, x, 26);
      part(() => {
        ell(x, 32, 4, 5, (u, v) => (v > 32 ? null : pick(GD, u < x - 1 ? 0.8 : u < x + 2 ? 0.55 : 0.25)));
        rect(x - 5, 32, 11, 2, GD[3]);
        ell(x, 35, 1.4, 1.4, GD[1]);
        rect(x, 26, 1, 2, MT[2]);
      });
      xf();
      if (open === 1 && f % 8 < 4) { glint(x + s * 6, 33, GD[2]); glint(x + s * 7, 32, GD[2]); glint(x + s * 5, 39, GD[2]); glint(x + s * 6, 40, GD[2]); }
    }
    part(() => { ell(34, 3, 2, 2, GD); });
    if (open === 1) {
      for (let i = 0; i < 2; i++) {
        const t = ((f * 2 + i * 24) % 48) / 48;
        const x = i ? 58 + Math.sin(t * 6) * 2 : 8 + Math.sin(t * 6) * 2, y = 56 - t * 12;
        const c = i ? PU[2] : PK[1];
        glint(x, y, c); glint(x + 1, y, c); glint(x, y + 1, c); glint(x + 1, y + 1, c);
        for (let k = 1; k < 5; k++) glint(x + 2, y + 1 - k, c);
        glint(x + 3, y - 3, c);
      }
    }
    if (f < 6) spark(28, 17, 2);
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
return karakuri_clock_tower_16bit;
},
function(){
const revolving_door_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function cyl(x0, w, r) {
    return (x) => tone(r, 1 - Math.abs((x - x0) / (w - 1) - 0.32) * 1.45);
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const gold = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const a = f / N * Math.PI;
    part(() => ell(34, 55, 26, 6, ["#5b5470", "#837d99", "#b4afc4", "#dcd8e6"]));
    part(() => {
      rect(12, 20, 45, 33, (x, y) => y < 24 ? "#1d3452" : (x + y) % 23 < 3 ? "#37648a" : "#2a4c70");
      ell(34, 52, 22, 5, "#4a3f62");
      ell(34, 53, 17, 3, "#8c3a4a");
    });
    const doors = [0, 1, 2, 3].map(i => a + i * Math.PI / 2 + 0.3);
    doors.sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const d of doors) {
      const ox = Math.round(34 + 20 * Math.cos(d)), dz = Math.round(4 * Math.sin(d));
      const x0 = Math.min(34, ox), x1 = Math.max(34, ox);
      if (x1 - x0 < 2) continue;
      const front = Math.sin(d) > 0;
      part(() => {
        poly([[34, 21], [ox, 21 + dz], [ox, 52 + dz], [34, 52]], (x, y) => {
          const s = (x - 34) / (ox - 34 || 1);
          const top = 21 + dz * s, bot = 52 + dz * s;
          if (y < top + 2 || y > bot - 2 || x <= x0 + 1 || x >= x1 - 1) return front ? "#ffcb3d" : "#a8741c";
          const shine = (x + y + 96 - f * 2) % 24;
          if (shine < 2) return "#ffffff";
          if (shine < 5) return front ? "#d6f6ff" : "#8fd0e8";
          return front ? (y < 36 ? "#8fd0e8" : "#6fb6d8") : "#4f88b4";
        });
        if (front) rect(Math.round(34 + (ox - 34) * 0.7), 36 + Math.round(dz * 0.7), 2, 7, "#fff09a");
      });
    }
    part(() => rect(33, 20, 3, 34, cyl(33, 3, gold)));
    part(() => {
      rect(9, 19, 4, 37, cyl(9, 4, gold));
      rect(56, 19, 4, 37, cyl(56, 4, gold));
    });
    part(() => {
      ell(34, 15, 25, 11, gold);
      rect(9, 15, 51, 7, cyl(9, 51, gold));
    });
    part(() => rect(8, 20, 53, 3, (x, y) => y === 20 ? "#fff09a" : y === 21 ? "#ffcb3d" : "#cf8d1e"));
    part(() => ell(34, 6, 3, 2, gold));
    for (let i = 0; i < 7; i++) {
      const x = 13 + i * 7;
      px(x, 17, (i + Math.floor(f / 4)) % 3 ? "#fff09a" : "#ffffff");
      px(x + 1, 17, "#8a5412");
    }
    spark(16 + (f * 2) % 37, 10 + Math.round(((f * 2) % 37) / 12), f % 16 < 8 ? 2 : 1, "#fff6c8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return revolving_door_16bit;
},
function(){
const playground_spring_rider_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.35 * nx - 0.45 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const yel = ["#b4650f", "#e8981a", "#ffc62e", "#ffe866"];
    const a = 0.14 * Math.sin(t * 2);
    const R = (x, y) => [34 + (x - 34) * Math.cos(a) - (y - 58) * Math.sin(a), 58 + (x - 34) * Math.sin(a) + (y - 58) * Math.cos(a)];
    part(() => ell(34, 60, 18, 4, ["#4c4a62", "#6e6c86", "#9b99b2", "#c8c6da"]));
    part(() => {
      for (let i = 0; i < 4; i++) {
        const y = 56 - i * 4, k = (y - 58) / -18, j = (y - 62) / -18;
        const c0 = 34 + Math.sin(a) * 18 * k * k, c1 = 34 + Math.sin(a) * 18 * j * j;
        seg(c0 - 7, y + 2, c0 + 7, y, 3, (x, yy, s) => s < 0.2 ? "#8a8fa8" : s < 0.55 ? "#f4f7ff" : "#b9bfd4");
        if (i < 3) seg(c0 + 7, y, c1 - 7, y - 2, 2, "#6d718c");
      }
    });
    const E = (x, y, rx, ry, c) => { const p = R(x, y); ell(p[0], p[1], rx, ry, c); };
    const L = (x0, y0, x1, y1, w, c) => { const p = R(x0, y0), q = R(x1, y1); seg(p[0], p[1], q[0], q[1], w, c); };
    part(() => L(18, 33, 12, 27, 6, "#e8981a"));
    part(() => L(34, 42, 34, 45, 10, "#6d718c"));
    part(() => {
      E(29, 36, 16, 9, yel);
      L(36, 34, 44, 26, 11, "#ffc62e");
    });
    part(() => E(35, 13, 3, 6, "#c46a14"));
    part(() => {
      E(42, 22, 12, 11, yel);
      E(51, 26, 7, 5, ["#d9a35a", "#ffdf9a", "#fff0c8"]);
    });
    part(() => E(38, 14, 4, 6, ["#8a3f14", "#c46a14", "#e8861e"]));
    part(() => E(56, 23, 2, 2, "#5a2a22"));
    const eye = R(45, 19);
    if (f % 24 === 11) seg(eye[0] - 2, eye[1], eye[0] + 1, eye[1], 1, K);
    else { rect(eye[0] - 1, eye[1] - 2, 3, 5, K); px(eye[0] - 1, eye[1] - 1, "#ffffff"); }
    E(44, 27, 2.5, 1.6, "#ff7a5a");
    L(50, 29, 54, 29, 1, "#8a3f14");
    part(() => E(27, 30, 9, 4, ["#8c1830", "#c22a38", "#ee4a44", "#ff8a70"]));
    part(() => L(35, 30, 35, 17, 2, "#dfe4f4"));
    part(() => { E(35, 17, 3, 3, ["#8c1830", "#d02c3a", "#ff6a58"]); });
    part(() => L(33, 46, 43, 46, 3, "#dfe4f4"));
    part(() => { E(33, 46, 2, 2, "#2f6fd0"); E(44, 46, 2, 2, "#2f6fd0"); });
    if (Math.abs(a) > 0.11) {
      const s = a > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) seg(34 + s * 25, 40 + k * 6, 34 + s * 28, 38 + k * 6, 1, "#8fa4d8");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return playground_spring_rider_16bit;
},
function(){
const daruma_tumbler_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function turn(cx, cy, a, reach, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    area(cx - reach, cy - reach, cx + reach, cy + reach, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * co + dy * si, dy * co - dx * si);
    });
  }
  function spark(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, core || "#ffffff");
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const a = f < 10 ? 0.62 * Math.sin(f / 10 * Math.PI / 2) : 0.62 * Math.exp(-(f - 10) / 15) * Math.cos((f - 10) * 0.33) * Math.min(1, (47 - f) / 6);
    const cx = 34 + Math.round(a * 8), cy = 43;
    const lit = (x, y, rx, ry) => -0.35 * x / rx - 0.45 * y / ry + 0.68 * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2));
    for (let x = 14; x <= 54; x++) if ((x + 1) % 3) px(x, 63, "#7d7896");
    part(() => turn(cx, cy, a, 38, (x, y) => {
      if ((x / 19) ** 2 + (y / 18) ** 2 > 1) return null;
      if (y < -3) return tone(["#8c1220", "#b81a2c", "#e0303a", "#ff6a58"], lit(x, y, 19, 18));
      if (y < 0) return tone(["#a8700f", "#e8a825", "#ffd84a", "#fff09a"], lit(x, y, 19, 18) + 0.15);
      return tone(["#b7a2b4", "#dccbd2", "#fbefe6", "#ffffff"], lit(x, y, 19, 18) + 0.1);
    }));
    part(() => turn(cx, cy, a, 38, (x, y) => {
      const hy = y + 20;
      if ((x / 15) ** 2 + (hy / 14) ** 2 > 1) return null;
      return tone(["#8c1220", "#b81a2c", "#e0303a", "#ff6a58"], lit(x, hy, 15, 14));
    }));
    part(() => turn(cx, cy, a, 38, (x, y) => {
      const hy = y + 18, d = (x / 11) ** 2 + (hy / 9) ** 2;
      if (d > 1) return null;
      return d > 0.82 ? "#ecc9b4" : "#fff0de";
    }), "#8a5412");
    turn(cx, cy, a, 38, (x, y) => {
      const ax = Math.abs(x), hy = y + 18;
      if (Math.hypot((ax - 5) * 1, hy + 2 - Math.abs(ax - 5) * 0) < 3 && hy <= -1 && hy >= -3 && Math.abs(ax - 5) < 3) {
        return hy === -3 && Math.abs(ax - 5) > 1.2 ? null : (hy > -2 && Math.abs(ax - 5) < 1.2 ? "#fff0de" : K);
      }
      if (((ax - 7.2) / 2.4) ** 2 + ((hy - 2.5) / 1.7) ** 2 < 1) return "#ff8f86";
      if (Math.abs(hy - 4.5 + x * x / 7) < 1.1 && ax < 4.2) return "#8c1220";
      if (Math.abs(hy + 6 - (ax - 5) * (ax - 5) / 8) < 0.7 && ax > 1.5 && ax < 8.5) return K;
      return null;
    });
    turn(cx, cy, a, 38, (x, y) => {
      if (((x) / 7) ** 2 + ((y - 8) / 6.5) ** 2 < 1) {
        const d = Math.hypot(x, y - 8);
        return d < 2.2 ? "#ff6a58" : d < 4.2 ? "#ffd84a" : d < 6 ? "#e0303a" : null;
      }
      if (((x + 9) / 2) ** 2 + ((y + 26) / 3.5) ** 2 < 1) return "#ffb0a0";
      if (((x + 13) / 1.6) ** 2 + ((y - 5) / 4) ** 2 < 1) return "#ffffff";
      return null;
    });
    if (f >= 7 && f < 16) {
      seg(cx + 22, 12, cx + 25, 16, 1, "#8fa4d8");
      seg(cx + 19, 8, cx + 21, 10, 1, "#8fa4d8");
    }
    if (f > 36 || f < 3) spark(55, 20, f % 4 < 2 ? 2 : 3, "#ffd84a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daruma_tumbler_16bit;
},
function(){
const pikopiko_hammer_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, d = 0, e = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    area(a, b, d, e, (x, y) => {
      let inside = false;
      const sx = x + 0.013, sy = y + 0.017;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function turn(cx, cy, a, reach, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    area(cx - reach, cy - reach, cx + reach, cy + reach, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * co + dy * si, dy * co - dx * si);
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    const ease = x => x * x * (3 - 2 * x);
    let s = 0;
    if (f >= 16 && f < 23) s = ((f - 16) / 7) ** 2;
    else if (f >= 23 && f < 32) s = 1;
    else if (f >= 32 && f < 44) s = 1 - ease((f - 32) / 12);
    const a = -0.16 - s * 0.62 - (f < 16 ? 0.1 * Math.sin(f / 16 * Math.PI) : 0);
    const sq = f >= 23 && f < 32 ? Math.max(0, 1 - (f - 23) / 7) : 0;
    const vx = 45, vy = 55, hl = 17 - sq * 5, hw = 11 + sq * 2;
    part(() => turn(vx, vy, a, 52, (x, y) => {
      if (Math.abs(x) > 3.6 || y > 4 || y < -26) return null;
      if (y > -10 && (Math.round(y) + 100) % 4 === 0) return "#c47a10";
      return x < -1.5 ? "#fff09a" : x < 1.5 ? "#ffcb3d" : "#e0941a";
    }));
    part(() => turn(vx, vy, a, 52, (x, y) => ((x / 5) ** 2 + ((y - 5) / 3) ** 2 <= 1 ? (x < 0 ? "#ffcb3d" : "#cf8d1e") : null)));
    part(() => turn(vx, vy, a, 56, (x, y) => {
      const hy = y + 33, ax = Math.abs(x);
      if (ax > hl - 4) return null;
      const step = (ax / (hl - 4)) * 9;
      const rib = Math.floor(step) % 2;
      if (Math.abs(hy) > hw - 1 - rib * 2) return null;
      const v = hy / hw;
      if (rib) return v < -0.4 ? "#d8303a" : v < 0.3 ? "#a81830" : "#74102a";
      return v < -0.55 ? "#ff9a80" : v < -0.1 ? "#ff564a" : v < 0.45 ? "#e42c38" : "#ad1a30";
    }));
    for (const side of [-1, 1]) {
      part(() => turn(vx, vy, a, 56, (x, y) => {
        const hy = y + 33, dx = x * side - (hl - 2);
        if ((dx / 4) ** 2 + (hy / (hw + 1)) ** 2 > 1) return null;
        return hy < -5 ? "#ff8a70" : hy < 2 ? "#f23c40" : hy < 7 ? "#c92034" : "#8c1430";
      }));
    }
    part(() => turn(vx, vy, a, 52, (x, y) => (Math.abs(x) <= 4 && Math.abs(y + 33) <= hw ? (y + 33 < -4 ? "#fff09a" : y + 33 < 5 ? "#ffcb3d" : "#cf8d1e") : null)));
    if (f >= 23 && f < 34) {
      const k = f - 23;
      const star = (x, y, r) => part(() => poly([[x, y - r], [x + r * 0.35, y - r * 0.3], [x + r, y - r * 0.2], [x + r * 0.45, y + r * 0.25], [x + r * 0.65, y + r], [x, y + r * 0.55], [x - r * 0.65, y + r], [x - r * 0.45, y + r * 0.25], [x - r, y - r * 0.2], [x - r * 0.35, y - r * 0.3]], "#ffe24a"));
      star(14 - Math.min(4, k * 0.6), 20 - Math.min(8, k), 5.5);
      star(36 + Math.min(5, k * 0.5), 58 + Math.min(1, k), 4.5);
      star(10, 56 - k * 0.3, 4);
      for (const q of [[13, 29, 7, 27], [15, 46, 10, 51], [24, 16, 22, 10], [34, 17, 37, 11]]) seg(q[0], q[1], q[2], q[3], 1.4, "#4a78d8");
    } else if (f >= 18 && f < 23) {
      for (let k = 0; k < 3; k++) seg(44 + k * 5, 8 + k * 6, 50 + k * 4, 14 + k * 6, 1, "#8fa4d8");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pikopiko_hammer_16bit;
},
function(){
const pin_art_toy_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    const r = Math.max(0.6, w / 2), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function rr(x, y, w, h, r, c) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + r * 0.6) return null;
      return typeof c === "function" ? c(i, j) : c;
    });
  }
  function part(fn, line) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = line || K;
      }
    }
  }

  function scene(f, t) {
    part(() => { rect(9, 60, 9, 4, "#4f93bd"); rect(50, 60, 9, 4, "#4f93bd"); });
    part(() => rr(6, 6, 56, 55, 5, (x, y) => (x + y) % 40 < 4 ? "#eafcff" : x < 9 || y < 9 ? "#bfeaf6" : x > 58 || y > 57 ? "#4f93bd" : "#8fd0e8"));
    part(() => rect(11, 11, 46, 45, (x, y) => ((x - 11) % 3 === 2 || (y - 11) % 3 === 2 ? "#282a44" : "#3a3d5c")));
    const shape = [
      "...............",
      "......##.......",
      "...##.##.##....",
      "...##.##.##....",
      "...##.##.##.##.",
      "...##.##.##.##.",
      "...##.##.##.##.",
      "...###########.",
      "##.###########.",
      "###.##########.",
      ".#############.",
      "..###########..",
      "....########...",
      "....########..."
    ];
    const amp = 0.62 + 0.38 * Math.cos(t);
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 15; i++) {
        const x = 12 + i * 3, y = 13 + j * 3;
        const m = shape[j][i] === "#";
        const hand = m && amp > 0.3 - 0.01 * j;
        const ripple = 0.5 + 0.5 * Math.sin(Math.hypot(x - 34, y - 38) * 0.34 - t * 3);
        const h = hand ? 0.8 + amp * 1.6 + ripple * 0.8 : ripple * 1.2;
        const lift = Math.round(h);
        const ramp = hand ? (h > 2.6 ? ["#ffffff", "#ffffff", "#c2cae4"] : ["#ffffff", "#dce4fa", "#98a0c4"]) : h > 0.7 ? ["#8a90ae", "#676c8e", "#484c6c"] : ["#676c8e", "#50547a", "#363a58"];
        if (lift > 0) rect(x, y - lift + 2, 2, lift, "#1c1c30");
        px(x, y - lift, ramp[0]); px(x + 1, y - lift, ramp[1]); px(x, y - lift + 1, ramp[1]); px(x + 1, y - lift + 1, ramp[2]);
      }
    }
    for (const q of [[8, 8], [57, 8], [8, 56], [57, 56]]) {
      part(() => rect(q[0], q[1], 3, 3, "#c2cae4"));
      px(q[0], q[1], "#ffffff"); px(q[0] + 2, q[1] + 2, "#5c6288"); px(q[0] + 1, q[1] + 1, "#5c6288");
    }
    seg(14 + f % 12, 10, 24 + f % 12, 10, 1, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    g = main;
    scene(f, f / N * TAU);
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        continue;
      }
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pin_art_toy_16bit;
}
]);
