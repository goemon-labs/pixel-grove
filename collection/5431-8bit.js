window.pixelBatch("5431-8bit",[
function(){
const moccasins_8bit = (() => {
  // ビーズ刺繍のモカシン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const step = Math.floor(f / 3) % 8;
    const shoe = (ox, oy, ph) => {
      rows(ox, oy, { t: "#cc8844", h: "#f8cd88", k: "#4a2414", w: "#f4ead8", d: "#8c4c26", m: "#e6ab62" }, [
        "........hhhh..",
        ".......hkkkkm.",
        "..hhhhhmttttm.",
        ".hwwwwwtttttt.",
        "htwwwwwtttttt.",
        "tttttttttttt..",
        ".dhdhdhdhddd.."
      ]);
      const bead = [[2, 4], [3, 3], [4, 4], [5, 3], [6, 4]];
      bead.forEach((p, i) => put(ox + p[0], oy + p[1], i === step % 5 ? "#ffffff" : i % 2 ? "#2b6fd8" : "#d02432"));
      // 房紐
      for (let i = 0; i < 3; i++) {
        const x = ox + 9 + i * 2, s = Math.round(Math.sin(t * 2 + i * 0.9 + ph) * 0.7);
        put(x, oy + 3, "#4a2414");
        put(x, oy + 4, "#e6ab62"); put(x + s, oy + 5, "#f8cd88");
      }
      const s = Math.round(Math.sin(t + ph));
      put(ox + 8, oy + 3, "#d02432"); put(ox + 8 + s, oy + 4, "#d02432"); put(ox + 8 + s, oy + 5, "#2b6fd8");
      if (f % 3 === 1) { const p = bead[step % 5]; fx(ox + p[0], oy + p[1] - 1, "#bfe4ff"); }
    };
    shoe(6, 3, 2);
    shoe(2, 12, 0);
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return moccasins_8bit;
},
function(){
const boater_hat_8bit = (() => {
  // カンカン帽　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    let hop = 0, spin = 0, tilt = 0;
    if (f >= 8 && f < 36) {
      const u = (f - 8) / 28;
      hop = Math.sin(u * Math.PI) * 6;
      spin = u * TAU * 2;
      tilt = Math.sin(u * TAU) * 0.22;
    } else if (f >= 36 && f < 42) {
      hop = [0, 1, 1, 1, 0, 0][f - 36];
    }
    const h = Math.round(hop);
    ell(10.5, 18.5, 7.5 - h * 0.5, 0.8, "#9aa0bc");
    const cy = 13 - h;
    const lean = (x) => Math.round((x - 10.5) * tilt);
    // つば
    for (let x = 2; x <= 19; x++) {
      const e = x < 3 || x > 18 ? 0 : x < 5 || x > 16 ? 1 : 2;
      for (let y = -e; y <= e; y++) put(x, cy + 1 + y + lean(x), y === e ? "#96641c" : x < 8 ? "#ffe89c" : x > 14 ? "#dcac44" : "#f2cc68");
    }
    // クラウンと帯
    for (let x = 5; x <= 16; x++) {
      const d = lean(x), edge = x === 5 || x === 16;
      for (let y = edge ? -4 : -5; y <= (edge ? 0 : 1); y++) {
        const band = y >= (edge ? -2 : -1);
        let c = (x + y + Math.floor(spin * 3)) % 2 ? "#f2cc68" : "#dcac44";
        if (y <= -4) c = y === -5 ? "#ffe89c" : "#f2cc68";
        if (band) c = y === (edge ? -1 : 0) ? (x > 13 ? "#6e0f1e" : "#c8222e") : x > 13 ? "#141a3c" : "#2f3f86";
        put(x, cy + y + d, c);
      }
    }
    // 帯の上を回るリボン結び
    const ka = spin - 0.7;
    if (Math.cos(ka) > 0.05) {
      const x = Math.round(10.5 + Math.sin(ka) * 5), y = cy + lean(x);
      rect(x - 1, y - 1, 2, 2, "#ff6a58");
      put(x - 2, y + 1, "#2f3f86"); put(x - 2, y + 2, "#4a5cb0"); put(x + 1, y + 1, "#2f3f86"); put(x + 1, y + 2, "#4a5cb0");
    }
    if (f >= 6 && f < 11) star(3, 17, "#ffcb3d");
    if (f >= 36 && f < 41) { const d = f % 2; fx(2 + d, 17, "#c8c7d0"); fx(19 - d, 17, "#c8c7d0"); }
    if (h === 0 && f % 16 < 6) star(7, cy - 4, "#fff09a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return boater_hat_8bit;
},
function(){
const inverness_cape_8bit = (() => {
  // 二重仕立てのインバネス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const lift = Math.max(0, Math.max(0, Math.sin(t)) + 0.14 * Math.sin(t * 4));
    const flut = Math.round(Math.sin(t * 3) * 0.6);
    const plaid = (tone) => (x, y) => {
      if (x % 4 === 3) return tone ? "#d8a45a" : "#bc8450";
      if (y % 4 === 3) return tone ? "#bc8450" : "#9a643a";
      const a = x % 4 === 1, b = y % 4 === 1;
      const C = tone ? ["#5a3420", "#7a4a2c", "#9a643a"] : ["#3a2014", "#5a3420", "#7a4a2c"];
      return a && b ? C[0] : a || b ? C[1] : C[2];
    };
    // 長い外套
    for (let y = 6; y <= 19; y++) {
      const half = 3 + (y - 6) * 0.25;
      const dx = y > 15 ? Math.round(lift) : 0;
      for (let x = Math.ceil(10.5 - half); x <= Math.floor(10.5 + half) + dx; x++) put(x, y, plaid(0)(x, y));
    }
    // 肩を覆う外掛け（左）
    for (let y = 5; y <= 12; y++) {
      const x0 = Math.round(Math.max(3 - (y > 10 ? flut : 0), 8 - (y - 4) * 1.1));
      for (let x = x0; x <= 10; x++) put(x, y, y === 12 ? "#2a160e" : plaid(1)(x, y));
    }
    // めくれる右の外掛けと裏地
    const up = Math.round(lift * 4);
    for (let x = 11; x <= 18; x++) {
      const k = Math.max(0, x - 12) / 6;
      const y0 = x < 14 ? 5 : x - 8;
      const y1 = Math.max(y0 + 1, 12 - Math.round(up * k));
      for (let y = y0; y <= y1; y++) put(x, y, y === y1 ? "#2a160e" : plaid(1)(x, y));
      if (up > 0) for (let y = y1 + 1; y <= 12 && x > 13; y++) put(x, y, y === y1 + 1 ? "#ff6a58" : "#a3162a");
    }
    // 襟とボタン
    rows(7, 2, { d: "#4a2a18", m: "#8c5a34" }, ["md....dm", "mdd..ddm", ".mddddm.", "...dd..."]);
    line(10, 6, 10, 19, "#2a160e");
    for (const y of [7, 10, 14, 17]) put(11, y, "#ffcb3d");
    if (lift > 0.35) {
      const d = Math.floor(f / 2) % 3;
      fx(2 + d, 15, "#8fb6ff"); fx(3 + d, 15, "#8fb6ff"); fx(1 + d, 18, "#8fb6ff"); fx(2 + d, 18, "#8fb6ff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return inverness_cape_8bit;
},
function(){
const blue_hawaii_8bit = (() => {
  // 青い常夏カクテル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 台と脚
    rect(9, 15, 2, 3, "#d4e6fa");
    rect(6, 18, 8, 1, "#a8c4e8"); rect(8, 17, 4, 1, "#d4e6fa");
    // 丸い杯と青い液
    for (let y = 8; y <= 14; y++) {
      const half = [6.5, 6.5, 6.5, 6, 5, 3.5, 1.5][y - 8];
      for (let x = Math.ceil(9.5 - half); x <= Math.floor(9.5 + half); x++) {
        put(x, y, y === 8 ? "#ffffff" : y === 9 ? "#9ce8ff" : x < 6 ? "#4cc4ff" : x > 12 ? "#1b66c4" : "#2694e8");
      }
    }
    put(4, 10, "#ffffff"); put(4, 11, "#ffffff"); put(5, 12, "#ffffff");
    // 氷
    const b = Math.round(Math.sin(t * 2) * 0.7);
    rect(6, 10 + b, 2, 2, "#c4f0ff"); rect(10, 11 - b, 2, 2, "#8cdcff");
    put(6, 10 + b, "#ffffff");
    // のぼる泡
    for (let i = 0; i < 3; i++) put([8, 11, 13][i], 13 - (Math.floor(f * (i % 2 + 1) / 4) + i * 2) % 4, "#ffffff");
    // パイン片
    rows(2, 2, { g: "#46923a", l: "#7cc24a", y: "#ffd21f", h: "#fff6b0", o: "#d88a10" }, ["g.l.g.", ".glg..", "..g...", "yhhyy.", "yyoyyo", "oyyoy.", ".ooo.."]);
    // 回る傘
    line(14, 6, 12, 9, "#d29a54");
    const spin = Math.floor(f / 6);
    const cols = ["#ff4f8c", "#ffcb3d"];
    put(15, 2, "#d29a54");
    [[13, 17], [12, 18], [11, 19]].forEach((r, j) => {
      for (let x = r[0]; x <= r[1]; x++) put(x, 3 + j, cols[Math.floor((x + spin + 2) / 2) % 2]);
    });
    put(11, 6, "#d81e62"); put(15, 6, "#d81e62"); put(19, 6, "#d81e62");
    // 紫の花
    rows(14, 9, { p: "#b476ee", d: "#8a46c8", y: "#ffd84a" }, [".pp.p", "pppdd", ".pyd.", "ppddd", ".d.d."]);
    if (f % 24 < 8) fx(3, 13, "#9ce8ff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return blue_hawaii_8bit;
},
function(){
const cider_bottle_glass_8bit = (() => {
  // りんごの発泡酒シードル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 傾いた緑の瓶
    for (let i = 0; i <= 8; i++) {
      const x = 11 + i, y = Math.round(3 + i * 0.45);
      const r = i < 3 ? 0 : 2;
      for (let d = -r; d <= (i < 3 ? 1 : r); d++) put(x, y + d, d < 0 ? "#5cc46c" : d > 1 ? "#1f6a3c" : "#2f9450");
    }
    rect(15, 4, 3, 4, "#f0dcb0"); put(16, 5, "#d02432"); put(16, 6, "#a3162a");
    put(10, 3, "#ffcb3d"); put(10, 4, "#cf8d1e");
    // 陶の丸椀
    ell(8, 13.5, 6, 1.8, "#f4d4a8");
    ell(8, 13.5, 4.8, 0.9, "#ffc52e");
    for (let y = 15; y <= 18; y++) {
      const half = [5.5, 4.8, 3.8, 2.2][y - 15];
      for (let x = Math.ceil(8 - half); x <= Math.floor(8 + half); x++) put(x, y, x < 6 ? "#f4d4a8" : x > 10 ? "#b9835a" : "#dcae82");
    }
    rect(3, 16, 11, 1, "#2b5fb8");
    // 高く注がれる金の液
    const sx = [9, 8, 8, 7, 7, 7, 7, 7, 7, 7];
    for (let j = 0; j < 10; j++) {
      const wob = j > 3 && j < 8 ? Math.round(Math.sin(j * 1.4 - t * 4) * 0.4) : 0;
      put(sx[j] + wob, 4 + j, (j - Math.floor(f / 2) + 48) % 4 === 0 ? "#fff6b8" : "#ffc52e");
      if (j > 0) put(sx[j] + wob - 1, 4 + j, "#e09a14");
    }
    // 弾ける泡
    for (let i = 0; i < 4; i++) {
      const on = (Math.floor(f / 3) + i) % 3;
      put(5 + i * 2, on ? 13 : 12, on === 2 ? "#ffffff" : "#fff6b8");
    }
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 6) % 16) / 16, s = i % 2 ? 1 : -1;
      fx(7 + s * u * (3 + i), 12 - Math.sin(u * Math.PI) * 3, i ? "#ffc52e" : "#fff6b8");
    }
    // りんご
    ell(16.5, 16, 2.8, 2.8, (x, y, nx, ny) => (nx + ny > 0.5 ? "#a3162a" : "#d02432"));
    put(15, 15, "#ff7a62");
    put(16, 13, "#6e3a1c"); put(16, 12, "#6e3a1c"); put(17, 12, "#46923a"); put(18, 11, "#8cd24a");
    if (f % 16 < 6) fx(15, 15, "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cider_bottle_glass_8bit;
},
function(){
const buttered_rum_8bit = (() => {
  // ホットバタードラム　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 取っ手
    rows(14, 10, { a: "#d4e6fa", b: "#a8c4e8" }, ["aaa.", "...a", "...a", "...b", "...b", "bbb."]);
    // 厚手の杯と琥珀の酒
    rect(3, 9, 11, 9, (x, y) => (y > 16 ? "#a8c4e8" : x === 3 ? "#d4e6fa" : x === 13 ? "#7a96c4" : x < 6 ? "#ffb43c" : x < 10 ? "#e48a20" : "#c06414"));
    rect(4, 18, 9, 1, "#7a96c4");
    line(5, 11, 5, 15, "#ffe0a0");
    for (let i = 0; i < 3; i++) put(7 + i * 2, 15 - (Math.floor(f / 4) + i * 2) % 4, "#ffd27a");
    rect(3, 8, 11, 1, "#ffffff"); rect(4, 9, 9, 1, "#c06414");
    // 肉桂棒
    line(12, 9, 17, 3, "#a85424");
    line(13, 9, 18, 3, "#7a3416");
    put(17, 2, "#d07c3c"); put(18, 2, "#d07c3c");
    // 回りながら溶けるバター
    const melt = (1 - Math.cos(t)) / 2;
    const w = Math.round(2 + melt * 2);
    rect(7 - w, 9, w * 2 + 1, 1, "#ffd84a");
    const cx = 7 + Math.round(Math.sin(t));
    const hh = melt > 0.6 ? 1 : 2;
    const turn = Math.floor(f / 6) % 4;
    rect(cx - 2, 9 - hh, 4, hh, "#e8a418");
    rect(cx - 2, 9 - hh, [2, 1, 3, 4][turn], hh, "#ffd44a");
    rect(cx - 2 + (turn % 2), 8 - hh, 3, 1, "#fff9c8");
    // 湯気
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 5; i++) {
        if ((i + 8 - Math.floor(f / 3) + k * 3) % 8 > 4) continue;
        const y = 5 - i + (k ? 0 : 0);
        if (y < 1) continue;
        fx(4 + k * 7 + Math.round(Math.sin(i * 1.2 - t * 2 + k * 2)), y, i % 2 ? "#c8cce4" : "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return buttered_rum_8bit;
},
function(){
const honey_lemonade_jar_8bit = (() => {
  // はちみつレモンの仕込み湯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const sink = Math.round((1 - Math.cos(t)) / 2 * 2);
    // 取っ手
    rows(15, 12, { a: "#76d4c4", b: "#2e8e96" }, ["aa.", "..a", "..a", "..b", "bb."]);
    // マグ
    rect(3, 12, 12, 6, (x) => (x < 5 ? "#76d4c4" : x > 12 ? "#2e8e96" : "#46b4b0"));
    rect(4, 18, 10, 1, "#1f6a78");
    rect(3, 11, 12, 1, "#b8f0dc");
    rect(4, 12, 10, 1, "#f2ae1a");
    for (let x = 5; x <= 12; x += 3) { put(x, 15, "#ffd84a"); put(x, 16, "#e8a418"); }
    // 浮かぶ輪切りレモン
    const b = Math.round(Math.sin(t * 2) * 0.6);
    const lemon = (x, y) => rows(x, y, { y: "#ffd21f", w: "#fff6c8", o: "#d8a010" }, [".yyy.", "ywywo", ".ooo."]);
    lemon(3, 10 + b);
    lemon(9, 11 - b);
    // 木の蜜すくい
    const hx = 11 - (sink > 1 ? 1 : 0), hy = 4 + sink;
    line(hx + 2, hy - 1, 18, 2, "#c98440");
    line(hx + 2, hy, 18, 3, "#9c5a2a");
    rows(hx - 2, hy - 2, { a: "#eab264", b: "#c98440", d: "#6e3a1c" }, [".adad", "adada", "bdbdb", ".bdb."]);
    // 金の糸
    for (let y = hy + 2; y <= 11; y++) {
      const x = hx - 1 + (y > hy + 3 ? Math.round(Math.sin(y - t * 3) * 0.4) : 0);
      put(x, y, (y - f + 480) % 4 === 0 ? "#fff09a" : "#ffcb3d");
    }
    // くるりと上る湯気
    for (let i = 0; i < 7; i++) {
      if ((i + 12 - Math.floor(f / 3)) % 12 > 7) continue;
      const a = i * 1.1 - t * 2;
      fx(4 + Math.round(Math.sin(a) * 1.4), 8 - i, i % 2 ? "#c8cce4" : "#ffffff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return honey_lemonade_jar_8bit;
},
function(){
const lamp_alley_night_8bit = (() => {
  // ガス灯の石畳路地　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    rect(3, 2, 16, 18, "#1e2c66");
    rect(2, 3, 18, 16, (x, y) => (y < 6 ? "#141c48" : y < 9 ? "#1e2c66" : "#2c4488"));
    put(9, 3, (f + 8) % 24 < 18 ? "#fff6d0" : "#8fa0e0");
    put(8, 7, f % 24 < 18 ? "#fff6d0" : "#8fa0e0");
    rows(11, 3, { m: "#fff0b0" }, ["mm", "m.", "mm"]);
    // 奥の家と左右の壁
    rows(8, 8, { h: "#232550", w: "#ffcb6a" }, ["..hh..", ".hhhh.", "hhhhhh", "hhwhhh", "hhwhhh"]);
    for (let x = 2; x <= 7; x++) rect(x, 3 + Math.max(0, x - 3), 1, 15 - x, x === 7 ? "#4c5288" : "#383c6e");
    for (let x = 14; x <= 19; x++) rect(x, 3 + Math.max(0, 18 - x), 1, 16 - Math.max(0, 18 - x), "#272a56");
    const win = (x, y, on) => {
      rect(x, y, 2, 2, on ? "#ffc450" : "#2a3058");
      if (on) rect(x, y, 2, 1, "#fff09a");
    };
    win(3, 6, true);
    win(4, 10, f % 48 < 30);
    win(17, 8, f % 48 > 10);
    // 石段
    for (let y = 13; y <= 19; y++) {
      const k = y - 13;
      const x0 = Math.max(3, 8 - k), x1 = Math.min(18, 13 + k);
      rect(x0, y, x1 - x0 + 1, 1, k % 2 ? "#3c4272" : "#8c94c8");
    }
    // ガス灯
    const fl = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0][f % 12];
    rect(12 + fl, 17, 6 - fl * 2, 1, "#b09468");
    line(15, 10, 15, 16, "#0c0c1c");
    rect(14, 16, 3, 1, "#2c2a48");
    rect(13, 5, 5, 1, "#2c2a48"); put(15, 4, "#ffcb3d");
    rect(14, 6, 3, 4, fl ? "#ffc040" : "#ffdc50"); put(15, 7, "#ffffff"); put(15, 8, "#ffffff");
    if (!fl) { put(13, 7, "#c89848"); put(17, 7, "#c89848"); put(13, 9, "#7a6a70"); put(17, 9, "#7a6a70"); put(15, 11, "#c89848"); }
    // そっと横切る黒猫
    if (f > 3 && f < 46) {
      const cx = Math.round(-1 + f * 0.5), gait = Math.floor(f / 3) % 2;
      const c = "#07060f";
      const cat = (dx, dy, col) => { const x = cx + dx; if (x >= 2 && x <= 19) put(x, 14 + dy, col || c); };
      for (let x = 0; x < 5; x++) { cat(x, 2); cat(x, 3); }
      for (let x = 3; x < 7; x++) { cat(x, 0); cat(x, 1); }
      cat(3, -1); cat(6, -1); cat(-1, 1); cat(-2, 0); cat(-2, -1);
      cat(gait, 4); cat(4 - gait, 4);
      cat(4, 1, "#c8ff5a"); cat(6, 1, "#c8ff5a");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return lamp_alley_night_8bit;
},
function(){
const lava_forge_cavern_8bit = (() => {
  // 溶岩の大鍛冶洞　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    rect(4, 2, 14, 18, "#4e2a2c");
    rect(2, 4, 18, 15, "#4e2a2c");
    ell(10.5, 11, 7.5, 7.5, (x, y) => (y > 13 ? "#7a2c18" : y > 9 ? "#551c18" : "#2a0e16"));
    for (const [x, h] of [[6, 2], [10, 1], [16, 3]]) { rect(x, 3, 3, 1, "#6e3c34"); rect(x + 1, 4, 1, h, "#6e3c34"); }
    // 鎖
    for (let y = 5; y <= 10; y++) put(5, y, y % 2 ? "#8a90a8" : "#5c6078");
    put(4, 11, "#8a90a8"); put(6, 11, "#5c6078"); put(5, 12, "#8a90a8");
    // 溶岩の川
    for (let x = 3; x <= 18; x++) {
      const y0 = 16 + Math.round(Math.sin(x * 0.7 + t) * 0.6);
      for (let y = y0; y <= 19; y++) {
        const v = Math.sin(x * 0.9 - t * 2 + y) + Math.sin(x * 0.35 + t - y * 1.3);
        put(x, y, y === y0 ? "#ffe860" : v > 0.8 ? "#ffb020" : v > -0.4 ? "#ff7010" : "#e03c08");
      }
    }
    // 泡
    for (const [x, p] of [[5, 0], [16, 13]]) {
      const u = (f + p) % 24;
      if (u < 14) rect(x, u < 7 ? 17 : 16, 2, u < 7 ? 1 : 2, "#ffe860");
      else if (u < 19) { fx(x - 1, 30 - u, "#ffe860"); fx(x + 2, 30 - u, "#ffe860"); }
    }
    // 金床
    rect(7, 16, 7, 2, "#6e3c34");
    rows(5, 12, { l: "#c4cadc", m: "#8a90a8", d: "#5c6078" }, [".llllllllll", "mmmmmmmmmd.", "...mmmdd...", "..mmmmddd.."]);
    // 赤熱の鉄と槌
    const u = f % 24;
    rect(8, 11, 4, 1, u >= 10 && u < 16 ? "#ffe860" : "#ff7010");
    const ang = u < 8 ? 0.75 + u * 0.04 : u < 10 ? [0.55, 0.0][u - 8] : u < 14 ? (u - 10) * 0.03 : 0.1 + (u - 14) * 0.065;
    const hx = 17 - Math.cos(ang) * 7, hy = 10 - Math.sin(ang) * 6;
    line(17, 11, hx, hy, "#c98440");
    rect(Math.round(hx) - 1, Math.round(hy) - 2, 3, 3, "#8a90a8");
    rect(Math.round(hx) - 1, Math.round(hy) - 2, 1, 3, "#c4cadc");
    // 火花
    if (u >= 10 && u < 18) {
      const d = u - 9;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * (0.08 + i * 0.17);
        const r = d * (1.1 + i % 2 * 0.4);
        fx(9 + Math.cos(a) * r, 10 + Math.sin(a) * r + d * d * 0.08, d < 4 ? "#ffffff" : "#ffe860");
      }
      if (d < 3) star(9, 10, "#ffe860");
    }
    for (let i = 0; i < 3; i++) fx(4 + i * 6, 15 - ((f + i * 8) % 24) * 0.35, i % 2 ? "#ffb020" : "#ff7010");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return lava_forge_cavern_8bit;
},
function(){
const world_tree_hamlet_8bit = (() => {
  // 大樹の根元の村　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    ell(10.5, 18, 8.5, 1.6, "#609c42");
    // 幹と根
    rect(8, 7, 6, 9, (x) => (x === 8 ? "#a2683a" : x > 11 ? "#5c3420" : "#7e4c2c"));
    rows(6, 15, { l: "#a2683a", m: "#7e4c2c", d: "#5c3420" }, ["..lmmmdd..", ".lmmmmmdd.", "lm.mmmd.dd", "m...d....d"]);
    put(10, 10, "#c48c50"); put(10, 11, "#c48c50"); put(12, 9, "#3a2016"); put(12, 10, "#3a2016");
    // 幹の扉
    rect(9, 13, 3, 4, "#ffcb50"); put(10, 12, "#ffcb50");
    line(10, 14, 10, 16, "#a8660c");
    // 天を覆う葉
    const br = Math.round(Math.sin(t) * 0.6);
    const leaf = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (x, y, nx, ny) => (ny < -0.4 ? "#9cd456" : ny > 0.45 ? "#1f5c38" : (x * 3 + y * 5) % 7 === 0 ? "#34823c" : "#5cac44"));
    leaf(5 + br, 7, 3.5, 2.6);
    leaf(16 - br, 7, 3.5, 2.6);
    leaf(7.5, 5, 4, 2.8);
    leaf(13.5, 5, 4, 2.8);
    leaf(10.5, 4.5, 4, 2.8);
    // 木漏れ日
    [[6, 5, 0], [14, 3, 12], [16, 8, 24], [10, 7, 36]].forEach(([x, y, p]) => {
      const u = (f + p) % 48;
      if (u < 8) star(x, y, "#fff6a0");
      else if (u < 18) fx(x, y, "#fff6a0");
    });
    // 丸窓の小さな家
    const house = (x, roof, hi, lit) => {
      rect(x, 15, 5, 4, "#f2d29c");
      rows(x, 12, { r: roof, h: hi }, ["..h..", ".hrr.", "hrrrr"]);
      rect(x + 1, 16, 2, 2, lit ? "#ffe060" : "#f0a830");
      put(x + 3, 18, "#8c5a34");
    };
    house(2, "#c2382a", "#ee6040", f % 24 < 18);
    house(15, "#2b6fc0", "#54a0e8", (f + 9) % 24 < 18);
    // 蛍
    for (let i = 0; i < 5; i++) {
      const bx = [3, 6, 15, 18, 13][i], by = [11, 10, 11, 10, 17][i];
      if ((f + i * 5) % 16 < 11) fx(bx + Math.round(Math.sin(t + i * 2.3)), by + Math.round(Math.cos(t * 2 + i) * 0.7), "#f4ff8c");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return world_tree_hamlet_8bit;
}
]);
