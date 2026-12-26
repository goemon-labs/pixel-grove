window.pixelBatch("5211-8bit",[
function(){
const soxhlet_extractor_8bit = (() => {
  // ソックスレー抽出器　12fps・48コマ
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

  const scene = function (f) {
    const level = f < 34 ? sm(f, 0, 34) : 1 - sm(f, 34, 40);
    const ly = Math.round(12 - 4 * level);
    const dump = f >= 34 && f < 42;
    const E = "#35507e";
    layer(() => { rect(18, 3, 1, 16, "#98a2c0"); rect(14, 19, 6, 1, "#636c90"); rect(14, 8, 4, 1, "#98a2c0"); });
    layer(() => { line(7, 15, 4, 13, "#d4e8fc"); line(4, 13, 4, 9, "#d4e8fc"); line(4, 9, 7, 8, "#d4e8fc"); }, E);
    put(4, 13 - ((f >> 1) % 5), "#ffffff");
    layer(() => { ell(10, 16.5, 3.8, 3.2, "#d4e8fc"); rect(9, 13, 3, 1, "#d4e8fc"); }, E);
    ell(10, 16.5, 3.8, 3.2, (nx, ny, x, y) => y >= 17 ? (nx > 0.3 ? "#2e8a46" : "#4fc04e") : y === 16 ? "#9ae45c" : "#d4e8fc");
    put(8 + (f % 12 < 6 ? 0 : 3), 18 - ((f % 6) >> 1), "#e0ffb0");
    put(7, 15, "#ffffff");
    layer(() => rect(7, 7, 7, 6, "#d4e8fc"), E);
    rect(9, 9, 3, 4, "#f4ead2");
    for (let y = ly; y <= 12; y++) {
      for (let x = 7; x <= 13; x++) {
        if (x < 9 || x > 11 || y < 9 || (x + y) % 2 === 0) put(x, y, y === ly ? "#e0ffb0" : x > 11 ? "#2e8a46" : "#4fc04e");
      }
    }
    line(7, 7, 7, Math.max(7, ly - 1), "#ffffff");
    const sip = dump || level > 0.75 ? "#4fc04e" : "#d4e8fc";
    layer(() => { line(14, 11, 16, 10, sip); line(16, 10, 16, 14, sip); line(16, 14, 13, 16, sip); }, E);
    if (dump) { put(13, 16 + (f % 3), "#9ae45c"); }
    layer(() => { rect(8, 2, 5, 4, "#d4e8fc"); }, E);
    line(10, 2, 10, 5, "#98b4e0");
    put(9, 3, "#4580dc"); put(11, 3, "#4580dc"); put(9, 5, "#4580dc"); put(11, 5, "#4580dc");
    put(9 + ((f >> 1) % 3), 4, "#4580dc");
    layer(() => { rect(13, 3, 2, 1, "#a8c8ec"); rect(13, 5, 2, 1, "#a8c8ec"); }, E);
    const u = (f % 12) / 12;
    put(10, 6 + u * u * Math.max(1, ly - 7), "#2e8a46");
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
return soxhlet_extractor_8bit;
},
function(){
const fullerene_8bit = (() => {
  // 球状の炭素分子　12fps・48コマ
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
  // 輪郭の外に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = function (f) {
    const TAU = Math.PI * 2;
    const spin = f / 48 * TAU / 5 - Math.PI / 2;
    const pt = (r, a) => [10.5 + r * Math.cos(a + spin), 10.5 + r * Math.sin(a + spin)];
    const inner = [], mid = [], outer = [];
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5;
      inner.push(pt(3.2, a));
      mid.push(pt(5.8, a));
      outer.push(pt(8.5, a - 0.34), pt(8.5, a + 0.34));
    }
    const bonds = [];
    for (let i = 0; i < 5; i++) {
      bonds.push([inner[i], inner[(i + 1) % 5]], [inner[i], mid[i]], [mid[i], outer[i * 2]], [mid[i], outer[i * 2 + 1]]);
    }
    for (let i = 0; i < 10; i++) bonds.push([outer[i], outer[(i + 1) % 10]]);
    const wave = ((f % 24) / 24) * 24 - 2;
    ell(10.5, 10.5, 9, 9, (nx, ny) => nx + ny > 0.6 ? "#b4bcd8" : "#e6edfa");
    poly(inner, "#3a3a5c");
    for (const [a, b] of bonds) {
      const on = Math.abs((a[1] + b[1]) / 2 - wave) < 2;
      line(a[0], a[1], b[0], b[1], on ? "#18a8e8" : "#7a80a4");
    }
    for (const p of [...inner, ...mid, ...outer]) {
      const x = Math.round(p[0] - 0.5), y = Math.round(p[1] - 0.5);
      rect(x, y, 2, 2, "#2c2c48");
      put(x, y, "#6a6a98");
    }
    const k = Math.floor(f / 12) % 4;
    const s = [[2, 3], [19, 17], [18, 2], [3, 18]][k];
    fx(s[0], s[1], "#e6ffff");
    if (f % 12 > 2 && f % 12 < 9) { fx(s[0] - 1, s[1], "#38a8f0"); fx(s[0] + 1, s[1], "#38a8f0"); fx(s[0], s[1] - 1, "#38a8f0"); fx(s[0], s[1] + 1, "#38a8f0"); }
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
return fullerene_8bit;
},
function(){
const thumb_wrestling_8bit = (() => {
  // 指相撲　12fps・48コマ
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
    const pin = sm(f, 24, 30) - sm(f, 42, 47);
    const free = 1 - pin;
    const w = f / 48 * Math.PI * 2;
    const shake = pin > 0.9 ? f % 2 : 0;
    const A = "#ffd0a8", Ad = "#d98d6a", B = "#da9862", Bd = "#9a5636";
    layer(() => { poly([[2, 17], [5, 13.5], [8.5, 17], [5.5, 19.4], [2, 19.4]], "#4580dc"); line(5, 14, 8, 17, "#ffffff"); });
    layer(() => { poly([[19.4, 17], [16, 13.5], [13, 17], [15.5, 19.4], [19.4, 19.4]], "#e03a3e"); line(16, 14, 13, 17, "#ffffff"); });
    layer(() => { ell(8, 14.5, 3.8, 4.4, A); ell(14, 14.5, 3.8, 4.4, B); });
    for (const y of [13, 16]) {
      rect(8, y, 8, 1, B); rect(8, y + 1, 8, 1, "#6e3a28");
      rect(6, y + 1, 5, 1, A); rect(6, y + 2, 5, 1, Ad);
    }
    const aT = [(6 + 2.5 * Math.sin(w * 3)) * free + 12 * pin, (5 + 1.8 * Math.cos(w * 4)) * free + 6 * pin + shake];
    const bT = [(14 + 2.5 * Math.sin(w * 3 + 2.2)) * free + 11 * pin, (5 + 1.8 * Math.cos(w * 4 + 2)) * free + 9 * pin + shake];
    const thumb = (x0, y0, tip, c, hi) => {
      layer(() => {
        for (const d of [-1, 0, 1]) line(x0 + d, y0 + 1, tip[0] + d, tip[1] + 1, c);
        rect(Math.round(tip[0]) - 1, Math.round(tip[1]), 2, 1, c);
        put(tip[0], tip[1] + 1, hi);
      }, "#5a2c20");
    };
    thumb(14, 10, bT, B, "#f8d0b0");
    thumb(7, 10, aT, A, "#fff0e0");
    if (pin > 0.9) {
      const k = (f >> 1) % 2;
      for (const [x, y, dx, dy] of [[16, 6, 1, -1], [17, 8, 1, 0], [13, 4, 0, -1]]) {
        fx(x + dx * k, y + dy * k, "#ff8a1e"); fx(x + dx * (k + 1), y + dy * (k + 1), "#ffcb3d");
      }
    } else if (pin < 0.1) {
      const k = f % 4 < 2 ? 0 : 1;
      fx(9 + k, 2, "#8fa0c8"); fx(10 + k, 2, "#8fa0c8"); fx(11 - k, 3, "#8fa0c8"); fx(12 - k, 3, "#8fa0c8");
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
return thumb_wrestling_8bit;
},
function(){
const chalk_art_8bit = (() => {
  // 地面のチョーク落書き　12fps・48コマ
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
    layer(() => {
      poly([[3.5, 2], [17.5, 2], [19.4, 18], [2, 18]], "#63687e");
      rect(2, 19, 18, 1, "#4a4e62");
      rect(2, 18, 18, 1, "#63687e");
    });
    put(16, 12, "#7a8096"); put(10, 6, "#7a8096"); put(9, 17, "#7a8096"); put(4, 11, "#7a8096");
    const Y = "#ffe040";
    rect(5, 5, 3, 3, Y); put(6, 6, "#ffb830");
    if (f % 24 < 12) { put(6, 3, Y); put(6, 9, Y); put(3, 6, Y); put(9, 6, Y); }
    else { put(4, 4, Y); put(8, 4, Y); put(4, 8, Y); put(8, 8, Y); }
    const P = "#ff8cc4";
    rect(5, 11, 2, 1, P); rect(4, 12, 1, 2, P); rect(7, 12, 1, 2, P); rect(5, 14, 2, 1, P);
    rect(5, 12, 2, 2, Y);
    line(5, 15, 5, 17, "#7ce870"); put(4, 16, "#7ce870");
    const W = "#ffffff";
    line(11, 14, 14, 11, "#ff7a60"); line(14, 11, 17, 14, "#ff7a60");
    line(12, 14, 12, 17, W); line(17, 15, 17, 17, W); line(12, 17, 17, 17, W);
    rect(14, 15, 1, 2, "#ffc060"); put(16, 15, "#80d8ff");
    const t = (f + 22) % 48;
    const prog = sm(t, 0, 36);
    const fade = sm(t, 42, 48);
    const cx = 13.5, cy = 9;
    ["#ff5a5a", "#ffe850", "#58c0ff"].forEach((c, i) => {
      const r = 5.4 - i * 1.15;
      const end = Math.PI + Math.PI * sm(prog, i * 0.08, 0.75 + i * 0.08);
      for (let a = Math.PI; a < end; a += 0.08) {
        const x = Math.round(cx + r * Math.cos(a)), y = Math.round(cy + r * Math.sin(a));
        if ((x * 7 + y * 13) % 11 / 11 >= fade) put(x, y, c);
      }
    });
    const a = Math.PI + Math.PI * sm(prog, 0, 0.75);
    const tx = t < 36 ? Math.min(17, cx + 5.4 * Math.cos(a)) : 17, ty = t < 36 ? Math.max(5, cy + 5.4 * Math.sin(a)) : 9;
    layer(() => { line(tx, ty - 1, tx + 1, ty - 3, "#7ce4ff"); put(tx + 1, ty - 1, "#38a8f0"); });
    if (t < 36 && f % 4 < 2) fx(tx - 1, ty + 1, "#ffffff");
    layer(() => rect(8, 18, 3, 1, "#f5809a"));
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
return chalk_art_8bit;
},
function(){
const trouser_press_8bit = (() => {
  // ズボンプレッサー　12fps・48コマ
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
    const c = -0.5 + 1.5 * (sm(f, 14, 21) - sm(f, 36, 43));
    layer(() => { line(7, 18, 6, 19, "#b4bed6"); line(15, 18, 16, 19, "#b4bed6"); rect(7, 18, 9, 1, "#7d88a8"); });
    layer(() => {
      rect(6, 2, 11, 16, "#dc9a4e");
      rect(6, 2, 11, 1, "#f5c477");
      rect(16, 3, 1, 15, "#8a4826");
    });
    layer(() => {
      rect(8, 4, 7, 4, "#334486");
      rect(8, 8, 3, 9, "#334486");
      rect(12, 8, 3, 9, "#334486");
      rect(8, 4, 7, 1, "#212c5c");
      put(11, 4, "#ffcb3d");
    });
    line(9, 6, 9, 15, "#7890d0"); line(13, 6, 13, 15, "#7890d0");
    if (c < 0) {
      const t = f < 14 ? f : f - 42;
      const y = 7 + ((t + 48) % 20) * 0.45;
      put(9, y, "#e6ffff"); put(8, y, "#b6e4ff"); put(10, y, "#b6e4ff"); put(9, y - 1, "#b6e4ff"); put(9, y + 1, "#b6e4ff");
    }
    const ex = Math.round(6 + 9 * c);
    layer(() => {
      const x0 = Math.min(6, ex), x1 = Math.max(6, ex);
      rect(x0, 5, x1 - x0 + 1, 11, c < 0 ? "#8a4826" : "#b76e34");
      rect(x0, 5, x1 - x0 + 1, 1, "#f5c477");
      if (c > 0.5) { rect(7, 8, x1 - 8, 1, "#8a4826"); rect(7, 12, x1 - 8, 1, "#8a4826"); }
      if (Math.abs(c) > 0.3) rect(c > 0 ? ex - 1 : ex + 1, 9, 1, 3, "#e6edfa");
    });
    layer(() => rect(5, 6, 1, 2, "#b4bed6"));
    layer(() => rect(5, 13, 1, 2, "#b4bed6"));
    put(15, 3, "#e03a3e");
    if (f >= 20 && f < 42) {
      for (let i = 0; i < 4; i++) {
        const u = ((f - 20 + i * 3) % 12) / 12;
        const x = i % 2 ? 18 + u * 1.4 : 3 - u * 1.2;
        const y = (i < 2 ? 14 : 8) - u * 5;
        fx(x, y, "#eef4ff"); fx(x + 1, y, "#cdd8f0"); fx(x, y - 1, "#a8b4d8");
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
return trouser_press_8bit;
},
function(){
const sensor_light_8bit = (() => {
  // 人感センサーライト　12fps・48コマ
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
    const t = (f + 20) % 48;
    const near = sm(t, 4, 16) - sm(t, 32, 44);
    const L = Math.round(4 * (sm(t, 10, 14) - sm(t, 34, 46)));
    const G = [
      ["#78809e", "#969eba", "#b4bcd2"],
      ["#a08884", "#c4ac98", "#e0ccb0"],
      ["#d09a58", "#ecc474", "#fce4a0"],
      ["#ffb840", "#ffdc6c", "#fff4b0"],
      ["#ffcc40", "#ffee78", "#fffbe0"]
    ][L];
    layer(() => ell(13, 8, 6, 6, (nx, ny) => nx + ny < 0 ? "#e6edfa" : "#7d88a8"));
    layer(() => ell(13, 8, 4.4, 4.4, (nx, ny) => nx * nx + ny * ny > 0.55 && nx + ny > 0 ? G[0] : nx + ny < -0.3 ? G[2] : G[1]), "#4d5573");
    put(11, 6, "#ffffff"); put(12, 5, "#ffffff");
    layer(() => { rect(11, 16, 5, 3, "#b4bed6"); rect(12, 19, 3, 1, "#7d88a8"); });
    rect(12, 16, 3, 2, "#2a2a50"); put(12, 16, "#c8d0ff");
    put(15, 18, L ? "#5cf07a" : "#e03a3e");
    const x = Math.round(3 + 2 * near);
    const step = near > 0.02 && near < 0.98 && f % 8 < 4 ? 1 : 0;
    const c = L >= 2 ? "#5a4e92" : "#40406c";
    layer(() => {
      ell(x + 1.5, 10.5, 1.8, 1.8, c);
      rect(x, 13, 4, 4, c);
      rect(x - step, 17, 1, 3, c);
      rect(x + 3 + step, 17, 1, 3, c);
    });
    if (L >= 2) { put(x + 3, 10, "#ffb860"); put(x + 3, 11, "#ffb860"); put(x + 3, 13, "#ffb860"); put(x + 3, 14, "#ffb860"); }
    if (L >= 3) {
      const p = f % 8 < 4 ? 0 : 1;
      for (const [px, py, dx, dy] of [[5, 8, -1, 0], [7, 3, -1, -1], [19, 3, 1, -1], [20, 8, 1, 0], [19, 14, 1, 1]]) {
        fx(px, py, "#ffcb3d");
        if (p) fx(px + dx, py + dy, "#fff09a");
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
return sensor_light_8bit;
},
function(){
const robot_mower_8bit = (() => {
  // ロボット芝刈り機　12fps・48コマ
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
    const bob = f % 8 < 4 ? 0 : 1;
    layer(() => {
      rect(2, 18, 18, 1, "#4fae4e");
      rect(2, 19, 18, 1, "#8a5430");
      rect(14, 18, 6, 1, "#c4f08a");
    });
    put(14 + (f % 6), 18, "#4fae4e");
    const s = f % 24 < 12 ? 0 : 1;
    layer(() => { line(2, 17, 2 + s, 12, "#85d45c"); line(3, 17, 3 + s, 15, "#4fae4e"); }, "#1d4a36");
    layer(() => {
      paint([
        ".....HHHHHH....",
        "...HHLLLLLLg...",
        "..HLLLLLLLLgg..",
        ".LLLLLLLLLggg..",
        "LLLLLLLLLggggg.",
        "ggggggggggggggg",
        "DDDDDDDDDDDDDDD"
      ], 5, 9 + bob, { H: "#d0ffb0", L: "#72de64", g: "#32b450", D: "#1e7a40" });
    });
    layer(() => ell(16, 16.5, 2, 2, "#332e46"), "#14442c");
    put(16, 16, "#b4bed6"); put(15 + (f % 4 < 2 ? 0 : 2), 17, "#b4bed6");
    layer(() => rect(6, 16, 3, 2, "#332e46"), "#14442c");
    put(7, 17, "#b4bed6");
    const blink = f >= 40 && f < 42;
    for (const x of [6, 10]) {
      if (blink) rect(x, 13 + bob, 2, 1, "#ffcb3d");
      else { rect(x, 12 + bob, 2, 2, "#ffee58"); put(x, 12 + bob, "#ffffff"); rect(x, 14 + bob, 2, 1, "#1c1828"); }
    }
    layer(() => rect(11, 7 + bob, 3, 2, "#f2554a"), "#7a1426");
    put(11, 7 + bob, "#ffa184");
    const sway = Math.round(Math.sin(f * Math.PI / 8));
    layer(() => line(17, 11 + bob, 17 + sway, 5 + bob, "#b4bed6"));
    layer(() => rect(16 + sway, 3 + bob, 2, 2, f % 12 < 6 ? "#ffcb3d" : "#504a68"));
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      fx(18 + u * 2.4, 16 - Math.sin(u * Math.PI) * (3 + i * 1.3), i % 2 ? "#2e7a46" : "#85d45c");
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
return robot_mower_8bit;
},
function(){
const kamidana_8bit = (() => {
  // 白木の神棚　12fps・48コマ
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

  const scene = function (f) {
    const H = "#f8e6c0", M = "#e6c696", D = "#9a7048", W = "#f6f7fb";
    layer(() => { rect(4, 18, 1, 2, D); rect(17, 18, 1, 2, D); });
    layer(() => { rect(2, 16, 18, 1, H); rect(2, 17, 18, 1, D); });
    layer(() => {
      rect(8, 9, 6, 6, M);
      rect(7, 15, 8, 1, H);
    });
    rect(9, 10, 4, 5, D); rect(9, 11, 1, 4, H); rect(12, 11, 1, 4, H); rect(10, 11, 2, 4, M);
    layer(() => paint([
      "H........H",
      ".H.HHHH.H.",
      "..HHHHHH..",
      ".HHHHMMMM.",
      "HHHH..MMMM"
    ], 6, 3, { H, M }));
    layer(() => rect(8, 9, 6, 1, "#ecc86a"), "#8a5412");
    const sw = f % 24 < 12 ? 0 : 1;
    put(8 + sw, 10, W); put(8, 11, W); put(13 - sw, 10, W); put(13, 11, W);
    const leaf = f % 24 < 12 ? 0 : 1;
    for (const [x, s] of [[3, leaf], [17, 1 - leaf]]) {
      layer(() => {
        put(x + s - 0, 7, "#62c25a");
        rect(x - 1 + s, 8, 3, 1, "#32964a");
        put(x, 9, "#1f6a3a");
        rect(x - 1 + s, 10, 3, 1, "#62c25a");
        put(x, 11, "#1f6a3a"); put(x - 1, 9, "#32964a"); put(x + 1, 9, "#1f6a3a");
      });
      layer(() => { rect(x - 1, 13, 3, 3, W); put(x, 12, W); });
      put(x, 14, "#4580dc");
    }
    for (const [x, ph] of [[6, 0], [15, 5]]) {
      const fl = [0, 1, 1, 0, 1, 1][Math.floor((f + ph) / 4) % 6];
      layer(() => rect(x, 13, 1, 3, "#fff0de"));
      layer(() => { put(x, 12, "#ffee78"); put(x, 11, "#ff9c28"); if (fl) put(x, 10, "#ff9c28"); }, "#a8381c");
    }
    layer(() => { rect(8, 15, 2, 1, W); rect(12, 15, 2, 1, W); put(10, 15, "#fffdf4"); put(11, 15, "#dde2ef"); }, "#7a5a48");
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
return kamidana_8bit;
},
function(){
const kitchen_island_8bit = (() => {
  // キッチンアイランド　12fps・48コマ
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
      rect(4, 15, 14, 5, "#96c8c4");
      rect(4, 19, 14, 1, "#4e7a86");
    });
    rect(10, 15, 2, 4, "#4e7a86");
    put(9, 17, "#ffcb3d"); put(12, 17, "#ffcb3d");
    layer(() => { rect(2, 13, 18, 1, "#f5c477"); rect(2, 14, 18, 1, "#b76e34"); });
    const s = Math.round(Math.sin(ph) * 2);
    layer(() => { rect(9, 2, 4, 1, "#787296"); line(11, 2, 11 + s, 4, "#787296"); });
    layer(() => {
      rect(10 + s, 4, 3, 1, "#cf8d1e");
      rect(9 + s, 5, 5, 1, "#ff6a55");
      rect(8 + s, 6, 7, 1, "#e03a3e");
      put(9 + s, 6, "#ffa184");
    });
    rect(10 + s, 7, 3, 1, "#fff09a");
    if (f % 6 < 3) { fx(9 + s, 9, "#ffcb3d"); fx(13 + s, 9, "#ffcb3d"); }
    else { fx(8 + s, 10, "#ffcb3d"); fx(14 + s, 10, "#ffcb3d"); }
    layer(() => {
      rect(3, 8, 2, 2, "#ff9a28");
      rect(5, 9, 2, 1, "#85d45c");
      rect(7, 8, 1, 2, "#ffe052");
      put(5, 8, "#9a4ab4");
    });
    layer(() => {
      rect(2, 10, 7, 1, "#f5c477");
      rect(3, 11, 5, 1, "#8a4826");
      put(4, 11, "#dc9a4e"); put(6, 11, "#dc9a4e");
    });
    const roll = (1 - Math.cos(ph)) / 2;
    const x = 11 + Math.round(6 * roll);
    layer(() => ell(x + 0.5, 10.5, 1.8, 1.6, "#e03a3e"));
    const th = roll * 4;
    put(x + 0.5 + Math.sin(th) * 2.6, 10.5 - Math.cos(th) * 2.6, "#62c25a");
    put(x + 0.5 + Math.sin(th), 10.5 - Math.cos(th), "#ffa184");
    const v = Math.sin(ph);
    if (Math.abs(v) > 0.6) {
      const d = v > 0 ? -1 : 1;
      fx(x + d * 3, 9, "#8fa0c8"); fx(x + d * 3, 11, "#8fa0c8");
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
return kitchen_island_8bit;
},
function(){
const drafting_table_8bit = (() => {
  // 傾斜式の製図台　12fps・48コマ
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
    const t = (f + 20) % 48;
    layer(() => { line(7, 16, 4, 19, "#98a2c0"); line(14, 16, 17, 19, "#98a2c0"); rect(10, 16, 2, 3, "#636c90"); rect(7, 18, 8, 1, "#636c90"); });
    layer(() => poly([[3.5, 2], [17.5, 2], [19.4, 15], [2, 15]], "#f6f7fb"));
    rect(2, 15, 18, 1, "#b76e34");
    layer(() => rect(5, 3, 12, 10, "#a8d0f8"), "#4a6aa8");
    const B = "#1e4aa8";
    rect(6, 4, 5, 1, B); rect(6, 4, 1, 4, B); rect(10, 4, 1, 4, B); rect(6, 7, 5, 1, B);
    put(14, 4, B); put(13, 5, B); put(15, 5, B); put(14, 6, B); put(14, 5, "#5a80c8");
    const slide = sm(t, 0, 14) - sm(t, 40, 48);
    const ry = Math.round(8 + 3 * slide);
    const drw = sm(t, 16, 34);
    const hold = t < 42;
    const lx = 5 + 11 * drw;
    if (drw > 0 && hold) rect(5, 10, Math.round(lx) - 4, 1, "#1450d8");
    layer(() => {
      rect(2, ry, 18, 2, "#ffcb3d");
      rect(2, ry, 18, 1, "#fff09a");
      for (let x = 4; x < 19; x += 3) put(x, ry + 1, "#8a5412");
      rect(2, ry - 1, 2, 4, "#504a68");
    }, "#8a5412");
    const rest = t < 14 || t >= 36;
    const tx = rest ? 14 : Math.round(lx), ty = rest ? 8 : 10;
    layer(() => { line(tx + 1, ty - 1, tx + 3, ty - 4, "#4580dc"); put(tx, ty, "#d6def0"); put(tx + 3, ty - 4, "#b6e4ff"); });
    layer(() => rect(10, 17, 2, 2, "#e03a3e"));
    if (t >= 35 && t < 41) { fx(16, 9, "#58c0ff"); fx(16, 11, "#58c0ff"); fx(17, 10, "#ffffff"); fx(18, 10, "#58c0ff"); }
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
return drafting_table_8bit;
}
]);
