window.pixelBatch("2251-8bit",[
function(){
const auraflare_8bit = (() => {
  // 闘気オーラ　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 8bit 厳選パレット（真紅〜橙〜黄金〜白金）
  const P = [
    "", "#8c1522", "#cc2424", "#f05a1a", "#f8981e", "#ffd43b", "#fff5a8", "#ffffff"
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function tongue(bx, by, h, bw, sway, ph, bias) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = Math.round(by - j);
      if (y < 2 || y > 20) continue;
      const cx = bx + Math.sin(v * 4.5 - ph * 2) * sway * v;
      const hw = bw * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.28) continue;
      const x0 = Math.max(2, Math.round(cx - hw));
      const x1 = Math.min(20, Math.round(cx + hw));
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - cx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.65) + bias;
        let c = 1;
        if (heat > 0.82) c = 7;
        else if (heat > 0.66) c = 6;
        else if (heat > 0.50) c = 5;
        else if (heat > 0.36) c = 4;
        else if (heat > 0.22) c = 3;
        else if (heat > 0.10) c = 2;
        px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // ベース波動の帯
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7.2, dy / 2.4);
        if (d > 1) continue;
        const c = d < 0.35 ? 6 : d < 0.62 ? 5 : d < 0.82 ? 3 : 2;
        px(11 + dx, 19 + dy, c);
      }
    }

    // 外側の真紅の炎舌（左右に揺れる）
    tongue(6, 18, 10 + Math.sin(ph * 2 + 0.8) * 2, 2.5, -1.8, ph + 0.5, -0.04);
    tongue(16, 18, 10 + Math.cos(ph * 2 + 0.3) * 2, 2.5, 1.8, ph + 1.4, -0.04);
    tongue(4, 17, 6 + Math.sin(ph * 3 + 1.2) * 1.5, 1.4, -1.2, ph + 2.0, -0.08);
    tongue(18, 17, 6 + Math.cos(ph * 3 + 0.9) * 1.5, 1.4, 1.2, ph + 2.8, -0.08);

    // 中央〜左右の黄金・橙の炎
    tongue(8.5, 19, 13 + Math.sin(ph * 2 + 1.5) * 2, 3.0, -1.3, ph + 0.9, 0.08);
    tongue(13.5, 19, 13 + Math.cos(ph * 2 + 1.0) * 2, 3.0, 1.3, ph + 1.9, 0.08);
    tongue(11, 20, 17 + Math.sin(ph * 2) * 1.5, 3.8, 1.1, ph, 0.22);

    // 舞い上がる小さな黄金の火の粉
    const sparks = [
      [5, 0.08, 12, -1.2],
      [9, 0.34, 14, 1.0],
      [14, 0.56, 13, 1.2],
      [17, 0.18, 11, -1.0],
      [11, 0.82, 15, 0.9]
    ];
    for (const [ox, off, h, sw] of sparks) {
      const u = ((t / N) * 2 + off) % 1;
      const sy = Math.round(16 - u * h);
      const sx = Math.round(ox + Math.sin(u * TAU + off * 8) * sw);
      if (sy >= 2 && sy <= 19) px(sx, sy, u < 0.5 ? 6 : 5);
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return auraflare_8bit;
},
function(){
const manacharge_8bit = (() => {
  // 魔力充填　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#2a1760", v: "#5332b0", p: "#8654e8",
    b: "#2e70e8", c: "#4cb4ff", i: "#a8ecff", w: "#ffffff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function ribbon(ph, off, front) {
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const y = 18.8 - u * 9.5;
      const rx = 6.5 * Math.pow(1 - u, 0.7) + 0.9;
      const ang = off + u * Math.PI * 3.0 - ph * 2;
      const z = Math.sin(ang);
      if (front ? z < 0 : z >= 0) continue;
      const x = 11 + Math.cos(ang) * rx;
      const yy = y + z * 1.4;
      dot(x, yy, front ? (u > 0.55 ? "c" : "p") : "k");
      if (front && u > 0.25 && u < 0.85) dot(x, yy - 1, u > 0.65 ? "i" : "b");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const wave = 0.5 + 0.5 * Math.cos(ph - 0.25);
    const flash = Math.pow(Math.max(0, Math.sin(ph * 0.5 + 0.55)), 10);
    const coreR = 2.8 + wave * 1.0 + flash * 0.7;
    const cy = 9;

    ribbon(ph, 0, false);
    ribbon(ph, Math.PI, false);

    // 中央の青い光核
    const ri = Math.ceil(coreR);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const n = d / coreR;
        let k = "b";
        if (flash > 0.45) k = n < 0.72 ? "w" : "c";
        else if (n < 0.36 + wave * 0.08) k = "w";
        else if (n < 0.62) k = "i";
        else if (n < 0.82) k = "c";
        else if (dy > 1) k = "v";
        dot(11 + dx, cy + dy, k);
      }
    }

    // 十字の光筋
    const sp = Math.round(1 + wave * 1.2 + flash * 1.4);
    for (let k = 1; k <= sp; k++) {
      const col = k === sp ? "b" : (k === 1 ? "i" : "c");
      const r = Math.floor(coreR) + k;
      dot(11 + r, cy, col); dot(11 - r, cy, col);
      dot(11, cy - r, col); dot(11, cy + r, col);
    }

    ribbon(ph, 0, true);
    ribbon(ph, Math.PI, true);

    // 螺旋状に集まる菱形の魔力粒
    for (let i = 0; i < 6; i++) {
      const u = (t / N + i / 6) % 1;
      const y = 18.5 - u * 10.5;
      const r = 6.2 * Math.pow(1 - u, 0.65) + 1.4;
      const ang = i * 2.1 + u * TAU * 1.4 - ph;
      const mx = Math.round(11 + Math.cos(ang) * r);
      const my = Math.round(y + Math.sin(ang) * 1.2);
      const cM = i % 2 === 0 ? "b" : "v";
      dot(mx, my, u > 0.5 ? "i" : "c");
      if (u < 0.78) {
        dot(mx, my + 1, cM);
        dot(mx + 1, my, cM);
      }
    }
    return canvas;
  };
})();
return manacharge_8bit;
},
function(){
const buffup_8bit = (() => {
  // 強化の光輪　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#9a5610", o: "#d88e16", g: "#f8c82c", l: "#fff078", w: "#ffffe6" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function ringHalf(cy, rx, ry, front, bright) {
    const steps = 44;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      dot(11 + Math.cos(a) * rx, cy + s * ry, front ? (bright ? "l" : "g") : "o");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      rings.push({
        y: 18.0 - u * 13.5,
        rx: 6.2 + Math.sin(u * Math.PI) * 1.6,
        ry: 1.7 + u * 0.3,
        bright: u > 0.25 && u < 0.78
      });
    }

    // 奥の細い半輪
    for (const r of rings) ringHalf(r.y, r.rx, r.ry, false, r.bright);

    // 縦の明るい光筋
    const streaks = [[7, 0.12, 8], [9, 0.48, 11], [11, 0.25, 14], [13, 0.72, 10], [15, 0.35, 8]];
    for (const [x, off, len] of streaks) {
      const u = (t / N + off) % 1;
      const yBot = Math.round(19 - u * 3.5);
      const l = Math.round(len * (0.75 + 0.25 * Math.sin(u * Math.PI)));
      for (let j = 0; j < l; j++) {
        const y = yBot - j;
        if (y < 2 || y > 20) continue;
        const v = j / Math.max(1, l);
        dot(x, y, v > 0.3 && v < 0.7 ? "w" : (v > 0.12 && v < 0.88 ? "g" : "d"));
      }
    }

    // 手前の細い半輪
    for (const r of rings) ringHalf(r.y, r.rx, r.ry, true, r.bright);

    // 上向きに弾ける光粒
    const motes = [[4, 0.06], [8, 0.54], [14, 0.28], [18, 0.76]];
    for (const [mx, off] of motes) {
      const u = (t / N + off) % 1;
      const my = Math.round(18 - u * 14);
      if (my >= 2 && my <= 20) {
        dot(mx, my, u < 0.7 ? "g" : "o");
        if (u > 0.15 && u < 0.65 && my + 1 <= 20) dot(mx, my + 1, "d");
      }
    }
    return canvas;
  };
})();
return buffup_8bit;
},
function(){
const debuffdown_8bit = (() => {
  // 弱体の暗雲　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#221234", p: "#4a2a70", m: "#744e98", l: "#9c76bc", h: "#c4a6d4" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function ringHalf(cy, rx, ry, front) {
    const steps = 44;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      dot(11 + Math.cos(a) * rx, cy + s * ry, front ? "m" : "p");
      if (front && s > 0.55) dot(11 + Math.cos(a) * rx, cy + s * ry + 0.6, "d");
    }
  }

  function wisp(cx, cy, rx, ry) {
    const mx = Math.ceil(rx), my = Math.ceil(ry);
    for (let dy = -my; dy <= my; dy++) {
      for (let dx = -mx; dx <= mx; dx++) {
        if (Math.hypot(dx / rx, dy / ry) > 1) continue;
        dot(cx + dx, cy + dy, dy > 0 ? "d" : "p");
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      rings.push({
        y: 4 + u * 14,
        rx: 7.4 - u * 2.4,
        ry: 1.8 - u * 0.35
      });
    }

    for (const r of rings) ringHalf(r.y, r.rx, r.ry, false);

    // 漂う暗い霧片（リングの隙間から見えるよう小さく配置）
    wisp(7.5 + Math.sin(ph + 0.2) * 0.8, 9.5 + Math.cos(ph) * 0.6, 2.3, 1.2);
    wisp(14.5 + Math.sin(ph + 1.8) * 0.8, 12 + Math.cos(ph + 1.8) * 0.6, 2.3, 1.2);
    wisp(11 + Math.sin(ph + 3.1) * 0.8, 15.5 + Math.cos(ph + 3.1) * 0.5, 2.5, 1.2);

    // 上から沈み込む重い粒
    const motes = [[6, 0.06], [10, 0.42], [14, 0.16], [17, 0.68], [11, 0.84]];
    for (const [ox, off] of motes) {
      const u = (t / N + off) % 1;
      const my = Math.round(3 + u * 15.5);
      const mx = Math.round(ox + Math.sin(u * TAU + off * 5) * 0.5);
      dot(mx, my, "h");
      if (my + 1 <= 19) dot(mx, my + 1, "m");
    }

    for (const r of rings) ringHalf(r.y, r.rx, r.ry, true);
    return canvas;
  };
})();
return debuffdown_8bit;
},
function(){
const reviveglow_8bit = (() => {
  // 蘇生の光　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 明るい背景でも光柱と羽根が埋もれないよう、外縁に温かな金茶を配する
  const P = { b: "#8a6024", e: "#d4a43c", g: "#f2ce6e", c: "#fff0b2", w: "#ffffff", s: "#98aecf" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function halo(cy, rx, front) {
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      const x = Math.round(11 + Math.cos(a) * rx);
      const y = Math.round(cy + s * 1.9);
      dot(x, y, front ? "g" : "e");
      if (front && Math.abs(s) > 0.45) dot(x, y + 1, "b");
      if (!front && Math.abs(s) > 0.45) dot(x, y - 1, "b");
    }
  }

  function feather(cx, cy, flip) {
    dot(cx, cy - 1, "w");
    dot(cx + flip, cy - 1, "c");
    dot(cx, cy, "w");
    dot(cx - flip, cy, "s");
    dot(cx, cy + 1, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    const r1u = (t / N) % 1;
    const r2u = (t / N + 0.5) % 1;
    const r1y = 18.5 - r1u * 13;
    const r2y = 18.5 - r2u * 13;
    const r1x = 6.2 + r1u * 1.8;
    const r2x = 6.2 + r2u * 1.8;

    // 後ろ側の光輪
    halo(r1y, r1x, false);
    halo(r2y, r2x, false);

    // 柔らかな純白・淡金の光柱
    for (let y = 2; y <= 19; y++) {
      const u = (19 - y) / 17;
      const flare = Math.pow(1 - u, 1.8) * 2.1 + Math.pow(u, 3) * 0.9;
      const hw = Math.round(3.2 + flare + Math.sin(ph + u * 2.4) * 0.35);
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        const d = Math.abs(x - 11);
        let k = "e";
        if (y === 2 || y === 19 || d === hw) k = "e";
        else if (d <= 1 + (pulse > 0.6 && u < 0.7 ? 1 : 0)) k = "w";
        else if (d === hw - 1) k = "g";
        else k = "c";
        dot(x, y, k);
      }
    }

    // 舞い上がる光の帯
    for (let i = 0; i < 2; i++) {
      const bu = (t / N + i * 0.5) % 1;
      const by = Math.round(17 - bu * 13);
      for (let dx = -2; dx <= 2; dx++) dot(11 + dx, by, "w");
    }

    // 白い小さな羽根粒
    const fs = [[8, 0.08, 1], [14, 0.42, -1], [11, 0.74, 1]];
    for (const [ox, off, fl] of fs) {
      const u = (t / N + off) % 1;
      const fy = Math.round(18 - u * 13);
      const fx = Math.round(ox + Math.sin(u * TAU * 2) * 1.2);
      feather(fx, fy, fl);
    }

    // 手前の光輪
    halo(r1y, r1x, true);
    halo(r2y, r2x, true);
    return canvas;
  };
})();
return reviveglow_8bit;
},
function(){
const smokebomb_8bit = (() => {
  // 煙幕の爆発　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 明るい背景で白煙が溶けないよう、濃い青灰の陰を効かせる
  const P = ["", "#383e54", "#646c86", "#a2aac2", "#dde2f0", "#ffffff"];
  const grid = new Uint8Array(S * S);

  function puff(cx, cy, r, bias) {
    if (r < 1.0) return;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) continue;
        const lit = -((dx / r) * 0.52 + (dy / r) * 0.72) + bias;
        let c = 3;
        if (lit > 0.42) c = 5;
        else if (lit > 0.08) c = 4;
        else if (lit > -0.24) c = 3;
        else if (lit > -0.58) c = 2;
        else c = 1;
        if (d > r - 0.85 && lit < -0.1) c = 1;
        grid[y * S + x] = c;
      }
    }
  }

  const PUFFS = [
    [-4.5, -1.5, 3.6, 0.12],
    [4.4, -1.6, 3.4, 0.05],
    [-2.8, 3.8, 3.7, -0.20],
    [3.2, 3.6, 3.5, -0.24],
    [0.0, -4.2, 3.6, 0.22],
    [-4.2, -3.8, 2.5, 0.18],
    [4.0, -3.5, 2.5, 0.10],
    [4.8, 1.4, 2.6, -0.12],
    [-4.8, 1.8, 2.5, -0.10],
    [0.0, 4.5, 2.8, -0.25]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.12) % 1;
    grid.fill(0);

    const swell = Math.sin(u * Math.PI);
    const spread = 0.68 + swell * 0.30;
    const cx = 10.5, cy = 10.5;

    for (let i = 0; i < PUFFS.length; i += 2) {
      const [ox, oy, r, s] = PUFFS[i];
      const rad = r * (0.72 + 0.26 * Math.sin(u * Math.PI * 1.1 + i * 0.3));
      puff(cx + ox * spread, cy + oy * spread, rad, s - 0.16);
    }

    const cFade = u < 0.36 ? 1.0 : (u < 0.72 ? Math.max(0.45, 1.0 - (u - 0.36) * 1.5) : 0.46 + (u - 0.72) * 1.9);
    puff(cx - 1.2, cy + 0.7, 3.2 * cFade, -0.05);
    puff(cx + 1.2, cy - 0.9, 3.4 * cFade, 0.24);

    for (let i = 1; i < PUFFS.length; i += 2) {
      const [ox, oy, r, s] = PUFFS[i];
      const rad = r * (0.70 + 0.26 * Math.sin(u * Math.PI + i * 0.25));
      puff(cx + ox * spread, cy + oy * spread, rad, s + 0.12);
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return smokebomb_8bit;
},
function(){
const guardspark_8bit = (() => {
  // 防御の火花　12fps・36コマ
  const S = 23;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#18469e", b: "#3288ec", c: "#88d6ff", w: "#ffffff",
    a: "#b4640e", y: "#f4b21c", l: "#ffe858"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function ray(x0, y0, x1, y1, kOut, kIn) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const st = Math.max(1, Math.ceil(d * 1.5));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      dot(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, u < 0.45 ? kIn : kOut);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.14) % 1;
    const hit = u < 0.78 ? Math.sin(Math.pow(u / 0.78, 0.72) * Math.PI) : 0;

    const cx = 18.2 - hit * 0.6;
    const cy = 11;
    const arcR = 8.0 + (1 - hit) * 0.5;
    const halfA = 0.8 + hit * 0.2;
    const th = 0.9 + hit * 1.05;

    // 弧状の青白い閃光
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = Math.PI + (p - 0.5) * 2 * halfA;
      const hw = th * Math.sin(p * Math.PI);
      const nx = Math.cos(a), ny = Math.sin(a);
      const bx = cx + nx * arcR, by = cy + ny * arcR;
      for (let s = -hw; s <= hw; s += 0.5) {
        const q = Math.abs(s) / Math.max(0.4, hw);
        dot(bx + nx * s, by + ny * s, q < 0.3 ? "w" : (q < 0.65 ? "c" : (s < 0 ? "b" : "d")));
      }
    }

    // 受け止めた左端の閃光核
    const ix = Math.round(cx - arcR);
    dot(ix, cy, "w");
    dot(ix - 1, cy, "b"); dot(ix + 1, cy, "c");
    dot(ix, cy - 1, "c"); dot(ix, cy + 1, "c");

    // 左から受ける攻撃筋（背景から浮くよう琥珀〜金）
    if (u < 0.42) {
      const lu = u / 0.42;
      const x0 = Math.round(2 + lu * 2.5);
      for (let x = x0; x <= ix - 1; x++) {
        dot(x, cy, x === x0 ? "a" : "l");
        if (x > x0) dot(x, cy + 1, "y");
      }
    }

    // 上下・右斜めへ鋭く弾け飛ぶ黄色の火花
    const sparks = [
      [0.48, -1.0, 3.6, 0.00],
      [-0.28, -0.94, 3.2, 0.05],
      [0.86, -0.68, 3.2, 0.08],
      [0.44, 1.0, 3.6, 0.02],
      [-0.28, 0.94, 3.2, 0.06],
      [0.88, 0.64, 3.2, 0.10],
      [0.95, -0.22, 2.8, 0.12],
      [0.95, 0.24, 2.8, 0.14]
    ];
    for (const [vx, vy, len, st] of sparks) {
      const su = (u - st + 1) % 1;
      if (su > 0.66) continue;
      const p = su / 0.66;
      const d0 = 1.4 + p * 4.4;
      const d1 = d0 + len * (1 - p * 0.5);
      ray(ix + vx * d0, cy + vy * d0, ix + vx * d1, cy + vy * d1, p > 0.4 ? "a" : "y", "l");
    }
    return canvas;
  };
})();
return guardspark_8bit;
},
function(){
const parryflash_8bit = (() => {
  // パリィ閃光　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    a: "#b46a10", g: "#f2ae20", l: "#ffe462", w: "#ffffff",
    d: "#1d46a2", b: "#3a88ee", i: "#9ee2ff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    const c = 11;

    // 弾け広がる中央の青い小輪
    if (u < 0.65) {
      const ru = u / 0.65;
      const R = 1.8 + Math.pow(ru, 0.72) * 5.0;
      const steps = 40;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * TAU;
        dot(c + Math.cos(ang) * R, c + Math.sin(ang) * R, Math.sin(ang) < 0 ? "b" : "d");
      }
      if (ru < 0.45) {
        dot(c - Math.round(R), c, "i"); dot(c + Math.round(R), c, "i");
      }
    }

    // 上下左右に鋭く伸びる黄金と純白の大十字
    let len, hw, diag;
    if (u < 0.26) {
      const p = u / 0.26;
      len = 5 + p * 4.5; hw = 1.1 + p * 0.9; diag = 2 + p * 1.5;
    } else if (u < 0.82) {
      const p = (u - 0.26) / 0.56;
      len = 9.5 - p * 1.4; hw = 2.0 * (1 - p * 0.72); diag = 3.5 * (1 - p * 0.8);
    } else {
      const p = (u - 0.82) / 0.18;
      len = 4 + p * 1.2; hw = 0.6 + p * 0.6; diag = 1.5 + p * 0.6;
    }

    const li = Math.min(9, Math.round(len));
    for (let i = -li; i <= li; i++) {
      const frac = Math.abs(i) / Math.max(1, li);
      const w = Math.round(hw * Math.pow(1 - frac, 1.15));
      for (let s = -w; s <= w; s++) {
        const k = Math.abs(s) === w && w > 0 ? (frac > 0.45 ? "a" : "g") : (frac > 0.7 ? "l" : (s === 0 ? "w" : "l"));
        dot(c + i, c + s, k);
        dot(c + s, c + i, k);
      }
    }

    // 斜めの小さな煌めき
    const di = Math.round(diag);
    for (let i = 1; i <= di; i++) {
      const k = i === di ? "a" : (i === 1 ? "l" : "g");
      dot(c + i, c + i, k); dot(c - i, c + i, k);
      dot(c + i, c - i, k); dot(c - i, c - i, k);
    }

    // 眩しい純白の中心核
    dot(c, c, "w");
    dot(c - 1, c, "w"); dot(c + 1, c, "w");
    dot(c, c - 1, "w"); dot(c, c + 1, "w");
    return canvas;
  };
})();
return parryflash_8bit;
},
function(){
const critflash_8bit = (() => {
  // 会心の閃光　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#96141d", r: "#d82c24", o: "#f86c1c", g: "#ffc22e", l: "#fff290", w: "#ffffff" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const beat = 0.5 + 0.5 * Math.cos(ph * 2);
    const c = 11;

    const maj = 7.8 + beat * 1.4;
    const min = 5.9 + (1 - beat) * 1.4;
    const inn = 2.4 + beat * 0.5;
    const rot = Math.sin(ph) * 0.08;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? inn : ((k % 4 === 0) ? maj : min);
      pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r]);
    }

    // 四方へ散る赤い火花
    for (let s = 0; s < 8; s++) {
      const u = (t / N + (s % 2) * 0.35 + s * 0.07) % 1;
      if (u > 0.72) continue;
      const p = u / 0.72;
      const a = (s * TAU) / 8 + Math.PI / 8;
      const r0 = 4.6 + p * 4.4;
      dot(c + Math.cos(a) * r0, c + Math.sin(a) * r0, p < 0.4 ? "o" : "r");
      if (p < 0.5) dot(c + Math.cos(a) * (r0 + 1), c + Math.sin(a) * (r0 + 1), "d");
    }

    // 鋭角な八芒星
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const px = c + dx, py = c + dy;
        if (!inPoly(px, py, pts)) continue;
        const n = Math.hypot(dx, dy) / maj;
        let k = "r";
        if (n < 0.32) k = "w";
        else if (n < 0.52) k = "l";
        else if (n < 0.70) k = "g";
        else if (n < 0.85) k = "o";
        else if (n > 0.94) k = "d";
        dot(px, py, k);
      }
    }

    // 純白の菱形中心
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) dot(c + dx, c + dy, "w");
      }
    }
    return canvas;
  };
})();
return critflash_8bit;
},
function(){
const vanishpoof_8bit = (() => {
  // 消失の煙輪　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 明るい背景で白い煙玉が読めるよう青灰の陰を下に配する
  const P = { s: "#5d6a8c", m: "#96a6c6", l: "#d2dcf0", w: "#ffffff", a: "#be7212", g: "#f8c82e", y: "#fff59e" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function puff(cx, cy, r) {
    if (r < 0.7) return;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const lit = -((dx / r) * 0.45 + (dy / r) * 0.7);
        dot(cx + dx, cy + dy, lit > 0.25 ? "w" : (lit > -0.15 ? "l" : (lit > -0.52 ? "m" : "s")));
      }
    }
  }

  function star(cx, cy, arm) {
    const a = Math.round(arm);
    dot(cx, cy, "y");
    for (let i = 1; i <= a; i++) {
      const k = i === a ? "a" : "g";
      dot(cx + i, cy, k); dot(cx - i, cy, k);
      dot(cx, cy + i, k); dot(cx, cy - i, k);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.44) % 1;
    const c = 11;

    if (u < 0.24) {
      const p = u / 0.24;
      puff(c, c, 3.8 + p * 1.0);
      puff(c - 2.2, c - 1.4, 2.2 + p * 0.5);
      puff(c + 2.2, c - 1.1, 2.1 + p * 0.5);
      puff(c - 1.8, c + 1.8, 2.0 + p * 0.5);
      puff(c + 1.8, c + 1.8, 2.1 + p * 0.5);
    } else if (u < 0.80) {
      const p = (u - 0.24) / 0.56;
      const ringR = 5.4 + p * 2.5;
      const puffR = 2.8 * (1 - Math.pow(p, 1.15) * 0.65);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + 0.2 + p * 0.18;
        puff(c + Math.cos(a) * ringR, c + Math.sin(a) * ringR, puffR * (i % 2 === 0 ? 1.0 : 0.85));
      }
    } else {
      const p = (u - 0.80) / 0.20;
      const d = 3.5 * (1 - p);
      puff(c, c, 2.6 + p * 1.2);
      puff(c - d, c - d * 0.5, 1.8 + p * 0.4);
      puff(c + d, c - d * 0.4, 1.7 + p * 0.4);
      puff(c, c + d * 0.8, 1.8 + p * 0.4);
    }

    // 中央にきらめく三つの小さな黄金の星粒
    const stars = [
      [-2, -2, 0.28, 0.80],
      [2, -1, 0.34, 0.84],
      [0, 2, 0.40, 0.88]
    ];
    for (const [ox, oy, t0, t1] of stars) {
      if (u >= t0 && u <= t1) {
        const su = (u - t0) / (t1 - t0);
        star(c + ox, c + oy, 0.7 + Math.sin(su * Math.PI) * 1.1);
      }
    }
    return canvas;
  };
})();
return vanishpoof_8bit;
}
]);
