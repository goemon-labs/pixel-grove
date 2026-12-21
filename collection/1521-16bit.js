window.pixelBatch("1521-16bit",[
function(){
const yarnball_16bit = (() => {
  // 毛糸玉　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", m: "#941648", r: "#de3169", p: "#ff789b",
    u: "#ffbed1"
  };

  const wool = { x: -22, y: -22, rows: [
    "..................KKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKpmmppmmKKKKKKK............",
    "..........KKKKKrpprrrrrrrrrpmmKKKKK..........",
    ".........KKKKpprrrpprmmprmmrrrmpKKKK.........",
    "........KKKpprrprppppmmppmmppmrrpmKKK........",
    ".......KKKprruuppppppmmppmmppmmprrmKKK.......",
    "......KKKpruuuppppppppmmmmmppmmppmmmKKK......",
    ".....KKKpruupppppppppprrmmmmprmmmpppmKKK.....",
    "....KKKpruuprrrrrrpppprrrrrmprmmpppmmmKKK....",
    "...KKKpruupppppppppppmrrrrrrpmppppmpppmKKK...",
    "...KKmruupppppppppppppmmmrrmmppppmpppprmKK...",
    "..KKKprupppppppppppppprrmmmmppppmpppmmmmKKK..",
    "..KKpruupppprrrrrrpppprrrmmpppmmpppmpppmpKK..",
    ".KKKuruppmpppppppppppmrrmppppmppppmppmmmmKKK.",
    ".KKurmppppppppppppppppmmppppmppppmppmpppmrKK.",
    ".KKprppppppppppppppppmpppppmppppmppmrppprmKK.",
    ".KKprupppppprrrrrrpmmppppmmpppmmpppmppmmmmKK.",
    "KKKruupppmpppppppmmpppppmppppmppppmppmpppmKKK",
    "KKurumppppppppmmmpppppmmppppmppppmppmpppprmKK",
    "KKuppppppppmmmpppppppmpppppmppppmppmrpppprmKK",
    "KKmpmmmmmmmppppppppmmppppmmpppmmpppmpppprrmKK",
    "KKpmpppppppppppppmmpppppmppppmppppmppppprmmKK",
    "KKmrppppppppppmmmpppppmmppppmppppmppppprrmmKK",
    "KKmrpppppppmmmpppppppmpppppmppppmppppprrmmmKK",
    "KKmrrmmmmmmppppppppmmppppmmpppmmppppprrmmmmKK",
    "KKKmmppppppppppppmmpppppmppppmpppppprrmmmmKKK",
    ".KKmrpppppppppmmmpppppmmppppmpppppprrmrmmmKK.",
    ".KKmrppppppmmmpppppppmpppppmpppppprrmrmmmmKK.",
    ".KKmrrrmmmmppppppppmmppppmmppppprrrmprmmmKKK.",
    ".KKKmrmppppppppppmmpppppmpppppprrrmprmmmmKK..",
    "..KKmmmmppppppmmmpppppmmpppppprrmmmrmmmmmKK..",
    "..KKKmmmmppmmmpppppppmppppppprrmmmrmmmmmKKK..",
    "...KKmmmmmmppppppppmmpppppprrrmmmrmmmmmmKK...",
    "...KKmmmmmmppppppmmppppppprrrmmmrmmmmmmmKK...",
    "...KKKmmmmmmppmmmppppppprrrmmmmrmmmmmmmKKK...",
    "....KKKmmmmmmmppppppppprrrmmmmrmmmmmmmKKK....",
    ".....KKKmmmmmmppppppprrrmmmmmrmmmmmmmKKK.....",
    "......KKKmmmmmmmppprrrrmmmrmmmmmmmmmKKK......",
    ".......KKKmmmmmmmmmrrmmrrrmmmmmmmmmKKK.......",
    "........KKKKmmmmmmmmmmmmmmmmmmmmmKKKK........",
    ".........KKKKKmmmmmmmmmmmmmmmmmKKKKK.........",
    "...........KKKKKKmmmmmmmmmmmKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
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
    const t = frame % 64;
    const pull = pulse(t, 1, 23, 31, 56);
    const dx = 1 - Math.round(3 * pull);
    for (const [width, color] of [[6, "K"], [3, "r"], [1, "p"]]) {
      let u = 8, v = 9;
      for (let i = 1; i <= 20; i++) {
        const x = 9 + i + Math.round(2 * pull * i / 20);
        const y = Math.round(17 + 3 * Math.sin(i / 2.9 + pull) - Math.max(0, 8 - i));
        stroke(u, v, x, y, width, color);
        u = x;
        v = y;
      }
    }
    tilt(wool, 0, 0, -.34 * pull, dx);
    return canvas;
  };
})();
return yarnball_16bit;
},
function(){
const threadspool_16bit = (() => {
  // 糸巻き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0", Q: "#0c4159",
    Z: "#008690", X: "#2acebd", z: "#91ffdb"
  };

  const spool = { x: -18, y: -27, rows: [
    "............KKKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKKK.........",
    "....KKKKKKKKKTTTTTTTTTKKKKKKKKK......",
    "..KKKKKKTTTIIIIIIIIITTTTTTTKKKKKK....",
    ".KKKKTIIIFFFIIIIIIIIIIIIITTTTTKKKKK..",
    ".KKTIIFFFFFFIIIHHHHHHHIIIIITTTTTKKKK.",
    "KKKIIIFFFFIIHHHHKKKKKHHHHIIITTTTJJKK.",
    "KKTTIIIIIIIHHKKKKKKKKKKKHHITTTTTTJKKK",
    "KKJTTTIIIIIIKKKKKKKKKKKKKTTTTTTTJJJKK",
    "KKHTTTTTTTTIIKKKKKKKKKKKTTTTTTTTTJHKK",
    "KKOJJTTTTTTTTTTTKKKKKTTTTTTTTTTTTJOKK",
    "KKHOTJJJTTTTTTTTTTTTTTTTTTTJTTTJOOHKK",
    "KKHOTTTTJJJJJTTTTTTTTTJJJJJJJOOOOOHKK",
    "KKKHHOOOOOOOOOJJJJJJJJJOOOOOOOOOHHKKK",
    ".KKHHHHHOOOOOOOOOOOOOOOOOOOOOHHHHHKK.",
    ".KKQXHHHHHHHHHOOOOOOOOOHHHHHHHHHZQKK.",
    ".KKQXXZZHHHHHHHHHHHHHHHHHHHHHZZZZQKK.",
    ".KKQQQQXZZZZZXHHHHHHHHHQZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZZZZZQZZZQKK.",
    ".KKQXXZZZXXXXXXXXXXXXXXXXZZQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXXZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZXXXZQZZZQKK.",
    ".KKQXXZZZXXXzzXXXXXXXXXXXXXQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXQZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZZZZZQZZZQKK.",
    ".KKQXXZZZXXXXXXXXXXXXXXXXZZQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXXZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZXXXZQZZZQKK.",
    ".KKQXXZZZXXXzzXXXXXXXXXXXXXQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXQZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZZZZZQZZZQKK.",
    ".KKQXXZZZXXXXXXXXXXXXXXXXZZQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXXZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZXXXZQZZZQKK.",
    ".KKQXXZZZXXXzzXXXXXXXXXXXXXQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXQZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZZZZZQZZZQKK.",
    ".KKQXXZZZXXXXXXXXXXXXXXXXZZQZZZZZQKK.",
    ".KKQQQQXZZZZZXXXXXXXXXXXZZZZZZQQQQKK.",
    ".KKQXXXXzzzzZZZZZZZZZZZZZXXXZQZZZQKK.",
    ".KKQXXZZZXXXzzXXXXXXXXXXXXXQZZZZZQKK.",
    ".KKQXXXXZZZZZXXXXXXXXXXQZZZZZZZZZQKK.",
    ".KKQZXXXzzzzZZZZZZZZZZZZZZZZZZZZZQKK.",
    "KKKTQZZZZXXXXXXXXXXXXXXXXZZZZZZZQTKKK",
    "KKHTTQQZZZZZZXXXXXXXXXXXZZZZZZQQTTHKK",
    "KKTTJJJQQQQZZZZZZZZZZZZZZZQQQQJJJTTKK",
    "KKHTIJJJJOOQQQQQQQQQQQQQQQJJJJJJTTHKK",
    "KKOTIIJJJJJJJJOOOOOOOJJJJJJJJJJTTTOKK",
    "KKHOIIITJJJJJJJJJJJJJJJJJJJJJTTTOOHKK",
    "KKKOIIIOTTTTTTJJJJJJJJJTTTTTTOOOOOKKK",
    ".KKHHOOOOOOOOOTTTTTTTTTOOOOOOOOOHHKK.",
    ".KKKKHHHOOOOOOOOOOOOOOOOOOOOOHHHKKKK.",
    "..KKKKKKHHHHHHOOOOOOOOOHHHHHHKKKKKK..",
    "....KKKKKKKKKKHHHHHHHHHKKKKKKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    ".............KKKKKKKKKKK............."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 60;
    paint(spool);
    const unwind = pulse(t, 3, 22, 31, 51);
    for (let i = 0; i < 3; i++) {
      const x = ((i * 11 + Math.round(9 * unwind)) % 30) - 15;
      const y = -13 - Math.round(Math.abs(x) / 5);
      span(x, y, 2, i === 1 ? "I" : "J");
    }
    const y = 3 - Math.round(10 * unwind);
    for (const [w, color] of [[4, "Q"], [2, "X"], [1, "z"]]) {
      stroke(-12, y + 5, 13, y, w, color);
      stroke(13, y, 18, y + 1, w, color);
      stroke(18, y + 1, 21, y + 4, w, color);
      stroke(21, y + 4, 21, 13 + Math.round(unwind * 8), w, color);
    }
    return canvas;
  };
})();
return threadspool_16bit;
},
function(){
const thimble_16bit = (() => {
  // 指ぬき　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const silver = { x: -22, y: -26, rows: [
    ".................KKKKKKKKKK..................",
    ".............KKKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKAAAAAAASKKKKKKKK...........",
    ".........KKKKKAAWWWWWWWAAAAAASKKKKK..........",
    "........KKKAWWWWWWWCCCCCCCWAAAAASKKK.........",
    ".......KKKAWWWWCSCCCSCCCSCCCSCAAASKKK........",
    ".......KKAWWWWCSSSCSSSCSSSCSSSCAAASKKK.......",
    ".......KKAAWWCCCSCCCSCCCSCCCSCCCAASSKK.......",
    ".......KKAAAWWCCCCCCCCCCCCCCCCCAAASSKKK......",
    "......KKKSAAAAACCCCCCCCCCCCCCCAAASSSDKK......",
    "......KKDABSBAAAAAACCCCCCCAAAAAASSSSDKKK.....",
    ".....KKKDABBBSABSBAAAAAAAAAAASBDBSSSDDKK.....",
    ".....KKDAABBBSSBBBAABDBAABDBSSBBBSSSSDKK.....",
    ".....KKDACCCCWWBBBSSBBBSSBBBSSBBBSSSSDKK.....",
    "....KKKDACCWWWWCCCCSBBBSSBBBASCCCSSSSDKKK....",
    "....KKDDACCWWWWCCCCCCCCAACCCASSSBDBSSDDKK....",
    "....KKDAACCWBSBCCCCCAAAAAAABDBSSBBBSSDDKK....",
    "....KKDAACWWBBBCCBDBAABDBAABBBSSBBBSSDDKK....",
    "....KKDACCWWBBBCCBBBAABBBAABBBSSCCCSSSDKK....",
    "....KKDACCWWCCCCCBBBAABBBAACCCSSSSSSSSDKK....",
    "...KKKDACCBSBWWCCCCCAACCCAAAASSSSSSSSSDKKK...",
    "...KKDDACCBBBWWBSBCCAAAAAAAASSBDBSSSSSDDKK...",
    "...KKDDACCBBBWWBBBCCBDBAABDBSSBBBSSSSSDDKK...",
    "...KKDAACCCCCWCBBBCCBBBAABBBSSBBBSSSSSDDKK...",
    "...KKDAACCWWWWCCCCCABBBAABBBSSCCCSSSSSSDKK...",
    "...KKDAACWBSBWCCCCCACCCAACCCSSSSSSBDBSSDKKK..",
    "..KKKDAACWBBBWCCCCCAAAAAAAAABDBSSSBBBSSDDKK..",
    "..KKDDACCWBBBWCCBSBAAABDBAAABBBSSSBBBSSDDKK..",
    "..KKDDACCWCCCWCCBBBAAABBBAAABBBSSSCCCSSDDKK..",
    "..KKDAACCWWWWWCCBBBAAABBBAAACCCSSSSSSSSDDKK..",
    "..KKDAACBSBWWWCCCCCAAACCCAAASSSSBDBSSSSSDKK..",
    ".KKKDAACBBBWWWBSBCCAAAAAAAASSSSSBBBSSSSSDKKK.",
    ".KKDDAACBBBWWCBBBCCABDBAAABDBSSSBBBSSSSSDDKK.",
    ".KKDDAACCCCWWCBBBSSSBBBSSSBBBSSSCCCSSSSSDDKK.",
    ".KKDDAACWWCSSSCCCSSSBBBSSSBBBSSSSSCSSSSSDDKK.",
    ".KKDDACCSSBSBSSSSSSSCCCSSSCCCSSSSSBDBCSSDDKK.",
    ".KKDACSSSSBBBSSSSSSSSSSSSSSSBDBSSSBBBSSCSDKK.",
    "KKKCCSSSSSBBBSSSBSBSSSBDBSSSBBBSSSBBBSSSCCKKK",
    "KKDCSSSSSSCCCSSSBBBSSSBBBSSSBBBSSSCCCSSSSCDKK",
    "KKCCWWWSSSSSSSSSBBBSSSBBBSSSCCCSSSSSSSSSCCCKK",
    "KKBCWWWSSSSSSSSSCCCSSSCCCSSSSSSSSSSSSSSCCCBKK",
    "KKSCWWWCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCCCSKK",
    "KKBSWWWCWWWSSSSSSSSSSSSSSSSSSSSSSSCAAACCSSBKK",
    "KKBSSSSCWWWWWCCCCSSSSSSSSSSSCCCCAAAAAASSSSBKK",
    "KKKBBSSSSSWWWWWCCCCCCCCCCCCCCCCCAAAASSSSBBKKK",
    ".KKKBBBSSSSSWWWSSCCCCCCCCCCCSSSSSSSSSSBBBKKK.",
    "..KKKKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBKKKK..",
    "...KKKKKBBBBBBBBBSSSSSSSSSSSBBBBBBBBBKKKKK...",
    ".....KKKKKKBBBBBBBBBBBBBBBBBBBBBBBKKKKKK.....",
    ".......KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".................KKKKKKKKKKK................."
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
    const a = pulse(t, 7, 20, 24, 37) - .4 * pulse(t, 37, 41, 43, 49);
    tilt(silver, 0, 20, -.083 * a, 0, -Math.round(Math.abs(a)));
    if (t > 12 && t < 43) {
      const i = Math.floor((t - 13) / 5);
      const x = ((t - 13) % 5) * 5 - 11;
      shine(x, i * 5 - 14, 1);
    }
    return canvas;
  };
})();
return thimble_16bit;
},
function(){
const zipper_16bit = (() => {
  // ファスナー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#15295e",
    b: "#1552af", c: "#148cef"
  };

  const slider = { x: -9, y: -5, rows: [
    "....KKKKKKKKKKK....",
    "...KBBBBKKKBBBBK...",
    "..KBDWWKWWSKSDDBK..",
    ".KBDDSKSWWSSKSDDBK.",
    "KDADDSKSWWSSKSDDBDK",
    "KDADDDKSWWSSKDDDBDK",
    "KDAADAKSSSSSKBDABDK",
    "KDAAACCKSSSKAABABDK",
    "KDAAACCAKKKAAABABDK",
    "KDBAACCAAAAAAABBBDK",
    ".KDBACCAKKKAAABBDK.",
    "..KDACCKDDDKAABDK..",
    "...KACCKDDDKAABK...",
    "...KACCKDDDKAABK...",
    "...KACCKDDDKAABK...",
    "...KACCKDDDKAABK...",
    "...KACCAKKKAAABK...",
    "...KBAWWWWWWABBK...",
    "....KBAAAAAABBK....",
    ".....KBBBBBBBK.....",
    "......KKKKKKK......"
  ] };

  const tape = { x: -11, y: 0, rows: [
    "KKabccbDDDDDDDDDbccbaKK"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const closed = pulse(t, 2, 22, 29, 52);
    const latch = 5 - Math.round(19 * closed);
    for (let y = -24; y <= 24; y++) {
      const gap = Math.round(Math.max(0, latch - y) * .46);
      if (gap === 0) paint(tape, 0, y);
      else for (const side of [-1, 1]) {
        for (let i = 0; i <= 11; i++) dot(side * (gap + i), y, tape.rows[0][11 + i]);
      }
      if (y > -23 && y < 23) {
        const k = (y + 24) % 6;
        if (k !== 2 && k !== 5) {
          span(-gap - 4, y, 3, k % 3 ? "B" : "A");
          span(gap + 2, y, 3, k % 3 ? "B" : "A");
          const x = k < 3 ? -gap - 4 : gap - 1;
          span(x, y, 6, k % 3 ? "S" : "C");
          dot(x, y, "W");
        }
      }
    }
    for (let j = 0; j < 2; j++) {
      span(-11, 24 + j, 23, "K");
      const x = Math.round((latch + 24) * .46);
      span(-x - 11, -25 - j, 12, "K");
      span(x, -25 - j, 12, "K");
    }
    paint(slider, 0, latch);
    return canvas;
  };
})();
return zipper_16bit;
},
function(){
const sewbutton_16bit = (() => {
  // ボタン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", M: "#7d1635", E: "#c91138",
    R: "#fd3048", P: "#ff8383"
  };

  const button = { x: -25, y: -24, rows: [
    "...................KKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKK.................",
    "............KKKKKKKKPPPPPPPRRKKKKKKKK..............",
    "..........KKKKKKPPPPPPPPPPPPPPPRRKKKKKK............",
    ".........KKKKPPPPPPPPPPPPPPPPPPPPPRRKKKKK..........",
    ".......KKKKPPPPPPWWPPPRRRRRRRPPPPPPPRRKKKK.........",
    "......KKKKPPWWWPWWRRRRRRRRRRRRRRRPPPPRRRKKK........",
    ".....KKKPPWWWWWPRRRRRRRMMMMMRRRRRRRPPPPRRKKK.......",
    "....KKKPPWWWWWWRRRRMMMMMMMMMMMMMRRRRRPPPRRKKK......",
    "...KKKPPWWWWWWWRRMMMMMMMMMMMMMMMMMRRRRRPPRRKKK.....",
    "...KKPPWWWWWWRRMMMMMMMMMMMMMMMMMMMMMRRRRPPRRKKK....",
    "..KKKPWWWWWWRRMMMMMMMMMEEEEEMMMMMMMMMRRRRPRRRKKK...",
    "..KKPPWWWWWRRMMMMMMEEEEEEEEEEEEEMMMMMMRRRRPRRRKK...",
    ".KKKPWWWWWRRMMMMEEEEEEEERRRRREEEEEEMMMMRRRRRRRKKK..",
    ".KKPPWWWWRRMMMMEEEMMMRRRRRRRRRMMMEEEMMMMRRRPRRRKK..",
    ".KKPPWWWRRMMMMEEMKKKKKMRRRRRMKKKKKMEEMMMMRRRRRRKKK.",
    "KKKPPPPRRRMMMEEKKKKKKKKKRRRKKKKKKKKKREMMMRRRRRRRKK.",
    "KKPPPPRRRMMMEEMKKK...KKKMRMKKK...KKKMREMMMRRRRRRKK.",
    "KKPPPPRRRMMEEEMKK.....KKMRMKK.....KKMRREMMRRRRRRKK.",
    "KKPPPPRRRMEEERMKKK...KKKMRMKKK...KKKMRRREMRRRRRRKKK",
    "KKPPPRRRMMEEERPKKKKKKKKKPRPKKKKKKKKKPRRREMMRRRRRRKK",
    "KKPPPRRRMMEERRRPMKKKKKMPRRRPMKKKKKMPRRRRRMMRRRRRRKK",
    "KKRPPRRRMEEERRRRPPMMMPPRRRRRPPMMMPPRRRRRREMRRRRRRKK",
    "KKRPPRRRMEERRRRRRRPPPRRRRRRRRRPPPRRRRRRRRRMRRRRRRKK",
    "KKRPPRRRMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMRRRRRRKK",
    "KKERPPRRREERRRRRRRMMMRRPRRRRRRMMMRRRRPRRRRRRRRRREKK",
    "KKERPPRRREERRRRRMKKKKKMRRRRRMKKKKKMRRRPRRRRRRPRREKK",
    "KKERRPRRRMERRRRKKKKKKKKKRRRKKKKKKKKKRRRRRRRRRPRREKK",
    "KKMRRPPRRREERRMKKK...KKKMRMKKK...KKKMRRPRRRRRPRRMKK",
    "KKMERRPRRREERRMKK.....KKMRMKK.....KKMRPPPRRRPPREMKK",
    "KKKERRRPRRREERMKKK...KKKMRMKKK...KKKMPPPPRRRPRREKKK",
    ".KKEERRRRRRRERPKKKKKKKKKPRPKKKKKKKKKPPPPPRRPRREEKK.",
    ".KKMERRRRRRRRERPMKKKKKMPPRRPMKKKKKMPPPPPPRPPRREMKK.",
    ".KKMEERRRRRRRRERPPMMMPPPPPPPPPMMMPPPPPPPRPPRREEMKK.",
    ".KKKMEERRRRRRRRERRPPPRRRRPPPPPPPPPPPPPPRPPRREEMKKK.",
    "..KKMEEERRRRRRRREERRRRRRRRRRPPPPPPPPPPRPPRREEEMKK..",
    "..KKKMEEERRRRRRRRRREPPPPPPPPPPPPPPPPRRPPRREEEMKKK..",
    "...KKMMEEERRRRRRRRRRPPPPPPPPPPPPPPRRPPRRREEEMMKK...",
    "...KKKMMEEERRRRRRRRRPPPPPPPPPPPRRRPPPRRREEEMMKKK...",
    "....KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKKK....",
    ".....KKKMMEEEEERRRRRRRRRRRRRRRRRRRRREEEEEMMKKK.....",
    "......KKKMMEEEEEEERRRRRRRRRRRRRRREEEEEEEMMKKK......",
    ".......KKKMMMEEEEEEEEERRRRRRREEEEEEEEEMMMKKK.......",
    "........KKKMMMMEEEEEEEEEEEEEEEEEEEEEMMMMKKK........",
    ".........KKKKMMMMMEEEEEEEEEEEEEEEMMMMMKKKK.........",
    "..........KKKKKMMMMMMMEEEEEEEMMMMMMMKKKKK..........",
    "............KKKKKKMMMMMMMMMMMMMMMKKKKKK............",
    "..............KKKKKKKKMMMMMMMKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const rock = pulse(t, 4, 15, 18, 32) - .46 * pulse(t, 31, 36, 38, 46);
    tilt(button, 0, 18, rock * .16, -Math.round(2 * rock), -Math.round(1.3 * Math.abs(rock)));
    if (t >= 8 && t < 26) {
      const a = 3.35 + (t - 8) / 12;
      const x = Math.round(21 * Math.cos(a) + rock);
      const y = Math.round(18 * Math.sin(a) - 2);
      shine(x, y, t < 12 || t > 22 ? 1 : 2);
    }
    return canvas;
  };
})();
return sewbutton_16bit;
},
function(){
const safetypin_16bit = (() => {
  // 安全ピン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const wire = { x: -24, y: -22, rows: [
    "..............................KKKKK.",
    ".............................KKKKKKK",
    "............................KKKWSSKK",
    "...........................KKKWSASKK",
    "..........................KKKWSASSKK",
    ".........................KKKWSASSKKK",
    "........................KKKWSASSKKK.",
    ".......................KKKWSASSKKK..",
    "......................KKKWSASSKKK...",
    "......................KKWSASSKKK....",
    ".....................KKKWASSKKK.....",
    "....................KKKWSASKKK......",
    "...................KKKWSASSKK.......",
    "..................KKKWSASSKKK.......",
    ".................KKKWSASSKKK........",
    "................KKKWSASSKKK.........",
    "...............KKKWSASSKKK..........",
    "..............KKKWSASSKKK...........",
    ".............KKKWSASSKKK............",
    "............KKKWSASSKKK.............",
    "...........KKKWSASSKKK..............",
    "..........KKKWSASSKKK...............",
    ".........KKKWSASSKKK................",
    "........KKKWSASSKKK.................",
    "........KKWSASSKKK..................",
    ".......KKKWASSKKK...................",
    "......KKKWSASKKK....................",
    ".....KKKWSASSKK.....................",
    "....KKKWSASSKKK.....................",
    "...KKKWSASSCKKKK....................",
    "..KKKWSASSCCCCKKK...................",
    ".KKKWSASSBBCCCCKKK..................",
    ".KKWSASSBBBBBCCCKK..................",
    "KKKSASSBKKKBBBCCKKK.................",
    "KKCSSSKKKKKKKBCCCKK.................",
    "KKCCBBKKK.KKKBBCCKK.................",
    "KKCCBKKK...KKKBCCKK.................",
    "KKCCBKK.....KKBCCKK.................",
    "KKCWCKKK...KKKCCCKK.................",
    "KKBCWBKKK.KKKBCCBKK.................",
    "KKKCCWKKKKKKKCCCKKK.................",
    ".KKBCCCCKKKCCCCBKK..................",
    ".KKKBCCCCCCCCCBKKK..................",
    "..KKKBBCCCCCBBKKK...................",
    "...KKKKBBBBBKKKK....................",
    "....KKKKKKKKKKK.....................",
    "......KKKKKKK......................."
  ] };

  const point = { x: -14, y: -13, rows: [
    "...............................KKKK.",
    ".............................KKKKKKK",
    "............................KKKKBBKK",
    "...........................KKKBBBKKK",
    "..........................KKKCCBBKK.",
    ".........................KKKCCCBKKK.",
    "........................KKKCCCBKKK..",
    ".......................KKKCCCBKKK...",
    "......................KKKCCCBKKK....",
    ".....................KKKCCCBKKK.....",
    "....................KKKCCCBKKK......",
    "...................KKKCCCBKKK.......",
    "..................KKKCCCBKKK........",
    ".................KKKCCCBKKK.........",
    "...............KKKKCCCBKKK..........",
    "..............KKKKCCCBKKK...........",
    ".............KKKBWCCBKKK............",
    "............KKKBWCCBKKK.............",
    "...........KKKBWCCBKKK..............",
    "..........KKKBWCCBKKK...............",
    ".........KKKBWCCBKKK................",
    "........KKKBWCCBKKK.................",
    ".......KKKBWCCBKKK..................",
    "......KKKBWCCBKKK...................",
    ".....KKKBWCCBKKK....................",
    "....KKKBWCCBKKK.....................",
    "...KKKBWCCBKKK......................",
    "..KKKBWCCBKKK.......................",
    ".KKKBWCCBKKK........................",
    ".KKBWCCBKKK.........................",
    ".KKBCCBKKK..........................",
    "KKKBBBKKK...........................",
    "KKBBBKKK............................",
    "KKBBKKK.............................",
    "KKBKKK..............................",
    "KKKKK...............................",
    ".KKK................................"
  ] };

  const hood = { x: 1, y: -25, rows: [
    ".......KKKKKKKK..........",
    "......KKKKKKKKKKK........",
    ".....KKKDDDDDDKKKKK......",
    "....KKKDDCCCCCDDKKKK.....",
    "...KKKDDCWWWWWWSDDKKK....",
    "..KKKDCCCWWWWWWCSDDKKK...",
    ".KKKDCCCCCCCCCCCCCSDKKK..",
    "KKKDCCCCCCCCCCCCCCCSDKK..",
    "KKDDSCCCCCDCCCCCCCCCDKKK.",
    "KKKDDSCCCKDDCCCCCCCCSDKKK",
    ".KKKDDDCKKKDDCCCCCCCSDDKK",
    "..KKKKDKKKKKDDCCCCCSAADKK",
    "...KKKKKK.KKKDDCCCAAAADKK",
    ".....KKK...KKKCCCCAAASDKK",
    "..........KKKDCCCSSSSDKKK",
    ".........KKKDCCCWSSBBDKK.",
    "........KKKDDCSWSSBBBDKK.",
    "........KKDDCSWSSBBBDKKK.",
    "........KKDDSWSSBBBDKKK..",
    "........KKDSWSSBBBDKKK...",
    "........KKKDSSBBBDKKK....",
    ".........KKDSBBBKKKK.....",
    ".........KKDDBBKKKK......",
    ".........KKKDDKKK........",
    "..........KKKKKK.........",
    "...........KKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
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
    const t = frame % 54;
    const open = pulse(t, 5, 19, 25, 35);
    const pressure = pulse(t, 3, 6, 8, 12) + pulse(t, 34, 36, 37, 40);
    paint(wire);
    tilt(point, -12, 18, .34 * open - .05 * pressure);
    paint(hood);
    return canvas;
  };
})();
return safetypin_16bit;
},
function(){
const binderclip_16bit = (() => {
  // ダブルクリップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#302d45", B: "#454761", S: "#7587aa",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const back = { x: -16, y: -30, rows: [
    "............KKKKKKKKKKKKK............",
    "...........KBBBBBBBBBBBBBK...........",
    "..........KBBBBBBBBBBBBBBBK..........",
    ".........KBBSSSSBBSSSSSSSBBK.........",
    "........KBBSBBBBBBBBBBBBBSBBK........",
    ".......KBBSBBBBBBBBBBBBBBBSBBK.......",
    "......KBBABBKKKKKKKKKKKKKBBABBK......",
    "......KBBABBK...........KBBABBK......",
    "......KBBABBK...........KBBABBK......",
    "......KBBABBK...........KBBABBK......",
    "......KBBSBBK...........KBBSBBK......",
    "......KBBSBBK...........KBBSBBK......",
    ".......KBBSBBK.........KBBSBBK.......",
    ".......KBBSBBK.........KBBSBBK.......",
    "........KBBSBBK.......KBBSBBK........",
    "........KBBSBBK.......KBBSBBK........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    ".........KBBSBBK.....KBBSBBK.........",
    "........KBBSBBK.......KBBSBBK........",
    "........KBBSBBK.......KBBSBBK........",
    "...KKKKKBBSBBK.........KBBSBBKKKKK...",
    "..KBBBBBBSBBK...........KBBSBBBBBBK..",
    ".KBBBBBBBSBBK...........KBBSBBBBBBBK.",
    "KBBSSSSSSBBK.............KBBSSSSSSBBK",
    ".KBBBBBBBBK...............KBBBBBBBBK.",
    "..KBBBBBBK.................KBBBBBBK..",
    "...KKKKKK...................KKKKKK..."
  ] };

  const front = { x: -18, y: -28, rows: [
    "............KKKKKKKKKKKKK............",
    "...........KBBBBBBBBBBBBBK...........",
    "..........KBBBBBBBBBBBBBBBK..........",
    ".........KBBCCCCBBCCCCCCCBBK.........",
    "........KBBCBBBBBBBBBBBBBCBBK........",
    ".......KBBCBBBBBBBBBBBBBBBCBBK.......",
    "......KBBWBBKKKKKKKKKKKKKBBWBBK......",
    "......KBBWBBK...........KBBWBBK......",
    "......KBBWBBK...........KBBWBBK......",
    "......KBBWBBK...........KBBWBBK......",
    "......KBBCBBK...........KBBCBBK......",
    "......KBBCBBK...........KBBCBBK......",
    ".......KBBCBBK.........KBBCBBK.......",
    ".......KBBCBBK.........KBBCBBK.......",
    "........KBBCBBK.......KBBCBBK........",
    "........KBBCBBK.......KBBCBBK........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    ".........KBBCBBK.....KBBCBBK.........",
    "........KBBCBBK.......KBBCBBK........",
    "........KBBCBBK.......KBBCBBK........",
    "...KKKKKBBCBBK.........KBBCBBKKKKK...",
    "..KBBBBBBCBBK...........KBBCBBBBBBK..",
    ".KBBBBBBBCBBK...........KBBCBBBBBBBK.",
    "KBBCCCCCCBBK.............KBBCCCCCCBBK",
    ".KBBBBBBBBK...............KBBBBBBBBK.",
    "..KBBBBBBK.................KBBBBBBK..",
    "...KKKKKK...................KKKKKK..."
  ] };

  const clip = { x: -22, y: -5, rows: [
    "...KKKKKKKKK.....................KKKKKKKKK...",
    "..KDDDDDDDDDK...................KDDDDDDDDDK..",
    ".KDSSSSSSSSSDKKKKKKKKKKKKKKKKKKKDSSSSSSSSSDK.",
    "KKBBBBBBBBBBDKKKKKKKKKKKKKKKKKKKBBBBBBBBBBDKK",
    "KKBBBBBBBBBBDKDDDDDDDDDDDDDDDDDKBBBBBBBBBBDKK",
    "KKDBBBBBBBBDDKDDDDDDDDDDDDDDDDDKDBBBBBBBBDDKK",
    ".KKDDDDDDDDDKDDDDDDDDDDDDDDDDDDDKDDDDDDDDDKKK",
    ".KKKKKKKKKKKBBBBBDDDDDDDDDDDDDDDDKKKKKKKKKKK.",
    ".KKBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKKBBBBBBBBBDBBBBBDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDBBBBBBBBBDBBBBBDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDBBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKKBBBBBBBBBBDBBBBBDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKDBBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKDBBBBBBBBBBDBBBBBDDDDDDDDDDDDDDDDDDKK...",
    "...KKDBBBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDDDKK...",
    "....KKDBBBBBBBBBBDBBBBBDDDDDDDDDDDDDDDDKK....",
    "....KKDBBBBBBBBBBDDBBBBDDDDDDDDDDDDDDDDKK....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.....",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const t = frame % 60;
    const fold = Math.PI * pulse(t, 5, 21, 33, 51);
    paint(back);
    paint(clip);
    const height = Math.cos(fold);
    front.rows.forEach((row, j) => {
      const y = Math.round((front.y + j) * height * (height < 0 ? .82 : 1));
      for (let i = 0; i < row.length; i++) dot(i + front.x, y, row[i]);
    });
    return canvas;
  };
})();
return binderclip_16bit;
},
function(){
const painttube_16bit = (() => {
  // 絵の具チューブ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const tube = { x: -26, y: -24, rows: [
    ".......................................KKK.........",
    "......................................KKKKK........",
    ".....................................KKKBKKK.......",
    "...................................KKKKBBBKKK......",
    "..................................KKKKBBCCBKKKK....",
    "............................KKKKKKKKBBBCCCBBKKKK...",
    ".......................KKKKKKKKKKKKBBSCCCSSBBBKKK..",
    "......................KKKKKKKBCCCBBBSCCCSSSSSBBKKK.",
    "....................KKKKBBBBCCCCCBBSCCCSSSSSSSBBKKK",
    "...................KKKKBBBCCCWWWWCBBCCSSSSSSSSSBBKK",
    "..................KKKaBCBBBCCWWWWWWBBSSSSSSSSSBBKKK",
    ".................KKKbaaCCBBBCCCCWWWWBBSSSSSSSBBKKK.",
    "................KKKbbcaaWWBBBBCCCCCCCBBSSSSSBBKKK..",
    "...............KKKbbcccaaWCBBBBCCCCCCCBBSSSBBKKK...",
    "..............KKKabcccddcaCCBBBBCCCCCCCBBSBBKKK....",
    "..............KKabcccdddccaCCBBBBCCCCCCCBBBBKK.....",
    ".............KKKbcccnddccccaCCBBBBBCCCCCBBBKKK.....",
    "............KKKbbccnddccccccaCCBBBBBCCCCCBBKK......",
    "...........KKKbbccnddcccccccccCCBBBBBCCCCBBKK......",
    "..........KKKabcccnddccccccccccaABBBBBBCCBBKK......",
    ".........KKKabcccnddccccccccccccaABBBBBBCBBKK......",
    ".........KKabcccnddccccccccccccbaaSBBBBBBBKKK......",
    "........KKKBabcdddccccccccccccbbbaaSBBBBBBKK.......",
    ".......KKKBCCabddccccccccccccbbbbbbaSBBBBKKK.......",
    "......KKKBACCCabccccccccccccbbbbbbbbaABBBKK........",
    ".....KKKBBCCCCWWacccccccccccbbbbbbbbbaBBBKK........",
    "....KKKBBCCCCWWWCacccccccccbbbbbbbbbbbaKKKK........",
    "...KKKBBCCCCWWWCCCacccccccbbbbbbbbbbbbbaKKK........",
    "..KKKDBCCCCWWWCCCCCacccccbbbbbbbbbbbbbaaaKK........",
    ".KKKDDDCCCCWWCCCCCCCacccbbbbbbbbbbbbbbaaKKK........",
    "KKKDAAWDCCCCCCCCCCCCCacbbbbbbbbbbbbbbaaaKK.........",
    "KKDDAAAWDCCCCCCCCCCCCCAabbbbbbbbbbbbaaaKKK.........",
    "KKKDDAAAWDCCCCCCCCCCCCAAabbbbbbbbbbbaaKKK..........",
    ".KKKDSAAAWDDCCCCCCCCCAAAAabbbbbbbbbaaKKK...........",
    "..KKKDSAAAWDDCCCCCCCAAAAAAabbbbbbbaaaKK............",
    "...KKKDSAAAWDDCCCCCAAAAAAAAaabbbbaaaKKK............",
    "....KKKDSAAAWDDCCCAAAAAAAASSaabbbaaKKK.............",
    ".....KKKKSAAADDDCCAAAAAAAASSABabaaKKK..............",
    "......KKKKSAAADDDAAAAAAAASSSBBBaaaKK...............",
    "........KKKSSAAADDAAAAAAASSBBBKKaKKK...............",
    ".........KKKDSAAADDAAAAASSABBKKKKKK................",
    "..........KKKDSAAADDAAAASABBBKKKKK.................",
    "...........KKKDSAAADDDASSBBBKKK....................",
    "............KKKDSAAADDDSBBBKKK.....................",
    ".............KKKDSAAADDDBBBKK......................",
    "..............KKKDSAAADDDBKKK......................",
    "...............KKKKDAAADDDKK.......................",
    "................KKKKDAAADKKK.......................",
    "..................KKKDAAKKK........................",
    "...................KKKDKKK.........................",
    "....................KKKKK..........................",
    ".....................KKK..........................."
  ] };

  const lid = { x: 7, y: -25, rows: [
    ".......KKKK........",
    "......KBBBBK.......",
    ".....KBWWWWBK......",
    "...KKBWWWWWWBK.....",
    "..KBWWWWWWWWWBK....",
    ".KBWWWWWWCCWWWBK...",
    "KBWWWWWWCCCWWAABK..",
    "KBWWWWWCCCWWAAAABK.",
    "KBWWWWCCCWWAACAAABK",
    "KBWWWCCCWWAACAWAABK",
    ".KBWCCCWWAACAWAASBK",
    "..KBCCWWAACAWAASABK",
    "...KBAWAACAWAASABK.",
    "....KBAACAWAASABK..",
    ".....KBAAWAASABBK..",
    "......KBAAASABBK...",
    ".......KBBAABBK....",
    "........KKBBBK.....",
    "..........KKK......"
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
    const t = frame % 52;
    const push = pulse(t, 5, 15, 24, 35);
    const turn = Math.round(3 * pulse(t, 10, 19, 23, 36));
    bend(tube, (_, y) => Math.max(0, 1 - Math.abs(y) / 12) * push * 2);
    paint(lid, turn, -turn);
    return canvas;
  };
})();
return painttube_16bit;
},
function(){
const postagestamp_16bit = (() => {
  // 切手　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Y: "#fff18b", F: "#ffedca",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const stampPaper = { x: -22, y: -26, rows: [
    "...KKK...KKK...KKK...KKK...KKK...KKK...KKK...",
    "..KKKKK.KKKKK.KKKKK.KKKKK.KKKKK.KKKKK.KKKKK..",
    ".KKKFKK.KKFKK.KKFKK.KKFKK.KKFKK.KKFKK.KKSKKK.",
    "KKKWWKKKKKWKKKKKWKKKKKWKKKKKWKKKKKWKKKKKWSKKK",
    "KKFWWWKKKWWWKKKWWWKKKWWWKKKWWWKKKWWWKKKWWFSKK",
    "KKFWWWWWWAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWFSKK",
    "KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
    ".KKKKWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWKKKK.",
    "...KKWWBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBWWKK...",
    ".KKKKAWBWnnnnnnnnnnnnnnnnnnnnnnnnnnnWBWWKKKK.",
    "KKKKWAWBWnnnnnnnnnnnnnnnnnnnnnnnnnnnWBWWWKKKK",
    "KKFWWAWBWnnnnnnnnnnnnnnnnnnnnnnnnnnnWBWWWFSKK",
    "KKKKWAWBWnnnnnnnnnnnnnnnnnnnnnnnnnnnWBWWWKKKK",
    ".KKKKAWBWnnnnnnnnnBnWnnnnnnnnnnnnnnnWBWWKKKK.",
    "...KKAWBWnnnnnnnnnBBWWnnnnnnnnnnnnnnWBWWKK...",
    ".KKKKAWBWnnnnnnnnnBBBWWnnnnnnnnnnnnnWBWWKKKK.",
    "KKKKWAWBWnnnnnnnnnnBBWWWWnnnnnnnnnnnWBWWWKKKK",
    "KKFWWAWBWddddWdddddBBBWWWWddddddddddWBWWWFSKK",
    "KKKKWWWBWddddWWWdddBBBWWWWWdddddddddWBWWWKKKK",
    ".KKKKWWBWdddddWWWWdBBBBWWWWdddddddddWBWWKKKK.",
    "...KKWWBWdddddWWWWWWBBBWWWWWddddddddWBWWKK...",
    ".KKKKWWBWddddddWWWWWWBBWWWWWddddddddWBWWKKKK.",
    "KKKKWWWBWddddddWWWWWWWBBWWWWdWWWddddWBWWWKKKK",
    "KKFWWWWBWddddddBWWWWWWWWWWWWWWWBWdddWBWWWFSKK",
    "KKKKWWWBWdddddddWWWWWWWWWWWWWWWWWYddWBWWWKKKK",
    ".KKKKWWBWdddddddBWWWWWWWWWWWWWWWWYYdWBWWKKKK.",
    "...KKWWBWdddddddBWWWWWWWWWWWWWWWWBddWBWWKK...",
    ".KKKKWWBWdWWWWddBBWWWWWWWWWWWWWBBdddWBWWKKKK.",
    "KKKKWWWBWddWWWWWWWWWWWWWWWWWWWBdddddWBWWWKKKK",
    "KKFWWWWBWddBCWWWWWWWWWWWWWWWWWddddddWBWWWFSKK",
    "KKKKWWWBWdddBBCWWWWWWWWWWWWWWdddddddWBWWWKKKK",
    ".KKKKWWBWddddBWWWWWWWWWWWWWBddddddddWBWWKKKK.",
    "...KKWWBWdddddWWWWWWWWWCBBBdddddddddWBWWKK...",
    ".KKKKWWBWddddWWWWWWCCCBBBBddddddddddWBWWKKKK.",
    "KKKKWWWBWccccWWWWCCCBBBcccccccccccccWBWWWKKKK",
    "KKFWWWWBWcccWWCCCBBBccccccccccccccccWBWWWFSKK",
    "KKKKWWWBWccCCcBBBBccccccccccccccccccWBWWWKKKK",
    ".KKKKWWBWccccBBBccccccccccccccccccccWBWWKKKK.",
    "...KKWWBWccccBccccccccccccccccccccccWBWWKK...",
    ".KKKKWWBWcccccccccccccccccccccccccccWBWWKKKK.",
    "KKKKWWWBWcccccccccccccccccccccccccccWBWWWKKKK",
    "KKFWWWWBWcccccccccccccccccccccccccccWBWWWFSKK",
    "KKKKWWWBWcccccccccccccccccccccccccccWBWWWKKKK",
    ".KKKKWWBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBWWKKKK.",
    "...KKWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWKK...",
    ".KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK.",
    "KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
    "KKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSKK",
    "KKSSFFKKKFFFKKKFFFKKKFFFKKKFFFKKKFFFKKKFSSSKK",
    "KKKSSKKKKKSKKKKKSKKKKKSKKKKKSKKKKKSKKKKKSSKKK",
    ".KKKSKK.KKSKK.KKSKK.KKSKK.KKSKK.KKSKK.KKSKKK.",
    "..KKKKK.KKKKK.KKKKK.KKKKK.KKKKK.KKKKK.KKKKK..",
    "...KKK...KKK...KKK...KKK...KKK...KKK...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const peel = Math.round(15 * pulse(t, 5, 18, 24, 40));
    stampPaper.rows.forEach((row, j) => {
      const y = stampPaper.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = stampPaper.x + i;
        const k = peel > 0 ? x + y - 44 + peel : -1;
        if (k < 0) dot(x, y, row[i]);
        else if (k === 0) dot(x, y, "K");
      }
    });
    for (let i = 0; i < peel; i++) {
      const x = 20 - peel + i;
      span(x, 23 - peel, peel - i, "B");
      for (let j = 0; j <= peel - i; j++) {
        dot(x, 24 - peel + j, !i || !j || j + i === peel ? "K" : j > 2 && i > 2 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return postagestamp_16bit;
},
function(){
const holepunch_16bit = (() => {
  // 穴あけパンチ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", a: "#1b2b61",
    b: "#1a54b2"
  };

  const stand = { x: -25, y: -12, rows: [
    "......KKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKK.......KKKKKKKKKKKKKKKKK.....",
    ".....KKDBBBBBBBBBBBDKKKKKKKKKKKDBBBBBBBBBBBDKK.....",
    ".....KKDBCCSSSSSSSBDKKKKKKKKKKKDBCCSSSSSSSBDKK.....",
    ".....KKDBCCSSSBBBBBDKKKKKKKKKKKDBCCSSSBBBBBDKK.....",
    ".....KKDBBBBBBSSSSBDBBBBBBBBBBBDBBBBBBSSSSBDKK.....",
    ".....KKDBCCSSSSSSSBDBBBBBBBBBBBDBCCSSSSSSSBDKK.....",
    ".....KKDBCCSSSBBBBBDBBBBBBBBBBBDBCCSSSBBBBBDKK.....",
    ".....KKDBBBBBBSSSSBDBBBBBBBBBBBDBBBBBBSSSSBDKK.....",
    ".....KKDBCCSSSSSSSBDBBBBBBBBBBBDBCCSSSSSSSBDKK.....",
    ".....KKDBCCSSSBBBBBDBBBBBBBBBBBDBCCSSSBBBBBDKK.....",
    ".....KKDBBBBBBSSSSBDBBBBBBBBBBBDBBBBBBSSSSBDKK.....",
    ".....KKDBCCSSSSSSSBDBBBBBBBBBBBDBCCSSSSSSSBDKK.....",
    ".....KKDBSSSSSSSSSBDSSSSSSSSSSSDBSSSSSSSSSBDKK.....",
    ".....KKDBBBBBBBBBBBDCCCCCCCCCCCDBBBBBBBBBBBDKKK....",
    "....KKKDDDDDDDDDDDDDCCCCCCCCCCCDDDDDDDDDDDDDSKK....",
    "...KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKKK...",
    "..KKKSCCCCCDDDDDCCCCCCCCCCCCCCCCCCCDDDDDCCCCSSKKK..",
    "..KKSCCCCDDDDDDDDDCCCCCCCCCCCCCCCDDDDDDDDDCCCSSKKK.",
    ".KKKSCCCDDDDDDDDDDDCCCCCCCCCCCCCDDDDDDDDDDDCCSSSKK.",
    "KKKSCCCCCDDDDDDDDDCCCCCCCCCCCCCCCDDDDDDDDDCCCCSSKKK",
    "KKSSSSSSSSSDDDDDSSSSSSSSSSSSSSSSSSSDDDDDSSSSSSSSSKK",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK",
    "KKDbBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaDKK",
    "KKDbbBBBBBBBBBBBBBBBDAAAAAAAAADBBBBBBBBBBBBBBBbaDKK",
    "KKDbbbbbbbbbbbbbbbbbDDDDDDDDDDDbbbbbbbbbbbbbbbbaDKK",
    "KKDabbbbbbbbbbbbbbbbDDDDDDDDDDDbbbbbbbbbbbbbbbaaDKK",
    "KKKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaDKKK",
    ".KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const punch = { x: -23, y: -22, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKEEEEEEEEEEEEEEEEEEEEEEEEEEEEKKKKK....",
    "....KKKKERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEKKKK...",
    "...KKKERRRWWWWWWWWWPPPPPPPPPPPPPPPPRRRREEEKKK..",
    "..KKKERRRPWWWWWWWWWPPPPPPPPPPPPPPPPRRRRRREEKK..",
    "..KKERRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRREKKK.",
    ".KKKRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRREEKK.",
    "KKKRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREKKK",
    "KKEERPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKKERPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRRREEEKK",
    "KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKK",
    "KKMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKDAAAASDKKKKKKKKKKKKKKKKKDAAAASDKKKKK...",
    "....KKKKDAAAASDKKKKKKKKKKKKKKKKKDAAAASDKKKK....",
    "......KKDAAAASDKK.............KKDAAAASDKK......",
    "......KKDAAAASDKK.............KKDAAAASDKK......",
    "......KKDAAAASDKK.............KKDAAAASDKK......",
    "......KKDSAASSDKK.............KKDSAASSDKK......",
    "......KKDDSSSDDKK.............KKDDSSSDDKK......",
    "......KKKDDDDDKKK.............KKKDDDDDKKK......",
    ".......KKKKKKKKK...............KKKKKKKKK.......",
    "........KKKKKKK.................KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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
    const t = frame % 46;
    const push = pulse(t, 6, 15, 19, 25);
    const spring = pulse(t, 24, 27, 28, 34);
    paint(stand);
    paint(punch, 0, Math.round(6 * push - 2 * spring));
    return canvas;
  };
})();
return holepunch_16bit;
}
]);
