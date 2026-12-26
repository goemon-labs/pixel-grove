window.pixelBatch("5571-8bit",[
function(){
const speed_skate_8bit = (() => {
  // スピードスケートの滑走　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8c2414", c: "#e0481c", d: "#ff7a28", e: "#ffb048", p: "#14205c", q: "#24388c", r: "#3c5cc0", f: "#ffd4b0", m: "#8d8a9e", n: "#d6d2e0", W: "#ffffff", x: "#a8dcf8", y: "#5cb0e8" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 24 + Math.PI / 2;
    const s = Math.sin(ph);
    const bob = Math.round(Math.abs(Math.cos(ph)) * 0.8);
    const hip = [9, 11 + bob], sho = [15, 9 + bob];
    // 氷
    R(3, 21, 18, 1, "x");
    for (let k = 0; k < 4; k++) {
      const x = 19 - ((f + k * 5) % 16);
      fx(x, 21, "W"); fx(x + 1, 21, "W");
    }
    const thick = (x0, y0, x1, y1, c) => { L(x0, y0, x1, y1, c); L(x0 + 1, y0, x1 + 1, y1, c); };
    const leg = (e, near) => {
      const foot = [13 - e * 8, 18 - e * 2];
      const knee = [14 - e * 6, 15 + bob - e * 0.5];
      grp(() => {
        thick(hip[0], hip[1] + 1, knee[0], knee[1], near ? "r" : "p");
        thick(knee[0], knee[1], foot[0], foot[1], near ? "q" : "p");
        const bx = Math.round(foot[0]), by = Math.round(foot[1]);
        R(bx, by, 3, 1, near ? "c" : "a");
        R(bx - 1, by + 1, 5, 1, near ? "n" : "m");
      });
    };
    const arm = (swing, near) => {
      const elbow = [sho[0] - 2 + swing * 3, sho[1] + 4 - Math.abs(swing) * 3];
      const hand = [elbow[0] - 3 + swing * 5, elbow[1] + 1 - swing * swing * 2 - (swing < 0 ? -1.5 * swing : 0)];
      grp(() => {
        thick(sho[0] - 1, sho[1], elbow[0], elbow[1], near ? "e" : "a");
        L(elbow[0], elbow[1], hand[0], hand[1], near ? "e" : "a");
        R(Math.round(hand[0]) - 1, Math.round(hand[1]), 2, 2, near ? "q" : "p");
      });
    };
    const a = 0.5 + 0.5 * s;
    arm(-s, false);
    leg(1 - a, false);
    // 胴体
    grp(() => {
      for (let i = -1; i <= 2; i++) L(hip[0], hip[1] + i, sho[0], sho[1] + i, i < 0 ? "e" : i < 1 ? "d" : "c");
      E(hip[0], hip[1] + 1, 2, 1.6, "r");
    });
    leg(a, true);
    // 頭
    const hy = 7 + bob;
    grp(() => {
      E(18, hy, 2.6, 2.6, (x, y, nx, ny) => nx + ny < -0.5 ? "e" : "d");
      R(18, hy, 3, 1, "q");
      px(20, hy, "W");
      R(18, hy + 1, 3, 1, "f");
      R(18, hy + 2, 2, 1, "f");
    });
    arm(s, true);
    // 散る白い粉
    for (let k = 0; k < 8; k++) {
      const p = ((f + k * 3) % 12) / 12;
      const x = 7 - p * 5 + (k % 3), y = 20 - Math.sin(p * Math.PI) * (1 + (k % 4));
      fx(x, y, k % 3 === 0 ? "W" : k % 2 ? "x" : "y");
    }
    for (let k = 0; k < 2; k++) {
      const x = 6 - ((f + k * 4) % 8) * 0.5;
      fx(x, 6 + k * 3, "y"); fx(x + 1, 6 + k * 3, "x"); fx(x + 2, 6 + k * 3, "x");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speed_skate_8bit;
},
function(){
const bobotie_8bit = (() => {
  // 南アフリカのボボティ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a2014", b: "#7a3818", c: "#a85424", o: "#d8860c", p: "#f4ac10", q: "#ffcc28", r: "#ffe878", s: "#fff6b8", g: "#c4e888", h: "#2c6c28", i: "#54a434", u: "#14507c", v: "#2478a8", w: "#4cacd0", y: "#a8a4b8", n: "#d6d2e0", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 皿
    grp(() => E(12, 16.5, 9.2, 4.6, (x, y, nx, ny) => ny > 0.45 ? "u" : nx + ny < -0.4 ? "w" : "v"));
    // ひき肉の層
    grp(() => E(12, 15, 7.3, 3.6, (x, y) => (x * 3 + y) % 5 === 0 ? "c" : (x + y * 2) % 7 === 0 ? "a" : "b"));
    // 黄色い卵の層
    grp(() => E(12, 13, 7.3, 3.4, (x, y, nx, ny) => ny > 0.55 ? "o" : nx + ny < -0.6 ? "r" : "q"));
    for (const [x, y] of [[7, 13], [16, 14], [13, 11], [9, 15]]) px(x, y, "p");
    // ぷくっと弾む表面
    [[8, 13, 0], [17, 12, 16], [12, 15, 8]].forEach(([x, y, k]) => {
      const p = ((f + k) % 24) / 24;
      if (p < 0.35) px(x, y, "s");
      else if (p < 0.75) { R(x - 1, y, 3, 1, "r"); R(x, y - 1, 1, 2, "s"); px(x, y - 1, "W"); }
      else { fx(x - 2, y - 1, "s"); fx(x + 2, y - 1, "s"); }
    });
    // 月桂葉
    grp(() => T(8, 10, ["ii...", "hiii.", ".hhgi", "...hh"]));
    grp(() => T(12, 10, ["...ii", ".iiih", "ighh.", "hh..."]));
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 6 + k * 6, top = k === 1 ? 2 : 3;
      for (let y = top; y <= 7; y++) {
        if ((y + Math.floor(f / 2) + k * 2) % 8 > 5) continue;
        const x = x0 + Math.round(Math.sin(y * 1.2 + ph * 4 + k * 2) * 0.9);
        fx(x, y, "y");
        fx(x + 1, y, "n");
      }
    }
    if (f % 24 < 8) spark(3, 14, "n", "W");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bobotie_8bit;
},
function(){
const egg_cooker_8bit = (() => {
  // 蒸気のゆで卵器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#146470", b: "#1f8c90", c: "#38bcb4", d: "#80e0d4", e: "#c8fcf0", m: "#38344e", o: "#c9c7d6", s: "#d8b888", t: "#f4dcac", y: "#fff2d4", v: "#8cccec", w: "#b0dcf4", x: "#e4f6ff", r: "#8c1c24", R: "#e83430", Q: "#ff9048", Y: "#ffe060", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const on = f % 24 < 14;
    // 透明な丸ふた
    grp(() => {
      for (let y = 6; y <= 15; y++) {
        const half = Math.round(8 * Math.sqrt(1 - Math.pow((15 - y) / 10.5, 2)));
        for (let x = 12 - half; x <= 11 + half; x++) {
          const edge = y === 6 || x <= 12 - half || x >= 11 + half;
          px(x, y, edge ? "w" : "x");
        }
      }
    });
    // 輪に並ぶ卵
    const egg = (x, y) => {
      const j = Math.floor((f + x * 3) / 3) % 8 === 0 ? -1 : 0;
      grp(() => T(x, y + j, [".y.", "yWy", "yyt", ".t."]));
    };
    egg(7, 9);
    egg(11, 8);
    egg(15, 9);
    egg(5, 12);
    egg(9, 12);
    egg(13, 12);
    egg(17, 12);
    for (const [x, y] of [[5, 10], [5, 11], [6, 9], [7, 8], [8, 7]]) fx(x, y, "W");
    // 本体
    grp(() => {
      for (let y = 15; y <= 21; y++) {
        const inset = y >= 20 ? y - 19 : 0;
        for (let x = 3 + inset; x <= 20 - inset; x++) {
          const col = y === 15 ? "e" : x < 5 ? "c" : x < 7 ? "e" : x < 14 ? "d" : x < 18 ? "c" : "b";
          px(x, y, col);
        }
      }
    });
    grp(() => {
      R(7, 17, 10, 3, "m");
      R(8, 17, 3, 3, on ? "R" : "r");
      px(9, 18, on ? "Y" : "R");
      if (on) px(8, 17, "Q");
      R(12, 17, 4, 1, "o");
      R(12, 19, 4, 1, "o");
    });
    // 蒸気の穴
    grp(() => {
      R(10, 4, 4, 2, "c");
      R(10, 4, 4, 1, "d");
      R(11, 4, 2, 1, "a");
    });
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = Math.round(11.5 + side * (1 + p * 7)), y = Math.round(3 - Math.sin(p * Math.PI) + p * 2);
      fx(x, y, "w");
      fx(x + side, y, "v");
      if (p > 0.25) { fx(x, y + 1, "v"); fx(x + side, y + 1, "w"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_cooker_8bit;
},
function(){
const ink_cartridge_8bit = (() => {
  // 万年筆の替えインク筒　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#14206c", b: "#1f38a8", c: "#3060d8", d: "#6c9cf4", e: "#b8d4ff", m: "#56607e", n: "#8892b0", o: "#d0d8ec", u: "#8cb0dc", v: "#b8d4f0", w: "#e4f2ff", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const tube = (x, y, h, level, neckDown, bubbles) => {
      grp(() => {
        R(x - 1, y, 3, 1, "w");
        R(x - 2, y + 1, 5, h - 2, "w");
        R(x + 2, y + 1, 1, h - 2, "v");
        R(x - 1, y + h - 1, 3, 1, "v");
        const top = y + level;
        for (let i = -1; i <= 2; i++) {
          const wave = top + Math.round(Math.sin(i * 1.5 + ph * 3 + x) * 0.6);
          for (let yy = wave; yy <= y + h - 2; yy++) {
            px(x + i, yy, yy === wave ? "d" : i < 1 ? "c" : i < 2 ? "b" : "a");
          }
        }
        if (bubbles) {
          for (let k = 0; k < 2; k++) {
            const p = ((f + k * 24) % 48) / 48;
            px(x + Math.round(Math.sin(p * 10 + k * 2) * 0.8), y + h - 2 - p * (h - level - 3), "e");
          }
        }
        R(x - 1, y + 2, 1, h - 5, "W");
      });
      grp(() => {
        if (neckDown) {
          R(x - 1, y + h, 3, 1, "o");
          R(x, y + h + 1, 1, 1, "n");
        } else {
          R(x - 1, y - 2, 3, 2, "o");
          R(x + 1, y - 2, 1, 2, "n");
          px(x, y - 3, "o");
        }
      });
    };
    tube(5, 9, 13, 4, false, false);
    tube(19, 9, 13, 6, false, false);
    tube(12, 3, 11, 4, true, true);
    // ぽたりと落ちる雫
    const t = f % 24;
    if (t < 8) {
      px(12, 16, "c");
      if (t >= 4) px(12, 17, "d");
    } else if (t < 16) {
      const y = 17 + Math.round((t - 8) * (t - 8) * 0.05);
      px(12, y - 1, "d");
      px(12, y, "c");
    }
    const splash = t >= 16 && t < 21;
    grp(() => {
      R(splash ? 10 : 11, 21, splash ? 5 : 3, 1, "b");
      px(11, 21, "d");
    });
    if (splash) {
      const s = t - 15;
      for (const d of [-1, 1]) fx(12 + d * (1 + s * 0.3), 20 - s + s * s * 0.15, "c");
    }
    if (f % 16 < 6) spark(7, 3, "d", "e");
    if (f % 16 > 8) spark(17, 3, "d", "e");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ink_cartridge_8bit;
},
function(){
const road_stud_8bit = (() => {
  // 夜道の自発光びょう　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#38344e", b: "#4c4868", c: "#6a6688", m: "#6a7090", n: "#98a0bc", o: "#c8d0e4", p: "#eef2fc", y: "#c89820", Y: "#ffd93a", r: "#7a3814", s: "#a85018", t: "#e07018", u: "#ff9c20", v: "#ffd060", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const beam = f >= 28 && f < 42;
    const full = f >= 31 && f < 39;
    const on = f % 12 < 7;
    // 路面
    grp(() => {
      E(12, 16, 8.8, 5.6, (x, y) => {
        const h = (x * 37 + y * 91 + x * y) % 13;
        return h < 2 ? "c" : h < 4 ? "a" : "b";
      });
      for (const x of [3, 19]) {
        R(x, 15, 3, 1, "Y");
        R(x, 16, 3, 1, "y");
      }
    });
    // 金属の鋲
    grp(() => {
      E(12, 16, 6.6, 3.4, "m");
      E(12, 15, 6.4, 3.2, (x, y, nx, ny) => nx + ny < -0.6 ? "p" : nx + ny > 0.6 ? "n" : "o");
      E(12, 13, 4.6, 3.4, (x, y, nx, ny) => y > 13 ? "" : nx + ny < -0.7 ? "W" : nx + ny < 0 ? "p" : "o");
    });
    // 橙の灯
    grp(() => {
      for (let y = 12; y <= 15; y++) {
        const inset = y === 12 ? 1 : 0;
        for (let x = 9 + inset; x <= 15 - inset; x++) {
          const d = Math.hypot((x - 12) / 3.5, (y - 13.5) / 2);
          let col = full ? (d < 0.6 ? "W" : "Y") : on ? (d < 0.5 ? "v" : x % 2 ? "t" : "u") : x % 2 ? "r" : "s";
          px(x, y, col);
        }
      }
      if (full || on) px(10, 13, "W");
    });
    for (const [x, y] of [[7, 16], [17, 16], [12, 18]]) px(x, y, "p");
    // 点滅の光
    if (on && !beam) {
      const r = f % 12 < 3 ? 0 : 1;
      for (let k = 0; k < 2; k++) {
        fx(12, 7 - k - r, k ? "t" : "u");
        fx(6 - k - r, 9 - k - r, k ? "t" : "u");
        fx(18 + k + r, 9 - k - r, k ? "t" : "u");
      }
    }
    // 車の光と強い反射
    if (beam) {
      const u = (f - 28) / 14;
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 6; i++) {
          if ((i + f) % 4 < 3) fx(2 + i + k * 4, 3 + i - k, k ? "Y" : "y");
        }
      }
      if (full) {
        const len = 8 - (f % 2);
        for (let k = 5; k <= len; k++) {
          fx(12, 13 - k, "Y");
          fx(12 + k, 13 - k * 0.8, "Y");
          fx(12 - k, 13 - k * 0.8, "Y");
          fx(12 + k + 1, 13, "v");
          fx(12 - k - 1, 13, "v");
        }
        spark(12, 10, "Y", "W");
      }
      spark(Math.round(6 + u * 12), Math.round(12 - Math.sin(u * Math.PI) * 2), "Y", "W");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_stud_8bit;
},
function(){
const pixiu_8bit = (() => {
  // 財を食べる瑞獣ひきゅう　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function coin(x, y, w) {
    rect(x - w, y - 1, w * 2 + 1, 3, "#f5bb32");
    put(x - w, y - 1, "#fff7bd");
    put(x, y, "#c9861c");
  }
  function scene(f) {
    const wag = Math.sin(f / N * TAU * 2);
    const gulp = f % 16, full = gulp >= 9 && gulp < 15 ? 1 : 0;
    // 尾
    line(6, 16, 3, 14, "#27926a");
    line(3, 14, 4 + wag, 11, "#27926a");
    rect(Math.round(3.5 + wag), 9, 2, 2, "#ffe36b");
    // 脚
    rect(6, 18, 2, 4, "#17664f");
    rect(14, 17, 2, 5, "#27926a");
    put(16, 21, "#27926a"); put(8, 21, "#17664f");
    // 胴と金の腹
    ell(10, 16, 4.5 + full * 0.7, 3 + full * 0.6, "#27926a");
    ell(11, 17.5, 2 + full, 1.3 + full * 0.5, "#ffe36b");
    // 翼
    const lift = Math.round(wag);
    poly([[10, 14], [3, 5 - lift], [10, 8], [11, 12]], "#aef0cf");
    line(9, 13, 4, 6 - lift, "#4cc186");
    // たてがみ(頭を一周させて獅子らしく)
    ell(15, 11, 5.2, 5, "#c9861c");
    for (const [x, y] of [[10, 9], [11, 6], [10, 13], [12, 16], [15, 17], [19, 6]]) put(x, y, "#f5bb32");
    // 耳・角・顔
    put(13, 7, "#8fe6ac"); put(19, 7, "#8fe6ac");
    ell(16.5, 11, 3.4, 3.2, "#4cc186");
    line(16, 7, 15, 3, "#ffe36b"); put(16, 4, "#fff7bd");
    rect(15, 9, 2, 1, "#ffe36b"); rect(18, 9, 2, 1, "#ffe36b");
    put(15, 10, "#ffffff"); put(16, 10, K); put(18, 10, "#ffffff"); put(19, 10, K);
    rect(19, 11, 3, 2, "#8fe6ac"); put(21, 11, "#17664f");
    if (gulp < 8) { rect(17, 13, 5, 1, "#7a1630"); put(19, 13, "#e8566a"); put(21, 13, "#ffffff"); rect(17, 14, 4, 1, "#4cc186"); }
    else rect(17, 13, 4, 1, "#17664f");
    // 金貨
    if (gulp < 8) {
      const t = gulp / 8;
      coin(20 - Math.round(t), 4 + Math.round(t * t * 7), gulp % 4 < 2 ? 1 : 0);
    }
    coin(19, 20, 1);
    if (full) { spark(20, 15, 1, "#f5bb32"); }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pixiu_8bit;
},
function(){
const hikeshi_matoi_8bit = (() => {
  // 火消しの纏持ち　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2), sw2 = Math.sin(p * TAU * 2 - 1.2);
    // 屋根
    poly([[2.5, 22], [6.5, 19], [18, 19], [22, 22]], "#59677f");
    rect(6, 19, 13, 1, "#8593a8");
    for (let x = 6; x <= 18; x += 3) put(x, 21, "#3b465c");
    // 纏の柄と房
    const tx = Math.round(8 + sw * 2), ty = 6 + Math.round(Math.abs(sw));
    line(tx, ty, 13, 17, "#d1924a");
    for (let k = -2; k <= 2; k++) {
      line(tx + k, ty + 3, tx + k * 2 - sw2 * 2, ty + 7 - Math.abs(k), k % 2 ? "#bcc3d8" : "#ffffff");
    }
    rect(tx - 1, ty + 3, 3, 1, "#c22030");
    ell(tx, ty, 2.4, 2.4, "#ffffff");
    rect(tx, ty - 2, 1, 5, "#c22030");
    rect(tx - 2, ty, 5, 1, "#c22030");
    // 火消し
    line(14, 16, 13, 18, "#22306a"); line(17, 16, 19, 18, "#22306a");
    rect(13, 12, 6, 5, "#324a94");
    line(15, 12, 16, 15, "#ffffff");
    rect(13, 15, 6, 1, "#c22030");
    ell(16.5, 9, 2.5, 2.5, "#f4b786");
    rect(14, 6, 6, 2, "#2e2636");
    rect(14, 8, 6, 1, "#ffffff"); put(20, 9, "#ffffff"); put(21, 10 + Math.round(sw), "#ffffff");
    put(15, 10, K); put(18, 10, K);
    line(13, 13, 12, 14, "#f4b786"); put(12, 14, "#ffd9ac");
    // 火の粉
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 11) % 24) / 24;
      fx(21 - (k % 3) - t * 2, 17 - t * (8 + (k % 3) * 3), t < 0.5 ? "#ffa126" : "#e8442a");
    }
    if (f % 16 < 8) spark(4, 18, 1, "#ffa126"); else spark(20, 4, 1, "#ffa126");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hikeshi_matoi_8bit;
},
function(){
const receipt_printer_8bit = (() => {
  // レシート発行機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function strip(x, y, h) {
    for (let j = 0; j < h; j++) {
      const k = h - 1 - j;
      rect(x, y - j, 7, 1, "#ffffff");
      put(x + 6, y - j, "#dfe2ee");
      if (k % 2 === 1) rect(x + 1, y - j, [4, 3, 5, 2, 4][(k >> 1) % 5], 1, "#62637c");
    }
  }
  function scene(f) {
    const t = (f + 24) % N;
    // 本体
    poly([[2.5, 16], [5, 13], [19, 13], [21.5, 16]], "#62637c");
    rect(3, 15, 19, 6, "#434256");
    rect(3, 15, 19, 1, "#9294ae");
    rect(3, 20, 19, 1, "#2c2a3a");
    rect(6, 13, 13, 1, "#0b0a10");
    if (t < 34) {
      strip(9, 12, Math.min(9, Math.floor(t / 3) + 1));
      if (t < 30 && t % 3 === 0) { spark(5, 11, 1, "#8fd8ff"); spark(19, 10, 1, "#8fd8ff"); }
    } else {
      const k = t - 34;
      strip(9 + Math.round(k * 0.45), 11 - Math.round(k * 0.3), Math.max(3, 8 - (k >> 2)));
    }
    // 切り刃
    rect(6, 13, 13, 1, "#ccd2e6");
    for (let x = 7; x < 19; x += 2) put(x, 13, "#646c8c");
    if (t >= 32 && t < 36) { line(4, 12, 21, 12, "#ffffff", fx); spark(20, 12, 2, "#8fd8ff"); }
    rect(5, 17, 6, 3, "#124438");
    rect(6, 18, 3, 1, "#6df0a8");
    rect(14, 17, 2, 2, t < 30 && f % 6 < 3 ? "#8dff9a" : "#35b85a");
    rect(18, 17, 2, 2, "#c8343a");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return receipt_printer_8bit;
},
function(){
const stage_curtain_8bit = (() => {
  // 緞帳が上がる劇場舞台　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function ease(a, b, v) { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 24) % N / N;
    const up = ease(0.12, 0.42, t) - ease(0.68, 0.98, t);
    const bottom = Math.round(17 - up * 9);
    const spx = Math.round(12 + Math.sin(f / N * TAU * 2) * 4);
    // 舞台奥と板張りの床
    rect(5, 6, 15, 11, "#201a4a");
    for (let y = 7; y < 17; y++) {
      const w = Math.floor((y - 6) * 0.25);
      for (let x = spx - w; x <= spx + w; x++) if (x > 4 && x < 20 && (x + y) % 2 === 0) put(x, y, "#8d84c4");
    }
    rect(5, 17, 15, 5, "#bd7c3c");
    for (let x = 6; x < 20; x += 4) line(x, 17, x + (x - 12) * 0.2, 21, "#6e3c1c");
    ell(spx, 19, 3, 1, "#fff3b8");
    // 緞帳
    for (let x = 5; x < 20; x++) {
      const u = (x - 5) % 5;
      const e = bottom + (u === 2 ? 1 : 0);
      for (let y = 6; y <= e; y++) put(x, y, y === e ? "#ffe36b" : ["#700e20", "#c62c36", "#e85448", "#c62c36", "#9c1a2c"][u]);
    }
    // 飾り幕と柱
    rect(3, 3, 19, 3, "#c62c36");
    for (let x = 5; x < 20; x += 5) rect(x + 1, 6, 3, 1, "#9c1a2c");
    rect(3, 3, 19, 1, "#f0b832");
    for (let x = 5; x < 20; x += 5) rect(x + 1, 7, 3, 1, "#f0b832");
    rect(3, 4, 2, 18, "#f0b832"); rect(20, 4, 2, 18, "#b97d1a");
    rect(3, 5, 1, 15, "#fff8c4");
    rect(11, 3, 3, 3, "#ffe36b"); put(12, 4, "#d8303a");
    const s = Math.round(Math.sin(f / N * TAU * 2));
    for (const x of [6, 18]) { put(x, 8, "#f0b832"); rect(x + (x < 12 ? s : -s), 9, 1, 2, "#ffe36b"); }
    if (f % 24 < 6) spark(12, 3, 1, "#ffe36b");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stage_curtain_8bit;
},
function(){
const sea_blowhole_8bit = (() => {
  // 潮を噴く岩穴　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function ease(a, b, v) { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 28) % N;
    const power = ease(12, 20, t) - ease(32, 44, t);
    // 海
    for (let x = 3; x <= 21; x++) {
      const s = 18 + Math.round(Math.sin(x * 0.9 + f / N * TAU * 3) * 0.6);
      rect(x, s, 1, 22 - s, "#1661a0");
      put(x, s, "#b8f0f4");
      if ((x + (f >> 2)) % 5 === 0) put(x, 21, "#58c4e0");
    }
    // 岩と穴
    poly([[3, 20.5], [5, 16], [9, 14.5], [16, 14.5], [20, 17], [21.5, 20.5]], "#383a50");
    line(7, 15, 17, 15, "#7d8398");
    line(5, 17, 8, 16, "#54586e"); line(16, 16, 19, 18, "#54586e");
    rect(9, 15, 7, 1, "#06060c");
    // 潮柱
    if (power > 0.05) {
      const top = 15 - power * 10;
      for (let y = Math.round(top); y <= 15; y++) {
        const w = y < top + 4 ? 2 : 1;
        const x = 12 + Math.round(Math.sin(y * 0.9 + f * 1.7) * 0.4);
        rect(x - w, y, w * 2 + 1, 1, "#ffffff");
        put(x + w, y, "#58c4e0");
        if ((y * 2 + f * 3) % 5 === 0) put(x, y, "#b8f0f4");
      }
      ell(12, top, 1 + power * 3, power * 2, "#ffffff");
      ell(13, top + 1, power * 2, power, "#b8f0f4");
    } else {
      rect(11, 14, 3, 1, "#58c4e0");
    }
    if (t > 18) {
      for (let k = 0; k < 12; k++) {
        const u = (t - 18) / 30 + (k % 4) * 0.07;
        if (u > 1) continue;
        const side = k % 2 ? 1 : -1;
        fx(12 + side * (3 + (k * 5) % 6) * (0.4 + u), 6 + (k * 3) % 4 - Math.sin(u * Math.PI) * 3 + u * u * 9, k % 3 ? "#58c4e0" : "#2492c8");
      }
    }
    if (t > 8 && t < 20) for (let k = 0; k < 3; k++) fx(3 + k * 2, 15 - Math.sin((t - 8) / 12 * Math.PI) * (2 + k), "#58c4e0");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_blowhole_8bit;
}
]);
