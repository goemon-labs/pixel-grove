window.pixelBatch("1501-16bit",[
function(){
const piggybank_16bit = (() => {
  // 豚の貯金箱　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#8b2442", P: "#ff827e",
    r: "#c93962", p: "#ff8293", u: "#ffbbbe"
  };

  const pig = { x: -4, y: -1, rows: [
    ".............................KKKK........KKK............",
    "...........................KKKKKKKKK...KKKKKK...........",
    "..........................KKKKMMKKKKKKKKKKMKK...........",
    ".......................KKKKKMMppMMMKKKKKMMMKK...........",
    "...................KKKKKKKKMMpWpppMMMKMMMMMKKK..........",
    "................KKKKKKKKpppMpppWWpppMMMMPMMMKK..........",
    "..............KKKKKKpuuuuuuMprrrppppMMMPPMMMKK..........",
    "............KKKKKuuuuuuKKKKMprrrrrrpMMrPPPMMKK..........",
    "...........KKKKuuuKKKKKKKKKMpprrrrrppMMprPMMKK..........",
    "..........KKKuuuuuKKKKKKMMMMMprrrrrppMMpprMMKK..........",
    "..........KKuuuuuuMMMMMuuuuuMprrrrrppMpppprMKK..........",
    "..K..KKKKKKKuuWWWuWuuuuuppppMprrrrppMpppppprKKK.........",
    ".KKKKKKKKKKuuWWWWWuuppppppppMpprrpppMppppppprKKK........",
    "KKpKKppppKKuWWWWWWWpppppppppMMprpppMppppppppprKKK.......",
    "KKpKKpKKpKKuuWWWWWppppppppppppMMppMpppWWKpppprrKK.......",
    "KKpKuuKKpKKpuuWWWpppppppppppppppMMpppKWWKKppprrKKKK.....",
    ".KKppKKppKKpuuuppppppppppppppppppppppKKKKKpppprKKKKKK...",
    "..KKpppKKKpppupppppppppppppppppppppppKKKKKpMMMrpppKKKK..",
    "...KKpKKKKKWWpppppppppppppppppppppppppKKKMMMMpuuupppKKK.",
    "....KKppppKKWpppppppppppppppppppppppppppMMMMuuWWWuuppKK.",
    ".....KKKKKKppppppppppppppppppppppppppppMMMMuuuuuuuuMpKKK",
    "......KKKKpppppppppppppppppppppppppuuuurrMMpuuuMuuMMMpKK",
    ".......KKMrpppppppppppppppppppppppprrrrrrrMpppMMMpMMMpKK",
    ".......KKKrrpppppppppppppppppppppppprrrrrMMpppMMMpMMMpKK",
    "........KKrrrpppppppppppppppppppppppppMMMMMrppMMMppMpKKK",
    "........KKMrrrpppppppppppppppppppppppppMMMMMpppMpppppKK.",
    "........KKKMrrrppppppppppppppppppppppppMMMMMMpppppppKKK.",
    ".........KKMMrrrrpppppppppppppppppppppppMMMMMMrpppKKKK..",
    ".........KKKMMrrrrrrpppppppppppppppppppppMMMMMMMKKKKK...",
    "..........KKKMMrrrrrrrrrppppppppppppppppppMMMMKKKKK.....",
    "...........KKrMMrrrrrruurrrrrrrrrrppppprrMMMMKKKK.......",
    "..........KKKrrMMMrrrrrruurrrrrrrrrrrrrMMMMMMKK.........",
    "..........KKMrpprMMMMrrrrrrrrrrrrrrrMMMMMMMMMKK.........",
    "..........KKMrpprrMMMMMMMrrrrrrrMMMMMMMMMMMMMKK.........",
    "..........KKMMpprrrMMMMMMMMMMMMMMMMMrrrMMMMMMKK.........",
    "..........KKMMpprrrMMMMMMMMMMMMMMrpprrrMMMMMMKK.........",
    "..........KKMMrrrrrMMMMMKKKKKKKKMMpprrMMMMMMKKK.........",
    "..........KKKMrrrMMMMMMKKKKKKKKKMMMMMMMKMMMKKK..........",
    "...........KKMMMMMMMKKKKK.....KKMMMMMMMKKKKKK...........",
    "...........KKKKKKKKKKKKK......KKKKKKKKKKKKKK............",
    "............KKKKKKKKK..........KKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 18, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sway = pulse(t, 3, 14, 17, 24) - .65 * pulse(t, 22, 29, 30, 38);
    tilt(pig, 24, 37, .095 * sway, 0, -Math.round(1.6 * Math.abs(sway)));
    if (t >= 40 && t <= 48) {
      const x = 10 + (t - 40) * 2;
      const y = 15 - Math.round((x - 10) * .18);
      shine(x, y, Math.min(2, t - 40, 48 - t));
    }
    return canvas;
  };
})();
return piggybank_16bit;
},
function(){
const latexballoon_16bit = (() => {
  // 風船　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a142a", W: "#fffefa", M: "#851437", E: "#bf1134",
    R: "#f92942", P: "#ff696d"
  };

  const rubber = { x: -19, y: -22, rows: [
    "..............KKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKK............",
    "........KKKKKKKRRRRREEKKKKKKK..........",
    ".......KKKKRRRRRRRRRRRRREEKKKKK........",
    ".....KKKKRRPPPPPRRRRRRRRRREEKKKK.......",
    "....KKKKPPPPPPPPPPPRRRRRRRREEEKKK......",
    "...KKKRPPPPPPPPPPPPPRRRRRRRRREEKKK.....",
    "...KKRPPPPPPPPPPPPPPPRRRRRRRRREEKKK....",
    "..KKKPPPWWWPPPPPPPPPPPRRRRRRRRPPEKKK...",
    ".KKKRPPWWWWWPPPPPPPPPPRRRRRRRRPPPEKKK..",
    ".KKRPPWWWWWWWPPRRRRRPPPRRRRRRRRPPEEKK..",
    ".KKRPPPWWWWWRRRRRRRRRRRRRRRRRRRPPPEKKK.",
    "KKKRPPWWWWWRRRRRRRRRRRRRRRRRRRRRPPEEKK.",
    "KKRRRPWWPPRRRRRRRRRRRRRRRRRRRRRRREEEKK.",
    "KKRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRPEEKKK",
    "KKRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRPEEEKK",
    "KKRRRWWPPRRRRRRRRRRRRRRRRRRRRRRRRPEEEKK",
    "KKRRRWWRPPRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKERRWWRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK",
    "KKKERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKKK",
    ".KKEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK.",
    ".KKMERRRRRRRRRRRRRRRRRRRRRRRRREEEEEMKK.",
    ".KKKEERRRRRRRRRRRRRRRRRRRRRRREEEEEEKKK.",
    "..KKMERRRRRRRRRRRRRRRRRRRRRRREEEEEMKK..",
    "..KKMMERRRRRRRRRRRRRRRRRRRRREEEEEMKKK..",
    "..KKKMMERRRRRRRRRRRRRRRRRRREEEPPMMKK...",
    "...KKMMMERRRRRRRRRRRRRRRRREEEPPPMKKK...",
    "...KKKMMMERRRRRRRRRRRRRRREEEPPPMMKK....",
    "....KKKMMMMERRRRRRRRRRREEEEEPPMMKKK....",
    ".....KKMMMMMMEERRRRREEEEEEEEMMMKKK.....",
    ".....KKKMMMMMEEEEEEEEEEEEPPPMMMKK......",
    "......KKKMMMMMEEEEEEEEEEEEEMMMKKK......",
    ".......KKKKMMMEEEEEEEEEEEEMMMKKK.......",
    "........KKKKMMMEEEEEEEEEMMMKKKK........",
    "..........KKKMMMMMEEEEMMMMKKKK.........",
    "...........KKKKMMMMMMMMMKKKK...........",
    "............KKKKMMMMMMMMKKK............",
    "..............KKKMMMMMKKKK.............",
    "..............KKMRRRMMMKK..............",
    ".............KKKMRRRMMMKKK.............",
    ".............KKMMMMMMMMMKK.............",
    ".............KKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 30, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = t * Math.PI / 24;
    const x = Math.round(3 * Math.sin(wave));
    const y = -Math.round(1.6 * Math.sin(wave + .4));
    for (const [width, color] of [[3, "K"], [1, "W"]]) {
      let u = x, v = y + 19;
      for (let k = 1; k <= 11; k++) {
        const i = x + Math.round(k * (.28 * Math.cos(wave - k / 5) - .3 * Math.sin(k / 2)));
        stroke(u, v, i, v + 1, width, color);
        u = i;
        v++;
      }
    }
    tilt(rubber, 0, 18, Math.sin(wave - .8) * .045, x, y);
    return canvas;
  };
})();
return latexballoon_16bit;
},
function(){
const coilspring_16bit = (() => {
  // コイルばね　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const coil = { x: -20, y: -5, rows: [
    "................KKKKKKKKKKKKKKKKKKKKK....",
    "............KKKKKDDDDDDDDBBBBBBBBBBKKKK..",
    ".........KKKKDDDDDDDDDDDDBBBBBBBBBKKKKKK.",
    ".......KKKDDDDDDDDDDDDDDDBBBBBBBBKSAAASK.",
    ".....KKKDDDDDDDDDDDBBBBBBBBBBBBBKKCWWAAKK",
    "....KKSSSSDDDDDDBBBBBBBBBBBBBBBBKKAAAAAKK",
    "...KKSSSSSDDDBBBBBBKKKKKKKKKKKKKKKAAAAAKK",
    "..KKSSSSSSDBBBBBKKKK............KKSAAASK.",
    "..KBSSSSSBBBBKKKK.................KKKKK..",
    ".KKKKKKSBBBKKK.....................KKK...",
    ".KKAAAKKBKKK.............................",
    "KKSAAASKKK...............................",
    "KKSAAAAKK................................",
    "KKSAAAASK................................",
    "KKSAAAAAKK............KKKKKKKKKK.........",
    ".KSSAAWWWKKK...KKKKKKKKBBBBBBBBKKKKKK....",
    ".KKSAAWWWWWKKKKKDDDDDDDDDBBBBBBBBBBBKKK..",
    "..KSSAWWWWWWWKKKKDDDDDDDDBBBBBBBBBKKKKKK.",
    "..KKSSSWWWWWWWWWKKKKKDDDDBBBBBBBKKKSSSKK.",
    "...KKSSSWWWWWWWWCCCCKKKKKKKKKKKKKSSSSSSKK",
    "....KKKSSSSWWWWWCCCCCCAAAAAAAAASSSSSSSSKK",
    "...KKSKKSSSSSSWWCCCCCCAAAAAAAAASSSSSSSSKK",
    "..KKSSSKKKKSSSSSSSCCCCAAAAAAAAASSSSSSSSK.",
    ".KKSSSSSSBKKKKSSSSSSSSSSSSSSSSSSSSSSSSKK.",
    ".KKKKKKSBBKKKKKKKKSSSSSSSSSSSSSSSSSKKKK..",
    "KKKAAAKKBKK......KKKKKKKKKKKKKKKKKKK.....",
    "KKSAAASKKK...............................",
    "KKSAAAAKK................................",
    "KKSAAAASK................................",
    "KKSAAAAAKKK.........KKKKKKKKKKKKKK.......",
    ".KSSAAWWWWKK..KKKKKKKDDDDBBBBBBBBKKKKK...",
    ".KKSSAWWWWWKKKKDDDDDDDDDDBBBBBBBBBBBBKK..",
    "..KKSAWWWWWWWWKKKKDDDDDDDBBBBBBBBKKKKKKK.",
    "...KSSSWWWWWWWWWWKKKKKDDBBBBBBBKKKSSSSKK.",
    "...KKSSSSWWWWWWWCCCCCKKKKKKKKKKKSSSSSSSKK",
    "....KKKSSSSWWWWWCCCCCCAAAAAAAAASSSSSSSSKK",
    "...KKSKKKSSSSSSWCCCCCCAAAAAAAAASSSSSSSSK.",
    "..KKSSSSKKKSSSSSSSSCCCAAAAAAAAASSSSSSSKK.",
    ".KKSSSSSBBKKKKKSSSSSSSSSSSSSSSSSSSSSSKK..",
    ".KKKKKKSBBKKK.KKKKKSSSSSSSSSSSSSSSKKKK...",
    "KKKAAAKKBKK.......KKKKKKKKKKKKKKKKK......",
    "KKSAAASKKK...............................",
    "KKSAAAAKK................................",
    "KKSAAAAAKK...............................",
    "KKSAAAAASKK..............................",
    ".KSSAAWWWWKKK......................KKK...",
    ".KKSSAWWWWWWKKK...................KAAAK..",
    "..KKSSWWWWWWWWKKKKK..............KAWAAAK.",
    "...KKSSWWWWWWWWWWWKKKKKKK.....KKKKWWWAAKK",
    "....KKSSSWWWWWWWCCCCCCCCKKKKKKKSKKAWAAAKK",
    ".....KKSSSSSWWWWCCCCCCAAAAAAAAASKKBAAABKK",
    "......KKKSSSSSSWCCCCCCAAAAAAAAASSKBBBBBK.",
    "........KKKKSSSSSSSSSCAAAAAAAAAAASKKKKKK.",
    "...........KKKKSSSSSSSSSSSSSSSSSSSSKKKK..",
    "..............KKKKKKKSSSSSSSSSSSSKKKKK...",
    "....................KKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 16, 1, 1);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = pulse(t, 2, 13, 16, 21);
    const rebound = pulse(t, 19, 22, 23, 28) - .5 * pulse(t, 27, 29, 31, 36);
    const height = 1 - .33 * press + .055 * rebound;
    stretch(coil, 0, 49, 1 + .055 * press, height);
    return canvas;
  };
})();
return coilspring_16bit;
},
function(){
const pulley_16bit = (() => {
  // 滑車　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", A: "#abc4e5",
    W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", H: "#883b20", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab"
  };

  const shackle = { x: -17, y: -27, rows: [
    "..............KKKKKK...............",
    "............KKKKKKKKKKK............",
    "...........KKKKRRREKKKKK...........",
    "..........KKKRRPPRRREEKKK..........",
    ".........KKKRPPPKKKRREEKKK.........",
    "........KKKRPPKKKKKKKREEKKK........",
    "........KKMRPKKKK.KKKKEEMKK........",
    "........KKRRRKK.....KKREMKK........",
    ".......KKKRRKKK.....KKKEEKKK.......",
    ".......KKMRRKK.......KKEEMKK.......",
    ".......KKMERKKKKKKKKKKKEEMKK.......",
    ".......KKMMRRKKKKKKKKKEEMMKK.......",
    "......KKKMRRRRRRRRRRRRMMMMKKK......",
    "....KKKKMRRRRRRRRRRRRRRRMMMKKKK....",
    "...KKKKMRRRRRRRRRRRRRRRRRMMMKKKK...",
    "..KKKMRRRRRRRRRYYYYYRRRRRRRMMMKKK..",
    ".KKKMRRRRRRRYYYGGGGGYYYRRRRRRMMKKK.",
    "KKKMRRRRRRYYGGGGGGGGGGGYYRRRRRMMKKK",
    "KKMRRRRRYYGGGGGHHHHHGGGGGYYRMMMMMKK",
    "KKMMMRRYYGGGHHHOOOOOHHHGGGYYMMMMMKK",
    "KKKMMMYYGGHHOOOOOOOOOOOHHGGYYMMMKKK",
    ".KKMMJYGGHHOOOODDDDDOOOOHHGGYJMMKK.",
    ".KKMMYGGHHOOODDDDDDDDDOOOHHGGYMMKK.",
    ".KKMJYGHHOODDDDDDDDDDDDDOOHHGYJMKK.",
    ".KKJYGGHOODDDDDDDDDDDDDDDOOHGGYJKK.",
    ".KKJYGHOOODDDDDDDDDDDDDDDOOOHGYJKK.",
    ".KKJYGHOODDDDDDDDDDDDDDDDDOOHGYJKK.",
    "KKKYGGHOODDDDDDDDDDDDDDDDDOOHGGYKKK",
    "KKJYGHOODDDDDDDDDDDDDDDDDDDOOHGYJKK",
    "KKJYGHOODDDDDDDDDDDDDDDDDDDOOHGYJKK",
    "KKJYGHOODDDDDDDDDDDDDDDDDDDOOHGYJKK",
    "KKJYGHOODDDDDDDDDDDDDDDDDDDOOHGYJKK",
    "KKJJYHOODDDDDDDDDDDDDDDDDDDOOHYJJKK",
    "KKKJYGHOODDDDDDDDDDDDDDDDDOOHGYJKKK",
    ".KKJYGHOODDDDDDDDDDDDDDDDDOOHGYJKK.",
    ".KKJJYHOOODDDDDDDDDDDDDDDOOOHYJJKK.",
    ".KKJJYGHOODDDDDDDDDDDDDDDOOHGYJJKK.",
    ".KKKJJYHHOODDDDDDDDDDDDDOOHHYJJKKK.",
    "..KKKJYYHHOOODDDDDDDDDOOOHHYYJKKK..",
    "...KKJJYYHHOOOODDDDDOOOOHHYYJJKK...",
    "...KKKJJYYHHOOOOOOOOOOOHHYYJJKKK...",
    "....KKKJJJYYHHHOOOOOHHHYYJJJKKK....",
    ".....KKKJJJJYYYHHHHHYYYJJJJKKK.....",
    "......KKKKJJJJJYYYYYJJJJJKKKK......",
    ".......KKKKKJJJJJJJJJJJKKKKK.......",
    ".........KKKKKKJJJJJKKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const drum = { x: -13, y: -13, rows: [
    "...........KKKKK...........",
    "........KKKOOOOOKKK........",
    "......KKOGGIIIIIOOOKK......",
    ".....KOGIIIHHHHHIIIOOK.....",
    "....KGGIYKHOOOOOHKGIOOK....",
    "...KGGIHKKKOJJJOKKKHIOOK...",
    "..KJGIHKKKKKJJJKKKKKHIOJK..",
    "..KGIHOHKKKHJJJHKKKHOHIOK..",
    ".KJIYHOJHKHJJJJJHKHJOHOIJK.",
    ".KGIHOJJJHJJJJJJJHJJJOHIOK.",
    ".KGIHOJJJJJJJJJJJJJJJOHIOK.",
    "KJIHOKJJJJJJJJJJJJJJJKOHIJK",
    "KJIHKKKJJJJJJJJJJJJJKKKHIJK",
    "KJIKKKKKJJJJJJJJJJJKKKKKIJK",
    "KJIHKKKHJJJJJJJJJJJHKKKHIJK",
    "KJIHHKHJJJJJJJJJJJJJHKHHIJK",
    ".KJIHHJJJJJJJJJJJJJJJHHIJK.",
    ".KJIHOJJJJJJJJJJJJJJJOHIJK.",
    ".KJIOHOJJKJJJJJJJKJJOHOIJK.",
    "..KJIHOOKKKJJJJJKKKOOHIJK..",
    "..KJJIHKKKKKJJJKKKKKHIJJK..",
    "...KJJIHKKKHJJJHKKKHIJJK...",
    "....KJJIHKHOOOOOHKHIJJK....",
    ".....KJJIHIHHHHHIHIJJK.....",
    "......KKJJJIIIIIJJJKK......",
    "........KKKJJJJJKKK........",
    "...........KKKKK..........."
  ] };

  const cheek = { x: -14, y: -11, rows: [
    "....K...................K....",
    "..KKMK.................KMKK..",
    ".KMMRRK...............KEEMMK.",
    "KMRRRRK...............KEEEEMK",
    "KMRPRRRK.............KEEEEEMK",
    ".KMPRRRK.............KEEEEMK.",
    ".KMRPRRK............KEEEEEMK.",
    "..KMPRRRK...........KEEEEMMK.",
    "..KMRPRRK...KKKK...KEEEEEMK..",
    "..KMRPRRRKKKRRRMKK.KEEEEMMK..",
    "...KMPRRRKRRRKKKRMKEEEEEMK...",
    "...KMRPRRRRRKAAAKRMEEEEEMK...",
    "...KMRPRRRRKWWWAAKMMEEEMMK...",
    "....KMRPRRKBWWWAABKMEEEMK....",
    "....KMRPRRKBWWWAABKMMEMMK....",
    ".....KMRRRKBBAAABBKMMEMMK....",
    ".....KMRMRRKBBBBBKMMMMMK.....",
    ".....KMMRRRRKBBBKRMMEMMK.....",
    "......KMMMRRRKKKRMMMMMK......",
    "......KMMRMMRRRMMMMMMMK......",
    ".......KMMRMMMMMMMMMMK.......",
    "........KMMMRMMMMMMMK........",
    ".........KKMMMMMMMKK.........",
    "...........KKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(shackle);
    const shift = Math.round(3 * Math.sin(t * Math.PI / 28));
    for (const side of [-1, 1]) {
      const x = 14 * side;
      const end = 21 + side * shift;
      stroke(x, 0, x, end, 7, "K");
      stroke(x, 0, x, end, 5, "H");
      for (let y = 0; y < end; y++) {
        const twist = (y - side * shift + 8) % 5;
        span(x - 2, y, 4, twist ? "T" : "J");
        dot(x - 1, y, twist === 2 ? "I" : "O");
      }
    }
    tilt(drum, 0, 0, shift / 10, 0, 3);
    paint(cheek);
    return canvas;
  };
})();
return pulley_16bit;
},
function(){
const calibrationweight_16bit = (() => {
  // 分銅　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", H: "#883b20", J: "#aa5012",
    O: "#df7611", T: "#e7921e", G: "#ffb923", Y: "#ffe057",
    I: "#fff38e", F: "#fffaba"
  };

  const weight = { x: -21, y: -2, rows: [
    "................KKKKKKKKKK.................",
    "............KKKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKYYYYYYYOKKKKKKK...........",
    "..........KKKYYYYYYYGGGGGYYYOKKKK..........",
    ".........KKKYYWWWWWGGGGGGGGGYOOKK..........",
    ".........KKYYYWWWWWGGGGGGGGGGYOKKK.........",
    ".........KKOYYYYYGGGGGGGGGGGYOOOKK.........",
    ".........KKJOYYYYYYYGGGGGYYYOOOJKK.........",
    ".........KKJOOOOOYYYYYYYOOOOOOOJKK.........",
    ".........KKJGGOOOOOOOOOOOOOOOJJJKK.........",
    ".........KKJGGYFFYOOOOOOOGGGGJJJKK.........",
    ".........KKKHHYYYYHHHHHHHHHHHHHKKK.........",
    "..........KKHHHHHHHHHHHHHHHHHHHKK..........",
    "..........KKKHHHHHHHHHHHHHHHHHKKK..........",
    "........KKKKKHHJGYHHHHHHHTJJOOKKKK.........",
    ".......KKKKYYOOJGYYGGGGGTTJJOOOOKKKK.......",
    "......KKKYYYYOHJGYYGGGGGTTJJHOOOGKKKK......",
    ".....KKKYYYYOHHJJJJJJJJJJJJJHHOOOGGKKK.....",
    "....KKKYYYWWYOHHHHHJJJJJHHHHHOOOGGGHKKK....",
    "....KKHGYYWWWWOHHHHHHHHHHHHHOOOOGGGGHKK....",
    "....KKKHGYYWWWWOOOOHHHHHOOOOOOGGGGGHKKK....",
    "....KKKOGGGYYWWYYYYOOOOOOOYYGGGGGGGHKKK....",
    "....KKHOHHGGGGGGYYYYYYYGGGGGGGGGGHHHHKK....",
    "....KKHOGGHHGGGGGGGGGGGGGGGGGGGHHOOHHKK....",
    "....KKOGGGGYHHHHHGGGGGGGGGHHHHHOGGOHHKK....",
    "....KKOGGGGYFFYYYHHHHHHHHHTTTTTOGGOHHKK....",
    "...KKKOGGGGYFFYYYYGGGGGGGGTTTTTTGGOHHKKK...",
    "...KKHOGGGGYFFYYYYGGGGGGGGTTTTTTGYGHHHKK...",
    "...KKHOGGGYYFFYYYYGGGGGGGGTTTTTTOYGHHHKK...",
    "...KKHOGGGYYFFYYYYGGGGGGGGTTTTTTOYGOHHKK...",
    "...KKHOGGGYYFFYYYYGGGGGGGGTTTTTTOYGOHHKKK..",
    "..KKKHGGGGYYFFYYYYGGGGGGGGTTTTTTOGYOHHHKK..",
    "..KKHOGGGGYFFFYYYYGGGGGGGGTTTTTTOGYOHHHKK..",
    "..KKHOGGGGYFFYYYYYGGGGGGGGTTTTTTOGYGHHHKK..",
    "..KKHOGGGGYFFYYYYYGGGGGGGGTTTTTTTOYGHHHKK..",
    ".KKKHOGGGGYFFYYYYGGGGGGGGGGTTTTTTOYGOHHKKK.",
    ".KKHHOGGGGYFFYYYYGGGGGGGGGGTTTTTTOGGOHHHKK.",
    ".KKHHOGGGGYFFYYYYGGGGGGGGGGTTTTTTOGGOHHHKK.",
    ".KKHHGGGGGYFFYYYYGGGGGGGGGGTTTTTTOGGOHHHKK.",
    ".KKHHGGGGYYYYYYYYGGGGGGGGGGTTTTTTOGGGHHHKK.",
    "KKKHOGGGGYYYYYYYYGGGGGGGGGGTTTTTTOOGGHHHKKK",
    "KKHJOGGGGYYYYYYYYGGGGGGGGGGTTTTTTOOGGOHHHKK",
    "KKHHJJGGGYYYYYYYYGGGGGGGGGGTTTTTTTOGGJJHHKK",
    "KKHHJIIJGYYYYYYYYGGGGGGGGGGTTTTTTTJJJJJHHKK",
    "KKKHHJJIIJJYYYYYYGGGGGGGGGGTTTTJJJJJJJHHKKK",
    ".KKKHJJJJIIJJJJJYGGGGGGGJJJJJJJJJJJJHHHKKK.",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKK..",
    "...KKKKHHJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKK...",
    "....KKKKKHHHHHHJJJJJJJJJHHHHHHHHHHKKKKK....",
    "......KKKKKKKKKKHHHHHHHHHHHKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...............KKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rise = pulse(t, 4, 12, 15, 18);
    const bounce = pulse(t, 18, 20, 21, 23);
    const y = -Math.round(3 * rise + bounce);
    paint(weight, 0, y);
    if (t >= 23 && t <= 38) {
      const x = (t - 23) * 2 - 15;
      for (let i = 0; i < 19; i++) {
        const u = x - Math.round(i / 7);
        if (Math.abs(u) > 12 + Math.floor(i / 5)) continue;
        span(u, 23 + i, 2, "Y");
        if (i < 7) dot(u, i + 23, "W");
      }
    }
    return canvas;
  };
})();
return calibrationweight_16bit;
},
function(){
const sawblade_16bit = (() => {
  // 丸のこ刃　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
  };

  const hub = { x: -19, y: -19, rows: [
    ".................BBBBB.................",
    ".............BBBSSSSSSSBBB.............",
    "...........BBSSSAAAAAAASSSBB...........",
    ".........BBSSAAACCCCCCCAAASSBB.........",
    ".......BBSSAACCCAAAAAAACCCAASSBB.......",
    "......BBSAACCAAAAAAAAAAAAACCAASBB......",
    ".....BBSAACAAAAAAAAAAAAAAAAACAASBB.....",
    "....BBSACCAAAAAAAAAAAAAAAAAAACCASBB....",
    "....BSACCAAAAAAAAAAAAAAAAAAAAACCASB....",
    "...BSAACAAAAAAAAAAAAAAAAAAAAAAACAASB...",
    "..BBSACAAAAAAAAAABBBBBAAAAAAAAAACASBB..",
    "..BSACAAAAAAAAABBBSSSBBBAAAAAAAAACASB..",
    "..BSACAAAAAAABBSSSSSSSSSBBAAAAAAACASB..",
    ".BSACAAAAAAABBSSSSKKKSSSSBBAAAAAAACASB.",
    ".BSACAAAAAAABSSSKKKKKKKSSSBAAAAAAACASB.",
    ".BSACAAAAAABCSSKKK...KKKSSCBAAAAAACASB.",
    "BSACAAAAAAABCSKKK.....KKKSCBAAAAAAACASB",
    "BSACAAAAAABBSSKK.......KKSSBBAAAAAACASB",
    "BSACAAAAAABCSKK.........KKSCBAAAAAACASB",
    "BSACAAAAAABCSKK.........KKSCBAAAAAACASB",
    "BSACAAAAAABCCKK.........KKCCBAAAAAACASB",
    "BSACAAAAAABBCSKK.......KKSCBBAAAAAACASB",
    "BSACAAAAAAABCSKKK.....KKKSCBAAAAAAACASB",
    ".BSACAAAAAABCCSKKK...KKKSCCBAAAAAACASB.",
    ".BSACAAAAAAABCCSKKKKKKKSCCBAAAAAAACASB.",
    ".BSACAAAAAAABBCCCCKKKCCCCBBAAAAAAACASB.",
    "..BSACAAAAAAABBCCCCCCCCCBBAAAAAAACASB..",
    "..BSACAAAAAAAAABBBCCCBBBAAAAAAAAACASB..",
    "..BBSACAAAAAAAAAABBBBBAAAAAAAAAACASBB..",
    "...BSAACAAAAAAAAAAAAAAAAAAAAAAACAASB...",
    "....BSACCAAAAAAAAAAAAAAAAAAAAACCASB....",
    "....BBSACCAAAAAAAAAAAAAAAAAAACCASBB....",
    ".....BBSAACAAAAAAAAAAAAAAAAACAASBB.....",
    "......BBSAACCAAAAAAAAAAAAACCAASBB......",
    ".......BBSSAACCCAAAAAAACCCAASSBB.......",
    ".........BBSSAAACCCCCCCAAASSBB.........",
    "...........BBSSSAAAAAAASSSBB...........",
    ".............BBBSSSSSSSBBB.............",
    ".................BBBBB................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const turn = Math.PI * t / 36;
    // 各刃の稜線を先に縁取りし、その内側に研磨面を置く。
    for (const [radius, color] of [[4,"K"], [3,"B"], [2,"C"], [1,"W"]]) {
      for (let i = 0; i < 12; i++) {
        const a = (i + (t % 6) / 6) * Math.PI / 6;
        const x = Math.round(17 * Math.cos(a - .47));
        const y = Math.round(17 * Math.sin(a - .47));
        const u = Math.round(25 * Math.cos(a + .08));
        const v = Math.round(25 * Math.sin(a + .08));
        const length = Math.max(Math.abs(x - u), Math.abs(y - v));
        for (let k = 0; k <= length; k++) {
          const r = Math.max(0, radius - Math.round(1.75 * k / length));
          disk(x + Math.round((u - x) * k / length), y + Math.round((v - y) * k / length), r, color);
        }
      }
    }
    paint(hub);
    for (let y = -15; y <= 15; y++) {
      for (let x = -15; x <= 15; x++) {
        const d = x * x + y * y;
        if (d < 98 || d > 236) continue;
        const light = Math.cos(2 * (Math.atan2(y, x) + turn - .98));
        dot(x, y, light > .96 ? "W" : light > .67 ? "C" : light < -.49 ? "S" : "A");
      }
    }
    return canvas;
  };
})();
return sawblade_16bit;
},
function(){
const switchlever_16bit = (() => {
  // 切り替えレバー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    G: "#ffc523", Y: "#ffed76", F: "#fffbd0", L: "#b1ed58"
  };

  const base = { x: -23, y: -5, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.....",
    "....KKKAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAKKK....",
    "...KKKAAACCAKKKKKKKKKKKKKKKKKKKKKKKAAAAABKKK...",
    "..KKKBAACCCKKKKKKKKKKKKKKKKKKKKKKKKKAAAAABKKK..",
    ".KKKBAACCCKKDDDDDDDDDDDDDDDDDDDDDDDKKAAAAABKKK.",
    "KKKBAACCCAKKDDDDDDDDDDDDDDDDDDDDDDDKKAAAAABBKKK",
    "KKDAACCCAAAKDDDDDDDDDDDDDDDDDDDDDDDKAAAAAAABDKK",
    "KKBBACCAAAAAKKKKKKKKKKKKKKKKKKKKKKKAAAAAAABBBKK",
    "KKDBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKBBDKK",
    "KKDDKAAAKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKAAAKKDDKK",
    "KKDDKAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKAAAKKDDKK",
    "KKKDKKKKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKKKKDKKK",
    ".KKKDKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const stick = { x: -8, y: -37, rows: [
    ".....KKKKKKK.....",
    "....KKKKKKKKK....",
    "...KKKEEEEEKKK...",
    "..KKKEWWWWWEKKK..",
    ".KKKERRRRRREEKKK.",
    "KKKERRRRRRRREEKKK",
    "KKMRWWRRRRRRREMKK",
    "KKMPWWRRRRRRREMKK",
    "KKMPWWRRRRRRREMKK",
    "KKMPWWRRRRRRREMKK",
    "KKMPPRRRRRRRREMKK",
    "KKMPPRRRRRRRREMKK",
    "KKMPPRRRRRRRREMKK",
    "KKMPPRRRRRRRREMKK",
    "KKMPPRRRRRRREEMKK",
    "KKKMEERRRRREEMKKK",
    ".KKKEEEEEEEEEKKK.",
    "..KKDMEEEEEMDKK..",
    "..KKDCMMMMMBDKK..",
    "..KKDCCBBBBBDKK..",
    "..KKDCCBBBBBDKK..",
    "..KKDDDDDDDDDKK..",
    "..KKKDWWSSSDKKK..",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDWWSSSDKK...",
    "...KKDSSSSSDKK...",
    "...KKDDDDDDDKK...",
    "...KKKKKKKKKKK...",
    "....KKKKKKKKK...."
  ] };

  const pivot = { x: -8, y: -5, rows: [
    "......KKKKK......",
    "....KKBSSSBKK....",
    "...KSSSCSSSSSK...",
    "..KSSCCKKKSSSSK..",
    ".KSSCSKGGGKSSSSK.",
    "KBSSSKYFFGGKSSSBK",
    "KBSSKHYFFGGHKSSBK",
    "KBBSKHYYYGGHKSBBK",
    "KDBBKHHGGGHHKBBDK",
    ".KDBBKHHHHHKBBDK.",
    ".KDDBBKHHHKBBDDK.",
    "..KDDDBKKKBDDDK..",
    "...KDDDDDDDDDK...",
    "....KKKDDDKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 43, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const latch = pulse(t, 9, 16, 35, 42);
    const kick = pulse(t, 16, 17, 18, 21) - pulse(t, 42, 43, 44, 47);
    paint(base);
    tilt(stick, 0, 2, .52 - 1.04 * latch - .06 * kick);
    paint(pivot);
    span(-8, 10, 17, "D");
    span(latch > .5 ? -8 : 3, 10, 6, latch > .5 ? "R" : "L");
    return canvas;
  };
})();
return switchlever_16bit;
},
function(){
const jawtrap_16bit = (() => {
  // トラバサミ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    O: "#d97a12", G: "#ffc523", I: "#ffe1ab"
  };

  const rail = { x: -22, y: -10, rows: [
    "....................KKKKK....................",
    ".................KKKKKKKKKKK.................",
    "................KKKKKSSSKKKKK................",
    "................KKBSSSSSSSBKK................",
    "............KKKKKKSSSSSSSSSKKKKKK............",
    "..........KKKKKKKBBSSSSSSSBBKKKKKKK..........",
    "........KKKKKSSSSSBBBSSSBBBSSSSSKKKKK........",
    "......KKKKKSSBBBBBBBBBBBBBBBBBBBSSKKKKK......",
    ".....KKKKSSBBBBBBBBDDBBBDDBBBBBBBBSSKKKK.....",
    "....KKKSSBBBBBDDDDDDDDDDDDDDDDDBBBBBSSKKK....",
    "...KKKSSBBBBDDDDDDDKKKKKKKDDDDDDDBBBBSSKKK...",
    "..KKKSSBBBDDDDDKKKKKKKKKKKKKKKDDDDDBBBSSKKK..",
    ".KKKKSBBBDDDKKKKKKKKKKKKKKKKKKKKKDDDBBBSKKKK.",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKK",
    "KKBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBKK",
    "KKBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKDDDSSSSSSBDKKKKKKKKKKKKKKKDBSSSSSSDDDKKK.",
    "..KKKDDDDSSSSSSSSSSKKKKKKKSSSSSSSSSSDDDDKKK..",
    "...KKKDDDDDSSSSSSSSSSSSSSSSSSSSSSSDDDDDKKK...",
    "....KKKDDDDDDSSSSSSSSSSSSSSSSSSSDDDDDDKKK....",
    ".....KKKDDDDDDDDDDDSSSSSSSDDDDDDDDDDDKKK.....",
    "......KKKKKDDDDDDDDDDDDDDDDDDDDDDDKKKKK......",
    ".......KKKKKKDDDDDDDDDDDDDDDDDDDKKKKKK.......",
    "..........KKKKKKKKKDDDDDDDKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKK.................."
  ] };

  const trigger = { x: -10, y: -2, rows: [
    ".......KKKKKK........",
    "...KKKKGGGGGOKKKK....",
    "..KGGGGGIIGGGGGGOKK..",
    ".KGGGGIIIIGGGGGGGOOK.",
    "KGGGIIIIIGGGGGGGGGOK.",
    "KOGGIIIGGGGGGGGGGOOOK",
    "KHOGGGGGGGGGGGGGOOOHK",
    "KHOOOOOGGGGGOOOOOOOHK",
    ".KHHOOOOOOOOOOOOOHHK.",
    "..KHHHHHOOOOOHHHHHK..",
    "...KKHHHHHHHHHHHKK...",
    ".....KKKHHHHHKKK.....",
    "........KKKKK........"
  ] };

  const leftJaw = { x: -26, y: -18, rows: [
    "..................KKK..KKK......",
    ".................KKKKKKKKKK.....",
    "...............KKKKDKKKKDKK.....",
    "..............KKKKWDKKKWDKK.....",
    ".............KKKDWCDKKWCDKKKK...",
    "............KKKWWCCDKKWCDKKKKK..",
    "..........KKKKWDWCCDAWCCDAAAKKK.",
    ".........KKKKWCWCCDAWCCCDAAAAKK.",
    ".......KKKKWWCWCCCDDDDCCDAAAAKKK",
    "......KKKKWCCDDDCCDAAADDDAAAADKK",
    ".....KKKAWCCCDAADDDAAAAAAAAADDKK",
    "....KKKAWCCCCDAAAAAAAADDDDDDDDKK",
    "...KKKADDDCCDAAAADDDDDDDDDDDDKKK",
    "..KKKAWCCCDDDADDDDDDDDDDDDDDKKK.",
    "..KKAWCCCDDADDDDDDDDDDKKKKKKKK..",
    ".KKKWCCCCDDDDDDDDKKKKKKKKKKKK...",
    ".KKDDDCCDDDDDDKKKKKKKKK.........",
    "KKKAAWDDDDDDWDKKKK..............",
    "KKDAAWCCDDDWCKKKKKK.............",
    "KKDAWCCCDDWCDKKKKKKK............",
    "KKDWCCCDDWCCDKKKKDKK.KKK........",
    "KKDDDCCDAWCCDKKKWDKKKKKKK.......",
    "KKDAADDDWCCDKKKWCDKKKKDKK.......",
    "KKDDAAAWCCCDKKKWCDKKKWDKK.......",
    "KKDDAAWCCCDDKKWCCDKKKWDKK.......",
    "KKKDDDDDCCDAAWCCDKKKWCDKKK......",
    ".KKDDDAADDDWWWCCDKKKWCCDKKKKK...",
    ".KKKDDDAAAAAWCCCDAAWCCCDKKKKKK..",
    "..KKKDDDAAADDDCCDAAWCCCDAAAAKKK.",
    "...KKKDDDDAAAADDDADDDCCDAAAAAKK.",
    "....KKKDDDDDAAAAAAAAADDDAAAAAKKK",
    ".....KKKDDDDDDDAAAAAAAAAAAAAADKK",
    "......KKKKDDDDDDDDDAAAAAAAAADDKK",
    ".......KKKKKDDDDDDDDDDDDDDDDDDKK",
    ".........KKKKKKDDDDDDDDDDDDDDKKK",
    "...........KKKKKKKKDDDDDDDDDKKK.",
    "..............KKKKKKKKKKKKKKKK..",
    "..................KKKKKKKKKKK..."
  ] };

  const rightJaw = { x: -5, y: -18, rows: [
    "......KKK..KKK..................",
    ".....KKKKKKKKKK.................",
    ".....KKDKKKKDKKKK...............",
    ".....KKDWKKKDWKKKK..............",
    "...KKKKDCWKKDCWDKKK.............",
    "..KKKKKDCWKKDCCWWKKK............",
    ".KKKAAADCCWADCCWDWKKKK..........",
    ".KKAAAADCCCWADCCWCWKKKK.........",
    "KKKAAAADCCDDDDCCCWCWWKKKK.......",
    "KKDAAAADDDAAADCCDDDCCWKKKK......",
    "KKDDAAAAAAAAADDDAADCCCWAKKK.....",
    "KKDDDDDDDDAAAAAAAADCCCCWAKKK....",
    "KKKDDDDDDDDDDDDAAAADCCDDDAKKK...",
    ".KKKDDDDDDDDDDDDDDADDDCCCWAKKK..",
    "..KKKKKKKKDDDDDDDDDDADDCCCWAKK..",
    "...KKKKKKKKKKKKDDDDDDDDCCCCWKKK.",
    ".........KKKKKKKKKDDDDDDCCDDDKK.",
    "..............KKKKDWDDDDDDWAAKKK",
    ".............KKKKKKCWDDDCCWAADKK",
    "............KKKKKKKDCWDDCCCWADKK",
    "........KKK.KKDKKKKDCCWDDCCCWDKK",
    ".......KKKKKKKDWKKKDCCWADCCDDDKK",
    ".......KKDKKKKDCWKKKDCCWDDDAADKK",
    ".......KKDWKKKDCWKKKDCCCWAAADDKK",
    ".......KKDWKKKDCCWKKDDCCCWAADDKK",
    "......KKKDCWKKKDCCWAADCCDDDDDKKK",
    "...KKKKKDCCWKKKDCCWWWDDDAADDDKK.",
    "..KKKKKKDCCCWAADCCCWAAAAADDDKKK.",
    ".KKKAAAADCCCWAADCCDDDAAADDDKKK..",
    ".KKAAAAADCCDDDADDDAAAADDDDKKK...",
    "KKKAAAAADDDAAAAAAAAADDDDDKKK....",
    "KKDAAAAAAAAAAAAAADDDDDDDKKK.....",
    "KKDDAAAAAAAAADDDDDDDDDKKKK......",
    "KKDDDDDDDDDDDDDDDDDDKKKKK.......",
    "KKKDDDDDDDDDDDDDDKKKKKK.........",
    ".KKKDDDDDDDDDKKKKKKKK...........",
    "..KKKKKKKKKKKKKKKK..............",
    "...KKKKKKKKKKK.................."
  ] };

  const pin = { x: -5, y: 7, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWKCAAK.",
    "KDACAAKAADK",
    "KDAKAAKKADK",
    "KDDAKKKADDK",
    ".KDDAKADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const shut = pulse(t, 12, 16, 25, 41);
    paint(rail);
    paint(trigger, 0, Math.round(3 * pulse(t, 7, 12, 25, 36)));
    for (const [jaw, sign] of [[leftJaw, 1], [rightJaw, -1]]) {
      const width = 1 - .55 * shut;
      stretch(jaw, 0, 12, width, 1 + .24 * shut, sign * Math.round(3 * shut));
    }
    paint(pin);
    return canvas;
  };
})();
return jawtrap_16bit;
},
function(){
const lograft_16bit = (() => {
  // いかだ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0", y: "#97634a"
  };

  const logs = { x: -5, y: -5, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..........KKHHHKKKKKHHHHKKKKKKKKKKKKKKKKKHHHHKKKKKKKK..",
    ".........KKHTTIIIIIKFFITKTTTTTTTTTTTTTTTKFFITKIIIIIKKK.",
    "........KKHOTTTTTTTKHIJTKTTTTTTTTTTTTTTTKHIJTKIIHIIIKK.",
    ".......KKHHOOOOOOOKHJJITKOOOOOOOOOJJJJJKHJJITKITTTIIyKK",
    ".......KKHHOOOOOOOKJIITTKOOOOTTTTTTTOOOKJIITTKHTJTHIyKK",
    ".......KKHHOOOOOOOKIIITHKJJJOOOOOOOOOOOKIIITHKIHHHIyyKK",
    "........KKHOOOOOOOKIOOTKKOOOOOOOOOOOOOOKIOOTKKyyHyyyKK.",
    "........KKHHHKKKKKHTTTHKKKKKKKKKKKKKKKKHTTTHKKKKKKKKKK.",
    ".......KKHTTIIIIIKFFITHKTTTTTTTTTTTTTTKFFITHKIIIIIKKK..",
    "......KKHOTTTTTTTKHIJTHKTTTTTTTTTTTTTTKHIJTHKIIHIIIKK..",
    ".....KKHHOOOOOOOOKJJITKKOOOOOOOOJJJJJOKJJITKKITTTIIyKK.",
    ".....KKHHOOOOOOOKJIITTKKOOOTTTTTTTOOOKJIITTKKHTJTHIyKK.",
    ".....KKHHOOOOOOOKIIITHKJJJJOOOOOOOOOOKIIITHKyIHHHIyyKK.",
    "......KKHOOOOOOOKIOOTHKOOOOOOOOOOOOOOKIOOTHKyyyHyyyKK..",
    ".......KKHHHKKKKKTTTHKKKKKKKKKKKKKKKKKTTTHKKKKKKKyKKK..",
    "......KKHTTIIIIKFFITHKKTTTTTTTTTTTTTKFFITHKKIIIIKKKK...",
    ".....KKHOTTTTTTKHIJTHKTTTTTTTTTTTTTTKHIJTHKIIHIIIKK....",
    "....KKHHOOOOOOOKJJITHKOOOOOOOOOJJJJJKJJITHKITTTIIyKK...",
    "....KKHHOOOOOOOJIITTKKOOOOTTTTTTTOOOJIITTKKHTJTHIyKK...",
    "....KKHHOOOOOOKIIITHKKJJJJJOOOOOOOOKIIITHKKIHHHIyyKK...",
    ".....KKHOOOOOOKIOOTHKOOOOOOOOOOOOOOKIOOTHKyyyHyyyKK....",
    "....KKHHHKKKKKKTTTHHKKKKKKKKKKKKKKKKTTTHHKKKKKKyKKK....",
    "...KKHTTIIIIIIFFITHKKTTTTTTTTTTTTTTFFITHKKIIIIKKKK.....",
    "..KKHOTTTTTTTKHIJTHKKTTTTTTTTTTTTTKHIJTHKKIHIIIKK......",
    ".KKHHOOOOOOOOKJJITHKOOOOOOOOJJJJJOKJJITHKITTTIIyKK.....",
    ".KKHHOOOOOOOOJIITTHKOOOTTTTTTTOOOOJIITTHKHTJTHIyKK.....",
    ".KKHHOOOOOOOOIIITHKKJJJJJOOOOOOOOOIIITHKKIHHHIyyKK.....",
    "..KKHOOOOOOOKIOOTHKKOOOOOOOOOOOOOKIOOTHKKyyHyyyKK......",
    "...KKHHHKKKKKTTTHHKKKKKKKKKKKKKKKKTTTHHKKKKKKyKKK......",
    "..KKHTTIIIIIFFITHHKTTTTTTTTTTTTTTFFITHHKIIIIKKKK.......",
    ".KKHOTTTTTTTKIJTHKKTTTTTTTTTTTTTTKIJTHKKIHIIIKK........",
    "KKHHOOOOOOOKJJITHKKOOOOOOOOJJJJJKJJITHKKTTTIIyKK.......",
    "KKHHOOOOOOOJIITTHKOOOOTTTTTTTOOOJIITTHKHTJTHIyKK.......",
    "KKHHOOOOOOOIIITHHKJJJJJJJOOOOOOOIIITHHKIHHHIyyKK.......",
    ".KKHOOOOOOOIOOTHKKOOOOOOOOOOOOOOIOOTHKKyyHyyyKK........",
    "..KKHHHHHHHTTTHHKKHHHHHHHHHHHHHHTTTHHKKyyyyyKKK........",
    "...KKHHHHHHKHHHHKHHHHHHHHHHHHHHHKHHHHKKKKKKKKK.........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 21, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const tide = Math.sin(t * Math.PI / 32);
    tilt(logs, 23, 14, -.037 * tide, 0, -Math.round(1.5 * Math.sin(t * Math.PI / 32 - .7)));
    return canvas;
  };
})();
return lograft_16bit;
},
function(){
const catapult_16bit = (() => {
  // 投石機　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", I: "#ffd588"
  };

  const carriage = { x: -2, y: 14, rows: [
    "....................KKKKKKKKKKK...................",
    "...................KKKKKKKKKKKKK..................",
    "..................KKKHOOOHHJJJKKK.................",
    "..................KKHOOHHHHHHJJKK.................",
    ".................KKKHOOHHHHHHJJKKK................",
    "................KKKHOOOOOOHHHJJJKKK...............",
    "................KKHOOOOOOOHHHJJJJKK...............",
    "...............KKKHOOOOOOOHHHJJJJKKK..............",
    "..............KKKHOOOOHOOOHHHHJJJJKKK.............",
    "..............KKHOOOOOHOOOHHHHJJJJJKK.............",
    ".............KKKHOOOOHHOOOHHHHHJJJJKKK............",
    "............KKKHOOOOHHHOOOHHHHHHJJJJKKK...........",
    "............KKHHOOOOHHHOOOHHHHHHJJJJJKKK..........",
    "...........KKKHOOOOHHHHOOOHHHHHHHJJJJJKK..........",
    "..........KKKHOOOOOHHHKOOOHHHKHHHHJJJJKKK.........",
    "..........KKHHOOOOHHHHKOOOHHHKHHHHHJJJJKKK........",
    ".KKKKKKKKKKKHOOOOHHHHKKOOOHHHKKHHHHJJJJJKK........",
    "KKKKKKKKKKKHOOOOOHHHHKKOOOHHHKKKHHHHJJJJKKK.......",
    "KKHHHHHHHHHHHHHHHHHHKKKOOOHHHKKKKHHHHJJJJKKKKKK...",
    "KKHHHHHHHHHHHHHHHHHKKKKOOOHHHKKKKHHHHJJJJJKKKKKK..",
    "KKKKKHHHHHHHHHHHHHHHHHHOOOHHHHHHHHHHHHHHHHHHHHKKK.",
    ".KKKHIIIIIIIIIIIIIIITTTOOOHHHTTTTTTTTTTTTTTTTTHKKK",
    ".KKjJJJJJJJJJJJJJJJJJJJHHHHHHJJJJJJJJJJJJJJJJJHjKK",
    ".KKjJJJJJJJJJJJJJJJJTTTTTTTTTTTTTTTTTTJJJJJJJJHjKK",
    ".KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    ".KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const arm = { x: 12, y: -13, rows: [
    "........KKKKKKK........",
    "....KKKKKKKKKKKKKKK....",
    "..KKKKKKKIIIIIKKKKKKK..",
    ".KKKKIIIIJJJJJIIIIKKKK.",
    ".KKIIIJJJDDDDDJJJIIIKK.",
    "KKKIIJDDDDDDDDDDDJIIKKK",
    "KKIIJDDDDDDDDDDDDDJIIKK",
    "KKHIIJDDDDDDDDDDDJIIHKK",
    "KKKIIIJJJDDDDDJJJIIIKKK",
    ".KKHHIIIIJJJJJIIIIHHKK.",
    "KKKJJHHHHIIIIIHHHHJJKKK",
    "KKHHJJJJJHHHHHJJJJJHHKK",
    "KKKHHJJJJJJJJJJJJJHHKKK",
    ".KKKHHJJJJJJJJJJJHHKKK.",
    "..KKKHHHDDDDDDDHHHKKK..",
    "...KKKHHSWWSSSSHHKKK...",
    "....KKKKSWWSSSSKKKK....",
    ".....KKKSSSSSSSKKK.....",
    "......KKDDDDDDDKK......",
    "......KKKTITHHKKK......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTITHHKK.......",
    ".......KKTTTHHKK.......",
    ".......KKTTTHHKK.......",
    ".......KKTTTHHKK.......",
    "......KKKTTTHHKKK......",
    ".....KKKKTTTHHKKKK.....",
    ".....KKKKKKKKKKKKK.....",
    ".....KKKBBBBBBBKKK.....",
    ".....KKKAAABBBBKKK.....",
    ".....KKKAAABBBBKKK.....",
    ".....KKKAAABBBBKKK.....",
    ".....KKKBBBBBBBKKK.....",
    ".....KKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKK.....",
    "......KKKKKKKKKKK......"
  ] };

  const axle = { x: 16, y: 12, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KACCCAAABK...",
    ".KACCCCCAAABK..",
    ".KCCWWKKKAABBK.",
    "KAACWKJJJKAABK.",
    "KAAAKIIIGKKABDK",
    "KAAAKHGGGHKABDK",
    "KDAAKKGGGKKBBDK",
    ".KAAAKKHKKABDK.",
    ".KDAAAKKKABDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const wheel = { x: -8, y: -9, rows: [
    "......KKKKK......",
    "....KKKKKKKKK....",
    "...KKKKOOOKKKK...",
    "..KKKOOJJJOOKKK..",
    ".KKKOJJOOOJJOKKK.",
    ".KKOJOOHHHOTJOKK.",
    "KKKJTTHDDDTTTJKKK",
    "KKOJTTAAADDTOJOKK",
    "KKJOHDAAADDDHOJKK",
    "KKJOHDAAADDDHOJKK",
    "KKJOHDDDDDDDHOJKK",
    "KKKJOHDDDDDTTJKKK",
    ".KKJOOTDDDTTTJKK.",
    ".KKKJTTTHHOOJTKK.",
    "..KKKJJOOOJJKKKK.",
    "...KKKKJJJKKKKK..",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const fire = pulse(t, 10, 16, 23, 48);
    const rebound = pulse(t, 16, 18, 19, 23);
    const recoil = Math.round(2 * pulse(t, 12, 17, 19, 30));
    paint(carriage, -recoil);
    tilt(arm, 23, 19, -.78 + 1.23 * fire - .17 * rebound, -recoil);
    paint(axle, -recoil);
    for (const x of [9, 38]) tilt(wheel, 0, 0, -.2 * recoil, x - recoil, 40);
    return canvas;
  };
})();
return catapult_16bit;
}
]);
