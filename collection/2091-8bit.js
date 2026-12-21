window.pixelBatch("2091-8bit",[
function(){
const recycle_8bit = (() => {
  // リサイクル　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#0c4a2a", m: "#127a38", g: "#22b248", l: "#54e460",
    h: "#a4fa7c", w: "#eaffcc"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wave(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function glow(k, p) {
    if (p < 0.45) return k;
    if (k === "m") return "g";
    if (k === "g") return "l";
    if (k === "l") return "h";
    if (k === "h") return "w";
    return k;
  }

  const arrowTop = [
    ".hlll...",
    "ddlllg..",
    "...gllg.",
    "....gllg",
    "..hhlllh",
    "...gllg.",
    "....glg.",
    ".....g.."
  ];

  const arrowBot = [
    "..g........",
    ".llgggggg..",
    "hllggggggmd",
    ".llmmmmmmdd",
    "..g........"
  ];

  const arrowLeft = [
    "....h...",
    "...hl...",
    "..hllg..",
    ".hllggg.",
    "gllgg...",
    "..gm....",
    ".gm.....",
    "dm......"
  ];

  function paint(rows, ox, oy, p) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] !== ".") dot(ox + i, oy + j, glow(r[i], p));
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p0 = wave(t, 8, 9);
    const p1 = wave(t, 24, 9);
    const p2 = wave(t, 40, 9);
    const d0 = p0 > 0.55 ? 1 : 0;
    const d1 = p1 > 0.55 ? 1 : 0;
    const d2 = p2 > 0.55 ? 1 : 0;

    // 左の辺（左下→頂点）
    paint(arrowLeft, 3, 5 - d2, p2);
    // 左下の折り返し
    dot(2, 14, "d"); dot(3, 14, "m"); dot(4, 14, "g");
    dot(2, 15, "d"); dot(3, 15, "m"); dot(4, 15, "m");
    dot(3, 16, "d"); dot(4, 16, "d"); dot(5, 16, "d");

    // 右上の辺（頂点→右下）
    paint(arrowTop, 9 + d0, 2 + d0, p0);
    // 右下の折り返し
    dot(16, 13, "m"); dot(17, 13, "g"); dot(18, 13, "g");
    dot(16, 14, "d"); dot(17, 14, "m"); dot(18, 14, "m");
    dot(15, 15, "d"); dot(16, 15, "d"); dot(17, 15, "d");

    // 下の辺（右下→左下）
    paint(arrowBot, 6 - d1, 14, p1);

    return canvas;
  };
})();
return recycle_8bit;
},
function(){
const infinity_8bit = (() => {
  // 無限大　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#2a206c", b: "#4434ae", v: "#6c56e8", l: "#9486ff",
    p: "#d4d0ff", w: "#ffffff"
  };

  const SAMPLES = 96;
  const pxArr = new Int8Array(SAMPLES);
  const pyArr = new Int8Array(SAMPLES);
  const overArr = new Uint8Array(SAMPLES);

  for (let i = 0; i < SAMPLES; i++) {
    const u = (i / SAMPLES) * Math.PI * 2;
    pxArr[i] = Math.round(10.5 + 7.2 * Math.sin(u));
    pyArr[i] = Math.round(10.5 + 4.3 * Math.sin(2 * u));
    overArr[i] = Math.cos(u) >= 0 ? 1 : 0;
  }

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function stamp(cx, cy, col, colHi) {
    dot(cx, cy - 1, colHi);
    dot(cx - 1, cy, colHi);
    dot(cx, cy, col);
    dot(cx + 1, cy, col);
    dot(cx, cy + 1, col);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const head = Math.floor(((t / N) * SAMPLES + 18) % SAMPLES);

    // 交差の下側
    for (let i = 0; i < SAMPLES; i++) {
      if (overArr[i]) continue;
      const dist = Math.hypot(pxArr[i] - 10.5, pyArr[i] - 10.5);
      stamp(pxArr[i], pyArr[i], dist < 2.5 ? "d" : "b", dist < 2.5 ? "b" : "v");
    }

    // 交差の上側
    for (let i = 0; i < SAMPLES; i++) {
      if (!overArr[i]) continue;
      stamp(pxArr[i], pyArr[i], "v", "l");
    }

    // 一周する白い光と尾
    for (let lag = 14; lag >= 0; lag--) {
      const i = (head - lag + SAMPLES) % SAMPLES;
      const col = lag <= 3 ? "w" : lag <= 8 ? "p" : "l";
      dot(pxArr[i], pyArr[i], col);
      if (lag <= 4) dot(pxArr[i], pyArr[i] - 1, col === "w" ? "p" : "l");
    }

    return canvas;
  };
})();
return infinity_8bit;
},
function(){
const percent_8bit = (() => {
  // パーセント　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#882416", j: "#cc4416", o: "#f5761c", t: "#ffa834",
    g: "#ffda6c", w: "#fff9ce"
  };

  const ring = [
    ".tggo.",
    "tg..oj",
    "to..oh",
    "oo..jh",
    "oj..jh",
    ".jjhh."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function drawRing(ox, oy, p) {
    for (let j = 0; j < ring.length; j++) {
      const r = ring[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        if (p > 0.35) {
          if (ch === "g") ch = "w";
          else if (ch === "t") ch = p > 0.7 ? "w" : "g";
          else if (ch === "o") ch = "t";
        }
        dot(ox + i, oy + j, ch);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenPos = -4 + (t / N) * 26;
    const pTop = pulse(t, 16, 10);
    const pBot = pulse(t, 34, 10);

    // 左下から右上へ伸びる太い斜線
    for (let s = 0; s <= 14; s++) {
      const x = 3 + s;
      const y = 17 - s;
      const lit = Math.abs(s - sheenPos);
      dot(x, y - 1, lit < 1.3 ? "w" : "g");
      dot(x, y, lit < 1.3 ? "w" : lit < 2.6 ? "g" : "o");
      dot(x + 1, y, lit < 1.8 ? "t" : "j");
      dot(x + 1, y + 1, "h");
    }

    // 二つの輪が順に脈打つ
    drawRing(3, 3 - (pTop > 0.55 ? 1 : 0), pTop);
    drawRing(13, 13 - (pBot > 0.55 ? 1 : 0), pBot);

    return canvas;
  };
})();
return percent_8bit;
},
function(){
const dislike_8bit = (() => {
  // 低評価　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#152f6e", b: "#1e5ec4", c: "#3494f2", d: "#78d2ff", w: "#d9f4ff",
    h: "#8a3c32", r: "#bd6043", o: "#e68e5c", p: "#ffbb86", y: "#ffe4be"
  };

  const cuff = [
    "ddda",
    "wcca",
    "ccba",
    "ccba",
    "bbba",
    "bbba",
    "bwaa",
    "aaaa"
  ];

  const fist = [
    ".yyyyyyyyyr.",
    "yppppppppoor",
    "ppoooooooorh",
    "ppoopppooohh",
    "ppooooohhhhh",
    "ppoopppooohh",
    "ppooooohhhhh",
    "ppoopooooorh",
    ".rroooorrhh."
  ];

  const thumb = [
    "pooh",
    "pooh",
    "yoor",
    "yorh",
    ".hh."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const lift = pulse(t, 2, 7, 9, 13);
    const thrust = pulse(t, 12, 19, 24, 38);
    const handDy = Math.round(-lift + 1.5 * thrust);
    const cuffDy = Math.round(-lift * 0.5 + 0.8 * thrust);
    const thumbDy = Math.round(-lift + 2.7 * thrust);

    paint(thumb, 8, 12 + thumbDy);
    paint(fist, 7, 4 + handDy);
    paint(cuff, 2, 4 + cuffDy);

    // 戻り時の小さな光沢
    if (t >= 26 && t <= 36) {
      const gx = 8 + Math.floor((t - 26) * 0.8);
      dot(gx, 4 + handDy, "w");
      dot(gx + 1, 4 + handDy, "y");
    }

    return canvas;
  };
})();
return dislike_8bit;
},
function(){
const terminal_8bit = (() => {
  // コマンド画面　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#0e0f1e", d: "#161b34", b: "#242c4e", s: "#3c4a76",
    z: "#143e94", x: "#226ce0", c: "#4caaff", n: "#a4e0ff",
    g: "#1cae4e", l: "#62f57e", w: "#ffffff", a: "#889ec6"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = Math.floor((t / N) * 24);

    // 角丸の黒紺ウィンドウ (x=2..19, y=3..18)
    for (let y = 3; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const corner = (x === 2 || x === 19) && (y === 3 || y === 18);
        if (corner) continue;
        if (y === 3) dot(x, y, "s");
        else if (y === 4 || y === 5) {
          const hit = Math.abs(x - sheen) <= 1;
          dot(x, y, hit ? "n" : y === 4 ? "c" : "x");
        } else if (y === 6) {
          dot(x, y, "z");
        } else if (y === 18) {
          dot(x, y, "b");
        } else if (y === 17) {
          dot(x, y, "s");
        } else if (x === 2 || x === 19) {
          dot(x, y, x === 2 ? "b" : "d");
        } else {
          dot(x, y, y < 8 ? "k" : "d");
        }
      }
    }

    // 点滅と1文字前進のタイミング
    let cursorOn = true;
    let step = 0;
    if (t >= 11 && t <= 15) cursorOn = false;
    else if (t >= 16 && t <= 27) step = 1;
    else if (t >= 28 && t <= 32) { cursorOn = false; step = 1; }

    // 緑の山形プロンプト `>`
    const gl = step === 1 && cursorOn ? "l" : "g";
    dot(4, 9, gl); dot(5, 9, "l");
    dot(5, 10, gl); dot(6, 10, "l");
    dot(6, 11, "l"); dot(7, 11, gl);
    dot(5, 12, "g"); dot(6, 12, gl);
    dot(4, 13, "g"); dot(5, 13, "g");

    // 白い下線カーソル `_`
    if (cursorOn) {
      const cx = 9 + step * 4;
      dot(cx, 13, "w"); dot(cx + 1, 13, "w"); dot(cx + 2, 13, "w");
      dot(cx, 14, "a"); dot(cx + 1, 14, "a"); dot(cx + 2, 14, "a");
    }

    return canvas;
  };
})();
return terminal_8bit;
},
function(){
const playlist_8bit = (() => {
  // 再生リスト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#121428", b: "#1856ba", c: "#3698f0", d: "#82d4ff", w: "#d6f6ff",
    h: "#0c482a", m: "#16863e", g: "#28c252", l: "#74f076", y: "#daffc0"
  };

  const tri = [
    "ll....",
    "llgg..",
    "lgggg.",
    "gggggg",
    "ggggm.",
    "gmmm..",
    "hh...."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function bar(x0, y0, w, act) {
    const sx = act > 0.45 ? 1 : 0;
    for (let x = 0; x < w; x++) {
      dot(x0 + x + sx, y0, act > 0.45 ? "w" : "d");
      dot(x0 + x + sx, y0 + 1, act > 0.45 ? "d" : "c");
      dot(x0 + x + sx, y0 + 2, act > 0.45 ? "c" : "b");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a0 = pulse(t, 6, 7);
    const a1 = pulse(t, 16, 7);
    const a2 = pulse(t, 26, 7);
    const pop = pulse(t, 36, 7) - 0.25 * pulse(t, 43, 3.5);
    const tdx = Math.round(pop * 1.4);

    // 長さの違う3本の青い横線
    bar(2, 4, 15, a0);
    bar(2, 9, 12, a1);
    bar(2, 14, 7, a2);

    // 手前右下に重なる緑の再生三角
    const ox = 12 + tdx, oy = 10;
    // 区切り用の小さな影縁
    for (let j = 0; j < tri.length; j++) {
      for (let i = 0; i < tri[j].length; i++) {
        if (tri[j][i] === ".") continue;
        dot(ox + i - 1, oy + j, "k");
      }
    }
    for (let j = 0; j < tri.length; j++) {
      for (let i = 0; i < tri[j].length; i++) {
        let ch = tri[j][i];
        if (ch === ".") continue;
        if (pop > 0.45) {
          if (ch === "g") ch = "l";
          else if (ch === "l") ch = "y";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    return canvas;
  };
})();
return playlist_8bit;
},
function(){
const bezier_8bit = (() => {
  // ベジェ曲線　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#586280", a: "#9caaca", c: "#cee0f6", w: "#ffffff",
    d: "#12307c", b: "#1c66d4", l: "#44aeff",
    h: "#8e2a12", o: "#fc8824", t: "#ffc456", y: "#fff6c4"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, k) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n)), Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n)), k);
    }
  }

  function sqNode(cx, cy) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const edge = Math.abs(dx) === 2 || Math.abs(dy) === 2;
        if (edge) {
          dot(cx + dx, cy + dy, dx === -2 || dy === -2 ? "w" : "a");
        } else {
          dot(cx + dx, cy + dy, dx < 0 && dy < 0 ? "l" : "b");
        }
      }
    }
  }

  function handle(cx, cy) {
    const rows = [
      ".tt.",
      "tyoo",
      "tooh",
      ".hh."
    ];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(cx - 2 + i, cy - 2 + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph);
    const ctrlX = Math.round(5 + 11 * sweep);
    const ctrlY = Math.round(4 + Math.sin(ph) * 0.7);
    const p0x = 4, p0y = 16;
    const p2x = 17, p2y = 16;

    // 細い補助線
    line(p0x, p0y, ctrlX, ctrlY, "a");
    line(ctrlX, ctrlY, p2x, p2y, "s");

    // 青い2次ベジェ曲線
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, iu = 1 - u;
      const bx = Math.round(iu * iu * p0x + 2 * iu * u * ctrlX + u * u * p2x);
      const by = Math.round(iu * iu * p0y + 2 * iu * u * ctrlY + u * u * p2y);
      dot(bx, by - 1, "l");
      dot(bx, by, "b");
      dot(bx, by + 1, "d");
    }

    sqNode(p0x, p0y);
    sqNode(p2x, p2y);
    handle(ctrlX, ctrlY);

    return canvas;
  };
})();
return bezier_8bit;
},
function(){
const opacity_8bit = (() => {
  // 不透明度　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const BORDER = [130, 146, 174];
  const TILE_A = [214, 222, 236];
  const TILE_B = [246, 248, 252];
  const DROP_SH = [18, 72, 174];
  const DROP_MD = [32, 134, 238];
  const DROP_HI = [98, 198, 255];
  const DROP_SP = [240, 252, 255];

  const drop = [
    "....h....",
    "...hsh...",
    "..hhmmd..",
    "..hmddd..",
    ".hsmmddd.",
    ".hsmmmdd.",
    ".hmmmmdd.",
    "..smmdd..",
    "...ddd..."
  ];

  function mix(bg, fg, a) {
    return [
      Math.round(bg[0] + (fg[0] - bg[0]) * a),
      Math.round(bg[1] + (fg[1] - bg[1]) * a),
      Math.round(bg[2] + (fg[2] - bg[2]) * a)
    ];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const op = Math.round((0.62 + 0.38 * Math.cos(ph)) * 8) / 8;

    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        const inBox = x >= 2 && x <= 19 && y >= 2 && y <= 19;
        const corner = (x === 2 || x === 19) && (y === 2 || y === 19);
        if (!inBox || corner) {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
          continue;
        }
        let rgb;
        const isEdge = x === 2 || x === 19 || y === 2 || y === 19;
        if (isEdge) {
          rgb = BORDER;
        } else {
          const tx = Math.floor((x - 3) / 4);
          const ty = Math.floor((y - 3) / 4);
          rgb = ((tx + ty) & 1) === 0 ? TILE_A : TILE_B;
        }

        const di = x - 6, dj = y - 6;
        if (dj >= 0 && dj < drop.length && di >= 0 && di < drop[0].length) {
          const ch = drop[dj][di];
          if (ch === "d") rgb = mix(rgb, DROP_SH, op);
          else if (ch === "m") rgb = mix(rgb, DROP_MD, op);
          else if (ch === "h") rgb = mix(rgb, DROP_HI, Math.min(1, op * 0.96 + 0.08));
          else if (ch === "s") rgb = mix(rgb, DROP_SP, Math.min(1, op * 0.72 + 0.28));
        }

        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opacity_8bit;
},
function(){
const boldtext_8bit = (() => {
  // 太字　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#141f46", b: "#1c306c", m: "#2a4a98", l: "#4272cc",
    c: "#6abaff", s: "#b0e8ff", w: "#eefcff"
  };

  const bNorm = [
    "lllllllllll...",
    "lmmmmmmmmmll..",
    "lmmm....mmmmd.",
    "lmmm....mmmmd.",
    "lmmm....mmmmd.",
    "lmmm....mmmmd.",
    "lmmmmmmmmmmbd.",
    "lmmmmmmmmmmmll",
    "lmmm.....mmmmd",
    "lmmm.....mmmmd",
    "lmmm.....mmmmd",
    "lmmm.....mmmmd",
    "lmmmmmmmmmmmmd",
    "bbbbbbbbbbbbbd"
  ];

  const bBold = [
    "llllllllllll...",
    "lmmmmmmmmmmll..",
    "lmmmm...mmmmmd.",
    "lmmmm...mmmmmd.",
    "lmmmm...mmmmmd.",
    "lmmmm...mmmmmd.",
    "lmmmmmmmmmmmbd.",
    "lmmmmmmmmmmmmll",
    "lmmmm....mmmmmd",
    "lmmmm....mmmmmd",
    "lmmmm....mmmmmd",
    "lmmmm....mmmmmd",
    "lmmmmmmmmmmmmmd",
    "bbbbbbbbbbbbbbd"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const bold = pulse(t, 20, 15);
    const rows = bold > 0.45 ? bBold : bNorm;
    const ox = bold > 0.45 ? 3 : 4;
    const oy = 3;
    const sheen = -4 + ((t + 4) % N) * 0.72;

    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(ox + i + 1, oy + j + 1, "d");
      }
    }

    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        let ch = rows[j][i];
        if (ch === ".") continue;
        if (bold > 0.55 && (ch === "l" || ch === "m")) ch = ch === "l" ? "c" : "l";
        const dSheen = Math.abs(i * 0.8 + j * 0.6 - sheen);
        if (dSheen < 1.3) ch = bold > 0.3 ? "w" : "s";
        else if (dSheen < 2.6 && ch !== "d") ch = "c";
        dot(ox + i, oy + j, ch);
      }
    }

    return canvas;
  };
})();
return boldtext_8bit;
},
function(){
const yensign_8bit = (() => {
  // 円記号　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#6e3812", j: "#a85c16", o: "#da901c", g: "#ffc434",
    y: "#ffea76", w: "#fffcde"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const s1 = pulse(t, 12, 10);
    const s2 = pulse(t, 24, 10);
    const dx1 = Math.round(-1.5 * s1);
    const dx2 = Math.round(1.5 * s2);
    const sheenY = 1 + ((t + 2) % N) * 0.45;

    // 立体シルエット構築
    const grid = [];
    for (let y = 0; y < S; y++) grid[y] = new Array(S).fill(0);

    // 上の二股 Y アーム
    for (let y = 3; y <= 9; y++) {
      const u = (y - 3) / 6;
      const lx = Math.round(5 + u * 4.5);
      const rx = Math.round(15 - u * 4.5);
      for (let x = lx; x <= lx + 2; x++) grid[y][x] = 1;
      for (let x = rx - 1; x <= rx + 1; x++) grid[y][x] = 1;
    }
    // 中央の縦棒
    for (let y = 9; y <= 17; y++) {
      for (let x = 9; x <= 12; x++) grid[y][x] = 1;
    }
    // 平行な二本の横棒（少しずれて戻る）
    for (let x = 5 + dx1; x <= 16 + dx1; x++) {
      grid[11][x] = 1;
      grid[12][x] = 1;
    }
    for (let x = 5 + dx2; x <= 16 + dx2; x++) {
      grid[14][x] = 1;
      grid[15][x] = 1;
    }

    // ブロンズの立体影
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (grid[y][x]) dot(x + 1, y + 1, "h");
      }
    }

    // 前面の金色＋上から通る反射
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!grid[y][x]) continue;
        const top = !grid[y - 1][x];
        const left = !grid[y][x - 1];
        const bot = !grid[y + 1][x];
        let col = top || left ? "y" : bot ? "j" : "g";
        const dSheen = Math.abs(y + (x - 10) * 0.2 - sheenY);
        if (dSheen < 1.1) col = "w";
        else if (dSheen < 2.2 && col !== "j") col = "y";
        else if ((y === 12 || y === 15) && x >= 9 && x <= 12) col = "o";
        dot(x, y, col);
      }
    }

    return canvas;
  };
})();
return yensign_8bit;
}
]);
