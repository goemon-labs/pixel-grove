window.pixelBatch("3691-8bit",[
function(){
const continueclock_8bit = (() => {
  // コンティニュー待機枠 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#8a1626", r: "#da2e38", p: "#ff7672",
    k: "#161c38", e: "#263056",
    B: "#1a6cd6", b: "#44a8fc", c: "#a4e4ff",
    d: "#c28a14", y: "#fcd430", Y: "#fff492", w: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 10.5, cy = 10.5;

    // 赤い角丸ドット枠と暗い内画面
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        if (x >= 4 && x <= 17 && y >= 4 && y <= 17) {
          px(x, y, "k");
        } else {
          let ch = "r";
          if (y === 2 || x === 2) ch = "p";
          else if (y === 19 || x === 19) ch = "R";
          px(x, y, ch);
        }
      }
    }

    // 青いゲージが減って黄色い矢印が回り満ち戻る
    let fill = 1, spin = 0, glint = false;
    if (t <= 30) fill = 1 - t / 30;
    else if (t <= 44) {
      const u = (t - 30) / 14;
      fill = u; spin = u * Math.PI * 2; glint = u > 0.7;
    } else {
      glint = true;
    }

    for (let y = 4; y <= 17; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 4.7 || d > 6.3) continue;
        const a = (((Math.atan2(dy, dx) + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const f = a / (Math.PI * 2);
        const act = t <= 30 ? (f >= 1 - fill) : (f <= fill);
        px(x, y, act ? (d < 5.4 ? "c" : d > 5.9 ? "B" : "b") : "e");
      }
    }

    // 中央の黄色い丸矢印
    for (let a = 0.25; a <= Math.PI * 1.55; a += 0.2) {
      const ra = a + spin - Math.PI * 0.5;
      const ax = Math.round(cx + Math.cos(ra) * 2.5);
      const ay = Math.round(cy + Math.sin(ra) * 2.5);
      px(ax, ay, glint ? "w" : (a < 0.8 ? "Y" : "y"));
    }
    const ha = Math.PI * 1.58 + spin - Math.PI * 0.5;
    const tx = Math.round(cx + Math.cos(ha) * 2.6);
    const ty = Math.round(cy + Math.sin(ha) * 2.6);
    const dx = Math.round(-Math.sin(ha)), dy = Math.round(Math.cos(ha));
    px(tx, ty, glint ? "w" : "Y");
    px(tx + dx, ty + dy, "y");
    px(tx - Math.round(Math.cos(ha)), ty - Math.round(Math.sin(ha)), "d");

    if (glint) { px(10, 4, "w"); px(11, 4, "c"); }

    return canvas;
  };
})();
return continueclock_8bit;
},
function(){
const scorecounter_8bit = (() => {
  // スコアカウンター枠 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#222636", m: "#3c425a", l: "#66708e", k: "#161822",
    d: "#c28a14", y: "#fcd034", Y: "#fff494",
    e: "#123a2a", g: "#24b258", G: "#76f28a", h: "#e8ffec", w: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 黒い横長ドット枠
    for (let y = 7; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 7 || y === 14) && (x === 2 || x === 19)) continue;
        let ch = "m";
        if (y === 7 || x === 2) ch = "l";
        else if (y === 14 || x === 19) ch = "D";
        px(x, y, ch);
      }
    }

    // 6つの緑色発光セグメント（左から右へ波打って点滅）
    rect(8, 9, 18, 12, "k");
    const wave = (t / 28) * 7.5;
    for (let i = 0; i < 6; i++) {
      const sx = 8 + i * 2;
      const dist = t <= 28 ? Math.abs(i - wave) : 10;
      let cT = "g", cB = "e";
      if (dist < 0.7) { cT = "h"; cB = "G"; }
      else if (dist < 1.5 || (t > 28 && t <= 34)) { cT = "G"; cB = "g"; }
      px(sx, 9, dist < 0.7 ? "w" : cT);
      px(sx, 10, cT);
      px(sx, 11, cB);
      px(sx, 12, cB);
    }

    // 左の金の星がぴょんと弾む
    let bounce = 0;
    if (t >= 27 && t <= 37) bounce = Math.round(Math.sin((t - 27) / 10 * Math.PI) * 2);
    const sy = 10 - bounce;
    px(5, sy - 1, "Y");
    px(4, sy, "Y"); px(5, sy, bounce > 0 ? "w" : "y"); px(6, sy, "y");
    px(4, sy + 1, "y"); px(6, sy + 1, "d");
    if (bounce >= 2) px(5, sy - 2, "w");

    return canvas;
  };
})();
return scorecounter_8bit;
},
function(){
const highscoresash_8bit = (() => {
  // ハイスコア王冠リボン 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#ba7e16", g: "#f8c634", G: "#fff086", w: "#ffffff",
    R: "#921826", r: "#e0303a", p: "#ff7676",
    b: "#34a2f6", e: "#38cc6e"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function spark(cx, cy, sz) {
    px(cx, cy, "w");
    if (sz >= 2) { px(cx - 1, cy, "G"); px(cx + 1, cy, "G"); px(cx, cy - 1, "G"); px(cx, cy + 1, "G"); }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenX = 2 + Math.round((t / N) * 18);

    // 後ろの燕尾テール
    for (let y = 14; y <= 18; y++) {
      for (let x = 2; x <= 4; x++) if (!(y === 16 && x === 2)) px(x, y, y === 14 || y === 18 ? "R" : "d");
      for (let x = 17; x <= 19; x++) if (!(y === 16 && x === 19)) px(x, y, y === 14 || y === 18 ? "R" : "d");
    }

    // 赤い縁取りの横長金リボン
    for (let y = 13; y <= 17; y++) {
      for (let x = 4; x <= 17; x++) {
        let ch;
        if (y === 13) ch = "p";
        else if (y === 17) ch = "R";
        else if (Math.abs(x - sheenX) < 2) ch = "w";
        else ch = y === 14 ? "G" : y === 16 ? "d" : "g";
        px(x, y, ch);
      }
    }
    rect(7, 15, 14, 15, "d");
    rect(10, 14, 11, 16, "r");
    px(10, 14, "G");

    // ふわっと持ち上がる黄金の三つ山王冠
    const lift = Math.round(Math.sin((t / N) * Math.PI * 2) * 1.2);
    const cy = 9 - lift;
    const crown = [
      ".G...w...G.",
      ".g..GGG..g.",
      ".Gg.GgG.gG.",
      ".gGGgggGGg.",
      ".gbgrgrgeg.",
      ".ddddddddd."
    ];
    for (let j = 0; j < crown.length; j++) {
      for (let i = 0; i < crown[j].length; i++) {
        const ch = crown[j][i];
        if (ch === ".") continue;
        let col = ch;
        if (Math.abs((5 + i + j * 0.5) - sheenX) < 1.2 && ch !== "r" && ch !== "b" && ch !== "e") col = "w";
        px(5 + i, cy - 4 + j, col);
      }
    }

    // 左右から瞬いて消える白い星粒
    const s1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(t / 5.5) % 8];
    const s2 = [0, 0, 0, 1, 2, 1, 0, 0][Math.floor(t / 5.5) % 8];
    if (s1 > 0) { spark(3, 6 - lift, s1); spark(18, 8 - lift, s1); }
    if (s2 > 0) { spark(4, 10, s2); spark(17, 5 - lift, s2); }

    return canvas;
  };
})();
return highscoresash_8bit;
},
function(){
const questionblock_8bit = (() => {
  // はてなアイテム箱 12fps・40コマ
  const S = 20, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    O: "#a84812", o: "#ea761c", l: "#ffa838",
    d: "#c28614", g: "#f8ce34", G: "#fff28c",
    w: "#ffffff", k: "#763412"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    let dy = 0;
    if (t >= 6 && t <= 16) dy = -Math.round(Math.sin((t - 6) / 10 * Math.PI) * 3);
    else if (t > 16 && t <= 20) dy = Math.round(Math.sin((t - 16) / 4 * Math.PI));

    const x0 = 3, x1 = 16, y0 = 4 + dy, y1 = 17 + dy;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        const rim = y === y0 || y === y1 || x === x0 || x === x1;
        let ch = "o";
        if (rim) ch = (y === y1 || x === x1) ? "d" : (y === y0 || x === x0) ? "G" : "g";
        else if (y === y0 + 1 || x === x0 + 1) ch = "g";
        else if (y === y1 - 1 || x === x1 - 1) ch = "k";
        else {
          const lx = x - (x0 + 2), ly = y - (y0 + 2);
          if (lx === 0 || ly === 0) ch = "l";
          else if (lx === 9 || ly === 9) ch = "O";
          if (Math.abs((lx + ly) - (5 + (dy < -1 ? 2 : 0))) < 1.5) ch = "l";
          if (lx + ly === 3 && lx < 4 && ly < 4) ch = "G";
        }
        px(x, y, ch);
      }
    }

    // 四隅の小さな鋲
    for (const [rx, ry] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) {
      px(rx, ry, "w");
      px(rx, ry + 1, "k");
    }

    // 天面から弾ける3つの白い光の粒
    if (t >= 9 && t <= 22) {
      const u = (t - 9) / 13;
      const arc = Math.sin(u * Math.PI);
      const y1p = Math.round(3 - arc * 2);
      px(Math.round(6 - u), y1p, "w");
      px(10, Math.round(2 - arc * 1.2), u < 0.7 ? "w" : "G");
      px(Math.round(13 + u), y1p, "w");
    }

    return canvas;
  };
})();
return questionblock_8bit;
},
function(){
const retrocontroller_8bit = (() => {
  // レトロゲームパッド 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#929aae", g: "#ced4e2", w: "#f8faff",
    d: "#3c4256", m: "#5e6680",
    k: "#202230", K: "#42465c",
    R: "#a41826", r: "#ea303a", p: "#ff8682", f: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 横長角丸の白と灰色ボディ
    for (let y = 6; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 6 || y === 15) && (x <= 3 || x >= 18)) continue;
        if ((y === 7 || y === 14) && (x === 2 || x === 19)) continue;
        let ch = "g";
        if (y === 6 || x === 2) ch = "w";
        else if (y >= 14) ch = "s";
        px(x, y, ch);
      }
    }
    // 内側プレート
    rect(4, 8, 17, 13, "m");
    rect(4, 8, 17, 8, "d");
    rect(9, 10, 12, 10, "d");
    px(9, 12, "k"); px(11, 12, "k");

    // 左の十字キー（少し右へ傾く）
    const pressB = (t >= 4 && t <= 9) || (t >= 24 && t <= 29);
    const pressA = (t >= 13 && t <= 18) || (t >= 33 && t <= 38);
    const tiltR = t >= 10 && t <= 20;
    rect(4, 10, 8, 11, "k");
    rect(5, 9, 7, 12, "k");
    px(6, 9, "K"); px(5, 10, "K"); px(6, 10, "d");
    px(tiltR ? 8 : 7, 10, tiltR ? "d" : "K");

    // 右の赤い丸ボタン2つ（交互に押されて光る）
    function btn(bx, by, pr) {
      const oy = pr ? 1 : 0;
      px(bx, by + oy, pr ? "f" : "p");
      px(bx + 1, by + oy, pr ? "p" : "r");
      px(bx, by + 1 + oy, "r");
      px(bx + 1, by + 1 + oy, "R");
    }
    btn(13, 11, pressB);
    btn(16, 9, pressA);

    return canvas;
  };
})();
return retrocontroller_8bit;
},
function(){
const livescounter_8bit = (() => {
  // 残機アイコン列 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#1a6cb8", b: "#44b2f6", c: "#9ce4ff",
    R: "#a41826", r: "#ea343e", p: "#ff8682",
    w: "#ffffff", y: "#fcd43a", s: "#e8eef8"
  };

  const ship = [
    "..c..",
    ".BWB.",
    ".bBb.",
    "rbbbr",
    "r.B.r"
  ];

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawShip(x0, y0, blink, flame) {
    for (let r = 0; r < ship.length; r++) {
      for (let c = 0; c < 5; c++) {
        const ch = ship[r][c];
        if (ch === ".") continue;
        px(x0 + c, y0 + r, blink ? "w" : (ch === "W" ? "s" : ch));
      }
    }
    if (flame) px(x0 + 2, y0 + 5, "y");
    if (flame === 2) px(x0 + 2, y0 + 6, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const flame = t % 4 < 2 ? 2 : 1;
    const blink = (t >= 8 && t <= 11) || (t >= 18 && t <= 21);
    let hop = 0;
    if (t >= 7 && t <= 24) hop = Math.round(Math.sin((t - 7) / 17 * Math.PI) * 2);

    drawShip(2, 9, false, flame);
    drawShip(8, 9, false, flame);
    drawShip(15, 9 - hop, blink, flame);

    return canvas;
  };
})();
return livescounter_8bit;
},
function(){
const charaselect_8bit = (() => {
  // キャラ選択グリッド 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#162252", b: "#223886", l: "#4266c6", k: "#141830",
    r: "#e23842", rl: "#ff8686",
    u: "#3498f4", ul: "#8ad6ff",
    g: "#34c66a", gl: "#8af09a",
    p: "#a84ce0", pl: "#d698f8",
    w: "#ffffff", d: "#c28e14", y: "#fcd634", Y: "#fff69a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function silhouette(x0, y0, body, hi, v) {
    // 顔の詳細なしのシンプルなシルエット
    rect(x0 + 2, y0 + 1, x0 + 3, y0 + 2, body);
    px(x0 + 2, y0 + 1, hi);
    if (v === 1) { px(x0 + 1, y0 + 1, hi); px(x0 + 4, y0 + 1, hi); }
    else if (v === 2) px(x0 + 2, y0, hi);
    else if (v === 3) { px(x0 + 1, y0, hi); px(x0 + 4, y0, body); }
    rect(x0 + 1, y0 + 3, x0 + 4, y0 + 5, body);
    rect(x0 + 1, y0 + 3, x0 + 2, y0 + 4, hi);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 濃い青の角丸ドット枠
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        let ch = "b";
        if (y === 2 || x === 2) ch = "l";
        else if (y === 19 || x === 19) ch = "D";
        px(x, y, ch);
      }
    }

    const slots = [
      { x0: 4, y0: 4, c: "r", h: "rl", v: 0 },
      { x0: 12, y0: 4, c: "u", h: "ul", v: 1 },
      { x0: 12, y0: 12, c: "p", h: "pl", v: 3 },
      { x0: 4, y0: 12, c: "g", h: "gl", v: 2 }
    ];
    const active = Math.floor(t / 11) % 4;
    const pulse = t % 11 < 5 ? "Y" : "y";

    for (let i = 0; i < 4; i++) {
      const s = slots[i];
      rect(s.x0, s.y0, s.x0 + 5, s.y0 + 5, "k");
      silhouette(s.x0, s.y0, s.c, s.h, s.v);
    }

    // 太い黄色の選択カーソル枠（時計回りに一巡）
    const a = slots[active];
    rect(a.x0 - 1, a.y0 - 1, a.x0 + 6, a.y0 - 1, pulse);
    rect(a.x0 - 1, a.y0 + 6, a.x0 + 6, a.y0 + 6, "d");
    rect(a.x0 - 1, a.y0 - 1, a.x0 - 1, a.y0 + 6, pulse);
    rect(a.x0 + 6, a.y0 - 1, a.x0 + 6, a.y0 + 6, "d");
    px(a.x0 - 1, a.y0 - 1, "w");
    px(a.x0 + 6, a.y0 - 1, "w");
    px(a.x0 - 1, a.y0 + 6, "w");
    px(a.x0 + 6, a.y0 + 6, "w");

    return canvas;
  };
})();
return charaselect_8bit;
},
function(){
const menucursor_8bit = (() => {
  // コマンド選択矢印 12fps・36コマ
  const S = 20, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12101c", s: "#c2cee4", W: "#eef4ff", w: "#ffffff", y: "#fff6ae"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const bounce = Math.round(Math.sin((t / N) * Math.PI * 4) * 1.4 + Math.sin((t / N) * Math.PI * 2) * 0.6);
    const tipGlow = Math.cos((t / N) * Math.PI * 4) > 0.3;

    const xB = 3 + bounce;
    const cy = 9.5;
    const buf = new Uint8Array(S * S);

    for (let y = 3; y <= 16; y++) {
      const dy = Math.abs(y - cy);
      const len = Math.round((1 - dy / 6.8) * 12);
      if (len < 0) continue;
      for (let x = xB; x <= xB + len; x++) {
        if (x < xB + (dy < 2 ? 1 : 0)) continue;
        let code = 3;
        if (y < cy - 1) code = 4;
        else if (y > cy + 2) code = 2;
        if (x > xB + len - 2 && dy < 1.6) code = tipGlow ? 5 : 4;
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) buf[y * S + x] = code;
      }
    }

    // 黒い太枠アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (buf[y * S + x]) continue;
        if (buf[y * S + x - 1] || buf[y * S + x + 1] || buf[(y - 1) * S + x] || buf[(y + 1) * S + x]) {
          px(x, y, "k");
        }
      }
    }
    const map = [null, "k", "s", "W", "w", "y"];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = buf[y * S + x];
        if (c) px(x, y, map[c]);
      }
    }

    return canvas;
  };
})();
return menucursor_8bit;
},
function(){
const cheatcodebar_8bit = (() => {
  // 隠しコマンド入力列 12fps・44コマ
  const S = 24, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#282a3c", m: "#424660", l: "#6c7494",
    s: "#bac6de", w: "#ffffff",
    R: "#a41826", r: "#ea303a", p: "#ff8682",
    d: "#ce9416", y: "#fcd636", Y: "#fff69a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function arrow(cx, cy, dir, lit) {
    const m = lit === 2 ? "Y" : lit === 1 ? "y" : "w";
    const s = lit === 2 ? "y" : lit === 1 ? "d" : "s";
    if (dir === 0) {
      px(cx, cy - 1, m);
      px(cx - 1, cy, m); px(cx, cy, m); px(cx + 1, cy, s);
      px(cx, cy + 1, s);
    } else if (dir === 1) {
      px(cx, cy - 1, s);
      px(cx - 1, cy, m); px(cx, cy, m); px(cx + 1, cy, s);
      px(cx, cy + 1, m);
    } else if (dir === 2) {
      px(cx - 1, cy, m);
      px(cx, cy - 1, m); px(cx, cy, m); px(cx, cy + 1, s);
      px(cx + 1, cy, s);
    } else {
      px(cx - 1, cy, s);
      px(cx, cy - 1, m); px(cx, cy, m); px(cx, cy + 1, s);
      px(cx + 1, cy, m);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const allFlash = t >= 28 && t <= 35;

    // 濃い灰色の横長ドットプレート
    for (let y = 8; y <= 15; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((y === 8 || y === 15) && (x === 2 || x === 21)) continue;
        let ch = allFlash ? "d" : "m";
        if (y === 8 || x === 2) ch = allFlash ? "Y" : "l";
        else if (y === 15 || x === 21) ch = allFlash ? "d" : "D";
        px(x, y, ch);
      }
    }
    rect(3, 10, 20, 13, allFlash ? "y" : "D");

    // 左端から右端へ黄金の光が走る上下左右矢印と赤ボタン
    const stepPos = t < 28 ? (t / 28) * 6 : -10;
    const xs = [4, 8, 12, 16];
    for (let i = 0; i < 4; i++) {
      const dist = Math.abs(i - stepPos);
      const lit = allFlash ? 2 : (dist < 0.7 ? 2 : dist < 1.4 ? 1 : 0);
      arrow(xs[i], 11, i, lit);
    }
    const bLit = allFlash || Math.abs(4 - stepPos) < 0.9;
    px(19, 11, bLit ? "w" : "p"); px(20, 11, bLit ? "Y" : "r");
    px(19, 12, bLit ? "Y" : "r"); px(20, 12, bLit ? "y" : "R");

    return canvas;
  };
})();
return cheatcodebar_8bit;
},
function(){
const stagecourse_8bit = (() => {
  // ステージ選択コース図 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#a41826", r: "#e8303a", p: "#ff8682",
    B: "#1a52b6", b: "#3a92f6", c: "#92d6ff",
    d: "#c28e14", y: "#fcd430", Y: "#fff494",
    w: "#ffffff", s: "#ced8ec"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function trail(u) {
    return [4 + u * 13.5, 10.5 + Math.sin(u * Math.PI * 2) * 4.2];
  }

  function node(cx, cy, d, m, l, lit) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const dist = dx * dx + dy * dy;
        if (dist > 5) continue;
        let ch = dist > 3 ? (lit ? "w" : d) : dx + dy < 0 ? l : dx + dy > 1 ? d : m;
        px(cx + dx, cy + dy, ch);
      }
    }
    px(cx, cy, lit ? "w" : l);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 赤い点線の道
    for (let k = 0; k <= 10; k++) {
      const [dx, dy] = trail(k / 10);
      px(Math.round(dx), Math.round(dy), "r");
      px(Math.round(dx), Math.round(dy) - 1, "p");
    }

    // 3つの丸いステージ地点パネル（青・金・赤）
    const u = t <= 30 ? t / 30 : 1 - (t - 30) / 14;
    node(4, 11, "B", "b", "c", u < 0.08);
    node(11, 11, "d", "y", "Y", Math.abs(u - 0.5) < 0.08);
    node(17, 11, "R", "r", "p", u > 0.92);

    // 点線に沿ってぴょんぴょん進む白い光点
    const [tx, ty] = trail(u);
    const hop = Math.abs(Math.sin(u * Math.PI * 8)) * 1.4;
    const ix = Math.round(tx), iy = Math.round(ty - hop);
    px(ix, iy, "w");
    px(ix + 1, iy, "s");
    px(ix, iy - 1, "w");

    return canvas;
  };
})();
return stagecourse_8bit;
}
]);
