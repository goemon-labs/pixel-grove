window.pixelBatch("2271-8bit",[
function(){
const spdup_8bit = (() => {
  // 速度上昇　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    wd: "#165c2e", wm: "#249442", wb: "#46d05e", wl: "#98f488", w: "#e2ffd0",
    ld: "#388418", lm: "#90e430", ll: "#d8ff76"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function feather(x0, y0, ang, len, wid, cm, ch, cs) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.95);
      for (let s = -hw; s <= hw; s += 0.5) {
        dot(x0 + ca * i + nx * s, y0 + sa * i + ny * s, s < -hw * 0.25 ? ch : (s > hw * 0.4 ? cs : cm));
      }
    }
  }

  function arrow(cx, cy, glow) {
    const m = glow > 0.5 ? "ll" : "lm";
    const top = glow > 0.35 ? "w" : "ll";
    for (let dx = -3; dx <= 3; dx++) {
      const y = cy + Math.abs(dx);
      dot(cx + dx, y, top);
      dot(cx + dx, y + 1, m);
      dot(cx + dx, y + 2, "ld");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flap = Math.sin(ph) * 0.16;
    const rx = 3.8;
    const ry = 15.0 + Math.round(Math.sin(ph) * -0.9);

    // 右向きに広げた鮮緑の翼
    feather(rx + 0.5, ry + 0.4, -0.02 + flap * 0.55, 6.8, 1.2, "wd", "wm", "wd");
    feather(rx, ry - 0.5, -0.22 + flap * 0.72, 8.6, 1.4, "wm", "wb", "wd");
    feather(rx - 0.2, ry - 1.3, -0.40 + flap * 0.88, 10.0, 1.6, "wb", "wl", "wm");
    feather(rx - 0.4, ry - 2.0, -0.60 + flap * 1.05, 11.2, 1.7, "wb", "wl", "wm");
    feather(rx - 0.6, ry - 2.2, -0.80 + flap * 1.15, 7.6, 1.4, "wl", "w", "wb");

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.2, dy / 2.1) <= 1) dot(rx + 0.6 + dx, ry - 0.5 + dy, dx + dy < -1 ? "wl" : (dy > 1 ? "wd" : "wb"));
      }
    }

    // 黄緑の上向き二重矢印
    const b1 = Math.max(0, Math.sin(ph * 2));
    const b2 = Math.max(0, Math.sin(ph * 2 - 0.85));
    arrow(17, 13 - Math.round(b1 * 1.4), b1);
    arrow(17, 8 - Math.round(b2 * 1.4), b2);
    return canvas;
  };
})();
return spdup_8bit;
},
function(){
const atkdown_8bit = (() => {
  // 攻撃力低下　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#281e30", sd: "#4e5260", sm: "#787c8a", sl: "#a6aab6",
    gd: "#443e4c", gm: "#6a6476", h: "#3e2628",
    pd: "#381856", pm: "#6c30a0", pb: "#a058d4", pl: "#cc96ee"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function arrow(cx, cy, glow) {
    const m = glow > 0.6 ? "pl" : (glow > 0.25 ? "pb" : "pm");
    for (let dx = -3; dx <= 3; dx++) {
      const y = cy - Math.abs(dx);
      dot(cx + dx, y, "pd");
      dot(cx + dx, y - 1, m);
      dot(cx + dx, y - 2, glow > 0.4 ? "pl" : "pb");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const droop = 0.5 + 0.5 * Math.sin(ph - 0.5);
    const ang = -Math.PI / 4 + droop * 0.16;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const px = -Math.sin(ang), py = Math.cos(ang);
    const ox = 3.5, oy = 18.0;

    // ひびの入った灰色の直剣（少し垂れる）
    for (let a = 4; a <= 17; a += 0.5) {
      const hw = a > 13 ? 1.6 * Math.max(0, 1 - (a - 13) / 4.2) : 1.6;
      for (let p = -hw; p <= hw; p += 0.5) {
        if (a > 8.6 && a < 10.2 && p > 0.7) continue;
        if (a > 11.4 && a < 12.6 && p < -0.9) continue;
        let k = p < -0.5 ? "sl" : (p > 0.5 ? "sd" : "sm");
        if (Math.abs((a - 9.4) - p * 0.9) < 0.35 && p > -1 && p < 1.2) k = "k";
        dot(ox + dx * a + px * p, oy + dy * a + py * p, k);
      }
    }
    for (let p = -3.2; p <= 3.2; p += 0.5) {
      dot(ox + dx * 3.6 + px * p, oy + dy * 3.6 + py * p, p < -1 ? "gm" : "gd");
    }
    for (let a = 1; a <= 3; a += 0.5) dot(ox + dx * a, oy + dy * a, "h");
    dot(ox, oy, "gd");

    // 暗紫の下向き二重矢印
    const sT = Math.max(0, Math.sin(ph));
    const sB = Math.max(0, Math.sin(ph - 0.9));
    arrow(17, 10 + Math.round(sT * 1.4), sT);
    arrow(17, 15 + Math.round(sB * 1.4), sB);
    return canvas;
  };
})();
return atkdown_8bit;
},
function(){
const defdown_8bit = (() => {
  // 防御力低下　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#141226", rd: "#2e3c68", rm: "#4a5c8a", rl: "#7688b4",
    bd: "#203466", bm: "#2e4884", bl: "#4668a8",
    cd: "#8848c6", cl: "#c484f2",
    pd: "#3e1a5e", pm: "#7c38b4", pb: "#b470e8"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function arrow(cx, cy, lit) {
    const m = lit ? "pb" : "pm";
    for (let dx = -3; dx <= 3; dx++) {
      const y = cy - Math.abs(dx);
      dot(cx + dx, y, "pd");
      dot(cx + dx, y - 1, m);
      dot(cx + dx, y - 2, lit ? "pb" : "pm");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 縁の欠けた暗青の紋章盾（defupと同じ形を保ち右上だけ欠けさせる）
    const sx = 7.5;
    for (let y = 3; y <= 19; y++) {
      const v = (y - 3) / 16;
      const hw = v < 0.42 ? 5.2 : 5.2 * Math.pow(Math.max(0, 1 - (v - 0.42) / 0.58), 0.72);
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const dx = x - sx;
        if (dx >= 4.0 && y <= 4) continue;
        if (dx >= 4.8 && y === 5) continue;
        if (dx <= -4.5 && y === 11) continue;
        const rim = Math.abs(dx) > hw - 1.1 || v < 0.08 || v > 0.9;
        const k = rim ? (dx < 0 && v < 0.6 ? "rl" : (v > 0.7 ? "rd" : "rm")) : (dx < 0 ? (dx > -1.2 ? "bl" : "bm") : "bd");
        dot(x, y, k);
      }
    }
    dot(7, 19, "rd");

    // 暗く光る斜めのひび割れ
    const crack = [[11, 6], [10, 7], [9, 9], [8, 10], [9, 12], [7, 14]];
    for (const [cx, cy] of crack) {
      dot(cx, cy, glow > 0.6 ? "cl" : (glow > 0.3 ? "cd" : "k"));
    }

    // 紫の下向き二重矢印
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph - 0.85));
    arrow(17, 10 + Math.round(s1 * 1.4), s1 > 0.55);
    arrow(17, 15 + Math.round(s2 * 1.4), s2 > 0.55);
    return canvas;
  };
})();
return defdown_8bit;
},
function(){
const burnstatus_8bit = (() => {
  // 燃焼状態　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = ["", "#8c141c", "#d0241c", "#f46418", "#ffb224", "#ffe868", "#fffff0"];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function lobe(bx, by, h, bw, sw, ph, bias) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = Math.round(by - j);
      const cx = bx + Math.sin(v * 4.5 - ph * 2) * sw * Math.pow(v, 0.9);
      const hw = bw * Math.sin(Math.pow(Math.max(0, 1 - v), 0.65) * Math.PI * 0.56);
      if (hw < 0.28) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const d = Math.abs(x - cx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.62) + bias;
        let c = 1;
        if (heat > 0.78) c = 5;
        else if (heat > 0.56) c = 4;
        else if (heat > 0.34) c = 3;
        else if (heat > 0.14) c = 2;
        px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 11, by = 15;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 5.8, dy / 4.8);
        if (d > 1) continue;
        px(cx + dx, by + dy, d < 0.35 ? 5 : (d < 0.6 ? 4 : (d < 0.82 ? 3 : (dy > 2 ? 1 : 2))));
      }
    }

    lobe(cx - 3.3, by - 0.5, 7.6 + Math.sin(ph * 3) * 0.9, 2.5, -0.9 + Math.cos(ph * 2 + 0.7) * 0.9, ph + 0.6, 0.02);
    lobe(cx + 3.3, by - 0.5, 7.2 + Math.cos(ph * 3) * 0.9, 2.5, 0.9 - Math.sin(ph * 2 + 0.4) * 0.9, ph + 1.5, 0.02);
    lobe(cx, by - 0.2, 11.2 + Math.sin(ph * 2) * 1.0, 3.6, Math.sin(ph * 2) * 1.3, ph, 0.16);

    // 強く脈打つ白い芯
    const pulse = 0.5 + 0.5 * Math.cos(ph * 3);
    const cR = 1.7 + pulse * 0.8;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy * 0.82);
        if (d <= cR * 0.68) px(cx + dx, by + 1 + dy, 6);
        else if (d <= cR) px(cx + dx, by + 1 + dy, 5);
      }
    }

    // 上へ舞う二つの小さな火の粉
    for (let i = 0; i < 2; i++) {
      const u = (t / N + i * 0.5) % 1;
      const ex = cx + (i === 0 ? -4 : 4) + Math.sin(u * TAU * 2) * 0.9;
      const ey = 8 - u * 5.2;
      px(ex, ey, 6);
      px(ex, ey + 1, 4);
      if (u < 0.6) px(ex, ey + 2, 2);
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
return burnstatus_8bit;
},
function(){
const freezestatus_8bit = (() => {
  // 凍結状態　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#1c5cb2", m: "#3698e8", b: "#7ad4fc", l: "#d2f4ff", w: "#ffffff" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  // 鋭く尖った縦長の六角氷結晶（切子面で立体感を出す）
  const CRYSTAL = [
    "......m......",
    ".....lm......",
    "....llbm.....",
    "...llbbmm....",
    "..llbbbmmm...",
    ".llbbbbmmmd..",
    "llbbbbmmmmdd.",
    "llbbbbmmmmddd",
    "lbbbbmmmmmddd",
    "lbbbbmmmmmddd",
    "lbbbmmmmmmddd",
    ".bbbmmmmmddd.",
    "..bbmmmmddd..",
    "...bmmmddd...",
    "....mmddd....",
    ".....mdd.....",
    "......d......"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shiver = (t % 4 === 0 || t % 4 === 2) ? 0 : (t % 4 === 1 ? -1 : 1);
    const ox = 5 + shiver;

    for (let j = 0; j < CRYSTAL.length; j++) {
      const row = CRYSTAL[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        dot(ox + i, 3 + j, ch);
      }
    }

    // 内側の白い六花霜模様
    const cx = 11 + shiver, cy = 11;
    dot(cx, cy, "w");
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 1; r <= 4; r++) dot(cx + ca * r, cy + sa * r, r <= 3 ? "w" : "l");
    }

    // 縁からこぼれる白い冷気粒（水色縁付き）
    const chill = [[-7, 6, 0.05], [7, 7, 0.35], [-6, 13, 0.62], [6, 12, 0.82]];
    for (const [dx, y0, off] of chill) {
      const u = (t / N + off) % 1;
      const my = Math.round(y0 + u * 4.2);
      const mx = Math.round(11 + dx + Math.sin(u * TAU) * 0.5);
      if (my > 20 || u > 0.72) continue;
      dot(mx, my, "w");
      if (u < 0.45 && my + 1 <= 20) dot(mx, my + 1, "b");
    }
    return canvas;
  };
})();
return freezestatus_8bit;
},
function(){
const bleedstatus_8bit = (() => {
  // 出血状態　12fps・42コマ
  const S = 23;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#700c18", m: "#be1622", b: "#f03638", l: "#ff9086", w: "#ffe8e2" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function drop(cx, cy, stretch) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (y0 > 19) return;
    if (stretch > 0.3 && y0 - 2 >= 2) dot(x0, y0 - 2, "m");
    dot(x0, y0 - 1, "b");
    dot(x0 - 1, y0, "b"); dot(x0, y0, "w"); dot(x0 + 1, y0, "m");
    dot(x0 - 1, y0 + 1, "m"); dot(x0, y0 + 1, "m"); dot(x0 + 1, y0 + 1, "d");
    if (y0 + 2 <= 20) dot(x0, y0 + 2, "d");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 斜めに走った赤い切り傷（一度鮮やかに光る）
    const flash = t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) : 0;
    const x0 = 4, y0 = 10, x1 = 18, y1 = 4;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let s = 0; s <= len * 2; s++) {
      const u = s / (len * 2);
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      const hw = 1.45 * Math.sin(u * Math.PI);
      for (let d = -hw; d <= hw; d += 0.5) {
        const dn = Math.abs(d) / Math.max(0.4, hw);
        dot(px + nx * d, py + ny * d, dn < 0.34 ? (flash > 0.4 ? "w" : "d") : (dn < 0.7 ? (flash > 0.3 ? "l" : "b") : "m"));
      }
    }

    // 傷口の下に並ぶ三つの真紅のしずく（はっきり離して配置）
    const drops = [[6, 11, 0.0], [11, 9, 0.33], [16, 7, 0.66]];
    for (const [bx, by, off] of drops) {
      const u = (t / N + off) % 1;
      if (u < 0.45) {
        const p = u / 0.45;
        drop(bx, by + 2 + p * 2.0, p);
      } else {
        const p = (u - 0.45) / 0.55;
        const y = by + 4.0 + p * p * 7.5;
        if (y < 19) drop(bx, y, 0.2);
      }
    }
    return canvas;
  };
})();
return bleedstatus_8bit;
},
function(){
const cursestatus_8bit = (() => {
  // 呪い状態　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#160a1e", pd: "#341650", pm: "#682c96", pb: "#a254d2", pl: "#e4a4f8", w: "#fff2ff",
    td: "#781420", tm: "#cc2832", tb: "#f46e5a", tc: "#ffe6b8"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function talisman(cx, cy, lit) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        let k = lit ? "tb" : "tm";
        if (dx === 1 || dy === 2) k = "td";
        if (dx === 0 && (dy === -1 || dy === 1)) k = "tc";
        if (dx === 0 && dy === 0) k = "td";
        dot(x0 + dx, y0 + dy, k);
      }
    }
  }

  function eye(cx, cy, open) {
    const hH = 7.2;
    const maxW = 4.9 * open;
    for (let dy = -7; dy <= 7; dy++) {
      const v = Math.abs(dy) / hH;
      if (v > 1) continue;
      const hw = maxW * Math.pow(1 - v * v, 0.68);
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const dI = Math.hypot(dx / Math.max(1.2, maxW * 0.72), dy / 3.8);
        let k = "pl";
        if (dI < 0.98) {
          if (Math.abs(dx) < 0.9 && Math.abs(dy) <= 3) k = "k";
          else k = dI > 0.7 ? "pm" : "pb";
        } else {
          k = Math.abs(dx) > hw - 0.8 ? "pd" : "pl";
        }
        if (dx === -1 && dy === -2) k = "w";
        dot(cx + dx, cy + dy, k);
      }
    }
    dot(cx, cy - 8, "pd"); dot(cx, cy + 8, "pd");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const open = 0.78 + 0.22 * Math.cos(ph);

    const slips = [];
    for (let i = 0; i < 3; i++) {
      const a = ph + (i * TAU) / 3 - 0.5;
      slips.push({
        x: c + Math.cos(a) * 7.6,
        y: c + Math.sin(a) * 3.8,
        z: Math.sin(a),
        lit: Math.sin(ph * 3 + i * 2.1) > 0.35
      });
    }

    for (const s of slips) if (s.z < 0) talisman(s.x, s.y, s.lit);
    eye(c, c, open);
    for (const s of slips) if (s.z >= 0) talisman(s.x, s.y, s.lit);
    return canvas;
  };
})();
return cursestatus_8bit;
},
function(){
const toxicstatus_8bit = (() => {
  // 猛毒状態　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#125c22", gm: "#2ca636", gb: "#7ae448", gl: "#d6ffa4", w: "#ffffff",
    pd: "#4a1c80", pm: "#8c3ed4", pl: "#ce86f8"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function bubble(cx, cy, r, popU) {
    if (popU > 0) {
      const br = r * (1 + popU * 0.4);
      const st = 16;
      for (let i = 0; i < st; i++) {
        if (i % 2 === 0 && popU > 0.4) continue;
        const a = (i / st) * TAU;
        dot(cx + Math.cos(a) * br, cy + Math.sin(a) * br, popU < 0.5 ? "w" : "gb");
      }
      return;
    }
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.7);
        let k = lit < -0.3 || d > r - 0.55 ? "gd" : (lit > 0.3 ? "gb" : "gm");
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.32) k = "w";
        else if (Math.hypot(nx + 0.28, ny + 0.28) < 0.5) k = "gl";
        dot(cx + dx, cy + dy, k);
      }
    }
  }

  function wisp(bx, ph, amp, y0) {
    for (let j = 0; j <= 11; j++) {
      const u = j / 11;
      const y = y0 - j;
      if (y < 2) continue;
      const x = bx + Math.sin(u * TAU * 1.4 - ph * 2) * amp;
      dot(x, y, u < 0.6 ? "pm" : "pl");
      dot(x + 0.6, y, "pd");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    // 立ち昇る紫の細い渦筋
    wisp(7.5, ph, 1.7, 13);
    wisp(14.5, ph + 1.8, -1.6, 12);

    // 交互に膨らんで白く弾ける大小の毒泡
    const uB = (t / N) % 1;
    const uS = (t / N + 0.5) % 1;
    const bPop = uB > 0.8 ? (uB - 0.8) / 0.2 : 0;
    const bR = uB <= 0.8 ? 3.2 + Math.sin((uB / 0.8) * Math.PI * 0.85) * 1.4 : 4.2;
    const sPop = uS > 0.8 ? (uS - 0.8) / 0.2 : 0;
    const sR = uS <= 0.8 ? 2.4 + Math.sin((uS / 0.8) * Math.PI * 0.85) * 1.1 : 3.2;

    bubble(8.5, 14, bR, bPop);
    bubble(14.5, 12, sR, sPop);
    bubble(11.5, 17.5, 1.6 + Math.sin(ph * 2) * 0.25, 0);
    return canvas;
  };
})();
return toxicstatus_8bit;
},
function(){
const invincible_8bit = (() => {
  // 無敵状態　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const RAINBOW = ["#f44848", "#ff9a30", "#ffe23e", "#48e26c", "#44daf8", "#4e7aff", "#bc60fa"];
  const P = {
    bd: "#1c2c5e", bm: "#32509c",
    gd: "#a46010", gm: "#e8ae22", gl: "#ffe24a", w: "#ffffec"
  };

  function dotCol(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = col;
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
    const c = 11;
    const R = 9.3;

    // 虹色の枠が滑らかに一周する丸盾
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d > R - 2.0) {
          const ang = (Math.atan2(dy, dx) - ph + TAU * 2) % TAU;
          const idx = Math.floor((ang / TAU) * 7) % 7;
          dotCol(x, y, RAINBOW[idx]);
        } else {
          dotCol(x, y, d < 4.5 ? P.bm : P.bd);
        }
      }
    }

    // 縁を走る白い煌めき
    dotCol(c + Math.cos(ph) * (R - 0.8), c + Math.sin(ph) * (R - 0.8), P.w);

    // ゆっくり回転する黄金の五芒星（1/5回転でシームレス）
    const rot = (t / N) * (TAU / 5);
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? 5.2 : 2.3;
      pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r]);
    }
    for (let y = 5; y <= 17; y++) {
      for (let x = 5; x <= 17; x++) {
        if (!inPoly(x, y, pts)) continue;
        const d = Math.hypot(x - c, y - c);
        let col = P.gm;
        if (d < 1.6) col = P.w;
        else if (x + y < c * 2 - 1) col = P.gl;
        else if (x + y > c * 2 + 2) col = P.gd;
        dotCol(x, y, col);
      }
    }
    return canvas;
  };
})();
return invincible_8bit;
},
function(){
const invisiblestatus_8bit = (() => {
  // 透明化状態　12fps・48コマ（市松ディザーで透け表現、alpha 0/255のみ）
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#1d60ae", b: "#42a4f0", l: "#a8dcff", w: "#ebf8ff" };
  const mask = new Uint8Array(S * S);

  function inBody(x, y) {
    if (Math.hypot(x - 11, y - 5.5) <= 2.6) return true;
    if (y >= 9 && y <= 14) {
      const u = (y - 9) / 5;
      const hw = u < 0.3 ? 3.2 + (u / 0.3) * 1.9 : 5.0 - ((u - 0.3) / 0.7) * 1.1;
      if (Math.abs(x - 11) <= hw) return true;
    }
    if (y >= 15 && y <= 19) {
      if (x >= 7 && x <= 10) return true;
      if (x >= 12 && x <= 15) return true;
    }
    return false;
  }

  for (let y = 2; y <= 20; y++) {
    for (let x = 3; x <= 19; x++) {
      if (inBody(x, y)) mask[y * S + x] = 1;
    }
  }

  function dot(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const fade = 0.5 - 0.5 * Math.cos(ph);

    // 淡く透ける市松模様の人型シルエット
    for (let y = 2; y <= 20; y++) {
      for (let x = 3; x <= 19; x++) {
        if (!mask[y * S + x]) continue;
        const bayer = ((x & 1) * 2 + (y & 1)) * 0.25 + (((x >> 1) & 1) + ((y >> 1) & 1) * 2) * 0.0625;
        const keep = fade < 0.72 ? (bayer >= fade * 0.92) : (bayer > 0.74);
        if (!keep) continue;
        dot(x, y, (x < 11 && y < 12) ? "w" : "l");
      }
    }

    // 輪郭を流れる水色の点線
    const march = Math.floor(t / 2);
    for (let y = 2; y <= 20; y++) {
      for (let x = 3; x <= 19; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (!(mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S])) continue;
        if ((x + y + march) % 3 === 0) continue;
        dot(x, y, y < 11 && x < 12 ? "b" : "d");
      }
    }
    return canvas;
  };
})();
return invisiblestatus_8bit;
}
]);
