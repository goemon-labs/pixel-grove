window.pixelBatch("3481-8bit",[
function(){
const plasma_arc_burst_8bit = (() => {
  // プラズマ放電エフェクト 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1234",
    B: "#122e5c", c: "#3accfc", a: "#9ef6ff",
    V: "#942cb8", p: "#ea52c4", q: "#fface8",
    w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const step = Math.floor(t / 2);
    const cx = 10.5, cy = 10.5;

    // 6本の折れ曲がる桃色・水色プラズマ電弧
    for (let i = 0; i < 6; i++) {
      const baseA = i * (Math.PI / 3) + (hash(step * 7 + i * 3) - 0.5) * 0.4;
      const len = 6.5 + hash(step * 11 + i * 5) * 2.2;
      const isPink = (i & 1) === 0;
      const cMain = isPink ? "p" : "c";
      const cEdge = isPink ? "V" : "B";
      const cHi = isPink ? "q" : "a";

      let lx = cx, ly = cy;
      const segs = 5;
      for (let s = 1; s <= segs; s++) {
        const u = s / segs;
        const jit = (hash(step * 31 + i * 17 + s * 13) - 0.5) * 2.8 * (s < segs ? 1 : 0.4);
        const nx = cx + Math.cos(baseA) * (len * u) - Math.sin(baseA) * jit;
        const ny = cy + Math.sin(baseA) * (len * u) + Math.cos(baseA) * jit;
        const dx = nx - lx, dy = ny - ly;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(lx + (dx * k) / n);
          const y = Math.round(ly + (dy * k) / n);
          px(x, y, s <= 2 ? "w" : (s <= 4 ? cHi : cMain));
          if (s <= 3 && k === 1) px(x + (isPink ? 1 : -1), y, cEdge);
        }
        lx = nx; ly = ny;
      }
    }

    // 中央の紫白色プラズマ核
    for (let y = 8; y <= 13; y++) {
      for (let x = 8; x <= 13; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r <= 1.2) px(x, y, "w");
        else if (r <= 2.1) px(x, y, ((x + y + step) & 1) ? "q" : "a");
        else if (r <= 2.7) px(x, y, "V");
      }
    }

    return canvas;
  };
})();
return plasma_arc_burst_8bit;
},
function(){
const holo_glitch_wave_8bit = (() => {
  // ホログラムノイズ波 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161634",
    B: "#1c76b2", c: "#36ccfc", a: "#a2f6ff",
    M: "#44184e", m: "#9e2272", p: "#ee4cae", q: "#ffa8e0",
    w: "#ffffff"
  };

  // [y, h, w, dir]
  const bands = [
    [4, 2, 13, 1],
    [7, 2, 16, -1],
    [10, 2, 14, 1],
    [13, 2, 16, -1],
    [16, 2, 12, 1]
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const snap = (t % 24) >= 20;
    const amt = snap ? 0 : Math.sin(t * 0.9) * 1.4 + Math.cos(t * 2.1) * 0.8;

    bands.forEach(([y, h, w, dir], i) => {
      const jit = snap ? 0 : Math.round(amt * dir * (0.8 + (i % 2) * 0.5));
      const x0 = Math.max(3, Math.min(19 - w, Math.round(11 - w / 2) + jit));
      const sp = snap ? 0 : (dir > 0 ? 1 : -1);

      // 後面の桃色色ズレ帯
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          if (!snap && ((dx + t + i) % 7 === 0)) continue;
          const x = x0 + dx + sp;
          px(x, y + dy, dy === 0 ? "p" : "m");
        }
      }
      // 前面の水色走査線帯
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          if (!snap && ((dx + t * 2 + i * 3) % 8 === 0)) continue;
          const x = x0 + dx;
          if (dx === 0 || dx === w - 1) px(x, y + dy, snap ? "w" : "a");
          else px(x, y + dy, dy === 0 ? (snap ? "a" : "c") : "B");
        }
      }
      // きらっと光る走査ハイライト
      if (snap || (t + i * 3) % 6 < 2) {
        px(x0 + Math.floor(w / 2) + (snap ? 0 : dir), y, "w");
      }
    });

    // 飛び散るデジタルノイズ粒
    if (!snap) {
      px(3 + (t % 3), 5 + (t % 2) * 5, "q");
      px(18 - (t % 3), 8 + ((t + 1) % 3) * 3, "a");
    }

    return canvas;
  };
})();
return holo_glitch_wave_8bit;
},
function(){
const ion_thruster_plume_8bit = (() => {
  // イオン推進ジェット 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#18163a", d: "#2c2060", v: "#4e36ba",
    b: "#3684ee", c: "#4ed6ff", a: "#b8f4ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flick = Math.sin(t * 1.45) * 1.4;
    const len = Math.round(18 + flick); // 17..19 -> x=2..21
    const cy = 11.5;

    // 右へ伸びる澄んだ青紫の半透明噴射炎
    for (let dx = 0; dx <= len; dx++) {
      const u = dx / len;
      const x = 2 + dx;
      const half = Math.max(0.6, Math.sin(Math.pow(u, 0.55) * Math.PI) * 4.6 + (1 - u) * 0.9);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        const y = Math.round(cy + dy);
        const ad = Math.abs(dy);
        if (ad > half) continue;
        // 先端は軽やかに行き過ぎず消える
        if (u > 0.85 && ((dx + dy + t) & 1)) continue;
        const rn = ad / Math.max(0.5, half);
        if (rn < 0.35 && u < 0.72) px(x, y, "a");
        else if (rn < 0.65 && u < 0.82) px(x, y, u < 0.45 ? "c" : "b");
        else if (rn < 0.88) px(x, y, u > 0.6 ? "v" : "b");
        else px(x, y, "v");
      }
    }

    // 内部を左→右へ連続して抜ける3つの菱形衝撃波
    const flow = (t % 12) / 12;
    for (let i = 0; i < 3; i++) {
      const u = ((i / 3) + flow * 0.33) % 0.92 + 0.06;
      const sx = Math.round(3 + u * (len - 2));
      const sz = u < 0.5 ? 2 : 1;
      px(sx, Math.round(cy), "w");
      px(sx - 1, Math.round(cy), "a");
      px(sx + 1, Math.round(cy), "c");
      if (sz >= 2) {
        px(sx, Math.round(cy) - 1, "a");
        px(sx, Math.round(cy) + 1, "a");
        px(sx, Math.round(cy) - 2, "c");
        px(sx, Math.round(cy) + 2, "c");
      } else {
        px(sx, Math.round(cy) - 1, "c");
        px(sx, Math.round(cy) + 1, "c");
      }
    }

    // 左端の白い点火コア
    px(2, 11, "w"); px(2, 12, "w");
    px(3, 10, "a"); px(3, 11, "w"); px(3, 12, "w"); px(3, 13, "a");

    return canvas;
  };
})();
return ion_thruster_plume_8bit;
},
function(){
const hyperdrive_rings_8bit = (() => {
  // ハイパードライブ輪 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141e44", d: "#1c3a70", b: "#2c72cc", c: "#3ac2fa", a: "#9ef2ff", q: "#e4fcff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const cx = 10.5, cy = 10.5;

    // 放射状に走る細い光線（奥→手前）
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + 0.15;
      const u = ((t / 16) + (i % 4) * 0.25) % 1;
      const r0 = 2.0 + u * 4.5;
      const r1 = Math.min(8.8, r0 + 2.2);
      const steps = 4;
      for (let s = 0; s <= steps; s++) {
        const rr = r0 + ((r1 - r0) * s) / steps;
        px(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), u > 0.6 ? "w" : u > 0.3 ? "a" : "c");
      }
    }

    // 奥から手前へ膨張する3重同心円リング
    for (let ri = 0; ri < 3; ri++) {
      const u = ((t / 24) + ri / 3) % 1;
      const R = 1.6 + u * 6.9;
      const col = u > 0.72 ? "a" : u > 0.4 ? "c" : u > 0.18 ? "b" : "d";
      const hiCol = u > 0.6 ? "w" : "q";
      const steps = Math.max(12, Math.round(R * 6));
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(a) * R);
        const y = Math.round(cy + Math.sin(a) * R);
        px(x, y, (s % 5 === 0) ? hiCol : col);
      }
    }

    // 中心の眩い消失点スター
    px(10, 10, "w"); px(11, 10, "w"); px(10, 11, "w"); px(11, 11, "w");
    px(10, 9, "a"); px(11, 12, "a");

    return canvas;
  };
})();
return hyperdrive_rings_8bit;
},
function(){
const emp_pulse_dome_8bit = (() => {
  // 電磁パルス衝撃波 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#122652", d: "#183e76", b: "#2476c2", c: "#3accfc", a: "#94f4ff", q: "#e0fcff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    // f=0で大きく劇的に広がるようシフト
    const u = ((t + 14) % 24) / 24;
    const cx = 10.5, cy = 15;
    const R = 3.8 + Math.pow(u, 0.72) * 5.0; // 3.8..8.8

    // 拡大する電磁ドーム殻
    for (let y = 5; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = (y - cy) * 1.15;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        if (r >= R - 1.3) {
          if (u > 0.8 && ((x + y) & 1)) continue; // 消え際
          px(x, y, u < 0.35 ? "w" : (r >= R - 0.65 ? "a" : "c"));
        } else if (r >= R - 2.6 && ((x + y) & 1)) {
          px(x, y, u < 0.45 ? "c" : "b");
        } else if (y === 15 && Math.abs(dx) <= R) {
          px(x, y, Math.abs(dx) > R * 0.6 ? "a" : "b");
        }
      }
    }

    // 衝撃波底面リング
    const rLow = Math.round(R);
    for (let x = Math.max(2, Math.round(cx - rLow)); x <= Math.min(19, Math.round(cx + rLow)); x++) {
      const dx = Math.abs(x - cx);
      if (dx > rLow - 1) px(x, 15, "a");
      else if (dx > rLow - 3) px(x, 16, "c");
      else if (((x + t) % 2) === 0) px(x, 16, "b");
    }

    // 表面を這う白い細かな火花
    const spAngs = [Math.PI * 1.18, Math.PI * 1.48, Math.PI * 1.78];
    spAngs.forEach((a, i) => {
      const aa = a + Math.sin(t * 0.8 + i * 2) * 0.14;
      const sx = Math.round(cx + Math.cos(aa) * R);
      const sy = Math.round(cy + Math.sin(aa) * (R / 1.15));
      px(sx, sy, "w");
      if (sy - 1 >= 4 && ((t + i) % 3 === 0)) px(sx, sy - 1, "q");
    });

    // 中心の起点閃き
    px(10, 14, u < 0.5 ? "w" : "a");
    px(11, 14, u < 0.5 ? "w" : "a");

    return canvas;
  };
})();
return emp_pulse_dome_8bit;
},
function(){
const cyber_data_stream_8bit = (() => {
  // 電子データ光流 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#122e4a", b: "#247cbc", c: "#3ad6fc", a: "#a2f8ff",
    G: "#184e40", g: "#2c9e4c", l: "#68ee70", q: "#d0ffb0",
    w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    // 螺旋状に昇る水色＆黄緑の光リボン（コントラスト高め）
    for (let y = 3; y <= 19; y++) {
      const u = (19 - y) / 16;
      const amp = 4.6 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.85));
      const x1 = Math.round(10.5 + Math.sin(u * Math.PI * 3.0 - ph * 2) * amp);
      const x2 = Math.round(10.5 + Math.sin(u * Math.PI * 3.0 - ph * 2 + Math.PI) * amp);
      px(x1, y, y < 7 ? "c" : "b");
      px(x1 + 1, y, y < 7 ? "a" : "c");
      px(x2, y, y < 7 ? "l" : "g");
      px(x2 - 1, y, y < 7 ? "q" : "l");
    }

    // 上昇し続ける小さな四角データ粒子
    const cubes = [
      { off: 0.0, side: 0, col: "c", hi: "a", dk: "b" },
      { off: 0.2, side: 1, col: "l", hi: "q", dk: "g" },
      { off: 0.4, side: 0, col: "c", hi: "w", dk: "B" },
      { off: 0.6, side: 1, col: "l", hi: "w", dk: "G" },
      { off: 0.8, side: 0, col: "c", hi: "a", dk: "b" }
    ];
    for (const cb of cubes) {
      const u = (cb.off + t / 24) % 1;
      const y = Math.round(18 - u * 15);
      const amp = 4.6 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.85));
      const x = Math.round(10.5 + Math.sin(u * Math.PI * 3.0 - ph * 2 + cb.side * Math.PI) * amp);
      px(x, y, cb.hi);
      px(x + 1, y, cb.col);
      px(x, y + 1, cb.col);
      px(x + 1, y + 1, cb.dk);
    }

    return canvas;
  };
})();
return cyber_data_stream_8bit;
},
function(){
const quantum_orbit_link_8bit = (() => {
  // 量子もつれ光環 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#161436", b: "#246cbc", c: "#3acafc", a: "#a2f6ff",
    M: "#361644", m: "#a22676", p: "#f254b6", q: "#ffb0e4",
    w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function orb(cx, cy, isPink) {
    for (let y = Math.floor(cy - 3); y <= Math.ceil(cy + 3); y++) {
      for (let x = Math.floor(cx - 3); x <= Math.ceil(cx + 3); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 2.6) continue;
        if (d <= 0.9) px(x, y, "w");
        else if (d <= 1.7) px(x, y, isPink ? "q" : "a");
        else if (d <= 2.3) px(x, y, isPink ? "p" : "c");
        else px(x, y, isPink ? "m" : "b");
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    const lx = 5 + Math.round(Math.cos(ph) * 0.7);
    const ly = 10.5 + Math.sin(ph) * 1.6;
    const rx = 16 + Math.round(Math.cos(ph + Math.PI) * 0.7);
    const ry = 10.5 + Math.sin(ph + Math.PI) * 1.6;

    // 絡み合う二本の光の波線
    for (let x = Math.round(lx); x <= Math.round(rx); x++) {
      const u = (x - lx) / Math.max(1, rx - lx);
      const baseY = ly + (ry - ly) * u;
      const env = Math.sin(u * Math.PI);
      const w1 = Math.sin(u * Math.PI * 2 - ph * 2) * 2.5 * env;
      const y1 = Math.round(baseY + w1);
      const y2 = Math.round(baseY - w1);
      if (y1 === y2 && u > 0.15 && u < 0.85) {
        px(x, y1, "w");
      } else {
        px(x, y1, u < 0.5 ? "a" : "c");
        px(x, y2, u > 0.5 ? "q" : "p");
      }
    }

    // 中央交点の白い閃き
    if (Math.abs(Math.sin(ph * 2)) < 0.65) {
      px(10, 10, "w"); px(11, 11, "w");
    }

    // 左右の光球（左:青、右:桃）
    orb(lx, ly, false);
    orb(rx, ry, true);

    return canvas;
  };
})();
return quantum_orbit_link_8bit;
},
function(){
const hex_forcefield_hit_8bit = (() => {
  // 六角シールド波紋 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#122c56", b: "#2470b8", c: "#36c4f8", a: "#94f2ff", q: "#e0fcff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const u = (t % 24) / 24;
    const waveR = u * 9.5;
    const cx = 10.5, cy = 10.5;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const ds = Math.hypot(dx / 7.8, dy / 8.2);
        if (ds > 1.02) continue;

        const r = Math.hypot(dx, dy);
        // ハニカム格子判定
        const row = Math.floor(y / 3);
        const hx = (x + (row & 1) * 2) % 4;
        const hy = y % 3;
        const edgeHex = (hx === 0 || hy === 0);

        const distWave = Math.abs(r - waveR);
        if (ds > 0.88) {
          px(x, y, distWave < 1.8 ? "w" : "c");
        } else if (distWave < 1.35) {
          px(x, y, edgeHex ? "w" : "a");
        } else if (edgeHex) {
          px(x, y, distWave < 2.8 ? "a" : "c");
        } else if (r < waveR && ((x + y) & 1)) {
          px(x, y, "b");
        }
      }
    }

    // 中央の衝撃閃き
    if (u < 0.35) {
      px(10, 10, "w"); px(11, 10, "w"); px(10, 11, "w"); px(11, 11, "w");
      px(9, 10, "q"); px(12, 11, "q");
    } else {
      px(10, 10, "q"); px(11, 11, "a");
    }

    return canvas;
  };
})();
return hex_forcefield_hit_8bit;
},
function(){
const plasma_fuel_cell_8bit = (() => {
  // プラズマ燃料セル 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#2c3042", m: "#626c88", s: "#a2aeca", h: "#dee8f8",
    M: "#881872", p: "#da3aba", q: "#ff86e4", l: "#ffdef8",
    g: "#44ee76", G: "#1a6838", w: "#ffffff", a: "#b8ecfc"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ledOn = (t % 16) < 8;

    // 透明円筒内部の桃紫プラズマ液
    for (let y = 5; y <= 16; y++) {
      for (let x = 7; x <= 14; x++) {
        const glow = Math.sin(y * 0.7 - ph * 2 + Math.cos(x * 0.6));
        const dMid = Math.abs(x - 10.5);
        if (dMid < 1.3 && glow > 0.2) px(x, y, "l");
        else if (dMid < 2.6) px(x, y, glow > 0.1 ? "q" : "p");
        else px(x, y, glow > 0.3 ? "p" : "M");
      }
    }

    // 泡立つ気泡（上昇）
    const bub = [[8, 0], [11, 12], [13, 24], [9, 36]];
    for (const [bx, off] of bub) {
      const by = 16 - (Math.floor((t + off) / 3) % 11);
      px(bx, by, "w");
    }

    // ガラス垂直反射筋
    for (let y = 5; y <= 16; y++) {
      if ((y + t) % 5 !== 0) px(8, y, "a");
    }

    // 銀色の保護フレームケージ
    rect(6, 5, 1, 12, "s");
    rect(15, 5, 1, 12, "m");
    rect(6, 8, 10, 1, "s"); px(6, 8, "h"); px(15, 8, "d");
    rect(6, 13, 10, 1, "s"); px(6, 13, "h"); px(15, 13, "d");

    // 上下の金属キャップと緑LED
    rect(5, 2, 12, 3, "s");
    rect(6, 2, 10, 1, "h");
    rect(5, 4, 12, 1, "d");
    rect(5, 17, 12, 3, "m");
    rect(6, 17, 10, 1, "s");
    rect(5, 19, 12, 1, "d");
    // 緑LED
    px(10, 3, ledOn ? "g" : "G"); px(11, 3, ledOn ? "w" : "G");
    px(10, 18, ledOn ? "w" : "G"); px(11, 18, ledOn ? "g" : "G");

    return canvas;
  };
})();
return plasma_fuel_cell_8bit;
},
function(){
const carbon_fiber_sheet_8bit = (() => {
  // カーボン繊維プレート 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#14121e", d: "#1c1e28", m: "#2c303e", s: "#444a5e", l: "#727a94", h: "#b8c4dc"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sweep = -4 + (t / 48) * 40; // 斜めに端から端へ滑る光沢

    // 厚み影（下面）
    for (let y = 16; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 17 && (x === 2 || x === 19)) continue;
        px(x, y, "k");
      }
    }

    // 角丸長方形カーボンプレート（斜め2x2格子編み模様）
    for (let y = 5; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) {
        const corner = (y === 5 || y === 16) && (x === 2 || x === 19);
        if (corner) continue;
        // 斜め織りパターン
        const u = (x + y) & 3;
        const v = (x - y + 40) & 3;
        const weave = (u < 2 && v < 2) || (u >= 2 && v >= 2);
        const rim = (y === 5 || x === 2);
        const diag = x + y - sweep;

        if (Math.abs(diag) < 1.1) {
          px(x, y, "h");
        } else if (Math.abs(diag) < 2.4) {
          px(x, y, weave ? "l" : "s");
        } else if (rim) {
          px(x, y, "s");
        } else {
          px(x, y, weave ? "m" : "d");
        }
      }
    }

    // 四隅のリベット金具
    px(4, 7, "s"); px(17, 7, "s"); px(4, 14, "s"); px(17, 14, "s");

    return canvas;
  };
})();
return carbon_fiber_sheet_8bit;
}
]);
