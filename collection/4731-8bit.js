window.pixelBatch("4731-8bit",[
function(){
const stroopwafel_8bit = (() => {
  // ストロープワッフル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => {
      ell(17.5, 17, 3.4, 3, "#2b968a");
      ell(17.5, 17, 1.2, 1.1, "#a2e8cc");
    });
    group(() => {
      poly([[5, 13], [19, 13], [18, 19], [16, 22], [8, 22], [6, 19]], (x) => (x < 8 ? "#55c2a8" : x > 15 ? "#1b6b6c" : "#2b968a"));
    });
    rect(7, 18, 11, 1, "#fcecd0");
    put(7, 15, "#a2e8cc"); put(7, 16, "#a2e8cc");
    const waffle = cy => group(() => {
      ell(11.5, cy + 1, 8.4, 1.8, "#bd5a18");
      ell(11.5, cy, 8.4, 1.8, (x, y) => ((x + (y - cy) * 2 + 30) % 3 === 0 ? "#a5602a" : x < 9 ? "#ffd27a" : "#e8a448"));
    });
    waffle(12);
    const stretch = 0.5 - 0.5 * Math.cos(ph);
    group(() => {
      rect(4, 10, 16, 2, "#e87d1e");
      for (const [x, base, amp] of [[5, 12, 3], [16, 13, 5], [10, 13, 2]]) {
        const l = base + Math.round(amp * stretch);
        rect(x, 10, 1, l - 9, "#e87d1e");
        rect(x, l, 2, 2, "#ffa030");
      }
    }, "#8c3a14");
    group(() => {
      ell(11.5, 8.5, 8.4, 2, (x, y) => ((x + (y - 8) * 2 + 30) % 3 === 0 || y === 10 ? "#a5602a" : x < 9 ? "#ffd27a" : "#e8a448"));
    }, "#8c3a14");
    put(6, 8, "#fff09a"); put(7, 7, "#ffffff");
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 3; k++) {
        const u = (k / 3 + t * 2 + i * 0.33) % 1;
        const x = 7 + i * 5 + Math.round(Math.sin(u * 7 - ph + i));
        fx(x, 5 - u * 3.4, u > 0.6 ? "#b6bcd6" : "#8f93b4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return stroopwafel_8bit;
},
function(){
const naked_mole_rat_8bit = (() => {
  // ハダカデバネズミ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        if (ex * ex + ey * ey <= r * r) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const dig = Math.sin(ph * 4);
    const tw = f % 12 < 6 ? 0 : 1;
    line(5, 14, 3, 12, "#dc868c"); line(3, 12, 3, 10 + Math.round(Math.sin(ph * 2)), "#dc868c");
    group(() => { rect(6, 16, 3, 4, "#b8606e"); });
    group(() => {
      ell(9.5, 13, 5.8, 4.8, (x, y, nx, ny) => (ny < -0.45 ? "#ffc8be" : ny > 0.45 ? "#dc868c" : "#f4a8a4"));
      ell(13, 13, 4, 4.4, "#f4a8a4");
    });
    for (const [x, y] of [[7, 11], [8, 12], [8, 13], [7, 14], [11, 10], [12, 11], [12, 12], [11, 13]]) put(x, y, "#dc868c");
    group(() => {
      ell(16, 10.5, 4.2, 4, "#f4a8a4");
      ell(19, 12, 2.4, 2.2, "#ffc8be");
    });
    rect(14, 6, 2, 2, "#b8606e"); put(14, 6, "#ffc8be");
    if (f % 48 > 44) rect(17, 10, 2, 1, "#251728");
    else { rect(17, 9, 2, 2, "#251728"); put(17, 9, "#ffffff"); }
    rect(20, 11 - tw, 2, 2, "#b8606e"); put(21, 11 - tw, "#8a3e54");
    group(() => {
      rect(17, 14, 2, 4, "#ffffff");
      rect(20, 14, 1, 3, "#d8def0");
    });
    rect(19, 14, 1, 2, "#8a3e54");
    const hx = 13 + Math.round(dig * 1.5), hy = 18 - (Math.cos(ph * 4) > 0.5 ? 1 : 0);
    group(() => {
      seg(12, 15, hx, hy, 1.1, "#ffc8be");
      rect(hx, hy, 3, 2, "#ffc8be");
    });
    group(() => {
      ell(10.5, 21, 8, 2, (x, y) => ((x * 7 + y * 13) % 11 < 3 ? "#a5602a" : "#6a3822"));
    });
    put(5, 20, "#d2a46a"); put(15, 21, "#d2a46a");
    fx(22, 9 - tw, "#b8606e"); fx(22, 14 + tw, "#b8606e");
    for (let i = 0; i < 4; i++) {
      const u = (t * 4 + i / 4) % 1;
      const x = 12 - u * (7 + i), y = 19 - Math.sin(u * Math.PI) * (2 + i % 2 * 2);
      fx(x, y, "#a5602a"); if (i % 2) fx(x + 1, y, "#6a3822");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return naked_mole_rat_8bit;
},
function(){
const rokurokubi_8bit = (() => {
  // ろくろ首　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const s = Math.sin(ph), ext = 0.5 - 0.5 * Math.cos(ph);
    const hx = 13 + Math.round(s * 3), hy = 10 - Math.round(ext * 3);
    group(() => {
      poly([[6, 17], [10, 16], [15, 16], [19, 17], [21, 22], [3, 22]], "#ec8b98");
    });
    line(6, 18, 4, 20, "#c86478"); line(18, 18, 20, 20, "#c86478");
    rect(8, 20, 9, 2, "#3f4ea3"); rect(8, 20, 9, 1, "#ffcb3d");
    line(10, 16, 13, 19, "#fffaec"); line(15, 16, 13, 18, "#d4323a");
    put(5, 20, "#fff09a"); put(19, 21, "#fff09a"); put(7, 18, "#ffffff");
    const p0 = [12, 17], p1 = [18 - s * 3, 15], p2 = [6 + s * 3, 14 - ext * 2], p3 = [hx - 1, hy + 3];
    group(() => {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, v = 1 - u;
        const x = v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0];
        const y = v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1];
        rect(Math.round(x), Math.round(y), 2, 2, "#ffc9a0");
      }
    });
    group(() => {
      ell(hx, hy, 5, 4.4, "#221a30");
      ell(hx - 1, hy - 4, 2.2, 1.5, "#221a30");
      rect(hx - 5, hy, 2, 5, "#221a30");
      rect(hx + 4, hy, 2, 5, "#221a30");
    });
    group(() => { ell(hx, hy + 1.2, 3.6, 3.2, "#ffc9a0"); });
    rect(hx - 3, hy - 2, 7, 1, "#221a30"); put(hx - 3, hy - 1, "#221a30"); put(hx + 3, hy - 1, "#221a30");
    put(hx - 2, hy - 4, "#766c8c"); put(hx - 2, hy - 3, "#504664");
    for (const ex of [-2, 2]) {
      if (f % 24 > 17) rect(hx + ex - (ex > 0 ? 1 : 0), hy + 1, 2, 1, "#251728");
      else { rect(hx + ex, hy, 1, 2, "#251728"); }
    }
    put(hx - 3, hy + 2, "#ff8a9a"); put(hx + 3, hy + 2, "#ff8a9a");
    put(hx, hy + 3, "#d4323a");
    line(hx + 2, hy - 3, hx + 6, hy - 5, "#ffcb3d");
    rect(hx + 2, hy - 4, 2, 2, "#d4323a"); put(hx + 2, hy - 4, "#fff09a");
    put(hx + 6, hy - 4 + Math.round(s), "#fff09a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return rokurokubi_8bit;
},
function(){
const mongolian_deel_8bit = (() => {
  // モンゴルのデール　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const wv = x => Math.round(Math.sin(ph * 2 - x * 0.6) * Math.max(0, (x - 5) / 14));
    group(() => {
      poly([[9, 5], [6, 7], [3, 14 + wv(3)], [7, 16 + wv(3)], [10, 10]], "#3465c4");
      poly([[15, 5], [18, 7], [22, 14 + wv(20)], [18, 16 + wv(20)], [14, 10]], "#2a3f98");
      for (let k = 0; k < 4; k++) { put(3 + k, 14 + wv(3) + Math.ceil(k / 2), "#ffcb3d"); put(18 + k, 16 + wv(20) - Math.ceil(k / 2), "#e2a526"); }
    });
    group(() => {
      for (let x = 5; x <= 19; x++) {
        const bottom = 20 + wv(x);
        for (let y = 5; y <= bottom; y++) {
          const k = Math.max(0, y - 14);
          if (x < 8 - k * 0.5 || x > 16 + k * 0.55) continue;
          let c = x < 10 ? "#4f93e6" : x > 14 ? "#2a3f98" : "#3465c4";
          if (y > 14 && (x + (y > 17 ? wv(12) : 0)) % 4 === 0) c = "#2a3f98";
          if (y === bottom) c = x > 14 ? "#b87a18" : "#ffcb3d";
          put(x, y, c);
        }
      }
    });
    line(12, 6, 15, 8, "#ffcb3d"); line(15, 8, 15, 11, "#ffcb3d");
    put(14, 8, "#d4323a"); put(15, 11, "#d4323a");
    group(() => { rect(9, 3, 7, 3, "#3465c4"); });
    rect(9, 3, 7, 1, "#ffcb3d"); rect(11, 4, 3, 1, "#1c2466");
    group(() => { rect(7, 12, 11, 3, "#e87d1e"); });
    rect(7, 12, 11, 1, "#ffa030");
    group(() => {
      const s = Math.round(Math.sin(ph * 2));
      line(9, 15, 8 + s, 18, "#ffa030"); line(11, 15, 11 + s, 17, "#e87d1e");
      rect(9, 12, 2, 2, "#ffcb3d");
    });
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = 2 + u * 4, y = [3, 19, 22][i];
      for (let k = 0; k < 3; k++) fx(x + k, y, k > 1 ? "#62b84e" : "#3a8f45");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return mongolian_deel_8bit;
},
function(){
const jambalaya_8bit = (() => {
  // ジャンバラヤ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        if (ex * ex + ey * ey <= r * r) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    group(() => { seg(18, 14, 21, 9, 1.1, "#362c48"); });
    group(() => { ell(11.5, 16.5, 8.8, 4.8, "#362c48"); });
    group(() => { ell(11.5, 15, 8.8, 4.6, (x, y, nx, ny) => (nx + ny < -0.3 ? "#766c8c" : "#504664")); });
    ell(11.5, 15, 7.4, 3.4, "#120c1c");
    const rice = (x, y) => {
      const h = (x * 13 + y * 29 + (x * y) % 7) % 11;
      return h < 3 ? "#ffba50" : h > 8 ? "#bd4a18" : "#e87d1e";
    };
    group(() => {
      ell(11.5, 14.5, 7.2, 3, rice);
      ell(11, 12.5, 5, 2.8, rice);
    });
    for (const [x, y] of [[5, 13], [13, 11], [8, 16]]) {
      group(() => { rect(x, y, 3, 2, "#a81e2e"); rect(x, y - 1, 2, 1, "#a81e2e"); });
      put(x + 1, y, "#ffb2b8"); put(x, y, "#ec8b98");
    }
    for (const [x, y, d] of [[10, 12, 1], [16, 15, -1]]) {
      group(() => {
        rect(x - 1, y - 1, 3, 1, "#ff925c"); put(x + d * 2, y, "#f0683c"); put(x + d * 2, y + 1, "#f0683c"); put(x - d, y, "#ffba8a");
        put(x - d * 2, y, "#d4323a");
      });
    }
    for (const [x, y] of [[8, 10], [14, 13], [6, 16], [13, 17], [18, 14]]) { put(x, y, "#62b84e"); put(x + 1, y, "#23653a"); }
    for (let i = 0; i < 4; i++) {
      const u = (f + i * 8) % 16;
      const [x, y] = [[7, 15], [12, 15], [11, 17], [16, 13]][i];
      if (u < 4) fx(x, y, "#fff09a");
      else if (u < 8) { fx(x - 1, y - 1, "#fff09a"); fx(x + 1, y - 1, "#ffcb3d"); }
    }
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 3; k++) {
        const u = (k / 3 + t * 2 + i * 0.33) % 1;
        const x = 6 + i * 5 + Math.round(Math.sin(u * 7 - ph + i * 2));
        fx(x, 8 - u * 6, u > 0.6 ? "#b6bcd6" : "#8f93b4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return jambalaya_8bit;
},
function(){
const dyer_indigo_8bit = (() => {
  // 藍染め職人　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const tones = [
      ["#2f8450", "#4fae64", "#80d07c"], ["#1f7a76", "#34a090", "#66c4aa"], ["#1f5890", "#3078b4", "#58a0d4"],
      ["#263c94", "#3454b8", "#5478d8"], ["#1c286c", "#283a90", "#3c54b0"]
    ];
    let lift, tone;
    if (t < 0.25) { lift = t / 0.25; tone = 0; }
    else if (t < 0.85) { lift = 1; tone = Math.min(4, Math.floor((t - 0.25) / 0.11)); }
    else { lift = 1 - (t - 0.85) / 0.15; tone = 4; }
    const L = tones[tone];
    const hy = Math.round(15 - lift * 4);
    const tw = lift > 0.99 ? Math.round(Math.sin(ph * 4) * 0.7) : 0;
    group(() => { poly([[8, 10], [17, 10], [19, 17], [6, 17]], "#ecd6b4"); });
    group(() => { ell(12, 7, 3.6, 3.2, "#ffc9a0"); });
    group(() => {
      rect(9, 3, 7, 2, "#2b347c");
      rect(8, 4, 9, 2, "#2b347c");
      rect(17, 5, 2, 2, "#3f4ea3");
    });
    put(10, 4, "#ffffff"); put(13, 4, "#ffffff");
    rect(10, 7, 1, 2, "#251728"); rect(14, 7, 1, 2, "#251728");
    put(9, 9, "#ec8b98"); put(15, 9, "#ec8b98"); put(12, 9, "#a81e2e");
    group(() => { ell(12, 19, 8.4, 3.2, (x) => (x < 7 ? "#bd7438" : x > 16 ? "#4a2418" : "#96512a")); });
    group(() => { ell(12, 16.5, 7.8, 2, "#cf8840"); });
    rect(6, 16, 13, 2, "#1d2257");
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1;
      put(8 + i * 4 - Math.round(u * 2), 16, "#6877c8"); put(8 + i * 4 + Math.round(u * 2), 16, "#6877c8");
    }
    rect(5, 20, 15, 1, "#4a2418");
    group(() => {
      for (let y = hy; y <= 16; y++) {
        const half = y === hy ? 3 : y > 14 ? 3 : 2;
        for (let x = 12 - half; x <= 12 + half; x++) {
          const v = Math.sin((x - 12) * 1.8 + (y - hy) * 0.8 + tw * 2);
          put(x, y, v > 0.4 ? L[2] : v > -0.4 ? L[1] : L[0]);
        }
      }
    });
    group(() => {
      line(7, 11, 5, 13, "#ecd6b4"); line(8, 11, 6, 13, "#ecd6b4");
      line(17, 11, 19, 13, "#ecd6b4"); line(16, 11, 18, 13, "#ecd6b4");
    });
    group(() => {
      line(5, 13, 7 + tw, hy, "#4f93e6"); line(19, 13, 17 - tw, hy, "#4f93e6");
      rect(7 + tw, hy - 1, 3, 3, "#3465c4");
      rect(15 - tw, hy - 1, 3, 3, "#3465c4");
    });
    put(7 + tw, hy - 1, "#92c8ff"); put(15 - tw, hy - 1, "#92c8ff");
    if (lift > 0.3) {
      for (let i = 0; i < 3; i++) {
        const u = (t * 6 + i * 0.33) % 1;
        const x = [8, 15, 11][i], y = hy + 3 + u * u * (13 - hy);
        fx(x, y, L[2]); fx(x, y - 1, L[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return dyer_indigo_8bit;
},
function(){
const elephant_toothpaste_8bit = (() => {
  // 泡が噴き出す実験　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const rb = [
      ["#f4607a", "#ffb0b8"], ["#ffa030", "#ffd890"], ["#ffd83c", "#fff6a0"],
      ["#5cd068", "#b8f4a8"], ["#48acec", "#b0e4ff"], ["#b074e4", "#e4c0ff"]
    ];
    const puff = (x, y, r, k) => {
      const c = rb[((k % 6) + 6) % 6];
      ell(x, y, r, r * 0.9, c[0]);
      put(x - 1, y - 1, c[1]); put(x, y - 1, "#ffffff");
    };
    const flow = t * 6;
    const step = Math.floor(flow), frac = flow - step;
    group(() => {
      for (let i = 4; i >= 0; i--) {
        const h = i + frac;
        puff(12 + Math.sin(h * 1.9) * (0.4 + h * 0.2), 11 - h * 1.7, 2.6 + Math.min(h, 2) * 0.5 - Math.max(0, h - 3.5) * 0.6, i - step);
      }
    }, "#6a3a6e");
    group(() => { puff(6 - frac, 6 + frac * 2, 1.4, 1 - step); }, "#6a3a6e");
    group(() => { puff(18 + frac, 5 + frac * 2, 1.4, 4 - step); }, "#6a3a6e");
    group(() => {
      poly([[10, 11], [15, 11], [15, 14], [20, 22], [5, 22], [10, 14]], "#aedcf8");
    });
    for (let y = 15; y <= 20; y++) {
      const half = 2 + (y - 14) * 0.75;
      for (let x = Math.ceil(12 - half); x <= Math.floor(12 + half); x++) {
        put(x, y, rb[Math.floor((y + step * 2 + Math.floor(frac * 2)) / 2) % 6][(x + y) % 5 === 0 ? 1 : 0]);
      }
    }
    rect(9, 11, 7, 1, "#e4f6ff");
    put(10, 13, "#ffffff"); put(10, 14, "#ffffff"); put(9, 16, "#ffffff"); put(8, 18, "#ffffff");
    const d = 0.5 - 0.5 * Math.cos(ph);
    group(() => {
      rect(9, 11, 1, 2 + Math.round(d * 3), "#f4607a");
      rect(15, 11, 1, 2 + Math.round((1 - d) * 3), "#48acec");
    }, "#6a3a6e");
    [[4, 20, 1.6], [20, 20, 1.6], [6, 21, 1.6], [18, 21, 1.6]].forEach(([x, y, r], i) => {
      group(() => { puff(x, y - (Math.sin(ph * 2 + i) > 0.4 ? 1 : 0), r, i + 2); }, "#6a3a6e");
    });
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i / 4) % 1;
      const x = 12 + (i % 2 ? 1 : -1) * (5 + u * 5), y = 6 - Math.sin(u * Math.PI) * 3 + u * 8;
      fx(x, y, rb[i][0]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return elephant_toothpaste_8bit;
},
function(){
const powder_medicine_paper_8bit = (() => {
  // 薬包紙の粉薬　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    t = (t + 0.45) % 1;
    const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
    const open = ease(t / 0.25) * (1 - ease((t - 0.82) / 0.16));
    group(() => { poly([[12, 7], [22, 14], [18, 22], [7, 22], [3, 14]], "#e2e6f4"); });
    line(5, 14, 8, 17, "#9a9cc0"); line(19, 14, 16, 17, "#9a9cc0"); put(8, 20, "#9a9cc0"); put(16, 20, "#9a9cc0");
    const slump = Math.round(open * (0.5 - 0.5 * Math.cos(ph * 3)));
    group(() => {
      ell(12, 18, 5.6 + slump * 0.6, 2.4, "#fbe176");
      poly([[7, 18], [11, 12 + slump], [14, 12 + slump], [18, 18]], (x) => (x < 11 ? "#fff2a8" : x > 14 ? "#e8c450" : "#fbe176"));
    }, "#8a6418");
    for (const [x, y] of [[9, 18], [14, 19], [13, 15], [16, 18]]) put(x, y, "#e8c450");
    for (const [x, y] of [[11, 14], [10, 16], [12, 17]]) put(x, y, "#fffbd8");
    if (open > 0.8) {
      for (let i = 0; i < 4; i++) {
        const u = (t * 4 + i / 4) % 1;
        const s = i % 2 ? 1 : -1;
        fx(12 + s * (2 + u * (4 + i * 0.6)), 13 + u * u * 7, "#c89c30");
      }
    }
    const tip = 15 - open * 12;
    group(() => {
      if (tip > 7) poly([[12, 7], [22, 14], [12, tip + 4], [3, 14]], (x) => (x < 13 ? "#ffffff" : "#e2e6f4"));
      else poly([[12, 7], [7, 10], [12, tip], [17, 10]], (x) => (x < 13 ? "#ffffff" : "#c4c8e0"));
    });
    if (tip <= 7) line(9, 9, 15, 9, "#9a9cc0");
    const side = 1 - open;
    group(() => {
      poly([[3, 14], [7, 22], [6 + side * 8, 21 - side * 3], [3 + side * 9, 17 - side]], "#ffffff");
      poly([[22, 14], [18, 22], [19 - side * 8, 21 - side * 3], [22 - side * 9, 17 - side]], "#c4c8e0");
    });
    if (open > 0.9 && f % 16 < 8) spark(19, 7, "#ffcb3d");
    if (open > 0.9 && (f + 8) % 16 < 8) spark(4, 6, "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return powder_medicine_paper_8bit;
},
function(){
const fang_smile_8bit = (() => {
  // 八重歯の笑顔の口　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph * 2);
    const h = 7 + Math.round(o * 2);
    const top = 9 - Math.round(o);
    const k = x => Math.min(1, Math.abs(x - 12) / 8.6);
    const up = x => Math.round(top - k(x) * k(x) * 3);
    const lo = x => Math.round(top - 3 + (h + 3) * Math.sqrt(1 - k(x) * k(x) * 0.96));
    for (let x = 3; x <= 21; x++) {
      const bow = x >= 9 && x <= 15 && x !== 12 ? 1 : 0;
      for (let y = up(x) - 2 - bow; y <= lo(x) + 2; y++) {
        put(x, y, y < up(x) ? "#ffb2b8" : y > lo(x) + 1 ? "#b84860" : x > 17 ? "#c85470" : "#e4707e");
      }
    }
    for (let x = 4; x <= 20; x++) {
      for (let y = up(x); y <= lo(x); y++) put(x, y, y < up(x) + 4 ? "#3a0c20" : "#6e1830");
    }
    const inside = (x, y) => y <= lo(x) && y >= up(x);
    ell(12, top + h, 5, 1.8 + o * 0.5, (x, y, nx, ny) => (!inside(x, y) ? null : ny < -0.5 ? "#ffb2b8" : "#ec8b98"));
    line(12, top + h - 2, 12, top + h, "#c86478");
    for (let x = 5; x <= 19; x++) {
      const len = Math.abs(x - 12) > 6 ? 2 : 3;
      for (let y = up(x); y < up(x) + len; y++) {
        if (inside(x, y)) put(x, y, (x + 1) % 4 === 0 ? "#b6bcd6" : "#ffffff");
      }
    }
    const fy = up(15) + 3;
    rect(14, fy, 4, 2, "#3a0c20"); put(14, fy - 1, "#b6bcd6"); put(17, fy - 1, "#b6bcd6");
    rect(15, fy - 1, 2, 2, "#ffffff"); put(15, fy + 1, "#ffffff"); put(16, fy + 1, "#d8def0"); put(15, fy + 2, "#d8def0");
    for (let x = 8; x <= 16; x++) put(x, lo(x), x % 3 === 0 ? "#b6bcd6" : "#f2f4fc");
    fxLine(3, top + h + 2, 4, top + h + 1, "#ff8a9a"); fxLine(20, top + h + 1, 21, top + h + 2, "#ff8a9a");
    if (f % 24 < 12) {
      spark(17, fy + 1, "#ffd83c");
      if (f % 24 >= 3 && f % 24 <= 8) { fx(19, fy + 1, "#ffd83c"); fx(17, fy + 3, "#ffd83c"); }
    }
    if ((f + 12) % 24 < 8) spark(5, 5, "#ffd83c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return fang_smile_8bit;
},
function(){
const rubber_band_gun_8bit = (() => {
  // 輪ゴム鉄砲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          const xx = x + 0.01, yy = y + 0.01;
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const fire = t >= 0.35 && t < 0.75;
    const k = t >= 0.35 && t < 0.45 ? 1 : 0;
    group(() => {
      poly([[5 - k, 11], [10 - k, 11], [7 - k, 21], [3 - k, 20]], (x) => (x < 6 - k ? "#eac68a" : "#d2a46a"));
    });
    line(7 - k, 13, 5 - k, 19, "#8a5c3c");
    const pull = t >= 0.28 && t < 0.5 ? 1 : 0;
    group(() => { line(11 - k - pull, 14, 10 - k - pull, 17, "#a5602a"); line(12 - k - pull, 14, 11 - k - pull, 17, "#75401f"); });
    const bar = (y, x1) => group(() => {
      rect(3 - k, y, x1 - 2, 1, "#fae4b0");
      rect(3 - k, y + 1, x1 - 2, 1, "#d2a46a");
    });
    bar(10, 19);
    bar(13, 17);
    group(() => { rect(5 - k, 9, 2, 7, "#d4323a"); });
    group(() => { rect(14 - k, 9, 2, 7, "#3465c4"); });
    put(5 - k, 9, "#ff8a6a"); put(14 - k, 9, "#92c8ff");
    const ring = (cx, cy, rx, ry, c) => {
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * Math.PI * 2;
        put(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
      }
    };
    if (!fire) {
      const load = t >= 0.75 ? (t - 0.75) / 0.25 : 1;
      const dy = Math.round((1 - load) * -3);
      group(() => {
        line(4 - k, 7 + dy, 20 - k, 8 + dy, "#ffcb3d");
        line(20 - k, 8 + dy, 20 - k, 11 + dy, "#e2a526");
      });
      group(() => { rect(3 - k, 6 + dy, 2, 3, "#a5602a"); });
    } else {
      const u = (t - 0.35) / 0.4;
      group(() => { ring(18 + u, 8 - u * 2, 1.4 + u, 3.2 - u * 0.6, "#ffcb3d"); });
      for (let i = 0; i < 2; i++) fxLine(12 + u * 2, 4 + i * 3 - u, 14 + u * 2, 4 + i * 3 - u, "#4f93e6");
      if (u < 0.3) spark(20, 14, "#ffa030");
    }
    group(() => { ring(17, 19, 3.2, 1.8, "#d4323a"); });
    put(19, 18, "#3465c4"); put(20, 19, "#3465c4");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return rubber_band_gun_8bit;
}
]);
