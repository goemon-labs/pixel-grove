window.pixelBatch("1861-16bit",[
function(){
const marker_16bit = (() => {
  // マーカーペン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251a28", D: "#2e2735", B: "#505067", S: "#7d8a9d",
    A: "#afc3e2", C: "#dfefff", O: "#c88a09", T: "#ef9945",
    G: "#ffd710", Y: "#fbff3c", I: "#ffdc98", F: "#ffffa6",
    L: "#b2db00"
  };

  const nib = { x: 10, y: -22, rows: [
    "..............KKK.",
    "..........KKKKOOOK",
    ".......KKKOOOOGLLK",
    "......KOOOGGYYGLLK",
    ".....KOOGGYYFFGLLK",
    ".....KOGYFFFYYYLLK",
    "....KOOGYYYYYYYLLK",
    "....KOGYYYYYYYYLLK",
    "...KOOGYYYYYYYGLLK",
    "...KOGYYYYYYGGOOK.",
    "..KOOGYYYYGGGOOK..",
    "..KOGYYYGGGGOOK...",
    ".KOOGYGGGGGOOK....",
    ".KOGGGGGGGOOK.....",
    "KOOOOOGGGOOK......",
    ".KKOOOOOOOK.......",
    "...KKKKOOK........",
    ".......KK........."
  ] };

  const marker = { x: -29, y: -24, rows: [
    ".......................................KKKK..........",
    "......................................KKKKKKKK.......",
    "....................................KKKKDDKKKKK......",
    "...................................KKKKDDDDDDKKK.....",
    "..................................KKKDDDBBBDDDKKK....",
    ".................................KKKDDDBBBAADDDKKK...",
    "................................KKKDDDBBBAAABDDDKKK..",
    "...............................KKKDDDDBBAAABBBDDDKKK.",
    "..............................KKKDODBBDAAABBBBBDDDKKK",
    ".............................KKKDOYYDBADABBBBBBBDDDKK",
    "............................KKKDOYYYYDAADBBBBBBBBDDKK",
    "...........................KKKDOYYYFFYDBBDBBBBBBDDDKK",
    "..........................KKKDOYYYFFFYYDBBDBBBBDDDDKK",
    ".........................KKKDOYYYFFFYYYYDDBDBBBDDDDKK",
    "........................KKKDOYYYFFFYYYYYGDDBDBDDDDKKK",
    ".......................KKKDOYYYFFFYYYYYGGGDDBDDDDKKK.",
    "......................KKKDOYYYFFFYYYYYGGGGGDDDDDDKK..",
    ".....................KKKDOYYYFFFYYYYYGGGGGGGDDDDKKK..",
    "....................KKKDOYYYFFFYYYYYGGGGGGGOODDKKK...",
    "...................KKKDOYYYFFFYYYYYGGGGGGOOOODKKK....",
    "..................KKKDOYYYFFFYYYYYGGGGIGOOOODKKK.....",
    ".................KKKDOYYYFFFYYYYYGGGGIGOOOODKKK......",
    "...............KKKKDOYYYFFFYYYYYGGGGIGOOOODKKK.......",
    "..............KKKKDOYYYFFFYYYYYGGGGIGOOOODKKK........",
    ".............KKKDDDYYYFFFYYYYYGGGGIGOOOODKKK.........",
    "............KKKSDDDYYFFFYYYYYGGGGIGOOOODKKK..........",
    "...........KKKSDDDDYFFFYYYYYGGGGIGOOOODKKK...........",
    "..........KKKSDDDDYFFFYYYYYGGGGIGOOOODKKK............",
    ".........KKKSDDDDYFFFYYYYYGGGGIGOOOODKKK.............",
    "........KKKSDDDDYFFFYYYYYGGGGIGOOOODKKK..............",
    ".......KKKSDDDDYFFFYYYYYGGGGIGOOOODKKK...............",
    "......KKKSDDDDYFFFYYYYYGGGGIGOOODDKKK................",
    ".....KKKSDDDDDFFFYYYYYGGGGIGOOODKKKK.................",
    "....KKKSDDDDYYDFYYYYYGGGGIGOOODKKKK..................",
    "...KKKSDDDDDYYYDYYYYGGGGIGOOODKKK....................",
    "..KKKSDDDDBDDYYYDYYGGGGIGOOODKKK.....................",
    ".KKKSDDDDCBBDDYYYDDGGGIGOOODKKK......................",
    "KKKSDDDDCCSBBDDYYYDDGIGOOODKKK.......................",
    "KKDDDDDCCSSSSBDDYYDDDGOOODKKK........................",
    "KKDDDDCCSSSSSSBBDTDDDDOODKKK.........................",
    "KKDDDCCSSSSSSSSBBDTDDDDDKKK..........................",
    "KKDDBBSSSSSSSSBBBBDTDDDDKKK..........................",
    "KKDDDBBSSSSSSBBBBBBDTDDDDKK..........................",
    "KKKDDBBSSSSSBBBBBBBBDTDDKKK..........................",
    ".KKKDDBBSSSBBBBBBBBBBDTKKK...........................",
    "..KKKDDBBSBBBBBBBBBBDDKKK............................",
    "...KKKDDBBBBBBBBBBBDDKKK.............................",
    "....KKKDBBBBBBBBBBDKKKK..............................",
    ".....KKKDBBBBBBBDDKKKK...............................",
    "......KKKDBBBBBDDKKK.................................",
    ".......KKKDDDDDDKKK..................................",
    "........KKKKKKKKKK...................................",
    ".........KKKKKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 34, 1, 1);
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
    const swipe = pulse(t, 3, 22, 26, 43);
    const x = Math.round(5 * swipe);
    const y = Math.round(pulse(t, 1, 6, 22, 30) * 2);
    paint(nib, x - y, y);
    paint(marker, x, y);
    return canvas;
  };
})();
return marker_16bit;
},
function(){
const chalk_16bit = (() => {
  // チョーク　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29223b", B: "#585b7e", S: "#909bb8", A: "#bbc8de",
    C: "#e2eef5", W: "#fffdf5"
  };

  const chalkStick = { x: -27, y: -26, rows: [
    "........................................KKKKKK........",
    "....................................KKKKKKKKKKK.......",
    "...................................KKKKKKBAABKKK......",
    "..................................KKKBWWAAACCBKKKK....",
    ".................................KKKBWAAACCCWWBKKKK...",
    "................................KKKBWWWAAACCWWWWBKKK..",
    "..............................KKKKBWWWWWAAACCWWWWBKKK.",
    ".............................KKKKBWWWWWWWAAACCCWWCBKKK",
    "............................KKKBSWWWWWWWCCCAACCCCCCBKK",
    "...........................KKKBSWWWWWWWCCCCCAACCCCCCKK",
    "..........................KKKBSWWWWWWWCCCCCCAAACCCCCKK",
    ".........................KKKBSWWWWWWWWCCCCCAAAAACCCAKK",
    "........................KKKBSWWWWWWWAACCCCAAAAAAAACBKK",
    ".......................KKKBSWWWWWWWCCCCCCAAAAAAAAAABKK",
    "......................KKKBSWWWWAAWCCCCCCAAAAAASAAAABKK",
    ".....................KKKBSWWWWWWWCCCCCCAAAAWASSSSBBKKK",
    "...................KKKKBSWWWWWWWCCCCCCAAAAAASSSSBBKKK.",
    "..................KKKKSSWWWWWWWCCCCCCAAAAAASSSSBBKKK..",
    ".................KKKBSSWWWWWWWCCCCCCAAAAAASSSSBBKKK...",
    "................KKKBSWWWWWWWWCCCCCCAAAAAASSSSBBKKK....",
    "...............KKKBSWWWWWWWWCCCCCCAAWAAASSSSBBKKK.....",
    "..............KKKBSWWWWWWWWWCCCCCAAAAAASSSSBBKKK......",
    ".............KKKBSWWWWWWWWAACCCCAAAAAASSSSBBKKK.......",
    "............KKKBSWWWWWWWWCCCCCCAAAAAASSSSBBBKK........",
    "...........KKKBSWWWWWWWWCCCCCCAAAAAASSSSBBBKKK........",
    "..........KKKBSWWWWWWWWCCCCCCCAAAAASSSSBBBKKK.........",
    "........KKKKSSWWWWWWWWCCCCCCCAAAAASSSSBBBKKK..........",
    ".......KKKKSSWWWWWWWWWCCCCCCAAAAWSSSSBBBKKK...........",
    "......KKKBSSWWWWWWWWAACCCCCAAAAAASSSBBBKKK............",
    ".....KKKBSSWWWWWWWWCCCCCCCAAWAAASSSBBBKKK.............",
    "....KKKBSSWWWWWWAACCCCCCCAAAAAASSSBBBKKK..............",
    "...KKKBSSWWWWWWWWCCCCCCCAAAAAASSSSBBKKK...............",
    "..KKKBSSWWWWWWAACCCCCCCAAAAAASSSSBBKKK................",
    "..KKBBSWWWWWWWWCCCCCCCAAAAAASSSSBBKKK.................",
    ".KKKWWCCWWWWWWCCCCCCCAAAAAASSSSBBKKK..................",
    ".KKBWWWWCCCCWCCCCCCWAAAAAASSSSBBKKK...................",
    ".KKCWWWWAWCCCCCCCCAAAAAAASSSSBBKKK....................",
    "KKKCWWWWWAACCCCCCCAAAAAASSSSBBKKK.....................",
    "KKBCWWWWWWWACCCCCAAAAAASSSSBBKKK......................",
    "KKBCWWWWWWWWWCCCAAAAAASSSSBBKKK.......................",
    "KKCCWWWWWWWWWWCCSAAAASSSSBBBKK........................",
    "KKCCWWWWWWWWWWWCCSAASSSSBBBKKK........................",
    "KKKCCWWWWWWWWWWCCSASSSSBBBKKK.........................",
    ".KKCCCWWWWWWWWWCCASSSSBBBKKK..........................",
    ".KKKCCCCWWWWWWCCCCSSSBBBKKK...........................",
    "..KKKCCCCWWWWWCCCCSSBBBKKK............................",
    "...KKCCCCCCCCCCCCCSBBBKKK.............................",
    "...KKKCCCCCCCCCCCCBBBKKK..............................",
    "....KKKCCCCCCCCCCBBBKKK...............................",
    ".....KKKKCCCCCCBBBKKKK................................",
    "......KKKKBCCBBBKKKKK.................................",
    "........KKKKBBKKKKK...................................",
    ".........KKKKKKKK.....................................",
    "...........KKKK......................................."
  ] };

  const dust = { x: -1, y: -1, rows: [
    ".SS.",
    "SWWS",
    "SWWS",
    ".SS."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 37, 1, 1);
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
    const t = frame % 56;
    const write = pulse(t, 2, 19, 25, 46);
    const x = Math.round(5 * write);
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 14) * write);
    paint(chalkStick, x, y);
    for (let i = 0; i < 4; i++) {
      const age = t - 8 - i * 4;
      if (age < 0 || age > 16) continue;
      const px = 26 + Math.round(i * 1.2 + Math.sin(age * .4 + i) * 1.5);
      const py = -9 + Math.round(age * age * .12);
      if (age < 13 && i % 2 === 0) paint(dust, px, py);
      else disk(px, py, age < 11 ? 1 : 0, "C");
    }
    return canvas;
  };
})();
return chalk_16bit;
},
function(){
const correctiontape_16bit = (() => {
  // 修正テープ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", S: "#8393b4", A: "#b1c8e1", C: "#dfefff",
    W: "#fffcf5", Q: "#12365c", Z: "#0a799b", X: "#45d3e0",
    z: "#97ffde", n: "#99f3ff"
  };

  const caseBody = { x: -29, y: -18, rows: [
    ".................KKKKKKKK...................................",
    "............KKKKKKKKKKKKKKKKK...............................",
    "..........KKKKKKKKQQQQQQKKKKKKKK............................",
    ".........KKKKQZZZZZZZZZZQQQQKKKKKKKK........................",
    "........KKKQZZZXXXXXZZZZZZZZQQQKKKKKKK......................",
    "......KKKKQZZXnnnnnnnnnnnnZZZZZQQQQKKKKK....................",
    ".....KKKKQWWWWWnQQQQQnnnnnnnXZZZZZZQQKKKK...................",
    "....KKKQXXWWWWWQQQQQQQQQnnnnnnnXXZZZZQQKKKK.................",
    "....KKQXnnnQQQQQWWWCCCCCQQnnnnnnnXXZZZZQKKKK................",
    "...KKKZXWWQQQQWWWWWCCCCCCCCCCCnnnnnXXZZZQQKKKK..............",
    "...KKQXWWWQQWWWWWWWWWWWCCCCCCCCCCCCCnQQQZZQKKKK.............",
    "..KKKZXWWQQWWWWWWAAAWWWWWWQQQCCCCCCCCCCCQQQZQKKKK...........",
    "..KKQXWWWQCWWWAAAZZZAAAWWWCQQnnnnQCCCCCCCCCQZQKKKK..........",
    ".KKKXXWWQQWWWAAZZZZZZZAAWWWQQQXXQCCAAZZZACCCQZZQKKK.........",
    ".KKQXWWWQCWWAAZZZZZZZZZAAWWCQQXQCCAZZZZZZZCCCQXZQKK.........",
    "KKKXXWWQQWWWAZZZZZZZZZZZAWWWQQXQCAZZZZZZZZZCCQXZQKKK........",
    "KKQXXnQQCWWWAZZZZZZZZZZZAWWWCQQQCAZZZZZZZZZACQXXZQKK........",
    "KKQXXXQQCWWAZZZZZZZZZZZZZAWWCQQCAZZZZZZZZZZZACCXZQKKK.......",
    "KKQQXXQQCWWAZZZZZZZZZZZZZAWWCQQCAZZZZZZZZZZZACQCZQQKK.......",
    "KKKQXXQQCWWAZZZZZZZZZZZZZAWWCQQCAZZZZZZZZZZZACQACQQKKKKK....",
    ".KKQXXQQCCWWAZZZZZZZZZZZAWWCCQQQCAZZZZZZZZZACQWWACAAKKKKKK..",
    ".KKQXXXQQCWWAZZZZZZZZZZZAWWCQQXQCAZZZZZZZZZACQWWWWCWWAAKKKK.",
    ".KKQZXXQQCCWAAZZZZZZZZZAAWCCQQXQCCAZZZZZZZACCQWWWWWCWWWWAKK.",
    ".KKQZXXQQQCWWAAZZZZZZZAAWWCQQQXXQCCAAZZZAACCQWWWWWWWWWWWAKKK",
    ".KKQQXXXQQCCWWAAAZZZAAAWWCCQQXXXXQCCCAAACCCQWWWWWWWWWWWWWAKK",
    ".KKKQZXXQQQCCCWWWAAAWWWCCCQQQXXXXXQQQCCCQQQXAAAAWWWWWWWSSSKK",
    "..KKQZZXXQQQCCCCWWWWWCCCCQQQXXXXXXXXWWWWWWWWWWWWWWWWWWWSSSKK",
    "..KKQQZZZXQQQQCCCCCCCCCQWWWWWWWWWWWWWWWWWWWWWWWWWAAKKKKKKKKK",
    "..KKKQQZZZXQQQQQCWWWWWWWWWWWWWWWWWWWWZZZZQQQQQQKKKKKKKKKKKK.",
    "...KKKQQQZZZZQQQQWWWWWWWWXXXXZZZZZZZZZQQQQQQKKKKKKKK........",
    "....KKKQQQZZZZZZQQQQQXXXZZZZZZZZZZQQQQQQQKKKKKKK............",
    ".....KKKKQQQQZZZZZZZZZZZZZZZZQQQQQQQQQKKKKKKK...............",
    "......KKKKQQQQQQQQZZZZZQQQQQQQQQQQKKKKKKKK..................",
    "........KKKKKQQQQQQQQQQQQQQQQKKKKKKKKKK.....................",
    ".........KKKKKKKKKQQQQQKKKKKKKKKKKK.........................",
    "............KKKKKKKKKKKKKKKKKK..............................",
    ".................KKKKKKK...................................."
  ] };

  const shinePart = { x: -19, y: -9, rows: [
    "...W..................................",
    "..W..................CCC..............",
    ".W......................CCC...........",
    "W.....................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    ".................................CCCCC"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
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
    const slide = pulse(t, 4, 24, 27, 43);
    const x = Math.round(5 * slide);
    const y = Math.round(pulse(t, 2, 10, 27, 37) * 2);
    paint(caseBody, x, y);
    for (const [cx, radius, speed] of [[-11, 5, 2.8], [9, 4, -4.5]]) {
      const center = x + cx;
      for (let j = 0; j < 4; j++) {
        const a = slide * speed + Math.PI * j / 2;
        stroke(center, y, center + Math.round(radius * Math.cos(a)), y + Math.round(radius * Math.sin(a)), 2, "n");
      }
      disk(center, y, 2, "Q");
      disk(center, y - 1, 1, "z");
    }
    paint(shinePart, x, y);
    return canvas;
  };
})();
return correctiontape_16bit;
},
function(){
const stickynote_16bit = (() => {
  // 付箋　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 59;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#402033", H: "#955027", O: "#ce8020", T: "#f2a330",
    G: "#ffcd39", Y: "#fff363", I: "#ffe89a", F: "#fffee0"
  };

  const block = { x: -23, y: -22, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK",
    "KKOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHKK",
    "KKOTTTTTTTTTTTTTTTTTTTTGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHHKK",
    "KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOTTYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGHHKK",
    "KKOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGHHKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKK",
    "KKOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKK",
    "KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOHKK",
    "KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const paper = { x: -20, y: -19, rows: [
    "IFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYT",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 28, 1, 1);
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
    const t = frame % 68;
    paint(block);
    const lift = pulse(t, 4, 25, 37, 56);
    const reach = 4 + Math.round(15 * lift);
    paper.rows.forEach((row, j) => {
      const y = paper.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = paper.x + i;
        const d = 34 - x - y;
        if (d === reach - 3) dot(x, y, "O");
        if (d < reach) continue;
        dot(x, y, row[i]);
      }
    });
    for (let i = 0; i < reach; i++) {
      const y = 15 - i;
      span(19 - reach, y, i + 1, "T");
      if (i > 1) span(20 - reach, y, i - 1, i < reach / 2 ? "I" : "F");
    }
    return canvas;
  };
})();
return stickynote_16bit;
},
function(){
const newspaper_16bit = (() => {
  // 新聞　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251f30", D: "#363247", B: "#565466", S: "#848395",
    A: "#b2b1b7", C: "#d8d8dc", W: "#fffcec"
  };

  const pages = { x: -26, y: -20, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSKKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWCCSSDKK",
    "KKSCCWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSDKK",
    "KKSCCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWCCSSDKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSDKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSDKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABDKK",
    "KKDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDKK",
    "KKDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const cover = { x: -24, y: -22, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWBBBBBBBBBBBBBBBBBBBBWWDDDDDDDWWSSSSSSWWWBK",
    "KBWCCWBBBBBBBBBBBBBBBBBBBBWWBBBBBBBBBBBBBBBWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDWWSSSSSSSWWSSSSSSWWWBK",
    "KBWCCWDSAAAAAAAAAAAAAAAASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSAAAAAAAAAAAWAAAASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSAAAAAAAAAAWWWAAASDWWSSSSSSSWWSSSSSSWWWBK",
    "KBWCCWDSAAAABAAAAWWWWWAASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSAAABBBAAAAWWWAAASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSAAABBBBBAAAWBAAASDWWSSSSSSSWWSSSSSSWWWBK",
    "KBWCCWDSAABBBBBBBABBBBAASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSABBBBBBBBBBBBBBASDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDSBBBBBBBBBBBBBBBBSDWWSSSSSSSWWSSSSSSWWWBK",
    "KBWCCWDSBBBBBBBBBBBBBBBBBDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDBBBBBBBBBBBBBBBBBBDWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWDDDDDDDDDDDDDDDDDDDDWWSSSSSSSWWSSSSSSWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWBBBBBBBBBBBWWBBBBBBBBBBBWWBBBBBBBBBBBWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWSSSSSSSSSSSWWSSSSSSSSSSSWWSSSSSSSSSSSWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWCCWSSSSSSSSSWWWWSSSSSSSSSWWWWSSSSSSSSSWWWWWBK",
    "KBWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const lift = pulse(t, 7, 29, 40, 68);
    paint(pages);
    cover.rows.forEach((row, j) => {
      const y = cover.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = cover.x + i;
        const k = Math.max(0, (x + 3) / 26);
        const h = Math.round(lift * k * k * 8);
        if (y === 14 && h > 0) span(x, y - h + 2, 1, "S");
        dot(x, y - h, row[i]);
      }
    });
    return canvas;
  };
})();
return newspaper_16bit;
},
function(){
const sugarcube_16bit = (() => {
  // 角砂糖　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2d2438", B: "#6d7290", S: "#8e9ec3", A: "#b4c7e1",
    C: "#dfedfc", W: "#fffefa", Y: "#fff38b", F: "#fff2a4"
  };

  const sugar = { x: -24, y: -24, rows: [
    ".....................KKKKKKKK....................",
    "...................KKKKKKKKKKKK..................",
    ".................KKKKKBBBBBBKKKKK................",
    "...............KKKKKBBBWWWWWBBKKKKK..............",
    ".............KKKKKBBBWWWWWWWWWBBKKKKK............",
    "...........KKKKKBBBWCAAWWWWWWCWWBBKKKKK..........",
    ".........KKKKKBBSWWWWWWWWWWWWWWWWCBBKKKKK........",
    ".......KKKKKBBSWWWWWWWWWWWWWWWWWWWWWBBKKKKK......",
    ".....KKKKKBBSCCWWWWWCCWWWWWWCAAWWWWWWBBBKKKKK....",
    "...KKKKKBSSWWCWWCWWWWWWWCCCWCWWWWCWWWWWSBBKKKKK..",
    ".KKKKKBSSWWWWWWWCWWWWWWWWCWWWWWWWWWWWWWWWSBBKKKK.",
    "KKKKBSSCCWCWWWWCWWCCWWWCCWCWWWWWWWWWWWWWWWWSBBKKK",
    "KKBSSWWWWWWWWWWWWWCWWWWCWWWWWWWWWWWWWWWWWWWWWSBKK",
    "KKBAWWWWWWCCWWWCCWCWWWWCWWWWWWWCCWWWWWWWWWWCAABKK",
    "KKBCCAWCWCWWWWWCWWWWWWWWCCWWWWWWCWCWWWWWCCSSAABKK",
    "KKBCCCCCWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWAACCAABKK",
    "KKBCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAACCCAABKK",
    "KKBCCWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWWAAAACCCCAABKK",
    "KKBCCWWCCWWCCCCWCCWWWWWWCWWWWWWWCCAAAAACWCWCASBKK",
    "KKBACWWCCWCCCCCCCWWWWWWWWWWWWWWWCAAAAAAAAAAASBKKK",
    "KKBACWWCCCCCCCCCCCCCWWWWWWWWWWAAAAAAAAAAAAASBKKK.",
    "KKBACWWCCCCCCCCCCCCCCCWWWWWWAAAAAAAAAAAAAAASSBKK.",
    "KKBSCWWCCCCCCCCCCCCCCCCCWWWAAAAAAAAAAAAAAAAASBKKK",
    "KKBSCWWCCCCCCCCCCCCCCCCCCASAAAAAAAAAAAAAAAAASSBKK",
    "KKBSCWWCCCCAACAACCCWCCWCCASAAACCAAAAAAAAAAAACSBKK",
    "KKBSCWWCCCCAAACCCCCCCCCCCASAACCAAAAAASAAAAAAASBKK",
    "KKBSCCCCCCCCACCCCCCCCCCCCASACCCCAAAACCCAAAAASSBKK",
    "KKBSCCWCCCCCCCCCCCCCCCCCCASAAAAAAAAACAAAAAAAASBKK",
    "KKBSCWCCCCCCCCWWCCCACCCCCASCCAAAAAACAAACCAAAASBKK",
    "KKBSAWWCCCCCCCWCCCCCCCCCCASCAAAAAAAAAAAAAAAAASBKK",
    "KKBSACCCCCCCCCCCCCCCCCCCCASAAAAAAAAAAAAAAAAAASBKK",
    "KKBSASCCCCCCCCCCCCCCCCCCCASASAAAAAAAAAAAAAAAASBKK",
    "KKBSSSSSCCCCCCCAACWCCCCCCASASAAAAASAAAAACCAAASBKK",
    "KKBSSSSSSSCCCCCCCCCCCCCCCASASAAACCCCAAAACACASSBKK",
    "KKKSSSSSSSSCAACCCCCCWWWCCASASAAAAACASSAAAASSSSBKK",
    ".KKSSSSSSSSWCCCCCCCCWWWWCASASASAAAAASACCSSSSSBBKK",
    ".KKKSSSSSSCWCCWCCCCWWCWACASSSAAAAAAAAAASSSSBBBKKK",
    "..KKBBSSSSACCCCCCCCCCCCCCASASAAAAAAAASSSSBBBKKKK.",
    "..KKKBBBSSSSSACCCCCCCCCWWASASAACAAASSSSBBBKKKKK..",
    "...KKKKBBBSSSSSSWCCCCCCCCCSASAAAACCSSBBBKKKKK....",
    "....KKKKKBBBSSSSSSACWCCCCASASAAASSSSBBKKKKK......",
    "......KKKKKBBBSSSSSSSCCCCASASASSSSBBBKKKK........",
    "........KKKKBBBBSSSSSSSCCAAASSSSBBBKKKK..........",
    "..........KKKKBBBBSSSSSSSSACSSBBBKKKKK...........",
    "...........KKKKKBBBBSSSSSSSSBBBKKKKK.............",
    ".............KKKKKBBBBBBKKBBBKKKKK...............",
    "...............KKKKKBBKKKKKKKKKK.................",
    ".................KKKKKKKKKKKKK...................",
    "...................KKKK.........................."
  ] };

  const crumb = { x: -1, y: -1, rows: [
    ".KK.",
    "KWWK",
    "KWWK",
    "KAAK",
    ".KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const t = frame % 72;
    paint(sugar);
    for (const [x, y, lag] of [[-10, -13, 0], [9, -10, 8], [-3, -1, 15], [-14, 4, 23], [13, 5, 30], [6, 13, 39]]) {
      const pulseSize = Math.round(2 * pulse(t - lag, 0, 3, 4, 9));
      if (!pulseSize) continue;
      shine(x, y, pulseSize, y < -1 ? "Y" : "W");
      dot(x, y, "W");
      dot(x + 1, y + 1, "A");
      dot(x - 1, y - 1, "F");
    }
    for (let j = 0; j < 2; j++) {
      const h = t - 33 - j * 9;
      if (h >= 0 && h < 14) {
        const x = -18 - Math.round(h * .29) - j;
        const y = 12 + Math.round(h * h * .074);
        if (h < 10) paint(crumb, x, y);
        else disk(x, y, 1, "C");
      }
    }
    return canvas;
  };
})();
return sugarcube_16bit;
},
function(){
const jam_16bit = (() => {
  // ジャム　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#48233b", B: "#815877", S: "#c2809b",
    A: "#edabb0", C: "#ffe0d7", W: "#fffcf5", M: "#891338",
    E: "#ca0e38", R: "#f52740", P: "#ff7978", T: "#ef9945",
    I: "#ffdc98", F: "#fff1ca", u: "#ffcedc"
  };

  const jar = { x: -22, y: -26, rows: [
    "................KKKKKKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKK.....",
    "...KKKKKKCCCCCCCCBBBBBBBBBBBCCCCCCCCKKKKKK...",
    "..KKKKCCCCBBBBBBBBBBBBBBBBBBBBBBBBBCCCCKKKK..",
    ".KKKCCCBBBBBBBBBBMMMMMMMMMMMBBBBBBBBBBCCCKKK.",
    "KKKCCCBBBBMMMMMMMMMMMMMMMMMMMMMMMMMBBBBCCCKKK",
    "KKCCCBBWWWWWMMMMMMMMMMMMMMMMMMMMMMMMMMBBCCCKK",
    "KKKCCCMWWWWWMMMMMMMMMMMMMMMMMMMMMMMMMMMCCCKKK",
    "KKAACCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMCCCAAKK",
    "KKAAAACCCCMMMMMMMMMMMMMMMMMMMMMMMMMCCCCAAAAKK",
    "KKAAAAAAACCCCCCCCMMMMMMMMMMMCCCCCCCCAAAAAAAKK",
    "KKKAACWWWWWWWWCCCCCCCCCCCCCCCCCCCCCWWWWCAAKKK",
    ".KKKACWWWWWWWWCCCCCCCCCCCCCCCCCCCCCWWWWCAKKK.",
    "..KKKBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABKKK..",
    "...KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK...",
    "...KKBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSAABKK...",
    "...KKBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSABBKK...",
    "...KKKBBAAMMMMMMMMMMMMMMMMMMMMMMMMMAABBKKK...",
    "..KKKSCBBMMERRRRRRRRRRRRRRRRREEEMMMMBBCSKKK..",
    "..KKSCCWMMERRRRRRRRRRPPPPPRRRREEEMMMMCCCSKK..",
    ".KKKSCWMMPPPRRRRRRRRPPPPPRRRRRIIEEMMMMCCSKKK.",
    ".KKDSCWWEPPPRRRRRRRPPPPPPRRRRRIIEEEMMCCCSDKK.",
    ".KKDSCWWEPPPREEERRPPPPPPRRRRRRRREEEEMCCCSDKK.",
    ".KKDSCWWERRREEEEEEPPPPPPRRRRRRRMEEEEMCCCSDKK.",
    ".KKDSCWWEREEEEEEEEEPPPPRRRRRRMMMMEEEMCCCSDKK.",
    ".KKDSCWWEPEEEEIEEEEPPPRRRRRRMMMMEMMEMCCCSDKK.",
    ".KKDSCWWEPEEEEIEEEEPRRRRRRMMMMEEEMMMMMMCSDKK.",
    ".KKDSCWWEPEEEEEEEEEERRRRRMMMPPEEEMMMMMMCSDKK.",
    ".KKDSCWWEPEEEEEEEEEERRRRRMEEPPEEMMTEMMMCSDKK.",
    ".KKDSCWWEPETTEEEEEERRRRRRMEEEEEEMMTEMMMCSDKK.",
    ".KKDSCWWERREEEEEEEERRRTRMMMEEEEEMMEEMMACSDKK.",
    ".KKDSCMEERREEEEEEERRRRTRMMMEEEEMMMEEMMACSDKK.",
    ".KKDSCMCCERRRREEERRRRRRRMMMMEEMMMEEEMMACSDKK.",
    ".KKDSCMCCEERRRRRRRRRRRRRRMMMEMTTMEEEMMACSDKK.",
    ".KKDSCMCCERRRRRRRRRRRRRRRRMMMMMMEEEEMMACSDKK.",
    ".KKDSCMMEERRRREEETTEEEEEEEMMMMEEEEEMMMMCSDKK.",
    ".KKDSCMMMEERRRRRETTEEEEEEEEMEEEEEEMMMMMCSDKK.",
    ".KKDSCMMMMEEERRRRREEERRRRREEEEEEEMMMMMMCSDKK.",
    ".KKDSCCMMMMEEEERRREEERRRRREEEEEEMMMMMMCCSDKK.",
    ".KKDSSCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMCCSSDKK.",
    ".KKDSSSCCMMMMMMMMMMMMMMMMMMMMMMMMMMMCCSSSDKK.",
    ".KKKDSSSCCMMMMMMMMMMMMMMMMMMMMMMMMMCCSSSDKKK.",
    "..KKKDSSSCCFFFFFFFFFFCCCCCCCCCCCCCCCSSSDKKK..",
    "...KKKDSSSCFFFFFFFFFFCCCCCCCCCCCCCCSSSDKKK...",
    "....KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK....",
    ".....KKKDSSBBBBBBBBBBBBBBBBBBBBBBBBSDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const top = { x: -15, y: -26, rows: [
    ".............MM.................",
    "............MEMMMM..............",
    "...........MMREEMMMM............",
    "........MMMMRPPREEMMMM..........",
    "....MMMMMMRRPPPRRRREEMMMMMMM....",
    "...MMMEERRPPPPRRRRRRRRREEMMMM...",
    "..MMMRRRRPPPPRRRRRRRIIRRREEEMM..",
    ".MMRPPPRRPPRRRRRRRRRRRRRRRREEMM.",
    "MMEEEERRRRRRRRRRRRRRRRRREEEEEEMM",
    ".MMMMEEEEEEEEEEEEEEEEEEEEEMMMMM.",
    "...MMMMMMMMMMMMMMMMMMMMMMMMMM...",
    ".......MMMMMMMMMMMMMMMMMM......."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const a = t * Math.PI / 34;
    paint(jar);
    bend(top, (_, y) => Math.max(0, -17 - y) * .4 * Math.sin(a));
    span(-6 + Math.round(2 * Math.sin(a)), -21, 4, "W");
    const line = Math.round((t % 34) * .67) - 13;
    if (line < 9) {
      span(line, -6, 3, "P");
      span(line + 2, -5, 2, "u");
    }
    return canvas;
  };
})();
return jam_16bit;
},
function(){
const cookingoil_16bit = (() => {
  // 食用油　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", S: "#94818b", A: "#ccb299",
    C: "#e3e9db", W: "#fffcf5", O: "#ca640d", T: "#f08c0d",
    G: "#ffb708", Y: "#ffe642", I: "#fff198", F: "#fff1ca",
    V: "#144832", N: "#1a7c42", U: "#45b547", L: "#aced55"
  };

  const bottle = { x: -16, y: -30, rows: [
    "..........KKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKK......",
    ".........KKNNNNNNNNNNNNNNKK......",
    ".........KKNUUUUUUUUUUUNNKK......",
    ".........KKNUUUUUUUUUUUNNKK......",
    "........KKKNNNNNNNNNNNNKKKK......",
    ".......KKKVNNNNNNNNNNVVKKK.......",
    ".......KKVUULLUULUUNNNNVKK.......",
    ".......KKVUULLUULUUNNNNVKK.......",
    ".......KKVUULLUULUUNNNNVKK.......",
    ".......KKVUULLUULUUNNNNVKK.......",
    ".......KKVUUUUUUUUUNNNNVKK.......",
    ".......KKVVVVVVVVVVVVVVVKK.......",
    ".......KKKVVVVVVVVVVVVVKKK.......",
    "........KKSWWFFFFFFFAASKK........",
    "........KKSWWFFFFFFFAASKK........",
    "........KKSWWFFFFFFFAASKK........",
    ".......KKKSWWFFFFFFFAASKKK.......",
    "......KKKSSWWFFFFFFFAASSKKK......",
    ".....KKKSSCWWFFFFFFFCCCSSKKK.....",
    "....KKKSSCWWFFFFFFFFFCCCSSKKK....",
    "...KKKSSCWWWFFFFFFFFFFCCCSSKKK...",
    "..KKKSCCWWWFFFFFFFFFFFFCCCCSKKK..",
    ".KKKSCCWWWFFFFFFFFFFFFFFCCCCSKKK.",
    "KKKSCCWWWFFFFFFFFFFFFFFFFCCCCSKKK",
    "KKSCCWWWFFFFFFFFFFFFFFFFFFCCCCSKK",
    "KKSCCWWFFFFFFFFFFFFFFFFFFFCCCCSKK",
    "KKSCCCCCCCCFFFFFFFFFFFFFFFCCCCSKK",
    "KKSSSSSSSSSSSSSSSSSSSFFFFFSSSSSKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDSACIIIIIIIIIIIIIIIIIIIIICASDKK",
    "KKDDSCCWWWWWWWWIIIIIIIIIIICCSDDKK",
    "KKKDDSCCCCCCCCCCCCCCCCCCCCCSDDKKK",
    ".KKKDDSSSSSSSSSSSSSSSSSSSSSDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const liquid = { x: -11, y: -4, rows: [
    ".IIYYYYYYGGGGGGGGGTOGT.",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OIIYYYYYYGGGGGGGGGTOGTO",
    "OTTTTTTTTTTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTTTTTTTTTOO",
    ".OOOOOOOOOOOOOOOOOOOOO."
  ] };

  const glass = { x: -12, y: -3, rows: [
    "WW.....................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "....FF.................W",
    "....FF.................W",
    "WW..FF.................W",
    "WW..FF.................W",
    "WW.....................W",
    "WW.....................W",
    ".......................W",
    "...................I....",
    "...................I....",
    "...................I...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
    const t = frame % 72;
    const pour = pulse(t, 5, 24, 37, 58);
    const a = .205 * pour;
    const c = Math.cos(a), s = Math.sin(a);
    tilt(bottle, 0, 1, a);
    for (let y = 0; y < 24; y++) {
      for (let x = -16; x <= 16; x++) {
        const i = Math.round(c * x + s * (y - 1)) - liquid.x;
        const j = 1 + Math.round(-s * x + c * (y - 1)) - liquid.y;
        const color = liquid.rows[j]?.[i];
        if (color && color !== ".") dot(x, y, y === 0 ? "O" : y === 1 ? "Y" : color);
      }
    }
    for (const [x, start, r] of [[-1, 2, 1], [4, 10, 1], [-3, 24, 2], [3, 36, 1]]) {
      const age = t - start;
      if (age < 0 || age >= 25) continue;
      const y = 17 - Math.round(age * .65);
      disk(x, y, r, "T");
      dot(x, y - 1, "W");
    }
    tilt(glass, 0, 1, a);
    return canvas;
  };
})();
return cookingoil_16bit;
},
function(){
const flour_16bit = (() => {
  // 小麦粉　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", A: "#aba9c2", C: "#eee9e7", W: "#fffdf6",
    H: "#713622", J: "#99502d", O: "#c77c3c", T: "#e9ad61",
    I: "#ffdd97", F: "#fff3cd"
  };

  const bag = { x: -23, y: -23, rows: [
    ".................KKKKKKKKKKKKK.................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKK......",
    "....KKKKKKJJJJJJJJHHHHHHHHHHHJJJJJJJJKKKKKK....",
    "...KKKKJJJJHHHHHHHHHHHHHHHHHHHHHHHHHJJJJKKKK...",
    "..KKKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK..",
    ".KKKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK.",
    "KKKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK",
    "KKHHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHHKK",
    "KKHHHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHHHKK",
    "KKHHHHHJJJJHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHHKK",
    "KKHHHHHHHHJJJJJJJJHHHHHHHHHHHJJJJJJJJHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKHOTIIIIIIIIIITTTTTTTTTTTTTTTOHHHHJHHKKK..",
    "...KKKHOTIIIIIIIIITTTTTTTTTTTTTTTTOHHHHJHKKK...",
    "....KKHOTIIIIIIIITTTTTTTTTTTTTTTTTOHHHHJHKK....",
    "...KKKHOTIIIIIIIITTTTIFFFITTTTTTTTOHHHHJHKK....",
    "...KKHHOTIIIIIIITTTFFFFFFFFFTTTTTTOHHHHJHKK....",
    "...KKHHOOIIIIIITTIFFFFFOFFFFFITTTTOHHHHJHKK....",
    "...KKHHJOOOOOITTIFFFFFFOFFFFFFITTTOHHHJJHKK....",
    "...KKHHJIIIIIOOIFFJJFFOOOFFJJFFITOOHHHJHHKKK...",
    "...KKHHJIIIIITTFFFJJJJOOOJJJJFFFTOOHHHJHHHKK...",
    "...KKHHJIIIITTIFFFJJJJOOOJJJJFFFIOOHHHJHHHKK...",
    "...KKHHJIIIITTIFFFFJJJJOJJJJFFFFIOOHHHHHHHKK...",
    "...KKHHJIIIITTFFFFFFFJJOJJFFFFFFFOOHHHHHHHKKK..",
    "...KKHHJIIIITIFFFFJJFFFHFFFJJFFFFIOHHHHJHHHKK..",
    "..KKKHHJIIIITIFFFFJJJJFHFJJJJFFFFIOHHHHHHHHKK..",
    "..KKHHHJIIIIIIFFFFJJJJFHFJJJJFFFFIOHHHHHHHHKK..",
    "..KKHHJOIIIIIIFFFFFJJJJHJJJJFFFFFIOOHHHHJHHKKK.",
    ".KKKHHJOIIIIIIIFFFFFFJJHJJFFFFFFIIOOJHHHHHHHKK.",
    ".KKHHHJOIIIIITIFFFJJFFFHFFFJJFFFITOOOJHHHJHHKK.",
    ".KKHHJJOIIIIJJIFFFJJJJFHFJJJJFFFITOOOJJHHJHHKK.",
    "KKKHHJOIIIJJTTIIFFJJJJFHFJJJJFFIITTJOJJJHHHHKKK",
    "KKHHHJOIJJITTTTIIFFJJJJHJJJJFFIITTTOJOJJJHJHHKK",
    "KKHHHJJJIIITTTTIIIFFFJJHJJFFFIIITTTOJOJJJJJHHKK",
    "KKHHJJOIIITTTTTTIIIFFFFHFFFFIIITTTTOOJJJJJJHHKK",
    "KKHHJOTIITTTTTTTTIIIIIFFFIIIIITTTTTTOOJJJJJJHKK",
    "KKHHJOTITTTTTTTTTTTIIIIIIIIITTTTTTTTOOJJJJJJHKK",
    "KKHJJOOTTTTTTTTTTTTTTIIIIITTTTTTTTTTOOOJJJJJHKK",
    "KKHJJJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJJHKK",
    "KKHHJJJOOTTTTIIIITTTTTTTTTTTTTTTTTTTTOOOJJJJKKK",
    "KKHHJJJOOIIIITTTTTTTTTTTOOOOOOOOOOOOOOOJJJJHKK.",
    "KKHHHJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHKK.",
    "KKHHHJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHKK.",
    "KKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKK.",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const flour = { x: -18, y: -27, rows: [
    "....................KKK..............",
    "................KKKKCCAKK............",
    ".............KKKCCCWWWCCAKK..........",
    "............KACWWWWWWWWCCCAK.........",
    "...........KACWWWWWWWWWWWCCCK........",
    "..........KACWWWWWWWWWWWWWCCCK.......",
    "...KKKKKKKACCWWWWWWWWAAAWWWCCAKK.....",
    "..KACCCCCCCCWWWWWWWWWAAAWWWCCCAAKKK..",
    "..KACCCWWWWWWWWWWWWWWWCCCWWWCCAAAAAK.",
    ".KACCCWWWWWWWWWWWWWWCCCCCCCCCCCAAAAK.",
    ".KACCCFFFFFFWWWWWWCCCCCCCCCCCCCCAAAAK",
    "KACCCWFFFFFFWWWWCCCCCCCCCCCCCCCCCCCAK",
    "KACCWWWWWCCCCCCCCCCAAAAAAAAAAAAAAAAAK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const fold = { x: -22, y: -16, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KJIIFFFFFFFIIIIIIIIIIIIIIIIIIIIITTOOOOOOJJK.",
    "KJTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTOOOOOOTJJK",
    "KJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOTJJK",
    "KJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJK",
    ".KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK.",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const t = frame % 72;
    const sink = pulse(t, 6, 17, 26, 49);
    paint(bag);
    paint(flour, 0, Math.round(3 * sink));
    paint(fold);
    for (let i = 0; i < 7; i++) {
      const h = t - 11 - (i * 5) % 8;
      if (h < 0 || h > 15) continue;
      const x = (i % 2 ? 1 : -1) * (12 + i + Math.round(.38 * h));
      const y = -16 - Math.round((i % 3 + 4) * Math.sin(h * Math.PI / 13));
      disk(x, y, h < 10 ? 1 : 0, i % 2 ? "C" : "W");
    }
    return canvas;
  };
})();
return flour_16bit;
},
function(){
const macaroni_16bit = (() => {
  // マカロニ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#482221", H: "#92451c", J: "#bd5a16", O: "#de7e12",
    T: "#f6a420", G: "#ffca35", Y: "#ffdf5c", I: "#ffeb8f",
    F: "#fff7cd"
  };

  const pasta = { x: -24, y: -24, rows: [
    ".............................KKKKKKKKKKKKK.........",
    ".........................KKKKKKKKKKKKKKKKKKK.......",
    ".......................KKKKKKKHHHHHHOOOHHKKKKK.....",
    ".....................KKKKKHHHHOGGGGOOGGGHHHKKKK....",
    "...................KKKKKHHHGGGGGIIOOIIGGGTHHHKKK...",
    ".................KKKKKHHTGGIIIIIYOOIIIGGGGTOHHKKK..",
    "................KKKKHHTGGIIIYYYYOOOIIGGGGGOTOHHKK..",
    "..............KKKKHHTGIIIYYYTTTTOOGGGGGGGGGTTHHKKK.",
    ".............KKKKHOGIIIYYTTTYYYYOOGGGGGGGGGGTOHHKK.",
    "............KKKHHTGIIYYTTYYYYYYYOOGGGGGGGGGGTOHHKKK",
    "...........KKKHHGGIIYTTTYYYYYYYOOGGGGGGGGGGGTTOHHKK",
    "..........KKKHOGIIYYTTYYYYYYYYYOOGGGGGGGGGGGTTOHHKK",
    ".........KKKHOGIIYTTFFYYYYIYYYYOOGGGGGGGGGGGTTOHHKK",
    "........KKKHOGIIYTFFFYYYIIIYYTTOOGGGGGGGGGGGTOOHHKK",
    ".......KKKHOGIIYTFFYYYIIIYTTTGGOOGGGGGGGGGGGTOOHHKK",
    ".......KKHHGIIYTFFYYYIIYTTTGGGGGOOGGGGGGGGGTTOHHKKK",
    "......KKKHGIIYTFFYYYIIYTTGGGGGGGOOGGGGGGGGGTOOHHKK.",
    ".....KKKHTGIYTFFYYIIYYTTGGGGGTTTOOGGGGGGGGGOOHHKKK.",
    ".....KKHOGIYTFFYYIIYTTGGGGGTTTTTOOOGGGGGGGOOOHHKK..",
    "....KKKHGIIYTFYYYIYTTGGGGTTTTTTTTOOGGGGGGGOOHHKKK..",
    "....KKHTIIYTFFYYIYTTGGGGTTTTTTTTTTOOGGGGGOHHHKKK...",
    "...KKKHGIYTFFYYIIYTGGGGTTTTTTTTOOOOOOGGGHHHKKKK....",
    "...KKHTIIYTFYYIIYTGGGGTTTTTTTOOOOOOHOOOHHKKKKK.....",
    "..KKKHGIYTFFYYIYTTGGGTTTTTTOOOOHHHHKKKKKKKKK.......",
    "..KKHTGIYTFYYIITTGGGTTTTTTOOOOHKKKKKKKKKKK.........",
    ".KKKHGIYTTFYYIYTGGGTTTTTTOOOHKKKKKKK...............",
    ".KKHHGIYTYYYIITTGGGTTTTTOOOHKKKK...................",
    ".KKHGIIYTYYYIYTGGGTTTTTOOOHKKK.....................",
    ".KKHGIYTYYYIIYTGGGTTTTTOOHKKK......................",
    "KKKHGIYTYYYIYTGGGTTTTTOOOKKK.......................",
    "KKHOGIYTYYYIYTGGGTTTTTOOHKK........................",
    "KKHGGYTTYYYIYTGGGTTTTOOHKKK........................",
    "KKHGGYTYYYHHHHHGGTTTTOOHKK.........................",
    "KKHGGYHHHHTTTTTHHHHTTOOHKK.........................",
    "KKHGHHTTTTTTTTTTTTTHHOOHKK.........................",
    "KKHHTTTTTGGGGGGGTTTTTHHKKK.........................",
    "KKHHTGGGGGHHHHHGGGGGTHHKK..........................",
    "KKHTGGGHHHHHHHHHHHGGGTHKK..........................",
    "KKHGGGHHJJJJJJJJJHHGGGHKK..........................",
    "KKHHGGGHHHHHHHHHHHGGGHHKK..........................",
    "KKHHHGYYYYHHHHHGGGGGHHHKK..........................",
    "KKKHTGHHHGGGGGGGHHHOOHKKK..........................",
    ".KKHHTGGGGHHHHHTTTOOHHKK...........................",
    ".KKKHOTTGGGTTTTTTOOOHKKK...........................",
    "..KKHHOTTTTTTTTTOOOHHKK............................",
    "..KKKHHHOOTTTOOOOHHHKKK............................",
    "...KKKHHHHOOOOOHHHHKKK.............................",
    "....KKKKHHHHHHHHHKKKK..............................",
    ".....KKKKKHHHHHKKKKK...............................",
    ".......KKKKKKKKKKK.................................",
    ".........KKKKKKK..................................."
  ] };

  const inside = { x: 10, y: -19, rows: [
    "...FHH...",
    "..FHHHH..",
    ".FHHJHHH.",
    ".HHJJJHH.",
    ".HJJJJJH.",
    "HHJJJOJHH",
    "HJJJOOOJH",
    "HJJJOOOJH",
    "HJJOOOOOH",
    "HJJOOOOOH",
    ".JJOOOOO.",
    ".HJJOOOH.",
    ".HJJOOOH.",
    "..HJJOH..",
    "...HJH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 64;
    const roll = Math.sin(t * Math.PI / 32);
    tilt(pasta, 0, 0, roll * .124);
    tilt(inside, 0, 0, roll * .124, Math.round(.82 * roll));
    return canvas;
  };
})();
return macaroni_16bit;
}
]);
