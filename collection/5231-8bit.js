window.pixelBatch("5231-8bit",[
function(){
const sherwani_8bit = (() => {
  // 金刺繍のシェルワニ　12fps・48コマ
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
  const beam = 21 - (f / N) * 22;
  const gold = (x, y) => px(x, y, Math.abs(y - beam) < 1.5 ? "p" : Math.abs(y - beam) < 3 ? "o" : "n");
  // 脚と金の靴
  for (const x of [8, 13]) part(() => rect(x, 16, 3, 4, "z"));
  part(() => { rect(7, 20, 4, 1, "o"); rect(13, 20, 4, 1, "o"); px(6, 19, "o"); px(17, 19, "o"); });
  // 袖と手
  part(() => { poly([[7, 6], [9, 6], [8, 14], [4, 14]], "w"); rect(4, 14, 3, 2, "y"); });
  part(() => { poly([[15, 6], [18, 6], [21, 14], [16, 14]], "z"); rect(17, 14, 3, 2, "y"); });
  // 上着
  part(() => {
    poly([[8, 6], [16, 6], [16, 11], [15, 12], [17.6, 18], [6.4, 18], [9, 12], [8, 11]], (x) => (x > 13 ? "z" : "w"));
    line(11, 7, 11, 17, "y");
    for (let y = 8; y <= 14; y += 3) { gold(11, y); gold(12, y); }
    for (const [x, y] of [[9, 8], [9, 11], [14, 10], [9, 14], [8, 15], [9, 16], [14, 13], [15, 15], [14, 16], [13, 15], [10, 15]]) gold(x, y);
    for (let x = 7; x <= 16; x++) gold(x, 17);
  });
  part(() => rect(10, 2, 4, 3, "y"));
  part(() => { rect(9, 5, 6, 1, "z"); gold(10, 5); gold(13, 5); });
  // 赤い肩掛け
  const w = Math.round(Math.sin(f / N * TAU));
  part(() => {
    poly([[14, 5], [18, 6], [18.6 + w, 17], [15 + w, 17], [14.6, 9]], (x) => (x > 17 ? "b" : x < 16 ? "d" : "c"));
    for (const y of [8, 11, 14]) gold(16, y);
    for (let x = 15; x <= 18; x++) gold(x + w, 16);
  });
  if (f % 4 < 2 && beam > 5 && beam < 18) spark(9, Math.round(beam), 1, "p");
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
return sherwani_8bit;
},
function(){
const kariginu_8bit = (() => {
  // 公家の狩衣　12fps・48コマ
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

  function scene(f) {
  const ph = f / N * TAU;
  const fl = Math.round(1.7 * Math.sin(ph)), fr = Math.round(1.7 * Math.sin(ph - 1.2));
  // 紫の袴と沓
  part(() => poly([[8, 15], [16, 15], [18, 20], [13, 20], [12, 18], [11, 18], [10, 20], [5, 20]], (x) => (x % 3 === 0 ? "F" : x > 12 ? "G" : "H")));
  part(() => { rect(6, 20, 4, 1, "1"); rect(14, 20, 4, 1, "1"); });
  // 大きな袖と括り紐
  for (const s of [-1, 1]) {
    const d = s < 0 ? fl : fr;
    const X = (v) => 11.5 + s * v;
    part(() => {
      poly([[X(3), 9], [X(6), 9.5], [X(9), 12 - d], [X(9), 17 - d], [X(5), 18 - d / 2], [X(3), 16]], (x) => (Math.abs(x - 11.5) > 7.6 ? "h" : "i"));
      for (let y = 13 - d; y <= 16 - d; y++) px(X(7.5), y, y % 2 ? "d" : "W");
    });
    px(Math.round(X(7.5)), 18 - d, "c"); px(Math.round(X(8.5)), 18 - d, "o");
  }
  // 身頃
  part(() => {
    poly([[8, 10], [16, 10], [17, 17], [7, 17]], (x) => (x > 14 ? "h" : "i"));
    rect(7, 14, 10, 1, "g");
    rect(11, 15, 2, 2, "h");
    px(8, 10, "w"); px(9, 11, "c"); px(15, 10, "w"); px(14, 11, "c");
  });
  // 顔と丸い襟
  part(() => {
    rect(9, 6, 6, 4, "z"); rect(10, 10, 4, 1, "z");
    if (f > 44) { px(10, 8, "t"); px(13, 8, "t"); }
    else { px(10, 7, "K"); px(10, 8, "K"); px(13, 7, "K"); px(13, 8, "K"); }
    px(9, 9, "M"); px(14, 9, "M"); px(11, 9, "e");
    rect(10, 11, 4, 1, "h"); px(9, 10, "h"); px(14, 10, "h");
  });
  // 黒い烏帽子
  part(() => {
    rows(8, 2, ["..1111..", ".133111.", ".1111111", "11111111"]);
  });
  px(8, 6, "K"); px(15, 6, "K"); px(9, 10, "K"); px(14, 10, "K");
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
return kariginu_8bit;
},
function(){
const sheepskin_boots_8bit = (() => {
  // もこもこムートンブーツ　12fps・48コマ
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
  const ph = f / N * TAU * 2;
  const lift = [Math.max(0, Math.round(2 * Math.sin(ph))), Math.max(0, Math.round(-2 * Math.sin(ph)))];
  const jig = Math.floor(f / 4) % 2;
  rect(3, 20, 18, 1, "3");
  const boot = (x, base, back, j) => {
    part(() => {
      rows(x, base - 9, back ? [
        "...vvvvvv",
        "...uvvvvu",
        "...uvvvvu",
        "...uvvvuu",
        ".uvvvvvuu",
        "uvvvvvvuu",
        "uvvvyyvuu",
        "uvvvvvvvu",
        "zyyyyyyyz"
      ] : [
        "...xxxxxx",
        "...vxxxxv",
        "...yxxxxv",
        "...yxxxvv",
        ".xyxxxxvv",
        "xyxxxxxvv",
        "xxxxzzxvv",
        "vxxxxxxvv",
        "zzzzzzzyy"
      ]);
    });
    part(() => {
      const t = base - 11;
      rect(x + 3, t, 6, 2, back ? "z" : "w");
      rect(x + 2, t + 1, 8, 1, back ? "y" : "z");
      for (let i = 0; i < 3; i++) {
        px(x + 3 + i * 2 + (i === 2 ? 1 : 0), t - ((i + j) % 2), back ? "z" : "W");
        px(x + 3 + i * 2, t + 2 + ((i + j) % 2 ? 0 : -1), back ? "y" : "w");
      }
    });
  };
  boot(11, 17 - lift[0], true, jig);
  boot(3, 19 - lift[1], false, 1 - jig);
  for (let i = 0; i < 2; i++) {
    const s = Math.sin(ph + i * Math.PI);
    if (s > -0.6 && s <= 0.1) {
      if (i) { dust(2, 18, "4"); dust(13, 19, "4"); } else { dust(21, 15, "4"); dust(20, 17, "4"); }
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
return sheepskin_boots_8bit;
},
function(){
const tepache_8bit = (() => {
  // パイナップルのテパチェ　12fps・48コマ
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
  // 傾けて注ぐ素焼きの壺
  part(() => { line(16, 3, 20, 5, "q"); line(20, 6, 19, 8, "q"); });
  part(() => {
    ell(15, 6.5, 4.4, 4, (x, y) => (x + y < 19 ? "s" : x + y > 23 ? "q" : "r"));
    line(14, 10, 18, 4, "u");
  });
  part(() => { poly([[13, 5], [9, 7], [10, 10], [13, 9]], "r"); px(9, 7, "s"); px(9, 8, "t"); px(9, 9, "t"); });
  // 皮付きパイナップル
  part(() => rows(13, 10, ["...i...", ".g.h.g.", "..ghg.."]));
  part(() => {
    ell(16, 16.5, 3.6, 4.2, (x, y) => ((x + y) % 3 === 0 ? "m" : (x - y + 30) % 3 === 0 ? "n" : "o"));
  });
  // グラス
  part(() => {
    poly([[3, 11], [12, 11], [11, 20.6], [4, 20.6]], (x, y) => (y < 13 ? "E" : y > 19 ? "D" : x < 5 ? "p" : x > 9 ? "n" : "o"));
    rect(4, 13, 8, 1, "p");
    const ix = 6 + Math.round(1.4 * Math.cos(ph)), iy = 15 + Math.round(Math.sin(ph));
    rect(ix, iy, 3, 3, "E"); rect(ix, iy, 2, 1, "W"); px(ix, iy + 1, "W");
    for (let i = 0; i < 3; i++) px(5 + i * 2, 19 - (f / 2 + i * 3) % 6, "w");
  });
  // 注ぐ流れ
  for (let y = 9; y < 13; y++) {
    const x = 9 - Math.round((y - 9) / 2);
    dust(x, y, (y - f + 48) % 3 === 0 ? "p" : "o"); dust(x + 1, y, "n");
  }
  const a = f % 8;
  if (a < 5) { dust(5 - (a >> 1), 11 - (a < 3 ? a : 4 - a), "p"); dust(10 + (a >> 1), 11 - (a < 3 ? a : 4 - a), "o"); }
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
return tepache_8bit;
},
function(){
const mint_julep_8bit = (() => {
  // ミントジュレップ　12fps・48コマ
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
  function spark(x, y, r, c) {
    if (r < 1) return;
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) { dust(x - k, y, c); dust(x + k, y, c); dust(x, y - k, c); dust(x, y + k, c); }
  }

  function scene(f) {
  const ph = f / N * TAU;
  const sway = Math.round(Math.sin(ph * 2));
  // くるくる回るストロー
  const sx = 6 + Math.round(2 * Math.cos(ph)), sy = 3 + Math.round(Math.sin(ph));
  part(() => {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      rect(Math.round(sx + (10 - sx) * t), Math.round(sy + (12 - sy) * t), 2, 1, i % 3 === 0 ? "W" : "d");
    }
  });
  // ミントの束
  part(() => { line(15, 11, 15, 7, "g"); });
  part(() => rows(16 + sway, 5, [".ii..", "ihhi.", "hhghh", ".gg.."]));
  part(() => rows(12 + sway, 2, [".j.", "iji", "ihi", "hgh", ".g."]));
  part(() => rows(10, 7 + (sway > 0 ? 1 : 0), [".hi.", "ghhh", ".gg."]));
  // 砕き氷の山
  part(() => {
    rows(5, 9, ["....WW....", "..WWEWWWE.", ".WEWWDEWEW", "WWDWEWWDWWE"]);
  });
  // 銀の杯
  part(() => {
    poly([[4.6, 13], [18.4, 13], [16.5, 19.6], [6.5, 19.6]], (x) => (x < 8 ? "4" : x < 10 ? "W" : x > 14 ? "3" : "5"));
    rect(4, 12, 15, 1, "W");
    rect(6, 20, 11, 1, "4");
    rect(6, 14, 12, 1, "3");
    for (const [x, y] of [[7, 16], [12, 17], [14, 15], [11, 19], [9, 18], [13, 19]]) px(x, y, "E");
  });
  const gl = [[8, 16], [14, 18], [13, 10], [11, 16], [16, 15], [7, 11]];
  const i = Math.floor(f / 8);
  spark(gl[i][0], gl[i][1], [1, 1, 2, 2, 1, 1, 0, 0][f % 8], "E");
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
return mint_julep_8bit;
},
function(){
const falooda_8bit = (() => {
  // バラ色のファルーダ　12fps・48コマ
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
  const ph = f / N * TAU;
  // 脚と台
  part(() => { rect(10, 16, 4, 3, "E"); rect(12, 16, 2, 3, "D"); rect(7, 20, 10, 1, "E"); rect(8, 19, 8, 1, "5"); });
  // 高杯の中身
  part(() => {
    for (let y = 9; y <= 16; y++) {
      const w = y < 13 ? 6.6 : 6.6 - (y - 12) * (y - 12) * 0.3;
      for (let x = 4; x <= 19; x++) {
        const u = x - 11.5;
        if (Math.abs(u) > w) continue;
        px(x, y, y < 10 ? "E" : y > 14 ? (u < 0 ? "L" : "J") : u < -4 ? "R" : u > 4 ? "L" : "M");
      }
    }
    // 細麺
    for (const [y0, o, c] of [[12, 0, "w"], [14, 2, "z"]]) {
      for (let x = 6; x <= 17; x++) px(x, y0 + Math.round(0.6 * Math.sin(x * 0.9 + o + ph)), c);
    }
    // 沈む黒い小粒
    for (let i = 0; i < 7; i++) {
      const y = 11 + (i * 3 + Math.floor(f / (i % 2 ? 4 : 8))) % 6;
      px(7 + (i * 4) % 11, y, "1");
    }
    px(5, 10, "W"); px(5, 11, "W"); px(6, 13, "W");
  });
  part(() => rect(4, 9, 16, 1, "5"));
  // ウエハース
  part(() => poly([[14, 8], [17, 2], [20, 3], [17, 9]], (x, y) => ((x + y) % 3 === 0 ? "n" : "y")));
  // とろける氷菓
  const melt = Math.round(1.5 + 1.5 * Math.sin(ph - 1));
  rows(6, 5, ["..wwwwww..", ".wwwwwwwz.", "wwwwwwwwzz", "yzzwwwwzzy"]);
  rect(6, 9, 2, 1 + melt, "w");
  rect(15, 9, 1, 3 - Math.min(2, melt), "z");
  rows(8, 4, [".MMMM.", "MRMMML", "LL.LLJ"]);
  part(() => rect(10, 2, 2, 2, "c"));
  px(10, 2, "e"); px(12, 2, "g");
  const d = f % 24;
  if (d < 7) dust(6, 11 + melt + Math.floor(d / 2), "w");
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
return falooda_8bit;
},
function(){
const pulque_jar_8bit = (() => {
  // 竜舌蘭の白酒プルケ　12fps・48コマ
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
  // 取っ手と彩色した水差し
  part(() => { line(16, 2, 20, 4, "q"); line(20, 4, 20, 9, "q"); line(20, 9, 18, 11, "u"); });
  part(() => {
    ell(15, 7.5, 5, 4.8, (x, y) => {
      const v = Math.round((y - 7.5) + (x - 15) * 0.5);
      if (v >= -1 && v <= 1) return v === 0 ? ((x + 1) % 3 === 0 ? "W" : "P") : "w";
      return v < -2 ? "r" : v > 2 ? "u" : "q";
    });
  });
  part(() => { poly([[12, 4], [9, 4], [8, 8], [12, 10]], "r"); px(9, 4, "s"); px(8, 5, "s"); px(8, 6, "s"); });
  // 彩色した杯
  part(() => {
    for (let y = 15; y <= 20; y++) {
      const w = y < 18 ? 6 : 6 - (y - 17) * 1.2;
      for (let x = 2; x <= 16; x++) {
        if (Math.abs(x - 9) > w) continue;
        px(x, y, y === 17 ? (x % 3 === 0 ? "o" : "P") : x < 5 ? "s" : x > 12 ? "q" : "r");
      }
    }
  });
  part(() => { ell(9, 14.5, 6.4, 1.8, "s"); rect(5, 14, 9, 2, "W"); rect(9, 15, 5, 1, "w"); });
  // 糸を引くとろみ酒
  for (let y = 7; y <= 14; y++) {
    const w = (y - Math.floor(f / 2) + 48) % 6;
    dust(8, y, "W");
    if (w < 2) dust(9, y, "w");
    if (w === 0) dust(7, y, "5");
  }
  dust(7, 14, "W"); dust(10, 14, f % 6 < 3 ? "w" : "5");
  // ぽこりと浮く泡
  for (const [x, off] of [[5, 0], [12, 16], [7, 32]]) {
    const k = (f + off) % 48;
    if (k >= 8 && k < 28) {
      dust(x, 14, "5"); dust(x + 1, 14, "4");
      if (k >= 16) { dust(x, 13, "W"); dust(x + 1, 13, "w"); }
    } else if (k >= 28 && k < 32) { dust(x - 1, 12, "W"); dust(x + 2, 12, "W"); dust(x, 11, "w"); }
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
return pulque_jar_8bit;
},
function(){
const birch_forest_8bit = (() => {
  // 白樺林の朝もや　12fps・48コマ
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

  function scene(f) {
  const ph = f / N * TAU;
  const inP = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20 && !((x === 3 || x === 20) && (y === 3 || y === 20));
  // 空・朝もや・下草
  rect(3, 3, 18, 18, (x, y) => (!inP(x, y) ? "" : y < 10 ? "E" : y < 15 ? "w" : y < 17 ? "j" : y < 19 ? "i" : "h"));
  for (const x of [8, 12, 16]) rect(x, 8, 1, 9, "4");
  rows(9, 16, ["..yy", ".yyy", ".yyyy", "yyyyyy", "yyyyyy"]);
  for (let x = 3; x <= 20; x++) if ((x + Math.floor(f / 4)) % 6 < 4) px(x, 14 + (Math.floor((x + Math.floor(f / 4)) / 6) % 2), "W");
  // 黒い斑のある白い幹
  [[5, 2, 0], [10, 1, 2], [14, 2, 1], [18, 2, 3]].forEach(([x, w, o]) => {
    rect(x - 1, 5, 1, 15, "3");
    rect(x, 3, w, 18, "W");
    if (w === 2) rect(x + 1, 3, 1, 18, "5");
    for (let y = 8 + o; y < 20; y += 4) { px(x + (y % 8 < 4 ? 0 : w - 1), y, "1"); if (w === 2 && y % 3 === 0) px(x, y, "1"), px(x + 1, y, "1"); }
  });
  for (const [x, y] of [[3, 19], [8, 20], [13, 20], [17, 19]]) { px(x, y, "g"); px(x + 1, y - 1, "i"); px(x + 1, y, "g"); }
  // 黄緑の葉
  [[5, 5, 3, 2.4], [11, 4, 3, 1.8], [17, 5, 3.4, 2.6], [8, 8, 2, 1], [20, 9, 1.6, 1.6], [3, 9, 1.4, 1.4]].forEach(([cx, cy, rx, ry], i) => {
    const s = Math.round(Math.sin(ph + i * 1.3) * 0.7);
    ell(cx + s, cy, rx, ry, (x, y) => (!inP(x, y) ? "" : (x * 3 + y * 5 - s * 3) % 7 < 2 ? "j" : y > cy ? "h" : "i"));
  });
  // 移ろう木漏れ日
  const sh = Math.round(3 * Math.sin(ph));
  for (const [x, y] of [[9, 11], [13, 9], [17, 13], [8, 17], [12, 13]]) { if (inP(x + sh, y)) px(x + sh, y, "p"); }
  // 渡る小鳥の影
  const bx = 4 + Math.floor(f * 14 / N), by = 12 + Math.round(Math.sin(ph));
  const wing = Math.floor(f / 3) % 2 ? -1 : 1;
  px(bx, by, "1"); px(bx + 1, by, "1"); px(bx - 1, by + wing, "1"); px(bx + 2, by + wing, "1");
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
return birch_forest_8bit;
},
function(){
const ukiyo_great_wave_8bit = (() => {
  // 逆巻く版画風の大波　12fps・48コマ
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

  function scene(f) {
  const ph = f / N * TAU;
  const h = Math.round(Math.sin(ph));
  const inP = (x, y) => x >= 3 && x <= 20 && y >= 3 && y <= 20 && !((x === 3 || x === 20) && (y === 3 || y === 20));
  const clip = (c) => (x, y) => (inP(x, y) ? (typeof c === "function" ? c(x, y) : c) : "");
  rect(3, 3, 18, 18, clip((x, y) => (y < 8 ? "z" : y < 14 ? "w" : "z")));
  rect(18, 5, 2, 3, "c"); px(18, 6, "w");
  // 遠くの山
  poly([[11, 16], [15, 12], [16, 12], [20, 16]], "B");
  rect(15, 12, 2, 1, "W"); px(14, 13, "W"); px(17, 13, "W");
  // 大波
  poly([[2, 8 - h], [6, 4 - h], [12, 3.6 - h], [16, 7 - h], [16, 10 - h], [12, 8 - h], [9, 10], [10, 14], [14, 17], [21, 18], [21, 21], [2, 21]], clip((x, y) => {
    const v = Math.floor(Math.hypot(x - 13, y - 11 + h) - f / 6 + 48) % 4;
    return v === 0 ? "D" : v === 1 ? "C" : v === 2 ? "B" : "A";
  }));
  // 白い波頭と爪
  const foam = [[3, 8], [5, 6], [6, 5], [7, 5], [8, 4], [9, 4], [10, 4], [11, 4], [12, 5], [13, 5], [14, 6], [15, 7], [15, 8]];
  for (const [x, y] of foam) { px(x, y - h, "W"); px(x, y + 1 - h, "W"); }
  const bob = Math.floor(f / 4) % 2;
  for (const [x, y, i] of [[8, 6, 0], [11, 6, 1], [13, 7, 0], [15, 9, 1]]) {
    px(x, y - h + ((i + bob) % 2), "W"); px(x + 1, y + 1 - h, "E");
  }
  // 小舟
  const bh = Math.round(Math.sin(ph - 1.4));
  part(() => {
    rows(11, 15 + bh, ["y........y", "vyyyyyyyyv", ".uvvvvvvu."]);
    for (const x of [14, 16, 18]) px(x, 15 + bh, "1");
  });
  // 手前の波
  for (let x = 3; x <= 20; x++) {
    const top = 19 + Math.round(Math.sin((x + f / 4) * TAU / 12));
    for (let y = top; y <= 20; y++) if (inP(x, y)) px(x, y, y === top ? "W" : "C");
  }
  // 飛沫の玉
  [[17, 9], [16, 12], [12, 11], [19, 11]].forEach(([x, y], i) => {
    const k = (f + i * 11) % 24;
    if (k > 18) return;
    px(x + Math.round(k / 8) - 1, y + Math.round((k - 8) * (k - 8) / 40) - 1, i % 2 ? "C" : "W");
  });
  px(16, 10, "B");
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
return ukiyo_great_wave_8bit;
},
function(){
const wisteria_tunnel_8bit = (() => {
  // 藤の花のトンネル　12fps・48コマ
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
  const inP = (x, y) => y <= 20 && x >= 3 && x <= 20 && (y >= 11 || Math.hypot(x - 11.5, (y - 11) * 1.05) <= 9);
  // 緑の壁・出口の光・小道
  for (let y = 2; y <= 20; y++) {
    for (let x = 3; x <= 20; x++) {
      if (!inP(x, y)) continue;
      const d = Math.hypot(x - 11.5, (y - 12) * 0.9);
      let c = d < 2 ? "W" : d < 3.4 ? "p" : (x * 3 + y * 5) % 7 < 2 ? "h" : "g";
      if (y >= 15) {
        const half = (y - 14) * 1.2 + 1, u = Math.abs(x - 11.5);
        c = u < half ? (u > half - 1 ? "v" : y % 2 ? "y" : "z") : (x + y) % 3 ? "g" : "h";
      }
      px(x, y, c);
    }
  }
  // 支柱
  for (const x of [6, 17]) rect(x, 10, 1, 8, "u");
  // 花房（そろって揺れる）
  const cluster = (x, y, len, w, i, pale) => {
    const sway = Math.sin(ph + i * 0.3) * 1.1;
    for (let k = 0; k < len; k++) {
      const t = k / len, cx = x + Math.round(sway * t);
      const wd = t < 0.6 ? w : 1;
      for (let j = 0; j < wd; j++) {
        const xx = cx + j;
        if (!inP(xx, y + k)) continue;
        px(xx, y + k, (j + k + i) % 3 === 0 ? (pale ? "W" : "I") : k > len - 3 ? "G" : pale ? "I" : "H");
      }
    }
  };
  cluster(8, 6, 4, 2, 2, true);
  cluster(14, 6, 4, 2, 3, true);
  cluster(3, 8, 9, 2, 0, false);
  cluster(19, 8, 9, 2, 1, false);
  cluster(5, 4, 7, 2, 4, false);
  cluster(17, 4, 7, 2, 5, false);
  cluster(10, 4, 5, 2, 1, false);
  cluster(13, 4, 4, 2, 0, true);
  for (let x = 4; x <= 19; x++) {
    for (let y = 2; y <= 4 + (x % 2); y++) {
      if (inP(x, y) && !inP(x, y - 2)) px(x, y, (x + y) % 3 === 0 ? "H" : (x + y) % 3 === 1 ? "h" : "g");
    }
  }
  const tw = [[11, 12], [13, 13], [10, 11], [12, 10], [9, 13], [11, 14]];
  const i = Math.floor(f / 8);
  spark(tw[i][0], tw[i][1], [1, 1, 2, 2, 1, 1, 0, 0][f % 8], "p");
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    const x = 7 + k * 4 + Math.round(Math.sin(t * 0.3 + k)), y = 9 + Math.floor(t / 4.5);
    dust(x, y, "I");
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
return wisteria_tunnel_8bit;
}
]);
