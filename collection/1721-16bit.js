window.pixelBatch("1721-16bit",[
function(){
const kitchentimer_16bit = (() => {
  // キッチンタイマー　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", F: "#fffbd0"
  };

  const base = { x: -24, y: -4, rows: [
    ".................KKKKKKKKKKK.....................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKRRRRRRRRRKKKKKKKKKKKKKKKKKKK...",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    ".KKKDBBBBBBBBBBBSSSSSSSSSSSBBBBBBBBBBBBBBBBBDKKK.",
    "KKKDBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBDKKK",
    "KKDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDKK",
    "KKDBBSSSCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBCCBBBBDKK",
    "KKDBCSSSCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBCCBBCBDKK",
    "KKDBCSSSCCSSSSSSWWSSSSSSSSSSSSSSWWSSSSBBCCBBCBDKK",
    "KKDBCBSSCCSSWSSSWWSSSSSSWWSSSSSSWWSSWBBBCCBBCBDKK",
    "KKDDBBBBCCSSWSSSWWSSSSSSWWSSSSSSWWBBWBBBCCBBBDDKK",
    "KKEDDBBBBBBBWBBBWWSSWSSSWWSBWBBBWWBBWBBBBBBBDDKKK",
    "KKEEDDBBBBBBBBBBWWBBWBBBWWBBWBBBWWBBBBBBBBBDDMKK.",
    "KKKERDDDDDDBBBBBBBBBWBBBWWBBWBBBBBBBBBDDDDDDMMKK.",
    ".KKEERRDDDDDDDDDDDBBBBBBBBBBBBBDDDDDDDDDDDEEMMKK.",
    ".KKKEERRRRRDDDDDDDDDDDDDDDDDDDDDDDDDDDREEEEMMKKK.",
    "..KKMMEERRRRRRRRRRDDDDDDFDDDDDDRRRRRREEEEMMMMKK..",
    "..KKKMMEEERRRRRRRRRRRRRFFFRRRRRRRRREEEEEMMMMKKK..",
    "...KKKKMMMEEERRRRRRRRRFFFFFRRRRREEEEEMMMMMKKKK...",
    "....KKKKMMMMMEEEEERRRFFFFFFFEEEEEEMMMMMMMKKKK....",
    "......KKKKDMMMMMMMMEEEEEEEEEMMMMMMMMMMDKKKK......",
    ".......KKKKKDDMMMMMMMMMMMMMMMMMMMMMDDKKKKK.......",
    ".........KKKKKKDDDDDMMMMMMMMMDDDDDKKKKKK.........",
    "...........KKKKKKKKKDDDDDDDDDKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    "...................KKKKKKKKKKK..................."
  ] };

  const top = { x: -24, y: -22, rows: [
    "..................KKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKRRRRRRREEKKKKKKKKK............",
    ".........KKKKKKRRRRRRRRRRRRRRREEEKKKKKK..........",
    "........KKKKRRRRPPPPPRRRRRRRRRRRREEEKKKK.........",
    ".......KKKRRPPPPPPPPPRRRRRRRRRRRRRREEEKKKK.......",
    "......KKKRPPPPPPPRRRRRRRRRRRRRRRRRRREEEKKKK......",
    ".....KKKRPPPPPPPRRRRRRRRRRRRRRRRRRRRREEEEKKK.....",
    "....KKKRPPWWWPRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK....",
    "...KKKRPPWWWWWRRRRRRRRRRRRRRRRRRRRPPPPREEEEKK....",
    "..KKKRRPWWWWWWWRRRRRRRRRRRRRRRRRRRPPPPRREEEKKK...",
    "..KKRRPPPWWWWWRRRRRRRRRRRRRRRRRRRRPPPPRRREEEKKK..",
    "..KKRRPPPPWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    ".KKKRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    ".KKRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEKKK.",
    ".KKRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK.",
    ".KKRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK.",
    "KKKRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK",
    "KKMRRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMKK",
    "KKMERREERRRRPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMKK",
    "KKMMRRREEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEREEEEMMKK",
    "KKKMRRRRREEEERRRRRRRRRRRRRRRRRRRRRREEEERREEEEMKKK",
    ".KKMERRRRREEEEEEEEEEEEERRRRRRRRRREEEERRREEEEEMKK.",
    ".KKKMERRRRRREEEEEEEEEEEEEEEEEEEEEEEERRREEEEEMKKK.",
    "..KKKMERRRRRRREEEEEEEEEEEEEEEEEEERRRRREEEEEMKKK..",
    "...KKKEERRRRRRRRRRRREEEEEEEERRRRRRRRREEEEEEKKK...",
    "....KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMKK....",
    "....KKKMEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMKKK....",
    ".....KKKMMEERRRRRRRRRRRRRRRRRRRRREEEEEEMMKKK.....",
    "......KKKKMEEEERRRRRRRRRRRRRRREEEEEEEEMKKKK......",
    ".......KKKKMMEEEEEERRRRRRREEEEEEEEEEMMKKKK.......",
    ".........KKKKMMMEEEEEEEEEEEEEEEEEMMMKKKK.........",
    "..........KKKKKKMMMMMEEEEEEEMMMMMKKKKKK..........",
    "............KKKKKKKKKMMMMMMMKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKK...................."
  ] };

  const dial = { x: -6, y: -24, rows: [
    ".....KKK.....",
    "....KRREK....",
    "...KRRRREK...",
    "..KRWWRRREK..",
    ".KRPWWRRRREK.",
    "KMPPWWPRRREMK",
    "KMPPWWPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMPPPPPRRREMK",
    "KMRPPPRRRREMK",
    "KMRRPRRRRREMK",
    "KMEFFFFFFEEMK",
    ".KMEFFFFFEMK.",
    "..KMEFFFEMK..",
    "...KMFFFMK...",
    "....KMFMK....",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const turn = pulse(t, 1, 15, 20, 36);
    const bell = t >= 36 && t <= 45 ? [0, 1, -1, 2, -2, 1, -1, 1, 0, 0][t - 36] : 0;
    paint(base, 0, 3);
    paint(top, bell, -2);
    tilt(dial, 0, -15, -.54 * turn, Math.round(turn * 5) + bell, -2);
    const tip = Math.round(turn * 11) + bell;
    stroke(tip, -2, tip, 1, 2, "F");
    return canvas;
  };
})();
return kitchentimer_16bit;
},
function(){
const ricepaddle_16bit = (() => {
  // しゃもじ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
  };

  const paddle = { x: -22, y: -27, rows: [
    ".............................KKKKKKKKK..........",
    "...........................KKKKKKKKKKKKKKK......",
    "........................KKKKKKAWAWWWCKKKKKKK....",
    ".......................KKKKKAWWWWWWWWWWCCKKKK...",
    ".....................KKKKAAWWWWWWWWWWWWWWCCKKK..",
    "....................KKKKKAWWWWWWCCWWWWWWWWCCKK..",
    "...................KKKAAWWWWWWWWAAWWWWWWWWCCKK..",
    "..................KKKAAWWWWWWWWWWWWWWWWWWWWCKKK.",
    ".................KKKAAWWWWWWWWWWWWWWWWWWWWWWCKK.",
    ".................KKAACWWCCWWWCCWWWCCWWWCCWWWCKKK",
    ".................KKACWWWAAWWWAAWWWAAWWWAAWWWCCKK",
    "................KKKAWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "...............KKKAWWWWWWWWWWWWWWWWWWWWWWWWWCKKK",
    "...............KKACCWWCCWWWCCWWWCCWWWCCWWWCCCCKK",
    "...............KKACWWWAAWWWAAWWWAAWWWAAWWWAACAKK",
    "..............KKKACWWWWWWWWWWWWWWWWWWWWWWWWWCAKK",
    "..............KKACCWWWWWWWWWWWWWWWWWWWWWWWWCCAKK",
    "..............KKACCWWWWWCCWWWCCWWWCCWWWCCWWCCSKK",
    "..............KKAAWWWWWWAAWWWAAWWWAAWWWAAWWCAKKK",
    "..............KKACWWWWWWWWWWWWWWWWWWWWWWWWCCSKK.",
    "..............KKACCWWWWWWWWWWWWWWWWWWWWWWCCAAKK.",
    "..............KKACCWWWWWWWWCCWWWCCWWWCCWWCAASKK.",
    "..............KKACCWWWWWWWWAAWWWAAWWWAAWCCCSKKK.",
    "..............KKCCCCWWWWWWWWWWWWWWWWWWWCCCSKKK..",
    ".............KKKCCCWCWWWWWWWWWWWWWWWWCCCCAKKK...",
    ".............KKCCCWWWWWWWWWWWCCWWWCCCCCCASKK....",
    ".............KKCCWWWCCWCWWWWWAAWWWAACCCAASKK....",
    "............KKKCWWWCCCCCCWWWWWCCWCCCCAAASKKK....",
    "...........KKKCWWWCCCCCCCCCWCCCCCCCCASASKKK.....",
    "..........KKKAWWWCCCCCCCCCCCCCCCCCCASSSKKK......",
    ".........KKKAAWWCCCCCCCCCCCCCCAACAASSKKKK.......",
    "........KKKAAWWCCCCCCCCCCAAAAAAAASSSKKKK........",
    ".......KKKAAWWCCCCCCCCCCASAASSASSSSKKK..........",
    "......KKKAAWWWWCCCCCCCCSSSSSSSSKKKKKK...........",
    "......KKAAWWWWCCCCCCCCSKKKKKKKKKKKKK............",
    ".....KKKAWWWWCCCCCCCASSKKKKKKKKK................",
    "....KKKAWWWWCCCCCCCASSKKK.......................",
    "...KKKAWWWWCCCCCCCASSKKK........................",
    "..KKKAWWWWCCCCCCCASSKKK.........................",
    ".KKKAWWWWCCCCCCCASSKKK..........................",
    "KKKAWWBBBCCCCCCAASKKK...........................",
    "KKSWWBB.BBCCCCAASKKK............................",
    "KKSABB...BBCCAASKKK.............................",
    "KKSAB.....BCAASKKK..............................",
    "KKSCBB...BBAASKKK...............................",
    "KKSABBB.BBBASKKK................................",
    "KKKACBBBBBASKKK.................................",
    ".KKSAASSAASKKK..................................",
    ".KKSSSSSSSKKK...................................",
    ".KKKKKKKKKKK....................................",
    "..KKKKKKKKK....................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flip = pulse(t, 3, 16, 20, 36);
    for (let y = -30; y <= 30; y++) {
      for (let x = -30; x <= 30; x++) {
        const narrow = Math.round((x + y) * .23 * flip * Math.min(1, Math.max(0, (x - y + 7) / 14)));
        const c = paddle.rows[y + narrow - paddle.y]?.[x + narrow - paddle.x];
        if (c) dot(x, y, c);
      }
    }
    return canvas;
  };
})();
return ricepaddle_16bit;
},
function(){
const steamerbasket_16bit = (() => {
  // せいろ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", G: "#ffbf55", Y: "#fff393", I: "#ffd588",
    F: "#fff1c0"
  };

  const basket = { x: -24, y: -12, rows: [
    "..................KKKKKKKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKjjjjjjjjjjjKKKKKKKKKKKK.......",
    ".....KKKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKKK.....",
    "...KKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKK...",
    "..KKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKK..",
    "..KKHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHKK..",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "KKKHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHKKK",
    "KKHJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHJHKK",
    "KKHJHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHJHKK",
    "KKHJJTHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHJJJHKK",
    "KKHJOTTTHHHHHHHHHHHjjjjjjjjjjjHHHHHHHHHHHJJJJJHKK",
    "KKHJOTTTTTTTHHHHHHHHHHHHHHHHHHHHHHHHHTTTJJJJJJHKK",
    "KKHJOTTTTOTTTTTTTTTHHHHHHHHHHHTTTTTTTTTJJJJJJJHKK",
    "KKHJOTTTTOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJHKK",
    "KKHJOTTTTOTTTTOTTTTTTTTTTTTTTTTTTTJTTTTJJJJJJJHKK",
    "KKHJOTTTTOTTTTOTTTTOTTTTOTTTTOTTTTJTTTTJOJJJJJHKK",
    "KKHOOTTTTOTTTTOTTTTOTTTTOTTTTOTTTTJTTTTJOOJJJJHKK",
    "KKHOITTTTOTTTTOTTTTOTTTTOTTTTOTTTTJTTTTJOOJJIJHKK",
    "KKJOJIITTTTTTTOTTTTOTTTTOTTTTOTTTTJTTTTTOOIIJJJKK",
    "KKJJHJJIIITTTTOTTTTOTTTTOTTTTOTTTTJTTTTIIIJJHHJKK",
    "KKJJHHTJJJIIITTTTTTOTTTTOTTTTOTTTTTTIIIJJJJJHHJKK",
    "KKHJJJOTTTJJJIIIIITTTTTTTTTTTTTIIIIIJJJJJJJJJJHKK",
    "KKKHJJJOOTTTTJJJJJIIIIIIIIIIIIIJJJJJOOJJJJJJJHKKK",
    ".KKKHHJJJOOOTTHHTTJJJJJJJJJJJJJOOOHHJJJJJJJHHKKK.",
    "..KKKHHHJJJJOOHHOTTTTTTTHHOOOOOOOJHHJJJJJHHHKKK..",
    "...KKKKHHHHHJJJJJJOOOOOOHHOJJJJJJJJJJHHHHHKKKK...",
    "....KKKKKHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHHKKKKK....",
    "......KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK......",
    "........KKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKKKKK.................."
  ] };

  const cover = { x: -25, y: -22, rows: [
    "...................KKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKKIIIIIIIIIIIKKKKKKKKKKKK........",
    ".....KKKKKKKKIIIIIIIJJJJJJJJJJJIIIIIIIKKKKKKKK.....",
    "...KKKKKKIIIIJJJJJJJOOOOOFOOOOOJJJJJJJIIIIKKKKKK...",
    "..KKKKIIIIJJJJOTTTOGGTOOOOOOOGOTTTTGOJJJJIIIIKKKK..",
    ".KKKIIIIJJJIIFFFTTIIIOFFFFIIIOFFFITTIFFFJJJIIIIKKK.",
    "KKKIIIJJJGGTTTOOGGGTHOGGGGGGOOHGOOGTTTTGGGJJJIIIKKK",
    "KKIIIIJJIFFFTIIOIFTFFHHHHHHHHHTIIOFFTIIOIFFJJIIIIKK",
    "KKIIIJJTTTTGGTTTTTTTTGHHHHHHHGGTTTTGGTTTTTTGJJIIIKK",
    "KKIIIIJJFIIOOFFFFOOIIFFOOIIIIOOFFIIOOFFFFIIJJIIIIKK",
    "KKGIIIJJJGGTTTTTGGOTTTTGOGGTTTOGGTGTOTTGGGJJJIIIKKK",
    "KKGGYYIIJJJFFIIITTFFFITTIFFFTTIIIFTTFIIIJJJIIIIJJKK",
    "KKOGYYYYIIJJJJOOTTTGOOGTTTOOGGGTOOTGOJJJJIIIIOOJJKK",
    "KKJOGYYYYYIIIJJJJJJJOOOOOIOOOOOJJJJJJJIIIIGOOOJJJKK",
    "KKHJOGGGGHFFFFFIIIIIJJJJJJJJJJJIIIIIIIGGGGGHOJJJHKK",
    "KKHHJOOGGHYYGGGGGGGGIIIIIIIIIIIGGGGGGGGGOGGHJJJHHKK",
    "KKKHHJJHHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOHHHJJHHKKK",
    ".KKKHHHJJOOOGGGGGGGGGGGGGGHGGGGGGGGOOOOOJJJJHHHKKK.",
    "..KKKHHHHHJJJOOOOOOGGGGGGGHGOOOOOOOOJJJJJHHHHHKKK..",
    "...KKKKHHHHHHJJJJJJOOOOOHHHOOOJJJJJJJJHHHHHHKKKK...",
    "....KKKKKKHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHHKKKKKK....",
    "......KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK......",
    ".........KKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKKKK..................."
  ] };

  const steam = { x: -2, y: -9, rows: [
    "...A..",
    "...AA.",
    "...AAA",
    ".AACA.",
    "ACCAA.",
    "AWWA..",
    "AWW...",
    "AAA...",
    ".AAA..",
    "..AA.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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
    const t = frame % 54;
    const pry = pulse(t, 6, 17, 21, 33) + .4 * pulse(t, 31, 34, 36, 40);
    paint(basket);
    cover.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cover.x + i;
        dot(x, j + cover.y - Math.round((19 + x) * .15 * pry), row[i]);
      }
    });
    for (let k = 0; k < 2; k++) {
      const step = t - k * 5 - 12;
      if (step < 0 || step > 22) continue;
      const fade = pulse(step, -1, 5, 14, 23);
      const x = 17 - k * 7 + Math.round(2 * Math.sin(step / 3));
      stretch(steam, 0, 0, fade, fade, x, -3 - step);
    }
    return canvas;
  };
})();
return steamerbasket_16bit;
},
function(){
const servingtray_16bit = (() => {
  // お盆　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0"
  };

  const tray = { x: -26, y: -16, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKOIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTOKKK.....",
    ".....KKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTOKK.....",
    "....KKKOTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTOKKK....",
    "....KKHTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOKK....",
    "...KKKOFFHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOKKK...",
    "...KKHOFFHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTOHKK...",
    "...KKHTFFHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTOKK...",
    "...KKOFFFHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHTTOKK...",
    "..KKKOFFHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHTTOKKK..",
    "..KKHOFFHHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHHTTOHKK..",
    "..KKHTIIHHOTTTTTTTTTTTIIIIIIIIIIITTTOOOOOOOHHTTTOKK..",
    "..KKOIIIHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHHTTOKK..",
    ".KKKOIIHHJTTTOOOOOOOOOOOOOOOTTTTTTTTTTTTTTOJHHTTOKKK.",
    ".KKHOIIHHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHHTTOHKK.",
    ".KKHTIIHHOTTTTTTTTTTTTTTTTTTOOOOOOOOOTTTTTTOHHTTTOKK.",
    ".KKOIIIHJTTTTTTTTTTTTTTTTTOTTTTTTTTTTTOTTTTOJHTTTOKK.",
    "KKKOIIHHOTTTIIIIIIIIITTTTTTTOOOOOOOOOTTTTTTTOHTTTOKKK",
    "KKHOIIHHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHHTTOHKK",
    "KKHTIIHHTTTTTTTTTTTOOOOOOOOOOOOOOOOOTTTTTTTTTHHTTTOKK",
    "KKOTTTTOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHTTTOKK",
    "KKOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTOKK",
    "KKJOTTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTOJKK",
    "KKJOOTFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTOHKK",
    "KKHJOTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTOJHKK",
    "KKHJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    "KKHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKK",
    "KKHJJJJJJJHHHHHHHHHHHHHHHHJJJJJOOOOOOOOOOOOOOOJJJHHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK",
    ".KKKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKK.",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 52;
    const tip = pulse(t, 1, 17, 20, 44);
    stretch(tray, 0, 9, 1, 1 + tip * .21);
    if (tip > .5) span(-12, 9, Math.round(tip * 8), "F");
    return canvas;
  };
})();
return servingtray_16bit;
},
function(){
const papertowels_16bit = (() => {
  // キッチンペーパー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d"
  };

  const roll = { x: -24, y: -26, rows: [
    ".............KKKKKKKKKKKK...............",
    "........KKKKKKKKKKKKKKKKKKKKKKK.........",
    ".....KKKKKKKKKWWWWWWWWWCKKKKKKKKKK......",
    "...KKKKKKWWWWWWWWWWWWWWWWWWWCCKKKKKK....",
    "..KKKKWWWWWWWWWAAAAAAAAAWWWWWWWCCKKKK...",
    ".KKKWWWWWWAAAAWWWjjjjjWWWAAAAWWWWCCKKK..",
    "KKKCWWWWAAWWWWjjjjjjjjjjjWWWWAAWWCCCKKK.",
    "KKCWWWWAWWWWWjjjjjjjjjjjjjWWWWWAWWCCCKK.",
    "KKCCWWAWWWWWHHjjjjjjjjjjjHHWWWWWACCCCKK.",
    "KKCCWWWAWWWWWHHJJJJJJJJJHHWWWWWAWCCCCKK.",
    "KKBCCCWWAAWWWWHJJJJJJJJJHWWWWAACCCCCBKK.",
    "KKKBCCCCCWAAAAWWWHHHHHWWWAAAACCCCCCBKKK.",
    "KKKCBBCCCCCCCCWAAAAAAAAACCCCCCCCCBBASKKK",
    "KKSCCWBBBCCCCCCCCCCCCCCCCCCCCCBBBAAASSKK",
    "KKSCCWWWWBBBBBBCCCCCCCCCBBBBBBAAAAAASSKK",
    "KKSCCWWWWWWWWWWBBBBBBBBBCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWAWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKSCCWWWWWWWWWWWWCCCCCCCCCCCAAAAAAAASSKK",
    "KKACCCWWWWWWWWWWCCCCCCCCCCCCAAAAAAAASKKK",
    "KKACCCCWWAWWWWWCCCCCCCCCCCCCAAAAAAAASKK.",
    "KKAACCCCWAWWWWCCCCCCCCCCCCCAAAAAAAASSKK.",
    "KKSAACCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSKK.",
    "KKKSAACCCCCCCCCCCCCCCCCCCAAAAAAAASSSKKK.",
    ".KKKSSAACCCCCCCCCCCCCCCAAAAAAAASSSSKKK..",
    "..KKKKSSSAAACCCCCCCAAAAAAAAASSSSSKKKK...",
    "...KKKKKKSSSSSAAAAAAAAASSSSSSSKKKKKK....",
    ".....KKKKKKKKKKSSSSSSSSSKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKK..............."
  ] };

  const sheet = { x: -8, y: -18, rows: [
    "...............KKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKK...",
    "........KKKKKKKKCCCCCCSSKKKKKKK..",
    "....KKKKKKKKKCCCCCCCWCCCCWCCSKKK.",
    ".KKKKKKKKSSCCWWWWWWWWCCCCWWWCCKKK",
    "KKKKKSSSCCWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSASCWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWCWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWCWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWCWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWCWWWCCCCWWWCCCKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWCWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWCWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWCWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWAWWWWWWWWWWWWCCCCWWWCCSKK",
    "KKSAWWWWWWWWWWWWWCWWCCCCCCCCCCSKK",
    "KKSAWWWWWWWWWWWWWWCCCCCSSSSCCCSKK",
    "KKSAWWWWAWWWWWWWCCCCSSSSSSSSSSSKK",
    "KKSAWWWWAWWWWWCCCSSSSSKKKKKSSSSKK",
    "KKSACCWWWWWCCSSSSSKKKKKKKKKKKKKKK",
    "KKSACCCCCCSSSSSKKKKKKKK...KKKKKK.",
    "KKSSSSSSSSSKKKKKKKK..............",
    "KKSSSSKKKKKKKKKK.................",
    "KKKKKKKKKKKK.....................",
    ".KKKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 33, 1, 1);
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
    const t = frame % 52;
    paint(roll);
    const curl = pulse(t, 2, 14, 17, 31) - .18 * pulse(t, 30, 36, 39, 47);
    for (let y = -19; y <= 25; y++) {
      const lift = Math.max(0, y + 9) / 26;
      for (let x = sheet.x; x <= 29; x++) {
        const edge = Math.max(0, x) / 26;
        const wave = edge * edge * curl * lift;
        const i = x - sheet.x - Math.round(3 * wave);
        const j = y - sheet.y + Math.round(12 * wave);
        const color = sheet.rows[j]?.[i];
        if (color) dot(x, y, color);
      }
    }
    return canvas;
  };
})();
return papertowels_16bit;
},
function(){
const canopener_16bit = (() => {
  // 缶切り　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    G: "#ffc523"
  };

  const lever = { x: -23, y: -9, rows: [
    "..........................KKK..........",
    ".........................KKKKKK........",
    "........................KKKBKKKKK......",
    "......................KKKKBBBBKKKKK....",
    ".....................KKKKBBBBBBBKKKKK..",
    "....................KKKBBBBWAAAABBKKKK.",
    "...................KKKBBBBWAAAAABBBBKKK",
    "..................KKKBBBBWAAAAAABBBBBKK",
    ".................KKKBBBBWAAAAAAABBBBKKK",
    "...............KKKKBBBWWAAAAAAABBBBKKK.",
    "..............KKKKBBBWAAAAAAAABBBKKKK..",
    "............KKKKEBBBWAAAAAAAABBBKKKK...",
    "...........KKKKEREBWAAAAAAABBBBKKK.....",
    "..........KKKEERRREAAAAAAABBBKKKK......",
    ".........KKKERRPPRREAAAAABBBKKKK.......",
    ".......KKKKERPPPPRREMAAABBBKKK.........",
    "......KKKKERPPPPRRRREMABBKKKK..........",
    ".....KKKERRPPPRRRRREEEMBKKKK...........",
    "...KKKKERPPPPRRRRREEEMBKKK.............",
    "..KKKKERPPPPRRRREEEEMKKKK..............",
    ".KKKERRPPPRRRRREEEEMKKKK...............",
    "KKKERPPPPRRRRREEEMMKKK.................",
    "KKERPPPPRRRRREEEMMKKK..................",
    "KKERPPRRRRREEEEMMKKK...................",
    "KKERRRRRRREEEEMMKKK....................",
    "KKERRRRRREEEEMMKKK.....................",
    "KKMERRREEEEMMMKKK......................",
    "KKKMEREEEEMMMKKK.......................",
    ".KKKMEEEEMMMKKK........................",
    "..KKKMMMMMMKKK.........................",
    "...KKKKKKKKKK..........................",
    "....KKKKKKKK..........................."
  ] };

  const body = { x: -26, y: -19, rows: [
    ".....................................KKKKK.........",
    "....................................KKKKKKK........",
    "...................................KKKDDDKKK.......",
    "..................................KKKDDDDDKKK......",
    "..................................KKDAAADDDKK......",
    "..................................KKDAAADDDKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKK..KKKKKKKKKDAAADDDKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSDAAADDDSDDKKK..",
    "..KKKRRRRRRRRRRRRRRRRRREKKKKGGHHKKCCCAAADDCCSDDKKK.",
    ".KKKRPWWWWWPPPPPPPPPPPPREBBBGGHHBSCCCCDDDCCCSSDDKKK",
    "KKKRRPPPPPPPPPPPPPPPPPPRREWWGGHHSSCCCCCCCCCCSSSDDKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRREWGGHHSSSSSSSSSSSSSSSDDKK",
    "KKERRRRRRRRRRRRRRRRRRRRRREEAGGHHSSSSSSSSSSSSSSSDDKK",
    "KKEERRRRRRRRRRRRRRRRRRRREEEAGGHHSSSSSSSSSSSSSSSDDKK",
    "KKMEERRRRRRRRRRRRRRRRRREEEMAGGHHSSSSSSSSSSSSSSSDDKK",
    "KKMMEEEEEEEEEEEEEEEEEEEEEMMAGGHHDSSSSSSSSSSSSSDDDKK",
    "KKKMMEEEEEEEEEEEEEEEEEEEMMBBGGHHDDSSSSSSSSSSSDDDDKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMBBBGGHHDDDSSSSSSSSSDDDDDKK",
    "..KKKMMMMMMMMMMMMMMMMMMMBBBBBBBBBDDDDDDDDDDDDDDDKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDKKK..",
    ".................................KKKKKKKKKKKKKKK...",
    "..................................KKKKKKKKKKKKK...."
  ] };

  const knob = { x: 0, y: -24, rows: [
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBSSCCCCCSSSSSSSBBBBKKK.",
    "KKKBBSSSSSSSSSSSSSSBBBBBKKK",
    "KKDDBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDBBBBBBBBBBBBBBBBBDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKK...."
  ] };

  const blade = { x: 3, y: -10, rows: [
    ".......KKKKKKKKK.......",
    "......KKKKKKKKKKK......",
    ".....KKKCCCKCCCKK......",
    "...KKKKKCCCSCCCKKKKK...",
    "..KKKKSSCCCSCCCBKKKKK..",
    "..KKCCCAAADDDSSSCCCKK..",
    "..KKCCCADDSSSDDSCCCKK..",
    "..KKCCCAAAAAAASDCCCKK..",
    ".KKKSSDACWWCCASSDBBKKK.",
    "KKKSSSAACWWBCAASDSBKKKK",
    "KKCCCDAACCBBBAASBDCCCKK",
    "KKCCCDAAABBSBBASBDCCCKK",
    "KKCCCDBAAABBBASSBDCCCKK",
    "KKKKBSDAAAABAASBDBBKKKK",
    ".KKKDBDBBBSSSBBBDBDKKK.",
    "..KKCCCDBBBBBBBDCCCKK..",
    "..KKCCCBDDBBBDDBCCCKK..",
    "..KKCCCDDBDDDBDDCCCKK..",
    "..KKKKKDCCCDCCCDKKKKK..",
    "...KKKKKCCCDCCCKKKKK...",
    "......KKCCCKCCCKK......",
    "......KKKKKKKKKKK......",
    ".......KKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const close = pulse(t, 1, 12, 21, 35);
    const turn = pulse(t, 8, 23, 25, 40);
    tilt(lever, 10, -4, .34 * close);
    paint(body);
    stretch(knob, 13, -18, .44 + .56 * Math.abs(Math.cos(turn * Math.PI * 1.5)), 1);
    paint(blade);
    const spin = turn * 2.1;
    const dx = Math.round(3 * Math.cos(spin)), dy = Math.round(3 * Math.sin(spin));
    stroke(14 - dx, 1 - dy, 14 + dx, 1 + dy, 1, "B");
    for (let i = 0; i < 8; i++) {
      const a = spin + i * Math.PI / 4;
      dot(14 + Math.round(7 * Math.cos(a)), 1 + Math.round(7 * Math.sin(a)), "A");
    }
    return canvas;
  };
})();
return canopener_16bit;
},
function(){
const icecreamscoop_16bit = (() => {
  // アイスディッシャー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Q: "#104967",
    Z: "#098d9d", X: "#2dd1c5", z: "#9dffeb"
  };

  const trigger = { x: -17, y: 3, rows: [
    "......................KKKKK.",
    "...................KKKKKKKKK",
    "...................KKKKDDDKK",
    "...................KSASSSDKK",
    "..................KSAAASSKKK",
    "..................SAAAASDKK.",
    ".................KAAAASSDKK.",
    ".................AAAASSDDKK.",
    "................SAAASSSDKKK.",
    "...............SAAAASSDDKK..",
    "..............KAAAASSDDKKK..",
    ".............KAAAASSSDKKK...",
    "...........KKAAAASSSDDKK....",
    ".....K....KAAAAASSSDDKKK....",
    "...KK...DKAAWWASSSDDKKK.....",
    ".KKK..DKKAWWWWSSSDDKKK......",
    "KKKKDDKAWWWWWSSDDDKKK.......",
    "KKDDAAWWWWWSSSDDKKKK........",
    "KKDAAWWWWASSDDDKKKK.........",
    "KKDSSWWASSSDDKKKK...........",
    "KKDSSSSSSDDDKKKK............",
    "KKDDDDDDDDKKKK..............",
    "KKKKKKKKKKKKK...............",
    ".KKKKKKKKKK................."
  ] };

  const grip = { x: -26, y: -12, rows: [
    "...........................KKK........",
    "..........................KKKKK.......",
    ".........................KKKBKKK......",
    "........................KKKBBBKKKK....",
    "......................KKKKBBBBBKKKK...",
    ".....................KKKKBBBBWWAAKKK..",
    "....................KKKBBBBBWWWAABKKK.",
    "...................KKKBBBBBWWWAAABBKKK",
    "..................KKKBBBBBWWWAAAABBBKK",
    ".................KKKBBBBWWWWAAAABBBKKK",
    "..............KKKKKBBBBWWWWAAAABBBKKK.",
    ".............KKKKKBBBBWWWAAAAABBBKKK..",
    ".............KKBCCBBBWWWAAAAABBBKKK...",
    "...........KKKKBCCCBWWWAAAAABBBKKK....",
    "..........KKKKZZBCCCWWCWWAABBBKKK.....",
    ".........KKKQZZXXBCCCDCWWAADBKKK......",
    "........KKKQZZzzXXBCCDCCCAADKKK.......",
    ".......KKKQZZzzzXXXBBDDAAADDKK........",
    "......KKKQZZzzzXXXXZBBDDDDDKKK........",
    "....KKKKZZZzzzXXXXZZZBBDDDKKK.........",
    "...KKKKZZXzzzXXXXZZZQQBBKKKK..........",
    "..KKKQZZXzzzXXXXZZZQQQKKKKK...........",
    ".KKKQZZXzzzXXXXZZZQQQKKKKKK...........",
    "KKKQZZXzzzXXXXZZZQQQKKKKKK............",
    "KKQZZXzzzXXXZZZZQQQKKKKKK.............",
    "KKZZXzzzXXXZZZZQQQKKKKK...............",
    "KKZZXzzXXXZZZZQQQQKKKK................",
    "KKZZXXXXXZZZZQQQQKKKK.................",
    "KKZZXXXXZZZZQQQQKKKK..................",
    "KKQZZZZZZZZQQQQKKKK...................",
    "KKKZZZZZZZQQQQKKK.....................",
    ".KKQZZZZZQQQQKKK......................",
    ".KKKQQQQQQQQKKK.......................",
    "..KKKKKQQQQKKK........................",
    "...KKKKKKKKKK.........................",
    "......KKKKKK.........................."
  ] };

  const cup = { x: -8, y: -26, rows: [
    "..............KKKKKKKK.............",
    "..........KKKKKKKKKKKKKKK..........",
    "........KKKKKKKACCCCCKKKKKK........",
    ".......KKKKAACWWDDDDDCCCKKKKK......",
    "......KKKAACWWWWDDDDDDDDCCKKKK.....",
    ".....KKKACWWWWWDBBBBBDDDDDCCKKK....",
    "....KKKACWWWWBBBBBBBBBBBDDDCCKKK...",
    "...KKKACCWWDBBBBBSSSSSBBBDDDCCKKK..",
    "..KKKACCDDDBBBBSSSSSSSSSBBDDDCCKK..",
    "..KKAACCDDBBBSSSSSSSSSSSSSBDDCCKKK.",
    ".KKKACCDDBBBSSSSSSSSAAASSSSBDDCCKK.",
    ".KKAACCDBBBSSSSSSAAAAAAAAASSBDCCKK.",
    ".KKAACCDBBBSSSSSAAAAAAAAAAASBDCCKKK",
    "KKKACCDDBBSSSSSAAAAAAAAAAAAASDDCCKK",
    "KKAACCDBBBSSSSAAAAAAAAAAAAAAABDCCKK",
    "KKAACCDBBSSSSSAAAAAAAAAAAAAAASDCCKK",
    "KKAACCDBBSSSSSAAAAAAAAAAAAAAASDCCKK",
    "KKAACCDBBSSSSAAAAAAAAAAAAAAAAADCCKK",
    "KKAAACCBBSSSSAAAAAAAAAAAAAAAAACCAKK",
    "KKBAACCDBSSSSAAAAAAAAAAAAAAAAACCBKK",
    "KKBAACCDBBSSSSAAAAAAAAAAAAACCDCCBKK",
    "KKKAAACCBBSSSSAAAAAAAAAAAACCCCCAKKK",
    ".KKBAACCDBBSSSAAAAAAAAAACCCCACCBKK.",
    ".KKBAAACCDBSSSSAAAAAAAACCCCACCABKK.",
    ".KKBBAAACCDBSSSSAAAAAACCCAACCABBKK.",
    ".KKKBBAAACCDBSSSSAAAAACCAACCABBKKK.",
    "..KKKBBAAAACCBBSSSSSAAASCCAABBKKK..",
    "...KKBBBAAAAACCCBSSSSSCCAAABBBKK...",
    "...KKKBBBAAAAAAACCCCCAAAAABBBKKK...",
    "....KKKBBBBAAAAAAAAAAAAABBBBKKK....",
    ".....KKKBBBBBBBAAAAABBBBBBBKKK.....",
    "......KKKKBBBBBBBBBBBBBBBKKKK......",
    ".......KKKKKBBBBBBBBBBBKKKKK.......",
    ".........KKKKKKBBBBBKKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const pins = { x: 2, y: -21, rows: [
    ".............SSS.",
    "............CWWA.",
    "............BAAAB",
    ".............AAA.",
    "..............B..",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    ".SSS.............",
    "CWWA.............",
    "BAAAB............",
    ".AAA.............",
    "..B.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const squeeze = pulse(t, 3, 16, 20, 35);
    tilt(trigger, 0, 4, .26 * squeeze);
    paint(grip);
    paint(cup);
    const sweep = Math.cos(squeeze * Math.PI);
    for (const [width, color] of [[3, "D"], [1, "C"]]) {
      let ax = 4, ay = -2;
      for (let i = 1; i <= 22; i++) {
        const a = Math.PI * i / 22;
        const bx = 10 - Math.round(6 * Math.cos(a) + 8 * Math.sin(a) * sweep);
        const by = -10 + Math.round(8 * Math.cos(a) - 6 * Math.sin(a) * sweep);
        stroke(ax, ay, bx, by, width, color);
        ax = bx;
        ay = by;
      }
    }
    paint(pins);
    return canvas;
  };
})();
return icecreamscoop_16bit;
},
function(){
const citruspress_16bit = (() => {
  // レモン絞り器　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", G: "#ffbb37", Y: "#ffe579", I: "#ffcf78",
    F: "#fff2c8"
  };

  const saucer = { x: -25, y: -14, rows: [
    "..................KKKKKKKKKKK.......................",
    "............KKKKKKKKKKKKKKKKKKKKKKK.................",
    ".........KKKKKKKKKKYYYYYYYYYKKKKKKKKKK..............",
    ".......KKKKKKYYYYYYYYYYYYYYYYYYYYYKKKKKK............",
    ".....KKKKKYYYYYYYYYYYYYYYYYYYYYYYYYYYKKKKK..........",
    "....KKKKYYYYYYYYYYYOOOOOOOOOYYYYYYYYYYYKKKK.........",
    "...KKKYYYYYYYYOOOOOOOOOOOOOOOOOOOYYYYYYYYKKKKKKKKKK.",
    "..KKKYYFFYYOOOOOOOOGGGGGGGGGOOOOOOOOYYYYYYKKKKKKKKKK",
    ".KKKYYFFFOOOOOGGGGGGGGGGGGGGGGGGGOOOOOYYYYYYYYYYYYKK",
    ".KKYYFFFOOOGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOYYOKK",
    "KKKYFFFOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOYYOHKK",
    "KKYFFFOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOYYOOHKK",
    "KKYFFOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOYYOOHKKK",
    "KKYYYOGGJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJGGOYYYOOOHKK.",
    "KKJYYOGJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGJJJGOYYJOOHHKK.",
    "KKJYYYGGJJGGGGGGGGGGGGGGGGGGGGGGGGGGGJJGGYYYJOHHKKK.",
    "KKKJYYYGJJJGGGGGGGGGGGGGGGGGGGGGGGGGJJJGYYYJOHHKKK..",
    "KKHJJYYYGJGGJGGGGGGGGGGGGGGGGGGGGGJGGJGYYYJJHHKKK...",
    "KKHHJJYYYGGJJJGGGJGGGGGJGGGGGJGGGJJJGGYYYJJHHHKK....",
    "KKHGGJJJYYYGJGGGJJJGGGJJJGGGJJJGGGJGYYYJJJHHHKKK....",
    "KKKGYYJJJJYYYYGGGJGGGGGJGGGGGJGGGYYYYJJJJHHHKKK.....",
    ".KKGYYYYIIJJJYYYYYYGGGGGGGGGYYYYYYJJJJJOHHHKKK......",
    ".KKKYYYYIIIIJJJJJJJYYYYYYYYYJJJJJJJJJGGOOHJKK.......",
    "..KKOYYYYIIIIIJJJJJJJJJJJJJJJJJJJJGGGGOOOJJKK.......",
    "..KKJOYYYYYIIIIYYYYJJJJJJJJJYYYGGGGGGOOOJJJKK.......",
    "..KKHJOGYYYYYIIYYYYYYYYYYYYYYGGGGGGGOOOJJJHKK.......",
    "..KKKHJJOGYYYYYYYYYYYYYYYYYGGGGGGGOOOJJJJHKKK.......",
    "...KKKHJJJOOGGGYYYYYYYGGGGGGGGGOOOOJJJJJHKKK........",
    "....KKKHJJJJJOOOOGGGGGGGGGOOOOOOJJJJJJJHKKK.........",
    ".....KKKHHJJJJJJJJOOOOOOOOOJJJJJJJJJJHHKKK..........",
    "......KKKKHHHJJJJJJJJJJJJJJJJJJJJJHHHKKKK...........",
    ".......KKKKKKHHHHHHJJJJJJJJJHHHHHHKKKKKK............",
    ".........KKKKKKKKKKHHHHHHHHHKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKK......................."
  ] };

  const cone = { x: -15, y: -22, rows: [
    "............KK..............",
    "..........KKHHKKK...........",
    ".........KHHHOOOHK..........",
    "........KHGYWWYGOHK.........",
    ".......KHOYWWWYGGHHK........",
    ".......KHGYWWYYGGOHHK.......",
    "......KHOYWWWYYYOGOHK.......",
    ".....KHOYYWWYYYYOOOHHK......",
    ".....KHOYYYGYYYYOOOOHHK.....",
    "....KHOYYYYGYYYYGOOOOHK.....",
    "....KHOYYYYGYYYYGOOGOHHK....",
    "...KHOYYYYGGYYYYGOOOOOHK....",
    "...KHOYYYYGGFFYYGOOOOOHK....",
    "...KHOYYYYGYFFYYGOOOGOOHK...",
    "...KOYYYYYGYFFYYGOOOGOOHK...",
    "..KHOYYYYGGYFFYYGGOOGOOHK...",
    "..KHOYYYYGGYFFYYGGOOOOOHHK..",
    "..KHYYYYYGGYFFYYGGOOOGOOHK..",
    ".KHOYYYYYGGYFFYYGGOOOGOOHK..",
    ".KHOYYYYGGGYYYYYGGOOOGOOHHK.",
    ".KHYYYYYGGGYYYYYGGOOOGOOHHK.",
    ".KOYYYGGGGYYYYYYGGGOOGGOOHK.",
    "KHOGGGGGGGYYYYYYGGGOOOGOOHHK",
    "KHHOGGGGGGYYYYYYGGGOOOGOOHHK",
    ".KHHHOGGGGYYYYYYGGGOOOOOHHK.",
    "..KKHHHOGGGGGGGGGGOOOOHHKK..",
    "....KKHHHHHHHOOOOOOOHHKK....",
    "......KKKKKKKKKKKKKKKK......"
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(saucer);
    paint(cone);
    const p = pulse(t, 0, 14, 16, 27);
    if (p) stroke(-2, -16, -2, -16 + Math.round(p * 16), 2, "F");
    if (t > 13 && t < 37) {
      const phase = Math.PI * (t - 13) / 24;
      const x = -2 + Math.round(20 * Math.cos(phase));
      const y = -2 + Math.round(9 * Math.sin(phase));
      shine(x, y, Math.min(3, t - 13, 37 - t));
    }
    return canvas;
  };
})();
return citruspress_16bit;
},
function(){
const handmixer_16bit = (() => {
  // ハンドミキサー　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", P: "#ff7f7d", Z: "#008c9a", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const motor = { x: -25, y: -26, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".............KKKWWWWWWWWWWWWWWWWWWCCSBKKKKKK.....",
    "............KKKWWWWWWWWWWWWWWWWWWWWCCSBMEMKKK....",
    "...........KKKWWWWWWWWWWWWWWWWWWWWWWCCMPPPMKK....",
    "..........KKKCCWWWWWWWWWWWWWWWWWWWWCCSMEEEMKKK...",
    ".........KKKCCCCWWWWWWWWWWWWWWWWWWCCBAMMEMMBKK...",
    ".........KKSCCCCCCCKKKKKKKKKKKKKKKCCBAAMMMSBKK...",
    ".........KKSCCCCCCKKKKKKKKKKKKKKKKKCBAAAAASBKK...",
    ".........KKSSCCCCKKK.............KKKBSAAASSBKK...",
    ".........KKBSSCCCKK...............KKCBSSSSBKKK...",
    ".......KKKKBBSSCCKKKKKKKKKKKKKKKKKKKCSBBBBBKK....",
    "......KKKKKBBBSSCKKKKKKKKKKKKKKKKKKKSSSBBBBKK....",
    ".....KKKnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndBBBKK....",
    "....KKKnWWWWWWWWWWWWWWWWWWWWWWWnnnnnnnnndBBKK....",
    "...KKKnnWWWWWWWWWWWWWWWWWWWWWWWnnnnnnnnnndBKKK...",
    "..KKKnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndBKKK..",
    ".KKKnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndBKKK.",
    "KKKddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddBKKK",
    "KKddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddBKK",
    "KKZdddCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCdddZZKK",
    "KKZZdCCCBBCCBBCCBBCCCCCCCCCCCCCCCCCCCCCCCCCdZZZKK",
    "KKZZCCCCBBCCBBCCBBCCCCCCCCCCCCCCCCCCCCCCCCCCZZZKK",
    "KKBCCCCCBBBCBBBCBBBCCCCCCCCCCCCCCCCCCCCCCCCCCZBKK",
    "KKKBCCCCCBBCCBBCCBBCCCCCCCCCCCCCCCCCCCCCCCCCZBKKK",
    ".KKKBCCCCBBCCBBCCBBCCCCCCCCCCCCCCCCCCCCCCCCZBKKK.",
    "..KKKBCCCSSSSSSSSSSSSSSSBSSSSBSSSSSSBSSSSBZBKKK..",
    "...KKKBZZSSSSSSSSSSSSSSBWWWWWWBSSSSBWWWWWWBKKK...",
    "....KKKBZZZZZZZZZZZZZZZBCCCCCSBZZZZBCCCCCSBKK....",
    ".....KKKBBBBBBBBBBBBBBBBSCCCSSBBBBBBSCCCSSBKK....",
    "......KKKKKKKKKKKKKKKKKBBAAASBBKKKKBBAAASBBKK....",
    ".......KKKKKKKKKKKKKKKKKBWAABBKKKKKKBWAABBKKK....",
    "......................KKKWAAKKKK..KKKWAAKKKK.....",
    ".......................KKWAAKKK....KKWAAKKK......",
    ".......................KKWAAKK.....KKWAAKK.......",
    ".......................KKWAAKK.....KKWAAKK.......",
    ".......................KKAAAKK.....KKAAAKK.......",
    ".......................KKKKKKK.....KKKKKKK.......",
    "........................KKKKK.......KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 32;
    for (const x of [1, 13]) {
      const spin = Math.sin(t * Math.PI / 8 + x * .14);
      const widths = [4, Math.round(3 * spin)];
      for (const [size, color] of [[3, "D"], [1, "A"]]) {
        for (const w of widths) {
          for (const side of [-1, 1]) {
            const u = x + side * w;
            stroke(x, 10, u, 14, size, color);
            stroke(u, 14, u, 20, size, color);
            stroke(u, 20, x + side, 24, size, color);
            stroke(x + side, 24, x, 24, size, color);
          }
        }
      }
      stroke(x + Math.round(spin * 3), 15, x + Math.round(spin * 3), 18, 1, "W");
    }
    paint(motor);
    return canvas;
  };
})();
return handmixer_16bit;
},
function(){
const foodcontainer_16bit = (() => {
  // 保存容器　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", Z: "#158f96",
    X: "#2fd4b4", z: "#9effe4"
  };

  const tub = { x: -24, y: -11, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKKKK",
    "KKBASCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCSBBKK",
    "KKBSCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCSBKK",
    "KKSCCCAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAACCCSKK",
    "KKSCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCSKK",
    "KKSSCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCSSKK",
    "KKSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSKK",
    "KKKSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSKKK",
    ".KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK.",
    ".KKBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK.",
    ".KKBAAWWWWWCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK.",
    ".KKBSACWWWCCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSBKK.",
    ".KKKSACWWWCCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSBKK.",
    "..KKBAAWWWCCWWAAAAAAAAAAAAAAAAAAAAAACCCCCAASBKKK.",
    "..KKBAAWWWCAAAAAAAAAAAAAAAAAAAAAAAAAACCCCAASBKK..",
    "..KKBAAWWAAAAACCCCCCCCCCCCCCCCCCCCCACCCACAASBKK..",
    "..KKBAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASBKK..",
    "..KKBAAWAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSBKK..",
    "..KKBSAWWAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSBKK..",
    "..KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBBKK..",
    "..KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKK..",
    "...KKBAAAAWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAASSBKK...",
    "...KKBSAAAWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAASSBKK...",
    "...KKBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBKK...",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK...",
    "....KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const lid = { x: -26, y: -18, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKzWWWWWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzKKKK.....",
    "....KKKXzzWWWWWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzzXKKK....",
    "...KKKXzzzzZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZzzzzXKKK...",
    "..KKKXzzzzZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZzzzzXKKK..",
    ".KKKXzzzzZXXXXzzzzzzzzzzzzzzzzzzzzXXXXXXXXXZzzzzXKKK.",
    "KKKXWWWzZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZzzzXXKKK",
    "KKZXWWWzzZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZzzzXXXZKK",
    "KKZZWWWzzzZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZzzzXXXZZKK",
    "KKZZZXXXzzzZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZzzzXXXZZZKK",
    "KKZZZZXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXZZZZKK",
    "KKQZZZZXXXXXXXXXXXXXXXZZZZZZZZZXXXXXXXXXXXXXXXZZZZQKK",
    "KKQQZZZZZZZZZZZZZZZZZZzzzzzzzzzZZZZZZZZZZZZZZZZZZQQKK",
    "KKKQQZZZZZZZZZZZZZZZQXXXXXXXXXXZQZZZZZZZZZZZZZZZQQKKK",
    ".KKKQQQQQQQQQQQQQQQQQXXXXXXXXXXZQQQQQQQQQQQQQQQQQKKK.",
    "..KKKQQQQQQQQQQQQQQQQZXXXXXXXXZZQQQQQQQQQQQQQQQQKKK..",
    "...KKKKKKKKKKKKKKKKKKQZZZZZZZZZQKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKQQQQQQQQQKKKKKKKKKKKKKKKKKK....",
    "....................KKKKKKKKKKKKK....................",
    ".....................KKKKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const t = frame % 42;
    paint(tub);
    const lift = pulse(t, 2, 12, 17, 25) + .14 * pulse(t, 25, 27, 28, 32);
    tilt(lid, -21, -5, -.19 * lift);
    return canvas;
  };
})();
return foodcontainer_16bit;
}
]);
