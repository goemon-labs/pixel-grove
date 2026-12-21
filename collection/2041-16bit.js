window.pixelBatch("2041-16bit",[
function(){
const shredder_16bit = (() => {
  // シュレッダー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191827", D: "#222034", B: "#383958", S: "#656783",
    A: "#acbaca", C: "#dae6f5", W: "#fffcf5", N: "#1a7c42",
    L: "#aced55", Q: "#1d2940", Z: "#304667"
  };

  const paper = { x: 9, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKWWWWWWWWWWWWWWWCCCCCCCCWWWWWKKK",
    "KKWWWWWWWWWWWWWWCCCCCCCCWWWWWWAKK",
    "KKWWWWWWWWWWWWWCCCCCCCCWWWWWWWAKK",
    "KKWWWWWWWWWWWWCCCCCCCCWWWWWWWWAKK",
    "KKWWWWWWWWWWWCCCCCCCCWWWWWWWWWAKK",
    "KKWWWWWWWWWWCCCCCCCCWWWWWWWWWWAKK",
    "KKWWWWWWWWWCCCCCCCCWWWWWWWWWWWAKK",
    "KKWWWWWWWWCCCCCCCCWWWWWWWWWWWWAKK",
    "KKWWWWWWWCCCCCCCCWWWWWWWWWWWWWAKK",
    "KKWWWWWWCCCCCCCCWWWWWWWWWWWWWWAKK",
    "KKWWWWWCCCCCCCCWWWWWWWWWWWWWWWAKK",
    "KKWWWWCCCCCCCCCWWWWWWWWWWWWWWWAKK",
    "KKWWWCCCCCCCCCWWWWWWWWWWWWWWWWAKK",
    "KKWWCCCCCCCCCWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCCCCCCWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCCCCCWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCCCCWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCCCWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCCWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCCWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCCWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCCWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWCWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK",
    "KKWWWWCCCCCCCCCCCCCCCCCCCCWWWWAKK",
    "KKWWWWCCCCCCCCCCCCCCCCCCCCWWWWAKK",
    "KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const machine = { x: -2, y: 14, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASKKK..",
    ".KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKKK.",
    "KKKSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASKKK",
    "KKSAAAAAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAAASKK",
    "KKSAAAAAADDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDAAAAAASKK",
    "KKSAAAAAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAAAAASKK",
    "KKSAAAAAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAAAAASKK",
    "KKSSAAAAAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAAAAASSKK",
    "KKSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSKK",
    "KKSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQQQNNNNQASSSSKK",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQQQQNNNNQSSSSKKK",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "..KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK..",
    "..KKDBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBBBDDDDDDDDDDDDDDDDDBBBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBBDQZZZZZZZZZZZQQQQQDBBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBDQZZZZZAZZZZZQQQQQQQDBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZZAZZZZZQQQQQQQZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZAZZZZZQQQQQQQZZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZAZZZZQQQQQQQZZZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZAZZZZQQQQQQQZZZZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZAZZZZQQQQQQQQZZZZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZAZZZZZQQQQQQQZZZZZQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZZZQQQQQQQZZZZZQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZZQQQQQQQZZZZZQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZZQQQQQQQZZZZZZQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZZQQQQQQQZZZZZZQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZZQQQQQQQZZZZZZQQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQZQQQQQQQZZZZZZQQQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQQQQQQQQQZZZZZQQQQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQQQQQQQQZZZZZZQQQQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDQQQQQQQZZZZZZQQQQQQQQDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBDDQQQQQZZZZZZQQQQQQQQDDBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBDDQQQQQQQQQQQQQQQQQDDBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDBBBBBBBDDDDDDDKK..",
    "..KKDBSSSBBBBBBBBBBDDDDDDDDDDDDDDDDDBBBBBBBBDDDDDDDKK..",
    "..KKDDSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK..",
    "..KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK..",
    "..KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKK..",
    "...KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const front = { x: 7, y: 21, rows: [
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const t = frame % 72;
    paint(machine);
    const cut = pulse(t, 4, 40, 48, 49);
    const drop = Math.round(25 * cut);
    if (t < 41 || t >= 50) {
      const off = t < 41 ? drop : -Math.round((72 - t) * 1.55);
      paper.rows.forEach((row, j) => {
        if (paper.y + off + j > 20 || paper.y + off + j < -2) return;
        if (t >= 50 && paper.y + off + j <= -1) {
          span(10, paper.y + off + j, 31, "K");
          return;
        }
        for (let x = 0; x < row.length; x++) dot(paper.x + x, paper.y + off + j, row[x]);
      });
    }
    paint(front);
    if (t >= 5 && t < 48) span(41, 25, 4, "L");
    if (t > 10 && t < 57) {
      for (let i = 0; i < 6; i++) {
        const n = (t - 11 + 3 * i) % 17;
        const x = 17 + i * 3;
        const y = 33 + n;
        for (let j = 0; j < 6; j++) {
          if (y - j >= 33) span(x + Math.round(Math.sin((n - j) / 3)), y - j, 2, i % 2 ? "W" : "A");
        }
      }
    }
    return canvas;
  };
})();
return shredder_16bit;
},
function(){
const cashregister_16bit = (() => {
  // レジスター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d192b", D: "#403047", B: "#565576", S: "#7a85a2",
    A: "#abbcce", C: "#dce5ec", W: "#fffefa", R: "#f53a49",
    P: "#ff837f", G: "#ffbd32", V: "#10423a", N: "#227747",
    U: "#43b877", L: "#99f575"
  };

  const drawer = { x: 4, y: 32, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    ".KBCBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDAABK.",
    "KDSSSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDSBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDSKKKKKKDDDBDK",
    "KDSDBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDDDBDK",
    "KDSSBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDBBBBBBBDDSBDK",
    "KDACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAADK",
    "KDACCCCCCCCCCCCCCDSSSSSSSSSSSSSDCCCCCCCCCCCCCAADK",
    "KDAAAAAAAAAAAAAAADSSSSSSSSSSSSSDAAAAAAAAAAAAAAADK",
    "KDAAAAAAAAAAAAAAADDDDDDDDDDDDDDDAAAAAAAAAAAAAAADK",
    "KDBSSSSSSSSSSSSSSDDDDDDDDDDDDDDDSSSSSSSSSSSSSBBDK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const pos = { x: -1, y: -1, rows: [
    ".........................KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".......................KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "......................KKKBCCCCCCCCCCAAAAAAAAAAAAAAAABKKK...",
    "......................KKDSSKKKKKKKKKKKKKKKKKKKKKKKKSBDKK...",
    "......................KKDSKKVVVVVUUUUUVVVVVVUUUUVVKKBDKK...",
    "......................KKDSKKVVNNUUUUUNNNNNNUUUUNNVKKBDKK...",
    "......................KKDSKKVVNNUUUUNNNNNNNUUUUNNVKKBDKK...",
    "......................KKDSKKVVNUUUUUNNNNNNUUUUNNNVKKBDKK...",
    "......KKKKKKKKKKKKKKKKKKDSKKVVUUUUUNNNNNNUUUUNNNNVKKBDKK...",
    ".....KKKKKKKKKKKKKKKKKKKDSKKVVUUUUVVVVVVVUUUUVVVVVKKBDKK...",
    "....KKKSCCCCCCCCCCCCSKKKDSKKVUUUUVVVVVVVUUUUVVVVVVKKBDKK...",
    "...KKKSWWWWWWWWWWWWWCSKKDSKKKKKKKKKKKKKKKKKKKKKKKKKKBDKK...",
    "...KKSCWWWWWWWWWWWWWCCSKDBSKKKKKKKKKKKKKKKKKKKKKKKKBBDKK...",
    "...KKSCWWWWWWWWWWWWWCCSKKDBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "...KKSCCCCCCCCCCCCCCCCSKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKSCCDBBBBBBBBDDDCCSKKKKKKKKKKKKKDSSSDDKKKKKKKKKKKK.....",
    "...KKSCCDDDDDDDDDDDDCCSKKKKKKKKKKKKKDSSSDDKKKKKKKKKKK......",
    "...KKSCCDDDDDDDDDDDDCCSKKKKKKKKKKKKKDSSSDDKKKKKKKKKKKKKK...",
    "..KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKKK..",
    ".KKKACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAKKK.",
    "KKKACCCWWWWSWWWCCSWWWCCSWWWCCSWWWGGSWWWUUSWWWRRSSWWWWCAAKKK",
    "KKACCCCWWWWSCCCCCSCCCCCSCCCCCSGGGGGSUUUUUSRRRRRSSWWWWCCAAKK",
    "KKACCCWWWWSSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSSSWWWWCAAKK",
    "KKACCCWWWWSSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSSSWWWWCAAKK",
    "KKACCWWWWSSWWWCCSWWWCCSWWWCCSWWWGGSWWWUUSWWWRRSSSSWWWWCAAKK",
    "KKACCWWWWSSCCCCCSCCCCCSCCCCCSGGGGGSUUUUUSRRRRRSSSSWWWWWAAKK",
    "KKACWWWWSSSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSSSSSWWWWAAKK",
    "KKACWWWWSSSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSSSSSWWWWAAKK",
    "KKAWWWWSSSWWWCCSWWWCCSWWWCCSWWWGGSWWWUUSWWWRRSSSSSSWWWWWAKK",
    "KKAWWWWSSSCCCCCSCCCCCSCCCCCSGGGGGSUUUUUSRRRRRSSSSSSWWWWWAKK",
    "KKWWWWSSSSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSDDDDDSSSSSSSWWWWWKK",
    "KKWWWWWWWWDDDDDWDDDDDWDDDDDWDDDDDSDDDDDSDDDDDSSSSSSSWWWWWKK",
    "KKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAKK",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAKK",
    "KKAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAKK",
    "KKKAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAKKK",
    ".KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const button = { x: 0, y: 0, rows: [
    "DDDDD",
    "PPPPR",
    "RRRRR"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const press = pulse(t, 4, 7, 10, 13);
    const slide = pulse(t, 11, 25, 39, 52);
    paint(pos);
    if (press > .5) paint(button, 40, 24);
    if (t > 8 && t < 50) {
      span(28, 6, 19, "L");
      span(28, 7, 19, "U");
    }
    const out = Math.round(slide * 12) - 9;
    drawer.rows.forEach((row, j) => {
      const y = drawer.y + j + out;
      if (y >= 34) for (let x = 0; x < row.length; x++) dot(drawer.x + x, y, row[x]);
    });
    for (let j = 0; j < 2; j++) span(4, 32 + j, 49, j ? "A" : "C");
    return canvas;
  };
})();
return cashregister_16bit;
},
function(){
const tripod_16bit = (() => {
  // 三脚　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#242039", B: "#43405a", S: "#788199",
    A: "#afb9cc", C: "#dfefff", W: "#fffcf5", R: "#f53a49",
    O: "#cf722e"
  };

  const legs = { x: -1, y: 15, rows: [
    ".......................KKKKK.........................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "................KKKKKKKKDDDKKKKKKKKK.................",
    "...............KKKBBBBBDBBBDBBBBBBKKK................",
    "..............KKKBAAAADBBBBBDAAAAABKKK...............",
    "..............KKDSSSSDBBAAABBDSSSSBDKK...............",
    "..............KKDRRRRDBBAAABBDRRRRRDKK...............",
    "..............KKDRRRRDBBBBBBBDRRRRRDKK...............",
    "..............KKDBSSSSDBBBBBDSSSSBBDKK...............",
    "..............KKKDBBBBBDBBBDBBBBBBDKKK...............",
    "...............KKBDDDDDDDDDDDDDDDDBKK................",
    "..............KKKAAAABBBWSSBBAAAABBKKK...............",
    "..............KKBAWAABBDWSSBDAAAABBBKK...............",
    "..............KKAAWABBBDWSSBDBWAAABBKKK..............",
    ".............KKKAWAABBKDWSSBDKWAAABBBKK..............",
    ".............KKAAWABBBKDWSSBDKBWAAABBKKK.............",
    "............KKKAWAABBKKDWSSBDKKWAAABBBKK.............",
    "............KKBAWABBBKKDWSSBDKKBWAAABBKK.............",
    "...........KKKAWAABBBKKDWSSBDKKKWAAABBKKKK...........",
    "..........KKKBAWAABBKKKDWSSBDKKKBWAAABBKKKK..........",
    ".........KKKDDDDDDBBKKKDWSSBDKKKKWADDDDDDKKK.........",
    ".........KKDSSSSSDDKKKKDWSSBDKKKKBDSSSSSDDKK.........",
    ".........KKDDDDDDDDKKKKDDDDDDKKKKBDDDDDDDDKK.........",
    ".........KKDDDDDDDDKKKDSSSSSDDKKKKDDDDDDDDKK.........",
    ".........KKBDDDDDDKKKKDDDDDDDDKKKKBDDDDDDKKK.........",
    "........KKKAWAABBBKKKKDDDDDDDDKKKKKBWAABBBKK.........",
    "........KKBAWAABBKKKKKKDDDDDDKKK.KKBWAAABBKKK........",
    "........KKAWAABBBKK..KKDWSSBDKK..KKKWAAABBBKK........",
    ".......KKKAWAABBKKK..KKDWSSBDKK...KKBWAAABBKKK.......",
    "......KKKAAWABBBKK...KKDWSSBDKK...KKKWAAABBBKKK......",
    ".....KKKDDDDDDBKKK...KKDWSSBDKK....KKBWDDDDDDKKK.....",
    ".....KKDOOOOODDKK....KKDWSSBDKK....KKKDOOOOODDKK.....",
    ".....KKDDDDDDDDKK....KKDWSSBDKK.....KKDDDDDDDDKK.....",
    ".....KKBDDDDDDKKK....KKDDDDDDKK.....KKKDDDDDDKKK.....",
    ".....KKAWAABBBKK.....KKDDDDDDKK......KKBWAAABBKK.....",
    "....KKKAWAABBKKK.....KKDDDDDDKK......KKBWAAABBKKK....",
    "....KKAWAABBBKK......KKDDDDDDKK......KKKBWAAABBKK....",
    "...KKKAWAABBKKK......KKKDDDDKKK.......KKBWAAABBKKK...",
    "...KKAAAABBBKK........KKKKKKKK........KKKBWAAABBKK...",
    "..KKKAAAABBBKK.........KKKKKK..........KKBWAAABBKKK..",
    ".KKKAAAABBBKKK.........................KKKBAAAABBKKK.",
    "KKKDDDDDBBBKK...........................KKBAADDDDDKKK",
    "KKDBBBBBDBKKK...........................KKKBDBBBBBDKK",
    "KKDBBBBBDBKK.............................KKBDBBBBBDKK",
    "KKDDDDDDDKKK.............................KKKDDDDDDDKK",
    "KKDDDDDDDKK...............................KKDDDDDDDKK",
    "KKKDDDDDKKK...............................KKKDDDDDKKK",
    ".KKKKKKKKK.................................KKKKKKKKK.",
    "..KKKKKKK...................................KKKKKKK.."
  ] };

  const post = { x: 21, y: 8, rows: [
    ".KKKKKK.",
    "KCCCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    "KCWCBBBK",
    ".KKKKKK."
  ] };

  const head = { x: 14, y: -1, rows: [
    "....KKKKKKKKKKKKK.........................",
    "...KKKKKKKKKKKKKKK........................",
    "..KKKKKKKKKKKKKKKKK.......................",
    ".KKKBKKKKKKKKKKKBKKK......................",
    "KKKBCCCCCCAAAAAAABKKK.....................",
    "KKDSSSSSSSSSSSSSSBDKK.....................",
    "KKDBSSSSSSSSSSSSBBDKK.....................",
    "KKKDBBBBSSSBBBBBBDKKK.....................",
    ".KKKDDSAAAAASBDDDKKK......................",
    "..KKKSSAAADASSBKKKK.......................",
    "...KKSSAADDDSSBDKK........................",
    "...KKSSSDSSSDSBDKKKK......................",
    "...KKDSSSDDDSBDDSKKKKK....................",
    "...KKDDDSSDBBDDDBSSKKKKKK.................",
    "...KKKDDDDDDDDDBBBBSSKKKKKKKKKK...........",
    "....KKKDDDDDDDKKKBBBBSSSKKKKKKKKK.........",
    ".....KKKDDDDDKKKKKKBBBBBSDBBDDKKKKK.......",
    "......KKKKKKKKK.KKKKKBBBBDBBBBDDKKKKK.....",
    ".......KKKKKKK....KKKKKKBDDBBBBBDDKKKKK...",
    "....................KKKKKDDDDBBBBBDDKKKKK.",
    ".......................KKKKDDDDBBBBBDDKKKK",
    "........................KKKKKDDDDBBBBBDDKK",
    "..........................KKKKKDDDDBBBDDKK",
    "............................KKKKKDDDDDDDKK",
    "..............................KKKKKDDDDDKK",
    "................................KKKKKKKKKK",
    "..................................KKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 20, 1, 1);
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
    const t = frame % 72;
    const up = pulse(t, 7, 25, 46, 60);
    const y = -Math.round(up * 8);
    stretch(post, 24, 20, 1, 1 + .72 * up);
    tilt(head, 24, 10, -.27 * pulse(t, 18, 33, 42, 55), 0, y);
    paint(legs);
    return canvas;
  };
})();
return tripod_16bit;
},
function(){
const cameralens_16bit = (() => {
  // カメラレンズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#141329", D: "#272337", B: "#444963", S: "#747e98",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", R: "#f53a49",
    P: "#ff837f", Q: "#132649", Z: "#0b677a", X: "#19c7ba",
    a: "#121f50", b: "#143896"
  };

  const barrel = { x: -1, y: -2, rows: [
    ".............................KKKKKK.........",
    ".........................KKKKKKKKKKKKKK.....",
    "....................KKKKKKKKKKDDDDKKKKKKKK..",
    "...........KKKKKKKKKKKKKKKDRRDDDDDDDDDKKKKK.",
    ".........KKKKKKKKKKKKDDDDDRRRRDDDDDDDDDDDKK.",
    "........KKKKBBBSSSDDDDDDDRRRRRDDDDDDDDDDDKK.",
    ".......KKKBBSSKSDKDDKDDKRRRRRRDDDDDDDDDDDKK.",
    "......KKKBBSSKKDKKDKKDKRRPRRRDDDDDDDDDDDDKK.",
    ".....KKKBBSSKSDKKKKDDKRRPRRRDBBBBBBBBBBBBKK.",
    "....KKKBBSSKSSKSSKSSKSRPPRRSSBBSSSSSSSSSBKK.",
    "...KKKBBBSKSSKSSKSSKSRPPRRSSSBBSSSSSSSSSBKK.",
    "...KKBBBSSKSSKSSKSSKRRPRRRSSSBBBBBBBBBBBBKK.",
    "..KKKBBBSKSSKSSKSSKSRPPRRBBBBBBBBBBBBBBBBKK.",
    "..KKBBBSSKSBKSBKSBKSRPRRRBBBBBBBBBBBBBBBBKK.",
    "..KKBBBSKSSKSSKSSKSRPPRRRBBBBDDDDDDDDDDDDKK.",
    ".KKKBBSSKSDKSKKSKKSRPRRRDDDDDDDDDDDDDDDDDKK.",
    ".KKBBBSSKSDKSKKSKKSRPRRRDDDDDCCCCCDDDDDDDKK.",
    ".KKBBBSSKSDKSKKSKKSRPRRRDDDDDDDDDDDDDDDDDKK.",
    ".KKBBBSKSSKSSKSSKSRPPRRDDDDDDDDDDDDDDDDDDKK.",
    "KKKBBBSKSSKKKKKKKDRPRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKSDKKKKKKKDRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKSDKKKKKKKDRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    "KKKBBBSKBSKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    ".KKBBBSKBBKBBKBBKBRRRRRDDDDDDDDDDDDDDDDDDKK.",
    ".KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDKK.",
    ".KKBBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDKK.",
    ".KKKBBSSKBDKBKKBKKBRRRRRDDDDDDDDDDDDDDDDDKK.",
    "..KKBBBSKBBKBBKBBKBRRRRRRDDDDDDDDDDDDDDDDKKK",
    "..KKBBBSSKSKKKKKKKKKRRRRRKKKDKKKKKKKKKKKKDKK",
    "..KKKBBBSKSKKKKKKKKKRRRRRKKKDKKKKKKKKKKKKDKK",
    "...KKBBBSSKKKKKKKKKKRRRRRRKKDKKKKKKKKKKKKDKK",
    "...KKKBBBSKKKKKKKKKKKRRRRRKKDKKKKKKKKKKKKDKK",
    "....KKKBBSSKKKKKKKKKKKRRRRRKDKKKKKKKKKKKKDKK",
    ".....KKKBBSSKSDKDDKDDKRRRRRRDKKKKKKKKKKKKDKK",
    "......KKKBBSSKKDKKDKKDKRRRRRDDDDDDDDDDDDDDKK",
    ".......KKKBBSSKKDKKDKKDKRRRRDDDDDDDDDDDDDDKK",
    "........KKKKBBBSDDDDDDDDDRRRDDDDDDDDDDDDDDKK",
    ".........KKKKKKKKKKKKKKKKKRRDDDDDDDDDDDDDDKK",
    "...........KKKKKKKKKKKKKKKKRRKKKKKKKKKKKKKKK",
    ".........................KKKKKKKKKKKKKKKKKK.",
    "..........................KKKK.............."
  ] };

  const glass = { x: 21, y: -1, rows: [
    "..............KKKKKKKK.............",
    "...........KKKKKKKKKKKKK...........",
    "..........KKKKKDBBBBBKKKKK.........",
    "........KKKKDDBBBBBBBBBKKKK........",
    ".......KKKKDBBBBBKKKKKBBBKKK.......",
    "......KKKDDBBBBKKKSSSKKKBBKKK......",
    ".....KKKDDBBBKKSSSDDDSSSKKBKKK.....",
    ".....KKDDBBBKSSDDDQQQDDDSSKBKKK....",
    "....KKKDBBBKSSDQQQQQQQQQDSSKBKK....",
    "...KKKDDBBKSSDQQQQQaaaQQQDSSKKKK...",
    "...KKDDBBBKSDQQQaaaaaaaaaQDSKBKK...",
    "..KKKDDBBKSDQQQaaaaaaaaaaaQDSKKKK..",
    "..KKDDBBKKSDQQaaaaaaaaaaaaaDSKKKK..",
    "..KKDDBBKSDQQZaaaaaZZZaaaaaQDSKKKK.",
    ".KKKDBBBKSDQZaaaaZZZZZZZaaaaDSKBKK.",
    ".KKDDBBKSDQZaaaaZZZZZZZZZaaaaDSKKK.",
    ".KKDDBBKSDQZaaaaZZZZZZZZZbaaaDSKKK.",
    ".KKDDBBKSDZZaaaZZZZZZZZZZZbaaDSKKK.",
    "KKKDDBBKSDZZaaaZZZZZZZZZZZbaaDSKKKK",
    "KKDDBBKSDQZaaaaZZZZZZZZZZZbbaaDSKKK",
    "KKDDBBKSDQZaaaZZZZZZZZZZZZZbaaDSKKK",
    "KKDDBBKSDZZaaaZZZZZZZZZZZZZbaaDSKKK",
    "KKDDBBKSDZZaaaZZZZZZZZZZZZZbbaDSKKK",
    "KKDDBBKSDZXaaaZZZZZZZZZZZZZbbaDSKKK",
    "KKDDBBKSDZXXaaZZZZZZZZZZZZZbbZDSKKK",
    "KKDDBBKSDZXXaabZZZZZZZZZZZbbbZDSKKK",
    "KKKDDBBKSDXXaabZZZZZZZZZZZbbbDSKKKK",
    ".KKDDBBKSDXXaaaZZZZZZZZZZZbbaDSKKK.",
    ".KKDDBBKSDZXXaabZZZZZZZZZbbbZDSKKK.",
    ".KKDDBBKSDZXXXabZZZZZZZZZbbbZDSKKK.",
    ".KKKDBBBKSDXXXaabZZZZZZZbbbXDSKBKK.",
    "..KKDDBBKSDZXXXabbbZZZbbbbbZDSKKKK.",
    "..KKDDBBKKSDXXXXabbbbbbbbbXDSKKKK..",
    "..KKKDDBBKSDQXXXXXbbbbbbbXQDSKKKK..",
    "...KKDDBBBKSDQXXXXXXbbbXXQDSKBKK...",
    "...KKKDDBBKSSDQXXXXXXXXXQDSSKKKK...",
    "....KKKDBBBKSSDQQQXXXQQQDSSKBKK....",
    ".....KKDDBBBKSSDDDQQQDDDSSKBKKK....",
    ".....KKKDDBBBKKSSSDDDSSSKKBKKK.....",
    "......KKKDDBBBBKKKSSSKKKBBKKK......",
    ".......KKKKDBBBBBKKKKKBBBKKK.......",
    "........KKKKDDBBBBBBBBBKKKK........",
    "..........KKKKKDBBBBBKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKKK............."
  ] };

  const open = { x: 34, y: 11, rows: [
    "......KKK......",
    "....KKKKKKK....",
    "...KKKKaaaKK...",
    "..KKKKaaaaaKK..",
    "..KKKaaaaaaaK..",
    ".KKKKaaDDDaaKK.",
    ".KKKKaDDDDDaKK.",
    ".KKKaDDDDDDDaK.",
    "KKKKaDDDDDDDaKK",
    "KKKKDDDDDDDDDKK",
    "KKKKDDDDDDDDDKK",
    "KKKKDDDDDDDDDKK",
    "KKKKDDDDDDDDDKK",
    ".KKKDDDDDDDDDK.",
    ".KKKKDDDDDDDKK.",
    ".KKKKDDDDDDDKK.",
    "..KKKKDDDDDKK..",
    "..KKKKKDDDKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  const tint = { x: 31, y: 2, rows: [
    ".....AAAA..........",
    "....S..............",
    "...S...............",
    ".SS................",
    "S..................",
    ".........XXX.......",
    "......XXXXX........",
    ".....XXCCX.........",
    "....XXCCC..........",
    "...XXCCCX..........",
    "..XWWCCX...........",
    "..XWWCC............",
    ".XXWWC.............",
    ".XCCC..............",
    ".XCC...............",
    "XWW................",
    "XWW................",
    ".WW................",
    "...................",
    "...................",
    "...................",
    "...................",
    "...................",
    ".................XX",
    "................XXX",
    "................XX.",
    "...............XXX.",
    "...............XX..",
    "..............CCX..",
    "..............CC...",
    "...................",
    "...................",
    "...................",
    ".................S.",
    "................S..",
    "...............S...",
    "..............S....",
    ".............S....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 60;
    const zoom = pulse(t, 6, 23, 36, 53);
    const iris = pulse(t, 15, 25, 30, 42);
    const dx = Math.round(zoom * 5);
    paint(barrel);
    paint(glass, dx);
    stretch(open, 41, 21, 1 - iris * .62, 1 - iris * .62, dx);
    paint(tint, dx, Math.round(iris));
    return canvas;
  };
})();
return cameralens_16bit;
},
function(){
const pentablet_16bit = (() => {
  // ペンタブレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181629", D: "#29293f", B: "#44475e", S: "#6c738d",
    A: "#9da9c5", W: "#fffcf5", Q: "#104566", X: "#24ccb8",
    c: "#198fe5", n: "#bffbff"
  };

  const pad = { x: -1, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKK...",
    "..KKKBDDDDDDDDDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKK..",
    ".KKKBDDDDDDDDDDKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBKKK.",
    "KKKBDDSSSSSSDDDKDBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBDBKKK",
    "KKBDDKBBBBBBKDDKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKKKKKKKKDDKDBASSWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSWWWWSSSBDDBKK",
    "KKBDDDKKKKKKDDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDDSSSSSSDDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKKKKKKKKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDKKKKKKDDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDDDKKKDDDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDKKAAAKKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKAABBBAAKDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDKAABDDDBAAKKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDKABDDDDDBAKKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBKABDDDDDDDBAKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBKABDDDDDDDBAKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBKABDDDDDDDBAKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDKABDDDDDBAKKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDKAABDDDBAAKKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKAABBBAAKDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDKKAAAKKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDDDKKKDDDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDDDDDDDDDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDDSSSSSSDDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDKKKKKKKKDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDDKKKKKKDDDKDBASSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWSSSBDDBKK",
    "KKBDDDSSSSSSDDDKDBASSWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSWWWWSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKBBBBBBKDDKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKK",
    "KKBDDKKKKKKKKDDKDBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDDBKK",
    "KKDBDDKKKKKKDDDKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDBDKK",
    "KKDDBDDDDDDDDDDKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBDDKK",
    "KKDDDBDDDDDDDDDKDDDDDDDDDDDQQQQQQQDDDDDDDDDDDDDDDDDDDDDDDDBDDDKK",
    "KKKDDDBDDDDDDDDDDDDDDDDDDDDQQQQQQQDDDDDDDDDDDDDDDDDDDDDDDBDDDKKK",
    ".KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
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
    const t = frame % 60;
    paint(pad);
    const dial = pulse(t, 3, 26, 39, 56) * 4 - 1.8;
    const x = 8 + Math.round(Math.sin(dial) * 4);
    const y = 21 - Math.round(Math.cos(dial) * 4);
    disk(x, y, 1, "n");
    if (t > 10 && t < 51) {
      const row = [5, 10, 29, 34][Math.floor((t - 11) / 10)];
      span(5, row, 6, "D");
      span(5, row + 1, 6, "c");
      span(5, row + 2, 6, "X");
      span(26, 40, 7, "X");
      span(27, 40, 3, "n");
    }
    return canvas;
  };
})();
return pentablet_16bit;
},
function(){
const robotvacuum_16bit = (() => {
  // ロボット掃除機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151629", D: "#25233b", B: "#363951", S: "#8990aa",
    A: "#a9b8d5", C: "#d3e4f2", W: "#fcfffe", R: "#f53a49",
    P: "#ff837f", Z: "#108398", X: "#24ccb8"
  };

  const brush = { x: -12, y: -11, rows: [
    "............KK............",
    "...........KBBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "..........KDDDK...........",
    ".........KDBBBDK..........",
    "........KDBBBBBDK.........",
    ".KKKKKKKDBBBBBBBDKKKKKKKK.",
    "KBAAAAABDBBBBBBBDBBAAAAABK",
    "KBBBBBBBDBBBBBBBDBBBBBBBBK",
    ".KKKKKKKKDBBBBBDKKKKKKKKK.",
    ".........KDBBBDK..........",
    "..........KDDDK...........",
    "...........KBBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KSBK...........",
    "...........KBBK...........",
    "............KK............"
  ] };

  const vacuum = { x: -2, y: 0, rows: [
    ".......................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKKCCCCCCCCCKKKKKKKKKK..............",
    "...........KKKKKKKCCCCCCCCCCCCCCCCCCCCCKKKKKKK...........",
    ".........KKKKKKCCCCCCCCWWWWWWWWWCCCCCCCCCCKKKKKK.........",
    "........KKKKCCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCKKKK........",
    "......KKKKCCCCWWWWWWWWWCWWWWWWWCWWWWWWWWWCCCCCCKKKK......",
    ".....KKKKCCCWWWWWWWWWWWWWWWWWWCCCCCCCWWWWWWCCCCCKKKK.....",
    "....KKKCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCACCWWWWWCCCCCKKK....",
    "...KKKCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCACCCCCWWWWWCCCCKKK...",
    "..KKKCCWWWWCWWWWWWWWWWWWWWWWCCCCCCCCACCCCCCCWWWWCCCCKKK..",
    "..KKCCWWWWCWWWWWWWWWWWWWWWWCCCCCCCCACCCCCCCCCWWWWCCCCKK..",
    ".KKKCWWWCCWWWWWWWWWWWWWWWWCCCCCCCCCACCCCCCCCCCCWWWCCCKKK.",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCACCCCCCCCCCCCWWWWCCCKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCSZCCCCCCCCWCCCCWWWCCCKKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWCCCCCCCCSZXXCCCCCCWCCCCCWWWCCCCKK",
    "KKCWWWCWWWWWWWWWWWWWWWWCCCCCCCCSZZXXZCCCCCWCCCCCCWWWCCCKK",
    "KKCWWWCWWWWWWWWWWWWWWWWCCCCCCCCCSZZZCCCCCWCCCCCCCWWWCCCKK",
    "KKCWWWCCWWWWWWWWWWWWWWCCCCCCCCCCASZCCCCCCWCCCCCCCWWWCCCKK",
    "KKCCWWWCCWWWWWWWWWWWWCCCCCCCCCCACCCCCCCCWCCCCCCCWWWCCCCKK",
    "KKACWWWCCWWWWWWWWWWWCCCCCCCCCCACCCCCCCCWCCCCCCCCWWWCCCAKK",
    "KKACWWWWCCWWWWWWWWCCCCCCCCCCCCACCCCCCCCWCCCCCCCWWWWCCCAKK",
    "KKBACWWWCCCWWWWWWCCCCCCCCCCCCACCCCCCCCWCCCCCCCCWWWCCCABKK",
    "KKBACCWWWWCWWWWCCCCCCCCCCCCCCACCCCCCCCCCCCCCCWWWWCCCCABKK",
    "KKDBACCWWWWCWCCCCCCCCCCCCCCCACCCCCCCCCCCCCCCWWWWCCCCABDKK",
    "KKDBAACCWWWWWCCCCCCCCCCCCCCCACCCCCCCCCCCCCWWWWWCCCCAABDKK",
    "KKDDBAACCCWWWWWCCCCCCCCCCCCACCCCCCCCCCCCWWWWWCCCCCAABDDKK",
    "KKKDBBAAACCCWWWWWWCCCCCCCCCACCCCCCCCCWWWWWWCCCCCAAABBDKKK",
    ".KKDDBBAAACCCCWWWWWWWWWCCCACCCCCWWWWWWWWWCCCCCCAAABBDDKK.",
    ".KKKDDBBBAAACCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABBBDDKKK.",
    "..KKDDDBBBAAAAACCAAAAAAWWWWWWWWWCCCCCCCCCCAAAAABBBDDDKK..",
    "..KKKDDDDBBBAAAAAACCCCCCCCCCCCCCCCCCCCCKKKKKKKBBDDDDKKK..",
    "...KKKDDDDBBBBBAAAAAAAAACCCCCCCSSSSSSSKKKZZZZKKDDDDKKK...",
    "...KKKKDDDBBBBBBBBAAAAAAAAAAAAAAAAAAAAKKKZZZZKKDDDKKKK...",
    "....KKKKKDDDDDDBBBBBBBBBBBBBAAAAABBBBBKKKKKKKKKDKKKKK....",
    ".....KKKKKDDDDDBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKDKKKKK.....",
    "......KKKKKKDDDDDDDDDDDDBBBBBBBBBDDDDDDDDDDDDKKKKKK......",
    ".......KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.......",
    "........KKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKDDDDDDDDDKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKKKK......................."
  ] };

  const turret = { x: 5, y: 1, rows: [
    ".........KKKKK.........",
    ".....KKKKWWWWWKKKK.....",
    "....KCWWWWWWWWWWWCK....",
    "...KWWWWWCCCCCWWWWWK...",
    "..KWWWWCCCCCCCCCWWWWK..",
    ".KWWWWCCCCCCCCCCCWWWWK.",
    "KCWWWCCCCCCCCCCCCCWWWCK",
    "KCWWWWCCCCCCCCCCCWWWWCK",
    "KCCWWWWCCCCCCCCCWWWWCCK",
    "KDCCWWWWWCCCCCWWWWWCCDK",
    "KDDCCCWWWWWWWWWWWCCCDDK",
    "KDDDCCCCCWWWWWCCCCCDDDK",
    "KDDDDCCCCCCCCCCCCCDDDDK",
    "KDDDPRRRRRRPPCDDCCCDDDK",
    "KBBBPRRRRRRPPBBBBBBBBBK",
    ".KBBBBBBBBBBBBBBBBBBBK.",
    "..KBBBBBBBBBBBBBBBBBK..",
    "...KBBBBBBBBBBBBBBBK...",
    "....KBBBBBBBBBBBBBK....",
    ".....KKKKBBBBBKKKK.....",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const go = Math.round(2.4 * Math.sin(a));
    const turn = Math.round(1.8 * Math.sin(a + .46));
    tilt(brush, 0, 0, a * 2, 42 + go, 38 + turn);
    paint(vacuum, go, 0);
    paint(turret, go - turn, 0);
    if (t % 12 < 8) span(39 + go, 32, 4, "X");
    return canvas;
  };
})();
return robotvacuum_16bit;
},
function(){
const airpurifier_16bit = (() => {
  // 空気清浄機　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1b2e", D: "#24243a", B: "#48506d", S: "#7c8ba6",
    A: "#a9b8ce", C: "#dce9f4", W: "#fdfcf7", O: "#cf722e",
    T: "#ef9945", U: "#45b547", L: "#aced55"
  };

  const unit = { x: 1, y: 1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASKKK...",
    ".KKKCCWWKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCAASKKK..",
    "KKKCCWWKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKCAASKKK.",
    "KKCCWWKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKCAASKKK",
    "KKCWWKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKAAASKK",
    "KKWWWKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAAASKK",
    "KKWWWKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKAAASKK",
    "KKWWWWKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKCAAASKK",
    "KKWWWWWKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCCAAASKK",
    "KKWWWWWWKKKKKKKKKKKKKKKKKKKKKKKKKKKKKWCCAAASKK",
    "KKWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCAAAASKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAASKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAASKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABBSKK",
    "KKWWWWWWWWWWWWWDDDDDDDDDDDWWWWWWWWWWWWCAABBSKK",
    "KKWWWWWWWWWWWWDDDDDDDDDDDDDWWWWWWWWWCWCAABBSKK",
    "KKWWWWWWWWWWWDDDDDDDDDDDDWDDWWWWWWWCCWCAABBSKK",
    "KKWWWWWWWWWWADDTTTTTTTOODWDDAWWWWWWCCWCAABBSKK",
    "KKWWWWWWWWWWADDOOOOOOOOODDDDAWWWWWCCCWCAABBSKK",
    "KKWWWWWWWWWWWADDDDDDDDDDDDDAWWWWWCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWADDDDDDDDDDDAWWWWWCCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWWAAAAAAAAAAAWWWWWCCCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWCAABBSKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCWCAABBSKK",
    "KKWWWWWWWAAAAAAAAAAAAAAAAAAAAAACCCCCCWCAABBSKK",
    "KKWWWWWWACCCCCCCCCCCCCCCCCCCCCCACCCCCWCAABBSKK",
    "KKWWWWWABBCBBCBBCBBCBBCBBCBBCBBCACCCCWCAABBSKK",
    "KKWWWWACSSCSSCSSCSSCSSCSSCSSCSSCCACCCWCAABBSKK",
    "KKWWWCACCCCCCCCCCCCCCCCCCCCCCCCCCACCCWCAABBSKK",
    "KKWWWCACCBBCBBCBBCBBCBBCBBCBBCBBCACCCWCAABBSKK",
    "KKWWCCACCSSCSSCSSCSSCSSCSSCSSCSSCACCCWCAABBSKK",
    "KKWWCCACCCCCCCCCCCCCCCCCCCCCCCCCCACCCWCAABBSKK",
    "KKWCCCACBBCBBCBBCBBCBBCBBCBBCBBCCACCCWCAABBSKK",
    "KKWCCCACSSCSSCSSCSSCSSCSSCSSCSSCCACCCWCAAAASKK",
    "KKWCCCACCCCCCCCCCCCCCCCCCCCCCCCCCACCCWCAAAASKK",
    "KKWCCCACCBBCBBCBBCBBCBBCBBCBBCBBCACCCWCAAAASKK",
    "KKWCCCACCSSCSSCSSCSSCSSCSSCSSCSSCACCCWCAAAASKK",
    "KKWWCCACCCCCCCCCCCCCCCCCCCCCCCCCCACCCWCAAAASKK",
    "KKWWCCACBBCBBCBBCBBCBBCBBCBBCBBCCACCCWCAAAASKK",
    "KKWWCCACSSCSSCSSCSSCSSCSSCSSCSSCCACCCWCAAAASKK",
    "KKWWCCACCCCCCCCCCCCCCCCCCCCCCCCCCACCCWCAAAASKK",
    "KKWWCCACCBBCBBCBBCBBCBBCBBCBBCBBCACCCWCAAAASKK",
    "KKWWCCACCSSCSSCSSCSSCSSCSSCSSCSSCACCCWCCAAASKK",
    "KKWWCCWACCCCCCCCCCCCCCCCCCCCCCCCACCCCWCCAAASKK",
    "KKWWCCCCACCCCCCCCCCCCCCCCCCCCCCACCCCCWCCAAASKK",
    "KKWWWCCCCAAAAAAAAAAAAAAAAAAAAAACCCCCCWCCAAASKK",
    "KKCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSKK",
    "KKCCWCCCCSSSSSSSSSSSSSSSSSSSSSSCCCCCCCCCASSSKK",
    "KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSBKK",
    ".KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSBBKK",
    "..KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBKKK",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK.",
    "....KKDDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDBBKKK..",
    "....KKDDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDBKKK...",
    "....KKDDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const louver = { x: 5, y: 1, rows: [
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..",
    ".BSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB.",
    "BSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSB",
    "BSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSB",
    "BSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSB",
    "BSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSB",
    "BSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSB",
    "BSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACSB",
    "BSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSB",
    "BSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSB",
    ".BSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSB.",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 9, 1, 1);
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
    const t = frame % 84;
    paint(unit);
    const run = pulse(t, 7, 21, 61, 75);
    stretch(louver, 23, 3, 1, .95 - .63 * run, 0, -Math.round(3 * run));
    if (run > .6) {
      const n = Math.min(9, Math.max(0, Math.floor((t - 18) / 3)));
      span(16, 20, n, "L");
      span(16, 21, n, "U");
    }
    return canvas;
  };
})();
return airpurifier_16bit;
},
function(){
const pressurecooker_16bit = (() => {
  // 圧力鍋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1a2b", D: "#262335", B: "#464460", S: "#707e98",
    A: "#a0b9d2", C: "#dfefff", W: "#ffffff", M: "#7e1933",
    R: "#f53a49", P: "#ff837f", m: "#788eb1bb", p: "#b9dafaed"
  };

  const pot = { x: -1, y: 8, rows: [
    ".......................KKKKKKKKKKK..................................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK...........................",
    ".............KKKKKKKKKKKAAAAAAAAAKKKKKKKKKKK........................",
    "...........KKKKKKAAAAAACCCCCCCCCADDDDAAAKKKKKK......................",
    ".........KKKKKAACCCCWWWWWWWCCCCCDRRRDDCAAAAKKKKK....................",
    "........KKKKACCCWWWWWWWWWWWWWWWCDRRRDDCCCCAAAKKKKKKKKKKKKK..........",
    ".......KKKAACCCWWWWWWWWWWWAAAAAADDDDDDCCCCCAAAAKKKKKKKKKKKK.........",
    "......KKKAACCCWWWWWWWWAAAAAAAAAAADDDDAACCCCCAAAAKKRPPPRRRKKKKKKK....",
    "......KKAACCCCCWWWWWAAAAAAAAAAAAAAAAAAAAACCCCAAAAMRRRRRRRMKKKKKKK...",
    ".....KKKAAACCCWCWWWAAAAAAAAAAAAAAAAAAAAAAADDDDDDDMRRRRRRRMDDDDDKKK..",
    ".....KKSAAAAWWCCCCCCAAAAAAAAAAAAAAAAAAAAADBBSSSSSMMMMMMMMMSSSSBDKKK.",
    ".....KKSSAAWACCCCCCCCCAAAAAAAAAAAAAAAAACDBBBSSSSSSMMMMMMMSSSSSBBDKKK",
    "....KKKSDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "..KKKKKDCCCCCCCCCCCCCCCCCCCAAAAAAASSSSSDDBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    ".KKKKDDDBSSCCCCCCCCCCCCCCCCSSSSSSSSSSSSDDDBBBBBBBBBBBBBBBBBBBBBDDDKK",
    ".KKBAAADDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKKBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKDBBBBBBSBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKDDDDDDDSAABBBBBSSSSSSSSSSSSSSSSSSSSSSSBBDDDDDDDDDDDDDDDDDDDDDKKK..",
    "KKDDDDDDDSAAACBBBBBBBBBBSSSSSSSSSBBBBBBBBBBASSSSBKKKKKKKKKKKKKKKK...",
    "KKKDDDDDDSAAACCCCBBBBBBBBBBBBBBBBBBBBBBBBSSASSSSBKKKKKKKKKKKKKKK....",
    ".KKKDDDDDSAAACCCCCCCCAAABBBBBBBBBAAASSBBBSSASSSSBKK.................",
    "..KKKDDDDSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    "...KKKKKKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    "....KKKKKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKSAAACCWWWCCCAAAAAAACWWCCAAASSBBBSSASSSSBKK.................",
    ".......KKBSAACCWWWCCCAAAAAAACWWCCAAASSBBBSSSSSSBBKK.................",
    ".......KKBBSACCWWWCCCAAAAAAACWWCCAAASSBBBSSSSSBBBKK.................",
    ".......KKKBBSCCCCCCCCAAAAAAACWWCCAAASSBBBSSSSBBBKKK.................",
    "........KKKBBCCCCCCCCAAAAAAACWWCCAAASSBBBSSSBBBKKK..................",
    ".........KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK...................",
    "..........KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK....................",
    "...........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....................",
    "............KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK......................",
    ".............KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.......................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKK........................."
  ] };

  const valve = { x: 14, y: 3, rows: [
    "...KKKKKKK...",
    "..KAAAAAABK..",
    ".KBAAAAAABBK.",
    "KDBBBBBBBBBDK",
    "KDBBBBBBBBBDK",
    "KDDBBBBBBBDDK",
    ".KDDDDDDDDDK.",
    "..KDDDDDDDK..",
    "...KBCCBBK...",
    "...KBCCBBK...",
    "...KBCCBBK...",
    "...KBBBBBK...",
    "....KKKKK...."
  ] };

  const steam = { x: -7, y: -12, rows: [
    "...ppp......",
    ".pWWWppp....",
    "pWWWWWppp...",
    "ppWWWppppp..",
    "ppppppppppp.",
    ".ppppppppppp",
    "...ppppppppp",
    "...ppppppppp",
    "....pppppppp",
    ".....ppppppm",
    "......ppppp.",
    "......mmppm.",
    ".......mpm.."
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
    const t = frame % 48;
    paint(pot);
    const p = pulse(t, 5, 13, 29, 40);
    tilt(valve, 20, 14, Math.sin(t * Math.PI / 3) * p * .23, 0, -Math.round(p * 2));
    for (const start of [8, 17, 25]) {
      const k = t - start;
      const s = pulse(k, -1, 6, 8, 15);
      if (s > 0) stretch(steam, 0, 0, s, s, 18 - Math.round(k * .64), 6 - Math.round(k * .58));
    }
    return canvas;
  };
})();
return pressurecooker_16bit;
},
function(){
const ceilingfan_16bit = (() => {
  // シーリングファン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#743620", J: "#914023", O: "#b65a29",
    T: "#de8a38", G: "#ffb338", Y: "#ffe497", I: "#f9bd67"
  };

  const stem = { x: -12, y: -26, rows: [
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHHHHKKK.",
    "KKKOTTTTTTTTTTTOOOOOOHKKK",
    "KKHOTTTTTTTTTTTOOOOOOHHKK",
    "KKHOOOOOOOOOOOOOOOOOOHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHOOOOHHHHHHHKKK.",
    "..KKKKKKKHOOOOHHKKKKKKK..",
    "...KKKKKKHYYOOHHKKKKKK...",
    ".......KKHYYOOHHKK.......",
    ".......KKHYYOOHHKK.......",
    ".......KKHYYOOHHKK.......",
    ".......KKHYYOOHHKK.......",
    ".......KKHYYOOHHKK.......",
    ".......KKHYYOOHHKK.......",
    ".....KKKKHYYOOHHKKKK.....",
    "...KKKKKKGGGGGHHKKKKKK...",
    "..KKKKGGGGGGGGGGGHHKKKK..",
    ".KKKGGGYYYYYYYYGGGGHHKKK.",
    "KKKGGGGGGGGGGGGGGGGGHHKKK",
    "KKHGGGGGGGGGGGGGGGGGHHHKK",
    "KKHGGGGGGGGGGGGGGGGGHHHKK",
    "KKHHGGGGGGGGGGGGGGGHHHHKK",
    "KKKHHHGGGGGGGGGGGHHHHHKKK",
    ".KKKHHHHHGGGGGHHHHHHHKKK.",
    "..KKKKHHHHHHHHHHHHHKKKK..",
    "...KKKKKKKHHHHHKKKKKKK...",
    ".....KKKKKKKKKKKKKKK.....",
    ".........KKKKKKK........."
  ] };

  const blade = { x: 3, y: -8, rows: [
    ".....................KKKKKK.....",
    "...............KKKKKKKKKKKKKKK..",
    ".........KKKKKKKKKKKKKJJJJKKKKK.",
    ".....KKKKKKKKKKKJJJJJJOOOJJJJKKK",
    "..KKKKKKKKJJJJJJJOOOOOIIIIOJJJKK",
    ".KKKKKJJJJJJOOOOOIIIIIOOOOOOOJKK",
    "KKKHHHHHOOOOOOOOOOOOOOTTTTTTOJKK",
    "KKJHGGGGOOOOOTTTTTTTTTTTTTTTOJKK",
    "KKJHGGGGTTTTTTTTTTTTTTTOOOOOOJKK",
    "KKKHHHHHTTTTTTOOOOOOOOOOOOOOOJKK",
    ".KKHHHHHJOOOOOOOOOOOOOOOOOOOOJKK",
    ".KKKKJJJJJJJJJOOOOOOOOOOOOOOJJKK",
    "..KKKKKJJJJJJJJJJJJJJJOOOOOJJKKK",
    "....KKKKKKKJJJJJJJJJJJJJJJJJJKK.",
    "......KKKKKKKKKKKJJJJJJJJJJJKKK.",
    "..........KKKKKKKKKKKKKKKKKKKK..",
    "................KKKKKKKKKKKKK..."
  ] };

  const motor = { x: -12, y: -6, rows: [
    "........KKKKKKK..........",
    ".....KKKGGGGGOOKKKK......",
    "....KGGGGGGGGGGGOOOKK....",
    "...KGGGGGGGGGGGGTTTOHK...",
    "..KGGYYYYGGGGGGGTTTOOHK..",
    ".KGGGYYYYGGGGGGGTTTOOOHK.",
    ".KGGGYYYYGHHHHHGTTTOOOOK.",
    "KHGGGYYYYHHHHHHHHHHOOOOHK",
    "KHOGHHHHHHOOOOOHHHHHHOOHK",
    "KHHOHHHOOOOOOOOOOOHHHOHHK",
    ".KHHHHOOOOOOOOOOOOOHHHHK.",
    ".KHHHOOOOOOOOOOOOOOOHHHK.",
    "..KHHHOOOOOHHHOOOOOHHHK..",
    "...KHHHOOOYYYHHOOOHHHK...",
    "....KKHHHHYYYHHHHHHKK....",
    "......KKKKHHHHHKKKK......",
    "..........KHHHK..........",
    "...........KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 47, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(stem);
    const a = t * Math.PI / 36 + .52 - .32 * Math.sin(t * Math.PI / 36);
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(a + k * Math.PI / 2);
      const s = Math.sin(a + k * Math.PI / 2);
      for (let y = -18; y <= 18; y++) {
        for (let x = -34; x <= 34; x++) {
          const u = Math.round(c * x + s * y * 2) - blade.x;
          const v = Math.round(c * y * 2 - s * x) - blade.y;
          const row = blade.rows[v];
          if (row && row[u] && row[u] !== ".") {
            dot(x, y + 1, "K");
            dot(x, y, row[u]);
          }
        }
      }
    }
    paint(motor);
    span(-2 + Math.round(4 * Math.sin(a)), -2, 3, "Y");
    return canvas;
  };
})();
return ceilingfan_16bit;
},
function(){
const hairclipper_16bit = (() => {
  // バリカン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191623", D: "#272636", B: "#484660", S: "#778496",
    A: "#afbed4", C: "#dfefff", W: "#fffcf5", Q: "#122756",
    Z: "#2452ad", X: "#3799eb"
  };

  const body = { x: -9, y: -5, rows: [
    "..............................KKK........................",
    ".............................KKKKK.......................",
    ".............................KKSKKKK.....................",
    "............................KKSSSKKKK....................",
    "...........................KKKSSKSSKKK...................",
    "..........................KKKSSKKSSKKKKK.................",
    "..........................KKSSSBSSKKSSKKK................",
    "..........................KSSSBSSSKSSKKKKK...............",
    "........................KKKKBBSSSBSSSKSSKKKK.............",
    ".......................KKKKBBBSSBSSSBSSSKSKKK............",
    ".......................KKDBBBBBBBSSBSSSKSSSKKK...........",
    "......................KKDDBBBBBBBSBBSSBSSSKSKKKK.........",
    ".....................KKKDBSBBBBBBBBSSBBSSKSSSKKKK........",
    ".....................KKKDSSSSBBBBBBSSBSSBBSSKSSKKK.......",
    "......................KDDBBKSSBBBBBBBSSSBSSKKSSKKKKK.....",
    ".....................KKKBDKKKKSBBBBBBBSBSSSBSSKKSSKKK....",
    "....................KKKDBBDDKSSSSBBBBBBSSSBSSSKSSKKKKK...",
    "....................KKDBBBXDDBBSSSBBBBBBBBSSSBSSSKSSKKKK.",
    "...................KKDDBBXXXCDBBSSSBBBBBBBSSBSSSBSSSKSKKK",
    "..................KKKDBBZZXCCCDDBSSSSBBBBBBBBSSBSSSKSSSKK",
    ".................KKKDBBBZXCCCCCDDBBSSSBBBBBBBSBBSSBSSSKK.",
    ".................KKDBBBBXXCCCCXXXDBBSSSBBBBBBBBSSBBSSKKK.",
    "................KKDDDBBXXXCCCCXXXXDDBSSSSBBBBBBSSBSSKKK..",
    "...............KKKDDBBBXXCCCCXXXXXXDDBBSSSBBBBBBBSSSKK...",
    "..............KKKDDBBBZXCCCXXXXXXXZZZDBBSSSBBBBBBBSKK....",
    "..............KKDDDDBBXXXCXKXKKKKXZZZZDDBKKSSBBBBBKKK....",
    ".............KKDDDDBBBXXCKKKKKBKKZZZZZZDDKKKSSBBBKKK.....",
    "............KKKDDDDBBBXXCKBBBBBBKZZZZZZZZDKKSSSBBKK......",
    "...........KKKDDBDDBBXXXKBBBBBBBKKZZZZZZZZDDBBBBDKKK.....",
    "...........KKDDDBDBBBXXKBBBBBBBBKZZZZZZZZZDDDBDDKKK......",
    "..........KKDDDBDDBBXXKKBBBBBBBBKKZZZZZZZDDDDDDDKK.......",
    ".........KKKDDBDDDBBXXKBBBBBBBBBBKZZZZZZDDDDKKKKK........",
    "........KKKDDBBBDBBBXKBBBBBBBBBBKZZZZZDZDDDKKKKKK........",
    "........KKDDDBBDBBBXKKBBBBBBBBBKKZZZZZDDDDDKK............",
    ".......KKDDDBBDDBBXXXKBBBBBBBBBKZZZZZDDDDDKK.............",
    "......KKKDDBBBDBBXXXXKBBBBBBBBKZZZZDDDDDDKKK.............",
    ".....KKKDDBBBDBBBXXXXKKBBBBBBKZZZZDDDDDDKKK..............",
    ".....KKDDDBDDBBBXXXXXKBBBBBBKKZZDDDDDDDDKK...............",
    "....KKDDDBDDDBBXXXXXZKKKKKKKKZZDDDDDBBDKK................",
    "...KKKDDBDDDBZXXXXXZZZKKQKZZZDDDDDDDBDKKK................",
    "..KKKDDBBDDBZZXXXXXXZZZZQQZZZDDDDDBBDKKK.................",
    ".KKKDDBBDDBBZXXXXXXZZZZQQZZZDDDDDBBDDKK..................",
    ".KKDDDBDDDBZXXXXXXZZZZQQQZZDDDDDBBBDKK...................",
    "KKDDDDDDDBZXXXWXXXZZZQQQZZZDDDBBBBDKKK...................",
    "KKKDDDDDBZXXXWXXXZZZZQQZZZZDDBBBBDKKK....................",
    ".KKDDDDBZZXXWWXXZZZZQQZZZZDDDBBBDDKK.....................",
    ".KKDDDBBZXXWWXXZZZZQQQZZZDDDBBBBDKK......................",
    ".KKDDDBBXXXWXXZZZZQQQZZZZDDBBBBDKKK......................",
    ".KKKDBBXXXXXXXZZZZQQZZZZDDDDBBDKKK.......................",
    "KKKDDDDZXXXXSXZZZQQZZZZDDDDBBDDKK........................",
    ".KKDDDDZXXXSSSSZQQZZZZDDDDBBBDKK.........................",
    ".KKDDDZZZXXXXSSQQQZZZZDDDBBBDKKK.........................",
    ".KKDDDDZZXXXZZQQQZZZZZDDDBBDKKK..........................",
    ".KKKDDDDDZXZZZZQZZZZZDDDBBDDKK...........................",
    "..KKDDDDDDZZZZZZZZZZDDDBBBDKK............................",
    "..KKKDDDDDDZZZZZZZZZDDDBBDKKK............................",
    "...KKKDDDDDDDZZZZZDDDDDBDKKK.............................",
    "....KKKDDDDDDDDDDDDDDDBDKKK..............................",
    ".....KKKKDDDDDDDDDDDDDDDKK...............................",
    ".......KKKDDDDDDDDDKKKKKK................................",
    "........KKKDKDDDDKKKKKKKK................................",
    ".........KKKKKKKKKKK.....................................",
    "...........KKKKKKK......................................."
  ] };

  const blade = { x: 17, y: -1, rows: [
    ".....W....................",
    "....WWW...................",
    "...WWW.W..................",
    "...WW.WWW.................",
    "..CW..WW.WW...............",
    ".SCCCWW..WW...............",
    "SSSSCWW.WW..WW............",
    "..SSSCCWWW.WW.............",
    "...SSSCCWCWWW.WW..........",
    "....SSSSCWWW.WWW.W........",
    "......SSSCCCWWW.WWW.......",
    ".......SSSCCWW.WWW.W......",
    "........SSSSCCCWW.WWW.....",
    "..........SSSCCW..WW.WW...",
    "...........SSSCCCWW..WW...",
    "............SSSSCWW.WW..WW",
    "..............SSSCCWWW.WW.",
    "...............SSSCCWCWWW.",
    "................SSSSCWWW..",
    "..................SSSCCC..",
    "...................SSSCC..",
    "....................SSS..."
  ] };

  const switcher = { x: 10, y: 23, rows: [
    "....KKKBKK...",
    "...KDSBCBKK..",
    "..KDDSSCCBBK.",
    ".KKDSSSSSCBBK",
    ".KDSSBBSSSAAK",
    "KDSSSSBBSSSBK",
    "KDBBSSSSBSBBD",
    ".DSSBBSSSBBDK",
    "KDBBSBBSSBDKK",
    ".KDBBSSBBDDK.",
    ".KKDDBBBBDK..",
    "...KDDBDDK...",
    "....KKKK.K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 13, 1, 1);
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
    const t = frame % 36;
    paint(body);
    const active = pulse(t, 3, 8, 24, 29);
    const n = t % 2 === 0 ? 1 : -1;
    paint(blade, active > .8 ? n : 0, active > .8 && n === 1 ? 1 : 0);
    paint(switcher, Math.round(active * 4), -Math.round(active * 5));
    return canvas;
  };
})();
return hairclipper_16bit;
}
]);
