window.pixelBatch("3581-8bit",[
function(){
const savannah_safari_lodge_8bit = (() => {
  // サファリの高床ロッジ 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#7e5628", b: "#b07e3a", c: "#dcac56", d: "#f8d482",
    e: "#4c301e", f: "#784e2e", g: "#a87646",
    w: "#e2d4ba", s: "#baa88a", k: "#2a2022",
    o: "#ffc244", y: "#fff4ac", v: "#527032"
  };

  const lodge = [
    "........dddd........",
    "......ddccccdd......",
    "....ddccbbbbccdd....",
    "..ddccbbbbbbbaabdd..",
    ".dccbbbbbbbbbaaaabd.",
    ".aaabbbbbbbbbaaaaa..",
    "...swkkkkkkkksww....",
    "...swkffkkffkwws....",
    "...fwkffkkffkwwf....",
    ".gggggggggggggggg...",
    ".eefffffffffffffee..",
    "..e.e...ee...e..e...",
    "..eee...ee...eeee...",
    "..ev.e..ee..e..ve..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph));
    const glow = Math.sin(ph * 2) > -0.15;

    for (let j = 0; j < lodge.length; j++) {
      const row = lodge[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 4 + j, row[i]);
    }

    // テラスの布日よけが風にゆったり揺れる
    dot(5 + (sw > 0 ? 1 : 0), 12, "w");
    dot(15 - (sw < 0 ? 1 : 0), 12, "s");

    // 吊りランタンの暖かな光の明滅
    dot(10, 11, glow ? "y" : "o");
    dot(11, 11, "o");
    dot(10, 10, "e");

    return canvas;
  };
})();
return savannah_safari_lodge_8bit;
},
function(){
const angkor_lotus_tower_8bit = (() => {
  // 密林の石造蓮華塔 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#524a40", b: "#7a6e5e", c: "#a49680", d: "#d6c8a6", k: "#201a1a",
    r: "#362e24", s: "#564836", t: "#7c684e",
    g: "#184626", e: "#307a38", l: "#62b24c"
  };

  const tower = [
    ".......cbba.......",
    "......lcbbael.....",
    ".....ecccbbage....",
    "....gglcbbaaleg...",
    "....eccbbbbbcag...",
    "....tccbkkbcbaa...",
    "...tsccckkcbbast..",
    "..lssbcbbbbbbasre.",
    "..ggsacccbbccasgg.",
    "...rrcbbbbbbbar...",
    "..dccbccbbbccbca..",
    ".dcccbbbbbbbbbcca.",
    ".aaabbbbbbbbbbbaa."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph));
    const dapY = 5 + Math.floor((t / N) * 10);

    for (let j = 0; j < tower.length; j++) {
      const row = tower[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 塔の彫り目をゆっくり移る木漏れ日の光点
        const gy = 5 + j;
        const lit = (ch === "b" || ch === "c") && Math.abs(gy - dapY) <= 0 && (i === 7 || i === 10);
        dot(2 + i, gy, lit ? "d" : ch);
      }
    }

    // 葉先が小さくそよぐ
    dot(6 + (sw > 0 ? 1 : 0), 6, "l");
    dot(15 - (sw < 0 ? 1 : 0), 8, "l");

    return canvas;
  };
})();
return angkor_lotus_tower_8bit;
},
function(){
const camp_cook_pavilion_8bit = (() => {
  // キャンプ場の炊事棟 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#16442c", b: "#287242", c: "#52a25c", d: "#88cc82",
    e: "#563622", f: "#885834", g: "#b6804e",
    r: "#605e5c", s: "#8e8c88", t: "#b8b6ae", u: "#c2d6e8",
    w: "#f4f8ff", o: "#ffc642", k: "#e85c26"
  };

  const pav = [
    ".......dddd.......",
    ".....ddccccdd.....",
    "...ddccbbbbccdd...",
    "..dccbbbbbbbbaad..",
    ".aaabbbbbbbbaaaaa.",
    "...fe........fe...",
    "...fe........fe...",
    "...fe.tt..uu.fe...",
    "...fe.sk..ss.fe...",
    "...fesss..rrsfe...",
    "..trrrrrrrrrrrrt..",
    "..ssssssssssssss.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const u = t / N;
    const ph = u * Math.PI * 2;
    const lsw = Math.round(Math.sin(ph) * 0.7);

    // 左のかまどからふわりと昇る細い白煙
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const sx = Math.round(8 + Math.sin(p * Math.PI * 2 + i) * 1.1);
      const sy = Math.round(11 - p * 9);
      dot(sx, sy, "w");
      if (p > 0.45 && sx + 1 <= 20) dot(sx + 1, sy, "w");
    }

    for (let j = 0; j < pav.length; j++) {
      const row = pav[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }

    // 軒下のランタン揺れと熾火の明滅
    dot(11 + lsw, 11, "o");
    dot(11 + lsw, 12, "k");
    if (Math.sin(ph * 3) > 0) dot(9, 14, "o");

    return canvas;
  };
})();
return camp_cook_pavilion_8bit;
},
function(){
const ropeway_summit_station_8bit = (() => {
  // 山頂ロープウェイ駅舎 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#62605e", b: "#8a8884", c: "#b0aea8",
    d: "#363e4c", e: "#586476", f: "#8492a6",
    u: "#387eb8", v: "#76c8f0", w: "#eafaff",
    r: "#921a1e", s: "#d82e2e", q: "#fc7260",
    k: "#22222a", h: "#e2e8f2"
  };

  const station = [
    "..e................",
    "..e.ffffffffffff...",
    ".deeeeeeeeeeeeeedd.",
    ".duuvvuvvuvvuvvudd.",
    ".duuvvuvvuvvuvvudd.",
    ".deeeeeeeeeeeeeedd.",
    ".cbcbcbcbcbcbcbca..",
    ".abababababababaa..",
    ".cbcbcbcbkkkkkbaa..",
    ".ababababkkkkkbaa..",
    ".cbcbcbcbkkkkkbaa..",
    ".aaaaaaabkkkkkbaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 4 + Math.floor((t / N) * 12);

    for (let j = 0; j < station.length; j++) {
      const row = station[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 展望窓を滑る反射光
        const gx = 1 + i;
        const lit = (j === 3 || j === 4) && (ch === "u" || ch === "v") && gx === sheenX;
        dot(gx, 6 + j, lit ? "w" : ch);
      }
    }

    // 側面の大きな赤い滑車輪（ゆっくり回り続ける）
    const cx = 17, cy = 12;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 6 && d2 >= 1) {
          dot(cx + dx, cy + dy, dy < 0 ? "q" : dx > 0 || dy > 1 ? "r" : "s");
        }
      }
    }
    dot(cx, cy, "h");
    // 回転スポーク表現
    const ang = ph * 2;
    dot(cx + Math.round(Math.cos(ang) * 1.4), cy + Math.round(Math.sin(ang) * 1.4), "h");
    dot(cx - Math.round(Math.cos(ang) * 1.4), cy - Math.round(Math.sin(ang) * 1.4), "k");

    return canvas;
  };
})();
return ropeway_summit_station_8bit;
},
function(){
const colorful_hillside_casa_8bit = (() => {
  // 彩り階段の丘の家 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#ce981a", b: "#f8ce34", c: "#ffee80",
    d: "#2076ba", e: "#44b2ec", f: "#98e0fc",
    r: "#ac2e24", s: "#e84e38", q: "#fc9276",
    w: "#fafcff", m: "#d8deea", k: "#22283a", g: "#f43a48"
  };

  const casas = [
    ".....ffffff.......",
    ".....fedked.......",
    ".....feeeed.qqqqq.",
    ".....feekedqsrrrq.",
    ".cccccfeewdqsrrsq.",
    ".cbkbcfewwdqssksq.",
    ".cbbbcfwwedqssksq.",
    ".cbbbcwwkedqssssq.",
    ".cbbbwwbcedqssssq.",
    ".cbbwwbbcedqssksq.",
    ".abwwbkbaedrssksr.",
    ".aawbbbbadmrrrrra."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sunX = 2 + Math.floor((t / N) * 16);

    for (let j = 0; j < casas.length; j++) {
      const row = casas[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 段差に映える日差し
        if ((j === 0 || j === 2 || j === 4) && Math.abs(i - sunX) <= 1) {
          if (ch === "b") ch = "c";
          if (ch === "e") ch = "f";
          if (ch === "s") ch = "q";
        }
        dot(2 + i, 5 + j, ch);
      }
    }

    // 窓辺の赤い洗濯旗が風に小さくはためく
    const wf = Math.sin(ph * 3) > 0 ? 0 : 1;
    dot(4, 10, "w");
    dot(5, 10 + wf, "g");
    dot(6, 10, "g");
    dot(11, 7, "w");
    dot(12, 7 + wf, "g");

    return canvas;
  };
})();
return colorful_hillside_casa_8bit;
},
function(){
const overland_4x4_8bit = (() => {
  // ルーフテント四駆車 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#886c48", b: "#bc9866", c: "#e2c28a", d: "#f8e2b2",
    g: "#204e2e", e: "#368044", l: "#68b65c",
    t: "#1a1c24", u: "#3a404e", m: "#9ca8bc",
    w: "#386c98", v: "#8ad0f0", y: "#ffe476", r: "#de3e36"
  };

  const body = [
    "...lg.............",
    "...lleee..........",
    "...lleeeeee.......",
    "..mggggggggmm.....",
    "..ddddccccccdd....",
    ".tdbvvwbvvwwcd....",
    ".tdbvvbbvvvvccdd..",
    ".tccbccccccccccdy.",
    ".rbbbbbbbbbbbbbba.",
    ".aaa...aaa...aaaa."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, spin) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const inner = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
        dot(cx + dx, cy + dy, inner ? (dx === 0 && dy === 0 ? "m" : "u") : "t");
      }
    }
    // 回転トレッド表現
    if (spin % 2 === 0) {
      dot(cx - 1, cy, "m");
      dot(cx + 1, cy, "m");
    } else {
      dot(cx, cy - 1, "m");
      dot(cx, cy + 1, "m");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.3 ? -1 : 0;
    const spin = Math.floor(t / 3) % 4;
    const flap = Math.sin(ph * 2) > 0;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j + bounce, row[i]);
    }

    // ルーフテント布の揺らぎ
    dot(4, 6 + bounce, flap ? "l" : "e");
    dot(8, 7 + bounce, flap ? "e" : "g");

    // 力強く回転する太いタイヤ
    wheel(6, 15, spin);
    wheel(15, 15, spin);

    return canvas;
  };
})();
return overland_4x4_8bit;
},
function(){
const safari_jeep_8bit = (() => {
  // サファリ探検ジープ 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#7a6c42", b: "#aa9860", c: "#d4c284", d: "#eee0a8",
    k: "#201e24", w: "#eef0f6", u: "#383e4c",
    v: "#7ac6ee", y: "#ffe066", z: "#fffac4",
    s: "#7a4e2c", r: "#e03a34", m: "#a4aec2"
  };

  const body = [
    "...kkkkkkkk.......",
    "...k......vk......",
    "...k.s..s.vk......",
    "..ddcccccccdccddd.",
    ".rckwkwkwkwkwbccz.",
    ".rckwkwkwkwkwbbcy.",
    "..bbbbbbbbbbbbaaa.",
    "..aa...aaa...aaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, spin) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const inner = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
        dot(cx + dx, cy + dy, inner ? "u" : "k");
      }
    }
    dot(cx, cy, "w");
    if (spin % 2 === 0) dot(cx - 1, cy, "w");
    else dot(cx, cy - 1, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.35 ? -1 : 0;
    const flex = Math.round(Math.sin(ph * 2) * 1.2);
    const spin = Math.floor(t / 3) % 4;

    // 後ろのしなる無線アンテナ
    dot(3, 10 + bounce, "m");
    dot(3, 9 + bounce, "m");
    dot(3 + (flex < 0 ? -1 : 0), 8 + bounce, "m");
    dot(2 + flex, 7 + bounce, "m");
    dot(2 + flex, 6 + bounce, "r");

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j + bounce, row[i]);
    }

    wheel(6, 16, spin);
    wheel(15, 16, spin);

    return canvas;
  };
})();
return safari_jeep_8bit;
},
function(){
const travel_trailer_8bit = (() => {
  // 銀の牽引トレーラー 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#8a94a8", b: "#bcc6d6", c: "#e2eaf4", w: "#ffffff",
    r: "#ba282a", s: "#ee463e",
    u: "#3676ae", v: "#8ed6f6",
    k: "#222430", t: "#4c5262", y: "#f4c43e", e: "#e23636"
  };

  const body = [
    "...ccccccccccc....",
    "..cbbbbbbbbbbbc...",
    ".ccbswcswscwscbc..",
    ".cbbrscswscwsbbc..",
    ".cbbccbbbbbbccbc..",
    ".cbvvubbbbbvvubc..",
    ".cbvuubbbbbvuubc..",
    ".ebbbbbaabbbbbyc..",
    ".abbbbaaaabbbbbaa.",
    "..aaaaaaaaaaaaatt."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const sheenX = 2 + Math.floor((t / N) * 16);

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 銀のアルミ表面を滑る白い光沢
        const gx = 2 + i;
        const lit = (ch === "b" || ch === "c") && Math.abs((gx + j * 0.4) - sheenX) < 1.0;
        dot(gx, 6 + j + bob, lit ? "w" : ch);
      }
    }

    // 右の牽引ヒッチ
    dot(19, 15 + bob, "t");
    dot(20, 15 + bob, "a");
    dot(20, 14 + bob, "b");

    // 回転する車輪
    const cx = 10, cy = 16;
    const spin = Math.floor(t / 4) % 2;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        dot(cx + dx, cy + dy, Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? "t" : "k");
      }
    }
    dot(cx, cy, "c");
    dot(cx + (spin ? 1 : 0), cy + (spin ? 0 : -1), "b");

    return canvas;
  };
})();
return travel_trailer_8bit;
},
function(){
const amphibious_tour_bus_8bit = (() => {
  // 水陸両用探検バス 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#144a98", b: "#2680da", c: "#68c0f8",
    d: "#d09418", e: "#f8ce34", f: "#fff08e",
    u: "#3478b6", v: "#92dcfa",
    k: "#1c1e26", t: "#4c5262", m: "#c2ccdc",
    y: "#fff6ae", r: "#e03e36"
  };

  const bus = [
    "...fffffffffff...",
    "..feeeeeeeeeeed..",
    "..evvevvevvevvd..",
    "..euueuueuueuud..",
    "..ddddddddddddde.",
    "..cccccccccccccb.",
    ".rbbbbbbbbbbbbbby",
    ".abbbbbbbbbbbbba.",
    "..aaaaaaaaaaaaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, spin) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        dot(cx + dx, cy + dy, Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? "t" : "k");
      }
    }
    dot(cx, cy, "m");
    dot(cx + (spin % 2 === 0 ? 1 : 0), cy + (spin % 2 === 0 ? 0 : 1), "m");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.35 ? -1 : 0;
    const spin = Math.floor(t / 3) % 4;
    const blade = Math.round(Math.abs(Math.sin(ph * 6)) * 2);

    // 後尾の回転スクリュー
    dot(3, 13 + bounce, "m");
    dot(2, 13 + bounce, "m");
    for (let dy = -blade; dy <= blade; dy++) {
      dot(2, 13 + bounce + dy, dy === 0 ? "t" : "m");
    }

    for (let j = 0; j < bus.length; j++) {
      const row = bus[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 6 + j + bounce, row[i]);
    }

    wheel(8, 15, spin);
    wheel(15, 15, spin);

    return canvas;
  };
})();
return amphibious_tour_bus_8bit;
},
function(){
const catamaran_yacht_8bit = (() => {
  // 双胴ヨットカタマラン 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#a8b6cc", b: "#e2eaf6", w: "#ffffff",
    d: "#1858a8", e: "#3e94e0",
    o: "#d6601c", p: "#f8922e", q: "#ffcc6c",
    m: "#525c72", k: "#223a5c", v: "#76c6ec"
  };

  const hulls = [
    "....bwwkkvww......",
    "..bwwwwwbbbbwwb...",
    ".aadedededededba..",
    "bwwwwwwwwwwwwwwww.",
    ".aaaaaaaaaaaaaaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const puff = Math.sin(ph * 2) > 0.2 ? 1 : 0;

    // 高いマストと風をはらんでふくらむ白橙の帆
    for (let y = 3; y <= 13; y++) dot(9, y + bob, "m");
    for (let row = 0; row < 10; row++) {
      const y = 3 + row + bob;
      const wL = Math.round(row * 0.55) + (row >= 3 && row <= 7 ? puff : 0);
      for (let dx = 1; dx <= wL; dx++) {
        const stripe = (row === 4 || row === 5) ? "p" : (row === 6 ? "o" : (row === 3 ? "q" : "w"));
        dot(9 - dx, y, stripe);
      }
      const wR = Math.round(row * 0.65) + (row >= 4 && row <= 8 ? puff : 0);
      for (let dx = 1; dx <= wR; dx++) {
        const stripe = (row === 2 || row === 6) ? "p" : (dx === wR ? "b" : "w");
        dot(9 + dx, y, stripe);
      }
    }

    // 双胴船体と青いネット
    for (let j = 0; j < hulls.length; j++) {
      const row = hulls[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 13 + j + bob, row[i]);
    }
    // 奥側の白い船首
    dot(18, 15 + bob, "b");
    dot(19, 15 + bob, "w");

    return canvas;
  };
})();
return catamaran_yacht_8bit;
}
]);
