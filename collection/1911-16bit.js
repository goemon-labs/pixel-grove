window.pixelBatch("1911-16bit",[
function(){
const gasbottle_16bit = (() => {
  // ガスボンベ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76"
  };

  const tank = { x: -18, y: -26, rows: [
    "........KKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKBSSSSSSSSSSSSSSSSSBKKK......",
    "......KKBWWWWWWWWWWWWWWWWWWWBKK......",
    "......KKBBSSSSSSSSSSSSSSSSSBBKK......",
    "......KKBBBBBBBBBBBBBBBBBBBBSKK......",
    "......KKAABKKKKKKKKKKKKKKKBSSKK......",
    "......KKAABKKKKKKKKKKKKKKKBSSKK......",
    "......KKAABKKKKKKKKKKKKKKKBSSKK......",
    "......KKAABKKKKBBBBBBBKKKKBSSKK......",
    "......KKAABBBBBBBBBBBBBBBBBSSKK......",
    "....KKKKAABBBBBBBBBBBBBBBBBSSKKK.....",
    "...KKKKSBBBBBBBBBBBBBBBBBBBBBKKKK....",
    "..KKKSSSABBBBBBBBBBBBBBBBBBBSSBKKK...",
    ".KKKSSAACCBBBBBBBBBBBBBBBBBSSSSBKKK..",
    ".KKSSAACCCCCCCCBBBBBBBAAAAAASSSSBKKK.",
    "KKKSSACCCWWWCCCCCCCAAAAAAAAASSSSBBKK.",
    "KKSSACCCCWWWCCCCCCCCAAAAAAAAASSSSBKKK",
    "KKSSACCWWWWWCCCCCCCCAAAAAAAAASSSSBBKK",
    "KKSSACCWWCCCCCCCCCCCAAAAAAAAASSSSBBKK",
    "KKBSSACWWCCCCCCCCCCAAAAAAAAAASSSBBBKK",
    "KKKSSACWWCCCCCCCCCAAAAAAAAAAASSSBBKKK",
    ".KKBSACWWCCCCCCCCAAAAAAAAAAAASSABBKK.",
    ".KKKBACWWCCCCCCAAAAAAAAAAAAAASBABKKK.",
    "KKKBSACWWCCCAAAAAAAAAAAAAAAAASSABBKKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACWWCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBSSACCCCCCAAAAAAAAAAAAAAAAASSABBBKK",
    "KKBBBBSSSSSSSSSSSSSSSSSSSSSBBBBBBBBKK",
    "KKBBBBBCCCCCCBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBSSACCCCCCAAAAAAAAAAAAAAAAASSSBBBKK",
    "KKBSSACCCCCCAAAAAAAAAAAAAAAAASSSBBBKK",
    "KKBSSSAAAAAAAAAAAAAAAAAAAAAASSSSBBBKK",
    "KKBSSSSAAAAAAAAAAAAAAAAAAAASSSSSBBBKK",
    "KKBBSSSSAAAAAAAAAAAAAAAAAASSSSSBBBBKK",
    "KKKBBSSSSAAASSSSSSSSSSSSSSSSSSBBBBKKK",
    ".KKKBBSSSSAASSSSSSSSSSSSSSSSSBBBBKKK.",
    "..KKKBBSSSSSSSSSSSSSSSSSSSSSBBBBKKK..",
    "...KKKBBSSSSSSSSSSSSSSSSSSSBBBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKDBBBBBBBBBBBBBBBBBBBBBDKK.....",
    ".....KKDSDDDDSSSSSSSSSSSDDDDBDKK.....",
    ".....KKDBDDDDSSSSSSSSSSSDDDDBDKK.....",
    ".....KKKDBBBBBBBBBBBBBBBBBBBDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const valve = { x: -4, y: -19, rows: [
    "..KKKKK......",
    ".KHJJJHKKKK..",
    "KHYYYGGHJHHK.",
    "KHOOOOHYYHTHK",
    "KHJOOJHHJHHHK",
    "KHHJJJHHHHHK.",
    ".KHHHHHKKKK..",
    "..KKKKK......"
  ] };

  const knob = { x: -6, y: -22, rows: [
    "..KKKKKKKKK..",
    ".KPPPPRRRRRK.",
    "KMRRRRRRRRRMK",
    ".KMMMMMMMMMK.",
    "..KKKKKKKKK.."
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
    const turn = pulse(t, 3, 18, 21, 36);
    paint(tank);
    paint(valve);
    stretch(knob, 0, -19, 1 - .53 * turn, 1);
    span(-10 + Math.round(5 * turn), -10, 4, "W");
    span(-11 + Math.round(5 * turn), -9, 3, "W");
    return canvas;
  };
})();
return gasbottle_16bit;
},
function(){
const gatevalve_16bit = (() => {
  // 仕切り弁　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    J: "#ad531d", G: "#ffc523", Y: "#ffed76", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const valve = { x: -26, y: -11, rows: [
    ".....................KKKKKKKKKKK.....................",
    "....................KKKKKKKKKKKKK....................",
    "...................KKKHJJJJJJJHKKK...................",
    "..................KKKHYYYYGGGGGHKKK..................",
    ".................KKKaHHJJJJJJJHHaKKK.................",
    "...KKKKK.........KKaddHHHHHHHHHnnaKK.........KKKKK...",
    "..KKKKKKK.......KKKaccccccccccccbaKKK.......KKKKKKK..",
    ".KKKbbbKKK.....KKKDBBBBBBBBBBBBBBBDKKK.....KKKbbbKKK.",
    "KKKbdddbKKKKKKKKKDCCCCCCCAAAAAAAAAADKKKKKKKKKbdddbKKK",
    "KKaccccbaKKKKKKKKDDBBBBBBBBBBBBBBBDDKKKKKKKKaccccbaKK",
    "KKaddddbabbbbbbbbbDDDDDDDDDDDDDDDDDbbbbbbbbbaddddbaKK",
    "KKannndbaddddddddbccaaaaaaaaaaaaabbbnnnnnnnnannndbaKK",
    "KKannndbadddddddbbccdddddccccccccbbbbdddddddannndbaKK",
    "KKannndbadddddddbccnWWddddccccccccbbbdddddddannndbaKK",
    "KKaddddbaddddddbacdnWWdddddcccccccbbabddddddaddddbaKK",
    "KKaddddbaddddddbccdnnndddddccccccccbbbddddddaddddbaKK",
    "KKaddddbaccccccbccdddddddddccccccccbbbccccccaddddbaKK",
    "KKaccccbacccccbacccdddddddcccccccccbbabcccccaccccbaKK",
    "KKaccccbacccccbaccccdddddccccccccccbbabcccccaccccbaKK",
    "KKaccccbacccccbacccccdddcccccccccccbbabcccccaccccbaKK",
    "KKaccccbacccccbaacccccccccccccccccbbaabcccccaccccbaKK",
    "KKabbbbbabbbbbbaacccccccccccccccccbbaabbbbbbabbbbbaKK",
    "KKabbbbbabbbbbbbabcccccccccccdddcbbbabbbbbbbabbbbbaKK",
    "KKabbbbbabbbbbbbaacccccccccccdddcbbaabbbbbbbabbbbbaKK",
    "KKabbSbbabbbbbbbaabcccccccccccccbbbaabbbbbbbabbSbbaKK",
    "KKabAWAbabbbbbbbbaabbcccccccccbbbbaabbbbbbbbabAWAbaKK",
    "KKabbKbbaaaaaaaabaaabbbcccccbbbbbaaabaaaaaaaabbKbbaKK",
    "KKabbbbbaKKKKKKKKbaaaabbbbbbbbbaaaabKKKKKKKKabbbbbaKK",
    "KKKabbbaKKKKKKKKKKbaaaaabbbbbaaaaabKKKKKKKKKKabbbaKKK",
    ".KKKaaaKKK......KKKbaaaaaaaaaaaaabKKK......KKKaaaKKK.",
    "..KKKKKKK........KKKKbaaaaaaaaabKKKK........KKKKKKK..",
    "...KKKKK..........KKKKKKaaaaaKKKKKK..........KKKKK...",
    "....................KKKKKKKKKKKKK....................",
    ".......................KKKKKKK......................."
  ] };

  const stem = { x: -4, y: -17, rows: [
    "..KKKKK..",
    ".KDBBBDK.",
    "KDCCCBBDK",
    "KDBBBABDK",
    "KDAAAABDK",
    "KDAAABBDK",
    "KDBBBABDK",
    "KDAAAABDK",
    "KDAAABBDK",
    "KDBBBABDK",
    "KDAAAABDK",
    "KDAAABBDK",
    "KDBBBABDK",
    "KDAAAABDK",
    "KDBAABBDK",
    "KDDBBBDDK",
    ".KDDDDDK.",
    "..KKKKK.."
  ] };

  const wheel = { x: -17, y: -10, rows: [
    ".............KKKKKKKKK.............",
    ".........KKKKRRRRRRRRRKKKK.........",
    ".......KKRRRPPPPPPPPPPPRRRKK.......",
    ".....KKRWWWPPRRRRRRRRRRRRRRRKK.....",
    "...KKRWWWRRRRMMMMMMMMMRRRRRRRRKK...",
    "..KKRWWRRMMMM.........MMMMRRRRRKK..",
    "..KRPPRMM.................MMRRRRK..",
    ".KMPPRM.....................MRRRMK.",
    ".KRPRM.......................MRRRK.",
    "KMRPR.........................RRRMK",
    "KMRRR.........................RRRMK",
    "KMMRRR.......................RRRMMK",
    ".KMRRRR.....................RRRRMK.",
    ".KMMRRRRR.................RRRRRMMK.",
    "..KMMRRRRRRRR.........RRRRRRRRMMK..",
    "..KKMMMRRRPPPRRRRRRRRRPPRRRRMMMKK..",
    "...KKMMMMRRRPPPPPPPPPPPRRRMMMMKK...",
    ".....KKMMMMMMRRRRRRRRRMMMMMMKK.....",
    ".......KKMMMMMMMMMMMMMMMMMKK.......",
    ".........KKKKMMMMMMMMMKKKK.........",
    ".............KKKKKKKKK............."
  ] };

  const nut = { x: -4, y: -3, rows: [
    "...JJJ...",
    ".KYWWGKK.",
    "KEHGGGHEK",
    "EEEGGGEEE",
    "KEEEHEEEK",
    ".KKEEEKK.",
    "...KKK..."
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
    const t = frame % 46;
    const lift = pulse(t, 3, 18, 26, 43);
    const y = -18 - Math.round(lift * 3);
    paint(stem, 0, y + 17);
    paint(valve);
    for (const [size, color] of [[4, "K"], [3, "R"], [1, "P"]]) {
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3 + lift * 3.3;
        stroke(0, y, Math.round(12 * Math.cos(a)), y + Math.round(6 * Math.sin(a)), size, color);
      }
    }
    paint(wheel, 0, y);
    paint(nut, 0, y);
    return canvas;
  };
})();
return gatevalve_16bit;
},
function(){
const piston_16bit = (() => {
  // エンジンピストン　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const arm = { x: -9, y: -5, rows: [
    "....KKKKKKKKKKK....",
    "...KDDDDDDDDDDDK...",
    "...KDSSSSSSSSDDK...",
    "...KDSSSSSSSSDDK...",
    "...KDSSSSSSSSDDK...",
    "....KSASSBBSSDDK...",
    "....KSASSBBSSDK....",
    "....KDASSBBSSDK....",
    "....KDASSBBSSDK....",
    "....KDASSBBSSDK....",
    "....KDASSBBSSDK....",
    "....KDASSBBSSDK....",
    "....KDASSBBSDDK....",
    ".....KSASBBSDDK....",
    ".....KSASBBSDK.....",
    ".....KDASBBSDK.....",
    ".....KDASBBSDK.....",
    ".....KDAAAASDK.....",
    "....KAAAAAAAAAK....",
    "...KAWWWBBBAAAAK...",
    "..KAAABBDDDBBAAAK..",
    ".KDAABDDKKKDDBAADK.",
    ".KDABDDK...KDDBADK.",
    ".KAABDK.....KDBAAK.",
    "KDABDK.......KDBADK",
    "KDABDK.......KDBADK",
    "KDDBDK.......KDBDDK",
    ".KDABSK.....KSBADK.",
    ".KDABDSK...KSDBADK.",
    ".KDDABDSKKKSDBADDK.",
    "..KDDABBSSSBBADDK..",
    "...KDDDDBBBDDDDK...",
    "....KDDDDDDDDDK....",
    ".....KKKDDDKKK.....",
    "........KKK........"
  ] };

  const skirt = { x: -16, y: -24, rows: [
    "...........KKKKKKKKKKK...........",
    ".....KKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKSSSSSSSSSKKKKKKKKK...",
    "..KKKKSSSSSAAAAAAAAASSSSSSSKKKK..",
    ".KKKSAACWWWWWWCCCCCCCAAAAASSSKKK.",
    "KKKSAAAAAAAAAAAAAAAAAAAAAAASSSKKK",
    "KKDDSAAAAAAAAAAAAAAAAAAAAASSSDDKK",
    "KKDCDDSSSSSAAAAAAAAASSSSSSSDDDDKK",
    "KKDDDDDDDDDDSSSSSSSSSDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDCDSCDDDDDDDDDDDDDDDDDDDSSDDDKK",
    "KKDCCCWWDCCAAAAAAAAAAAAADCCCCDDKK",
    "KKDDDDDWWWWWWWCCCCCCCCCCCCDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDCDSCDDDDDDDDDDDDDDDDDDDSSDDDKK",
    "KKDCCCWWDCCAAAAAAAAAAAAADCCCCDDKK",
    "KKDDDDDWWWWWWWCCCCCCCCCCCCDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKBSSCDDDDDDDDDDDDDDDDDDDSSBBKKK",
    ".KKBSSCWWCCAAAADDDAAAAAASSSSBBKK.",
    ".KKBSSCWWCCAADDAAADDAAAASSSSBBKK.",
    ".KKBSSCWWCCADDAAAAADDAAASSSSBBKK.",
    ".KKBSSCWWCCADAABKBAADAAASSSSBBKK.",
    ".KKBSSCWWCCDAABKKKBAADAASSSSBBKK.",
    ".KKBSSCWWCCDABKKKKKBADAASSSSBBKK.",
    ".KKBSSCWWCCDABBKKKBBADAASSSSBBKK.",
    ".KKSSSCCCCCADBBBKBBBDAAASSSSBKKK.",
    ".KKBSSCCCCCADDBBBBBDDAAASSSBBBKK.",
    ".KKKBSSSSSSSSDDBBBDDSSSSSSBBBKKK.",
    "..KKKBBSSSSSSSSDDDSSSSSSBBBBKKK..",
    "...KKKKBBBBBSSSSSSSBBBBBBBKKKK...",
    "....KKKKKKKKBBBBBBBBBKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 29, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const angle = t * Math.PI / 12;
    const shift = Math.round(2 - 2 * Math.cos(angle));
    tilt(arm, 0, 0, -.34 * Math.sin(angle), 0, shift);
    paint(skirt, 0, shift);
    return canvas;
  };
})();
return piston_16bit;
},
function(){
const woodscrew_16bit = (() => {
  // 木ねじ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const screw = { x: -24, y: -18, rows: [
    ".......................KKK..................",
    "......................KKKKK.................",
    ".....................KKKBKKK................",
    ".....................KKABBKKK...............",
    "....................KKKAABBKKK..............",
    "....................KKAAAABBKKK.............",
    "....................KKAAAAABBKKK............",
    "....................KKAAAAAABBKKK...........",
    "...................KKKAAAAAAABBKKK..........",
    "...................KKACCCAAAAABBKKK.........",
    "...................KKACCCCCCAAABBKKK........",
    "...................KKBAACCCCAAAABBKKK.......",
    "...................KKKBAAAAAAAAAABBKKK......",
    "...................KKKSAAAAAAAAAAABBKKK.....",
    "...................KKSACAAAAAAAABBBBBKKK....",
    "..................KKKAACCAAABBBBBBBBBBKKK...",
    ".................KKKAACCCSBBBBBBBBBBBBBKKK..",
    "................KKKSACCCSSSSBBBBBBBBBBBBKKK.",
    "................KKSACCCSSSSBBBBBBBBBBBBBBKKK",
    "...............KKKACCCSSSSBBBBBBBBBBBBBBBBKK",
    "..............KKKACCCSSSSBBBBBBBBBBBBBBKKKKK",
    ".............KKKSACCSSSBBBBBBBKKBBBKKKKKKKK.",
    ".............KKSACCCSSBBBBBBKKKKKKKKKKKK....",
    "............KKKACCCSSBBBBBBKKKKKKKKK........",
    "...........KKKACCCSSBBBBBKKKK...............",
    "..........KKKACCCSSBBBBBKKKK................",
    "..........KKBCCCSSBBBBBKKK..................",
    ".........KKKACCSSBBBBKKKK...................",
    "........KKKACCCSBBBBKKKK....................",
    ".......KKKACCCSBBBBKKK......................",
    ".......KKBCCCSBBBKKKK.......................",
    "......KKKACCSBBBKKKK........................",
    ".....KKKAASSBBKKKK..........................",
    "....KKKAASSBBKKKK...........................",
    "....KKBASBBBKKK.............................",
    "...KKKASBBKKKK..............................",
    "..KKKASBBKKKK...............................",
    ".KKKSSBKKKK.................................",
    ".KKBSBKKKK..................................",
    "KKKSBKKK....................................",
    "KKBKKKK.....................................",
    "KKKKKK......................................",
    ".KKK........................................"
  ] };

  const head = { x: -4, y: -24, rows: [
    ".......KKKKKK................",
    "....KKKKKKKKKKKK.............",
    "...KKKKSSAAAKKKKK............",
    "..KKKSAACCCCCCKAKK.K.........",
    ".KKKSAACCCWCWWCCCKKKK........",
    "..KBSSACCWWWWWWCCCKKKK.......",
    ".KKSSAACCCWWWWWWCCCAKKK......",
    ".KKBSAACCCCWWWWWWCCAAKKK.....",
    ".KKBSAACCCCCWCCWWCCAAAKKK....",
    "KKKSSSACCCCCCCCCCCCCAAAKKK...",
    ".KKBSSAACCCCCCCCCCCCCAAKK....",
    ".KKBSSSACCCCCCCCCCCCCAAAKK...",
    "KKKBBSAAACCCCCCCCCCCAAAAAKK..",
    ".KKBBSSAAACCCCCCCCCCAAAAAAKK.",
    ".KKKBSSSAAACCCCCCCCCCAAAAKKK.",
    ".KKBBBSSSAAAACCCCCCCAAAAAAKK.",
    "..KKBBBSSAAAAACAAAAAAAAAAAKKK",
    "...KKBBSSSAAAAAAAAAAAAAAAAAKK",
    "....KKBBSSSAAAAAAAAAAAAAAAAKK",
    "...KKKBBBSSSAAAAAAAAAAAAAAAKK",
    "....KKKBBBSSSSAAAAAAAAAAAASKK",
    ".....KKKBBBSSSSAAAAAAAAAAASKK",
    "......KKKBBBBSSSASAAAAAAAAKK.",
    ".......KKKKBBBSSSSSSAAASASKK.",
    "........KKKKBBBBBSSSSSSSSKKK.",
    ".........K.KKBKBBBBSBBSBKKK..",
    "............KKKKKKKKKKKKKK...",
    ".............KKKKKKKKKK.K....",
    "................K..K........."
  ] };

  const ridges0 = { x: -20, y: -6, rows: [
    "...............K............",
    "..............KKK...........",
    ".............KWSKKK.........",
    ".............KSWWKKK........",
    "............KKKSCSSKK.......",
    ".............KKKCSSSKK......",
    "...........K..KKKCSSSKK.....",
    "..........KKK...KKCSSSKKK...",
    ".........KWSKKK..KKKSSSKKK..",
    ".........KSWWKKK...KKSSSSKK.",
    "........KKKSCSSKK...KKSSSSKK",
    ".........KKKCSSSKKK..KKKSSSK",
    ".......K..KKKCSSSKKK...KKSSK",
    "......KKKK..KKKSSSSKK...KKKK",
    ".....KWSKKK..KKKSSSSKK....K.",
    ".....KSWWSKK...KKKSSSK......",
    "....KKKCSSSKKK...KKSSK......",
    ".....KKKCSSSKKK...KKKK......",
    "...K..KKKKSSSSKK....K.......",
    "..KKKK..KKKSSSSK............",
    ".KWSKKKK..KKKSSK............",
    ".KSWWSKKK...KKKK............",
    "KKKCSSSSKK....K.............",
    ".KKKKSSSSK..................",
    "...KKKKSSK..................",
    ".....KKKKK..................",
    ".......KK..................."
  ] };

  const ridges1 = { x: -19, y: -8, rows: [
    "..............K..............",
    ".............KKK.............",
    "............KWSKK............",
    "............KSWWKKK..........",
    "...........KKKSCSKKK.........",
    "............KKKSCSSKK........",
    ".............KKKCSSSKK.......",
    "...........K...KKCSSSKK......",
    "..........KKK...KKCSSSKKK....",
    ".........KWSKKK..KKKSSSKKK...",
    ".........KSWWKKK...KKSSSSKK..",
    "........KKKSCSSKK...KKSSSSKK.",
    ".........KKKCSSSKKK..KKKSSSKK",
    ".......K..KKKCSSSKKK...KKSSSK",
    "......KKKK..KKKSSSSKK...KKSSK",
    ".....KWSKKK..KKKSSSSKK...KKKK",
    ".....KSWWSKK...KKKSSSK.....K.",
    "....KKKCSSSKKK...KKSSK.......",
    ".....KKKCSSSKKK...KKKK.......",
    "...K..KKKKSSSSKK....K........",
    "..KKKK..KKKSSSSK.............",
    ".KWSKKKK..KKKSSK.............",
    ".KSWWSKKK...KKKK.............",
    "KKKCSSSSKK....K..............",
    ".KKKKSSSSK...................",
    "...KKKKSSK...................",
    ".....KKKKK...................",
    ".......KK...................."
  ] };

  const ridges2 = { x: -18, y: -9, rows: [
    "..............K..............",
    ".............KKK.............",
    "............KWSKK............",
    "............KSWWKKK..........",
    "...........KKKSCSKKK.........",
    "............KKKSCSSKK........",
    "..........K..KKKCSSSKK.......",
    ".........KKK...KKCSSSKK......",
    "........KWSKKK..KKCSSSKKK....",
    "........KSWWKKK..KKKSSSKKK...",
    ".......KKKSCSSKK...KKSSSSKK..",
    "........KKKCSSSKK...KKSSSSKK.",
    "......K..KKKCSSSKK...KKKSSSKK",
    ".....KKK...KKCSSSKKK...KKSSSK",
    "....KWSKKK..KKKSSSKKK...KKSSK",
    "....KSWWKKK...KKSSSSKK...KKKK",
    "...KKKSCSSKK...KKSSSSKK....K.",
    "....KKKCSSSKKK..KKKSSSK......",
    ".....KKKCSSSKKK...KKSSK......",
    "...K...KKKSSSSKK...KKKK......",
    "..KKKK..KKKSSSSKK....K.......",
    ".KWSKKKK..KKKSSSK............",
    ".KSWWSKKK...KKSSK............",
    "KKKCSSSSKK...KKKK............",
    ".KKKKSSSSK.....K.............",
    "...KKKKSSK...................",
    ".....KKKKK...................",
    ".......KK...................."
  ] };

  const ridges3 = { x: -18, y: -4, rows: [
    "...........K............",
    "..........KKK...........",
    ".........KWSKKK.........",
    ".........KSWWKKK........",
    "........KKKSCSSKK.......",
    ".........KKKCSSSKK......",
    ".......K..KKKCSSSKK.....",
    "......KKK...KKCSSSKKK...",
    ".....KWSKKK..KKKSSSKKK..",
    ".....KSWWKKK...KKSSSSKK.",
    "....KKKSCSSKK...KKSSSSKK",
    ".....KKKCSSSKKK..KKKSSSK",
    "...K..KKKCSSSKKK...KKSSK",
    "..KKKK..KKKSSSSKK...KKKK",
    ".KWSKKK..KKKSSSSKK....K.",
    ".KSWWSKK...KKKSSSK......",
    "KKKCSSSKKK...KKSSK......",
    ".KKKCSSSKKK...KKKK......",
    "..KKKKSSSSKK....K.......",
    "....KKKSSSSK............",
    "......KKKSSK............",
    "........KKKK............",
    "..........K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 30, 1, 1);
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
    const t = frame % 44;
    const twist = pulse(t, 4, 17, 23, 39);
    const h = Math.round(3 * twist);
    paint(screw, -h, h);
    paint([ridges0, ridges1, ridges2, ridges3][Math.round(8 * twist) % 4], -h, h);
    paint(head, -h, h);
    for (let i = 0; i < 2; i++) {
      const a = twist * Math.PI * 1.2 + i * Math.PI / 2;
      const dx = Math.round(6 * Math.cos(a) - 3 * Math.sin(a));
      const dy = Math.round(6 * Math.cos(a) + 3 * Math.sin(a));
      stroke(11 - h - dx, -11 + h - dy, 11 - h + dx, -11 + h + dy, 3, "D");
    }
    return canvas;
  };
})();
return woodscrew_16bit;
},
function(){
const flatwasher_16bit = (() => {
  // 平座金　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const silver = { x: -24, y: -17, rows: [
    "....................KKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKCCCAWWWKKKKKKKKK............",
    "..........KKKKKKAACWWWCAWWWAAAAAAKKKKKK..........",
    "........KKKKKSAWWWWCCCAWWWAAAAAAAAAAKKKKK........",
    ".......KKKKSWWWAACCCCCAWWWAAAAAAAAAASSKKKK.......",
    "......KKKSWWWAAACCCCCAWWWAAAAAAAAAASSSSAKKK......",
    ".....KKKSWWSAAACCCCCAWWWAAAAAAAAAASSSSAAAKKK.....",
    "....KKKWWSSSAAACCCCCAWWWAAAAAAAAAASSSSAAAAKKK....",
    "...KKKWWSSSAAACCCCCAWWDDDDDAAAAAASSSSAAAAAWKKK...",
    "..KKKWWSSSSAAACCCCCDDDDDDDDDDDAAASSSSAAAAAWAKKK..",
    ".KKKSWSSSSAAACCCCDDDDDBBBBBDDDDDSSSSAAAAAWACSKKK.",
    ".KKSWWSSSAAACCCCDDDBBBBBBBBBBBDDDSSAAAAAWACCCSKK.",
    ".KKSWSSSSAAACCCDDBBBBBKKKKKBBBBBDDSAAAAAWACCCSKK.",
    "KKKSSSSSAAACCCDDBBKKKKKKKKKKKKKBBDDAAAAWACCCCCKKK",
    "KKSSSSSAAACCCCDBBKKKKKK...KKKKKKBBDAAAWACCCCCCSKK",
    "KKSSSSSAAACCCDDBKKK...........KKKBDDAAWACCCCCCSKK",
    "KKSSSSAAACCCCDBKKK.............KKKBDAWACCCCCCCSKK",
    "KKSSSAAACCCCCDKKK...............KKKDWACCCCCCCCSKK",
    "KKSSSAAACCCCCAKK.................KKAWACCCCCCCSSKK",
    "KKBSAAACCCCCAWKKK...............KKKWACCCCCCCCSBKK",
    "KKBSSACCCCCAWWWKKK.............KKKSACCCCCCCCCSBKK",
    "KKBSSACCCCCAWWWAKKKK.........KKKKSWACCCCCCCCCSBKK",
    "KKDBSSCCCCAWWWAAAKKKKKK...KKKKKKSWACCCCCCCCCSBDKK",
    "KKKSSSSCCAWWWAAAAWWKKKKKKKKKKKWWWACCCCCCCCCCCCKKK",
    ".KKSSSSSCAWWWAAAAAWWWAKKKKKSWWWAWACCCCCCCCCCCCKK.",
    ".KKDSSSSSWWWAAAAAAAAWWWWWWWWWAAWACCCCCCCCCCCCDKK.",
    ".KKKDSSSSSCAAAAAAAAAASSSSAAAAAWACCCCCCCCSCCCDKKK.",
    "..KKKDSSSSCCCAAAAAAAASSSSAAAAAWACCCCCCCSCCCDKKK..",
    "...KKKDSSSSSCCCSAAAASSSSAAAAAWACCSCCCSCCCCDKKK...",
    "....KKKDSSSSSSSCCCCSSSSSAAAASSCCCCSSBBCCCDKKK....",
    ".....KKKDSSSSSSSSSCCCCCCCCCCCCSSSBBBBBCCDKKK.....",
    "......KKKDDSSSSSSSBBBSSSSSSSBBBBBBBBBBDDKKK......",
    ".......KKKKDDSSSSSBBBBBBBBBBBBBBBBBBDDKKKK.......",
    "........KKKKKDDDSSBBBBBBBBBBBBBBBDDDKKKKK........",
    "..........KKKKKKDDDDDBBBBBBBDDDDDKKKKKK..........",
    "............KKKKKKKKKDDDDDDDKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 28, 1, 1);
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
    const t = frame % 46;
    const rock = pulse(t, 3, 16, 20, 40);
    const height = 1 - .36 * rock;
    stretch(silver, 0, 0, 1, height);
    if (t >= 5 && t < 25) {
      const x = -19 + 2 * (t - 5);
      const y = -Math.round(12 * height * Math.sqrt(1 - x * x / 441));
      shine(x, y, 2, "W");
    }
    return canvas;
  };
})();
return flatwasher_16bit;
},
function(){
const whetstone_16bit = (() => {
  // 砥石　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf",
    W: "#fffefa", P: "#ff7f7d", H: "#71303a", J: "#954336",
    O: "#ce6042", T: "#ffad78", I: "#ffce99", Q: "#104967",
    c: "#198be8", d: "#55cdff", s: "#fa9366", t: "#ffdbba",
    o: "#ec5632"
  };

  const stone = { x: -25, y: -17, rows: [
    ".................................KKK...............",
    "...............................KKKKKKK.............",
    ".............................KKKKKOKKKKK...........",
    "...........................KKKKKOOsOOKKKKK.........",
    ".........................KKKKKOOsIsssOOKKKK........",
    ".......................KKKKKOOsIIssssssOOKKKK......",
    ".....................KKKKKOOsIIsssssssssOOKKKKK....",
    "...................KKKKKOOsIIsssssssssssssOOKKKKK..",
    ".................KKKKKOOsIIsssssssssssssssssOOKKKK.",
    "...............KKKKKOOsIIsssssssssOOOsssssssssOOKKK",
    ".............KKKKKOOsIIsssssssssssTTTTsssssssssOOKK",
    "...........KKKKKOOsIIsssssssPPssssssssssssssssOOHKK",
    ".........KKKKKOOsIIsssssssPPssssssssssssTsssOOooHKK",
    ".......KKKKKOOsIIsssssssPPssssssssssssTTssOOooooHKK",
    ".....KKKKKOOsIIssssssssssssOOsssssssTTssOOooooJJHKK",
    "...KKKKKOOsIIsssssssssssssssssssssTTssOOooooJJJJHKK",
    ".KKKKKOOsIIssssOOsssssssssssssssTTssOOooooJJJJJJHKK",
    "KKKKOOsIIsssssssssssssssssssssTTssOOooooJJJJJJJHHKK",
    "KKOOssIsssssssssssssssssssssTTssOOooJJJJJJJJJHHHBKK",
    "KKHOOssssssssssssTTTssssssTTssOOooooJJJJJJJHHHAABKK",
    "KKHJHOOsssssssssssssssOOTTssOOooooJJJJJJJHHHAAASBKK",
    "KKHJJJHOOsssssssssssssTTssOOooooJJJJJJJHHHAAASSBBKK",
    "KKHJJJJJHOssssssssssTTssOOooooJJJJJJJHHHAAASSBBBKKK",
    "KKHJJJJJJJOOssssssTTssOOooooJJJJJJJHHSSSSSSBBBKKKK.",
    "KKHJJJJJJJJJOOssTTssOOooooJJJJJJJHHAAAASSBBBKKKKK..",
    "KKHJJJJJJJJJJJOOssOOooooJJJJJJJHHHAAASSBBBKKKKK....",
    "KKHHHJJJJJJJJJJJOOoooJJJJJJJJHHHAAASSBBBKKKKK......",
    "KKBHHHHJJJJJJJJJooooJJJJJJJHHBBBASSBBBKKKKK........",
    "KKBSSHHHHJJJJJJJooJJJJJJJHHHAAASSBBBKKKKK..........",
    "KKBSSSSHHHHJJJJJJJJJJJJHHHAAASSBBBKKKKK............",
    "KKKBSSSSBBHHHJJJJJJJJHHHAAASSBBBKKKKK..............",
    ".KKKKBSSSSSHHHHJJJJHHHAAASSBBBKKKKK................",
    "..KKKKKBSSSSSHHHJHHHAAASSBBBKKKKK..................",
    "....KKKKKBSSSSSHBBAAASSBBBKKKKK....................",
    "......KKKKBBSSSSBBASSBBBKKKKK......................",
    "........KKKKBBSSBBSBBBKKKKK........................",
    ".........KKKKKBBSBBBKKKKK..........................",
    "...........KKKKKBBKKKKK............................",
    ".............KKKKKKKK..............................",
    "...............KKKK................................"
  ] };

  const drop = { x: -2, y: -3, rows: [
    "..Q..",
    ".QcQ.",
    "QWWcQ",
    "dddcc",
    "QdccQ",
    ".QcQ.",
    "..Q.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 29, 1, 1);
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
    paint(stone);
    if (t < 23) {
      const x = -19 + t * 1.3;
      const y = Math.round(-x * .5 - 8);
      stroke(Math.round(x), y, Math.round(x + 6), y + 3, 2, "t");
      stroke(Math.round(x + 2), y + 1, Math.round(x + 4), y + 2, 1, "W");
    }
    const size = pulse(t, 6, 14, 26, 34);
    if (size > .26) stretch(drop, 0, 0, size, size, -4, 6 + Math.round(10 * pulse(t, 11, 30, 35, 41)));
    return canvas;
  };
})();
return whetstone_16bit;
},
function(){
const tweezers_16bit = (() => {
  // ピンセット　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const top = { x: -24, y: -25, rows: [
    ".......................................KKK.",
    ".....................................KKKKKK",
    "...................................KKKKKBKK",
    "..................................KKKKBABKK",
    ".................................KKKBAWSKKK",
    "................................KKKBAWSBKK.",
    "...............................KKKBWWSAKKK.",
    "..............................KKKBWASABKK..",
    ".............................KKKBWASAAKKK..",
    "............................KKKBWAAAABKK...",
    "...........................KKKBWACAAAKKK...",
    "..........................KKKBWACAAAKKK....",
    ".........................KKKBWACAAABKK.....",
    "........................KKKBWACAAABKKK.....",
    ".......................KKKBWACAAABKKK......",
    "......................KKKBWACAAABKKK.......",
    ".....................KKKBWACAAABKKK........",
    "....................KKKBWACAAABKKK.........",
    "...................KKKBWACAAABBKK..........",
    "...................KKBWACAAAABKKK..........",
    "..................KKKWACAAAABKKK...........",
    ".................KKKBWCAAAABKKK............",
    "................KKKBWCAAAABKKK.............",
    "...............KKKBWCAAAABBKK..............",
    "..............KKKBWCAAAABBKKK..............",
    ".............KKKBWCAAAABBKKK...............",
    "............KKKBWCAAAABBKKK................",
    "...........KKKBWAAAAABBKKK.................",
    "..........KKKBWAAAAABBKKK..................",
    ".........KKKBWAAAAABBBKK...................",
    "........KKKBWAAAAABBBKKK...................",
    ".......KKKBWAAAAABBBKKK....................",
    "......KKKBWAAAAABBBKKK.....................",
    ".....KKKBWAAAAABBBKKK......................",
    "....KKKBWAAAAAABBBKK.......................",
    "....KKBWAAAAAABBBKKK.......................",
    "...KKKWAAAAAABBBKKK........................",
    "...KKBAAAAAABBBKKK.........................",
    "..KKKAAAAAABBBKKK..........................",
    "..KKBAAAAABBBKKK...........................",
    ".KKKAAAAABBBBKK............................",
    ".KKBAAAABBBBKKK............................",
    "KKKAAABBBBBKKK.............................",
    "KKBBBBBBBBKKK..............................",
    "KKKBBBBBBKKK...............................",
    ".KKKBBBBBKK................................",
    "..KKKBBBKKK................................",
    "...KKKBKKK.................................",
    "....KKKKK..................................",
    ".....KKK..................................."
  ] };

  const lower = { x: -22, y: -16, rows: [
    "............................................KKKK.",
    "..........................................KKKKKKK",
    "........................................KKKKKBBKK",
    ".......................................KKKKBBBKKK",
    "......................................KKKBBSBBKK.",
    "....................................KKKKBAABBKKK.",
    "...................................KKKKAAAABKKK..",
    "..................................KKKBAAAABBKK...",
    "................................KKKKBAAABBBKKK...",
    "...............................KKKKAAAABBBKKK....",
    "..............................KKKBAAAABBBKKK.....",
    "............................KKKKBAAASBBBKKK......",
    "...........................KKKKAAAASBBKKKK.......",
    "..........................KKKBAAAASBBKKKK........",
    "........................KKKKBAAASBBBKKK..........",
    ".......................KKKKAAAASBBBKKK...........",
    ".....................KKKKBAAAASBBBKKK............",
    "....................KKKKBAAASSBBBKKK.............",
    "...................KKKBAWAASSBBKKKK..............",
    ".................KKKKBAWAASBBBKKKK...............",
    "................KKKKBWWASSBBBKKK.................",
    "...............KKKBAWAASSBBBKKK..................",
    ".............KKKKBAWAASSBBBKKK...................",
    "............KKKKBWWASSSBBBKKK....................",
    "...........KKKBAWAASSBBBKKKK.....................",
    ".........KKKKBAWAASSBBBKKKK......................",
    "........KKKKBWWASSSBBBKKK........................",
    "......KKKKBAWAASSSBBBKKK.........................",
    ".....KKKKBAAAASSSBBBKKK..........................",
    "....KKKBSAAASSSBBBKKKK...........................",
    "..KKKKBAAAASSSBBBKKKK............................",
    ".KKKKBAAAASSSBBBKKK..............................",
    "KKKBSSAASSSSBBBKKK...............................",
    "KKBSSSSSSSSBBBKKK................................",
    "KKBSSSSSSBBBBKKK.................................",
    "KKSSSSSSBBBKKKK..................................",
    "KKSSSBBBBBKKKK...................................",
    "KKBBBBBBBKKK.....................................",
    "KKKKKKKKKKK......................................",
    ".KKKKKKKKK......................................."
  ] };

  const end = { x: -21, y: 15, rows: [
    "ASSSDD..",
    "SACCSD..",
    "SSCCSSD.",
    "SSSSASD.",
    "SSSSSSSD",
    "DDSSSDDD",
    "DDDDDDD.",
    "..DDD..."
  ] };

  const ribs = { x: -9, y: 1, rows: [
    ".............C..",
    "............B.C.",
    "..........C..B.C",
    ".........B.C..B.",
    "..........B.C...",
    ".......C...B....",
    "......B.C.......",
    "....C..B.C......",
    "...B.C..B.......",
    ".C..B.C.........",
    "B.C..B..........",
    ".B.C............",
    "..B............."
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
    const t = frame % 40;
    const squeeze = pulse(t, 3, 10, 12, 18) + pulse(t, 19, 24, 26, 35);
    const angle = .076 * squeeze;
    tilt(top, -19, 18, angle);
    tilt(lower, -19, 18, -angle);
    tilt(ribs, -19, 18, -angle);
    paint(end);
    return canvas;
  };
})();
return tweezers_16bit;
},
function(){
const pipewrench_16bit = (() => {
  // パイプレンチ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const grip = { x: -24, y: -13, rows: [
    "......................KKK...................",
    ".....................KKKKKKKKKKKKK..........",
    "....................KKKRKKKKKKKKKKK.........",
    "...................KKKRPPEEEEEEEEKKKKK......",
    "..................KKKRPPPREEEEEEEEKKKKK.....",
    ".................KKKRPPPRRREEEEEEEEKSKKK....",
    ".................KKRPPPRRRRRREEEEEEADSKKK...",
    ".................KKRPPRRRRRRRREEEEAAADSKKK..",
    ".................KKKRRRRRRRRRRRESAAASSDSKKK.",
    "..................KKRRRRRRRRRRRSAAASSSSDSKKK",
    "..................KKRRRRRRRRRRSSAAAAAASSDSKK",
    ".................KKKRRRRRRRRRRESSSAAAASSSKKK",
    "................KKKRERRRRRRRREESSSSSSSSSKKK.",
    "...............KKKRPPRRRRRRREEEESSSSSSSSKK..",
    "..............KKKRPPPREEEEEEEEEEEKSSSSSKKK..",
    ".............KKKRPPPRRRREMEEEMMKKKKKSSKKK...",
    "............KKKRPPPRRRREMEEEMMKKKKKKKKKK....",
    "...........KKKRPPPRRRREMEEEMMKKK...KKKK.....",
    "..........KKKMPPPRRRREMEEEMMKKK.............",
    ".........KKKMRPPRRRREMEEEMMKKK..............",
    "........KKKMRPPPRRREMEEEMMKKK...............",
    ".......KKKMRPPPRRREMEEEMMKKK................",
    "......KKKMRPPPRRREMEEEMMKKK.................",
    ".....KKKMRPPPRRREMEEEMMKKK..................",
    "....KKKMRPPPRRREMEEEMMMKK...................",
    "...KKKMRPPPRRREMEEEMMMKKK...................",
    "..KKKMRPPPRRREMEEEMMMKKK....................",
    ".KKKMRKKKRRREMEEEMMMKKK.....................",
    "KKKMRKKKKKRREEEEMMMKKK......................",
    "KKMRKKKKKKKREEEMMMKKK.......................",
    "KKMKKKK.KKKKRRMMMKKK........................",
    "KKMKKK...KKKRMMMKKK.........................",
    "KKMKKKK.KKKKMMMKKK..........................",
    "KKMMKKKKKKKMMMKKK...........................",
    "KKKMRKKKKKMMMKKK............................",
    ".KKKMMKKKMMMKKK.............................",
    "..KKKKKMMMMKKK..............................",
    "...KKKKKKKKKK...............................",
    "......KKKKKK................................"
  ] };

  const hook = { x: -4, y: -23, rows: [
    "..............KKKKKKKK........",
    ".............KKKKKKKKKK.......",
    "............KKKCCWWWSKKK......",
    "...........KKKCCCWWWSSKKK.....",
    "..........KKKCCCCSSSAASKKK....",
    ".........KKKCCCCASSSAAASKKK...",
    "........KKKCCCSSSASSSAAABKKK..",
    ".......KKKCCCSSSSBAASSAAABKKK.",
    "......KKKCCCSSSSBBDDASSAAABKKK",
    ".....KKKSCCSSSSBBKDDDASSAAABKK",
    "....KKKSSSSSSSBBKKKSSDSSSAAKKK",
    "...KKKSSSSSSSBBKKKKSSDDSBBKKK.",
    "..KKKSSSSSSSBBKKKKKKKDSSBKKK..",
    "..KKSBBBSSSBBBKK..KKKKSSKKK...",
    ".KKKBBBBSSBBBKKK....KKKKKK....",
    "KKKBBBBBSBBBKKK......KKKK.....",
    "KKBBBBBBBBBKKK................",
    "KKBBBBKKKBKKK.................",
    "KKBBBKKKKKKK..................",
    "KKKKKKK.KKK...................",
    ".KKKKK........................"
  ] };

  const wheel = { x: -5, y: -19, rows: [
    "......K........",
    ".....KDK.......",
    "...KKDDDK......",
    "..KDDDDDDK.....",
    ".KDDDADDDDK....",
    "KDDBBDADDDDK...",
    ".KDBBBDADDDDK..",
    "..KDBBBDADDDDK.",
    "...KDBBBDADDDDK",
    "....KDBBBDADDK.",
    ".....KDBBBDAK..",
    "......KDBBBDK..",
    ".......KDBBK...",
    "........KDK....",
    ".........K....."
  ] };

  const teeth = { x: 11, y: -9, rows: [
    ".B....",
    "BC....",
    "C..B..",
    "..BC..",
    "..C..B",
    "....BC",
    "....C."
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
    const t = frame % 40;
    const shift = Math.round(4 * pulse(t, 3, 16, 22, 37));
    paint(hook, 2 - shift, shift - 2);
    paint(grip);
    paint(teeth);
    paint(wheel);
    for (let i = 0; i < 4; i++) {
      const u = i * 2 + shift % 2;
      stroke(-2 + u, -14 + u, 1 + u, -17 + u, 1, i % 2 ? "S" : "C");
    }
    return canvas;
  };
})();
return pipewrench_16bit;
},
function(){
const staplegun_16bit = (() => {
  // タッカー　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d"
  };

  const strike = { x: 14, y: 9, rows: [
    "..KKKKK..",
    ".KDBBBDK.",
    "KDCCCCCDK",
    "KDAAASSDK",
    "KDAAASSDK",
    "KDAAASSDK",
    "KDBAASSDK",
    "KDDBBSSDK",
    ".KDDDSSK.",
    "..KKKKK.."
  ] };

  const lever = { x: -23, y: -21, rows: [
    "....KKKK...................................",
    "..KKKKKKKKKK...............................",
    ".KKKKMMKKKKKKKKK...........................",
    "KKKMRRPWWWMKKKKKKKKK.......................",
    "KKRRRRPPPPWWWWPKKKKKKKKKK..................",
    "KKMRRRRRRPPPPPPPPPPKKKKKKKKK...............",
    "KKMRRRRRRRRRRRPPPPPPPPPPKKKKKKKK...........",
    "KKMMRRRRRRRRRRRRRRPPPPPPPPPKKKKKKKKK.......",
    "KKMMMMMRRRRRRRRRRRRRRRRPPPPRMMMKKKKKKK.....",
    "KKMMMMMMMMMMRRRRRRRRRRRRRRRRRRRRMMMKKKK....",
    "KKKKKMMMMMMMMMMMMMRRRRRRRRRRRRRRRRRMMKKK...",
    ".KKKKKKKKKKMMMMMMMMMMMMRRRRRRRRRRRRRMMKK...",
    "....KKKKKKKKKKKKMMMMMMMMMMMMRRRRRRRRMMKKK..",
    "..........KKKKKKKKKKKKMMMMMMMMMMMMRRRMMKKK.",
    "...............KKKKKKKKKKKKKMMMMMMMMMMMMKK.",
    ".....................KKKKKKKKKKMMMMMMMMMKKK",
    "...........................KKKKKMMMMMMMMMKK",
    "..............................KKKMMMMMMKKKK",
    "...............................KKKMMKKKKKK.",
    "................................KKKKKKKK...",
    ".................................KKKK......"
  ] };

  const body = { x: -25, y: -11, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKKK..",
    "..KKKAAWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAASBKKK.",
    ".KKKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWAASABKKK",
    ".KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADCWWAADABBKK",
    ".KKBAAAAADDDDDDDDDDDDDDDDDDDDDDAAAAAADCCCAADABBKK",
    ".KKBAAAADDDKKKKKKKKKKKKKKKKKKDDDAAAAADDAAADDABBKK",
    ".KKBAAADDDKKKKKKKKKKKKKKKKKKKKDDDAASSSDDDDDSABBKK",
    ".KKBAADDDKKK................KKKDDDSSCCCDDDSSABBKK",
    ".KKBAADDKKK..................KKKDDSSCCCSSSSSABBKK",
    ".KKBAADDKK....................KKDDSSWWCSSSSSABBKK",
    ".KKBAADDKK....................KKDDSSWWCSSSSSABBKK",
    ".KKBAADDKK....................KKDDSSWWCSSSSSABBKK",
    ".KKBAADDKKK..................KKKDDSSWWCSSSSSABBKK",
    ".KKBAADDDKKK.....KKKKKKKK...KKKDDDSSCCCSSDDDABBKK",
    ".KKBAADDDDKKKKKKKKKKKKKKKKKKKKDDDDASCCCSSDDDABBKK",
    ".KKBAAADDDDKKKKKKKPPPPRRKKKKKDDDDAASCCCSSDDDABBKK",
    ".KKBAAAADDDDDDDDDRRRRRRRRDDDDDDDAAASCCCSSDDDABBKK",
    "KKKDDAAAADDDDDDDDRRRRRRRRDDDDDDAAAASCCCSSSSSABBKK",
    "KKDAADAAAAAAAAAAAARRRRRRAAAAAAAAAAASSSSSSSSSABBKK",
    "KKDAADBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBKK",
    "KKDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKKK",
    "KKDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK.",
    "KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const squeeze = pulse(t, 4, 12, 15, 23) + pulse(t, 24, 30, 32, 39);
    const kick = t === 13 || t === 31 ? 2 : 0;
    paint(strike, 0, kick + 1);
    tilt(lever, 15, -5, -.29 * squeeze + .13, 0, -kick);
    paint(body, 0, -kick);
    return canvas;
  };
})();
return staplegun_16bit;
},
function(){
const hosereel_16bit = (() => {
  // ホースリール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    Z: "#008c9a", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const rest = { x: -24, y: -24, rows: [
    "..........KKKKKKKKKKKKKKK....................",
    "......KKKKKKKKKKKKKKKKKKKKKK.................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKK................",
    "....KKKKKKKDDDDDDDDDDDDDKKKKKKKKKK...........",
    "...KKKKDBBDSSSSSSSSSSDDDDBDKKKKKKKK..........",
    "...KKKDWWDDDDDDDDDDDDDDDDDADKKKKKKKK.........",
    "..KKKKDBSDDDDDDDDDDDDDDDDDBDKDBBDKKKK........",
    "..KKKDDDBBDDDDDDDDDDDDDDDBDDDWWAADKKK........",
    "..KKKDSDDDDDDDDDDDDDDDDDbbbbbSSSBDKKK........",
    "..KKKDSBDKKKKKKKKKKKKbbbbbbbbbbbBDKKKK.......",
    "..KKKDSBDKKKKKKKKKKbbbbbbbbbbbbbbbKKKKK......",
    "..KKKDSBDKKKKKKKUUUUUUUUUUUUUUUUUbbbKKKK.....",
    "..KKKDSBDKKKKUUUUULLLLUULUULUULUULUUbKKKK....",
    "..KKKDSBDKKVUUUUUUUUULLLLVLLVLLVLLVLLVKKK....",
    "..KKKDSBDKUUUUUUUUUUUUUULLULLULLULLULLUKKK...",
    "..KKKDSBDVUUUUUUUUUUUUUUULLVLLVLLVLLVLLVKKK..",
    "..KKKDSBVUUUUUUUUUUUUUUUUUULVULVULVULVULVKK..",
    "..KKKDSBUUUUUUUUUUUUUUUUUUULLULLULLULLULLKKK.",
    "..KKKDSVUUUUUUUUUUUUUUUUUUUULLULLULLULLULLKK.",
    "..KKKDVUUUUUUUUUUUUUUUUUUUUUULVULVULVULVULVK.",
    "..KKKDVUUUUUUUUUUUUUUUUUUUUUULVULVULVULVULVK.",
    "..KKKDVUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVKK",
    "..KKKDUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK",
    "..KKKVUUUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK",
    "..KKKVUUUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK",
    "..KKKVUUUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK",
    "..KKKVUUUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK",
    "..KKKVVUUUUUUUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVK",
    "..KKKDVUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK.",
    "..KKKDVUUUUUUUUUUUUUUUUUUUUUUUVUUVUUVUUVUUVK.",
    "..KKKDVVUUUUUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVK.",
    "..KKKDVVUUUUUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVK.",
    "..KKKDSVVUUUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVK..",
    "..KKKDSBVVUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVKK..",
    "..KKKDSBVVUUUUUUUUUUUUUUUUUVVUVVUVVUVVUVVK...",
    "..KKKDSBDVVVUUUUUUUUUUUUUVVVVVVVVVVVVVVVK....",
    "..KKKDSBDKVVVUUUUUUUUUUUVVVVVVVVVVVVVVVKK....",
    "..KKKDSBDKKVVVVVUUUUUVVVVVVVVVVVVVVVVVKK.....",
    ".KKKKDBBDKKKKVVVVVVVVVVVVVVVVVVVVVVVKKKK.....",
    "KKKKDDDDDBBBBBBBVVVVVVVVVVVVVVVVVDBBDKKKK....",
    "KKKDWWDDWWWWWWWWAAAAAAAAbbbbbDDDDAAAADKKK....",
    "KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK....",
    "KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK....",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const reel = { x: -25, y: -17, rows: [
    "..............KKKKKKK..............",
    "...........KKKKKKKKKKKKK...........",
    ".........KKKKKKbbbbbKKKKKK.........",
    ".......KKKKKbbcccccbbbbKKKKK.......",
    "......KKKKbcccccccccccbbbKKKK......",
    ".....KKKbcccccccccccccccbbbKKK.....",
    "....KKKbcccdddddcccccccccbbbKKK....",
    "...KKKbccnnndddaaaaaccccccbbbKKK...",
    "...KKaccnnnnnaaaaaaaaacccccbbaKK...",
    "..KKKccnnnnaaaabbbbbaaaaccccbbKKK..",
    ".KKKacddnnaaabbbbbbbbbaaacccbbaKKK.",
    ".KKaccdddaabbbbbBBBbbbbbaacccbbaKK.",
    ".KKaccdddabbbbBBbbbBBbbbbacccbbaKK.",
    ".KKacccdaabbbcccccccbBbbbaaccbbaKK.",
    "KKKcccccabbbBcnddnncbbBbbbacccbbKKK",
    "KKaccccaabbbccnddnnccbBbbbaaccbbaKK",
    "KKaccccabbbBccnnnnnccbaBbbbaccbbaKK",
    "KKaccccabbbBcccccccccbaBbbbaccbbaKK",
    "KKaccccabbbBacccccccbbaBbbbaccbbaKK",
    "KKaacccabbbbBcccccccbaBbbbbacbbaaKK",
    "KKKaccccbbbbBaaabbbaaaBbbbbccbbaKKK",
    ".KKaccccabbbbBaaaaaaaBbbbbaccbbaKK.",
    ".KKaaccccbbbbbBBaaaBBbbbbbccbbaaKK.",
    ".KKaaccccabbbbbbBBBbbbbbbaccbbaaKK.",
    ".KKKaaccccbbbbbbbbbbbbbbbccbbaaKKK.",
    "..KKKabccccbbbbbbbbbbbbbccbbbaKKK..",
    "...KKaabcccccbbbbbbbbbcccbbbaaKK...",
    "...KKKaabccccccbbbbbccccbbbaaKKK...",
    "....KKKaaabcccccccccccbbbaaaKKK....",
    ".....KKKaaaabbcccccbbbbaaaaKKK.....",
    "......KKKKaaaaabbbbbaaaaaKKKK......",
    ".......KKKKKaaaaaaaaaaaKKKKK.......",
    ".........KKKKKKaaaaaKKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const handle = { x: -4, y: -4, rows: [
    "...BBB...",
    "..SSSBB..",
    ".SWWSSBB.",
    "KBSSSBBBK",
    "KBBBBBBBK",
    "KKBBBBBKK",
    ".KKBBBKK.",
    "..KKKKK..",
    "...KKK..."
  ] };

  const nozzle = { x: -1, y: -4, rows: [
    "............KKKKK..",
    "..KKKKKKKKKKHJJJHK.",
    ".KVNNNNNNNNHYYHGGHK",
    "KVZZZZZZZZZHOOHOJCK",
    "KVNUUUUUUUUHOOHOJCK",
    "KVVNNNNNNNNHJOHJJCK",
    ".KVVVVVVVVVHHJHJHHK",
    "..KKKKKKKKKKHHHHHK.",
    "............KKKKK.."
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
    const t = frame % 48;
    const reelIn = pulse(t, 1, 20, 27, 47);
    const angle = Math.PI * (1.3 + reelIn * 2);
    const x = -8 + Math.round(10 * Math.cos(angle));
    const y = Math.round(10 * Math.sin(angle));
    paint(rest);
    paint(nozzle, 9 - Math.round(8 * reelIn), 7);
    paint(reel);
    stroke(-8, 0, x, y, 6, "a");
    stroke(-8, 0, x, y, 4, "A");
    stroke(-8, -1, x, y - 1, 1, "W");
    disk(-8, 0, 2, "S");
    paint(handle, x, y);
    return canvas;
  };
})();
return hosereel_16bit;
}
]);
