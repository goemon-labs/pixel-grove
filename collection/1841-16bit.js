window.pixelBatch("1841-16bit",[
function(){
const chainsaw_16bit = (() => {
  // チェーンソー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211925", D: "#343144", B: "#514f64", S: "#828ea9",
    A: "#adc0da", C: "#dde8f4", W: "#fffcf5", M: "#7e1933",
    R: "#f53a49", H: "#783725", J: "#a84e29", O: "#ec5a17",
    T: "#ff9332", I: "#ffdc98"
  };

  const bar = { x: -4, y: -3, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKK.......",
    "......KDDDDDDDDDDDDDDDDDDDDDDK......",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSDK.....",
    "....KSSSCCCCCCCCCCCCCCCCCCCCCSDK....",
    "...KSWWWWWWWWWWWWWWWWWWWWWWBBBSDK...",
    "..KSSSCCCCCCCCCCCCCCCCCCCCBBSBBSDK..",
    ".KSSSCCAAAAAAAAAAAAAAAAAABBWWSBBSDK.",
    "KSSSCCAAAAAAAAAAAAAAAAAAABSWWSSBCSDK",
    "KSSSSBBBBBBBBBBBBBBBBBBBBBBSSSBBASDK",
    ".KSSSSSSSSSSSSSSSSSSSSSSAABBSBBAADK.",
    "..KSSSAAAAAAAAAAAAAAAAAAAAABBBAADK..",
    "...KSSSAAAAAAAAAAAAAAAAAAAAAAAADK...",
    "....KSSSSSSSSSSSSSSSSSSSSSSSSSDK....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSDK.....",
    "......KDDDDDDDDDDDDDDDDDDDDDDK......",
    ".......KKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const powerhead = { x: -33, y: -22, rows: [
    ".................KKKKKKKKKKKK............",
    "................KKKKKKKKKKKKKK...........",
    "...............KKKDDDDDDDDDDKKK..........",
    "..............KKKDSSSSSSSDDDDKKK.KKKK....",
    ".............KKKDDDDDDDDDDDDDDKKKKKKKKKK.",
    ".............KKDBBDDDDDDDDDDDDDKKKDDKKKKK",
    ".............KKDBBDD.....DDDDDDKDDDDDDDKK",
    ".............KKDBBD.......DDDDDDDDDBBDDKK",
    ".............KKDBBD.......DDDDDDDBBBBDKKK",
    ".............KKDBBDD.....KDDDDDDDBBBDDKK.",
    "............KKKDBBDDKKKKKKDDDDDDDDDDDKKK.",
    "............KKDDBBDDKKKKKKDDDDDDDDDDDKK..",
    "............KKDDBBDOOOOOOOODDDDDDDDDDKK..",
    "............KKDDBBDIIIIIIIIDDDDDDDDDDKK..",
    "...KKKKK...KKKDDBBDIIIIIIIIDDDDDDDDDKKK..",
    "..KKKKKKKKKKKODDDDDTTTTTTTTTTTDDDDDDKKK..",
    "..KKDDDKKKKKMODDDDDTTTTTTTTTTTDDDDDDMKK..",
    ".KKKDDDDDDDDMOTTTTTTTTTTTTTTTDDDDDDDMKK..",
    ".KKDDDDDDDDDMOOOHHHHHHHHOOOOOHHHHHHHMKK..",
    "KKKDBBBBBBBBMOOHHOOOOOJHHOOOHOOOOOOOHKKK.",
    "KKDDBBBBBBBBMOHHOOOOOOOJHHOHOOTTTTTOOHKKK",
    "KKDDDDDDDDDDMOHOOKKKKKKOJHHOOTTSSSTTOOHKK",
    "KKDDDBB...DDMOHOOOOOOOOOJHHOTTACCSSTTORKK",
    "KKDDDB.....KMOHOOOOOOOOOJHHOTDACCSSDTORKK",
    "KKDDDB.....KMOHOOKKKKKKOJHHOTDAAASSDTORKK",
    "KKDDDB.....KMOHOOOOOOOOOJHHOTDDSSSDDTORKK",
    "KKDDDB.....KMOHOOOOOOOOOJHHOOTDDDDDTOORKK",
    "KKDDDB.....KMOHJOKKKKKKJJHHOOOTDDDTOOORKK",
    "KKDDDBB...KKMOHHJOOOOOJJHHHHOOOOOOOOORHKK",
    "KKDDDBBDKKKKMJHHHJJJJJJHHHHHHOOOOOOORHHKK",
    "KKDDDDDDDDDDMJJHHHHHHHHHHOOHHHRRRRRRHHKKK",
    "KKDDDDDDDDDDDMJJHHHHHHHHOOOOHHHHHHHHHKKK.",
    "KKDDDDDDDDDDDDMJJJJJJJJJJJJJJHHHHHHHKKK..",
    "KKKKDDDDDDDDDDDMJDDDDDDDDDDDDJJJJMKKKK...",
    ".KKKKKDDDDDDDDDDMDDDDDDDDDDDDMMMMKKKK....",
    "...KKKKKDDDDDKKKKDDDDDDDDDDDDKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKKK..KKKKKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 45, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const run = pulse(t, 2, 10, 34, 44);
    const y = Math.round(run * (t % 2 ? 1 : -1) * .6);
    paint(bar, 0, y);
    const progress = Math.max(0, Math.min(1, (t - 2) / 42));
    const distance = Math.round(36 * progress * progress * (3 - 2 * progress));
    for (let j = 0; j < 24; j++) {
      const p = (4 * j + distance) % 96;
      let x, h;
      if (p < 32) { x = p - 8; h = -2; }
      else if (p < 54) {
        const a = (p - 32) * Math.PI / 22;
        x = 24 + Math.round(7 * Math.sin(a));
        h = 5 - Math.round(7 * Math.cos(a));
      } else { x = 24 - (p - 54); h = 12; }
      if (x < 2) continue;
      disk(x, h + y, 2, "K");
      span(x - 1, h + y, 2, "S");
    }
    paint(powerhead, 0, y);
    return canvas;
  };
})();
return chainsaw_16bit;
},
function(){
const scissorjack_16bit = (() => {
  // ジャッキ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1726", D: "#403047", B: "#474864", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#783725",
    J: "#ba5318", O: "#cf722e", G: "#ffb121", Y: "#fff86a",
    I: "#ffdc98"
  };

  const foot = { x: -17, y: 10, rows: [
    "..............KKKKKKK..............",
    "..........KKKKKKKKKKKKKKK..........",
    ".........KKKKKKBBBBBKKKKKK.........",
    "........KKKDDDBWWWAABDDDKKK........",
    "........KKDDDDSSSSSSBDDDDKK........",
    "...KKKKKKKDDDDSSSSSSBDDDDKKKKKKK...",
    "..KKKKKKKKDDDDBSSSSBBDDDDKKKKKKKK..",
    ".KKKDDDDDDDDDDDBBBBBDDDDDDDDDDDKKK.",
    "KKKBBSAAAADDDDDDDDDDDDDDDSSBBBBBKKK",
    "KKDBBBBBBBBDDDDDDDDDDDDDBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const head = { x: -15, y: -22, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDCCCDDDAAAAAAAAAAADDDAADDKKK",
    "KKDBBBBDDDBBBBBBBBBBBDDDBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKDDDDBWWWAABDDDDKKKKKK..",
    "...KKKKDDDDDSSSSSSBDDDDDKKKK...",
    ".....KKDDDDDBSSSSBBDDDDDKK.....",
    ".....KKDDDDDDBBBBBDDDDDDKK.....",
    ".....KKKDDDDDDDDDDDDDDDKKK.....",
    "......KKKDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKK........"
  ] };

  const joint = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYISSSGOOK.",
    "KGGYACCSSGOK.",
    "KGGDACCSSDOHK",
    "KGGDAAASSDOHK",
    "KHGDDSSSDDOHK",
    ".KGGDDDDDOHK.",
    ".KHHHDDDHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const hub = { x: -1, y: -4, rows: [
    "..KKKKKK..",
    ".KDBBBBDK.",
    "KDWWWAAADK",
    "KDSSDDDDDK",
    "KDSSDDDDDK",
    "KDBSDDDDDK",
    "KDDBBBBDDK",
    ".KDDDDDDK.",
    "..KKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 38, 1, 1);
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
    const t = frame % 72;
    const lift = pulse(t, 4, 30, 40, 66);
    const y = 3 - Math.round(5 * lift);
    const x = Math.round(Math.sqrt(23 * 23 - (16 - y) ** 2));
    for (const h of [16, 2 * y - 16]) {
      for (const side of [-1, 1]) {
        stroke(0, h, side * x, y, 9, "K");
        stroke(0, h, side * x, y, 6, "J");
        stroke(0, h - 1, side * x, y - 1, 4, "G");
        stroke(0, h - 2, side * x, y - 2, 1, "Y");
      }
    }
    stroke(-24, y, 22, y, 6, "K");
    stroke(-23, y, 22, y, 3, "S");
    for (let k = -23 + Math.round(lift * 20) % 4; k <= 21; k += 4) {
      stroke(k, y + 1, k + 1, y - 1, 1, "C");
    }
    paint(hub, 20, y);
    paint(joint, x, y);
    paint(joint, -x, y);
    paint(foot);
    paint(head, 0, 2 * y - 5);
    return canvas;
  };
})();
return scissorjack_16bit;
},
function(){
const unicycle_16bit = (() => {
  // 一輪車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#31293a", B: "#525366", S: "#8188a1",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#7e1933",
    E: "#be1833", R: "#f53a49", P: "#ff837f", O: "#cf722e",
    Y: "#fff38b"
  };

  const tire = { x: -17, y: -8, rows: [
    "..............KKKKKKK..............",
    "...........KKKKKKKKKKKKK...........",
    ".........KKKKBBBBBBBBBKKKK.........",
    ".......KKKKSSSDDDDDDDBBBKKKK.......",
    "......KKKSSDDDDDDDDDDDDDBDKKK......",
    ".....KKSSSDDDDDKKKKKDDDDDDDKKK.....",
    "....KKSSDDDDKKK.....KKKDDDDDKKK....",
    "...KKSSDDDKK...........KKDDDDKKK...",
    "...KKSDDDKK.............KKDDDDKK...",
    "..KKSSDDKK...............KKDDDDKK..",
    "..KKBDDKK.................KKDDDKK..",
    ".KKBDDDK...................KDDDDKK.",
    ".KKBDDK.....................KDDDKK.",
    ".KBBDDK.....................KDDDKK.",
    "KKBDDDK.....................KDDDDKK",
    "KKBDDK.......................KDDDKK",
    "KKBDDK.......................KDDDKK",
    "KKBDDK.......................KDDDKK",
    "KKBDDK.......................KDDDKK",
    "KKBDDK.......................KDDDKK",
    "KKBDDDK.....................KDDDDKK",
    ".KBDDDK.....................KDBDKK.",
    ".KKDDDK.....................KDBDKK.",
    ".KKDDDDK...................KDBBDKK.",
    "..KKDDDKK.................KKDBDKK..",
    "..KKDDDDKK...............KKDBBDKK..",
    "...KKDDDDKK.............KKDBBDKK...",
    "...KKKDDDDKK...........KKDBBDKKK...",
    "....KKKDDDDDKKK.....KKKDDBBDKKK....",
    ".....KKKDDDDDDDKKKKKDDDBBBDKKK.....",
    "......KKKDDDDDDDDDDDDBBBDDKKK......",
    ".......KKKKDDDDBBBBBBBDDKKKK.......",
    ".........KKKKKDDDDDDDKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const fork = { x: -15, y: -27, rows: [
    "..KK......................KK...",
    ".KMMKKKK..............KKKKMMK..",
    ".KRRMMMMKKKKKKKKKKKKKKMMMMEEMK.",
    ".KMRPPPPMMMMMMMMMMMRRRRRRRREEK.",
    "KMMMPPPPPPPPRRRRRRRRRRRRRREEEMK",
    "KMMMEEEPPPPPRRRRRRRRRRRRREEEMK.",
    "KMMMMEEEERRRRRRRRREEEEEEEEMMMK.",
    ".KMMMMMEEEEEEEEEEEEEEEMMMMMMK..",
    "..KKMMMMMMMEEEEEMMMMMMMMMMKK...",
    "....KKMMMMMMMMMMMMMMMMKKKK.....",
    "......KKKKKDDDDDDDDDKK.........",
    ".........KDBCCCBBBBBDK.........",
    ".........KDBCCCBBBBBDK.........",
    ".........KDDDDDDDDDDDK.........",
    "..........KDDDDDDDDDK..........",
    "...........KKDWAADKK...........",
    "............KDWDADK............",
    "............KDDDDDK............",
    "...........KDDDDDDDK...........",
    "...........KDDDSDDDK...........",
    "...........KDDSSSDDK...........",
    "...........KDSSSSDDK...........",
    "...........KDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "..........KDDSCSSDDK...........",
    "...........KDDCSSDDK...........",
    "...........KDDCSSDDK...........",
    "...........KDDCSSDK............",
    "...........KDDCSSDK............",
    "...........KDDCSSDK............",
    "...........KDDSSSDK............",
    "............KDSSSDK............",
    "............KDSSDDK............",
    "............KDDDKK.............",
    ".............KKK..............."
  ] };

  const pedal = { x: -5, y: -2, rows: [
    ".KKKKKKKKK.",
    "KOYYYYYYOOK",
    "KOOOOOOOOOK",
    "KOOOOOOOOOK",
    ".KKKKKKKKK."
  ] };

  const hub = { x: -4, y: 5, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KAWWSSK.",
    "KDAWWSSDK",
    "KDAAASSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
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
    const a = t * Math.PI / 24;
    const x = Math.round(10 * Math.cos(a)), y = Math.round(10 * Math.sin(a));
    stroke(0, 9, -x + 2, 9 - y, 4, "D");
    paint(pedal, -x + 2, 9 - y);
    for (let j = 0; j < 10; j++) {
      const b = a + j * Math.PI / 5;
      stroke(0, 9, Math.round(13 * Math.cos(b)), 9 + Math.round(13 * Math.sin(b)), 1, j % 2 ? "S" : "B");
    }
    paint(tire);
    tilt(fork, 0, 9, .071 * Math.sin(2 * a));
    stroke(0, 9, x - 2, 9 + y, 5, "K");
    stroke(0, 9, x - 2, 9 + y, 2, "A");
    paint(pedal, x - 2, 9 + y);
    paint(hub);
    return canvas;
  };
})();
return unicycle_16bit;
},
function(){
const lawnmower_16bit = (() => {
  // 芝刈り機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#2c2533", B: "#505364", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", E: "#be1833",
    R: "#f53a49", P: "#ff837f", V: "#164837", N: "#1c883d",
    U: "#45bf3f", L: "#baf55a", Q: "#104566", Z: "#108398"
  };

  const chassis = { x: -31, y: -25, rows: [
    ".KKKKKKKKKKKKKKKKKK..........................................",
    "KKKKKKKKKKKKKKKKKKKK.........................................",
    "KKBDDDDDBBBBBBBBDDKK.........................................",
    "KKBDDDDDDDDDDDDSDDKK.........................................",
    "KKDDDDDDDDDDDDDDSDKKK........................................",
    "KKDDBBBBDDKKKKKKSDDKKK.......................................",
    "KKKDDDBBDDDKKKKKKSDDKK.......................................",
    ".KKKDDDDDDDKK..KKKSDKKK......................................",
    "..KKKKDDDDDKKK..KKDSDKKK.....................................",
    "...KKKDDDDDDKKK.KKKSDDKK.....................................",
    "....KKKDDSSSDKKK.KKKSDKKK....................................",
    ".....KKKDDSSSDKKK.KKDSBKK....................................",
    "......KKKDDSAADKK.KKKSBKKK...................................",
    ".......KKKDDAADKKK.KKBSBKK...................................",
    "........KKDDAAADKK.KKKBBKKK..................................",
    "........KKKDDAADKKK.KKBBBKK..................................",
    ".........KKDDAAADKK.KKKBBKK..................................",
    ".........KKKDDAADKKK.KKBBKKK.................................",
    "..........KKDDAAADKKKKKBBBKK.................................",
    "..........KKKDDAADDKKKKKBBKKK................................",
    "...........KKDDAADDKKKKKBBBKK................................",
    "...........KKKDAAADDKKKKKBBKKK...............................",
    "............KKDDAADDKKKKKBBBKK...............................",
    "............KKKDAAADDKKKKKBBKK...............................",
    ".............KKDDAADDKKKKKBBKKK..............................",
    ".............KKDDAAADDKKKKBBBKK..............................",
    ".............KKKDDAADDKKKKKBBKKK.............................",
    "..............KKDDAADDDKKKKBBBKK.............................",
    "..............KKKDAAADDDKKKKBBKKKKKKKKKKKKKKKKKKKKKKK........",
    "...............KKDDAADDDKKKKBBKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...............KKKDAAADVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK......",
    "................KKDDAVVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUVKKKK....",
    "..............KKKKKVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVKKKK...",
    ".............KKKKVUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKKK..",
    ".............KKVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVKKK.",
    ".............KKNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVKK.",
    ".............KKNNNUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNVKK.",
    ".............KKNNNNNNNNNNNNNNNNNLLLLLLLLLLNNNNNNNNNNNNNNNVKKK",
    ".............KKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK",
    ".............KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK",
    "..............KKNNNNNNNNNNNNNNNZZZZZZNNNNNNNNNNNNNNNNNNNNNVKK",
    "..............KKVVVVVVVVVVVVQQQQQQQQQQQQQQQQVVVVVVVVVVVVVVVKK",
    "..............KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK",
    "..............KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const engine = { x: -6, y: -12, rows: [
    "......KKKKKKK.............",
    ".....KDRPPPRDK............",
    "....KKDRRRRRDKKKKKKK......",
    "...KDDDDDDDDDDDDDDDDK.....",
    "..KBSSSSSSSSSSSSSSBBDK....",
    ".KDBBBBBBBBBBBBBBBBBDDK...",
    ".KDBBBBBBBBBBBBBBBBBDDK...",
    ".KDBBBBBBBBBBBBBBBBBDDK...",
    "..KDDDDPPPPPRDDDDDDDDDK...",
    ".KBBDDRRRRRRRRDDDDDDDDDK..",
    "KBBAAARRRRRRRRBDSSSSSDDDK.",
    "KBBAAARRRRRRRRBDDDDDDDDDDK",
    "KBBAAARRRRRRRRBDSSSSSDDDDK",
    "KBBAAAREEEEEERBDDDDDDDDDDK",
    "KDBAAAREEEEEERBDSSSSSDDDDK",
    "KDDBBBBEEEEEEBBDDDDDDDDDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KDDDDDDDDDDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  const wheel = { x: -8, y: -8, rows: [
    "......KKKKK......",
    "....KKDDDDDKK....",
    "...KDBBBBBDDDK...",
    "..KBBBBDDDBBDDK..",
    ".KBBBDDAAADDBDKK.",
    ".KBBDDWWWAADDDDK.",
    "KBBBDWCCDWAADBDK.",
    "KBBDBAWSSDAABDDKK",
    "KBBDBADSSDDABDDKK",
    "KKBDBBADDDABBDDKK",
    ".KBBDBBADABBDDKK.",
    ".KKBDDBBBBBDDDKK.",
    ".KKKDDDBBBDDDKKK.",
    "..KKKKDDDDDKKKK..",
    "...KKKKKKKKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const vibration = Math.round(.7 * Math.cos(5 * a));
    bend(chassis, (_, v) => Math.max(0, 6 - v) * vibration * .041);
    paint(engine, 0, vibration);
    for (const x of [-10, 19]) {
      paint(wheel, x, 17);
      for (let j = 0; j < 3; j++) {
        const b = a + j * Math.PI * 2 / 3;
        disk(x + Math.round(5 * Math.cos(b)), 17 + Math.round(5 * Math.sin(b)), 1, "B");
      }
    }
    return canvas;
  };
})();
return lawnmower_16bit;
},
function(){
const benchvise_16bit = (() => {
  // 万力　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", a: "#152e60",
    b: "#184dac", c: "#2886da", d: "#59d4ff"
  };

  const vise = { x: -25, y: -24, rows: [
    ".....KKKKKKKKKKKKKK............................",
    "....KKKKKKKKKKKKKKKKK..........................",
    "...KKKDDDDDDDDDDDDKKKK.........................",
    "..KKKACCCCCCCCCCCADDKK.........................",
    "..KKDAAAAAAAAAAAAADDKK.........................",
    "..KKDAAAAAAAAABBAADDKK.........................",
    "..KKDSSSSSSSSSBBSSDDKK.........................",
    "..KKDSSSSSSSSSBBSSDDKK.........................",
    "..KKDSSSSSSSSSBBSSDDKK.........................",
    "..KKDDSSSSSSSSSSSSDDKK.........................",
    "..KKaDDDDDDDDDDDDDDDKK.........................",
    "..KKacDDDDDDDDDDDDaKKK.........................",
    "..KKacdddccccccaaaaKK..........................",
    "..KKacdddccccccbbaaKK..........................",
    "..KKacdddccccccbbaaKK..........................",
    "..KKacdddccccccbbaaKK..........................",
    "..KKacdddccccccbbaaKK..........................",
    "..KKacdddccccccbbaaKKKKKKKKKKKKKKKKK...........",
    "..KKacdddcccccbbbaaKKKKKKKKKKKKKKKKKKKKKK......",
    "..KKacdddcccccbbbaaaaaaaaaaaaaaaaaaKKKKKKK.....",
    "..KKacdddcccccbbDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "..KKacdddcccccbBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "..KKacdddcccccDAAACCCCCCCCCCCCCCCCCCCCCAADKK...",
    "..KKacdddcccccDAAAAAAAAAAAAAAAAAAAAAAAAAADKK...",
    "..KKacdddccccbDAAAAAAAAAAAAAAAAAAAAAAAAAADKK...",
    "..KKacdddccccbDAAAAAAAAAAAAAAAAAAAAAAAAAADKK...",
    "..KKacccccccbbDBBBBBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "..KKaccccccbbbDBBBBBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "..KKacccccbbbbDBBBBBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "..KKaaccccbbbbDSSSSSSSSSSSSSSSSSSSSSSSSSSDKK...",
    "..KKaabbcbbbbbDSSSSSSSSSSSSSSSSSSSSSSSSSSDKK...",
    "..KKaaabbbbbbbDBBBBBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "..KKKaaaabbbbbbDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...KKKKaaaabbbbbDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKKKaaaaabbbbbbbbbbbbbbbaaaaaaKKKKKKKK.....",
    "......KKKKaaaaabbbbbaaaaaaaaaaaaaaaaaKKKK......",
    ".......KKKaaaaaaaaaaaaaaaaaaaccccbbaaaKKK......",
    "...KKKKKKaabbaaaaaabbbbbbbbbbbbbbbbbaaaKKKKK...",
    "..KKKKKKKaabbbbbbbbbbbbbbbbbbbbbbbbbaaaKKKKKK..",
    ".KKKDDDDDDaabbbbbbbbbbbbbbbbbbbbbbbaaaDDDDDKKK.",
    "KKKDDSCCCCCaaaaaaaaaaaaaaaaaaaaaaaaaaSSSSBDDKKK",
    "KKDDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const jaw = { x: 4, y: -24, rows: [
    "...KKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKK.......",
    "KKKKDDDDDDDDDDDDKKK......",
    "KKDDACCCCCCCCCCCDKKK.....",
    "KKDDAAAAAAAAAAAASDKK.....",
    "KKDDAAAABBAAAAAASDKK.....",
    "KKDDSSSSBBSSSSSSSDKK.....",
    "KKDDSSSSBBSSSSSSSDKK.....",
    "KKDDSSSSBBSSSSSSSDKK.....",
    "KKDDSSSSSSSSSSSSDDKK.....",
    "KKDDDDDDDDDDDDDDDaKK.....",
    "KKKKDDDDDDDDDDDDbaKK.....",
    ".KKKabcdddccccbbbaKK.....",
    "..KKabcdddccccbbbaKK.....",
    "..KKKbcdddccccbbbaKK.....",
    "...KKabdddccccbbbaKK.....",
    "...KKabdddccccbbbaKK.....",
    "..KKKabdddccccbbbaKK.....",
    ".KKKaabcccccccbbbaKK.....",
    "KKKaabccccccccbbbaKK.....",
    "KKaabbcccccccbbbbaKKKK...",
    "KKabbccccccccbbbbaKKKKK..",
    "KKabbccccccccDDDDDDDDKKK.",
    "KKabccccSSScDSSSSSSSSSKKK",
    "KKabcccACCSSDSCCCCCCCSDKK",
    "KKabccDACCSSDSSSSSSSSSDKK",
    "KKabccDAAASSDSSSSSSSSSDKK",
    "KKabccDDSSSDDSAAAAAAAADKK",
    "KKabcccDDDDDDDDDDDDDDDDKK",
    "KKabccccDDDcDDDDDDDDDDKKK",
    "KKabbbcccccbbDDDDDDDDKKK.",
    "KKaabbbbccbbbbbbaKKKKKK..",
    "KKKaaabbbbbbbbaaaKKKKK...",
    ".KKKaaaaaaaaaaaaKKK......",
    "..KKKaaaaaaaaaaKKK.......",
    "...KKKKKKKKKKKKKK........",
    "....KKKKKKKKKKKK........."
  ] };

  const cap = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KAWWSSK.",
    "KDAWWSSDK",
    "KDAAASSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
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
    const t = frame % 72;
    const close = pulse(t, 4, 29, 38, 64);
    const x = 23 - Math.round(9 * close);
    paint(vise);
    paint(jaw, x - 23);
    const a = .3 + close * Math.PI * 1.25;
    const dx = Math.round(5 * Math.sin(a)), dy = Math.round(13 * Math.cos(a));
    stroke(x - dx, 2 - dy, x + dx, 2 + dy, 5, "K");
    stroke(x - dx, 2 - dy, x + dx, 2 + dy, 3, "S");
    stroke(x - dx - 1, 2 - dy, x + dx - 1, 2 + dy, 1, "W");
    paint(cap, x + dx, 2 + dy);
    paint(cap, x - dx, 2 - dy);
    return canvas;
  };
})();
return benchvise_16bit;
},
function(){
const hotel_16bit = (() => {
  // ホテル　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281923", D: "#403047", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", M: "#851834", E: "#cd1d39",
    R: "#f83d43", P: "#ff837f", H: "#754336", J: "#a84e29",
    O: "#cf722e", T: "#ef9945", G: "#ffbd32", Y: "#fff38b",
    I: "#eebd7d", F: "#ffe4b0", a: "#192d61", b: "#2262a8",
    d: "#57c6f4", n: "#bffbff", t: "#ffd893", w: "#bb8160"
  };

  const hotel = { x: -27, y: -27, rows: [
    "........................KKKKK..........................",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "...............KKKKKKKKKKGGGKKKKKKKKKKKK...............",
    "..............KKKHHHHHHHYYYGGHHHHHHHHHKKK..............",
    "..............KKHMEEEEEHYYYGGHEEEEEEEMHKK..............",
    "..KKKKKKKKKKKKKKHMEEEEEHYYYGGHEEEEEEEMHKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKHMMMMMMHHGGGHHMMMMMMMMHKKKKKKKKKKKKKKK.",
    ".KKERRRRRRRRRRRRHMMMMMMMHHHHHMMMMMMMMMHRRRRRRRRRREEEKK.",
    ".KKEEEEEEEEEEEEEHHGGGGGGGHHHGGGGGGGGGHHEEEEEEEEEEEEEKK.",
    ".KKEEEEEEEEEEEEEEHHHHHHHHHHHHHHHHHHHHHEEEEEEEEEEEEEEKK.",
    ".KKMMMMMMMMMMMMMMJtTTTTTTTTTTTTTTTTTtJMMMMMMMMMMMMMMKK.",
    ".KKMMMMMMMMMMMMMMJtTTTTTTTTTTTTTTTTTtJMMMMMMMMMMMMMMKK.",
    ".KKKHIIIIIIIIIIIIJtFFFFFFFFFFFFFFFFttJIIIIIIIIIIIIHKKK.",
    "..KKHwFHHHHHHHFIIJtHHHHHHHHFHHHHHHHHtJIIFHHHHHHHwwHKK..",
    "..KKHwFHaaaaaHFIIJtHaaaaaaHFHaaaaaaHtJIIFHaaaaaHwwHKK..",
    "..KKHwFHddndbHFIIJtHddnddbHFHddnddbHtJIIFHddndbHwwHKK..",
    "..KKHwFHdnddbHFIIJtHdndddbHFHdndddbHtJIIFHdnddbHwwHKK..",
    "..KKHwFHndddbHFIIJtHnddddbHFHnddddbHtJIIFHndddbHwwHKK..",
    "..KKHwFHbbbbbHFIIJtHbbbbbbHFHbbbbbbHtJIIFHbbbbbHwwHKK..",
    "..KKHwFHbbbbbHFIIJtHbbbbbbHFHbbbbbbHtJIIFHbbbbbHwwHKK..",
    "..KKHwFHaaaaaHFIIJtHaaaaaaHFHaaaaaaHtJIIFHaaaaaHwwHKK..",
    "..KKHHHwwwwwwwHHHJtwwwwwwwwFwwwwwwwwtJHHHwwwwwwwHHHKK..",
    "..KKHHHHHHHHHHHHHJtFFFFFFFFFFFFFFFFttJHHHHHHHHHHHHHKK..",
    "..KKHFFHHHHHHHFFFJtHHHHHHHHFHHHHHHHHtJFFFHHHHHHHFFHKK..",
    "..KKHwFHaaaaaHFIIJtHaaaaaaHFHaaaaaaHtJIIFHaaaaaHwwHKK..",
    "..KKHwFHddndbHFIIJtHddnddbHFHddnddbHtJIIFHddndbHwwHKK..",
    "..KKHwFHdnddbHFIIJtHdndddbHFHdndddbHtJIIFHdnddbHwwHKK..",
    "..KKHwFHndddbHFIIJtHnddddbHFHnddddbHtJIIFHndddbHwwHKK..",
    "..KKHwFHbbbbbHFIIJtHbbbbbbHFHbbbbbbHtJIIFHbbbbbHwwHKK..",
    "..KKHwFHbbbbbHFIIJtHbbbbbbHFHbbbbbbHtJIIFHbbbbbHwwHKK..",
    "..KKHwFHaaaaaHFIIJtHaaaaaaHFHaaaaaaHtJIIFHaaaaaHwwHKK..",
    "..KKHwFwwwwwwwFIIMMMMMMMMMMMMMMMMMMMMMIIFwwwwwwwwwHKK..",
    "..KKHwFFIIIIIFFIMERRRRRRRRRRRRRRRRREEEMIFFIIIIFFwwHKK..",
    "..KKHHHHHHHHHHHMERPPRRRRRRRRRRRRRRRREEEMHHHHHHHHHHHKK..",
    "..KKHHHHHHHHHHMERPPPRRRRRRRRRRRRRRRREEEEMHHHHHHHHHHKK..",
    "..KKHwFHHHHHHMERPPPRRRRRRRRRRRRRRRRRREEEEMHHHHHHwwHKK..",
    "..KKHwFHaaaaMEEEPPEEEEEEEEEEEEEEEEEEEEEEEEMaaaaHwwHKK..",
    "..KKHwFHddndMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMdndbHwwHKK..",
    "..KKHwFHdnddMHHMMMMMMMMMMMMMMMMMMMMMMMMMHHMnddbHwwHKK..",
    "..KKHwFHndddbIHIIDDGbdddddddddddddbGDDIIIHndddbHwwHKK..",
    "..KKHwFHbbbbbIHIIDDGbdddddddddddddbGDDIIIHbbbbbHwwHKK..",
    "..KKHwFHbbbbbIHIIDDGbdddddddddddddbGDDIIIHbbbbbHwwHKK..",
    "..KKHwFHaaaaaIHwwDDGbdddddddddddddbGDDwwIHaaaaaHwwHKK..",
    "..KKHHHwwwwwwIHHHDDGbbbbbbbbbbbbbbbGDDHHIHwwwwwwHHHKK..",
    "..KKHHHHHHHHHIHHHDDGbbbbbbbbbbbbbbbGDDHHIHHHHHHHHHHKK..",
    "..KKHwwwwwwwwIHwwDDGbbbbbbbbbbbbbbbGDDwwIHwwwwwwwwHKK..",
    "..KKHwwwwwwwwHHwwDDGaaaaaaaaaaaaaaaGDDwwHHwwwwwwwwHKK..",
    ".KKKKHHHHHHHHHHHHJDGDDDDDDDDDDDDDDDGDJHHHHHHHHHHHHKKKK.",
    "KKKSSSSCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCSSSSSSKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK",
    "KKDDDDDDDDDDDDDDAAAAAAAAAAAAAAAAAAAAAAADDDDDDDDDDDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const lit = { x: 0, y: 0, rows: [
    "OOOOO",
    "FFYYG",
    "FFYYG",
    "YYYYG",
    "JJJJJ",
    "GGGGG",
    "OOOOO"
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
    const t = frame % 96;
    paint(hotel);
    const a = t * Math.PI / 24;
    for (let i = 0; i < 4; i++) {
      const x = Math.round(6 * Math.sin(a + i * Math.PI / 2));
      stroke(x, 12, x, 19, 1, i % 2 ? "a" : "C");
    }
    const rooms = [[-19, -13], [15, -3], [-7, -3], [-19, 9], [2, -13], [15, -13]];
    rooms.forEach(([x, y], j) => {
      const phase = (t + 96 - j * 10) % 96;
      if (phase > 6 && phase < 43) paint(lit, x, y);
    });
    return canvas;
  };
})();
return hotel_16bit;
},
function(){
const postoffice_16bit = (() => {
  // 郵便局　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#403047", B: "#565576", S: "#8094ac",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#8c162c",
    E: "#d11d30", R: "#ff3932", P: "#ff8e76", H: "#783725",
    G: "#ffbd32", Q: "#104566", a: "#192d61", b: "#2453aa",
    c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };

  const office = { x: -28, y: -17, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "KKKRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREKKK",
    "KKMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMEEWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWEEMKK",
    "KKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKMSWWWWWWWWWWWWWWWWWWWWWWDDDDDDDDDDDDDDDDDDDCCASSMKK..",
    "..KKMSWWWWMMMMMMMMMMMMMMMWWWDaaaaaaaaaaaaaaaaaaCCASSMKK..",
    "..KKMSWWWWMRRRRRRRRRRRRRMWWWDaaccccccccccccccaaCCASSMKK..",
    "..KKMSWWWWMRPPPPPPPPPPPRMWWWDaaccccccccccccccaaCCASSMKK..",
    "..KKMSWWWWMRPPPPPPPPPPPRMWWWDCCCCCCCCCCCCCCCCCCCCASSMKK..",
    "..KKMSWWWWMRRRRRRRRRRRRRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRMMMMMMMMMMMRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRMKKKKKKKKKMRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRMKKKKKKKKKMRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRMMMMMMMMMMMRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRMMMMMMMMMMMRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRRRRRRRRRRRRRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSWWWWMRRRRGGGGGRRRRMWWWDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSCCCCMRRRRGGGGGRRRRMCCCDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSCCCCMRRHHHHHHHHHRRMCCCDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSCCCCMRRRRRRRRRRRRRMCCCDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSCCCCMRRRRRRRRRRRRRMCCCDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMSCCCCMMMMMMMMMMMMMMMCCCDaQQQQQQQQQQQQQQQQaCCASSMKK..",
    "..KKMRRRRRRRRRRRRRRRRRRRRRRRDaQQQQQQQQQQQQQQQQaCCRRSMKK..",
    "..KKMRRRRRRRRRRRRRRRRRRRRRRRDaQQQQQQQQQQQQQQQQaCCRRSMKK..",
    "..KKMRRRRRRRRRRRRRRRRRRRRRRRDaBBBBBBBBBBBBBBBBaCCRRSMKK..",
    "..KKMEEEEEEEEEEEEEEEEEEEEEEEDaBBBBBBBBBBBBBBBBaDEEEEMKK..",
    "..KKMEEEEEEEEEEEEEEEEEEEEEEEDaBBBBBBBBBBBBBBBBaDEEEEMKK..",
    "..KKMMMMMMMMMMMMMMMMMMMMMMMMDaaaaaaaaaaaaaaaaaaDMMMMMKK..",
    ".KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKKK.",
    ".KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK.",
    ".KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const door = { x: 2, y: 1, rows: [
    "BdddddnDDddddddB",
    "BddddnnDDddddddB",
    "BdddnnnDDddddddB",
    "BddnnndDDddddnnB",
    "BdnnnddDDdddnnnB",
    "BnnndddDDddnnndB",
    "BnnddddDDdnnnddB",
    "BdddddWDDWnndddB",
    "BdddddWDDWnddddB",
    "BdddddWDDWdddddB",
    "BdddddWDDWdddddB",
    "BbbbbbbDDbbbbbbB",
    "BbbbbbbDDbbbbbbB",
    "BccccccDDccccccB",
    "BccccccDDccccccB",
    "BccccccDDccccccB",
    "BAAAAAADDAAAAAAB",
    "BAAAAAAAAAAAAAAB"
  ] };

  const letter = { x: -13, y: -21, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKMMMMMMMMMMMMMMMMMMMMMKKK",
    "KKMAAAAAAAAAAAAAAAAAAAAAMKK",
    "KKMWMMMMMMMMMMMMMMMMMMMWMKK",
    "KKMWWMMMMMMMMMMMMMMMMMWWMKK",
    "KKMWWWWMMMMMAMAMMMMMWWWWMKK",
    "KKMWWWWWMMMAMMMAMMMWWWWWMKK",
    "KKMWWWWWWAAMMMMMAAWWWWWWMKK",
    "KKMWWWWWAWWMMMMMWWAWWWWWMKK",
    "KKMWWWWAWWWWWMWWWWWAWWWWMKK",
    "KKMWWAAWWWWWWWWWWWWWAAWWMKK",
    "KKMWAWWWWWWWWWWWWWWWWWAWMKK",
    "KKMAWWWWWWWWWWWWWWWWWWWAMKK",
    "KKMAAAAAAAAAAAAAAAAAAAAAMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const flap = { x: -10, y: -18, rows: [
    "MCCCCCCCCCCCCCCCCCCCM",
    "MMMMWWWWWWWWWWWWWWMMM",
    ".MMMMWWWWWWWWWWWMMMM.",
    "...MMMCWWWWWWWCMMMM..",
    "....MMMMCWWWCCMMM....",
    ".....MMMMCCCMMMM.....",
    ".......MMMMMMMM......",
    "........MMMMM........",
    "..........MM........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(office);
    const open = Math.round(6 * pulse(t, 15, 32, 41, 58));
    door.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = i + (i < 8 ? -open : open);
        if (u >= 0 && u < row.length) dot(door.x + u, door.y + j, row[i]);
      }
    });
    paint(letter);
    const lift = pulse(t, 4, 18, 32, 46);
    flap.rows.forEach((row, j) => {
      const y = flap.y + Math.round(j * (1 - 1.85 * lift));
      for (let i = 0; i < row.length; i++) dot(flap.x + i, y, row[i]);
    });
    return canvas;
  };
})();
return postoffice_16bit;
},
function(){
const pharmacy_16bit = (() => {
  // 薬局　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#565576", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", V: "#06453e", N: "#007e55",
    U: "#15c270", L: "#71f5a3", Q: "#123553", Z: "#107f91",
    X: "#33c6cd", z: "#9effeb", a: "#192d61", b: "#2453aa",
    c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };

  const shopFront = { x: -27, y: -26, rows: [
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "...............KKKBBBBBBBBBBBBBBBBBBBKKK...............",
    "..............KKKBWWWWWWWWWWWWWWWWWWWBKKK..............",
    ".............KKKBWWWWWWWVVVVVVVWWWWWWWBKKK.............",
    ".............KKBWWWWWWWWVNNNNNVWWWWWWWWBKK.............",
    ".............KKBWWWWWWWWVNNNNNVWWWWWWWWBKK.............",
    ".............KKBWWWWWWWWVNNNNNVWWWWWWWWBKK.............",
    ".............KKBWWWWVVVVVNNNNNVVVVVWWWWBKK.............",
    ".............KKBWWWWVNNNNNNNNNNNNNVWWWWBKK.............",
    ".............KKBWWWWVNNNNNNNNNNNNNVWWWWBKK.............",
    ".............KKBWWWWVNNNNNNNNNNNNNVWWWWBKK.............",
    "..KKKKKKKKKKKKKBWWWWVNNNNNNNNNNNNNVWWWWBKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKBWWWWVVVVVNNNNNVVVVVWWWWBKKKKKKKKKKKKKK.",
    "KKKVVVVVVVVVVVVBWWWWWWWWVNNNNNVWWWWWWWWBVVVVVVVVVVVVKKK",
    "KKVNULLLLLLLLLLBWWWWWWWWVNNNNNVWWWWWWWWBLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLBWWWWWWWWVNNNNNVWWWWWWWWBLLLLLLLLLLUNVKK",
    "KKVNUUUUUUUUUUUUBWWCCCCCVVVVVVVCCCCCCWBUUUUUUUUUUUUNVKK",
    "KKVNWWWWWWWWWWWWWBWCCCCCCCCCCCCCCCCCCBWWWWWWWWWWWWWNVKK",
    "KKVNUUUUUUUUUUUUUUBBBBBBBBBBBBBBBBBBBUUUUUUUUUUUUUUNVKK",
    "KKVNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNVKK",
    "KKVNVVUWWWWWUUUUWWWWWUUUUWWWWWUUUUWWWWWUUUUWWWWWUVVNVKK",
    "KKVNVUUWWWWWUUUUWWWWWUUUUWWWWWUUUUWWWWWUUUUWWWWWUUVVVKK",
    "KKKVUUWWWWWWWUUWWWWWWWUUWWWWWWWUUWWWWWWWUUWWWWWWWUUVKKK",
    "KKVUUUWWWWWWWUUWWWWWWWUUWWWWWWWUUWWWWWWWUUWWWWWWWUUUVKK",
    "KKVVNNAAAAAAANNAAAAAAANNAAAAAAANNAAAAAAANNAAAAAAANNVVKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKKKQAQzzzWzzzzXQWQQabbbbbbbbbbbbbaQQQzzzWzzzzXQAAQKKKK",
    ".KKKQAQzzWzzWzzXQWQQabbbbbbbbbbbbbaQQQzzWzzWzzXQAAQKKK.",
    "..KKQAQzWzzWzzzXQWQQabbbbbbbbbbbbbaQQQzWzzWzzzXQAAQKK..",
    "..KKQAQWzzWzzzzXQWQQabbbbbbbbbbbbbaQQQWzzWzzzzXQAAQKK..",
    "..KKQAQzzzzWWWAXQWQQabbbbbbbbbbbbbaQQQzzzzWWWAXQAAQKK..",
    "..KKQAQzzzzUUUUXQWQQabbbbbbbbbbbbbaQQQzzzzUUUUXQAAQKK..",
    "..KKQAQCWWXWWWAXQWQQabbbbbbbbbbbbbaQQQCWWXWWWAXQAAQKK..",
    "..KKQAQCWWXWWWAXQWQQabbbbbbbbbbbbbaQQQCWWXWWWAXQAAQKK..",
    "..KKQAQCCCXAAAAXQWQQabbbbbbbbbbbbbaQQQCCCXAAAAXQAAQKK..",
    "..KKQAQCCCZAAAAZQWQQabbbbbbbbbbbbbaQQQCCCZAAAAZQAAQKK..",
    "..KKQAQnnnnnnnnnQWQQabbbbbbbbbbbbbaQQQnnnnnnnnnQAAQKK..",
    "..KKQAQZZZZZZZZZQWQQabbbbbbbbbbbbbaQQQZZZZZZZZZQAAQKK..",
    "..KKQAQQQQQQQQQQQWQQabbbbbbbbbbbbbaQQQQQQQQQQQQQAAQKK..",
    "..KKQZZZZZZZZZZZZZQQabbbbbbbbbbbbbaQQZZZZZZZZZZZZZQKK..",
    "..KKQZZZZZZZZZZZZZQQabbbbbbbbbbbbbaQQZZZZZZZZZZZZZQKK..",
    "..KKQSSSSSSSSSSSSSQQabbbbbbbbbbbbbaQQSSSSSSSSSSSSSQKK..",
    "..KKQSSSSSSSSSSSSSQQabbbbbbbbbbbbbaQQSSSSSSSSSSSSSQKK..",
    ".KKKQSSSSSSSSSSSSSQSSSSSSSSSSSSSSSSSQSSSSSSSSSSSSSQKKK.",
    ".KKSSQQQQQQQQQQQQQQQaaaaaaaaaaaaaaaQQQQQQQQQQQQQQQSSKK.",
    "KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const cross = { x: -6, y: -21, rows: [
    "....zzzzL....",
    "....zzzzL....",
    "....LLLLL....",
    "....LLLLL....",
    "LLLLLLLLLLLLL",
    "LLLLLLLLLLLLL",
    "UUUULLLLLUUUU",
    "UUUULLLLLUUUU",
    "....UUUUU....",
    "....UUUUU....",
    "....UUUUU....",
    "....UUUUU...."
  ] };

  const panel = { x: 0, y: 0, rows: [
    "QcccccQ",
    "QdddddQ",
    "QddddnQ",
    "QdddndQ",
    "QddnddQ",
    "QdnddnQ",
    "QnddndQ",
    "QddnddQ",
    "QdddddQ",
    "QdddddQ",
    "QZZZZZQ",
    "QZZZZZQ",
    "QZZZZZQ",
    "QcccccQ",
    "QcccccQ",
    "QCCCCCQ",
    "QQQQQQQ"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    paint(shopFront);
    const light = pulse(t, 0, 19, 36, 59);
    cross.rows.forEach((row, j) => {
      if (Math.abs(j - 5) > light * 6) return;
      for (let i = 0; i < row.length; i++) dot(cross.x + i, cross.y + j, row[i]);
    });
    const gap = Math.round(5 * pulse(t, 17, 32, 49, 64));
    for (const side of [-1, 1]) {
      panel.rows.forEach((row, y) => {
        for (let x = 0; x < 7 - gap; x++) dot(side * (x + gap + 1), y + 1, row[x]);
      });
    }
    return canvas;
  };
})();
return pharmacy_16bit;
},
function(){
const silo_16bit = (() => {
  // サイロ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", E: "#e03b2f",
    R: "#da4a2b", j: "#4f232c", H: "#701f26", J: "#ae3522",
    O: "#e9642f", T: "#ff9453"
  };

  const granary = { x: -21, y: -29, rows: [
    "..............KKKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKK..................",
    "............KKKDDDDDDDDDDKKK.................",
    "...........KKKAAWWWWWAAAAAKKK................",
    "...........KKDAAAAAAAAAAAADKK................",
    "...........KKDDBBCCBBBBBBDDKK................",
    "...........KKDDBBCCBBBBBBDDKK................",
    ".........KKKKKDBBCCBBBBBBDKKKK...............",
    "........KKKKDDDDDDDDDDDDDDDKKKKK.............",
    "......KKKKDDDSACCCSCAAAAABSDDKKKKK...........",
    ".....KKKKDDAACCCCSCCAAAAAABSSDDKKKK..........",
    "....KKKDDAACCCCCCSCAAAAAAABAASSDDKKK.........",
    "...KKKDSAACWWCCCCSCAAAAAAAABAASSDDKKK........",
    "..KKKDSAACWWWCCCSCAAAAAAAAABAASSSDDKK........",
    "..KKDSAAAWWWCCCCSCAAAAAAAAAABAASSSDKKK.KKKKK.",
    ".KKKDAAAWWWCCCCCSAAAAAAAAAAABAASSSDDKKKKKKKKK",
    "KKKDAAACWWCCCCCSCAAAAAAAAAAAABAADCDDDKKKDADKK",
    "KKDAAACCCCCCCCCSAAAAAAAAAAAAABAADCCCCCCCBADKK",
    "KKDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSDCBBBBBBBADKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDDDKKDADKK",
    "KKKKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    ".KKKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKDSSSCWWWWWWWCCCCCCCCCSSSSSSSDCCCCCCCBADKK",
    "..KKDSSSCCCCCCCCCCCCCCCCCSSSSSSSDCBBBBBBBADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDKKKKDADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCCCCCCCBADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCBBBBBBBADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKDSSSCWWWWWWWCCCCCCCCCSSSSSSSDCDDKKKKDADKK",
    "..KKDSSSCCCCCCCCCCCCCCCCCSSSSSSSDCCCCCCCBADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBBBBBBBADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCCCCCCCBADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCBBBBBBBADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKDSSSCWWWWWWWCCCCCCCCCSSSSSSSDCDDKKKKDADKK",
    "..KKDSSSCCCCCCCCCCCCCCCCCSSSSSSSDCCCCCCCBADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBBBBBBBADKK",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCDjKKKKDADKK",
    "..KKjHJTROJTOOJTORJRRRHRREHREEHJDCCCCCCCBADKK",
    ".KKKjHJTROJTOOJTORJRRRHRREHREEHJDCBBBBBBBADKK",
    ".KKDjjjjjjjjjjjjjjjjjjjjjjjjjjjjDCDjDKKKDADKK",
    ".KKDSSSAAAAAAAAAAAAAAAAAAAAAAASSDCDSDKKKDADKK",
    ".KKDSSSAWWWWWWWWWAAAAAAAAAAAAASSDDDSDKKKDDDKK",
    ".KKDSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSDKKKKKKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(granary);
    for (let j = 0; j < 2; j++) {
      const x = -6 + (Math.floor(t / 2) + j * 5) % 10;
      stroke(x, -24, x, -22, 1, "A");
    }
    [-7, 2, 12].forEach((y, i) => {
      const x = -15 + t - i * 7;
      if (x >= -15 && x < 6) span(x, y + 1, 4, "W");
    });
    return canvas;
  };
})();
return silo_16bit;
},
function(){
const watchtower_16bit = (() => {
  // 見張り塔　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", j: "#431e25", H: "#692e20",
    J: "#a04923", O: "#c86e28", T: "#ef9b40", G: "#ffbd32",
    Y: "#fff38b", I: "#ffd386"
  };

  const legs = { x: -15, y: 0, rows: [
    ".....KKK..............KKK....",
    "....KHHHK............KHHHK...",
    "....KJJHK............KHHHK...",
    "....KJJJKK...........KHHJJK..",
    "...KHHJJJJK..........KHJJJK..",
    "...KHHHJJJJK........KJJJJHK..",
    "...KHHHKKJJJKK.....KJJJJHHK..",
    "...KHHHK.KJJJJK..KKJJJKHHHK..",
    "...KHHHK..KJJJJKKJJJJKKHHHK..",
    "...KHHHK...KKJJJJJJJK.KHHHK..",
    "..KHHHHK.....KJJJJKK..KHHHK..",
    "..KHHHHK....KJJJJJJK..KHHHK..",
    "..KHHHK....KJJJJKJJJKKKHHHHK.",
    "..KHHHK..KKJJJKK.KJJJJKHHHHK.",
    "..KHHHK.KJJJJK....KJJJJKHHHK.",
    ".KHHHHKKJJJJK......KKJJJHHHK.",
    ".KHHHHKJJJKK.........KJJJJHK.",
    ".KHHHJJJJK............KJJJJK.",
    ".KHHJJJJK..............KHJJJK",
    ".KHHJJKK...............KHHJJK",
    ".KHHHK.................KHHHHK",
    "KHHHHK.................KHHHHK",
    "KHHHHK..................KHHHK",
    "KHHHK...................KHHHK",
    "KHHHK...................KHHHK",
    "KHHHK...................KHHHK",
    ".KKK.....................KKK."
  ] };

  const tower = { x: -23, y: -29, rows: [
    "......................KKKK.....................",
    "....................KKKKKKKKK..................",
    "..................KKKKKHHKKKKKK................",
    "................KKKKKHOTJHHHKKKKK..............",
    "..............KKKKKHOTTOOOJJHHKKKK.............",
    "............KKKKKHOTTTTHOOOJJJHHKKKK...........",
    "..........KKKKKHOTTTHTOHOOOJJTJHHKKKKK.........",
    "........KKKKKHOTTTTHTTOHOOOOJJTJJHHKKKKK.......",
    "......KKKKKHHOTTTTHTTOHOOOOOOJJTTJHHHKKKK......",
    "....KKKKKHHOTTTTTHTTOOHOOOOOOJJJJTJJHHHKKKK....",
    "..KKKKKHHOTTTTTTHTTTOOHOOOOOOOJJJJTJJJHHKKKKK..",
    ".KKKKHHOTTTTTTTHTTTOOOHOOOOOOOOJJJJTTJJHHHKKKK.",
    "KKKHHOTTTTTTTTHTTTTOOHOOOOOOOOOJJJJJJTJJJHHHKKK",
    "KKHJOTTTTTTTTHTTTTOOOHOOOOOOOOOOJJJJJJJJJJHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKKKKKKKOOJJHDDDDDKKKKKKKKKKKDDDDDOOJJKKKKKKKK.",
    ".KKKKKKKOOJJHDDDDDKKKKKKKKKKKDDDDDOOJJKKKKKKK..",
    "..KKKKKKOOJJHDDDDDKKKKKKKKKKKDDDDDOOJJKKKKKKK..",
    ".KKKKKKKOOJJHDDDDDKKKKKKKKKKKDDDDDOOJJKKKKKKKK.",
    ".KKTHHKKOOTHHDDTHHKKKKKKKKKKKTHHDDOTHHKKKTHHKK.",
    ".KKTHHTTTTTHHTTTHHKKKKKKKKKKKTHHTTTTHHTTTTHHKK.",
    ".KKTHHHHHHTHHHHTHHKKKKKKKKKKKTHHHHHTHHHHHTHHKK.",
    ".KKTHHHHHHTHHHHTHHKKKKKKKKKKKTHHHHHTHHHHHTHHKK.",
    ".KKTHHKKOOTHHDDTHHKKKKKKKKKKKTHHDDOTHHKKKTHHKK.",
    ".KKTHHKKOOTHHDDTHHKKKKKKKKKKKTHHDDOTHHKKKTHHKK.",
    ".KKTHHKKOOTHHDDTHHKKKKKKKKKKKTHHDDOTHHKKKTHHKK.",
    "KKKHHHTTTTHHHTTHHHTTTTTTTTTTTHHHTTTHHHTTTHHHKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKK",
    "KKHODOOOOOODOOOODOOOOOOOOOOOOODOOOOODOOOOODOHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKKTTTJJJHHKKKKKKKKKKKKKKKKKOHOOOHHKKKKKKK.",
    "..KKKKKTTJJJJHHHKKKKKKKKKKKKKKKOOHHOOHHKKKKKK..",
    ".....KKTTJJJJHHHHHKKK.....KKKOOOTHHOOHHKK......",
    "....KKKTTJJJJHHHHHHKKKK.KKKKOOTTOHHOOHHKKK.....",
    "....KKTTTJJJKKHHHHHHKKKKKKKOOTOOOKHOOOHHKK.....",
    "....KKTTJJJJKKKKHHHHHHKKKOOOTOOKKKHHOOHHKK.....",
    "....KKTTJJJJKKKKKHHHHHHKOOTTOOKKKKHHOOHHKK.....",
    "....KKTTJJJJKK.KKKHHHHOOOTOOOKKKKKHHOOHHKK.....",
    "...KKKTTJJJKKK..KKKKHOOOTOOKKKK.KKKHOOHHKKK....",
    "...KKTTTJJJKKKKKKKKKOOTTOOHKKKKKKKKHOOOHHKK....",
    "..KKKTTJJJJKKKKKKKOOOTOOHHHHKKKKKKKHHOOHHKKK...",
    "..KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKK...",
    "..KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKK...",
    "..KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...",
    "..KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...",
    "..KKTTJJJJKOOOTTOKKKKKKKKKKKKHHHHHHKHHOOHHKK...",
    "..KKTTJJJJOOOTOOKKKKKKKKKKKKKKHHHHHHHHOOHHKK...",
    ".KKKTTJJJJOOTOOKKK..........KKKKHHHHHHOOHHKKK..",
    ".KKTTTJJJOTTOKKKK............KKKKHHHHHOOOHHKK..",
    ".KKTTJJJJTOOKKKK...............KKKHHHHHOOHHKK..",
    ".KKTTJJJJOOKKK..................KKKKHHHOOHHKK..",
    ".KKTTJJJJKKKK....................KKKKHHOOHHKK..",
    ".KKJJJJJKKKK.......................KKKHHHHHKK..",
    ".KKJJJJJKK..........................KKHHHHHKK..",
    ".KKJJJJJKK..........................KKHHHHHKK..",
    ".KKKKKKKKK..........................KKKKKKKKK..",
    "..KKKKKKK............................KKKKKKK..."
  ] };

  const ladder = { x: -8, y: -1, rows: [
    "...KK.......KK.",
    "..KHHK.....KHHK",
    "..KIHKKKKKKKTHK",
    "..KITTTTTTTTTHK",
    "..KIJJJJJJJJTHK",
    "..KIJJJJJJJJTHK",
    "..KIHKKKKKKKTHK",
    "..KIHKKKKKKKTHK",
    ".KITTTTTTTTTHHK",
    ".KIJJJJJJJJTHK.",
    ".KIJJJJJJJJTHK.",
    ".KIHKKKKKKKTHK.",
    ".KIHKKKKKKKTHK.",
    ".KITTTTTTTTTHK.",
    ".KIJJJJJJJJTHK.",
    ".KIJJJJJJJJTHK.",
    ".KIHKKKKKKKTHK.",
    ".KIHKKKKKKKTHK.",
    ".KITTTTTTTTTHK.",
    ".KIJJJJJJJJTHK.",
    "KIJJJJJJJJTJHK.",
    "KIHKKKKKKKTHK..",
    "KIHKKKKKKKTHK..",
    "KITTTTTTTTTHK..",
    "KIJJJJJJJJTHK..",
    "KIJJJJJJJJTHK..",
    "KHHKKKKKKKHHK..",
    ".KK.......KK..."
  ] };

  const shutter = { x: -5, y: -13, rows: [
    ".jHHHHHHHj.",
    "jTTTTOOOOOj",
    "DDJHJJJHJTT",
    "DDJHJJJHTTT",
    "jJJHJJTTTTj",
    "jJJHJTTTTHj",
    "jJJHTTTHJHj",
    "DDTTTTJHJHj",
    "DDTTTJJHHHj",
    "jTTHHHHHHjj",
    ".jjjjjjjjj."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 37, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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
    const t = frame % 84;
    paint(legs);
    paint(tower);
    const open = pulse(t, 8, 25, 48, 66);
    if (open > 0) {
      for (let y = -12; y <= -4; y++) span(-4, y, 9, "O");
      const flicker = Math.round(Math.sin(t * 1.2));
      disk(0, -7, 4, "G");
      disk(flicker, -7, 2, "Y");
    }
    stretch(shutter, -5, -9, 1 - open * .81, 1);
    paint(ladder);
    return canvas;
  };
})();
return watchtower_16bit;
}
]);
