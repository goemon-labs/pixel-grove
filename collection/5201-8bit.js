window.pixelBatch("5201-8bit",[
function(){
const neti_pot_8bit = (() => {
  // 鼻うがいポット　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const sm = (t, a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const yy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const t = (f + 14) % 48;
    const tilt = sm(t, 0, 10) - sm(t, 36, 46);
    const d = Math.round(tilt * 2);
    const W = "#f6f7fb", L = "#dde2ef", D = "#a6a8c6", B = "#3f6fc0";
    layer(() => { line(17, 7, 19, 8, L); line(19, 8, 19, 11, L); line(19, 11, 17, 13, D); });
    layer(() => {
      poly([[2.6, 7 + d], [5, 6.4 + d], [10, 10], [10, 14.6]], W);
      line(4, 8 + d, 9, 14, L);
    });
    layer(() => {
      ell(13, 10, 5.4, 4.6, (nx, ny) => ny > 0.55 || nx > 0.7 ? D : nx + ny > 0.3 ? L : W);
      rect(11, 15, 5, 1, D);
    });
    for (let x = 8; x <= 18; x++) put(x, x < 10 || x > 16 ? 10 : 11, B);
    put(10, 13, B); put(13, 13, B); put(16, 13, B);
    layer(() => { rect(10, 4, 7, 2, L); rect(11, 3, 5, 1, W); });
    rect(11, 4, 5, 1, "#3f8fd0");
    put(10, 8, "#ffffff"); put(11, 7, "#ffffff");
    const flow = sm(t, 7, 12) - sm(t, 36, 42);
    const ty = 8 + d;
    if (flow > 0.3) {
      layer(() => {
        line(3, ty, 2, ty + 3, "#86cbf2");
        line(2, ty + 3, 2, 19, "#86cbf2");
        for (let y = ty; y <= 19; y++) if ((y - (f >> 1) + 48) % 4 === 0) put(2, y, "#dff5ff");
        rect(2, 19, f % 6 < 3 ? 6 : 5, 1, "#3f8fd0");
        put(3, 19, "#dff5ff");
      }, "#2a478c");
      const u = (f % 8) / 8;
      fx(5 + u * 3, 18 - Math.sin(u * Math.PI) * 3, "#86cbf2");
      fx(7 - u * 2, 17 - Math.sin(u * Math.PI) * 2, "#3f8fd0");
    } else {
      const u = (f % 12) / 12;
      fx(3, ty + 2 + 7 * u * u, "#86cbf2");
      fx(3, ty + 3 + 7 * u * u, "#3f8fd0");
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return neti_pot_8bit;
},
function(){
const dental_tray_8bit = (() => {
  // 歯型取りのトレー　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const sm = (t, a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(rows, x, y, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (ink[row[i]]) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const down = sm(f, 10, 18) - sm(f, 26, 34);
    const printed = f >= 26 || f < 12;
    const ink = { S: "#b4bed6", M: "#7d88a8", P: "#ee7a98", H: "#ffa6b8", D: printed ? "#a8385c" : "#ee7a98" };
    layer(() => paint([
      "SSPP........PPSS",
      "SPDP........PDPS",
      "SSPDP......PDPSS",
      "MSSPPDPDDPDPPSSM",
      ".MSSSPPPPPPSSSM.",
      "...MMSSSSSSMM..."
    ], 3, 13, ink));
    const oy = 2 + Math.round(down * 8);
    layer(() => paint([
      "PPP........PPP",
      "PWWP......PWWP",
      "PPWWP....PWWPP",
      ".PPWWCWWCWWPP.",
      "...PPPPPPPP..."
    ], 4, oy, { P: "#f5809a", W: "#fffdf4", C: "#d5d6e8" }), "#7d2a4a");
    if (f >= 17 && f < 23) {
      const r = (f - 17) >> 1;
      fx(3 - r, 12 + r, "#ffcb3d"); fx(18 + r, 12 + r, "#ffcb3d");
    }
    if (f >= 36 && f < 44) { fx(18, 9, "#ffa6b8"); fx(17, 10, "#ffa6b8"); fx(19, 10, "#ffa6b8"); fx(18, 11, "#ffa6b8"); fx(18, 10, "#ffffff"); }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return dental_tray_8bit;
},
function(){
const fetal_doppler_8bit = (() => {
  // 胎児心音の聴取器　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const yy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (ink[row[i]]) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const beat = f % 12;
    const push = beat < 3 ? 1 : 0;
    layer(() => {
      ell(8, 18, 6.6, 6.4, (nx, ny) => nx + ny < -0.7 ? "#ffd0a8" : nx > 0.5 ? "#d98d6a" : "#f2b48c");
      for (let i = 0; i < S; i++) { g[20 * S + i] = ""; g[21 * S + i] = ""; }
      rect(2, 19, 14, 1, "#8fa6e8");
      put(7, 16, "#b86a52");
    });
    const sway = Math.round(Math.sin(f / 48 * Math.PI * 4));
    layer(() => { line(17, 9, 18 + sway, 12, "#43b8b4"); line(18 + sway, 12, 16, 13, "#43b8b4"); });
    layer(() => {
      rect(13, 2, 7, 8, "#f6f7fb");
      rect(19, 3, 1, 7, "#b7b9d2");
      rect(14, 3, 5, 5, "#1f3a52");
    });
    paint(push ? ["X.X", "XXX", ".X."] : ["...", "X.X", ".X."], 15, 4, { X: "#ff6a94" });
    put(15, 9, "#43b8b4"); put(17, 9, "#8a86a8");
    layer(() => {
      poly([[14 - push, 9.6 + push], [17.4 - push, 12 + push], [14 - push, 14.4 + push], [11.6 - push, 12 + push]], "#f6f7fb");
      line(15 - push, 11 + push, 13 - push, 13 + push, "#43b8b4");
    });
    for (let k = 0; k < 2; k++) {
      const r = 3 + ((beat + k * 6) % 12) * 0.45;
      for (let a = 3.2; a <= 4.4; a += 0.2) fx(12 + r * Math.cos(a), 14 + r * Math.sin(a), "#ff5c8e");
    }
    const wave = [0, 0, 0, 0, 0, -1, -2, 1, 0, 0, 0, 0];
    let last = null;
    for (let x = 2; x <= 11; x++) {
      const y = 5 + wave[(x + f) % 12];
      if (last !== null) for (let yy = Math.min(y, last); yy <= Math.max(y, last); yy++) fx(x, yy, "#e8386c");
      fx(x, y, "#e8386c");
      last = y;
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fetal_doppler_8bit;
},
function(){
const thyroid_gland_8bit = (() => {
  // 甲状腺　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (ink[row[i]]) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const p = Math.sin(f / 48 * Math.PI * 4);
    layer(() => {
      rect(9, 4, 4, 15, "#e9c3c6");
      for (let y = 5; y <= 18; y += 2) rect(9, y, 4, 1, "#a9bcd8");
      rect(12, 4, 1, 15, "#9a6a84");
    });
    layer(() => paint(["WW..WW", "WWWWWC", "WWWWCC", ".WWCC."], 8, 2, { W: "#eef6fc", C: "#a9bcd8" }));
    const ink = { H: "#ffc070", O: "#ff9444", o: "#ec6434", r: "#c23a2e" };
    const big = p > 0.35;
    const left = big ? [
      "..HO...", ".HHOO..", "HHOOoo.", "HOOOoo.", "HOOoooo", "OOooooo", "Oooorrr", ".oorr..", "..rr..."
    ] : [
      ".......", "..HO...", ".HHOo..", ".HOOoo.", ".HOoooo", ".OOoooo", ".Oooorr", "..orr..", "......."
    ];
    layer(() => {
      paint(left, 3, 7, ink);
      paint(left.map(r => r.split("").reverse().join("")), 12, 7, ink);
      rect(9, 13, 4, 2, "#ec6434");
      put(9, 13, "#ff9444"); put(10, 13, "#ff9444");
    }, "#6a1420");
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      const x = 10.5 + s * (7 + 2.5 * u), y = (i < 2 ? 7 - 4 * u : 15 + 4 * u);
      fx(x, y, u < 0.5 ? "#ffb13d" : "#ffcb3d");
      if (u > 0.2 && u < 0.5) { fx(x - 1, y, "#fff09a"); fx(x + 1, y, "#fff09a"); fx(x, y - 1, "#fff09a"); fx(x, y + 1, "#fff09a"); }
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return thyroid_gland_8bit;
},
function(){
const dreadlocks_8bit = (() => {
  // 束ねたドレッドヘア　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const H = ["#56291a", "#7e4224", "#c07a3c"];
    const locks = [[6, 2, 15, 0.9, "#ffcb3d"], [14, 18, 15, 0.9, "#f2554a"], [8, 6, 18, 0.6, "#4cc2ac"], [12, 14, 18, 0.6, "#ffcb3d"], [10, 10, 19, 0.3, "#f2554a"]];
    for (const [x0, x1, y1, lag, bead] of locks) {
      const s = Math.sin(ph - lag);
      const end = y1 - Math.round(Math.abs(Math.cos(ph - lag)) * 0.8);
      for (let y = 9; y <= end; y++) {
        const u = (y - 9) / (end - 9);
        const x = Math.max(2, Math.min(18, Math.round(x0 + (x1 - x0) * Math.min(1, u * 2.5) + s * u * u)));
        const isBead = y === end - 3 || y === end - 2;
        put(x, y, isBead ? bead : H[y % 3 === 0 ? 2 : 1]);
        put(x + 1, y, isBead ? bead : H[y % 3 === 1 ? 1 : 0]);
        if (y === end - 3) put(x, y, "#fff6d8");
      }
    }
    const w = Math.round(Math.sin(ph) * 0.6);
    layer(() => {
      ell(10.5 + w, 5, 4.6, 3.2, (nx, ny) => nx + ny < -0.5 ? "#c07a3c" : nx > 0.4 ? "#56291a" : "#7e4224");
      put(9 + w, 4, "#56291a"); put(10 + w, 5, "#56291a"); put(12 + w, 3, "#56291a"); put(13 + w, 4, "#56291a");
    });
    layer(() => { rect(7, 8, 8, 1, "#e03a3e"); rect(7, 9, 8, 1, "#ffcb3d"); rect(7, 10, 8, 1, "#3e9a50"); });
    if (f % 12 < 5) {
      const s = (f % 24) < 12 ? 1 : -1;
      const x = 10.5 + s * 9.5;
      fx(x, 9, "#ff9c28"); fx(x, 7, "#ffcb3d"); fx(x - s, 8, "#ffcb3d");
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return dreadlocks_8bit;
},
function(){
const shush_finger_8bit = (() => {
  // しーっの人差し指　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const sm = (t, a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function paint(rows, x, y, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (ink[row[i]]) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const near = sm(f, 4, 12) - sm(f, 34, 44);
    const wink = f >= 14 && f < 32;
    const H = "#4c2a40";
    layer(() => ell(10.5, 9.5, 8.6, 7.6, (nx, ny) => ny < -0.5 && nx < 0.2 ? "#744058" : H));
    layer(() => ell(10.5, 11, 7, 6.6, (nx, ny) => nx + ny > 0.8 ? "#f2b48c" : "#ffd0a8"));
    paint([
      "..HHHHHHHHHH..",
      ".HHHHHHHHHHHH.",
      "HHHHH.HHH.HHHH",
      "HH.........HHH",
      "H............H"
    ], 4, 3, { H });
    put(7, 3, "#a86078"); put(8, 3, "#a86078");
    rect(6, 9, 2, 3, K); put(6, 9, "#ffffff");
    if (wink) { put(13, 10, K); put(14, 11, K); put(15, 10, K); }
    else { rect(14, 9, 2, 3, K); put(14, 9, "#ffffff"); }
    put(5, 12, "#ff8a8a"); put(6, 12, "#ff8a8a"); put(15, 12, "#ff8a8a"); put(16, 12, "#ff8a8a");
      const dy = near > 0.5 ? -1 : 0;
    paint(["RRdPPdRR", ".rdLLdr."], 7, 14, { R: "#e03a5a", r: "#ff7a8a", d: "#c07a60", P: "#ffe6c8", L: "#ffe6c8" });
    paint(["dPPd", "dLLd"], 9, 12 + dy, { d: "#c07a60", P: "#ffa8a0", L: "#ffe6c8" });
    layer(() => {
      rect(8, 16, 7, 4, "#f2b48c");
      rect(10, 16, 2, 2, "#ffe6c8");
      rect(9, 16, 1, 2, "#c07a60"); rect(12, 16, 1, 2, "#c07a60");
      rect(12, 18, 3, 1, "#d98d6a");
    }, "#8a3a30");
    if (near > 0.4) {
      const k = (f % 8) >> 2;
      fx(6 - k, 14, "#4580dc"); fx(5 - k, 14, "#72b4f5");
      fx(6 - k, 16, "#4580dc"); fx(5 - k, 17, "#72b4f5");
    }
    if (wink && f < 22) { fx(19, 7, "#ffcb3d"); fx(18, 8, "#ffcb3d"); fx(20, 8, "#ffcb3d"); fx(19, 9, "#ffcb3d"); fx(19, 8, "#ffffff"); }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return shush_finger_8bit;
},
function(){
const forked_tongue_8bit = (() => {
  // 二又の蛇の舌　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const sm = (t, a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (ink[row[i]]) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }

  const scene = function (f) {
    const c = (f + 7) % 24;
    const out = c < 18 ? sm(c, 0, 4) * (1 - sm(c, 14, 18)) : 0;
    const ext = 0.25 + 0.75 * (f % 48 < 24 ? out : out * 0.9);
    const wob = out > 0.5 ? Math.round(Math.sin(f * Math.PI / 2)) : 0;
    const ink = { g: "#43a047", L: "#72c84c", H: "#b4e86a", D: "#2a7240", Y: "#f7d65a", y: "#d8ac34", m: "#7a1c3c", w: "#fffaf0", e: "#fff09a", k: "#1a0c18" };
    layer(() => paint([
      "......LLLL..",
      "....LLHHLLg.",
      "...LLeeeLLgg",
      "..LLLekeLggg",
      ".LkLLeeeLggD",
      "LLLLLLLLgggD",
      "gggggggggggD",
      ".wmmwmmmgggD",
      ".mmmmmmggggD",
      ".YYmmmggggD.",
      "..yYYYgggDD.",
      "....YYggDD..",
      "...YYggDD...",
      "..ggggDD....",
      "..DDDD......"
    ], 8, 4, ink));
    if (f >= 34 && f < 36) { rect(12, 6, 3, 3, "#43a047"); rect(12, 7, 3, 1, K); }
    const bx = Math.round(10 - 5 * ext);
    layer(() => {
      line(14, 12, bx, 12, "#ee3c48");
      line(bx, 12, bx - 2, 10 + wob, "#ee3c48");
      line(bx, 12, bx - 2, 14 + wob, "#ee3c48");
      put(bx + 1, 12, "#ff7a70"); put(bx + 2, 12, "#ff7a70");
    }, "#4a0c24");
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return forked_tongue_8bit;
},
function(){
const luminol_glow_8bit = (() => {
  // ルミノール発光実験　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const yy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    layer(() => poly([[8, 7], [13, 7], [13, 11], [18.6, 18], [17.6, 20], [3.4, 20], [2.4, 18], [8, 11]], "#24244c"));
    const top = 12 + Math.round(Math.sin(ph * 2) * 0.6);
    for (let y = top; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if (g[y * S + x] !== "#24244c" || g[y * S + x - 1] === K || g[y * S + x + 1] === K) continue;
        const dx = x - 10.5, dy = (y - 15.5) * 1.4;
        const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const v = 0.5 + 0.34 * Math.sin(a * 2 + r * 1.1 - ph * 4) + 0.3 * (1 - r / 8);
        put(x, y, y === top ? "#7ce4ff" : v > 0.85 ? "#e6ffff" : v > 0.62 ? "#7ce4ff" : v > 0.38 ? "#38a8f0" : "#2a68cc");
      }
    }
    line(9, 8, 9, 11, "#8fa0e0"); line(8, 12, 4, 17, "#8fa0e0");
    layer(() => rect(7, 6, 7, 1, "#8fa0e0"));
    layer(() => {
      line(18, 2, 14, 5, "#b4c4e8"); line(19, 3, 15, 6, "#7c8cc0");
      line(17, 2, 13, 5, "#e6f0ff");
      line(16, 4, 14, 5, "#38a8f0"); line(17, 4, 15, 6, "#38a8f0");
    });
    line(13, 6, 11, 7, "#7ce4ff"); line(11, 7, 11, top, "#7ce4ff");
    put(11, 8 + (f % 4), "#e6ffff");
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 10.5 + s * (3 + 6 * u), y = 6 - 3 * Math.sin(u * Math.PI) + 8 * u * u;
      fx(x, y, u < 0.5 ? "#38a8f0" : "#2a68cc");
      if (u > 0.15 && u < 0.45) fx(x, y - 1, "#7ce4ff");
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return luminol_glow_8bit;
},
function(){
const newton_disc_8bit = (() => {
  // ニュートンの色円盤　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const sm = (t, a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const cols = ["#e8283c", "#ff8a1e", "#ffe030", "#38c050", "#20b4d8", "#3858d8", "#9a40c8"];
    const u = f / 48, TAU = Math.PI * 2;
    const speed = (1 - Math.cos(u * TAU)) / 2;
    const ang = TAU * 3 * (u - Math.sin(u * TAU) / TAU) + 0.25;
    const blur = Math.round(sm(speed, 0.25, 0.95) * 4);
    const mix = c => {
      const n = parseInt(c.slice(1), 16);
      return "#" + [16, 8, 0].map(s => {
        const v = (n >> s) & 255;
        return Math.round(v + (248 - v) * blur * 0.21).toString(16).padStart(2, "0");
      }).join("");
    };
    const tint = cols.map(mix);
    layer(() => { rect(9, 16, 3, 2, "#7d88a8"); rect(3, 18, 16, 1, "#dc9a4e"); rect(3, 19, 16, 1, "#8a4826"); });
    layer(() => ell(10.5, 9, 7.6, 7.4, (nx, ny) => nx + ny < 0 ? "#e6edfa" : "#7d88a8"));
    ell(10.5, 9, 6.4, 6.2, (nx, ny, x, y) => {
      let a = (Math.atan2(y - 9, x - 10.5) - ang) / TAU * 7;
      a = ((a % 7) + 7) % 7;
      return tint[Math.floor(a)];
    });
    layer(() => rect(10, 8, 2, 2, "#e6edfa"), "#4d5573");
    put(11, 9, "#7d88a8");
    const h = ang * 2 / 3;
    layer(() => ell(17, 17, 2, 2, "#ffcb3d"));
    layer(() => rect(Math.round(17 + 2 * Math.cos(h)) - 1, Math.round(17 + 2 * Math.sin(h)) - 1, 2, 2, "#f2554a"));
    if (speed > 0.55) {
      for (let a = -0.9; a <= -0.2; a += 0.12) fx(10.5 + 9.5 * Math.cos(a + (f % 4) * 0.1), 9 + 9.5 * Math.sin(a + (f % 4) * 0.1), "#8fa0c8");
      for (let a = 3.4; a <= 4.0; a += 0.12) fx(10.5 + 9.5 * Math.cos(a + (f % 4) * 0.1), 9 + 9.5 * Math.sin(a + (f % 4) * 0.1), "#8fa0c8");
    }
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return newton_disc_8bit;
},
function(){
const capillary_tubes_8bit = (() => {
  // 毛細管現象の実験　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の部品と重なる所だけ区切り線を引く（外周の輪郭は最後に一括）
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (prev[i] && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    layer(() => {
      rect(2, 16, 18, 3, "#a8c8ec");
      rect(3, 19, 16, 1, "#6e90c0");
      rect(3, 16, 16, 1, "#ee4c9c");
      rect(3, 17, 16, 1, "#c4287a");
      put(4, 18, "#ffffff"); put(5, 18, "#ffffff");
    });
    const tubes = [[2, 5, 12], [8, 4, 10], [13, 3, 7], [17, 2, 4]];
    tubes.forEach(([x, w, top], i) => {
      const lv = top + Math.round(Math.sin(ph * 2 + i * 1.4));
      layer(() => {
        rect(x, 2, w, 14, "#d4e8fc");
        rect(x, lv, w, 17 - lv, "#ee4c9c");
        rect(x, lv, w, 1, "#ff8cc4");
        if (w > 2) { put(x, lv - 1, "#ee4c9c"); put(x + w - 1, lv - 1, "#ee4c9c"); }
        rect(x + w - 1, lv + 1, 1, 15 - lv, "#c4287a");
        rect(x, 2, w, 1, "#ffffff");
      }, "#35507e");
      if (lv > 6) line(x, 3, x, lv - 3, "#ffffff");
      const gy = 15 - ((f + i * 12) % 24) / 24 * (14 - lv);
      put(x + (w >> 1), gy, "#ffd0e8");
      if ((f + i * 12) % 48 < 6) fx(x + 1, lv - 1, "#ffffff");
    });
    const sx = 3 + ((f >> 1) % 16);
    put(sx, 16, "#ffd0e8");
  };

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y * S + x];
        if (!c && ((x > 0 && g[y * S + x - 1]) || (x < S - 1 && g[y * S + x + 1]) || (y > 0 && g[(y - 1) * S + x]) || (y < S - 1 && g[(y + 1) * S + x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return capillary_tubes_8bit;
}
]);
