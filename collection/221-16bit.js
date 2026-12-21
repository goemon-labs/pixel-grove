window.pixelBatch("221-16bit",[
function(){
const ballerina_16bit = (() => {
  // 白鳥の踊り子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc", s: "#f39964",
    t: "#ffdab3"
  };

  const toe = { x: 22, y: 29, rows: [
    "..KKKKK....",
    ".KtttttK...",
    ".KtttttK...",
    ".KtttttK...",
    ".KtFFttK...",
    ".KtFFttK...",
    ".KtFFttK...",
    ".KtFFttK...",
    ".KtFFttK...",
    ".KtFFttK...",
    ".KtFFtrtK..",
    ".KtFrrttK..",
    ".KrrFFttK..",
    "KrttFFttK..",
    ".KKtFFttK..",
    "..KrrrttK..",
    "..KpprrrrK.",
    "..KppprrrK.",
    "..KtpprrrK.",
    "..KtppprrK.",
    "..KtrppprrK",
    "..KtrrpprrK",
    "..KttrppprK",
    "...KKrrpprK",
    "....KrrrrrK",
    ".....KKKKK."
  ] };

  const leg = { x: 6, y: 31, rows: [
    "...................KKKKKK.",
    ".................KKttttssK",
    "...............KKttttttssK",
    ".............KKttttttttssK",
    "..........KKKttttttttssssK",
    ".......KKKtttttttttssssssK",
    "......KppppttttttssssssKK.",
    "....KKpppppttttssssssKK...",
    "...KtpppppptsssssssKK.....",
    "...KpppppppssssssKK.......",
    ".KKpppppppssssKKK.........",
    "KrrrpppppsssKK............",
    "KrrrrpppssKK..............",
    "KrrrrrpKKK................",
    "KprrrrrK..................",
    "KpprrrrrK.................",
    ".KKKrrrrK.................",
    "....KrrrK.................",
    ".....KKK.................."
  ] };

  const dress = { x: 4, y: 14, rows: [
    ".................KKKKKKKK.................",
    "................KKKKKKKKKK................",
    "...............KKKWWWWWnKKK...............",
    "..............KKKWWWWWWWnKKK..............",
    ".............KKKWWWWWWWWWnKKK.............",
    ".............KKWWWWWWWWWWWnKKK............",
    "............KKKWWWWWWWWWWWnnKK............",
    "............KKWWWWWWWWWWWWWnKKK...........",
    "............KKWWWWWWWWWWWWWndKK...........",
    "............KKWWWWWWuuuWWWWndKK...........",
    "............KKdWWWWuuuuuWWnndKK...........",
    "...........KKKrrrrmuuuuumrrndKK...........",
    ".........KKKKKrrrrmuuuuumrrndKK...........",
    "........KKKKaarrrrmmuuummrrdKKK...........",
    ".......KKKaaddddnnnmmmmmnnndKKKKK.........",
    ".....KKKKaadddnnWWnnmmmnWWnnddKKKKK.......",
    "....KKKKadddnnnWWWnnnnnnWWWnndddKKKKK.....",
    "..KKKKadddnnnnWWWnnnnnnnnWWWnnndddKKKKK...",
    ".KKKKaddnnnnnWWWnnnnnnnnnnWWnnnnddddKKKKK.",
    "KKKaddnnnnnnWWWdnnnnnnnnndWWWnnnndddddKKKK",
    "KKaddddnnnnnWWddddnnnnnndddWWddnnndddddaKK",
    "KKKadddddnnddddddddnnnnddddddddddddaaaaKKK",
    ".KKKKadddddddddaaadddndddddddaaaaaaaaaKKK.",
    "..KKKKaadddaaaaaaaaaaaddddaaKKKKaaaaaKKK..",
    "....KKKaaaaaaKKKKaaaaaaaaaKKKKKKKKKKKKK...",
    ".....KKKKaaKKKKKKKKKKaaaKKKKK..KKKKKKK....",
    "......KKKKKKKK..KKKKKKKKKKK...............",
    "........KKKK........KKKKK................."
  ] };

  const hair = { x: 5, y: -4, rows: [
    ".........K..........................",
    ".....KKKKCK.........................",
    "...KKJJJJCCK........................",
    "..KTTTTTTCCK...KKKKKKK..............",
    ".KTTTTTTTCCCKKKJJJJHHHKKK...........",
    "KCCCCTTTTCCCCOOOOHHHHHHHHKKK........",
    "KTCCCCCCCCCCCOOHHHHHHHHHHHHHKK......",
    "KTTCCWWCCCCCCCHHHHHHHHHHHHHHHHK.....",
    "KTTTTWWWWCCCCCHHHTTJJJHHHHHHHHHK....",
    "KHTTCCWWWWCCCCCHTTTJJJHHHHHHHHHK....",
    "KCCCCCCCWWcccCTTTTJJJJHHtHHHHHHHK...",
    ".KHCCCCCCcccccTTTJJJJHHttHHHHHHHHK..",
    "..KHHCCCacccccaJJJJJHHHtttHHHHHHHK..",
    "...KHHHCacccccaJJJHHHHttttttHHHHHHK.",
    "....KHHHaacccaaJJHHHHtttttttttHHHHK.",
    "....KHJOHaaaaaJJHHtttttttttttttttHHK",
    "....KHJOHHaaaJHHttttttttttttttttttK.",
    "....KHJHHHHHHHHtttttttttttttttttttK.",
    ".....KHHHHHHHHHtttKKKtttttttttKKKtK.",
    ".....KHJHHHHHYttttKKKKKKttttKKKKKsK.",
    "......KHJHHHYYYtttttKKKKttttKKKttK..",
    "......KHHJJYYYYYtPPPPttttttttttttK..",
    ".......KHHJJYYYttPPPPtttttttttttsK..",
    "........KHHHJYssttttttttRRRttttsK...",
    ".........KKHHHssstttttttttttttsK....",
    "...........KHHHssstttttttttttsK.....",
    "............KKKKHsssstttttssKK......",
    "................KKKKsssssKKK........",
    "....................KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 18, 1, 1);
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
    const t = frame % 48;
    const stretch = (1 - Math.cos(t * Math.PI / 24)) / 2;
    const y = -Math.round(2 * stretch);
    paint(toe);
    tilt(leg, 25, 33, 0.82 * stretch, -Math.round(5 * stretch), y);
    for (const side of [-1, 1]) {
      const shoulder = 25 + side * 6;
      const elbow = 25 + side * (24 + 8 * stretch);
      const hand = 25 + side * (23 - 18 * stretch);
      for (const r of [3, 2]) {
        for (let j = 0; j <= 42; j++) {
          const u = j / 42;
          const v = 1 - u;
          const x = Math.round(v * v * shoulder + 2 * u * v * elbow + u * u * hand);
          const h = Math.round(v * v * 22 + 2 * u * v * (23 - 17 * stretch) + u * u * (14 - 19 * stretch));
          disk(x, h + y, r, r === 3 ? "K" : "t");
        }
      }
    }
    paint(dress, 0, y);
    tilt(hair, 25, 20, -0.12 * stretch, 0, y);
    return canvas;
  };
})();
return ballerina_16bit;
},
function(){
const lavaimp_16bit = (() => {
  // 溶岩の小鬼　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const imp = { x: 2, y: -3, rows: [
    "...KKK...................................KKK..",
    "..KKKKK.................................KKKKK.",
    "..KKHKKK..............................KKKKHKK.",
    "..KKOHKKK............................KKKKHHKK.",
    ".KKKOOHKK...........KKKKKKK.........KKKHHOHKK.",
    ".KKHOOOKKKK...KKKKKKKKKKKKKKKKK...KKKKHHOOHKKK",
    ".KKHOOOOKKKKKKKKKKKKKDDDDDKKKKKKKKKKKHHOOOHHKK",
    ".KKHOOOOHHKKKKKDDDDDDDDDDDDDDDKKKKKHHOOOOHHHKK",
    "KKKHOOOOOHHHHDDDDDBBBBBBDDDDDDDDDDHHOOOOOHHHKK",
    "KKHHOOOOOOOOHHHHBBBRRBBBBBDDDDDDDHHOOOOOOHHHKK",
    "KKHHHOOOOOOOOOOHHHBRRRBBBBBBDDDDDDOOOOOOHHHHKK",
    "KKKHHHHOOOOOOOHHHBBBRRRRBBBBBBDDDDHOOOOOHHHKKK",
    ".KKKHHHHHOOOOHHHBBBBBRRRRBBBDDDDDDDHOOOHHHKKK.",
    "..KKKHHHHHHOHHBBBBBBBBBRRRDDDDDDDDDDHOHHHHKK..",
    "...KKDDHHHHHHBBBBBBBDDDRRRDDDDDDDDDDDHHHHKKK..",
    "...KKDDBHHHHBBBBDDDDDDDRRDDDDDDDDDDDDHHHKKKK..",
    "...KKDBBBHBBKKDDDDDDDDRRRDDDDDDDDDDDDDKKKDKKK.",
    "...KKDBBBBBBKKKKKDDDDRRRDDDDDDDDDDDDKKKKKDDKK.",
    "...KKDDBBBBBBGGKKKKKKRRDDDDDDDDDDDKKKKYKKDDKK.",
    "...KKDDBBBBBDKGGGGGKKKKKDDDDDDDDKKKKYYYKKDDKK.",
    "...KKDDDBBBBDKKGGGGGGGGKKKDDDDDKKKYYYYYKDDDKK.",
    "...KKDDDBBBDDDKKGGGGGGGGGKDDDDDKYYYYYYKKDDDKK.",
    "...KKDDDDBBDDDKKKGGGGGGGKKDDDDDKKYYYYYKKDDKKK.",
    "...KKDDDDBDDDDKKKKGGGGGGKKDDDDDKKYYYYYKKDDKK..",
    "...KKDDDDDDDDDDKKKKKGGGKKKDDDDDKKKKKKKKKDDKK..",
    "...KKDDDDDDDDDDKKKKKKKKKKKDDDDDKKKKKDDDDDDKK..",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "...KKKDDDDDDDDDDDDDDDKKKKKKKKKKKKKKDDDDDDKKK..",
    "....KKKKDDDDDDDDDDDDDFFFFKKKKKKFFFFDDDDDKKK...",
    ".....KKKKDDDDDDDDDDDDKFFFKKKKKKFFFKDDDKKKK....",
    "....KKKDDDDDDDDDDDDDDDFFDDDDDDDDFFDDDDKKK.....",
    "....KKDDDDDDDDDDDDDDDDDFDDDDDDDDFDDDDDDKK.....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKKDDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDKK....",
    ".....KKDDDDDDDDBBBBBBBBBBBBBBBBBBDDDDDDDKKK...",
    ".....KKDDDDDDDDBBBBBBBBBBBBBBBBBBBDDDDDDDKK...",
    ".....KKDDDDDDDDBBBBBBBBBBBBBRRBBBBDDDDDDDKKK..",
    ".....KKKDDDDDDDBBBBBBBBBBBBRRRBBBBDDDDDDDDKK..",
    "......KKDDDDDDDBBBBBBBBBBBRRRBBBBDDDDDDDDKKK..",
    "......KKDDDDDDDBBBBBBBBBBRRRBBBBBDDDDDDDDKK...",
    "......KKDDDDDDDBBBBBBBBBRRRBBBBBBDDDDDDDKKK...",
    "......KKKDDDDDDBBBBBBBBRRRBBBBBBBDDDDDDDKK....",
    ".......KKDDDDDDDDDDBBBRRRBBBBBBBDDDDDDDKKK....",
    ".......KKDDDDDDDDDDDDDRRRDDBBBBBDDDDDDKKK.....",
    "......KKKDDDDDDDDDDDDDDRRDDDDDDDDDDDDDDKKK....",
    ".....KKKDBDDDDDDDDDDDDDRRRDDDDDDDDDDDRRDKKK...",
    ".....KKKBBDDRRDDDDDDDDDDRRDDDDDDDDDDRRRDKKK...",
    ".....KKKBBDDRRRDDDDDDDDDRRRDDDDDDDDRRRBDKKK...",
    ".....KKKBBBBDRRRDDDDDDDDDRRDDDDDDBBRRBBDKKK...",
    ".....KKKBBBBBBRRDDDDDDDDDDDDDBBBBBRRRBBDKKK...",
    ".....KKKBBBBBBRRRBBDDDDDDKKBBBBBBRRRBBBDKKK...",
    ".....KKKDBBBBBBRRRDDKKKKKKKDBBBBBRRBBBDDKKK...",
    ".....KKKKDBBBBBBRRDKKKKKKKKKDBBBBBBBBDDKKKK...",
    "......KKKKDDDDDDDDKKKK...KKKKDDDDDDDDDKKKK....",
    ".......KKKKKKKKKKKKKK.....KKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKK.......KKKKKKKKKKKKK......",
    ".........KKKKKKKKKK.........KKKKKKKKKKK......."
  ] };

  const fist = { x: 0, y: 26, rows: [
    ".....KKKKKKKK.......",
    "....KEEEEEEEEK......",
    "...KEMMPPMMPPEK.....",
    "..KERMMRRMMRREEK....",
    ".KERRMMRRMMRRREEK...",
    "KMRRRMMRRMMRRRRRRK..",
    "KMRRRMMRRMMRROOORRK.",
    "KMRRRMMRRMMHOOOOORHK",
    "KMRRRRRRRMMHOOOOORHK",
    "KMRGGRRRRRRHOOOOORHK",
    "KMRGGGRRRRRHOOOOORHK",
    "KMERGGGRRRRHROOORRHK",
    ".KMERGGYYYYYYRRRRHK.",
    "..KMERGYYYYYYHHHHK..",
    "...KMEEEEEEEEMKKK...",
    "....KMMMMMMMMK......",
    ".....KKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const hit = [0, 1, 4, 9, 10, 10, 9, 8, 6, 4, 2][t - 8] || 0;
    imp.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = row[i] === "R" && hit >= 8 ? "Y" : row[i];
        dot(imp.x + i, imp.y + j, color);
      }
    });
    paint(fist, hit);
    fist.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(56 - hit - fist.x - i, fist.y + j, row[i]);
    });
    if (t >= 11 && t < 17) {
      const k = t - 11;
      for (const dx of [-2, 0, 2]) shine(28 + dx * k, 33 - k * 3 + Math.abs(dx), 2, "Y");
      shine(28, 33, 5 - k);
    }
    return canvas;
  };
})();
return lavaimp_16bit;
},
function(){
const toucan_16bit = (() => {
  // 南国のオオハシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", Z: "#10959a",
    X: "#3bd7bf"
  };

  const bird = { x: -2, y: 7, rows: [
    "................KKKKKKK..............................",
    ".............KKKDDDDDDDKKK...........................",
    "............KDDBBBBBBBDDDDK..........................",
    "..........KKBBBBBBBBBBBBBDDKK........................",
    ".........KDBBBBBBBBZZZBFFFDDDK.......................",
    "........KKBBBBBBXXXXXXXZFFFFDKK......................",
    "........KBBBBBBBXXXXKKKZZFFFFFK......................",
    ".......KBBBBBBBXXXXKWWKKZFFFFFFK.....................",
    "......KKBBBBBBBXXXKKWWKKKKFFFFFKK....................",
    "......KBBBBBBBBXXXKKKKKKKKFFFFFFK....................",
    "......KBBBBBBBBKXXKKKKKKKKFFFFFFK....................",
    ".....KKBBBBBBBBBXXXKKKKKKFFFFFFFKK...................",
    ".....KKBBBBBBBBBKKKZKKKKKFFFFFFFFK...................",
    ".....KKBBBBBBBBBFKKKKKKKFFFFFFFFFK...................",
    ".....KKDBBBBBBBBFFFKKKFFFFFFFFFFFK...................",
    ".....KKDBBBBBBBBFFFFFFFFFFFFFFFFFK...................",
    "......KKDBBBBBBDDFFFFFFFFFFFFFFFFK...................",
    "......KKDDBBBDDDDDFFFFFFFFFFFFFFCK...................",
    "......KKKDDDDDDDDDDFFFFFFFFFFFFFCK...................",
    ".....KKBDDDDDDDBBDDDFFFFFFFFFFFFFK...................",
    ".....KBBDDDDDDBBBDDDDFFFFFFFFFFFFK...................",
    ".....KBDDDDDDBBBDDDDDDFFFFFFFFFFFCK..................",
    ".....KBDDDDDBBBDDDDDDDFFFFFFFFFFFCK..................",
    "....KKBDDDDBBBDDDDDDDFFFFFFFFFFFFCK..................",
    "....KKBDDDBBBDDDDDDDDKKFFFFFFFFFCCK..................",
    "....KKDDDBBBDDDDBBDDDKFFFFFFFFFFCCK..................",
    "....KKDDBBBDDDDBBBDDDFFFFFFFFFFFCK...................",
    "....KKDDBBDDDDBBBDDDFFFFFFFFFFFFCK...................",
    ".....KDDDDDDBBBBDDDDFFFFFFFFFFFCCK...................",
    "....KDDDDDDBBBBDDDDDFFFFFFFFFFFCCK...................",
    "....KDDDDDBBBDDDDDDCCFFFFFFFFFCCK....................",
    "....KDDDDDBBDDDDDDDCCCFFFFFFFCCCK....................",
    "....KDDDDDDDDDDDDDBBCCCCFFFCCCCK.....................",
    "....KDDDDDDDDDDDDDDDDCCCCCCCCCK......................",
    "...KKKDDDDDDDDDDDDDDDDCCCCCCCK.......................",
    "...KKKDDDDDDDDDGOODDDDDDGOOKK.............KKKKKKKKKK.",
    "...KKKDDDDKKKDDOGOODDDDDOGOOKK..KKKKKKKKKKOOOOOOOOHHK",
    "..KKKBDDKKKKKKKOOGOODKKKOOGGOOKKOOOOOOOOOOOOOOOOOOHHK",
    "..KKKBKKKKKKKKKKOOGOOKKKOOOOGOOOOOOOOOOOOOOOOOOOOOHHK",
    ".KKKKKKKKKKKKTTTKOOGOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHK",
    ".KKKKKKKKKKKOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHK",
    "KKKKKKKKKKOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHKKKKKK.",
    "KKKKKKKKKOOOOOHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKK.......",
    ".KKKKKKKHHHHHHHHHHHHHHHHHHKKKKKKKKKK.................",
    "..KKKKHHHHHHHHHHKKKKKKKKKK...........................",
    "....KKKKKKKKKKKK....................................."
  ] };

  const upper = { x: 24, y: 8, rows: [
    "...........KKKK................",
    "........KKKJJJJKKKKKK..........",
    "......KKJJJGGGGJJJJJJKKK.......",
    "...KKKJJGGGGYYYYGGGGJJJJK......",
    ".KKJGGGYYYYYYYYYYYYYGGKJJK.....",
    "KJGGYYYYYYYYYYYYYYYYYYKKJJK....",
    "KRRRRRYYYYYYYYYYYYYGGGKKKJJK...",
    "KRRRRRYYYYYYYYYGGGGGGGKKKKKK...",
    "KRRRRRGYYYGGGGGGGGGGGGKKKKKKK..",
    "KRRRRRGGGGGGGGGGGGGGGGKKKKKKKK.",
    ".KRRRRRGGGGGGGGGGGGGGGKKKKKKKJK",
    ".KRRRRRGGGGGGGGGGGGGGGKKKKKKKJK",
    ".KRRRRRGGGGGGGGGJJJJJJKKKKKKKJK",
    ".KRRRRRGGJJJJJJJJJJJJJKKKKKKKKK",
    ".KRRRJJJJJJJJJJJJJJJJJJKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKJKKKKKKK",
    ".......................KKKKKKKK",
    ".......................KJKKKKJK",
    "........................KJKJJK.",
    ".........................KJKK..",
    "..........................K...."
  ] };

  const lower = { x: 25, y: 21, rows: [
    ".............KKKKKKKKKKKK.",
    ".KKKKKKKKKKKKHHHHHHHHHHHHK",
    "KOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KOOOOOOOOOOOOOOOOOOHHKK..",
    ".KOOOOOOOOOOOOOOOOHHKK....",
    "..KOOOOOOOOOOOOHHHKK......",
    "..KHHHHHHHHHHHKKKK........",
    "...KHHHHKKKKKK............",
    "....KKKK.................."
  ] };

  const fruit = { x: 39, y: 17, rows: [
    "...KKK...",
    "..KRRRK..",
    ".KPPPRRK.",
    "KMPPPRRMK",
    "KMPPPRRMK",
    "KMMRRRMMK",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 48;
    const age = (t + 10) % 48;
    const open = Math.min(1, Math.max(0, Math.min(age - 2, 26 - age) / 5));
    const height = Math.max(0, Math.round((age - 7) * (23 - age) / 3.5));
    paint(bird);
    tilt(lower, 27, 23, 0.17 * open);
    tilt(upper, 25, 20, -0.46 * open);
    if (age > 4 && age < 25) paint(fruit, 0, -height);
    return canvas;
  };
})();
return toucan_16bit;
},
function(){
const kitearmor_16bit = (() => {
  // 飛行士の翼装　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff"
  };

  const harness = { x: 12, y: 6, rows: [
    ".......KKK...........KKK.......",
    "......KTTTK.........KOOOK......",
    ".....KTTTTTK.KKKKK.KOOOOOK.....",
    "....KTTTHTTTKJJJJJKOOOHOOOK....",
    "...KHTTHHHTTJTTTTJJOOHHHOOHK...",
    "...KTTHHKHHJTTYYTTJJHHKHHOOK...",
    "..KHTTHK.KHTTTYYTTTJHK.KHOOHK..",
    "..KTTHHK.KHTTTYYTTTJHK.KHHOOK..",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KTTHK...KHTTTYYTTTJHK...KHOOK.",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHTTHK...KHTTTYYTTTJHK...KHOOHK",
    "KHHTTK...KHTTTYYTTTJHK...KOOHHK",
    ".KHTTK...KHTTTYYTTTJHK...KOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHTTHK..KHTTTYYTTTJHK..KHOOHK.",
    ".KHHTTK..KHTTTYYTTTJHK..KOOHHK.",
    "..KHTTHK.KHTTTYYTTTJHK.KHOOHK..",
    "..KHHTTK.KHTTTYYTTTJHK.KOOHHK..",
    "...KHTTTKTHTTTYYTTTJHOKOOOHK...",
    "...KHHTTTTHTTTYYTTTJHOOOOHHK...",
    "....KHHTTTHJTTYYTTJJHOOOHHK....",
    ".....KHHHHHHJTYYTJJHHHHHHK.....",
    "......KHHHKKHJJJJJHKKHHHK......",
    ".......KKK..KHHHHHK..KKK.......",
    ".............KKKKK............."
  ] };

  const plate = { x: 17, y: 13, rows: [
    ".......KKKKKK........",
    ".....KKGGGGGOKK......",
    "....KGGGGGGGGGOKK....",
    "...KGGYYYYYGGGGOOK...",
    "..KGGYYYYYYYGGGGOHK..",
    ".KGGYYYYYbbbYGGGGOK..",
    ".KGGYYdddddddbGGGOOK.",
    ".KGGYYdnWWnndbbGGOOK.",
    "KHGGGddnWWnnddbGGOOHK",
    "KHGGGddnnnnnddbaGOOHK",
    "KHGGGdddddddddbaGOOHK",
    "KHGGGadddddddbbaGOOHK",
    "KHOGGGdddddddbaGOOOHK",
    ".KHOGGaaabbbaaaOOOHK.",
    ".KHHOGGaaaaaaaOOOHHK.",
    "..KHOOOGGaaaOOOOOHK..",
    "..KHHHOOOOOOOOOHHHK..",
    "...KHHHHOOOOOHHHHK...",
    "....KKHGGGGGGGHKK....",
    "......KGGGGGGGK......",
    ".......KGGGGGK.......",
    ".......KGGGGGK.......",
    "........KGGGK........",
    "........KGGGK........",
    ".........KGK.........",
    ".........KGK.........",
    "..........K.........."
  ] };

  const leftBlade = { x: -1, y: 4, rows: [
    ".K.........................",
    "KBK........................",
    "KBBKK......................",
    "KBABBK.....................",
    "KBAWABK....................",
    "KBAWWABKK..................",
    "KBAWWWWABK.................",
    "KBAAWWWWABKK...............",
    "KBAAWWWWWAABKKK............",
    "KBAAWWWWWWWAABBKK..........",
    "KBAAAWWWWWWWWWAABKKK.......",
    ".KBAAAWWWWWWWWWWWWBBKK.....",
    "..KBAAAWWWWWWWWSSWWWWBK....",
    "..KBBAAAAWWWWWWSSWWWWWAK...",
    "...KBBAACCCWWWSSSWWWWGABK..",
    "....KBBACCCCCCSSWWWWGGGBK..",
    ".....KBBAACCCCSSCAAGGGGGBK.",
    "......KBBAAAASSSCCCAGGGBBBK",
    "......KBBBBBBSSACCCAAGABBK.",
    ".......KBBBBBSSBBBBAAAABBK.",
    "........KBBBBBBBBBBBBBBBK..",
    ".........KKKKKKKBBBBBBBK...",
    "................KKKKKKK...."
  ] };

  const rightBlade = { x: 29, y: 4, rows: [
    ".........................K.",
    "........................KBK",
    "......................KKBBK",
    ".....................KBBABK",
    "....................KBAWABK",
    "..................KKBAWWABK",
    ".................KBAWWWWABK",
    "...............KKBAWWWWAABK",
    "............KKKBAAWWWWWAABK",
    "..........KKBBAAWWWWWWWAABK",
    ".......KKKBAAWWWWWWWWWAAABK",
    ".....KKBBWWWWWWWWWWWWAAABK.",
    "....KBWWWWSSWWWWWWWWAAABK..",
    "...KAWWWWWSSWWWWWWAAAABBK..",
    "..KBAGWWWWSSSWWWCCCAABBK...",
    "..KBGGGWWWWSSCCCCCCABBK....",
    ".KBGGGGGAACSSCCCCAABBK.....",
    "KBBBGGGACCCSSSAAAABBK......",
    ".KBBAGAACCCASSBBBBBBK......",
    ".KBBAAAABBBBSSBBBBBK.......",
    "..KBBBBBBBBBBBBBBBK........",
    "...KBBBBBBBKKKKKKK.........",
    "....KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 17, 1, 1);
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
    const t = frame % 48;
    const fold = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(harness);
    for (let i = 2; i >= 0; i--) {
      const close = Math.min(1, Math.max(0, fold * 1.6 - 0.28 * i));
      const angle = i * 0.49 + close * (1.53 - i * 0.36);
      tilt(leftBlade, 21, 21, -angle);
      tilt(rightBlade, 33, 21, angle);
    }
    paint(plate);
    if (t < 5) shine(25, 21, 3 - Math.abs(2 - t));
    return canvas;
  };
})();
return kitearmor_16bit;
},
function(){
const softserve_16bit = (() => {
  // ミルクソフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", w: "#dec0a1"
  };

  const cone = { x: 6, y: 26, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK...",
    "..KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOK..",
    ".KOTTIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTOOK.",
    "KJTTTIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTOJK",
    "KJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJK",
    ".KJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJK.",
    "..KJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJK..",
    "...KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK...",
    "....KKOTJITTTTTJITTTTTJITTTOOJIOOHHKK....",
    ".....KHJIJITTTJIJITTTJIJITTOJIJIOHHK.....",
    "......KHOTJITJITTJITJITTJIOJIOOJHHK......",
    "......KHOTTJJITTTTJJITTTTJJIOOOHHHK......",
    ".......KHOTJJITTTTJJITTTTJJIOOOHHK.......",
    "........KHJITJITTJITJITTJIOJIOHHK........",
    "........KHITTTJIJITTTJIJIOOOJIHHK........",
    ".........KHOTTTJITTTTTJIOOOOOHHK.........",
    ".........KHOTTJIJITTTJIJIOOOJHHK.........",
    "..........KHOJITTJITJITTJIOJHHK..........",
    "...........KHITTTTJJITTOOJJIHK...........",
    "...........KHITTTTJJITTOOJJHHK...........",
    "............KHITTJITJIOOJIHHK............",
    "............KHHIJITTTJIJIOHHK............",
    ".............KHJITTTTTJIOHHK.............",
    "..............KHJITTTJIJIHK..............",
    "..............KHHJITJIOOHHK..............",
    "...............KHOJJIOOOHK...............",
    "...............KHHJJIOOHHK...............",
    "................KHHHHHHHK................",
    ".................KKKKKKK................."
  ] };

  const cream = { x: 3, y: -2, rows: [
    "..................KKKK.......................",
    ".................KKKKKKK.....................",
    ".................KKWwKKKKKK..................",
    "................KKKWWWwKKKKKK................",
    "................KKwWWWWWwwKKKK...............",
    "...............KKKWWWWWWWWwwKKK..............",
    "...............KKwWWWWWWWWWwwKK..............",
    "............KKKKKwWWWWWWWWWwwKKK.............",
    "..........KKKKKKwWWWWWWWWWWWwwKKK............",
    ".........KKKKWWwWWWWWWWWWWWWwwwKKK...........",
    "........KKKWWWwWWWWWWWWWwwwwwwwFKKK..........",
    ".......KKKFWWwWWWWwwwwwwwwwwwwwwFKKK.........",
    ".......KKFWWWWWWWWWWWWWWWWWWWFFFFFKK.........",
    ".......KKFFWWWWWWWWWWWWWWWWWFFFFFFKK.........",
    ".......KKFFWWWWWWWWWWWWWWWWWFFFFFFKKKK.......",
    ".......KKwFFFWWWWWWWWWWWWWFFFFFFFwWKKKK......",
    ".......KKKwFFFFFFWWWWWFFFFFFFFFFwWWWWKKKK....",
    ".......KKKWwwwFFFFFFFFFFFFFFFwwwWWWWWIKKKK...",
    ".......KKWWWWWwwwwFFFFFFFwwwwWWWWWWWWWIIKK...",
    "......KKKIWWWWWWWWwwwwwwwWWWWWWWWWWWWIIIKKK..",
    "....KKKKIIWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIIKK..",
    "..KKKKKFwIIIWWWWWWWWWWWWWWWWWWWWWWWIIIIIwKK..",
    ".KKKKFFFwIIIIIWWWWWWWWWWWWWWWWFFFFIIIIIIwKK..",
    "KKKFFWWWWwwIIIIIIIIWWWWWWWFFFFFFFFIIIIwwKKKK.",
    "KKFFWWWWWWwwwwIIIIIIIFFFFFFFFFFIIIIwwwwIIIKK.",
    "KKFWWWWWWWWWwwwwwwFFFFFFFFFIIwwwwwwwwFFIIIKKK",
    "KKFFWWWWWWWWWWWwwwFFFFwwwwwwwwwwwwFFFFFIIIIKK",
    "KKwFFWWWWWWWWWWWWWWWwwwwwwwwwFFFFFFFFFIIIIwKK",
    "KKwIIFFFFWWWWWWWFFFFFFFFFFFFFFFFFFFFIIIIIIwKK",
    "KKKwwIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIwwKKK",
    ".KKKwwwIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIIwwwKKK.",
    "..KKKKwwwwIIIIIIFFFFFFFFFIIIIIIIIIIwwwwKKKK..",
    "...KKKKKwwwwwwwwwIIIIIIIIIIIwwwwwwwwwKKKKK...",
    ".....KKKKKKwwwwwwwwwwwwwwwwwwwwwwwKKKKKK.....",
    ".......KKKKKKKKKKKwwwwwwwwwKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".................KKKKKKKKKKK................."
  ] };

  const drop = { x: 36, y: 26, rows: [
    "...HHH...",
    "..HFFFH..",
    ".HWWWFFH.",
    ".HWWWFFH.",
    "HwWWWFFwH",
    "HwFFFFFwH",
    "HwFFFFFwH",
    ".HwFFFwH.",
    ".HwwwwwH.",
    "..HwwwH..",
    "...HHH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 12);
    paint(cone);
    bend(cream, (_, y) => sway * (32 - y) ** 2 / 360);
    if (t < 33) {
      const distance = Math.round(Math.max(0, t - 20) ** 2 / 8);
      paint(drop, 0, distance - Math.max(0, 6 - Math.floor(t / 2)));
    }
    return canvas;
  };
})();
return softserve_16bit;
},
function(){
const fireplace_16bit = (() => {
  // 冬の暖炉　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    o: "#ff6b22"
  };

  const mantel = { x: -2, y: 1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKHJRRRRHHRRRRRRRRRRRRRRHHRRRRRRRRRRHHRRRRRJJJHKKK..",
    "...KKHJRRRRHHRRRRRRRRRRRRRRHHRRRRRRRRRRHHRRRRRJJJHKK...",
    "...KKHJRRRRHHRRRRRRRRRRRRRRHHRRRRRRRRRRHHRRRRRJJJHKK...",
    "...KKHJRRRRHHRRRRRRRRRRRRRRHHRRRRRRRRRRHHRRRRRJJJHKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHJPPRRRRRRRHHRRHHHHHKKKKKHHHHHHHRRRRRRRRRJJJHKK...",
    "...KKHJPPRRRRRRRHHHHHHKKKKKKKKKKKHHHHRRRRRRRRRJJJHKK...",
    "...KKHJPPRRRRRRRHHHHHKKKKKKKKKKKKKHHHHRRRRRRRRJJJHKK...",
    "...KKHJPPRRRRRRRHHHKKKKKKKKKKKKKKKKKHHHRRRRRRRJJJHKK...",
    "...KKHJPPRRRRRRRHHHKKKKKKKKKKKKKKKKKHHHRRRRRRRJJJHKK...",
    "...KKHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHKK...",
    "...KKHJRRRHHRRHHHKKKKKKKKKKKKKKKKKKKKKHHHRRHHRJJJHKK...",
    "...KKHJRRRHHRRHHKKKKKKKKKKKKKKKKKKKKKKKHHRRHHRJJJHKK...",
    "...KKHJRRRHHRRHHKKKKKKKKKKKKKKKKKKKKKKKHHRRHHRJJJHKK...",
    "...KKHJRRRHHRHHHKKKKKKKKKMMMMMKKKKKKKKKHHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKKKKKKKMMMMMMMMMMMKKKKKKKHHRHHRJJJHKK...",
    "...KKHHHHHHHHHHKKKKKMMMMMMMMMMMMMMMKKKKKHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHKKKKMMMMMMMMMMMMMMMMMKKKKHHHHHHHHHHKK...",
    "...KKHJPPRRRRHHKKKMMMMMMMMMMMMMMMMMMMKKKHHRRRRJJJHKK...",
    "...KKHJPPRRRRHHKKMMMMMMMMMMMMMMMMMMMMMKKHHRRRRJJJHKK...",
    "...KKHJPPRRRRHHKKMMMMMMMMMMMMMMMMMMMMMKKHHRRRRJJJHKK...",
    "...KKHJPPRRRRHHKMMMMMMMMMMMMMMMMMMMMMMMKHHRRRRJJJHKK...",
    "...KKHJPPRRRRHHKMMMMMMMMMMMMMMMMMMMMMMMKHHRRRRJJJHKK...",
    "...KKHHHHHHHHHHKMMMMMMMMMMMMMMMMMMMMMMMKHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHKKMMMMMMMMMMMMMMMMMMMMMKKHHHHHHHHHHKK...",
    "...KKHJRRRHHRHHKKMTTTHHMMMMMMMMMMDTTTDKKHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKKTTTTTHHHHHMMDDDDTTTTTKKHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKJTTTTTJHHDDDDDDDJTTTTTJKHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKJTTTTTJDDDDDDDDDJTTTTTJKHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKJJTTTJJDDDDDDDDDJJTTTJJKHHRHHRJJJHKK...",
    "...KKHJRRRHHRHHKKJJJJJDDDDDDDDDDHJJJJJKKHHRHHRJJJHKK...",
    "..KKKHHHHHHHHHHHHHJJJDDDDDDDHHHHHHJJJHHHHHHHHHHHHHKKK..",
    ".KKKHTTTTTTTTTTTTTDDDDDDTTTTTTTTHHHHHHTTTTTTTTTTTTHKKK.",
    ".KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK.",
    ".KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK.",
    ".KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK.",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const fire = { x: 16, y: 20, rows: [
    "........R..........",
    "........RR.........",
    "........RR.........",
    ".......RRRR........",
    ".......RRRRR.......",
    ".......RRRRR.......",
    ".......RRoRRR......",
    ".......RRoRRR.....R",
    "......RRoooRR....RR",
    "......RRoooRG...RRR",
    "R.....RooooRG.RRRRR",
    "RR....RooooGGRRRRoR",
    "RRRR.RRooooGGGRRooR",
    "RRRRRRoGoooGGGooooR",
    "RRoRRRGGGoGGGGoooRR",
    "RRooooGGGYGGGGoooRR",
    "RRoooGGGGYYGGGGooRR",
    "RRoooGGGGYYGGGGooRR",
    "RRRoGGGGYYYYGGGoRRR",
    ".RRRoGGGYYYYGGooRR.",
    "...RRRGGYYYYYRRR...",
    ".....RRGGGGGRR....."
  ] };

  const sock = { x: 1, y: 5, rows: [
    "......KKKKKKKKKKK..",
    ".....KSAAAAAAAAASK.",
    "....KSWWWWWWWWWWWSK",
    "....KSCCCCCCCCCCASK",
    "....KSACCCCCCCCAASK",
    "....KSSAAAAAAAAASSK",
    ".....KSSSSSSSSSSSK.",
    "......KMRRRRRRRRMK.",
    "......KMRRRRRRRRMK.",
    "......KMMRRRRRRMMK.",
    "....KKMMMRRRRRCMMK.",
    "..KKMMMRRRRRRCCCMK.",
    ".KMMFRRRRRRRCCCCCK.",
    ".KMFFFRRRRRRRCCCMK.",
    "KMFFFFFRRRRRRRCMMK.",
    "KMFFFFFRRRRRRMMMK..",
    ".KFFFFFRRRRMMMMK...",
    "..KFFFMMMMMMMKK....",
    "...KFMMMMMMMK......",
    "....KKKKKKKK......."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(mantel);
    bend(fire, (_, y) => (40 - y) * Math.sin(t * Math.PI / 3 - y / 6) / 8, -Math.round(Math.sin(t * Math.PI / 6)));
    tilt(sock, 12, 8, 0.14 * Math.sin(t * Math.PI / 18));
    if (t % 12 < 7) disk(31 - Math.floor(t % 12 / 3), 30 - t % 12, 1, "Y");
    return canvas;
  };
})();
return fireplace_16bit;
},
function(){
const cattail_16bit = (() => {
  // がまの穂と赤とんぼ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", n: "#bcf4ff"
  };

  const reed = { x: 1, y: 8, rows: [
    "......................KK...........................",
    ".....................KHHK..........................",
    ".....................KHHK..........................",
    ".....................KHHK..........................",
    ".....................KHHK..........................",
    "....................KJJJK..........................",
    "...................KJTTJJK.........................",
    "..................KJIITTJJK........................",
    ".................KHTIITTTJHK.......................",
    ".................KHTIITTTJHK.......................",
    ".................KHTIITTTJHK.......................",
    ".................KHTIITTTJHK.......................",
    ".K...............KHTIITTTJHK.........KK............",
    "KVKK.............KHTIITTTJHKK.......KJJK...........",
    ".KVVK............KHTTTTTTJHKVK.....KJOJJK..........",
    ".KVVVK...........KHTTTTTTJHKVK....KJOOOJJK.........",
    "..KVVVKK.........KHTTTTTTJHKVK...KHOTTOOJHK........",
    "..KVUVVVK........KHTTTTTTJHVVK...KHOTTOOJHK........",
    "...KVUVVVK.......KHTTTTTTJHVVK...KHOTTOOJHK........",
    "...KVUUVVVKK.....KHTTTTTTJHNVK...KHOTTOOJHK........",
    "....KVUUUVVVK..K.KHJTTTTJJHNVK...KHOTTOOJHK......K.",
    ".....KVUUUVVVKKVK.KHJTTJJHVNVK...KHOTTOOJHK....KKVK",
    ".....KVVUUUVVVKVVK.KHJJJHKNNVK...KHOTTOOJHK..KKVVK.",
    "......KVUUUUVVKKVVK.KHJHKKNNVK...KHOOOOOJHKKKNVVK..",
    "......KVVUUUUVVKVVVKKLHVKKNNVK...KHOOOOOJHKNNVVVK..",
    ".......KVVULUUVKVVVVKLVVKVNNVK...KHJOOOJJNNNVVVK...",
    ".......KVVVULUVVKVVVVLVVKNNNVK...KUHJOJVNNLVVVK....",
    "........KVVULUUVVVVVVVVVKNNNVK..KUVVHVNNLLVVVK.....",
    "........KVVVULUUVVVVVVVVKNNNVK..KUVVVNNLNVVVK......",
    ".........KVVUULUUVVVVVVVVNNNVK.KUVVNNLLNVVVK.......",
    ".........KVVUUULUVVVVVVVNNNNVK.KVNNNLNNVVVVK.......",
    ".........KVVVUULUUVVVVVVNNNNVKKVNNLLNNVVVVK........",
    "..........KVVUUULUUVVVVVNNNNVVNNNLNNNVVVVK.........",
    "..........KVVUUUUUUUVVVVNNNNNNNNNNNNVVVVK..........",
    "..........KVVVVUUUUUVVVNNNNNNNNNNNNVVVKK...........",
    "..........KVVVVVVUUUUVVNNNNNNNNNNNVKKK.............",
    "...........KKKVVVVVVUUVNNNNNNVVVVKK................",
    "..............KKKKVVVVVVVVVVVKVVVK.................",
    "..................KKKVVVVVKKK.KKK..................",
    ".....................KKKKK........................."
  ] };

  const fly = { x: 1, y: 1, rows: [
    "............................KKK....",
    "...........................KRRRKK..",
    "....................KKKKKKKPPPRKWK.",
    "..................KKRRRRREPPPPKWWWK",
    ".KKKKKKKKKKKKKK..KRRRRRRRMRPPKKKWKK",
    "KRRRRHRRRRRRRRMKKKRRRRRRRMRRRRKKKMK",
    "KRRRRHRRRRRRHRRRRRRRRRRRRMMRRRRKMMK",
    "KMMMMHMMMMMMHRRRRRRMRRRRREMMRRRMMK.",
    ".KKKKKKKKKKKKMMMMMMMMMMMMMMMMMMMK..",
    ".............KKKKKKKKKMMMKKKMMMK...",
    "......................KKK...KKK...."
  ] };

  const wings = { x: 7, y: -7, rows: [
    "......................QQQQQQQQ.",
    ".....QQQ.............QZZZZZZZZQ",
    "...QQZZZQQQ.........QZZnnnnnnZQ",
    ".QQZZZnnnZZQ........QZnnnnnnnZQ",
    "QZZnnnnnnnZZQ......QZnnnnnnnnZQ",
    ".QZnnnnnnnnZZQ.....QnnnnnnnnnZQ",
    ".QZnnnnnnnnnZZQ...QZnnnnnnnnZZQ",
    "..QnnnnnnnnnnnZQ..QnnnnnnnnZZQ.",
    "..QZZnnnnnnnnnnZQQnnnnnnnnZZQ..",
    "...QQZZnnnnnnnnnZnnnnnnnnZQQ...",
    ".....QQZZnnnnnnnnnnnnnnZZQ.....",
    ".......QQZZZnnnnnnnnnnZZQ......",
    ".........QQQZZnnnnnnnZQQ.......",
    "............QQZZZZZZZQ.........",
    ".............QQQQXXXQQ.........",
    "...........QQXXnnnnnnXQQ.......",
    "..........QXXnnnnnnnnnXXQQ.....",
    "........QQXXnnnnnnXnnnnXXXQQ...",
    "......QQXXnnnnnnXQXXnnnnnXXXQ..",
    ".....QXXnnnnnnnXQ.QXXnnnnnXXQ..",
    "....QXXnnnnnnXXQ...QXXnnnnnXXQ.",
    ".....QXXnnnnXXQ.....QQXnnnXXXQ.",
    ".....QXXXnXXXQ........QXnXXXQ..",
    "......QXXXXXQ..........QXXQQ...",
    ".......QQQQQ............QQ....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flight = Math.max(0, Math.sin((t - 5) * Math.PI / 32));
    const x = -Math.round(7 * flight);
    const y = -Math.round(6 * flight);
    const flap = flight > 0 ? 0.7 + 0.3 * Math.cos(t * Math.PI / 2) : 0.8;
    paint(reed);
    const h = Math.round(flap * wings.rows.length);
    for (let j = 0; j < h; j++) {
      const row = wings.rows[Math.round(j * (wings.rows.length - 1) / (h - 1))];
      for (let i = 0; i < row.length; i++) dot(wings.x + i + x, 6 + y + j - Math.floor(h / 2), row[i]);
    }
    paint(fly, x, y);
    return canvas;
  };
})();
return cattail_16bit;
},
function(){
const windupbot_16bit = (() => {
  // ぜんまいロボ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const key = { x: 0, y: 17, rows: [
    ".....KKK..............",
    "...KKHHHKK............",
    "..KHHGGGHHK...........",
    ".KHHGGGGGHHK..........",
    ".KHGGGKGGGHK..........",
    "KHHGGK.KGGHHK.........",
    "KHGGK...KGGHK.........",
    "KHGGK...KGGHK.........",
    "KHGGK...KGGHK.........",
    "KHHGGKKKGGHHK.........",
    ".KHGOOOOOGHKKKKKKKKKK.",
    ".KHHOYYOOHHGGGGGGGGGGK",
    "..KHOYYOOHGGGGGGGGGGGK",
    "...KOYYOOGGGGGGGGGGGGK",
    "..KHOOOOOHHHHHHHHHHHHK",
    ".KHHOOOOOHHHHHHHHHHHHK",
    ".KHGGGKGGGHKKKKKKKKKK.",
    "KHHGGK.KGGHHK.........",
    "KHGGK...KGGHK.........",
    "KHGGK...KGGHK.........",
    "KHGGK...KGGHK.........",
    "KHHGGK.KGGHHK.........",
    ".KHGGGKGGGHK..........",
    ".KHHGGGGGHHK..........",
    "..KHHGGGHHK...........",
    "...KKHHHKK............",
    ".....KKK.............."
  ] };

  const boot = { x: 17, y: 34, rows: [
    "....KKK........",
    "...KBBBK.......",
    "..KBSSBBK......",
    ".KDSSSSBDK.....",
    ".KDSSSSBDK.....",
    ".KDSSSSBDK.....",
    ".KDSSSSBDK.....",
    ".KDSSSSBDK.....",
    ".KDDDDDDDK.....",
    ".KDDDDDDDK.....",
    ".KDSSSSBDKKK...",
    ".KDBBBBBBBBBK..",
    ".KBAAAAAAAAABK.",
    "KKSSSSSSSSSSBKK",
    "KKSSSSSSSSSSBKK",
    "KKBSSSSSSSSBBKK",
    "KBBBBBBBBBBBBK.",
    ".KKKKKKKKKKKK..",
    "...KKKKKKKKK..."
  ] };

  const arm = { x: 31, y: 25, rows: [
    ".....KKK.....",
    "....KBBBK....",
    "...KBAABBK...",
    "..KDAAAABDK..",
    "..KDAAAABDK..",
    "..KDAAAABDK..",
    "..KDAAAABDK..",
    "..KDAAAABDK..",
    "..KDABBBBDK..",
    ".KSSSSSSSBK..",
    ".KSSSSSSSBBK.",
    "KSSSSSSSSSBK.",
    "KSSSSSSSSSBKK",
    "KSSSSSSSSSBKK",
    "KKSSSDDDDDBKK",
    ".KSSSDDDDDKK.",
    ".KKKKBBBKKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  const bot = { x: 9, y: -3, rows: [
    "...................KKKKK.................",
    "..................KKKKKKK................",
    ".................KKKRRRKKK...............",
    "................KKKPPPRRKKK..............",
    "................KKMPPPRRMKK..............",
    "................KKMPPPRRMKK..............",
    "................KKMMRRRMMKK..............",
    ".......KKKKKKKKKKKKMMMMMKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKMMMKKKKKKKKKKKK......",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "....KKKBCCCCCCCCCCCAAAAAAAAAAAAAABKKK....",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK...",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK..",
    "..KKDSSSSSSSSBBBBBBBBBBBBBBBBBBBSSSBDKK..",
    ".KKKDSSSSSSSBKKKGGGKKKKKKKKKKKKBBSSBDKK..",
    "KKKKDKSSSSSBKKKYYYGGKKKKKKKKKGGGBBSBDKKK.",
    "KKKDDDKSSSDKKKYYYYYGGKKKKKKKYYYGGBDBDDKKK",
    "KKKBBDKSSSDKKEGYYYGGGEKKKKKEYYYGGEDKBDKKK",
    "KKKBBDKSSSDKKEGGGGGGGEKKKKKEYYYGGEDKBDKKK",
    "KKKBBDKSSSDKKEEGGGGGEEKKKKKEEGGGEEDKBDKKK",
    "KKKDDDKSSSDBKKEEGGGEEKKKKKKKEEEEEBDKDDKKK",
    "KKKKDKKSSSSDBKKEEEEEKKKKKKKKKEEEBDSBKKKKK",
    "KKKKKKSSSSSSDBBBEEEBBBBBBBBBBBBBDSSBDKKK.",
    ".KKKDBSSSSSSSDDDDDDDDDDDDDDDDDDDSSBBDKK..",
    "..KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK..",
    "...KKKDBSSSSSSSSSSSSDCDDCDDCDSSSBBDKKK...",
    "....KKKDBBBBBBBBBBBBDCDDCDDCDBBBBDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    ".....KKKBSSSSSSDDBBBBBBBBDDSSSBBKKK......",
    ".....KKKSSSSSSSBDDDDDDDDDDBSSSSBKKK......",
    ".....KKKSSSSSSBCCCCCCCCCCCCBSSSBKKK......",
    ".....KKKSSSSSBAAAAAAAAAAAAABBSSBKKK......",
    ".....KKKSSSSDAAAAHHHHHHHHHAABDSBKKK......",
    ".....KKKSSSSDAAAHOGGOOGGOHHABDSBKKK......",
    ".....KKKSSSSDAADOOGGOOGGOOHDBDSBKKK......",
    ".....KKKSSSSDAADOOGGOOGGOOHDBDSBKKK......",
    ".....KKKSSSSDAADHOGGOOGGOHHDBDSBKKK......",
    ".....KKKSSSSDAAADHHHHHHHHHDABDSBKKK......",
    ".....KKKSSSSDAAAADDDDDDDDDAABDSBKKK......",
    ".....KKKSSSSDBAAAAAAAAAAAAABBDSBKKK......",
    ".....KKKSSSSSDBAAAAAAAAAAABBDSSBKKK......",
    ".....KKKBSSSSSDBBBBBBBBBBBBDSSBBKKK......",
    ".....KKKKBSSSSSDDDDDDDDDDDDSSBBKKKK......",
    "......KKKKBSSSSSSSSSSSSSSSSSBBKKKK.......",
    ".......KKKKBBBBBBBBBBBBBBBBBBKKKK........",
    "........KKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const near = { x: 13, y: 23, rows: [
    ".....KKK.....",
    "..KKKBBBKK...",
    ".KAAAAAAABK..",
    ".KACCCCCABBK.",
    "KAACCCCCAABK.",
    "KAACCCCCAABDK",
    "KAAAAAAAAABDK",
    "KDAAAAAAABBDK",
    ".KAAAAAAABDK.",
    ".KDDDBBBDDDK.",
    ".KKDDDDDDDKK.",
    ".KKSSBBBSBKK.",
    ".KSSSSSSSBKK.",
    ".KSSSSSSSBBK.",
    "KSSSSSSSSSBK.",
    "KSSSSSSSSSBDK",
    "KSSSSDDDDDBDK",
    "KDSSSDDDDDBDK",
    ".KSSSSSSSBDK.",
    ".KDDDBBBDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 32;
    const beat = Math.sin(t * Math.PI / 8);
    const y = -Math.round(Math.abs(beat));
    const height = 3 + Math.round(10 * Math.abs(Math.cos(t * Math.PI / 16)));
    for (let j = -height; j <= height; j++) {
      const row = key.rows[Math.round((j + height) * (key.rows.length - 1) / (2 * height))];
      for (let k = 0; k < row.length; k++) dot(key.x + k, 30 + j + y, row[k]);
    }
    tilt(boot, 22, 38, -0.44 * beat, 10, beat > 0 ? -2 : 0);
    tilt(boot, 22, 38, 0.44 * beat, 0, beat < 0 ? -2 : 0);
    tilt(arm, 38, 29, 0.74 * beat - 0.57, 2, y);
    paint(bot, 0, y);
    tilt(near, 19, 29, -0.88 * beat, 0, y);
    return canvas;
  };
})();
return windupbot_16bit;
},
function(){
const combo_16bit = (() => {
  // 連撃の拳　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const punch = { x: 6, y: 3, rows: [
    ".......................KKKKKKKKKKKKKKKK.........",
    ".....................KKKKKKKKKKKKKKKKKKK........",
    "....................KKKKMMMMMMMMMMMMMMKKK.......",
    "..................KKKKMEEERRRRRREEEEEEMKKKK.....",
    ".................KKKKMEERRRRRRRRRRRRRREMKKKK....",
    "................KKKMEEERPPPPPPPPPPPPPRREEMKKK...",
    "................KKMEERRPPPPFFFPPPPPPPPREEEMKKK..",
    "...............KKKEERRPPFFFFFFPPPPPPPPRREEEMKK..",
    "...............KKMERRPPPFFFFPPPPPPPPPPPRREEMKK..",
    "....KKKKKKKKKKKKKMRRRPPPPPPPPPPPPPPRRRRRREEMKKK.",
    "...KKKKKKKKKKKKKMRRRPPPPPPPPPRRRRRRRRRRRRREEMKK.",
    "..KKKEEEEEEEEEEKRRRPPPPPRRRRRRRRRRRRRRRRRREEMKK.",
    ".KKKEPPPPBSSBPPERRPPPPRRRRRRRRRRRRRRRRRRMMMEMKK.",
    ".KKMRRRRBWWCCBREMPPRRRRRRRRRRRRRRRRRRRRRMMMMMKK.",
    "KKKMRRRRBAAASBREMRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK.",
    "KKMMRRRRBAAASBREMRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK",
    "KKMMRRRRBAAASBREMRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKMMRRRRBAAASBREMRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKMMRRRRBAAASBREMRRRRRREEEEERRRRRRRRRRRMMMMEEMKK",
    "KKMMRRRRBAAASBREMRRRERRRRRRRMMMMMMMMRRRMMMMMMMKK",
    "KKMMRRRRBAAASBREMRRRPPPPPPPRMMMMMMMMRRRRREMMMMKK",
    "KKMMRRRRBAAASBREMRRPPPPPPPPPRRREERRRRRRRREEEMKKK",
    "KKMMRRRRBAAASBREMRRPPPPPPPPPRRRREERRRRRREEEMMKK.",
    "KKMMRRRRBAAASBREMRRPPPPPPPPPRRRREERRRRREEEEMMKK.",
    "KKMMRRRRBAAASBREMRRRPPPPPPPRRRRREEMRRREEMMMMMKK.",
    "KKMMRRRRBAAASBREMRRRRRRRRRRRRRRREEMRRMMMMMMMMKK.",
    "KKMMRRRRBAAASBREMRRRRRRRRRRRRRRREEMRRMMMMMMMKKK.",
    "KKMMRRRRBAAASBREMMRRRRRRRRRRRRREEMRREEEEEMMMKK..",
    "KKMMRRRRBAAASBREMMMRRRRRRRRRRREEMMEEEEEEMMMMKK..",
    "KKKMRRRRBSASSBREMMMMERRRRRRREEEMMEEEEEMMMMMKKK..",
    ".KKMERRRBBSSBBEEMMMMMMMEEEEEMMMMEEEEMMMMMMKKK...",
    ".KKKMEEEEBBBBEEMKKKMMMMMMMMMMMMEEEMMMMMMMKKK....",
    "..KKKMMMMMMMMMMKKKKKMMMMMMMMMMMMMMMMMMMKKKK.....",
    "...KKKKKKKKKKKKKK.KKKMMMMMMMMMMMMMMMMMKKKK......",
    "....KKKKKKKKKKKK...KKKKMMMMMMMMMMMMMMKKK........",
    "....................KKKKKKKKKKKKKKKKKKK.........",
    "......................KKKKKKKKKKKKKKKK.........."
  ] };

  const speed = { x: -9, y: 5, rows: [
    "....HHHHHHHHHHHHH................",
    "...HOOOOOOOOOOOOOHHHHHHHHHHHHH...",
    "....HHOOOOYYYYYYYYYYYYYYYYYOOOH..",
    "......HHOOYYYYYYYYYYYYYYYYYOOH...",
    "........HHOOOOOOOOOOOOOOOOOHH....",
    "..........HHHHHHHOOOOOOOOHH......",
    ".................HHHHHHHH........",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "..............HHH................",
    ".........HHHHHOOOH...............",
    "....HHHHHOOOOOOOOH...............",
    ".HHHOOOGGGGGGGGGGGH..............",
    "HOOOOOOGGGGGGGGGGGH..............",
    ".HHHHOOOOOOOOOOOOH...............",
    ".....HHHHHHHHOOOOH...............",
    ".............HHHH................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "...........................HHHHH.",
    "...................HHHHHHHHOOOOOH",
    "..........HHHHHHHHHOOOOOOOOOOOOH.",
    ".....HHHHHOOOOOYYYYYYYYYYYYYOOH..",
    "....HOOOOOOOOOOOOOOOOOOOOOOOOH...",
    ".....HHHHHHHHHHHOOOOOOOOOOOOH....",
    "................HHHHHHHHHHHH....."
  ] };

  const burst = { x: 44, y: 10, rows: [
    ".......K.........",
    "......KGK........",
    ".....KGGK........",
    ".....KGGK........",
    "....KGGGK....KK..",
    "...KGGGK...KKGGK.",
    "...KGGGKKKKGGGK..",
    "..KGGGGKGGGGGGK..",
    ".KGGGGGGWGGGGK...",
    ".KGGGGGWWGGGK....",
    "KGGGGWWWGGGK.....",
    "KGGGWWWWGGGK.....",
    "KGGWWWWWWWKK.....",
    ".KGGWWWWWWWWK....",
    ".KGGWWWWWWWWWK...",
    ".KGGGWWGGGGGGGK..",
    "..KGGGWWGGGGGGGK.",
    "...KGGWWKKKGGGGGK",
    "...KGGGWGK.KKKKK.",
    "....KGGGGK.......",
    ".....KGGGK.......",
    "......KGGK.......",
    "......KGGGK......",
    ".......KGGK......",
    "........KGK......",
    ".........K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const k = (t + 13) % 36;
    const thrust = [0, 1, 4, 8, 8, 6, 4, 2, 0, 0, 2, 5, 9, 10, 10, 8, 5, 2][k] || 0;
    if (thrust >= 4) paint(speed, 0, 1);
    paint(punch, thrust - 7);
    if (k >= 13 && k < 16) paint(burst, 2);
    return canvas;
  };
})();
return combo_16bit;
},
function(){
const password_16bit = (() => {
  // パスワード表示　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const field = { x: -2, y: 4, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK......",
    ".....KKKbWWWWWWWWWWWWWWWWWWWddddddddddddddddddddddbKKK.....",
    "....KKKbccccccccccccccccccccccccccccccccccccccccccbbKKK....",
    "...KKKbccccccccccccccccccccccccccccccccccccccccccccbbKKK...",
    "..KKKbccccAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcccbbKKK..",
    ".KKKbccccAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAcccbbKKK.",
    "KKKbccccAWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWAcccbbKKK",
    "KKaccccAWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWAcccbaKK",
    "KKacccAWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWAccbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWWAcbaKK",
    "KKaccAAWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWAAcbaKK",
    "KKacccAAWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWAAccbaKK",
    "KKabcccAAWCCCCCCCCCCCCCCCCCCCCCCAACCCCCCCCCCCCCCCCAAccbbaKK",
    "KKKabcccAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAccbbaKKK",
    ".KKKabcccAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAccbbaKKK.",
    "..KKKabcccAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAccbbaKKK..",
    "...KKKabccccccccccccccccccccccccccccccccccccccccccbbaKKK...",
    "....KKKabccccccccccccccccccccccccccccccccccccccccbbaKKK....",
    ".....KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.....",
    "......KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const star = { x: -5, y: -5, rows: [
    ".....b.....",
    "....bdb....",
    "....bdb....",
    "bbbbbddbbbb",
    ".bbbdddddd.",
    ".bbbdddddb.",
    "..bbdddbb..",
    "..bddbbbb..",
    ".bbbb.bbbb.",
    ".bb.....bb."
  ] };

  const eye = { x: 32, y: 12, rows: [
    "........DDDDD........",
    ".....DDDDDDDDDDD.....",
    "....DDDDWbbbWWDDD....",
    "...DDDcccccccbWDDD...",
    "...DDDcddWKKcbbWDDD..",
    "..DDWccdWWWKKcbWWDD..",
    ".DDWWccKKWKKKKbaWWDD.",
    "DDWWWccKKKKKKKbaWWWDD",
    ".DDWWacKKKKKKKbaWWDD.",
    "..DDWWccKKKKKbaWWDD..",
    "...DDWaaaKKKaaaWDDD..",
    "...DDDWaaaaaaaWDDD...",
    "....DDDWWaaaWWDDD....",
    ".....DDDDDDDDDDD.....",
    "........DDDDD........"
  ] };

  const lashes = { x: 34, y: 18, rows: [
    "DD..............DD",
    "DDD............DDD",
    ".DDDD........DDDD.",
    "..DDDDDDDDDDDDDD..",
    "....DDDDDDDDDDD...",
    "...DDD.......DDD..",
    "..DDD.........DDD.",
    "..DD...........DD."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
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
    const t = frame % 54;
    const age = (t + 24) % 54;
    paint(field);
    const open = Math.max(0, Math.min(7, Math.min(age - 4, 41 - age) * 2));
    if (open) {
      for (let j = -open; j <= open; j++) {
        const row = eye.rows[Math.round((j + open) * (eye.rows.length - 1) / (2 * open))];
        for (let i = 0; i < row.length; i++) dot(eye.x + i, 19 + j, row[i]);
      }
    } else paint(lashes);
    for (let i = 0; i < 3; i++) {
      const x = 9 + i * 8;
      if (age > 7 + i * 5 && age < 41 - i * 3) paint(star, x, 19);
      else disk(x, 19, 3, "D");
    }
    return canvas;
  };
})();
return password_16bit;
}
]);
