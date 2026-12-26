window.pixelBatch("5241-8bit",[
function(){
const castle_town_view_8bit = (() => {
  // 城下町の夕景遠望　12fps・48コマ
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

  function scene(f) {
  const ph = f / N * TAU;
  const inP = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20 && !((x === 3 || x === 20) && (y === 3 || y === 20));
  // 夕空
  rect(3, 3, 18, 18, (x, y) => (!inP(x, y) ? "" : y < 5 ? "G" : y < 7 ? "H" : y < 9 ? "L" : y < 11 ? "s" : "o"));
  ell(18, 11, 1.6, 1.6, "p");
  const cl = Math.round(Math.sin(ph));
  rect(4 + cl, 6, 4, 1, "M");
  // 丘と石垣
  poly([[2, 15], [7, 12], [15, 12], [21, 16], [21, 21], [2, 21]], clipped);
  function clipped(x, y) { return !inP(x, y) ? "" : (x + y * 2) % 5 === 0 ? "g" : "f"; }
  rect(6, 12, 10, 2, (x, y) => ((x + y) % 3 === 0 ? "2" : "3"));
  // 白い天守
  part(() => {
    rows(6, 3, [
      ".....1....",
      "....111...",
      "...11111..",
      "....WW5...",
      "..1111111.",
      "...WWWW5..",
      ".111111111",
      "..WWWWWW5.",
      "..WWWWWW5."
    ]);
  });
  px(10, 2, "o");
  // はためく旗
  rect(17, 6, 1, 8, "t");
  for (let i = 0; i < 3; i++) {
    const dy = Math.round(Math.sin(i * 1.4 - ph * 4) * 0.7);
    px(18 + i, 6 + dy, "d"); px(18 + i, 7 + dy, "w"); px(18 + i, 8 + dy, "c");
  }
  const lights = [[10, 6], [12, 6], [9, 8], [12, 8], [9, 10], [12, 10]];
  for (const [x, y] of lights) px(x, y, "1");
  // 赤屋根の町並み
  const house = (x, y) => {
    rows(x, y, [".ddd.", "dcdcd", "bbbbb", ".zzy.", ".zzy."]);
    px(x + 2, y + 3, "u"); lights.push([x + 2, y + 3]);
  };
  house(3, 14); house(14, 14); house(9, 13);
  rect(3, 19, 18, 2, (x, y) => (inP(x, y) ? "f" : ""));
  house(5, 16); house(12, 16);
  // 順にともる灯り
  const order = [6, 9, 0, 7, 3, 10, 1, 8, 4, 2, 5];
  order.forEach((idx, n) => {
    if (n >= 3 && f < n * 4) return;
    const [x, y] = lights[idx];
    px(x, y, idx < 6 ? "o" : "p");
  });
  // 帰る鳥
  const x = 5 + Math.round(Math.sin(ph)), up = Math.floor(f / 6) % 2;
  px(x, 9, "1"); px(x - 1, 9 - up, "1"); px(x + 1, 9 - up, "1");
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
return castle_town_view_8bit;
},
function(){
const cone_hills_8bit = (() => {
  // 円錐丘の群れる大地　12fps・48コマ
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
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : "";
  }

  function scene(f) {
  // 厚みのある大地
  part(() => {
    ell(11.5, 16.4, 9, 3.6, "u");
    ell(11.5, 15.4, 9, 3.4, (x, y) => ((x * 7 + y * 5) % 11 < 3 ? "h" : "g"));
  });
  // 円錐丘（順に明るくなる）
  const hills = [[8, 15, 3.2, 7], [15, 14, 3.4, 8], [11.5, 17, 4, 11], [5, 18, 2.2, 5], [18, 18, 2.2, 5], [8, 19, 2.6, 5], [15.5, 19, 3, 6]];
  const lit = Math.floor(f * 7 / N);
  const rank = [1, 4, 3, 0, 6, 2, 5];
  hills.forEach(([cx, base, w, h], i) => {
    const ramp = rank[i] === lit ? ["n", "s", "o", "p"] : ["u", "v", "x", "y"];
    part(() => {
      for (let y = base - h; y <= base; y++) {
        const t = (y - (base - h)) / h;
        const half = w * Math.pow(t, 0.7) + 0.5;
        for (let x = 1; x <= 22; x++) {
          const u = x - cx;
          if (Math.abs(u) > half) continue;
          px(x, y, u < -half * 0.45 ? ramp[2] : u > half * 0.4 ? ramp[0] : ramp[1]);
        }
      }
      px(Math.round(cx - 0.5), base - h + 2, ramp[3]);
    });
    for (let x = Math.ceil(cx - w); x <= cx + w; x++) px(x, base + (Math.abs(x - cx) < w * 0.6 ? 1 : 0), x % 3 === 0 ? "i" : "h");
  });
  // 渡る雲影
  const dark = { x: "v", v: "u", u: "t", y: "x", h: "g", i: "h", g: "f", p: "o", o: "n", s: "q", n: "m" };
  const sx = Math.floor(f / 2) - 1;
  for (let y = 5; y <= 21; y++) {
    for (let x = sx - 3; x <= sx + 3; x++) {
      const c = at(x + Math.round((14 - y) / 4), y);
      if (dark[c] && (Math.abs(x - sx) < 3 || (x + y) % 2)) px(x + Math.round((14 - y) / 4), y, dark[c]);
    }
  }
  // 空の小雲
  const d = Math.round(Math.sin(f / N * TAU));
  part(() => rows(4 + d, 4, [".WW..", "WWWW5"]));
  part(() => rows(15 - d, 3, ["..WW.", "5WWWW"]));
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
return cone_hills_8bit;
},
function(){
const wave_sandstone_8bit = (() => {
  // 波打つ縞の砂岩谷　12fps・48コマ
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

  function scene(f) {
  const beam = f / N * 26 - 2;
  const lighter = { w: "W", s: "o", r: "s", y: "p", q: "r", z: "W", u: "v" };
  const cols = ["w", "s", "r", "y", "q", "s", "z", "r", "u", "s"];
  // 奥の岩壁と空
  rect(7, 4, 10, 17, (x, y) => (["u", "q", "a", "t"][Math.floor((y + Math.sin(x)) / 2) % 4]));
  rect(9, 3, 6, 5, (x, y) => (y < 6 + (x % 2) ? "E" : "D"));
  // 左右の波打つ岩肌
  const gapL = [9, 9, 9, 10, 11, 11, 11, 10, 9, 8, 8, 8, 9, 9, 10, 10, 9, 8];
  const gapR = [14, 14, 14, 15, 15, 16, 16, 15, 14, 13, 13, 13, 13, 14, 15, 15, 15, 16];
  for (const side of [1, -1]) {
    part(() => {
      for (let y = 3; y <= 20; y++) {
        const lo = side > 0 ? 3 : gapR[y - 3];
        const hi = side > 0 ? gapL[y - 3] - 1 : 20;
        for (let x = lo; x <= hi; x++) {
          if ((x === 3 || x === 20) && (y === 3 || y === 20)) continue;
          const v = y + 2 * Math.sin((x + side * 5) * 0.55) + (x - 11.5) * side * 0.4;
          let c = cols[((Math.floor(v / 1.7) % 10) + 10) % 10];
          if (x === (side > 0 ? hi : lo)) c = side > 0 ? "y" : "q";
          if (y === 3) c = "y";
          const d = Math.abs(x + (y - 11) * 0.3 - beam);
          if (d < 2 && (d < 1.2 || (x + y) % 2 === 0)) c = lighter[c] || c;
          px(x, y, c);
        }
      }
    });
  }
  // 砂の床とさらさら落ちる砂
  rows(6, 18, ["....yyyy....", "..yyzzyyxx..", "xxyyyyyyxxxx"]);
  for (let y = 8; y < 19; y++) {
    const v = (y - f + 48) % 4;
    px(12, y, v === 0 ? "w" : v < 3 ? "y" : "o");
    if (v === 3) px(11, y, "x");
  }
  const k = f % 8;
  dust(11 - (k >> 1), 18 - (k < 4 ? k >> 1 : (7 - k) >> 1), "z");
  dust(13 + (k >> 1), 18 - (k < 4 ? k >> 1 : (7 - k) >> 1), "y");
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
return wave_sandstone_8bit;
},
function(){
const sinking_platform_8bit = (() => {
  // 乗ると沈む石の足場　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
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
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : "";
  }

  function scene(f) {
  let d = 0;
  if (f >= 8 && f < 16) d = Math.round((1 - Math.pow(1 - (f - 7) / 8, 2)) * 3);
  else if (f >= 16 && f < 24) d = 3;
  else if (f >= 24 && f < 44) d = Math.round(3 * (1 + Math.cos((f - 23) / 21 * Math.PI)) / 2);
  // 水面
  part(() => {
    ell(11.5, 15.5, 9, 5, "B");
    ell(11.5, 15, 8, 4, "C");
  });
  const ring = (rx, ry, c) => {
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU;
      const x = Math.round(11.5 + rx * Math.cos(a)), y = Math.round(15 + ry * Math.sin(a));
      const w = at(x, y);
      if (w === "C" || w === "B" || w === "D") px(x, y, c);
    }
  };
  for (let k = 0; k < 2; k++) {
    const t = f - 10 - k * 9;
    if (t >= 0 && t < 18) ring(7 + t * 0.12, 3.6 + t * 0.07, t < 9 ? "E" : "D");
  }
  if (f < 10 || f >= 36) ring(8.4, 4.4, f % 12 < 6 ? "D" : "C");
  // 苔むした丸い石の板
  const top = 8 + d;
  const water = (x) => 15.5 + 2.6 * Math.sqrt(Math.max(0, 1 - (x - 11.5) * (x - 11.5) / 49));
  part(() => {
    for (let x = 5; x <= 18; x++) {
      for (let y = top; y <= water(x) && y <= top + 9; y++) {
        const u = (x - 11.5) / 6.6, cap = Math.sqrt(Math.max(0, 1 - u * u));
        const t0 = top + 3 - 3 * cap, t1 = top + 3 + 3 * cap, low = t1 + 3;
        if (y < t0 - 0.3 || y > low) continue;
        px(x, y, y <= t1 ? (u < -0.3 && y < top + 3 ? "5" : "4") : x < 9 ? "3" : x > 14 ? "1" : "2");
      }
    }
    for (const [x, y] of [[7, 2], [8, 2], [8, 3], [11, 0], [12, 0], [13, 1], [12, 1], [15, 3], [16, 3], [10, 4], [11, 4]]) px(x, top + y + 1, "h");
    for (const [x, y] of [[7, 2], [11, 0], [15, 3], [10, 4]]) px(x, top + y + 1, "i");
    px(8, top + 4, "g"); px(13, top + 2, "g");
  });
  // 水際の泡
  for (let x = 5; x <= 18; x++) {
    const w = Math.floor(water(x));
    if (at(x, w) && at(x, w) !== "K") px(x, w + ((x + f) % 6 < 3 ? 0 : 1), (x + Math.floor(f / 3)) % 4 < 2 ? "W" : "E");
  }
  if (f >= 11 && f < 20) {
    const t = f - 11, up = Math.round(t * (8 - t) * 0.25);
    for (const [x0, dir] of [[4, -1], [19, 1]]) {
      dust(x0 + dir * (t >> 2), 15 - up, "W"); dust(x0 + dir * (t >> 2) - dir, 17 - up, "E");
    }
  }
  if (f >= 22 && f < 42 && f % 8 < 5) { dust(5, 18 - (f % 8 >> 1), "E"); dust(18, 17 - (f % 8 >> 1), "W"); }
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
return sinking_platform_8bit;
},
function(){
const thunder_cloud_floor_8bit = (() => {
  // 帯電した雷雲の床　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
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
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : "";
  }

  function scene(f) {
  const ph = f / N * TAU;
  const puff = Math.sin(ph * 2) > 0 ? 0.4 : 0;
  const burst = f % 16;
  const hot = burst >= 9 && burst < 14;
  // 平たい雷雲の足場
  part(() => {
    const c = (x, y) => (y < 9 ? (hot ? "4" : "3") : y < 13 ? (hot ? "3" : "2") : (hot ? "2" : "1"));
    ell(6.8, 12, 3.4 + puff, 3 + puff, c);
    ell(16.2, 12, 3.4 + puff, 3 + puff, c);
    ell(11.5, 11, 6 + puff, 4.4 + puff, c);
    ell(8.5, 13, 3.6, 3, c);
    ell(14.5, 13, 3.6, 3, c);
    rect(6, 8, 12, 1, hot ? "5" : "4");
  });
  // 内部を走る稲妻
  const s = Math.floor(f / 4) % 2;
  const pts = s ? [[4, 12], [7, 11], [9, 13], [12, 11], [15, 13], [19, 11]] : [[4, 11], [6, 13], [10, 11], [13, 13], [16, 11], [19, 12]];
  for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "o");
  const head = 4 + (f % 16);
  for (let y = 9; y < 16; y++) for (let x = head; x < head + 2; x++) if (at(x, y) === "o") px(x, y, "p");
  // 表面への放電と落雷
  if (hot) {
    const n = Math.floor(f / 16);
    const bx = [6, 14, 9][n], j = burst % 2;
    for (const [x, y] of [[bx, 7], [bx + 1, 6], [bx + j, 5], [bx + 1 + j, 4], [bx, 3]]) dust(x, y, "p");
    for (const [x, y] of [[bx + 7 - j * 2, 7], [bx + 6 - j * 2, 6], [bx + 7 - j * 2, 5]]) dust(x, y, "o");
    const lx = [8, 15, 11][n];
    for (const [x, y] of [[lx + 1, 15], [lx, 16], [lx - 1, 17], [lx, 17], [lx + 1, 17], [lx, 18], [lx - 1, 19], [lx - 2, 20]]) { dust(x, y, "p"); dust(x + 1, y, "o"); }
  } else {
    for (let i = 0; i < 3; i++) {
      if ((f + i * 2) % 6 < 3) dust(5 + (i * 7 + Math.floor(f / 6)) % 14, 4 + i % 2, "o");
    }
  }
  // 小さな浮き雲
  const d = Math.round(Math.sin(ph));
  part(() => rows(4 + d, 18, [".33..", "22222"]));
  part(() => rows(15 - d, 19, ["..33.", "22222"]));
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
return thunder_cloud_floor_8bit;
},
function(){
const cipher_machine_8bit = (() => {
  // 歯車式の暗号機　12fps・48コマ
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
  const step = Math.floor(f / 8), k = f % 8;
  const down = k >= 1 && k < 5;
  // 開いた蓋と丸い灯り窓
  part(() => { rect(5, 2, 14, 7, "u"); rect(5, 2, 14, 1, "v"); rect(6, 3, 12, 5, "t"); });
  const glow = down ? [1, 2, 0][step % 3] : -1;
  [6, 10, 14].forEach((x, i) => {
    const on = glow === i;
    rows(x, 3, on ? [".oo.", "oWpo", "oppo", ".oo."] : [".nn.", "n11n", "n11n", ".nn."]);
    if (on) { dust(x - 1, 4, "p"); dust(x + 4, 4, "p"); dust(x + 1, 2, "p"); }
  });
  // 木箱の本体
  part(() => { poly([[4.6, 9], [18.4, 9], [20.6, 17], [2.4, 17]], "v"); rect(3, 17, 18, 4, "u"); rect(3, 17, 18, 1, "x"); });
  rect(5, 9, 14, 5, "1");
  // 三つの刻み歯車
  const turn = Math.floor((step * 8 + Math.min(k, 4) * 2) / 4);
  [6, 11, 16].forEach((x, i) => {
    const a = (turn + i) % 2;
    rows(x - 1, 10, a ? [".o.", "oto", ".o."] : ["n.p", ".t.", "p.n"]);
    px(x, 11, "t");
    if (!a) { px(x, 10, "o"); px(x, 12, "o"); px(x, 11, "p"); }
  });
  // 丸い鍵盤
  const pressed = [1, 7, 4, 2, 9, 5][step % 6];
  let id = 0;
  for (const [y, n, x0] of [[15, 6, 5], [18, 5, 6]]) {
    for (let i = 0; i < n; i++, id++) {
      const x = x0 + i * (y === 15 ? 2.6 : 2.7), on = down && id === pressed;
      const yy = y + (on ? 1 : 0);
      px(x, yy, on ? "p" : "W"); px(x, yy + 1, on ? "n" : "3");
    }
  }
  px(3, 20, "n"); px(20, 20, "n"); px(3, 19, "o"); px(20, 19, "o");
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
return cipher_machine_8bit;
},
function(){
const pen_plotter_8bit = (() => {
  // ペンプロッター　12fps・48コマ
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

  function scene(f) {
  const prog = ((f + 20) % N) / N;
  // 本体と紙
  part(() => { rect(3, 4, 18, 14, "4"); rect(3, 18, 18, 3, "3"); rect(3, 18, 18, 1, "5"); });
  part(() => rect(6, 5, 12, 12, "w"));
  for (const x of [3, 19]) part(() => { rect(x, 3, 2, 15, "4"); rect(x, 3, 2, 2, "2"); });
  // 花模様が少しずつ描かれる
  const petals = [[10, 8], [11, 7], [12, 7], [13, 8], [13, 9], [15, 9], [16, 10], [16, 11], [15, 12], [14, 12], [15, 14], [14, 15], [13, 15], [12, 14], [11, 14], [10, 15], [9, 15], [8, 14], [9, 12], [8, 12], [7, 11], [7, 10], [8, 9], [10, 9]];
  const core = [[11, 10], [12, 10], [13, 11], [12, 12], [11, 12], [10, 11]];
  const path = petals.concat(core);
  path.forEach(([x, y]) => px(x, y, "R"));
  const upto = Math.floor(prog * path.length);
  for (let i = 0; i <= upto && i < path.length; i++) px(path[i][0], path[i][1], i < petals.length ? "J" : "C");
  px(7, 6, "P"); px(16, 6, "P"); px(7, 15, "P"); px(16, 15, "P");
  // 操作部
  for (let i = 0; i < 3; i++) px(5 + i * 2, 19, i === Math.floor(f / 6) % 3 ? "j" : "1");
  rect(17, 19, 2, 1, "d");
  // レール上を走るペン台
  const [x, y] = path[Math.min(path.length - 1, upto)];
  part(() => rect(3, y - 4, 18, 1, "5"));
  part(() => {
    rect(x - 1, y - 5, 3, 3, (tx) => (tx < x ? "D" : tx > x ? "B" : "C"));
    px(x, y - 2, "d"); px(x, y - 1, "c");
  });
  px(x, y, "K");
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
return pen_plotter_8bit;
},
function(){
const ham_radio_8bit = (() => {
  // アマチュア無線機　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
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
  const ph = f / N * TAU;
  // アンテナと緑の電波
  part(() => { line(17, 8, 18, 4, "4"); px(18, 3, "d"); });
  const r = Math.floor(f / 4) % 3;
  if (r > 0) {
    const d = r + 1;
    for (const s of [-1, 1]) {
      dust(18 + s * d, 3, "h"); dust(18 + s * d, 4, "h"); dust(18 + s * (d - 1), 2, "i");
    }
  }
  // 銀の筐体
  part(() => {
    rect(3, 8, 18, 11, (x, y) => (y === 8 ? "W" : x > 19 ? "3" : y % 2 ? "5" : "4"));
    rect(4, 19, 3, 1, "1"); rect(17, 19, 3, 1, "1");
  });
  // 針式メーター
  part(() => rect(4, 10, 8, 4, "w"));
  px(5, 10, "t"); px(7, 10, "t"); px(9, 10, "t"); px(11, 11, "c"); px(10, 10, "c");
  const na = 0.7 * Math.sin(ph * 2) + 0.25 * Math.sin(ph * 6 + 1);
  line(8, 13, 8 + 3.4 * Math.sin(na), 13 - 3.4 * Math.cos(na), "c");
  // 緑の波形
  rect(9, 15, 5, 3, "f");
  for (let x = 9; x < 14; x++) px(x, 16 + Math.round(Math.sin((x - 9) * 1.5 - ph * 6)), "i");
  // 大きな選局つまみ
  part(() => ell(16.5, 12.6, 3.4, 3.4, "2"));
  ell(16.5, 12.6, 2.3, 2.3, (x, y) => (x + y < 29 ? "5" : "3"));
  const ka = ph + Math.sin(ph) * 0.6 - 1.8;
  px(16.5 + 1.5 * Math.cos(ka), 12.6 + 1.5 * Math.sin(ka), "K");
  px(14, 18, f % 12 < 7 ? "i" : "g"); px(16, 18, "d"); px(18, 18, "o");
  // 手持ちマイクと巻きコード
  for (const [x, y] of [[11, 19], [10, 20], [9, 19], [8, 20]]) px(x, y, "1");
  part(() => {
    rows(3, 16, [".222.", "24142", "21414", ".2d2."]);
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
return ham_radio_8bit;
},
function(){
const diya_lamp_8bit = (() => {
  // 素焼きの灯明皿　12fps・48コマ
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
  const ph = f / N * TAU;
  // 脈打つ光の輪
  const R = 7.4 + (Math.sin(ph * 2) > 0 ? 0.8 : 0);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU;
    if ((i + Math.floor(f / 4)) % 3 !== 2) dust(11.5 + R * Math.cos(a), 9.6 + R * Math.sin(a) * 0.9, i % 2 ? "o" : "s");
  }
  // 素焼きの皿
  part(() => {
    for (let y = 15; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const u = (x - 11.5) / 8;
        if (y > 15 + 5.4 * Math.sqrt(Math.max(0, 1 - u * u))) continue;
        px(x, y, y === 17 ? (x % 3 === 0 ? "o" : "w") : y === 18 && x % 3 === 0 ? "P" : x < 8 ? "s" : x > 15 ? "q" : "r");
      }
    }
  });
  part(() => { ell(11.5, 14.6, 8, 2.2, "s"); ell(11.5, 14.6, 6, 1.2, "n"); rect(7, 14, 3, 1, "o"); px(20, 13, "r"); px(19, 14, "r"); });
  // 綿芯
  px(11, 14, "w"); px(12, 14, "w"); px(13, 14, "z"); px(11, 13, "w"); px(12, 13, "z");
  // ゆらめく炎
  const sway = Math.sin(ph * 3) + 0.5 * Math.sin(ph * 5 + 1);
  const tip = Math.round(sway);
  const tall = Math.sin(ph * 4) > 0 ? 1 : 0;
  part(() => {
    rows(9, 7, ["......", "..rr..", ".rssr.", "rsopsr", "rsppsr", ".qWWq."]);
    px(11 + tip, 7, "r"); px(12 + tip, 7, "q");
    if (tall) px(11 + tip, 6, "r");
    else px(11 + tip, 6, "");
  });
  // 周りの花びら
  part(() => rows(3, 18, [".LM.", "LMMJ", ".JJ."]));
  part(() => rows(17, 18, [".ML.", "JMML", ".JJ."]));
  part(() => rows(3, 14, ["rs", "qr"]));
  part(() => rows(19, 16, ["s", "r"]));
  // 火の粉
  for (let i = 0; i < 2; i++) {
    const k = (f + i * 12) % 24;
    if (k < 16) dust((i ? 15 : 8) + Math.round(Math.sin(k * 0.5)), 10 - Math.floor(k / 2), k < 8 ? "o" : "s");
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
return diya_lamp_8bit;
},
function(){
const chinese_knot_8bit = (() => {
  // 赤い吉祥結び　12fps・48コマ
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
  const ph = f / N * TAU;
  const sx = 0.55 + 0.45 * Math.abs(Math.cos(ph / 2));
  const sway = Math.sin(ph) * 0.9;
  const X = (u, y) => Math.round(11.5 + u * sx + sway * (y - 2) / 14);
  // 吊り輪
  for (const [u, y] of [[-0.5, 3], [0.5, 3], [-1.5, 4], [1.5, 4]]) px(X(u, y), y, "c");
  // まわりの小さな輪
  for (const [u, y] of [[-6.5, 9], [6.5, 9], [-4, 5.5], [4, 5.5], [-4, 12.5], [4, 12.5]]) {
    const cy = Math.round(y);
    px(X(u, cy), cy - 1, "d"); px(X(u - 1, cy), cy, "c"); px(X(u + 1, cy), cy, "c"); px(X(u, cy), cy + 1, "c");
  }
  // 菱形の編み結び
  for (let y = 4; y <= 14; y++) {
    const w = (5.6 - Math.abs(y - 9)) * sx;
    const cx = 11.5 + sway * (y - 2) / 14;
    for (let x = 4; x <= 19; x++) {
      if (Math.abs(x - cx) > w + 0.2) continue;
      const a = Math.round(x - cx + 0.5), b = y;
      px(x, y, (a + b) % 3 === 0 ? "b" : (a - b + 30) % 3 === 0 ? "e" : "d");
    }
  }
  // 中央の金と翡翠の玉
  px(X(-0.5, 9), 9, "o"); px(X(0.5, 9), 9, "n"); px(X(-0.5, 8), 8, "p");
  px(X(0, 15), 15, "c");
  part(() => {
    rows(X(-1.5, 16), 15, [".PQ.", "PQPO", ".OO."]);
  });
  // 房
  const tail = Math.sin(ph - 1.1) * 1.4;
  part(() => {
    for (let y = 18; y <= 20; y++) {
      const t = (y - 18) / 2, cx = 11.5 + sway + tail * t, w = 1.6 + t * 1.6;
      for (let x = 4; x <= 19; x++) {
        if (Math.abs(x - cx) > w) continue;
        px(x, y, y === 18 ? "o" : x < cx - 1 ? "e" : (x % 2 ? "c" : "d"));
      }
    }
  });
  const gl = [[-3, 8], [0, 9], [3, 10], [-1, 16], [-4, 9], [1, 6]];
  const i = Math.floor(f / 8);
  spark(X(gl[i][0], gl[i][1]), gl[i][1], [0, 1, 1, 1, 0, 0, 0, 0][f % 8], "p");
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
return chinese_knot_8bit;
}
]);
