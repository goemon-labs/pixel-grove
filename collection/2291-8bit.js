window.pixelBatch("2291-8bit",[
function(){
const bossmark_8bit = (() => {
  // ボスマーク　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#20080e", fd: "#620c16", fm: "#a8161c", fb: "#e03422",
    md: "#44121c", mm: "#7e1a24", mb: "#b62a30",
    hd: "#90141a", hm: "#d6262a", hb: "#ff7660",
    gd: "#ce8618", gm: "#ffd640", w: "#ffffe0"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function horn(side, cx, cy) {
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const hx = cx + side * (3.2 + u * 3.5 - u * u * 1.2);
      const hy = cy - 3.0 - u * 4.8 - Math.pow(u, 1.5) * 1.4;
      const r = 1.5 * (1 - u * 0.72);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) dot(hx + dx, hy + dy, dx * side > 0.2 ? "hd" : (dy < 0 ? "hb" : "hm"));
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const cx = 11, cy = 12.5;

    // 背後の暗い赤炎
    const offs = [-6, -3.5, -1, 1.5, 4, 6];
    for (let i = 0; i < offs.length; i++) {
      const h = 8.2 + (i === 2 || i === 3 ? 2 : 0) + Math.sin(ph * 3 + i * 1.4) * 1.5;
      for (let j = 0; j <= Math.ceil(h); j++) {
        const v = j / h;
        const hw = 2.1 * Math.pow(Math.max(0, 1 - v), 0.7);
        const sw = Math.sin(v * 4 - ph * 2 + i) * 0.7;
        for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
          dot(cx + offs[i] + sw + dx, cy + 2 - j, Math.abs(dx) < 0.7 && v < 0.65 ? "fb" : (v < 0.7 ? "fm" : "fd"));
        }
      }
    }

    // 真紅の二本角
    horn(-1, cx, cy);
    horn(1, cx, cy);

    // 鬼面の装甲プレート
    for (let dy = -5; dy <= 5; dy++) {
      const u = (dy + 5) / 10;
      const hw = u < 0.45 ? 4.8 + Math.sin((u / 0.45) * Math.PI * 0.5) * 1.0 : 5.8 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.52);
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let k = "mm";
        if (dy < -3 || (Math.abs(nx) < 0.25 && dy < -1)) k = "mb";
        else if (Math.abs(nx) > 0.74 || dy > 3) k = "md";
        else if (nx < -0.2 && dy < 1) k = "mb";
        if (dy > 2 && dy < 4 && Math.abs(dx) < 3) k = "md";
        dot(cx + dx, cy + dy, k);
      }
    }

    // 鋭く光る金目（二度閃く）
    const flash = (t >= 6 && t < 13) || (t >= 18 && t < 25);
    for (const s of [-1, 1]) {
      dot(cx + s * 2, cy - 1, flash ? "w" : "gm");
      dot(cx + s * 3, cy - 2, flash ? "gm" : "gd");
      dot(cx + s * 2, cy - 2, "k");
      dot(cx + s * 1, cy - 1, "k");
    }

    // 怒りの口と白い牙
    for (let dx = -3; dx <= 3; dx++) dot(cx + dx, cy + 3, "k");
    dot(cx - 2, cy + 3, "w"); dot(cx + 2, cy + 3, "w");
    return canvas;
  };
})();
return bossmark_8bit;
},
function(){
const minimapplayer_8bit = (() => {
  // ミニマップ現在地　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    rd: "#2a72ce", rb: "#66bafa",
    bd: "#12388a", bm: "#226ada", bl: "#58aefc",
    as: "#96aecf", w: "#ffffff"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix > 20 || iy < 2 || iy > 20) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;

    // 外へ広がる淡青の波紋
    const ru = (t / N) % 1;
    const rRip = 7.0 + ru * 2.2;
    for (let i = 0; i < 40; i++) {
      if (ru > 0.72 && i % 2 === 0) continue;
      const a = (i / 40) * TAU;
      dot(c + Math.cos(a) * rRip, c + Math.sin(a) * rRip, ru < 0.5 ? "rb" : "rd");
    }

    // 青い丸い台座
    const R = 6.3;
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dT = Math.hypot(dx, dy);
        const dB = Math.hypot(dx, dy - 1);
        if (dB <= R && dT > R) dot(c + dx, c + dy, "bd");
        else if (dT <= R) {
          const lit = -(dx * 0.5 + dy * 0.65) / R;
          dot(c + dx, c + dy, dT > R - 1.0 ? (lit > 0.1 ? "bl" : "bd") : (lit > 0.25 ? "bl" : (lit < -0.3 ? "bd" : "bm")));
        }
      }
    }

    // 右向きの白い三角矢印（くっきりした影付き）
    const ax = c - 1 + Math.round(Math.max(0, Math.sin(ph)) * 1.1);
    const arrow = [
      [ax - 2, c - 3], [ax - 1, c - 3],
      [ax - 2, c - 2], [ax - 1, c - 2], [ax, c - 2], [ax + 1, c - 2],
      [ax - 1, c - 1], [ax, c - 1], [ax + 1, c - 1], [ax + 2, c - 1], [ax + 3, c - 1],
      [ax, c], [ax + 1, c], [ax + 2, c], [ax + 3, c], [ax + 4, c],
      [ax - 1, c + 1], [ax, c + 1], [ax + 1, c + 1], [ax + 2, c + 1], [ax + 3, c + 1],
      [ax - 2, c + 2], [ax - 1, c + 2], [ax, c + 2], [ax + 1, c + 2],
      [ax - 2, c + 3], [ax - 1, c + 3]
    ];
    for (const [x, y] of arrow) dot(x, y + 1, "bd");
    for (const [x, y] of arrow) dot(x, y, y > c + 1 ? "as" : "w");
    return canvas;
  };
})();
return minimapplayer_8bit;
},
function(){
const minimapchest_8bit = (() => {
  // ミニマップ宝箱印　12fps・42コマ
  const S = 23;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#2a1210", rd: "#76181c", rm: "#b22424", rb: "#e04638",
    gd: "#8a4e0e", gm: "#d6941c", gb: "#fcce3e", gl: "#fff8b2", w: "#fffff2"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.34) % 1;
    const open = (u >= 0.16 && u < 0.68) ? Math.sin(((u - 0.16) / 0.52) * Math.PI) : 0;
    const hop = Math.round(open * 1.8);
    const crack = Math.round(open * 1.9);

    const cx = 11, baseY = 18 - hop;
    const xL = 4, xR = 18, boxTop = baseY - 6;

    // 箱本体
    for (let y = boxTop; y <= baseY; y++) {
      for (let x = xL; x <= xR; x++) {
        const band = x <= xL + 1 || x >= xR - 1 || y === baseY;
        let k = band ? (x < 9 || y === boxTop ? "gb" : (x > xR - 2 || y === baseY ? "gd" : "gm")) : (y === boxTop + 3 ? "rd" : (y === boxTop + 1 ? "rb" : (x < 12 ? "rm" : "rd")));
        dot(x, y, k);
      }
    }

    // 隙間から漏れる黄金の光
    if (crack > 0) {
      for (let y = boxTop - crack; y < boxTop; y++) {
        for (let x = xL + 1; x <= xR - 1; x++) {
          const d = Math.abs(x - cx);
          dot(x, y, d <= 2 ? "w" : (d <= 4 ? "gl" : "gb"));
        }
      }
    }

    // アーチ状の赤いふた
    const lidBot = boxTop - crack;
    for (let j = 0; j <= 5; j++) {
      const y = lidBot - j;
      const inset = j >= 4 ? 1 : (j === 5 ? 2 : 0);
      for (let x = xL + inset; x <= xR - inset; x++) {
        const band = x <= xL + inset + 1 || x >= xR - inset - 1 || j === 0;
        let k = band ? (j >= 3 || (x < 9 && j > 0) ? "gb" : (x > xR - inset - 2 || j === 0 ? "gd" : "gm")) : (j >= 4 ? "rb" : (j === 2 ? "rd" : "rm"));
        dot(x, y, k);
      }
    }

    // 留め金と鍵穴
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        dot(cx + dx, boxTop + dy, dy === -1 || dx === -1 ? "gb" : (dy === 2 ? "gd" : "gm"));
      }
    }
    dot(cx, boxTop, "k"); dot(cx, boxTop + 1, "k");

    // 蓋の上の小さな煌めき
    if (crack >= 2) {
      dot(8, lidBot - 6, "w");
      dot(7, lidBot - 6, "gl"); dot(9, lidBot - 6, "gl");
    }
    return canvas;
  };
})();
return minimapchest_8bit;
},
function(){
const minimapquest_8bit = (() => {
  // クエスト目標印　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#9a5610", m: "#d89216", b: "#ffc82e", l: "#ffea74", w: "#fffff6" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const dy0 = Math.round(Math.sin(ph * 2) * 1.4);
    const c = 11;

    // 黄金の立体感嘆符（上が広く下へ細る）
    const topY = 3 + dy0, botY = 13 + dy0;
    for (let y = topY; y <= botY; y++) {
      const u = (y - topY) / 10;
      const hw = u < 0.15 ? 2.4 : (u < 0.85 ? 3.0 - u * 1.6 : 1.5);
      for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) {
        const nx = (x - c) / Math.max(1, hw);
        let k = "b";
        if (nx > 0.35 || y === botY) k = "d";
        else if (nx > 0.05) k = "m";
        else if (nx < -0.55) k = "m";
        else if (nx < -0.15 && u < 0.72) k = "l";
        if (nx > -0.4 && nx < -0.1 && u > 0.2 && u < 0.55) k = "w";
        dot(x, y, k);
      }
    }

    // 下の丸点
    const dotY = 17 + dy0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.0) continue;
        dot(c + dx, dotY + dy, dx + dy > 1 ? "d" : (dx === -1 && dy === -1 ? "w" : (dx < 0 ? "l" : "b")));
      }
    }

    // 頂点の白い星
    const fl = Math.pow(Math.max(0, Math.sin(ph - 0.4)), 4);
    if (fl > 0.25) {
      const gx = 9, gy = topY;
      dot(gx, gy, "w");
      dot(gx - 1, gy, "l"); dot(gx + 1, gy, "l");
      if (fl > 0.6 && gy - 1 >= 2) dot(gx, gy - 1, "l");
    }
    return canvas;
  };
})();
return minimapquest_8bit;
},
function(){
const minimapshop_8bit = (() => {
  // ミニマップ商店印　12fps・42コマ
  const S = 23;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    kd: "#165226", km: "#28923e", kb: "#52c65c", kl: "#92e88e",
    td: "#623818", tm: "#a4662e",
    gd: "#945610", gm: "#e0a21e", gb: "#ffdc48", w: "#ffffee"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hop = Math.round(Math.max(0, Math.sin(ph)) * 1.1);
    const sx = 1.0 + 0.05 * Math.sin(ph * 2);
    const sy = 1.0 - 0.05 * Math.sin(ph * 2);
    const cx = 11, cy = 13 - hop;

    // 巾着の上のひだ
    for (let dy = -4; dy <= 0; dy++) {
      const u = (dy + 4) / 4;
      const hw = (3.8 - u * 1.5) * sx;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        if (dy === -4 && Math.abs(dx) === 1) continue;
        dot(cx + dx, cy - 5 + dy, dx < -1 ? "kl" : (dx > 1 ? "kd" : (dx % 2 === 0 ? "kb" : "km")));
      }
    }

    // 丸い緑の袋本体
    for (let dy = -6; dy <= 6; dy++) {
      const ny = dy / (6.4 * sy);
      if (Math.abs(ny) > 1) continue;
      const hw = 6.6 * sx * Math.sqrt(Math.max(0, 1 - ny * ny)) * (1 + 0.14 * ny);
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.5 + ny * 0.65);
        dot(cx + dx, cy + dy, lit > 0.34 ? "kl" : (lit > 0.05 ? "kb" : (lit < -0.32 || ny > 0.7 ? "kd" : "km")));
      }
    }

    // 茶色の紐
    const ny = cy - 5;
    for (let dx = -3; dx <= 3; dx++) dot(cx + dx, ny, dx < 1 ? "tm" : "td");
    dot(cx + 4, ny + 1, "tm"); dot(cx + 4, ny + 2, "td");

    // 中央の金貨印（斜めの白い照りが滑る）
    const coinY = cy + 1;
    const sheen = t < 24 ? -6 + (t / 24) * 12 : -99;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        let k = "gm";
        if (d > 2.4) k = "gd";
        else if (d > 1.8) k = dx + dy < 0 ? "gb" : "gd";
        else if (Math.abs(dx) + Math.abs(dy) <= 1) k = "gb";
        if (Math.abs((dx + dy * 0.7) - sheen) < 0.75 && d <= 2.4) k = "w";
        dot(cx + dx, coinY + dy, k);
      }
    }
    return canvas;
  };
})();
return minimapshop_8bit;
},
function(){
const minimapboss_8bit = (() => {
  // ミニマップ強敵印　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#260a0e", rd: "#7a1218", rm: "#ce2426", rb: "#ff6c5c",
    bd: "#300e14", bm: "#4c161e",
    sd: "#a4aec4", sm: "#e0e8f6", w: "#ffffff",
    er: "#f83434", el: "#ffb286"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;
    const pulse = 0.5 + 0.5 * Math.cos(ph * 2);
    const R = 8.4 + pulse * 0.9;
    const eyes = Math.sin(ph * 2) > 0.05;

    // 警告のように脈打つ赤い円枠
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        let k = eyes && d < 5.2 ? "bm" : "bd";
        if (d > R - 1.9) {
          k = pulse > 0.55 ? (lit > -0.15 ? "rb" : "rm") : (lit > 0.25 ? "rb" : (lit < -0.35 ? "rd" : "rm"));
        }
        dot(x, y, k);
      }
    }

    // 白い角
    for (const s of [-1, 1]) {
      dot(c + s * 4, c - 3, "sm");
      dot(c + s * 5, c - 4, "w");
      dot(c + s * 3, c - 2, "sd");
    }

    // 白いドクロの頭蓋骨
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3.4, (dy + 0.5) / 3.1) > 1) continue;
        dot(c + dx, c + dy, dy < -1 && dx < 1 ? "w" : (dx > 1 || dy > 1 ? "sd" : "sm"));
      }
    }
    // あごと歯
    for (let dx = -2; dx <= 2; dx++) dot(c + dx, c + 3, dx > 1 ? "sd" : "sm");
    dot(c - 2, c + 4, "sm"); dot(c, c + 4, "w"); dot(c + 2, c + 4, "sd");

    // 赤く灯って消える目と鼻
    for (const s of [-1, 1]) {
      dot(c + s * 1.5, c, eyes ? "el" : "k");
      dot(c + s * 2, c, eyes ? "er" : "k");
    }
    dot(c, c + 1, "k");
    return canvas;
  };
})();
return minimapboss_8bit;
},
function(){
const deckcards_8bit = (() => {
  // 手札デッキ　12fps・42コマ
  const S = 23;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 明るい背景で白いカード縁が浮くよう、外縁に青灰の陰を配する
  const P = {
    k: "#1e2e52", rs: "#8fa2c4", rm: "#dbe4f5", w: "#ffffff",
    bd: "#183a86", bm: "#2a62ce", bl: "#589ef4", g: "#ffd456"
  };

  function card(cx, cy, ang, lit) {
    const hw = 3.5, hh = 5.1;
    const cs = Math.cos(-ang), sn = Math.sin(-ang);
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cs - dy * sn;
        const ly = dx * sn + dy * cs;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax > hw || ay > hh) continue;
        let k = "bm";
        if (ax > hw - 1.0 || ay > hh - 1.0) {
          k = lit ? (ax > hw - 0.5 || ay > hh - 0.5 ? "rm" : "w") : (lx > 1.0 || ly > 2.2 || ax > hw - 0.45 ? "rs" : "rm");
        } else {
          const dm = Math.abs(lx) / 1.8 + Math.abs(ly) / 2.6;
          if (dm < 0.55) k = "g";
          else if (Math.abs(dm - 1.05) < 0.28) k = "bl";
          else k = dm < 1.6 ? "bm" : "bd";
        }
        ctx.fillStyle = P[k];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.26) % 1;
    const slide = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) : 0;
    const lift = Math.round(slide * 2.8);

    // 扇状に重なる三枚の青い背面カード（中央の1枚がせり出す）
    card(7.0, 14.0, -0.34, false);
    card(15.0, 14.0, 0.34, false);
    card(11.0, 12.5 - lift, 0.0, slide > 0.35);

    if (slide > 0.72) {
      const gy = Math.max(2, 7 - lift);
      ctx.fillStyle = P.w;
      ctx.fillRect(7, gy, 1, 1);
      ctx.fillStyle = P.g;
      ctx.fillRect(8, gy, 1, 1);
    }
    return canvas;
  };
})();
return deckcards_8bit;
},
function(){
const equipslot_8bit = (() => {
  // 装備スロット　12fps・48コマ
  const S = 23;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    gd: "#885012", gm: "#ce921e", gb: "#fcce42", w: "#fffcd6",
    nd: "#121c3e", nm: "#1a2a58",
    sd: "#3c5286", sm: "#6280ba", sl: "#92b2e4"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function boxD(dx, dy, h, r) {
    const qx = Math.abs(dx) - (h - r);
    const qy = Math.abs(dy) - (h - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;

    // 金縁の濃紺の角丸枠
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - c, dy = y - c;
        const d = boxD(dx, dy, 8.6, 2.5);
        if (d > 0) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / 8.6;
        if (d > -1.7) dot(x, y, lit > 0.1 ? "gb" : (lit < -0.3 ? "gd" : "gm"));
        else dot(x, y, Math.hypot(dx, dy) < 5.0 ? "nm" : "nd");
      }
    }

    // 中央に脈打つ淡い剣のシルエット
    const p = 0.5 + 0.5 * Math.sin(ph);
    const ck = p > 0.65 ? "sl" : (p > 0.3 ? "sm" : "sd");
    const ox = 7, oy = 15;
    for (let a = 3; a <= 11; a += 0.5) {
      const hw = a > 9 ? 1.1 * Math.max(0, 1 - (a - 9) / 2.4) : 1.1;
      for (let s = -hw; s <= hw; s += 0.5) {
        dot(ox + a * 0.7071 - s * 0.7071, oy - a * 0.7071 - s * 0.7071, Math.abs(s) < 0.5 ? ck : "sd");
      }
    }
    for (let s = -2.2; s <= 2.2; s += 0.5) dot(ox + 2.5 - s * 0.7071, oy - 2.5 - s * 0.7071, ck);
    dot(ox, oy, ck); dot(ox + 1, oy - 1, "sd");

    // 四隅の飾り鋲が時計回りに光る
    const rivets = [[5, 5], [17, 5], [17, 17], [5, 17]];
    const act = Math.floor((t / N) * 4) % 4;
    for (let i = 0; i < 4; i++) {
      const [rx, ry] = rivets[i];
      dot(rx, ry, i === act ? "w" : "gd");
    }
    return canvas;
  };
})();
return equipslot_8bit;
},
function(){
const levelupbadge_8bit = (() => {
  // レベルアップ印　12fps・36コマ
  const S = 23;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = { d: "#98560e", m: "#e09e1c", b: "#ffd63e", l: "#fff494", w: "#fffff2" };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function star(cx, cy, tw) {
    const r = tw > 0.5 ? 2 : 1;
    dot(cx, cy, tw > 0.4 ? "w" : "l");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? "d" : (tw > 0.5 ? "l" : "b");
      dot(cx + i, cy, k); dot(cx - i, cy, k);
      dot(cx, cy + i, k); dot(cx, cy - i, k);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const c = 11;

    // ぐっと伸びて白く輝く黄金の太い上向き矢印
    const boost = Math.pow(Math.max(0, Math.sin(ph)), 1.6);
    const tipY = Math.round(4 - boost * 1.4);
    const headB = Math.round(10 - boost * 1.1);
    const botY = 19;

    for (let y = tipY; y <= headB; y++) {
      const u = (y - tipY) / Math.max(1, headB - tipY);
      const hw = 5.4 * u;
      for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) {
        const nx = (x - c) / Math.max(1, hw);
        let k = "b";
        if (nx > 0.35 || y === headB) k = "d";
        else if (nx > 0.05) k = "m";
        else if (nx < -0.3) k = "l";
        if (boost > 0.45 && (nx < 0.25 || u < 0.45)) k = "w";
        dot(x, y, k);
      }
    }

    const sheenY = botY - (t / N) * 15;
    for (let y = headB + 1; y <= botY; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        let k = dx >= 2 || y === botY ? "d" : (dx === 1 ? "m" : (dx === -2 ? "l" : "b"));
        if (Math.abs(y - sheenY) < 1.5 && dx <= 1) k = "w";
        dot(c + dx, y, k);
      }
    }

    // 両脇で交互に瞬く小さな星二つ
    star(4, 14, Math.max(0, Math.sin(ph * 2)));
    star(18, 12, Math.max(0, Math.sin(ph * 2 + Math.PI)));
    return canvas;
  };
})();
return levelupbadge_8bit;
},
function(){
const questcomplete_8bit = (() => {
  // クエスト達成印　12fps・42コマ
  const S = 23;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    kd: "#124e26", km: "#22923e", kb: "#4cce5e", kl: "#a4f4a6",
    gd: "#98560e", gm: "#e2a21c", gb: "#ffde48", w: "#ffffee"
  };

  function dot(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;
    const prog = u < 0.42 ? Math.min(1, u / 0.36) : 1;
    const fl = (u >= 0.42 && u < 0.72) ? Math.sin(((u - 0.42) / 0.30) * Math.PI) : 0;
    const c = 11;

    // 緑の盾型リボン
    for (let y = 3; y <= 19; y++) {
      const v = (y - 3) / 16;
      const hw = v < 0.56 ? 6.6 : 6.6 * Math.pow(Math.max(0, 1 - (v - 0.56) / 0.44), 0.72);
      for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) {
        const dx = x - c;
        const rim = Math.abs(dx) > hw - 1.1 || v < 0.08 || v > 0.9;
        let k = "km";
        if (rim) k = fl > 0.4 ? "kl" : (dx < 0 && v < 0.65 ? "kb" : (dx > 2 || v > 0.65 ? "kd" : "km"));
        else if (Math.abs(dx) > hw - 2.0 || v < 0.14) k = "gm";
        else k = dx < 0 ? (fl > 0.35 ? "kl" : "kb") : (fl > 0.65 ? "kb" : "km");
        if (!rim && v < 0.25 && dx < 1 && fl > 0.3) k = "w";
        dot(x, y, k);
      }
    }

    // 左から右へ描かれる太い黄金のチェック印
    const pts = [
      [6, 11], [7, 12], [8, 13], [9, 14], [10, 14],
      [11, 13], [12, 12], [13, 11], [14, 10], [15, 9], [16, 8]
    ];
    const n = Math.max(1, Math.round(prog * pts.length));
    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i];
      dot(px, py - 1, "w");
      dot(px, py, "gb");
      dot(px, py + 1, "gd");
    }

    // 達成時の小さな白い煌めき
    if (fl > 0.4) {
      dot(16, 5, "w");
      dot(15, 5, "gb"); dot(17, 5, "gb");
    }
    return canvas;
  };
})();
return questcomplete_8bit;
}
]);
