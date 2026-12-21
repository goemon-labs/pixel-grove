window.pixelBatch("2501-16bit",[
function(){
const greatsword_16bit = (() => {
  // 大剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", H: "#883b20",
    J: "#ad531d", K: "#201729", M: "#7a1536", O: "#d97a12",
    R: "#f33743", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", a: "#233b7a", j: "#512131", n: "#5c3322",
    t: "#b06e3c", u: "#844b2b", w: "#3a2224", z: "#182147"
  };

  const sword = { x: 5, y: 9, rows: [
    "........................................................K.",
    ".....................................................KKKCK",
    "..................................................KKKWWCK.",
    "...............................................KKKWWWWCCK.",
    ".............................................KKWWWCWWCCCK.",
    "............................................KWWCCCAACCCK..",
    "...........................................KWCCCCAACSCCK..",
    "..........................................KWCCCAAACSSDCK..",
    ".........................................KWCCCAACCSSDBK...",
    "........................................KWCCCAACCBSDDBK...",
    ".......................................KWCCCAACCBSSDDBK...",
    "......................................KWCCCAWBCBSSDDBK....",
    ".....................................KWCCCAWBDDSSDDDBK....",
    "...................................KKWCCCAWBDDSSDDDBK.....",
    "..................................KWWCCCAWBDDSSDDDBK......",
    ".................................KWWCCCAWBDDSSDDDBK.......",
    "................................KWWCCCAWBDDSSDDDBK........",
    "...............................KWWCCCAWBDDSSDDDBK.........",
    "..............................KWWCCCAWBDDSSDDDBK..........",
    ".............................KWWCCCAWBDDSSDDDBK...........",
    "............................KWWCCCAWBDDSSDDDBK............",
    "...........................KWWCCCAWBDDSSDDDBK.............",
    "..........................KWWCCCAWBDDSSDDDBBK.............",
    ".........................KWWCCCAWBDDSSDDDBBK..............",
    "............K...........KWWCCCAWBDDSSDDDBBK...............",
    "...........KFK.........KWWCCCAWBDDSSDDDBBK................",
    "..........KFFFK.......KWWCCCAWBDDSSDDDBBK.................",
    ".........KJFFFYK.....KWWCCCAWBDDSSDDDBBK..................",
    "........KJJJFGYK....KWWCCCAWBDDSSDDDBBK...................",
    ".......KJJJJOGYYK.KKWWCCCAWBDDSSDDDBBK....................",
    "........KJJOOOGYYKYYWCCCAWBDDSSDDDBBK.....................",
    ".........KHHHOOGYYYYYCCAWBDDSSDDDBBK......................",
    "..........KKHHOOGYYYYYAWBDDSSDDDBBK.......................",
    "............KHHOOGYYYYGBDDSSDDDBBK........................",
    ".............KHHOOGFFYGGDSSDDDBBK.........................",
    "..............KHHOFFYGGGOSDDDBBK..........................",
    "...............KHFFWGGTOOODDBBK...........................",
    "...............KHFYGCTOOYOOBBK............................",
    "..............KtuYGGTOJJYOOOK.............................",
    ".............KtttuTTOJJGYYOOK.............................",
    "............KuttuuwOJJOOGYYK..............................",
    "...........KtuuuuunwHHHOOGYYK.............................",
    "..........KtttuwunnnKKHHOOGYYKK...........................",
    ".........KuttuuwwnnK..KHHOOGYYYK..........................",
    "........KttuuuunwwK....KHHOOGGFFK.........................",
    ".......KtttuwunnnK......KHHOOFFFFK........................",
    "......KuutuuuwnnK........KHOJJFFK.........................",
    "....KKttuuuunnwK.........KHJJJJK..........................",
    "...KHHHtuwwnnnK...........KJJJK...........................",
    "..KHFYYHuuwwnK.............KJK............................",
    ".KHFYYGGHnnwK...............K.............................",
    "KHFYWGGTTHnK..............................................",
    "KHYYGGTTOHK...............................................",
    "KHGGGTTOJHK...............................................",
    ".KHGTOOJHK................................................",
    "..KHOOJHK.................................................",
    "...KHHHK..................................................",
    "....KKK..................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + -2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.4);
    paint(sword, 0, dy);
    if (t >= 4 && t <= 34) {
      const k = (t - 4) / 30;
      const pos = 62 - (1 - k) * 44; // along (x - y) diagonal!
      sheen(sword, 24 + k * 56, -1.0, 4.5, function(ch, d) {
      if (ch === "K" || ch === "j" || ch === "H" || ch === "J" || ch === "n" || ch === "w" || ch === "u" || ch === "t" || ch === "M" || ch === "E" || ch === "R" || ch === "a" || ch === "z") return null;
      return d < 1.8 ? "W" : (d < 3.4 ? "C" : null);
    }, 0, dy);
    }
    if (t >= 26 && t <= 34) {
      const r = Math.max(0, 3 - Math.abs(t - 30));
      shine(60, 11 + dy, r, "W");
    }
    return canvas;
  };
})();
return greatsword_16bit;
},
function(){
const scimitar_16bit = (() => {
  // シミター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", H: "#883b20",
    J: "#ad531d", K: "#201729", M: "#7a1536", O: "#d97a12",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", T: "#f79f2a",
    W: "#fffefb", Y: "#ffed76"
  };

  const weapon = { x: 7, y: 8, rows: [
    "...................................................K..",
    "..................................................KAK.",
    "..................................................KCK.",
    "..................................................KCK.",
    ".................................................KBCK.",
    ".................................................KAWK.",
    "................................................KDAWWK",
    "................................................KBAWWK",
    "...............................................KDSCWWK",
    "...............................................KBACWWK",
    "...............................................KSACWWK",
    "..............................................KDSACWWK",
    "..............................................KBACWWK.",
    ".............................................KDSACWWK.",
    "............................................KDBAACWWK.",
    "............................................KDSACCWWK.",
    "...........................................KDBSACWWWK.",
    "...........................................KDSAACWWWK.",
    "..........................................KDBSACCWWWK.",
    ".........................................KDBSAACCWWK..",
    ".........................................KDBSAACWWWK..",
    "........................................KDBSAACCWWWK..",
    ".......................................KDBSAAACCWWWK..",
    "......................................KDDBSAACCWWWK...",
    "......................................KDBSAAACCWWWK...",
    ".....................................KDBSAAACCWWWWK...",
    "....................................KDBSSAAACCWWWK....",
    "...................................KDBBSAAACCWWWWK....",
    "..................................KDBBSAAACCCWWWK.....",
    ".................................KDBBSAAAACCWWWWK.....",
    "................................KDBBSAAAACCWWWWWK.....",
    "..............................KKDBBSAAAACCCWWWWK......",
    "...........KK................KDDBBSAAAACCCWWWWK.......",
    "..........KFFK..............KDDBSSAAAAACCCWWWWK.......",
    ".........KGGFFK...........KKDBBSSAAAAACCCWWWWK........",
    "........KOOGGFFK........KKDBBSSAAAAAACCCWWWWK.........",
    "........KOOOGGFFK.....KKDDBBSSAAAAAACCCWWWWWK.........",
    ".........KOOOGGFFK.KKKDBBBSSAAAAAACCCCWWWWWK..........",
    "..........KOOOGGFFKDDBBSSSAAAAAAACCCCWWWWWK...........",
    "...........KOOOGGFFBBSSSAAAAAAACCCCCWWWWWK............",
    "...........KPOOOGGFFSAAAAAAAAACCCCCWWWWKK.............",
    ".........KKPPROOOGGFFAAAAAAACCCCCWWWWWK...............",
    "........KPMPRRROOOGGFFAACCCCCCCWWWWWKK................",
    ".......KPPPMRREEOOOGGFFCCCCCCWWWWWKK..................",
    "......KMPPRRMEEEWOOOGGFFWWWWWWWKKK....................",
    "....KKPMMRREEMEKKKOOOGGFWKKKKKK.......................",
    "...KPPPRMMEEEMK...KOOOGKK.............................",
    "..KPMPRRRMEEEK....KYOOK...............................",
    ".KHHFHHEEEMKK....KYGJK................................",
    "KHFFYGGHEEK....KKYYJJK................................",
    "KHYWGGTHEK....KYYGJJK.................................",
    "KYYGGTOOKKKKKKYYGJJK..................................",
    "KHGGTOOHYYYYYYGGJJK...................................",
    "KHTTOOJHYYGGGGJJKK....................................",
    ".KHHJHHJJJJJJJKK......................................",
    "..KKKKKKKKKKKK........................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = -0.08 * pulse(t, 4, 18, 24, 38);
    tilt(weapon, 19, 51, ang);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const gx = Math.round(28 + k * 29);
      const gy = Math.round(48 - k * 39 + Math.sin(k * Math.PI) * 5);
      if (t % 2 === 0 || k > 0.7) shine(gx, gy, k > 0.8 ? 3 : 1, "W");
    }
    return canvas;
  };
})();
return scimitar_16bit;
},
function(){
const claymore_16bit = (() => {
  // クレイモア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    K: "#201729", S: "#788eb7", W: "#fffefb", d: "#2c2938",
    g: "#413e52", m: "#5f5d74", n: "#5c3322", s: "#86869e",
    u: "#844b2b", w: "#3a2224"
  };

  const sword = { x: 6, y: 8, rows: [
    ".........................................................K.",
    ".......................................................KKCK",
    ".....................................................KKWCK.",
    "...................................................KKWWCCK.",
    ".................................................KKWWWCCK..",
    "................................................KWWCACCCK..",
    "...............................................KWCCAASCK...",
    "..............................................KWCAAASDBK...",
    ".............................................KWCAAASDBK....",
    "............................................KWCAAASSDBK....",
    "...........................................KWCAAASSDBK.....",
    "..........................................KWCAAASSDBK......",
    ".........................................KWCAAASSDBK.......",
    "..............KKK.......................KWCAAASSDBK........",
    ".............KsssK.....................KWCAAASSDBK.........",
    "............KssssgK...................KWCAAASSDBK..........",
    "...........KssCKgggK.................KWCAAASSDBK...........",
    "...........KssKKKggK...............KKWCAAASSDBK............",
    "...........KssgKgggK..............KWWCAAASSDBK.............",
    "............KggggggK.............KWWCAAASSDBK..............",
    ".............KgggggK............KWWCAAASSDBK...............",
    "..............KssmgK...........KWWCAAASSDBK................",
    "..............KssmggK.........KWWCAAASSDBK.................",
    "...............KsmggK........KWWCAAASSDBBK.................",
    "...............KsmggK.......KWWCAAASSDBBK..................",
    "...............KssmgK......KWWCAAASSDBBK...................",
    "................KsmggK....KWWCAAASSDBBK....................",
    "................KsmggK...KWWCAAASSDBBK.....................",
    "................KssmgK..KWWCAAABSDBBK......................",
    "................KssmgK.KWWCAAABSDBBK.......................",
    ".................KsmggKWWCAAABSDBBK........................",
    ".................KsmggWWCAAABSDBBK.........................",
    ".................KssmgCCAAABSDBBK..........................",
    ".................KssmggAAABSDBBK...........................",
    "..................KssssAABSDBBK............................",
    ".................KWssssgBSDBBK.............................",
    "................KWssAsgggsDBK..............................",
    ".................KsssggggssssKKKK..........................",
    "................KussgggggmmmsssssKKKK...KKK................",
    "...............KuungggggggggmmmssssssKKKsssK...............",
    "..............KuunnngggBKggggggmmmmssssssssgK..............",
    ".............KuwnnnnnKBK.KKKKggggggmmmssCKgggK.............",
    "............KuunwnnnK.K......KKKKgggggssKKKggK.............",
    "...........KuunnnwnK.............KKKggssgKgggK.............",
    "..........KwunnnnnK.................KKKgggggK..............",
    ".........KuuwnnnnK.....................KgggK...............",
    "........KuunnwnnK.......................KKK................",
    ".......KuunnnnwK...........................................",
    "......KuwnnnnnK............................................",
    ".....KuunwnnnK.............................................",
    "..KKKuunnnwnK..............................................",
    ".KdddddnnnnK...............................................",
    "KdmmmmgdnnK................................................",
    "KdmAsggdnK.................................................",
    "KdmsssgdK..................................................",
    "KdmgsggdK..................................................",
    "KdgggggdK..................................................",
    ".KdddddK...................................................",
    "..KKKKK...................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = 0.06 * Math.sin(t * Math.PI / 24);
    tilt(sword, 21, 51, ang);
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const sx = Math.round(28 + k * 33);
      const sy = Math.round(44 - k * 33);
      shine(sx - 1, sy - 1, (k > 0.82 ? 2 : 1), "W");
      dot(sx + 1, sy + 1, "C");
    }
    return canvas;
  };
})();
return claymore_16bit;
},
function(){
const broadsword_16bit = (() => {
  // ブロードソード　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", H: "#883b20",
    J: "#ad531d", K: "#201729", M: "#7a1536", O: "#d97a12",
    R: "#f33743", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", a: "#233b7a", b: "#2c62bd", c: "#4498eb",
    e: "#7fd4ff", j: "#512131", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b", w: "#3a2224", z: "#182147"
  };

  const sword = { x: 7, y: 9, rows: [
    "...................................................K.",
    ".................................................KKCK",
    "..............................................KKKWCK.",
    "............................................KKWWWCCK.",
    ".........................................KKKWCWWCCK..",
    "........................................KWWCCCACCCK..",
    ".......................................KWCCCAACSCCK..",
    "......................................KWCCCAACSDDK...",
    ".....................................KWCCCAACSSDBK...",
    "....................................KWCCAAACSSDDK....",
    "...................................KWCCAWACSSDDBK....",
    "..................................KWCCAWBDSSDDDBK....",
    ".................................KWCCAWBDDSSDDBK.....",
    "................................KWCCAWBDDSSDDBK......",
    "...............................KWCCAWBDDSSDDBK.......",
    "..............................KWCCAWBDDSSDDBK........",
    ".............................KWCCAWBDDSSDDBK.........",
    "............................KWCCAWBDDSSDDBK..........",
    "...........................KWCCAWBDDSSDDBK...........",
    "..........................KWCCAWBDDSSDDBK............",
    ".........................KWCCAWBDDSSDDBK.............",
    "........................KWCCAWBDDSSDDBK..............",
    ".......................KWCCAWBDDSSDDBK...............",
    "......................KWCCAWBDDSSDDBK................",
    ".....................KWCCAWBDDSSDDBK.................",
    "...................KKWCCAWBDDSSDDBK..................",
    ".........KK.......KWWCCAWBDDSSDDBK...................",
    "........KYYK.....KWWCCAWBDDSSDDBK....................",
    ".......KHYYFK...KWWCCAWBDDSSDDBK.....................",
    "......KHHHGFFK.KWWCCAWBDDSSDDBK......................",
    "......KHHOOGFFKWWCCAWBDDSSDDBK.......................",
    ".......KJJOOGFFWCCAWBDDSSDDBK........................",
    "........KJJOOGFFCAWBDDSSDDBK.........................",
    ".........KJJOOGFFAADDSSDDBBK.........................",
    "..........KJJOFFYGGSSSDDBBK..........................",
    "...........KJJFYGGTSSDDBBK...........................",
    "...........KzFYGGTOJDDBBK............................",
    "..........KezzGGTOJFFBBK.............................",
    ".........KeeezTTOJJGFFK..............................",
    "........KzeecczzJJOOGFFK.............................",
    ".......KeezccbbzzJJOOGFFK............................",
    "......KeeeczbbbbKKJJOOGFFK...........................",
    ".....KzzeccbzbbK..KJJOOGYYK..........................",
    "....KeezzcbbbzK....KJJOHYYK..........................",
    "..KKeeeczzbbbK......KJHHHK...........................",
    ".KHHFHHcbzzbK........KHHK............................",
    "KHFYYGGHbbzK..........KK.............................",
    "KHYWGGTHbbK..........................................",
    "KYYGGTTObK...........................................",
    "KHGGTOOHK............................................",
    "KHTTOOJHK............................................",
    ".KHHOHHK.............................................",
    "..KKKKK.............................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const ang = 0.05 * Math.sin(t * Math.PI / 22);
    tilt(sword, 21, 47, ang);
    if (t >= 6 && t <= 28) {
      sheen(sword, 22 + (t - 6) * 2.4, -0.65, 3.8, function(ch, d) {
      if (ch === "K" || ch === "j" || ch === "H" || ch === "J" || ch === "n" || ch === "w" || ch === "u" || ch === "t" || ch === "M" || ch === "E" || ch === "R" || ch === "a" || ch === "z") return null;
      return d < 1.8 ? "W" : (d < 3.4 ? "C" : null);
    });
    }
    return canvas;
  };
})();
return broadsword_16bit;
},
function(){
const holysword_16bit = (() => {
  // 聖剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    G: "#ffc523", H: "#883b20", J: "#ad531d", K: "#201729",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", a: "#233b7a", b: "#2c62bd", c: "#4498eb",
    e: "#7fd4ff", i: "#ccf3ff", z: "#182147"
  };

  const sword = { x: 6, y: 8, rows: [
    "........................................................K.",
    "......................................................KKCK",
    "....................................................KKWCK.",
    ".................................................KKKWWCCK.",
    "...............................................KKWWWWCCK..",
    ".............................................KKWWWCCCCCK..",
    "............................................KWWWWCCWACK...",
    "...........................................KWWWCCCWASBK...",
    "..........................................KWWWCCCWASSBK...",
    ".........................................KWWWCCWWASSBK....",
    "........................................KWWWCCWWAASBBK....",
    ".......................................KWWWCCWWAASSBK.....",
    "......................................KWWWCCWWAASSBBK.....",
    ".....................................KWWWCCWWAASSBBK......",
    "....................................KWWWCCWWAASSBBK.......",
    "...................................KWWWCCWWAASSBBK........",
    "..................................KWWWCCWWAASSBBK.........",
    ".................................KWWWCCWWAASSBBK..........",
    "................................KWWWCCWWAASSBBK...........",
    "...............................KWWWCCWWAASSBBK............",
    ".........K....................KWWWCCWWAASSBBK.............",
    "........KGK..................KWWWCCWWAASSBBK..............",
    "....KKKKYGGK................KWWWCCWWAASSBBK...............",
    "...KOOOOOYGOKK.............KWWWCCWWAASSBBK................",
    "...KGGGGGYYGOOK...........KWWWCCWWAASSBBK.................",
    "...KFFFFFFYGGOOK.........KWWWCCWWAASSBBK..................",
    "....KKKKKFFYGGOOK.......KWWWCCWWAASSBBK...................",
    ".........KFYGGOOK......KWWWCCWWAASSBBK....................",
    "..........KFYGGOOK....KWWWCCGWAASSBBK.....................",
    "...........KYYGGOOK..KWWWCCGGGASSBBK......................",
    "............KYGGOOKKKWWWCCGGGASSBBK.......................",
    "............KYYGGOOWWWWCCGGGASSBBK........................",
    ".............KYGGGOOWWCCGGGASSBBK.........................",
    ".............KYYGGOOWCCGGGASSBBK..........................",
    "..............KYYGFFYCGGGASSBBK...........................",
    "..............KFFFFYYGGGASSBBK............................",
    "..............KFFFieeGTYYSBBK.............................",
    "..............KFFiieecTOYYYK..............................",
    "..............KFYeeeccOOGYYYK.............................",
    ".............KWYGeeccbOJJGGYYK............................",
    "............KWWWGGccbJJYYYGYYK............................",
    "...........KSWWCTTOOJJJOOYYGYYK...........................",
    "..........KWSSCCCAOJJKBOOOYYYYYK..........................",
    ".........KWWWSSCAAAKK.KKOOOOYYYK..........................",
    "........KSWWCCSSAAK.....KKOOOOYYK.........................",
    ".......KWWSCCCASSK........KKOOOYYK........................",
    "......KWWWCSCAAAK..........KJJOOOYKK......................",
    ".....KSSWCCCSAAK............KJJGOOYYK.....................",
    "....KWWSSCCAASK..............KJGYOOOYK....................",
    "..KKWWWCSSAAAK...............KJJGYKOK.....................",
    ".KHFYYHCCSSAK.................KJGYKK......................",
    "KHFYYGGHAASK..................KJJGYK......................",
    "KFYiGGTTAAK....................KJGYK......................",
    "KYYGcTTOAK.....................KJJYK......................",
    "KYGGTOOJK.......................KKK.......................",
    "KHTTOOJHK.................................................",
    ".KHOOJHK..................................................",
    "..KKKKK..................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(sword);
    // Blue gem pulsing glow
    const gp = pulse(t, 2, 12, 16, 28);
    if (gp > 0.25) {
      const gx = 25, gy = 46;
      dot(gx, gy, gp > 0.65 ? "W" : "i");
      dot(gx - 1, gy - 1, "W");
      if (gp > 0.55) {
        dot(gx + 1, gy, "e");
        dot(gx, gy + 1, "c");
        shine(gx, gy, gp > 0.8 ? 3 : 2, gp > 0.8 ? "i" : "e");
      }
    }
    // Dazzling light band racing to tip
    if (t >= 10 && t <= 34) {
      sheen(sword, 24 + (t - 10) * 2.5, -1.0, 5.0, function(ch, d) {
        if (ch === "K" || ch === "H" || ch === "J" || ch === "a" || ch === "b" || ch === "z") return null;
        return d < 2.2 ? "W" : "F";
      });
    }
    if (t >= 28 && t <= 40) {
      shine(61, 10, Math.round(4 * pulse(t, 28, 33, 35, 40)), "W");
    }
    return canvas;
  };
})();
return holysword_16bit;
},
function(){
const darkblade_16bit = (() => {
  // 魔剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", K: "#201729", P: "#ff7f7d", R: "#f33743",
    W: "#fffefb", d: "#2c2938", g: "#413e52", h: "#8b43d6",
    l: "#c47dff", m: "#5f5d74", p: "#32194f", s: "#86869e",
    v: "#5a2896", x: "#f0d4ff"
  };

  const sword = { x: 6, y: 8, rows: [
    ".......................................................KK.",
    "....................................................KKKllK",
    "..................................................KKlllllK",
    "...............................................KKKmlllllK.",
    ".............................................KKmmmggllllK.",
    "............................................KmmmmggddlllK.",
    "...........................................KmmmgggdddplK..",
    ".......................................K...KmmgggdddpppK..",
    "......................................KmKKKmmgggddddppK...",
    ".....................................KmmmmmmgggddddpppK...",
    "....................................KmmmmgmgggddddppppK...",
    ".....................................KmmgggggvdddppppK....",
    ".....................................KmggggvvvvdpppppK....",
    ".....................................KmmggllvvdpppppK.....",
    "................................K...KmmggvlllvppppKK......",
    "...............................KmKKKmmgggvvlldpppK........",
    "..............................KmmmmmmgggvvvvdppppK........",
    ".............................KmmmmgmgggvvvdppppppK........",
    ".............................KmmggggggllvdppppppppK.......",
    "..............................KgggggvvlldppppppppK........",
    ".............................KmmgggvvvvdppppKKKpK.........",
    "..........KKK...........K....KmgggvvvvvppppK...K..........",
    ".........KgssK.........KmK.KKmmgggvvvvdpppK...............",
    "........KdggssK.......KmmmKmmmgggllvvdppppK...............",
    "........KddgssK......KmmmmgmggggvllddpppppK...............",
    "........KdddgssK.....KmmmggggggvvvdppppppppK..............",
    ".........KddggssK.....KmggggggvvvdppppppppK...............",
    ".........KdddgssK.....KmggggllvvdpppppKppK................",
    "..........KddggssK....KmgggvllldppppKK.KK.................",
    "..........KdddggssK.KKmmggvvvlldpppK......................",
    "...........KddggsssKmmmgggvvvvdppppK......................",
    "...........KdddggssmmggggvvvvdppppK.......................",
    "............KddggsssggggllvdpppppppK......................",
    "............KdddggsssggvlldpppppppppK.....................",
    ".............KddggmmmgddvdpppppppppK......................",
    ".............KdddmmmmmdddppppKKKppK.......................",
    ".............KddmmPRRdddppppK...KK........................",
    "..............KmmPPRREddspppK.............................",
    "..............KmmRRREEddsspK..............................",
    ".............KmmmRREEEddssssK.............................",
    "............KmmmmdEEEddggssssK............................",
    "...........KpmmdddddddddgggsssKK..........................",
    "..........KmppdddddddddddgggssssK.........................",
    ".........KmmmppddddKKddddddgggsssKK.......................",
    "........KpmmddppddK..KKKdddddgggsssK......................",
    ".......KmmpddddppK......KKdddddggsssK.....................",
    "......KmmmdpddddK.........KKdddddggsK.....................",
    ".....KppmdddpddK............KKddddggK.....................",
    "....KmmppddddpK...............KKdddK......................",
    "..KKmmmdppdddK..................KKK.......................",
    ".KmmmmmddppdK.............................................",
    "KmmmmmddddpK..............................................",
    "KmmRRRddddK...............................................",
    "KmmRRRdddK................................................",
    "KmmRRRddK.................................................",
    "KmddddddK.................................................",
    ".KdddddK..................................................",
    "..KKKKK..................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    // Tremble near tip / subtle shake
    const tremble = (t >= 18 && t <= 26 && t % 2 === 0) ? 1 : (t >= 34 && t <= 38 && t % 2 === 1 ? -1 : 0);
    paint(sword, tremble, 0);
    const runes = [[32,39],[36,35],[40,31],[44,27],[48,23],[52,19]];
    for (let i = 0; i < runes.length; i++) {
      const [rx, ry] = runes[i];
      const wave = Math.sin((t * 2 * Math.PI / 48) - i * 0.9);
      const col = wave > 0.55 ? "x" : (wave > 0.05 ? "l" : (wave > -0.45 ? "h" : "v"));
      dot(rx + tremble, ry, col);
      dot(rx + 1 + tremble, ry, wave > 0.45 ? "l" : "h");
      dot(rx + tremble, ry - 1, wave > 0.45 ? "l" : "h");
    }
    // Red gem blink
    const gp = pulse(t, 6, 12, 14, 22) + pulse(t, 30, 34, 36, 42);
    if (gp > 0.2) {
      dot(25 + tremble, 46, gp > 0.6 ? "W" : "P");
      dot(24 + tremble, 45, "P");
      if (gp > 0.7) shine(25 + tremble, 46, 2, "P");
    }
    return canvas;
  };
})();
return darkblade_16bit;
},
function(){
const odachi_16bit = (() => {
  // 大太刀　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    G: "#ffc523", J: "#ad531d", K: "#201729", O: "#d97a12",
    S: "#788eb7", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    d: "#2c2938", m: "#5f5d74"
  };

  const katana = { x: 4, y: 8, rows: [
    ".............................................................K.",
    "............................................................KAK",
    "...........................................................KSK.",
    ".........................................................KKSWK.",
    "........................................................KBSWWK.",
    ".......................................................KBSCWK..",
    "......................................................KBSAWWK..",
    ".....................................................KBSACWWK..",
    "....................................................KBSAAWWK...",
    "...................................................KBSAACWWK...",
    "..................................................KBSAACWWK....",
    ".................................................KBBSAAWWK.....",
    ".................................................KBSAAWWWK.....",
    "................................................KBSACWWWK......",
    "...............................................KBSACWWWK.......",
    "..............................................KBSAWWWWK........",
    ".............................................KBSACWWWK.........",
    "............................................KBSACWWWK..........",
    "...........................................KBSAACWWK...........",
    "..........................................KBSAACWWK............",
    ".........................................KBSAAAWWK.............",
    "........................................KBSAACWWWK.............",
    ".......................................KBSACCWWWK..............",
    "......................................KBSACWWWWK...............",
    ".....................................KBSACWWWWK................",
    "....................................KBSACWWWWK.................",
    "...................................KBSAAWWWWK..................",
    "..................................KBSAACWWWK...................",
    "................................KKBSAACWWKK....................",
    "...............................KBBSAACWWK......................",
    "..............................KBBSAACWWK.......................",
    ".............................KBSSCCWWWK........................",
    "............................KBSACWWWWK.........................",
    "..........................KKBSACWWWWK..........................",
    ".................K.......KBBSACWWWWK...........................",
    "................KFK....KKBBSAACWWWK............................",
    "...............KGFFK..KYBSSAACWWKK.............................",
    "..............KOOGFFKKYYYAAACWWK...............................",
    "..............KOOOGFFYYYGGCWWWK................................",
    "...............KOOOGFFYGGOWWWK.................................",
    "................KOOGGFFGOOOKK..................................",
    "................KOOOGGFFOOOK...................................",
    "...............KKmOOOGGFFKK....................................",
    "..............KmmmdOOOGFFK.....................................",
    ".............KmmmdddOOOGFFK....................................",
    "............KmmdFddddOOOGFFK...................................",
    "...........KmmdCFFddKKOOGGFK...................................",
    "..........KmmddddddK..KOOGK....................................",
    ".........KmmFdddddK....KOK.....................................",
    "........KmmCFFddKK......K......................................",
    "......KKmmddCFdK...............................................",
    ".....KmmFdddddK................................................",
    "....KmmdFFdddK.................................................",
    "...KmmddCFddK..................................................",
    "..KmmddddddK...................................................",
    ".KFYYFddddK....................................................",
    "KFYGGTFddK.....................................................",
    "KYGGTOdKK......................................................",
    "KGGTOJK........................................................",
    ".KTOJK.........................................................",
    "..KKK.........................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.2);
    paint(katana, 0, dy);
    if (t >= 6 && t <= 34) {
      const k = (t - 6) / 28;
      const sx = Math.round(28 + k * 36);
      const sy = Math.round(46 - k * 36 + Math.sin(k * Math.PI) * 3);
      dot(sx, sy + dy, "W");
      dot(sx + 1, sy - 1 + dy, "W");
      dot(sx - 1, sy + 1 + dy, "C");
      if (k > 0.85) shine(sx, sy + dy, 3, "W");
    }
    return canvas;
  };
})();
return odachi_16bit;
},
function(){
const halberd_16bit = (() => {
  // ハルバード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", S: "#788eb7", W: "#fffefb",
    Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const pole = { x: 5, y: 7, rows: [
    "............................................................K.",
    "...........................................................KWK",
    ".........................................................KKWK.",
    "........................................................KWWK..",
    ".......................................................KCCBK..",
    ".....................................................KKCCDK...",
    ".............................KK.....................KWCCDK....",
    "...........................KKWCK...................KWCCDK.....",
    "..........................KWWCCCK................KKCACDBK.....",
    "........................KKWWCCCCK...............KWCACSBK......",
    ".......................KWWWCCCCCAK.............KWCACSDK.......",
    ".......................KWWCCCCCAAAK..........KKWCACSDK........",
    ".......................KWWCCCCAAAAK.........KCWCACSDBK........",
    "......................KWWCCCCAAAAASK.......KCCCACSDBK.........",
    "......................KWWCCCCAAAASSKK.....KCCCSSSDBK..........",
    ".....................KWWWCCCAAAAASSSSKK..KCCCSSDDBK...........",
    ".....................KWWCCCCAAAASSSSSSSKKCCCSSDDDDK...........",
    "....................KWWWCCCCAAAASSSSSSBBCCCSYDDDDK............",
    "....................KWWWCCCCAAAASSSSSBBCCCSSDDDDKKK...........",
    "...................KWWWWCCCCAAAASSSSBBCCCSGDDDDBBBBK..........",
    "....................KWWWCCCAAAASSSSBBCCCSSDDDDBBBBBBK.........",
    "....................KWWWCCCCAAAASSBBCCCSSDDDDBBBBBBBBK........",
    "....................KWWWCCCCAAAASBBBfCSSDDDDSSBBBBBBBCK.......",
    ".....................KWWCCCCAAAABBBfftSDDDDKKKKKKBBBCCCK......",
    ".....................KWWCCCCAAAABBffttuDDDK......KKCCCCWK.....",
    ".....................KWWWCCCAAAAAffttuuuDK.........KCCWWWK....",
    "......................KWWCCCCAAAAfttuuuKK...........KWWWWK....",
    "......................KWWCCCCAAAAAtuuuK..............KKKK.....",
    "......................KWWWCCCCAAAAuuuK........................",
    "......................KWWWCCCCCAAAnnK.........................",
    ".......................KKKWCCCCCAnnK..........................",
    "..........................KfCCCCCnK...........................",
    ".........................KffttCCCK............................",
    "........................KffttunnK.............................",
    ".......................KffttunnK..............................",
    "......................KffttunnK...............................",
    ".....................KffttunnK................................",
    "....................KffttunnK.................................",
    "...................KffttunnK..................................",
    "..................KffttunnK...................................",
    ".................KffttunnK....................................",
    "................KffttunnK.....................................",
    "...............KffttunnK......................................",
    "..............KffttunnK.......................................",
    ".............KffttunnK........................................",
    "............KffttunnK.........................................",
    "...........KffttunnK..........................................",
    "..........KffttunnK...........................................",
    ".........KffttunnK............................................",
    "........KffttunnK.............................................",
    ".......KffttunnK..............................................",
    "......KffttunnK...............................................",
    ".....KffttunnK................................................",
    "....KffttunnK.................................................",
    "...KAAttunnK..................................................",
    "..KAAABunnK...................................................",
    ".KAAABBBnK....................................................",
    "KAAABBBBK.....................................................",
    "KAABBBBK......................................................",
    ".KBBBBK.......................................................",
    "..KBBK........................................................",
    "...KK........................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = -0.06 * pulse(t, 4, 18, 24, 38);
    tilt(pole, 13, 60, ang);
    if (t >= 12 && t <= 23) {
      shine(31, 21, Math.round(2.5 * pulse(t, 12, 16, 18, 23)), "W");
    }
    if (t >= 26 && t <= 36) {
      shine(63, 10, Math.round(2.5 * pulse(t, 26, 30, 32, 36)), "W");
    }
    return canvas;
  };
})();
return halberd_16bit;
},
function(){
const battleaxe_16bit = (() => {
  // 戦斧　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", S: "#788eb7", W: "#fffefb",
    Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b", w: "#3a2224"
  };

  const axe = { x: 7, y: 14, rows: [
    "...........................................KK..........",
    "..........................................KWWK.........",
    "......................KKKKK.........K...KKWWWWK........",
    ".....................KCCCCAK.......KAK.KfAAWWWWK.......",
    "......................KCCCAAK.....KAAAKfAAABWWWK.......",
    "......................KCCCAAAK...KAAAAAAAABBBWCKK......",
    ".......................KAAAAABK.KAAAAAAAABBBBCCCCK.....",
    ".......................KAAAAABBKAAAAASAABBBBACCCCCK....",
    "........................KAAAABBAAAAASSSBBBBAAACCCCWK...",
    ".........................KAAABAAAAASYSDDBBDAAACCCCWK...",
    "..........................KAAAAAAASSSDDDDDAAAAACCCCWK..",
    "...........................KAAAAASSSDDDDDSAAAAACCCCWWK.",
    "..........................KAAAAASGSDDDDDSSAAAAACCCCWWK.",
    "...........................KAAASSSDDDDDSSSAAAAACCCCWWWK",
    "............................KASSSDDDDDSSSSAAAAACCCCWWWK",
    "...........................KffSSDDDDDBSSSSAAAAACCCCWWWK",
    "..........................KffftDDDDDBBSSSSAAAAACCCCWWWK",
    ".........................KfffttuDDDBBBSSSSAAAAACCCCWWWK",
    "........................KfffttuuuDBBBSSSSSAAAAACCCCWWWK",
    ".......................KfffttuuuuKBBBSSSSSAAAAACCCCWWWK",
    "......................KfffttuuuuKKBBSSSSSAAAAAACCCCWWWK",
    ".....................KfffttuuuuK.KBBSSSSSAAAAACCCCWWWK.",
    "....................KfffttuuuuK..KSSSSSSAAAAAACCCCWWWK.",
    "...................KfffttuuuuK...KSSSSSAAAAAACCCCCWWWK.",
    "..................KfffttuuuuK....KSSSSSAAAAAACCCCWWWWK.",
    ".................KuufttuuuuK.....KSSSAAAAAAACCCCCWWWWK.",
    "................KuwuntuuuuK......KSSAAAAAAACCCCCWWWWWK.",
    "...............KuuuwnnuuuK.......KAAAAAAAAACCCCCWWWWK..",
    "..............KwuunnwnnuK........KAAAAAAAACCCCCWWWWK...",
    ".............KuwwnnnnwnK.........KAAAAAACCCCCCWWWWK....",
    "............KuuuwwnnnnK..........KAAAAACCCCCCWWWWK.....",
    "...........KwuunnwwnnK...........KAAACCCCCCCWWWWK......",
    "..........KuwwnnnnwwK...........KAACCCCCCCCWWWWK.......",
    ".........KuuuwwnnnnK............KCCCCCCCCCWWWWK........",
    "........KwuunnwwnnK.............KCCCCCCCWWWWWK.........",
    ".......KuuwnnnnwwK..............KCCCCCWWWWWWK..........",
    "......KuuunwnnnnK................KKKKKKKKKKK...........",
    ".....KwwunnnwnnK.......................................",
    "....KuuwwnnnnwK........................................",
    "...KuuunwwnnnK.........................................",
    "..KAAAnnnwwnK..........................................",
    ".KAAAABnnnwK...........................................",
    "KAAAABBBnnK............................................",
    "KAAABBBBnK.............................................",
    "KAABBBBBK..............................................",
    ".KBBBBBK...............................................",
    "..KBBBK................................................",
    "...KKK................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + -4, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -4 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -4 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const ang = -0.09 * pulse(t, 4, 16, 22, 34);
    tilt(axe, 16, 52, ang);
    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      const sx = Math.round(53 + Math.sin(k * Math.PI) * 7 - k * 2);
      const sy = Math.round(21 + k * 24);
      dot(sx, sy, "W");
      if (k > 0.35 && k < 0.65) shine(sx, sy, 2, "W");
    }
    return canvas;
  };
})();
return battleaxe_16bit;
},
function(){
const greataxe_16bit = (() => {
  // 両手大斧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    s: "#86869e"
  };

  const axe = { x: 6, y: 7, rows: [
    "..........................................................K.",
    "........................................................KKWK",
    ".......................................................KWWK.",
    "....................KKKK...........................KKKKAWWK.",
    ".................KKKCCCCK.........................KmmAABBK..",
    ".............KKKKWCCCCCCK........................KmmAABBK...",
    "............KWWWWCCCCCCCAK......................KmAAABBBK...",
    "............KWWWWCCCCCCAAK.....................KAAAABBBdK...",
    "...........KWWWWCCCCCCAAAAK...................KmmAABBBddK...",
    "..........KWWWWCCCCCCAAAAAK..................KmmmgBBBBdK....",
    "..........KWWWWCCCCCAAAAAAAK................KmmmggdBBdK.....",
    ".........KWWWWCCCCCAAAAAAAAK...............KmmmggdddBK......",
    "........KWWWWCCCCCAAAAAAAASSK.............KmmmggddddK.......",
    "........KWWWWCCCCCAAAAAAASSSK............KmmmggddddK........",
    ".......KWWWWWCCCCAAAAAAASSSSK...........KmmmggddddK.........",
    "......KWWWWWCCCCCAAAAAAASSSSSK.........KmmmggddddK..........",
    ".....KWWWWWWCCCCAAAAAAASSSSSSBK...KKKKKmmmggddddK...........",
    "......KWWWWWCCCCAAAAAAASSSSSBBBKKKDDDDDmmggddddK............",
    "......KWWWWCCCCCAAAAAASSSSSSBBBKDDDsssDDDgddddK.............",
    "......KWWWWCCCCCAAAAAASSSSSBBBBDDssssssBDDdddK..............",
    "......KWWWWCCCCCAAAAAASSSSSBBBBDsGssssBGBDddK...............",
    "......KWWWWCCCCAAAAAAASSSSSBBBDDsssssBBBBDDK................",
    "......KWWWWCCCCAAAAAAASSSSSBBBDssssFYBBBBBDK................",
    "......KWWWWCCCCAAAAAASSSSSBBBBDssssBGBBBBBDK................",
    "......KWWWWCCCCAAAAAAASSSSSBBBDsssBBBBBBBBDK................",
    "......KWWWWCCCCAAAAAAASSSSSBBBDDsBBBBBBBBDDK................",
    "......KWWWWCCCCCAAAAAASSSSSBBmmDBGBBBBBGBDK.................",
    "......KWWWWCCCCCAAAAAASSSSSBmmmDDBBBBBBBDDK.................",
    ".......KWWWCCCCCAAAAAASSSSSmmmggDDDBBBDDDKK.................",
    "........KWWWCCCCAAAAAAASSKmmmggdddDDDDDBBBBK................",
    ".........KWWCCCCAAAAAAASKmmmggddddBBBBBBBBBBK...............",
    "..........KWCCCCCAAAAAAKmmmggddddBBBBBBBBBBSSKKK............",
    "...........KWCCCCAAAAKKmmmggddddBBBBBBBBBSSSSSSSKK..........",
    "............KCCCCCAAKKmmmggddddSSSSSBSSSSSSSSSSSAAKK........",
    ".............KCCCCKKKmmmggddddSSSSSSSSSSSSSSSSSAAAAAKK......",
    "..............KCCK.KmmmggddddKSSSSSSSSSSSSSSSSAAAAAAAAKK....",
    "...............KK.KmmmggddddKSSSSSSSSSSSSSSSAAAAAAAAACCCK...",
    ".................KmmmggddddKAAASSSSSSSSSSSAAAAAAAAAACCCCK...",
    "................KmmmggddddKKAAAAAAAASAAAAAAAAAAAAAACCCCCK...",
    "...............KmmmggddddKKAAAAAAAAAAAAAAAAAAAAAAACCCCCCK...",
    "..............KmmmggddddKKAAAAAAAAAAAAAAAAAAAAAAACCCCCCK....",
    ".............KmmmggddddK.KAAAAAAAAAAAAAAAAAAAAAACCCCCCCK....",
    "............KmmmggddddK.KCCAAAAAAAAAAAAAAAAAAACCCCCCCCWK....",
    "...........KmmmggddddK.KCCCCCAAAAAAAAAAAAAAACCCCCCCCWWK.....",
    "..........KmmmggddddK.KCCCCCCCCCCCAAAAACCCCCCCCCCCCWWWK.....",
    ".........KmmmggddddK...KKCCCCCCCCCCCCCCCCCCCCCCCCWWWWWK.....",
    "........KmmmggddddK......KCCCCCCCCCCCCCCCCCCCCCCWWWWWK......",
    ".......KmmmggddddK........KWCCCCCCCCCCCCCCCCCWWWWWWWK.......",
    "......KmmmggddddK..........KWWWCCCCCCCCCCCWWWWWWWWWK........",
    ".....KmmmggddddK............KWWWWWWWWWWWWWWWWWWWWKK.........",
    "....KmmmggddddK..............KWWWWWWWWWWWWWWWWWWK...........",
    "..KKmmmggddddK................KWWWWWWWWWWWWWWWKK............",
    ".KFFFYGgddddK..................KWWWWWWWWWWWWWK..............",
    "KFFFYGGTdddK....................KKKKKKKKKKKKK...............",
    "KFYYGGTTddK.................................................",
    "KYYGGTOOdK..................................................",
    "KYGGTOOJK...................................................",
    "KGTTOOJJK...................................................",
    ".KTOJJJK....................................................",
    "..KKKKK....................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.4);
    paint(axe, 0, dy);
    if (t >= 4 && t <= 22) {
      sheen(axe, 22 + (t - 4) * 2.0, 0.35, 3.5, function(ch, d, x, y) {
        if (x + y > 68 || ch === "K" || ch === "G" || ch === "Y" || ch === "F" || ch === "O" || ch === "J") return null;
        return d < 1.7 ? "W" : "C";
      }, 0, dy);
    }
    if (t >= 24 && t <= 42) {
      sheen(axe, 40 + (t - 24) * 2.0, 0.35, 3.5, function(ch, d, x, y) {
        if (x + y < 74 || ch === "K" || ch === "G" || ch === "Y" || ch === "F" || ch === "O" || ch === "J") return null;
        return d < 1.7 ? "W" : "C";
      }, 0, dy);
    }
    return canvas;
  };
})();
return greataxe_16bit;
}
]);
