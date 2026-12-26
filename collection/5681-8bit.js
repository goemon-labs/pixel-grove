window.pixelBatch("5681-8bit",[
function(){
const tamarind_water_8bit = (() => {
  // タマリンドの冷たい水　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","G":"#a8d8f0","W":"#ffffff","T":"#b86420","t":"#843c14","a":"#e09438","I":"#ffe8b0","L":"#58b038","l":"#2c7430","P":"#8c5830","p":"#5c3420","q":"#b88450"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    line(10, 10, 13, 2, "L");
    rect(3, 5, 10, 2, "G");
    rect(3, 7, 10, 10, "T"); rect(4, 17, 8, 2, "t");
    rect(3, 7, 1, 10, "a"); rect(12, 7, 1, 10, "t"); rect(3, 7, 10, 1, "a");
    rect(4, 19, 8, 1, "G");
    for (let i = 0; i < 2; i++) {
      const a = ph + i * Math.PI;
      const x = Math.round(7 + Math.cos(a) * 2.4), y = Math.round(10 + i * 3 + Math.sin(a));
      map(["WI", "Ia"], x, y);
    }
    line(10, 6, 11, 4, "L");
    put(4, 8, "W"); put(4, 9, "W");
    // さや
    map([
      "....lL.",
      "...LLl.",
      "....qP.",
      "...qPPp",
      "...PpPp",
      "..qPp.",
      ".qPPp..",
      "qPpPp..",
      ".pp...."
    ], 12, 11);
    for (const [x, y, d] of [[5, 9, 0], [11, 7, 24]]) {
      const t = ((f + d) % 48) / 48;
      fx(x, y + t * t * 9, "W");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return tamarind_water_8bit;
},
function(){
const teething_ring_8bit = (() => {
  // 赤ちゃんの歯固めリング　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","W":"#e0a860","w":"#a86c38","C":"#fff0d8","P":"#ff98b0","M":"#80d8b0","B":"#80c0f0","Y":"#ffe078","o":"#f0a040","v":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const a = 0.34 * Math.sin(ph);
    const cx = 10.5 + a * 3, cy = 13;
    const flop = Math.round(Math.sin(ph - 0.9) * 0.8);
    for (let y = 6; y <= 20; y++) for (let x = 2; x <= 19; x++) {
      const r = Math.hypot(x - cx, y - cy);
      if (r >= 3.9 && r <= 6.2) put(x, y, r > 5.4 || y > 16 ? "w" : "W");
    }
    const ex = Math.round(cx - 0.5);
    for (const s of [-1, 1]) {
      const bx = s < 0 ? ex - 2 : ex + 2;
      for (let j = 0; j < 5; j++) {
        const x = bx + (j > 2 ? s + flop : 0);
        rect(x, 6 - j, 2, 1, "C");
        if (j > 0 && j < 4) put(x + (s < 0 ? 1 : 0), 6 - j, "P");
      }
    }
    map([".CCCC.", "CKCCKC", "CCPPCC", ".CCCC."], ex - 2, 6);
    const cols = ["P", "M", "B", "Y"];
    const gather = Math.max(-1, Math.min(1, Math.sin(ph - 0.7) * 1.8));
    cols.forEach((c, i) => {
      const base = Math.PI / 2 + (i - 1.5) * 0.6;
      const tight = Math.PI / 2 + (i - 1.5) * 0.47 - gather * 0.5;
      const t = base + (tight - base) * Math.abs(gather);
      const x = Math.round(cx + Math.cos(t) * 5.2) - 1, y = Math.round(cy + Math.sin(t) * 5) - 1;
      map([".##.", "#v##", ".##."].map((r) => r.replace(/#/g, c)), x - 1, y);
    });
    if (Math.abs(Math.cos(ph - 0.7)) < 0.2) {
      const s = Math.sin(ph - 0.7) > 0 ? -1 : 1;
      fx(10.5 + s * 8, 17, "o"); fx(10.5 + s * 8.6, 19, "o");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return teething_ring_8bit;
},
function(){
const parkour_vault_8bit = (() => {
  // パルクールの壁越え　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","H":"#6c3820","S":"#f8c090","O":"#f08028","o":"#b85018","P":"#34508c","W":"#ffffff","G":"#9890a8","g":"#645c78","L":"#c4bcd0","c":"#8c9cc0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const wx = Math.round(10 + ((((24 - f) * 1.5 + 108) % 72) - 36) * 0.3);
    rect(2, 19, 18, 1, "g");
    for (let x = 2; x < 20; x++) if ((x + Math.floor(f / 2)) % 5 === 0) put(x, 19, "G");
    if (wx > 3 && wx < 18) { rect(wx - 1, 14, 3, 5, "G"); rect(wx - 1, 14, 3, 1, "L"); put(wx, 17, "g"); }
    const head = [".HHH.", "HHHHH", "HHSKS", ".SSSS"];
    const runA = () => { map(head, 9, 4); map([".OOO..", "SOOOOS", ".oOO..", ".PPP..", "PP.PP.", "P...PP", "WW...P", ".....WW"], 7, 8); };
    const runB = () => { map(head, 9, 5); map([".OOO.", ".OOOS", ".SOO.", ".PPP.", ".PPP.", "..PP.", "..WW."], 7, 9); };
    if (f >= 17 && f < 20) {
      map(head, 11, 3);
      map(["....OOO", "...OOOS", "SOOOO..", "..PPP..", ".PP..PP", "PP....W", "W......"], 5, 7);
    } else if (f >= 20 && f < 28) {
      const up = f < 24 ? 0 : 1;
      map(head, 12, 3 + up);
      map(["......OO.", ".....OOO.", "WPPPPOOS.", "WPPPPO.S.", ".......S."], 4, 7 + up);
    } else if (f >= 28 && f < 32) {
      map(head, 11, 6);
      map(["S.OOOO.S", ".OOOOOO.", "..PPPP..", "..PP.PP.", "..WW..WW"], 7, 10);
    } else if (f >= 32 && f < 39) {
      const q = Math.floor((f - 32) * 4 / 7) % 4;
      ell(10.5, 14.5, 4, 4, "O");
      const at = (k, r) => [10.5 + Math.cos((q + k) * TAU / 4) * r, 14.5 + Math.sin((q + k) * TAU / 4) * r];
      const h = at(-0.3, 2.6), l = at(1.5, 2.8), w = at(2.2, 3);
      ell(h[0], h[1], 2, 2, "H"); ell(l[0], l[1], 1.8, 1.8, "P"); ell(w[0], w[1], 0.8, 0.8, "W");
      const face = at(0.3, 2.4); put(face[0], face[1], "S");
      fx(3, 11 + q, "c"); fx(4, 9 + q, "c"); fx(17, 17 - q, "c");
    } else if (f >= 39 && f < 42) {
      map(head, 9, 9);
      map(["OOOO.", "OOOOS", "PPPP.", "WW.WW"], 8, 13);
    } else if (Math.floor(f / 3) & 1) runB();
    else runA();
    if (f < 17 || f >= 42) for (let k = 0; k < 3; k++) {
      const x = 5 - ((f + k * 2) % 4);
      fx(x, 8 + k * 4, "c"); fx(x + 1, 8 + k * 4, "c");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return parkour_vault_8bit;
},
function(){
const haggis_8bit = (() => {
  // スコットランドのハギス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","P":"#e8eef8","p":"#98a8c8","B":"#b07038","b":"#784420","H":"#dca060","F":"#c89048","f":"#80502c","o":"#f0d890","T":"#f89828","t":"#c86818","M":"#ffe890","m":"#d8b048","G":"#48a838","s":"#d8e0f0","q":"#a8b4d0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    map([
      ".pPPPPPPPPPPPPPPp.",
      "PPPPPPPPPPPPPPPPPP",
      ".ppPPPPPPPPPPPPpp.",
      "...pppppppppppp..."
    ], 2, 16);
    map([".TT", "TTTT", "TTTt", ".tt"], 2, 13);
    map(["..GG", ".MMM", "MMMm", ".mm"], 16, 12);
    map([
      "....HHHHH....",
      "..HHBBBBBBB..",
      ".oFfFBBBBBBB.",
      "FFoFFfBBBBBBb",
      "fFFoFFBBBBBbb",
      "FoFfFoBBBBbb.",
      ".FFoFFBbbbb..",
      "..fFF.bbbb..."
    ], 5, 9);
    map(["oFfF.", "FoFFo"], 4, 17);
    const t = (f % 24) / 24;
    put(9 + t * 3, 16 + Math.min(1, t * 1.6) * 2, "o");
    for (const [bx, s] of [[6, 0], [11, 5], [15, 9]]) {
      for (let k = 0; k < 4; k++) {
        const y = 7 - k - Math.floor(((f + s) % 12) / 4);
        if (y > 1 && (k + Math.floor(f / 3) + s) % 4 < 3) fx(bx + Math.sin(k * 1.5 - f * TAU / 16 + s) * 0.8, y, k < 2 ? "q" : "s");
      }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return haggis_8bit;
},
function(){
const mica_flakes_8bit = (() => {
  // はがれる雲母の薄片　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","S":"#c8c0b8","s":"#8c8488","B":"#a07850","b":"#5c4030","W":"#ffffff","c":"#68e0e0","y":"#f8e870","m":"#f890c8","v":"#a890f0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    for (let i = 0; i < 5; i++) {
      const y = 17 - i * 2, x = 2 + [0, 1, 0, 2, 1][i], w = 18 - [0, 2, 1, 3, 3][i];
      const top = i % 2 ? "B" : "S", low = i % 2 ? "b" : "s";
      rect(x + 2, y, w - 4, 1, top);
      rect(x, y + 1, w, 1, top);
      rect(x + 2, y + 2, w - 4, 1, low);
      const sh = x + ((Math.floor((f + i * 5) / 2)) % 24);
      if (sh < x + w - 2 && sh > x + 1) put(sh, y + 1, "W");
    }
    const t = f / 48;
    const lift = Math.sin(Math.min(1, t * 1.25) * Math.PI / 2);
    const back = t > 0.8 ? (t - 0.8) / 0.2 : 0;
    const fy = Math.round(9 - lift * 5 + back * 5), fxp = Math.round(10.5 + Math.sin(t * TAU) * 2.5);
    const h = Math.abs(Math.cos(t * TAU)) > 0.5 ? 2 : 1;
    const cols = ["c", "y", "m", "v"];
    for (let j = -h; j <= h; j++) {
      const hw = 5 - Math.abs(j);
      for (let i = -hw; i <= hw; i++) {
        const edge = Math.abs(j) === h || Math.abs(i) === hw;
        put(fxp + i, fy + j, edge ? "S" : cols[Math.floor((i + j * 2 + f / 2 + 40) / 3) % 4]);
      }
    }
    if (f % 16 < 6) { fx(fxp + 6, fy - 2, "W"); fx(fxp + 6, fy - 1, "m"); fx(fxp + 7, fy - 2, "m"); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return mica_flakes_8bit;
},
function(){
const wig_craft_8bit = (() => {
  // 水面すれすれの地面効果機　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","W":"#ffffff","H":"#d0d8ec","h":"#8890b0","R":"#e03838","r":"#a01c30","G":"#48b0e8","E":"#606880","S":"#2878c8","s":"#70c0f0","F":"#e0f8ff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * TAU / N * 2) * 0.8);
    rect(2, 18, 18, 2, "S");
    for (let x = 2; x < 20; x++) if ((x + Math.floor(f / 2)) % 6 < 2) put(x, 18, "s");
    for (let x = 8; x < 20; x++) if ((x - f + 96) % 5 < 2) put(x, 17 + ((x >> 1) & 1), "F");
    map([
      "............RRRRRR",
      "..........h..rRRR.",
      ".........hh...WWH.",
      "........hh...WWWH.",
      "...EEEEhh....RRRH.",
      "...EEEE......WWWH.",
      ".WWWWWWWWWWWWWWWHH",
      "WGGWWGWGWGWWWWWHHh",
      "HWWWWWWHHHHHWWHh..",
      ".rRRRRRRHHHHHh....",
      "..rrrrrrrrRHHHH...",
      "............rRRR.."
    ], 2, 4 + b);
    const long = f % 4 < 2;
    for (let j = long ? -2 : -1; j <= (long ? 3 : 2); j++) fx(3, 8 + b + j, j & 1 ? "H" : "W");
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return wig_craft_8bit;
},
function(){
const azekura_granary_8bit = (() => {
  // 高床の校倉造り　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","R":"#687090","r":"#404868","H":"#9098b8","Y":"#ffd048","y":"#c88c20","L":"#c87c38","l":"#8c4c24","D":"#4c2818","A":"#e8a860","S":"#a8a0a8","w":"#ffffff","e":"#ffe890"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    map([
      "....YHHHHHHHHY....",
      "....yRrRrRrRry....",
      "...HRRRRRRRRRRr...",
      "..HRrRrRrRrRrRRr..",
      "HRRRRRRRRRRRRRRRRr",
      "llllllllllllllllll",
      ".ALLLLDDDDDDLLLLA.",
      ".lllllDALALDlllll.",
      ".ALLLLDAYYLDLLLLA.",
      ".lllllDlyylDlllll.",
      ".ALLLLDALALDLLLLA.",
      ".lllllDlllDDlllll.",
      "AAAAAAAAAAAAAAAAAA",
      ".LL..LL....LL..LL.",
      ".ll..ll....ll..ll.",
      ".SS..SS....SS..SS."
    ], 2, 3);
    const t = f % 32;
    if (t < 20) for (let k = 0; k < 3; k++) if (t - k >= 0 && t - k < 18) put(2 + t - k, 8, k ? "e" : "w");
    const s = f - 34;
    if (s >= 0 && s < 9) {
      fx(10, 11, "w");
      const n = s < 3 || s > 5 ? 1 : 2;
      for (let k = 1; k <= n; k++) { fx(10 - k, 11, "e"); fx(10 + k, 11, "e"); fx(10, 11 - k, "e"); fx(10, 11 + k, "e"); }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return azekura_granary_8bit;
},
function(){
const capsule_endoscope_8bit = (() => {
  // 飲むカプセル内視鏡　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","S":"#b8c0d8","H":"#eef2fc","s":"#7880a0","D":"#88d0f0","d":"#d8f4ff","L":"#283870","l":"#6888e0","w":"#ffffff","Y":"#ffe060","B":"#2a8ae0","b":"#88c4f4"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const a = -0.55 + 0.22 * Math.sin(ph);
    const ux = Math.cos(a), uy = Math.sin(a), cy = 11 + Math.sin(ph * 2) * 0.6;
    for (let y = 2; y < 20; y++) for (let x = 2; x < 20; x++) {
      const u = (x - 10.5) * ux + (y - cy) * uy, v = -(x - 10.5) * uy + (y - cy) * ux;
      const d = Math.hypot(u - Math.max(-4, Math.min(4.5, u)), v);
      if (d > 4) continue;
      let c = v < -1.8 ? "H" : v > 1.8 ? "s" : "S";
      if (u > 3) c = v < 0 ? "d" : "D";
      else if (u > 2) c = "s";
      else if (u > -5 && ((v + f * 0.5 + 60) % 4) < 1) c = v < 0 ? "w" : "H";
      put(x, y, c);
    }
    const lx = 10.5 + ux * 5.8, ly = cy + uy * 5.8;
    ell(lx, ly, 1.7, 1.7, "L");
    put(lx - 0.5, ly - 0.5, "l");
    if (f % 12 < 6) {
      put(lx - 0.5, ly - 0.5, "w");
      fx(lx + 2, ly - 3, "Y"); fx(lx + 3, ly - 4, "Y"); fx(lx + 4, ly, "Y"); fx(lx + 3, ly, "Y"); fx(lx - 1, ly - 4, "Y");
    }
    const t = (f % 24) / 24;
    for (let k = -3; k <= 3; k++) {
      const q = a + Math.PI + k * 0.2, r = 7 + t * 3.5;
      fx(10.5 + Math.cos(q) * r, cy + Math.sin(q) * r, t < 0.5 ? "B" : "b");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return capsule_endoscope_8bit;
},
function(){
const winnowing_basket_8bit = (() => {
  // もみをふるう竹の箕　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","B":"#d8a848","b":"#a87428","H":"#f4d078","R":"#80501c","Y":"#ffe060","y":"#c89c20","h":"#f8e8b0","c":"#8c9cc0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = (f % 24) * TAU / 24;
    const tilt = Math.sin(ph), lift = -Math.round(Math.max(0, tilt) * 1.4);
    for (let j = 0; j < 8; j++) {
      const inset = [3, 2, 1, 0, 0, 1, 2, 2][j];
      for (let x = 2 + inset; x <= 19 - inset; x++) {
        const y = 12 + j + lift - Math.round(tilt * (x - 10.5) / 7);
        const rim = j === 0 || j >= 6 || x <= 3 + inset || x >= 18 - inset;
        put(x, y, rim ? (j === 7 ? "R" : "b") : (((x >> 1) + j) & 1 ? "B" : "H"));
      }
    }
    const air = Math.max(0, Math.sin((f % 24) / 24 * Math.PI * 1.25 - 0.2));
    for (let i = 0; i < 9; i++) {
      const x = 6 + (i * 4) % 11, y = 14 + (i % 3) + lift - tilt * (x - 10.5) / 7;
      const up = air * (i % 3 === 0 ? 6 + (i % 4) : i % 3 === 1 ? 2 : 0);
      put(x, y - up, "Y"); put(x + 1, y - up, "y");
    }
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 6) % 48) / 48;
      const x = 5 + (i * 5) % 9 + t * 6, y = 11 - Math.sin(t * Math.PI * 0.75) * (6 + (i % 3) * 1.5);
      fx(x, y, (f + i) % 6 < 3 ? "h" : "y");
    }
    if (f % 24 >= 6 && f % 24 < 14) { fx(2, 9, "c"); fx(2, 8, "c"); fx(3, 7, "c"); }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return winnowing_basket_8bit;
},
function(){
const neck_massager_8bit = (() => {
  // 首もみマッサージ器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","P":"#8880b8","H":"#b8b0e0","p":"#58507c","C":"#f4ecdc","W":"#ffffff","B":"#d8d0d8","R":"#e83828","r":"#a01c24","O":"#ff8830","o":"#ffc060","T":"#48c8c8"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    map([
      ".HHCC......CCHP.",
      "HHPCC......CCPPP",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPCC......CCPPp",
      "HPPPCC....CCPPPp",
      ".PPPPCCCCCCPPPp.",
      ".pPPPPPPPPPPPpp.",
      "..ppPPPPPPPPpp..",
      "....pppppppp...."
    ], 3, 3);
    // 交互に押し込む丸玉
    for (const [x, y, s, k] of [[6, 6, 1, 0], [6, 12, 1, 1], [15, 6, -1, 1], [15, 12, -1, 0]]) {
      const v = Math.sin(ph * 2 + k * Math.PI);
      const dx = Math.round(v) * s;
      const cx = x + dx + (s > 0 ? 0 : -1);
      map([".RR.", "RWBR", "RBBR", ".RR."], cx, y);
      put(cx + 1 + (Math.floor(f / 3 + k) & 1), y + 2, "r");
      if (v > 0.5) { fx(cx + (s > 0 ? 4 : -1), y, "O"); fx(cx + (s > 0 ? 4 : -1), y + 3, "O"); }
    }
    const glow = Math.sin(ph * 2) > 0;
    rect(9, 15, 4, 2, glow ? "R" : "r");
    rect(10, 15, 2, 1, glow ? "o" : "R");
    put(18, 10, "T"); put(18, 12, "T");
    for (let s = -1; s <= 1; s++) for (let k = 0; k < 4; k++) {
      const y = 11 - k * 2 - ((f + s * 4 + 8) % 8) / 4 - Math.abs(s);
      if (k < 3) fx(10.5 + s * 1.5 + Math.sin(k * 1.4 - ph * 4 + s) * 0.6, y, k < 2 ? "O" : "o");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return neck_massager_8bit;
}
]);
