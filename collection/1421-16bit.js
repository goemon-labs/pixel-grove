window.pixelBatch("1421-16bit",[
function(){
const stethoscope_16bit = (() => {
  // 聴診器　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", Q: "#104362",
    Z: "#027c89", X: "#24cab9", z: "#92ffdc"
  };

  const earpieces = { x: -2, y: -2, rows: [
    ".......KKKKKK.....KKKKKK........",
    "......KKKKKKKK...KKKKKKKK.......",
    ".....KKKDBBDKKK.KKKDBBDKKK......",
    "....KKKDWWCCDKK.KKDWWCCDKKKK....",
    "...KKKKDAAABDKK.KKDAAABDBKKKK...",
    "..KKKBBDAAABDKK.KKDAAABDBBBKKK..",
    "..KKBBBDBABBDKK.KKDBABBDCCBBKK..",
    ".KKKBCCDDBBDDKK.KKDDBBDDCCCBKKK.",
    ".KKBBCCBDDDDKKK.KKKDDDDBCCCBBKK.",
    "KKKBCCCBKKKKKK...KKKKKKKBCCCBKKK",
    "KKBBCCCBKKKKK.....KKKKKKBCCCBBKK",
    "KKBCCCBKKK............KKKBCCCBKK",
    "KKBCCCBKK..............KKBCCCBKK",
    "KKBCCCBKK..............KKBCCCBKK",
    "KKKBCCBKK.............KKKBCCBKKK",
    ".KKBCCCKKK............KKBCCCBKK.",
    ".KKBCCCBKK............KKBCCCBKK.",
    ".KKBCCCBKK............KKBCCCBKK.",
    ".KKBCCCBKK...........KKKBCCCBKK.",
    ".KKBCCCBKKK..........KKBCCCBBKK.",
    ".KKKBCCCBKK..........KKBCCCBKKK.",
    "..KKBCCCBKK..........KKBBCCBKK..",
    "..KKBCCCBKK..........KKKKBBBKK..",
    "..KKKKKKKKK...........KKKKKKKK..",
    "...KKKKKKK..............KKKKK..."
  ] };

  const yoke = { x: 1, y: 14, rows: [
    ".KKKKKK.............KKK....",
    "KQQQQQQK...........KQQQKKK.",
    "KQZXXZQK...........KQXXZZQK",
    "KQZzXZQK..........KQQXXZZQK",
    "KQQzXXZK..........KQZXXZQQK",
    ".KQzXXZQK.........KQXXXZQK.",
    ".KQzXXZQK.........KQXXZZQK.",
    ".KQZXXZQK........KQQXXZZQK.",
    ".KQQXXXZK........KQZXXZQQK.",
    "..KQZXXZQK......KQQZZZZQK..",
    "..KQZXXZZQKKKKKKQQZZZZQQK..",
    "...KQXXXZZZQQQQQZZZZZQQK...",
    "...KQZXXXXZZZZZZZZZZZQK....",
    "....KQZXXXXZZZZZZZZZQQK....",
    "....KQQZZXXZZZZZZZZQQK.....",
    ".....KQQQZZZZZZZZZQQK......",
    "......KKQQQZZZZZQQQK.......",
    "........KKBSSSSBQKK........",
    "........KBWWWWWWBK.........",
    "........KBBSSSSBBK.........",
    ".........KBBBBBBK..........",
    ".........KQZZZZQK..........",
    ".........KQQQQQQK..........",
    "..........KKKKKK..........."
  ] };

  const chestpiece = { x: 25, y: 6, rows: [
    ".........KKKKKKK.........",
    "......KKKKKKKKKKKKK......",
    ".....KKKKKBBBBBKKKKK.....",
    "....KKKSSSCCCCCSBBKKK....",
    "...KKKSSCCCCCCCCCBBKKK...",
    "..KKKSACCCZZZZZCCCBBKKK..",
    ".KKKSACCXzzzXXXZCCCBBKK..",
    ".KKSSCCXzzzAAAXXZCCCBKKK.",
    ".KKSACCzzWCCCAAXZZCCBBKK.",
    "KKKSCCXXzCWWCCAAXZCCCBKKK",
    "KKDSCCXXBACCCAAABZQCCBDKK",
    "KKDSCCXXBAAAAAAABZQCCBDKK",
    "KKDSCCQXBBAAAAABBZQCCBDKK",
    "KKDSCCCXXBBAAABBZQCCCBDKK",
    "KKDBSCCQXXBBBBBZQQCCBBDKK",
    "KKKDBCCCQQZBBBZQQCCCBDKKK",
    ".KKDBBCCCQQQQQQQCCCBBDKK.",
    ".KKKDBBCCCCQQQCCCCBBDKKK.",
    "..KKDDBBCCCCCCCCCBBDDKK..",
    "..KKKDDBBBCCCCCBBBDDKKK..",
    "...KKKDDDDBBBBBDDDDKKK...",
    "....KKKKDDDDDDDDDKKKK....",
    ".....KKKKDDDDDDDKKKK.....",
    ".......KKDBSSBBDKK.......",
    ".......KKDDBBBDDKK.......",
    ".......KKKDDDDDKKK.......",
    "........KKKKKKKKK........",
    ".........KKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 48;
    const tap = pulse(t, 3, 8, 8, 13) + .72 * pulse(t, 13, 18, 18, 24);
    const dx = 3 + Math.round(1 * Math.sin(t * Math.PI / 24)), dy = Math.round(3 * tap);
    for (const [width, color] of [[7,"K"],[5,"Q"],[3,"Z"],[1,"X"]]) {
      let x = 14, y = 33;
      for (let j = 1; j <= 24; j++) {
        const u = j / 24, a = Math.PI * u;
        const nx = 14 + Math.round((23 + dx) * (.5 - .5 * Math.cos(a)));
        const ny = 33 + Math.round((dy - 5) * u + Math.sin(a) * (15 + tap));
        stroke(x, y, nx, ny, width, color);
        x = nx; y = ny;
      }
    }
    paint(earpieces);
    paint(yoke);
    paint(chestpiece, dx, dy);
    return canvas;
  };
})();
return stethoscope_16bit;
},
function(){
const ivbag_16bit = (() => {
  // 点滴バッグ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", Z: "#008ba8", b: "#0b61bb",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const bag = { x: -2, y: -2, rows: [
    "............KKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKK...........",
    ".........KKKKAAAAAAAAAAAKKKK.........",
    "......KKKKKKAAKKKKKKKKKAAKKKKKK......",
    "..KKKKKKKKAACKKKKKKKKKKKCAAKKKKKKKK..",
    ".KKKKKKAAACCCKK.......KKCCCAAAKKKKKK.",
    ".KKAAACCCCCCSKK.......KKSCCCCCAAAAKK.",
    ".KKACCCCCCCCCKKKKKKKKKKKCCCCCCCCCAKK.",
    ".KKACCCCCCCCCCKKKKKKKKKCCCCCCCCCCAKK.",
    ".KKACCCAAAAAAAAAAAAAAAAAAAAAAACCCAKKK",
    "KKKCCCAACCCCCCCCCCCCCCCCCCCCCAACCAAKK",
    "KKACCAACCCCCCCCCCCCCCCCCCCCCCCAACCAKK",
    "KKACAACWWCCCCCCCCCCCCCCCCCCCCCCAACAKK",
    "KKACACCWWCCCCCCCCCCCCCCCCCCCCCCCACAKK",
    "KKACACCWWdCCCCCCCCCCCndddCCCCCCCACAKK",
    "KKACACCWWCCCCCCCCCCCCCCCCCCCCCCCACAKK",
    "KKACACdWWnCCCCCCCCCCCCCCCCCCCCdCACAKK",
    "KKACACdWWnnnnCCCCCCCCCCCCCCCCndCACAKK",
    "KKACAcdWWnnnnnnnCCCCCCCnnnnnnddcACAKK",
    "KKACAcdWWnnnnnnnnnnnnnnnbbbbbbbcACAKK",
    "KKACAcdWWnnnnnnnnnnnnnnnnnnndddcACAKK",
    "KKAAAcdWWnnnnnnnnnnnnnnnnnnndddcACAKK",
    "KKAAAcdWWnnnnnnnnnnnnnnnnnnbbbbcACAKK",
    "KKKAAcdWWnnnnnnnnnnnnnnnnddddddcAAKKK",
    ".KKAAcdWWnnnnnnnnnnnnddddddddddcAAKK.",
    ".KKAAcdWWnnnnnnnndddddddbbbbbbbcAAKK.",
    ".KKAAcdWWnnnnndddddddddddddddddcAAKK.",
    ".KKAAcdnnnnndddddddddddddddddddcAAKK.",
    ".KKAAccnndWWWWWWWWdddddddddbbbbcAAKK.",
    ".KKAAAccddWWWWWWWWdddddddddddccAAAKK.",
    ".KKACAAcccccccccccccccccccccccAACAKK.",
    ".KKAACAAcccccccccccccccccccccAACAAKK.",
    ".KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "..KKKKAAABSSBCCCCCCBBBBBBBCCAAAKKKK..",
    "...KKKKKBCCCCBAAAABBBBBBBBBAAKKKKK...",
    ".....KKKBAAASBKKKKBSSSSSSSBKKKKK.....",
    "......KKZZZZZZKKKKSWWWWWWWSKKK.......",
    "......KKZZZZZZKKKBCCCCCCCCCBKK.......",
    "......KKZZZZZZKKKBWCWWWWCCCBKK.......",
    "......KKKKKKKKKKKBWCWWWWCCCBKK.......",
    ".......KKKKKKKKKKBWCWWWWCCCBKK.......",
    "...............KKBWCCCCCCCCBKK.......",
    "...............KKBWCCCCCCCCBKK.......",
    "...............KKBWCCCCCCCCBKK.......",
    "...............KKBCcccccccCBKK.......",
    "...............KKBScccccccSBKK.......",
    "...............KKKBSSBSBSSBKKK.......",
    "................KKKBBSSSBBKKK........",
    ".................KKKBBABBKKK.........",
    "..................KKKBBAKKKK.........",
    "...................KKKBBAAKKK........",
    "....................KKKBBBAKKK.......",
    ".....................KKKKBBAKK.......",
    "......................KKKKBBKK.......",
    "........................KKKKKK.......",
    ".........................KKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(bag);
    const cycle = t % 20;
    const radius = cycle < 3 ? 0 : cycle < 7 ? 1 : 2;
    if (cycle < 14) {
      const y = 35 + Math.round(Math.max(0, cycle - 8) ** 2 * .18);
      disk(20, y, radius, "c");
      if (radius > 0) dot(20, y - 1, "n");
      if (radius > 1) dot(19, y, "W");
    }
    if (cycle >= 14 && cycle < 18) {
      span(17, 41, 7, "d");
      span(18, 41, 4, "W");
    }
    return canvas;
  };
})();
return ivbag_16bit;
},
function(){
const eyedrops_16bit = (() => {
  // 目薬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", a: "#153b84", b: "#0b61bb",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const bottle = { x: -2, y: 7, rows: [
    ".............KKKKKKKKKKK.............",
    "............KKKKKKKKKKKKK............",
    "...........KKKCCCCCCCSSKKK...........",
    "..........KKKSWWCCCCCSSSKKK..........",
    "..........KKBAWWSSSSSAASBKK..........",
    "..........KKBSSSCCCCCAASBKK..........",
    "..........KKBAWWCCCCCAASBKK..........",
    ".........KKKBAWWCCCCCSCSSKKK.........",
    "........KKKSSWWWWWWWSSSCSSKKK........",
    ".......KKKSCCWWWWWWWCCCCCCSKKK.......",
    ".......KKBSAAWWWWWWWAAAAASSBKK.......",
    ".......KKKBSSSSSSSSSSSSSSSBKKKK......",
    "......KKKBABBBBBBBBBBBBBBBABKKKK.....",
    "....KKKKACCWWWWWWnnnnnnnCCCABBKKKK...",
    "...KKKKACWWWWWWWnnnnnnnnnnCCAABKKKK..",
    "..KKKBAWWWWWWWnnnnnnnnnnnnnCCAAABKKK.",
    ".KKKACWWWWWWnnnnnnnnnnnnnnnnnCCAABKK.",
    ".KKACCWWWWWnCCCCnnnnnnnnnnnCCnCCABKK.",
    ".KKACCWWWCCCCCCCCCCCCnnnnCCCCCCCABKK.",
    ".KKACCWWWCCCCCCCCCCCCCCCCCCCCCCCABKK.",
    ".KKACCWWWCCCCCCCCCCCCCCCCCCCCnCCABKK.",
    ".KKACCWWWCCnnnnnnnnnCCCCCCCdccCCABKK.",
    ".KKACCWWWnnnnnnnnnnnnnnnnnnddccCABKK.",
    ".KKACCWWWnnnnnnnnnnnnnnnnnnddccCABKK.",
    ".KKACCWWWnnnnnnnnnnnnnnnnnnddCcCAAKKK",
    ".KKACCWWWnnnnnnnnnnnnnnnnnnddCcCAABKK",
    "KKKACCWWWnnnnnnnnnnnnnnnnnnddCcCAABKK",
    "KKBACCWWWnnnnnnnnnnnnnnnnnnddCcCAABKK",
    "KKBACCddnnnnnnnnnnnnnnnnnnnddCcCAABKK",
    "KKBACCdddnnnnnnnnnnnnnnnnndddCcCAABKK",
    "KKBACCdWWWnnnnnnnnnnnnnnnddddCcCAABKK",
    "KKBACCdWWWdddddddddddddddddddccCAABKK",
    "KKBACCdWWWdddddddddddddddddddccCAABKK",
    "KKBACCCdddddddddddddddddddddccnCAABKK",
    "KKBACCCndddddddddddddddddddccnCCABBKK",
    "KKBAACCCnccCCCCCCCCCccccccccnCCAABKKK",
    "KKKBACCCnnnnnnnnnnnnnnnnnnnnCCCABBKK.",
    ".KKKBACCCCCCCCCCCCCCCCCCCCCCCCAABKKK.",
    "..KKKBBAAAAAAAAAAAAAAAAAAAAAAAABBKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const lid = { x: 4, y: -2, rows: [
    ".......KKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKK...",
    "...KKKKKaaaaaaaaaaKKKKK..",
    "..KKKaaaaaaaaaaaaaaaaKKK.",
    "..KKabnWWWWWWnnnnnnbaaKK.",
    ".KKKbdnnnnnnnnnnnnnbbaKKK",
    "KKKbcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabcddddddccccccccbbbaKK",
    "KKabbddddddcccccccbbbbaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaccccccccccccccccaaaKK",
    "KKKaaaaaaaaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 12, 1, 1);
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
    const t = frame % 48;
    paint(bottle);
    const twist = pulse(t, 5, 19, 24, 38);
    const dy = -Math.round(twist * 4);
    paint(lid, 0, dy);
    for (let x = 7 + Math.round(twist * 10) % 4; x <= 24; x += 4) {
      stroke(x, 5 + dy, x, 11 + dy, 1, x < 16 ? "b" : "a");
      stroke(x + 1, 5 + dy, x + 1, 11 + dy, 1, x < 16 ? "n" : "d");
    }
    return canvas;
  };
})();
return eyedrops_16bit;
},
function(){
const pill_16bit = (() => {
  // 錠剤　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa"
  };

  const sidewall = { x: -2, y: 10, rows: [
    "..................KKKKKKKKK........................",
    ".............KKKKKKKKKKKKKKKKKKK...................",
    ".KKKKKKKKKKKKKKKKKKAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKAAAAAAAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKK",
    "KKBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAASSBBBBBBBBBBBBBBKK",
    "KKBSSSSSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSSSBKK",
    "KKBSSCSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSBKK",
    "KKBSACCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBKK",
    "KKBSACCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBKK",
    "KKBSACCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBSSBKK",
    "KKBSACCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBSSBKK",
    "KKBSACCWWCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBSSBKK",
    "KKBSACCWWCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBSSBKK",
    "KKBAACCWWCCCCAACCCCAAAAAAAAAAAAAAAAAAAAAABBBBBSSBKK",
    "KKBAACCWWCCCCAACCCCAAAAAAAAAAAAAAAAAABBBABBBBBSSBKK",
    "KKBAACCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBABBBBBSSBKK",
    "KKBAACCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBABBBBBSSBKK",
    "KKBAACCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBABBBBBSSBKK",
    "KKBBACCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBABBBBBSBBKK",
    "KKBBACCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBABBBBBSBBKK",
    "KKKBSCCWWCCCCAACCCCAAAAAAAAAAAAAAACCBBBBSBBSSBSBKKK",
    ".KKBBACCCCCCCAACCCCAAAAAAAAAAAAAAACCBBBBSSSSSSBBKK.",
    ".KKBBBACCCCCCAACCCCAAAAAAAAAAAAAAACCBBBBSSSSSBBBKK.",
    ".KKKBBBCCCCCCAACCCCAAAAAAAAAAAAAAACCBBBBSSSSBBBKKK.",
    "..KKKBBBCCCCCAACCCCAAAAAAAAAAAAAAACCBBBBSSSBBBKKK..",
    "...KKKBBBSCCCAACCCCAAAAAAAAAAAAAAACCBBBBSSBBBKKK...",
    "....KKKBBBBSAAACCCCAAAAAAAAAAAAAASCCBBBBBBBBKKK....",
    ".....KKKBBBBBSAAAAAAAAAAAAAAAAASSSBBBBBBBBBKKK.....",
    "......KKKKBBBBBBSSSACCCCCCCCSSSSSSSBBBBBBKKKK......",
    ".......KKKKKKBBBBBBBBSSSSSSSSSBBBBBBBBKKKKKK.......",
    ".........KKKKKKKBBBBBBBBBBBBBBBBBBBKKKKKKK.........",
    "............KKKKKKKKKBBBBBBBBBKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKKKK...................."
  ] };

  const face = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKKCCCCCCCCCKKKKKKKKK............",
    "..........KKKKKSSAACWWWWWWWCCCCCCCCKKKKKK..........",
    "........KKKKSSSAAAWWWWWWWWWWWWWWCCCCCCKKKKK........",
    ".......KKKKCWSSSAAWWWWWWWWWWWWWWWWWCCCCCKKKK.......",
    ".....KKKKCWWWWSSSAAWWWWWWWWWWWWWWWWWWCCCCCKKKK.....",
    "....KKKKWWWWWWWSSSAAWWWWWWWWWWWWWWWWWWWCCCCKKKK....",
    "...KKKAWWWWWWWWWSSSAAWWWWWWWWWWWWWWWWWWWCCCCAKKK...",
    "..KKKAWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWWWWCCCCAKKK..",
    "..KKACWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWWWCCCCCAKK..",
    ".KKKCWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWWWCCCCCKKK.",
    ".KKACWWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWWCCCCCAKK.",
    "KKKAWWWWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWWCCCCAKKK",
    "KKACWWWCWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWWCCCCCAKK",
    "KKACWWWCCWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWWWCCCCCAKK",
    "KKACCWWWCWWWWWWWWWWWWWWSSSSAAWWWWWWWWWWWWWCCCCCCAKK",
    "KKAACWWWCCWWWWWWWWWWWWWWSSSAAWWWWWWWWWWWWWCCCCCAAKK",
    "KKAACCWWWCCWWWWWWWWWWWWWSSSSAAWWWWWWWWWWCCCCCCCAAKK",
    "KKSACCWWWCCCWWWWWWWWWWWWWSSSSAAWWWWWWWWCCCCCCCCASKK",
    "KKKAACCWWCCCWWWWWWWWWWWWWWSSSSAAWWWWWWCCCCCCCCAAKKK",
    ".KKSAACCWWCCCCWWWWWWWWWWWWWSSSSAAWWWCCCCCCCCCAASKK.",
    ".KKKAAACCCCCCCCCCCWWWWWWWWWWSSSSAAWWWCCCCCCCAAAKKK.",
    "..KKSAAACCCCCCCCCCCCCCWWWWWCCSSSSAAWWWCCCCCAAASKK..",
    "..KKKSAAACCCCCCCCCCCCCCCCCCCCCSSSSAAWWWCCCAAASKKK..",
    "...KKKSSAAACCCCCCCCCCCCCCCCCCCCSSSSAAWWWAAASSKKK...",
    "....KKKSSAAAACCCCCCCCCCCCCCCCCCSSSSSAAWWWASSKKK....",
    ".....KKKSSSAAAAACCCCCCCCCCCCCCCCSSSSSAAWWSSKKK.....",
    "......KKKSSSSAAAAAAAACCCCCCCCCCCASSSSSAASSKKK......",
    ".......KKKKSSSSSAAAAAAAAAAAAAAAAAASSSSSSKKKK.......",
    "........KKKKKSSSSSSSSAAAAAAAAASSSSSSSSKKKKK........",
    "..........KKKKKKSSSSSSSSSSSSSSSSSSSKKKKKK..........",
    "............KKKKKKKKKKSSSSSSSKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 56;
    const lean = Math.sin(t * Math.PI / 28);
    const shift = y => Math.round(lean * (40 - y) * .057);
    bend(sidewall, (j, y) => shift(y));
    bend(face, (j, y) => shift(y));
    if (lean > .3) {
      stroke(12 + shift(3), 3, 33 + shift(26), 26, 2, lean > .72 ? "B" : "S");
      stroke(14 + shift(3), 3, 35 + shift(26), 26, 1, "C");
    }
    if (lean < -.25) stroke(12 + shift(3), 3, 33 + shift(26), 26, 2, lean < -.7 ? "C" : "A");
    return canvas;
  };
})();
return pill_16bit;
},
function(){
const crutch_16bit = (() => {
  // 松葉杖　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#773a21",
    J: "#9c5525", O: "#c47e3b", T: "#e9a656", I: "#ffd18e",
    F: "#fff3bc"
  };

  const post = { x: -2, y: -2, rows: [
    "...KKKK...................KKKK...",
    ".KKKKKKKKKK...........KKKKKKKKKK.",
    "KKKKDDKKKKKKKKKKKKKKKKKKKKKDDKKKK",
    "KKDOOODDDDKKKKKKKKKKKKKDDDOIIODKK",
    "KKDIFFFFFOOODDDDDDDOOOOOIIIIIODKK",
    "KKDOIIIIIIIIIIIIIIIIIIIIIIIIOODKK",
    "KKDOOOOIIIIIIIIIIIIIIIIIOOOOOODKK",
    "KKDDOOOOOOOOOOOOOOOOOOOOOOOOODDKK",
    "KKKDDDOOOOOOOOOOOOOOOOOOOOODDDKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKKBCWSSBKKKKKKKKKBCCSSBKKKK..",
    "....KKBCWSSBKKKKKKKKKBCWSSBKK....",
    "....KKKCWSSBKK.....KKBCWSSBKK....",
    ".....KKCWCSBKK.....KKBCWSBKKK....",
    ".....KKBWCSBKK.....KKBCWSBKK.....",
    ".....KKBWCSBKKKKKKKKKBWCSBKK.....",
    ".....KKBCCSSBKKKKKKKKBWCSBKK.....",
    ".....KKBCKKHJJJJJJJJJHKKSBKK.....",
    ".....KKBKKHIIIIITTTTTTHKKBKK.....",
    ".....KKBKKHJOOOOOOOOJJHKKBKK.....",
    ".....KKBKKHHJJJJJJJJJHHKKBKK.....",
    ".....KKBKKKHHHHHHHHHHHKKKBKK.....",
    ".....KKKDKKKKKKKKKKKKKKKDBKK.....",
    "......KKDDDSBKKKKKKKBCDDDKKK.....",
    "......KKBCCSBKKKKKKKBCCSBKK......",
    "......KKBCCSBKK...KKBCCSBKK......",
    "......KKBCCSBKKK.KKKBCCSBKK......",
    "......KKBCCCSBKK.KKBSCCSBKK......",
    "......KKKBCCSBKKKKKBCCCBKKK......",
    ".......KKBCCCSBKKKKBCCSBKK.......",
    ".......KKKBCCSBKKKBCCCBKKK.......",
    "........KKBCCCSKKKBCCSBKK........",
    "........KKKBCCSBKBCCCBKKK........",
    ".........KKBCCDDDDDCSBKK.........",
    ".........KKKBCDDDDDCBKKK.........",
    "..........KKBCAAACCSBKK..........",
    "..........KKKBWAACCBKKK..........",
    "...........KKBDDDDDBKK...........",
    "...........KKBDDDDDBKK...........",
    "...........KKBWAASSBKK...........",
    "...........KKBWAABSBKK...........",
    "...........KKBWAABSBKK...........",
    "...........KKBWAASSBKK...........",
    "...........KKBWAABSBKK...........",
    "...........KKBWAABSBKK...........",
    "...........KKBAAASSBKK...........",
    "...........KKBAAASSBKK...........",
    "...........KKBSSSSSBKK...........",
    "...........KKKKKKKKKKK...........",
    "............KKKKKKKKK............"
  ] };

  const foot = { x: 8, y: 42, rows: [
    "...KKKKKKK...",
    "..KDBBBBBDK..",
    ".KDAAAAAAADK.",
    ".KDBSSSSBBDK.",
    ".KDDBBBBBDDK.",
    ".KKDDDDDDDKK.",
    "KKSSSSSSSSSKK",
    "KKKDDDDDDDKKK",
    ".KKBBBBBBBKK.",
    "..KKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 9, 1, 1);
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
    const press = pulse(t, 7, 16, 20, 31);
    const angle = Math.sin(t * Math.PI / 26);
    const compression = Math.round(press * 2);
    bend(post, (j, y) => (48 - y) * angle * .087, compression);
    stretch(foot, 14, 51, 1 + .07 * press, 1 - .22 * press);
    return canvas;
  };
})();
return crutch_16bit;
},
function(){
const tooth_16bit = (() => {
  // 歯　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", S: "#8189b7", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa", d: "#6fd3ff", n: "#c7f6ff"
  };

  const enamel = { x: -2, y: -2, rows: [
    "..........KKKKKKKKKK......KKKKKKKKKK..........",
    "........KKKKKKKKKKKKKK.KKKKKKKKKKKKKKK........",
    "......KKKKKSSSSSSSSKKKKKKKKSSAAAASSKKKKK......",
    "....KKKKKSSSAACCCSSSSKKKSSSAACCCCCAAAKKKKK....",
    "...KKKKSAACCWWWWCCCASSSSAAACCCCCCCCCCCSKKKK...",
    "...KKSACCWWWWWWWWWWWCCAAACCCCWWWWWWWWCCASKKK..",
    "..KKKACWWWWWWWWWWWWWWCCCCCCWWWWWWWWWWWCCASKK..",
    "..KKSCWWWWWWCCCCWWWWWWWCCWWWWWWWWWWWWWCCAAKKK.",
    ".KKKACWWWWWWWCCCCCCCCWWWWWWWCCWWWWWWWWWCCASKK.",
    ".KKSCWWWWWWWWWCCAACCCCCWWCAACCCCWWWWWWWCCASKKK",
    "KKKCCWWWWWWWWWWWCAAAACCCAAACCCCWWWWWWWWWCASSKK",
    "KKSCWWWWWWWWWWWWWCCAAAAAAACCCWWWWWWWWWWWCASSKK",
    "KKACWWWWWWWWWWWWWWCCCAAACCCCWWWWWWWWWWWCCAASKK",
    "KKACCWWWWWWWWWWWWWWWCCAACCWWWWWWWWWWCWWCCAASKK",
    "KKACCWWWWWWWWWWWWWWWWCACCWWWWWWWWWWCCWWCCAASKK",
    "KKACCWWWWWWWWWWWWWWWWCCCWWWWWWWWWCCCCWCCCAASKK",
    "KKSCCWWWCCWWWWWWWWWWWWCWWWWWWWWWCCCCWWCCCAASKK",
    "KKSACCWWCCCCWWWWWWWWWWWWWWWWWWWWCCCCWCCCCAASKK",
    "KKSACCWWCCCCWWWWWWWWWWWWWWWWWWWWCCCWCCCCAASSKK",
    "KKSACCWWWCCCWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASSKK",
    "KKKAACWWWCCCCWWWWWWWWWWWWWWWWWWWCWCCCCCAAASKKK",
    ".KKSACCWWCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCAAASKK.",
    ".KKKACCWWWWCCWWWWWWWWWWWWWWWWWWWWWCCCCAAASSKK.",
    "..KKSACWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAASKKK.",
    "..KKSACWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAASKK..",
    "..KKSSCCWWWWWWWWWWCCCCCCCWWWWWWWWCCCCCAASSKK..",
    "..KKKSACWWWWWWWWWCCCCCCCCCCWWWWWWCCCCCAASKKK..",
    "...KKSACCWWWWWWWWCCCCAACCCCCWWWWWCCCCAAASKK...",
    "...KKSACCWWWWWWWCCCCAAAAACCCWWWWWCCCCAASSKK...",
    "...KKSSACWWWWWWCCCCAASSSAACCWWWWWCCCCAASKKK...",
    "...KKSSACCWWWWWCCCAASSSSAACCCWWWCCCCAAASKK....",
    "...KKSSACCWWWWWCCCAASSSSSAACCWWWCCCCAASSKK....",
    "...KKKSACCCWWWCCCCAASSKSSAACCWWCCCCCAASKKK....",
    "....KKSAACCWWWCCCCASSSKKSAACCWWCACCCAASKK.....",
    "....KKSSACCWWWCCCAASSKKKSAACCWCCACCAASSKK.....",
    "....KKSSACCWWWCCCAASSKKKSAACCCCACCCAASSKK.....",
    "....KKKSACCCWCCCCAASSKKKSAACCCCACCCAASKKK.....",
    ".....KKSACCCWCCCCAASSKKKSSAACCCACCAASSKK......",
    ".....KKSSACCCCCCCAASSKKKSSAACCACCCAASSKK......",
    ".....KKKSACCCCCCCASSSKKKSSAACCACCAAASKKK......",
    "......KKSACCCCCCAASSKKKKKSAACCCCCAASSKK.......",
    "......KKSSACCCCCAASSKK.KKSAACCCCAAASKKK.......",
    "......KKSSACCCCCAASSKK.KKSAACCCCAASSKK........",
    "......KKKSAACCCAAASSKK.KKSSAACCAASSKKK........",
    ".......KKSSACCCAAASSKK.KKSSAAAAAASSKK.........",
    ".......KKKSAACAAASSSKK.KKSSSAAAASSKKK.........",
    "........KKKSAAAAASSKKK.KKKSSAAASSSKK..........",
    ".........KKSSSAASSSKK...KKKSSSSSSKKK..........",
    ".........KKKSSSSSSKKK....KKSSSSSKKK...........",
    "..........KKKKSSSKKK.....KKKSSKKKK............",
    "...........KKKKKKKK.......KKKKKKK.............",
    ".............KKKKK.........KKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(enamel);
    if (t < 31) {
      const x0 = t * 2 - 6;
      enamel.rows.forEach((row, j) => {
        const y = enamel.y + j;
        for (let i = 0; i < row.length; i++) {
          const x = enamel.x + i;
          const d = x + Math.round((y - 9) * .28) - x0;
          if (row[i] === "." || row[i] === "K") continue;
          if (d >= 0 && d < 4) dot(x, y, d === 3 ? "n" : "W");
        }
      });
    }
    const glint = Math.round(4 * pulse(t, 19, 23, 24, 29));
    if (glint > 0) {
      shine(37, 6, glint + 1, "d");
      shine(37, 6, glint);
    }
    return canvas;
  };
})();
return tooth_16bit;
},
function(){
const ear_16bit = (() => {
  // 耳　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351a2b", W: "#fff9e4", j: "#662537", H: "#943e35",
    J: "#c95e45", O: "#ea8261", T: "#ffa27b", I: "#ffcc99",
    F: "#ffe7bc"
  };

  const outer = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKK............",
    "............KKKKKHHHHOOOOHHHKKKKK..........",
    "..........KKKKKHOTTTTTTOOOOOHHKKKKK........",
    ".........KKKKOOTTTIIIIIIIIITOOOHKKKK.......",
    "........KKKHTTTIFFFFFFFFFFIIITOOOHKKK......",
    ".......KKKTTIIFFWFFFFFFFFIIIIIITOOHKKK.....",
    "......KKKTIIFFWWFFFFFFFIIIIIIIIIITOHKKK....",
    ".....KKKTIFFWWFFFFFFIIJJJJIIIIIIIITOHKK....",
    "....KKKOTFFFFFFFIIJJJJJJJJJJIIIIIITOOKKK...",
    "...KKKOTIFFFFIIIJJJJJJJJJJJJJIIIIIITOOKKK..",
    "...KKOTTFFFFFIIJJJJJJHHHJJJJJJJIIIITOOHKK..",
    "..KKKTTFFFFFIJJJJJJHHHHHHHHHJJJJIIIITOOKKK.",
    "..KKHTIFFFFFJJJJJHHIIOOOOOHHHJJJJIIITOOHKK.",
    "..KKOTFFFFFIJJJHHIIIOOOOOHHHHHJJJIIIITOHKK.",
    ".KKKOIFFFFFJJJJIIIIIOOOOHHHHHHHJJJIIITOHKK.",
    ".KKHTIFFFFIJJJHIIIIOOOOHHJJHHHTHJJIIITOOKKK",
    "KKKHTTIFFFIJJJIIIIIOOOHHJJJJTTTTJJJIITOOHKK",
    "KKHOTTIFFFJJJHFFIIOOOHHJJJTTTTTTJJJITTOOHKK",
    "KKHOTTIFFFJJJIFFIIOOOHHJTTTTTTTTTJJITOOHHKK",
    "KKHOOTTFFIJJJFFFIIOOOHHJTTTTTTTTJJTITOOHKKK",
    "KKKHOTTIFIJJIFFIIIOOOHHTTTTTTTTJJJTTTOOHKK.",
    ".KKHOOTIFIIJIFFIIIOOHHHTTTTTTJJJJTTTOOHHKK.",
    ".KKHHOTIFIIJJIIIIIIOHHHHHHHHJJJJTTTOOOHKKK.",
    ".KKKHOOTIIIJJIIIIIIIIOHHIIIHHJJTTTTOOHHKK..",
    "..KKHHOTIIIJJJIIIIIIIIIIIIjjHTIIIITTHHKKK..",
    "..KKKHOOTIIJJJIIIIIIIIIIIjjjjTIIIITTHKKK...",
    "...KKKHOOIIIJJJIIIIIIIIjjjjjTTIIIIITTKK....",
    "....KKHOOOIIJJJIIIIIIIjjjjjjTIIIIIITTKK....",
    "....KKKHOOTIJJJJIIIIIIjjjjjjTIIIIITTKKK....",
    ".....KKKHOOIIJJJIIIIIIjjjjjTTIIIIITTKK.....",
    "......KKKOOOIJJJJIIIIHHjjjjTTTTIITTKKK.....",
    ".......KKHOOIIJJJIIIIHHjjjjjTTTTTTTKK......",
    ".......KKKOOOIJJJIIIIIHjjjjjTTTTTHHKK......",
    "........KKHOOTTJJIIIIIJJHjjHTTTTOHHKK......",
    "........KKHOOOTJIIIIIIIJTTTTTTTTOOHKK......",
    "........KKHHOOTTIIIIIIITTTTTTTTOOOHKK......",
    ".......KKKHHOOTTIIIIIITTTTTTTOOOOHKKK......",
    ".......KKHHHOTTTTIIIIITIITTOOOOHHKKK.......",
    ".......KKHHHOTITTTTIIIIIIIIOOHHKKKK........",
    ".......KKHHHOTIIITTIIIIIIIOOOHKKKK.........",
    ".......KKHHOTTIIIIIIIIIIIIOOHHKK...........",
    ".......KKHHOTTIFFFIIIIIIIOOOHKKK...........",
    ".......KKKHOOTIFFFFFIIIIIOOHHKK............",
    "........KKHHOTIIIFFFIIIIOOOHHKK............",
    "........KKHHOOTIIIIIIITOOOHHKKK............",
    "........KKHHHOTTTIIITOOOOOHHKK.............",
    "........KKKHHOOTTOOOOOOOOHHKKK.............",
    ".........KKKHHOOOOOOOOOHHHKKK..............",
    "..........KKKKHHHOOOOHHHKKKK...............",
    "...........KKKKHHHHHHHHKKKK................",
    ".............KKKKKKKKKKKK..................",
    "..............KKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const t = frame % 56;
    const twitch = pulse(t, 5, 11, 13, 18) + .65 * pulse(t, 23, 27, 28, 33);
    const lag = pulse(t, 10, 16, 18, 25) - .5 * pulse(t, 25, 31, 32, 40);
    bend(outer, (j, y) => {
      if (y < 26) return (y - 26) * .103 * twitch;
      return (y - 26) * .088 * lag;
    });
    return canvas;
  };
})();
return ear_16bit;
},
function(){
const brain_16bit = (() => {
  // 脳　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192c", W: "#fff2dd", M: "#942947", E: "#ca405f",
    R: "#f86b82", P: "#ff9b9f", H: "#904052", O: "#c36272",
    I: "#ffc1b0", u: "#ffd2c3"
  };

  const stem = { x: 1, y: 20, rows: [
    "........KKKKKKKK.................",
    ".....KKKKKKKKKKKKKK..............",
    "....KKKKKEEEEEMKKKKK..KKKKKKKKK..",
    "...KKKEEEEEEEEEEEMKKKKKKKKKKKKKK.",
    "..KKKEEEEEEEEEEEEEMKKKKHHHHHHHKK.",
    ".KKKEEEEEEEEEEEEEEEMMHHHHHHHHHKK.",
    ".KKEEEEEEEEEEEEEEEEEMHHHHHHHHKKK.",
    "KKKEEEEEEEEEEEEEEEEEMMHHHHHHHKK..",
    "KKEEEEEEEEEEEEEEEEEEEMOHHHHHKKK..",
    "KKERREEEEEEEEEEERREEEMMOOOOHKK...",
    "KKEERRRRREEERRRRPPREEMMOOOHKKK...",
    "KKMEPPPPPPPPRPPPRRRRMMMOOHHKK....",
    "KKKEERRRRRRRRRRRRREEMMOOHHKKK....",
    ".KKMERRRRRRRRRREEEEMMMIIOHHKK....",
    ".KKKMEEERRPPPPEEEEMMMOIIIHHKKK...",
    "..KKMMPPPPEEEEEEEMMMMOOIIOHHKKK..",
    "..KKKKMMMEEEEEMMMMMHHOOIIIHHHKKK.",
    "...KKKKMMMMMMMMMMMKHHOOOIIOHHHKK.",
    ".....KKKKKMMMMMKKKKKKHOOIIIHHHKKK",
    "......KKKKKKKKKKKKKKKHHOOIIOHHHKK",
    ".........KKKKKKK...KKKHHOIIIHHHKK",
    "....................KKKHOOIIOHKKK",
    ".....................KKHHOOHHHKK.",
    ".....................KKKHHHHHKKK.",
    "......................KKKKKKKKK..",
    ".......................KKKKKKK..."
  ] };

  const cerebrum = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKKKK....................",
    ".....................KKKKKKKKKKKKKKK..................",
    "....................KKKKMEEEEEMMMKKKKKKKKK............",
    "..................KKKKEEERRPPPEEEMMKKKKKKKK...........",
    "..............KKKKKKKEERRRPPPPPPPEMMMMMMMKKKK.........",
    "...........KKKKKKKKMERRRRPuuuuuPPPEMMERRREKKKKK.......",
    "..........KKKKKEERRRMMPPPuuuuuuPPPMMRRRRRRREKKKK......",
    "........KKKKEEERPPPPMMPPuuuPPPPPPPMMPPuuuPPREEKKK.....",
    ".......KKKKEEERPPuuPMMPuuuPPPPPPPMMMRRuuuuuRREEKK.....",
    "......KKKEEEEERPuuuPMMPuuPPPPPPPPMMPRRRRuuuPRREKKK....",
    "......KKEEEEEPPuuuPEMMPPPPPPPPPMMMMPRRRRRRPPRREEKK....",
    ".....KKKEEEPPuuuuEEEMMPPPPPMMEEMMMMPRRRRPPPPPREEKKK...",
    "....KKKEEPPPuuuuEEEEPPPPPPMMMEEMPPPPRRPPPPPPPRREEKK...",
    "....KKMERPPuuuPEEEPPPPPPPPMMPEEEPPPPMPPPPRPPPPREEKKK..",
    "....KKERPPPuuPPPPPMMMMPPPMMMPPEEPPPMMPPPRRRRPPRMMMKKK.",
    "...KKKERPPPPPPPPPPMMMMMMMMMPPPEEERPMMPPRRRRRRRMMMMMKK.",
    "...KKMERPPMMMPPPPPPPPMMMMMPPPPREERRMMMRRRRRRRMMMEMMKK.",
    "...KKMRMMMMMMMMPPPPPRRPPPPPPPRREERRRMMRRRRRRRMMEEMMKK.",
    "..KKKMRMMMMPMMMMMPPPRRMMRRPPRRRRRRRRMMMMMRRRMMMREEMKKK",
    "..KKMEPPPPPPPPMMMPPRRRMMRRRRRRPPPRRMMMMMMMMMMMRRREMMKK",
    ".KKKEEPPPPPPPPMMPPRRRRMMMRRPPPPPPRMMMRRRMMMMMRRRREEMKK",
    ".KKEEPPPPPPPPMMMPPRRRRRMMRRPPPPRRRMMRRRRRRRRRRRRRREMKK",
    "KKKEPPPPPPPRRMMPPRRRRRRMMRRRRRRRRMMMRRRRPPPPPRRRRREMKK",
    "KKERPPPPPPPRRMMRRRRRRMMMMRRRRRRRMMMRRRRRPPPPPRRRRREMKK",
    "KKEPPPPPPPRRRRRRRRRRMMMMRRRRMMMMMMMRRRRRRRRMMMRRREEMKK",
    "KKERRRPPPMMRRRRRRRMMMMRPPRMMMMMMMRRRRRRRRMMMMMRRREMKKK",
    "KKKERRRRMMMMMRRRRMMMMPPPPRMMMRRRRRRRRRRMMMMMRRRREEMKK.",
    ".KKEERRMRRMMMMRRRMMPPPPPEEMMRRRRRRRRRRRMMMRRRRREEMKKK.",
    ".KKMEEMRRRRRMMRRREEPPPEEEMMMREERRRRRERRMMERRREEEEMKK..",
    ".KKKMEEEERRRRREEEEEEEEEEEMMEREEEEREERRRMMMEEEEEEMKKK..",
    "..KKMMEEEEEEEEEMEEEEEEEMMMMEEREEEERRRREEMMEEEEEMMKK...",
    "..KKKKMMEEEEEMMMMEEMMMMMMMMEEEEREERREEEEMMEEMMMMKKK...",
    "...KKKKKMMMMMMMMMEEMKKKKKKKMEEEEEEEEEEEMMMMMMMKKKK....",
    ".....KKKKKKKKMMMMMKKKKKKKKKKMMMEEEEEMMMMKKKKKKKKK.....",
    ".......KKKKKKKKKKKKKK.....KKKKMMMMMMMMMKKKKKKKK.......",
    "............KKKKKKK........KKKKKKMMMMKKKK.............",
    ".............................KKKKKKKKKKK..............",
    "................................KKKKKK................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(stem);
    paint(cerebrum);
    const location = t * 1.35 - 8;
    if (t < 47) cerebrum.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cerebrum.x + i, y = cerebrum.y + j;
        const distance = Math.abs(location - x - y * .24);
        if (distance > 5) continue;
        if (row[i] === "P") dot(x, y, distance < 2 ? "W" : "u");
        if (row[i] === "R" && distance < 3) dot(x, y, "P");
        if (row[i] === "M" && distance < 2) dot(x, y, "E");
      }
    });
    return canvas;
  };
})();
return brain_16bit;
},
function(){
const lungs_16bit = (() => {
  // 肺　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192c", M: "#942947", E: "#ca405f", R: "#f86b82",
    P: "#ff9b9f", H: "#904052", O: "#c36272", T: "#ef8e8f",
    I: "#ffe0c3", u: "#ffd2c3"
  };

  const lobes = { x: -2, y: 2, rows: [
    ".................KKKK...........KKKK.................",
    "...............KKKKKKK.........KKKKKKK...............",
    ".............KKKKKMMKKK.......KKKMMKKKKK.............",
    "............KKKKMMMMMKKK.....KKKMMMMMKKKK............",
    "...........KKKMMEEEEEMKKK...KKKMEEEEEMMKKK...........",
    "..........KKKMMERRPPRMMKK...KKMMRPPRREMMKKK..........",
    ".........KKKMMERPPPPREMKK...KKMMRuuPPREMMKKK.........",
    ".........KKMEEPPPPPRREMKK...KKMERuuuuPPEEMKK.........",
    "........KKKERPPPPPPRREMKK...KKMERRuuuuPPREKKK........",
    ".......KKKERRPPPPPPRREMKK...KKMERRRPuuPPPREKKK.......",
    "......KKKERRPPPPPPRRRREKK...KKMRRRRPPPPPPRREKKK......",
    "......KKMERPuuPPPPRRRREKK...KKERRRRPPPPPPPREMKK......",
    ".....KKKERPuuuPPPRRRRREKK...KKERRRRRPPPPPPPREKKK.....",
    ".....KKMERPuuPPPPRRRRREKK...KKERRRRRPPPPPPPPEMKK.....",
    ".....KKMRPuuuPPPRRRRRREKK...KKERRRRRRPPPPPPPRMKK.....",
    "....KKKEPPuuPPPRRRRRRREKK...KKMRRRRRRRPPPPPPPEKKK....",
    "....KKMEPuuuPPRRRRRRRRMKK...KKMRRRRRRRRPPPPPPEMKK....",
    "...KKKERPuuPPRRRRRRRRRMKK...KKMRRRRRRRRRPPPPPPEKKK...",
    "...KKMEPuuuPRRRRRRRRRRMKKK.KKKMERRRRRRRRRPPPPPEMKK...",
    "...KKMRPuuPPRRRRRRRRREMMKK.KKMMERRRRRRRRRPPPPPRMKK...",
    "..KKKERPPPPRRRRRRRRRREEMKK.KKMMERRRRRRRRRRPPPEEEKKK..",
    "..KKMERPPPPRRRRRRRRRREEMKKKKKMEERRRRRRRRRREEEPPEMKK..",
    "..KKMEPPPPPRRRRRRRRRREEMMKKKMMEERRRRRRRRRRRPPPPEMKK..",
    "..KKMEPPPPRRRRRRRRRRREEMMKKKMMEERRRRRRRRRRRPPPPEMKK..",
    "..KKMRPPPPRRRRRRRRRRREEEMKKKMMEERRRRRRRRRRRPPPPRMKKK.",
    ".KKKERPPPRRRRRRRRRREREEEMKKKMEEERRRRRRRRRRRRPPPPEMKK.",
    ".KKMEPPPPRRRRRRRREERRREEMKKKMEEERRRRRRRRRRRRPPPPEMKK.",
    ".KKMEPPRRRRRRRREERRRRREEMKKKMEERRRRRRRRRRRRRRRPPEMKK.",
    ".KKMERRRRRRRREERRRRRRREMKKKKKMERRREEEEEEERRRRRRREMKK.",
    ".KKMERRREEEEERRRRRRRRREMKK.KKMERRRRRRRRRREEEEEEEEMKK.",
    ".KKEEEEERRRRRRRRRRRRRREMKK.KKMERRRRRRRRRRRRRRRRRRMKKK",
    "KKKERRRRRRRRRRRRRRRREEEMKK.KKMEEERRRRRRRRRRRRRRRREMKK",
    "KKMERRRRRRRRRRRRRREEEEMMKK.KKMMEEEERRRRRRRRRRRRRREMKK",
    "KKMERRRRRRRRRRRREEEEEEMKKK.KKKMEEEEEERRRRRRRRRRRREMKK",
    "KKMERRRRRRRRREEEEEEEMMKKK...KKKMMEEEEEEERRRRRRRRREMKK",
    "KKMEERRRRREEEEEEEEMMMKKK.....KKKMMMEEEEEEEERRRRREEMKK",
    "KKMEERREEEEEEEEMMMMMKKK.......KKKMMMMMEEEEEEEERREEMKK",
    "KKKEEEEEEEEEMMMMMMKKKK.........KKKKMMMMMMEEEEEEEEEMKK",
    ".KKEEEEEEEMMMMMMKKKKK...........KKKKKMMMMMMEEEEEEEKKK",
    ".KKMEEEMMMMMMMKKKKK...............KKKKKMMMMMMMEEEMKK.",
    ".KKMMMMMMMMKKKKKK...................KKKKKKMMMMMMMMKK.",
    ".KKKKMMMMKKKKKK.......................KKKKKKMMMMKKKK.",
    "..KKKKKKKKKK.............................KKKKKKKKKK..",
    "....KKKKKK.................................KKKKKK...."
  ] };

  const tree = { x: 7, y: -1, rows: [
    "...............KKKKK...............",
    "..............KHOOOHK..............",
    ".............KHuuIIIHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuHHHHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuHHHHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuTTOHK.............",
    ".............KHuuHHHHK.............",
    ".............KHHIIIHHK.............",
    ".............KHHIIIHHK.............",
    "............KHIIIIIIIHK............",
    "...........KHIIIIHIIIIHK...........",
    "..........KHIIIHHHHHIIIHK..........",
    ".........KHIIIHHHHHHHIIIHK.........",
    ".......KKHIIIHHHKKKHHHIIIHKK.......",
    ".KKK..KHIIIIHHHK...KHHHIIIIHK..KKK.",
    "KHIHKKHIIIIHHHK.....KHHHIIIIHKKIIHK",
    "KHHIIHIIIHHHHK.......KHHHHIIIIIHHHK",
    ".KKHHHIIHHHHK.........KHHHHIIHHHKK.",
    "...KHHIHIHKK...........KHHIHHIKK...",
    "...KHIHHIHK............KHHIHHIHK...",
    "...KHIKKHIK............KHIKKKHIK...",
    "..KHIHKKHIHK..........KHIHK.KHIHK..",
    "..KHIK..KHHK..........KHHK...KHIK..",
    ".KHIHK..KHHK..........KHHK...KHIHK.",
    ".KHHK....KK............KK.....KHHK.",
    ".KHHK.........................KHHK.",
    "..KK...........................KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 54;
    const breath = .5 - .5 * Math.cos(t * Math.PI / 27);
    stretch(lobes, 24, 11, .96 + .08 * breath, .94 + .1 * breath);
    stretch(tree, 24, 0, .97 + .06 * breath, 1 + .06 * breath);
    return canvas;
  };
})();
return lungs_16bit;
},
function(){
const foot_16bit = (() => {
  // 足　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351a2b", H: "#943e35", J: "#c95e45", O: "#ea8261",
    T: "#ffa27b", I: "#ffcc99", F: "#ffe7bc"
  };

  const base = { x: -2, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKK.........................",
    ".....KKKKKKKKKKKKKKKKKKK........................",
    ".....KKHIIIIIIIIIITTTHKK........................",
    ".....KKHIFFFFIIIIITTTHKK........................",
    ".....KKHIFFFFIIIIIITTHKK........................",
    ".....KKHIFFFFIIIIIITTHKK........................",
    ".....KKHIFFFFIIIIIITTTKKK.......................",
    ".....KKHIFFFFIIIIIITTTHKK.......................",
    ".....KKHIFFFFIIIIIIITTHKK.......................",
    "....KKKHTFFFFIIIIIIITTHKK.......................",
    "....KKHOTFFFFIIIIIIITTHKK.......................",
    "....KKHOTFFFFIIIIIIITTHKK.......................",
    "....KKHOTFFFFIIIIIIIITTKKK......................",
    "....KKHOTFFFFIIIIIIIITTHKK......................",
    "....KKHOFFFFFIIIIIIIITTHKKK.....................",
    "....KKHOFFFFFIIIIIIIITTHHKK.....................",
    "....KKHOFFFFFIIIIIIIIITTHKKK....................",
    "....KKHOFFTTIIIIIIIIIITTOHKKKK..................",
    "...KKKOTTTFFIIIIIIIIIIITTOKKKKKKKKK.............",
    "...KKHOTFFOFIIIIIIIIIIIITOOOHKKKKKKKKKKKK.......",
    "..KKKHOTFFFOIIIIIIIIIIIIITTTOOOOHHKKKKKKKKKK....",
    "..KKHOOIFFFOIIIIIIIIIIIFFFIITTTTTOOOHHHHKKKKK...",
    ".KKKHOTIFFIIIIIIIIIIIIIFFFFFFIIIIITTTTTOHHHKK...",
    ".KKHOOTIFFIIIIIIIIIIIIIIIFFFFFFFIIIIIIIITTOKKK..",
    "KKKHOTIIIIIIIIIIIIIIIIIIIIIIFFFFFFIIIIIIIIIHKK..",
    "KKHHOTIIIIIIIIIIIIIIIIIIIIIIIIIFFFIIIIIIIIIHKKK.",
    "KKHHOTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKK.",
    "KKHHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKK.",
    "KKHOTTTIIIIIIITTTTTTTTTTTTIIIIIIIIIIIIIIIIIOHKKK",
    "KKHOOTTIIITTTTTTTTTTTTTTTTTTTTIIIIIIIIIIIIITHHKK",
    "KKHOOTTTTTTTTTTTTTTTTTOOOTTTTTTTTTIIIIIITTTTHHKK",
    "KKHHOOTTTTTTTTTTTTOOOOOOOOOTTTTTTTTTTTTTTTTOHKKK",
    "KKHHHOOOTTTTTOOOOOOOOOHHOOOOOTTTTTTTTTTTTTOOKKK.",
    "KKKHHOOOOOOOOOOOOOHHHHHHHHOOOOOTTTTTTTTTOOOKKK..",
    ".KKKHHOOOOOOOOHHHHHHHHKKKHHHOOOOOOOTTTTOOOOKK...",
    "..KKKHHHHHHHHHHHHHHKKKKKKKKKHHOOOOOOOOOOOOKKK...",
    "...KKKHHHHHHHHHKKKKKKKK.KKKKKKKKOOOOOOOOOKKK....",
    "....KKKKKKKKKKKKKKKK.......KKKKKKKKKHHHHKKK.....",
    ".....KKKKKKKKKKK...............KKKKKKKKKKK......",
    "...................................KKKKKK......."
  ] };

  const big = { x: 30, y: 17, rows: [
    "...........KKKK......",
    ".......KKKKJJJJKKK...",
    "...KKKKJJJTTIIITTJK..",
    ".KKJJJIIIIIIIFFFITJK.",
    "KJIIIIIIIIIIFFFFFTJK.",
    ".KJIIIIIIIIIFFFFFTTJK",
    "..KIIIIIIIIIIFFFTTJJK",
    "...KIIIIIIIIIITTTJJK.",
    "...KIIIIITTTTTTTJJJK.",
    "....KKKTTTTTJJJJJJK..",
    ".......KJJJJJJJJKK...",
    "........KJJJKKKK.....",
    ".........KKK........."
  ] };

  const second = { x: 39, y: 22, rows: [
    "...KKKKKK....",
    ".KKTTTTTOKK..",
    "KTTTIIFFFFOK.",
    "KTTIIIFFFFOK.",
    "KTTTIIITTTOJK",
    ".KJTTTTTOJJK.",
    ".KJJJJJJJJJK.",
    "..KKKJJJKKK..",
    ".....KKK....."
  ] };

  const third = { x: 38, y: 26, rows: [
    "...KKKKKK....",
    ".KKTTTTTOKK..",
    "KTTTIIIFFFOK.",
    "KTTIIIIFFFOK.",
    "KTTTIIITTTOJK",
    ".KJTTTTTOJJK.",
    ".KJJJJJJJJJK.",
    "..KKKJJJKKK..",
    ".....KKK....."
  ] };

  const fourth = { x: 35, y: 29, rows: [
    "...KKKKKK....",
    ".KKTTTTTOKK..",
    "KTTTIIITIIIK.",
    "KTTIIIIIIIIK.",
    "KTTTIIITTTOJK",
    ".KJTTTTTOJJK.",
    ".KJJJJJJJJJK.",
    "..KKKJJJKKK..",
    ".....KKK....."
  ] };

  const little = { x: 33, y: 33, rows: [
    "...KKKKK...",
    "..KOOOOOK..",
    ".KIIIIFFTK.",
    "KJTTTTTTTJK",
    ".KTTTTTTTK.",
    "..KKJJJKK..",
    "....KKK...."
  ] };

  const bridge = { x: 25, y: 21, rows: [
    "........III.....",
    "...IIIIIIIIII...",
    "IIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIT",
    ".IIIIIIIIIIIIITT",
    "..IIIIIIIIIIIIT.",
    "..IIIIIIIIIIITT.",
    "...IIIIIIIIITT..",
    "...IIIIIIIIITT..",
    "....IIIIIIITTT..",
    "....TTIIIIITTT..",
    "....TTTTIITTT...",
    "....TTTTTTTTT...",
    "....TTTTTTTT....",
    "......TTTTT.....",
    "........TT......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 48;
    paint(base);
    const toes = [big, second, third, fourth, little];
    for (let i = 0; i < toes.length; i++) {
      const lift = pulse(t, 5 + i, 15 + i, 17 + i * 2, 24 + i * 3);
      paint(toes[i], -Math.round(lift), -Math.round(lift * (4 - i * .35)));
    }
    const bendToes = Math.round(3 * pulse(t, 5, 15, 18, 26));
    paint(bridge, 0, -Math.round(bendToes / 2));
    return canvas;
  };
})();
return foot_16bit;
}
]);
