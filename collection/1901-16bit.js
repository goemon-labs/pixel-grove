window.pixelBatch("1901-16bit",[
function(){
const pressureplate_16bit = (() => {
  // 感圧スイッチ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", U: "#43b746",
    L: "#b1ed58", Q: "#104967", Z: "#098d9d"
  };

  const rim = { x: -26, y: -16, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.......",
    "......KKKBCCCCBBCCCCCCCDDDDDDDAAAAAAAAAAAAABKKK......",
    ".....KKKBWSSSSBBSDDDDDDDDDDDDDDDDDDDSSSSSSSBBKKK.....",
    "....KKKBWSSSSSDDDDDDDDDKKKKKKKDDDDDDDDDSSSSSABKKK....",
    "...KKKBWSSSSDDDDDKKKKKKKKKKKKKKKKKKKDDDDDSSSSABKKK...",
    "..KKKBWSSSSDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDSSSSABKKK..",
    ".KKKBWSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSABKKK.",
    "KKKBSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSABKKK",
    "KKDSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSSBDKK",
    "KKDSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSBDKK",
    "KKDSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSBDKK",
    "KKDSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSBDKK",
    "KKDSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSBDKK",
    "KKDSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSBDKK",
    "KKDSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSBDKK",
    "KKDSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSBDKK",
    "KKDBSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSBBDKK",
    "KKKDBSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSBBDKKK",
    "KKSKDBSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSBBDKDKK",
    "KKSSKDBSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSBBDKDDKK",
    "KKSSSKDBSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSBBBBDKDDDKK",
    "KKSSSSKDBSSSSSDKKKKKKKKKKKKKKKKKKKKKKKDSSSBBBDKDDDDKK",
    "KKDSSSSKDBSSSSSSSKKKKKKKKKKKKKKKKKKKSSSSSSBBDKDDDDDKK",
    "KKKDSSSSKDBBBBBBBBBBBBBKKKKKKKBBBBBBBBBBBBBDKDDDDDKKK",
    ".KKKDSSSSKDDDDDDDDDDKKKKKKKKKKKKKDDDDDDDDDDKDDDDDKKK.",
    "..KKKDSSSSKKKKKKKKKKKQQQQQQQQQQQKKKKKKKKKKKDDDDDKKK..",
    "...KKKDDSSSBBSSSSBBKKQZZZZZZZZQQKKBBDDDBBBDDDDDKKK...",
    "....KKKDDSSBBSSSSBBKKQQQQQQQQQQQKKBBDDDBBBDDDDKKK....",
    ".....KKKDDSBBSSSSBBKKKKKKKKKKKKKKKBBDDDBBBDDDKKK.....",
    "......KKKDDBBSSSSBBBKKKKKKKKKKKKKBBBDDDBBBDDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const pad = { x: -18, y: -14, rows: [
    "..............KKKKKKKK...............",
    "........KKKKKKRRRRRRRMKKKKKK.........",
    "......KKRRRRPPPRRRRRRRRRRRRMKK.......",
    "....KKRPPPPRRRRRRRRRRRRRRRRRRMKK.....",
    "...KRPPWWWWWWRRRRRRRRRRPPPRRRRRMKK...",
    "..KRPWWWWWWWWRRRRRRRRRRRRRRRRRRRMMK..",
    ".KRPPWWWWRRRRRRRRRRRRRRRRRRRRRRRRMMK.",
    "KRRRPPPRRRRPPPPPRRRRRRRRRRRRRRRRRRMK.",
    "KRRRPPPRRRRPPPPPRRRRRRRRRRRRRRRRRRMMK",
    "KRRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPMMMK",
    "KMMRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPMMMK",
    "KMMMRRRRRRRRRRRRRRRRRRRRRRRRPPPPMMMMK",
    "KMEMMMRRRRRRRRRRRRRRRRRRRRRRPPMMMMEMK",
    "KMMEEMMMRRRRRRRRRRRRRRRRRRRMMMMMEEMMK",
    "KMMEEEEMMMMMMMRRRRRRRMMMMMMMMMEEEMMMK",
    ".KMEEEEEEMMMMMMMMMMMMMMMMMMMEEEEMMMK.",
    ".KMEEEERRRRREEEMMMMMMMEEEEEEEEMMMMMK.",
    "..KMMMMRRRRREEEEEEEEEEEEEEEEMMMMMMK..",
    "...KKMMMMMMMMMMEEEEEEEMMMMMMMMMMKK...",
    ".....KKMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    ".......KKMMMMMMMMMMMMMMMMMMMKK.......",
    ".........KKKKKKMMMMMMMKKKKKK.........",
    "...............KKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const pressure = pulse(t, 6, 14, 25, 33);
    paint(rim);
    stretch(pad, 0, 9, 1, 1 - pressure * .23);
    if (pressure > .8) {
      span(-5, 11, 11, "U");
      span(-5, 12, 11, "L");
      span(-5, 13, 11, "U");
      span(-4, 12, 4, "W");
    }
    return canvas;
  };
})();
return pressureplate_16bit;
},
function(){
const trapdoor_16bit = (() => {
  // 床下扉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffdca2", I: "#ffd588", F: "#fff1c0"
  };

  const well = { x: -25, y: -18, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    "KKjJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJHjKK",
    "KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHjKK",
    "KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHjKK",
    "KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHjKK",
    "KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKHjKK",
    "KKjJKKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKHjKK",
    "KKjJKKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKHjKK",
    "KKjJKKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKHjKK",
    "KKjJKKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKHjKK",
    "KKjJKKHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJKKHjKK",
    "KKjJKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKHjKK",
    "KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHjKK",
    "KKjJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const lid = { x: -22, y: -16, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "KKjHOOOOOOTHOOOOOOOHOOOOOOOHOOOOOOOHOOOOOOjKK",
    "KKjHTOIIIOJHTOOOOOJHTOOOOOJHTOOOOOJHTOOOOOjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKHFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIHKK",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK",
    "KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOjKK",
    "KKjHTOOOOOJHTOOOOOJHTOOOOOJHTOOOOOJHTOOOOOjKK",
    "KKjHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOjKK",
    "KKjHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOjKK",
    "KKjHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOJHTOOJOOjKK",
    "KKjHTOOJOOJHTOOJOOJHDDDDDOJHTOOJOOJHTOOJOOjKK",
    "KKjHTOOJOOJTTOOJOOJDSSSSSDJHTOOJOOJHTOOJOOjKK",
    "KKjHTOOJJOJTTOOJJODSSCCCSSDHTOOJJOJHTOOJJOjKK",
    "KKjHTOOJJOJTTOOJJODSSCCCSSDHTOOJJOJHTOOJJOjKK",
    "KKjHTOOJJOJTTOOJJODSSSSSSSDHTOOJJOJHTOOJJOjKK",
    "KKjHTOOOJOJTTOOOJOJDSSSSSDJHTOOOJOJHTOOOJOjKK",
    "KKjHTOOOJOJHTOOOJOJHDDDDDOJHTOOOJOJHTOOOJOjKK",
    "KKjHTOOOOOJHTOOOOOJHTOOOOOJHTOOOOOJHTOOOOOjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKHGGGGGGGGGGGGGGIIIIIIIIIIIIIIIIIIIIIIIIIHKK",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK",
    "KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const straps = { x: -16, y: -18, rows: [
    "..KKKK.....................KKKK..",
    ".KDBBDK...................KDBBDK.",
    "KDWWAADK.................KDWWAADK",
    "KDWWSBDK.................KDWWSBDK",
    "KDKKKKDK.................KDKKKKDK",
    "KDSSSBDK.................KDSSSBDK",
    "KDSSSBDK.................KDSSSBDK",
    "KDSSSBDK.................KDSSSBDK",
    "KDBDDBDK.................KDBDDBDK",
    "KDDDDDDK.................KDDDDDDK",
    ".KDDDDK...................KDDDDK.",
    "..KKKK.....................KKKK.."
  ] };

  const pull = { x: -6, y: -2, rows: [
    ".....KKK.....",
    "....KBBBK....",
    "...KCWWAK....",
    "...KDAAADK...",
    "..KSWAAASSK..",
    ".KSCCCDDSSSK.",
    "KSCCCKKKDSSSK",
    "KSCCK...KDSSK",
    "KSSSK...KSSSK",
    "KDSSSKKKSSSDK",
    ".KDSAAAAASDK.",
    ".KDDAAAAADDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  const studs = { x: -18, y: -9, rows: [
    ".W.................................W.",
    "AWA...............................AWA",
    ".D.................................D.",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".W.................................W.",
    "AWA...............................AWA",
    ".D.................................D."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 48;
    const open = pulse(t, 5, 19, 24, 39);
    const scale = 1 - .49 * open;
    paint(well);
    stretch(lid, 0, -15, 1, scale);
    stretch(studs, 0, -15, 1, scale);
    paint(straps);
    tilt(pull, 0, 1, .24 * Math.sin(open * 3 + t * Math.PI / 12) * pulse(t, 4, 12, 36, 46), 0, -Math.round(open * 8));
    return canvas;
  };
})();
return trapdoor_16bit;
},
function(){
const conveyor_16bit = (() => {
  // ベルトコンベア　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };

  const track = { x: -26, y: -12, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBDKK",
    "KKDBBBKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBBBDKK",
    "KKDBBKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBBDKK",
    "KKDBKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBDKK",
    "KKDKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKDKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK",
    "KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK",
    ".KKKKKKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKKKKK.",
    "..KKKKKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const chassis = { x: -23, y: -3, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKBBBBBKKJJJJJJJJJJJJJJJJJJJJJJJKKBBBBBKK...",
    "..KSAAASSSBKKYYYYYYYGGGGGGGGGGGGGGKSAAASSSBKK..",
    ".KSAAABBBSSBKKGGGHHGGGGHHGGGGHHGGKSAAABBBSSBKK.",
    ".KAACBBBBBSBBKGGHHHGGGHHHGGGHHHGGKAACBBBBBSBBK.",
    ".SSABBSSSBBSBKGGHHGGGGHHGGGGHHGGGSSABBSSSBBSBK.",
    "KSSDBWWWABBDBDKHHHGGGHHHGGGHHHGGKSSDBWWWABBDBDK",
    "KSSDBKAAAKBDBDKHHGGGHHHGGGHHHGGGKSSDBKAAAKBDBDK",
    "KDSDDBAAABDDBDKHOOOOHHOOOOHHOOOOKDSDDBAAABDDBDK",
    ".KSSDDBKBDDBDKHHHHHHHHHHHHHHHHHHHKSSDDBKBDDBDK.",
    ".KDSSDDDDDBDDKJJJJJJJJJJJJJJJJJJJKDSSDDDDDBDDK.",
    ".KKDDBDDDBDDKKHHHHHHHHHHHHHHHHHHHKKDDBDDDBDDKK.",
    "..KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK..",
    "...KKKDDDKKK.......................KKKDDDKKK...",
    "......KKK.............................KKK......"
  ] };

  const tread = { x: -3, y: -10, rows: [
    "..DDD",
    "..DAD",
    ".DAD.",
    ".DAD.",
    "DAD..",
    "KKD..",
    "KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 32;
    const offset = t % 8;
    paint(track);
    for (let x = -21 + offset; x <= 22; x += 8) paint(tread, x);
    paint(chassis);
    const angle = t * Math.PI / 8;
    for (const x of [-16, 16]) {
      const dx = Math.round(4 * Math.cos(angle)), dy = Math.round(4 * Math.sin(angle));
      disk(x + dx, 4 + dy, 1, "W");
      disk(x - dx, 4 - dy, 1, "S");
    }
    return canvas;
  };
})();
return conveyor_16bit;
},
function(){
const farmgate_16bit = (() => {
  // 牧場の門　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", Y: "#fff393", I: "#ffd588"
  };

  const posts = { x: -27, y: -20, rows: [
    "..KKKKKKKKK.................................KKKKKKKKK..",
    ".KKKKKKKKKKK...............................KKKKKKKKKKK.",
    "KKKDBBBBBDKKK.............................KKKDBBBBBDKKK",
    "KKDWCCCCAADKK.............................KKDWCCCCAADKK",
    "KKDSCCCCSBDKK.............................KKDSCCCCSBDKK",
    "KKDBSSSSBBDKK.............................KKDBSSSSBBDKK",
    "KKDDBBBBBDDKK.............................KKDDBBBBBDDKK",
    "KKKDDDDDDDKKK.............................KKKDDDDDDDKKK",
    ".KKjOOOJHjKK...............................KKjOOOJHjKK.",
    ".KKjOOOJHjKK...............................KKjOOOJHjKK.",
    ".KKjOOOJHjKK...............................KKjOOOJHjKK.",
    ".KKjOOOJHjKK...............................KKjDDDDHjKK.",
    ".KKjTOOJHjKK...............................KKSSSSDDjKK.",
    ".KKjTOOJHjKK...............................KKSSSSDDjKK.",
    ".KKjTOOJHjKK...............................KKSSSSDDjKK.",
    ".KKjTOOJHjKK...............................KKDDDDDDjKK.",
    ".KKjTOOJHjKK...............................KKjDDDDHjKK.",
    ".KKjTOOJHjKK...............................KKjTOOJHjKK.",
    ".KKjTJJJHjKK...............................KKjTJJJHjKK.",
    ".KKjTJJJHjKK...............................KKjTJJJHjKK.",
    ".KKjTJJJHjKK...............................KKjTJJJHjKK.",
    ".KKjTJHHHjKK...............................KKjTJHHHjKK.",
    ".KKjTJHHHjKK...............................KKjTJHHHjKK.",
    ".KKjTJHHHjKK...............................KKjTJHHHjKK.",
    ".KKjTJHHHjKK...............................KKjTJHHHjKK.",
    ".KKjTOHHHjKK...............................KKjTOHHHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjTOOOHjKK...............................KKjTOOOHjKK.",
    ".KKjJOOOHjKK...............................KKjJOOOHjKK.",
    ".KKjJOOOHjKK...............................KKjJOOOHjKK.",
    ".KKjHJJHHjKK...............................KKjHJJHHjKK.",
    ".KKjjHHHjjKK...............................KKjjHHHjjKK.",
    ".KKKjjjjjKKK...............................KKKjjjjjKKK.",
    "..KKKKKKKKK.................................KKKKKKKKK..",
    "...KKKKKKK...................................KKKKKKK..."
  ] };

  const gate = { x: -18, y: -13, rows: [
    ".............................KKK.....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKHHTKKKK.",
    ".KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjHK",
    "KjIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTjK",
    "KjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJjK",
    "KjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJjK",
    "KjJOOOOOOOOHHHHHHHHHOOOOOOOOOOOOOJJjK",
    "KjjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK",
    "KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK",
    "KjOOOJjKKKKKKKKKKKHTITTTTTTHHHjOOOJjK",
    "KjOOOJjK.......KHHIITTTTTHHHHHjOOOJjK",
    "KjOOOJjK.....KKHTITTTTTTHHHHKKjOOOJjK",
    "KjOOOJjK....KHHTITTTTTTHHHHK.KjOOOJjK",
    "KjOOOJjK...KHTIITTTTTHHHHHK..KjOOOJjK",
    "KjOOOJjK.KKHTITTTTTTHHHHKK...KjOOOJjK",
    "KjOOOJjKKHTIITTTTTHHHHHK.....KjOOOJjK",
    "KjOOOJjKHTITTTTTTHHHHKK......KjOOOJjK",
    "KjOOOJjHIITTTTTHHHHHK........KjOOOJjK",
    "KjOOOJjITTTTTTHHHHHKKKKKKKKKKKjOOOJjK",
    "KjjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK",
    "KjIIIIIIIIIIIITTTTTTTTTTTTTTTTTIITTjK",
    "KjOOOOOOOOOOOOOOOOOOIIIIIIOOOOODDOJjK",
    "KjOOOOOOOOOOOOOOOOOOOOOOOOOOOOODDOJjK",
    "KjJOOOOOOOOOOOHHHHHHHHHOOOOOOOOOOJJjK",
    "KjjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK",
    "KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK",
    "KHjjjjHHKKKKKKKKKKKKKKKKKKKKKKKjjjjK.",
    "KHHHHHKK.......................KKKK..",
    ".KKKKK..............................."
  ] };

  const joints = { x: -24, y: -12, rows: [
    "..KKKKKKKKKK..",
    ".KDBBBBBBBBDK.",
    "KDWWWWAABBBADK",
    "KDSSSSSCWWABDK",
    "KDBSSSSDAAADDK",
    "KDDBBBBBAAADDK",
    ".KDDDDDDDDDDK.",
    "..KKKKKKKKKK..",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..KKKKKKKKKK..",
    ".KDBBBBBBBBDK.",
    "KDWWWWAABBBADK",
    "KDSSSSSCWWABDK",
    "KDBSSSSDAAADDK",
    "KDDBBBBBAAADDK",
    ".KDDDDDDDDDDK.",
    "..KKKKKKKKKK.."
  ] };

  const bar = { x: 8, y: -11, rows: [
    "..KKK..........",
    ".KOOOKKKKKKKK..",
    "KYWWGBBBBBBBDK.",
    "KHGGGHWAAAAAADK",
    ".KGGGBBBBBBBDDK",
    "..KHDDDDDDDDDK.",
    "...KKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 56;
    const open = pulse(t, 9, 23, 31, 45);
    const unlatch = pulse(t, 1, 8, 46, 53);
    const width = 1 - .64 * open;
    paint(posts);
    const columns = Math.round(gate.rows[0].length * width);
    for (let i = 0; i < columns; i++) {
      const u = i / (columns - 1);
      const origin = gate.y - Math.round(u * open * 4);
      const column = Math.round(u * (gate.rows[0].length - 1));
      gate.rows.forEach((row, j) => dot(gate.x + i, origin + j, row[column]));
    }
    tilt(bar, 11, -8, -.88 * unlatch, -Math.round(28 * (1 - width)), -Math.round(open * 3));
    paint(joints);
    return canvas;
  };
})();
return farmgate_16bit;
},
function(){
const scarecrow_16bit = (() => {
  // かかし　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", W: "#fffefa", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    Y: "#fff393", I: "#ffd588", F: "#fff1c0", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  const post = { x: -4, y: 2, rows: [
    "..KKKKK..",
    ".KKKKKKK.",
    "KKKHJHKKK",
    "KKHIIIHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHOOJHKK",
    "KKHHHJHKK",
    "KKHHHJHKK",
    "KKHHHJHKK",
    "KKHHHJHKK",
    "KKHJJJHKK",
    "KKHHJHHKK",
    "KKKHHHKKK",
    ".KKKKKKK.",
    "..KKKKK.."
  ] };

  const coat = { x: -26, y: -7, rows: [
    "..............KKKKKKKKKKKKKKKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......KKKK..",
    "..KKKK..KKKKKKKbbbbbMMMMMMMMMMMMMKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKbbbbbbcMRRRRRRRRRRRRRRbbbbbKKKKKKKKKGGKK.",
    ".KKGGKKKKHbbbcccccMMRRRRRRRRRRRRRRMcbbbbbbbKKGGGGKKK.",
    ".KKGGGGGKHcdddddddMMRRRRRRRRRRRRRRMccccddbbGGGGGGKKK.",
    ".KKKGGGGGHddddddddcERRRMMMMMMMMMMMcccccddbbGGGGGGKKKK",
    "KKKKGYYYGHddccccccRRRREEMMMMMMMMMccccccddcbGGGGIIGGKK",
    "KKGGGGGGYHddcccccRRRREEcaacccccccacccccddcbHIIIGGGKKK",
    "KKKKGGGGGHddccbERRREEEccaaccccccbabbcccddcbHGGGGGKKK.",
    ".KKKGGGGGHddbbEERREEEcccaaccccccbabbbbbbbbbHGGGGGGKK.",
    ".KKKGGGGGHbbbbbbbEEEbcccaaGGccccbaHHHHbbbbbHKKGGGGKK.",
    ".KKGGGKKKHbbbHHHHEEbccccaaGGccccbbHHHHHHHHHHKKKKKKKK.",
    ".KKKKKKKKHHHHHKKKEHbccccaaccccccbbHKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKHBccccaaccccccbbHKKKKKKKKKK........",
    "........KKKKKKKKKHHBccccaaGGccccbbHKK................",
    "...............KKHHBccccaaGGbbbbbbHKK................",
    "...............KKHHBbbbbaabbbbbbbbKKK................",
    "..............KKKHHHbbbbbbbbbbbbbbKK.................",
    "..............KKHHHHTHHBBHHHGGHHHHKK.................",
    "..............KKHHKTTGHHHHHGGTTTHHKK.................",
    "..............KKKKKTTGTTHTTGTTTKTTKK.................",
    "...............KKKTTTTTTTKTTTTTKKTKK.................",
    "................KKTTKKKTTKKKTTKKKKKK.................",
    "................KKKKKKKTKKKKKKKKKKK..................",
    ".................KKKKKKKKK.KKKK......................",
    "......................KKK............................"
  ] };

  const head = { x: -11, y: -19, rows: [
    ".......KKKKKKKK........",
    ".....KKTTTTTTTJKK......",
    "....KTIIIIITTTTTJKK....",
    "...KIIIIIIIIIITTTJJK...",
    "..KTIIIFFFFFIIIIITJJK..",
    ".KTIIFFFFFFFFFIIIIIJK..",
    ".KTIFFFFFFFFFFFIIIIIJK.",
    ".KTFFFFFFFFFFFFFIIIIJK.",
    "KHFFFFKFFFFFFFFFKIIIIHK",
    "KHFFFKWKFFFOFFFKWKIIIHK",
    "KHFFFKKKFFFOOFFKKKIIIHK",
    ".KHPPPKFFFOOOFFFKPPPHK.",
    ".KHPPPHHFHFFFHFHHPPPHK.",
    "..KHIFFFHHHHHHHIIIIHK..",
    "..KHHHIFFHFFIHIIIHHHK..",
    "...KKHHHJIIIIIJHHHKK...",
    ".....KHHHHHHHHHHHK.....",
    "......KKKHHHHHKKK......",
    ".........KKKKK........."
  ] };

  const straw = { x: -16, y: -24, rows: [
    "...........KKKKKKKKKKK...........",
    "..........KJJJJJJJJJJJK..........",
    ".........KJIIIIIITTTTTJK.........",
    "........KJTTIIIIITTTTOJJK........",
    ".......KHOTTTTTTTTTTTOOJHK.......",
    ".......KHOTTTTTTTTTTTOOJHK.......",
    "...KKKKKMRTTTTTTTTTTTTTMMKKKKK...",
    ".KKTTTTTTTTTTTTTTTTTTTTTTTTTTTKK.",
    "KTTTGGIIIIIIIGGGGGGGGGGGOOTTTTTTK",
    "KHHTGGGGGGGGGGOOOOOGGGGGGTTTTTHHK",
    ".KHHHHHHHHTTTTTTTTTTTTTHHHHHHHHK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".....KKKKKKHHHHHHHHHHHKKKKKK.....",
    "...........KKKKKKKKKKK..........."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);
    paint(post);
    bend(coat, (_, y) => (14 - y) * wind / 12);
    tilt(head, 0, -3, .06 * wind, Math.round(1.5 * wind));
    tilt(straw, 0, -15, .12 * wind + .04 * Math.sin(t * Math.PI / 13), Math.round(2.4 * wind), -1);
    return canvas;
  };
})();
return scarecrow_16bit;
},
function(){
const barbedwire_16bit = (() => {
  // 有刺鉄線　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const wire = { x: -25, y: -21, rows: [
    "....................KK.............................",
    "...KK...............KKKK...........................",
    "...KKKK..............KSKKK....K.......KK...........",
    "....KSKKK....K.......KWSSKKKKAK.......KKKK.........",
    "....KWSSKKKKAK.......KKWSSSAAAK........KSKKK....K..",
    "....KKWSSSAAAKKK.....KKWSSAAAAK....KKKKKWSSKKKKAK..",
    "....KKWSSAAAAKKKKK..KKKSSSSAAAK..KKAAAAKKWSSSAAAK..",
    ".....KSSSSAAAKAAKKKKKKAWWWAKAAKKKACBAAAKKWSSAAAAK..",
    "...KKAWWWAKAAKBAADKAKAABAAABAKKKACCCBAAAKSSSSAAAK..",
    "...KAABAAABAKKCBAKCBKAAKAAAKKKKACCADCBKKAWWWAKAAK..",
    "...KAAKAAAKKKKDDKACCKAAAKBKSKKACCDDDDKKAABAAABAKK..",
    "..KKAAAKBKSKKKKKACCAKAAAKSSSKCBCADDKKKKAAKAAAKKKK..",
    "..KKAAAKSSSK..KKACADKAKKKKSSSACBDDKKK.KAAAKBKSKKK..",
    ".KCKAKKKKSSS..KACCDDKKKKKKKSSKCCBDKKK.KAAAKSSSKDKK.",
    ".KAKKKDKKKSSK.KACADDKKKK..KKSKADDKKKK.KAKKKKSSSDKK.",
    ".KAKCBKK.KKSK.KCBADKKDKK...KKKADKKDKK.KKK.KKKSSKKK.",
    "KACCDDKK..KKKKACCBDKKADKK.KACKDDKKADKKK....KKKSKDKK",
    "KACADDKK....KKACACBKKADKK.KACADDKKADKK.....KKKKKDKK",
    "KAAADKK......KAAADKKAADKK.KAAADKKCBDKK......KAAKDKK",
    "KAAADKK......KAAADKKBADKK.KAAADKKACBKK......KAAADKK",
    "KAAADKK......KAAADKKCBDKK.KAAADKKAADKK......KAAADKK",
    "KAAADKK......KAAADKKACBKK.KAAADKKAADKK......KCBADKK",
    "KAAADKK......KAAADKKAADKK.KAAADKKAADKK......KACBDKK",
    "KAAADKK......KCBADKKAADKK.KAAADKKAADKK......KAACBKK",
    "KAAADKK......KACBDKKAADKK.KAKKDKKAADKK......KAAADKK",
    "KKAAADKK..KK.KKACBDKKDDKK.KKKKKKKKDDKK.....KAAADDKK",
    "KKAAADKK..KKKKKAAADKKDDKK.KKCKSKKKDDKKK....KAAADDKK",
    ".KAAADKK...KSKKKAADKKDKK...KAKWSSKKKKAK....KAAADKK.",
    ".KKCBADKK..KWSSKKKKAKKKK...KKKKWSSSAAAK...KAAADDKK.",
    ".KKACBADKK.KKWSSSAAAKKKK...KKKKWSSAAAAK..KACBADDKK.",
    "..KKACBAKKKKKWSSAAAAKKKK...KKKKSSSSAAAK.KKAACBDKK..",
    "..KKDAAAADKKKSSSSAAAKADKKKKAKKAWWWAKAAKKAAAADCBKK..",
    "...KKDAAAAKKAWWWAKAAKAAAAAAAKAABAAABAKKAAAADDDKK...",
    "....KKDACBKAABAAABAKKACBAAAAKAAKAAAKKKCBAADDDKK....",
    ".....KKDDCKAAKAAAKKKDDACBAADKAAAKBKSKAACBDDDKK.....",
    "......KKKDKAAAKBKSKKKKDDCBDDKAAAKSSSKDDDCBKKK......",
    ".......KKKKAAAKSSSK.KKKKKKKKKAKKKKSSSKKKKKKK.......",
    ".........KKAKKKKSSS...KKKKKKKKK.KKKSSKKKKK.........",
    "..........KKK.KKKSSK........K.....KKSK.............",
    "..........K.....KKSK...............KKK.............",
    ".................KKK.................K.............",
    "...................K..............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const t = frame % 44;
    const tension = pulse(t, 2, 15, 20, 35);
    stretch(wire, 0, 0, 1 + .05 * tension, 1 - .13 * tension);
    for (const [x, y, at] of [[-17, -12, 5], [0, -13, 13], [18, -11, 21], [8, 11, 29], [-10, 12, 36]]) {
      const glint = Math.round(2 * pulse(t, at - 4, at, at + 1, at + 5));
      if (glint) shine(Math.round(x * (1 + .05 * tension)), Math.round(y * (1 - .13 * tension)), glint);
    }
    return canvas;
  };
})();
return barbedwire_16bit;
},
function(){
const steeldrum_16bit = (() => {
  // ドラム缶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    W: "#ffffff", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const drum = { x: -20, y: -25, rows: [
    "..............KKKKKKKKKKKK...............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "....KKKKKKKKKKKdddddddddbKKKKKKKKKK......",
    "...KKKKKdddddddddddddddddddddddKKKKKK....",
    "..KKKdddnnnnnnnnaaaaaaaaadddddddddKKKKK..",
    ".KKKddWWWWaaaaaaaaaaaaaaaaaaaaaddddbKKKK.",
    "KKKddddaaaaaaaacccccccccccaaaaaaaaddbbKKK",
    "KKddddaaacccccccccccccccccccccccaaaddbbKK",
    "KKbddaaccddddddddddddddddddcccccccaabbbKK",
    "KKbbddcccddddddddddddddddddccccccccbbbbKK",
    "KKKbbddcccccccccccccccccccccccccccbbbbKKK",
    "KKKKKbbbdcccccccccccccccccccccccbbbbKKKKK",
    ".KKKKKKbbbnnnnbcccccccccccbbbbbbbbKKKKKK.",
    ".KKKBKKKKKbbbbbbbbbbbbbbbbbbbbbKKKKKaKKK.",
    "KKKKBbbKKKKKKKKKbbbbbbbbbKKKKKKKKKaaaKKKK",
    "KKbbbbbccdKKKKKKKKKKKKKKKKKKKKKbbbaSbbbKK",
    "KKbddbbccddddcccKKKKKKKKKcccccbbbbabbbbKK",
    "KKbbddbccddddcccccccccccccccccbbbbbddbbKK",
    "KKbbbddnnbdddcccccccccccccccccbbddddbbbKK",
    "KKKbbbbbnnnnnncccccccccccccbdddddbbbbbKKK",
    "KKKKbbbbbbbbbnddddddddddddddbbbbbbbbbKKKK",
    ".KKKKKKbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKKKK.",
    "..KKBbbKKKKKbbbbbbbbbbbbbbbbbKKKKKaSaKK..",
    "..KKBbbccdddKKKKKKKKKKKKKKKKKcbbbbaSaKK..",
    "..KKBbbccddddcccccccccccccccccbbbbaSaKK..",
    "..KKBbbccddddcccccccccccccccccbbbbaSaKK..",
    ".KKKBbbccddddcccccccccccccccccbbbbaSaKKK.",
    "KKKKBbbccddddcccccccccccccccccbbbbaSaKKKK",
    "KKbbbbbccddddcccccccccccccccccbbbbaSbbbKK",
    "KKbddbbccddddcccccccccccccccccbbbbabbbbKK",
    "KKbbddbccddddcccccccccccccccccbbbbbddbbKK",
    "KKbbbddnnbdddcccccccccccccccccbbddddbbbKK",
    "KKKbbbbbnnnnnncccccccccccccbdddddbbbbbKKK",
    "KKKKbbbbbbbbbnddddddddddddddbbbbbbbbbKKKK",
    ".KKKKKKbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKKKK.",
    "..KKBbbKKKKKbbbbbbbbbbbbbbbbbKKKKKaSaKK..",
    "..KKBbbcccccKKKKKKKKKKKKKKKKKcbbbbaSaKK..",
    ".KKKBbcccccccccccccccccccccccccbbbaSaKKK.",
    "KKKKBbcccccccccccccccccccccccccbbbaaaKKKK",
    "KKbbbcccccccccccccccccccccccccccbbaabbbKK",
    "KKbddbcccccccccccccccccccccccccbbbabbbbKK",
    "KKbbddbccccccccccccccccccccccccbbbbddbbKK",
    "KKbbbddnnbcccccccccccccccccccaabddddbbbKK",
    "KKKbbbbbnnnnnncccccccccccccbdddddbbbbbKKK",
    "KKKKbbbbbbbbbnddddddddddddddbbbbbbbbbKKKK",
    ".KKKKKKbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKKKK.",
    "..KKKKKKKKKKbbbbbbbbbbbbbbbbbKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKKKKKKKKKK..........."
  ] };

  const bung = { x: -4, y: -3, rows: [
    "...SSS...",
    ".WWWDDSS.",
    "SDDBBBDDS",
    "KSSBBBSSK",
    ".KKSSSKK.",
    "...KKK..."
  ] };

  const gloss = { x: -1, y: -10, rows: [
    "nnn.",
    "nnn.",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "dddd",
    "nndd",
    "nndd",
    "nndd",
    "nndd",
    "dddd",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    ".dd.",
    ".dd."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.PI * t / 24;
    paint(drum);
    paint(bung, Math.round(9 * Math.cos(angle)), -17 + Math.round(2 * Math.sin(angle)));
    paint(gloss, -9 + Math.round(3 * Math.sin(angle)));
    return canvas;
  };
})();
return steeldrum_16bit;
},
function(){
const mooringpost_16bit = (() => {
  // 船の係留柱　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab"
  };

  const foot = { x: -23, y: 3, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    "...KKKBSAAAAAAAADDDDDDDDDAAAAAAAAAAAASBBKKK...",
    "..KKKBSSAAADDDDDDDDDDDDDDDDDDDAAAAAAASSBBKKK..",
    ".KKKBSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBBKKK.",
    "KKKBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBBKKK",
    "KKBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBBKK",
    "KKBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBBBKK",
    "KKBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBBBBKK",
    "KKKBBBSSSSSDDDDDDDDDDDDDDDDDDDSSSSSSSSSBBBBKKK",
    "KKDDBBCCCCCCCCCCDDDDDDDDDSSSSSSSSSSSSSBBBBDDKK",
    "KKDDDBCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBBBBBBDDDKK",
    "KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    "KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDKKK",
    ".KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDKKK.",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const frontstuds = { x: -18, y: 11, rows: [
    "..BBB..........................BBB..",
    ".ACCS.........................ACCS..",
    ".DSSSD........................DSSSD.",
    "KKSSSKK......................KKSSSKK",
    ".KKDKK........................KKDKK.",
    "..KKK..........................KKK.."
  ] };

  const casting = { x: -18, y: -21, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKK......",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...........KKKJJJJJJJJJJJJJJJJJJJJJJKKK....",
    "..........KKKGGGGGGGGGGGGGGGGGGGGGTTJKKK...",
    "........KKKKJGGGGYYYYYYYGGGGGGGGGGGGJJKKK..",
    "......KKKKKJGYYWWWWWWYYYYYYYGGGGGGGGGJJKKK.",
    ".....KKKKDJOYYYWWWWWWYYYYYYYYGGGGGGGGGGJKKK",
    ".....KKDDHOGIIYYYYYYYYYYYYYYGGGGGGGGGGGGHKK",
    "....KKKDBHOGIIGGGYYYYYYYGGGGGGGGGTTTTTGGHKK",
    "....KKDDBHGGGGGGGGGGGGGGGGGGGGGGGTTTTTGJHKK",
    "....KKDBBBHGGGGGGGGGGGGGGGGGGGGGGTTTTTGHKKK",
    "...KKKDBBBSGGGGGGGGGGGGGGGGGGGGGGGGGGGHKKK.",
    "...KKDDBBBSSGGGGGGGGGOOOOOOOOOOOOOOJJHKKK..",
    "...KKDBBBSSSGGGJJJJJJJJJJJJJJJJJJJJJHDDKK..",
    "..KKKDBBSSSSSSHHHHHHHHHHHHHHHHHHHHHHDDDKK..",
    "..KKDBBBSSSSSBBBBBBBBBBBDDDDDDDDDDDDDDDKK..",
    "..KKDBBSSSSSSBBBBBBBBBBDDDDDDDDDKKKKKKKKK..",
    "..KKDBBSSSSSBBBBBBBBBBDDDDKKKKKKKKKKKKKK...",
    "..KKDBBSSSSSBBBBBBBBBBDDDDKKKKKKK..........",
    "..KKDBBAASSSBBBBBBBBDBDDDDKK...............",
    "..KKDBBAASSSBBBBBBBBDBDDDKKK...............",
    "..KKDBBAASSSBBBBBBBBDBDDDKK................",
    "..KKDBSAASSSBBBBBBBBDBDDDKK................",
    ".KKKBBSAASSBBBBBBBBBDBDDDKK................",
    ".KKDBBSAASSBBBBBBBBBDBDDDKK................",
    ".KKDBBSSSSSBBBBBBBBBDBDDDKK................",
    ".KKDBBSSSSSBBBBBBBBBDBDDDKK................",
    ".KKDBBBBSSSBBBBBBBBBDBDDKKK................",
    "KKKDBBBBBBBBBBBBBBBBBDDDKKK................",
    "KKDDDBBBBBBBBBBBBBBBDDDDDKK................",
    "KKKDDDBBBBBBBBBBBBBDDDDDKKK................",
    ".KKKDDDDDDBBBBBDDDDDDDDKKK.................",
    "..KKKKDDDDDDDDDDDDDDDKKKK..................",
    "...KKKKKKKDDDDDDDKKKKKKK...................",
    ".....KKKKKKKKKKKKKKKKK.....................",
    ".........KKKKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const pull = pulse(t, 4, 14, 17, 34);
    paint(foot);
    bend(casting, (_, y) => Math.max(0, 9 - y) * .085 * pull);
    paint(frontstuds);
    if (t >= 8 && t < 21) {
      const x = -2 + Math.round((t - 8) * 1.6);
      span(x, -14, 3, "Y");
      span(x + 1, -15, 2, "W");
    }
    return canvas;
  };
})();
return mooringpost_16bit;
},
function(){
const pier_16bit = (() => {
  // 桟橋　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588"
  };

  const beam = { x: -19, y: -20, rows: [
    ".......KKKKKK.............KKKKKK.......",
    "......KKKKKKKK...........KKKKKKKK......",
    "......KKjjjjKK...........KKjjjjKK......",
    "......KKjjjjKK...........KKjjjjKK......",
    "......KKjjjjKK...........KKjjjjKKK.....",
    ".....KKKjjjjKK...........KKjjjjjKK.....",
    ".....KKjjjjKKK...........KKKjjjjKK.....",
    ".....KKjjjjKK.............KKjjjjKK.....",
    ".....KKjjjjKK.............KKjjjjKK.....",
    ".....KKjjjjKK.............KKjjjjKK.....",
    ".....KKjjjjKK.............KKjjjjKKK....",
    "....KKKjjjjKK.............KKjjjjjKK....",
    "....KKjjjjjKK.............KKjjjjjKK....",
    "....KKjjjjjKK.............KKjjjjjKK....",
    "....KKjjjjKKK.............KKKjjjjKK....",
    "....KKjjjjKK...............KKjjjjKK....",
    "....KKjjjjKK...............KKjjjjKKK...",
    "...KKKjjjjKK...............KKjjjjjKK...",
    "...KKjjjjjKK...............KKjjjjjKK...",
    "...KKjjjjjKK...............KKjjjjjKK...",
    "...KKjjjjjKK...............KKjjjjjKK...",
    "...KKjjjjKKK...............KKKjjjjKK...",
    "...KKjjjjKK.................KKjjjjKKK..",
    "..KKKjjjjKK.................KKjjjjjKK..",
    "..KKjjjjjKK.................KKjjjjjKK..",
    "..KKjjjjjKK.................KKjjjjjKK..",
    "..KKjjjjjKK.................KKjjjjjKK..",
    "..KKjjjjjKK.................KKjjjjjKK..",
    "..KKjjjjKKK.................KKKjjjjKKK.",
    ".KKKjjjjKK...................KKjjjjjKK.",
    ".KKjjjjjKK...................KKjjjjjKK.",
    ".KKjjjjjKK...................KKjjjjjKK.",
    ".KKjjjjjKKKKKKKKKKKKKKKKKKKKKKKjjjjjKK.",
    "KKKjjjjjKKKKKKKKKKKKKKKKKKKKKKKjjjjjKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKKjjjKKKKKKKKKKKKKKKKKKKKKKKKKjjjKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKK.......................KKKKK..."
  ] };

  const plank0 = { x: -13, y: -20, rows: [
    "...KKKKKKKKKKKKKKKKKKKKK..",
    "..KjHHHHHHHHHHHHHHHHHHHjK.",
    ".KjIIIIIIIITTTTTTTTTTITTjK",
    ".KjOOHOOOOOOOOOOOTTTTHTTjK",
    "KJJJJJJJOOOOOOOOOOOOOOHHjK",
    ".KjjHHHHHHHHHHHHHHHHHHHjjK",
    "..KjjjjjjjjjjjjjjjjjjjjjK.",
    "...KKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank1 = { x: -13, y: -15, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIITTTTTTTTTTTITTjK",
    "KjOOHOOOOOOOOOOTTTTTTTHOHjK",
    "KjHOJJJJJJJOOOOOOOOOOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank2 = { x: -14, y: -10, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIITTTTTTTTTTTTTITTjK",
    "KjOOHOOOOOOOOOTTTTTTTOOOHOHjK",
    "KjHOOOOOJJJJJJJOOOOOOOOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank3 = { x: -15, y: -5, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIIITTTTTTTTTTTTTTITTjK",
    "KjOOHOOOOOOOOTTTTTTTOOOOOOHOHjK",
    "KjHOOOOOOOOOJJJJJJJOOOOOOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank4 = { x: -16, y: 0, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIIIITTTTTTTTTTTTTTTITTjK",
    "KjOOHOOOOOOOTTTTTTTOOOOOOOOOHOHjK",
    "KjHOOOOOOOOOOOOOJJJJJJJOOOOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank5 = { x: -17, y: 5, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIIIITTTTTTTTTTTTTTTTTITTjK",
    "KjOOHOOOOOOTTTTTTTOOOOOOOOOOOOHOHjK",
    "KjHOOOOOOOOOOOOOOOOOJJJJJJJOOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const plank6 = { x: -18, y: 10, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjIIIIIIIIIIIITTTTTTTTTTTTTTTTTTITTjK",
    "KjOOHOOOOOTTTTTTTOOOOOOOOOOOOOOOHOHjK",
    "KjHOOOOOOOOOOOOOOOOOOOOOJJJJJJJOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const piles = { x: -25, y: -24, rows: [
    ".........KKKKK.......................KKKKK.........",
    "........KTTTTTK.....................KTTTTTK........",
    ".......KTTIIITTK...................KTTIIITTK.......",
    ".......KTIIHHITK...................KTIIHHITK.......",
    ".......KTTIIITTK...................KTTIIITTK.......",
    ".......KKTTTTTKK...................KKTTTTTKK.......",
    ".......KjKKKKKjK...................KjKKKKKjK.......",
    ".......KjOKKKHjK...................KjOKKKHjK.......",
    ".......KjOJJJHjK...................KjOJJJHjK.......",
    ".......KjOJJJHjK...................KjOJJJHjK.......",
    ".......KjOJJJHjK...................KjOJJJHjK.......",
    ".......KjOOOHHjK...................KjOOOHHjK.......",
    ".......KjHHHHHjK...................KjHHHHHjK.......",
    ".......KjjjjjjjK...................KjjjjjjjK.......",
    ".......KjjjjjjjK...................KjjjjjjjK.......",
    "......KKKjjjjjK.....................KjjjjjKKK......",
    ".....KTTTTTKKK.......................KKKTTTTTK.....",
    "....KTIIIIITK.........................KTIIIIITK....",
    "...KTIIIHHIITK.......................KTIIIHHIITK...",
    "...KKTIIIIITKK.......................KKTIIIIITKK...",
    "...KKKTTTTTKKK.......................KKKTTTTTKKK...",
    "...KjKKKKKKKjK.......................KjKKKKKKKjK...",
    "...KjOOKKKHHjK.......................KjOOKKKHHjK...",
    "...KjOOJJJHHjK.......................KjOOJJJHHjK...",
    "...KjOOJJJHHjK.......................KjOOJJJHHjK...",
    "...KjOOJJJHHjK.......................KjOOJJJHHjK...",
    "...KjOOOOHHHjK.......................KjOOOOHHHjK...",
    "...KjHHHHHHHjK.......................KjHHHHHHHjK...",
    "...KjjjjjjjjjK.......................KjjjjjjjjjK...",
    "...KjjjjjjjjjK.......................KjjjjjjjjjK...",
    "...KKjjjjjjjK.........................KjjjjjjjKK...",
    "..KTTTTTKKKK...........................KKKKTTTTTK..",
    ".KTIIIIITK...............................KTIIIIITK.",
    "KTIIIHHIITK.............................KTIIIHHIITK",
    "KKTIIIIITKK.............................KKTIIIIITKK",
    "KKKTTTTTKKK.............................KKKTTTTTKKK",
    "KjKKKKKKKjK.............................KjKKKKKKKjK",
    "KjOOKKKHHjK.............................KjOOKKKHHjK",
    "KjOOJJJHHjK.............................KjOOJJJHHjK",
    "KjOOJJJHHjK.............................KjOOJJJHHjK",
    "KjOOJJJHHjK.............................KjOOJJJHHjK",
    "KjOOOOHHHjK.............................KjOOOOHHHjK",
    "KjHHHHHHHjK.............................KjHHHHHHHjK",
    "KjjjjjjjjjK.............................KjjjjjjjjjK",
    "KjjjjjjjjjK.............................KjjjjjjjjjK",
    ".KjjjjjjjK...............................KjjjjjjjK.",
    "..KKKKKKK.................................KKKKKKK.."
  ] };

  const wet = { x: -2, y: 0, rows: [
    "SSDDD",
    "DDDDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(beam);
    const boards = [plank0, plank1, plank2, plank3, plank4, plank5, plank6];
    boards.forEach((board, i) => {
      paint(board, 0, -Math.round(pulse(t, i * 4, 6 + i * 4, 8 + i * 4, 16 + i * 4)));
    });
    paint(piles);
    for (let i = 0; i < 3; i++) {
      const rise = Math.round(2 * pulse(t, 9 * i, 10 + 9 * i, 14 + 9 * i, 22 + 9 * i));
      for (const side of [-1, 1]) paint(wet, side * (14 + 3 * i), 15 * i - 11 - rise);
    }
    return canvas;
  };
})();
return pier_16bit;
},
function(){
const buoy_16bit = (() => {
  // 航路ブイ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", O: "#d97a12",
    Y: "#ffed76"
  };

  const float = { x: -19, y: -25, rows: [
    "................KKKKKKK................",
    "...............KKKKKKKKK...............",
    "..............KKKMMMMMKKK..............",
    ".............KKKMRRRRRMKKK.............",
    ".............KKMRPPPRRRMKK.............",
    ".............KKMRPPPRRRMKK.............",
    ".............KKMRRRRRRRMKK.............",
    "............KKKKMRRRRRMKKKK............",
    "...........KKKDDDMMMMMDDDKKK...........",
    "...........KKDDAAAAAAADDDDKK...........",
    "...........KKDDDDDDDDDDDDDKK...........",
    "...........KKKDDDDDDDDDDDKKK...........",
    "............KKKKMPRRRMMKKKK............",
    ".............KKKMPRRRMMKKK.............",
    "..............KKMPRRRMMKK..............",
    "..............KKMPRRRMMKK..............",
    "...........KKKKKMRRRRMMKKKKK...........",
    "..........KKKKKKMRRRRMMKKKKKK..........",
    ".........KKKDDDDDMMMMMDDDDDKKK.........",
    ".........KKDBBSSSSSBBBBBBBDDKK.........",
    ".........KKDBBSSSSSBBBBBBBDDKK.........",
    ".........KKDBBBBBBBBBBBBBBDDKK.........",
    ".........KKMDDDDDDDDDDDDDDDMKK.........",
    "........KKKMRRPPPPRRRRREEEEMKKK........",
    ".......KKKMRRRPPPPRRRRREEEEMMKKK.......",
    "......KKKWWWWPPPPRRRRRRREESSSSKKK......",
    "......KKSWWWWWWWWWWWWWWWWSSSSSSKK......",
    ".....KKKWWWWWWWWWWWWWWWWWWCCCSSKKK.....",
    ".....KKSWWWWWWWWWWWWWWWWWWCCCSSSKK.....",
    "....KKKWWWWWWWWWWWWWWWWWWWCCCSSSKKK....",
    "....KKSWWWWWWWWWWWWWWWWWWWCCCSSSSKK....",
    "....KKKRSSSWWWWWWWWWWWWWWWWWSSSMKKK....",
    "....KKMRRRPPSSSSSSSSSSSSSSSEEEEEMKK....",
    "...KKKRRRPPWWPPRRRRRRRRRRRREEEEEMKKK...",
    "...KKMRRRPPWWPPRRRRRRRRRRRREEEEEEMKK...",
    "..KKKRRRPPPWWPPRRRRRRRRRRRRREEEEEMKKK..",
    ".KKKMRRRPPPPPPRRRRRRRRRRRRRREEEEEEMKKK.",
    "KKKMRRRRRRRPPPRRRRRRRRRRRRRREEEEEEMMKKK",
    "KKMMMMRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKK",
    "KKKMMMMMRRRRRRPPPPPPPPPPRRRRREEEMMMMKKK",
    "KKKKMMMMMMMMRRRRRRRRRRRRRRRRRMMMMMMKKKK",
    ".KKKKMMMMMMMMMMMMRRRRRRMMMMMMMMMMMKKKK.",
    "..KKKKKKMMMMMMMMMMMMMMMMMMMMMMMKKKKKK..",
    "...KKKDDKKKKKKKMMMMMMMMMKKKKKKKDDKKK...",
    "....KKKDDDDDDDDKKKKKKKKKDDDDDDDDKKK....",
    ".....KKKKDDDDDDDDDDDDDDDDDDDDDKKKK.....",
    "......KKKKKKKKKDDDDDDDDDKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKK.............."
  ] };

  const signal = { x: -4, y: -23, rows: [
    "..OOOOO..",
    ".OYYYYYO.",
    "OYWWWWYYO",
    "OYWWWWYYO",
    "OYWWWWYYO",
    ".OYYYYYO.",
    "..OOOOO.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 32, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const rock = Math.sin(phase) * .145;
    const bob = -Math.round(1.5 * Math.sin(phase * 2));
    tilt(float, 0, 10, rock, 0, bob);
    if ((t >= 9 && t < 14) || (t >= 17 && t < 21)) tilt(signal, 0, 10, rock, 0, bob);
    return canvas;
  };
})();
return buoy_16bit;
}
]);
