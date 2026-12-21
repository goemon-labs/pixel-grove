window.pixelBatch("1711-16bit",[
function(){
const hairclip_16bit = (() => {
  // ヘアピン　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const clasp = { x: -24, y: -16, rows: [
    ".......................................KKK.......",
    "...................................KKKKKKKKKK....",
    "................................KKKKKKKKMKKKKKK..",
    "............................KKKKKKKKMMKRERREKKKK.",
    "..........................KKKKKKKMKRERRRRRRRRMKK.",
    "......................KKKKKKKMKEERRRRRRRRCDDRMKK.",
    "..................KKKKKKKKKEERRRRPRPPRRRCCDDEMKK.",
    "...............KKKKKKKKEERRRRPRPPRRKKRMMDCDDEMKKK",
    ".............KKKKKKEERRRRPRRPPRPKKKKKKMMRDDDEMMKK",
    ".........KKKKKKKEMEERRRRPPRPKKKKKKKKKKKRRREEMMKKK",
    ".......KKKKKKKEERERRRPRPRKKKKKKKKKKKKKKMEEMMMMKK.",
    ".....KKKKKEKEERRPPPRRRKKKKKKKKKKKKKKKKKKEEEMMKKK.",
    "....KKKKEERERRPPPPKKKKKKKKKKKKK...KKKKKEEMMKKKK..",
    "....KKEERRPPPPPKKKKKKKKKKKKKK....KKKKEEMMMMKKK...",
    "..KKKKKRRPPPPKKKKKKKKKKK........KKKKREEMMKKKK....",
    ".KKKKRRWPPPMKKKKKKK...........KKKKKREEMMMKKK.....",
    ".KKMRPPPPMKKKKKK.............KKKKREEMMMMKKK......",
    "KKKERWWRMKKKKK..............KKKKRREMMMKKKK.......",
    "KKMEWWRRMKKK...............KKKKREEMMMKKKK........",
    "KKKERRRRMKK...............KKKREEMMMMMKK..........",
    "KKERRRRRKK..............KKKKMREEMMMKKKK..........",
    "KKKRRRRRKK.............KKKKRREEMMKKKKK...........",
    ".KKRRRRRMKK...........KKKRREEMMMMKKK.............",
    "KKKRRRRRMKK..........KKKRREEMMMKKKK..............",
    "KKERRRRRRMK.........KKKMRREEMMKKKK...............",
    "KKKERRRRRRKK.KKKK.KKKMRREEMMMKKK.................",
    ".KKERRRRRRRK.KKKKKKKPPREMMMMKKK..................",
    ".KKKERRRRRRKKKKKKKKMRREEMMKKKK...................",
    "..KKERRRRRRRKKKKKMRREEEMMKKKK....................",
    "..KKKERRRRRRKKKPMRREEMMMMKK......................",
    "...KKEEERRRPPPPRRRREMMMKKKK......................",
    "...KKKEERRRRPRRRREEMMKKKKK.......................",
    "....KKKMEEREREEEEMMMMKKK.........................",
    ".....KKMMMMEEEMEMMMMKKK..........................",
    ".....KKKKMMMMMMMMMKKKK...........................",
    "......KKKKKKKMKKKKKKK............................",
    "........KKKKKKKKKKK..............................",
    "............KKK.................................."
  ] };

  const pin = { x: -17, y: 3, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KCWWSSK.",
    "KDCWWSSDK",
    "KDCCCSSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 28, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 38;
    paint(clasp);
    const snap = pulse(t, 4, 8, 16, 19) - .18 * pulse(t, 18, 20, 21, 24);
    const endX = 12 + Math.round(2 * snap);
    const endY = -6 + Math.round(10 * snap);
    for (const [width, color, lift] of [[6, "D", 0], [4, "B", 0], [3, "A", -1]]) {
      stroke(-13, 7 + lift, endX, endY + lift, width, color);
    }
    stroke(-10, 4, -5, 2 + Math.round(2 * snap), 1, "W");
    paint(pin);
    return canvas;
  };
})();
return hairclip_16bit;
},
function(){
const dentalfloss_16bit = (() => {
  // デンタルフロス　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", Z: "#267cbb",
    X: "#39cbea", z: "#9effe4", d: "#71d4fc", n: "#bcf7fd"
  };

  const caseTop = { x: -19, y: -26, rows: [
    "..............KKKKKKKKKKK..............",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKQZZZZZZZQKKKKKKKK.......",
    "......KKKZXXXXQnnnnnnnnnQXXXXZKKK......",
    ".....KKKZWWXXXQZzzzzzzZZQXXXXXZKKK.....",
    "....KKKZWWWnnnQQZZZZZZZQQnnnnXXZKKK....",
    "...KKKZWWWnnnnnQQQQQQQQQnnnnnnnXZKKK...",
    "..KKKZWWWnnZZZZZZZZZZZZZZZZZnnnXXZKKK..",
    ".KKKZWWWnnZZZZZZZZZZZZZZZZZZZnnnXXZKKK.",
    "KKKZXWWnnZZZdddddddddddddddZZZnnnXXZKKK",
    "KKBZXnnnZZZdddddddddddddddddZZZnnnXZBKK",
    "KKBZXnnZZZdddddddddddddddddddZZZnnXZBKK",
    "KKBZXnnZZdddddddddddddddddddddZZnnXZBKK",
    "KKBZXnnZZdddddddddddddddddddddZZnnXZBKK",
    "KKBZXnnZZdddddddddddddddddddddZZnnXZBKK",
    "KKBZXnnZZdddddddddddddddddddddZZnnXZBKK",
    "KKBZXXnZZdddddddddddddddddddddZZnXXZBKK",
    "KKBZZXXnZZdddddddddddddddddddZZnXXZZBKK",
    "KKKBZZXXnZZdddddddddddddddddZZnXXZZBKKK",
    ".KKKBZZXXnZZdddddddddddddddZZnXXZZBKKK.",
    "..KKKBZZXXnZZZZZZZZZZZZZZZZZnXXZZBKKK..",
    "...KKKBZZXXXXXXXXXXXXXXXXXXXXXZZBKKK...",
    "....KKKBZZXXXXXXXXXXXXXXXXXXXZZBKKK....",
    ".....KKKBZZZZZZZZZZZZZZZZZZZZZBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const holder = { x: -21, y: -13, rows: [
    "............................KKKKKKKK.......",
    "...........................KKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKSSSSSSKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKCCCCCSKKKK....",
    "...KKKZXnnnnnnnnnnnnnnnnnnnnKSSSSSKXZKKK...",
    "..KKKZXnnnnnnnnnnnnnnnnnnnnnKSSSSSKnXZKKK..",
    ".KKKZXWWWWWQQQQQnnnnnnnnnnnnSSSSSKKnnXZKKK.",
    "KKKZXnWWWWQQQQQQQnnnnnnnnnnnSSSSSKKnnnXZKKK",
    "KKZXXXnnnnQQQQQQQnnnnnnnnnnnSSSSKKnnnXXXZKK",
    "KKZZXXXnnnnQQQQQnnnnnnnnnnnnnnnnnnnnXXXZZKK",
    "KKZZZXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnXXXZZZKK",
    "KKKZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZKKK",
    "KKZdZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZKK.",
    "KKZdnZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZKKK",
    "KKZdnWZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZdZZBKK",
    "KKZdnWWWWWWWWWWWWWWXXXXXWWWWWWnnnnndddZZBKK",
    "KKZdnWWWWWWWWWWWWXXXnnnXXXWWWWnnnnndddZZBKK",
    "KKZdnWWWWWWWWWWZXnWWCCCnnnXZWWnnnnndddZZBKK",
    "KKZdnWWWWWWWWWZXWWWWCCCCCCnXZWnnnnndddZZBKK",
    "KKZdnnWWWWWWWZXWWWWCdddCCCCnXZnnnnndddZZBKK",
    "KKZdnnnWWWWWWZXWWCddCZCddCCnXZnnnnndddZZBKK",
    "KKZdnnnnWWWWWXnCCddCZZZCddCCnXnnnnndddZZBKK",
    "KKZddnnnnWWWZXnCCdCZZZZZCdCCnXZnnnddddZZBKK",
    "KKZdddnnnnWWZXnCCddCZZZCddCCnXZnndddddZZBKK",
    "KKZddddnnnnnZZXnCCddCZCddCCnXZZnddddddZZBKK",
    "KKZdddddnnnnnZXnCCCCdddCCCCnXZndddddddZZBKK",
    "KKZZdddddnnnnZZXnCCCCCCCCCnXZZddddddnnZZBKK",
    "KKBZZdddddnnnZZZXnnnCCCnnnXZZZdddddnnnZBBKK",
    "KKBBZZddddddddZZZXXXnnnXXXZZZddddnnnnZBBBKK",
    "KKKBBZZddddddddZZZZXXXXXZZZZddddnnnnZBBBKKK",
    ".KKKBBZZdddddddddZZZZZZZZZddddddnnZZBBBKKK.",
    "..KKKBBZZddddddddddZZZZZddddddddZZZBBBKKK..",
    "...KKKBBZZZZZZZZZZZZZZZZZZZZZZZZZZBBBKKK...",
    "....KKKBBZZZZZZZZZZZZZZZZZZZZZZZZBBBKKK....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........"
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
    const t = frame % 50;
    paint(caseTop);
    paint(holder);
    const pull = pulse(t, 1, 17, 22, 38);
    const slack = pulse(t, 22, 29, 31, 43);
    for (const [width, color] of [[3, "B"], [1, "W"]]) {
      let prev = -5;
      for (let x = -8; x <= 9; x++) {
        const phase = (x + 8) / 17;
        const y = -5 - Math.round(phase * 3 + (1 + pull * 9 - slack * 4) * Math.sin(phase * Math.PI));
        stroke(x - 1, prev, x, y, width, color);
        prev = y;
      }
    }
    stroke(9, -9, 11, -9, 2, "A");
    return canvas;
  };
})();
return dentalfloss_16bit;
},
function(){
const powdercompact_16bit = (() => {
  // コンパクトパウダー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", H: "#773520", J: "#af5126", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", F: "#fff4d0", g: "#7439a2",
    m: "#961f45", r: "#d03c6a", p: "#ff80a2", u: "#ffccd5",
    t: "#ffc69a", y: "#cf785b", w: "#ffa472"
  };

  const lid = { x: -21, y: -27, rows: [
    "................KKKKKKKKKK.................",
    "............KKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKppppppprKKKKKKK...........",
    "........KKKKKppWWWWWWuuppppprKKKKK.........",
    ".......KKKKpWWuuuuummmmmuuuppprKKKK........",
    "......KKKppWWWummmmgggggmmmmuppprKKKK......",
    ".....KKKppWWWmmgggggggggggggmmupprKKKK.....",
    "....KKKpWWWWmgggggggggggggggggmmpprrKKK....",
    "...KKKpWWWWmgggggggggggggggggggmmpprrKKK...",
    "..KKKpWWWmgggggggggggggggggggggggmpprrKK...",
    "..KKppWWmgggggggggggggggggggggggggmpprKKK..",
    ".KKKppummgggggggggggggggggggggggggmmprrKK..",
    ".KKppuumgggggggggggggggggggggggggggmpprKKK.",
    ".KKppumgggggggggggggggggggggggggggggmprrKK.",
    "KKKppumgggggggggggggggggggggggggggggmprrKK.",
    "KKppuumgggggggggggggggggggggggggggggmpprKKK",
    "KKppumgggggggggggggggggggggggggggggggmprrKK",
    "KKppumgggggggggggggggggggggggggggggggmprrKK",
    "KKppumgggggggggggggggggggggggggggggggmprrKK",
    "KKppumgggggggggggggggggggggggggggggggmprrKK",
    "KKrppmgggggggggggggggggggggggggggggggmrrrKK",
    "KKmppumgggggggggggggggggggggggggggggmprrmKK",
    "KKKppumgggggggggggggggggggggggggggggmprrKKK",
    ".KKrppmgggggggggggggggggggggggggggggmrrrKK.",
    ".KKmppumgggggggggggggggggggggggggggmprrmKK.",
    ".KKmrppmmgggggggggggggggggggggggggmmrrrmKK.",
    ".KKKmrppmgggggggggggggggggggggggggmrrrmKKK.",
    "..KKmrrppmgggggggggggggggggggggggmrrrrmKK..",
    "..KKKmrrppmmgggggggggggggggggggmmrrrrmKKK..",
    "...KKKmrrppmmgggggggggggggggggmmrrrrmKKK...",
    "....KKKmmrrppmmgggggggggggggmmrrrrmmKKK....",
    ".....KKKmmrrrppmmmmgggggmmmmrrrrrmmKKK.....",
    "......KKKmmmrrrrrppmmmmmrrrrrrrmmmKKK......",
    ".......KKKmmmmrrrrrrrrrrrrrrrmmmmKKK.......",
    "........KKKKmmmmmmrrrrrrrmmmmmmKKKK........",
    ".........KKKKKmmmmmmmmmmmmmmmKKKKK.........",
    "...........KKKKKKKmmmmmmmKKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKK.............",
    ".................KKKKKKKKK................."
  ] };

  const mirror = { x: -14, y: -21, rows: [
    "............SSSSS............",
    "........SSSSSSSSSSSSS........",
    "......SSSSSSWWWAASSSSSS......",
    ".....SSSAWWWWWAAAAAAASSS.....",
    "....SSAAWWWWWCCCCWWAAAASS....",
    "...SSAAWWWWWCCCCWWWCCAAASS...",
    "..SAAAWWWWWWCCCWWWCCCCCAAAS..",
    "..AAAWWWWWWCCCWWWCCCCCCCAAA..",
    ".SAAWWWWWWCCCWWWCCCCCCCCCAAS.",
    ".AAWWWWWWCCCWWWCCCCCCCCCCCAA.",
    "SACWWWWWCCCWWWCCCCCCCCCCCCAAS",
    "AACWWWWCCCCWWCCCCCCCCCCCCAAAA",
    "AACWWWWCCCWWWCCCCCCCCCCCAAAAA",
    "ACCWWWCCCWWWCCCCCCCCCCCAAACCA",
    "ACCWWCCCWWWCCCCCCCCCCCAAACCCA",
    "ACCWCCCWWWCCCCCCCCCCCAAACCCCA",
    ".ACCCCWWWCCCCCCCCCCAAAACCCCA.",
    ".ACCCWWWCCCCCCCCCCAAAACCCCCA.",
    "..CCCWWCCCCCCCCCCAAACCCCCCC..",
    "..ACCCCCCCCCCCCCAAACCCCCCCA..",
    "...ACCCCCCCCCCCAAACCCCCCCA...",
    ".....CCCCCCCCCAAACCCCCCC.....",
    "......CCCCCCCAAACCCCCCC......",
    "........CCCCCAACCCCCC........",
    "............CCCCC............"
  ] };

  const caseBase = { x: -24, y: -4, rows: [
    "...................KKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKpppppppppKKKKKKKKKK..........",
    ".......KKKKKKKppppppuuuuuuuuuppppppKKKKKKK.......",
    ".....KKKKKKpppuuuuuummmmmmmmmuuuuuupppKKKKKK.....",
    "....KKKKpppuuuummmmmmHHHHHHHmmmmmmuuuupppKKKK....",
    "...KKKpppuuummmHHHHHHHHHHHHHHHHHHHmmmuuupppKKK...",
    "..KKKppuuWWmmHHHHHHHyyyyyyyyyHHHHHHHmmmuuuppKKK..",
    ".KKKppuWWWWHHHHyyyyyyyyyyyyyyyyyyyHHHHmmuuuppKKK.",
    ".KKppWWWWWHHyyyyyyytttttttwwwyyyyyyyyHHmmuuuppKK.",
    "KKKppWWWmHyyyytttttttttttttttttwwwyyyyyHmmuuppKKK",
    "KKppuummHyyytttttttttttttttttttttwwwwyyyHmmuuppKK",
    "KKppuummyywtttIIIIItttttttttttttttwwwwwyymmuuppKK",
    "KKppuummyytttttttttttttttttttttttttwwwwyymmuuppKK",
    "KKuppuumywwtttttttttttttttttttttttwwwwwwymuuppuKK",
    "KKpppuuumywwtttttttttttttttttttttwwwwwwymuuupprKK",
    "KKpuppuuumwwwwtttttttttttttttttwwwwwwwwmuuuppurKK",
    "KKrpuppuuummwwwwwwwtttttttwwwwwwwwwwwmmuuuppurrKK",
    "KKmppuppWWWWmmmwwwwwwwwwwwwwwwwwwwmmmuuupppurrmKK",
    "KKmrppuupppuuuummmmmwwwwwwwwwmmmmmuuuupppuurrrmKK",
    "KKKmrpppuuupppuuuuuummmmmmmmmuuuuuupppuuuprrrmKKK",
    ".KKmmrpppppuuuppppppuJJJJJJJuppppppuuuppprrrmmKK.",
    ".KKKmmrrppppppuuuuuuJFFFFYYYJuuuuuupppprrrrmmKKK.",
    "..KKKmmrrrpppppppppmJGYYYYYJJmppppppprrrrrmmKKK..",
    "...KKKmmmrrrrpppppppmJJJJJJJmppppprrrrrrmmmKKK...",
    "....KKKmmmmrrrrrrrrppmmmmmmmrrrrrrrrrrmmmmKKK....",
    ".....KKKKmmmmmrrrrrrrrrrrrrrrrrrrrrmmmmmKKKK.....",
    "......KKKKKmmmmmmmmmrrrrrrrrrmmmmmmmmmKKKKK......",
    "........KKKKKKmmmmmmmmmmmmmmmmmmmmmKKKKKK........",
    "..........KKKKKKKKKKmmmmmmmmmKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKK..................."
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
    const t = frame % 56;
    const swing = pulse(t, 2, 18, 22, 42);
    const height = 1 - swing * .17;
    stretch(lid, 0, 2, 1, height);
    stretch(mirror, 0, 2, 1, height);
    if (t < 31) {
      const stripe = Math.round(t * 1.5) - 29;
      mirror.rows.forEach((row, j) => {
        const y = Math.round(2 + (j + mirror.y - 2) * height);
        for (let i = 0; i < row.length; i++) {
          const x = i + mirror.x;
          if (row[i] !== "." && Math.abs(x + Math.round(y * .65) - stripe) <= 2) dot(x, y, "W");
        }
      });
    }
    paint(caseBase);
    return canvas;
  };
})();
return powdercompact_16bit;
},
function(){
const makeupbrush_16bit = (() => {
  // メイクブラシ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", S: "#818db3",
    C: "#deeeff", W: "#fffefa", j: "#a04a3a", H: "#7d3842",
    J: "#b95950", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    I: "#ffe1a0", F: "#fff4d0", p: "#ffa698", u: "#ffe1cf",
    s: "#f28370"
  };

  const grip = { x: -24, y: -11, rows: [
    "......................KKK............",
    ".....................KKKKK...........",
    "....................KKKHKKK..........",
    "...................KKKHGHKKK.........",
    "..................KKKHGGGHKKK........",
    ".................KKKHGGYYYHKKKK......",
    "................KKKHGGYYYYGHKKKK.....",
    "...............KKKHGGYYYYYGGHHKKK....",
    "..............KKKKHGYFYYYGGGGOHKKK...",
    "..............KKHHGGFYYYGGGGGGOHKKK..",
    ".............KKKIHGFYYYGGGGGGOOOHKKK.",
    "............KKKHGIHFYYYGGGGGOOOOOHKKK",
    "...........KKKHGGYIHYYGGGGGOOOOOOOHKK",
    "...........KKHGGYFYIHGGGGGOOOOOOOHKKK",
    "...........KKKHGFYYYIHGGGGOOOOOOHKKK.",
    "..........KKKDBHYYYGGIHGGOOOOOOHHKK..",
    ".........KKKDBBBHGGGGGGHOOOOOOHHKKK..",
    "........KKKDBBSSBHGGGGGOHOOOOOHKKK...",
    ".......KKKDBBSSSDDHGGGOOOHOOOHKKK....",
    "......KKKDBBSSSDDDDHGOOOOOHOHKKK.....",
    ".....KKKDBBSSSDDDDDDHHOOOOOHKKK......",
    ".....KKDBBSSSDDDDDDDDHHOOOHHKK.......",
    "....KKKBBSSSDDDDDDDDDDHHOHHKKK.......",
    "...KKKDBBSSDDDDDDDDDDDDHHHKKK........",
    "..KKKDBBSSSDDDDDDDDDDDKKHKKK.........",
    ".KKKDBBSSSDDDDDDDDDDDKKKKKK..........",
    "KKKDBBCSSDDDDDDDDDDDKKKKKK...........",
    "KKDBBCSSDDDDDDDDDDDKKK...............",
    "KKBBCSSDDDDDDDDDDDKKK................",
    "KKBBSSDDDDDDDDDDDKKK.................",
    "KKDBBDDDDDDDDDDDDKK..................",
    "KKDBBBDDDDDDDDDDKKK..................",
    "KKDBBBBDDDDDDDDKKK...................",
    "KKKDDBBBDDDDDDKKK....................",
    ".KKKDDDBBDDDDKKK.....................",
    "..KKKKDDDDDDKKK......................",
    "...KKKKKKKKKKK.......................",
    ".....KKKKKKKK........................"
  ] };

  const bristles = { x: -5, y: -26, rows: [
    "...........KKKKKK...............",
    ".........KKKKKKKKKKKK...........",
    ".......KKKKKjjjjKKKKKKK.........",
    ".....KKKKKjspuuupppjKKKK........",
    "....KKKKjspuuuuuuuppsjKKKK......",
    "...KKKjjpuWWWWWuuuuupsHKKKK.....",
    "..KKKjppuuWWWWWuuuusuppHHKKK....",
    "..KKjsppuuuuuuuuuuuuspppsHKKK...",
    ".KKKHppuuupppuuuuupuussppsjKK...",
    "KKKjspuupppJpppuuppppppspssKKK..",
    "KKjjspuppppJppppppppppppppsjKK..",
    "KKjjpppppHJsspJpppppppppppssKKK.",
    "KKjspppppHJsssJpsspppppppppsjKK.",
    "KKjssJJJHJsssJssssspppsppppssKKK",
    "KKjHJJJJHJsssJssssspppssspppsjKK",
    "KKjHJJHHJHssJJJssssspsssssspsjKK",
    "KKjjHHHHHHJJJJJssssJsssssssssjKK",
    "KKKjjHHHHJJJJJJsssJsssssssssHjKK",
    ".KKKjjHHHJJJJJHJsJJJsssJJsssHjKK",
    "..KKKjHHJJJJHHJJJJssJsssJJHHHjKK",
    "...KKKjHJJJHHJJJJsJsssssJJHHHjKK",
    "....KKKjHHHHJJJJJsssssJJJHHHjKKK",
    ".....KKKjHHHJJJJJsssJJJJHHHjjKK.",
    "......KKjjHJJJJJJJJJJJHHHHjjKKK.",
    "......KKKjJJJJJJJJJHHHHHjjjKKK..",
    ".......KKKjHJJJJJHHHHHHjjjjKK...",
    "........KKKjHHHJHHHHHHjjjjKKK...",
    ".........KKKjHHHHHjjjjjjKKKK....",
    "..........KKKjjjjjjjjjKKKKK.....",
    "...........KKKKjjjjKKKKKK.......",
    "............KKKKKKKKKKK.........",
    "..............KKKKKK............"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    paint(grip);
    const press = pulse(t, 1, 14, 18, 32) - .22 * pulse(t, 30, 35, 37, 43);
    for (let j = -6; j < bristles.rows.length + 6; j++) {
      for (let i = -6; i < bristles.rows[0].length + 6; i++) {
        const x = bristles.x + i, y = bristles.y + j;
        const u = Math.round(press * Math.max(0, x - 5) * .2);
        const v = Math.round(press * Math.max(0, -y - 4) * .2);
        const color = bristles.rows[j - u]?.[i + v];
        if (color) dot(x, y, color);
      }
    }
    return canvas;
  };
})();
return makeupbrush_16bit;
},
function(){
const washbowl_16bit = (() => {
  // 洗面器　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", Q: "#154467", Z: "#117d92",
    X: "#38bec1", z: "#79ede0", n: "#bbfff5"
  };

  const bowl = { x: -26, y: -18, rows: [
    "...................KKKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKKKKKKKKKKWWWWWWWWWWWzKKKKKKKKKKK..........",
    ".......KKKKKKKWWWWWWWWWWWWWWWWWWWWWWWzKKKKKKK........",
    ".....KKKKKWWWWWWWWWWWWQQQQQQQQQWWWWWWWWWWzKKKKK......",
    "....KKKKWWWWWWWQQQQQQQQQQQQQQQQQQQQQQQWWWWWzKKKKK....",
    "...KKKWWWWWWQQQQQQQQQQZZZZZZZZZQQQQQQQQQQWWWWzKKKK...",
    "..KKKWWWWWQQQQQZZZZZZZZZZZZZZZZZZZZZZZQQQQQWWWzzKKK..",
    ".KKKWWWWQQQQZZZZZZZZZZXXXXXXXXXXXZZZZZZZZQQQQWWzzKKK.",
    "KKKWWWWQQQZZZZZZXXXXXXXXXXXXXXXXXXXXXXXZZZZQQQWWzzKK.",
    "KKWWWWQQZZZZZXXXXXXXXXXXXzzzzzzzzzXXXXXXXXZZZQQWWzKKK",
    "KKWWWWQZZZZXXXXXXXXzzzzzzzzzzzzzzzzzWzzzXXXXZZQQWzzKK",
    "KKWWWQZZZXXXXXXXzzzzzzzzzzzzzzzzzzzWWWzzzzzXXXZQWzzKK",
    "KKzWWQZZZXXXXXzzzzzzzzzzzzzzzzzzzzzzWzzWWWWzzXZQzzzKK",
    "KKZzWWZZXXXXXXzzzzzzzzzzzzzzzzzzzzzzzzzWWWWzzXXzzzZKK",
    "KKQzzWWZZXXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzQKK",
    "KKQZzzWWZXXXXXzzzzzzzXXXXXXXXXXXzzzzzzzzzzzzzXzzzZQKK",
    "KKKQZzzzWWZXXXzXXXXXXXXXXXXXXXXXXXXXXXzzzzzzzzzzZQKKK",
    ".KKQQZZzzzWWZXXXXXXXnnnnnnnnnnnnnXXXXXXXzzzzzzZZQQKK.",
    ".KKKQQQZZzzzzzWnnnnnnnnnnnnnnnnnnnnnnnzzzzzzZZQQQKKK.",
    "..KKKQQQQZZzzzzzzzzznnnnnnnnnnnnnzzzzzzzzzZZQQQQKKK..",
    "...KKQZQQQQZZZZzzzzzzzzzzzzzzzzzzzzzzzZZZZQQQQZQKK...",
    "...KKKQXzQQQQQQZZZZZZzzzzzzzzzzzZZZZZZQQQQQQZZQQKK...",
    "....KKQXzzzQQQQQQQQQQZZZZZZZZZZZQQQQQQQQQQXXZZQKKK...",
    "....KKQQXzzzWWzQQQQQQQQQQQQQQQQQQQQQQQzzXXXXZZQKK....",
    "....KKKQXXzzWWWzzzzzzQQQQQQQQQQQzzzzzzzXXXXXZQKKK....",
    ".....KKQQXXzzWWzzzzzzzzzzzzzzzzzzzzzzzzXXXXZZQKK.....",
    ".....KKQQXXzzWWWzzzzzzzzzzzzzzzzzzzzzzzXXXXZZQKK.....",
    ".....KKKQQXXzzWWznnnnzzzzzzzzzzzzzzzzzXXXXXZQKKK.....",
    "......KKQQZZXzzzznnnnzzzzzzzzzzzzzzzXXXXXXZZQKK......",
    "......KKKQQZZZXXzzzzzzzzzzzzzzzzzzXXXXXXZZZQKKK......",
    ".......KKKQQZZZZZXXXzzzzzzzzXXXXXXXXXXZZZQQKKK.......",
    "........KKKQQQZZZZZZZXXXXXXXXXZZZZZZZZZQQQKKK........",
    ".........KKKQQQQZZZZZZZZZZZZZZZZZZZZQQQQQKKK.........",
    "..........KKKKQQQQQQQQQZZZZZZZZZQQQQQQQKKKK..........",
    "...........KKKKKQQQQQQQQQQQQQQQQQQQQQKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKKKK..............."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(bowl);
    const phase = Math.PI * t / 27;
    for (let i = 0; i < 8; i++) {
      const u = phase + (i - 4) / 12;
      const x = Math.round(17 * Math.cos(u));
      const y = Math.round(5 * Math.sin(u)) - 6;
      span(x, y, 2, i > 1 && i < 6 ? "W" : "n");
    }
    if (t >= 14 && t <= 22) shine(-8, 3, Math.min(3, t - 14, 22 - t));
    return canvas;
  };
})();
return washbowl_16bit;
},
function(){
const garbagebag_16bit = (() => {
  // ごみ袋　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181427", D: "#25223a", B: "#373a59", S: "#525e83",
    A: "#8897b7", C: "#daefff"
  };

  const sack = { x: -25, y: -16, rows: [
    "....................KKKKKKKKKKKK...................",
    "...................KKKKKKKKKKKKKKK.................",
    "..................KKKDDDDDDDDDDKKKK................",
    ".................KKKDDDDDSSSDDDDDKKKK..............",
    "...............KKKKBBSSSSSSSSSBDDDKKKK.............",
    "..............KKKKBBSSASSSSSSSSBDDDDKKKK...........",
    ".............KKKDBBSAASSSDSSSSSSSBDDDKKKK..........",
    "............KKKDDSSAAASSSDSSSSSSSSBDDDDKKK.........",
    "...........KKKDDSSAAASSSDDSSSSSSSSSBDDDDKKK........",
    "...........KKDDSSSCCASBSDDSSSDSSSSSSBBDDDKK........",
    "..........KKKDSSSCCCSSBBDDSSSSDSSSSSBBBDDKKK.......",
    "..........KKDDSSCCCASSBDDDDSSBDDSSSSSBBBDDKK.......",
    ".........KKKDSSCCCASSSBDDDDSSBSDDSSSSSBBDDKKK......",
    ".........KKDDSACCAASSBBDDDDSSSBDDDSSSSBBBDDKK......",
    "........KKKDSSAAAASSSBDDDDDSSSBBDDSSSSBBBDDKKK.....",
    ".......KKKDSSAAASSSSBBDDDDDSSSBBDDDSSSSBBDDDKKK....",
    "......KKKDDSAASSSSBBBDDDDDDBSSBBBDDDSSSBBBDDDKKK...",
    "......KKDDSSSSSSBBBBBDDDDDBBSSBBBDDDDSSBBBDDDDKKK..",
    ".....KKKDSSSSSBBBBBBDDDBDDBBBSBBBBDDDDSBBBBDDDDKK..",
    "....KKKDSSSSSBBBBBBBDBBBDBBBBBBBBBDDDDDBBBBBBDDKK..",
    "...KKKDDSSSSSBBBBBBDBBBDDSSSSBBBBBBDDDDBBBBBBBDKK..",
    "...KKDDSSSSSAASSSSBBBBBDSSSSBBBBBBBDDDDDSBBBBBDKK..",
    "...KKDBBSSAAAASSSBBBBBBSSSSSBBBBBBBBDDDDBSBBBBDKK..",
    "...KKDBBSSAAASSSBBBBBBSSSSSBBBBBBBBBBDDDDBSBBBDKK..",
    "...KKDDBSSSSSSSBBBBBBSSSBBBBBBBBBBBBBBDDDBBSBDDKK..",
    "...KKDDBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBDDBBBDDKK..",
    "...KKDDBSSSSBBBBBBBBBBBBBBBBBBBBDBBBBBBBBDBBBDDKKK.",
    "..KKKDDSSSSBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBBBDDDKK.",
    "..KKDDBSSSSSBBBBBBBBBBBDBBBBBBBBBDDBBBBBBBBBBBDDKK.",
    ".KKKDDBSSSSSBBBBBBBBBBDDBBBBBBBBBBDDBBBBBBBBDDDDKKK",
    ".KKDDDDDBSSSBBBBBBBBBDDDBBBBBBBBBBDDBBBBBBDDDBBDDKK",
    "KKKDDBDDDBBBBBBBBBBBDDDDBBBBBBBBBBBDDBBDDDDDDBBDDKK",
    "KKDDBBDDDDDBBBBBBBDDDDDBBBBBBBBBBBBDDDDDDDDDBBDDDKK",
    "KKDDDBDDDDDDDBBDDDDDDDDBBBBBBBBBBBBBDDDDDDDDBDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDBBDDDBBBBBBBBDDDDDDDBDDDDKK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBDDDDDDDDDDKKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "..KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const tie = { x: -13, y: -26, rows: [
    "..................KKKKKK..",
    ".............KKKKKKKKKKKK.",
    ".KKKKKKKK...KKKKKKKDDDDKK.",
    "KKKKKKKKKKKKKKDDDDDBBBDKKK",
    "KKDDDBDDKKKKKDDBBBASSBDDKK",
    "KKDDBSSSDDKKDDBBAASSSDDDKK",
    "KKDSSSSSSSDDBBBASSSSBDDKKK",
    "KKDDSSSSSSSSBBSSSSBBDDDKK.",
    "KKDDDSSSSSSSBBSSBBBBDDKKK.",
    "KKKDDDSSSSSBBBBBBBBDDKKK..",
    ".KKKDDBBSBBBBBBBBDDDDKK...",
    "..KKKDDBBSSSSSSBBBDDKKK...",
    "...KKKKDBSSSSSSBBBDDKK....",
    "....KKKDDBBBBBBBBDDDKK....",
    ".....KKKDDDDDDDDDDDKKK....",
    "......KKKDDDDDDDDDKKK.....",
    ".......KKKKKKKKKKKKK......",
    "........KKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const sag = pulse(t, 1, 12, 14, 24) - .38 * pulse(t, 23, 28, 32, 43);
    const bounce = pulse(t, 6, 16, 18, 29) - .45 * pulse(t, 25, 32, 34, 46);
    stretch(sack, 0, 22, 1 + .05 * sag, 1 - .078 * sag);
    bend(tie, (_, y) => Math.max(0, -14 - y) * .39 * bounce, Math.round(sag * 3));
    return canvas;
  };
})();
return garbagebag_16bit;
},
function(){
const hotwaterbottle_16bit = (() => {
  // 湯たんぽ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", B: "#575677", S: "#818db3", C: "#deeeff",
    W: "#fffefa", M: "#781935", E: "#bb1531", R: "#fa3a48",
    P: "#ff827e", F: "#fff4d0", u: "#ffccd5"
  };

  const bottle = { x: -20, y: -27, rows: [
    "..............KKKKKKKKKKKKK..............",
    ".............KKKKKKKKKKKKKKK.............",
    "............KKKBSSSSSSSSSBKKK............",
    "............KKBWSWWWWWWSWWBKK............",
    "..........KKKKBSSCCCCCCSSSBKKKK..........",
    ".........KKKKKBBSSSSSSSSSBBKKKKK.........",
    "........KKKEEEEBBBBBBBBBBBEEEEKKK........",
    ".......KKKEPPPPPPPPPPPPPPPPPPPEKKK.......",
    ".......KKMRRRRRRRRRRRRRRRRRRRREMKK.......",
    ".......KKMERRRRRRRRRRRRRRRRRREEMKK.......",
    ".......KKKMEEEEEEEEEEEEEEEEEEEMKKK.......",
    "........KKKMMMMMMMMMMMMMMMMMMMKKK........",
    ".........KKMERRRRRRRRRRRRREEMMKK.........",
    "........KKKMERRRRRRRRRRRRREEMMKKK........",
    ".......KKKRRRRRRRRRRRRRRRRRRREKKKK.......",
    "......KKKFFPPPPPPPPPPPPPPRRRRREMKKK......",
    ".....KKKFFFPPPPPPPPPPPPPPPRRRRREMKKK.....",
    "....KKKFFFPRRRRRRRRRRRRRRRRRRRRREMKKK....",
    "...KKKFFFPRRRRRRRRRRRRRRRRRRRRRRREMKKK...",
    "..KKKRFFPRRRRRRRRRRRERRRRRRRRRRRRREMKKK..",
    ".KKKRRPPRRRRRRRRRRPRRERRRRRRRRRRRRREMKKK.",
    "KKKRRPPRRRRRRRRERRuRRERRRERRRRRRRRRREMKKK",
    "KKERRPPRRRRRRPRRERuRRERPRRERRRRRRRRREEMKK",
    "KKERRPPRRRERRuRRERuRRERuRRERRRERRRRREEMKK",
    "KKERRPPRPRRERuRRERPRRERuRRERPRRERRRREEMKK",
    "KKERRPPRuRRERuRRERPRRERuRRERuRRERRRREEMKK",
    "KKERRPPRuRRERPRRERPRRERPRRERuRRERRRREEMKK",
    "KKERRPPRuRRERPRRERPRRERPRRERuRRERRRREEMKK",
    "KKERRPPRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRPRRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRPRRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRRRRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRRRRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRRRRPRRERPRRERPRRERPRRERPRRERRRREEMKK",
    "KKERRRRRRRRERPRRERPRRERPRRERRRRERRRREEMKK",
    "KKERRRRRRRRERPRRERPRRERPRRERRRRERRRREEMKK",
    "KKERRRRRRRRERRRRERPRRERRRRERRRRERRRREEMKK",
    "KKERRRRREREERRRRERPRRERRRREREREERRRREEMKK",
    "KKERRRRRREERRRRRERRRRERRRRERREERRRRREEMKK",
    "KKERRRRRRRRRREREERRRREREREERRRRRRRRREEMKK",
    "KKEERRRRRRRRRREERRRRRERREERRRRRRRRREEEMKK",
    "KKMEERRRRRRRRRRRRREREERRRRRRRRRRRREEEMMKK",
    "KKMMEERRRRRRRRRRRRREERRRRRRRRRRRREEEMMMKK",
    "KKMMMEERRRRRRRRRRRRRRRRRRRRRRRRREEMMMMMKK",
    "KKKMMMEERRRRRRRRRRRRRRRRRRRRRRREEMMMMMKKK",
    ".KKKMMMEERRRRRRRRRRRRRRRRRRRRREEMMMMMKKK.",
    "..KKKMMMEERRRRRRRRRRRRRRRRRRREEMMMMMKKK..",
    "...KKKMMMEEEEEEEEEEEEEEEEEEEEEEMMMMKKK...",
    "....KKKMMMEEEEEEEEEEEEEEEEEEEEMMMMKKK....",
    ".....KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const swell = pulse(t, 0, 17, 21, 46);
    bottle.rows.forEach((row, j) => {
      const y = j + bottle.y;
      const weight = Math.max(0, Math.min(1, (y + 8) / 20));
      const wobble = Math.sin(t * Math.PI / 21) * weight * pulse(t, 16, 24, 43, 58);
      const spread = Math.round(2 * weight * swell);
      for (let x = bottle.x - spread; x <= -bottle.x + spread; x++) {
        const inset = Math.max(0, Math.min(spread, Math.abs(x) - 14));
        dot(x + Math.round(wobble), y, row[x - bottle.x - Math.sign(x) * inset]);
      }
    });
    return canvas;
  };
})();
return hotwaterbottle_16bit;
},
function(){
const pocketwatch_16bit = (() => {
  // 懐中時計　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", W: "#fffefb",
    R: "#f33743", H: "#883b20", J: "#ad531d", O: "#d97a12",
    G: "#ffc523", Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0",
    a: "#1b2b61"
  };

  const watch = { x: -22, y: -28, rows: [
    "...................KKKKKKK...................",
    ".................KKKKKKKKKKK.................",
    "...............KKKKKGGGGGKKKKK...............",
    "..............KKKKGFFGGGGGGKKKK..............",
    "..............KKGFFFFGGGGGGGGKK..............",
    ".............KKKFFFFGHHHGGGGGKKK.............",
    ".............KKGFFGHHHHHHHGGGGKK.............",
    "............KKKGGGHHHKKKHHHGGGKKK............",
    "............KKGGGHHKKKKKKKHHGGGKK............",
    "............KKGGGHKKKKKKKKKHGGGKK............",
    "............KKGGGHKKKKKKKKKHGGGKK............",
    "............KKHGGGKOOOOOOOKGGGHKK............",
    "............KKKGGGOGGGGGYYOGGGKKK............",
    "..........KKKKKGGGYYYYYYYGGGGHKKK............",
    "........KKKKKGGYYYYYYYYYYYYYGGKKKKK..........",
    ".......KKKKGGYYYYYGGHHHHHYYYYYGGKKKK.........",
    "......KKKGGWWYYGHHHHHHHHHHHHHYYYGGKKK........",
    ".....KKKGGWWWGHHHHHHJJJJJHHHHHHYYGGKKK.......",
    "....KKKGGWWWHHHHJJJJIIIIIJJJJHHHHYGGKKK......",
    "....KKGGWWWHHHJJJIIIIIIIIIIIJJJHHHYGGKKK.....",
    "...KKKGWWWHHHJJIIIWWWWDDFIIIIIJJHHHYGOKKK....",
    "..KKKGWWWHHHJIIWWWWWWWDDWWFFFIIIJHHHYGOKKK...",
    "..KKGWWWHHHJIWWBWWWWWWDDWWWWFBFIIJHHHGGOKK...",
    "..KKGWWGHHJIWWWWBWWWWWDDWWWWBFFFIIJHHYGOKKK..",
    ".KKKGYYHHJIWWWWWWWWWWWWWWWWWWaaaFIIJHHGOOKK..",
    ".KKGYYGHJJWWWWWWWWWWWWWWWWWWaaaaFFIJJHYGOKKK.",
    ".KKGYYHHJIWWWWWWWWWWWWWWWWWaaaaaFBFIJHHGOOKK.",
    "KKKGYYHJIWWBBWWWWWWWWWWWWWaaaaaWBFFFIJHGOOKK.",
    "KKGYYGHJIWWWWWaaaWWWWWWWWaaaaaWWFFFFIJHYGOKK.",
    "KKGYYGHJFWWWWWaaaaaWWWWWaaaaaWWWFFFFFJHYGOKKK",
    "KKGYYHHJWWWWWWaaaaaaaWWaaaaaWWWWWFFFFJHHGOOKK",
    "KKGYYHJIWWWWWWWaaaaaaaaaaaaWWWWWWFFFFIJHGOOKK",
    "KKGYYHJFWWWWWWWWWaaaaaaaaaWWWWWWWFFFFFJHGOOKK",
    "KKGYYHJFWDDDDWWWWWWaaaaaaWWWWWWWWDDDDFJHGOOKK",
    "KKGYYHJFWDDDDWWWWWWWWaaaWWWWWWWWWDDDDFJHGOOKK",
    "KKHGYYJFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFJGOOHKK",
    "KKHGYYHFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFHGOOHKK",
    "KKKGYYHJFWWWWWWWWWWWWWWWWWWWWWWWFFFFFJHGOOKKK",
    ".KKOGYHJFFWWWWWWWWWWWWWWWWWWWWWFFFFFFJHOOOKK.",
    ".KKHGYYJFFWWBWWWWWWWWWWWWWWWWWWFBFFFFJGOOHKK.",
    ".KKKGGYHJFFBWWWWWWWWWWWWWWWWWWFFFBFFJHGOOKKK.",
    "..KKHGYYJFFFWWWWWWWWWWWWWWWWWFFFFFFFJGOOHKK..",
    "..KKHOGYHJFFFWWWWWWWWWWWWWWWFFFFFFFJHOOOHKK..",
    "..KKKHGGYHJFFFFWBWWWWWWWWWFFBFFFFFJHGOOHKKK..",
    "...KKKHGGYHJFFFFBFWWWWDDFFFFFBFFFJHGOOHKKK...",
    "....KKHHGGYHJFFFFFFFFFDDFFFFFFFFJHGOOHHKK....",
    "....KKKHHGGYHJFFFFFFFFDDFFFFFFFJHGOOHHKKK....",
    ".....KKKHHOGGYJJFFFFFFDDFFFFFJJGYYYHHKKK.....",
    "......KKKHHOOGGYJJJJFFFFFJJJJGOOOOHHKKK......",
    ".......KKKHHHOOGGGYYJJJJJGGGOOOOHHHKKK.......",
    "........KKKKHHHOOOOGGGGGOOOOOOHHHKKKK........",
    ".........KKKKHHHHHHOOOOOOOHHHHHHKKKK.........",
    "...........KKKKKHHHHHHHHHHHHHKKKKK...........",
    "............KKKKKKKKHHHHHKKKKKKKK............",
    "...............KKKKKKKKKKKKKKK...............",
    "...................KKKKKKK..................."
  ] };

  const pin = { x: -3, y: 2, rows: [
    "..KKK..",
    ".KOOOK.",
    "KYFFGK.",
    "KHGGGHK",
    ".KGGGK.",
    "..KHK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    paint(watch);
    const angle = Math.floor(t / 2) * Math.PI / 21 - Math.PI / 2;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    stroke(-Math.round(dx * 4), 5 - Math.round(dy * 4), Math.round(dx * 12), 5 + Math.round(dy * 12), 1, "R");
    paint(pin);
    if (t > 16 && t < 27) shine(-14, -9, Math.min(3, 27 - t, t - 16));
    return canvas;
  };
})();
return pocketwatch_16bit;
},
function(){
const sleepingbag_16bit = (() => {
  // 寝袋　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", W: "#ffffff", H: "#773520", O: "#e67926",
    G: "#ffbf24", Y: "#fff18b", I: "#ffe1a0", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const bag = { x: -17, y: -27, rows: [
    "............KKKKKKKKKKK............",
    ".........KKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKccccccbBBKKKK.........",
    "......KKKKnncdddddccbBBKKKK........",
    ".....KKKKnnndddddddccbBBKKKK.......",
    "....KKKKnnndddaaaaaaacbBBKKKK......",
    "...KKKKnnndddaaDDDDDDacbBBKKKK.....",
    "...KKKnnndddaaDDDDDDDDacbBBKKKK....",
    "...KKKnndddaaDDDBBBBDDDacbBBKKKK...",
    "..KKKKcdddaaDBBBBBBBBBDDacbBBKKKK..",
    ".KKKKccddaaDBBBBBBSSSBBBDacbBBKKKK.",
    "KKKKbccdaaDDBBSSSSSSSSBBDDabbBBKKKK",
    "KKKDbccaaDDBBBSSSSSSSSSBBDDabBBDKKK",
    "KKKDbcaaDDDBBSSSSSSSSSSBBDDDaBBDKKK",
    "KKKDbcaaDDBBBSSSSSSSSSSSBBDDaBBDKKK",
    "KKKDbcaaDDBBSSSSSSSSSSSSBBDDaBBDKKK",
    "KKKDbcaaDBBBSSSSSSSBBSSSSBDDaBBDKKK",
    "KKKDbcaaaBBSSSSSSBBBBBBSSBBaaBBDKKK",
    "KKKDbcaaaaaaaaaaaaaaaaaaaaaaaBBDKKK",
    "KKKDbacdddddddddddddddcccbbaaBBDKKK",
    "KKKDacdWWWnnnddddddddddcccbHOHbbKKK",
    "KKKacddnnnnnndddddddddddccHYYYHbKKK",
    "KKaccdddddddddddddddddddccHGIOHaKKK",
    "KKabccdddddddddddddddddcccHOIOHaKKK",
    "KKabbccdddddddddddddddccccHHOHHaKKK",
    "KKKabbcccccccccccccccccccbbHHHabKKK",
    "KKKDabbbbbbbbbbbbbbbbbbbbbbAADbbKKK",
    "KKKDaabbbbbbbbbbbbbbbbbbbbbDDDbbKKK",
    "KKKacdaaaaaaaaaaaaaaaaaaaaaAADabKKK",
    "KKaccdddddddddddddddddddcccDDDaaKKK",
    "KKabccdddddddddddddddddccccAADaaKKK",
    "KKabbccdddddddddddddddccccbDDDaaKKK",
    "KKKabbcccccccccccccccccccbbAADabKKK",
    "KKKDabbbbbbbbbbbbbbbbbbbbbbDDDbbKKK",
    "KKKDaabbbbbbbbbbbbbbbbbbbbbAADbbKKK",
    "KKKacdaaaaaaaaaaaaaaaaaaaaaDDDabKKK",
    "KKaccdddddddddddddddddddcccAADaaKKK",
    "KKabccdddddddddddddddddccccDDDaaKKK",
    "KKabbccdddddddddddddddccccbAADaaKKK",
    "KKKabbcccccccccccccccccccbbDDDabKKK",
    "KKKDabbbbbbbbbbbbbbbbbbbbbbAADbbKKK",
    "KKKKDabbbbbbbbbbbbbbbbbbbbbDDDDKKKK",
    ".KKKKaaaaaaaaaaaaaaaaaaaaaaDDDKKKK.",
    "..KKaccdddddddddddddddccccbDaaKKK..",
    "...KabccdddddddddddddccccbbDaaKK...",
    "...KabbccdddddddddddccccbbDbaaK....",
    "....KabbcccccccccccccccbbbDaaK.....",
    ".....KabbbbbbbbbbbbbbbbbbDaaK......",
    "......KabbbbbbbbbbbbbbbbbaaK.......",
    ".......KaaaaaaaaaaaaaaaaaaK........",
    "........KKKKKDDDDDDDDDKKKK.........",
    "..........KKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKK...........",
    "............KKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    bag.rows.forEach((row, j) => {
      const y = j + bag.y;
      const lag = Math.max(0, y + 7) * .33;
      const lift = pulse(t - lag, 0, 10, 19, 36);
      const fill = Math.max(0, Math.min(1, (y + 11) * .15));
      const width = row.length + 2 * Math.round(2 * lift * fill);
      const dx = Math.round((row.length - width) / 2);
      for (let i = 0; i < width; i++) {
        const k = Math.round(i * (row.length - 1) / (width - 1));
        dot(bag.x + dx + i, y, row[k]);
      }
    });
    return canvas;
  };
})();
return sleepingbag_16bit;
},
function(){
const watercanister_16bit = (() => {
  // ポリタンク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d"
  };

  const tank = { x: -23, y: -26, rows: [
    ".....................KKKKKKKKKKKKKKK...........",
    "....................KKKKKKKKKKKKKKKKK..........",
    "...................KKKWWWWWWWWWWWWBKKK.........",
    "..................KKKCWWWWWWWWWWWWCBKKK........",
    ".................KKKCCCCCCCCCCCCCCCCBKKK.......",
    "................KKKCCCCCCCCCCCCCCCCCCBKKK......",
    "...............KKKCCCSSSSSSSSSSSSSCCCCBKKK.....",
    "...............KKCCCSSKKKKKKKKKKKSSCCCCBKK.....",
    "....KKKKKKKKKKKKKCCSSKKKKKKKKKKKKKSSCCCBKK.....",
    "...KKKKKKKKKKKKKKCCSSKK.........KKSSCCCBKK.....",
    "...KKSSSSSSSSSSSSSCSSKK.........KKSSCCCBKK.....",
    "...KKSSSWWWWWWWSSSCSSKK.........KKSSCCCBKK.....",
    "...KKSSSWWWWWWWSSSBBBKKKKKKKKKKKKKSSCCCBKK.....",
    "...KKSSSWWWWWWWSSSBBBKKKKKKKKKKKKKSSCCCBKK.....",
    "...KKKACWWWWWWWWWWBBBWWWWWWWWWWWCASSSAAAKKK....",
    "..KKKACWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAKKK...",
    ".KKKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAKKK..",
    "KKKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAASKKK.",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAASKKK",
    "KKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAASBKK",
    "KKAWWWWWWCCCCCCCCCCCCCCCCCCCCCCWWWWWWACCAAASBKK",
    "KKAWWWWCCWWCAAAAAAAAAAAAAAAAWWCCCWWWWACCAASSBKK",
    "KKAWWWWCCWWWCAAAAAAAAAAAAAAWWWCCCWWWWACCAASSBKK",
    "KKAWWWCCCCWWWWCAAAAAAAAAAWWWWCCCCCWWWACCAASSBKK",
    "KKAWWWCCCCCWWWWCAAAAAAAAWWWWCCCCCCWWWACCAASSBKK",
    "KKAWWWCCCCCCCWWWCAAAAAAWWWCCCCCCCCWWWACCAASSBKK",
    "KKAWWWCSCCCCCCWWWCAAACWWWCCCCCCCSCWWWACCAASSBKK",
    "KKAWWWCASCCCCCCWWWWCWWWWCCCCCCCSACWWWACCAASSBKK",
    "KKAWWWCAASSCCCCCWWWWWWWCCCCCCSSAACWWWACCAASSBKK",
    "KKAWWWCAAAASCCCCCCWWWCCCCCCCSAAAACWWWACCAASSBKK",
    "KKAWWWCAAAAASCCCWWWWWWCCCCCSAAAAACWWWACCAASSBKK",
    "KKAWWWCAAAAAASCWWWWCWWWCCSSAAAAAACWWWACCAASSBKK",
    "KKAWWWCAAAAAACWWWCCCCWWWWCAAAAAAACWWWACCAASSBKK",
    "KKAWWWCAAAAACWWWCCCCCCWWWWCAAAAAACWWWACCAASSBKK",
    "KKAWWWCAAAAWWWWCCCCCCCCCWWWCAAAAACWWWACCAASSBKK",
    "KKAWWWCAACWWWWCCCCCCCCCCCWWWCCAAACWWWACCAASSBKK",
    "KKAWWWCACWWWCCCCCCCSSCCCCCWWWWCAACWWWACCAASSBKK",
    "KKAWWWCCCWWCCCCCCSSAASCCCCCWWWWCACWWWACCAASSBKK",
    "KKACWWCCCCCCCCCCSAAAAASCCCCCCWWWACWWCACCAASSBKK",
    "KKACCWCCCCCCCCCSAAAAAAASCCCCCCWWCCWCCACCAASSBKK",
    "KKACCCWCCCCCCSSAAAAAAAAASSCCCCCCCWCCCAAAAASSBKK",
    "KKACCCCCCCCCSAAAAAAAAAAAAASCCCCCWCCCCAAAAASSBKK",
    "KKAACCCSSSSSCCCCCCCCCCCCCCCSSSSSCCCCAAAAAASSBKK",
    "KKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAASSBKK",
    "KKBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASBBKK",
    "KKBBAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAASSAAAABBBKK",
    "KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSAASBBBKKK",
    ".KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const stopper = { x: -21, y: -22, rows: [
    "...KKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKK..",
    ".KKKEPPPPPPPEEEKKK.",
    "KKKEPPPPPPPPPPPEKKK",
    "KKMRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRREMKK",
    "KKMERRRRRRRRRREEMKK",
    "KKKMEEEEEEEEEEEMKKK",
    ".KKMMMMMMMMMMMMMKK.",
    ".KKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 48;
    const twist = pulse(t, 2, 14, 18, 32);
    const up = -Math.round(3 * twist);
    paint(tank);
    for (let y = -16 + up; y < -12; y++) span(-17, y, 11, y % 2 ? "S" : "C");
    paint(stopper, 0, up);
    for (let i = 0; i < 3; i++) {
      const x = -18 + i * 4 + Math.round(7 * twist) % 4;
      stroke(x, -18 + up, x, -16 + up, 1, "E");
      dot(x + 1, -18 + up, "P");
    }
    return canvas;
  };
})();
return watercanister_16bit;
}
]);
