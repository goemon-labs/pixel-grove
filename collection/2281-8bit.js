window.pixelBatch("2281-8bit",[
function(){
const paralysisstatus_8bit = (() => {
  // 麻痺状態　12fps・36コマ
  const S = 23;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = ["", "#b66e0e", "#e8aa16", "#ffe442", "#ffffec"];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function zig(pts, flash) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const st = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let s = 0; s <= st; s++) {
        const u = s / st;
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u;
        px(x, y, flash ? 4 : 3);
        px(x + 0.8, y, 2);
        px(x, y + 0.8, 1);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const j1 = [0, -1, 1, -1, 1, 0][t % 6];
    const j2 = [0, 1, -1, 1, -1, 0][(t + 2) % 6];
    const flash = t % 9 < 3;

    // 交差する二本のジグザグ電撃線
    zig([[3 + j1, 4], [8 + j1, 7], [6 + j1, 9], [11, 11], [15 + j1, 14], [13 + j1, 16], [19 + j1, 19]], flash);
    zig([[19 + j2, 4], [14 + j2, 7], [16 + j2, 9], [11, 11], [7 + j2, 14], [9 + j2, 16], [3 + j2, 19]], flash);

    // 交差する中心点の白い閃き
    const r = flash ? 3 : 2;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= r) px(11 + dx, 11 + dy, m <= r - 1 ? 4 : 3);
      }
    }
    if (flash) {
      px(11 + 3, 11, 2); px(11 - 3, 11, 2);
      px(11, 11 + 3, 2); px(11, 11 - 3, 2);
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
return paralysisstatus_8bit;
},
function(){
const regenstatus_8bit = (() => {
  // 継続回復　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#166630", m: "#2ca84e", b: "#68e076", l: "#b8fab4", w: "#ffffff" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function cross(cx, cy, lit) {
    dot(cx, cy, lit ? "w" : "l");
    dot(cx + 1, cy, lit ? "b" : "m");
    dot(cx - 1, cy, lit ? "b" : "m");
    dot(cx, cy + 1, "d");
    dot(cx, cy - 1, lit ? "b" : "m");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const s = 5.0 * (0.94 + pulse * 0.09);
    const cx = 11, cy = 12.2;

    // 淡緑の丸いハート
    for (let y = 4; y <= 20; y++) {
      for (let x = 3; x <= 19; x++) {
        const dx = (x - cx) / s;
        const dy = (y - cy) / s;
        const lL = Math.hypot(dx + 0.56, dy + 0.42) <= 0.62;
        const rL = Math.hypot(dx - 0.56, dy + 0.42) <= 0.62;
        let body = false;
        if (dy >= -0.35 && dy <= 1.05) {
          const hw = 1.18 * Math.pow(Math.max(0, 1 - (dy + 0.35) / 1.4), 0.78);
          if (Math.abs(dx) <= hw) body = true;
        }
        if (!lL && !rL && !body) continue;
        let k = "m";
        if (dx > 0.35 || dy > 0.52) k = "d";
        else if (dx < -0.15 && dy < 0.25) k = pulse > 0.55 ? "l" : "b";
        else if (pulse > 0.7 && Math.hypot(dx, dy) < 0.6) k = "b";
        if (Math.hypot(dx + 0.64, dy + 0.48) <= 0.28) k = "w";
        dot(x, y, k);
      }
    }

    // 周囲を浮かび昇る三つの緑の十字粒
    const list = [[4, 16, 12, 0.08], [18, 15, 11, 0.40], [11, 7, 4, 0.70]];
    for (const [ox, y0, rise, off] of list) {
      const u = (t / N + off) % 1;
      const my = Math.round(y0 - u * rise);
      if (my < 2 || my > 20) continue;
      cross(ox, my, u < 0.65);
    }
    return canvas;
  };
})();
return regenstatus_8bit;
},
function(){
const criticon_8bit = (() => {
  // クリティカル印　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    rd: "#8a101a", rm: "#d42222", rb: "#f85638",
    gd: "#ba7614", gm: "#f6bc24", gl: "#ffec72", w: "#fffff5"
  };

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

  function starPts(c, rO, rI, rot) {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = k % 2 === 0 ? rO : rI;
      pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r]);
    }
    return pts;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const pop = Math.pow(Math.max(0, Math.sin(ph)), 1.5);
    const sc = 0.88 + pop * 0.14;
    const rot = Math.sin(ph) * 0.12;

    // 外側の真紅の八芒星
    const outP = starPts(c, 8.2 * sc, 4.1 * sc, rot);
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        if (!inPoly(x, y, outP)) continue;
        const rel = Math.atan2(y - c, x - c) - rot;
        const w = Math.floor(((((rel % TAU) + TAU) % TAU) / TAU) * 16);
        dot(x, y, x + y > 24 ? (w % 2 === 0 ? "rm" : "rd") : (w % 2 === 0 ? "rb" : "rm"));
      }
    }

    // 内側の黄金の八芒星
    const inP = starPts(c, 5.8 * sc, 2.7 * sc, rot + Math.PI / 8);
    for (let y = 4; y <= 18; y++) {
      for (let x = 4; x <= 18; x++) {
        if (!inPoly(x, y, inP)) continue;
        const rel = Math.atan2(y - c, x - c) - (rot + Math.PI / 8);
        const w = Math.floor(((((rel % TAU) + TAU) % TAU) / TAU) * 16);
        dot(x, y, x + y > 24 ? (w % 2 === 0 ? "gm" : "gd") : (w % 2 === 0 ? "gl" : "gm"));
      }
    }

    // 中心の白い閃光
    const cr = pop > 0.5 ? 2 : 1;
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= cr) dot(c + dx, c + dy, "w");
      }
    }

    // 四隅へ弾け飛ぶ小さな火花
    if (pop > 0.2) {
      const d = Math.round(6.6 + pop * 1.8);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        dot(c + sx * d, c + sy * d, "gm");
      }
    }
    return canvas;
  };
})();
return criticon_8bit;
},
function(){
const comboicon_8bit = (() => {
  // コンボ連鎖印　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = ["", "#9c3012", "#e05c18", "#fca826", "#ffe054", "#fff4b0"];

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function chevron(tipX, glow, tier) {
    for (let dy = -6; dy <= 6; dy++) {
      const xr = tipX - Math.abs(dy) * 0.78;
      const xl = xr - 2.9;
      for (let x = Math.round(xl); x <= Math.round(xr); x++) {
        let c = tier === 0 ? 2 : (tier === 1 ? 3 : 4);
        if (glow > 0.55) c = (x === Math.round(xr) || Math.abs(dy) >= 5) ? 3 : 5;
        else if (glow > 0.22) c = Math.min(5, c + 1);
        else if (dy > 2 || x === Math.round(xl)) c = Math.max(1, c - 1);
        else if (dy < -2 && x === Math.round(xr)) c = Math.min(4, c + 1);
        dot(x, 11 + dy, c);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const punch = Math.pow(Math.max(0, Math.sin(ph - 1.1)), 2) * 1.2;
    const s = Math.round(punch);

    const g0 = Math.max(0, Math.sin(ph + 0.5));
    const g1 = Math.max(0, Math.sin(ph - 0.55));
    const g2 = Math.max(0, Math.sin(ph - 1.6));

    // 左から右へ順に点灯する橙と黄金の三連矢印
    chevron(9 + s, g0, 0);
    chevron(14 + s, g1, 1);
    chevron(19 + s, g2, 2);

    if (punch > 0.5) {
      dot(2, 8, 4); dot(2, 11, 4); dot(2, 14, 4);
    }
    return canvas;
  };
})();
return comboicon_8bit;
},
function(){
const gachasummon_8bit = (() => {
  // ガチャ召喚　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const RAIN = ["#f84c62", "#ffc638", "#4ee484", "#44b8ff"];
  const P = {
    gd: "#8a4e10", gm: "#e0a41e", gl: "#ffe04e", w: "#ffffea",
    vd: "#2a1c6c", vm: "#4c34a8", vl: "#7a5cde",
    sd: "#7c88a8", sm: "#cbd4e8", sl: "#f4f8ff"
  };

  function dot(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function star(cx, cy, r) {
    const ri = Math.round(r);
    dot(cx, cy, P.w);
    for (let i = 1; i <= ri; i++) {
      const col = i === ri ? P.gd : P.gl;
      dot(cx + i, cy, col); dot(cx - i, cy, col);
      dot(cx, cy + i, col); dot(cx, cy - i, col);
    }
    if (ri >= 2) {
      dot(cx - 1, cy - 1, P.gm); dot(cx + 1, cy - 1, P.gm);
      dot(cx - 1, cy + 1, P.gm); dot(cx + 1, cy + 1, P.gm);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.36) % 1;
    const open = (u >= 0.14 && u < 0.80) ? Math.sin(((u - 0.14) / 0.66) * Math.PI) : 0;

    const cx = 11, baseY = 14, R = 5.0;
    const botY = baseY + Math.round(open * 1.2);
    const topY = baseY - Math.round(open * 3.8) - 1;
    const tcx = cx - Math.round(open * 3.2);

    // 噴き出す虹色の光柱
    if (open > 0.12) {
      const bTop = Math.max(3, Math.round(baseY - 4 - open * 7));
      for (let y = bTop; y <= botY; y++) {
        const hw = 2 + (y < baseY - 3 && open > 0.5 ? 1 : 0);
        for (let dx = -hw; dx <= hw; dx++) {
          const band = (dx + hw + Math.floor(t / 4)) % 4;
          dot(cx + dx, y, dx === 0 ? P.w : RAIN[band]);
        }
      }
    }

    // 下の銀白の半球＋金縁
    for (let dy = 0; dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let col = P.sm;
        if (dy <= 1) col = dx < -1 ? P.gl : (dx > 2 ? P.gd : P.gm);
        else if (d > R - 1.0 || dx + dy > 2) col = P.sd;
        else if (dx < 0 && dy < 3) col = P.sl;
        dot(cx + dx, botY + dy, col);
      }
    }

    // 上の紫の半球＋星紋＋金縁（左上へ開いて中身が見やすく）
    for (let dy = -Math.ceil(R); dy <= 0; dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let col = P.vm;
        if (dy >= -1) col = dx < -1 ? P.gl : (dx > 2 ? P.gd : P.gm);
        else if (d > R - 0.9 || dx > 2) col = P.vd;
        else if (dx < -1 && dy < -2) col = P.vl;
        if (Math.abs(dx) + Math.abs(dy + 3) <= 1) col = P.gl;
        dot(tcx + dx, topY + dy, col);
      }
    }

    // 右上へ勢いよく飛び出す黄金の星
    if (open > 0.14) {
      star(cx + Math.round(open * 4.5), baseY - 3 - Math.round(open * 5.2), 1.6 + open * 0.8);
    } else {
      dot(cx, baseY - 1, P.w);
      dot(cx - 1, baseY - 1, P.gl); dot(cx + 1, baseY - 1, P.gm);
      dot(cx, baseY - 2, P.gl); dot(cx, baseY, P.gd);
    }
    return canvas;
  };
})();
return gachasummon_8bit;
},
function(){
const achievementcup_8bit = (() => {
  // 実績トロフィー　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#884c0e", gm: "#ce8c1a", gb: "#f8ca36", gl: "#fff08e", w: "#fffff0",
    ld: "#144e24", lm: "#2a923e", lb: "#6cd45c"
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
    const ph = (t / N) * TAU;
    const cx = 11;

    // 緑の月桂冠
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const u = k / 4;
        const a = side > 0 ? Math.PI * 0.34 - u * 1.38 : Math.PI * 0.66 + u * 1.38;
        const bx = cx + Math.cos(a) * 6.8;
        const by = 11.5 + Math.sin(a) * 6.2;
        dot(bx, by, "ld");
        dot(bx + Math.cos(a + side * 0.45) * 1.5, by + Math.sin(a + side * 0.45) * 1.5, "lm");
        dot(bx + Math.cos(a - side * 0.7) * 1.3, by + Math.sin(a - side * 0.7) * 1.3, "lb");
      }
    }

    // 軽く持ち上がって輝く小さな金杯
    const lift = Math.round(Math.max(0, Math.sin(ph)) * -1.2);
    const flash = Math.pow(Math.max(0, Math.sin(ph)), 3);
    const cy = 9 + lift;

    // 両脇の取っ手
    for (const s of [-1, 1]) {
      dot(cx + s * 4, cy - 2, s < 0 ? "gb" : "gm");
      dot(cx + s * 5, cy - 1, s < 0 ? "gb" : "gd");
      dot(cx + s * 5, cy, "gd");
      dot(cx + s * 4, cy + 1, "gd");
    }

    // カップ本体
    for (let dy = -3; dy <= 3; dy++) {
      const hw = dy < 1 ? 3 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        let k = "gb";
        if (dx === hw || dy === 3) k = "gd";
        else if (dx === -hw) k = "gl";
        else if (dx > 0) k = "gm";
        if (flash > 0.45 && dx <= 0) k = "w";
        dot(cx + dx, cy + dy, k);
      }
    }
    // 中央の星マーク
    dot(cx, cy - 1, "w");
    dot(cx - 1, cy - 1, "gl"); dot(cx + 1, cy - 1, "gl");

    // 支柱と台座
    for (let dy = 4; dy <= 5; dy++) {
      dot(cx, cy + dy, "gm"); dot(cx + 1, cy + dy, "gd");
    }
    for (let dx = -3; dx <= 3; dx++) {
      dot(cx + dx, cy + 6, dx < 0 ? "gl" : (dx > 1 ? "gd" : "gm"));
      dot(cx + dx, cy + 7, "gd");
    }

    // 月桂冠の葉にきらめく金の光粒
    if (Math.sin(ph + 0.8) > 0.45) { dot(3, 8, "w"); dot(4, 8, "gl"); }
    if (Math.sin(ph - 1.4) > 0.45) { dot(19, 10, "w"); dot(18, 10, "gl"); }
    return canvas;
  };
})();
return achievementcup_8bit;
},
function(){
const skilltree_8bit = (() => {
  // スキルツリー　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#8e5412", gm: "#e2a624", gl: "#ffe058",
    bd: "#163a86", bm: "#2672da", bl: "#62bcff", w: "#ffffff"
  };

  const root = [11, 17];
  const tops = [[5, 7], [11, 5], [17, 7]];

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function branch(x0, y0, x1, y1, pulseU) {
    const st = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const hit = pulseU >= 0 && Math.abs(u - pulseU) < 0.16;
      dot(x, y, hit ? "w" : "gm");
      dot(x + 0.6, y + 0.6, hit ? "gl" : "gd");
    }
  }

  function node(cx, cy, R, lit) {
    const ri = Math.ceil(R);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d > R - 0.9) dot(cx + dx, cy + dy, dx + dy < 0 ? "gl" : (dx + dy > 1 ? "gd" : "gm"));
        else if (lit > 0.5) dot(cx + dx, cy + dy, d < 1.0 ? "w" : "bl");
        else dot(cx + dx, cy + dy, dx < 0 && dy < 0 ? "bl" : (dx + dy > 1 ? "bd" : "bm"));
      }
    }
    dot(cx - 1, cy - 1, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const pulses = [-1, -1, -1];
    const glows = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const dt = (t - i * 14 + N) % N;
      if (dt < 12) pulses[i] = dt / 12;
      if (dt >= 9 && dt < 22) glows[i] = Math.sin(((dt - 9) / 13) * Math.PI);
    }

    for (let i = 0; i < 3; i++) branch(root[0], root[1], tops[i][0], tops[i][1], pulses[i]);
    node(root[0], root[1], 3.0, t < 6 ? 0.8 : 0.2);
    for (let i = 0; i < 3; i++) node(tops[i][0], tops[i][1], 2.6, glows[i]);
    return canvas;
  };
})();
return skilltree_8bit;
},
function(){
const upgradehammer_8bit = (() => {
  // 強化ハンマー　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    sd: "#58627a", sm: "#929eba", sl: "#d4def0",
    gd: "#985c10", gm: "#e8ae22", gl: "#ffe458", w: "#ffffec",
    wd: "#62341a", wm: "#9e582a",
    rd: "#2258bc", rb: "#58b2fc", ri: "#c2f4ff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function rotPt(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }

  function spark(cx, cy) {
    dot(cx, cy, "w");
    dot(cx + 1, cy, "gl"); dot(cx - 1, cy, "gl");
    dot(cx, cy + 1, "gm"); dot(cx, cy - 1, "gl");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.50) % 1;

    // 下に浮かぶ小さな青い光輪
    const hit = (u >= 0.44 && u < 0.74) ? Math.sin(((u - 0.44) / 0.30) * Math.PI) : 0;
    const rx = 5.4 + hit * 1.3;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      dot(13.5 + Math.cos(a) * rx, 17 + Math.sin(a) * 1.9, hit > 0.35 ? "ri" : (Math.sin(a) >= 0 ? "rb" : "rd"));
    }

    // 振り下ろす鋼と金の鍛冶槌
    const pivX = 4.5, pivY = 16;
    let ang;
    if (u < 0.34) ang = -0.82 - Math.sin((u / 0.34) * Math.PI * 0.5) * 0.32;
    else if (u < 0.48) { const p = (u - 0.34) / 0.14; ang = -1.14 + p * p * 0.88; }
    else { const p = (u - 0.48) / 0.52; ang = -0.26 - Math.sin(p * Math.PI * 0.5) * 0.56; }

    for (let lx = -0.5; lx <= 11; lx += 0.5) {
      for (let ly = -0.8; ly <= 0.8; ly += 0.5) {
        const [x, y] = rotPt(lx, ly, ang);
        dot(pivX + x, pivY + y, (lx < 1 || lx > 9.5) ? (ly < 0 ? "gl" : "gd") : (ly < 0 ? "wm" : "wd"));
      }
    }
    for (let lx = 7.2; lx <= 12.6; lx += 0.5) {
      for (let ly = -4.4; ly <= 4.4; ly += 0.5) {
        const [x, y] = rotPt(lx, ly, ang);
        let k = "sm";
        if (Math.abs(ly) > 3.2) k = lx < 9.2 ? "gl" : (lx > 11 ? "gd" : "gm");
        else if (Math.abs(ly) < 1.1) k = lx < 9.2 ? "gl" : "gm";
        else if (lx < 8.8) k = "sl";
        else if (lx > 11.2) k = "sd";
        dot(pivX + x, pivY + y, k);
      }
    }

    // 弾け飛ぶ三つの黄金の星型火花
    if (u >= 0.45 && u < 0.86) {
      const su = (u - 0.45) / 0.41;
      spark(13 - su * 5, 13 - su * 7);
      spark(15 + su * 3.5, 12 - su * 7.5);
      spark(16 + su * 3.5, 14 - su * 2.5);
    }
    return canvas;
  };
})();
return upgradehammer_8bit;
},
function(){
const reroll_8bit = (() => {
  // 引き直しボタン　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#16622e", gm: "#2aa848", gb: "#74e87c",
    ds: "#7886a4", dm: "#c8d2e6", w: "#ffffff",
    p: "#282e42", r: "#dc2a32"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function rotPt(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }

  function arcArrow(cx, cy, R, a0, len) {
    for (let i = 0; i <= 26; i++) {
      const a = a0 + (i / 26) * len;
      dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R, "gm");
      dot(cx + Math.cos(a) * (R - 0.7), cy + Math.sin(a) * (R - 0.7), "gb");
      dot(cx + Math.cos(a) * (R + 0.7), cy + Math.sin(a) * (R + 0.7), "gd");
    }
    const at = a0 + len;
    const tx = -Math.sin(at), ty = Math.cos(at);
    const nx = Math.cos(at), ny = Math.sin(at);
    const hx = cx + nx * R, hy = cy + ny * R;
    for (let f = -0.5; f <= 1.8; f += 0.5) {
      const hw = 1.7 * Math.max(0, 1 - (f + 0.5) / 2.4);
      for (let s = -hw; s <= hw; s += 0.5) {
        dot(hx + tx * f + nx * s, hy + ty * f + ny * s, s < -0.4 ? "gb" : (s > 0.5 ? "gd" : "gm"));
      }
    }
  }

  const PIPS = {
    1: [[0, 0]],
    3: [[-1.7, -1.7], [0, 0], [1.7, 1.7]],
    4: [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]],
    5: [[-1.7, -1.7], [1.7, -1.7], [0, 0], [-1.7, 1.7], [1.7, 1.7]]
  };

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;

    arcArrow(c, c, 6.9, ph - Math.PI * 0.85, 2.0);
    arcArrow(c, c, 6.9, ph + Math.PI * 0.15, 2.0);

    const half = Math.floor(t / 24);
    const lu = (t % 24) / 24;
    const spin = lu < 0.55 ? Math.sin((lu / 0.55) * Math.PI * 0.5) * (Math.PI * 0.5) : 0;
    const face = [5, 1, 4, 3][(half * 2 + (lu >= 0.55 ? 1 : 0)) % 4];
    const hs = 3.4;

    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const [lx, ly] = rotPt(dx, dy, -spin);
        if (Math.abs(lx) <= hs && Math.abs(ly) <= hs) {
          let k = "w";
          if (lx > hs - 0.9 || ly > hs - 0.9) k = "ds";
          else if (lx + ly > 2.8) k = "dm";
          dot(c + dx, c + dy, k);
        } else if (dy > 0) {
          const [bx, by] = rotPt(dx, dy - 1, -spin);
          if (Math.abs(bx) <= hs && Math.abs(by) <= hs) dot(c + dx, c + dy, "ds");
        }
      }
    }

    const col = face === 1 ? "r" : "p";
    for (const [px, py] of PIPS[face]) {
      const [rx, ry] = rotPt(px, py, spin);
      dot(c + rx, c + ry, col);
      if (face === 1) {
        dot(c + rx + 1, c + ry, col); dot(c + rx - 1, c + ry, col);
        dot(c + rx, c + ry + 1, col); dot(c + rx, c + ry - 1, col);
      }
    }
    return canvas;
  };
})();
return reroll_8bit;
},
function(){
const battletimer_8bit = (() => {
  // 制限タイマー　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    nd: "#1a2652", nm: "#2a3e7e", nb: "#5272c0", ns: "#8aace8",
    fd: "#141a34",
    rd: "#921620", rm: "#e02c30", rb: "#ff7660",
    hs: "#b8cae2", w: "#ffffff"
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
    const c = 11, cy = 12, R = 8.2;

    // 上部のストップウォッチ竜頭
    for (let dx = -2; dx <= 2; dx++) dot(c + dx, 2, dx < 0 ? "ns" : "nb");
    dot(c - 1, 3, "nb"); dot(c, 3, "nm"); dot(c + 1, 3, "nd");

    const remain = 1 - u;
    const urgent = remain < 0.30 && (t % 4 < 2);
    const handA = -Math.PI / 2 + u * TAU;

    // 濃紺の丸枠と縮む赤い残量弧
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.52 + dy * 0.7) / R;
        let k = "fd";
        if (d > R - 1.9) {
          k = lit > 0.3 ? "ns" : (lit > 0.08 ? "nb" : (lit < -0.32 ? "nd" : "nm"));
        } else {
          const frac = ((Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU) / TAU;
          if (frac >= u && d > 1.0) {
            k = urgent ? (d > R - 3.0 ? "rb" : "rm") : (d > R - 3.0 ? "rb" : (dy > 2 ? "rd" : "rm"));
          }
        }
        dot(x, y, k);
      }
    }

    // 4方向の目盛り
    dot(c, cy - 5, "hs"); dot(c, cy + 5, "hs");
    dot(c - 5, cy, "hs"); dot(c + 5, cy, "hs");

    // 右回りする白い指針
    const ca = Math.cos(handA), sa = Math.sin(handA);
    for (let r = 0; r <= 5.2; r += 0.5) dot(c + ca * r, cy + sa * r, "w");
    dot(c, cy, "w");
    return canvas;
  };
})();
return battletimer_8bit;
}
]);
