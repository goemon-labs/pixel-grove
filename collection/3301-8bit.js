window.pixelBatch("3301-8bit",[
function(){
const spinningslash_8bit = (() => {
  // 回転斬りの軌跡　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c4a80",
    m: "#2e86cc",
    c: "#62cef6",
    s: "#c2f4ff",
    w: "#ffffff"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const rank = { d: 1, m: 2, c: 3, s: 4, w: 5 };
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(null);
    const cx = 10.5, cy = 10.5;
    const head = u * TAU - 0.5;
    const rx = 7.4, ry = 5.0;

    // 内側の細い残響リング
    for (let i = 0; i <= 36; i++) {
      const p = i / 36;
      const a = head - (1 - p) * TAU * 0.65;
      const x = cx + Math.cos(a) * rx * 0.62;
      const y = cy + Math.sin(a) * ry * 0.62;
      if (p > 0.2) setPx(x, y, p > 0.72 ? "s" : p > 0.45 ? "c" : "d");
    }

    // 主軌跡（水平円環の鋭い斬撃）
    for (let i = 0; i <= 64; i++) {
      const p = i / 64;
      const a = head - (1 - p) * TAU * 0.90;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = cx + ca * rx;
      const y = cy + sa * ry;
      const env = p < 0.85 ? p / 0.85 : Math.sin(((1 - p) / 0.15) * Math.PI * 0.5);
      const r = 0.5 + env * (1.2 + sa * 0.25);
      dot(x, y, r, "d");
      if (p > 0.20) dot(x + ca * 0.2, y + sa * 0.2, r * 0.82, "m");
      if (p > 0.36) dot(x + ca * 0.35, y + sa * 0.3, r * 0.64, "c");
      if (p > 0.56) setPx(x + ca * 0.5, y + sa * 0.35, "s");
      if (p > 0.74) setPx(x + ca * 0.55, y + sa * 0.4, "w");
    }

    // 先端の閃光十字
    const hx = Math.round(cx + Math.cos(head) * rx);
    const hy = Math.round(cy + Math.sin(head) * ry);
    const g = Math.sin(u * TAU * 3) > 0 ? 2 : 1;
    setPx(hx, hy, "w");
    for (let k = -g; k <= g; k++) {
      if (k !== 0) {
        const col = Math.abs(k) === 1 ? "s" : "c";
        setPx(hx + k, hy, col);
        setPx(hx, hy + k, col);
      }
    }

    // 飛び散る火花粒
    for (let i = 0; i < 4; i++) {
      const pp = (u * 2 + i * 0.25) % 1;
      const a = head - 0.35 - i * 0.55 - pp * 0.2;
      const sx = cx + Math.cos(a) * (rx + 0.9 + pp * 0.7);
      const sy = cy + Math.sin(a) * (ry + 0.7 + pp * 0.5);
      setPx(sx, sy, pp < 0.4 ? "w" : pp < 0.75 ? "s" : "c");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return spinningslash_8bit;
},
function(){
const upperslash_8bit = (() => {
  // 斬り上げの弧　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#16348a",
    m: "#2466d6",
    c: "#52aefa",
    s: "#b0e2ff",
    w: "#ffffff"
  };
  const rank = { d: 1, m: 2, c: 3, s: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  function arcPt(s) {
    // 左下から右上へ鋭く跳ね上がる三日月弧
    const a = 1.88 - s * 1.98;
    return [4.2 + Math.cos(a) * 11.4, 7.6 + Math.sin(a) * 10.6];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * Math.PI * 2;
    buf.fill(null);

    // 常に三日月弧を保ちつつ、光の波が下から右上へ駆け上がる
    const lead = (u * 1.15) % 1;
    const tailS = 0.02 + (0.5 - 0.5 * Math.cos(ph)) * 0.14;
    const headS = 0.98 - (0.5 - 0.5 * Math.cos(ph + Math.PI)) * 0.10;
    const span = headS - tailS;

    for (let i = 0; i <= 56; i++) {
      const p = i / 56;
      const s = tailS + p * span;
      const [x, y] = arcPt(s);
      const pulse = 0.5 + 0.5 * Math.cos((p - lead) * Math.PI * 2);
      const taper = Math.sin(Math.pow(p, 0.72) * Math.PI);
      const w = 0.45 + taper * (1.85 + pulse * 0.65);
      dot(x, y, w, "d");
      dot(x - 0.2, y - 0.2, w * 0.80, "m");
      if (p > 0.14) dot(x + 0.2, y - 0.15, w * 0.62, "c");
      if (p > 0.28 || pulse > 0.65) dot(x + 0.4, y - 0.2, w * 0.42, "s");
      if (pulse > 0.75 || p > 0.68) setPx(x + 0.5, y - 0.25, "w");
    }

    // 軌跡の周囲に散る光の破片
    for (let i = 0; i < 3; i++) {
      const sp = ((u + i * 0.33) % 1) * 0.85 + 0.1;
      const [bx, by] = arcPt(sp);
      setPx(bx + (i % 2 ? 1.8 : -1.8), by - 1.2, i === 0 ? "w" : "s");
    }

    // 右上先端の強い閃光
    const [hx, hy] = arcPt(headS);
    const rx = Math.round(hx), ry = Math.round(hy);
    const gLen = Math.sin(ph * 2) > 0 ? 3 : 2;
    setPx(rx, ry, "w");
    for (let k = -gLen; k <= gLen; k++) {
      if (k === 0) continue;
      const col = Math.abs(k) === 1 ? "s" : "c";
      setPx(rx + k, ry, col);
      setPx(rx, ry + k, col);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return upperslash_8bit;
},
function(){
const flameslash_8bit = (() => {
  // 炎を纏う斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#7a1216",
    r: "#c42418",
    o: "#ee5618",
    a: "#fc9822",
    y: "#ffd644",
    w: "#ffffee"
  };
  const rank = { d: 1, r: 2, o: 3, a: 4, y: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  function arcPt(s) {
    // 左上から右下へ薙ぐ大きな炎の斬撃弧
    const a = -2.18 + s * 2.15;
    return [4.2 + Math.cos(a) * 12.2 + s * 0.8, 16.0 + Math.sin(a) * 12.2];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 炎の軌跡を保ちながら白熱波が左上→右下へ駆け抜ける
    const lead = u;
    const tailS = 0.04;
    const headS = 0.96;

    for (let i = 0; i <= 56; i++) {
      const p = i / 56;
      const s = tailS + p * (headS - tailS);
      const [x, y] = arcPt(s);
      const wave = 0.5 + 0.5 * Math.cos((p - lead) * TAU);
      const flick = Math.sin(s * 14 - ph * 3) * 0.4;
      const w = 0.5 + Math.sin(Math.pow(p, 0.65) * Math.PI) * (2.0 + wave * 0.7);
      dot(x, y, w + 0.25, "d");
      dot(x, y - flick * 0.35, w, "r");
      dot(x + 0.2, y + 0.1, w * 0.78, "o");
      if (p > 0.12) dot(x + 0.3, y + 0.15, w * 0.56, "a");
      if (p > 0.28 || wave > 0.65) dot(x + 0.4, y + 0.2, w * 0.38, "y");
      if (wave > 0.82 && w > 1.2) setPx(x + 0.4, y + 0.2, "w");
      if (i % 8 === 0 && p > 0.12 && p < 0.86) {
        setPx(x - 1.2, y - 1.2 - (Math.sin(ph * 2 + i) > 0 ? 1 : 0), "o");
      }
    }

    // 軌跡に沿う火の粉
    for (let i = 0; i < 4; i++) {
      const lp = (u * 2 + i * 0.25) % 1;
      const [bx, by] = arcPt(0.18 + i * 0.22);
      setPx(bx + (i % 2 ? 1.5 : -1.5) * lp, by - lp * 2.1, lp < 0.4 ? "y" : lp < 0.75 ? "o" : "r");
    }

    // 右下先端の閃光
    const [hx, hy] = arcPt(headS);
    const rx = Math.round(hx), ry = Math.round(hy);
    const gl = Math.sin(ph * 2) > 0 ? 2 : 1;
    setPx(rx, ry, "w");
    for (let k = -gl; k <= gl; k++) {
      if (k !== 0) {
        setPx(rx + k, ry, Math.abs(k) === 1 ? "y" : "a");
        setPx(rx, ry + k, Math.abs(k) === 1 ? "y" : "o");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return flameslash_8bit;
},
function(){
const frostslash_8bit = (() => {
  // 氷結の斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#225894",
    m: "#3e98de",
    c: "#7cd4fa",
    s: "#c2f0ff",
    w: "#ffffff"
  };
  const rank = { d: 1, m: 2, c: 3, s: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  function arcPt(p) {
    // 左から右へ横切る鋭い氷の斬撃弧
    const x = 3.0 + p * 14.8;
    const y = 14.4 - Math.sin(p * Math.PI) * 8.2 - p * 0.4;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 鋭い氷弧を保ちながら閃光波が左→右へ走る
    for (let i = 0; i <= 56; i++) {
      const p = i / 56;
      const [x, y] = arcPt(p);
      const pulse = 0.5 + 0.5 * Math.cos((p - u) * TAU);
      const w = 0.45 + Math.sin(Math.pow(p, 0.7) * Math.PI) * (1.8 + pulse * 0.55);
      dot(x, y, w, "d");
      dot(x, y - 0.15, w * 0.78, "m");
      if (p > 0.12) dot(x, y - 0.35, w * 0.58, "c");
      if (p > 0.25 || pulse > 0.65) setPx(x, y - 0.45, "s");
      if (pulse > 0.76 && w > 1.0) setPx(x, y - 0.5, "w");
    }

    // 縁から弾け飛ぶ尖った氷晶粒
    const shards = [
      [0.18, -0.5, -2.5], [0.42, 0.2, 2.8], [0.58, -0.3, -2.8],
      [0.74, 0.6, 2.5], [0.32, -1.0, 2.4]
    ];
    for (let i = 0; i < shards.length; i++) {
      const [sp, ox, oy] = shards[i];
      const lp = (u * 2 + i * 0.2) % 1;
      const [bx, by] = arcPt(sp);
      const sx = Math.round(bx + ox * (0.6 + lp));
      const sy = Math.round(by + oy * (0.5 + lp * 0.8));
      setPx(sx, sy, lp < 0.45 ? "w" : "s");
      if (i % 2 === 0 && lp < 0.65) {
        setPx(sx + 1, sy, "c");
        setPx(sx, sy + (oy > 0 ? 1 : -1), "m");
      }
    }

    // 右端の氷閃光十字
    const [hx, hy] = arcPt(0.96);
    const rx = Math.round(hx), ry = Math.round(hy);
    const g = Math.sin(ph * 2) > 0 ? 2 : 1;
    setPx(rx, ry, "w");
    for (let k = -g; k <= g; k++) {
      if (k !== 0) {
        setPx(rx + k, ry, Math.abs(k) === 1 ? "s" : "c");
        setPx(rx, ry + k, Math.abs(k) === 1 ? "s" : "c");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return frostslash_8bit;
},
function(){
const thunderslash_8bit = (() => {
  // 雷光の疾風斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#8a4c10",
    g: "#e09816",
    y: "#fcd42a",
    l: "#fff686",
    c: "#b0e2ff",
    w: "#ffffff"
  };
  const rank = { b: 1, g: 2, y: 3, l: 4, c: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function seg(x0, y0, x1, y1, r, k) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(x + dx, y + dy, k);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = (t / 3) | 0;
    const flash = t % 12 < 3;
    buf.fill(null);

    const j = (k) => (((step * 7 + k * 13) % 3) - 1) * 0.7;
    const pts = [
      [3, 18],
      [6.5 + j(1), 13.5 + j(2)],
      [9.5 + j(3), 14.5 + j(4)],
      [11.5 + j(5), 9.0 + j(6)],
      [14.5 + j(7), 9.5 + j(8)],
      [18, 3]
    ];

    // 稲妻本体（斜め左下→右上ジグザグ）
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      seg(x0, y0, x1, y1, 1.35, "b");
      seg(x0, y0, x1, y1, 1.0, "g");
      seg(x0, y0, x1, y1, 0.7, "y");
      seg(x0, y0, x1, y1, 0.35, flash ? "w" : "l");
    }

    // 外周の電撃スパーク枝
    const b1 = step % 2 === 0 ? [[6, 13], [4, 10]] : [[7, 13], [9, 10]];
    const b2 = step % 2 === 0 ? [[13, 9], [16, 12]] : [[12, 9], [14, 13]];
    const b3 = step % 2 === 0 ? [[11, 9], [9, 5]] : [[13, 7], [11, 4]];
    for (const [a, b] of [b1, b2, b3]) {
      seg(a[0], a[1], b[0], b[1], 0.35, flash ? "w" : "c");
      setPx(b[0], b[1], "w");
    }

    // 右上先端の閃光
    setPx(18, 3, "w");
    setPx(17, 3, "l"); setPx(19, 3, "y");
    setPx(18, 2, "l"); setPx(18, 4, "y");
    // 飛び散る小火花
    setPx(4 + (step % 3), 15 - (step % 2), "c");
    setPx(15 - (step % 2), 13 + (step % 3), "y");
    setPx(12 + (step % 2), 4 + (step % 2), "w");

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return thunderslash_8bit;
},
function(){
const darkslash_8bit = (() => {
  // 漆黒の闇斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c102e",
    p: "#3c1a5e",
    v: "#702ea2",
    d: "#981634",
    r: "#e02648",
    h: "#ff869a"
  };
  const rank = { k: 1, p: 2, v: 3, d: 4, r: 5, h: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  function arcPt(s) {
    // 左から右へ弧を描く漆黒の刃跡
    const x = 3.0 + s * 15.0;
    const y = 13.8 - Math.sin(s * Math.PI) * 8.4 - s * 1.2;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 軌跡下からほどける黒紫の煙片
    for (let i = 0; i < 4; i++) {
      const lp = (u * 1.5 + i * 0.25) % 1;
      const sx = 5.5 + i * 3.1 + Math.sin(ph + i * 2) * 0.7;
      const sy = 12.2 + lp * 4.2;
      dot(sx, sy, lp < 0.6 ? 1.15 : 0.65, lp < 0.4 ? "p" : "k");
      if (lp < 0.35) setPx(sx, sy, "v");
    }

    // 漆黒の斬撃弧と真紅の鋭い上縁（常に全幅で魅せつつ光が走る）
    for (let i = 0; i <= 56; i++) {
      const p = i / 56;
      const [x, y] = arcPt(p);
      const pulse = 0.5 + 0.5 * Math.cos((p - u) * TAU);
      const w = 0.5 + Math.sin(Math.pow(p, 0.72) * Math.PI) * (2.3 + pulse * 0.45);
      dot(x, y + 0.45, w, "k");
      dot(x, y + 0.15, w * 0.80, "p");
      if (p > 0.2 && pulse > 0.5) setPx(x - 0.3, y + 0.5, "v");
      const ex = x + 0.2, ey = y - w * 0.68;
      setPx(ex, ey + 0.45, "d");
      setPx(ex, ey, p > 0.32 || pulse > 0.55 ? "r" : "d");
      if (pulse > 0.72) setPx(ex, ey - 0.1, "h");
    }

    // 右先端の赤い閃き
    const [hx, hy] = arcPt(0.96);
    const rx = Math.round(hx), ry = Math.round(hy);
    const gl = Math.sin(ph * 2) > 0 ? 2 : 1;
    setPx(rx, ry, "h");
    for (let k = -gl; k <= gl; k++) {
      if (k !== 0) {
        setPx(rx + k, ry, Math.abs(k) === 1 ? "r" : "d");
        setPx(rx, ry + k, Math.abs(k) === 1 ? "r" : "d");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return darkslash_8bit;
},
function(){
const hammercrush_8bit = (() => {
  // 重撃の粉砕衝撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#5c524e",
    m: "#8a7e76",
    l: "#c2b6a8",
    o: "#e07c1a",
    g: "#ffce44",
    y: "#fff4a2",
    w: "#ffffff"
  };
  const rank = { o: 1, g: 2, y: 3, w: 4, s: 5, m: 6, l: 7 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function dot(cx, cy, r, k) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, k);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.25) % 1;
    const burst = Math.sin(u * Math.PI);
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 放射状の衝撃スパイク
    const rays = 8;
    for (let r = 0; r < rays; r++) {
      const a = (r / rays) * TAU + 0.2;
      const len = (4.6 + (r % 2) * 1.4) + burst * 2.2;
      for (let i = 0; i <= 14; i++) {
        const p = i / 14;
        const px = cx + Math.cos(a) * p * len;
        const py = cy + Math.sin(a) * p * len;
        const w = (1 - p) * 1.65 + 0.25;
        dot(px, py, w, "o");
        if (p < 0.85) dot(px, py, w * 0.65, "g");
        if (p < 0.62) setPx(px, py, "y");
      }
    }

    // 中央の閃光核
    const core = 2.6 + burst * 1.4;
    dot(cx, cy, core + 0.8, "o");
    dot(cx, cy, core + 0.2, "g");
    dot(cx, cy, core - 0.5, "y");
    dot(cx, cy, Math.max(0.8, core - 1.3), "w");

    // 飛び散る小石片
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.5;
      const d = 5.4 + burst * 2.5 + (i % 2) * 0.6;
      const rx = Math.round(cx + Math.cos(a) * d);
      const ry = Math.round(cy + Math.sin(a) * d);
      setPx(rx, ry, "s");
      setPx(rx - 1, ry, "m");
      setPx(rx, ry - 1, "l");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return hammercrush_8bit;
},
function(){
const counterburst_8bit = (() => {
  // 反撃の衝撃波　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#204a92",
    m: "#3e8ae0",
    c: "#7ac6f8",
    s: "#c4eaff",
    w: "#ffffff"
  };
  const rank = { d: 1, m: 2, c: 3, s: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function diamondRing(cx, cy, r, th, k) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = Math.abs(x - cx) + Math.abs(y - cy);
        if (d <= r + th && d >= r - th) setPx(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.35) % 1;
    const wave = Math.sin(u * Math.PI);
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 外へ弾け広がる鋭い菱形波紋
    const R = 5.4 + wave * 3.1;
    diamondRing(cx, cy, R, 1.35, "d");
    diamondRing(cx, cy, R, 0.85, "m");
    diamondRing(cx, cy, R - 0.1, 0.45, "c");

    // 内側の蒼銀光波
    const R2 = Math.max(2.6, R - 3.0);
    diamondRing(cx, cy, R2, 0.9, "c");
    diamondRing(cx, cy, R2, 0.45, "s");

    // 四方へ突き抜ける鋭いクロス閃光
    const arm = Math.round(6 + wave * 2.5);
    for (let k = -arm; k <= arm; k++) {
      const a = Math.abs(k);
      const col = a <= 2 ? "w" : a <= 4 ? "s" : a <= 6 ? "c" : "m";
      setPx(cx + k, cy, col);
      setPx(cx, cy + k, col);
      if (a <= 2) {
        setPx(cx + k, cy - 1, "s");
        setPx(cx + k, cy + 1, "s");
        setPx(cx - 1, cy + k, "s");
        setPx(cx + 1, cy + k, "s");
      }
    }
    // 斜めの小さな火花
    const dl = 3 + (wave > 0.5 ? 1 : 0);
    for (let k = 1; k <= dl; k++) {
      const col = k === 1 ? "w" : k === 2 ? "s" : "c";
      setPx(cx + k, cy + k, col);
      setPx(cx - k, cy + k, col);
      setPx(cx + k, cy - k, col);
      setPx(cx - k, cy - k, col);
    }

    // 中心の蒼白い火花核
    setPx(10, 10, "w"); setPx(11, 10, "w");
    setPx(10, 11, "w"); setPx(11, 11, "w");

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return counterburst_8bit;
},
function(){
const healcircle_8bit = (() => {
  // 治癒の魔法陣　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#186042",
    m: "#2aa466",
    g: "#58e080",
    l: "#acf898",
    y: "#e2ffc6",
    w: "#fffff4"
  };
  const rank = { d: 1, m: 2, g: 3, l: 4, y: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function ring(cx, cy, rx, ry, th, k) {
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      if (th <= 0.6) setPx(x, y, k);
      else {
        setPx(x, y, k);
        setPx(x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.55, k);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5, cy = 12.8;
    buf.fill(null);

    // 斜め上から見た二重円
    ring(cx, cy, 8.2, 4.9, 1.0, "d");
    ring(cx, cy, 8.0, 4.7, 0.4, "g");
    ring(cx, cy, 5.4, 3.2, 0.8, "m");
    ring(cx, cy, 5.2, 3.0, 0.4, "l");

    // 逆回転する外周の光点
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * TAU;
      setPx(cx + Math.cos(a) * 6.8, cy + Math.sin(a) * 4.0, k % 2 ? "l" : "w");
    }

    // 中央の花十字紋（逆回転）
    for (let k = 0; k < 4; k++) {
      const a = -ph + k * (TAU / 4);
      for (let r = 1; r <= 5; r++) {
        const x = cx + Math.cos(a) * r * 0.95;
        const y = cy + Math.sin(a) * r * 0.58;
        setPx(x, y, r < 3 ? "w" : r < 4 ? "y" : "g");
      }
    }
    setPx(10, 13, "w"); setPx(11, 13, "w");
    setPx(10, 12, "y"); setPx(11, 12, "y");

    // ふわりと昇る黄緑の光粒
    const motes = [
      [-5.5, 0.0], [-2.5, 0.36], [0.5, 0.68], [3.5, 0.18], [6.0, 0.52]
    ];
    for (let i = 0; i < motes.length; i++) {
      const [ox, off] = motes[i];
      const mp = (u + off) % 1;
      const mx = cx + ox + Math.sin(mp * TAU + i) * 0.6;
      const my = cy + 0.5 - mp * 9.8;
      setPx(mx, my, mp < 0.35 ? "w" : mp < 0.7 ? "l" : "g");
      if (i % 2 === 0 && mp < 0.55) setPx(mx, my + 1, "m");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return healcircle_8bit;
},
function(){
const summoncircle_8bit = (() => {
  // 召喚の魔法陣　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#621234",
    r: "#ba1e44",
    p: "#f65472",
    v: "#6822a6",
    l: "#b056f6",
    s: "#f2ceff",
    w: "#ffffff"
  };
  const rank = { d: 1, r: 2, p: 3, v: 4, l: 5, s: 6, w: 7 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function seg(x0, y0, x1, y1, k) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      setPx(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, k);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5, cy = 14.0;
    const rx = 8.0, ry = 4.4;
    buf.fill(null);

    // 真紅の外周円陣
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      setPx(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, "d");
      setPx(cx + Math.cos(a) * (rx - 0.7), cy + Math.sin(a) * (ry - 0.4), "r");
      if (i % 6 === 0) setPx(cx + Math.cos(a) * (rx - 0.35), cy + Math.sin(a) * (ry - 0.2), "p");
    }

    // 回転する五芒星
    const verts = [];
    for (let k = 0; k < 5; k++) {
      const a = ph * 0.5 + k * (TAU / 5) - Math.PI * 0.5;
      verts.push([cx + Math.cos(a) * 6.4, cy + Math.sin(a) * 3.5]);
    }
    for (let k = 0; k < 5; k++) {
      const a = verts[k], b = verts[(k + 2) % 5];
      seg(a[0], a[1], b[0], b[1], "r");
    }

    // 頂点から立ち昇る紫の細い光柱
    for (let k = 0; k < 5; k++) {
      const [vx, vy] = verts[k];
      const pp = (u + k * 0.2) % 1;
      const h = 3.5 + Math.sin(pp * Math.PI) * 7.8;
      for (let y = 0; y <= h; y++) {
        const py = vy - y;
        const col = y < 1.5 ? "w" : y < h * 0.45 ? "s" : y < h * 0.75 ? "l" : "v";
        setPx(vx, py, col);
      }
      setPx(vx, vy, "w");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return summoncircle_8bit;
}
]);
