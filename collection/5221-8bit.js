window.pixelBatch("5221-8bit",[
function(){
const step_stool_8bit = (() => {
  // 折りたたみ踏み台　12fps・48コマ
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
    const t = (f + 4) % 48;
    const o = t < 28 ? 1 : t < 34 ? 1 - sm(t, 27, 34) : t < 38 ? 0 : sm(t, 37, 43);
    const lit = f < 8 ? 0 : f < 16 ? 1 : f < 22 ? 2 : -1;
    const top = Math.round(5 - (1 - o));
    const sp = 1.5 + 3 * o;
    const lx = y => Math.round(7.5 - sp * (y - top) / (18 - top));
    const rx = y => Math.round(12.5 + sp * (y - top) / (18 - top));
    for (const [n, y] of [[1, 9], [0, 14]]) {
      rect(lx(y) + 2, y, rx(y) - lx(y) - 2, 1, lit === n ? "#fffbd0" : "#ffffff");
      rect(lx(y) + 2, y + 1, rx(y) - lx(y) - 2, 1, lit === n ? "#ffb830" : "#98a2c0");
      if (lit === n) { fx(rx(y) + 3, y - 1, "#ffb830"); fx(rx(y) + 4, y, "#ffcb3d"); fx(lx(y) - 2, y, "#ffb830"); }
    }
    for (let y = top; y <= 18; y++) {
      put(lx(y), y, "#ff6a50"); put(lx(y) + 1, y, "#e03a36");
      put(rx(y), y, "#e03a36"); put(rx(y) + 1, y, "#a81c2c");
    }
    rect(lx(18) - 1, 19, 4, 1, "#504a68"); rect(rx(18) - 1, 19, 4, 1, "#504a68");
    layer(() => {
      rect(6, top - 2, 10, 1, lit === 2 ? "#fffbd0" : "#ff6a50");
      rect(6, top - 1, 10, 2, lit === 2 ? "#ffb830" : "#e03a36");
    });
    if (lit === 2) { fx(3, top - 1, "#ffcb3d"); fx(4, top - 2, "#ffb830"); fx(18, top - 1, "#ffcb3d"); fx(17, top - 2, "#ffb830"); }
    if (t >= 42 || t < 2) {
      fx(2, 16, "#8fa0c8"); fx(2, 13, "#8fa0c8"); fx(20, 16, "#8fa0c8"); fx(20, 13, "#8fa0c8");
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
return step_stool_8bit;
},
function(){
const technical_pen_8bit = (() => {
  // 製図用の極細ペン　12fps・48コマ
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
    const TAU = Math.PI * 2;
    layer(() => poly([[2, 7], [14, 6], [16, 18.4], [4, 19.4]], "#f8f6ee"));
    put(14, 18, "#b7b9d2"); put(13, 18, "#b7b9d2"); put(14, 17, "#b7b9d2");
    const t = (f + 30) % 48;
    const prog = Math.min(1, t / 40);
    const spiral = u => {
      const a = u * TAU * 2, r = 0.5 + 3.7 * u;
      return [7.5 + r * Math.cos(a), 14 + r * Math.sin(a) * 0.9];
    };
    const fade = sm(t, 44, 48);
    for (let i = 0; i <= 90; i++) {
      const u = prog * i / 90;
      if (i / 90 >= fade) { const p = spiral(u); put(p[0], p[1], "#2a2060"); }
    }
    const lift = sm(t, 40, 44) - sm(t, 45, 48);
    const end = spiral(prog), start = spiral(0);
    const back = sm(t, 41, 48);
    const x = Math.round(end[0] + (start[0] - end[0]) * back);
    const y = Math.round(end[1] + (start[1] - end[1]) * back - lift * 2);
    const at = d => [Math.min(x + d, 18), Math.max(3, y - d)];
    layer(() => {
      put(x, y, "#7d88a8");
      put(x + 1, y - 1, "#e6edfa");
      for (let d = 2; d <= 7; d++) {
        const [ax, ay] = at(d);
        const c = d === 2 ? "#b4bed6" : d === 4 ? "#ffcb3d" : d === 6 ? "#f2554a" : "#4a4a78";
        put(ax, ay, c); put(ax + 1, ay, c);
        put(ax, ay - 1, d === 4 ? "#fff09a" : d === 2 ? "#e6edfa" : d === 6 ? "#ffa184" : "#8a8ac0");
      }
    }, "#7d7a9a");
    if (t < 40 && f % 4 < 2) fx(x - 1, y + 1, "#4a3c90");
    if (f % 24 < 8) { fx(19, 12, "#72b4f5"); fx(18, 13, "#72b4f5"); fx(20, 13, "#72b4f5"); fx(19, 14, "#72b4f5"); fx(19, 13, "#ffffff"); }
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
return technical_pen_8bit;
},
function(){
const watoji_book_8bit = (() => {
  // 和綴じの帳面　12fps・48コマ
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
    const N = "#2c408c", Nd = "#1c2a62", P = "#f2e6c8";
    const tight = f < 20 ? sm(f, 3, 8) - sm(f, 12, 18) : 0;
    layer(() => {
      poly([[3, 6], [16, 4], [19.4, 18], [6, 19.4]], Nd);
      poly([[3, 5], [16, 3], [19, 17], [6, 19]], P);
    });
    layer(() => {
      poly([[2.6, 4], [16, 2], [18.4, 16], [5, 18.4]], N);
      line(3, 4, 15, 2, "#7e9ae0");
    });
    layer(() => poly([[5, 5.4], [8.4, 5], [10, 13], [6.6, 13.6]], "#fffaea"), Nd);
    line(6, 7, 7, 11, "#c02a38");
    const th = tight > 0.6 ? "#ffffff" : "#f2e2c0";
    const d = Math.round(tight);
    line(13 - d, 3, 16 - d, 16, th);
    for (const [y, x] of [[4, 13], [8, 14], [12, 15]]) line(x - d, y, x + 3, y, th);
    if (tight > 0.8) {
      fx(11, 7, "#ffcb3d"); fx(10, 8, "#ffcb3d"); fx(11, 9, "#ffcb3d"); fx(11, 8, "#fffbd0");
      fx(19, 11, "#ffcb3d"); fx(20, 10, "#ffcb3d");
    }
    const sw = Math.round(Math.sin(f / 48 * Math.PI * 4));
    layer(() => { line(16, 17, 17, 18, "#f2e2c0"); line(17, 18, 17 + sw, 19, "#f2e2c0"); });
    if (f >= 20 && f < 46) {
      for (let k = 2; k >= 0; k--) {
        const u = (f - 20 - k * 4) / 16;
        if (u <= 0 || u >= 1) continue;
        const a = u * Math.PI * 0.55;
        const c = Math.cos(a), s = Math.sin(a);
        const top = [13 - 10 * c, 3 + 1.5 * c - s];
        const bot = [15.5 - 10 * c, 16.5 + 1.5 * c - 3 * s];
        layer(() => {
          poly([[13, 3], top, bot, [15.5, 16.5]], P);
          line(top[0], top[1], bot[0], bot[1], "#fffaea");
          line(top[0] + 2, top[1] + 4, top[0] + 3, top[1] + 9, "#a89878");
        }, "#6a5a48");
      }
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
return watoji_book_8bit;
},
function(){
const wax_tablet_8bit = (() => {
  // 蝋板と尖筆　12fps・48コマ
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
    for (const x of [2, 12]) {
      layer(() => {
        rect(x, 4, 8, 14, "#dc9a4e");
        rect(x, 4, 8, 1, "#f5c477");
        rect(x, 17, 8, 1, "#8a4826");
        rect(x + 1, 6, 6, 10, "#24202e");
        rect(x + 1, 6, 6, 1, "#14121e");
      });
    }
    layer(() => { rect(10, 7, 2, 2, "#c06a48"); });
    layer(() => { rect(10, 13, 2, 2, "#c06a48"); });
    for (let i = 0; i < 4; i++) {
      const y = 8 + i * 2;
      rect(4, y, i === 3 ? 2 : 4, 1, "#b0a080");
      put(5 + (i % 2), y, "#24202e");
    }
    const t = (f + 16) % 48;
    const rows = [8, 10, 12, 14];
    const written = Math.min(4, t / 7);
    const wipe = sm(t, 32, 45);
    const edge = 7 + 10 * wipe;
    for (let i = 0; i < 4; i++) {
      const q = Math.max(0, Math.min(1, written - i));
      if (q <= 0 || (rows[i] < edge - 0.5 && t >= 32)) continue;
      const n = Math.round(q * 5);
      for (let k = 0; k < n; k++) if (k !== (i * 2 + 2) % 5) put(13 + k, rows[i], "#e8d8a8");
    }
    let tx, ty, flat = false;
    if (t < 28) {
      const i = Math.min(3, Math.floor(t / 7));
      tx = 13 + (t % 7) / 7 * 5; ty = rows[i];
    } else if (t < 32) {
      tx = 18 - (t - 28) * 0.5; ty = 14 - (t - 28) * 1.8;
    } else if (t < 45) {
      tx = 15 + Math.round(Math.sin(t * Math.PI / 2) * 1.4); ty = edge; flat = true;
    } else {
      tx = 14 - (t - 45) * 0.3; ty = 15 - (t - 45) * 2.4;
    }
    tx = Math.min(15, Math.round(tx)); ty = Math.round(ty);
    layer(() => {
      if (flat) {
        rect(tx - 1, ty - 1, 3, 2, "#e6edfa");
        line(tx + 1, ty - 2, tx + 4, Math.max(2, ty - 6), "#b4bed6");
      } else {
        put(tx, ty, "#e6edfa");
        line(tx + 1, ty - 1, tx + 4, Math.max(2, ty - 6), "#b4bed6");
        rect(tx + 3, Math.max(2, ty - 7), 2, 2, "#7d88a8");
      }
    });
    if (!flat && t < 28 && f % 4 < 2) { fx(tx - 1, ty - 1, "#fff0c0"); }
    if (t >= 45) { fx(17, 6, "#ffcb3d"); fx(16, 7, "#ffcb3d"); fx(18, 7, "#ffcb3d"); fx(17, 8, "#ffcb3d"); fx(17, 7, "#fffbd0"); }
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
return wax_tablet_8bit;
},
function(){
const library_card_stamp_8bit = (() => {
  // 図書の貸出票と日付印　12fps・48コマ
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
    const down = sm(f, 30, 38) - sm(f, 39, 46);
    const top = Math.round(6 + 7 * down);
    const RED = "#d8283c";
    layer(() => {
      rect(2, 10, 18, 10, "#2e8264");
      rect(2, 19, 18, 1, "#1f5c4a");
      rect(3, 11, 16, 7, "#f2e6c8");
    });
    layer(() => {
      rect(4, top, 12, 17 - top, "#fff8e0");
      rect(4, top + 2, 12, 1, "#d85060");
      if (top + 6 < 17) rect(4, top + 6, 12, 1, "#8ab0d8");
      rect(9, top + 3, 1, 14 - top, "#8ab0d8");
      put(6, top + 1, "#6a6480"); put(8, top + 1, "#6a6480"); put(10, top + 1, "#6a6480");
    });
    const mark = (x, y) => {
      if (y > 11 && down > 0.5) return;
      paint([".XX.", "XooX", "XooX", ".XX."], x, y, { X: RED, o: "#ffa0a8" });
    };
    mark(4, top + 3);
    if (f >= 14 && f < 39) mark(10, top + 3);
    layer(() => {
      rect(3, 14, 14, 5, "#d8ac6c");
      rect(3, 14, 3, 1, "#efcc90"); rect(14, 14, 3, 1, "#efcc90");
      rect(6, 14, 8, 1, "#f2e6c8");
      rect(4, 17, 12, 1, "#8a5a30");
    });
    const press = sm(f, 6, 12) - sm(f, 18, 25);
    const away = sm(f, 24, 31) - sm(f, 43, 48);
    const x = Math.round(12 + 3 * away + (1 - press) * (1 - away));
    const y = Math.round(10 - (1 - press) * 2.4);
    layer(() => {
      rect(x, y - 6, 3, 2, "#dc9a4e");
      put(x + 1, y - 4, "#8a4826"); put(x + 1, y - 3, "#8a4826");
      rect(x - 1, y - 2, 5, 2, "#b76e34");
      rect(x - 1, y, 5, 1, "#e03a3e");
      put(x, y - 6, "#f5c477");
    });
    if (f >= 12 && f < 17) { fx(x - 3, y, "#ff8a1e"); fx(x - 3, y - 2, "#ff8a1e"); fx(x + 5, y, "#ff8a1e"); fx(x + 5, y - 2, "#ff8a1e"); }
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
return library_card_stamp_8bit;
},
function(){
const rain_gauge_8bit = (() => {
  // 雨量観測の転倒ます　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const near = (l, x, y) => (x > 0 && l[y][x - 1]) || (x < S - 1 && l[y][x + 1]) || (y > 0 && l[y - 1][x]) || (y < S - 1 && l[y + 1][x]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rows(x, y, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && near(top, x, y)) g[y][x] = "K";
      }
    }
  }
  function dust(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const half = Math.floor(f / 24), k = f % 24;
  // 台座と白い円筒
  ell(11.5, 18.8, 8, 1.8, "3");
  rect(5, 6, 14, 13, (x) => (x < 7 ? "4" : x < 9 ? "W" : x > 16 ? "3" : x > 14 ? "4" : "5"));
  // 上の受水口
  part(() => {
    ell(11.5, 5, 8, 2.2, "5");
    rect(6, 4, 12, 2, "1");
    rect(7, 3, 10, 1, "4");
  });
  // 中が見える切り欠き
  part(() => rect(7, 9, 10, 9, "A"));
  rect(7, 17, 10, 1, (x) => ((x + Math.floor(f / 2)) % 4 < 2 ? "D" : "C"));
  // 左右のます（満ちると傾く）
  const flat = k === 19;
  const leftUp = (half === 0) === (k < 20);
  if (flat) {
    rows(7, 11, ["p...pp...p", "oo..pp..oo", "nooooooooN".replace("N", "n"), ".nnnnnnnn."]);
  } else if (leftUp) {
    rows(7, 9, ["p.........", "oop..p....", "noooopp...", ".nnnoooo.p", "....nnnnnn"]);
  } else {
    rows(7, 9, [".........p", "....p..poo", "...ppoooon", "p.oooonnn.", "nnnnnn...."]);
  }
  rect(11, 15, 2, 2, "4");
  // ますにたまる水
  if (k < 19) {
    const x = half ? 14 : 8;
    if (k > 3) rect(x, half ? 10 : 9, 2, 1, "D");
    if (k > 9) rect(half ? x - 1 : x, half ? 11 : 10, 3, 1, "D");
    if (k > 14) px(x + (half ? 0 : 1), half ? 9 : 8, "E");
    dust(half ? 14 : 9, 7 + (f % 3), "E");
  }
  // 流れ出る水
  if (k >= 20 || (k < 4 && f >= 1)) {
    const right = k >= 20 ? half === 0 : half === 1;
    const x = right ? 15 : 8;
    for (let y = 14; y < 18; y++) dust(x + ((y + f) % 3 === 0 ? (right ? 1 : -1) : 0), y, (y + f) % 2 ? "D" : "E");
  }
  // 空からの雨
  const drop = [[2, 0], [21, 5], [3, 9], [20, 14], [6, 3], [17, 7]];
  drop.forEach(([x, o], i) => {
    const y = i < 4 ? 1 + ((o + f) % 12) : 1;
    if (i < 4 || (f + o) % 6 < 3) { dust(x, y, "D"); if (i < 4) dust(x, y + 1, "C"); }
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return rain_gauge_8bit;
},
function(){
const snowmelt_nozzle_8bit = (() => {
  // 道路の融雪ノズル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const near = (l, x, y) => (x > 0 && l[y][x - 1]) || (x < S - 1 && l[y][x + 1]) || (y > 0 && l[y - 1][x]) || (y < S - 1 && l[y + 1][x]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function dust(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const melt = 0.5 - 0.5 * Math.cos(f / N * TAU);
  // 雪の残る道
  rect(3, 19, 18, 2, "u");
  poly([[6, 5], [18, 5], [21, 19], [3, 19]], (x, y) => {
    const d = Math.abs(x - 11.5);
    const clear = 2 + (y - 5) * 0.16 + melt * 2.4 + ((y % 3 === 0) ? 0.6 : 0);
    if (d < clear) return (x * 7 + y * 5) % 17 === 0 ? "2" : "1";
    if (d < clear + 1) return "3";
    return (x * 3 + y * 5) % 11 === 0 ? "E" : (x < 11 ? "W" : "5");
  });
  // 中央のノズルと扇形の噴水
  [[9, 4], [13, 5], [17, 6]].forEach(([y, len], n) => {
    rect(11, y, 2, 1, "p"); rect(11, y + 1, 2, 1, "n");
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 11 : 12;
      for (let i = 1; i <= len; i++) {
        const h = Math.round(Math.sin(i / len * Math.PI * 0.75) * (3 + n * 0.5));
        if ((i + 30 - Math.floor(f / 2) + n) % 4 === 3) continue;
        dust(x0 + side * i, y - h, (i + Math.floor(f / 2)) % 3 ? "D" : "E");
        dust(x0 + side * i, y - h + 1, "C");
      }
    }
  });
  // 舞う雪
  for (let i = 0; i < 4; i++) {
    const x = [3, 19, 5, 21][i], y = 2 + (i * 5 + Math.floor(f / 4)) % 9;
    dust(x, y, i % 2 ? "W" : "E");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return snowmelt_nozzle_8bit;
},
function(){
const fish_ladder_8bit = (() => {
  // 川の魚道　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const near = (l, x, y) => (x > 0 && l[y][x - 1]) || (x < S - 1 && l[y][x + 1]) || (y > 0 && l[y - 1][x]) || (y < S - 1 && l[y + 1][x]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rows(x, y, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && near(top, x, y)) g[y][x] = "K";
      }
    }
  }
  function dust(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const tops = [17, 14, 11, 8], xs = [3, 8, 12, 16];
  // 奥の側壁
  poly([[3, 14], [8, 14], [8, 11], [12, 11], [12, 8], [16, 8], [16, 4], [21, 4], [21, 12], [3, 19]], "4");
  rect(16, 4, 5, 1, "5"); rect(12, 8, 4, 1, "5"); rect(8, 11, 4, 1, "5"); rect(3, 14, 5, 1, "5");
  // 段と水面
  for (let i = 0; i < 4; i++) {
    const x = xs[i], t = tops[i], w = i === 0 || i === 3 ? 5 : 4;
    rect(x, t, w, 21 - t, (px0) => (px0 === x ? "4" : px0 === x + w - 1 ? "2" : "3"));
    rect(x, t - 1, w, 2, (px0, y) => (y === t - 1 ? ((px0 + Math.floor(f / 2)) % 4 < 2 ? "E" : "D") : "C"));
  }
  // 落水
  for (let i = 1; i < 4; i++) {
    for (let y = tops[i] - 1; y < tops[i - 1]; y++) {
      px(xs[i] - 1, y, (y - f + 60) % 3 === 0 ? "D" : "W");
      px(xs[i], y, (y - f + 61) % 3 === 0 ? "W" : "E");
    }
  }
  rect(3, 19, 18, 2, (x, y) => ((x - Math.floor(f / 2) + y * 2 + 60) % 6 < 2 ? "D" : "C"));
  // 一段ずつ跳ねる銀の魚
  for (let j = 0; j < 3; j++) {
    const k = (f - j * 16 + 48) % 48;
    if (k >= 16) continue;
    const t = (k + 0.5) / 16;
    const x = Math.round(4.5 + j * 4 + 4 * t);
    const y = Math.round(tops[j] - 2 - 3 * t - 12 * t * (1 - t));
    const tilt = t < 0.35 ? -1 : t > 0.65 ? 1 : 0;
    part(() => {
      rows(x - 3, y - 1, ["4.555..", "44WWWKW", "4.444.."]);
    });
    if (k < 4) { dust(x - 2, tops[j] - 2 - k, "E"); dust(x + 2, tops[j] - 1 - k, "W"); }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fish_ladder_8bit;
},
function(){
const garbage_net_8bit = (() => {
  // ごみ集積所の防鳥ネット　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const near = (l, x, y) => (x > 0 && l[y][x - 1]) || (x < S - 1 && l[y][x + 1]) || (y > 0 && l[y - 1][x]) || (y < S - 1 && l[y + 1][x]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rows(x, y, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && near(top, x, y)) g[y][x] = "K";
      }
    }
  }
  function dust(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) { dust(x - k, y, c); dust(x + k, y, c); dust(x, y - k, c); dust(x, y + k, c); }
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : "";
  }

  function scene(f) {
  const hit = f >= 14 && f < 20;
  const bulge = hit && f < 17 ? 1 : 0;
  // 白いごみ袋の山
  const bag = (cx, cy, r) => part(() => {
    ell(cx, cy, r, r, (x, y) => (x + y > cx + cy + 2 ? "4" : x + y < cx + cy - 2 ? "W" : "5"));
    px(cx - 1, cy - r - 1, "5"); px(cx + 1, cy - r - 1, "5");
  });
  bag(9, 10, 3.6);
  bag(6, 16, 3.4);
  bag(12 - bulge, 16, 3.4);
  // 青い網
  for (let y = 5; y <= 20; y++) {
    for (let x = 2; x <= 17; x++) {
      const c = at(x, y);
      if (!c || c === "K") continue;
      if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) px(x, y, "C");
    }
  }
  rect(3, 19, 14 - bulge, 1, "B");
  for (const x of [3, 9, 14]) rect(x, 20, 2, 1, "2");
  // 烏
  let dx = 0, dy = 0, flap = false;
  if (f < 10) dx = 0;
  else if (f < 18) dx = -Math.min(2, f - 9);
  else if (f < 36) {
    const t = (f - 18) / 18;
    dx = Math.round(-2 + 2 * t); dy = -Math.round(7 * Math.sin(t * Math.PI)); flap = true;
  }
  const bx = 14 + dx, by = 14 + dy;
  part(() => {
    rows(bx, by, [".111...", "1W11...", "o1111A.", "..11AA1", "...11.1"]);
    px(bx - 1, by + 2, "n");
  });
  if (flap) {
    const up = f % 4 < 2;
    part(() => rows(bx + 2, by + (up ? -3 : 3), up ? ["1..", "11.", "A11", ".A1"] : ["A11", "1A.", "11.", "1.."]));
  } else {
    px(bx + 2, by + 5, "n"); px(bx + 4, by + 5, "n");
    rect(bx + 1, by + 6, 2, 1, "n"); rect(bx + 4, by + 6, 2, 1, "n");
  }
  if (hit) spark(13 - bulge, 14, f < 17 ? 2 : 1, "p");
  if (f >= 19 && f < 38) {
    const t = f - 19;
    for (const [ox, oy] of [[14, 9], [19, 12]]) {
      const x = ox + Math.round(Math.sin(t * 0.5)), y = oy + Math.floor(t * 0.4);
      dust(x, y, "1"); dust(x + 1, y - 1, "A");
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return garbage_net_8bit;
},
function(){
const bunad_8bit = (() => {
  // 北欧の刺繍民族衣装　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const near = (l, x, y) => (x > 0 && l[y][x - 1]) || (x < S - 1 && l[y][x + 1]) || (y > 0 && l[y - 1][x]) || (y < S - 1 && l[y + 1][x]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rows(x, y, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && near(top, x, y)) g[y][x] = "K";
      }
    }
  }
  function dust(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) { dust(x - k, y, c); dust(x + k, y, c); dust(x, y - k, c); dust(x, y + k, c); }
  }

  function scene(f) {
  const sway = Math.round(Math.sin(f / N * TAU));
  // 長いスカート
  part(() => {
    for (let y = 11; y <= 20; y++) {
      const t = (y - 11) / 9, w = 3 + 4.2 * t, cx = 11.5 + sway * t;
      for (let x = 2; x <= 21; x++) {
        if (Math.abs(x - cx) > w) continue;
        const fold = Math.sin((x - cx) / w * 9);
        px(x, y, y === 20 ? "c" : fold > 0.6 ? "B" : "A");
      }
    }
    for (const [x, c] of [[7, "M"], [10, "d"], [13, "M"], [16, "d"]]) {
      px(x + sway, 17, c); px(x + sway, 16, "h"); px(x + sway - 1, 18, "o"); px(x + sway + 1, 18, "h");
    }
  });
  // 白い袖と赤い袖口
  for (const s of [-1, 1]) {
    const X = (v) => Math.round(11.5 + s * v);
    part(() => {
      rows(s < 0 ? 4 : 15, 6, s < 0 ? [".WWWW", "WWW55", "WW554", ".W55.", "WW5..", "W55..", "cc..."] : ["WWWW.", "55WWW", "455WW", ".55W.", "..5WW", "..55W", "...cc"]);
      px(X(6.5), 12, "o");
    });
  }
  // 襟と胴衣
  part(() => {
    rect(9, 6, 6, 6, (x) => (x > 13 ? "1" : "A"));
    rows(9, 6, ["WWWWWW", ".oWWo.", "..cc..", "d.cc.M"]);
    rect(9, 11, 6, 1, "4");
  });
  part(() => { rect(10, 4, 4, 2, "W"); rect(11, 2, 2, 2, "y"); });
  // 銀の飾り留め
  const brooch = [[11, 7], [11, 9], [12, 11], [9, 11], [14, 11], [12, 8]];
  for (const [x, y] of brooch.slice(0, 5)) px(x, y, "5");
  const i = Math.floor(f / 8);
  spark(brooch[i][0], brooch[i][1], [1, 1, 2, 2, 1, 1, 0, 0][f % 8], "E");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return bunad_8bit;
}
]);
