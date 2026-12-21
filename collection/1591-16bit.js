window.pixelBatch("1591-16bit",[
function(){
const layerstack_16bit = (() => {
  // レイヤー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", Q: "#10446e",
    Z: "#008695", X: "#16d9b2", z: "#87ffe6", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff"
  };

  const back = { x: -26, y: -14, rows: [
    ".......................KKKKKKK.......................",
    ".....................KKKKKKKKKKK.....................",
    "...................KKKKKcccccKKKKK...................",
    ".................KKKKKcccccccccKKKKK.................",
    "...............KKKKKcCCccccccccccKKKKK...............",
    ".............KKKKKcCCcccccccccccbbbKKKKK.............",
    "...........KKKKKccccccccccccccbbbbbbbKKKKK...........",
    ".........KKKKKcCCcccccccccccbbbbbbbbbbbKKKKK.........",
    ".......KKKKKcCCCCcccccccccbbbbbbbbbbbbbbbKKKKK.......",
    ".....KKKKKcCCCCCccccccccbbbbbbbbbbbbbbbbbbbKKKKK.....",
    "...KKKKKcCCCCCcccccccccbbbbbbbbbbbbbbbbbbbbbbKKKKK...",
    ".KKKKKcCCCCCcccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbKKKKK.",
    "KKKKcCCCCCcccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKK",
    "KKcccCCCcccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbbKK",
    "KKaccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbbaaKK",
    "KKaaaccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbbaaaaKK",
    "KKaaaaaabccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbbaaaaaaKK",
    "KKKaaaaaaabccbbbbbbbbbbbbbbbbbbbbbbbbbbccbbaaaaaaaKKK",
    ".KKKKaaaaaaabccbbbbbbbbbbbbbbbbbbbbbcccbbaaaaaaaKKKK.",
    "..KKKKKaaaaaaabccbbbbbbbbbbbbbbbbbccbbbaaaaaaaKKKKK..",
    "....KKKKKaaaaaaabcccbbbbbbbbbbbbccbbbaaaaaaaKKKKK....",
    "......KKKKKaaaaaaabbccbbbbbbbbccbbbaaaaaaaKKKKK......",
    "........KKKKKaaaaaaabbccbbbbccbbbaaaaaaaKKKKK........",
    "..........KKKKKaaaaaaabbccccbbbaaaaaaaKKKKK..........",
    "............KKKKKaaaaaaabbabbaaaaaaaKKKKK............",
    "..............KKKKKaaaaaaaaaaaaaaaKKKKK..............",
    "................KKKKKaaaaaaaaaaaKKKKK................",
    "..................KKKKKaaaaaaaKKKKK..................",
    "....................KKKKKKKKKKKKK....................",
    "......................KKKKKKKKK......................"
  ] };

  const middle = { x: -26, y: -14, rows: [
    ".......................KKKKKKK.......................",
    ".....................KKKKKKKKKKK.....................",
    "...................KKKKKdddddKKKKK...................",
    ".................KKKKKdddddddddKKKKK.................",
    "...............KKKKKdWWddddddddddKKKKK...............",
    ".............KKKKKdWWdddddddddddcccKKKKK.............",
    "...........KKKKKddddddddddddddcccccccKKKKK...........",
    ".........KKKKKdWWdddddddddddcccccccccccKKKKK.........",
    ".......KKKKKdWWWWdddddddddcccccccccccccccKKKKK.......",
    ".....KKKKKdWWWWWddddddddcccccccccccccccccccKKKKK.....",
    "...KKKKKdWWWWWdddddddddccccccccccccccccccccccKKKKK...",
    ".KKKKKdWWWWWdddddddddccccccccccccccccccccccccccKKKKK.",
    "KKKKdWWWWWdddddddddccccccccccccccccccccccccccccccKKKK",
    "KKdddWWWdddddddddccccccccccccccccccccccccccccccddccKK",
    "KKaddddddddddddccccccccccccccccccccccccccccccddccbaKK",
    "KKabbddddddddccccccccccccccccccccccccccccccddccbbbaKK",
    "KKaabbbbcddccccccccccccccccccccccccccccccddccbbbbaaKK",
    "KKKaaabbbbcddccccccccccccccccccccccccccddccbbbbaaaKKK",
    ".KKKKaaabbbbcddcccccccccccccccccccccdddccbbbbaaaKKKK.",
    "..KKKKKaaabbbbcddcccccccccccccccccddcccbbbbaaaKKKKK..",
    "....KKKKKaaabbbbcdddccccccccccccddcccbbbbaaaKKKKK....",
    "......KKKKKaaabbbbccddccccccccddcccbbbbaaaKKKKK......",
    "........KKKKKaaabbbbccddccccddcccbbbbaaaKKKKK........",
    "..........KKKKKaaabbbbccddddcccbbbbaaaKKKKK..........",
    "............KKKKKaaabbbbccaccbbbbaaaKKKKK............",
    "..............KKKKKaaabbbbabbbbaaaKKKKK..............",
    "................KKKKKaaabbabbaaaKKKKK................",
    "..................KKKKKaaaaaaaKKKKK..................",
    "....................KKKKKKKKKKKKK....................",
    "......................KKKKKKKKK......................"
  ] };

  const top = { x: -26, y: -14, rows: [
    ".......................KKKKKKK.......................",
    ".....................KKKKKKKKKKK.....................",
    "...................KKKKKzzzzzKKKKK...................",
    ".................KKKKKzzzzzzzzzKKKKK.................",
    "...............KKKKKzWWzzzzzzzzzzKKKKK...............",
    ".............KKKKKzWWzzzzzzzzzzzXXXKKKKK.............",
    "...........KKKKKzzzzzzzzzzzzzzXXXXzzXKKKKK...........",
    ".........KKKKKzWWzzzzzzzzzzzXXXXzzzzzzXKKKKK.........",
    ".......KKKKKzWWWWzzzzzzzzzXXXXXzzzzzzzzzXKKKKK.......",
    ".....KKKKKzWWWWWzzzzzzzzXXXXXXzzzzzzzzzXXXXKKKKK.....",
    "...KKKKKzWWWWWzzzzzzzzzXXXXXzzzzzzzzzzXXXXXXXKKKKK...",
    ".KKKKKzWWWWWzzzzzzzzzXXXXXXzzzzzzzzzXXXXXXXXXXXKKKKK.",
    "KKKKzWWWWWzzzzzzzzzXXXXXXXzzzzzzzzzXXXXXXXXXXXXXXKKKK",
    "KKzzzWWWzzzzzzzzzXXXXXXXzzzzzzzzzzXXXXXXXXXXXXXzzXXKK",
    "KKQzzzzzzzzzzzzXXXXXXXXzzzzzzzzzXXXXXXXXXXXXXzzXXZQKK",
    "KKQZZzzzzzzzzXXXXXXXXXzzzzzzzzzXXXXXXXXXXXXzzXXZZZQKK",
    "KKQQZZZZXzzXXXXXXXXXzzzzzzzzzzXXXXXXXXXXXzzXXZZZZQQKK",
    "KKKQQQZZZZXzzXXXXXXzzzzzzzzzXXXXXXXXXXXzzXXZZZZQQQKKK",
    ".KKKKQQQZZZZXzzXXXXXXXXzzzzXXXXXXXXXzzzXXZZZZQQQKKKK.",
    "..KKKKKQQQZZZZXzzXXXXXXXXXXXXXXXXXzzXXXZZZZQQQKKKKK..",
    "....KKKKKQQQZZZZXzzzXXXXXXXXXXXXzzXXXZZZZQQQKKKKK....",
    "......KKKKKQQQZZZZXXzzXXXXXXXXzzXXXZZZZQQQKKKKK......",
    "........KKKKKQQQZZZZWWzzXXXXzzXXXZZZZQQQKKKKK........",
    "..........KKKKKQQQZZZZWWzzzzXXXZZZZQQQKKKKK..........",
    "............KKKKKQQQZZZZWWQXXZZZZQQQKKKKK............",
    "..............KKKKKQQQZZZZQZZZZQQQKKKKK..............",
    "................KKKKKQQQZZQZZQQQKKKKK................",
    "..................KKKKKQQQQQQQKKKKK..................",
    "....................KKKKKKKKKKKKK....................",
    "......................KKKKKKKKK......................"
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
    const extend = pulse(t, 4, 18, 24, 40);
    const distance = 11 + Math.round(3 * extend);
    paint(back, 0, distance);
    paint(middle);
    paint(top, 0, -distance);
    if (t > 24 && t < 40) {
      const x = (t - 25) * 2 - 14;
      const y = -distance - 1;
      shine(x, y, (t < 29 || t > 36) ? 1 : 2);
    }
    return canvas;
  };
})();
return layerstack_16bit;
},
function(){
const externallink_16bit = (() => {
  // 外部リンク　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const box = { x: -24, y: -19, rows: [
    ".....KKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKK.......................",
    "...KKKaaaaaaaaaaaaaKK.......................",
    "..KKKaaWWWWWWWWddddKK.......................",
    ".KKKaadddddddddddddKK.......................",
    "KKKaaddddddddddddddKK.......................",
    "KKaadddddddddddddddKK.......................",
    "KKaWWddddddddddddddKK.......................",
    "KKaWWddddddddddddddKK.......................",
    "KKaWWddddddddKKKKKKKK.......................",
    "KKaWWdddddddKKKKKKKK........................",
    "KKaWWddddddKKK..............................",
    "KKaWWdddddKKK...............................",
    "KKaWWdddddKK................................",
    "KKaWWdddddKK................................",
    "KKaWWdddddKK................................",
    "KKadddddddKK................................",
    "KKadddddddKK................................",
    "KKadddddddKK................................",
    "KKadndddddKK................................",
    "KKadndddddKK................................",
    "KKadndddddKK................................",
    "KKadndddddKK................................",
    "KKadndddddKK......................KKKKKKKKK.",
    "KKadddddddKK.....................KKKKKKKKKKK",
    "KKadddddddKK.....................KKccccbbaKK",
    "KKadddddddKK.....................KKccccbbaKK",
    "KKadddddddKK.....................KKccccbbaKK",
    "KKadddddddKK.....................KKccccbbaKK",
    "KKadddddddKK.....................KKccccbbaKK",
    "KKadddddddKKK....................KKccccbbaKK",
    "KKacdddddddKKK..................KKKccccbbaKK",
    "KKaccdddddddKKKKKKKKKKKKKKKKKKKKKKcccccbbaKK",
    "KKacccdddddddKKKKKKKKKKKKKKKKKKKKccccccbbaKK",
    "KKabcccddddddddddddddddddddddddcccccccbbbaKK",
    "KKaabccccccccccccccccccccccccccbbbbbcbbbaaKK",
    "KKDaacccccccccccccccccccccccccccccccbbbaaDKK",
    "KKKDaccccccccccccccccccccccccccccccccbaaDKKK",
    ".KKKDaabccbbbbbbbbbbbbbbbbbbbbbbbbbbbaaDKKK.",
    "..KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const arrow = { x: -10, y: -22, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK",
    "........KKabdWWWWWWWWWWddddddddKK",
    "........KKabbWWWWWWWWWWdddddddcKK",
    "........KKabbddddddddddddddddccKK",
    "........KKaabbddddddddddddddcccKK",
    "........KKKaabdddddddddddddccccKK",
    ".........KKKKabddddddddddcccccbKK",
    "..........KKKKaadddddddccccddcbKK",
    "............KKKKabdddccccccddcbKK",
    "............KKKabdddcccccccddcbKK",
    "...........KKKabdddccccccccddcbKK",
    "..........KKKabdddcccccccccddcaKK",
    ".........KKKabdddccccccccccddcaKK",
    "........KKKabdddccccccbccccddcaKK",
    ".......KKKabdddccccccbabcccddbaKK",
    "......KKKacnddccccccbaaabccccbaKK",
    ".....KKKacnddccccccbaaaaabbccbaKK",
    "....KKKacnddccccccbaaaKaaabbcbaKK",
    "...KKKacnddccccccbaaaKKKaaabbbaKK",
    "..KKKacnddccccccbaaaKKKKKaaabbaKK",
    ".KKKacnddcccccbbaaaKKK.KKKaaabaKK",
    "KKKacnddcccccbbaaaKKK...KKKaaaaKK",
    "KKacnddcccccbbaaaKKK.....KKKKKKKK",
    "KKKaddcccccbbaaaKKK.......KKKKKK.",
    ".KKKacccccbbaaaKKK...............",
    "..KKKacccbbaaaKKK................",
    "...KKKacbbaaaKKK.................",
    "....KKKabaaaKKK..................",
    ".....KKKaaaKKK...................",
    "......KKKaKKK....................",
    ".......KKKKK.....................",
    "........KKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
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
    const t = frame % 44;
    const push = pulse(t, 2, 15, 18, 31);
    const step = 2 + Math.round(push * 4);
    paint(box);
    const gap = Math.round(2 * push);
    if (gap < 2) {
      for (let i = gap; i < 2; i++) {
        const x = -3 - i, y = 4 + i;
        stroke(x, -17, x, -11, 3, "K");
        stroke(11, y, 16, y, 3, "K");
        stroke(x - 2, -16, x - 2, -12, 1, "d");
        span(11, y + 2, 6, "c");
      }
    }
    paint(arrow, step, -step);
    return canvas;
  };
})();
return externallink_16bit;
},
function(){
const database_16bit = (() => {
  // データベース　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", C: "#def3ff",
    W: "#ffffff", Z: "#008695", X: "#16d9b2", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const cylinder = { x: -22, y: -12, rows: [
    "...............KKKKKKKKKKKKK.................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKKnnnnnnnnnddKKKKKKKKKKK.......",
    "....KKKKKnnnWWWWWWWnnnnnnnnnnnnndbKKKKKK.....",
    "..KKKKnnWWWWWWWWWWWddddddddnnnnnnnndbKKKKK...",
    ".KKKKnWWWWWWWddddddddddddddddddddnnnddbKKKK..",
    ".KKdnnWWWdddddddddddddddddddddddddddndddbKKK.",
    "KKKnnnnnddddcccccccccccccccccccccddddnddbbKKK",
    "KKddnnnddddddddddddddddddddddddddddddddddbbKK",
    "KKbddnnnddddddddddddddddddddddddddddddddbbbKK",
    "KKbdddnnndddddddddddddddddddddddddddddddbbbKK",
    "KKabbddddnnnddddddddddddddddddddddddCCbbbbaKK",
    "KKacbbbdddddddddnndddddddddddddddCCCbbbbbbaKK",
    "KKaccdbbbbdddddddddddddddddddddCCbbbbbbbbbaKK",
    "KKaccddnbbbbbbbbdddddddddddbbbbbbbbbbbbbbbaKK",
    "KKaccddnnndbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaccddnnndddcccccbbbbbbbbbcccbbbbbbbbbbbbaKK",
    "KKaccddnnndddcccccccccccccccccbbbKKKbbbbbbaKK",
    "KKaccddnnndddcccccccccccccccccbbKSSSKbbbbbaKK",
    "KKaccddnnndddcccccccccccccccccbbKSSSKbbbbbaKK",
    "KKabbddnnndddcccccccccccccccccbbKKKKKbbbbbaKK",
    "KKaabbbddddddcccccccccccccccccbbbKKKbbbaaaaKK",
    "KKKaaabbbddddcccccccccccccccccbbbbbbbaaaaaKKK",
    ".KKKaaaabbbddcccccccccccccccccbbbbbaaaaaaKKK.",
    "..KKKKaaaaabbbbbbbbcccccccccbbbbaaaaaaaKKKK..",
    "...KKKKKaaaaaaaaabbbbbbbbbaaaaaaaaaaaKKKKK...",
    ".....KKKKKKaaaaaaaaaaaaaaaaaaaaaaaKKKKKK.....",
    ".......KKKKKKKKKKKaaaaaaaaaKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".................KKKKKKKKKKK................."
  ] };

  const lid = { x: -22, y: -14, rows: [
    "................KKKKKKKKKKKK.................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKnnnnnnnnndKKKKKKKKKKK.......",
    ".....KKKKKKnnnnnCCCCCCCCCCCnnnnnddKKKKKK.....",
    "...KKKKKnnCCWWWWWWWWWWWWWWCCCCCCCnnddKKKKK...",
    "..KKKKnCCCWWWWWWWWWWWWWWWWCCCCCCCCCCnddKKKK..",
    ".KKKnnCCWWWWWCCCCCCCCCCCCCCCCCCCCCCCCnnddKKK.",
    "KKKnnCCCWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCnnddKKK",
    "KKdnnnCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCnnndddKK",
    "KKdnnnnCCCCCCCCCCCCCCCCCCCCCCCCCCCCCnnnndddKK",
    "KKddnnnnnnCCCCCCCCCCCCCCCCCCCCCCCnddnnnddddKK",
    "KKbdddnnnnnnnnnnCCCCCCCCCCCnnnddddnnndddddbKK",
    "KKKbddddnnnnnnnnnnnnnnnnnnnnddnnnnnddddddbKKK",
    ".KKKbbdddddnnnnnnnnnnnnnnnnnnnnndddddddbbKKK.",
    "..KKKKbbdddddddddnnnnnnnnndddddddddddbbKKKK..",
    "...KKKKKbbbdddddddddddddddddddddddbbbKKKKK...",
    ".....KKKKKKbbbbbbbdddddddddbbbbbbbKKKKKK.....",
    ".......KKKKKKKKKKKbbbbbbbbbKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".................KKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 36, 1, 1);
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
    const open = Math.round(3 * pulse(t, 7, 17, 26, 40));
    for (let level = 0; level < 3; level++) {
      const y = (1 - level) * 12 - (level === 2 ? open : 0);
      paint(cylinder, 0, y);
      if (level === 2) paint(lid, 0, y);
      const flash = pulse(t, level * 7 + 2, level * 7 + 7, level * 7 + 13, level * 7 + 20);
      disk(12, y + 7, 1, flash > .57 ? "X" : flash > 0 ? "Z" : "B");
      if (flash > .64) dot(12, y + 7, "W");
    }
    return canvas;
  };
})();
return database_16bit;
},
function(){
const seekbar_16bit = (() => {
  // 再生位置の変更　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const track = { x: -27, y: -8, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK....",
    "...KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK...",
    "..KKKDBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDKKK..",
    ".KKKDBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDKKK.",
    "KKKDBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDKKK",
    "KKDBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDKK",
    "KKDDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDDKK",
    "KKDDDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDDDKK",
    "KKKDDDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const played = { x: -24, y: -5, rows: [
    "....ddd....",
    "..dddnddd..",
    ".ddnnddddd.",
    "cdddddddddc",
    "cdddddddddc",
    "ccdddddddcc",
    "bcccdddcccb",
    ".bcccccccb.",
    ".bbbcccbbb.",
    "..bbbbbbb..",
    "....bbb...."
  ] };

  const thumb = { x: -14, y: -14, rows: [
    "...........KKKKKKK...........",
    "........KKKKKKKKKKKKK........",
    "......KKKKKKSSSSSKKKKKK......",
    ".....KKKKSSWWWWWASSSKKKK.....",
    "....KKKDCWWWWWWWWWCASDKKK....",
    "...KKKDWWWWWWWWWWWWWASDKKK...",
    "..KKKDWWWWWWWWWWWWWWWAADKKK..",
    "..KKDWWWWWWWWWWWWWWWWWAADKK..",
    ".KKKCWWWWWWWWWWWWWWWWWCASKKK.",
    ".KKDCWWWWWWWWWWWWWWWWWCAADKK.",
    ".KKDWWWWWWWWWWWWWWWWWWWAADKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWCAAKKK",
    "KKDCWWWWWWWWWWWWWWWWWWWCAADKK",
    "KKDCCWWWCWWWWWWWWWWWCWCCAADKK",
    "KKDACWWWWWWWWWWWWWWWWWCAAADKK",
    "KKDACWWWWCWWWWWWWWWCWWCAAADKK",
    "KKDDCCWWWWCCCWWWCCCWWCCAADDKK",
    "KKKDACCWWWWWWCCCWWWWCCAAADKKK",
    ".KKDSACCCWWWWWWWWWCCCAAASDKK.",
    ".KKDDAACCCCWWWWWCCCCAAAADDKK.",
    ".KKKDDAACCCCCCCCCCCCCAADDKKK.",
    "..KKDDDSAAACCCCCAACCCSDDDKK..",
    "..KKKDDDSAAAAAAAAAAASDDDKKK..",
    "...KKKDDDSSSAAAAASSSDDDKKK...",
    "....KKKDDDDDSSSSSDDDDDKKK....",
    ".....KKKKDDDDDDDDDDDKKKK.....",
    "......KKKKKKDDDDDKKKKKK......",
    "........KKKKKKKKKKKKK........",
    "...........KKKKKKK..........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const travel = pulse(t, 6, 23, 28, 50);
    const x = -5 + Math.round(17 * travel);
    const lift = Math.round(2 * pulse(t, 1, 6, 34, 46));
    paint(track);
    paint(played);
    for (let i = -19; i <= x; i++) {
      stroke(i, -5, i, 4, 1, "b");
      stroke(i, -5, i, 2, 1, "c");
      stroke(i, -4, i, 0, 1, "d");
      dot(i, -4, "n");
    }
    paint(thumb, x, -lift);
    return canvas;
  };
})();
return seekbar_16bit;
},
function(){
const resizecursor_16bit = (() => {
  // サイズ変更カーソル　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", A: "#accafa", C: "#def3ff",
    W: "#ffffff"
  };

  const upper = { x: -3, y: -24, rows: [
    "....................KKKKKK.",
    ".............KKKKKKKKKKKKKK",
    ".....KKKKKKKKKKKKKKKKBBBBKK",
    ".KKKKKKKKKKKKKBBBBBWWWWWAKK",
    "KKKKKKBBBWWWWWWWWWWWWWWCAKK",
    "KKBWWWWWWWWWWWWWWWWWWWCCAKK",
    "KKKBWWWWWWWWWWWWWWWWWCCCAKK",
    ".KKKBBWWWWWWWWWWWWWCCCCABKK",
    "..KKKBBWWWWWWWWWWWCCCCCAKKK",
    "...KKKKBBWWWWWWWWCCCCCCAKK.",
    "....KKKKBBBWWWWWCCCCCCCAKK.",
    "......KKKBCCWWWCCCCCCCCAKK.",
    ".....KKKBCCWWWCCCCCCCCCAKK.",
    "....KKKBCCWWWCCCCCCCCCCBKK.",
    "...KKKBCCWWWCCCCCCCCCCCBKK.",
    "..KKKBCCWWWCCCCCACCCCCABKK.",
    ".KKKBCCWWWCCCCCAAACCCCABKK.",
    ".KKBAACWWCCCCCABAAAACCABKK.",
    ".KKKBAACCCCCAABBBAAAACABKK.",
    "..KKKBAACCCAABBBKBAAAABKKK.",
    "...KKKBAACAABBBKKKBAAABKK..",
    "....KKKBAAABBBKKKKKBAABKK..",
    ".....KKKBABBBKKK.KKKBABKK..",
    "......KKKBBBKKK...KKKBBKK..",
    ".......KKKBKKK.....KKKBKK..",
    "........KKKKK.......KKKKK..",
    ".........KKK.........KKK..."
  ] };

  const lower = { x: -23, y: -2, rows: [
    "...KKK.........KKK.........",
    "..KKKKK.......KKKKK........",
    "..KKBKKK.....KKKBKKK.......",
    "..KKWBKKK...KKKBWBKKK......",
    "..KKWWWKKK.KKKBWWWBKKK.....",
    "..KKWWWBKKKKKBWWWWWBKKK....",
    "..KKWWWWBKKKBWWWWWWWAKKK...",
    ".KKKWWWWWBKBWWWWWWWCCAKKK..",
    ".KKBWWWWWWBWWWWWWWCCAAAKKK.",
    ".KKAWWWWWWWWWWWWCCCCAABBKK.",
    ".KKAWWWWWWWWWWWCCCCAABBKKK.",
    ".KKWWWWWWWWWWWCCCCAABBKKK..",
    ".KKWWWWWWWWWWCCCCAAABKKK...",
    ".KKWWWWWWWWCCCCCCAABKKK....",
    ".KKWWWWWWWCCCCCCAABKKK.....",
    ".KKWWWWWWCCCCCCCCBKKK......",
    ".KKWWWWCCCCCCCCCCCBKKKK....",
    ".KKWWWCCCCCCCCCCCCCBKKKK...",
    "KKKWWWCCCCCCCCCCCCCCBBKKK..",
    "KKACWWCCCCCCCCCCCAAAABBKKK.",
    "KKACCCCCCCCCAAAAAAAAAABBKKK",
    "KKACCCAAAAAAAAAAAABBBBBBBKK",
    "KKAAAAAAAAAABBBBBBBBBKKKKKK",
    "KKAAAABBBBBBBBKKKKKKKKKKKK.",
    "KKBBBBKKKKKKKKKKKKKKKK.....",
    "KKKKKKKKKKKKKKK............",
    ".KKKKKK...................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const extension = 2.35 * pulse(t, 4, 18, 22, 38);
    const shift = Math.round(extension);
    paint(upper, shift, -shift);
    paint(lower, -shift, shift);
    const d = 7 + shift;
    for (let j = -d - 6; j <= d + 6; j++) {
      for (let i = -d - 6; i <= d + 6; i++) {
        if (Math.abs(i - j) > d * 2) continue;
        const shade = i + j;
        if (Math.abs(shade) <= 9) dot(i, j, Math.abs(shade) >= 7 ? "K" : shade < -3 ? "W" : shade < 3 ? "C" : "A");
      }
    }
    return canvas;
  };
})();
return resizecursor_16bit;
},
function(){
const micoff_16bit = (() => {
  // マイクをオフ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", M: "#871742",
    R: "#fa3447", P: "#ff8a79", X: "#16d9b2", z: "#87ffe6"
  };

  const mic = { x: -21, y: -11, rows: [
    "..KKKKKKK.........................KKKKKKK..",
    ".KKKKKKKKK.......................KKKKKKKKK.",
    "KKKBAABBKKK.....................KKKBABBBKKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKBAAAABBKK.....................KKBAAABBBKK",
    "KKDBAABBDKK.....................KKDBABBBDKK",
    "KKDSCCCCDKK.....................KKDCCCCSDKK",
    "KKDSCCCCSKKK...................KKKSCCCCSDKK",
    "KKDSCCCCCDKK...................KKDCCCCCSDKK",
    "KKDSSCCCCSKKK.................KKKSCCCCSSDKK",
    "KKDDSCCCCCDKK.................KKDCCCCCSDDKK",
    "KKKDSSCCCCCKKK...............KKKCCCCCSSDKKK",
    ".KKDDSCCCCCSKKK...KKKKKKK...KKKSCCCCCSDDKK.",
    ".KKKDSSCCCCCCKKKKKKKKKKKKKKKKKCCCCCCSSDKKK.",
    "..KKDDSSCCCCCCKKKKKDBBBDKKKKKCCCCCCSSDDKK..",
    "..KKKDDSSCCCCCCCKKDCCCCCDKKCCCCCCCSSDDKKK..",
    "...KKKDDSSCCCCCCCCCAAAABCCCCCCCCCSSDDKKK...",
    "....KKKDDSSCCCCCCCCCCCCCCCCCCCCCSSDDKKK....",
    ".....KKKDDSSSCCCCCCCCCCCCCCCCCSSSDDKKK.....",
    "......KKKDDSSSSSCCCCCCCCCCCSSSSSDDKKK......",
    ".......KKKDDDSSSSSSSSSSSSSSSSSDDDKKK.......",
    "........KKKDDDDDSSSSSSSSSSSDDDDDKKK........",
    ".........KKKKDDDDDDDDDDDDDDDDDKKKK.........",
    "..........KKKKKKDDDDDDDDDDDKKKKKK..........",
    "............KKKKKKDAAAABDKKKKKK............",
    "...........KKKKKKKDAAAABDKKKKKKK...........",
    "..........KKKBBBBBBBBBBBBBBBBBKKK..........",
    ".........KKKBWWWWWWWAAAAAAAAAABKKK.........",
    ".........KKDSSSSSSSSSSSSSSSSSSBDKK.........",
    ".........KKDBSSSSSSSSSSSSSSSSBBDKK.........",
    ".........KKKDBBBBBBBBBBBBBBBBBDKKK.........",
    "..........KKKDDDDDDDDDDDDDDDDDKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKK............"
  ] };

  const capsule = { x: -12, y: -26, rows: [
    "........KKKKKKKKK........",
    ".......KKKKKKKKKKK.......",
    "......KKKSSSSSSDKKK......",
    ".....KKKSSAAAASSDKKK.....",
    "....KKKSSACAAAASSDKKK....",
    "...KKKSSWWCCAAAASSDKKK...",
    "..KKKSSWWWCCCAAAASSDKKK..",
    ".KKKSSWWWCCCCCAAAASSDKKK.",
    "KKKSSWWWCCCBBBBBBBBBSDKKK",
    "KKBSAWWCCCCBBBBBBBBBSBDKK",
    "KKBSACCCCCCCCCCCAAAASBDKK",
    "KKBSWWCCCCCCCCCCAAAASBDKK",
    "KKBSWWCCCCCBBBBBBBBBSBDKK",
    "KKBSWWCCCCCBBBBBBBBBSBDKK",
    "KKBSWWCCCCCCCCCCAAAASBDKK",
    "KKBSWWCCCCCCCCCCAAAASBDKK",
    "KKBSWWCCCCDDDDDCAAAASBDKK",
    "KKBSWWCCCDDDDDDDAAAASBDKK",
    "KKBSWWCCDDDDDDDDDAAASBDKK",
    "KKBSWWCCDDDDDDDDDAAASBDKK",
    "KKBSACCCCDDDDDDDAAAASBDKK",
    "KKBSACCCCCDDDDDCAAAASBDKK",
    "KKBSSACCCCCCCCCAAAASSBDKK",
    "KKBBSSACCCCCCCAAAASSBBDKK",
    "KKDBBSSSSSSSSSSSSSSBBDDKK",
    "KKDDBBSSSSSSSSSSSSBBDDDKK",
    "KKKDDBBSSACAAAASSBBDDDKKK",
    ".KKKDDBBSSAAAASSBBDDDKKK.",
    "..KKKDDBBSSSSSSBBDDDKKK..",
    "...KKKDDBBBBBBBBDDDKKK...",
    "....KKKDDBBBBBBDDDKKK....",
    ".....KKKDDDDDDDDDKKK.....",
    "......KKKDDDDDDDKKK......",
    ".......KKKKKKKKKKK.......",
    "........KKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const mute = pulse(t, 3, 17, 28, 43);
    paint(mic);
    paint(capsule);
    span(-2, -8, 5, mute > .6 ? "B" : "X");
    span(-2, -7, 5, mute > .6 ? "D" : "z");
    const end = 15 + Math.round(7 * mute);
    for (const [radius, shade, offset] of [[4, "K", 0], [3, "M", 0], [2, "R", -1]]) {
      for (let x = -end; x <= end; x++) disk(x, -x + offset, radius, shade);
    }
    stroke(-end, end - 3, end - 1, -end - 2, 1, "P");
    stroke(end - 7, -end + 4, end - 3, -end, 1, "W");
    return canvas;
  };
})();
return micoff_16bit;
},
function(){
const contrastadjust_16bit = (() => {
  // コントラスト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", a: "#15204a",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const rim = { x: -26, y: -27, rows: [
    "......................KKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKcccccccKKKKKKKK...............",
    ".............KKKKnnnnndddddddcccccKKKKKK.............",
    "............KKKnnnnnnndddddddddddcccbKKKK............",
    "..........KKKnnnnnnnnndddddddddddddcccbKKKK..........",
    ".........KKKnnnnnnnndddddddddddddddddcccKKKK.........",
    "........KKKnnnnnnnddddddaaaaaddddddddddccbKKK........",
    ".......KKKnnWnnnddddaaaaBBBBBaaaadddddddccbKKK.......",
    "......KKKnnWWnnddaaaBBBBBBBBBBBBBaaadddddccbKKK......",
    ".....KKKnnWWnnddaaBBBBBBBBBBBBBBBBBaadddddccbKKK.....",
    ".....KKnnWWnndaaBBBBBBBBBBBBBBBBBBBBBaaddddccbKK.....",
    "....KKKnWWnndaBBBBBBBBBBBBBBBBBBBBBBBBBaddddccKKK....",
    "...KKKnnWnndaBBBBBBBBBBBBBBBBBBBBBBBBBBBadddccbKKK...",
    "...KKbnWWndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadddccbKK...",
    "..KKKnWWndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccbKKK..",
    "..KKbnWnndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadddccbKK..",
    "..KKnnWndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccbKK..",
    ".KKKnnnnaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccKKK.",
    ".KKbnnndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccbKK.",
    ".KKnnnndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccbKK.",
    ".KKnnnnaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK.",
    "KKKnnnnaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccKKK",
    "KKbnnndaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaddccbKK",
    "KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK",
    "KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK",
    "KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK",
    "KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK",
    "KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK",
    "KKbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaccbbKK",
    "KKDbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaccbDKK",
    "KKKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKKK",
    ".KKbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbKK.",
    ".KKbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaccbbKK.",
    ".KKDbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadccbDKK.",
    ".KKKbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBacddbKKK.",
    "..KKbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBacdbbKK..",
    "..KKDbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBacddbDKK..",
    "..KKKbbdddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBadcdbbKKK..",
    "...KKDbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBacddbDKK...",
    "...KKKDbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBacddbDKKK...",
    "....KKKbbbddaBBBBBBBBBBBBBBBBBBBBBBBBBBBaccdbbKKK....",
    ".....KKDbbbddaBBBBBBBBBBBBBBBBBBBBBBBBBaccdbbDKK.....",
    ".....KKKDbbbddaaBBBBBBBBBBBBBBBBBBBBBaaccddbDKKK.....",
    "......KKKDbbbcddaaBBBBBBBBBBBBBBBBBaaccddbbDKKK......",
    ".......KKKDbbbbcdaaaBBBBBBBBBBBBBaaaccddbbDKKK.......",
    "........KKKDDbbbbcddaaaaBBBBBaaaacccdddbDDKKK........",
    ".........KKKKDbbbbbcccddaaaaacccccdddbbDKKKK.........",
    "..........KKKKDDbbbbbbbcccccccbddddbbDDKKKK..........",
    "............KKKKDDDbbbbbbbbbbbddbbDDDKKKK............",
    ".............KKKKKKDDDDbbbbbbbDDDDKKKKKK.............",
    "...............KKKKKKKKDDDDDDDKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const beat = Math.sin(t * Math.PI / 30);
    const split = Math.round(4 * beat);
    const tone = Math.abs(beat);
    paint(rim);
    for (let y = -19; y <= 19; y++) {
      const r = Math.floor(Math.sqrt(371 - y * y));
      for (let x = -r; x <= r; x++) {
        let color = tone > .38 ? "W" : "C";
        if (x < split && x * x + (y + 3) ** 2 > 292) color = tone > .58 ? "C" : "A";
        if (x === split) color = "D";
        if (x > split) color = tone > .58 ? "a" : "B";
        if (x > split && y < -8 && x * x + y * y < 281) color = tone > .58 ? "B" : "S";
        if (x > split && x * x + y * y > 312) color = "D";
        dot(x, y, color);
      }
    }
    return canvas;
  };
})();
return contrastadjust_16bit;
},
function(){
const scrollbar_16bit = (() => {
  // 縦スクロール　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const rail = { x: -13, y: -27, rows: [
    ".....KKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSSSSSKKK...",
    "..KKKSCCCCCCCCWWWWWWWSKKK..",
    ".KKKSACCCCCCCcCCCCCCCSSKKK.",
    "KKKSACCCCCCCcccCCCCCCCSSKKK",
    "KKBAWWCCCCCcddccCCCCCCCSBKK",
    "KKBAWWCCCCacddcccCCCCCCSBKK",
    "KKBAWWCCCCcccccccCCCCCCSBKK",
    "KKBAWWCCCcccccccccCCCCCSBKK",
    "KKBAWWCCcccccccccccCCCCSBKK",
    "KKBAWWCaaaaaaaaaaaaaCCCSBKK",
    "KKBAWWCCCCCCCCCCCCCCCCCSBKK",
    "KKBAWWSSSSSSSSSSSSSSSCCSBKK",
    "KKBAWWCCSSSSSSSSSSSCCCCSBKK",
    "KKBAWWCSSAAAAAAAAASSCCCSBKK",
    "KKBAWWSCCCCCCCCCCCCSSCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSCCCCCCCCCCCCASCCSBKK",
    "KKBAWWSSAAAAAAAAAAASSCCSBKK",
    "KKBAWWCSSAAAAAAAAASSCCCSBKK",
    "KKBAWWCCSSSSSSSSSSSCCCCSBKK",
    "KKBAWWWWWWWWWWWWWWWWWCCSBKK",
    "KKBAWWCCCCCCCCCCCCCCCCCSBKK",
    "KKBAWWCaccddddcccccaCCCSBKK",
    "KKBAWWCCacddddccccaCCCCSBKK",
    "KKBAWWCCCacccccccaCCCCCSBKK",
    "KKBACCCCCCacccccaCCCCCCSBKK",
    "KKBACCCCCCaacccaaCCCCCCSBKK",
    "KKBSACCCCCCaacaaCCCCCCSSBKK",
    "KKKBSACCCCCCaaaCCCCCCSSBKKK",
    ".KKKBSAAAAAAAaAAAAAASSBKKK.",
    "..KKKBSSSSSSSSSSSSSSSBKKK..",
    "...KKKBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKK....."
  ] };

  const grip = { x: -8, y: -7, rows: [
    "....KKKKKKKKK....",
    "...KbbbbbbbbbK...",
    "..KbWWWWnddddbK..",
    ".KbcWWWWcccccbbK.",
    "KacdddddddddccbaK",
    "KacdddddddddccbaK",
    "KaccccccccccccbaK",
    "KaccbbbbbbbbbcbaK",
    "KaccbbbbbbbbbcbaK",
    "KaccdddddddddcbaK",
    "KabccccccccccbbaK",
    ".KabccccccccbbaK.",
    "..KabbbbbbbbbaK..",
    "...KaaaaaaaaaK...",
    "....KKKKKKKKK...."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const descend = pulse(t, 5, 25, 36, 56);
    const y = Math.round(13 * descend) - 6;
    paint(rail);
    paint(grip, 0, y);
    if (t <= 8 || t >= 57) {
      span(-3, 17, 7, "n");
      span(-1, 18, 3, "d");
    }
    if (t >= 29 && t <= 38) {
      span(-2, -19, 5, "d");
      span(-3, -18, 7, "n");
    }
    return canvas;
  };
})();
return scrollbar_16bit;
},
function(){
const marqueeselect_16bit = (() => {
  // 範囲選択　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", A: "#accafa",
    C: "#def3ff", W: "#ffffff", b: "#1252ba", c: "#108cf1",
    d: "#40cdff"
  };

  const handle = { x: -7, y: -7, rows: [
    "..KKKKKKKKKKK..",
    ".KDBBBBBBBBBDK.",
    "KDWWWWWCCCCCCDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAWWWWWWWWABDK",
    "KDAACCCCCCCCBDK",
    "KDBAAAAAAAABBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    "..KKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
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
    const grow = pulse(t, 3, 21, 29, 50);
    const x0 = -21, y0 = -16;
    const width = 41 + Math.round(5 * grow);
    const height = 27 + Math.round(7 * grow);
    const total = (width + height) * 2;
    const step = t / 28;
    for (const [w, color] of [[7, "K"], [4, "b"], [3, "c"], [1, "d"]]) {
      for (let i = 0; i < total; i++) {
        if ((10 * i / total + step) % 1 >= .42) continue;
        const along = i < width + height ? i : i - width - height;
        const u = Math.min(width, along);
        const v = Math.max(0, along - width);
        const x = x0 + (i < width + height ? u : width - u);
        const y = y0 + (i < width + height ? v : height - v);
        stroke(x, y, x, y, w, color);
      }
    }
    paint(handle, x0 + width, y0 + height);
    return canvas;
  };
})();
return marqueeselect_16bit;
},
function(){
const faceunlock_16bit = (() => {
  // 顔認証　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    W: "#ffffff", V: "#124135", X: "#16d9b2", z: "#87ffe6",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  const face = { x: -12, y: -7, rows: [
    "............KK...........",
    "...........KBBK..........",
    "...........KSBK..........",
    "...........KSBK..........",
    "...........KSBK..........",
    "...........KSBK..........",
    "...........KSBK..........",
    "...........KSBK..........",
    ".........KKKSBK..........",
    "........KBBBBBK..........",
    "........KBBBBBK..........",
    ".........KKKKK...........",
    ".........................",
    ".KKKK...............KKKK.",
    "KBBBBK.............KBBBBK",
    "KBBSBK.............KBSBBK",
    "KBBSSBKK.........KKBSSBBK",
    ".KBBSSSBKK.....KKBSSSBBK.",
    ".KBBBBSSSBKKKKKBSSSBBBBK.",
    "..KBBBBBSSSSSSSSSBBBBBK..",
    "...KKBBBBBBBBBBBBBBBKK...",
    ".....KKBBBBBBBBBBBKK.....",
    ".......KKKKKKKKKKK......."
  ] };

  const eyes = { x: -14, y: -10, rows: [
    "..KKK...................KKK..",
    ".KDDDK.................KDDDK.",
    "KDWWDDK...............KDWWDDK",
    "KDWWDDK...............KDWWDDK",
    "KDDDDDK...............KDDDDDK",
    "KDDDDDK...............KDDDDDK",
    "KDBBBDK...............KDBBBDK",
    "KDBBBDK...............KDBBBDK",
    ".KDDDK.................KDDDK.",
    "..KKK...................KKK.."
  ] };

  const lids = { x: -15, y: -6, rows: [
    ".KK....KK..............KK....KK.",
    "KBBKKKKBBK............KBBKKKKBBK",
    "KBBBBBBBBK............KBBBBBBBBK",
    ".KBBBBBBK..............KBBBBBBK.",
    "..KKBBKK................KKBBKK..",
    "....KK....................KK...."
  ] };

  const brackets = { x: -26, y: -26, rows: [
    "......KKKKKKKKKKK...................KKKKKKKKKKK......",
    ".....KKKKKKKKKKKKK.................KKKKKKKKKKKKK.....",
    "....KKKaaaaaaaaaKKK...............KKKaaaaaaaaaKKK....",
    "...KKKaacccccccaaKKK.............KKKaacccccccaaKKK...",
    "..KKKaacdddddddcaaKK.............KKaacdddddddcaaKKK..",
    ".KKKaacccccccccccaKK.............KKacccccccccccaaKKK.",
    "KKKaacccccccccccaaKK.............KKaacccccccccccaaKKK",
    "KKaacccccccccccaaKKK.............KKKaacccccccccccaaKK",
    "KKacccccaaaaaaaaKKK...............KKKaaaaaaaacccccaKK",
    "KKacncccaKKKKKKKKK.................KKKKKKKKKacncccaKK",
    "KKacncccaKKKKKKKK...................KKKKKKKKacncccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacccccaKK...............................KKacccccaKK",
    "KKaacccaaKK...............................KKaacccaaKK",
    "KKKaacaaKKK...............................KKKaacaaKKK",
    ".KKKaaaKKK.................................KKKaaaKKK.",
    "..KKKKKKK...................................KKKKKKK..",
    "...KKKKK.....................................KKKKK...",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    "...KKKKK.....................................KKKKK...",
    "..KKKKKKK...................................KKKKKKK..",
    ".KKKaaaKKK.................................KKKaaaKKK.",
    "KKKaacaaKKK...............................KKKaacaaKKK",
    "KKaacccaaKK...............................KKaacccaaKK",
    "KKacccccaKK...............................KKacccccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacncccaKK...............................KKacncccaKK",
    "KKacncccaKKKKKKKK...................KKKKKKKKacncccaKK",
    "KKacncccaKKKKKKKKK.................KKKKKKKKKacncccaKK",
    "KKacccccaaaaaaaaKKK...............KKKaaaaaaaacccccaKK",
    "KKaacccccccccccaaKKK.............KKKaacccccccccccaaKK",
    "KKKaacccdddddddcaaKK.............KKaacdddddddcccaaKKK",
    ".KKKaacccccccccccaKK.............KKacccccccccccaaKKK.",
    "..KKKaacccccccccaaKK.............KKaacccccccccaaKKK..",
    "...KKKaacccccccaaKKK.............KKKaacccccccaaKKK...",
    "....KKKaaaaaaaaaKKK...............KKKaaaaaaaaaKKK....",
    ".....KKKKKKKKKKKKK.................KKKKKKKKKKKKK.....",
    "......KKKKKKKKKKK...................KKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 60;
    const approved = t >= 34 && t <= 51;
    const ok = {a: "V", c: "X", d: "z", n: "W"};
    brackets.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        dot(brackets.x + i, brackets.y + j, (approved && ok[c]) || c);
      }
    });
    paint(face);
    paint(t >= 6 && t <= 8 ? lids : eyes);
    if (t >= 11 && t <= 33) {
      const y = -18 + Math.round(36 * (t - 11) / 22);
      span(-18, y - 1, 37, "b");
      span(-18, y, 37, "d");
      span(-17, y + 1, 35, "n");
      span(-15, y, 31, "W");
    }
    return canvas;
  };
})();
return faceunlock_16bit;
}
]);
