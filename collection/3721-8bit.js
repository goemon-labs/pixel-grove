window.pixelBatch("3721-8bit",[
function(){
const bugle_8bit = (() => {
  // 信号ラッパ 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#522a10", d: "#884c12", m: "#c27e1c", g: "#eeb62e", G: "#ffe062", Y: "#fffac6",
    r: "#8e1622", R: "#d62a34", p: "#ff726c"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const lift = Math.sin((t / 32) * Math.PI * 2);
    const tilt = lift > 0.35 ? -1 : 0;
    const tassel = Math.round(Math.sin((t / 32) * Math.PI * 2 + 0.8) * 1.1);

    // 真鍮の巻管と右向きの朝顔ベル
    // 左の吹き口から主パイプ
    px(2, 9, "G"); px(2, 10, "m");
    for (let x = 3; x <= 14; x++) {
      const yOff = x > 10 ? tilt : 0;
      px(x, 8 + yOff, x > 8 ? "Y" : "G");
      px(x, 9 + yOff, "g");
      px(x, 10 + yOff, "m");
    }
    // 朝顔ベル（右端で広がる）
    const bx = 15, by = 9 + tilt;
    for (let dx = 0; dx <= 4; dx++) {
      const h = dx + 1;
      for (let dy = -h; dy <= h; dy++) {
        let col = "g";
        if (dx === 4) col = dy < 0 ? "d" : "k";
        else if (dy === -h) col = "Y";
        else if (dy < 0) col = "G";
        else if (dy >= h - 1) col = "d";
        else if (dy > 0) col = "m";
        if (dx === 3 && dy === -2) col = "Y";
        const ry = by + dy;
        if (ry >= 1 && ry <= 20) px(bx + dx, ry, col);
      }
    }
    // 下側の丸い巻きループ
    for (let x = 5; x <= 12; x++) {
      px(x, 13, x < 8 ? "g" : "m");
      px(x, 14, "d");
    }
    px(4, 11, "g"); px(4, 12, "m");
    px(13, 11 + tilt, "m"); px(13, 12, "d");

    // 赤い飾り紐と揺れる房飾り
    for (let x = 6; x <= 11; x++) px(x, 11, x % 2 === 0 ? "R" : "p");
    px(7, 12, "R"); px(10, 12, "r");
    // 房（左・右）
    const lx = 7 + tassel, rx = 11 + tassel;
    px(lx, 15, "R"); px(lx, 16, "p"); px(lx - 1, 17, "R"); px(lx, 17, "r"); px(lx + 1, 17, "R");
    px(rx, 15, "R"); px(rx, 16, "R"); px(rx, 17, "r");

    // きらりと光るベル縁
    if (lift > 0.2 && (t % 8) < 4) {
      px(18, Math.max(1, by - 4), "Y");
      px(19, Math.max(1, by - 3), "Y");
    }
    return canvas;
  };
})();
return bugle_8bit;
},
function(){
const didgeridoo_8bit = (() => {
  // ディジュリドゥ 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#281612", d: "#442416", m: "#723e22", o: "#9e5c32", c: "#ce864e",
    w: "#f4f0e4", r: "#d63e2e", y: "#f6ca42", W: "#fffff2"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const pulse = (t / 32) * 18;
    const buzz = (t % 4 < 2) ? 0 : 1;

    // 隙間なく塗りつぶした太い斜め木筒（左下x3y18 -> 右上x18y3）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        // 対角軸 u = (x - 3) + (18 - y), v = (x - 3) - (18 - y)
        const u = ((x - 3) + (18 - y)) * 0.5;
        const v = ((x - 3) - (18 - y)) * 0.5;
        if (u < 0 || u > 15.5) continue;
        const halfW = u < 5 ? 1.85 : 1.35;
        const vx = v + (u < 2.2 && buzz ? 0.3 : 0);
        if (Math.abs(vx) > halfW) continue;

        let col = vx < -0.4 ? "o" : (vx > 0.6 ? "d" : "m");
        if (u < 1.1) col = vx > 0 ? "k" : "d";
        if (u > 14.6) col = Math.abs(vx) < 0.6 ? "c" : "d";
        // 点描模様バンド
        const band = Math.round(u);
        if ((band === 3 || band === 8 || band === 12) && Math.abs(vx) < 0.55) col = "y";
        else if ((band === 5 || band === 10) && Math.abs(vx) > 0.7) col = "r";
        else if ((band === 2 || band === 7 || band === 13) && vx < -0.5) col = "w";
        // 流れる淡い光
        if (Math.abs((15.5 - u) - pulse) < 0.75 && vx < 0) col = "W";
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return didgeridoo_8bit;
},
function(){
const bandoneon_8bit = (() => {
  // バンドネオン 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1c2a", d: "#30344a", l: "#525878",
    g: "#a47622", G: "#e8ba38", Y: "#ffe87e",
    r: "#7a1622", R: "#c22a36", o: "#f45856", p: "#ffa294",
    s: "#929cb6", w: "#e8ecf6", W: "#fffffc"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const stretch = Math.round(Math.sin((t / 32) * Math.PI * 2) * 1.3);
    const halfB = 3 + stretch; // 2..4 => 蛇腹幅 5..9
    const cx = 10;
    const bL = cx - halfB, bR = cx + halfB;

    // 中央の赤い蛇腹（伸び縮み）
    for (let x = bL; x <= bR; x++) {
      const ridge = ((x - bL) % 2) === 0;
      for (let y = 5; y <= 16; y++) {
        let col = ridge ? "R" : "r";
        if (y === 5) col = ridge ? "p" : "o";
        else if (y === 16) col = "r";
        else if (y < 8 && ridge) col = "o";
        px(x, y, col);
      }
    }

    // 左右の黒と金の縁取りの四角い木箱
    const pressBtn = Math.floor(t / 4) % 4;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? bL - 5 : bR + 1;
      for (let dy = 0; dy < 12; dy++) {
        const y = 5 + dy;
        for (let dx = 0; dx < 5; dx++) {
          const x = x0 + dx;
          const border = dy === 0 || dy === 11 || dx === 0 || dx === 4;
          let col = border ? (dy === 0 ? "Y" : dy === 11 ? "g" : "G") : (dy < 3 ? "l" : dy > 8 ? "k" : "d");
          px(x, y, col);
        }
      }
      // 側面の白い小さな丸ボタン（順に沈む）
      for (let bi = 0; bi < 4; bi++) {
        const bx = side < 0 ? x0 + 1 : x0 + 3;
        const by = 7 + bi * 2;
        const isDown = bi === pressBtn && ((side < 0 && t < 16) || (side > 0 && t >= 16));
        px(bx, by, isDown ? "s" : "W");
        px(side < 0 ? x0 + 2 : x0 + 2, by, "w");
      }
    }
    return canvas;
  };
})();
return bandoneon_8bit;
},
function(){
const concertina_8bit = (() => {
  // コンサティーナ 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#522a18", w: "#884a26", W: "#ba703a", Y: "#e8a860",
    g: "#d8b248", G: "#ffe88a",
    k: "#181824", s: "#30344a", l: "#565c7a", I: "#f2eee0"
  };

  const hex = [
    ".ggg.",
    "gYWYg",
    "WYIWw",
    "WYIww",
    "wYIWw",
    "wWWwd",
    "dwWwd",
    ".ddd."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const stretch = Math.round(Math.sin((t / 32) * Math.PI * 2) * 1.4);
    const halfB = 3 + stretch;
    const cx = 10;
    const bL = cx - halfB, bR = cx + halfB;

    // 黒い折り目の蛇腹
    for (let x = bL; x <= bR; x++) {
      const ridge = ((x - bL) % 2) === 0;
      for (let y = 7; y <= 14; y++) {
        let col = ridge ? "s" : "k";
        if (y === 7 && ridge) col = "l";
        px(x, y, col);
      }
    }

    // 両端の六角形木製パネル
    const lx = bL - 5;
    const rx = bR + 1;
    for (let j = 0; j < hex.length; j++) {
      for (let i = 0; i < hex[j].length; i++) {
        px(lx + i, 7 + j, hex[j][i]);
        px(rx + (4 - i), 7 + j, hex[j][i]);
      }
    }
    // 金の角飾り
    px(lx + 1, 8, "G"); px(rx + 3, 8, "G");
    px(lx + 1, 13, "g"); px(rx + 3, 13, "g");
    return canvas;
  };
})();
return concertina_8bit;
},
function(){
const timpani_8bit = (() => {
  // ティンパニ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#383c54", l: "#626886",
    d: "#682218", c: "#a43e22", C: "#e06c34", o: "#ffb270",
    g: "#d6b848", G: "#ffea90",
    I: "#f4f0e8", S: "#ced0de", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const hit = (t < 3 || (t >= 12 && t < 15)) ? 1 : 0;
    const gleam = Math.round(Math.sin((t / 24) * Math.PI * 2) * 2.5);
    const cx = 10;

    // 黒い支柱と足元ペダル
    for (let y = 13; y <= 18; y++) {
      px(5, y, "k"); px(6, y, "s");
      px(14, y, "s"); px(15, y, "k");
    }
    px(10, 16, "k"); px(10, 17, "s"); px(10, 18, "k");
    for (let x = 5; x <= 15; x++) px(x, 18, x === 6 || x === 14 ? "l" : "s");
    px(11, 19, "k"); px(12, 19, "l"); px(13, 19, "s"); px(14, 19, "k");

    // つやのある赤銅色の半球型釜
    for (let y = 7; y <= 15; y++) {
      const u = (y - 7) / 8;
      const hw = Math.round(7.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.92)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "c";
        if (x < cx - 1 && y < 13) col = "C";
        if (x === cx - 3 + gleam && y >= 9 && y <= 11) col = "o";
        if (x > cx + 2 || y >= 14) col = "d";
        px(x, y, col);
      }
    }
    // 金のリム金具
    for (let x = 3; x <= 17; x += 3) {
      px(x, 8, x < 10 ? "G" : "g");
      px(x, 9, "k");
    }
    // 上部の白い丸打面（叩くと少し凹んで波打つ）
    for (let y = 3; y <= 7; y++) {
      const u = (y - 5) / 2.2;
      const hw = Math.round(7.2 * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "I";
        if (y === 3 || y === 7) col = "S";
        else if (Math.abs(x - cx) === hw) col = "g";
        if (hit && Math.hypot(x - cx, y - 5) <= 2.2) col = "S";
        else if (!hit && (t % 12) < 6 && Math.round(Math.hypot(x - cx, y - 5)) === 3) col = "W";
        px(x, y + (hit && y === 5 ? 0 : 0), col);
      }
    }
    return canvas;
  };
})();
return timpani_8bit;
},
function(){
const marimba_8bit = (() => {
  // マリンバ 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222230", l: "#444a64",
    d: "#4c2416", w: "#864224", W: "#ba6636", Y: "#e8a260",
    s: "#76829e", S: "#bccae4", I: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const act = Math.floor((t / 32) * 8);

    // 黒い脚フレームと横桟
    for (let y = 7; y <= 17; y++) {
      px(2, y, "k"); px(19, y, "k");
    }
    for (let x = 2; x <= 19; x++) px(x, 14, "l");
    px(2, 18, "l"); px(19, 18, "l");

    // 曲線状に垂れる銀の共鳴管
    for (let i = 0; i < 8; i++) {
      const px0 = 3 + i * 2;
      const pipeLen = 9 - Math.floor(i * 0.85);
      for (let y = 9; y <= 9 + pipeLen; y++) {
        const shine = i === act || (y === 11 && i === (act + 1) % 8);
        px(px0, y, shine ? "I" : "S");
        px(px0 + 1, y, "s");
      }
    }

    // 2段に並ぶ濃い茶色の木製音板
    for (let i = 0; i < 8; i++) {
      const bx = 3 + i * 2;
      const isHit = i === act;
      const hy = isHit ? 1 : 0;
      // 奥の段
      px(bx, 4 + hy, isHit ? "Y" : "W");
      px(bx, 5 + hy, "w");
      px(bx + 1, 5, "d");
      // 手前の段
      px(bx, 6 + hy, isHit ? "Y" : "W");
      px(bx, 7 + hy, isHit ? "W" : "w");
      px(bx, 8, "d");
    }
    // 木枠
    for (let x = 2; x <= 19; x++) px(x, 7, "d");
    return canvas;
  };
})();
return marimba_8bit;
},
function(){
const tubularbells_8bit = (() => {
  // チューブラーベル 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#363a52", l: "#5e6686",
    d: "#885214", g: "#c68822", G: "#f2c238", Y: "#ffec84", W: "#fffff4"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const act = Math.floor((t / 32) * 6);

    // 黒い縦長金属枠（x=2..19 = 18px = 82%）
    for (let x = 2; x <= 19; x++) {
      px(x, 2, "l"); px(x, 3, "k");
    }
    for (let y = 2; y <= 19; y++) {
      px(2, y, "k"); px(3, y, "s");
      px(18, y, "s"); px(19, y, "k");
    }
    for (let x = 4; x <= 17; x++) px(x, 18, "k");
    px(2, 19, "s"); px(4, 19, "s");
    px(17, 19, "s"); px(19, 19, "s");

    // 間に細い暗い隙間を置いた金の金属パイプ群（左から右へ揺れて光る）
    for (let i = 0; i < 6; i++) {
      const len = 13 - i;
      const isHit = i === act;
      const bx = 5 + i * 2;
      px(bx, 4, "l");
      for (let y = 5; y < 5 + len; y++) {
        let col = isHit ? (y === 7 + (t % 3) ? "W" : "Y") : (y % 4 === 1 ? "Y" : "G");
        if (y === 5 + len - 1) col = "d";
        px(bx, y, col);
      }
      if (isHit && (t % 2 === 1)) {
        px(bx, 11, "W");
        if (bx + 1 < 18) px(bx + 1, 11, "g");
      }
    }
    return canvas;
  };
})();
return tubularbells_8bit;
},
function(){
const djembe_8bit = (() => {
  // ジャンベ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#522a18", w: "#884a26", W: "#ba703a", Y: "#e4a662",
    I: "#f4eee0", S: "#e8e4da", c: "#cec6b8", r: "#a4988a", K: "#fffff8"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const sway = (t >= 1 && t <= 3) ? -1 : (t >= 13 && t <= 15) ? 1 : 0;
    const hitC = t < 5;
    const hitR = t >= 12 && t < 17;
    const cx = 10 + sway;

    // 細くくびれた彫刻入りの茶色い杯型木胴
    for (let y = 6; y <= 19; y++) {
      let hw = 3;
      if (y <= 11) hw = Math.round(5.6 - ((y - 6) / 5) * 3.2);
      else if (y <= 14) hw = 2;
      else hw = Math.round(2 + ((y - 14) / 5) * 2.2);
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "w";
        if (x < cx) col = "W";
        if (x === cx - hw && y < 12) col = "Y";
        if (x > cx + 1 || y === 19) col = "d";
        // 白い編みひも
        if (y >= 7 && y <= 10 && ((x + y) % 2 === 0)) col = "S";
        if (y === 11) col = "c";
        px(x, y, col);
      }
    }
    // 上の丸い皮打面
    for (let y = 2; y <= 6; y++) {
      const u = (y - 4) / 2.2;
      const hw = Math.round(5.8 * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "I";
        if (y === 6 || Math.abs(x - cx) === hw) col = "c";
        if (hitC && Math.hypot(x - cx, y - 4) <= 1.6) col = "r";
        if (hitR && (y === 3 || y === 5) && x >= cx + 2) col = "r";
        if (!hitC && !hitR && y === 3 && x === cx - 2) col = "K";
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return djembe_8bit;
},
function(){
const bongo_8bit = (() => {
  // ボンゴ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#663018", w: "#a45628", W: "#d8863e", Y: "#f8c072",
    I: "#f6f0e0", S: "#d0c8b8", r: "#a4988a",
    s: "#7e8aa8", l: "#cedaf0", K: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function drum(cx, rx, cyTop, h, bounce, hit) {
    const oy = bounce;
    // 木胴
    for (let y = cyTop + 2 + oy; y < cyTop + h + oy; y++) {
      const k = (y - (cyTop + 2 + oy)) / Math.max(1, h - 2);
      const hw = Math.max(2, Math.round(rx - k * 1.1));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = x < cx ? "W" : (x > cx + 1 ? "d" : "w");
        if (y === cyTop + 2 + oy) col = x < cx ? "l" : "s";
        if (x === cx - hw && y > cyTop + 2 + oy) col = "Y";
        px(x, y, col);
      }
    }
    // 銀金具
    px(cx - rx + 1, cyTop + 3 + oy, "l");
    px(cx + rx - 1, cyTop + 3 + oy, "s");
    // 白い皮打面
    for (let y = cyTop + oy; y <= cyTop + 2 + oy; y++) {
      const u = (y - (cyTop + 1 + oy)) / 1.4;
      const hw = Math.round(rx * Math.sqrt(Math.max(0.2, 1 - u * u * 0.55)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "I";
        if (y === cyTop + 2 + oy) col = "s";
        else if (Math.abs(x - cx) === hw) col = "l";
        if (hit && Math.abs(x - cx) <= 1 && y === cyTop + 1 + oy) col = "r";
        else if (!hit && y === cyTop + oy && x === cx - 1) col = "K";
        px(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const hitL = t < 4 || (t >= 12 && t < 16);
    const hitR = (t >= 6 && t < 10) || (t >= 18 && t < 22);
    const bounceL = (t < 2 || (t >= 12 && t < 14)) ? 1 : 0;
    const bounceR = ((t >= 6 && t < 8) || (t >= 18 && t < 20)) ? 1 : 0;

    // 中央の連結木ブロック
    px(10, 10, "d"); px(11, 10, "w");
    px(10, 11, "d"); px(11, 11, "d");
    // 左の大きい太鼓と右の小さい太鼓
    drum(6, 4, 6, 9, bounceL, hitL);
    drum(15, 3, 7, 8, bounceR, hitR);
    return canvas;
  };
})();
return bongo_8bit;
},
function(){
const cajon_8bit = (() => {
  // カホン 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1416", d: "#482c1a", m: "#663a1c", w: "#9a6030", W: "#ce9252", Y: "#f0c27e", L: "#ffe4ae",
    h: "#a4a8b8", f: "#282630", G: "#fff4c4"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const thump = (t < 3 || (t >= 12 && t < 14)) ? 1 : 0;
    const vib = t < 5 ? (t % 2 === 0 ? 1 : 0) : 0;
    const light = Math.sin((t / 24) * Math.PI * 2) > 0.2;
    const oy = thump;

    // 上面（3/4斜め）
    for (let y = 2; y <= 5; y++) {
      const k = (y - 2) / 3;
      const xL = Math.round(7 - k * 2);
      const xR = Math.round(16 - k * 1);
      for (let x = xL; x <= xR; x++) px(x, y + oy, y === 2 ? "L" : "Y");
    }
    // 正面の打面板（薄い明るい木目）
    for (let y = 5; y <= 17; y++) {
      for (let x = 5; x <= 12; x++) {
        let col = (x === 5 || y === 5) ? "L" : ((x + y) % 5 === 0 ? "W" : "Y");
        if (vib && x >= 7 && x <= 10 && y >= 8 && y <= 12) col = "G";
        px(x, y + oy, col);
      }
    }
    // 四隅の小さなねじ
    px(6, 6 + oy, "h"); px(11, 6 + oy, "h");
    px(6, 16 + oy, "h"); px(11, 16 + oy, "h");

    // 右側面（濃い木目と丸い響孔）
    for (let y = 3; y <= 17; y++) {
      for (let x = 13; x <= 16; x++) {
        if (y === 3 && x < 15) continue;
        if (y === 17 && x > 14) continue;
        let col = (x === 16 || y >= 16) ? "m" : (x === 13 ? "W" : "w");
        px(x, y + oy, col);
      }
    }
    // 丸穴と差し込む光
    const hole = [[14, 9], [15, 9], [14, 10], [15, 10], [14, 11], [15, 11]];
    for (const [hx, hy] of hole) px(hx, hy + oy, "k");
    px(14, 9 + oy, light ? "d" : "k");
    px(14, 10 + oy, light ? "m" : "k");
    // ゴム脚
    px(6, 18 + (thump ? 0 : 0), "f");
    px(11, 18, "f");
    px(15, 17, "f");
    return canvas;
  };
})();
return cajon_8bit;
}
]);
