window.pixelBatch("2071-8bit",[
function(){
const mahjongtile_8bit = (() => {
  // 麻雀牌　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    v: "#0b4937", n: "#0d8559", u: "#37c27e",
    c: "#dfefff", w: "#fffdf2", f: "#fff3cf", i: "#ebc594", t: "#ca9669",
    q: "#153a55", x: "#148c8a", r: "#df252c", p: "#ff8278"
  };

  const tile = [
    "...uuuuuuuuuuuuuv..",
    "..cuuuuuuuuuuuunv..",
    ".cwwwwwwwwwwwwwtnv.",
    "cwffffffffffffcitnv",
    "cfwwwwwwwwwwwwfitnv",
    "cfwwwqqqqqqwwwfitnv",
    "cfwwqxfrrfxqwwfitnv",
    "cfwqxfrqqrfxqwfittv",
    "cfwqfrqnnqrqwfittv.",
    "cfwqfrqprqrqwfittv.",
    "cfwqfrqnnqrqwfittv.",
    "cfwqxfrqqrfxqwfittv",
    "cfwwqxfrrfxqwwfittv",
    "cfwwwqqqqqqwwwfittv",
    "cfffffffffffffittt.",
    ".iiiiiiiiiiiiittt..",
    "..iiiiiiiiiiittt..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const tilt = pulse(t, 7, 23, 29, 46);
    const sy = 1 - 0.14 * tilt;
    const h = tile.length;
    const outH = Math.round(h * sy);
    const botY = 19;

    for (let j = 0; j < outH; j++) {
      const src = Math.min(h - 1, Math.round((j * (h - 1)) / Math.max(1, outH - 1)));
      const r = tile[src];
      const y = botY - outH + j;
      for (let i = 0; i < r.length; i++) dot(1 + i, y, r[i]);
    }

    // 彫りの縁を光が回る
    if (t >= 11 && t <= 46) {
      const a = ((t - 11) * Math.PI) / 18;
      const sx = 9 - Math.round(4 * Math.sin(a));
      const sy2 = botY - Math.round((8 - 4 * Math.cos(a)) * sy);
      dot(sx, sy2, "w");
      if (t % 6 === 0) {
        dot(sx - 1, sy2, "c");
        dot(sx + 1, sy2, "c");
        dot(sx, sy2 - 1, "c");
      }
    }

    return canvas;
  };
})();
return mahjongtile_8bit;
},
function(){
const chessboard_8bit = (() => {
  // チェス盤　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#562833", j: "#70352c", s: "#9e533c", t: "#bd7251",
    o: "#dba166", i: "#ffcf86", f: "#ffeda8", w: "#fff2c8"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = -8 + (t / N) * 38;

    // 盤の台形パース（上端 y=4 幅14px、下端 y=14 幅18px）
    for (let y = 4; y <= 14; y++) {
      const u = (y - 4) / 10;
      const half = 6.5 + u * 2.5;
      const xL = Math.round(10.5 - half);
      const xR = Math.round(10.5 + half);
      for (let x = xL; x <= xR; x++) {
        const edge = y === 4 || y === 14 || x === xL || x === xR;
        if (edge) {
          dot(x, y, y === 4 ? "t" : x === xL ? "i" : "s");
          continue;
        }
        const gx = Math.floor(((x - xL - 1) / Math.max(1, xR - xL - 1)) * 8);
        const gy = Math.floor(((y - 5) / 9) * 8);
        const dark = (gx + gy) % 2 === 1;
        let col = dark ? "j" : "i";
        const d = sheen - (x + (y - 4) * 0.7);
        if (d >= 0 && d <= 3) {
          col = dark ? (d < 1.5 ? "t" : "s") : (d < 1.5 ? "w" : "f");
        }
        dot(x, y, col);
      }
    }

    // 手前の厚い木の縁
    for (let x = 2; x <= 19; x++) {
      dot(x, 15, x === 2 ? "i" : x === 19 ? "s" : "o");
      dot(x, 16, "j");
      dot(x, 17, x <= 4 || x >= 17 ? "h" : "s");
    }
    // 角の低い脚
    for (const x of [3, 4, 17, 18]) dot(x, 18, "h");

    return canvas;
  };
})();
return chessboard_8bit;
},
function(){
const puzzlecube_8bit = (() => {
  // 立体パズル　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1d182d", r: "#f13239", b: "#2865dc", y: "#ffce1b",
    g: "#0db55c", o: "#ff6514", w: "#f4f7ff", s: "#aebfd8"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  // 1pxの黒線と2×2〜3×2のくっきりステッカーで組んだ3/4立方体
  function drawFace(t, l, r, shift) {
    // 基準: 左端 x=2, 中央稜線 x=10, 右端 x=18 (幅17px, y=2..19)
    // 1. まず六角の濃い黒ベースを塗りつぶして隙間ゼロを保証
    for (let x = 2; x <= 18; x++) {
      const dx = Math.abs(x - 10); // 0..8
      const yTop = 2 + Math.floor(dx * 0.5);
      const yBot = 19 - Math.floor(dx * 0.5);
      for (let y = yTop; y <= yBot; y++) dot(x, y, "k");
    }

    // 2. 上面の9タイル（3×3の整ったひし形格子）
    // 上面中心 (10, 6)、各タイルの中心を2px×1pxの綺麗な平行四辺形で描画
    const topPos = [
      [10, 3], [12, 4], [14, 5],
      [8, 4], [10, 5], [12, 6],
      [6, 5], [8, 6], [10, 7]
    ];
    for (let i = 0; i < 9; i++) {
      const [tx, ty] = topPos[i];
      const c = t[i];
      dot(tx + shift, ty, c);
      dot(tx + 1 + shift, ty, c);
    }

    // 3. 左側面の9タイル（各2×2pxのくっきり正方形、y方向は右下がり）
    const lxCols = [3, 5, 7];
    for (let row = 0; row < 3; row++) {
      const sdx = row === 0 ? shift : 0;
      for (let col = 0; col < 3; col++) {
        const sx = lxCols[col] + sdx;
        const sy = 8 + col + row * 3;
        const c = l[row * 3 + col];
        dot(sx, sy, c);
        if (col < 2) dot(sx + 1, sy, c);
        dot(sx, sy + 1, c);
        if (col < 2) dot(sx + 1, sy + 1, c);
        // 内側の区切り線をくっきり黒に
        if (col === 0 || col === 1) {
          dot(sx + 1, sy, "k");
          dot(sx + 1, sy + 1, "k");
        }
      }
    }
    // 左側面の縦3列をクリーンに描き直し（x=3,4 / x=6,7 -> いや x=3,4 / x=6,7 / x=9は稜線）
    // -> 左右とも2px幅タイルが綺麗に並ぶように9px半幅で再上書き
    for (let y = 6; y <= 19; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = Math.abs(x - 10);
        if (y >= 6 + (4 - Math.floor(dx * 0.5)) && y <= 19 - Math.floor(dx * 0.5)) {
          dot(x, y, "k");
        }
      }
    }

    // 左面 (x=3..4, x=6..7, x=9 -> いいえ左から右へ 3..4, 6..7, 9は1px狭いので左端から幅19px? 中心x=10)
    const lX = [[3, 2], [6, 2], [9, 1]];
    const rX = [[11, 1], [13, 2], [16, 2]];
    for (let row = 0; row < 3; row++) {
      const sdx = row === 0 ? shift : 0;
      for (let col = 0; col < 3; col++) {
        const [lx, lw] = lX[col];
        const ly = 7 + col + row * 3;
        const lc = l[row * 3 + col];
        for (let i = 0; i < lw; i++) {
          dot(lx + i + sdx, ly, lc);
          dot(lx + i + sdx, ly + 1, lc);
        }
        const [rx, rw] = rX[col];
        const ry = 9 - col + row * 3;
        let rc = r[row * 3 + col];
        if (rc === "w") rc = "s";
        for (let i = 0; i < rw; i++) {
          dot(rx + i + sdx, ry, rc);
          dot(rx + i + sdx, ry + 1, rc);
        }
      }
    }
  }

  // 配色パターン（回転で上段が90°切り替わる）
  const topA = ["y", "r", "w", "b", "y", "g", "o", "w", "b"];
  const leftA = ["r", "b", "y", "g", "r", "w", "b", "o", "r"];
  const rightA = ["g", "o", "b", "o", "y", "g", "y", "w", "b"];

  const topB = ["o", "b", "y", "w", "y", "r", "b", "g", "w"];
  const leftB = ["g", "o", "b", "g", "r", "w", "b", "o", "r"];
  const rightB = ["y", "w", "r", "o", "y", "g", "y", "w", "b"];

  const topC = ["b", "g", "o", "r", "y", "w", "y", "r", "b"];
  const leftC = ["w", "g", "o", "g", "r", "w", "b", "o", "r"];
  const rightC = ["b", "r", "y", "o", "y", "g", "y", "w", "b"];

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const m = pulse(t, 6, 30, 42, 66);

    if (m < 0.25) drawFace(topA, leftA, rightA, 0);
    else if (m < 0.65) drawFace(topB, leftB, rightB, 0);
    else drawFace(topC, leftC, rightC, 0);

    return canvas;
  };
})();
return puzzlecube_8bit;
},
function(){
const bamboocopter_8bit = (() => {
  // 竹とんぼ　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#703d21", j: "#a25725", o: "#c7762b", t: "#eda446",
    g: "#fabb4c", i: "#ffdc7c", y: "#ffed9e"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 27;
    const lift = Math.round(2.6 * (0.5 - 0.5 * Math.cos(a)));
    const spin = a * 3 + 0.35 * Math.sin(a);
    const c = Math.cos(spin);
    const s = Math.sin(spin);

    // 細い軸
    const cy = 6 - lift;
    for (let y = cy + 1; y <= cy + 13; y++) {
      dot(10, y, y % 5 === 0 ? "j" : "i");
      dot(11, y, "o");
    }
    dot(10, cy + 13, "h");

    // 水平に回転する一枚の竹の羽根（ひねりの明暗付き）
    for (let r = -8.5; r <= 8.5; r += 0.5) {
      const x = Math.round(10.5 + r * c);
      const y = Math.round(cy + r * s * 0.25);
      if (Math.abs(r) < 1.2) continue;
      let col;
      if (r < 0) col = s > 0 ? "i" : "y";
      else col = s > 0 ? "t" : "g";
      dot(x, y, col);
      dot(x, y + 1, r < 0 ? "o" : "j");
    }

    // 中央の留め部
    dot(10, cy, "y");
    dot(11, cy, "t");
    dot(10, cy + 1, "o");
    dot(11, cy + 1, "h");

    return canvas;
  };
})();
return bamboocopter_8bit;
},
function(){
const papercrane_8bit = (() => {
  // 折り鶴　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    m: "#8e1736", e: "#c82743", r: "#f4404a", p: "#ff8580", i: "#ffd7cb"
  };

  const body = [
    "..............pp..",
    "p............peep.",
    "pp..........ppr.pp",
    ".mp........perr...",
    "..mp......perr....",
    "...mprr..perr.....",
    "....mrrppperr.....",
    ".....mrrrrer......",
    "......mrrree......",
    ".......meeem......"
  ];

  const farWingUp = [
    "....p",
    "...pr",
    "..prr",
    ".prre",
    "pree."
  ];

  const farWingDown = [
    "..prr",
    ".pree",
    "pee.."
  ];

  const nearWingUp = [
    "....p.",
    "...prr",
    "..prri",
    ".prrim",
    "prrim."
  ];

  const nearWingMid = [
    "ppprr..",
    ".prrim.",
    "..prim."
  ];

  const nearWingDown = [
    ".ppprim",
    "prriem.",
    "prmm...",
    "pm....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 30;
    const flap = Math.sin(a);
    const dy = Math.round(Math.sin(a - 0.6) * 0.9);

    // 奥の翼
    if (flap >= -0.2) paint(farWingUp, 8, 4 + dy);
    else paint(farWingDown, 8, 7 + dy);

    paint(body, 2, 7 + dy);

    // 手前の翼（裏の薄い色がのぞく）
    if (flap > 0.35) paint(nearWingUp, 7, 5 + dy);
    else if (flap < -0.35) paint(nearWingDown, 5, 11 + dy);
    else paint(nearWingMid, 6, 9 + dy);

    return canvas;
  };
})();
return papercrane_8bit;
},
function(){
const nestingdoll_8bit = (() => {
  // マトリョーシカ　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#2e1328", m: "#84142c", e: "#b71930", r: "#f13639", p: "#ff857c",
    h: "#69212b", j: "#993b22", g: "#ffbd32", y: "#fff38b",
    i: "#ffcd97", f: "#ffefc5", v: "#144832", u: "#45b547"
  };

  const topHalf = [
    "...rrrr...",
    "..rppprr..",
    ".rphhjhr..",
    ".rhikihre.",
    ".rpipipre.",
    ".rrimirre.",
    "..rmmmme..",
    ".rrgygrre.",
    ".rgyyygre.",
    "rrrrrrrrre"
  ];

  const bottomHalf = [
    ".jjggggjj.",
    "rreggyyere",
    "rrugyyyure",
    "rrruggrrre",
    ".ererrere.",
    "..mmmmmm.."
  ];

  const miniHead = [
    "..uuuu..",
    ".ujjjju.",
    ".uikiku.",
    ".uiiiiu.",
    "..uvvu.."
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
    const open = pulse(t, 12, 30, 39, 58);
    const lift = Math.round(open * 3.8);

    // 開くと中の小さな人形の頭が見える
    if (lift > 0) paint(miniHead, 7, 11);
    paint(bottomHalf, 6, 14);
    paint(topHalf, 6, 5 - lift);

    return canvas;
  };
})();
return nestingdoll_8bit;
},
function(){
const ringtoss_8bit = (() => {
  // 輪投げ　12fps・66コマ
  const S = 22;
  const N = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#6f2e28", j: "#ac5529", o: "#cc722c", t: "#f5a047", i: "#ffd587",
    m: "#881636", r: "#f52d46", p: "#ff9992", w: "#fffcf5"
  };

  const stand = [
    "...iiiiiiiii...",
    ".iitttttttttii.",
    "itttooottooottt",
    "httttoojooottth",
    ".hhttttttttthh.",
    "..hhhhhhhhhhh.."
  ];

  const ringBack = [
    "..pprrrrrm..",
    ".rpp....rrm.",
    "rr........rm"
  ];

  const ringFront = [
    "rr........rm",
    ".rwpp...rrm.",
    "..mmmmmmmm.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy, tilt) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ty = Math.round((i - 5.5) * tilt);
        dot(ox + i, oy + j + ty, r[i]);
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const drop = pulse(t, 5, 29, 44, 61);
    const bounce = 1.6 * pulse(t, 29, 32, 33, 37);
    const ry = Math.round(4 + 7.5 * drop * drop - bounce);
    const spin = (t * Math.PI) / 11;
    const s = 1 - 0.85 * drop;
    const rx = 5 + Math.round(Math.cos(spin) * 1.1 * s);
    const tilt = Math.sin(spin) * 0.22 * s;

    paint(stand, 3, 14, 0);
    // 輪の奥側
    paint(ringBack, rx, ry, tilt);
    // 中央の棒
    for (let y = 5; y <= 14; y++) {
      dot(10, y, y === 5 ? "i" : "t");
      dot(11, y, y === 14 ? "j" : "o");
    }
    dot(10, 4, "i");
    // 輪の手前側
    paint(ringFront, rx, ry + 2, tilt);

    return canvas;
  };
})();
return ringtoss_8bit;
},
function(){
const tuba_8bit = (() => {
  // チューバ　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#823410", j: "#aa4b0f", o: "#d17308", g: "#ffbc15",
    i: "#ffdb64", y: "#fff37a", w: "#fffcf5"
  };

  const horn = [
    "...........yyyyygg",
    "..........ggoohjog",
    "...jj....ggojhhhhh",
    "..jiig..hggwwgggh.",
    "..hooyyyhhhgigoh..",
    ".ggohhoyh.giggoh..",
    "gyggyyyyh.gigoh...",
    "gyggoyyoh.gigoh...",
    "gygghhhhh.gigoh...",
    "gyggoyoh..gigoh...",
    "gyggoohg..gggoh...",
    "gyggo..g..gggoh...",
    "gyggghhgggggoh....",
    ".ghgggyygggoh.....",
    "..hhggyyggoh......",
    "...hhhggohh.......",
    ".....hhhh........."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < horn.length; j++) {
      const r = horn[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }

    for (let i = 0; i < 3; i++) {
      const k = (t + N - i * 13) % N;
      const press = Math.round(1.5 * pulse(k, 5, 9, 14, 18));
      const vx = 7 + i * 2;
      const vy = 8 + press;
      dot(vx, vy, "y");
      dot(vx, vy + 1, "g");
      dot(vx, vy + 2, "o");
    }

    if (t > 24 && t < 45) {
      const a = ((t - 24) * Math.PI) / 20;
      const gx = 8 - Math.round(4 * Math.cos(a));
      const gy = 15 + Math.round(1.6 * Math.sin(a));
      dot(gx, gy, "w");
      if (t % 5 === 0) {
        dot(gx + 1, gy, "y");
        dot(gx, gy - 1, "y");
      }
    }

    return canvas;
  };
})();
return tuba_8bit;
},
function(){
const cello_8bit = (() => {
  // チェロ　12fps・60コマ
  const S = 24;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#271821", d: "#392335", s: "#876576", a: "#afc3e2",
    h: "#672027", j: "#91311e", o: "#c24c1d", t: "#ec7927",
    i: "#ffc469", w: "#ccaa83"
  };

  const body = [
    "....o....",
    "...ooo...",
    "...tdt...",
    "...sds...",
    "...sds...",
    "...sds...",
    "...sds...",
    "..hdddj..",
    ".jiiddoj.",
    "jittddtoj",
    "jotkddktj",
    ".jokddkj.",
    "jottddtoj",
    "jottttttj",
    "jotkddktj",
    "jotkddktj",
    ".hjttttj.",
    "..hhddh..",
    "...sas...",
    "...sas...",
    "...ddd..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 1 + j, r[i]);
    }
    // 左右の小さな糸巻き
    dot(9, 4, "d"); dot(13, 4, "d");
    dot(9, 6, "d"); dot(13, 6, "d");

    // 4本の弦が順に振動
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const k = (t + N - sIdx * 15) % N;
      const vib = k < 10 ? Math.round(Math.sin(k * 2.5)) : 0;
      const sx = 10 + sIdx;
      for (let y = 5; y <= 16; y++) {
        const shift = y >= 9 && y <= 13 ? vib : 0;
        const col = sIdx === 0 || sIdx === 3 ? "s" : sIdx === 1 ? "i" : "w";
        dot(sx + (sIdx === 1 || sIdx === 2 ? shift : 0), y, col);
      }
      // 胴の照りが揺れる
      if (k >= 1 && k < 8) {
        const gx = sIdx % 2 ? 14 : 8;
        dot(gx, 10 + Math.floor(k * 0.7), "i");
      }
    }

    return canvas;
  };
})();
return cello_8bit;
},
function(){
const melodica_8bit = (() => {
  // 鍵盤ハーモニカ　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#29253d", b: "#535277", s: "#8086a2", a: "#afc3e2",
    c: "#dfefff", w: "#fffcf5", q: "#15528c", z: "#1286c2", x: "#4ad7f4"
  };

  const body = [
    "....xxxxxxxxxxxxx.",
    "...xcccccccccccccx",
    "...xzwwwwwwwwwwwzx",
    "ssszwwwwwwwwwwwwwz",
    "wcczwwwwwwwwwwwwwz",
    "caazwwwwwwwwwwwwwz",
    "bbbqwwwwwwwwwwwwwq",
    "...qxxxxxxxxxxxxzq",
    "...qzzzzzzzzzzzzzq",
    "....qqqqqqqqqqqqq."
  ];

  const blackCols = [0, 1, 3, 4, 6];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    const step = [0, 2, 4, 3, 5, 6][Math.floor(t / 9)];
    const hit = pulse(t % 9, 0, 2, 5, 8);
    const press = hit > 0.45 ? 1 : 0;

    // 明るい白鍵の列と灰色の区切り線
    for (let i = 0; i < 6; i++) {
      const kx = 6 + i * 2;
      const dy = i === step ? press : 0;
      for (let r = 0; r < 4; r++) {
        dot(kx, 8 + r + dy, r === 3 ? "a" : "w");
        dot(kx + 1, 8 + r, r === 3 ? "b" : "c");
      }
      if (dy > 0) dot(kx, 8, "a");
    }
    for (let r = 0; r < 4; r++) dot(18, 8 + r, r === 3 ? "a" : "w");

    // 黒鍵
    for (const bi of blackCols) {
      const kx = 7 + bi * 2;
      if (kx > 17) continue;
      const dy = bi === 4 && step === 6 ? press : 0;
      dot(kx, 8 + dy, "d");
      dot(kx, 9 + dy, "d");
      if (dy > 0) dot(kx, 8, "s");
    }

    return canvas;
  };
})();
return melodica_8bit;
}
]);
