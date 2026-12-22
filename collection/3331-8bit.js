window.pixelBatch("3331-8bit",[
function(){
const frostnova_8bit = (() => {
  // 極寒の氷結波紋　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#225898",
    m: "#449ee2",
    c: "#86d8fc",
    s: "#caf4ff",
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
    const u = (t / N + 0.45) % 1;
    const wave = Math.sin(u * Math.PI);
    const cx = 10.5, cy = 11.0;
    const rx = 6.2 + wave * 2.4;
    const ry = 4.0 + wave * 1.5;
    buf.fill(null);

    // 六角形のくっきりした氷輪（外縁を濃い青で締める）
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    for (let k = 0; k < 6; k++) {
      const a = pts[k], b = pts[(k + 1) % 6];
      seg(a[0], a[1], b[0], b[1], 1.1, "d");
      seg(a[0], a[1], b[0], b[1], 0.55, "m");
      seg(cx, cy, a[0], a[1], 1.05, "d");
      seg(cx, cy, a[0], a[1], 0.65, "c");
      setPx(a[0], a[1], "w");
    }

    // 中心の氷結晶核
    seg(cx - 1.5, cy, cx + 1.5, cy, 1.05, "m");
    setPx(10, 11, "w"); setPx(11, 11, "w");
    setPx(10, 10, "s"); setPx(11, 12, "s");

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
return frostnova_8bit;
},
function(){
const sleepbubbles_8bit = (() => {
  // 眠りの夢泡エフェクト　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#626cba",
    b: "#92b2f0",
    v: "#c2acf6",
    s: "#e0f0ff",
    w: "#ffffff",
    g: "#fff0ae"
  };
  const rank = { d: 1, b: 2, v: 3, s: 4, w: 5, g: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function bubble(cx, cy, r) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist <= r) {
          if (dist >= r - 0.95) setPx(cx + dx, cy + dy, dy > 0 ? "d" : dx < 0 ? "b" : "v");
          else setPx(cx + dx, cy + dy, (dx + dy) < 0 ? "s" : "v");
        }
      }
    }
    setPx(cx - r * 0.42, cy - r * 0.42, "w");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // ゆらゆら斜め上へ漂う三つの夢泡
    const list = [
      { bx: 6.5, by: 15.0, r: 3.1, off: 0.0 },
      { bx: 12.2, by: 10.6, r: 3.6, off: 0.35 },
      { bx: 15.4, by: 6.4, r: 2.3, off: 0.7 }
    ];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const sw = Math.sin(ph + b.off * TAU) * 1.1;
      const dy = Math.cos(ph + b.off * TAU) * 1.2;
      bubble(b.bx + sw, b.by + dy, b.r);
    }

    // 夢の小さな星粒
    const stars = [[4.5, 7.5, 0], [16.5, 14.5, 1], [8.5, 4.5, 2]];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, off] = stars[i];
      const blink = Math.sin(ph * 2 + off * 2.1);
      if (blink > -0.3) {
        setPx(sx, sy, i === 0 ? "g" : "w");
        if (blink > 0.35) {
          setPx(sx - 1, sy, "d"); setPx(sx + 1, sy, "d");
          setPx(sx, sy - 1, "b"); setPx(sx, sy + 1, "b");
        }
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
return sleepbubbles_8bit;
},
function(){
const confuseorbit_8bit = (() => {
  // 混乱のくるくる星　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#a46c18",
    d: "#e4a824",
    y: "#fed43a",
    l: "#fff286",
    w: "#fffff6"
  };
  const rank = { b: 1, d: 2, y: 3, l: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function star(cx, cy, front) {
    const rx = Math.round(cx), ry = Math.round(cy);
    setPx(rx, ry, front ? "w" : "l");
    setPx(rx - 1, ry, front ? "l" : "y");
    setPx(rx + 1, ry, front ? "l" : "y");
    setPx(rx, ry - 1, front ? "l" : "y");
    setPx(rx, ry + 1, front ? "l" : "y");
    setPx(rx - 2, ry, "b"); setPx(rx + 2, ry, "b");
    setPx(rx, ry - 2, "b"); setPx(rx, ry + 2, "b");
    if (front) {
      setPx(rx - 1, ry - 1, "y"); setPx(rx + 1, ry - 1, "y");
      setPx(rx - 1, ry + 1, "d"); setPx(rx + 1, ry + 1, "d");
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5, cy = 10.5;
    const rx = 7.4, ry = 4.0;
    const tilt = -0.22;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    buf.fill(null);

    function orbitPt(a) {
      const ex = Math.cos(a) * rx;
      const ey = Math.sin(a) * ry;
      return [cx + ex * ct - ey * st, cy + ex * st + ey * ct];
    }

    // 細い琥珀色の楕円軌道（破線気味にして星を際立たせる）
    for (let i = 0; i < 48; i++) {
      if (i % 4 === 3) continue;
      const a = (i / 48) * TAU;
      const [x, y] = orbitPt(a);
      setPx(x, y, Math.sin(a) > 0 ? "d" : "b");
    }

    // 追いかけ合う三つのくるくる小星
    for (let k = 0; k < 3; k++) {
      const a = ph + k * (TAU / 3) + 0.4;
      const front = Math.sin(a) > 0.15;
      const [sx, sy] = orbitPt(a);
      for (let tr = 1; tr <= 2; tr++) {
        const [tx, ty] = orbitPt(a - tr * 0.22);
        setPx(tx, ty, tr === 1 ? "y" : "d");
      }
      star(sx, sy, front);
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
return confuseorbit_8bit;
},
function(){
const poisondrips_8bit = (() => {
  // 滴る毒液エフェクト　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#441662",
    p: "#882eb8",
    l: "#c260e8",
    g: "#3ea42a",
    v: "#88e834",
    w: "#deffa8"
  };
  const rank = { d: 1, p: 2, l: 3, g: 4, v: 5, w: 6 };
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
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5;
    buf.fill(null);

    // 上部のぷくりと膨らむ毒玉
    const swell = u < 0.45 ? u / 0.45 : Math.max(0, 1 - (u - 0.45) * 3);
    const topR = 2.4 + swell * 1.1;
    dot(cx, 5.5, topR, "d");
    dot(cx, 5.3, topR * 0.78, "p");
    dot(cx + 0.3, 5.2, topR * 0.52, "g");
    setPx(cx + 0.3, 4.6, "v");
    setPx(cx - 0.8, 4.3, "w");

    // 滴り落ちる毒しずく
    const dp = (u + 0.3) % 1;
    const dy = 6.5 + dp * 10.5;
    dot(cx, dy, 1.5, "d");
    dot(cx, dy - 0.3, 1.0, "v");
    setPx(cx, dy - 1.5, "p");
    setPx(cx - 0.4, dy - 0.5, "w");

    // 下部の毒だまりと弾ける二つの紫泡
    for (let x = 4; x <= 17; x++) {
      const dist = Math.abs(x - cx) / 6.5;
      if (dist <= 1.0) {
        setPx(x, 18, dist > 0.75 ? "d" : "p");
        setPx(x, 17, dist > 0.8 ? "d" : dist < 0.45 ? "v" : "g");
        if (dist < 0.65) setPx(x, 16, dist < 0.3 ? "g" : "p");
      }
    }
    const b1 = Math.sin(ph) * 0.5 + 0.5;
    const b2 = Math.sin(ph + 2.4) * 0.5 + 0.5;
    dot(6.5, 16.0 - b1 * 2.2, 1.0 + b1 * 0.7, "p");
    setPx(6.2, 15.6 - b1 * 2.2, "l");
    dot(14.5, 16.2 - b2 * 2.0, 0.9 + b2 * 0.6, "v");
    setPx(14.2, 15.8 - b2 * 2.0, "w");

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
return poisondrips_8bit;
},
function(){
const burnsparks_8bit = (() => {
  // 燃え移る火傷炎　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#861616",
    r: "#ce2e16",
    o: "#f46c18",
    a: "#feb226",
    g: "#ffe45c",
    w: "#fffacc"
  };
  const rank = { d: 1, r: 2, o: 3, a: 4, g: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function flame(bx, by, h, hw, sway) {
    const rows = Math.ceil(h);
    for (let j = 0; j <= rows; j++) {
      const p = j / rows;
      const y = by - j;
      const cx = bx + Math.sin(p * Math.PI * 1.4) * sway;
      const w = hw * Math.sin((1 - p * 0.85) * Math.PI * 0.72);
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const d = Math.abs(x - cx) / Math.max(0.5, w);
        let col = d > 0.78 || p > 0.82 ? "d" : d > 0.52 || p > 0.60 ? "r" : d > 0.25 || p > 0.36 ? "o" : "a";
        if (p < 0.30 && d < 0.35) col = "g";
        if (p < 0.16 && d < 0.2) col = "w";
        setPx(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 交互に高く揺らめく三つの火炎片
    flame(5.5, 17.5, 8.8 + Math.sin(ph * 2) * 2.0, 2.4, Math.cos(ph * 2) * 0.8);
    flame(10.5, 18.2, 12.6 + Math.sin(ph * 2 + 2.1) * 2.2, 3.0, Math.sin(ph * 3) * 0.9);
    flame(15.5, 17.5, 9.2 + Math.sin(ph * 2 + 4.2) * 2.0, 2.4, Math.cos(ph * 2 + 1) * 0.8);

    // 上端から舞い散る赤い火の粉
    for (let i = 0; i < 4; i++) {
      const sp = (u + i * 0.25) % 1;
      const sx = 5 + i * 3.8 + Math.sin(sp * TAU + i) * 0.8;
      const sy = 10.0 - sp * 7.0;
      setPx(sx, sy, sp < 0.4 ? "g" : sp < 0.75 ? "o" : "r");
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
return burnsparks_8bit;
},
function(){
const stunbolts_8bit = (() => {
  // 痺れの電撃スパーク　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#925a12",
    d: "#e8a81c",
    y: "#feda34",
    l: "#fff698",
    w: "#ffffff"
  };
  const rank = { b: 1, d: 2, y: 3, l: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function bolt(pts, bright) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        setPx(x, y + 1, "b");
        setPx(x - 0.5, y, "d");
        setPx(x + 0.5, y, "y");
        setPx(x, y, bright ? "w" : "l");
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const st = (t / 3) | 0;
    const j = (k) => ((st * 5 + k * 7) % 3) - 1;
    buf.fill(null);

    // 三か所で交互に弾けるギザギザ電撃
    bolt([
      [3, 7 + j(1)], [7, 10 + j(2)], [10, 8], [13, 12 + j(3)], [18, 9 + j(4)]
    ], st % 3 === 0);

    bolt([
      [4, 15 + j(5)], [8, 13], [11, 16 + j(6)], [15, 14]
    ], st % 3 === 1);

    bolt([
      [11, 4], [14 + j(7), 6], [17, 5 + j(8)]
    ], st % 3 === 2);

    // 瞬き続ける小さな白い火花粒
    setPx(5 + (st % 2), 4 + (st % 3), "w");
    setPx(17 - (st % 3), 16, "l");
    setPx(3, 11 + (st % 2), "y");
    setPx(18, 14 - (st % 2), "w");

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
return stunbolts_8bit;
},
function(){
const speedafterimage_8bit = (() => {
  // 加速の疾風リング　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2466a8",
    c: "#4eb2ec",
    s: "#a2e4ff",
    w: "#ffffff"
  };
  const rank = { d: 1, c: 2, s: 3, w: 4 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function windRing(cx, cy, rx, ry, hi) {
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      setPx(x, y, hi ? "d" : "c");
      setPx(x + 0.5, y, hi ? "c" : "s");
      if (Math.cos(a) > 0.15) setPx(x + 0.8, y, hi ? "w" : "s");
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(null);

    // 水平の白い速度線（左へ吹き抜ける）
    const lines = [
      { y: 5, len: 10, off: 0.1 },
      { y: 8, len: 14, off: 0.4 },
      { y: 12, len: 12, off: 0.7 },
      { y: 15, len: 11, off: 0.25 },
      { y: 17, len: 8, off: 0.85 }
    ];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const p = (u * 2 + ln.off) % 1;
      const x0 = Math.max(2, Math.round(14 - p * 12));
      const x1 = Math.min(18, x0 + Math.round(ln.len * 0.5));
      for (let x = x0; x <= x1; x++) {
        setPx(x, ln.y, x > x1 - 2 ? "w" : x > x0 + 2 ? "s" : "c");
      }
    }

    // 三連の疾風リング（後ろへ流れ去る）
    for (let r = 0; r < 3; r++) {
      const rp = (u + r * 0.333) % 1;
      const rx = 15.8 - rp * 9.0;
      const sc = 0.65 + (1 - rp) * 0.35;
      windRing(rx, 10.5, 2.2 * sc, 5.8 * sc, r === 0 || rp < 0.35);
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
return speedafterimage_8bit;
},
function(){
const drainlink_8bit = (() => {
  // 生命吸収の光線　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#7a1226",
    r: "#c6203a",
    p: "#f4586c",
    l: "#ffb2bc",
    w: "#fffff8"
  };
  const rank = { d: 1, r: 2, p: 3, l: 4, w: 5 };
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
    const u = t / N;
    const ph = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    buf.fill(null);

    // 右から左へ波打つ真紅の光帯
    for (let i = 0; i <= 30; i++) {
      const p = i / 30;
      const x = 4.5 + p * 14.0;
      const y = 10.5 + Math.sin(p * 6.5 + ph * 2) * 1.9;
      dot(x, y, 1.4, "d");
      dot(x, y, 0.9, "r");
      setPx(x, y - 0.2, "p");
    }

    // 途切れず右→左へ吸い込まれる生命の光玉
    for (let i = 0; i < 4; i++) {
      const op = (u + i * 0.25) % 1;
      const p = 1 - op;
      const x = 4.5 + p * 14.0;
      const y = 10.5 + Math.sin(p * 6.5 + ph * 2) * 1.9;
      dot(x, y, 1.45, "r");
      setPx(x, y, "w");
      setPx(x + 0.8, y, "l");
    }

    // 左端で脈打つ吸収核
    const cr = 3.0 + pulse * 0.9;
    dot(5.0, 10.5, cr, "d");
    dot(5.0, 10.5, cr * 0.72, "r");
    dot(5.0, 10.5, cr * 0.45, "p");
    setPx(5, 10, "w"); setPx(5, 11, "w");
    setPx(4, 10, "l"); setPx(6, 10, "l");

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
return drainlink_8bit;
},
function(){
const charmhearts_8bit = (() => {
  // 魅了の桃色ハート波　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#ba3060",
    p: "#ee5c90",
    l: "#ffa2c6",
    s: "#ffdaec",
    w: "#ffffff"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") setPx(rx + i, ry + j, ch);
      }
    }
  }

  const heartBig = [
    ".pp.pp.",
    "pwsplpp",
    "plpppdd",
    ".ppppp.",
    "..pdd..",
    "...d..."
  ];
  const heartMid = [
    ".p.p.",
    "pwlpp",
    "pppld",
    ".ppd.",
    "..d.."
  ];
  const heartSml = [
    "p.p",
    "pld",
    ".d."
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 左右に揺れながら昇る大小三つのハート
    paint(heartBig, 9.2 + Math.sin(ph) * 0.8, 9.5 + Math.cos(ph) * 1.1);
    paint(heartMid, 3.6 + Math.sin(ph + 2.1) * 0.8, 7.6 + Math.cos(ph + 2.1) * 1.3);
    paint(heartSml, 15.0 + Math.sin(ph + 4.2) * 0.7, 5.2 + Math.cos(ph + 4.2) * 1.1);

    // 甘い光の粒
    const sp = [[4, 4, 0], [17, 13, 1.5], [10, 4, 3.1], [7, 17, 4.5]];
    for (let i = 0; i < sp.length; i++) {
      const [x, y, off] = sp[i];
      const b = Math.sin(ph * 2 + off);
      if (b > -0.2) setPx(x, y, b > 0.4 ? "w" : "l");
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
return charmhearts_8bit;
},
function(){
const fearwave_8bit = (() => {
  // 威圧の暗黒波　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#220c16",
    d: "#761222",
    r: "#c61c2e",
    s: "#f43a44",
    h: "#ffa49e"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // ギザギザした漆黒と真紅の同心威圧波
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx);
        const jag = Math.abs(Math.sin(a * 6)) * 0.9;
        const r = Math.hypot(dx, dy) - jag;
        if (r <= 8.2) {
          const wv = Math.sin(r * 2.2 - ph * 2);
          let col = wv > 0.65 ? "s" : wv > 0.20 ? "r" : wv > -0.25 ? "d" : "k";
          if (r > 7.2) col = wv > 0.1 ? "r" : "k";
          if (r < 2.2) col = Math.abs(dy) < 0.7 && Math.abs(dx) < 1.6 ? "s" : "k";
          setPx(x, y, col);
        }
      }
    }

    // 鋭く震える縁のハイライト
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + (t % 2) * 0.08;
      const r = 6.2 + (u * 2.2);
      setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "h");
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
return fearwave_8bit;
}
]);
