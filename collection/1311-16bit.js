window.pixelBatch("1311-16bit",[
function(){
const fireextinguisher_16bit = (() => {
  // 消火器　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", I: "#ffdf9e",
    U: "#4db349"
  };

  const cylinder = { x: -3, y: 2, rows: [
    "...............KKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKDDDDDDDDDKKKKKK.....",
    ".........KKKKKKKKSSSSDDDDDDSSDDDKKKKKK...",
    ".......KKKKKDDDDKSSSSDDDDDDDDSSDDDDKKKKK.",
    "......KKKKDDDDDBKSSSSDDDDDDDDDDSSSDDDKKKK",
    ".....KKKDDBBBBBDKSSSSDDDDDDDDDDDDDSSDDDKK",
    ".....KKDDSDDDDDDKSSSSDDDDDDDDDDDDDDDSSDKK",
    "....KKKDSDDDDDDDKSSSSDDDKKKKDDDDDDDDDDDKK",
    "....KKDDSDDDKKKKKSSMMMMMKKKKKKKKDDDDDDDKK",
    "...KKKDSDDDDKKKKMMERRREMMMMKKKKKKKKKKKKKK",
    "...KKDDDDDDKKKMRRRRRRRRREEMMMKKKKKKKKKKK.",
    "...KKDBDDDKKKMRRPPPPPRRRRREMMMKKK........",
    "...KKDBDDDKKMRRPPWWPRRRRRRREMMMKKK.......",
    "...KKDBDDDKMRPPWWWWRRRRRRRRREMMMKK.......",
    "...KKDBDDKKRPPWWWWRRRRRRRRRREMMMKKK......",
    "..KKKDBDDKMRPPWWPRRRRRRRRRRRREMMMKK......",
    "..KKDBDDDKMRPPPPPRRRRRRRRRRRREMMMKK......",
    "..KKDBDDDKMRPWWWPRRRRRRRREEEREMMMKK......",
    ".KKKDBDDDKMRPWWWPRRRRRRRREEEREEMMKK......",
    ".KKBBBBBBKMRPWWWPRRRRRRRREEEREEMMKK......",
    ".KKBBBBBBKMRPWWWRRRRRRRRREEEREEMMKK......",
    ".KKBDDDDDBMRPWWWRRRRRRRRREEEREEMMKK......",
    ".KKBDDDDDBMRPWWWRRRRRRRRREEEREEMMKK......",
    ".KKBSDDDDBMRPWWWRRRRRRRRREEEREEMMKK......",
    "KKKBSDDDDBMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKBBSDDDDBMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKBBSDDDDBMRPIIPRRRRRRRRREEERPEMMKK......",
    "KKBBSDDDDBMRPIIPRRRRRRRRREEERPEMMKK......",
    "KKBSDDDDBKMRPIIPRRRRRRRRREEERPEMMKK......",
    "KKBSDDDDBKMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKBSDDDDBKMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKKKKKKKKKMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKBBDDDDBKMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKBBDDDDBKMRPPPPRRRRRRRRREEERPEMMKK......",
    "KKKKKKKKKKMRPPPPRRRRRRRRREEERPEMMKK......",
    ".KKKKKKKKKMRPPPPRRRRRRRRREEERPEMMKK......",
    "........KKMRPPPPRRRRRRRRREEERPEMMKK......",
    "........KKMRPPPPRRRRRRRRRMEEREEMMKK......",
    "........KKMRRRRRRRRRRRRRRRRRRMEMMKK......",
    "........KKMRRPPRRRRRRRRRRRRRRRMMMKK......",
    "........KKMMRRRPPPRRRRRRRRRRRMMMMKK......",
    "........KKDMMMMMRRRRRRRRRMMMMMMMDKK......",
    "........KKDDDMMMMMMMMMMMMMMMMMDDDKK......",
    "........KKDDBBBBBBMMMMMMMMDDDDDDDKK......",
    "........KKKDDDDDDDDBBBBBBBBBDDDDKKK......",
    ".........KKKKDDDDDDDDDDDDDDDDDKKKK.......",
    "..........KKKKKKKDDDDDDDDDKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKKKK.............."
  ] };

  const lever0 = { x: 16, y: -2, rows: [
    "...........KKKKKKKKKK.",
    "......KKKKKDDDDDDDDDDK",
    "...KKKDDDDDSSSBBBBBBDK",
    "..KDDDDSSSSDDDDDDDDDDK",
    ".KDDSSSDDDDDDDDDDDDDDK",
    ".KDDDDDDDDDDKKKKKKKKK.",
    "KDDDDDDDDKKK..........",
    ".KDDDDDKK.............",
    ".KDDKKK...............",
    "..KK.................."
  ] };

  const lever1 = { x: 16, y: -1, rows: [
    ".........KKKKKKKKKKKK.",
    "...KKKKKKDDDDDDDDDDDDK",
    "..KDDDDDDSSSSSBBBBBBDK",
    ".KDDSSSSSDDDDDDDDDDDDK",
    ".KDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDKKKKKKKKK.",
    ".KDDDDDDKKKK..........",
    ".KDDKKKK..............",
    "..KK.................."
  ] };

  const lever2 = { x: 16, y: -1, rows: [
    ".........KKKKKKKK.....",
    "...KKKKKKDDDDDDDDKKKK.",
    "..KDDDDDDSSSSSBBBDDDDK",
    ".KDDSSSSSDDDDDDDDBBBDK",
    ".KDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDKKKKKDDDDK",
    ".KDDDDDDKKKK.....KKKK.",
    ".KDDKKKK..............",
    "..KK.................."
  ] };

  const lever3 = { x: 16, y: 0, rows: [
    "...KKKKKKKKKKKKKK.....",
    "..KDDDDDDDDDDDDDDKKKK.",
    ".KDDDDDDDSSSSSBBBDDDDK",
    ".KDDSSSSSDDDDDDDDBBBDK",
    "KDDDDDDDDDDDDDDDDDDDDK",
    ".KDDDDDDDDDKKKKKKDDDDK",
    ".KDDDKKKKKK......KKKK.",
    "..KKK................."
  ] };

  const lever4 = { x: 16, y: 0, rows: [
    "...KKKKK..............",
    "..KDDDDDKKKKKKKKK.....",
    ".KDDDDDDDDDDDDDDDKKKK.",
    ".KDDSSSSSSSSSSBBBDDDDK",
    "KDDDDDDDDDDDDDDDDBBBDK",
    ".KDDDDDDDDDDDDDDDDDDDK",
    ".KDDDDDDKKKKKKKKKDDDDK",
    "..KKKKKK.........KKKK."
  ] };

  const gauge = { x: 10, y: 1, rows: [
    ".....KKKKK.....",
    "...KKSSSSSK....",
    "..KACCCAAASK...",
    ".KACCCWWWAASK..",
    ".KCCCWUUUWASSK.",
    "KAACRRWWWRRASK.",
    "KAAWRRWWWRRWSBK",
    "KAAWWWWWWWWWSBK",
    "KBAWWWWWWWWWSBK",
    ".KAAWWWWWWWSBK.",
    ".KBAAWWWWWSBBK.",
    "..KBBSWWWSBBK..",
    "...KBBBBBBBK...",
    "....KKBBBKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    paint(cylinder);
    const press = pulse(t, 6, 13, 20, 32);
    paint([lever0, lever1, lever2, lever3, lever4][Math.round(4 * press)]);
    paint(gauge);
    const a = -1.4 - press * .85;
    stroke(17, 9, 17 + Math.round(3 * Math.cos(a)), 9 + Math.round(3 * Math.sin(a)), 1, "K");
    disk(17, 9, 1, "D");
    return canvas;
  };
})();
return fireextinguisher_16bit;
},
function(){
const walloutlet_16bit = (() => {
  // コンセント　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa"
  };

  const plate = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    "...KKKSWWWWWWWWWWWWWWWWWWWWWWWWCCSKKK...",
    "..KKKSCWWWWWWWWWWWWWWWWWWWWWWWWCASSKKK..",
    ".KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSKKK.",
    "KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSKKK",
    "KKBWWCCCCAAAAAAAAAAAAAAAAAAAAACCCCAASBKK",
    "KKBWWCCCAWWWWWWWWWWWWWWWWWWWWWACCCAAABKK",
    "KKBWWCCAWWWSAAAAAAAAAAAAAAAAWWWACCAAABKK",
    "KKBWWCAWWWSACWWWWWWWWWWWWCCAAWWWACAAABKK",
    "KKBWWCAWWSACWWWWWWWWWWWWWWCCAAWWACAAABKK",
    "KKBWWCAWSACWWKKKKWWWWWKKKKWCCAAWACAAABKK",
    "KKBWWCAWSCWWWKKKKWWWWWKKKKWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCCWWKKDDWWWWWKKDDWCCCAWACAAABKK",
    "KKBWWCAWSCCCWKKKKWWWWWKKKKCCCCAWACAAABKK",
    "KKBWWCAWSSCCCAAAAWWWWWAAAACCCASWACAAABKK",
    "KKBWWCAWWSSCCCCCCCCCCCCCCCCCASWWACAAABKK",
    "KKBWWCAWWWSSCCCCCCCCCCCCCCCASWWWACAAABKK",
    "KKBWWCAWWWWSSSSSSSSSSSSSSSSSWWWWACAAABKK",
    "KKBWWCAWAAAAAAAAAAAAAAAAAAAAAAAWACAAABKK",
    "KKBWWCAWAAAAAAAAAAAAAAAAAAAAAAAWACAAABKK",
    "KKBWWCAWWWWSAAAAAAAAAAAAAAAAWWWWACAAABKK",
    "KKBWWCAWWWSACWWWWWWWWWWWWCCAAWWWACAAABKK",
    "KKBWWCAWWSACWWWWWWWWWWWWWWCCAAWWACAAABKK",
    "KKBWWCAWSACWWKKKKWWWWWKKKKWCCAAWACAAABKK",
    "KKBWWCAWSCWWWKKKKWWWWWKKKKWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCWWWKKDDWWWWWKKDDWWCCAWACAAABKK",
    "KKBWWCAWSCCWWKKDDWWWWWKKDDWCCCAWACAAABKK",
    "KKBWWCAWSCCCWKKKKWWWWWKKKKCCCCAWACAAABKK",
    "KKBWWCAWSSCCCAAAAWWWWWAAAACCCASWACAAABKK",
    "KKBWWCAWWSSCCCCCCCCCCCCCCCCCASWWACAAABKK",
    "KKBCCCAWWWSSCCCCCCCCCCCCCCCASWWWACAAABKK",
    "KKBCCCCAWWWSSSSSSSSSSSSSSSSSWWWACCAAABKK",
    "KKBACCCCAWWWWWWWWWWWWWWWWWWWWWACCAAASBKK",
    "KKBAACCCCAAAAAAAAAAAAAAAAAAAAACCCAAASBKK",
    "KKBSAACCCCCCCCCCCCCCAAAAAAAAAAAAAAASSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKK",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKK.",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK..",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    paint(plate);
    const level = Math.floor(t * 1.28) - 10;
    plate.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + plate.x, y = j + plate.y;
        const v = y + Math.round(.012 * (x - 14) ** 2) - level;
        const c = row[i];
        if (v >= 0 && v < 6 && (c === "A" || c === "C" || c === "S"))
          dot(x, y, c === "S" ? "A" : c === "A" ? "C" : "W");
      }
    });
    return canvas;
  };
})();
return walloutlet_16bit;
},
function(){
const lightswitch_16bit = (() => {
  // 照明スイッチ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", V: "#0a4533",
    N: "#0b753c", L: "#80f36b", X: "#31d65c", z: "#c7ffdf"
  };

  const surround = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    "...KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWCSKKK...",
    "..KKKSCWWWWWWWWWWWWWWWWWWWWWWWWWWASSKKK..",
    ".KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSKKK.",
    "KKKSCCCCCSSSSSSSSSSSSSSSSSSSSSSCCCCASSKKK",
    "KKBCCCCCSSDDDDDDDDDDDDDDDDDDDDSSCCCCASBKK",
    "KKBWWCCSSDDBBBBBBBBBBBBBBBBBBDDSSCCCASBKK",
    "KKBWWCSSDDBBBBBBBBBBBBBBBBBBBBDDSSCCASBKK",
    "KKBWWCSDDBBBBBBBBBBBBBBBBBBBBBBDDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDBBBBBBBBBBBBBBBBBBBBBBBBDSCCASBKK",
    "KKBWWCSDDBBBBBBBBBBBBBBBBBBBBBBDDSCCASBKK",
    "KKBCCCSSDDBBBBBBBBBBBBBBBBBBBBDDSSCCASBKK",
    "KKBCCCCSSDDBBBBBBBBBBBBBBBBBBDDSSCCCASBKK",
    "KKBCCCCCSSDDDDDDDDDDDDDDDDDDDDSSCCCCASBKK",
    "KKBACCCCCSSSSSSSSSSSSSSSSSSSSSSCCCCAASBKK",
    "KKBSACCAAAAAAAAAAAAAAAAAAAAAAAAAACAASSBKK",
    "KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKKK",
    ".KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCAASSBKKK.",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK..",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const paddle = { x: 5, y: 5, rows: [
    "....KKKKKKKKKKKKKKKKKK....",
    "...KAAAAAAAAAAAAAAAAAAK...",
    "..KAWWWWWWWWWWWWWWWWWWAK..",
    ".KAWWWWWWWWWWWWWWWWWWWWAK.",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWBBBBBBBBWWWWWWASK",
    "KSWWWWWWBDDDDDDDDBWWWWWASK",
    "KSWWWWWBDDDDDDDDDDBWWWWASK",
    "KSWWWWWBDDDDDDDDDDBWWWWASK",
    "KSWWWWWWBDDDDDDDDBWWWWWASK",
    "KSWWWWWWWBBBBBBBBWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWWASK",
    "KSWWWWWWWWWWWWWWWWWWWWCASK",
    "KSWWWWWWWWWWWWWWWWWWCCCASK",
    "KSWWWWWWWWWWWWWWWWCCCCCASK",
    "KSWWWWWWWWWWWWWWCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSWWCCCCCCCCCCCCCCCCCCCASK",
    "KSACCCCCCCCCCCCCCCCCCCAASK",
    ".KSAAAAAAAAAAAAAAAAAAAASK.",
    "..KSAAAAAAAAAAAAAAAAAASK..",
    "...KSSSSSSSSSSSSSSSSSSK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const on = pulse(t, 10, 14, 34, 38);
    paint(surround);
    const offset = Math.round(2 * on);
    paint(paddle, 0, offset);
    for (let h = 0; h < offset; h++) span(9, 6 + h, 18, "S");
    for (let h = 0; h < 2 - offset; h++) span(9, 39 + h, 18, "S");
    const active = on > .5;
    span(14, 12 + offset, 8, active ? "L" : "V");
    span(14, 13 + offset, 8, active ? "X" : "N");
    if (active) {
      span(15, 12 + offset, 3, "W");
      span(13, 15 + offset, 10, "z");
      span(10, 36 + offset, 16, "W");
    }
    return canvas;
  };
})();
return lightswitch_16bit;
},
function(){
const washbasin_16bit = (() => {
  // 洗面台　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", R: "#f43c49",
    c: "#336ad7", d: "#6f9fff", n: "#9cdbff"
  };

  const sink = { x: -2, y: 3, rows: [
    "............KKKKKK...............KKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKDBBDKKKKKKKKKKKKKKKKKDBBDKKK..........",
    ".........KKKDRRRRDKKCCCCCCCCCCCKKDccccDKKK.........",
    "......KKKKKKDAAABDCWWWWWWWWWWWCCCDAAABDKKKKKK......",
    "....KKKKKKCCDBABBDWWWSSSSSSSSSWWWDBABBDCCKKKKKK....",
    "...KKKKCWWWWDDBBDDSSBBBBBBBBBBBSSDDBBDDWWCCCKKKK...",
    "..KKKCWWWWWSSDDDDBBBBBBBBBBBBBBBBBDDDDSSWWWCCCKKK..",
    ".KKKWWWWWWSSBBBBBBBBBAAAAAAAAABBBBBBBBBSSWWWWCCKKK.",
    "KKKWWWWWWSSBBBBAAAAAAAAAAAAAAAAAAAAABBBBSSWWWWCCKKK",
    "KKWWWWWWSSSSAAAAAAAAACCCSSSCCCAAAAAAAAASSSSWWWWCCKK",
    "KKWWWWWAASSAAAACCCCCCCWWKKKSSCCCCCCCAAAASSAAWWWCCKK",
    "KKWWWWWWAAAAACCCCCCCCSSKKKKKSSCCCCCCCCAAAAAWWWWCCKK",
    "KKSWWWWWWAAACCCCCCCCCBSSKKKSSBCCCCCCCCCAAAWWWWCCSKK",
    "KKBSWWWWWWWAACCCCCCCCCBBSSSBBCCCCCCCCCAAWWWWWCCSBKK",
    "KKKCSCWWWWWWWWACCCCCCCCCBBBCCCCCCCCCAWWWWWWCCCSABKK",
    ".KKCCSSCWWWWWWWWWWWWACCCCCCCCCAWWWWWWWWWWCCCSSAAKKK",
    ".KKACWWSSSCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSSSAAAAKK.",
    ".KKBCCWWWWSSSCCCCCCWWWWWWWWWWWCCCCCCCCSSSCCAAAABKK.",
    ".KKKCCWWWWWWWSSSSSSSCCCCCCCCCCCSSSSSSSCCCCCAAAABKK.",
    "..KKACCWWWWWWWWWWWWWSSSSSSSSSSSWWWWWWWCCCCAAAAAKKK.",
    "..KKKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAAABKK..",
    "...KKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAAABKKK..",
    "...KKKBACCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAAABKKK...",
    "....KKKBBACCCWWWWWWWWWWWWWWWWWWWWWCCCAAAAABBBKK....",
    ".....KKKBBAACCCWWWWWWWWWWWWWWWWWCCCAAAAAABBBKKK....",
    "......KKKBBBBAACCCCCCWWWWWWWCCCCAAAAAABBBBBKKK.....",
    ".......KKKBBBBBBAAAACCCCCCCAAAAAAAABBBBBBKKKK......",
    "........KKKKBBBBBBBBBAAAAAAAAABBBBBBBBBKKKKK.......",
    ".........KKKKKBBBBBBBBBBBBBBBBBBBBBBKKKKKK.........",
    "...........KKKKKKBBBBBBBBBBBBBBBBSKKKKKK...........",
    ".............KKKKSACWWWWWWCCCCAASSKKK..............",
    "...............KKSACWWWWWWCCCCAASSKK...............",
    "...............KKKSCWWWWWWCCCAAASSKK...............",
    "................KKSAWWWWWWCCCAASSSKK...............",
    "................KKSAWWWWWWCCCAASSKKK...............",
    "................KKSAWWWWWWCCCAASSKK................",
    "................KKSAWWWWWCCCCAASSKK................",
    "...............KKKSAWWWWWCCCCCAASKKK...............",
    "...............KKSACWWWWWCCCCCAASSKK...............",
    "...............KKSACWWWWWCCCCCCAASKKK..............",
    "...............KKSACWWWWCCCCCCCAASSKK..............",
    "..............KKKACCWWWWCCCCCCCCAASKKK.............",
    "..............KKSACCCCCCCCCCCSCCAASSKK.............",
    "..............KKSCCCCCCCCCCCCCCCSSSSKK.............",
    "..............KKSSSSCCCCCCCCCSSSSSSKKK.............",
    "..............KKKSSSSSSSSSSSSSSSSSKKK..............",
    "...............KKKKKKSSSSSSSSSKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKKKK...................."
  ] };

  const tap = { x: 18, y: -1, rows: [
    "..KKKKKKK..",
    ".KBSSSSSBK.",
    "KBWWWCCCCBK",
    "KBSAAAASSBK",
    "KBBSDBDSBBK",
    ".KBDWWCDBK.",
    ".KDDWABDDK.",
    ".KDDWABDDK.",
    ".KDDWABDDK.",
    ".KDDWABDDK.",
    "..KDBBBDK..",
    "..KDDBDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    paint(sink);
    const flow = pulse(t, 6, 12, 32, 37);
    for (let layer = 0; layer < 3; layer++) {
      const u = t - 11 - 10 * layer;
      if (u < 0 || u > 16) continue;
      const width = 2 + Math.round(u * .7);
      const height = 1 + Math.floor(u / 7);
      for (let dx = -width; dx <= width; dx++) {
        const h = Math.round(Math.sqrt(1 - (dx / width) ** 2) * height);
        if (u < 13 || Math.abs(dx) > width / 2) {
          dot(23 + dx, 15 + h, u < 10 ? "d" : "W");
          dot(23 + dx, 15 - h, u < 10 ? "n" : "W");
        }
      }
    }
    if (flow > 0) {
      const len = Math.round(5 * flow);
      for (let j = 0; j < len; j++) {
        const y = (t < 32 ? 11 : 16 - len) + j;
        span(22, y, 3, "d");
        dot(23, y, (t - y) % 3 ? "W" : "n");
      }
    }
    paint(tap);
    return canvas;
  };
})();
return washbasin_16bit;
},
function(){
const curtains_16bit = (() => {
  // カーテン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", C: "#deefff",
    W: "#fffefd", H: "#733828", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };

  const rail = { x: -3, y: -2, rows: [
    "...KKK.............................................KKK...",
    "..KGGGK...........................................KGGGK..",
    ".KYWWGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKYWWGGK.",
    "KHYWWGGHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBHYWWGGHK",
    "KHYYYGGHWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCHYYYGGHK",
    "KHHGGGHHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBHHGGGHHK",
    ".KHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK.",
    "..KHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHK..",
    "...KKK.............................................KKK..."
  ] };

  const leftPanel = { x: 0, y: 0, rows: [
    ".....KKK....KKK....KKK.....",
    "....KGGGK..KGGGK..KGGGK....",
    "...KJYGGJKKJYGGJKKJYGGJK...",
    "...KJYGGJKKJYGGJKKJYGGJK...",
    "...KJYGGJKKJYGGJKKJYGGJKKK.",
    "..KaJGGGJbbJGGGJbbJGGGJbbaK",
    "..KcdddddddddccdddddddddcaK",
    "..KccccccccccccccccccccccaK",
    "..KabnndcbbbnndcbbbnndcbbaK",
    "..KabnndcbbbnndcbbbnndcbbaK",
    "..KabnndcbbbnndcbbbnndcbbaK",
    "..KabnndcbbbnndcbbbnndcbbaK",
    "..KabdddcbbbdddcbbbdddcbbaK",
    "..KabdddcabbdddcabbdddcabaK",
    "..KabddccabbddccabbddccabaK",
    "..KbcddccabbddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabcddccabcddccabcddccabaK",
    ".KabdddccabdddccabdddccabaK",
    ".KabdddccabdddccabdddccabaK",
    ".KabdddcbabdddcbabdddcbabaK",
    ".KabddccbabddccbabddccbabaK",
    ".KabddccbabddccbabddccbabaK",
    ".KabddccbabddccbabddccbabaK",
    ".KabddccbabddccbabddccbabaK",
    ".KabddbcbabddbcbabddbcbabaK",
    ".KabddbcbabddbcbabddbcbabaK",
    ".KabddbcbbbddbcbbbddbcbbbaK",
    ".KabddbcbbbddbcbbbddbcbbbaK",
    ".KabddbcbbbddbcbbbddbcbbbaK",
    ".KbcdcbcbbbdcbcbbcdcbcbbbaK",
    "KabcdcbcbbcdcbcbbcdcbcbbbaK",
    "KabcdcbcbbcdcbcbbcdcbcbbbaK",
    "KabcccbcbbcccbcbbcccbcbbbaK",
    "KabcccbcbbcccbcbbcccbcbbbaK",
    "KabcccbcbbcccbcbbcccbcbbbaK",
    "KabcccbcbbcccbcbbcccbcbbbaK",
    "KabcccccbbcccbcbbcccccbbbaK",
    "KabcccccbbcccccbbcccccbbbaK",
    "KabcccbbbbcccccbbcccbbbbbK.",
    "KaaaabbbbbcccbbbbbabbbbaK..",
    "KaaaaKKKKaaabbbbKKaaaaaK...",
    ".KKKK....KKaaaKK..KKaaK....",
    "...........KKK......KK....."
  ] };

  const rightPanel = { x: 24, y: 0, rows: [
    ".....KKK....KKK....KKK.....",
    "....KGGGK..KGGGK..KGGGK....",
    "...KJGGYJKKJGGYJKKJGGYJK...",
    "...KJGGYJKKJGGYJKKJGGYJK...",
    ".KKKJGGYJKKJGGYJKKJGGYJK...",
    "KabbJGGGJbbJGGGJbbJGGGJaK..",
    "KacdddddddddccdddddddddcK..",
    "KaccccccccccccccccccccccK..",
    "KabbcdnnbbbcdnnbbbcdnnbaK..",
    "KabbcdnnbbbcdnnbbbcdnnbaK..",
    "KabbcdnnbbbcdnnbbbcdnnbaK..",
    "KabbcdnnbbbcdnnbbbcdnnbaK..",
    "KabbcdddbbbcdddbbbcdddbaK..",
    "KabacdddbbacdddbbacdddbaK..",
    "KabaccddbbaccddbbaccddbaK..",
    "KabaccddcbaccddbbaccddcbK..",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccddcbaccddcbaccddcbaK.",
    "KabaccdddbaccdddbaccdddbaK.",
    "KabaccdddbaccdddbaccdddbaK.",
    "KababcdddbabcdddbabcdddbaK.",
    "KababccddbabccddbabccddbaK.",
    "KababccddbabccddbabccddbaK.",
    "KababccddbabccddbabccddbaK.",
    "KababccddbabccddbabccddbaK.",
    "KababcbddbabcbddbabcbddbaK.",
    "KababcbddbabcbddbabcbddbaK.",
    "KabbbcbddbbbcbddbbbcbddbaK.",
    "KabbbcbddbbbcbddbbbcbddbaK.",
    "KabbbcbddbbbcbddbbbcbddbaK.",
    "KabbbcbcdcbbcbcdbbbcbcdcbK.",
    "KabbbcbcdcbbcbcdcbbcbcdcbaK",
    "KabbbcbcdcbbcbcdcbbcbcdcbaK",
    "KabbbcbcccbbcbcccbbcbcccbaK",
    "KabbbcbcccbbcbcccbbcbcccbaK",
    "KabbbcbcccbbcbcccbbcbcccbaK",
    "KabbbcbcccbbcbcccbbcbcccbaK",
    "KabbbcccccbbcbcccbbcccccbaK",
    "KabbbcccccbbcccccbbcccccbaK",
    ".KbbbbbcccbbcccccbbbbcccbaK",
    "..KabbbbabbbbbcccbbbbbaaaaK",
    "...KaaaaaKKbbbbaaaKKKKaaaaK",
    "....KaaKK..KKaaaKK....KKKK.",
    ".....KK......KKK..........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(rail);
    const slide = pulse(t, 4, 27, 37, 63);
    for (let side = 0; side < 2; side++) {
      const panel = side ? rightPanel : leftPanel;
      const sign = side ? 1 : -1;
      panel.rows.forEach((row, j) => {
        const y = j + panel.y;
        const fold = Math.max(0, (y - 7) / 40);
        const lag = pulse(t - fold * 6, 4, 27, 37, 63);
        const pull = Math.round(5 * slide + fold * (5 * lag + 1.4 * Math.sin(t * Math.PI / 12) * lag));
        const outer = side ? 50 : 0;
        for (let i = 0; i < row.length; i++) {
          const x = panel.x + i;
          const dx = Math.round(pull * Math.abs(x - outer) / 25);
          dot(x + sign * dx, y, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return curtains_16bit;
},
function(){
const chandelier_16bit = (() => {
  // シャンデリア　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", S: "#6888b9", C: "#dbf1ff", W: "#fffef9",
    H: "#78311a", J: "#b44b15", O: "#db7510", T: "#ef9516",
    G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd", X: "#24cab9"
  };

  const brass = { x: -1, y: -2, rows: [
    "........................KKK........................",
    ".......................KGGGK.......................",
    "......................KGGJGGK......................",
    "......................KGJKJGK......................",
    ".....................KGJK.KJGK.....................",
    ".....................KGJK.KJGK.....................",
    ".....................KGJKKKJGK.....................",
    "......................KGJTTGK......................",
    "......................KGGTTGK......................",
    ".......................KGTTK.......................",
    "......................KKKTTKK......................",
    ".....................KHJJJJJHK.....................",
    "....................KHYYYYYYYHK....................",
    "....................KHHJJJJJHHK....................",
    ".....................KHJGGGJHK.....................",
    "..KKKK................KYYYGGK...............KKKK...",
    ".KYGHHK..............KYWWYYGGK.............KYGHHK..",
    ".KJJJJJK............KHGYYYGGGHK............KJJJJJK.",
    "KJWWWYYJK...........KHGGGGGGGHK...........KJWWWYYJK",
    "KHJJJJJHK...........KHHGGGGGHHK...........KHJJJJJHK",
    ".KHHHHHK.............KHHGGGHHK.............KHHHHHK.",
    ".KGYGHHK..............KHHHHHK.............KYGGHHK..",
    ".KHYGHHK..............KJHHHJK.............KYGHHHK..",
    ".KHYGHHK....KKKK......KJGGJJK.....KKKK....KYGHHHK..",
    "..KYGHHK...KYGHHK.....KJGGJJK....KYGHHK...KYGHHK...",
    "..KYGHHK...KJJJJJK..KKYYYGHHKK...KJJJJJK..KYGHHK...",
    "..KGYGHHK.KJWWWYYJKKYYGGGYYGHHKKKJWWWYYJKKYGGHHK...",
    "..KHGYGHHKKHJJJJJHYYGGGHHGGYYYGHHHJJJJJHKKYGHHHK...",
    "..KHHYGHHKKKHHHHHGGGGHHHHHHGGGYYYGHHHHHKKYGGHHHK...",
    "...KHGYYGHHKGYGHHGHHHHHHHHHHHHGGGYGGHHKYYGGHHHK....",
    "....KHGGYYYYHYGHHHHHHHHJGGJHHHHHHYGHHHYGGGHHHHK....",
    "....KHHHGGGGHYGHHHHHKKKJGGJJKKHHHYGHHHGGHHHHHK.....",
    ".....KHHHHHHHYGHHHHKKKKJJJJJKKKKKYHHHHHHHHHHK......",
    "......KKHHHHHYGHHHHHHJJGGGJJJJJKHHHHHHHHHHKK.......",
    "........KKKKKGYGHHHHHGYYYYYGJYYJHHHHHKKKKK.........",
    "............KHGYGHHHGGYWWYYGGJJHYGHHHK.............",
    "............KHHYGHHGGGYYYYYGGJHYGGHHHK.............",
    ".............KHGYYGHGGGGGGGGGJHGGHHHK..............",
    "..............KHGGYYHGGGGGGGJHHGHHHHK..............",
    "..............KHHHGGGHHGGGJJHHHHHHHK...............",
    "...............KHHHHHHHHHHHHHHHHHHK................",
    "................KKHHHHHHHHHHHHHHKK.................",
    "..................KKKKKKTYTKKKKK...................",
    ".......................KTYTK.......................",
    ".......................KTYTK.......................",
    ".......................KTTTK.......................",
    "........................KKK........................"
  ] };

  const glass = { x: -4, y: -10, rows: [
    "....K....",
    "...KSK...",
    "..KSSSK..",
    "..KSCSSK.",
    ".KSWWCSK.",
    "KSCWWCCSK",
    "KSCWWCCSK",
    "KSCCCCCSK",
    ".KSOOOSK.",
    ".KSOOOSK.",
    "..KOOOK..",
    "...KKK..."
  ] };

  const bright = { x: -4, y: -10, rows: [
    "....K....",
    "...KGK...",
    "..KGGGK..",
    "..KYWYGK.",
    ".KYWWWYK.",
    "KYWWWWWYK",
    "KYWWWWWYK",
    "KYWWWWWYK",
    ".KYFFFYK.",
    ".KGFFFGK.",
    "..KFFFK..",
    "...KKK..."
  ] };

  const prism = { x: -4, y: -1, rows: [
    "....K....",
    "...KTK...",
    "...KSK...",
    "..KSCSK..",
    "..KCWCSK.",
    ".KSCWCSK.",
    "KSCWCXCSK",
    ".KSCCXSK.",
    "..KCSSSK.",
    "..KSSSK..",
    "...KSK...",
    "....K...."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(brass);
    const phase = t * Math.PI / 36;
    for (const [x, y, delay] of [[3,15,0],[45,15,4],[13,23,8],[35,23,11],[24,30,15]]) {
      const power = pulse(t, delay, delay + 8, 41 + delay, 54 + delay);
      paint(power > .56 ? bright : glass, x, y);
      if (power > .28) {
        span(x - 2, y + 1, 5, "Y");
        if (power > .75) shine(x, y - 4, 3);
      }
    }
    for (const [x, y, delay] of [[6,26,0],[42,26,1],[14,34,2],[34,34,3],[24,41,4]]) {
      const a = Math.sin(phase * 2 - delay * .47) * 1.8;
      bend(prism, (j, row) => x + a * row / 8, y);
      if (t >= 16 + delay * 4 && t <= 20 + delay * 4) shine(x + Math.round(a * .5), y + 4, 2);
    }
    return canvas;
  };
})();
return chandelier_16bit;
},
function(){
const locker_16bit = (() => {
  // ロッカー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#3b4f77", S: "#567caf",
    A: "#80a6ce", C: "#b8dcf2", W: "#fffef9"
  };

  const shell = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "..KKKKAAAWWWWWWWWWWWWWWWAAAAAAAAAKKK",
    ".KKKKAAADDDDDDDDDDDDDDDDDDDDDDDDDAKK",
    "KKKAAASDDBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKAASSSDBKKKKKKKKKKKKKKKKKKKKKKKBDKK",
    "KKSSSSSDBKKKKKKKKKKKKKKKKKKKKKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDBBBBBBBBBBBBBBBBBBKKKBDKK",
    "KKASSSSDBKDBBBBBBBBBBBBBBBBBBKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKASSSSDBKDBBBBBBBBBBBBBBBBBBKKKBDKK",
    "KKASSSSDBKDBBBBBBBBBBBBBBBBBBKKKBDKK",
    "KKASSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKSSSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKSSSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKSSSSSDBKDDDDDDDDDDDDDDDDDDDKKKBDKK",
    "KKSSSSSDBKKSSSSSSSSSSSSSSSSSSSSKBDKK",
    "KKBBSSSDBKKKKKKKKKKKKKKKKKKKKKKKBDKK",
    "KKKBBBSDDBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    ".KKKKBKKKKKKDDDDDDDDDDDDDDDDKKKKKKKK",
    "..KKKKKKKKKKBBBBBBBBBBBBBBBBKKKKKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const door = { x: 6, y: 3, rows: [
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSSSSSSSSSSSSSSSSSBK.",
    "KBWWWWWWWWCCCCCCCCCCCCCBK",
    "KBAAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAAAAAAAAASBK",
    "KBCAAAAAAAAAAAADDDDDDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADBBBBDASBK",
    "KBCAAAAAAAAAAAADDDDDDSSBK",
    "KBCAAAAAAAAAAAAAAASSSSSBK",
    "KBCAAAAAAAAAAAAASSSAASSBK",
    "KBCAAAAAAAAAAASSSAAAASSBK",
    "KBCAAAAAAAAASSSAAAAAASSBK",
    "KBCAAAAAAASSSAAAAAAAASSBK",
    "KBCAAAAASSAAAAAAAAAAASSBK",
    "KBCAAASSAAAAAAAAAAAAASSBK",
    "KBCASSAAAAAAAAAAAAAAASSBK",
    "KBCSAAAAAAAAAAAAAAAAASSBK",
    "KBCAAAAAAAAAAAAAAAAAASSBK",
    "KBCAAAAAAAAAAAAAAAAAASSBK",
    "KBCAAAAAAAAAAAAAAAAAASSBK",
    "KBCAAAAAAAAAAAAAAAAAASSBK",
    "KBCAAAAAAAAAAAAAAAAAASSBK",
    "KBSSSSSSSSSSSSSSSSSSSSSBK",
    "KBBSSSSSSSSSSSSSSSSSSSBBK",
    ".KBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const pull = { x: 21, y: 20, rows: [
    "..KK..",
    ".KBBK.",
    "KBWWBK",
    "KBWSBK",
    "KBWSBK",
    "KBWSBK",
    "KBSSBK",
    "KBBBBK",
    ".KBBK.",
    "..KK.."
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
    const open = pulse(t, 10, 25, 33, 51);
    const grip = pulse(t, 4, 9, 47, 54);
    paint(shell);
    const dx = Math.round(5 * open);
    stretch(door, 7, 26, 1 - dx / 24, 1 + open / 20);
    for (const y of [9,12,15,36,39,42]) {
      const h = y < 20 ? y - Math.round(open) : y + Math.round(open);
      const x = 12 - Math.round(dx / 4);
      span(x, h, 13 - Math.round(dx / 2), "B");
      span(x, h + 1, 13 - Math.round(dx / 2), "C");
    }
    paint(pull, -dx, Math.round(2 * grip));
    return canvas;
  };
})();
return locker_16bit;
},
function(){
const safe_16bit = (() => {
  // 金庫　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#26233c", B: "#344464", S: "#5c79a0",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbf2f"
  };

  const vault = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKBCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAABKKK...",
    "..KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBBKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBBKKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBBKKK",
    "KKDSSBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBSBDKK",
    "KKDSSBBBKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBBBSBDKK",
    "KKDSSBBKKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKBBBSBDKK",
    "KKDSSBKKKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBKKBBSBDKK",
    "KKDSSDBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBDKBBSBDKK",
    "KKDSDCCCCCDBBBBBBBBBBSSSSSBBBBBBBBBBBBBBBBBSBDKBBSBDKK",
    "KKDSDAAAABDBBBBBBBAAAAAAAAASSBBBBBBBBBBBBBBSBDKBBSBDKK",
    "KKDSDAAAABDBBBBBBAAAAADDDAAASSBBBBBBBBBBBBBSBDKBBSBDKK",
    "KKDSKKKKKKKBBBBBACCDDDDDDDDDASSBBBBBBBBBBBBSBDKBBSBDKK",
    "KKDSDAAAABDBBBBACCDDDDDDDDDDDASSBBBBBBBBBBBSBDKBBSBDKK",
    "KKDSDBAABBDBBBAACDDDDDDDDDDDDDASDBBBBBBBBBBSBDKBBSBDKK",
    "KKDSDDBBBDDBBBACDDDDDDDDDDDDDDDSSKBBBBBBBBBSBDKBBSBDKK",
    "KKDSSDDDDDBBBBAADDDDDDDDDDDDDDDSSDBBSSSBBBBSBDKBBSBDKK",
    "KKDSSBKKDBBBBBAADDDDDDDDDDDDDDDSSBBSSSSSBBBSBDKBBSBDKK",
    "KKDSSBKKDBBBKBADDDDDDDDDDDDDDDDDSBKBSSSBBBKSBDKBBSBDKK",
    "KKDSSBKKDBBBKBADDDDDDDDDDDDDDDDDSBKBBBBBBBKSBDKBBSBDKK",
    "KKDSSBKKDBBBKBADDDDDDDDDDDDDDDDDSBKKBBBBBKKSBDKBBSBDKK",
    "KKDSSBKKDBBBKBSADDDDDDDDDDDDDDDSSBKKKBBBKKDSBDKBBSBDKK",
    "KKDSSBKKDBBBKDBSDDDDDDDDDDDDDDDSBDKDKKKKKBDSBDKBBSBDKK",
    "KKDSSBKKDBBBBKBSDDDDDDDDDDDDDDDSBKDDDKKKBBDSBDKBBSBDKK",
    "KKDSSDBBBDBBBKDBSDDDDDDDDDDDDDSBDKBBBBBBBBDSBDKBBSBDKK",
    "KKDSDCCCCCDBBKKBBSDDDDDDDDDDDSBBKKBBBBBBBBDSBDKBBSBDKK",
    "KKDSDAAAABDBBBKKBBSDDDDDDDDDSBBKKBBBBBBBBBDSBDKBBSBDKK",
    "KKDSDAAAABDBBBBKKBBBBSDDDSBBBBKKBBBBBBBBBBDSBDKBBSBDKK",
    "KKDSKKKKKKKBBBBBKKDBBBBBBBBBDKKBBBBBBBBBBBDSBDKBBSBDKK",
    "KKDSDAAAABDBBBBDDKKKKBBBBBKKKKBBBBBBBBBBBBDSBDKBBSBDKK",
    "KKDSDBAABBDBDDBBBBKKKKKKKKKKKBBBBBBBBBBBBBDSBDKBBSBDKK",
    "KKDSDDBBBDDDBBBBBBBBBKKKKKBBBBBBBBBBBBBBBBDSBDKBBSBDKK",
    "KKDSSDDDDDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKBBSBDKK",
    "KKDSSBKKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKBBSBDKK",
    "KKDSSBKKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKBBSBDKK",
    "KKDSBBBKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBSSBDKK",
    "KKDSSBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBSSSBDKK",
    "KKDBSSBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBSSSBBDKK",
    "KKKDBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSBBDKKK",
    ".KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK.",
    "..KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK..",
    "...KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "....KKDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKK....",
    "....KKKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKKK....",
    ".....KKKDDDDDKKK......................KKKDDDDDKKK.....",
    "......KKKKKKKKK........................KKKKKKKKK......",
    ".......KKKKKKK..........................KKKKKKK......."
  ] };

  const grip = { x: 34, y: 17, rows: [
    "...KKKKKK...",
    "..KSSSSSSK..",
    ".KSWWWWWWSK.",
    "KBSAAAAASSBK",
    ".KBSSSSSSBK.",
    "..KBBBBBBK..",
    "...KKKKKK..."
  ] };

  const hub = { x: 15, y: 14, rows: [
    ".....KKK.....",
    "..KKKSSSKK...",
    ".KAAAAAAASK..",
    ".KACWWCCASSK.",
    "KAACWWCCAASK.",
    "KAACCCCCAASBK",
    "KAAAAAAAAASBK",
    "KBAAAAAAASSBK",
    ".KAAAAAAASBK.",
    ".KBBBSSSBBBK.",
    "..KBBBBBBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    paint(vault);
    const spin = 2.8 * pulse(t, 3, 16, 19, 32) - 1.6 * pulse(t, 21, 34, 48, 66);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + spin;
      const dx = Math.cos(a), dy = Math.sin(a);
      stroke(21 + Math.round(6 * dx), 20 + Math.round(6 * dy),
        21 + Math.round(8 * dx), 20 + Math.round(8 * dy), i === 0 ? 2 : 1, i === 0 ? "G" : "A");
    }
    paint(hub);
    stroke(21, 20, 21 + Math.round(3 * Math.cos(spin)), 20 + Math.round(3 * Math.sin(spin)), 2, "B");
    const down = pulse(t, 37, 42, 46, 56);
    tilt(grip, 36, 20, down * .7);
    return canvas;
  };
})();
return safe_16bit;
},
function(){
const spaceheater_16bit = (() => {
  // 電気ストーブ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", o: "#ff6b22"
  };

  const stove = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    "...KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKKK...",
    "..KKKSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAASSKKK..",
    ".KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSKKK.",
    "KKKSACCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCAASSKKK",
    "KKBACCCBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBCCCCCCCCCAASBKK",
    "KKBWWCBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBCCCCCCCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCASBKK",
    "KKBWWCBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBCCWWDCCCCASBKK",
    "KKBWWCBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBCSWWDCCSCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBDSWWDCCSDASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBDSSCCCSSDASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBDDSSSSSDDASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCDDSSSDDCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCDDDDDCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCDDDCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCASBKK",
    "KKBWWCBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBCCCCCCCCCASBKK",
    "KKBWWCBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBCCCCCCCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCASBKK",
    "KKBWWCBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBCCCBBBCCCASBKK",
    "KKBWWCBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBCCBBBBBCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCBBBBBCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCBBBCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCCCCCCCASBKK",
    "KKBWWCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCCDDDCCCASBKK",
    "KKBCCCBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBCCDDDDDCCASBKK",
    "KKBCCCBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBCCDDDDDCCASBKK",
    "KKBACCCBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBCCCCDDDCCAASBKK",
    "KKBSACCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCAASSBKK",
    "KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKKK",
    ".KKKBSACCCCSSSSSSSSSSSSSSSSSSSSSSSSSCCCCCCCCCAASSBKKK.",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK..",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKDBBBBBBDDKKKKKKKKKKKKKKKKKKKKKDBBBBBBDDKKK.....",
    ".....KKDBBBBBBDDKKKKKKKKKKKKKKKKKKKKKDBBBBBBDDKK......",
    ".....KKDBBBBBBDDKK.................KKDBBBBBBDDKK......",
    ".....KKKDDDDDDDKKK.................KKKDDDDDDDKKK......",
    "......KKKKKKKKKKK...................KKKKKKKKKKK.......",
    ".......KKKKKKKKK.....................KKKKKKKKK........"
  ] };

  const grille = { x: 6, y: 6, rows: [
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "SASSSASSSASSSASSSASSSASSSASSSA",
    ".W...W...W...W...W...W...W...W",
    ".W...W...W...W...W...W...W...W",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    "ABAAABAAABAAABAAABAAABAAABAAAB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    ".A...A...A...A...A...A...A...A",
    "SBSSSBSSSBSSSBSSSBSSSBSSSBSSSB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    paint(stove);
    const cycle = (t + 21) % 72;
    for (let i = 0; i < 2; i++) {
      const delay = i * 9, y = i * 11 + 12;
      const heat = pulse(cycle, 3 + delay, 19 + delay, 34 + delay, 58 + delay);
      const step = Math.round(heat * 4);
      const body = ["D", "M", "E", "R", "o"][step];
      const core = ["B", "R", "o", "G", "Y"][step];
      for (let h = -3; h <= 3; h++) span(7, y + h, 28, Math.abs(h) < 2 ? body : step > 1 ? "M" : "D");
      span(8, y, 26, core);
      if (step > 0) span(41, 21 + 6 * i, 3, body);
      if (step === 4) span(9 + cycle % 19, y, 5, "F");
    }
    paint(grille);
    return canvas;
  };
})();
return spaceheater_16bit;
},
function(){
const humidifier_16bit = (() => {
  // 加湿器　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#90bbe0", C: "#dbf1ff", W: "#fffef9", U: "#4db349",
    L: "#adec55", Z: "#027c89", X: "#24cab9", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const tank = { x: -2, y: 11, rows: [
    "...............KKKKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKKKK..............",
    ".............KKKSSDDDDDDDSSKKK.............",
    "............KKKSWDDKKKKKDDCSKKK............",
    ".........KKKKKBAACCCCCCCDAASBKKKK..........",
    "........KKKKKCCCCCAAAAAAACCCBBKKKKK........",
    "......KKKKCCCAAWWWWWWWWWWWWAAACBKKKKK......",
    ".....KKKKCCAWWWWWWWWWWWWWWWWWWWABBKKKK.....",
    "....KKKCCAWWWWWWdddddddcbWWWWWWWWABBKKK....",
    "...KKKCCAWWWddddnnnnnnnddddccbAAAAABBKK....",
    "..KKKCAAWdddnCCCnnnnnnnnnnndddcbAAAAAKKK...",
    "..KKCCAddnnCWWCnnnnnnnnnnnnnnnddcbAAABKKK..",
    ".KKKCAddnCCWWWnnnnnnnnnnnnnnnnnddcbbAABKK..",
    ".KKCCddnCCWWWnnnnnnnnnnnnnnnnnnndCCcbABKKK.",
    "KKKCAdnnCWWWnnnnnnnnnnnnnnnnnnnnnCCcbbABKK.",
    "KKCCddnnCWWCnnnnnnnnnnnnnnnnnnnnnCCccbbBKK.",
    "KKCCddnCCCCCnnnnnnnnnnnnnnnnnnnnnddccbbBKK.",
    "KKCcdddCCCCnnnnnnnnnnnnnnnnnnnnndddcccbBKKK",
    "KKCccdddnCCnnnnnnnnnXXXXXXnnnnndddccXXbbBKK",
    "KKCcXXXWWWnnnnXXXXXXXXXXXXXXXXddddXXXXbbBKK",
    "KKBbXXXWWWXXXXXXXXXXXXXXXXXXXXXXXXXXXXbbBKK",
    "KKBCcXXWWWXXXXXXXXXXXXXXXXXXXXXXXXXXZZbBBKK",
    "KKCBbZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZbCBKK",
    "KKCWCcZZZZZXXXXXXXXXXXXXXXXXXXXXZZZZZZCCBKK",
    "KKCWWWCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCCCCBKK",
    "KKCCWWWWCZZZZZZZZZZZZZZZZZZZZZZZZZCCCCACBKK",
    "KKCCWWWWWWWCCZZZZZZZZZZZZZZZZZCCCCCCCCACBKK",
    "KKKCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAACBKK",
    ".KKCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAABKKK",
    ".KKCCCWWWWWWWWWWWWSDDDDDSCCCCCCCCCCCCAABKK.",
    ".KKCCCCCWWWWWWWWWSDDDDDDDSCCCCCCCCCCAAABKK.",
    ".KKCCCCCCCCCCCCCCSSDDDDDSSCCCCCCCCCCAAABKK.",
    ".KKKCCCCCCCCCCCCCCSSSSSSSCCCCCCCCCCAAAABKK.",
    "..KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAABKKK.",
    "..KKKCCAACCCCCCCCCCCCCCCCCCCCCAAAAAAABBKK..",
    "...KKBCCAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK..",
    "...KKKBBCCAAAAAAAAAAAAAAAAAAAAAAAABBBKKK...",
    "....KKKKBBBCAAAAAAAAAAAAAAAAAAABBBBKKKK....",
    ".....KKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const mist = { x: -4, y: -3, rows: [
    "..CWC...",
    ".CWWWC..",
    "CWWWWWC.",
    ".CWWWCAA",
    "..CWCAA.",
    "...AAA.."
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
    const t = frame % 60;
    paint(tank);
    const cycle = (t + 23) % 60;
    const power = pulse(cycle, 2, 6, 37, 41);
    if (power > 0) span(17, 41, 5, power > .6 ? "L" : "U");
    for (let i = 0; i < 6; i++) {
      const age = cycle - (4 + i * 6);
      if (age < 0 || age >= 19) continue;
      const x = 19 + Math.round(Math.sin(i * 1.7 + age / 6) * age / 4);
      const y = 12 - Math.round(age * .82);
      const scale = .35 + pulse(age, 0, 7, 11, 18) * .72;
      stretch(mist, 0, 0, scale, scale, x, y);
      if (age > 11 && age < 16) span(x + 4, y - 1, 2, "W");
    }
    return canvas;
  };
})();
return humidifier_16bit;
}
]);
