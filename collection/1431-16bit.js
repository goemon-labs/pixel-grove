window.pixelBatch("1431-16bit",[
function(){
const lipstick_16bit = (() => {
  // 口紅　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", W: "#fffeff", M: "#8f1132", E: "#c61736",
    R: "#f52e45", P: "#ff7182", H: "#78311a", J: "#b44b15",
    O: "#db7510", G: "#ffbd19", Y: "#ffeb67", I: "#ffb7a8",
    F: "#fff8cd"
  };

  const wax = { x: 4, y: -1, rows: [
    "............KKKKK..",
    "...........KMMMMMK.",
    "..........KMPPPPMK.",
    "........KKMPPPPPMMK",
    ".......KMPPIIPPPMMK",
    "......KMPPWIIPPPMMK",
    ".....KMPPWIIPPPMMMK",
    "....KMPPWIIPPPMMEMK",
    "....KPPWIIPPPPMMEMK",
    "...KMPIIIPPPPMMEEMK",
    "...KPIIIPPPPMMMEEMK",
    "..KPIIIPPPPMMMREEMK",
    ".KPPIIPPPMMMMRREEMK",
    ".KMPPPPMMMMRRRREEMK",
    ".KMMMMMMMMRRRRREEMK",
    ".KMMMMMMRRRRRRREEMK",
    ".KERWWPRRRRRRREEEMK",
    "KMERWWPRRRRRRREEEMK",
    "KMERWWPRRRRRRREEEMK",
    "KMERWWPRRRRRRREEEMK",
    "KMERPPPRRRRRRREEEMK",
    "KMERPPPRRRRRRREEEMK",
    "KMERPPPRRRRRRREEEMK",
    "KMERRRRRRRRRRREEEMK",
    "KMERRRRRRRRRRREEEMK",
    "KMMMMMMMMEEEEEEEEMK",
    ".KKKKKKKKMMMMMMMMMK",
    ".........KKKKKKKKK."
  ] };

  const casework = { x: -2, y: 15, rows: [
    "....KKK.................KKK....",
    "...KKKKKK.............KKKKKK...",
    "...KKHKKKKKKKKKKKKKKKKKKKHKK...",
    "...KKHIIKKKKKKKKKKKKKKKIIHKK...",
    "...KKHOOIIIOOOOOOOOOOIIOHHKK...",
    "...KKHOGYYYIIGGGGGGIIJJJHHKK...",
    "...KKHOGYWWYGGGGGGGGGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "...KKHOGYWWYGGGGGGFFGJJJHHKK...",
    "..KKKHOGYWWYGGGGGGFFGJJJHHKKK..",
    ".KKKKHOGYWWYGGGGGGFFGJJJHHKKKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHFFFWWWWWFYYYYYYYYYYOOOYYYHKK",
    "KKHJGGWWWWWGGGGGGGGGGGOOOGJJHKK",
    "KKHHJJWWWWWJJJJJJJJJJJOOOJJHHKK",
    "KKDHHHHHHHHHHHHHHHHHHHOOOHHHDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKKGGGGGGGGGGGGGGGGGGGGGGGGGKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKDDBBSSBBBDDDDDDDDDDBBDKKKDDKK",
    "KKKKKKSSSSKKKKKKKKKKKKKKKKKKKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 12, 1, 1);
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
    const t = frame % 56;
    const up = pulse(t, 6, 21, 29, 46);
    paint(wax, 0, -Math.round(5 * up));
    paint(casework);
    for (let x = 2 + Math.round(12 * up) % 4; x < 24; x += 4) {
      stroke(x, 41, x, 45, 1, "K");
      stroke(x + 1, 41, x + 1, 45, 1, x < 8 ? "A" : "B");
    }
    return canvas;
  };
})();
return lipstick_16bit;
},
function(){
const nailpolish_16bit = (() => {
  // マニキュア　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", M: "#7d124b",
    m: "#9e0f57", r: "#d9156b", p: "#ff66a2", u: "#ffbcdb"
  };

  const base = { x: -2, y: 16, rows: [
    ".............KKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKKK............",
    "...........KKKSSSSSSSSSSSSKKK...........",
    "..........KKKSCWWWCCCCCCCCSKKK..........",
    "..........KKBAAWWWAAAAASSSSSKK..........",
    "..........KKBAAWWSSSSSSSSSSSKK..........",
    "........KKKKBSSSSSSSSSSSAASBKKKK........",
    "......KKKKKBBBBBBBBBBBBBBBBBBKKKKK......",
    "....KKKKKBBAAAAAAAAAAAAAAAAAABBKKKKK....",
    "...KKKKBAAACCCCCCCCCCCCCCCCCCAABBKKKK...",
    "..KKKBAACCCCCuuuuuuuuuuuuuuCCCCCABBKKK..",
    "..KKBAACCCCuuuuuuuuuuuuuuuuuuCCCCCABKK..",
    ".KKKBACCCuuuuuuuuuuuuuuuuuuuuuuCCCABKKK.",
    ".KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK.",
    "KKKBCCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCABKKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCuuuuuuuuuuuuuuuuuuuuuuuuuuuuCCABKK",
    "KKBACCCuuuuuuuuuuuuuuuuuuuuuuuuuuCCCABKK",
    "KKBAACCuuuuuuuuuuuuuuuuuuuuuuuuuCCCCABKK",
    "KKBBACCCuuuuuuuuuuuuuuuuuuuuuuuCCCCAABKK",
    "KKKBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKKK",
    ".KKKBACCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKK.",
    "..KKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const stem = { x: 6, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDKKK.",
    "KKKDBCCCCCCCCCDBDDDDDKKK",
    "KKDBAASBBDDDDDDBBBBDDDKK",
    "KKDBAASBBDDDDDDBBBBKKDKK",
    "KKDBAASBBDDDDDDBBBBKKDKK",
    "KKDBAASBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKDBSSSBBDDDDDDBBBBKKDKK",
    "KKKDBSSSBDDDDDDBDDDKKKKK",
    ".KKKDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKBAABBKKKKKKK..",
    "...KKKKKKKBAABBKKKKKK...",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBAABBKK.......",
    "........KKBBBBBKK.......",
    "........KKBBBBBKK.......",
    "........KKKKKKKKK.......",
    ".........KKKKKKK........"
  ] };

  const polish = { x: 3, y: 28, rows: [
    "...rrrrrrrrrrrrrrrrrrrrr......",
    "..rrrrrrrrrrrrrrrrrrrrrrrmm...",
    ".rrrrrpppppppppprrrrrrrrrrmm..",
    ".rrrpppppppppppprrrrrrrrrrmmm.",
    "MrppppppppppppprrrrrrrrrrrmmmM",
    "MrppppppppppppprrrrrrrrrrrmmmM",
    "MrppppppppppppprrrrrrrrrrrmmmM",
    "MrpppppppppppprrrrrrrrrrrrmmmM",
    "MrpppppppppppprrrrrrrrrrrrmmmM",
    "MrppppppppppprrrrrrrrrrrrrmmmM",
    "MrppppppppprrrrrrrrrrrrrrrmmmM",
    "MrppppppprrrrrrrrrrrrrrrrppmmM",
    "MmrrrrrrrrrrrrrrrrrrrrrppppmmM",
    ".MmrrrrrrrrrrrrrrrrrrpppppmmM.",
    "..MmmmmmmmmmmmmmmmmmmpppmmmM..",
    "...MMMMMMMMMMMMMMMMMMMMMMMM..."
  ] };

  const reflection = { x: 4, y: 27, rows: [
    ".....WWWWWWW.................",
    "...WWWW...................C..",
    ".WWWWW....................C..",
    "WWWW.......................C.",
    "WW.........................C.",
    "WW..........................C",
    "WW..........................C",
    "WW...........................",
    "WW...........................",
    "WW...........................",
    "WW...........................",
    ".............................",
    ".WWW.........................",
    ".WWW.........................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    "...CCCCCCCCCCCCCC............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const t = frame % 52;
    const open = pulse(t, 8, 19, 24, 34);
    paint(base);
    paint(stem, 0, -Math.round(open * 4));
    paint(polish);
    const slosh = pulse(t, 24, 33, 36, 47);
    for (let x = 4; x <= 31; x++) {
      const h = Math.round(slosh * 1.6 * Math.sin(x * .31 + t * .55));
      span(x, 30 + h, 1, "p");
      dot(x, 31 + h, "r");
      for (let y = 28; y < 30 + h; y++) if (x > 5 && x < 30) dot(x, y, x >= 16 && x <= 20 ? "m" : "u");
    }
    paint(reflection);
    return canvas;
  };
})();
return nailpolish_16bit;
},
function(){
const perfume_16bit = (() => {
  // 香水　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", B: "#5a5886", A: "#afbde0", C: "#d8e3ff",
    W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd",
    g: "#6b389e", h: "#9b60ea", i: "#c29aff", u: "#ded0ff"
  };

  const bottle = { x: -2, y: 7, rows: [
    ".................KKKKKKKKKKK.................",
    "................KKKKKKKKKKKKK................",
    "...............KKKJJJJJJJJJKKK...............",
    "..............KKKJYYYYYYYYYJKKK..............",
    ".............KKKHGGGGGGGGGGJHKKK.............",
    "............KKKOOOOOOOOOOOOOOOKKK............",
    "...........KKKOFWWWWWFIIIIOOOIOKKK...........",
    "...........KKJOGWWWWWGGGGGOOOOOJKK...........",
    "...........KKKJOOOOOOOOOOOOOOOJKKK...........",
    ".........KKKKKBJJJJJJJJJJJJJJJBKKKKK.........",
    ".......KKKKKBBAACHJJJJJJJJJHCAABBKKKKK.......",
    ".....KKKKKBBAAWWCCHHHHHHHHHCCCCAABBKKKKK.....",
    "....KKKKBBACWWWWCCCCCCCCiiCCCCCCCCABBKKKK....",
    "...KKKBBACWWWWWCCCiiiiiiCCCCCCCCCCCCABBKKK...",
    "...KKBBCWWWWWWWiiiiiiiCCCCCCCCCCCCCCCCBBKK...",
    "..KKKBCWWWWWWWiiiiiiiiiiCCCCCCCCCCCCCCCBKKK..",
    "..KKBBWWWWWWWWiiiiiiiiiiiiCCCCCCCCCCCCCBBKK..",
    ".KKKBCWWWWWWWiiiiiiiWWiiiiiiCCCCCCCCCCCCBKKK.",
    ".KKBCWWWWWWWWiiiiiiWWWiiiiiiiiCCCCCiiCCCABKK.",
    "KKKBWWWWWWWWiiiiiWWWWiiiiiiiiiiiCCiiiiCCCBKKK",
    "KKBChWWWWWWWhiiiWWWWiiiiiiiiiiiihhiiiiCCCABKK",
    "KKBhhhWWWWWhhuuWWWuuuuuuuuuuuuuihhhhiiiCAABKK",
    "KKBAhhWWWWhhhiuWWuuuuuuuuuuuuuiiihhhhiigCABKK",
    "KKKBChhWWWhhhiuWWuuuuuuuuuuuuiiiihhhhhgCCBBKK",
    ".KKBChhhWhhhhiiWWuuuuuuuuuuuiiiiihhhhhCCCBKKK",
    ".KKBghhhhhhhiiiWWuuuuuuuuuiiiiiiihhhhCCCABKK.",
    ".KKBggghhhhhiiiWWuuuuuuuuiiiiiiiiihhCCCCABKK.",
    ".KKBAgggghhhiiiWWuuuuuuuiiiiiiiiiihCCCCCABKK.",
    ".KKBAgggggghiiiiiiiiiiiiiiiiiiiiihggCCCCABKK.",
    ".KKKBgggggggCiiiiiiiiiiiiiiiiiuuhhhggCCABBKK.",
    "..KKBAggggggCCCiiiiiiiiiiiiiiuuuhhhhhgCABKKK.",
    "..KKBAgggggggCCCgiiiiiiiiiiuuuuhhhhhhhgABKK..",
    "..KKBBAggggggCCCCCiiiiiiiiuuuughhhhhhhhBBKK..",
    "..KKKBBAgggggCCCCCCCiiiiiguugghhhhhhhABBKKK..",
    "...KKKBBAAgggCCCCCCCCgiggggggghhhhgABBBKKK...",
    "....KKKKBAAgggCCCCCgggggggggghhgggABBKKKK....",
    ".....KKKKBBAggCCgggggggggggggggggABBKKKK.....",
    ".......KKKBBAAgggggggggggggggggABBBKKK.......",
    "........KKKKBAAAAAAAAAAAAAAAAAABBKKKK........",
    ".........KKKKBBBBBBBBBBBBBBBBBBBKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const button = { x: 13, y: -1, rows: [
    "...KKKKKKKKK...",
    "..KJJJJJJJJJK..",
    ".KJFFFFFYYYYJK.",
    "KHGWWGGGGGGKKHK",
    "KHGWWGGGGGKAAAK",
    "KHGWWGGGGGKAAAK",
    "KHJWWGGGGGGKKHK",
    ".KHJJJJJJJJJHK.",
    "..KHHHHHHHHHK..",
    "...KKBWWBBKK...",
    "....KBWWBBK....",
    "....KBWWBBK....",
    "....KBBBBBK....",
    ".....KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const press = pulse(t, 5, 9, 14, 21);
    paint(button, 0, Math.round(press * 3));
    paint(bottle);
    for (let i = 0; i < 9; i++) {
      const age = t - 9 - i % 4;
      if (age < 0 || age > 9) continue;
      const x = 30 + Math.round(age * (1.15 + (i % 3) * .3));
      const y = 7 + Math.round((i - 4) * (age + 2) * .19);
      const size = age < 6 && i % 2 === 0 ? 1 : 0;
      disk(x, y, size, age < 5 ? "h" : "i");
    }
    return canvas;
  };
})();
return perfume_16bit;
},
function(){
const hairbrush_16bit = (() => {
  // ヘアブラシ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#56425c", B: "#725366", S: "#d3aea6",
    j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const brush = { x: -2, y: 2, rows: [
    "...................................KKKKKKK............",
    ".................................KKKKKKKKKKKKKK.......",
    "...............................KKKKKHHJJHKKKKKKK......",
    ".............................KKKKKHHJJTTTJHHHHKKK.....",
    "............................KKKKHHHJTTTTTTTTTHHKKK....",
    "...........................KKKHHHJTTTTjjjjTTTTJHKKK...",
    "..........................KKKHHHTTjjjjHHHjjjTTTJHKKK..",
    ".........................KKKHHTTTjjjHJJHHHHHjjTJHHKKK.",
    "........................KKKHHTTTjjHJJJJJJHHHHjjTJHHKK.",
    ".......................KKKHJTTTjJJJJJJJJJJJHHjjTTHHKK.",
    "......................KKKHJTTjJJJJJJJJJJJJJJHHjTTJHKK.",
    ".....................KKKHJTTjJJJJJJJJJJJJJJJHHjTTJHKKK",
    ".....................KKHHJTjHJJJJJJJJJJJJJJJHHHjTJJHKK",
    "....................KKKHJTjjJJJJJJJJJJJJJJJJHHHjTJJHKK",
    "....................KKHHTFjHJJJJJJJJJJJJJJJHHHjjTJJHKK",
    "...................KKKHTTjjJJJJJJJJJJJJJJJJHHHjjTJHHKK",
    "...................KKHTTFjHJJJJJJJJJJJJJJJJHHjjTJJHHKK",
    "..................KKKHTTFHJJJJJJJJJJJJJJJJHHHjjTJHHKKK",
    "..................KKHHJFjHJJJJJJJJJJJJJJHHHHjjTJJHHKK.",
    "..................KKHJJFHJJJJJJJJJJJJJJHHHHHjjJJHHKKK.",
    "..................KKHJJTHHJJJJJJJJJJJHHHHHHjjJJJHHKK..",
    "..................KKHJJTjHJJJJJJJJJJHHHHHjjjjJJHHKKK..",
    "..................KKHHJJjHHJJJJJJJHHHHHHjjjjJJHHHKK...",
    "..................KKKHJJjjHHHHHHHHHHHHHjjjjJJHHHKKK...",
    "...................KKHJJTjHHHHHHHHHHHjjjjTJJHHHKKK....",
    "...................KKHJTTTjjjjjjjjjjjjjTJJJHHHKKK.....",
    "..................KKKJTTTTTTjjjjjjjjjOOJJJHHHKKK......",
    "..................KKJTITTTTTOOOOOOOOOOOJJHHHKKK.......",
    "................KKKKTIIIJJJJOOOOOOTJJJJJHHHKKK........",
    "...............KKKKTIIIJJJJJJJJJJJJJJJHHHHKKK.........",
    "..............KKKHTIIIJJJHHHJJJJJJHHHHHHHKKK..........",
    ".............KKKHTIIIJJJHHHHHHHHHHHHHHHKKKK...........",
    "...........KKKKJTIITJJJHHHKKKKHHHHHKKKKKKK............",
    "..........KKKKTIIIJJJHHHHKKKKKKKKKKKKKKK..............",
    "........KKKKJTIIIJJJHHHHKKK..KKKKKKK..................",
    "......KKKKKTIIIIJJJHHHKKKK............................",
    ".....KKKKJTIIIIJJJHHHKKKK.............................",
    "...KKKKJTTIIITJJJHHHKKK...............................",
    "..KKKKJTIIIITJJJJHHKKK................................",
    ".KKKJTTTTIITTJJJHHHKK.................................",
    ".KKJTIIHTTTTJJJHHHKKK.................................",
    ".KKJHIHHHTHJJJHHHKKK..................................",
    "KKKJHHHHHHHJJHHHKKK...................................",
    "KKHJHHHHHHHJJHHKKK....................................",
    "KKHJTHHHHHJJHHKKK.....................................",
    "KKHHJJHHHJJHHHKK......................................",
    "KKKHHJJJHHHHHKKK......................................",
    ".KKKHHHHHHHHKKK.......................................",
    "..KKKKHHHKKKKK........................................",
    "...KKKKKKKKKK.........................................",
    ".....KKKKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 52;
    paint(brush);
    for (let j = 0; j < 4; j++) {
      const count = j === 0 || j === 3 ? 3 : 4;
      for (let i = 0; i < count; i++) {
        const x = 31 + j * 4 - i * 4 - (j === 0 ? 2 : 0);
        const y = 8 + j * 3 + i * 3 + (j === 0 ? 2 : 0);
        const sweep = pulse(t - i * 2 - j, 3, 13, 16, 25);
        const u = x - 5 + Math.round(sweep * 3), v = y - 7 - Math.round(sweep);
        stroke(x, y, u, v, 2, "K");
        stroke(x, y - 1, u, v, 1, "D");
        disk(u, v, 1, "K");
        span(u - 1, v, 2, "B");
        dot(u, v - 1, "S");
      }
    }
    return canvas;
  };
})();
return hairbrush_16bit;
},
function(){
const handbag_16bit = (() => {
  // ハンドバッグ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#77232a",
    J: "#ae3726", O: "#d85632", T: "#e9884d", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffc779", F: "#ffe6a9"
  };

  const body = { x: -2, y: -5, rows: [
    ".........................KKKKKKKKKK..................",
    "...................KKKKKKKKKKKKKKKKKK................",
    ".................KKKKKKKKKJJJJJJJJKKKK...............",
    "...............KKKKKHHHHJJJJOOOJJTJJKKKK.............",
    "..............KKKKHHHHJJJJOOOOOJJJTJJKKKK............",
    ".............KKKHHHHHJJJOOOOOJJJJJJTTJJKKK...........",
    ".............KKHHHHHJJJJOOOJJJJJJJJJJTJJKK...........",
    "............KKKHHHHHJJTTJJHHHHHHJJJJJJJJKKK..........",
    "............KKHHHHHJJTTTJHHHHHHHHHJJJJJJJKK..........",
    "...........KKKHHHHJJTTTKKKKKHHHHHHHKJJJJJKKK.........",
    "...........KKHHHHJJJTTKKKKKKKHHHHHHHJJJJJJKK.........",
    "..........KKKHHHHJJTTTKK...KKKKHHHHHHJJJJJKKK........",
    "..........KKHHHHHJTTTJKK....KKKKHHHHHJJJJJJKK........",
    "..........KKHHHHHJTTJJKK......KKHHHHHHJJJJJKK........",
    "..........KKHHHHHJJJJJKK......KKHHHHHHJJJJJKK........",
    "..........KKHHHHHJJJJJKK......KKHHHHHHJJJJJKK........",
    "..........KKHHHHHJJJJJKKKKKKKKKKHHHHHHJJJJJKK........",
    "........KKKKHHHHHJJJJKKKKKKKKKKKHHHHHHJJJJJKK........",
    "......KKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.......",
    ".....KKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK......",
    "....KKKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.....",
    "....KKjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKKK....",
    "....KKjHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjKK....",
    "...KKKjHHJJHHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjKK....",
    "...KKjjHHJJJJHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjKK....",
    "...KKjHHHJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjKKK...",
    "...KKjHHJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJjKK...",
    "...KKjHHJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjKK...",
    "...KKjHHJjJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJjKK...",
    "..KKKjHHJjJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJjKK...",
    "..KKjjHHJjJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjKK...",
    "..KKjHHJjjJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjKKK..",
    "..KKjHHJjjJJJHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjjKK..",
    "..KKjHHJjjjJJHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjjKK..",
    "..KKjHHJjjjJJHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjKK..",
    ".KKKjHHJjjjJJHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjKK..",
    ".KKjjHHjjjjJHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJjKK..",
    ".KKjHHJjjjjJHJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJjKKK.",
    ".KKjHHJjjjjJHJJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJjjKK.",
    ".KKjHHJjjjjJHJJOTTOOHHHHHHHHHHHHHHHHHHHHHHOOOOJJHjKK.",
    ".KKjHHjjjjjHHJJOTTOOOOHHHHHHHHHHHHHHHHHHOOOOOOJJHjKK.",
    "KKKjHHjjjjjHHJJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK.",
    "KKjjHJjjjjJHHJJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHjKK.",
    "KKjHHJJjjjJHHJJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKKK",
    "KKjHHJJJJjJHHJJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHjKK",
    "KKjHHHJJJJJJHJJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHjKK",
    "KKKjHHHHJJJJHJJOOOOJJJJJJJJJJJJJJJJJJJJJJJJJOOHHHjjKK",
    ".KKjjjHHHJJJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjjKK",
    ".KKjjjjHHHHJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjKKK",
    ".KKKKjjjjHHHHHHGGGHHHHHHHHHHHHHHHHHHHHHHHHHGGGHjjjKK.",
    "..KKKKKjjjjHHHHGGGHHHHHHHHHHHjjjjjjjjjjjjjjGGGjjjKKK.",
    "....KKKKKKjjjjjjjjjjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".........KKKKKKKKKKKKKKKKKKKKKK......................"
  ] };

  const flap = { x: 7, y: 13, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    ".KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK..",
    "KHJOTTTIIIIIIIIIIITTTTTTTTTTTTTOOOJJHHK.",
    "KHJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJHHK.",
    "KHJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJHK.",
    ".KHJOTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOJJHK.",
    ".KHJOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK.",
    ".KHJOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHK",
    ".KHJOOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHK",
    ".KHJOOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "..KHJOTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "..KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "..KHJOOTTOOOOOOOOOJJJJJJJOOOOOOOTTJJJHHK",
    "...KHJJOOTTOOOOOOJFFFFYYYJOOOOTTOJJJHHK.",
    "....KHHJJJOTTOOOHGGHHHHHGJHOTTOJJJJHHK..",
    ".....KKHHJJJJTTOHGHHHHHHHJHTJJJJJHHHK...",
    ".......KHHHJJJJJHGHHHHHHHJHJJJJJHHKK....",
    "........KKHHHHJJHJGHHHHHJJHJJHHHHK......",
    "..........KKHHHHHHJJJJJJJHHHHHHKK.......",
    "............KKKHHHHHHHHHHHHKKKK.........",
    "...............KKKKKKKKKKKK............."
  ] };

  const fastener = { x: 25, y: 28, rows: [
    ".HHHHH.",
    "HWWYYYH",
    "HYYYYYH",
    ".HHHHH."
  ] };

  const open = { x: 27, y: 26, rows: [
    ".H.",
    "WWH",
    "WWH",
    "WWH",
    "GGH",
    "GGH",
    "GGH",
    ".H."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 60;
    paint(body);
    const dy = -Math.round(4 * pulse(t, 17, 25, 32, 41));
    stretch(flap, 27, 14, 1, 1 + dy / 20);
    if (t < 10 || t > 48) paint(fastener);
    else if (t < 14 || t > 44) {
      stroke(26, 28, 30, 31, 3, "H");
      stroke(26, 28, 30, 31, 2, "Y");
    } else paint(open, 0, dy);
    if (t === 50 || t === 51) shine(30, 28, 2);
    return canvas;
  };
})();
return handbag_16bit;
},
function(){
const sweater_16bit = (() => {
  // セーター　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", H: "#78311a", J: "#b44b15", O: "#cd6617",
    T: "#df841d", G: "#f2ac24", Y: "#ffdd5b"
  };

  const sleeves = { x: -2, y: 4, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.........",
    "........KKKKKHHOOOOOOOOOOOOOOOOOOOOOOOOHHHHKKKK........",
    ".......KKKKHHOOOOOOOOOOOOOGGGGGGGGGGGGGOOHHHHKKK.......",
    "......KKKHHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHHKK.......",
    "......KKHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTGOOHHKKK......",
    ".....KKKHOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGGOHHKKK.....",
    ".....KKHOGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGGOHHKK.....",
    "....KKKHGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGOOHKKK....",
    "....KKHOGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTGGOOHKK....",
    "....KKHOGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGOOHKK....",
    "...KKKHGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGOHKKK...",
    "...KKHOGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTGOOHKK...",
    "...KKHOGYYYGGGGGGGGGGGGGGGGGGGGGGGOOOOOGGGGGGGGGOHKK...",
    "...KKHOGYYGGGGGGGGGGGGOOOOOOOOOOOOOOOOOGGGGGGGGGOHKK...",
    "...KKHOGYYGGGGGGOOOOOOOOOOOOOOOOOOOOOOOOGGGGGGGGOHKK...",
    "...KKHGGYYGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOGGGGGGGGOHKK...",
    "..KKKHGYYYGGGGGOOOOOOOOOOOOOOOOOOOOOOOOOGGGGGGGGOHKKK..",
    "..KKHOGYYGGGGGGOOOOOOOOOOOOOHHHHHHHHHHOOGGGGGGGGGOHKK..",
    "..KKHOGYYGGGGGGOOHHHHHHHHHHHHHHHHHHHHHOOOGGGGGGGGOHKK..",
    "..KKHGGGGGGGGGOOHHHHHHHHHHHHHHHHHHHHHHHOOGGGGGGGGOHKK..",
    "..KKHGYYGGGGGGOOHHKKKKKKKKKKKKKKKKKKHHHOOGGGGGOOOOHKK..",
    ".KKKHGYYGGGGGGOOHKKKKKKKKKKKKKKKKKKKKHHOOGGGOOOOOOHKKK.",
    ".KKHOGYYOOGGGGOHHKK................KKHHOOGOOOOOGGOOHKK.",
    ".KKHOYYYOOOGGOOHHKK................KKHHHOOOOOGGGGOOHKK.",
    ".KKHGYYGGOOOOOOHKKK................KKKHHOOGGGGGGGGOHKK.",
    ".KKHGYYGGGOOOOHHKK..................KKHHOOGGGGGGGGOHKK.",
    ".KKHGYYGGGGGOOHHKK..................KKHHOOGGGGGGGGOHKK.",
    "KKKHGGGGGGGGOOHHKK..................KKKHOOOGGGGGGJJHKKK",
    "KKHOJJGGGGGGOHHKKK...................KKHHOOGGGJJJOHHHKK",
    "KKHHHGJJJJGGOHHKK....................KKHHOOJJJOHHHOOHKK",
    "KKHOOGHHGGJJJHHKK....................KKHHJJHHHHGOOOOHKK",
    "KKHOOGOOGHHOHHKKK....................KKKHHHOGOOGOOOOHKK",
    "KKKHGOOOGOOHHHKK......................KKHHOOGOOOGOOHHKK",
    ".KKHGOOGOOOOHHKK......................KKHHOOOGOOGOOHKKK",
    ".KKHOOOGOOOHHKKK......................KKKHOOOGOOOOHHKK.",
    ".KKKKHHOOOOHHKK........................KKHHHHHHHHHKKKK.",
    "..KKKKKHHHHKKKK........................KKKKKHHHHKKKKK..",
    "....KKKKKKKKKK..........................KKKKKKKKKKK....",
    "......KKKKKK...............................KKKKKK......"
  ] };

  const knit = { x: 9, y: -1, rows: [
    ".........KKKKKKKKKKKKKKK.........",
    "........KHHHHHHHHHHHHHHHK........",
    "........KHJTTTTTTTTTTTJHK........",
    "........KJTHHHHHHHHHHHTJK........",
    "......KKJHHHHHHHHHHHHHHHJKK......",
    "....KKHJTTHHHHHHHHHHHHHTTJHKK....",
    "...KHHOJJTHHHHHHHHHHHHHTTJHHHK...",
    "..KHHGGGJTYYHHHHHHHHHHTTJOJHHHK..",
    "..KHGYYYJJYYYHHHHHHHTTTTJGGOJHHK.",
    ".KHHGYYYYJTYYYYTTTTTTTTJGGGGOJHK.",
    ".KHGYYYYYJJTYYYYYYYYTTJJGGGGOJHHK",
    "KHGGYYYYYYJJJTYYTTTTJJJGGGGGOJHHK",
    "KHGYYYYYGYYJJJJJJJJJJJGGGGGOOJHHK",
    "KHOYYYYYGGGYYJJJJJJJGGGGGGGOOJHK.",
    "KHOGYYYGGGGGGGGGGGGGGGGGGGGOOJHK.",
    ".KOGYYYGGGGGGGGGGGGGGGGGGGGOOJHK.",
    ".KHGYYYGGTGYGGGTGYGGGTGYGGGOJHHK.",
    ".KHOYYYGGGYGGGGGYGGGGGYGGGGOJHHK.",
    ".KHOGYGGGGGGGGGGGGGGGGGGGGOOJHHK.",
    ".KHOGYGGGGGGGGGGGGGGGGGGGGOOJHK..",
    ".KHOGYGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KOOGGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KHOGGGGTGYGGGTGYGGGTGYGGOOJHK..",
    "..KHOGGGGGYGGGGGYGGGGGYGGGOOJHK..",
    "..KHOGGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KHOGGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KHOGGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KHOGGGGGGGGGGGGGGGGGGGGGOOJHK..",
    "..KHOGGGGTGYGGGTGYGGGTGYGGGOJHK..",
    "..KHOGGGGGYGGGGGYGGGGGYGGGGOJHK..",
    "..KHOGGGGGGGGGGGGGGGGGGGGGGOOJHK.",
    "..KJOOOOGGGGGGGGGGGGGGGGGGOOOJHK.",
    ".KHJOOOOOOGGGGGGGGGGGGGGOOOOOJHK.",
    ".KHJOGGOOOOOOGGGGGGGGGGOOOOOOJHK.",
    ".KHJOGGGGOOOOOOGGGGGGGGOOGGOOJHK.",
    ".KHJOGGGGGGGOOOGGGGGGGGGGGGOOJHK.",
    ".KHJOGGGOOGGGGGGGGGGGGGGGGGOOJHK.",
    ".KHJOGGOOOOOOOGGGGGGGGGGGOOOOJHK.",
    ".KHJOGOOOOOOOOOOOOGGGOOOOOOOOJHK.",
    ".KHHOOOOOOOOOOOOOOOOOOOOOOOOOJHK.",
    ".KHHJJJJJJJJJJJJJJJJJJJJJJJJJHHK.",
    "..KHJTJTTJTTJTTJTTJTTJTTJTTJJHK..",
    "..KHJTJGTJGTJGTJGTJGTJGTJGTJGHK..",
    "..KHHTJGTJGTJGTJGTJGTJGTJGTJGHK..",
    "..KHHTJGTJGTJGTJGTJGTJGTJGTJGHK..",
    "...KHJJJJJJJJJJJJJJJJJJJJJJJHK...",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const sway = Math.sin(t * Math.PI / 32);
    const tuck = (1 - Math.cos(t * Math.PI / 32)) * .5;
    for (let j = 0; j < sleeves.rows.length; j++) {
      const y = sleeves.y + j, pull = Math.round(tuck * Math.max(0, y - 14) * .105);
      for (let i = 0; i < sleeves.rows[j].length; i++) {
        const x = i + sleeves.x;
        dot(x + (x < 25 ? pull : -pull), y, sleeves.rows[j][i]);
      }
    }
    bend(knit, (j, y) => Math.max(0, y - 22) * sway * .075);
    return canvas;
  };
})();
return sweater_16bit;
},
function(){
const rainboot_16bit = (() => {
  // 長靴　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", W: "#fffeff", H: "#78311a", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67"
  };

  const rubber = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK......................",
    ".KKKDDDDDDDDDDDDDDDDDDDDDHKK......................",
    "KKKDSAAAAAASSSSSSSSSSSSSSDKKK.....................",
    "KKKBBBBBBBBBBBBBBBBBBBBBBDKKK.....................",
    "KKKBBBBBBBBBBBBBBBBBBBBBBDKKK.....................",
    "KKKDBBBBBBBBBBBBBBBBBBBBDDKKK.....................",
    "KKKKGGGGGGGGGGGGGGGGGGGGDKKKK.....................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKHKK......................",
    "..KKHGYYYYYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOHKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTOKKK......................",
    "..KKHGYYWWYYYGGGGGGGGGTTHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTTHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYWWYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYYYYYGGGGGGGGGTTOHKK.......................",
    "..KKHGYYYYYYGGGGGGTTTTTOHKK.......................",
    "..KKHGYYYYYYTTTTTTTTTTTOHKKKK.....................",
    "..KKHGYYYYYGGGGTTTTTTTTTHHKKKK....................",
    "..KKHGYYYYYGGGGGGGGGGTTOOHHHKKKKK.................",
    "..KKHGYYYYYGGGGGGGGOOOOOOOHHHKKKKKKKKK............",
    "..KKHGYYYYGGGGGGOOOOOOOOOOOHHHHHKKKKKKKKK.........",
    "..KKHGYYYYGGTTTTTTTGGGGGGGTOOOHHHHHHHKKKKKK.......",
    "..KKHGYYYYGGGGGGGGGYYYYGGGGGTOOOOOOOHHHHKKKK......",
    "..KKHGYYYGGGGGGGGGGGYYYYYYYYYYGGOOOOOOOOHHKKKK....",
    "..KKHGYYYGGGGGGGGGGGGGYYYYYYYYYWWWWWGGOOOOHKKKK...",
    "..KKHGYYGGGGGGGGGGGGGGGYYYYYYYYWWWWWWWWWGTOHHKKK..",
    ".KKKHGYYGGGGGGGGGGGGGGGGYYYYYYYYYYYWWWWWYGTOOHKK..",
    ".KKHOGYGGGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYGOOOKKK.",
    ".KKHTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYYTOOHKK.",
    ".KKHTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK.",
    "KKKHTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTOOKKK",
    "KKHOOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTOHKK",
    "KKHBBBBBBBGGGGGGGGGGGBBBBBGGGGGGGGGGGGGGGTTTBBBHKK",
    "KKHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBTTTTTTBBBBBBBBBHKK",
    "KKKBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBDDDDDDDDDDBKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBKK",
    ".KKDDDDDDDDDDDDDBBBBBDDDDDDKKDDDDKKDDDDKKDDDDDBKKK",
    ".KKDDDKKDDDKKDDDBKKKKBBDDDDKKDDDDKKDDDDKKDDDDBKKK.",
    ".KKDDDKKDDDKKDDDKKKKKKKBBBBKKBBBBKKBBBBKKBBBBKKK..",
    ".KKBBBKKBBBKKBBBKK..KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKK................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 4, 15, 19, 30) + .48 * pulse(t, 30, 34, 35, 40);
    rubber.rows.forEach((row, j) => {
      const y = rubber.y + j;
      for (let i = 0; i < row.length + 2; i++) {
        const x = rubber.x + i - 2;
        const rise = Math.round(Math.max(0, 32 - x) * .093 * lift);
        const fold = Math.round(Math.max(0, 1 - Math.abs(26 - y) / 7) * lift * 1.6);
        dot(x, y - rise, row[i - 2 + fold] || ".");
      }
    });
    return canvas;
  };
})();
return rainboot_16bit;
},
function(){
const hibiscus_16bit = (() => {
  // ハイビスカス　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", M: "#861133", E: "#ca1033", R: "#fb2d3f",
    P: "#ff6767", J: "#c13b13", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffaaa0"
  };

  const heart = { x: 17, y: 19, rows: [
    ".....EEE.....",
    "..MEEEMMMEM..",
    ".MEEEMMMMMEM.",
    ".EEEMMMMMMME.",
    "MEEEMMMMMMMEM",
    "MEEEMMMMMMMEM",
    "MMEEEMMMMMEMM",
    ".MMEEEMMMEMM.",
    ".MMMMEEEMMMM.",
    "..MMMMMMMMM..",
    ".....MMM....."
  ] };

  const style = { x: 22, y: 0, rows: [
    "..................KKK......",
    ".................KEEEK.....",
    "................KPPPRKKKK..",
    "..............KKKMRRRMEEEK.",
    ".............KOOOKRRRPPPRK.",
    ".............KYYYKKMKMRRRMK",
    "............KJYYYJKGYMRRRK.",
    "...........KOOYYYKGYGMEEEK.",
    "...........KYYYJKGOOOPPPRK.",
    "..........KJYYYJGYYYYMRRRMK",
    "...........KYYYOOJYYYJRRRK.",
    "............KJGYYYYYYKKMK..",
    "...........KMGJYYYJJK..K...",
    "..........KMGYGYYYKK.......",
    ".........KGYYGMKJK.........",
    "........KGYGGMK.K..........",
    ".......KGYGMMK.............",
    ".....KKGYGMMK..............",
    "....KMGYGMMK...............",
    "...KMGYGMMK................",
    "..KMGYGMMK.................",
    ".KMGYGMKK..................",
    "KMGYGMK....................",
    "KMGGMK.....................",
    "KMMMK......................",
    ".KKK......................."
  ] };

  const petal0 = { x: 5, y: -3, rows: [
    ".............KKKKK..........",
    "............KKKKKKKKK.......",
    "..........KKKKMMMKKKKK......",
    "......KKKKKKKMMEEMMMKKK.....",
    ".....KKKKKKMMEPPEEEEMKKK....",
    "....KKKMMMMEERPPPPPEEMKKK...",
    "....KKMEEEERRPPPPPPPEMKKKKK.",
    "...KKKEEERRRRPPPPPPPREMMKKKK",
    "..KKKMERPRRRPPPPPPPPPEMMMMKK",
    ".KKKMERPPPPRRRRRRRRRRREMMMKK",
    "KKKMMEPPPPRRRRRRRRRRRREEMMKK",
    "KKMMEPPIPRRRRRRRRRRRRREEEMKK",
    "KKMMRPPIPRRRRRRRRRRRRREEEMKK",
    "KKMERRPIPPRRRRRRRRRRRREEMMKK",
    "KKMEERPPPPRRRRRRRRRRREEEMKKK",
    "KKMMERRPPPPRRRRMRRRRREEMMKK.",
    "KKMMERRRPPPRRRRMRERRMEEMKKK.",
    "KKKMMERRRRPPRRRMMERMMEMMKK..",
    ".KKKMMEERRRPRRRMMEEMMEMKKK..",
    "..KKKMEEERRMRRRMMEMMEMMKK...",
    "...KKKKEEERRMMRMMMMMEMKKK...",
    "....KKKKEEEERMMMMMMMEMKK....",
    "......KKKMEEERMMMMMMMKKK....",
    ".......KKKMEEEEMMMMMMKK.....",
    "........KKKKMEEMMMMMKKK.....",
    ".........KKKKKMEMMMEKK......",
    "...........KKKKKEMMKKK......",
    ".............KKKKKMKK.......",
    "...............KKKKKK.......",
    ".................KKK........"
  ] };

  const petal1 = { x: 21, y: 2, rows: [
    "..........KKKK..............",
    "........KKKKKKKK............",
    "......KKKKKMMKKKKKK.........",
    ".....KKKKMMMMMMKKKKKKK......",
    ".....KKMMMEERRREEMKKKKK.....",
    "....KKKMMEERRPPRRREEMKK.....",
    "....KKMMERRPPPPPPPEEMKK.....",
    "....KKMMRRPPIIIPPPREMKKK....",
    "...KKKMERRPPPPPPPRREMKKKKK..",
    "...KKMERRPPPPPRPPRRRRMMKKKK.",
    "..KKKEERRPPPRRRRRRPPRRRMMKK.",
    "..KKMEERRPPRRRRRRRPPPPPEMKK.",
    "..KKMEERPPRRRRRRRRRPPPPEEKKK",
    "..KKEERMPRRRRRRRRRRPPPPEEMKK",
    ".KKKEEMMRRRRRRRRRRRRPPPPEMKK",
    ".KKMEEMMRRRRRRRRRRRRPPPPEMKK",
    ".KKMEMMMRRMMMRRRRRRRPPPPEKKK",
    ".KKEEMMMMMMMRERRRRRRRPPEMKK.",
    ".KKEMMMMMMEEERRRRRRRRPEEKKK.",
    "KKKEMMMMMMEERRRRRRRRREEKKK..",
    "KKMMMMMMMMMMMMRRRRRREEMKK...",
    "KKEMMMMMMMMEEEERRREEEMMKK...",
    "KKMMMEEEEEEEEEEEEEEEEMMKK...",
    "KKKKKKKMMMMMMMMEEEEEMMMKK...",
    ".KKKKKKKKKKKKKKMMMMMKKKKK...",
    "......KKKKKKKKKKKKKKKKKK....",
    "..............KKKKKKK......."
  ] };

  const petal2 = { x: 21, y: 21, rows: [
    ".......KKKKKKKKKKK.........",
    ".KKKKKKKKKKKKKKKKKKKKKK....",
    "KKKKKKKKMEEEEEEEEKKKKKKK...",
    "KKMMMEEEEEEEEEEEEEEMMMKKK..",
    "KKEMMMMMMMEEERRRRRREEMMKKK.",
    "KKMMMMMMMMMMMRRRRRRREEEMKK.",
    "KKKEMMMMMMMRRPPPPPPPRREMKKK",
    ".KKMMMMMMMRRRRPPPPPPPRREMKK",
    ".KKMEMMMMMMRRRRRPPPIPPREMKK",
    ".KKMEMMMEMMRRRRRRRPPIPREMKK",
    ".KKMMEMMEEMMRRRRRRRPIPPEMKK",
    ".KKKMEMMREEMRRRRRRRPPPPEMKK",
    "..KKMEEMRRRRRRRRRRRPPPPEMKK",
    "..KKMMEMRRRRRRRRRRRPPREEMKK",
    "..KKMMEERRRRRRRRRRRRREEEMKK",
    "..KKMMEERRRRRRRRRRPRREMMKKK",
    "..KKMMEERRRRRRRRPPPRRMKKKK.",
    "..KKMMMERRRRRRRPPPPPEMKKK..",
    "..KKMMMEERRRRPPPPPPPMMKK...",
    "..KKKMMEERRRPPPPPPPPMKKK...",
    "...KKKMMEEEERPPPPPEEMKK....",
    "....KKMMMMMEEEPPEEEMKKK....",
    "....KKKMMMMMMMEEEMKKKK.....",
    ".....KKKKKKKKMMMKKKKK......",
    "......KKKKKKKKKKKKK........",
    "............KKKKK.........."
  ] };

  const petal3 = { x: 4, y: 22, rows: [
    "..................KKK.......",
    "................KKKKKK......",
    "..............KKKKKMKKK.....",
    "............KKKKKMMMMKK.....",
    "..........KKKKKMMMMMEKKK....",
    "........KKKKKMMEMMMMEMKK....",
    "......KKKKKMMMEMMMMMEEKKK...",
    "....KKKKKMMMMEMMMMMMMEMKK...",
    "...KKKKMMMMEEMMMMMMMMEEKKK..",
    "..KKKMMMMEEEMMMMMMMMMEEMKK..",
    "..KKMMMEEEEMMREEMMRMMEEMKKK.",
    ".KKKMEEEEERRRREMMRRMMEEEMKK.",
    "KKKMMEEERRRRRREMRRRRMREEMKK.",
    "KKMMMEERRRRRRRMRRRRRPREEEKK.",
    "KKKMMERRRRRRRRRRRRRRPRREEKK.",
    ".KKMMERRRRRRRRRRRRRRPRREEKKK",
    ".KKKMEPRRRRRRRRRRRRPPPREEMKK",
    "..KKMEPPPRRRRRRRRRRPPPRREMKK",
    "..KKMEPPPPRRRRRRRRRPPPRREMKK",
    "..KKMEPPPPPRRRRRRRPPPPRREMKK",
    "..KKMEEPPPPPPRRRRRPPIPREEMKK",
    "..KKMMEEPPPPPPRPPPIIPRREEKKK",
    "..KKKMMEPPPPPRRPPPPPPREEMKK.",
    "...KKKMMEPPRRRRRPPPPREMMKKK.",
    "....KKKMMMMMMMEEPPREMMMKKK..",
    ".....KKKMMMKKKMEEEMMMKKKK...",
    "......KKKKKKKKKMMMKKKKKK....",
    ".......KKKKK.KKKKKKKKK......",
    "..............KKKKK........."
  ] };

  const petal4 = { x: -4, y: 9, rows: [
    "..........KKKK................",
    ".........KKKKKKK..............",
    "........KKKMMKKKKK............",
    "........KKMMMMMKKKK...........",
    "......KKKKMMMMMMMKKK..........",
    "....KKKKKMEEEEEMMMKKK.........",
    "...KKKKMEEEEEEEEMMMKKK........",
    "..KKKMEEEPPRRREEEMMMKKK.......",
    "..KKMEEPPPPRRRRREEEMMKKK......",
    ".KKKMEPPPPRRRRRRREEEMMKKK.....",
    ".KKMEEPPPPRRRRRRRMEEEMMKKK....",
    "KKKEEPPPPPRRRRRRRRMMEEEMKKK...",
    "KKMEPPPPPRRRRRRRRREMMMEEMKKK..",
    "KKKMRPPPPRRRRRRREEEEMMMMEMKKK.",
    ".KKMERPPRRRRRRRMMMMMMMMMMMEKKK",
    ".KKKMRRPRRRRRRRRRMMMMMMMMMMMKK",
    "..KKMERRRRRRRRRRRRRMMMMMMMEKKK",
    ".KKKMERRPRRRRRRRRRRMMMMMEEKKK.",
    ".KKMEERPPPRRRRRRRRRMMMEEMKKK..",
    ".KKMERPPPPPRRRRPPPMMREEMKKK...",
    ".KKKMRRPIPPPPPPPPRREEEKKKK....",
    "..KKMERPPIIPPPPRRREEEKKKK.....",
    "..KKKMERPPPPPPRRREEMKKK.......",
    "...KKKMERRPPRRREEEMKKK........",
    "....KKMMEEERRREEMKKKK.........",
    "....KKKMMMEEMMMMKKKK..........",
    ".....KKKKMMMMMMKKK............",
    "......KKKKKMMKKKK.............",
    "........KKKKKKKK..............",
    "..........KKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave = t * Math.PI / 32;
    const petals = [petal0, petal1, petal2, petal3, petal4];
    for (let i = 0; i < petals.length; i++) {
      const open = .97 + Math.sin(wave + i * .81) * .047;
      stretch(petals[i], 23, 24, open, open);
    }
    paint(heart);
    bend(style, (j, y) => (24 - y) * Math.sin(wave + .45) * .119);
    return canvas;
  };
})();
return hibiscus_16bit;
},
function(){
const daisy_16bit = (() => {
  // ヒナギク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#5a5886", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#ffec74", I: "#ffdf9e", F: "#fff2ce",
    V: "#12482e", N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const stem = { x: 14, y: 17, rows: [
    "..KKKK......",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVVVVK.....",
    ".KVUUVK.....",
    ".KVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUK......",
    "KVVUUVK.....",
    "KVVUUVK.....",
    "KVVUUVK.....",
    ".KVUUVK.....",
    ".KVUUVVK....",
    ".KVVLVVK....",
    ".KVVVLVK....",
    "..KVVLVVK...",
    "..KVVVLVK...",
    "...KVVLVVK..",
    "....KVVLVVK.",
    "....KVVLVVK.",
    ".....KVVLVVK",
    ".....KVVVVK.",
    "......KVKK..",
    ".......K...."
  ] };

  const leaf = { x: 17, y: 31, rows: [
    "...........KKKKKKKKK.",
    ".........KKVVVVVVVVVK",
    ".......KKVVVVVNUUUNVK",
    "......KVVNNUUULLUNVK.",
    ".....KVVNNUULLLLUNVK.",
    "....KVVNNUULLLLUNVK..",
    "...KVVNNULLLLUUNVVK..",
    "...KVNULLLLLUNNVVK...",
    "..KVNULLLLNNNNNVK....",
    ".KVNUULLNNNNNNVK.....",
    "KVNUUNNNNNNNVVK......",
    ".KVVVNNNNNVVKK.......",
    ".KVVVVVVVKKK.........",
    "..KKKKKKK............"
  ] };

  const pollen = { x: 9, y: 9, rows: [
    ".......KKKKK.......",
    ".....KKJJJJJKK.....",
    "....KOOGGGGGJJK....",
    "...KOGGGYYYGGGJK...",
    "..KOGYYYYYYYGGGJK..",
    ".KOGYFFFYYYYYIIGJK.",
    ".KGGYFFFYYYYGIIGGK.",
    "KOGYYYYYYYGGGGGGGHK",
    "KHGGGYYYGGGGGGGGGHK",
    "KHOGGGGGGGGOOGGGJHK",
    ".KHOGGGGGGGOOGGJHK.",
    ".KHHOGGOOGGGGGJHHK.",
    "..KHHOOGGGGGJJHHK..",
    "...KHHHJJJJJHHHK...",
    "....KHHHHHHHHHK....",
    ".....KKHHHHHKK.....",
    ".......KKKKK......."
  ] };

  const blossom = { x: -3, y: -4, rows: [
    "..................KKKKKKK..................",
    "..............KKKKKKKKKKKKKKK..............",
    "............KKKKKKKBBABBKKKKKKK............",
    "..........KKKKKBKKBAWWWABKKBKKKKK..........",
    ".........KKKKAWAABAWWWWCABAAWAKKKK.........",
    ".........KKBWWWWABBWWWWCBBWWWWWBKK.........",
    "......KKKKKBWWWWCABWWWWCBWWWWWWBKKKKK......",
    ".....KKKKKBAWWWWWCBWWWWCCWWWWWCABKKKKK.....",
    "....KKKBBABBWWWWWCBBWWCCCWWWWWCBAABBKKK....",
    "....KKAAWCCBWWWWWCCBWWCBCWWWWCBWWWWAAKK....",
    "...KKKAWWWWCCWWWWCCBWCCBCWWWCBCWWWWWAKKK...",
    "...KKBWWWWWWBCWWCCABCCABCWCCBCWWWWWWWBKK...",
    "...KKBWWWWWWCBCWCCABCAABCCCBBCWWWWWWCBKK...",
    "..KKKKAWWWWWWCBACAABAAABAAABCWWWWWCCAKKKK..",
    ".KKKKABWWWWWWCABAAABBAABAABBCCCCCCCBAAKKKK.",
    ".KKBAACBCCWWWCAABAABBABBAABCCCCCBACWWCABKK.",
    "KKKAWWCCCBBCCCAAAKABKBKBAKBAAABBACWWWWWAKKK",
    "KKAAWWWWWCCBBBBAABKKKKKKKBAAABBCCWWWWWWWAKK",
    "KKBWWWWWWWCCAABBBBKKKKKKKBBBBACCWWWWWWWWBKK",
    "KKBAWWWWWWCCCAABKKKK...KKKKBAAACCCWWWWCABKK",
    "KKKBAWWWWWWCCAAABKK.....KKBAAABBBBCCAAABKKK",
    ".KKKKBWWWCAABBBKKKK.....KKKKBBBAACCWWBKKKK.",
    "KKKBAAAABBBBBAAABKK.....KKBAAACCWWWWWWABKKK",
    "KKBAACWWWCCCAAABKKKK...KKKKBAAACCWWWWWWABKK",
    "KKBWWWWWWWWCCABBBBKKKKKKKBBBBAACCWWWWWWWBKK",
    "KKAAWWWWWWCCABBAABKKKKKKKBAABBBBCCWWWWWWAKK",
    "KKKAWWWWWCCBBAAAAKABKBKBAKBAACCCBBCCWWWAKKK",
    ".KKBACWWCABCCCCCBAABBABBAABAACWWWCCBCCABKK.",
    ".KKKKAAACCCCCCCABAABBABBAAABACWWWWWWBAKKKK.",
    "..KKKKACCWWWWWCBAAABAAABAACABCCWWWWWAKKKK..",
    "...KKBAWWWWWWWABACCBAACBAACWABCWWWWWWBKK...",
    "...KKBWWWWWWWCBCCWCBACCABCCWWCBWWWWWWBKK...",
    "...KKKAWWWWWWBCWWWCBCCWCBCCWWWCCWWWWAKKK...",
    "....KKAAWWWWBCWWWWCBCWWWACWWWWWBCCWAAKK....",
    "....KKKBAAABACWWWWCBCWWWCBWWWWWABAABKKK....",
    ".....KKKKKBACWWWWWCCWWWWWBCWWWWABKKKKK.....",
    "......KKKKKBCWWWWWBCWWWWWBCWWWWBKKKKK......",
    ".........KKBWWWWWABCWWWWABACWWWBKK.........",
    ".........KKKBWWAABAAWWWWABAAWWBKKK.........",
    "..........KKKKBBKKBAWWWABKKBBKKKK..........",
    "...........KKKKKKKKBBABBKKKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKK.............",
    "..................KKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const breeze = Math.sin(t * Math.PI / 30);
    const swing = Math.round(3 * breeze);
    bend(stem, (j, y) => (48 - y) * breeze * .097);
    bend(leaf, (j, y) => (42 - y) * Math.sin(t * Math.PI / 30 - .73) * .21 + breeze * .65, Math.round(breeze));
    paint(blossom, swing);
    paint(pollen, swing);
    return canvas;
  };
})();
return daisy_16bit;
},
function(){
const lily_16bit = (() => {
  // ユリ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271c31", S: "#8189b7", C: "#d8e3ff", W: "#fffffa",
    J: "#802f1a", O: "#ef7214", T: "#ffab1a", Y: "#f1fb80",
    I: "#ffdf55", V: "#413020", N: "#18733a", U: "#39ad32",
    L: "#91df38"
  };

  const stem = { x: -1, y: 20, rows: [
    ".K........................",
    "KNK.......................",
    "KNNK......................",
    "KNUNK.....................",
    ".KUUNKK...................",
    ".KNUUNNK............K.....",
    ".KNUUUNNK..........KVKK...",
    ".KNNUUUNNK........KVVVVKK.",
    "..KNUUUUNNK......KVVVVVVVK",
    "..KNUUUUUNNK....KVVVVVVVK.",
    "..KNNUUUUUNK...KVVVVVVVK..",
    "...KNUUUUUNNK.KVVVVVVVK...",
    "...KNNULUUUNNKVVVVVVVK....",
    "....KNUULUUNNVVVVVVVK.....",
    ".....KNUULUUNNVVVVVK......",
    ".....KNNULUUNNUUVVK.......",
    "......KNNULUNNUUVK........",
    "......KNNNNUUNUVK.........",
    ".......KNNNNUNUVK.........",
    "........KVNNNNVK..........",
    "........KVVLNNVK..........",
    ".......KVVVLUVK...........",
    "......KVVVLUUVK...........",
    "......KVVUUUVK............",
    ".....KVVVUUVVK............",
    ".....KVVUUUVK.............",
    "....KVVVUUVVK.............",
    "....KVVUUUVK..............",
    ".....KVUUVVK..............",
    ".....KVVVVK...............",
    "......KKKK................"
  ] };

  const back = { x: 3, y: -1, rows: [
    "........KKKK...............................",
    "......KKKKKKKKKK.......................KKK.",
    "....KKKKKSSKKKKKKKK..................KKKKKK",
    "..KKKKKSSSCCSSSKKKKK..............KKKKKKSKK",
    ".KKKKSSSCCCCCCCSSSKKK.........KKKKKKKKSSSKK",
    "KKKSSSCCCCWWWCCCCSSKK......KKKKKKKKSSSCCSKK",
    "KKSSCCCWWWWWWWCCCCSKKK....KKKKKSSSCCCCCCSKK",
    "KKKKSSCCCWWWWWWWCCSSKKK...KKSSSCCCCCCWCSKKK",
    ".KKKKKSSCCCWWWWWWCCSSKKK.KKKSSCCCCCWWCCSKK.",
    "...KKKKSSCCCWWWWWCCCSSKK.KKSCCCCCWWWWCCSKK.",
    ".....KKKSCCCWWWWWWCCCSKKKKKCCCCWWWWWCCSSKK.",
    "......KKSSCCCWWWWWCCCSSKKKCCCWWWWWWCCCSKKK.",
    "......KKKSCCCWWWWWWCCCSKKCCCWWWWWWWCCSSKK..",
    ".......KKSCCCWWWWWWCCCSKKCCCWWWWWWCCSSKKK..",
    ".......KKKSCCCWWWLWWCCSKCCCWWWWWWCCSSKKK...",
    "........KKSCCCWWWLWWCCSKCCWWWWWWCSSSSKK....",
    "........KKSCCCWWWLWWCCSCCCWWWWWCSSSSKKK....",
    "........KKSCCCWWLLWWCCSCCWWWWCCCSSSKKK.....",
    ".......KKKSCCCWWLLWWCCCCWLWWCCCSSSSKK......",
    ".......KKSSCCCWWLLLWCCCWLLWCCCCSSSKKK......",
    ".......KKSSCCCWWLLLWCCCLYWCCCCSSSSKK.......",
    ".......KKSSCCCWWLLLWCLYYYCCCCCSSSKKK.......",
    ".......KKSSSCCWLLLLWYYYYLCCCCSSSSKK........",
    ".......KKSSSCCWLLLLYYYYYCCCCCSSSKKK........",
    ".......KKKSSCCCLLLLYYYYLCCCCSSSSKK.........",
    "........KKSSCCCLLLYYYYYLSSSSSSSKKK.........",
    "........KKSSCCCLLYYYYYLSSSSSSSKKK..........",
    "........KKSSCCLLLYYYLLLSSSSSKKKK...........",
    "........KKKSCCLLYYLLLSSSSSSKKKK............",
    ".........KKSCSLLLSSSSSSSSSKKK..............",
    ".........KKSSSSSSSSSSSSSKKKK...............",
    ".........KKKKKSSSSSSSSSKKKK................",
    "..........KKKKKKKKSSSKKKK..................",
    ".............KKKKKKKKKKK...................",
    ".................KKKKK....................."
  ] };

  const left = { x: -1, y: 9, rows: [
    "..........KK............",
    "......KKKKSSKK..........",
    "....KKSSSSSSSSKK........",
    "...KSSSCCCWWCCSSK.......",
    "..KSSSCWWWWWWWCSSK......",
    "..KSCWWWWWWWWWWWSSK.....",
    ".KSCCCCCWWWWWWWWWSK.....",
    "KSSSSSCCCCCWWWWWWCSK....",
    ".KKKKKKSSCCCWWWWWWCSK...",
    ".......KSSCCCWWYWWCCK...",
    "........KKCCCCWWYWWCSK..",
    "..........KCCCCWYWWCCK..",
    "..........KSCCCCWYWWCSK.",
    "...........KSCCCCYWWCSK.",
    "...........KSSCCCCYCCSK.",
    "............KSCCCCYCCCK.",
    "............KSSCCCCYCCSK",
    ".............KSSCCCCCSSK",
    "..............KSSCCCCSSK",
    "...............KSCCCSSSK",
    "................KSCSSSK.",
    ".................KSSKK..",
    "..................KK...."
  ] };

  const right = { x: 19, y: 14, rows: [
    "..................KKK...........",
    "................KKSSSKKKK.......",
    "..............KKSSCCCSSSSKK.....",
    "............KKSSCCCWWWWCCSSK....",
    "..........KKSCCWWWWWWWWWWCCSK...",
    ".........KSCCCWWWWWWWWWWWWWCK...",
    "........KSCCCWWWWWWWWWWCCCCCCK..",
    ".......KSSCCWWWWWWWCCCCCSSCCCSK.",
    "......KSSCWWWWLLWCCCCCSSSSSSCCK.",
    ".....KSSCWWWLLWWCCCCSSSSKKKKSSSK",
    "....KSSSWWLLWWWCCCSSSSKK....KKK.",
    "...KSSSWLLWWWCCCCCSSKK..........",
    "..KSSSLLCCCCCCCCCSSK............",
    ".KSSSSCCCCCCCCCCSSK.............",
    "KSSSSCCCCCCSSSSSKK..............",
    "KSSSSSSSSSSSSSSK................",
    ".KSSSSSSSSSSSSK.................",
    ".KSSSSSSKKKKKK..................",
    "..KKKKKK........................"
  ] };

  const stamens = { x: 16, y: -1, rows: [
    "...........V...............",
    "..........VTV..............",
    ".........VTTTV.............",
    ".........VTTTV.............",
    "........VJTTTJV............",
    "........VJTTTJV............",
    "........VJTTTJV............",
    "...VVV...VJTJV..VVV........",
    "..VTTTV..VJJJV.VOOOV.......",
    "..VTTTV.VNLJV.VIIIIIV......",
    ".VJTTTJVVNLV.VJIIIIIJV.....",
    ".VJTTTJVNVLV..VIIIIIVVVV...",
    ".VJTTTJVNLV...VNJJJVVOOOV..",
    "..VJJJVVNLV..VNVYVVVTTTTTV.",
    "..VNJVVNLV..VNVYV.VJTTTTTJV",
    "..VNYVVNLV..VNYV..VVTTTTTV.",
    ".VNYV.VNLV.VNVYV.VNNVJJJV..",
    ".VNYVVNLV.VNVYV.VNVLLVVV...",
    ".VNYVVNLV.VNYV.VNVLVV......",
    ".VNYVVNLVVNVYVVNVLV........",
    ".VNYVNLV.VNYVVNLLV.........",
    ".VNYVNLVVNYVNNLVV..........",
    ".VNYVLVVNYVNVLV............",
    ".VNYNLVVNYNVLV.............",
    "VNYVNLVNYNLLV..............",
    "VNYNLVNYNLVV...............",
    "VNYNLVNYLV.................",
    "VNYLVNYLV..................",
    ".VNLNLVV...................",
    ".VNVLV.....................",
    "..V.V......................"
  ] };

  const front = { x: 14, y: 22, rows: [
    ".............KKKKKK...........",
    ".......KKKKKKSSSSSSKK.........",
    "......KSSSSSSCWWWCCSSKKK......",
    ".....KSSCCCCWWWWWWWCCSSSKK....",
    "...KKSCCCWWYYYWWWWWWWCCSSSK...",
    "..KSSCCYLYYWWWWWWWWWWWWCCSSK..",
    ".KSCYYLLCWWWWWWWWWWWWWWWCCSK..",
    "KSCWLLWWCCCCWWWWWWWWWWWWWCCSK.",
    ".KLLWWWWWCSCCCCCCCCCCWWWWCCSK.",
    "..KSCWWWWCCSSSSCCCCCCCCWWWCCSK",
    "..KSSWWWWWCSKSSSSSSSCCCCCWWCSK",
    "...KSCWWWWCSKKKKKSSSSSSSCCCCSK",
    "...KSSCWWWWSSK...KKKKSSSSCCCSK",
    "....KSCWWWWCSK.......KKKKSCCSK",
    "....KSSCWWCCSK...........KSCSK",
    ".....KSCWWCSSK............KSSK",
    ".....KCCWCSSK..............KSK",
    "....KSCCCSSK................K.",
    "...KSCCCSSK...................",
    "..KSSSSSSK....................",
    "...KKSSSK.....................",
    ".....KKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const open = .5 - Math.cos(a) * .5;
    paint(stem);
    bend(back, (j, y) => open * (y - 25) * .065);
    stretch(left, 20, 27, 1 + open * .11, 1 - open * .04);
    stretch(right, 23, 27, .94 + open * .08, 1 - open * .055);
    bend(stamens, (j, y) => (25 - y) * Math.sin(a + .3) * .085);
    stretch(front, 15, 28, .96 + open * .065, 1 + open * .12);
    return canvas;
  };
})();
return lily_16bit;
}
]);
