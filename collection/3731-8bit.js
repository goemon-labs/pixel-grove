window.pixelBatch("3731-8bit",[
function(){
const steelpan_8bit = (() => {
  // スチールパン 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#202230", d: "#444a66", s: "#4c5672", m: "#808caa", l: "#b6c4e0", c: "#e0ecfc", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const act = Math.floor((t / 32) * 6);
    const rimAng = (t / 32) * Math.PI * 2;
    const cx = 10, cy = 8;

    // 三脚
    for (let i = 0; i <= 7; i++) {
      px(6 - Math.floor(i * 0.4), 12 + i, "k");
      px(14 + Math.floor(i * 0.4), 12 + i, "k");
    }
    for (let y = 13; y <= 18; y++) px(cx, y, "d");
    px(cx - 3, 14, "d"); px(cx - 2, 14, "d"); px(cx + 2, 14, "d"); px(cx + 3, 14, "d");

    // 浅い銀の丸鍋型スカート（外周側面）
    for (let y = 8; y <= 13; y++) {
      const hw = y > 11 ? 6 : 8;
      for (let x = cx - hw; x <= cx + hw; x++) {
        px(x, y, x < cx ? "m" : "s");
      }
    }
    // 銀色の打面（花びら状のくぼみが順にきらりと光る）
    for (let y = 3; y <= 11; y++) {
      for (let x = 2; x <= 18; x++) {
        const d = Math.hypot((x - cx) / 7.8, (y - cy) / 4.4);
        if (d > 1.04) continue;
        let col = d > 0.85 ? (y < cy ? "c" : "s") : "l";
        if (d <= 0.85 && y > cy + 1) col = "m";
        if (Math.hypot(x - cx, y - cy) < 1.3) col = "m";
        px(x, y, col);
      }
    }
    // 6枚の花びらくぼみ
    const petals = [
      [cx - 4, cy - 1], [cx, cy - 2], [cx + 4, cy - 1],
      [cx + 4, cy + 1], [cx, cy + 2], [cx - 4, cy + 1]
    ];
    for (let i = 0; i < petals.length; i++) {
      const [px0, py0] = petals[i];
      px(px0, py0, i === act ? "W" : "s");
      px(px0 + (px0 < cx ? 1 : -1), py0, i === act ? "c" : "m");
    }
    // 縁を巡る金属光沢
    const gx = Math.round(cx + Math.cos(rimAng) * 7.2);
    const gy = Math.round(cy + Math.sin(rimAng) * 3.8);
    px(gx, gy, "W");
    return canvas;
  };
})();
return steelpan_8bit;
},
function(){
const symphonicgong_8bit = (() => {
  // オーケストラのゴング 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#363a52", l: "#5e6686",
    r: "#c23034",
    d: "#7a4a16", m: "#b07622", g: "#e2ae34", G: "#ffe26c", Y: "#ffface", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const swing = Math.round(Math.sin((t / 32) * Math.PI * 4) * 0.7);
    const waveR = ((t % 16) / 16) * 5.2;

    // 黒い頑丈な金属スタンド（x=2..19 = 18px = 82%）
    for (let x = 2; x <= 19; x++) {
      px(x, 2, "l"); px(x, 3, "k");
    }
    for (let y = 2; y <= 19; y++) {
      px(2, y, "k"); px(3, y, "s");
      px(18, y, "s"); px(19, y, "k");
    }
    px(2, 19, "s"); px(4, 19, "s");
    px(17, 19, "s"); px(19, 19, "s");

    // 2本の赤い吊り紐
    const gx = 10 + swing, gy = 11;
    px(gx - 3, 4, "r"); px(gx - 3, 5, "r"); px(gx - 3, 6, "r");
    px(gx + 3, 4, "r"); px(gx + 3, 5, "r"); px(gx + 3, 6, "r");

    // 大きな丸い真鍮製ゴング
    for (let y = 6; y <= 16; y++) {
      for (let x = gx - 5; x <= gx + 5; x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d > 5.4) continue;
        let col = "m";
        if (d < 1.8) col = x < gx ? "G" : "g";
        else if (d < 3.4) col = y < gy ? "g" : "m";
        else if (d > 4.6) col = y < gy ? "g" : "d";
        else col = x < gx && y < gy ? "G" : (x > gx + 1 ? "d" : "m");
        if (Math.abs(d - waveR) < 0.7 && waveR > 1.2) col = waveR < 3.2 ? "Y" : "G";
        px(x, y, col);
      }
    }
    if ((t % 16) < 3) px(gx - 1, gy - 1, "W");
    return canvas;
  };
})();
return symphonicgong_8bit;
},
function(){
const marchingbass_8bit = (() => {
  // マーチングバスドラム 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#3a405a",
    d: "#841622", r: "#ce2834", R: "#f44e4e", p: "#ff948a",
    I: "#f4f0ea", S: "#ced2e0", m: "#9aa0b8", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const age = t % 12;
    const by = age < 2 ? 1 : 0;
    const ring = age < 6 ? 1.2 + age * 0.85 : -1;
    const cx = 9, cy = 11 + by;

    // 黒い肩掛けハーネス（上部）
    px(6, 3 + by, "k"); px(7, 3 + by, "s"); px(10, 3 + by, "k"); px(11, 3 + by, "s");
    px(5, 4 + by, "k"); px(12, 4 + by, "k");

    // 右側に広がる赤い円筒胴（奥行き）
    for (let y = cy - 6; y <= cy + 6; y++) {
      const dy = y - cy;
      const hw = Math.round(Math.sqrt(Math.max(0, 34 - dy * dy)));
      for (let x = cx; x <= Math.min(18, cx + hw + 3); x++) {
        let col = y < cy - 2 ? "R" : (y > cy + 2 ? "d" : "r");
        if (x === cx + hw + 1 && (y === cy - 3 || y === cy + 3)) col = "S";
        px(x, y, col);
      }
    }
    // 胴体右縁の白いリム枠
    for (let y = cy - 6; y <= cy + 6; y++) {
      const dy = y - cy;
      const hw = Math.round(Math.sqrt(Math.max(0, 34 - dy * dy)));
      const rx = cx + hw + 3;
      if (rx <= 18 && Math.abs(dy) <= 4) px(rx, y, y < cy ? "W" : "S");
    }

    // 大きな白い正面打面（左寄りにすっきり配置）
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 5.8) continue;
        let col = "I";
        if (d > 4.9) col = y < cy ? "W" : "m";
        else if (d > 4.1) col = "S";
        else if (age < 3 && d < 1.9) col = "m";
        else if (ring > 0 && Math.abs(d - ring) < 0.7) col = "W";
        else if (y > cy + 2) col = "S";
        px(x, y, col);
      }
    }
    // 打面右肩に赤いフチを少しだけ見せる
    px(cx + 5, cy - 3, "R"); px(cx + 5, cy + 3, "r");
    // ハーネス下部
    px(13, 18 + by, "k"); px(14, 18 + by, "s");
    return canvas;
  };
})();
return marchingbass_8bit;
},
function(){
const cowbell_8bit = (() => {
  // カウベル 12fps・28コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12141e", d: "#1a1c2a", m: "#30344a", l: "#525878", h: "#8892b2",
    s: "#d6e0f0", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 28) + 28) % 28;
    // 2回の小刻みなびりびり振動
    let vx = 0;
    if (t < 6) vx = t % 2 === 0 ? 1 : -1;
    else if (t >= 12 && t < 18) vx = t % 2 === 0 ? 1 : -1;
    const glint = (t >= 1 && t <= 3) || (t >= 13 && t <= 15);
    const cx = 10 + vx;

    // 上の取り付け金具
    for (let x = cx - 2; x <= cx + 2; x++) px(x, 2, x === cx - 2 ? "h" : "l");
    px(cx - 1, 3, "m"); px(cx, 3, "s"); px(cx + 1, 3, "d");
    px(cx - 1, 4, "d"); px(cx + 1, 4, "k");

    // 黒鉄色の平たい台形筒型ベル
    for (let y = 5; y <= 18; y++) {
      const k = (y - 5) / 13;
      const xL = Math.round(cx - 2.5 - k * 3.8);
      const xR = Math.round(cx + 2.5 + k * 3.8);
      for (let x = xL; x <= xR; x++) {
        let col = "m";
        if (x <= xL + 1) col = y < 12 ? "h" : "l";
        else if (x >= xR - 2) col = "d";
        else if (y === 5) col = "l";
        else if (y >= 17) col = x === xL + 2 ? "s" : "k";
        if (x > xR - 1) col = "k";
        px(x, y, col);
      }
    }
    // 側面の厚み
    for (let y = 6; y <= 17; y++) {
      const k = (y - 5) / 13;
      const xR = Math.round(cx + 2.5 + k * 3.8);
      if (xR + 1 <= 20) px(xR + 1, y, y < 13 ? "d" : "k");
    }
    // 開口縁に瞬く鋭い白い光（2回）
    if (glint) {
      px(cx - 4, 18, "W"); px(cx - 3, 18, "s"); px(cx - 5, 19, "W");
      px(cx - 4, 17, "s");
    }
    return canvas;
  };
})();
return cowbell_8bit;
},
function(){
const vibraslap_8bit = (() => {
  // ヴィブラスラップ 12fps・28コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#404660", l: "#8a96b2",
    d: "#5e3418", w: "#9a582a", W: "#d08644", Y: "#f8ca80",
    I: "#d6e0f2", K: "#fffffc"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 28) + 28) % 28;
    const tap = (t < 4) ? 1 : 0;
    const buzz = (t >= 2 && t < 18) ? ((t % 2 === 0) ? 1 : -1) : 0;
    const by = 4 + buzz;

    // 太いL字の黒い針金
    for (let x = 7; x <= 16; x++) {
      px(x, 16, "k"); px(x, 17, "s");
    }
    for (let y = 7; y <= 16; y++) {
      px(17, y, "k"); px(16, y, y < 12 ? "l" : "s");
    }
    for (let x = 11; x <= 16; x++) px(x, 6 + (buzz > 0 ? 1 : 0), "s");
    px(6, 13 + tap, "s"); px(7, 14 + tap, "k"); px(7, 15, "k");

    // 左下の丸い茶色の木玉（なめらかな円）
    const kx = 5, ky = 12 + tap;
    const ball = [
      ".YWW.",
      "YWWwd",
      "WWwwd",
      ".wwd."
    ];
    for (let j = 0; j < ball.length; j++) {
      for (let i = 0; i < ball[j].length; i++) {
        if (ball[j][i] === ".") continue;
        px(kx - 2 + i, ky - 2 + j, ball[j][i]);
      }
    }

    // 上部の三角木製響き箱（中の金属歯がぶるぶる震える）
    for (let dx = 0; dx <= 8; dx++) {
      const hh = 3 - Math.floor(dx * 0.28);
      for (let dy = -hh; dy <= hh; dy++) {
        let col = dx % 2 === 0 ? "W" : "w";
        if (dx === 0 || dy === hh) col = "d";
        else if (dy === -hh) col = "Y";
        if (dy === 0 && dx >= 2 && dx <= 6) col = buzz > 0 ? "K" : "I";
        const ry = by + 2 + dy;
        if (ry >= 1 && ry <= 12) px(3 + dx, ry, col);
      }
    }
    return canvas;
  };
})();
return vibraslap_8bit;
},
function(){
const airfryer_8bit = (() => {
  // ノンフライヤー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2e", d: "#282c3e", m: "#32364e", l: "#545a7a", h: "#7e86a8",
    s: "#7e8aa6", S: "#cedaf0", W: "#ffffff",
    b: "#1858b2", c: "#44c2ff", C: "#ccf6ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const pull = Math.round(Math.max(0, Math.sin((t / 32) * Math.PI * 2 - 0.4)) * 1.4);
    const glow = Math.sin((t / 32) * Math.PI * 4) > 0;

    // ゴム脚
    px(6, 19, "k"); px(7, 19, "k");
    px(14, 19, "k"); px(15, 19, "k");

    // 丸みのある黒い縦型本体
    for (let y = 3; y <= 18; y++) {
      const k = (y - 3) / 15;
      const hw = (y === 3 || y === 18) ? 4 : (y === 4 || y === 17 ? 5 : 6);
      for (let x = 10 - hw; x <= 11 + hw; x++) {
        let col = "m";
        if (y <= 5) col = x < 10 ? "h" : "l";
        else if (x <= 10 - hw + 1) col = "l";
        else if (x >= 11 + hw - 1 || y === 18) col = "k";
        else if (x >= 12) col = "d";
        px(x, y, col);
      }
    }
    // 上部の青い表示灯（温かく点滅）
    px(9, 6, glow ? "c" : "b");
    px(10, 6, glow ? "C" : "c");
    px(11, 6, glow ? "C" : "c");
    px(12, 6, glow ? "c" : "b");
    // 光沢
    px(7, 5, "S"); px(6, 6, "h");

    // バスケットの継ぎ目と引き出し
    for (let x = 5; x <= 16; x++) px(x, 11, "k");
    // バスケット本体が少し手前へスライド
    const dy = pull;
    for (let y = 12 + dy; y <= 17 + dy; y++) {
      for (let x = 6; x <= 15; x++) {
        px(x, y, x < 8 ? "l" : (x > 13 ? "k" : "d"));
      }
    }
    // 銀の縦取っ手
    for (let y = 12 + dy; y <= 16 + dy; y++) {
      px(10, y, y === 12 + dy ? "W" : "S");
      px(11, y, "s");
    }
    return canvas;
  };
})();
return airfryer_8bit;
},
function(){
const breadmaker_8bit = (() => {
  // ホームベーカリー 12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282c3e", g: "#62748e", s: "#a4aec6", l: "#d6deee", W: "#f4f6fc", K: "#ffffff",
    d: "#9a5622", b: "#ce8034", B: "#f4b256", Y: "#ffde90",
    r: "#ee5c5c", c: "#44c2ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 36) + 36) % 36;
    const rise = Math.sin((t / 36) * Math.PI * 2) > 0.25 ? 1 : 0;

    // 脚
    px(6, 19, "k"); px(15, 19, "k");

    // 白い角丸縦型ボディ
    for (let y = 5; y <= 18; y++) {
      for (let x = 5; x <= 16; x++) {
        if ((y === 5 || y === 18) && (x === 5 || x === 16)) continue;
        let col = "W";
        if (y === 5) col = "K";
        else if (y >= 17 || x >= 15) col = "s";
        else if (y === 16 || x === 14) col = "l";
        px(x, y, col);
      }
    }
    // 上蓋の境目
    for (let x = 5; x <= 16; x++) px(x, 10, "s");
    // 透明な上小窓の奥の焼きたて食パン（ふっくら膨らむ）
    for (let y = 6; y <= 9; y++) {
      for (let x = 7; x <= 14; x++) {
        let col = "k";
        if (y >= 8 - rise && x >= 8 && x <= 13) {
          if (y === 8 - rise) col = (x === 9 || x === 10) ? "Y" : "B";
          else if (x === 13) col = "d";
          else col = "b";
        }
        px(x, y, col);
      }
    }
    // 前面操作パネル
    for (let x = 7; x <= 13; x++) {
      px(x, 12, "k"); px(x, 13, "g");
    }
    px(8, 12, (t % 18) < 9 ? "c" : "l");
    px(12, 12, (t % 18) < 12 ? "r" : "k");
    px(8, 14, "s"); px(10, 14, "s"); px(12, 14, "s");

    // ふわっと揺れる白い湯気
    const steam = Math.floor(t / 6) % 3;
    px(9 + (steam === 1 ? 1 : 0), 4 - (steam === 2 ? 1 : 0), "K");
    px(12, 3 - (steam === 0 ? 1 : 0), "l");
    return canvas;
  };
})();
return breadmaker_8bit;
},
function(){
const inductionhob_8bit = (() => {
  // 卓上IH調理器 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181a28", d: "#282c40", m: "#444c6c", l: "#7680a6", s: "#a4aec6",
    r: "#861822", R: "#d6302e", o: "#ff7630", y: "#ffce5c", Y: "#fff8c6",
    c: "#4cc4ff", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const heat = 0.5 - 0.5 * Math.cos((t / 32) * Math.PI * 2);

    // 薄型黒いガラス天板
    for (let y = 5; y <= 14; y++) {
      const k = (y - 5) / 9;
      const xL = Math.round(4 - k * 2);
      const xR = Math.round(17 + k * 2);
      for (let x = xL; x <= xR; x++) {
        let col = "k";
        if (y === 5) col = "m";
        else if (x === xL && y < 12) col = "d";
        px(x, y, col);
      }
    }
    // 手前の薄い側面
    for (let y = 15; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) px(x, y, y === 15 ? "m" : "d");
    }
    px(4, 7, "d"); px(5, 6, "m");

    // 滑らかな同心円状の赤→橙→黄加熱リング
    const hi = heat > 0.78 ? "Y" : heat > 0.52 ? "y" : heat > 0.25 ? "o" : "R";
    const mid = heat > 0.65 ? "o" : heat > 0.25 ? "R" : "r";
    const cx = 10.5, cy = 9.2;
    for (let y = 6; y <= 12; y++) {
      for (let x = 6; x <= 15; x++) {
        const d = Math.hypot((x - cx) / 4.2, (y - cy) / 2.6);
        if (d > 0.72 && d <= 1.05) px(x, y, hi);
        else if (d > 0.45 && d <= 0.72) px(x, y, mid);
      }
    }
    // 手前の操作ボタン群
    px(7, 13, "s"); px(9, 13, "s"); px(11, 13, "c"); px(13, 13, heat > 0.3 ? "o" : "R"); px(15, 13, "W");
    return canvas;
  };
})();
return inductionhob_8bit;
},
function(){
const standmixer_8bit = (() => {
  // スタンドミキサー 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#881420", r: "#ce2634", R: "#f44c4e", p: "#ff9892",
    k: "#282a3a", s: "#76829e", S: "#bac6e0", c: "#e8f0fc", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const step = t % 6;

    // 赤い土台プラットフォーム
    for (let y = 17; y <= 19; y++) {
      for (let x = 3; x <= 17; x++) {
        if (y === 19 && (x === 3 || x === 17)) continue;
        px(x, y, y === 17 ? "R" : (y === 19 || x > 14 ? "d" : "r"));
      }
    }
    // 右側の立ち上がり支柱
    for (let y = 7; y <= 17; y++) {
      for (let x = 13; x <= 17; x++) px(x, y, x === 13 ? "R" : (x >= 16 ? "d" : "r"));
    }
    // 左向きの丸みのある赤いヘッド
    for (let y = 3; y <= 8; y++) {
      for (let x = 3; x <= 17; x++) {
        if (y === 3 && (x < 5 || x > 15)) continue;
        if (y === 8 && (x < 4 || x > 16)) continue;
        let col = "r";
        if (y === 3) col = x < 12 ? "p" : "R";
        else if (y === 4) col = x < 10 ? "R" : "r";
        else if (y >= 7 || x > 15) col = "d";
        px(x, y, col);
      }
    }
    px(15, 5, "S"); px(15, 6, "k");
    px(3, 6, "S"); px(3, 7, "s");

    // くるくる回転する銀の泡立て羽根（6段階回転）
    px(7, 9, "k"); px(7, 10, "s");
    const blades = [
      [[5, 11], [9, 11]],
      [[6, 11], [8, 11]],
      [[7, 10], [7, 11]],
      [[8, 11], [6, 11]],
      [[9, 11], [5, 11]],
      [[6, 11], [8, 11]]
    ];
    const [b1, b2] = blades[step];
    px(b1[0], b1[1], "W");
    px(b2[0], b2[1], "s");
    px(7, 11, step < 3 ? "S" : "c");

    // 銀色ミキシングボウル（縁のきらめきが回る）
    for (let y = 12; y <= 17; y++) {
      const k = (y - 12) / 5;
      const hw = Math.round(4.6 - k * 1.4);
      for (let x = 7 - hw; x <= 7 + hw; x++) {
        let col = "S";
        if (y === 12) col = x === 3 + step ? "W" : (x < 7 ? "c" : "s");
        else if (x === 7 - hw + 1) col = "W";
        else if (x < 7) col = "c";
        else if (x >= 7 + hw - 1 || y === 17) col = "s";
        px(x, y, col);
      }
    }
    px(12, 13, "s"); px(12, 14, "s");
    return canvas;
  };
})();
return standmixer_8bit;
},
function(){
const foodprocessor_8bit = (() => {
  // フードプロセッサー 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282c3e", g: "#76829e", s: "#a4aec6", l: "#d6deee", w: "#f4f6fc", W: "#ffffff",
    b: "#7ab8e0", B: "#aedef8", c: "#def6ff", a: "#44c2ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = (t % 4 === 0) ? 0 : (t % 4 === 2 ? 1 : 0);
    const rot = t % 6;

    // 上部投入口（青縁でくっきり）
    for (let y = 2; y <= 5; y++) {
      for (let x = 7; x <= 9; x++) px(x, y, x === 7 ? "b" : (x === 9 ? "b" : "c"));
    }
    for (let x = 5; x <= 14; x++) px(x, 6, x < 10 ? "W" : "b");
    // 透明な丸容器
    for (let y = 7; y <= 13; y++) {
      for (let x = 5; x <= 14; x++) {
        let col = "B";
        if (x === 5 || x === 14) col = "b";
        else if (x === 6) col = "c";
        else if (y === 7) col = "W";
        px(x, y, col);
      }
    }
    // 右取っ手
    for (let y = 8; y <= 12; y++) {
      px(15, y, "B"); px(16, y, "b");
    }
    // 高速回転する銀S字刃と白い光輪
    px(9, 10, "k"); px(10, 10, "g");
    const bx = [7, 8, 10, 12, 11, 8][rot];
    px(6, 11, rot % 2 === 0 ? "W" : "c");
    px(7, 11, "s"); px(8, 11, "g"); px(10, 11, "g"); px(11, 11, "s");
    px(13, 11, rot % 2 === 1 ? "W" : "c");
    px(bx, 10, "W");
    px(19 - bx, 12, "W");

    // 白いどっしりした土台（くっきり輪郭 shading）
    const bx0 = 4 + ox;
    for (let y = 14; y <= 19; y++) {
      for (let x = bx0; x <= bx0 + 11; x++) {
        if (y === 19 && (x === bx0 || x === bx0 + 11)) continue;
        let col = "w";
        if (y === 14) col = "s";
        else if (y === 19 || x >= bx0 + 10) col = "g";
        else if (x === bx0 || x === bx0 + 9) col = "s";
        px(x, y, col);
      }
    }
    px(bx0 + 4, 16, "k"); px(bx0 + 5, 16, "g");
    px(bx0 + 7, 16, rot < 3 ? "a" : "c");
    return canvas;
  };
})();
return foodprocessor_8bit;
}
]);
