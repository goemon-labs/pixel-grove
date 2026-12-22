window.pixelBatch("3321-8bit",[
function(){
const acidpool_8bit = (() => {
  // 沸き立つ酸だまり　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2a6216",
    m: "#4ca818",
    g: "#84e224",
    l: "#c2fa4a",
    s: "#eaffa4",
    w: "#ffffe8"
  };
  const rank = { d: 1, m: 2, g: 3, l: 4, s: 5, w: 6 };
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
    const cx = 10.5, cy = 14.2;
    buf.fill(null);

    // 蛍光黄緑の酸だまり本体（斜め上から見た揺れる輪）
    for (let y = 8; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / 8.0;
        const dy = (y - cy) / 4.4;
        const a = Math.atan2(dy, dx);
        const wob = 1.0 + Math.sin(a * 3 + ph) * 0.08 + Math.cos(a * 2 - ph * 2) * 0.05;
        const d = Math.hypot(dx, dy) / wob;
        if (d <= 1.0) {
          let col = d > 0.85 ? "d" : d > 0.65 ? "m" : d > 0.35 ? "g" : "l";
          if (Math.sin(d * 8 - ph * 2) > 0.7 && d < 0.78) col = "l";
          setPx(x, y, col);
        }
      }
    }

    // ぷくりと膨らんで弾ける粘性の泡
    const bubs = [[-4.0, -0.5, 0.0], [1.2, 1.0, 0.33], [4.5, -1.0, 0.66]];
    for (let i = 0; i < bubs.length; i++) {
      const [ox, oy, off] = bubs[i];
      const bp = (u + off) % 1;
      const bx = cx + ox, by = cy + oy - bp * 2.2;
      if (bp < 0.78) {
        const r = 0.9 + Math.sin(bp / 0.78 * Math.PI) * 1.4;
        dot(bx, by, r, "d");
        dot(bx, by - 0.1, r * 0.78, "g");
        dot(bx - 0.2, by - 0.3, r * 0.5, "l");
        setPx(bx - 0.5, by - 0.6, "w");
      } else {
        setPx(bx - 1.5, by - 1, "s");
        setPx(bx + 1.5, by - 1, "s");
        setPx(bx, by - 2, "l");
      }
    }

    // 上へ細く昇る薄い黄緑の毒煙
    for (let i = 0; i < 3; i++) {
      const sp = (u + i * 0.34) % 1;
      const sx = cx + (i - 1) * 3.8 + Math.sin(sp * TAU + i) * 0.8;
      const sy = 12.0 - sp * 9.0;
      setPx(sx, sy, sp < 0.5 ? "l" : "g");
      if (sp < 0.7) setPx(sx + 0.5, sy + 1, "s");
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
return acidpool_8bit;
},
function(){
const solarflare_8bit = (() => {
  // 太陽の閃炎爆　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#881416",
    r: "#ce2c16",
    o: "#f46a16",
    a: "#feb226",
    g: "#ffe456",
    y: "#fff8b8",
    w: "#fffff6"
  };
  const rank = { d: 1, r: 2, o: 3, a: 4, g: 5, y: 6, w: 7 };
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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 放射状にうねり噴き出すコロナ炎弧
    for (let k = 0; k < 6; k++) {
      const a0 = ph * 0.5 + (k / 6) * TAU;
      for (let i = 0; i <= 16; i++) {
        const p = i / 16;
        const r = 2.6 + p * (4.8 + pulse * 1.4);
        const a = a0 + p * 0.95;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const w = (1 - p) * 1.6 + 0.35;
        dot(x, y, w, p > 0.65 ? "d" : "r");
        if (p < 0.78) dot(x, y, w * 0.7, "o");
        if (p < 0.52) setPx(x, y, "a");
      }
    }

    // 太陽の眩しい中心核
    const core = 3.2 + pulse * 0.9;
    dot(cx, cy, core + 1.1, "r");
    dot(cx, cy, core + 0.5, "o");
    dot(cx, cy, core - 0.1, "a");
    dot(cx, cy, core - 0.8, "g");
    dot(cx, cy, core - 1.5, "y");
    dot(cx, cy, Math.max(0.9, core - 2.2), "w");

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
return solarflare_8bit;
},
function(){
const holycrossbeam_8bit = (() => {
  // 聖十字の裁き光　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#9c6c1c",
    d: "#e0a830",
    g: "#fcd65c",
    l: "#fff0a6",
    w: "#fffff8"
  };
  const rank = { b: 1, d: 2, g: 3, l: 4, w: 5 };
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
    const flare = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 10.5, cy = 10.5;
    buf.fill(null);

    // 四方へ突き抜ける鋭い聖光線
    const len = 6.8 + flare * 1.9;
    const wid = 1.6 + flare * 0.4;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        const vArm = dy <= len && dx <= wid * (1 - dy / (len + 2.4));
        const hArm = dx <= len && dy <= wid * (1 - dx / (len + 2.4));
        if (vArm || hArm) {
          const d = Math.min(dx, dy);
          const edge = Math.max(dx, dy);
          let col = d > 1.0 ? "b" : d > 0.6 ? "d" : edge > len - 1.4 ? "g" : "l";
          if (dx + dy <= 2.4 + flare) col = "w";
          else if ((dx <= 0.6 && dy <= len - 2.0) || (dy <= 0.6 && dx <= len - 2.0)) col = "w";
          setPx(x, y, col);
        }
      }
    }

    // 斜めの小さな十字星光
    const dLen = Math.round(3 + flare);
    for (let k = 1; k <= dLen; k++) {
      const col = k === 1 ? "l" : k === 2 ? "g" : "d";
      setPx(cx + k, cy + k, col);
      setPx(cx - k, cy + k, col);
      setPx(cx + k, cy - k, col);
      setPx(cx - k, cy - k, col);
    }

    // 外縁を締める黄金ドット
    setPx(10.5, Math.max(1, Math.round(cy - len) - 1), "b");
    setPx(10.5, Math.min(S - 2, Math.round(cy + len) + 1), "b");
    setPx(Math.max(1, Math.round(cx - len) - 1), 10.5, "b");
    setPx(Math.min(S - 2, Math.round(cx + len) + 1), 10.5, "b");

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
return holycrossbeam_8bit;
},
function(){
const shadowtendrils_8bit = (() => {
  // 這い上がる闇の触手　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1030",
    d: "#3a1a62",
    v: "#6c30a8",
    l: "#a85ce8",
    w: "#e0b2ff"
  };
  const rank = { k: 1, d: 2, v: 3, l: 4, w: 5 };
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
    buf.fill(null);

    // 下からくねり伸びる三本の闇の触手
    const tents = [
      { bx: 5.5, h: 12.2, amp: 2.0, off: 0.0 },
      { bx: 10.5, h: 15.0, amp: 2.2, off: 2.1 },
      { bx: 15.5, h: 11.8, amp: 1.8, off: 4.2 }
    ];
    for (let ti = 0; ti < tents.length; ti++) {
      const tn = tents[ti];
      const stretch = 0.8 + 0.2 * Math.sin(ph + tn.off);
      const maxH = tn.h * stretch;
      for (let i = 0; i <= 26; i++) {
        const p = i / 26;
        const y = 19.0 - p * maxH;
        const x = tn.bx + Math.sin(p * 4.5 - ph * 2 + tn.off) * tn.amp * p;
        const w = (1 - p * 0.82) * 1.9 + 0.35;
        dot(x, y, w, "k");
        dot(x + 0.25, y, w * 0.72, "d");
        if (p > 0.25) setPx(x + w * 0.4, y, p > 0.7 ? "l" : "v");
      }
    }

    // 根元の濃い影塊
    for (let x = 3; x <= 18; x++) {
      setPx(x, 19, "k");
      if (x >= 4 && x <= 17) setPx(x, 18, x % 3 === 0 ? "d" : "k");
    }

    // 漂い散る紫の光粒
    for (let i = 0; i < 4; i++) {
      const mp = (u + i * 0.25) % 1;
      const mx = 4.5 + i * 4.0 + Math.sin(mp * TAU + i) * 0.9;
      const my = 15.0 - mp * 11.0;
      setPx(mx, my, mp < 0.45 ? "w" : mp < 0.75 ? "l" : "v");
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
return shadowtendrils_8bit;
},
function(){
const soulharvest_8bit = (() => {
  // 魂の吸収流　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#22123e",
    d: "#582694",
    v: "#a456e8",
    b: "#44a8e0",
    c: "#98e8ff",
    w: "#f4feff"
  };
  const rank = { k: 1, d: 2, v: 3, b: 4, c: 5, w: 6 };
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
    const cx = 10.5, cy = 10.5;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    buf.fill(null);

    // 三つの淡い水色の魂火が渦を描いて中央へ吸い込まれる
    for (let s = 0; s < 3; s++) {
      const sp = (u + s * 0.333) % 1;
      const baseA = s * (TAU / 3) + 0.4;
      for (let tr = 0; tr <= 12; tr++) {
        const tp = Math.max(0, sp - tr * 0.032);
        const rad = (1 - tp) * 7.8 + 1.4;
        const a = baseA + tp * TAU * 0.85;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (tr === 0) {
          dot(x, y, 1.5, "b");
          dot(x, y, 1.0, "c");
          setPx(x, y, "w");
        } else {
          setPx(x, y, tr < 5 ? "c" : "b");
        }
      }
    }

    // 中央の脈打つ黒紫の吸収核
    const core = 2.8 + pulse * 0.7;
    dot(cx, cy, core + 0.9, "d");
    dot(cx, cy, core + 0.2, "k");
    // 渦のハイライト弧
    for (let k = 0; k < 2; k++) {
      const a = -ph * 2 + k * Math.PI;
      setPx(cx + Math.cos(a) * (core + 0.4), cy + Math.sin(a) * (core + 0.4), "v");
      setPx(cx + Math.cos(a + 0.45) * (core + 0.4), cy + Math.sin(a + 0.45) * (core + 0.4), "v");
    }
    setPx(cx + Math.cos(ph * 2) * 0.7, cy + Math.sin(ph * 2) * 0.7, "v");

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
return soulharvest_8bit;
},
function(){
const meteorrain_8bit = (() => {
  // 小隕石の連撃　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#623e36",
    m: "#986c5c",
    r: "#b02416",
    o: "#ec5c18",
    a: "#feb22a",
    w: "#fff092"
  };
  const rank = { r: 1, o: 2, a: 3, w: 4, s: 5, m: 6 };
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
    buf.fill(null);

    // 右上から左下へ時差で降り注ぐ三つの小隕石
    const mets = [
      { ox: 0.0, oy: 0.0, off: 0.15 },
      { ox: 5.5, oy: 3.5, off: 0.48 },
      { ox: -4.5, oy: -2.0, off: 0.80 }
    ];
    for (let m = 0; m < mets.length; m++) {
      const mt = mets[m];
      const p = (u + mt.off) % 1;
      const hx = 14.5 + mt.ox * 0.4 - p * 9.2;
      const hy = 5.5 + mt.oy * 0.4 + p * 10.6;
      // 炎の尾（右上方向へ）
      for (let i = 1; i <= 10; i++) {
        const tp = i / 10;
        const tx = hx + tp * 4.8;
        const ty = hy - tp * 5.2;
        const rad = (1 - tp) * 1.4 + 0.3;
        dot(tx, ty, rad, tp > 0.65 ? "r" : tp > 0.35 ? "o" : "a");
        if (i === 2) setPx(tx, ty, "w");
      }
      // 岩の隕石核
      dot(hx, hy, 1.85, "s");
      setPx(hx - 0.5, hy - 0.5, "m");
      setPx(hx - 0.7, hy + 0.6, "w");
      setPx(hx, hy + 0.9, "a");
      if (p > 0.82) {
        setPx(hx - 1.5, hy + 1.5, "o");
        setPx(hx + 1.5, hy + 1.2, "a");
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
return meteorrain_8bit;
},
function(){
const crystalspike_8bit = (() => {
  // 水晶棘の噴出　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#4c1e80",
    m: "#883ece",
    l: "#c27cf4",
    s: "#eac6ff",
    w: "#ffffff"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  function spike(bx, baseY, h, hw, tilt) {
    if (h < 1.5) return;
    const rows = Math.ceil(h);
    for (let j = 0; j <= rows; j++) {
      const p = j / rows;
      const y = baseY - j;
      const cx = bx + tilt * p;
      const w = hw * (1 - p * 0.92);
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const dx = x - cx;
        let col = dx < -0.5 ? "s" : dx < 0.35 ? "l" : dx < 1.1 ? "m" : "d";
        if (p > 0.85 || dx <= -w + 0.45) col = "w";
        setPx(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.40) % 1;
    const rise = Math.min(1, Math.sin(u * Math.PI) * 1.45);
    const sc = 0.62 + rise * 0.38;
    buf.fill(null);

    // 放射状に噴き上がる紫の水晶棘群
    spike(4.8, 18.2, 7.6 * sc, 1.8, -1.6);
    spike(16.2, 18.2, 7.6 * sc, 1.8, 1.6);
    spike(7.5, 18.6, 11.2 * sc, 2.0, -1.0);
    spike(13.5, 18.6, 10.6 * sc, 2.0, 1.0);
    spike(10.5, 18.8, 15.6 * sc, 2.3, 0.0);

    // 中央先端の閃き
    if (rise > 0.55) {
      const ty = Math.round(18.8 - 15.6 * sc);
      setPx(10, ty, "w"); setPx(11, ty, "w");
      setPx(10, Math.max(1, ty - 1), "s");
    }

    // 舞う紫の光の粉
    const my1 = Math.round(13 - ((t * 0.3) % 9));
    const my2 = Math.round(15 - (((t + 20) * 0.25) % 9));
    setPx(3, my1, "s");
    setPx(18, my2, "l");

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
return crystalspike_8bit;
},
function(){
const whirlpoolwave_8bit = (() => {
  // 渦巻く水魔法　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#123e86",
    m: "#2276ce",
    c: "#44b2f0",
    s: "#90e0ff",
    w: "#ffffff"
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
    const cx = 10.5, cy = 11.5;
    buf.fill(null);

    // 斜め上から見た螺旋の水流帯と白い泡筋
    for (let y = 4; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - cx) / 8.2;
        const ny = (y - cy) / 5.4;
        const r = Math.hypot(nx, ny);
        if (r <= 1.0) {
          const a = Math.atan2(ny, nx);
          const sw = Math.sin(a * 3 + r * 8.5 - ph * 2);
          let col = r < 0.22 ? "d" : sw > 0.65 ? "w" : sw > 0.25 ? "s" : sw > -0.25 ? "c" : sw > -0.68 ? "m" : "d";
          if (r > 0.90 && sw < 0.4) col = "d";
          setPx(x, y, col);
        }
      }
    }

    // 跳ねる白いしぶき粒
    for (let i = 0; i < 4; i++) {
      const sp = (u * 2 + i * 0.25) % 1;
      const a = ph + i * (TAU / 4);
      const sx = cx + Math.cos(a) * (6.2 + sp * 1.4);
      const sy = cy - 2.0 + Math.sin(a) * 3.0 - Math.sin(sp * Math.PI) * 2.6;
      setPx(sx, sy, sp < 0.6 ? "w" : "s");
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
return whirlpoolwave_8bit;
},
function(){
const darkaura_8bit = (() => {
  // 暗黒の瘴気オーラ　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c0e30",
    d: "#3e1866",
    v: "#7430b2",
    l: "#b662f6",
    w: "#f4d6ff"
  };
  const rank = { k: 1, d: 2, v: 3, l: 4, w: 5 };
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
    const step = (t / 3) | 0;
    const cx = 10.5;
    buf.fill(null);

    // 荒々しく立ち昇る漆黒と紫の瘴気炎
    for (let y = 2; y <= 19; y++) {
      const v = (19 - y) / 17;
      const hw = (1 - Math.pow(v, 1.35)) * 7.6 + 0.8;
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / hw;
        const flick = Math.sin(x * 1.4 - ph * 2) * 0.14 + Math.cos(y * 0.9 + ph * 3) * 0.12;
        const edge = Math.abs(dx) + flick * (0.4 + v);
        if (edge <= 1.0 && (v < 0.82 || Math.sin(x * 2.1 + ph * 2) > -0.25)) {
          const col = edge > 0.80 ? "v" : edge > 0.56 ? "d" : "k";
          setPx(x, y, col);
          if (edge > 0.86 && v > 0.25 && v < 0.8) setPx(x, y, "l");
        }
      }
    }

    // 瘴気の中から弾ける二つの紫電撃スパーク
    const sx1 = step % 2 ? 7 : 8;
    const sy1 = 10 + (step % 3);
    setPx(sx1, sy1, "w");
    setPx(sx1 - 1, sy1 - 1, "l");
    setPx(sx1 + 1, sy1 + 1, "l");

    const sx2 = step % 2 ? 14 : 13;
    const sy2 = 7 + ((step + 1) % 3);
    setPx(sx2, sy2, "w");
    setPx(sx2 + 1, sy2 - 1, "l");
    setPx(sx2 - 1, sy2 + 1, "l");

    // ほどけ昇る紫粒
    setPx(Math.round(6 + Math.sin(ph) * 1.5), Math.round(6 - u * 3), "l");
    setPx(Math.round(15 + Math.cos(ph) * 1.5), Math.round(5 - ((u + 0.5) % 1) * 2), "v");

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
return darkaura_8bit;
},
function(){
const holyaura_8bit = (() => {
  // 祝福の黄金オーラ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#a87822",
    d: "#e4b238",
    g: "#fcda66",
    l: "#fff4b2",
    w: "#fffff8"
  };
  const rank = { b: 1, d: 2, g: 3, l: 4, w: 5 };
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
    const cx = 10.5;
    buf.fill(null);

    // 足元の黄金のリング台座
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      setPx(cx + Math.cos(a) * 7.2, 17.5 + Math.sin(a) * 1.9, "b");
      setPx(cx + Math.cos(a) * 6.4, 17.4 + Math.sin(a) * 1.5, Math.sin(a) > 0 ? "d" : "g");
    }

    // 絶えず立ち昇る五本の光の筋
    const pillars = [
      { x: 5.0, off: 0.1, h: 11.5 },
      { x: 7.8, off: 0.4, h: 13.8 },
      { x: 10.5, off: 0.7, h: 15.0 },
      { x: 13.2, off: 0.25, h: 13.5 },
      { x: 16.0, off: 0.55, h: 11.2 }
    ];
    for (let i = 0; i < pillars.length; i++) {
      const pl = pillars[i];
      const sway = Math.sin(ph + i * 1.3) * 0.4;
      const top = 17.5 - pl.h * (0.82 + 0.18 * Math.sin(ph * 2 + pl.off * TAU));
      for (let y = Math.round(top); y <= 17; y++) {
        const p = (17 - y) / pl.h;
        const col = p < 0.25 ? "d" : p < 0.65 ? "g" : p < 0.88 ? "l" : "w";
        setPx(pl.x + sway, y, col);
        if (i === 2) setPx(pl.x + sway + 0.6, y, p > 0.4 ? "w" : "l");
        else setPx(pl.x + sway - 0.5, y, p > 0.6 ? "g" : "b");
      }
    }

    // きらめく十字星粒
    for (let i = 0; i < 3; i++) {
      const mp = (u + i * 0.33) % 1;
      const mx = Math.round(4 + i * 6.5 + Math.sin(mp * TAU + i) * 0.6);
      const my = Math.round(14 - mp * 10.5);
      setPx(mx, my, "w");
      if (mp < 0.65) {
        setPx(mx - 1, my, "d"); setPx(mx + 1, my, "d");
        setPx(mx, my - 1, "g"); setPx(mx, my + 1, "g");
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
return holyaura_8bit;
}
]);
