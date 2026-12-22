window.pixelBatch("3311-8bit",[
function(){
const firecircle_8bit = (() => {
  // 業火の魔法陣　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#761612",
    r: "#c02a14",
    o: "#ee6216",
    a: "#fca824",
    g: "#ffe052",
    w: "#fffff2"
  };
  const rank = { d: 1, r: 2, o: 3, a: 4, g: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 10.5, cy = 13.5;
    const rx = 8.0, ry = 4.6;
    buf.fill(null);

    // 赤熱する外周円陣
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      setPx(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, "d");
      setPx(cx + Math.cos(a) * (rx - 0.6), cy + Math.sin(a) * (ry - 0.35), "r");
      setPx(cx + Math.cos(a) * (rx - 1.1), cy + Math.sin(a) * (ry - 0.65), "o");
      if (i % 9 === 0) setPx(cx + Math.cos(a) * (rx - 0.8), cy + Math.sin(a) * (ry - 0.45), "g");
    }

    // 縁に沿ってぐるりと立ち昇る炎の舌
    for (let k = 0; k < 8; k++) {
      const a = ph * 0.5 + (k / 8) * TAU;
      const bx = cx + Math.cos(a) * (rx - 0.4);
      const by = cy + Math.sin(a) * (ry - 0.25);
      const h = 2.6 + (0.5 + 0.5 * Math.sin(ph * 3 + k * 1.4)) * 3.8;
      for (let y = 0; y <= h; y++) {
        const p = y / h;
        const sway = Math.sin(ph * 4 + k + p * 3) * 0.45;
        const col = p < 0.25 ? "g" : p < 0.55 ? "a" : p < 0.8 ? "o" : "r";
        setPx(bx + sway, by - y, col);
        if (p < 0.45) setPx(bx + sway - 0.5, by - y, "r");
      }
    }

    // 中央で脈打つ火紋
    for (let k = 0; k < 4; k++) {
      const a = -ph * 0.5 + k * (TAU / 4);
      for (let r = 1; r <= 4; r++) {
        setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, r <= 2 ? "g" : "o");
      }
    }
    setPx(10, 13, pulse > 0.4 ? "w" : "g");
    setPx(11, 13, pulse > 0.4 ? "w" : "g");
    setPx(10, 14, "g"); setPx(11, 14, "g");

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
return firecircle_8bit;
},
function(){
const holybarrier_8bit = (() => {
  // 聖光のドーム結界　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#a47a2a",
    d: "#e0b64c",
    g: "#f8dc7c",
    c: "#fff0b2",
    s: "#fffae0",
    w: "#ffffff"
  };
  const rank = { b: 1, d: 2, g: 3, c: 4, s: 5, w: 6 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const cx = 10.5, by = 16.5;
    const rx = 8.0, ry = 10.5;
    const bandX = cx + Math.sin(ph) * 6.5;
    buf.fill(null);

    // 半円ドーム内部（淡い黄金とクリーム）
    for (let y = 5; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - by) / ry;
        if (y <= by && nx * nx + ny * ny <= 1.0) {
          const r2 = nx * nx + ny * ny;
          let col = r2 > 0.78 ? "d" : r2 > 0.50 ? "g" : "c";
          if (Math.abs(x - bandX) < 1.3 && r2 < 0.88) col = Math.abs(x - bandX) < 0.6 ? "w" : "s";
          else if ((x + y) % 3 === 0 && r2 < 0.45) col = "s";
          setPx(x, y, col);
        }
      }
    }

    // ドームの縁取り（明るい背景でもくっきり読める金縁）
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI + (i / 48) * Math.PI;
      setPx(cx + Math.cos(a) * rx, by + Math.sin(a) * ry, "b");
      setPx(cx + Math.cos(a) * (rx - 0.7), by + Math.sin(a) * (ry - 0.7), "d");
    }

    // 底面の楕円リム
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      setPx(cx + Math.cos(a) * rx, by + Math.sin(a) * 1.9, Math.sin(a) >= 0 ? "b" : "d");
      if (Math.sin(a) < 0) setPx(cx + Math.cos(a) * (rx - 0.5), by + Math.sin(a) * 1.5, "g");
    }

    // 頂点の十字星（明滅）
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    setPx(10, 5, "w"); setPx(11, 5, "w");
    const len = glow > 0.55 ? 2 : 1;
    for (let k = 1; k <= len; k++) {
      const col = k === 1 ? "w" : "g";
      setPx(10.5, 5 - k, col);
      setPx(10.5, 5 + k, col);
      setPx(10.5 - k, 5, col);
      setPx(10.5 + k, 5, col);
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
return holybarrier_8bit;
},
function(){
const flamecloak_8bit = (() => {
  // 火炎の守護輪　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#801614",
    r: "#ce2c18",
    o: "#f46c18",
    a: "#feb226",
    g: "#ffe456",
    w: "#fffac6"
  };
  const rank = { d: 1, r: 2, o: 3, a: 4, g: 5, w: 6 };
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
    const cx = 10.5, cy = 11.2;
    const rx = 7.4, ry = 4.6;
    buf.fill(null);

    // 細い橙の炎帯
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      const wav = Math.sin(a * 4 - ph * 3) * 0.35;
      setPx(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + wav, "d");
      setPx(cx + Math.cos(a) * (rx - 0.35), cy + Math.sin(a) * (ry - 0.2) + wav, i % 2 ? "r" : "o");
    }

    // 旋回する三つの炎球と尾の火の粉
    for (let k = 0; k < 3; k++) {
      const a0 = ph + k * (TAU / 3) - 0.4;
      for (let tr = 1; tr <= 6; tr++) {
        const a = a0 - tr * 0.16;
        const tx = cx + Math.cos(a) * rx;
        const ty = cy + Math.sin(a) * ry;
        const rad = 1.6 - tr * 0.18;
        dot(tx, ty, Math.max(0.45, rad), tr < 3 ? "r" : "d");
        if (tr < 4) setPx(tx, ty - 0.3, tr < 2 ? "a" : "o");
        if (tr === 5) setPx(tx, ty - 1.2, "o");
      }
      const ox = cx + Math.cos(a0) * rx;
      const oy = cy + Math.sin(a0) * ry;
      dot(ox, oy, 2.15, "d");
      dot(ox, oy, 1.75, "r");
      dot(ox, oy - 0.2, 1.25, "o");
      dot(ox, oy - 0.35, 0.85, "a");
      setPx(ox, oy - 0.5, "g");
      setPx(ox, oy - 1.8, "o");
      if (Math.sin(ph * 3 + k * 2) > 0) setPx(ox, oy, "w");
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
return flamecloak_8bit;
},
function(){
const reflectmirror_8bit = (() => {
  // 魔法反射の鏡面　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#366094",
    m: "#76b2e0",
    c: "#bae6fa",
    s: "#eaf8ff",
    w: "#ffffff",
    p: "#ff86b2",
    g: "#ffe480",
    n: "#7af2c6",
    v: "#a48aff"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.42) % 1;
    const rip = 1.6 + u * 5.4;
    const sweep = -10 + u * 26;
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 鋭い多角形の光鏡（縦長の正六角形）
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = Math.abs(x - cx) * 1.16;
        const dy = Math.abs(y - cy);
        const hex = Math.max(dx, dx * 0.5 + dy * 0.866);
        if (hex <= 7.9) {
          let col = hex > 6.6 ? "d" : hex > 5.4 ? "m" : "c";
          if (hex <= 5.4) {
            const dist = Math.hypot(x - cx, y - cy);
            if (Math.abs(dist - rip) < 1.25) {
              const idx = Math.floor((Math.atan2(y - cy, x - cx) + Math.PI) / TAU * 4);
              col = ["p", "g", "n", "v"][idx & 3];
            } else if (dist < 1.8) {
              col = "w";
            }
            const diag = (x - cx) + (y - cy) - sweep;
            if (Math.abs(diag) < 0.95) col = "w";
            else if (Math.abs(diag) < 1.9 && col === "c") col = "s";
          }
          setPx(x, y, col);
        }
      }
    }

    // 鏡縁の鋭い白い煌めき
    setPx(10, 2, "w"); setPx(11, 2, "s");
    setPx(4, 6, "w"); setPx(17, 15, "s");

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
return reflectmirror_8bit;
},
function(){
const sealchains_8bit = (() => {
  // 封印の光鎖　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#8a5412",
    d: "#ce8e20",
    g: "#f8c83e",
    l: "#ffec86",
    w: "#fffff0"
  };
  const rank = { b: 1, d: 2, g: 3, l: 4, w: 5 };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    if (!buf[i] || rank[k] > rank[buf[i]]) buf[i] = k;
  }

  function link(x, y, hi) {
    setPx(x, y, "b");
    setPx(x - 1, y, "d"); setPx(x + 1, y, "d");
    setPx(x, y - 1, "d"); setPx(x, y + 1, "d");
    setPx(x, y, hi ? "l" : "g");
    setPx(x - 1, y - 1, "b"); setPx(x + 1, y + 1, "b");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tight = 0.5 - 0.5 * Math.cos(u * TAU);
    const flash = tight > 0.72;
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 交差する二本の黄金鎖
    const span = 8.4 - tight * 1.1;
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const p = (i / 3) * span;
      link(cx + p, cy + p, flash || i % 2 === 0);
      link(cx + p, cy - p, flash || i % 2 !== 0);
    }

    // 中央の菱形封印紋
    const R = 3.2 + (flash ? 0.9 : 0);
    for (let y = 6; y <= 15; y++) {
      for (let x = 6; x <= 15; x++) {
        const d = Math.abs(x - cx) + Math.abs(y - cy);
        if (d <= R + 0.6) {
          setPx(x, y, d > R - 0.3 ? "b" : d > R - 1.3 ? "g" : flash ? "w" : "l");
        }
      }
    }

    // 封印時の白い閃光
    if (flash) {
      for (let k = -4; k <= 4; k++) {
        const col = Math.abs(k) <= 2 ? "w" : "l";
        setPx(cx + k, cy, col);
        setPx(cx, cy + k, col);
      }
    } else {
      setPx(10, 10, "w"); setPx(11, 10, "w");
      setPx(10, 11, "w"); setPx(11, 11, "w");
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
return sealchains_8bit;
},
function(){
const teleportcircle_8bit = (() => {
  // 転移のルーン陣　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c5694",
    m: "#34a4e4",
    c: "#76defc",
    s: "#c2f4ff",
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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 10.5, cy = 14.5;
    buf.fill(null);

    // 斜め上から見た八角形の魔力陣
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const a = k * (TAU / 8) + Math.PI / 8;
      pts.push([cx + Math.cos(a) * 8.2, cy + Math.sin(a) * 4.4]);
    }
    for (let k = 0; k < 8; k++) {
      const a = pts[k], b = pts[(k + 1) % 8];
      seg(a[0], a[1], b[0], b[1], "d");
      const a2 = [cx + (a[0] - cx) * 0.72, cy + (a[1] - cy) * 0.72];
      const b2 = [cx + (b[0] - cx) * 0.72, cy + (b[1] - cy) * 0.72];
      seg(a2[0], a2[1], b2[0], b2[1], "m");
    }

    // 内核のパルス
    for (let k = 0; k < 8; k++) {
      const a = ph + k * (TAU / 8);
      setPx(cx + Math.cos(a) * 4.2, cy + Math.sin(a) * 2.2, k % 2 ? "c" : "s");
    }
    setPx(10, 14, pulse > 0.35 ? "w" : "s");
    setPx(11, 14, pulse > 0.35 ? "w" : "s");
    setPx(10, 15, "s"); setPx(11, 15, "s");

    // 螺旋を描いて吸い上がる蒼白の光筋
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 12; i++) {
        const p = ((i / 12) + u + k * 0.25) % 1;
        const a = p * TAU * 1.4 + k * (TAU / 2);
        const rad = 5.4 * (1 - p * 0.38);
        const x = cx + Math.cos(a) * rad;
        const y = cy - p * 11.5;
        setPx(x, y, p < 0.35 ? "w" : p < 0.65 ? "s" : p < 0.85 ? "c" : "m");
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
return teleportcircle_8bit;
},
function(){
const lightningorb_8bit = (() => {
  // 放電する雷球　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2248a8",
    m: "#4c98f4",
    c: "#a4deff",
    y: "#fcd02a",
    l: "#fff48a",
    w: "#ffffff"
  };
  const rank = { d: 1, m: 2, c: 3, y: 4, l: 5, w: 6 };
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

  function seg(x0, y0, x1, y1, k) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      setPx(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, k);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = (t / 3) | 0;
    const pulse = Math.sin(t * TAU / N * 4) * 0.45;
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 周囲へ弾ける鋭い電撃枝
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * TAU + step * 0.55;
      const midA = a + (((step + b) % 2) ? 0.35 : -0.35);
      const x1 = cx + Math.cos(a) * 3.8, y1 = cy + Math.sin(a) * 3.8;
      const x2 = cx + Math.cos(midA) * 6.0, y2 = cy + Math.sin(midA) * 6.0;
      const x3 = cx + Math.cos(a) * 8.2, y3 = cy + Math.sin(a) * 8.2;
      const col = b % 2 === 0 ? "y" : "m";
      const hi = b % 2 === 0 ? "l" : "c";
      seg(x1, y1, x2, y2, col);
      seg(x2, y2, x3, y3, hi);
      setPx(x3, y3, "w");
    }

    // 脈打つ雷球の中心核
    dot(cx, cy, 4.1 + pulse, "d");
    dot(cx, cy, 3.3 + pulse * 0.8, "m");
    dot(cx, cy, 2.5 + pulse * 0.5, "c");
    dot(cx, cy, 1.5, "w");

    // 球面を走る黄色い放電帯
    const sA = step * 1.1;
    setPx(cx + Math.cos(sA) * 3.2, cy + Math.sin(sA) * 3.2, "y");
    setPx(cx + Math.cos(sA + 0.5) * 2.8, cy + Math.sin(sA + 0.5) * 2.8, "l");
    setPx(cx - Math.cos(sA) * 3.2, cy - Math.sin(sA) * 3.2, "y");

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
return lightningorb_8bit;
},
function(){
const icecrystaltrap_8bit = (() => {
  // 凍結の氷檻　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#205698",
    m: "#3e9ae0",
    c: "#7ad4fa",
    s: "#c2f2ff",
    w: "#ffffff"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  function pillar(px, baseY, h, hw) {
    if (h < 1.5) return;
    const topY = baseY - h;
    for (let y = Math.round(topY); y <= Math.round(baseY); y++) {
      const p = (y - topY) / Math.max(1, h);
      const w = p < 0.28 ? hw * (p / 0.28) : hw;
      for (let x = Math.round(px - w); x <= Math.round(px + w); x++) {
        const side = x - px;
        let col = side < -0.4 ? "s" : side < 0.5 ? "c" : side < 1.2 ? "m" : "d";
        if (y <= topY + 1) col = "w";
        else if (side <= -w + 0.5) col = "w";
        setPx(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.44) % 1;
    const grow = Math.min(1, Math.sin(u * Math.PI) * 1.45);
    const scale = 0.62 + grow * 0.38;
    const cx = 10.5, cy = 17.5;
    buf.fill(null);

    // 環状の足元リング
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      setPx(cx + Math.cos(a) * 7.5, cy + Math.sin(a) * 2.2, Math.sin(a) > 0 ? "d" : "m");
    }

    // 奥と左右の六角氷柱（5本で檻を表現）
    pillar(7.0, 15.8, 10.2 * scale, 1.5);
    pillar(14.0, 15.8, 10.2 * scale, 1.5);
    pillar(10.5, 15.5, 13.5 * scale, 1.7);
    pillar(4.0, 17.2, 8.2 * scale, 1.5);
    pillar(17.0, 17.2, 8.2 * scale, 1.5);

    // きらりと輝く冷気粒
    const spY = 6 + ((t * 0.25) % 8);
    setPx(3, Math.round(spY), "w");
    setPx(18, Math.round(14 - (spY - 6)), "s");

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
return icecrystaltrap_8bit;
},
function(){
const frostbreath_8bit = (() => {
  // 冷気の吹雪ブレス　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2e66a8",
    m: "#58a8e4",
    c: "#98dafa",
    s: "#d0f0ff",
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

  function jet(ang, len, off, ph) {
    for (let i = 0; i <= 20; i++) {
      const p = i / 20;
      const dist = p * len;
      const wv = Math.sin(p * 6 - ph * 2 + off) * 0.65 * p;
      const x = 3.2 + Math.cos(ang) * dist;
      const y = 10.5 + Math.sin(ang) * dist + wv;
      const r = 0.75 + Math.sin(p * Math.PI * 0.85) * 1.45;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = dx * dx + dy * dy;
          if (dd <= r * r) {
            setPx(x + dx, y + dy, dd > r * r * 0.55 ? "d" : p < 0.35 ? "w" : p < 0.68 ? "s" : "c");
          }
        }
      }
      if (p > 0.25 && p < 0.85) setPx(x, y - 0.3, "s");
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 左から右へ三筋に分かれて噴き広がる扇状の冷気ブレス
    jet(-0.42, 13.8, 0.0, ph);
    jet(0.0, 15.2, 2.0, ph);
    jet(0.42, 13.6, 4.0, ph);

    // 左の吹き口コア
    setPx(3, 10, "w"); setPx(4, 10, "w");
    setPx(3, 11, "w"); setPx(4, 11, "s");

    // 吹き抜ける結晶と雪粒
    for (let i = 0; i < 6; i++) {
      const pp = (u + i * 0.17) % 1;
      const sx = 4.0 + pp * 14.5;
      const sy = 10.5 + ((i % 3) - 1) * (1.8 + pp * 4.5);
      setPx(sx, sy, pp < 0.65 ? "w" : "s");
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
return frostbreath_8bit;
},
function(){
const flamebreath_8bit = (() => {
  // 紅蓮の火炎ブレス　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#7a1216",
    r: "#c62616",
    o: "#f06016",
    a: "#fea822",
    y: "#ffde4a",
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

  function jet(ang, len, off, ph) {
    for (let i = 0; i <= 22; i++) {
      const p = i / 22;
      const dist = p * len;
      const wv = Math.sin(p * 7 - ph * 3 + off) * 0.75 * p;
      const x = 3.2 + Math.cos(ang) * dist;
      const y = 10.5 + Math.sin(ang) * dist + wv;
      const r = 0.8 + Math.sin(p * Math.PI * 0.85) * 1.55;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = dx * dx + dy * dy;
          if (dd <= r * r) {
            let col = dd > r * r * 0.62 ? "d" : p > 0.76 ? "r" : p > 0.48 ? "o" : p > 0.24 ? "a" : "y";
            if (p < 0.16 && dd < 1.2) col = "w";
            setPx(x + dx, y + dy, col);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    buf.fill(null);

    // 左から右へ豪快に広がる三筋の火炎舌
    jet(-0.42, 13.6, 0.0, ph);
    jet(0.0, 15.2, 2.1, ph);
    jet(0.42, 13.4, 4.2, ph);

    // 舞い散る赤い火の粉
    for (let i = 0; i < 4; i++) {
      const pp = (u * 2 + i * 0.25) % 1;
      const ex = 8 + pp * 10.5;
      const ey = 10.5 + (i % 2 ? -1 : 1) * (3.8 + pp * 3.5);
      setPx(ex, ey, pp < 0.45 ? "y" : pp < 0.75 ? "o" : "r");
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
return flamebreath_8bit;
}
]);
