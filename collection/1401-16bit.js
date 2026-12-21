window.pixelBatch("1401-16bit",[
function(){
const vrheadset_16bit = (() => {
  // VRヘッドセット　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7"
  };

  const strap = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKK..........",
    "..............KKKDBBBBBBBBDDKKKKK........",
    "............KKKKDBBBSSSSSBBBDDKKKKK......",
    "...........KKKKDSSSSSSSSSBBBBBDDKKKK.....",
    "..........KKKDBBSSSSSBBBBBBBBBBBDDKKK....",
    ".........KKKDBBBBBDDDDDBBBBBBBBBBDDKK....",
    ".........KKDBBBBBDDDDDDDDDDDDBBBBBDKKK...",
    ".......KKKKDBBBDDDDDDDDDDDDDDDDBBBDDKKK..",
    "......KKKKDBBBBDKKKKKKKKKDDDDDDDDBBDDKKK.",
    "....KKKKDDDBBBKKKKKKKKKKKBBDDDDDDDDDDDKK.",
    "...KKKKDDDBBKKKKK......KKBBDDDDDDDDDDDKKK",
    "..KKKBBBBDBKKKK........KKBBBDDDDDDDDDDDKK",
    "..KKBBBBDBKKK.........KKKDDDDDDDDDDDKKKKK",
    ".KKKBBSBDKKK..........KKDDDDDDDDDDDDDKKK.",
    "KKKBSSSBKKK..........KKKDDDDDDDDDDDDDKK..",
    "KKBSSSSKKKK..........KKDDDDDDDDDDDDDDKK..",
    "KKBSSSSSKKKKK.......KKKKKKKKKDDDDDDDKKK..",
    "KKKBSSSSSSKKKKK....KKKKKKKKKKKKDDDDDKK...",
    ".KKBSSSSSAAAKKKKKKKKKBBBKKKKKKKKKKDDKK...",
    ".KKBSSSSSAAAAAKKKKKKBBBBBBBKK.KKKKKKKK...",
    ".KKBBSSSSSSAAAAAAKKSSSBBBBBKK....KKKK....",
    ".KKKBBBSSSSSSSSAAAASSSSBBBBKK............",
    "..KKBBBBSSBSSSSSSSSSSSSBBBBKK............",
    "..KKBBBBBBBBBBBBBBBSSSSSBBBKK............",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBKK............",
    "...KKKKBBBBBBBBBBBBBBBBBBBBKK............",
    "....KKKKBBBBBBBBBBBBBBBBBBBKK............",
    "......KKKKBBBBBBBBBBBBBBBBBKK............",
    ".......KKKKKKKBBBBBBBBBBBBBKK............",
    ".........KKKKKKKKKKKKKBBBBBKK............",
    ".............KKKKKKKKKKKKKKKK............",
    ".....................KKKKKKK............."
  ] };

  const visor = { x: 12, y: 6, rows: [
    ".....................KKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKCCCCCCCCCCKKKKK...",
    "...KKKKKKKKCCCCCCCCCWWWWWWWWWCCCCSKKKK..",
    "..KKKDDDDDCWWWWWWWWWWWWWWWWWWWWCCCCSKKK.",
    "..KKDDBDDCWWWWWWWWWWWWWWKKKKKKKKKCCCSKK.",
    ".KKKDBBBBWWWWWWKKKKKKKKKDDDDDDDDKKCCSKKK",
    "KKKDDBBBCWWWWWKKBBBBBBBBBBBBBBBBBKKCCSKK",
    "KKDDBBBCWWWWWWKBBSSCCCSSSBBBBBKBBDKKCSKK",
    "KKDBBBBWWWAAWKDBWWWWCCSSBBBBBSSKDDDKCCKK",
    "KKDBBBBWWWAAKDBSCCCCSSSBBBBBKKKKKDDKCCKK",
    "KKDBBBBWWWAAKDSSSSSSSBBBBBBBBKKKDDDKCCKK",
    "KKDBBBBWKKAAKDBSSSBBBBBBBBBBBDKDDDDKCCKK",
    "KKDBBBBCCKAAKDBBBBBBBBBBBBDDDDDDDDBKCCKK",
    "KKDBBBBCCKAAKDBBBBBBBBDDDDDDDDDDBBBKCSKK",
    "KKDBBBBCCKAAKDBBBBBDDDDDDDDDDDBBBBBKCSKK",
    "KKDBBBBCKKAAKDBBDKDDDDDDDDDDBBBBABBKCSKK",
    "KKDBBBBCKKAAKDDDSSKDDDDDDDBBBBAABBDKCSKK",
    "KKDDBBBCWWAAKDDKKKKKDDDDDBBBBABKDDDKCSKK",
    "KKDDBBBCCWAAKDDDKKKDDDDDDDDBBBSSKDDKCSKK",
    "KKDDDBBCCWAAKDDDDKDDDDDDDDDDDKKKKKDKCSKK",
    "KKKDDBDCCWAAKDDDDDDDDDDDDDDDDDKKKDDKSSKK",
    ".KKDDDDCCWAAKDDDDDDKKKKKKKKDDDDKDDKKSSKK",
    ".KKKDDDCCCAAKDDDDDDKCCSSSCKDDDDDDKKCSSKK",
    "..KKDDDSCCAACKDDDDKKSSSSSSCKDDDDKKCCSSKK",
    "..KKKDDSSCAACKKKDKKSSSSSSSCCKKKKKCCSSKKK",
    "...KKDDSSSCCCCKKKKCSSKKKSSSCCCCCCSSSSKK.",
    "...KKKKDSSSCCCCCCCSSSKKKKSSSSSSSSSSSKKK.",
    "....KKKKKSSSSSSSSSSSKKKKKKSSSSSSSSSKKK..",
    "......KKKKSSSSSSSSSSKK..KKKSSSSKKKKKK...",
    "........KKKSSSSSSSSKKK...KKKKKKKKKKK....",
    ".........KKKKKKKKKKKK.....KKKKKK........",
    "..........KKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const pull = pulse(t, 4, 14, 23, 37);
    stretch(strap, 22, 17, 1 + .13 * pull, 1 + .07 * pull);
    paint(visor);
    for (const [x, y, start] of [[29,24,8], [42,16,15], [43,26,22]]) {
      const light = pulse(t, start, start + 4, start + 10, start + 15);
      disk(x, y, 1, light > .5 ? "c" : "a");
      dot(x, y, light === 1 ? "W" : light ? "d" : "b");
    }
    return canvas;
  };
})();
return vrheadset_16bit;
},
function(){
const arcadecabinet_16bit = (() => {
  // アーケード筐体　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734",
    R: "#fc3342", P: "#ff8478", J: "#aa5128", G: "#ffb91d",
    Y: "#ffec76", U: "#4db349", L: "#adec55", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7"
  };

  const cabinet = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKKMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEEKKK....",
    ".KKKMERRRMMEWWWWWWWWWWWPPPPPPPPPPPPPEKKK...",
    "KKKERRRRRRMRRKKKKKKKKKKKKKKKKKKKKKKREMKK...",
    "KKEPPPPPPPMRKKYYYYYYYYYYGGRRRRGGGGKKEMKK...",
    "KKERRRRRRRMRKGYYYYYYYYYGGRRRRGGGGGGKEMKK...",
    "KKERPRRRRRMRKGYYYYYYYYGRRRRRGGGGGGGKEMKK...",
    "KKERPRRRRRMRKKYYYYYYGGRRRRGGGGGGGGKKEMKK...",
    "KKERPRRRRRMERKKKKKKKKKKKKKKKKKKKKKKEEMKK...",
    "KKERPRRRRREMEEEEEEEEEEEEEEEEEEEEEEEEMKKK...",
    "KKERPRRRRREEMMMMMMMMMMMMMMMMMMMMMMMMKKK....",
    "KKERPRRRREKKKKKKKKKKKBBBBBBBBBBKKMMKKK.....",
    "KKERPRRREEKBBKKKKKKKKKKKKKKKKKBKKKKKK......",
    "KKERPRRREEKBBKKKKKKKKKKKKKKKKKBKKKKK.......",
    "KKERPRRREEMBBKKKKKKKKKKKKKKKKKBBKKKK.......",
    "KKERPRRREEMKBBKKKKKKKKKKKKKKKKKBKKKK.......",
    "KKERPRRREEMKBBKKKKKKKKKKKKKKKKKBKKKK.......",
    "KKERPRRRREMKBBKKKKKKKKKKKKKKKKKBKKKKK......",
    "KKERPRRRREEMBBKKKKKKKKKKKKKKKKKBKKKKK......",
    "KKERPRRRREEMBBBKKKKKKKKKKKKKKKKKBKKKK......",
    "KKERPRRRREEMKBBKKKKKKKKKKKKKKKKKBKKKKK.....",
    "KKERPRRRREKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "KKERPRRRREKRRRRRRRRRRRRRRRRUUURRGGGKMKKKK..",
    "KKERPRRRRRKKRRRRRRKKKKKRRRULLUUGYYGGKKKKKK.",
    "KKERPRRRRRRKKRRRKKKKKKKKKRKUUUKKGGGKKKKKKKK",
    "KKERPRRRRGRKKKKRRRKKKKKRRRRKKKRRKKKRRRKKKKK",
    "KKERRRRRGGGKKKKPPPPPPPPPPPPPPPPPPPPPPPPKKKK",
    "KKERRRRGGGGKKKKKKERRRRRRRRRRRRRRRRRRRREKKKK",
    "KKERRRGGGGGGKKKKKERRRRRRRRRRRRRRRRRRRREKKKK",
    "KKERRGGGGGGGRKKKKEEEEEEEEEEEEEEEEEEEEEEKKKK",
    "KKERGGGGGGGRRREKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKEGGGGGGGRRRREDKKKKKKKKKKKKKDDDDDDDDMMMKKK",
    "KKEGGGGGGRRRJJKKDDDDDDDDDDDDDDDDDDDDMMKKKK.",
    "KKEGGGGGRRRJJJKKDDDDDDDDDDDDDDDDDDDMMKKKK..",
    "KKEGGGGRRJJJJRKKDBBBDDDDDBBBBDDDDDMKKKK....",
    "KKEGGGRRJJJJRRKKDBBBDDDDCKKKKCDDDMMKKK.....",
    "KKEGGRRJJJRRRRKKDBBBDDDDSKYRKBDDDMMKK......",
    "KKEGRJJJJRRRRRKKDBBBDDDDSKYRKBDDDMMKK......",
    "KKERJJJJRRRRRRKKDBBBDDDDSKRRKBDDDMMKK......",
    "KKERJJRRRRRRRRKKDBBBDDDDSKKKKBDDDMMKK......",
    "KKERRRRRRRRRRRKKDBBBDDDDBSSSBBDDDMMKK......",
    "KKERRRRRRRRRRRKKDBBBDDDDDBBBBDDDDMMKK......",
    "KKEEEEEERRRRRRKKDBBBDDDDDDDDDDDDDMMKK......",
    "KKEEEEEEEEEEEEKKDBBBKBBBBBBBKDDDDMMKK......",
    "KKMMEEEEEEEEEEKKDBBBKKKKKKKKKDDDDMMKK......",
    "KKKDMMMEEEEEEEKKDDDDDDDDDDDDDDDDDMMKK......",
    ".KKDDDMMMMEEEEKKDDDDDDDDDDDDDDDDDMMKK......",
    ".KKDDDDDMMMMMMMMMMMMMMMMMMMMMMMMMMMKK......",
    ".KKKDDDDDDMMMMMMMMMMMMMDDDDDDDDDDDKKK......",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const screen = { x: 12, y: 12, rows: [
    "abcddddddcccbbb..",
    "abcccccccccbbbb..",
    ".acccccccbbbbbba.",
    ".accccbbbbbbbbba.",
    ".abbbbbbbbbbbbba.",
    ".aabbbbbbbbbaaaa.",
    "..abbbaaaaaaaaaaa",
    "..aaaaaaaaaaaaaaa"
  ] };

  const stick = { x: 14, y: 13, rows: [
    "...KKK...",
    "..KRRRK..",
    ".KPWWRRK.",
    "KMPWWRRMK",
    "KMPPPRRMK",
    "KMMRRRMMK",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(cabinet);
    paint(screen);
    if (t < 23) reflect(screen, 10 + t);
    const turn = Math.round(3 * (pulse(t, 3, 8, 11, 16) - pulse(t, 19, 23, 27, 33)));
    stroke(18, 23, 18 + turn, 18, 3, "K");
    stroke(18, 22, 18 + turn, 18, 1, "C");
    paint(stick, turn);
    if (t % 16 < 6) span(24, 36, 2, "Y");
    if (turn > 1) span(25, 22, 3, "W");
    if (turn < -1) span(30, 22, 3, "W");
    return canvas;
  };
})();
return arcadecabinet_16bit;
},
function(){
const marble_16bit = (() => {
  // ビー玉　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    Z: "#008ba8", X: "#3fc5ff", z: "#9ef5fc", a: "#153b84",
    b: "#0b61bb", c: "#1095ee", d: "#39d9ff", n: "#86e3ff"
  };

  const glass = { x: -1, y: -1, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKbcccccbKKKKKKK..............",
    "............KKKKKbcccdddddcccccbKKKKK............",
    "..........KKKKKccddddXXXXXddddccccKKKKK..........",
    ".........KKKKbcddXXXXXXXXXXXXXddcccbKKKK.........",
    "........KKKacddXXXXXXXnnnnnXXXXXddcccaKKK........",
    ".......KKKaddXXXXXXnnnnnnnnnnnXXXXddccaKKK.......",
    "......KKKbddXXXXXnnnnnnnnnnnnnnnXXXddccbKKK......",
    ".....KKKaddXXXXnnnnnnnnnnnnnnnnnnnXXddccaKKK.....",
    "....KKKaddXXXXnnnnnnnnnnnnnnnnnnnnnXXddccaKKK....",
    "....KKabdXXXXnnnnnnnnnnnnnnnnnnnnnnnXXdccbaKK....",
    "...KKKbddXXXXnnnnnnnnnnnnnnnnnnnnnnnXXddccbKKK...",
    "...KKaddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnXXddccaKK...",
    "..KKKbddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnXXddccbKKK..",
    "..KKabdXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnXXdccbaKK..",
    ".KKKbddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnXXddccbKKK.",
    ".KKabddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnXdddccbaKK.",
    ".KKabddXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddccbaKK.",
    ".KKaddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnnddXddccaKK.",
    "KKKbddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnnddXddccbKKK",
    "KKabddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddccbaKK",
    "KKabddXXXXnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddccbaKK",
    "KKabdZdXXXXnnnnnnnnnnnnnnnnnnnnnnnnndddddddccbaKK",
    "KKabdZddXXXnnnnnnnnnnnnnnnnnnnnnnnnndddddddccbaKK",
    "KKabddZddXXnnnnnnnnnnnnnnnnnnnnnnnndddddzddccbaKK",
    "KKabbdZddddXnnnnnnnnnnnnnnnnnnnnnnnddddzzdccbbaKK",
    "KKaabdZZddddnnnnnnnnnnnnnnnnnnnnnnddddzzzdccbaaKK",
    "KKKabdZZdddddnnnnnnnnnnnnnnnnnnnnddddzzzddccbaKKK",
    ".KKabbdZZdddddnnnnnnnnnnnnnnnndddddzzzzzddcbbaKK.",
    ".KKabbdZZddddddnnnnnnnnnnnndddddddzzzzzzdncbbaKK.",
    ".KKaabdZZddddddddnnnnnnddddddddddzzzzzzznncbaaKK.",
    ".KKKabbZZZzzddddddnndddddddddddzzzzzzzznnnbbaKKK.",
    "..KKaabbZZdzzzzddddddddddddzzzzzzzzzzznnnnbaaKK..",
    "..KKKabbZZZdzzzzzzzddddzzzzzzzzzzzzzznnnnbbaKKK..",
    "...KKaabbZZddzzzzzzzzzzzzzzzzzzzzzzznnnnnbaaKK...",
    "...KKKaabbdZddzzzzzzzzzzzzzzzzzzzzznnnnnnaaKKK...",
    "....KKaaabbdddddzzzzzzzzzzzzzzzzzznnnnnnaaaKK....",
    "....KKKaabbbcddddzzzzzzzzzzzzzzznnnnnnnbaaKKK....",
    ".....KKKaaabbbcdddzzzzzzzzzzznnnnnnnnnaaaKKK.....",
    "......KKKaaabbbccdddddddzzznnnnnnnnnnaaaKKK......",
    ".......KKKaaabbbbbcdddddnnnnnnnnnnnnaaaKKK.......",
    "........KKKaaaabbbbbbbnnnnnnnnnnnnaaaaKKK........",
    ".........KKKKaaaabbbbbbbbbnnnnnbaaaaKKKK.........",
    "..........KKKKKaaaaaabbbbbbbaaaaaaKKKKK..........",
    "............KKKKKaaaaaaaaaaaaaaaKKKKK............",
    "..............KKKKKKKaaaaaaaKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const shineLayer = { x: 5, y: 5, rows: [
    "...........WWWWWW..WWWW............",
    ".........WWWWWWWW..WWWW............",
    "........WWWWWWWW...................",
    ".......WWWWWWWWW...................",
    ".....WWWWWWWWWW....................",
    "....WWWWWWWWW......................",
    "....WWWWWWW........................",
    "...WWWWWW..........................",
    "...WWWWWW.WW.......................",
    "..WWWWWW.WWW.......................",
    "..WWWWW.WWW........................",
    ".WWWWWW.WW.........................",
    "...WWW.............................",
    "...................................",
    "...................................",
    "WW.................................",
    "WWW................................",
    ".WW................................",
    ".WW................................",
    "...................................",
    "...................................",
    "...................................",
    ".................................W.",
    "................................WW.",
    "................................WW.",
    "...............................WWWW",
    "..............................WWWWW",
    "..............................WWWWW",
    ".............................WWWWW.",
    "............................WWWWW..",
    "..........................WWWWWW...",
    ".........................WWWWWW....",
    "........................WWWWWW.....",
    "...................................",
    "...................................",
    "..................WWWW.............",
    "..................WWWW............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 7, 1, 1);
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
    const t = frame % 60;
    paint(glass);
    const angle = t * Math.PI / 30;
    for (let y = 7; y <= 39; y++) {
      const half = Math.sqrt(Math.max(0, 256 - (y - 23) ** 2));
      const twist = angle + (y - 23) * .094;
      for (const front of [false, true]) {
        for (let k = 0; k < 3; k++) {
          const a = twist + k * Math.PI * 2 / 3;
          if ((Math.sin(a) >= 0) !== front) continue;
          const x = Math.round(23 + (y - 23) * .18);
          const end = x + Math.round(half * Math.cos(a) * .73);
          const [dark, base, glint] = [["E","R","P"],["O","G","Y"],["a","b","c"]][k];
          const left = Math.min(x, end), w = Math.abs(end - x) + 1;
          span(left, y, w, front ? base : dark);
          if (w > 2) span(end < x ? end : end - 1, y, 2, front ? glint : base);
        }
      }
    }
    paint(shineLayer, Math.round(Math.sin(angle) * 1.4));
    shine(11 + Math.round(2 * Math.sin(angle)), 11, 2);
    return canvas;
  };
})();
return marble_16bit;
},
function(){
const kendama_16bit = (() => {
  // けん玉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", H: "#773a1c", J: "#af5a23",
    O: "#c36b32", T: "#e99147", I: "#ffcd86", F: "#fff1bd"
  };

  const ken = { x: 7, y: 3, rows: [
    ".........KKKKK.........",
    "........KKKKKKK........",
    "........KKHTHKK........",
    "........KKHTHKK........",
    ".......KKKTTTKKK.......",
    ".......KKHIITHKK.......",
    ".......KKHIITHKK.......",
    ".......KKHIITHKK.......",
    "......KKKIIITTKKK......",
    "......KKHIIITTHKK......",
    "......KKHIITTTHKK......",
    "......KKTIITTTHKK......",
    ".....KKKIIITTTTKKK.....",
    ".....KKHIIITTTTHKK.....",
    ".....KKHIIITTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTTHKK.....",
    ".....KKHTTTTTTHHKK.....",
    ".....KKHTTITTTHHKK.....",
    ".....KKHIIITTTHHKK.....",
    ".....KKHIIITTTHHKK.....",
    ".....KKHIIITTTHHKK.....",
    ".....KKHIIITTTHHKK.....",
    ".....KKHIFITTTHHKK.....",
    ".....KKIIFITTTHHKK.....",
    "....KKKIIFITTTHHKKK....",
    "....KKHIIFITTTTHHKK....",
    "....KKHIFITTTTTHHKK....",
    "....KKHIFITTTTTHHKK....",
    "....KKHIFITTTTTHHKK....",
    "....KKHIIITTTTTHHKK....",
    "...KKKTIIITTTTTTHKKK...",
    "...KKHHHHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHHHHKK...",
    "...KKHIIIIIIIIIIHHKK...",
    "..KKKHIIITTTTTTTHHKKK..",
    ".KKKJJJJJJJJJJJJJJJKKK.",
    "KKKJFFFFFFFFIIIIIIIJKKK",
    "KKHTFFFFFFFFTTTTTTTJHKK",
    "KKHJTTTTTTTTTTTTTTJJHKK",
    "KKKHJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKK..."
  ] };

  const cup = { x: -1, y: 14, rows: [
    "....KKKKKKK...............................",
    "..KKJJJJJJJKK.............KKKKKKKKKKKKK...",
    ".KFFFJJJJJIJJK...........KHHHHHHHHHHHHHK..",
    "KIIJJJJJJJJJHHK.........KJHHHHHHHHHHHHHJK.",
    ".KIIIJJJJJIHHKKKKKKKKKKKIIIIIHHHHHHHIIIHHK",
    ".KHHOHHHHHIIIHHHHHHHHHHHHHIIIIIIIIIIIHHHK.",
    "..KHOIIIIIIIIJFFFFFFFFFFFJIIIHFFHHHHKKKK..",
    "..KHHOIIIIIIIJFFFFFFFFFFFJIFFFIIIIOHK.....",
    "..KHHOOIIIIIIJIIIIIIIIIIIJIIIIIIIOHHK.....",
    "...KHHOOOIIIIJIIIIIIIIIIIJIIIIIOOOHK......",
    "....KHOOOOOOOJIIIIIIIIHIIJIIIOOOOHK.......",
    ".....KHHOOOOOJOOOOOOOHHHOJOOOOOHHK........",
    "......KHHHHOOJOOOOOOOOHOOJOOOHHHK.........",
    ".......KKKKKKKOOOOOOOOHHHHHHHHHK..........",
    ".............KHHHHHHHHHHHHHHKKK...........",
    "..............KHHHHHHHHHKKKK..............",
    "...............KKKHHHHKK..................",
    "..................KKKK...................."
  ] };

  const ball = { x: 20, y: -3, rows: [
    ".......KKKKKKKK........",
    ".....KKKKKKKKKKKK......",
    "....KKKKRRRRREKKKKK....",
    "...KKKRRRRRRRRREKKKK...",
    "..KKKRRPPPPPPRRREEKKK..",
    ".KKKRRPPPPPWWWRRREMKK..",
    ".KKRRPPPWWPWWWRRRREKKK.",
    ".KKRRPPWWWPPPPRRRREEKK.",
    "KKKRPPWWWPPPPPRRRREEKKK",
    "KKMRRWWWPPPPPRRRRREEMKK",
    "KKMRRWWPPPPPRRRRRREEMKK",
    "KKMRRRRRRRRRRRRRRREEMKK",
    "KKMRRRRRRRRRRRRRRREEMKK",
    "KKMERRRRRRRRRRRRREEEMKK",
    "KKKMERRRRRRRRRRREPPMKKK",
    ".KKMMERRRRRRRRREPPPMKK.",
    ".KKKMEEERRRRREEPPPMKKK.",
    "..KKMMMEEEMMMEEPPMMKK..",
    "..KKKMMMMMMMMMMMMMKKK..",
    "...KKKKMMMMMMMMMKKKK...",
    "....KKKKKMMMMMKKKKK....",
    "......KKKKKKKKKKK......",
    "........KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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
    paint(ken);
    paint(cup);
    const hop = pulse(t, 7, 18, 18, 29);
    const y = -Math.round(6 * hop * (2 - hop) + 2 * pulse(t, 29, 32, 33, 36));
    const x = Math.round(1.3 * Math.sin(t * Math.PI / 24) * hop);
    for (const width of [3, 1]) {
      let px = 21, py = 25;
      for (let i = 1; i <= 24; i++) {
        const u = i / 24;
        const bow = Math.sin(Math.PI * u);
        const nx = 21 + Math.round((16 + x) * u + bow * (9 + 2 * hop));
        const ny = 25 + Math.round((y - 16) * u + bow * (14 + y) * (1.5 - u));
        stroke(px, py, nx, ny, width, width === 3 ? "K" : "F");
        px = nx; py = ny;
      }
    }
    paint(ball, x, y);
    return canvas;
  };
})();
return kendama_16bit;
},
function(){
const teddybear_16bit = (() => {
  // クマのぬいぐるみ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", B: "#605365", W: "#fffef8", H: "#733b29",
    J: "#9f5127", O: "#d57c3d", T: "#f6ac5e", I: "#ffda96",
    F: "#fff0c5"
  };

  const back = { x: 6, y: 17, rows: [
    "...........KKKKKKKKK.................",
    ".........KKKKKKKKKKKKK...............",
    ".......KKKKKJJJJJJJKKKKKKKKKKK.......",
    "......KKKKJJOOOOOJJJJKKKKKKKKKKK.....",
    ".....KKKJOOOOOOOOOOOJJJKKOOOJKKKK....",
    "....KKKOTTTTTTTTTOOOOOJJOOOOOOJKKK...",
    "...KKKOTTTTTTTTTTTOOOOOJJTTTOOOJKKK..",
    "..KKKOTTTTTTTTTTTTTTOOOOJJTTTOOOJKKK.",
    "..KKJOTTTTTTTTTTTTFFFTTOJJJTTOOOJHKK.",
    ".KKKOOTTTTTTTTTIFFFFFFFIOJJTTOOOJJKK.",
    ".KKJOOTTTTTTTTIFFFFFFFFFIJJJTOIIOJKKK",
    ".KKOOOTTTTTTTIFFFFFFFFFFFIJJTOIIIJHKK",
    "KKKOOOOTTTTTTIFFFFFFFFFFFITJOOOIIIHKK",
    "KKHOOOOOTTTTIIFFFFFFFFFFFIIJHOOOIIHKK",
    "KKHOOOOOOOTTIFFFFFFFFFFFFFIJHOOOJJHKK",
    "KKHOOOOOOTTIIFFFFFFFFFFFFFIIHOOOJJHKK",
    "KKHJOOOOOTTIIFFFFFFFFFFFFFIIHOOJJHKKK",
    "KKHJOOOOOTTIIIFFFFFFTFFFFIIIHOJJJHKK.",
    "KKKJJOOOOTTIIIFFFFFFTFFFFIIIJJJJHHKK.",
    ".KKHJOOOOTTIIIFFFFFOOOFFFIIIJJJHHKKK.",
    ".KKHJJOOOOTTIIIFFFFFTFFFIIIHJHHHKKK..",
    ".KKKHJJOOOTTIIIIFFFFTFFIIIIHHHHKKK...",
    "..KKHHJJJOTTTIIIIIFFTIIIIITHHKKKK....",
    "..KKKHHJJJJTTIIIIIIIIIIIIIKKKKKK.....",
    "...KKKHHJJJJTTIIIIIIIIIIIKKKKK.......",
    "....KKKHHHJJJTTIIIIIIIIIKKK..........",
    ".....KKKHHHHJJTTTTIIITTKKK...........",
    "......KKKKHHHHHHHTTTHKKKK............",
    ".......KKKKKKHHHHHKKKKKK.............",
    ".........KKKKKKKKKKKKK...............",
    "............KKKKKKK.................."
  ] };

  const arm = { x: 4, y: 23, rows: [
    ".......KKKKK....",
    "......KHHHHHK...",
    ".....KHOJJHHHK..",
    "....KHJOOOJJJHK.",
    "...KHJOOOOOOJHK.",
    "..KHJJOTTOOOOHHK",
    ".KHJJOTTTOOOOJHK",
    ".KHJIIITOOOOOJHK",
    ".KHJIIIOOOOOJJHK",
    ".KJJTTOOOOOOJJK.",
    "KHJOOOOOOOOJJHK.",
    "KHJJOOOOOOJJHHK.",
    "KHHJJOOOJJJHHK..",
    ".KHJJJOJJJHHK...",
    ".KHHJJJJJHHK....",
    "..KHHHHHHHK.....",
    "...KKKHHHK......",
    "......KKK......."
  ] };

  const feet = { x: 0, y: 31, rows: [
    ".......KKKKKKKK...............KKKKKKKK.......",
    ".....KKKKKKKKKKKKK..........KKKKKKKKKKKK.....",
    "...KKKKKOOOOOJKKKKK........KKKKOOOOOJKKKK....",
    "..KKKKOOTTTOOOOJJKKK......KKKOOTTTOOOOJKKK...",
    "..KKOOTTTITTTOOOOJKKK....KKKOTTTTIITOOOJKKK..",
    ".KKKOTTIITTTTTOOOJJKKK...KKOOTTIITTTOOOOJKKK.",
    ".KKOOTTTTTTTTTTOOOJHKK...KKOTTTTTTTTTOOOJJKK.",
    ".KKOOTTTIIIIIIITTOJJKK..KKKOOTTIIIIIIITOJJKK.",
    "KKKOOOTIFFFFFIIITTJJKKK.KKOOOTTIFFFFFITTOJKKK",
    "KKHOOOIFFFFFFFIIITJJHKK.KKHOOOIIFFFFFIITJJHKK",
    "KKHOOOIIFFFFFIIIITOJHKK.KKHOOOIIFFFFFIITOJHKK",
    "KKHJOOIIIIIIIIIIITOJHKK.KKHOOOIIIIIIIIITOJHKK",
    "KKKHOOOIIIIIIIIITTOHKKK.KKKJOOOIIIIIIITTOJKKK",
    ".KKHJJOOIIIIIIITTOJHKK...KKHJOOIIIIIIITOJHKK.",
    ".KKHHJJOOOTTTTTOOOHHKK...KKHHJJOOOTTTOOOHHKK.",
    ".KKKHHJJOOOOOOOOOHHKKK...KKKHHJJOOOOOOOHHKKK.",
    "..KKKHHHHJJOOOHHHHKKK.....KKKHHHJJOOOHHHKKK..",
    "...KKKKHHHHHHHHHKKKK.......KKKHHHHHHHHHKKK...",
    "....KKKKKHHHHHKKKKK.........KKKKKHHHKKKKK....",
    "......KKKKKKKKKKK............KKKKKKKKKKK.....",
    "........KKKKKKK.................KKKKK........"
  ] };

  const head = { x: -2, y: -2, rows: [
    "......KKKKKKKK..................KKKKKKK......",
    "....KKKKKKKKKKKK..............KKKKKKKKKKK....",
    "...KKKKOOOOOJKKKK..KKKKKKKKKKKKKKJJJJJKKKK...",
    "..KKKOOTTTOOOOJKKKKKKKKKKKKKKKKJOOOOOJJJKKK..",
    ".KKKOTTTIITTOOOJKKKKOOOOOOOOKKOTTTIIOOOJJKKK.",
    ".KKOOTTIIIHHOOOOOOOTTTOOJOOOOOOJIIIIHOOOJHKK.",
    ".KKOTTIIIHHHHHOOTTTTIOOOJOOTTOOOOJIHHHOOJJKK.",
    "KKKOOIIIHHTTTTTTTTIFOOOOJOOTTTTTOOJJTHHOOJKKK",
    "KKOOOIIHHTTOTTTTIFFIIIIHHHTTTTTTTOOOJTHHOJHKK",
    "KKHOOHHHTTOTTTIFFIIIIIITJTTTTTTTTTOOOJTHOJHKK",
    "KKHOOHHTTOTTTIIIIIITTTTTJTTTTTTTTTTOOOJHJJHKK",
    "KKHOOHHTTOTTIIIIIITTTTTTTTTTTTTTTTTOOOJJJHKKK",
    "KKKJOOHTOTTTIIIITTTTTTTTTTTTTTTTTTTTOOOJJHKK.",
    ".KKHJOHHOTTIIIITTTTTTTTTTTTTTTTTTTTTOOOJJHKK.",
    ".KKHHJJOOTIIIIITTTKKKTTTTTTTTTTTTTKKKOOOJKKK.",
    ".KKKHHJOOOTTIITTTKKWWKTTTTTTTTTTTKKWWKOOJJKK.",
    "..KKKHHOOOTTTTTTTKKWWKTTTTTTTTTTTKKWWKOOJJKK.",
    "...KKKHOOOOTTTTTTKKKKKTTTTFFFFFTTKKKKKOOJJKK.",
    "....KKKOOOOOTTTTTKJJJKTFFFFFFFFFFKJJJKOOJJKK.",
    ".....KKJOOOOOTTTTTKKKIFFFFKKKKKFFFKKKOOJJJKK.",
    ".....KKHOOOTTTTTTTTTIFFFFKBBBBKKFFFFIOOJJHKK.",
    ".....KKKJOOTTTTTOOOTFFFFFKKKKKKKFFFFFOJJJKKK.",
    "......KKHOOOJJJJOOOIFFFFFFKKKKKFFFFFFIIJHKK..",
    "......KKHJOOJJJJOIIIFFFFFFFFKFFFFFFFFIIJHKK..",
    "......KKKHJOOOOOOIIIIFFFFHFFKFFHFFFFIIJHKKK..",
    ".......KKHHJJOOOOOOTIIFFFFHKFKHFFFFIITHHKK...",
    ".......KKKHHJJOOOOOOIIIFFFFFFFFFFFIIIHHKKK...",
    "........KKKHHJJJOOOOTIIIIIFFFFFIIIIITHKKK....",
    ".........KKKHHHJJJJJOTTIIIIIIIIIIITTHKKK.....",
    "..........KKKKHHHJJJJJJTTTIIIIITTTHKKKK......",
    "...........KKKKHHHHHHJJJJJTTTTTHHHKKKK.......",
    ".............KKKKKHHHHHHHHHHHHHKKKKK.........",
    "..............KKKKKKKHHHHHHHKKKKKKK..........",
    ".................KKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const sink = pulse(t, 9, 23, 28, 43);
    const nod = pulse(t, 17, 30, 38, 55);
    stretch(back, 21, 44, 1 + .045 * sink, 1 - .115 * sink, 0, 2);
    paint(arm, -3 - Math.round(sink), 3 + Math.round(2 * sink));
    paint(feet, 0, 2);
    bend(head, (j, y) => (19 - y) * nod * .16, Math.round(2 * sink) - 1);
    return canvas;
  };
})();
return teddybear_16bit;
},
function(){
const flyingdisc_16bit = (() => {
  // フライングディスク　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371"
  };

  const angle0 = { x: -2, y: -2, rows: [
    ".........................KKKKKKKKKKKKKKKKKK............",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "................KKKKKKKKKKPPPPPPPPPPPPPPPPKKKKKKKK.....",
    ".............KKKKKKKKPPPPPPPPPRRRRRRRPPPPPPPPPKKKKK....",
    "..........KKKKKKKPPPPPPRRRRRRRRRRRRRRRRRRRRPPPPPPKKKK..",
    "........KKKKKKPPPPPRRRRRRRRRRREEEEERRRRRRRRRRRPPPPKKKK.",
    ".......KKKKPPPPPRRRRRRREEEEEEERRREEEEEEERRRRRRRPPPPPKK.",
    ".....KKKKPPPPRRRRRREEEERRRRRRRRRRRRRRRREEERRRRRRRPPPKKK",
    "....KKKKPPPRRRRRREEEPPPRRRRRRRRRRRRRRRRRREEERRRRRRRRRKK",
    "...KKKPPPPRRRRREERPPPPPRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    "..KKKPPPRRRRREEEPPPPPPPRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    ".KKKPPPRRRRREERPPPPRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRREKK",
    ".KKPPPRRRRREEERRRRRRRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRREKK",
    "KKKRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRREMKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRREEMKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRREEMKKK",
    "KKRRRRRRRRPPPPRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRRREEEMMKK.",
    "KKERRRRRRRRPPPPPRRRRRRRRRRRRRRRREPPPPRRRRRRRRREEEMMKKK.",
    "KKERRRRRRRRRRPPPPPPEEERRREEEPPPPPPRRRRRRRRRREEEMMMKKK..",
    "KKMEERRRRRRRRRRRRPPPPPPPPPPPPRRRRRRRRRRRREEEEEMMMKKK...",
    "KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMKKKK....",
    "KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMKKKK.....",
    ".KKMMMEEEEEEERRRRRRRRRRRRRRRREEEEEEEREMMMMMMKKKK.......",
    ".KKKKMMMMEEEEEEEEEEEEEEEEEEERRRRRRRRMMMMMKKKKKK........",
    "..KKKKMMMMMMMEEEEEEEEEEEEEEEEMMMMMMMMMKKKKKKK..........",
    "....KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKKK.............",
    ".....KKKKKKKKMMMMMMMMMMMMMMMMKKKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "............KKKKKKKKKKKKKKKKKK........................."
  ] };

  const angle1 = { x: -2, y: -2, rows: [
    "........................KKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKPPPPPPPPPPPPKKKKKKKKKK........",
    "...........KKKKKKKKPPPPPPPPPPPPPPPPPPPPPPPPKKKKKK......",
    "........KKKKKKKPPPPPPRRRRRRRRRRRRRRRRRRRPPPPPPKKKKK....",
    "......KKKKKKPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPKKKK...",
    ".....KKKKPPPPPRRRRRRREEEEEEEEEEEEEEEEERRRRRRRRPPPPKKK..",
    "....KKKPPPPRRRRRRREEEERRRRRRRRRRRRRRREEEERRRRRRPPPPKKK.",
    "...KKKPPPRRRRRREEERPPPPRRRRRRRRRRRRRRRREEEERRRRRPPPPKKK",
    "..KKKPPPRRRRREEERPPPPPPRRRRRRRRRRRRRRRRRREEERRRRRRRRRKK",
    ".KKKPPPRRRRREEEPPPPPPPPRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    "KKKPPPRRRRREEERRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    "KKRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRREKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRREEKK",
    "KKRRRRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPPRRRRRRREEMKK",
    "KKERRRRRRRRPPPPERRRRRRRRRRRRRRRRRRRRRPPPPRRRRRRRREEMMKK",
    "KKEERRRRRRRRRPPPPERRRRRRRRRRRRRRREPPPPPRRRRRRRRREEMMKKK",
    "KKMEERRRRRRRRRRPPPPPPPPEEEEEPPPPPPPRRRRRRRRRRREEEMMKKK.",
    "KKMMEEERRRRRRRRRRRRRPPPPPPPPPPRRRRRRRRRRRRREEEEEMMKKK..",
    "KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMKKK...",
    ".KKKMMMEEEEERRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMKKK....",
    "..KKKMMMMEEEEEEEEERRRRRRRRRRRREEEEEEEEEEMMMMMMKKKK.....",
    "...KKKKMMMMMEEEEEEEEEEEEEEEERRRRRRRRRMMMMMMKKKKKK......",
    "....KKKKKMMMMMMMMMEEEEEEEEEEEEMMMMMMMMMMKKKKKKK........",
    "......KKKKKKMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKKK...........",
    "........KKKKKKKKKKMMMMMMMMMMMMKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKK........................"
  ] };

  const angle2 = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKK......................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKKKKPPPPPPPPPKKKKKKKKKKKK...........",
    "........KKKKKKKKPPPPPPPPPPPPPPPPPPPPPPPKKKKKKKK........",
    "......KKKKKKPPPPPPRRRRRRRRRRRRRRRRRRRPPPPPPKKKKKK......",
    "....KKKKKPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPKKKKK....",
    "...KKKKPPPPRRRRRRRREEEEEEEEEEEEEEEEERRRRRRRRPPPPKKKK...",
    "..KKKPPPPRRRRRRREEEERPPRRRRRRRRRRRREEEERRRRRRRPPPPKKK..",
    ".KKKPPPPRRRRRREEERPPPPPRRRRRRRRRRRRRRREEERRRRRRPPPPKKK.",
    ".KKPPPPRRRRREEERPPPPPPPRRRRRRRRRRRRRRRRREEERRRRRPPPPKK.",
    "KKKRRRRRRRREEERRRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRRRRKKK",
    "KKRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    "KKRRRRRRRREEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRRRRKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    "KKERRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRRRRRRREPPPRRRRRRREKK",
    "KKERRRRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPPRRRRRRRREKK",
    "KKMERRRRRRRRRPPPERRRRRRRRRRRRRRRRRRRRREPPPRRRRRRRRREMKK",
    "KKMEERRRRRRRRRRPPPPERRRRRRRRRRRRRRREPPPPRRRRRRRRRREEMKK",
    "KKKMEEERRRRRRRRRRRPPPPPPPPPEPPPPPPPPPRRRRRRRRRRREEEMKKK",
    ".KKMMEEEERRRRRRRRRRRRRRPPPPPPPPPRRRRRRRRRRRRRREEEEMMKK.",
    ".KKKMMMEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKKK.",
    "..KKKMMMMEEEEEEERRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMKKK..",
    "...KKKKMMMMMEEEEEEEEEEERRRRRRRRREEEEEEEEEEEMMMMMKKKK...",
    "....KKKKKMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMKKKKK....",
    "......KKKKKKMMMMMMMMMMMEEEEEEEEEMMMMMMMMMMMKKKKKK......",
    "........KKKKKKKKMMMMMMMMMMMMMMMMMMMMMMMKKKKKKKK........",
    "...........KKKKKKKKKKKKMMMMMMMMMKKKKKKKKKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "......................KKKKKKKKKKK......................"
  ] };

  const angle3 = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKKKKK........................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    "........KKKKKKKKKKPPPPPPPPPPPPKKKKKKKKKKK..............",
    "......KKKKKKPPPPPPPPPPPPPPPPPPPPPPPPKKKKKKKK...........",
    "....KKKKKPPPPPPRRRRRRRRRRRRRRRRRRRPPPPPPKKKKKKK........",
    "...KKKKPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPKKKKKK......",
    "..KKKPPPPRRRRRRRREEEEEEEEEEEEEEEEERRRRRRRPPPPPKKKK.....",
    ".KKKPPPPRRRRRREEEERPPPPRRRRRRRRRREEEERRRRRRRPPPPKKK....",
    "KKKPPPPRRRRREEEEPPPPPPPRRRRRRRRRRRRRREEERRRRRRPPPKKK...",
    "KKRRRRRRRRREEERPPPPPPPPRRRRRRRRRRRRRRRREEERRRRRPPPKKK..",
    "KKRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRPPPKKK.",
    "KKRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRPPPKKK",
    "KKRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRRRRRRRKK",
    "KKERRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    "KKEERRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    "KKMEERRRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPPRRRRRRRRKK",
    "KKMMEERRRRRRRRPPPPRRRRRRRRRRRRRRRRRRRRREPPPPRRRRRRRREKK",
    "KKKMMEERRRRRRRRRPPPPPERRRRRRRRRRRRRRREPPPPRRRRRRRRREEKK",
    ".KKKMMEEERRRRRRRRRRRPPPPPPPEEEEEPPPPPPPPRRRRRRRRRREEMKK",
    "..KKKMMEEEEERRRRRRRRRRRRRPPPPPPPPPPRRRRRRRRRRRRREEEMMKK",
    "...KKKMMMEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKKK",
    "....KKKMMMMMEEEEEEERRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKKK.",
    ".....KKKKMMMMMMEEEEEEEEEERRRRRRRRRRRREEEEEEEEEMMMMKKK..",
    "......KKKKKKMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEEMMMMMKKKK...",
    "........KKKKKKKMMMMMMMMMMEEERRRRRRRRRMMMMMMMMMKKKKK....",
    "...........KKKKKKKKMMMMMMMMMMMMMMMMMMMMMMMMKKKKKK......",
    "..............KKKKKKKKKKKMMMMMMMMMMMMKKKKKKKKKK........",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "........................KKKKKKKKKKKKKK................."
  ] };

  const angle4 = { x: -2, y: -2, rows: [
    "............KKKKKKKKKKKKKKKKKK.........................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    ".....KKKKKKKKPPPPPPPPPPPPPPPPKKKKKKKKKK................",
    "....KKKKKPPPPPPPPPRRRRRRRPPPPPPPPPKKKKKKKK.............",
    "..KKKKPPPPPPRRRRRRRRRRRRRRRRRRRRPPPPPPKKKKKKK..........",
    ".KKKKPPPPRRRRRRRRRRREEEEERRRRRRRRRRRPPPPPKKKKKK........",
    ".KKPPPPPRRRRRRREEEEEEERRREEEEEEERRRRRRRPPPPPKKKK.......",
    "KKKPPPRRRRRRREEERPPPPPPRRRRRRRRREEEERRRRRRPPPPKKKK.....",
    "KKRRRRRRRRREEERPPPPPPPPRRRRRRRRRRRREEERRRRRRPPPKKKK....",
    "KKRRRRRRRRREERRRRRRPPPPRRRRRRRRRRRRRRREERRRRRPPPPKKK...",
    "KKRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRPPPKKK..",
    "KKERRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRRRPPPKKK.",
    "KKERRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRRRRRRREEERRRRRPPPKK.",
    "KKMERRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRRRRRRKKK",
    "KKMEERRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    "KKKMEERRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRRRRKK",
    ".KKMMEEERRRRRRRRPPPERRRRRRRRRRRRRRRRRRRRRPPPPRRRRRRRRKK",
    ".KKKMMEEERRRRRRRRRPPPPERRRRRRRRRRRRRRRRPPPPPRRRRRRRREKK",
    "..KKKMMMEEERRRRRRRRRRPPPPPPEEERRREEEPPPPPPRRRRRRRRRREKK",
    "...KKKMMMEEEEERRRRRRRRRRRRPPPPPPPPPPPPRRRRRRRRRRRREEMKK",
    "....KKKKMMMEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    ".....KKKKMMMMMEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKKK",
    ".......KKKKMMMMMMEEEEEEEEERRRRRRRRRRRRRRRREEEEEEEMMMKK.",
    "........KKKKKKMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKKKK.",
    "..........KKKKKKKMMMMMMMMMEERRRRRRRREEEEEEMMMMMMMKKKK..",
    ".............KKKKKKKKMMMMMMMMMMMMMMMRMMMMMMMMMKKKKK....",
    "................KKKKKKKKKKMMMMMMMMMMMMMMMMKKKKKKKK.....",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........................KKKKKKKKKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 22, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const a = t * Math.PI / 20;
    const pose = Math.round(Math.sin(a) * 2);
    const disc = [angle0, angle1, angle2, angle3, angle4][pose + 2];
    for (let j = 0; j < disc.rows.length; j++) {
      const y = disc.y + j;
      for (let i = 0; i < disc.rows[j].length; i++) {
        const x = disc.x + i;
        let color = disc.rows[j][i];
        const v = y - 10 - (x - 25) * pose * .058;
        const radius = Math.hypot(x - 25, v * 2.6);
        const light = Math.cos(Math.atan2(v * 2.6, x - 25) - a * 2 + 2.5);
        if (color !== "." && color !== "K" && radius > 18 && radius < 23) {
          if (light > .92) color = "W";
          else if (Math.abs(light) > .79) color = "P";
        }
        dot(x, y - pose, color);
      }
    }
    return canvas;
  };
})();
return flyingdisc_16bit;
},
function(){
const shuttlecock_16bit = (() => {
  // シャトルコック　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa", V: "#12482e", N: "#18733a",
    L: "#91df38"
  };

  const cap = { x: 23, y: -2, rows: [
    "..........KKKKKKKKKK........",
    "........KKKKKKKKKKKKK.......",
    ".......KKKKSCCCSSSSKKKK.....",
    "......KKKVSCWWWWCCCSKKKK....",
    "....KKKKVSCWWWWWWWWWSSKKK...",
    "...KKKKSCWWWWWWWWWWWCSSKKK..",
    "..KKKVSCWWWWWWWWWWWWCCSSKK..",
    ".KKKVSCWWWWWWWWWWWWWWCCSKKK.",
    "KKKVVVSAAWWWWWWWWWWWWCCCSKKK",
    "KKVNVWVAAAWWWWWWWWWWWCCCSVKK",
    "KKVNLVWVAAAWWWWWWWWWCCCCSSKK",
    "KKKVLLVWVAAAWWWWWWWWCCCCSSKK",
    ".KKVNLLVWVAAAWWWWWWCCCCCSSKK",
    ".KKKNNLLVWVAAAWWWWWCCCCCSSKK",
    "..KKNNNLLVWVAAACWWCCCCCCSVKK",
    "..KKKNNNLLVWVAAACCCCCCCSSVKK",
    "...KKNNNNLLVVVAAACCCCCSSSVKK",
    "...KKKNNNNLLVVVAAACCCSSSVKKK",
    "....KKKVNNNLLVVVAAACSSSVVKK.",
    ".....KKKKNNNLLVVVAASSSVVKKK.",
    "......KKKKVNNLLVVVSSSVVKKK..",
    "........KKKVNNLLVVVSVVKKK...",
    ".........KKKKVNLLVVVVVKK....",
    "..........KKKKVVLLVVVKKK....",
    "............KKKKKVVVKKK.....",
    ".............KKKKKKKKK......",
    "................KKKKK......."
  ] };

  const skirt0 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "...KKKK.................KKKBBBBBBKKK..........",
    "..KKKKKKKK............KKKKBBBBBBBBKKK.........",
    "..KKAAKKKKKKK........KKKKBBBBCCBBBBKKK........",
    ".KKKAWWAAKKKKKKKKKKKKKKBBBBCCBCCBBBBKKK.......",
    ".KKAAWWWWAAAKKKKKKKKKKBBCWBBCCBBCBBBBKKK......",
    "KKKAWWWSSSSSSSSSSSSSSSSSBBWBBBCCBBBBBBKKK.....",
    "KKAAWWWWWWWWWAAAAASCCBBSSCBWBCBBBBBBBBBKKK....",
    "KKKAAAAAAAAAWWWACCCSSCCBBBBBWBBBBBBCBBBBKKK...",
    ".KKKAAWWWAAAAAASSSSBCCCCBBCBBWBBBBCBBBBBBKKK..",
    "..KKAAWWWWWSSSSAAACCBBCCCBSSBBWBBCBBBBBBBBKKK.",
    ".KKKAWWWSSSWWWWWCCWABABCCCBBBBBWBBBBBBCBBBBKKK",
    ".KKAAWWWWWWWWWAAAAAAAASBCCCBBBBBWBBBBCBCBBBBKK",
    ".KKKAAAAAAAAAAAAAAAASSBBBCCCBBSBBWBBBCBCCBBKKK",
    "..KKKAAAAAAAAAAAAASSWWAAABCCCBBBBBWBCBCBCBKKK.",
    "...KKKKAAAAAWWWWSSWWWAAAAABCCCBBBBBWBBCCBBKK..",
    "....KKKAWWWWWWSSWWWAAAAAAAABCCCBBSBBWBBCBKKK..",
    "....KKAAWWWWSSWWWAAAAAAAAASBBCCCBSCBBWBCBKK...",
    "...KKKAWWWSSWWWAAAAAAAAAASABKBCCCBBBCBWBBKK...",
    "...KKAAWWWWWWAAAAAAAAAAWSAAAAKBCCCBBSBBBKKK...",
    "...KKKAAAAAAAAAAAAAAAWWSAAAAAAKBCCCBSSBBKK....",
    "....KKKAAAAAAAAAAAAAWWSWAAAAAAASBCCCBSBKKK....",
    ".....KKKKKAAAAAAAAWWWSWAAAAAACSBBBCCCBBKK.....",
    "......KKKKKKKAAAWWWWSWAAAAAACCSBSKBCCBBKK.....",
    ".........KKKKKAWWWWSWAAAAAAACSABSCBBBBKKK.....",
    "...........KKAAWWWSWWAAAAAACCSAACCSSCSKK......",
    "..........KKKAWWWSWWAAAAAACCSAAACSSCBSKK......",
    "..........KKAAWWWWWAAAAAACCCSAAACCCCBSKK......",
    "..........KKKAAAAAAAAAAAACCSCAASCCCSBSKK......",
    "...........KKKAAAAAAAAAACCCSCAASCCCCKSKK......",
    "............KKKKKAAAAAAACCSCAAASCCCCSSKK......",
    ".............KKKKKKKAAACCCSCAAASCCSCCSKK......",
    "................KKKKKAACCCCCAAASCCSCCSKK......",
    "...................KKKAAAAAAAASSCCSCCSKK......",
    "....................KKKAAAAAAASCCCSCCSKK......",
    ".....................KKKKKAAASSCCSSCCSKKK.....",
    "......................KKKKKKAASSSSCCCSCKK.....",
    ".........................KKKKKASSSCCCCCKK.....",
    "...........................KKKKKASSSSSSKKK....",
    ".............................KKKKKSSSSSSKK....",
    "...............................KKKKKKSSSKK....",
    ".................................KKKKKKKKK....",
    "....................................KKKKK....."
  ] };

  const skirt1 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "...KKKK.................KKKBBBBBBKKK..........",
    "..KKKKKKKK............KKKKBBBBBBBBKKK.........",
    "..KKAAKKKKKKK........KKKKBBBBCCBBBBKKK........",
    ".KKKAWWAAKKKKKKKKKKKKKKBBBBCCBCCBBBBKKK.......",
    ".KKAAWWWWAAAKKKKKKKKKKBBBWBBCCBBBBBBBKKK......",
    "KKKAWWWSSSSSSSSSSSSSSSSSCBWBBBBBBCBBBBKKK.....",
    "KKAAWWWWWWWWWAAAAASSSCCBCCBWBBBCCBBBBBBKKK....",
    "KKKAAAAAAAWWWWWAAAACCCCBSSBBWBCBBBBCBBBBKKK...",
    ".KKKAAAAAAAAAAAAAAASSCCCBBBBBWBBBBCBBBBBBKKK..",
    "..KKKAWWWWWWAAASSSSCBBCCCBBSBBWBBCBBBBBBBBKKK.",
    "..KKAAWWWWWSSSSWCCWABABCCCBBBBBWBCBBBBCBBBBKKK",
    ".KKKAWWWSSSWWWWWAAAAAAABCCCBBBBBWBBBBCBBBBBBKK",
    ".KKAAWWWWWWWAAAAAAAAAASSBCCCBBBCBWBBBCBBCBBKKK",
    ".KKKAAAAAAAAAAAAAAAASSCBBBCCCBCSBBWBCBBCCBKKK.",
    "..KKKAAAAAAAAAAAAWWSCAABAABCCCBBBBBWBBBCBBKK..",
    "...KKKKKAAAAAAWWWSSWAAAAAAABCCCBBBBBWBCCBKKK..",
    "....KKKKAAAWWWWWSWAAAAAAAAAKBCCCBBSBBWBCBKK...",
    ".....KKKAWWWWWSSWAAAAAAAAAASBBCCCBSBBBWBBKK...",
    ".....KKAAWWWSSWWAAAAAAAAAASABKBCCCBBSCBBKKK...",
    "....KKKAWWWSWWAAAAAAAAAAWSAAAAKBCCCBSSBBKK....",
    "....KKAAWWWWWAAAAAAAAAWWSAAAAAACBCCCBSBKKK....",
    "....KKKAAAAAAAAAAAAAAWWSWAAAAACBSBCCCBBKK.....",
    ".....KKKAAAAAAAAAAAWWWSWAAAAAACSAKBCCBBKK.....",
    "......KKKKKAAAAAAWWWWSWAAAAAACCSASCBBBKKK.....",
    ".......KKKKKKKKAWWWWSWAAAAAAACSAACSBCSKK......",
    "..........KKKKAAWWWSWWAAAAAACCSAACSCBSKK......",
    "...........KKKAWWWSWWAAAAAACCSAACCCCBSKK......",
    "...........KKAAWWWWWAAAAAACCCSAABCCSBSKK......",
    "...........KKKAAAAAAAAAAAACCSCAASCCCKSKK......",
    "............KKKAAAAAAAAAACCCSCAASCCCSSKK......",
    ".............KKKKKAAAAAAACCSCAAASCSCCSKK......",
    "..............KKKKKKKAAACCCSCAAASCSCCSKK......",
    ".................KKKKKAACCCCCAAASCSCCSKK......",
    "....................KKKAAAAAAAASSCSCCSKK......",
    ".....................KKKAAAAAAASCSSCCSKKK.....",
    "......................KKKKKAAASSCSCCCSCKK.....",
    ".......................KKKKKKKASSSCCCCCKK.....",
    "..........................KKKKKKSSSSSSSKKK....",
    ".............................KKKKKSSSSSSKK....",
    "...............................KKKKKKSSSKK....",
    ".................................KKKKKKKKK....",
    "....................................KKKKK....."
  ] };

  const skirt2 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "........................KKKBBBBBBKKK..........",
    "...KKKK...............KKKKBBBBBBBBKKK.........",
    "..KKKKKKKKK..........KKKKBBBBCCBBBBKKK........",
    "..KKAAKKKKKKKKKKKKKKKKKBBBBCCBBCBBBBKKK.......",
    ".KKKAWWAAAKKKKKKKKKKKKBBBWBBBCCBBBBBBKKK......",
    ".KKAAWWWWWAAAAKASSSSSSSSCBWBCBBBBCBBBBKKK.....",
    "KKKAWWWSSSSSSSSSAASSSCCBBCBWBBBBCBBBBBBKKK....",
    "KKAAWWWWWWWWWWWAAAACCCCBSSBBWBBCBBBBBBBBKKK...",
    "KKKAAAAAAAAAAAAAAAABSCCCBBBBBWBBBBBBCBBBBKKK..",
    ".KKKAAAAAAAAAAAAASSSCBCCCBBBCBWBBBBCBBBBBBKKK.",
    "..KKKAWWWWWWWWSSSWCCBBBCCCBCSBBWBBCBBBCBBBBKKK",
    "..KKAAWWWWSSSSWWWCAABAABCCCBBBBBWBCBBCBBBBBBKK",
    ".KKKAWWWSSWWWWAAAAAAAAAABCCCBBBBBWBBBCBBCBBKKK",
    ".KKAAWWWWWWAAAAAAAAAAAASSBCCCBBSCBWBCBBBCBKKK.",
    ".KKKAAAAAAAAAAAAAAAAASSABBBCCCBCBBBWBBBCBBKK..",
    "..KKKAAAAAAAAAAAAAWWSCAAAAABCCCBBBBBWBBCBKKK..",
    "...KKKKKAAAAAAAWWWSSWAAAAAAKBCCCBBSCBWBCBKK...",
    "....KKKKKAAAWWWWWSWAAAAAAAAASBCCCBSBBBWBBKK...",
    "......KKKAWWWWWSSWAAAAAAAAWSCBBCCCBBSCBBKKK...",
    "......KKAAWWWSSWWAAAAAAAAWSCBBKBCCCBSSBBKK....",
    ".....KKKAWWWSWWAAAAAAAAAWWSABASKBCCCBSBKKK....",
    ".....KKAAWWWWWAAAAAAAAAWWSABAASASBCCCBBKK.....",
    ".....KKKAAAAAAAAAAAAAWWWSAAAASCCSBBCCBBKK.....",
    "......KKKAAAAAAAAAAAWWWSWAAAASCCSSKBBBKKK.....",
    ".......KKKKKAAAAAAAWWWSWAAAASCCSSSSBCSKK......",
    "........KKKKKKKKAAWWWWSWAAAASCCSACSCBSKK......",
    "...........KKKKKAAWWWSWAAAASSCCSACCCBSKK......",
    ".............KKKAWWWSWWAAAASCCCSACCSBSKK......",
    ".............KKAAWWWWWAAAASSCCSSSCCCKSKK......",
    ".............KKKAAAAAAAAAASCCCSSSCCCSSKK......",
    "..............KKKAAAAAAAAASCCCSSSCSCCSKK......",
    "...............KKKKKAAAAASSCCSCSSCSCCSKK......",
    "................KKKKKKAAASCCCSCSSCSCCSKK......",
    "...................KKKKKSSCCCCCSSCSCCSKK......",
    ".....................KKKKSSSSSSSCSSCCSKKK.....",
    ".......................KKKSSSSSSCSCCCSCKK.....",
    "........................KKKKKSSSSSCCCCCKK.....",
    ".........................KKKKKKKSSSSSSSKKK....",
    "............................KKKKKKSSSSSSKK....",
    "...............................KKKKKKSSSKK....",
    ".................................KKKKKKKKK....",
    "....................................KKKKK....."
  ] };

  const skirt3 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "........................KKKBBBBBBKKK..........",
    "......................KKKKBBBBBBBBKKK.........",
    "...KKKKK.............KKKKBBBBCCBBBBKKK........",
    "..KKKKKKKKKK..KKKK.KKKKBBBBCCBBCBBBBKKK.......",
    "..KKAAAKKKKKKKKKKKKKKKBBBWBBBCCBBBBBBKKK......",
    ".KKKAWWAAAAKKKKAAKKKSBBCCBWBCBBBBBBBBBKKK.....",
    ".KKAAWWWWWAAAAAASSSSSSSSSBBWBBBBBBCBBBBKKK....",
    "KKKAWWWSSSSSSSSSAAACCCCBSSBBWBBBBCBBBBBBKKK...",
    "KKAAWWWWWWWWWWWWACCBBCCCBBBBBWBBCBBBCBBBBKKK..",
    "KKKAAAAAAAAAAAAAAAASSBCCCBBBBBWBBBBCBBBBBBKKK.",
    ".KKKAAAAAAAAAAAASSSAACBCCCBBSCBWBBCBBBBBBBBKKK",
    "..KKKKAWWWWWWWSSWWWCCBBBCCCBCBBBWBCBBBBCBBBBKK",
    "...KKAAWWWWSSSWWWWCAABAABCCCBBBBBWBBBBCBCBBKKK",
    "..KKKAWWWSSWWWWAAAAAAAAASBCCCBBBCBWBBBCBCBKKK.",
    "..KKAAWWWWWWAAAAAAAAAASSCCBCCCBCSBBWBCBCBBKK..",
    "..KKKAAAAAAAAAAAAAAAASWCABBBCCCBBBBBWBBCBKKK..",
    "...KKKAAAAAAAAAAAAAWSWCAAAAKBCCCBBBBBWBCBKK...",
    "....KKKKKAAAAAAAWWSSWWAAAAAAKBCCCBBSBBWBBKK...",
    ".....KKKKKAAAWWWWSWWAAAAAAAACSBCCCBSSCBBKKK...",
    ".......KKKAWWWWWSWWAAAAAAAACSBKBCCCBSSBBKK....",
    ".......KKAAWWWSSWWAAAAAAAACSAAAKBCCCBSBKKK....",
    "......KKKAWWWSWWAAAAAAAAAWWSAAASCBCCCBBKK.....",
    "......KKAAWWWWWAAAAAAAAAWWSAAAACBSBCCBBKK.....",
    "......KKKAAAAAAAAAAAAAWWWSAAAASCSSKBBBKKK.....",
    ".......KKKAAAAAAAAAAAWWWSWAAAACCSSSBCSKK......",
    "........KKKKKAAAAAAAWWWSWAAAASCCSCSCBSKK......",
    ".........KKKKKKKAAAWWWWSWAAAASCCSCCCBSKK......",
    "............KKKKKAAWWWSWAAAASCCCSCCSBSKK......",
    "..............KKKAWWWSWWAAAASCCSSCCCSSKK......",
    "..............KKAAWWWWWAAAASCCCSSSCCSSKK......",
    "..............KKKAAAAAAAAAASCCCSSSSCCSKK......",
    "...............KKKAAAAAAAASSCCSCSSSCCSKK......",
    "................KKKKKAAAAASCCCSCSSSCCSKK......",
    ".................KKKKKKKASSCCCCCSSSCCSKK......",
    "....................KKKKKKSSSSSSSSSCCSKKK.....",
    ".......................KKKKSSSSSSSCCCSCKK.....",
    ".........................KKKKKSSSSCCCCCKK.....",
    "..........................KKKKKKASSSSSSKKK....",
    ".............................KKKKKSSSSSSKK....",
    "...............................KKKKKKSSSKK....",
    ".................................KKKKKKKKK....",
    "....................................KKKKK....."
  ] };

  const skirt4 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "........................KKKBBBBBBKKK..........",
    "......................KKKKBBBBBBBBKKK.........",
    ".....................KKKKBBBBCCBBBBKKK........",
    "...KKKKKK.....KKKK.KKKKBBBBCCBBBBBBBKKK.......",
    "..KKKKKKKKKKKKKKKKKKKKBBBWBBBBBBCBBBBKKK......",
    "..KKAAAAKKKKKKKAAKKKSBBCCBWBBBCCBBBBBBKKK.....",
    ".KKKAWWAAAAAAAAAAASSSSSSSBBWBCBBBBCBBBBKKK....",
    ".KKAAWWWWWWASSSSSSSSCCCBBBCBWBBBBCBBBBBBKKK...",
    "KKKAWWWSSSSSWWWAACCBBCCCBSSBBWBBCBBBBBBBBKKK..",
    "KKAAWWWWWWWWWWWCCWABABCCCBBBBBWBBBBBBCBBBBKKK.",
    "KKKAAAAAAAAAAAAAAAAASSBCCCBBBCBWBBBBCBBBBBBKKK",
    ".KKKAAAAAAAAAAAAAASSCBBBCCCBCSBBWBBCBBBCBBBBKK",
    "..KKKKAAAAAAAAWWSSCWWAAABCCCBBBBBWBCBBCBCBBKKK",
    "...KKKAWWWWWWSSSWWWAAAAAABCCCBBBBBWBBBCBCBKKK.",
    "...KKAAWWWWSSWWWWAAAAAAACSBCCCBBSCBWBCBCBBKK..",
    "..KKKAWWWSSWWWAAAAAAAAACSBBBCCCBCBBBWBBCBKKK..",
    "..KKAAWWWWWWAAAAAAAAAACSWAAKBCCCBBBBBWBBBKK...",
    "..KKKAAAAAAAAAAAAAAAASSWAAAAKBCCCBBSCBWBKKK...",
    "...KKKAAAAAAAAAAAAAWSWWAAAAAAKBCCCBSBCBBKK....",
    "....KKKKKAAAAAAAWWWSWWAAAAAAASBBCCCBBSBKKK....",
    ".....KKKKKKAAAWWWWSWWAAAAAAASABKBCCCBSBKK.....",
    "........KKKAWWWWSSWAAAAAAAACSAAAKBCCCBKKK.....",
    "........KKAAWWWSWWAAAAAAAAWSAAAASCBCCBKK......",
    ".......KKKAWWWSWWAAAAAAAAWWSAAASCSBBBBKK......",
    ".......KKAAWWWWWAAAAAAAAWWSAAAASCSCBBSKK......",
    ".......KKKAAAAAAAAAAAAAWWSWAAASCCSCBKSKK......",
    "........KKKAAAAAAAAAAAWWWSWAAASCCCCSKSKK......",
    ".........KKKKKAAAAAAAWWWSWAAASSCSCCSKSKK......",
    "..........KKKKKKKKAAAWWWSWAAASCCSBCCSSKK......",
    ".............KKKKKKAWWWSWAAASSCCSSCCSSKK......",
    "................KKAAWWWWWAAASCCCSSCCSSKK......",
    "................KKKAAAAAAAASSCCSCSCCSSKK......",
    ".................KKKAAAAAAASCCCSCSCCSSKK......",
    "..................KKKKKAAASSCCCCCSCCSSKKK.....",
    "...................KKKKKKKASSSSSSSCCSSCKK.....",
    "......................KKKKKKSSSSSCCCSCCKK.....",
    ".........................KKKKKASSCCCCCSKKK....",
    "...........................KKKKKSSSSSSSSKK....",
    ".............................KKKKSSSSSSSKK....",
    "...............................KKKKKSSSKKK....",
    "................................KKKKKKKKK.....",
    "...................................KKKKK......"
  ] };

  const skirt5 = { x: -6, y: 8, rows: [
    ".............................KKK..............",
    "............................KKKKK.............",
    "..........................KKKKBKKK............",
    ".........................KKKKBBBKKK...........",
    "........................KKKBBBBBBKKK..........",
    "......................KKKKBBBBBBBBKKK.........",
    ".....................KKKKBBBBBCBBBBKKK........",
    "...KKKKKK.....KKKK.KKKKBBBBBCCBBBBBBKKK.......",
    "..KKKKKKKKKKKKKKKKKKKKBBBWBCBBBBCBBBBKKK......",
    "..KKAAAAKKKKKKKAAKKKSBBBCBWBBBCCBBBBBBKKK.....",
    ".KKKAWWAAAAAAAAAAASSSSSSSBBWBCBBBBBBBBBKKK....",
    ".KKAAWWWWWWASSSSSSSSSCCBBBBBWBBBBBBCBBBBKKK...",
    "KKKAWWWSSSSSWWWAAAACCCCCBBSBBWBBBBCBBBBBBKKK..",
    "KKAAWWWWWWWWWWWWWCCBBBCCCBBBBBWBBCBBBCBBBBKKK.",
    "KKKAAAAAAAAAAAAACAAAAABCCCBBBBBWBBBBCBBBBBBKKK",
    ".KKKAAAAAAAAAAAAAAAASSCBCCCBBSCBWBBBCBBCBBBBKK",
    "..KKKKKAAAAAAAAAAASSCCBBBCCCBCBBBWBCBBBCCBBKKK",
    "...KKKKAAAAAWWWWSSWCAABAABCCCBBBBBWBBBCBCBKKK.",
    "....KKKAWWWWWWSSWWAAAAAAAABCCCBBBBBWBBCCBBKK..",
    "....KKAAWWWWSSWWAAAAAAAAASCBCCCBBSBBWBBCBKKK..",
    "...KKKAWWWSSWWAAAAAAAAAASABBBCCCBBBBBWBBBKK...",
    "...KKAAWWWWWAAAAAAAAAAWSAAAAKBCCCBBSCBWBKKK...",
    "...KKKAAAAAAAAAAAAAAWWSAAAAAAKBCCCBSCCBBKK....",
    "....KKKAAAAAAAAAAAAWWSWAAAAAAACBCCCBBSBKKK....",
    ".....KKKKKAAAAAAAWWWSWAAAAAAACSBBCCCBSBKK.....",
    "......KKKKKKAAAWWWWSWAAAAAAAASAAKBCCCBKKK.....",
    ".........KKKKAWWWWSWAAAAAAAACSAASKBCCBKK......",
    "..........KKAAWWWSWWAAAAAAAWSAAASCSBBBKK......",
    ".........KKKAWWWSWWAAAAAAAWWSAAACCCBSSKK......",
    ".........KKAAWWWWWAAAAAAAWWSAAASCSCBSSKK......",
    ".........KKKAAAAAAAAAAAAWWSWAAASCCCSSSKK......",
    "..........KKKAAAAAAAAAAWWWSWAAASCCCSSSKK......",
    "...........KKKKKAAAAAAWWWSWAAAACCSCSSSKK......",
    "............KKKKKKKAAAWWWSWAAASCCSCCSSKK......",
    "...............KKKKKAWWWSWAAAASCCCCCSSKK......",
    ".................KKAAWWWWWAAAASCSCCCSSKK......",
    ".................KKKAAAAAAAAASSCSCCSSSKK......",
    "..................KKKAAAAAAAASCCSCCSSSKK......",
    "...................KKKKKAAAASSCSSCCSCSKKK.....",
    "....................KKKKKKKKASSSCCCSCSCKK.....",
    ".......................KKKKKKKSSCCCCCSCKK.....",
    "...........................KKKKSSSSSSSSKKK....",
    ".............................KKKSSSSSSSSKK....",
    "..............................KKKKKSSSSSKK....",
    "...............................KKKKKKKKKKK....",
    "..................................KKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const spin = Math.floor(t / 2) % 6;
    paint([skirt0, skirt1, skirt2, skirt3, skirt4, skirt5][spin]);
    paint(cap);
    return canvas;
  };
})();
return shuttlecock_16bit;
},
function(){
const bowlingball_16bit = (() => {
  // ボウリングの球　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21142e", D: "#32184a", C: "#efe5ff", W: "#fffefd",
    f: "#46136d", g: "#702ab4", h: "#9955e7", i: "#c895ff"
  };

  const ball = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKgggggffKKKKKKK...............",
    ".............KKKKKgggggggggggggffKKKKK.............",
    "...........KKKKggggghhhhhgggggggggfKKKKK...........",
    "..........KKKKgghhhhhhhhhhhhhggggggffKKKK..........",
    ".........KKKghhhhhhhhhhhhhhhhhhhgggggffKKK.........",
    "........KKKghhhhhhhiiiiiiiiihhhhhgggggffKKK........",
    ".......KKKghhhhhhiiiiiiiiihhhhhhhhgggggffKKK.......",
    "......KKKghhhhhiiiiiiiihhhhhhhhhhhhgggggffKKK......",
    ".....KKKghhhhiiiiiiiihhhhhhgghhhhhhhgggggffKKK.....",
    "....KKKfhhhhiiiiiiihhhhhhhhgggggghhhhggggfffKKK....",
    "....KKDhhhhiiiiiiihhhhhhhhggggggggghhhggggffDKK....",
    "...KKKghhhhiiiiiihhhhhhhhggggggggggghhgggggffKKK...",
    "...KKDghhhiiiiihhhhhhhhhgggggggggggggggggggffDKK...",
    "..KKKfhhhhiiiiihhhhhhhgggggggggggggggggggggfffKKK..",
    "..KKDghhhiiiiihhhhhhggggggggggggggggggggggggffDKK..",
    ".KKKfghhhiiiiihhhhggggggggggggggggggggggggggfffKKK.",
    ".KKDfghhiiiiihhhhgggggggggggggggggggggggggggfffDKK.",
    ".KKDgghhhiiiihhhhggggggggggggggggggggggggggggffDKK.",
    ".KKDgghhhhhihhhhgggggggggggggggggggggggggggggffDKK.",
    "KKKfgghhhhhhhhhhgggggggggggggggggggggggggggggfffKKK",
    "KKDfghhhhhhhhhhggggggggggggggggggggggggggggggfffDKK",
    "KKDfggghhhhhhhgggggggggggggggggggggggggggggggfffDKK",
    "KKDfggggghhhhhgggggggggggggggggggggggggggggggfffDKK",
    "KKDfggggggghhggggggggggggggggggggggggggggggggfffDKK",
    "KKDffgggggggggggggggggggggggggggggggggggggggffffDKK",
    "KKDffggggggggggggggggggggggggggggggggggggggghfffDKK",
    "KKDDfgggggggggggggggggggggggggggggggggggggghhffDDKK",
    "KKKDffggggggggggggggggggggggggggggggggggggghhffDKKK",
    ".KKDffgggggggggggggggggggggggggggggggggggghhhffDKK.",
    ".KKDffgggggggggggggggggggggggggggggggggggghhhffDKK.",
    ".KKDDffgggggggggggggggggggggggggggggggggghhhffDDKK.",
    ".KKKDffgggggggggggggggggggggggggggggggggghhhffDKKK.",
    "..KKDDffgggggggggggggggggggggggggggggggghhhhfDDKK..",
    "..KKKDfffggggggggggggggggggggggggggggggghhhhfDKKK..",
    "...KKDDfffggggggggggggggggggggggggggggghhhhfDDKK...",
    "...KKKDffffgggggggggggggggggggggggggghhhhhffDKKK...",
    "....KKDDffffgggggggggggggggggggggggghhhiihfDDKK....",
    "....KKKDDfffffgggggggggggggggggggghhhiiiifDDKKK....",
    ".....KKKDDfffffggggggggggggggggghhhiiiiifDDKKK.....",
    "......KKKDDfffffffggggggggggggghhhiiiiffDDKKK......",
    ".......KKKDDffffffffffgggggfffffffiifffDDKKK.......",
    "........KKKDDDfffffffffffffffffffffffDDDKKK........",
    ".........KKKDDDDffhhhhfffffffffffffDDDDKKK.........",
    "..........KKKKDDDDffffhhhhfffffffDDDDKKKK..........",
    "...........KKKKKDDDDDDfffffffDDDDDDKKKKK...........",
    ".............KKKKKDDDDDDDDDDDDDDDKKKKK.............",
    "...............KKKKKKKDDDDDDDKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const gloss = { x: 8, y: 7, rows: [
    ".........WWWWW................",
    "......WWWWWWW.................",
    "....WWWWWWW...................",
    "...WWWWWW.....................",
    "...WWWW.......................",
    "..WWWWW.......................",
    ".WWWWW........................",
    "...WW.........................",
    "..............................",
    "WWW...........................",
    "WWW...........................",
    "WWW...........................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    ".............................C",
    "...........................CC.",
    "..........................C..."
  ] };

  const hole = { x: -4, y: -5, rows: [
    "...DDD...",
    "..DDDDD..",
    ".DDDffDD.",
    "KKffDDDKK",
    "KKKDDDKKK",
    "KKKKKKKKK",
    "hKKKKKKKh",
    ".hKKKKKh.",
    ".hhKKKhh.",
    "..hhhhh..",
    "...hhh..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(ball);
    const turn = t * Math.PI / 36;
    for (const [offset, y, r] of [[-.34,14,19],[.34,14,19],[.02,26,18]]) {
      const angle = turn + offset;
      const width = Math.cos(angle);
      if (width <= 0) continue;
      const x = 23 + Math.round(Math.sin(angle) * r);
      stretch(hole, 0, 0, width, y === 14 ? .9 : 1, x, y);
    }
    paint(gloss, Math.round(1.3 * Math.sin(turn)));
    return canvas;
  };
})();
return bowlingball_16bit;
},
function(){
const golfclub_16bit = (() => {
  // ゴルフクラブ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    C: "#daefff", W: "#fffef9"
  };

  const club0 = { x: 4, y: -2, rows: [
    "..........................KKKK......",
    ".........................KKKKKKKK...",
    "........................KKKDKKKKKK..",
    "........................KKKSSDKKKKK.",
    ".......................KKKDSSSDDKKK.",
    ".......................KKKBBSSSSDKKK",
    "......................KKKDBBDSSSSKKK",
    "......................KKKBBBDDDSSKKK",
    ".....................KKKDBBDDDDKKKK.",
    ".....................KKBBBBDDDDKKKK.",
    "....................KKKDBBBBDDKKKK..",
    "....................KKKBBBDDBBKKKK..",
    "...................KKKBBBDDDDKKKK...",
    "...................KKKBBDDDDDKKK....",
    "..................KKKBBBBBDDKKKK....",
    "..................KKKBBDDDBBKKK.....",
    ".................KKKBBBDDDDKKKK.....",
    ".................KKKBBBBDDKKKK......",
    "................KKKBBBDDBBKKKK......",
    "................KKKBBDDDDKKKK.......",
    "................KKKCDDDDDKKK........",
    "................KKCKCCDDKKKK........",
    "...............KKKCKKKCKKKK.........",
    "...............KKCWWSKKKKKK.........",
    "..............KKKCWWSCBKKK..........",
    "..............KKCWWSCCBKK...........",
    ".............KKKWWWSCBKKK...........",
    ".............KKCWWSCBBKK............",
    "............KKKWWWSCBKKK............",
    "............KKCWWSCBBKK.............",
    "...........KKKWWWSCBKKK.............",
    "..........KKKCWWSCBBKK..............",
    "..........KKCWWWSCBKKK..............",
    ".........KKKCWWSCBBKK...............",
    ".........KKCWWWSCBKKK...............",
    "........KKKCWWSCBBKK................",
    "....KKKKKKCWWWSCBKKK................",
    "...KKKKKKKCWWSCBBKK.................",
    "...KKDDDKCWWWSCBKKKKKKKK............",
    "...KKDDDDDDWSCBBKKKKKKKKKKK.........",
    "...KKDSDDDDDDCBKKKKKDDDKKKKK........",
    "..KKKSCCCSDDDBBKKDDDWWWDDDKK........",
    "..KKDCWCCSSSCBKDDWWWWWWCSDKKK.......",
    ".KKKCCWCSSSDDWWWWWWWWCBBCDDKK.......",
    ".KKCCWCCSSWWWWWWWWCBBBCCCSDKK.......",
    ".KKCCWCSWWWWWWCBBBBCCCBBSSDKKK......",
    ".KKCWCCCWWWCBBBCCCCBBBSSSSDDKK......",
    "KKKCCCCCCCBBCCCCBBBSSSSSSSSDKK......",
    "KKDCCCCCCCCCSBBBSSSSCCCSSSSKKK......",
    "KKDSSSSSSSSBBSSCCCCCSSSSSSDKK.......",
    "KKDDSSSSSSSSCCCSSSSSSSSSDDKKK.......",
    "KKKDDDSSSSSSSSSDDDDDDDDDDKKK........",
    ".KKKKDDDDDDDDDDDDDDDKKKKKKK.........",
    "..KKKKKDDDDDKKKKKKKKKKKKKK..........",
    "....KKKKKKKKKKKKKKKKK...............",
    "......KKKKKKK......................."
  ] };

  const club1 = { x: 2, y: -2, rows: [
    "............................KKKK......",
    "...........................KKKKKKKK...",
    "..........................KKKDKKKKKK..",
    "..........................KKDSSDKKKKK.",
    ".........................KKKDSSSDDKKK.",
    ".........................KKDBBSSSSDKKK",
    "........................KKKDBBDSSSSKKK",
    ".......................KKKDBBBDDDSSKKK",
    ".......................KKBDBBDDDDKKKK.",
    "......................KKKDBBBDDDDKKKK.",
    "......................KKKDBBBBDDKKKK..",
    ".....................KKKDBBBDDBKKKK...",
    ".....................KKKBBBDDDDKKKK...",
    "....................KKKDBBDDDDKKKK....",
    "...................KKKKBBBBBDKKKK.....",
    "...................KKKDBBDDDBBKKK.....",
    "..................KKKKBBBDDDKKKK......",
    "..................KKKDBBBBDDKKKK......",
    ".................KKKKBBBDDBBKKK.......",
    ".................KKKDBBDDDKKKK........",
    ".................KKKCDDDDDKKKK........",
    ".................KKKKCCDDKKKK.........",
    ".................KKWKKKCKKKK..........",
    "................KKKWWSKKKKKK..........",
    "...............KKKWWSCCCBKK...........",
    "...............KKCWWSCCBKKK...........",
    "..............KKKWWSCCBKKK............",
    "..............KKWWWSCCBKK.............",
    ".............KKKWWSCCBKKK.............",
    "............KKKWWSCCCBKK..............",
    "............KKCWWSCCBKKK..............",
    "...........KKKWWSCCCBKK...............",
    "...........KKCWWSCCBKKK...............",
    "..........KKKWWSCCCBKK................",
    "..........KKWWSCCCBKKK................",
    ".....KKKKKKKWWSCCCBKK.................",
    "....KKKKKKKWWSCCCBKKK.................",
    "....KKDDDKCWWSCCBKKK..................",
    "....KKDDDDDWSCCCBKKKKKKKKKKK..........",
    "....KKDCDDDDDCCBKKKKKKKKKKKKK.........",
    "...KKKCCCSDDDCCBKKKKDDDDDDDKK.........",
    "...KKDCWCCSSSCBKKKDDDWWWDDDKK.........",
    "..KKKCCWCCSSDCBDDCWWWWWWCSDKK.........",
    "..KKCCWCCSSSCCWWWWWWWWCBBCDKKK........",
    ".KKKCCWCCCCWWWWWWWWCBBBCCCDDKK........",
    ".KKDCWCCCWWWWWWCBBBBCCCBBSSDKK........",
    ".KKDCCCCCWWWCBBBCCCCBBBSSSSDKK........",
    "KKKSCCCCCCCBBCCCBBBBSSSSSSSDKK........",
    "KKDSSSSCCCCCSBBBSSCCCCCSSSDKKK........",
    "KKDDSSSSSSSBCCCCCCSSSSSSSDDKK.........",
    "KKKDDDSSSSSSSSSSSSSSSSSSDDKKK.........",
    ".KKKKDDDDDDDDDDDDDDDDDDDDKKK..........",
    "..KKKKKDDDDDDDDDKKKKKKKKKKK...........",
    "....KKKKKKKKKKKKKKKKKKKKKK............",
    "......KKKKKKKKKKK....................."
  ] };

  const club2 = { x: 1, y: -2, rows: [
    ".............................KKKK......",
    "............................KKKKKKKK...",
    "...........................KKKDKKKKKK..",
    "...........................KKDSSDKKKKK.",
    "..........................KKKDSSSDDKKK.",
    ".........................KKKDBBSSSSDKKK",
    ".........................KKKDBBDSSSSKKK",
    "........................KKKDBBBDDDSSKKK",
    ".......................KKKBBBBDDDDKKKK.",
    ".......................KKKDBBDDDDKKKKK.",
    "......................KKKDBBBBBDDKKKK..",
    ".....................KKKDBBBDDDBKKKK...",
    "....................KKKKBBBDDDDKKKKK...",
    "....................KKKDBBBDDDDKKKK....",
    "...................KKKKBBBDBBDKKKK.....",
    "..................KKKKBBBDDDDBKKKK.....",
    "..................KKKDBBBDDDDKKKK......",
    ".................KKKKBBBDBBDKKKK.......",
    ".................KKKDBBDDDDBKKK........",
    ".................KKKKCDDDDDKKKK........",
    ".................KKKKKCCDDKKKK.........",
    ".................KKCWKKKCKKKK..........",
    "................KKKCWWSKKKKKK..........",
    "................KKCWWSCCBKKK...........",
    "...............KKKWWWSCBBKK............",
    "..............KKKCWWSCCBKKK............",
    "..............KKCWWWSCBKKK.............",
    ".............KKKWWWSCBBKK..............",
    "............KKKCWWSCCBKKK..............",
    "............KKCWWWSCBBKK...............",
    "...........KKKCWWSCCBKKK...............",
    "..........KKKCWWSCCBKKK................",
    "..........KKCWWWSCBBKK.................",
    ".........KKKCWWSCCBKKK.................",
    ".....KKKKKKCWWWSCBBKK..................",
    "....KKKKKKCWWWSCCBKKK..................",
    "....KKDDKKCWWSCCBKKK...................",
    "....KKDDDDWWWSCBBKKKKKKK...............",
    "...KKKSDDDDDSCCBKKKKKKKKKKK............",
    "..KKKDCCCDDDDCBBKKKKDDDKKKKK...........",
    "..KKDCWCCSSDDBBKKDDDWWWDDDKK...........",
    ".KKKCCWCCSSSCBKDCWWWWWWCSDKKK..........",
    ".KKCCWCCSSSDCWWWWWWWWCBBCDDKK..........",
    ".KKCCWCCCCWWWWWWWWCBBBCCCSDKK..........",
    ".KKCWCCCWWWWWWCBBBBCCCBBSSDKK..........",
    "KKKCCCCCWWWCBBBCCCCBBBSSSSDKKK.........",
    "KKSCCCCCCCBBCCCCBBBSSSSSSSSDKK.........",
    "KKSSSSCCCCCSSBBBSSSSCCCSSSSDKK.........",
    "KKDSSSSSSSSBBSSCCCCCSSSSSSDKKK.........",
    "KKKDDSSSSSSSCCCSSSSSSSSSDDKKK..........",
    ".KKKKDDDDDDDDDDDDDDDDDDDDKKK...........",
    "..KKKKKDDDDDDDDDKKKKKKKKKKK............",
    "....KKKKKKKKKKKKKKKKKKKKKK.............",
    "......KKKKKKKKKKK......................"
  ] };

  const club3 = { x: -1, y: -2, rows: [
    "...............................KKKK......",
    "..............................KKKKKKKK...",
    ".............................KKKDKKKKKK..",
    ".............................KKDSSDKKKKK.",
    "............................KKKDSSSDDKKK.",
    "...........................KKKDBBSSSSDKKK",
    "...........................KKKDBBDSSSSKKK",
    "..........................KKKDBBBDDDSSKKK",
    ".........................KKKBBBBDDDDKKKK.",
    ".........................KKKDBBDDDDKKKKK.",
    "........................KKKDBBBBBDKKKKK..",
    ".......................KKKDBBBDDDBKKKK...",
    "......................KKKKBBBDDDDKKKK....",
    "......................KKKDBBBDDDKKKKK....",
    ".....................KKKKBBBDBBKKKKK.....",
    "....................KKKKBBBDDDDBKKK......",
    "....................KKKDBBBDDDKKKK.......",
    "...................KKKKBBBDBBKKKKK.......",
    "...................KKKDBBDDDKBKKK........",
    "...................KKKCDDDDDKKKK.........",
    "...................KKCKCCDDKKKK..........",
    "..................KKKCKKKCKKKKK..........",
    ".................KKKCWWSKKKKKK...........",
    ".................KKCWWSCCBKKK............",
    "................KKKCWWSCCBKK.............",
    "...............KKKCWWSCCBKKK.............",
    "...............KKCWWSCCBBKK..............",
    "..............KKKWWWSCCBKKK..............",
    ".............KKKCWWSCCBKKK...............",
    ".............KKCWWSCCBBKK................",
    "............KKKWWWSCCBKKK................",
    "...........KKKCWWSCCBKKK.................",
    "..........KKKCWWSCCBBKK..................",
    "......KKKKKKCWWWSCCBKKK..................",
    ".....KKKKKKKCWWSCCBKKK...................",
    ".....KKDDKKCWWSCCBBKK....................",
    ".....KKDDDDWWWSCCBKKK....................",
    "....KKKSDDDDDSCCBKKKKKKKK................",
    "...KKKDCCCDDDDCBBKKKKKKKKKKK.............",
    "...KKDCWCCSSDDCBKKKKKDDDKKKKK............",
    "..KKKCCWCCSSSCBBKDDDWWWWDDDKK............",
    "..KKCCWCCSSSDDDCWWWWWWWWCSDKK............",
    ".KKKCCWCCSCCWWWWWWWWWCBBBCDKK............",
    ".KKDCWCCCWWWWWWWWCBBBBCCCCDKKK...........",
    ".KKDCCCCCWWWWCBBBBCCCCBBBSSDKK...........",
    "KKKSCCCCCCCBBBCCCCBBBBSSSSSDKK...........",
    "KKDSSSSCCCCCCSBBBBSSSSSSSSSDKK...........",
    "KKDDSSSSSSSBBBSSSSCCCCCSSSSDKK...........",
    "KKKDDDSSSSSSCCCCCCSSSSSSSSDKKK...........",
    ".KKKKDDDDDDDDDDSSSSSSSSSDDKKK............",
    "..KKKKKDDDDDDDDDDDDDDDDDDKKK.............",
    "....KKKKKKKKKKKKKKKKKKKKKKK..............",
    "......KKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const club4 = { x: -2, y: -2, rows: [
    "................................KKKK......",
    "...............................KKKKKKKK...",
    "..............................KKKDKKKKKK..",
    "..............................KKDSSDKKKKK.",
    ".............................KKKDSSSDDKKK.",
    "............................KKKDBBSSSSDKKK",
    "............................KKKDBBDSSSSKKK",
    "...........................KKKDBBBDDDSSKKK",
    "..........................KKKBBBBDDDDKKKK.",
    "..........................KKKDBBDDDDKKKK..",
    ".........................KKKDBBBBBDKKKKK..",
    "........................KKKDBBBDDDBKKKK...",
    ".......................KKKKBBBDDDKKKKK....",
    ".......................KKKDBBBDDDKKKK.....",
    "......................KKKKBBBDBBKKKK......",
    ".....................KKKKBBBDDDKBKKK......",
    ".....................KKKDBBBDDKKKKK.......",
    "....................KKKKBBBDBBKKKK........",
    "....................KKKDBBDDDKBKK.........",
    "....................KKCKDDDDKKKKK.........",
    "...................KKKKCCKDKKKKK..........",
    "..................KKKCKKKCKKKKK...........",
    ".................KKKCWWSKKKKKK............",
    ".................KKCWWWSCBBKK.............",
    "................KKKCWWSCCBKKK.............",
    "...............KKKCWWSCCBKKK..............",
    "..............KKKCWWSCCBBKK...............",
    "..............KKCWWWSCCBKKK...............",
    ".............KKKCWWSCCBKKK................",
    "............KKKCWWSCCBBKK.................",
    "............KKCWWSCCBBKKK.................",
    "...........KKKWWWSCCBKKK..................",
    "......KKKKKKKCWWSCCBBKK...................",
    ".....KKKKKKKCWWSCCBBKKK...................",
    ".....KKDDKKCWWSCCCBKKK....................",
    ".....KKDDDDWWWSCCBKKK.....................",
    "....KKKSDDDDDSCCBBKK......................",
    "...KKKDCCCDDDDCCBKKKKKKKK.................",
    "...KKDCWCCSSDDCBKKKKKKKKKKKK..............",
    "..KKKCCWCCSSSCBBKKKKDDDDKKKKK.............",
    "..KKCCWCCSSSDBDDDDDWWWWWDDDKK.............",
    ".KKKCCWCCSSCCWWWWWWWWWWWCSDKK.............",
    ".KKDCWCCCWWWWWWWWWWWCBBBBCDKK.............",
    ".KKDCCCCCWWWWWCBBBBBBCCCCCDKK.............",
    "KKKSCCCCCCCBBBBCCCCCCBBBBSSKK.............",
    "KKDSSSSCCCCCCCCBBBBBBSSSSSSKK.............",
    "KKDDSSSSSSSBBBBSSSSSSSSSSSSKK.............",
    "KKKDDSSSSSSCCCCCCCCCCCCSSSSKK.............",
    ".KKKDDDDDDSSSSSSSSSSSSSSSSKKK.............",
    "..KKKKDDDDDDDDDDDDSSSSSSDKKK..............",
    "...KKKKKKKKKKKKDDDDDDDDDKKK...............",
    ".....KKKKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKK................."
  ] };

  const club5 = { x: -4, y: -2, rows: [
    "..................................KKKK......",
    ".................................KKKKKKKK...",
    "................................KKKDKKKKKK..",
    "...............................KKKDSSDKKKKK.",
    "...............................KKKDSSSDDKKK.",
    "..............................KKKDBBSSSSDKKK",
    ".............................KKKDBBBDSSSSKKK",
    "............................KKKDDBBDDDDSSKKK",
    "...........................KKKKBBBBDDDKKKKK.",
    "...........................KKKDBBBDDDDKKKK..",
    "..........................KKKDBBBDBBDKKKK...",
    ".........................KKKBBBBDDDDBKKKK...",
    "........................KKKKBBBDDDDKKKKK....",
    ".......................KKKKDBBBBDDKKKKK.....",
    ".......................KKKBBBBDDBKKKKK......",
    "......................KKKDBBBDDDKBKKK.......",
    ".....................KKKKBBBBBDDKKKK........",
    ".....................KKKDBBDDDBKKKK.........",
    ".....................KKKCDDDDDKBKK..........",
    "....................KKKCKCCDDKKKKK..........",
    "....................KKCCKKKCKKKKK...........",
    "...................KKKCWWSKKKKKK............",
    "..................KKKCWWSCCBKKK.............",
    ".................KKKCCWWSCBKKK..............",
    "................KKKCCWWSCBBKK...............",
    "...............KKKCCWWSCBBKKK...............",
    "...............KKCCWWSCCBKKK................",
    "..............KKKCWWSCCBKKK.................",
    ".............KKKCWWWSCBBKK..................",
    "............KKKCCWWSCBBKKK..................",
    "...........KKKCCWWSCCBKKK...................",
    ".......KKKKKKCCWWSCCBKKK....................",
    "......KKKKKKKCWWSCCBBKK.....................",
    "......KKDDKKCWWWSCBBKKK.....................",
    ".....KKKDDDDCWWSCBBKKK......................",
    ".....KKDSDDDDDSCCBKKK.......................",
    "....KKKSCCCDDDDCBBKKKKKKKK..................",
    "...KKKCCWCCSSDDBBKKKKKKKKKKKK...............",
    "..KKKCCWCCSSSDBBKKKKKDDDDKKKKK..............",
    "..KKCCCWCCSSSCBDDDDDWWWWWDDDKK..............",
    ".KKKCCWCCSSSCWWWWWWWWWWWWSDDKK..............",
    ".KKDCWCCCWWWWWWWWWWWWBBBBCDDKK..............",
    ".KKDCCCCCWWWWWCBBBBBBCCCCCDDKK..............",
    "KKKSCCCCCCCBBBBCCCCCCBBBBSSDKK..............",
    "KKDSSSSCCCCCCCCBBBBBBSSSSSSDKK..............",
    "KKDDSSSSSSSBBBBSSSSSSSSSSSSDKK..............",
    "KKKDDDSSSSSSCCCCCCCCCCCSSSSDKK..............",
    ".KKKKDDDDDDSSSSSSSSSSSSSSSDKKK..............",
    "..KKKKKDDDDDDDDDDDDSSSSSDDKKK...............",
    "....KKKKKKKKKKKKDDDDDDDDDKKK................",
    "......KKKKKKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKK.................."
  ] };

  const club6 = { x: -5, y: -2, rows: [
    "...................................KKKK......",
    "..................................KKKKKKKK...",
    ".................................KKKDKKKKKK..",
    "................................KKKDSSDKKKKK.",
    "................................KKKDSSSDDKKK.",
    "...............................KKKDBBSSSSDKKK",
    "..............................KKKDBBBDSSSSKKK",
    ".............................KKKBDBBDDDDSSKKK",
    "............................KKKKDBBBDDDKKKKK.",
    "............................KKKDBBBDDDKKKKK..",
    "...........................KKKDBBBDBDKKKKK...",
    "..........................KKKBBBBDDDBKKKK....",
    ".........................KKKKBBBDDDDKKKK.....",
    "........................KKKKDBBBBDDKKKK......",
    "........................KKKBBBBDDBKKKK.......",
    ".......................KKKDBBBDDDKBKKK.......",
    "......................KKKKBBBDBBKKKKK........",
    "......................KKKDBBDDDKBKKK.........",
    ".....................KKKCKDDDDKKKKK..........",
    "....................KKKCKCCKDKKKKK...........",
    "....................KKCWKKKCKKKKK............",
    "...................KKKWWWCKKKKKK.............",
    "..................KKKCWWCSCBKKK..............",
    ".................KKKCWWWSCBBKK...............",
    "................KKKCWWWSCBBKKK...............",
    "...............KKKCWWWSCBBKKK................",
    "..............KKKCWWWSCCBKKK.................",
    "..............KKCWWWCSCBKKK..................",
    ".............KKKCWWCSCBKKK...................",
    "............KKKCWWWSCBBKK....................",
    ".......KKKKKKKCWWWSCBBKKK....................",
    "......KKKKKKKCWWWSCBBKKK.....................",
    "......KKDDKKCWWWSCCBKKK......................",
    ".....KKKDDDCCWWCSCBKKK.......................",
    ".....KKDSDDDDWWSCBBKK........................",
    "....KKKSCCDDDDSCBBKKK........................",
    "...KKKCWCCSSDDDBBKKKKKKKK....................",
    "..KKKCCWCCSSSDDBKKKKKKKKKKKK.................",
    "..KKCCWCCSSSSCBKKDDDDDDDKKKKK................",
    ".KKKCCWCCSSSDDDCWWWWWWWWDDDKK................",
    ".KKDCWCCCWWWWWWWWWWWWWWWCSDKK................",
    "KKKDCCCCCWWWWWWWWCBBBBBBBCDKK................",
    "KKDSCCCCCCCBBBBBBBCCCCCCCCDKKK...............",
    "KKDSSSSCCCCCCCCCCCBBBBBBBSSDKK...............",
    "KKKDSSSSSSSBBBBBBBSSSSSSSSSDKK...............",
    ".KKKDDSSSSSSCCCCCSSSSSSSSSSDKK...............",
    "..KKKDDDDSSSSSSSSCCCCCCSSSSDKK...............",
    "...KKKDDDDDDDDSSSSSSSSSSSSDKKK...............",
    "....KKKKKKKDDDDDDDDDSSSSDDKKK................",
    ".....KKKKKKKKKKKKKKDDDDDKKKK.................",
    "..........KKKKKKKKKKKKKKKKK..................",
    "..................KKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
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
    const t = frame % 56;
    const pose = Math.round(3 * Math.sin(t * Math.PI / 28)) + 3;
    paint([club0, club1, club2, club3, club4, club5, club6][pose]);
    if (t >= 7 && t <= 15) {
      const x = 6 + (t - 7) * 2;
      const a = (pose - 3) * .035;
      shine(x - Math.round(39 * a), 42 - Math.floor((t - 7) * .48) + Math.round((x - 33) * a), 1);
    }
    return canvas;
  };
})();
return golfclub_16bit;
},
function(){
const swimgoggles_16bit = (() => {
  // 水泳ゴーグル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", D: "#35314b", B: "#4a537e", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#153b84", b: "#0b61bb",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const band = { x: -2, y: -1, rows: [
    "...................KKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKbbbbbbbbbbbbbaaaKKKKKKK............",
    "..........KKKKKbbbcccccccccccccccaAacbbKKKKKK..........",
    "........KKKKKbbbcWWWWWWWWWWddddddaAadccbbbKKKK.........",
    ".......KKKKbbbcdnnnnnddddddddddddaAadddccbbbKKK........",
    "......KKKbbbcdnnnnnddddddddddddddaAadddddccbbKKKK......",
    ".....KKKbbcdnnnnnddddddddddddddddaAadddddddccbKKKK.....",
    ".....KKbbdddnnndcccccccccbbbbbbbbaaacddddddddcbbKKK....",
    "....KKKbddddddcccbbbbbbbbbbbbbbbbaaabccdddddddcbbKKK...",
    "...KKKbdddddcccbbbbbbbbbbbbbbbbbbbbbbbbbcddddddcbbKK...",
    "..KKKbcdddccccbbbbbbKKKKKKKKKbbbbbbbbbbbbccdddddcbKKK..",
    "..KKbcdddcccbbbbbbKKKKKKKKKKKKKKKKKKKKbbbbcccdddccbKK..",
    ".KKKbcddccbbbbbbKKKKK.......KKKKKKKKKKKKbbbbcccddccKKK.",
    ".KKbbdccccbbbbKKKKK..................KKKKbbbbccccdcbKK.",
    ".KKbcccccbbbbKKKK......................KKKKbbbcccccbKKK",
    ".KKbcccccbbbbKK.........................KKKKbbbccccbbKK",
    ".KKbccccbbbbKKK...........................KKbbbbbccbbKK",
    "KKKbccccbbbKKK............................KKKbbbbbcbbKK",
    "KKbccccbbbKKK..............................KKbbbbbbbbKK",
    "KKbccbbbbbKK...............................KKKbbbbbbbKK",
    "KKbbbbbbbKKK................................KKbbbbbbbKK",
    "KKbbbbbbKKK.................................KKKbbbbbbKK",
    "KKKKKKKKKK...................................KKbbbbbbKK",
    ".KKKKKKKK....................................KKKbbbbKKK",
    "..............................................KKbbKKKK.",
    "..............................................KKKKKKK..",
    "...............................................KKKK...."
  ] };

  const seal = { x: -2, y: 12, rows: [
    "...........KKKKKKKKK.............KKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKK........KKKKKKKKKKKKKKK.........",
    ".......KKKKKAAAAAAAKKKKKK....KKKKKaaAABAAAAAKKKK.......",
    "....KKKKKKBAAAKKKKBBBaKKKKKKKKKKaaBAAAKKKKBBBKKKKKK....",
    ".KKKKKKKBAAAAKKKKKKKKBBaKKKKKKaaBAAAAKKKKKKKKBBKKKKKKK.",
    "KKKKKaaBAAAAKKKKKKKKKKBBaaaaaaaBAAAAKKKKKKKKKKBBaaKKKKK",
    "KKaabbBBAAKKKKKKKKKKKKKBBnnnnnBBAAKKKKKKKKKKKKKBBbbaaKK",
    "KKabccBKKKKKKKKKKKKKKKKKBnnnnnBKKKKKKKKKKKKKKKKKBcbbaKK",
    "KKacccBKKKKKKKKKKKKKKKKKBbbbbbBKKKKKKKKKKKKKKKKKBccbaKK",
    "KKaccBKKKKKKKKKKKKKKKKKKKBbbbBKKKKKKKKKKKKKKKKKKKBcbaKK",
    "KKaccBKKKKKKKKKKKKKKKKKKKBaaaBKKKKKKKKKKKKKKKKKKKBcbaKK",
    "KKabcBKKKKKKKKKKKKKKKKKKKBaaaBKKKKKKKKKKKKKKKKKKKBbbaKK",
    "KKaabDBKKKKKKKKKKKKKKKKKBDKKKDBKKKKKKKKKKKKKKKKKBDbaaKK",
    "KKaaaaBKKKKKKKKKKKKKKKKKBKKKKKBKKKKKKKKKKKKKKKKKBaaaaKK",
    "KKKKaaBBKKKKKKKKKKKKKKKBBKK.KKBBKKKKKKKKKKKKKKKBBaKKKKK",
    ".KKKKKDBBKKKKKKKKKKKKKBBDKK.KKDBBKKKKKKKKKKKKKBBDKKKKK.",
    "...KKKKDBBKKKKKKKKKKKBBDKKK.KKKDBBKKKKKKKKKKKBBDKKK....",
    ".....KKKDDBBBKKKKKBBBDDaKK...KKaDDBBBKKKKKBBBDDKKK.....",
    "......KKKDDDDBBBBBDDDDaKKK...KKKaDDDDBBBBBDDDDKKK......",
    ".......KKKDDDDDDDDDDDKKKK.....KKKKDDDDDDDDDDDKKK.......",
    "........KKKKKDDDDDaKKKKK.......KKKKKaDDDDDKKKKK........",
    ".........KKKKKKKKKKKKK...........KKKKKKKKKKKKK.........",
    "............KKKKKKKK...............KKKKKKKK............"
  ] };

  const windows = { x: 5, y: 16, rows: [
    "......bbbbb...................bbbbb......",
    "...cdnnnnnccbb.............cdnnnnnccbb...",
    "..cdnnWWndcccbb...........cdnnWWndcccbb..",
    ".cdnWWWWdddcccbb.........cdnWWWWdddcccbb.",
    ".ccWWWWdddccccbb.........ccWWWWdddccccbb.",
    "ccnWWndddccccccba.......ccnWWndddccccccba",
    "annnccccccccccbba.......annnccccccccccbba",
    "accccccccccccddba.......accccccccccccddba",
    ".acccccccccdddda.........acccccccccdddda.",
    ".aacccccccddddaa.........aacccccccddddaa.",
    "..aaaabbbbddaaa...........aaaabbbbddaaa..",
    "....aaaaaaaaa...............aaaaaaaaa....",
    "......aaaaa...................aaaaa......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pull = pulse(t, 3, 16, 21, 39);
    stretch(band, 25, 20, 1 + .038 * pull, 1 + .19 * pull);
    paint(seal);
    paint(windows);
    if (t < 30) reflect(windows, 5 + t * 2);
    return canvas;
  };
})();
return swimgoggles_16bit;
}
]);
