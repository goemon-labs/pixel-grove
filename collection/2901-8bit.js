window.pixelBatch("2901-8bit",[
function(){
const spacebattleship_8bit = (() => {
  // 宇宙戦艦　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#292f4a", B: "#445275", M: "#6b7ea3",
    S: "#9aaed1", A: "#cedef5", W: "#f7fbff",
    R: "#c23e3e", r: "#7a222e",
    b: "#185ca8", c: "#2ea4f0", e: "#8ce8ff", y: "#ffdc60"
  };

  const hull = [
    "........M........",
    "...SS..SS........",
    "..SB..AMMe.M.M...",
    "..SB..DcM.MM.M...",
    ".BM...SBDAAASS...",
    ".BMSBBBBMSSMMAS..",
    "DBcMMeMMcMMcMMASW",
    "DeMMMMMMMMeMMMMRy",
    "DBcRRRRRRRRRRRRR.",
    ".BMrrrrrrrrrrrD..",
    ".DBDDBBBBBBBBD...",
    "...DDB..DDDDD....",
    "....D............"
  ];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);
    const dy = Math.round(Math.sin(ph) * 0.9);
    const f1 = Math.sin(ph * 6);
    const f2 = Math.cos(ph * 8 + 1.1);
    const longMain = f1 > 0.1;
    const longSub = f2 > 0.1;
    const navRed = t % 12 < 6;
    const cy = 6 + dy;

    // 艦体（右向き x=5..21、灰青の重装甲・艦橋・3門砲塔・赤線）
    for (let j = 0; j < hull.length; j++) {
      const row = hull[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j === 0 && i === 8) ch = navRed ? "R" : "y";
        if (j === 3 && i === 7 && f1 > 0.35) ch = "e";
        if (j === 7 && i === 16) ch = f1 > 0 ? "y" : "R";
        if (j === 6 && (i === 6 || i === 9 || i === 12)) {
          ch = ((i + (t >> 3)) % 2 === 0) ? "e" : "c";
        }
        px(5 + i, cy + j, ch);
      }
    }

    // 砲身ハイライト
    px(16, cy + 2, "S");
    px(18, cy + 2, "S");
    px(19, cy + 3, "S");

    // 後部3基ノズル（左側 x=2..5）からの青白い推進噴射炎
    px(4, cy + 6, f2 > 0.3 ? "W" : "e");
    if (longSub) px(3, cy + 6, (t % 2 === 0) ? "c" : "b");

    px(4, cy + 7, f1 > 0.2 ? "W" : "e");
    px(3, cy + 7, "c");
    if (longMain) {
      px(2, cy + 7, "b");
      px(3, cy + 6, "c");
      px(3, cy + 8, "c");
    }

    px(4, cy + 8, f2 > 0.3 ? "W" : "e");
    if (longSub) px(3, cy + 8, (t % 2 === 1) ? "c" : "b");

    return cv;
  };
})();
return spacebattleship_8bit;
},
function(){
const starfighter_8bit = (() => {
  // スターファイター　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#26304c", M: "#687ea6", S: "#acc2e2", A: "#e0ecfa", W: "#fcfdff",
    b: "#144498", B: "#247ae4", c: "#4cbcfc", e: "#aaf2ff", y: "#ffc446"
  };

  const shipFlat = [
    "..B.............",
    "..Bc............",
    "..BAS...Wce.....",
    "..BASS.DecAW....",
    "...BASWWWWWDcB..",
    "..MWWWWWWWAAWcB.",
    "..DeABBBBBBBBBb.",
    "..MSSSSAAAASSSM.",
    "..SWWWccBWWy.D..",
    "..SBccB..D......",
    ".BBB............",
    ".bB............."
  ];

  const shipUp = [
    "...B............",
    "...Bc...Wce.....",
    "..BASS.DecAW..W.",
    "..BASWWWWWWWDcB.",
    "..MWWWWWAAAWcB..",
    "..DeABBBBBBBBBb.",
    "..MSSSSAAAASSSM.",
    "..SWWWccBWWy.D..",
    "..SBccB..D......",
    ".BBB............",
    ".bB.............",
    "................"
  ];

  const shipDown = [
    ".B..............",
    ".Bc.............",
    "..BAS...Wce.....",
    "..BASS.DecAW....",
    "..MBASWWWWWDcB..",
    "..DMWWWWWAAAWcB.",
    "..eABBBBBBBBBbB.",
    "..MSSSSAAAASSS..",
    "..SWWWccBWWy.D..",
    "..SBccB..D......",
    ".BBB............",
    "..bB............"
  ];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);
    const tilt = Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 0.8);
    const jet = 1 + Math.round((0.5 + 0.5 * Math.sin(ph * 4)) * 2);
    const pulse = Math.sin(ph * 6) > 0;

    const sprite = tilt > 0.42 ? shipUp : tilt < -0.42 ? shipDown : shipFlat;
    const ox = 5, oy = 5 + bob;

    for (let j = 0; j < sprite.length; j++) {
      const row = sprite[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === "y" && !pulse) ch = "c";
        px(ox + i, oy + j, ch);
      }
    }

    // 後部ノズル青い噴射光（伸び縮み x=2..6）
    const ny = oy + (tilt > 0.42 ? 5 : 6);
    px(ox + 1, ny, pulse ? "W" : "e");
    px(ox + 1, ny - 1, "c");
    px(ox + 1, ny + 1, "b");
    px(ox, ny, "e");
    if (jet >= 2) {
      px(ox - 1, ny, "c");
      px(ox, ny - 1, "b");
      px(ox, ny + 1, "b");
    }
    if (jet >= 3) {
      px(ox - 2, ny, "b");
      px(ox - 1, ny + (t % 2 === 0 ? -1 : 1), "e");
    }

    return cv;
  };
})();
return starfighter_8bit;
},
function(){
const mechsuit_8bit = (() => {
  // メカスーツ　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    n: "#182244", N: "#2a3e72", B: "#4c669e", M: "#7686a6",
    S: "#a8b8d6", A: "#dce8f8", W: "#fafcff",
    c: "#1c9cec", e: "#88eaff", y: "#ffc240", R: "#d6483e"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const step = Math.sin(ph);
    const s = step > 0.3 ? 1 : step < -0.3 ? -1 : 0;
    const bob = Math.abs(s) === 1 ? -1 : 0;
    const visorOn = Math.sin(ph * 4) > 0;
    const jetOn = Math.sin(ph * 8) > 0.05;
    const ty = 3 + bob;

    // 奧の腕（右側に振れる）
    const fa = s;
    rect(15 + fa, ty + 6, 2, 4, "N");
    rect(16 + fa, ty + 9, 2, 2, "n");

    // バックパック（背中側・左）
    rect(4, ty + 4, 3, 6, "N");
    rect(4, ty + 4, 3, 1, "B");
    rect(4, ty + 7, 2, 2, "M");
    px(4, ty + 8, jetOn ? "e" : "c");

    // 噴射口からの小さな光
    px(3, ty + 9, jetOn ? "W" : "c");
    px(2, ty + 10, jetOn ? "e" : "c");
    if (jetOn) {
      px(3, ty + 10, "c");
      px(2, ty + 11, "c");
    }

    // 奥の脚（踏み出し）
    const fLift = s === -1 ? 1 : 0;
    const fx = 12 + s;
    rect(fx, ty + 12 - fLift, 2, 4, "n");
    rect(fx, ty + 15 - fLift, 4, 2, "N");
    rect(fx, ty + 16 - fLift, 4, 1, "n");

    // 腰コア
    rect(8, ty + 10, 5, 2, "N");
    rect(8, ty + 10, 5, 1, "B");

    // 手前の脚（白装甲・反対に踏み出し）
    const nLift = s === 1 ? 1 : 0;
    const nx = 8 - s;
    rect(nx, ty + 12 - nLift, 3, 3, "A");
    px(nx, ty + 12 - nLift, "W");
    px(nx + 2, ty + 13 - nLift, "S");
    rect(nx - 1, ty + 14 - nLift, 3, 1, "B");
    rect(nx, ty + 15 - nLift, 4, 2, "A");
    px(nx, ty + 15 - nLift, "W");
    rect(nx, ty + 16 - nLift, 4, 1, "N");

    // 胴体（白と紺の厚い装甲）
    rect(7, ty + 5, 8, 6, "A");
    rect(7, ty + 5, 7, 1, "W");
    rect(13, ty + 6, 2, 4, "S");
    rect(7, ty + 9, 8, 2, "N");
    rect(11, ty + 6, 3, 3, "B");
    // 胸コアの光
    px(12, ty + 7, visorOn ? "e" : "c");
    px(13, ty + 7, visorOn ? "W" : "e");
    px(10, ty + 9, "y");

    // 頭部・アンテナ・光る水色バイザー
    px(9, ty, "B");
    px(8, ty, "B");
    rect(9, ty + 1, 5, 4, "A");
    rect(9, ty + 1, 4, 1, "W");
    rect(9, ty + 4, 5, 1, "S");
    rect(11, ty + 2, 3, 2, visorOn ? "e" : "c");
    if (visorOn) px(12, ty + 2, "W");

    // 手前の肩パッドと腕
    const na = -s;
    rect(6, ty + 4, 4, 3, "A");
    rect(6, ty + 4, 3, 1, "W");
    px(7, ty + 5, "R");
    px(8, ty + 5, "R");
    rect(6, ty + 6, 4, 1, "N");
    rect(7 + na, ty + 7, 2, 3, "B");
    px(8 + na, ty + 8, "n");
    rect(8 + na, ty + 9, 3, 2, "A");
    px(8 + na, ty + 9, "W");
    rect(8 + na, ty + 10, 3, 1, "M");

    return cv;
  };
})();
return mechsuit_8bit;
},
function(){
const hoverboard_8bit = (() => {
  // ホバーボード　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#343c58", B: "#627294", M: "#9aaece", S: "#d0def0", W: "#f8fbff",
    b: "#125ca8", c: "#20a4f2", e: "#88eeff", f: "#defaff", R: "#ea485c"
  };

  // 流線型の銀の板（右上がり）
  const board = [
    "..............SSSS.",
    "...........SSSWWWWS",
    "........SSSWWWWWcWS",
    ".....SSSWWWSScWBMS.",
    "..RSSWWSSScWBMMDD..",
    ".SWRSScWBMMDD......",
    ".BMcWBMMDD.........",
    "..DDDD............."
  ];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.sin(ph) * 1.4);
    const p1 = Math.sin(ph * 4) > 0;
    const p2 = Math.sin(ph * 4 + 1.2) > 0;
    const oy = 6 + bob;

    // 浮遊リング（後・前）
    const pod = (cx, cy, bright) => {
      px(cx - 2, cy, "B"); px(cx - 1, cy, "D"); px(cx, cy, "D"); px(cx + 1, cy, "D"); px(cx + 2, cy, "B");
      px(cx - 2, cy + 1, "b");
      px(cx - 1, cy + 1, bright ? "e" : "c");
      px(cx, cy + 1, bright ? "W" : "f");
      px(cx + 1, cy + 1, bright ? "e" : "c");
      px(cx + 2, cy + 1, "b");
      // 下の脈打つ青い光輪
      const gy = cy + (bright ? 3 : 2);
      if (bright) {
        px(cx - 2, gy, "c"); px(cx + 2, gy, "c");
        px(cx, gy + 1, "e");
      } else {
        px(cx - 1, gy + 1, "c"); px(cx + 1, gy + 1, "c");
      }
    };
    pod(6, oy + 7, p1);
    pod(14, oy + 5, p2);

    // 銀色の流線型ホバーボード本体
    for (let j = 0; j < board.length; j++) {
      const row = board[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === "c" && (i > 12 ? p2 : p1)) ch = "e";
        px(2 + i, oy + j, ch);
      }
    }

    return cv;
  };
})();
return hoverboard_8bit;
},
function(){
const hoverbike_8bit = (() => {
  // ホバーバイク　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    r: "#7a1626", R: "#c22632", O: "#f04442", P: "#ff8a78", W: "#ffe8de",
    D: "#2e344a", B: "#606c8a", S: "#a8b8d4",
    b: "#145cae", c: "#28acf6", e: "#98f2ff"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const rearY = 12 + Math.round(Math.sin(ph) * 0.7);
    const frontY = 12 + Math.round(Math.sin(ph + 0.9) * 1.2);
    const p1 = Math.sin(ph * 4) > 0;
    const p2 = Math.cos(ph * 4) > 0;

    // 浮遊エンジンポッド（前後・車輪なし x=3..18）
    const turbine = (cx, cy, bright) => {
      rect(cx - 2, cy, 5, 2, "B");
      rect(cx - 2, cy + 1, 5, 1, "D");
      px(cx - 1, cy, "S");
      px(cx - 2, cy + 2, "b");
      px(cx - 1, cy + 2, bright ? "e" : "c");
      px(cx, cy + 2, bright ? "W" : "e");
      px(cx + 1, cy + 2, bright ? "e" : "c");
      px(cx + 2, cy + 2, "b");
      if (bright) {
        px(cx - 1, cy + 3, "c"); px(cx + 1, cy + 3, "c");
      } else {
        px(cx, cy + 3, "c");
      }
    };
    turbine(6, rearY + 1, p1);
    turbine(15, frontY + 1, p2);

    // 接続シャーシ
    const midY = Math.round((rearY + frontY) / 2);
    rect(7, midY, 8, 2, "D");
    rect(8, midY, 6, 1, "B");

    // 後部排気光
    px(2, rearY - 1, p1 ? "e" : "c");
    px(3, rearY - 1, p1 ? "W" : "e");

    // 後部尾翼と赤いテールカウル
    px(4, rearY - 2, "O"); px(5, rearY - 3, "P"); px(6, rearY - 3, "O");
    rect(4, rearY - 1, 6, 2, "R");
    rect(4, rearY - 1, 4, 1, "O");
    rect(5, rearY + 1, 5, 1, "r");

    // 黒いサドル
    rect(8, midY - 2, 4, 1, "B");
    rect(8, midY - 1, 4, 1, "D");

    // 前部赤い流線型カウル
    px(12, frontY - 3, "P"); px(13, frontY - 3, "O"); px(14, frontY - 3, "O");
    rect(11, frontY - 2, 7, 2, "R");
    rect(12, frontY - 2, 4, 1, "O");
    px(14, frontY - 2, "W");
    rect(12, frontY, 7, 1, "R");
    px(18, frontY - 1, "O");
    px(18, frontY, "W"); px(19, frontY, "e"); // 前照灯
    rect(12, frontY + 1, 5, 1, "r");

    // 銀ハンドルと青い風防
    px(12, frontY - 4, "S");
    px(13, frontY - 5, "c"); px(14, frontY - 5, "W");
    px(14, frontY - 6, "e"); px(15, frontY - 5, "c"); px(15, frontY - 4, "b");

    return cv;
  };
})();
return hoverbike_8bit;
},
function(){
const deepseasub_8bit = (() => {
  // 深海探査艇　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#425272", M: "#7a90b2", S: "#bacce4", A: "#eaf2fc", W: "#ffffff",
    O: "#d68622", Y: "#fac638", y: "#fff292",
    b: "#1860a6", c: "#40b2f2", e: "#b0f0ff"
  };

  const body = [
    ".....YYO....",
    ".....OOO....",
    "...SSSWWODy.",
    "..SWWWWAcDW.",
    ".ASWWWAAceSD",
    "YSWWWWAAbcSD",
    "YSAAOOYYYYSD",
    ".MSSAAWWSSMD",
    "..DMMSSSMMD.",
    "...DDDDDDDD."
  ];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.sin(ph) * 0.9);
    const flicker = Math.sin(ph * 6) > 0;
    const open = Math.sin(ph * 2) > 0;
    const spin = Math.sin(ph * 8) > 0;
    const oy = 6 + bob;

    // 前の強い黄色い照明光（右前方へ揺らぎ明滅）
    const bx = 15, by = oy + 3;
    px(bx, by, flicker ? "W" : "y");
    px(bx + 1, by - 1, "y"); px(bx + 1, by, "y"); px(bx + 1, by + 1, "Y");
    px(bx + 2, by - 1, flicker ? "y" : "Y");
    px(bx + 2, by, "y");
    px(bx + 2, by + 1, "Y");
    if (flicker) {
      px(bx + 3, by - 2, "y");
      px(bx + 3, by + 2, "Y");
    }

    // 後部プロペラ（回転）
    px(2, oy + 5, spin ? "D" : "M");
    px(2, oy + 6, "S");
    px(2, oy + 7, spin ? "M" : "D");

    // 白い丸い耐圧球・黄色い帯とハッチ・青い丸窓
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (j === 3 && i === 11) ch = flicker ? "W" : "y";
        px(3 + i, oy + j, ch);
      }
    }

    // 2本の作業アーム（ハサミが開閉）
    px(15, oy + 7, "M"); px(16, oy + 7, "S");
    px(17, oy + (open ? 6 : 7), "D"); px(17, oy + 8, "D");

    px(12, oy + 9, "Y"); px(13, oy + 9, "S"); px(14, oy + 9, "S"); px(15, oy + 9, "M");
    px(16, oy + (open ? 9 : 10), "D"); px(17, oy + (open ? 11 : 10), "D");

    // 泡が上る（2粒・右前方）
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const bby = 15 - Math.round(u * 12);
      const bbx = 18 + k + (Math.sin(u * Math.PI * 2) > 0 ? 0 : -1);
      if (bby >= 3 && bby <= 15) {
        px(bbx, bby, k === 0 ? "W" : "e");
        if (bby + 1 <= 15) px(bbx, bby + 1, "c");
      }
    }

    return cv;
  };
})();
return deepseasub_8bit;
},
function(){
const balloonship_8bit = (() => {
  // 気球船　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    H: "#62341c", J: "#92542a", O: "#c27e44",
    C: "#bea686", c: "#e2d0ae", A: "#f8eed4", W: "#fffcf2",
    S: "#baccdf", R: "#ce483e", Y: "#eec244"
  };

  const bag = [
    "......AAWWAAWWAA....",
    "....AAWWWAOAAAWWc...",
    "R..AAWWAAAOAAAAAWc..",
    "RRcOAAOOOOOOAAAOOOY.",
    "H.CCccOOOOOOccOOCCY.",
    "...CCCccccOcccccc...",
    ".....CCCcOOCcCC....."
  ];

  const hull = [
    "......JJJJJJJJJO",
    ".OOJJJJJJJJJJOO.",
    "..HJYJJYJJYJJH..",
    "...HHHHHHHHHH..."
  ];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.sin(ph) * 1.1);
    const swell = Math.sin(ph * 2) > 0;
    const flagWave = Math.sin(ph * 4) > 0 ? 0 : 1;
    const by = 4 + bob;
    const sy = 15 + bob;

    // 吊りロープ
    for (let r = 0; r < 5; r++) {
      px(7, by + 6 + r, "H");
      px(10, by + 7 + r, "H");
      px(14, by + 7 + r, "H");
      px(17, by + 6 + r, "H");
    }

    // クリーム色の大きな楕円気球
    for (let j = 0; j < bag.length; j++) {
      const row = bag[j];
      for (let i = 0; i < row.length; i++) px(2 + i, by + j, row[i]);
    }

    // マストと風をはらむ白い帆（青灰の陰つき）
    for (let m = 0; m < 4; m++) px(12, sy - 4 + m, "H");
    if (swell) {
      px(13, sy - 4, "S"); px(14, sy - 4, "W");
      px(13, sy - 3, "W"); px(14, sy - 3, "W"); px(15, sy - 3, "W");
      px(13, sy - 2, "S"); px(14, sy - 2, "W"); px(15, sy - 2, "S");
      px(13, sy - 1, "S"); px(14, sy - 1, "S");
    } else {
      px(13, sy - 4, "S"); px(14, sy - 4, "W");
      px(13, sy - 3, "W"); px(14, sy - 3, "S");
      px(13, sy - 2, "W"); px(14, sy - 2, "S");
      px(13, sy - 1, "S");
    }

    // 後方の赤い小旗（はためき）
    px(7, sy - 3, "H"); px(7, sy - 2, "H"); px(7, sy - 1, "H");
    px(6, sy - 3, "R"); px(5, sy - 3 + flagWave, "R"); px(6, sy - 2, "R");

    // 木の船体（右向き・バウスプリット付き）
    for (let j = 0; j < hull.length; j++) {
      const row = hull[j];
      for (let i = 0; i < row.length; i++) px(5 + i, sy + j, row[i]);
    }
    // 船首の突き出し棒
    px(20, sy - 1, "O"); px(21, sy - 2, "O");

    return cv;
  };
})();
return balloonship_8bit;
},
function(){
const steamship_8bit = (() => {
  // 蒸気船　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#282c40", B: "#444c66", r: "#8a2a2e", R: "#d63c38", P: "#f87a68",
    S: "#a8b8d2", A: "#e2ecf8", W: "#ffffff", y: "#ffe078", c: "#4498dc"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.sin(ph - 0.5) * 0.6);
    const bow = Math.round(Math.sin(ph) * 0.9);
    const sy = 12 + bob;

    // 交互に上がる丸い白煙（2本煙突から）
    const puff = (fx, offset) => {
      const u = ((t + offset) % 48) / 48;
      if (u > 0.85) return;
      const p = u / 0.85;
      const cx = fx - Math.round(p * 2);
      const cy = sy - 5 - Math.round(p * 5);
      if (cy < 2) return;
      px(cx, cy, "W");
      px(cx + 1, cy, p > 0.35 ? "W" : "A");
      px(cx, cy + 1, "S");
      if (p > 0.25) {
        px(cx + 1, cy + 1, "A");
        px(cx - 1, cy, "A");
      }
      if (p > 0.55) {
        px(cx, cy - 1, "W");
        px(cx + 1, cy - 1, "S");
      }
    };
    puff(7, 0);
    puff(12, 24);

    // 船首マスト
    rect(16, sy - 4 + bow, 1, 5, "D");
    px(17, sy - 3 + bow, "S"); px(18, sy - 1 + bow, "S");

    // 赤黒の2本煙突
    for (const fx of [7, 11]) {
      rect(fx, sy - 4, 2, 1, "D");
      px(fx, sy - 4, "B");
      rect(fx, sy - 3, 2, 3, "R");
      px(fx, sy - 2, "P");
      px(fx + 1, sy - 1, "r");
    }

    // 白い船室（2層・青灰陰つき）
    rect(5, sy - 1, 9, 2, "A");
    rect(5, sy - 1, 9, 1, "W");
    px(6, sy, "c"); px(8, sy, "c"); px(10, sy, "c"); px(12, sy, "c");

    rect(4, sy + 1, 12, 2, "A");
    rect(4, sy + 2, 12, 1, "S");
    px(5, sy + 1, "y"); px(7, sy + 1, "c"); px(9, sy + 1, "y");
    px(11, sy + 1, "c"); px(13, sy + 1, "y");

    // 黒い船体と赤い喫水線（右向き）
    rect(2, sy + 3, 16, 2, "D");
    rect(2, sy + 3, 15, 1, "B");
    px(18, sy + 2 + bow, "B"); px(19, sy + 2 + bow, "D");
    px(18, sy + 3 + bow, "D"); px(19, sy + 3 + bow, "D");
    px(20, sy + 2 + bow, "D");
    // 船体の丸窓
    px(4, sy + 4, "y"); px(7, sy + 4, "y"); px(10, sy + 4, "y");
    px(13, sy + 4, "y"); px(16, sy + 4, "y");
    // 赤い船底ライン
    rect(3, sy + 5, 15, 1, "R");
    rect(4, sy + 6, 13, 1, "r");

    return cv;
  };
})();
return steamship_8bit;
},
function(){
const yacht_8bit = (() => {
  // ヨット　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#344a76", S: "#6280ae", A: "#bad2ee", a: "#e8f2fc", W: "#ffffff",
    b: "#1860bc", B: "#3098ec", c: "#74ceff", R: "#e0484c"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const lean = Math.sin(ph) > 0.45 ? 1 : Math.sin(ph) < -0.45 ? -1 : 0;
    const bob = Math.round(Math.cos(ph) * 0.7);
    const swell = Math.sin(ph * 2) > 0 ? 1 : 0;
    const mx = 11;
    const topY = 2 + bob;
    const deckY = 16 + bob;

    // 旗（赤・風ではためく）
    const tx = mx + lean;
    px(tx - 1, topY, "R"); px(tx - 2, topY + (swell ? 0 : 1), "R");

    // 高いマスト
    for (let y = topY; y < deckY; y++) {
      const u = (deckY - y) / (deckY - topY);
      const x = mx + Math.round(lean * u);
      px(x, y, "D");
    }

    // 青白二枚の三角帆（ふくらみアニメ）
    // 左メインセイル（青・白ストライプ）
    for (let r = 1; r <= 12; r++) {
      const u = r / 12;
      const xM = mx + Math.round(lean * (1 - u));
      const w = Math.max(1, Math.round(u * 6 + Math.sin(u * Math.PI) * swell));
      for (let i = 1; i <= w; i++) {
        let col = "a";
        if (r === 5 || r === 6) col = i <= 2 ? "c" : "B";
        else if (r === 9 || r === 10) col = "b";
        else if (i === 1) col = "W";
        else if (i === w) col = "A";
        px(xM - i, topY + r, col);
      }
    }

    // 右ジブセイル（白・青灰の陰）
    for (let r = 2; r <= 12; r++) {
      const u = (r - 1) / 11;
      const xM = mx + Math.round(lean * (1 - u));
      const w = Math.max(1, Math.round(u * 7 + Math.sin(u * Math.PI) * swell));
      for (let i = 1; i <= w; i++) {
        let col = "a";
        if (i === 1) col = "B";
        else if (i >= w - 1) col = "W";
        else if (r >= 11) col = "A";
        px(xM + i, topY + r, col);
      }
    }

    // ブーム（下横棒）
    rect(mx - 7, deckY - 2, 8, 1, "D");

    // 細身の白い船体（右向き・青いラインと窓）
    const hx = 3;
    rect(hx + 6, deckY - 1, 5, 1, "D");
    px(hx + 7, deckY - 1, "c"); px(hx + 9, deckY - 1, "c");
    rect(hx, deckY, 18, 1, "W");
    rect(hx + 1, deckY + 1, 16, 1, "B");
    px(hx + 1, deckY + 1, "a");
    rect(hx + 2, deckY + 2, 14, 1, "b");
    rect(hx + 3, deckY + 3, 12, 1, "S");
    // 尖った船首
    px(hx + 17, deckY, "W"); px(hx + 18, deckY - 1, "a");

    return cv;
  };
})();
return yacht_8bit;
},
function(){
const kayak_8bit = (() => {
  // カヤック　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    h: "#882e12", O: "#ce5616", o: "#f48622", G: "#ffc258", W: "#fff0c8",
    D: "#2a2e3e", B: "#525c76", Y: "#f8ca36", y: "#cc8a1a"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bowLift = Math.round(Math.sin(ph) * 0.7);
    const cy = 13;

    // 細長く両端がとがった橙色のカヤック船体（右向き x=2..19）
    rect(4, cy - 1, 14, 1, "G");
    px(13, cy - 1, "W"); px(14, cy - 1, "W");
    rect(3, cy, 16, 2, "o");
    rect(3, cy + 1, 16, 1, "O");
    rect(5, cy + 2, 12, 1, "O");
    rect(6, cy + 3, 10, 1, "h");
    // とがった両端
    px(2, cy, "G"); px(2, cy + 1, "h");
    px(19, cy - 1 + bowLift, "o"); px(19, cy + bowLift, "G");
    // バンジーコード
    px(5, cy, "D"); px(16, cy, "D");

    // コックピット縁
    rect(8, cy - 1, 6, 2, "B");
    rect(9, cy, 4, 1, "D");

    // 両刃パドル（左右へゆったり傾く・両方ともはっきり見える）
    const tilt = Math.sin(ph * 2 + 0.45);
    const dy = tilt > 0.3 ? 2 : tilt < -0.3 ? -2 : 0;
    const py0 = 8;
    const lx = 6, ly = py0 - dy;
    const rx = 15, ry = py0 + dy;
    line(lx, ly, rx, ry, "D");
    px(10, py0, "B"); px(11, py0, "B");

    const blade = (bx, by) => {
      px(bx, by, "W"); px(bx + 1, by, "Y");
      px(bx, by + 1, "Y"); px(bx + 1, by + 1, "y");
    };
    blade(lx - 2, ly);
    blade(rx + 1, ry);

    return cv;
  };
})();
return kayak_8bit;
}
]);
