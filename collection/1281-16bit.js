window.pixelBatch("1281-16bit",[
function(){
const hamster_plain_16bit = (() => {
  // ハムスター　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", C: "#ebd9d4", W: "#fffefa", M: "#7e1933",
    P: "#fb8371", H: "#77422d", J: "#aa4920", O: "#d96c26",
    T: "#fa9c37", I: "#ffce71", F: "#fff1c6", p: "#ffb79e"
  };

  const haunch = { x: -1, y: 17, rows: [
    ".............KKKKKKKKKK...........................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.................",
    ".......KKKKKKKITTTITTOKKKKKKKKKKKKKK..............",
    "......KKKKITTTTTTTIIIIITTOKOOOOOKKKKKK............",
    ".....KKKTTTTTTTTTTIIIIIIOOOOOOOOOOOKKKK...........",
    "....KKKTTTTTTTTTTTIIIIOOOOOOOOOOOOOOOKKK..........",
    "...KKKITTTTTTTTTTTIIIOOOOOOOOOOOOOOOOOKKK.........",
    "...KKITTTTTTTTTTTTTIOOOOOOOCCCCCOOOOOOOKKK........",
    "..KKKITTTTTTTTTTTTTOOOOOCCCCCCCCCCCOOOOOKK........",
    "..KKITTTTTTTTTTTTTTOOOCCCCCCWWWWWCCCCOOOKKK.......",
    ".KKKITTTTTTTTTTTTTOOOCCCCCWWWWWWWWWCCCOOOKKK......",
    ".KKITTTTTTTTTTTTTOOOCCCCWWWWWWWWWWWWWCCOOOKKKKK...",
    ".KKITTTTTTTTTTTTTOOCCCCWWWWWWWWWWWWWWWCCOOKKKKKK..",
    "KKKTTTTTTTTTTTTTTOOCCCWWWWWWWWWWWWWWWWWCOCCpppKKK.",
    "KKTITTTTTIIIIITTTOCCCCWWWWWWWWWWWWWWWWWCCCpppppKKK",
    "KKTITTTIIIIIIIIIOOCCCWWWWWWWWWWWWWWWWWWCCpppFFppKK",
    "KKTTITIIIIIIIIIIOOCCCWWWWWWWWWWWWWWWWWCCCpppFFppKK",
    "KKTTIIIIIIIIIIIIOCCCWWWWWWWWWWWWWWWWWWCCCpppppppKK",
    "KKTTIIIIIIIIIIIIOCCCWWWWWWWWWWWWWWWWWWCCCCpppppKKK",
    "KKOTIIIIIIIIIIIIOCCCWWWWWWWWWWWWWWWWWWHCCCCpppHKK.",
    "KKKTIIIIIIIIIIIIICCCWWWWWWWWWWWWWWWWWWWHCCCCCHKKK.",
    ".KKTTIIIIIIIIIIIICCCWWWWWWWWWWWWWWWWWWWHHCCCHHKK..",
    ".KKTTTIIIIIIIIIIIOCCCWWWWWWWWWWWWWWWWWWWHHHHHKKK..",
    ".KKOTTTIIIIIIIIITOCCCWWWWWWWWWWWWWWWWWWWCHHHKKK...",
    ".KKKTTTTTIIIIITTTFFCCCWWWFWWWWWWWWWWWWWCCKKKKK....",
    "..KKOTTTTTTTTTTTFFFFFFWWFFWWWWWWWWWWWWWCKKKKK.....",
    "..KKOOTTTTTTTTTTFFFFFFFFFFWWWWWWWWWWWWCCKK........",
    "..KKKOOTTTTTTTTFFFFFFFFFFFFWWWWWWWWWWCCKKKKK......",
    "...KKKOOOTTTTTTFFFHHHHHFFFFWWWWWWWWCHHHHHKKKK.....",
    "....KKKJOOOOTTFFHHHpppppHFFCWWWWWCHHHpppppHKKK....",
    ".....KKKKOOOOOOHHpppppFFFpFCCCCCCHHpppppFFFpKKK...",
    "......KKKKJJJOHHppppppFFFppCCCCCHHppppppFFFppKK...",
    "........KKKKKKJHHppPppppppKKKKKKKHHppPppppppKKK...",
    ".........KKKKKKKHHHPppppHKKKKKKKKKHHHPppppHKKK....",
    ".............KKKKKHHHHHKKKK.....KKKKHHHHHKKKK.....",
    "...............KKKKKKKKKKK.......KKKKKKKKKKK......",
    ".................KKKKKKK...........KKKKKKK........"
  ] };

  const face = { x: 2, y: -2, rows: [
    ".......KKKKKK...................KKKKKKK..........",
    "....KKKKKKKKKKKK..............KKKKKKKKKKK........",
    "...KKKKKIIITKKKKK...KKK......KKKKJTTTJKKKK.......",
    "..KKKIIIIIIIIITKKKKKKKKKKKKKKKKTTTTTTTTTKKK......",
    ".KKKIIIIIIIIIIITKKKKKIKKKKKKKKTTTTHHHTTTTKKK.....",
    ".KKIIIIIIHHHIIIITOKKKIIITTTTIITTHHHpppHTTTKKK....",
    ".KKIIIIHHHHHHHIITTOTIIIIIIIIIITTTHpppppHTTJKK....",
    "KKKIIIHHHPPPHHHITTOOIIIIIIIIITTTTTTTppppTTJKKK...",
    "KKIIIHHPPPPPPPHHITOOIIIIIIIIITTTTTTTTppppTTJKK...",
    "KKIIIHPPPpppPPPHITTOTTTIIIIIIIIIITTTTTTppTTJKK...",
    "KKIIHHPPpppppPPHHTTOOTIIIIIIIIIIFTTTTTTTpTTJKK...",
    "KKTIHPPpppppppPPHTTOOTIIIIIIIIIIFFFTTTTTTTJKKK...",
    "KKOIHPpppppppppPHTOOOTTTTTIIIIITFFFFFTTTTTJKK....",
    "KKKIIPpppppppppPTTOOTTTTTTTIIITTFFFFFTTTTTTKK....",
    ".KKTIHpppppppppHTTOOTTTTTTTTTTTFFFFFFTTTTTTKKK...",
    ".KKOTIPppppTppPTTOTOTTTTTTTTTTTFFFFFFTTTTTTTKK...",
    ".KKKOTTPppTTTTTTTTTTTTTTTTTTTTTFFFFFFTTTTTTTKK...",
    "..KKKOTTTTTTTTTTTTTTTTTTTTTTTTTFFFFFFTTTTTTTKKK..",
    "..KKKOTOTTTTTTTTTTTTTTTTTTTTTTTFFFFFFFTTTTTTTKK..",
    "..KKOOTTTTTTTTTTTTTTTTTTTTTTTTFFFFFFFFTTTTTTTKK..",
    "..KKOOTTTTTTTTTTTTTTTTTTTTTTTTFFFFFFWWWWWTTTTKK..",
    "..KKOOTTTTTTTTTTTTTTTTTTTTTTTFFFFFFWWWWWWWWTTKK..",
    "..KKOOTTTTTTTTTTTTTTTTTTTTTTTFFFFFFFFFWWWWWWTKK..",
    "..KKOOOTTTTTTTTTTTTTTTTTCCWWFFFFFFFFFFFWWWWWWKKK.",
    "..KKJOOTTTTTTTTTTTTCCWWWWWWFFFFFFFFFFFFFWWWWWWKK.",
    "..KKKOOTTTTTTTTTCCCWWWWWWWWFFFFFFFFFFFFFWWWWWWKKK",
    "...KKOOOTTTTTTTCCWWWWWWWWWWFFFFFFFFFFFFFWWWWWWWKK",
    "...KKJOOTTTTTCCCWWWWWWWWWWWWFFFFFFFFFFFWWWpppWWKK",
    "...KKKOOOTTTCCCWWWWWWWWWWWWWWFFFFFFFHFWWWpppppWKK",
    "....KKJOOOTTCCWWWWWWWWWWWWWWWWCWFFFWHWWWWWpppWCKK",
    "....KKKJOOOCCCWWWWWWWWWWWWWWWWWWWWWWHWWWWWWWWWKKK",
    ".....KKKJOOCCCWWWWWWWWWWWWWWWWWHHWWHWHWWHWWWWCKK.",
    "......KKKJOCCCCWWWWWWWWWWWWWWWWWCHHWWWHHWWWWCKKK.",
    ".......KKKJOCCCCWWWWWWWWWWWWWWWWWCWWWWWWWWWCKKK..",
    "........KKKJCCCCCWWWWWWWWWWWWWWWWWCCWWWWWCCKKK...",
    ".........KKKJCCCCCCWWWWWWWWWWWWWWWWWCCCCCCKKK....",
    "..........KKKKJCCCCCCWWWWWWWWWWWWWWWWWCCKKKK.....",
    "...........KKKKKCCCCCCCCCCWWWWWWWCCCCCCKKKK......",
    ".............KKKKKKCCCCCCCCCCCCCCCCCKKKKK........",
    "...............KKKKKKKKKCCCCCCCKKKKKKKKK.........",
    "..................KKKKKKKKKKKKKKKKKKK............",
    ".......................KKKKKKKKK................."
  ] };

  const cheek = { x: 5, y: 17, rows: [
    ".........FFFFFFF.........",
    ".......KKFFFFFFFKK.......",
    ".....KKFFFFFFFFFFFKK.....",
    "....KFFFFFFFFFFFFFFFK....",
    "...KWFFFFFFFFFFFFFFFWK...",
    "..KWWWFFFFFFFFFFFFFWWWK..",
    ".KWWWWFFFFFFFWWWFFFFWWWK.",
    ".KWWWWWFFFFWpppWWWWWWWWK.",
    "KWHHHWWFFWpppppppWWWWWWWK",
    "KWWWWHHHWpppPPppppWWWWWWK",
    "KWWWWWWWWWpppppppWWWWWWWK",
    "KCWWWWWWWWWWpppWWWWWWWWCK",
    ".KWWWHHHWWWWWWWWWWWWWWWK.",
    ".KHHHWWWWWWWWWWWWWWWWWCK.",
    ".KCCWWWWWWWWWWWWWWWWWCCK.",
    "..KCCWWWWWWWWWWWWWWWCCK..",
    "...KCCCWWWWWWWWWWWCCCK...",
    "....KCCCCCWWWWWCCCCCK....",
    ".....KKCCCCCCCCCCCKK.....",
    ".......KKKCCCCCKKK.......",
    "..........KKKKK.........."
  ] };

  const eyes = { x: 23, y: 14, rows: [
    "...................KKK.",
    "..................KKWWK",
    ".KKKKK............KKWWK",
    "KKKKWWK...........KKKKK",
    "KKKKWWK...........KKKKK",
    "KKKKKKK...........KKKKK",
    "KKKKKKK...........KJJJK",
    "KCKKKKK............KKK.",
    "KKKKKKK................",
    "KJJJJJK................",
    ".KKKKK................."
  ] };

  const closed = { x: 23, y: 16, rows: [
    "....................KK..",
    "...................KKKK.",
    "..................KKKKKK",
    "...KK.............KK..KK",
    ".KKKKKK.................",
    "KKKKKKKK................",
    "KK....KK................"
  ] };

  const snout = { x: 35, y: 23, rows: [
    "HpppMMH",
    "HMMMMMH",
    "HHHHHH.",
    ".HHHH..",
    "...H..."
  ] };

  const paw = { x: 19, y: 31, rows: [
    "...........KKK....",
    "......KKKKKpppKK..",
    "...KKKIFFppFFFppK.",
    "..KIIFFFpppFFFpppK",
    ".KIIFFFFppppppPPpK",
    "KIIFFFFFpppppppppK",
    "KIIFFFFFFpppppppK.",
    "KIIFFFFFFFFpppHK..",
    ".KIIFFFFFFFFFHHK..",
    "..KIIFFFFFFFHHK...",
    "...KHHIFFFHHHK....",
    "....KKKHHHKKK.....",
    ".......KKK........"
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
    const puff = pulse(t, 5, 16, 21, 31) + .7 * pulse(t, 34, 42, 46, 55);
    const blink = pulse(t, 18, 20, 22, 24) + pulse(t, 48, 49, 50, 52);
    const twitch = t % 16;
    const nose = twitch < 7 ? Math.round(Math.sin(twitch * 2)) : 0;
    paint(haunch);
    paint(face);
    stretch(cheek, 27, 26, 1 + puff * .21, 1 + puff * .15);
    if (blink > .8) paint(closed);
    else stretch(eyes, 34, 21, 1, 1 - blink);
    paint(snout, 0, nose);
    paint(paw);
    return canvas;
  };
})();
return hamster_plain_16bit;
},
function(){
const beaver_plain_16bit = (() => {
  // ビーバー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", S: "#cc9677",
    A: "#b9b6cc", W: "#fffef8", j: "#451f21", H: "#5c2721",
    J: "#823d25", O: "#a65a30", T: "#cd7b40", I: "#ffd691",
    k: "#875645"
  };

  const paddle0 = { x: -2, y: 19, rows: [
    ".....KKKKKK.................",
    "....KKKKKKKKKKK.............",
    "..KKKKDDDDKKKKKK............",
    ".KKKKDDHHHDDDDKKK...........",
    "KKKDDHHkjkHjHDDKKKK.........",
    "KKDHkkSSSjjkHHHDKKKK........",
    "KKDHkkkkkjjkkjHHDDKKK.......",
    "KKHHjkkkjkkjkkjHHDDKKKK.....",
    "KKHHkjkjkkkkjkkjHHHDKKKKK...",
    "KKDHHkjkkkkkkjjkjHHHDDKKKKK.",
    "KKKDHjkjkkkkkjjkkjHHHHDDKKKK",
    ".KKDHHHkjkkkjkkjkkjjHHHDDDKK",
    ".KKKDHHHkjkjkkkkjkjjHHDDDKKK",
    "..KKDDHHHHjkkkkkHjHHHDDDKKK.",
    "..KKKDDDHHHjHHHHjHHDDDDKKK..",
    "...KKKKDDDHHHHHjHHDDDKKKK...",
    "....KKKKKDDDDDDDDDDDKKKK....",
    "......KKKKKDDDDDKKKKKK......",
    "........KKKKKKKKKKKKK.......",
    "..........KKKKKKK..........."
  ] };

  const paddle1 = { x: -2, y: 18, rows: [
    ".....KKKK...................",
    "....KKKKKKKKK...............",
    "..KKKKDDKKKKKKK.............",
    ".KKKKDDHHHDDKKKK............",
    "KKKDDHHkjHHjHDKKK...........",
    "KKDHkkSSSjjHHHDKKKK.........",
    "KKDHkkkkkjjkkHHHKKKK........",
    "KKHHjkkkjkkjkjHHHDKKK.......",
    "KKHHkjkjkkkkjkjHHHDKKKK.....",
    "KKDHHkjkkkkkkjkjHHHDKKKKK...",
    "KKKDHjkjkkkkkjjkjHHHHDKKKKK.",
    ".KKDHHHkjkkkjjjkkjHHHHDDKKKK",
    ".KKKDHHHkjkjkkkjkkjjHHHDDDKK",
    "..KKDDHHHHjkkkkkjkjjHHDDDKKK",
    "..KKKDDDHHHjHkkkHjHHHDDDKKK.",
    "...KKKKDDDHHHHHHjHHDDDDKKK..",
    "....KKKKKDDDDDHjHHDDDKKKK...",
    "......KKKKKDDDDDDDDDKKKK....",
    "........KKKKKKKKKKKKKK......",
    "..........KKKKKKKKKKK......."
  ] };

  const paddle2 = { x: -2, y: 17, rows: [
    ".....KKKK...................",
    "....KKKKKKKKK...............",
    "..KKKKDDKKKKKKK.............",
    ".KKKKDDHHDDDKKKK............",
    "KKKDDHHkjHHDDDKKK...........",
    "KKDHkkSSSjkjHDDKKK..........",
    "KKDHkkkkkkjkkHDDKKK.........",
    "KKHHjkkkkjjkkjHHDKKK........",
    "KKHHkjkjjkkjkkjHHDKKK.......",
    "KKDHHkjkkkkkjkkjHHDKKKK.....",
    "KKKDHjkjkkkkkjjkjHHDKKKKK...",
    ".KKDHHHkjkkkkjjkjHHHHDKKKKK.",
    ".KKKDHHHjkkkjkkjkjHHHHDDKKKK",
    "..KKDDHHHjkjkkkjkkjjHHHDDDKK",
    "..KKKDDDHHjHHkkkjHjjHHDDDKKK",
    "...KKKDDDHHjHHHHjjHHHDDDKKK.",
    "....KKKKDDDHHHHjHHHDDDDKKK..",
    ".....KKKKKDDDDHHHHDDDKKKK...",
    ".......KKKKKDDDDDDDDKKKK....",
    ".........KKKKKKKKKKKKK......",
    "...........KKKKKKKKKK......."
  ] };

  const paddle3 = { x: -2, y: 16, rows: [
    ".....KKKK...................",
    "...KKKKKKKK.................",
    ".KKKKKDDKKKKK...............",
    "KKKKDDDHHDKKKKK.............",
    "KKDDDHHHHHHDKKKK............",
    "KKDHkkSkjHHjHDKKK...........",
    "KKDHkkkSSjjHHHDKKK..........",
    "KKHHjkkkkjjkkHHDKKK.........",
    "KKDHkjkjjkkjkjHHDKKK........",
    "KKKHHkjkkkkkjkjHHDKKK.......",
    ".KKDHjkjkkkkkjkjHHHKKKK.....",
    ".KKKHHkkjkkkkjjkjHHHKKKKK...",
    "..KKDHHkjkkkjjjkjHHHHDKKKKK.",
    "..KKKDHHkjkjkkkjkjHHHHDDKKKK",
    "...KKDDDHHjkkkkkjkjjHHHDDDKK",
    "...KKKDDDHHjHkkkkjjjHHDDDKKK",
    "....KKKKDDDHHHHHjjHHDDDDKKK.",
    ".....KKKKKDDDDHjHHDDDDDKKK..",
    ".......KKKKKDDDDDDDDDKKKK...",
    ".........KKKKKKKDDDDKKKK....",
    "...........KKKKKKKKKKK......",
    "...............KKKKKK......."
  ] };

  const paddle4 = { x: -2, y: 15, rows: [
    ".....KKKK...................",
    "...KKKKKKKK.................",
    ".KKKKKDDKKKKK...............",
    "KKKKDDDDDDKKKKK.............",
    "KKDHHHHHHDDDKKKK............",
    "KKDHkkSkjHHDDDKKK...........",
    "KKHHkkkSSjkjHDDKKK..........",
    "KKHHjkkkkjjkkHDDKKK.........",
    "KKDHkjkkjkjkkjHDDKKK........",
    "KKKHHkjjkkkjkkjHDDKK........",
    ".KKDHjjkkkkkjkkjHDKKK.......",
    ".KKKHHkjkkkkkjkjkHHKKKK.....",
    "..KKDHHkjkkkkjjkjHHHKKKKK...",
    "..KKKDHHkjkjjkkjkjHHHDKKKKK.",
    "...KKDDHHjjkkkkjkkjHHHDDKKKK",
    "...KKKDDHHjHHkkkjHjjHHHDDDKK",
    "....KKKKDDHjHHHHHjjjHHDDDKKK",
    ".....KKKKDDHHHHHjjHHDDDDKKK.",
    ".......KKKDDDDHjHHDDDDDKKK..",
    "........KKKKDDDDDDDDDKKKK...",
    ".........KKKKKKKDDDDKKKK....",
    "...........KKKKKKKKKKK......",
    "...............KKKKKK......."
  ] };

  const paddle5 = { x: -2, y: 14, rows: [
    ".....KKK....................",
    "...KKKKKKK..................",
    ".KKKKKDKKKKK................",
    "KKKKDDDDDKKKKK..............",
    "KKDHHHHHHDDKKKK.............",
    "KKDHkkSkjHHDDKKK............",
    "KKHHkkkSSjHjHDKKK...........",
    "KKHHjkkkkjjkHHDKKK..........",
    "KKDHkjkkjkjkkHHDKKK.........",
    "KKKHHkjjkkkjkjHHDKKK........",
    ".KKDHjjkkkkkjkjHHDKK........",
    ".KKKHHkjkkkkkjkjHHKKK.......",
    "..KKDHHkjkkkkjjjkHHKKKK.....",
    "..KKKDHHkjkkjjjkjHHHKKKKK...",
    "...KKDDHHjkjkkkjkjHHHDKKKKK.",
    "...KKKDDHHjkkkkkjkjHHHDDKKKK",
    "....KKKKDDHjHkkkjHjjHHHDDDKK",
    ".....KKKKDDHHHHHHjjjHHDDDKKK",
    ".......KKKDDDHHjjHHHDDDDKKK.",
    "........KKKKDDDDHHDDDDDKKK..",
    ".........KKKKKDDDDDDDKKKK...",
    "...........KKKKKKKDDKKKK....",
    ".............KKKKKKKKK......",
    ".................KKKK......."
  ] };

  const paddle6 = { x: -2, y: 13, rows: [
    ".....KKK....................",
    "...KKKKKKK..................",
    ".KKKKKDKKKKK................",
    "KKKKDDDDDKKKKK..............",
    "KKDHHHHHDDDKKKK.............",
    "KKDHkkSkjHDDDKKK............",
    "KKHHkkkSSjHjDDKKK...........",
    "KKHHjkkkkjjkHDDKKK..........",
    "KKDHkjkkjkjkkHDDKK..........",
    "KKKHHkjjkkkjkjHDKKK.........",
    ".KKDHjjkkkkjkkjHDKKK........",
    ".KKKHHkjkkkkjkjHHDKKK.......",
    "..KKDHHkjkkkkjkjHHDKK.......",
    "..KKKDHHkjkkkjjkjHHKKKK.....",
    "...KKDDHHjkjjkjkjkHHKKKKK...",
    "...KKKDDHHjkkkkjkjHHHDKKKKK.",
    "....KKKDDDHjkkkkjkjHHHDDKKKK",
    ".....KKKDDDHHHkkjHjjHHHDDDKK",
    "......KKKKDDHHHHHjjjHHDDDKKK",
    ".......KKKKDDDHjjHHHDDDDKKK.",
    ".........KKKDDDDHHDDDDDKKK..",
    "..........KKKKDDDDDDDKKKK...",
    "...........KKKKKKKDDKKKK....",
    ".............KKKKKKKKK......",
    ".................KKKK......."
  ] };

  const body = { x: 10, y: 8, rows: [
    "...........KKKKKKKKK....................",
    "........KKKKKKKKKKKKKKK.................",
    ".......KKKKKOOOOOJHKKKKKK...............",
    ".....KKKKOOOTTTOOOOOJHKKKKK.............",
    "....KKKKOOTTTTTTTTTOOJJHKKKK............",
    "...KKKOOOTTTTTTTTOOOOOOJHHKKK...........",
    "...KKOOTTTTTTTTOOOOOOOOOJJHKKK..........",
    "..KKKOTTTTTTOOOOOOOOOOOOJJHHKKK.........",
    ".KKKOOTTTTOOOOOOOOOOOOOOOJJHHKK.........",
    ".KKJOTTTTTOOOOOOOOOOOOOOOJJJHKKK........",
    ".KKOOTTTTOOOOOOOOOOOOOOOOOJJHHKK........",
    "KKKOOTTTOOOOOOOOOOOOOOOOOOJJHHKK........",
    "KKJOTTTOOJJJJJOOOOOOOOOOOOJJJHKKK.......",
    "KKJOTOOJJOOOJJJJHOOOOOOOOOJJJHHKK.......",
    "KKJOOOOOOOOOOOOJJHOOOOOOOOJJJHHKK.......",
    "KKJJOOOOOOOOOOOOJJHOOOOOOJJJJHHKK.......",
    "KKJJJOOOOOOOOOOOJJJHOOOOJJJJJHHKK.......",
    "KKHJOOOOOOOOOOOOOJJHOOOJJJJJHHHKKKK.....",
    "KKKJOOOOOOOOOOOOOJJJOOJJJJJJJHDKKKKK....",
    ".KKJOOOOOOOOOOOOOJJJHJJJJJJJJJHDDDKK....",
    ".KKJJOOOOOOOOOOOJJJJJJJJJJJJJJHDDDKKK...",
    ".KKKJOOOOOOOOOOOJJJHJJJJJJJJJHHDDDDKK...",
    "..KKJJOOOOOOOOOJJJJHHJJJJJJJJHDDDDDKKK..",
    "..KKKJJJJOOOJJJJJJHHHJJJJJJJHHDDDDDDKK..",
    "...KKHJJJJJJJJJJJHHHHHJJJJJJHHDDDDDDKKK.",
    "...KKKDDDDDDDDJJHHHJJHJDDDDDDHDDDDDDDKK.",
    "..KKKDHOOOOHHHDHHHHHHHDOOOOHDDHHHHHHHKKK",
    "..KKDHHHHHHHHHHDHHHHHDHHHHHHHDDHHHHHHHKK",
    "..KKDHHHHKHHKHHDHHHDDDHHHKHHKDDHHHHHHHKK",
    "..KKKDHHHKHHKHDKKKDDDDDHHKHHKDHHHHHHHKKK",
    "...KKKDDDKDDKDKKKKKKKKKDDKDDKKKKKKKKKKK.",
    "....KKKKKKKKKKKK.KKKKKKKKKKKKKKKKKKKKK..",
    ".....KKKKKKKKKK.......KKKKKKKK.........."
  ] };

  const head = { x: 19, y: -2, rows: [
    "......................KKKKKK.........",
    ".....KKKKKK.........KKKKKKKKK........",
    "...KKKKKKKKKK..KKKKKKKKHJJJKKK.......",
    "..KKKKTTTOKKKKKKKKKKKHHJJJJJKKK......",
    ".KKKTTTTTTTOKKKKOOOOOHJJHHHJJKKK.....",
    ".KKTTTTHHHTTOOOOOOTTTTOOHHHHJJKK.....",
    ".KKTTTHHHHHTOHOTTTTTTTTTOOHHHJKK.....",
    "KKKTTHHJJJHHOOTTTTTTTTTTTTOHHJKK.....",
    "KKHOHHJJJJJHHOHTTTTTTTTTTTOOJHKK.....",
    "KKHOHJJJJJJJHOHTTTTTTTTTTTTOOKKK.....",
    "KKHHHJJJJJJJHHHTTTOTTTOOOTTOOOKKK....",
    "KKKHOJJJJJJOOHTTOOOOOOOOOOOOOOJKK....",
    ".KKHHOJJJOOOOHOOOOOOOOOOOOOOOOOKK....",
    ".KKKHHHJOOOOOOOOOOOOOOOOOOOOOOOKKK...",
    "..KKKHHHOOOOOOOOOOOOOOOOOOOOOOOJKKK..",
    "...KKJOOOOOOOOOOOOOOOOOOOOOOODDDKKKK.",
    "...KKJOOOOOOOOOOOOOOOOOOOOOKDAAADKKKK",
    "...KKJJOOOOOOOOOOOOOOOTTTTKDDDDDDDKKK",
    "...KKJJOOOOOOOOOOOOTTIIIIIKKDDDDDKKKK",
    "..KKKJJJOOOOOOOOTIIIIIIIIIKKKDDDKKKKK",
    ".KKKJJJJJOOOOTIIIIIIIIIIIIIKKKKKKKKKK",
    ".KKJJJJJJJOOTTIIIIIIIIIIIIIIIKKKTTKK.",
    ".KKKKJJJJJJTTIIHHIIIIIIIIIIIIIITTTKK.",
    "..KKKJJJJJJTTTIIIIHIIIITIIIIIIITTTKK.",
    "..KKKJJJJJJTTTIIIIIIIIITIIIIIHTTTHKK.",
    "..KKJJJJJJJJTTTTTIIIHHHIIIIHHTTTHKKK.",
    "..KKKKJJJJJJJTTTTTTTTTIHHHHTTTHHKKK..",
    "...KKKKKKKJJJJJJTTTHHHTTTTTHHHKKKK...",
    ".....KKKKKKHHHHHJJJJJHHHHHHWWWKKK....",
    ".........KKKKHHHHHHHHHKWWWBWWWKKK....",
    "..........KKKKKKHHHHHKKWWWBWWWKKK....",
    "............KKKKKKKKKKKWWWBWWWKKK....",
    "...............KKKKKKKKKKKBKKKKKK....",
    ".....................KKKKKKKKKKKK....",
    "......................KKKKKKKKKKK....",
    ".......................KKKKKKKKK.....",
    ".........................KKKKK......."
  ] };

  const eye = { x: 36, y: 10, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };

  const blink = { x: 35, y: 13, rows: [
    "......KK",
    "KKK.KKKK",
    "KKKKKKK.",
    "..KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const sweep = pulse(t, 4, 20, 23, 43) + .35 * pulse(t, 44, 49, 49, 56);
    paint([paddle0, paddle1, paddle2, paddle3, paddle4, paddle5, paddle6][Math.round(6 * sweep)]);
    paint(body);
    paint(head);
    const shut = pulse(t, 19, 21, 23, 25) + pulse(t, 48, 49, 49, 51);
    if (shut > .8) paint(blink);
    else stretch(eye, 38, 14, 1, 1 - shut);
    return canvas;
  };
})();
return beaver_plain_16bit;
},
function(){
const guineapig_16bit = (() => {
  // モルモット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#312632", B: "#534457", S: "#736475",
    A: "#bbbdd7", C: "#ebeefa", W: "#fffefa", P: "#ef7c71",
    H: "#77422d", J: "#a95c31", O: "#d58a4e", F: "#fff3cc",
    p: "#ffb4a1", u: "#ffcedc"
  };

  const feet = { x: 5, y: 26, rows: [
    "...............................KKKKKK...",
    "..............................KKKKKKKK..",
    ".............KKKKK...........KKKHHHHKKK.",
    "............KKKKKKK.........KKKHHHHHHKKK",
    "...KKKKKKKKKKKHHHKKK.....KKKKKHHHHHHHHKK",
    "..KKKKKKKKKKKHHPPHKKK...KKKKKKHHHHPHHHKK",
    ".KKKHHHHHHKKHHPPPPHKK..KKKHHHHHHHPPPHHKK",
    "KKKHHpppppHKHHPPPPHKK.KKKHHHHHHHHPPPHHKK",
    "KKHHFFFppppHKHHPPHKKK.KKHHFFFppHHHPHHKKK",
    "KKHppppPppPpKKHHHKKK..KKHHHpPppPHHHHKKK.",
    "KKHHpppPppPHKKKKKKK...KKHHHpPppPHKKKKK..",
    "KKKHHppPppPKKKKKKK....KKKHHHPppPKKKKK...",
    ".KKKHHHHHHKKK..........KKKHHHHHKKK......",
    "..KKKKKKKKKK............KKKKKKKKK.......",
    "...KKKKKKKK..............KKKKKKK........"
  ] };

  const cavy = { x: -2, y: -2, rows: [
    ".................................KKKKKK.................",
    "................................KKKKKKKKKKKK............",
    "...............................KKKBBBBKKKKKKK...........",
    ".........................KKKKKKKKBBAJJJJJAAKKK..........",
    "................KKKKKKKKKKKKKKKKBAAJJJOOOJCAKKKK........",
    "..............KKKKKKKKKKKKKKKKKOOOOOOOOOOJJCAKKKK.......",
    "...........KKKKKKBBAAAAAJKKDDDKKKKKOOOOOOOJJCABKKK......",
    ".........KKKKKKBDDAWWWWKDBBBBBBBDKDOOOOOOOJJWWABKKK.....",
    "........KKKKBDDBBDDWWWKKBBBBBBBDKKDDDDDOOOOJWWWABKK.....",
    ".......KKKBDBBSSSBDDWWKBBBBBBDDDKDDDBDDDDDOWWWWCAKKK....",
    "......KKKBDSSSSSBBBDDWBBBBBDppDKDDDBBBBDDDOWWWWWABKK....",
    ".....KKKBDSSSSSBBBDDWKDBBBppppDKKDDBBBBBBDDWWWWWCAKKK...",
    "....KKKDBSSSSBBBBBDDWKKDBBpppDKKKDBBBBBBBBDWWWWWWABKK...",
    "...KKKDBBSSSBBBBBDDWWWKKDBpppDDKKKBBBBBBBBDWWWWWWABKK...",
    "...KKDBBSSSSBBBBBDDDWWJKKDDpppDKKBBBBBBBBBDDWWWWWCAKKK..",
    "..KKKDBSSBSBBBBBDDDDDWWJKKDDDppDKBBBBBBBBBDDWWWWWWABKK..",
    "..KKDBSBBBSBBBBBDDDDDWWWJKKKKKKKBBBBBBBBBBDDWWWWWWABKKK.",
    ".KKKDBBBBBBBBBBDDDDDDDWJJJJKKKKKBBBBBBBBBDDDWWWWWWWBBKK.",
    ".KKBDBBBBBBDBBBDDDDDDWWJJJJODKKDBBBBBBBBBDDWWWWWCWWWBKK.",
    ".KKDBBBBBBBDBBDDDDDDWWJJJJOOODDDBBBBBBBBDDDWCWWWWWWWBKK.",
    "KKKDBBBBBBDDDBDDDDDWWWJJJJOOODDDDBBBBBBDDDDCWWWWWWWWCKK.",
    "KKDBBBBBBBDDDDDDDDDWWJJJJOOOODDDDBBBDDDDDDWCWWWWWWWWCKKK",
    "KKDBBBBDBDDDDDDDDDDWWJJJOOOOOODDDDDCCCCDDDCWWWWWWWWWWCKK",
    "KKDBBBBDDDDDDDDDDDDDWJJJJOOOOODDDCCCWWWWWWWWWWWWWWWWWCKK",
    "KKDBBBDDDDDDDDDDDDDDWWJJJOOOOOOCWWWWpppWWWWWWWWWWWWWWCKK",
    "KKDBBDDDDDDDDDDDDDDDWWJJJJOOOCCCCWpppppppWWWWWWWWWWWWKKK",
    "KKDBBDDDDDDDDDDDDDDDWWJJJJOOOOCCCCWWpppWWWWWWWWWWWWWCKK.",
    "KKBBDDDDDDDDDDDDDWWWWWWJJJOOOOJCCCCWWWWWWWWWWWWWWWBCBKK.",
    "KKBDDDDDDDDDDDDDDWWWWWWJJJOOOJJJCCCCCWWWWWWBBWWWBBCCKKK.",
    "KKBDDDDDDDDDDDDDDDWWWJJJJOOOJJJJWCCCCCWWWWWWWBBBWCCKKK..",
    "KKKDDDDDDDDDDDDDDDCWJJJJJOJJJJJJWWWCCCCWWWWWWWWWCCBKK...",
    ".KKDDDDDDDDDDDDDDDCCCJJJJJJJJJJCCCCCCCCCCCCCCCCCCBKKK...",
    ".KKKDDDDDDDDDDDDDDCCCCCJJJJJJJJCCCCCCCCCCCCCCCCBBKKK....",
    "..KKKDDDDDDDDDDDDCCCCCCCCJJJCCCCCCCCCCCCCCCAABBBKKK.....",
    "...KKKBDDDDDDDDDDACCCCCCCCCCCCCCCCAAAAAAAABBBBKKKK......",
    "....KKKKBDDDDDDDAAAAAAACCCCCAAAAAAAAAAABBBBKKKKKK.......",
    ".....KKKKKBBBDDAAAAAAAAAAAAAAAAAAABBBBBBBKKKKKK.........",
    ".......KKKKKBBBBBBBBBAAAAAABBBBBBBBBBBKKKKKK............",
    ".........KKKKKKKKKKKBBBBBBBBBBBBKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "...................KKKKKKKKKKKKKK......................."
  ] };

  const eye = { x: 34, y: 11, rows: [
    ".KKKKK.",
    "KKKKWWK",
    "KKKKWWK",
    "KKKKKKK",
    "KKKKKKK",
    "KKKKKKK",
    "KJJJJJK",
    ".KKKKK."
  ] };

  const closed = { x: 34, y: 14, rows: [
    "......KK",
    "KKK.KKKK",
    "KKKKKKK.",
    "..KKK..."
  ] };

  const nose = { x: 38, y: 19, rows: [
    "......HPuuuPH",
    "......HPPPPPH",
    "......HPPPPPH",
    "...AAA.HHHHH.",
    "AAA.....HHHH.",
    "..AAA....BH..",
    ".........B..."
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
    const breath = (1 - Math.cos(t * Math.PI / 15)) / 2;
    const sniff = Math.round(Math.sin(t * Math.PI / 3) * pulse(t % 30, 2, 5, 13, 17));
    const y = -Math.round(1.5 * breath);
    paint(feet, 0, 3);
    stretch(cavy, 25, 34, 1, 1 + .05 * breath);
    paint(t === 21 || t === 22 || t === 47 ? closed : eye, 0, y);
    paint(nose, 0, Math.round(y * .5) + sniff);
    return canvas;
  };
})();
return guineapig_16bit;
},
function(){
const ferret_16bit = (() => {
  // フェレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#4f343c", B: "#66464a", S: "#98705d",
    C: "#ecd1ad", W: "#ffffec", P: "#fc9373", H: "#77422d",
    O: "#d58a4e", F: "#ffedc4", p: "#ffbfa5", w: "#c79e78"
  };

  const tail = { x: -2, y: 12, rows: [
    "....KKK..............",
    "...KKKKK.............",
    "..KKKDKKK............",
    ".KKKDDDKKK...........",
    "KKKDBBBDKK...........",
    "KKDDBBBDKK...........",
    "KKDDBBBDKK...........",
    "KKDBSBDKKK...........",
    "KKDBSBDKK............",
    "KKDBSBDKKK...........",
    "KKDBSBBDKKK..........",
    "KKDDBBBDDKKKKKKKKKK..",
    "KKKDBBBBDKKKKKKKKKKK.",
    ".KKDDBBBDDDDDBSSBBKK.",
    ".KKKDBBBBBBBSSSSBKKK.",
    "..KKDDBBBBSSSSSBBKKK.",
    "..KKKDDDBBBBBBBBDDKKK",
    "...KKDDDDDBBBDDDDDDKK",
    "...KKKDDDDDDDDDDDKKKK",
    "....KKKKDDDDDDDKKKKK.",
    ".....KKKKKDDDKKKKK...",
    ".......KKKKKKKKK.....",
    ".........KKKKK......."
  ] };

  const feet = { x: 8, y: 21, rows: [
    "..KKKKK.................................",
    ".KKKKKKKKKK...............KKKKKKKK......",
    ".KKDDDKKKKKKKK....KKKKKKKKKKKKKKKKK.....",
    ".KKDDDDDDDKKKKK..KKKKKKKKKKDDDDDDKK.....",
    ".KKDDDDDDDDDDKKK.KKDDDDDDDDDDDDDDKK.....",
    ".KKDDDDDDDDDDKKKKKKDDDDDDDDKDDDDDKKK....",
    ".KKDDDDBBDDDKDDKKKKDDDDDDDKKDDDDDDKK....",
    ".KKKBBBBBDDDDDDDKKKDDDDDDDKKDDDDDDKK....",
    "..KKBBBBBDDDDDDDDKKDBBBBDDKKDDDDDDKK....",
    "..KKBBBBDDDDDDDDDKKDBBBBDKKKKDDDDDKKK...",
    "..KKBBBBDDKDDDDDDKKDBBBDDKKKKDDDDDDKK...",
    "..KKBBBBDDKDDDDDDKDDBBBDDKKKKDDDDDDKKKK.",
    ".KKKBBBBDDKDDDBBBBDBBBBDKKKKKDDDDDDDKKKK",
    ".KKDBBBDDDKDDDBBBBDBBBBDKKKKKKDDDDDDDDKK",
    "KKKDBBBDDDKKDDBBBBDBBBDDDDKKKKDDDDDDDDKK",
    "KKDDBBDDDDKKKDBBBBDBBBDDDDDDKKDDDDDDDDKK",
    "KKDDDDDSSSDDKKKKKKDDDDSSSSDDKKKKKKKKKKKK",
    "KKKDDDDDDDDDDKKKKKKDDDDDDDDDKKKKKKKKKKK.",
    ".KKDDDDDDDDDKKK..KKDDDDDDDDDKK..........",
    ".KKKKKKKKKKKKK...KKKKKKKKKKKKK..........",
    "..KKKKKKKKKKK.....KKKKKKKKKKK..........."
  ] };

  const back = { x: 7, y: 10, rows: [
    "..........................KKKKKK.......",
    ".........................KBBBBBBKKKKKK.",
    ".........................KBBBBBBSSSSSBK",
    "........................KBBSSSSSSSSSSBK",
    ".........KKK............KBBSwwwwSSSSBBK",
    ".......KKBBBKKKK.......KBBSwwwwwwwwwBK.",
    ".....KKBBSwwBBBBKKKKK..KBBSwwwwwwwCCBK.",
    "....KBBBwwFFwwwSBBBBBKKBBSwwwwCCCCCCBK.",
    "...KBBwwwFFFFFFwwwwSSBBBBSwCCCCCCCCCBK.",
    "...KBwwFFFFFFFFFFFFwwwwwwwwCCCCCCCCCK..",
    "..KBwwFFFFFFFFFFFFFFFFFFFwwCCCCCCCCBK..",
    "..KSwwwwwwSFFFFFFFFFFFFFwwwCCCCCCCCBK..",
    ".KBwwwwwSSSSwwwwFFFFFFFFwwCCCCCCCCCBK..",
    ".KSwwwwSSSSSSSwwwwwwFFFwwwCCCCCCCCCK...",
    "KSwwwwwSSSSSSSSSwwwwwwwwwwCCCCCCCCBK...",
    "KSSSSSwSSSSSSSSSSSSwwwwwwCCCCCCCCBBK...",
    "KBSSSSwSSSSSSSSSSSSSSSwwCCCCCCCCBBK....",
    ".KSSSSwSSSSBBSSSSSSSSSSCCCCCCCCBBK.....",
    ".KBSSSSSSSBBBBBBSSSSSSCCCCCCCCBBK......",
    ".KBBBSSSBBKKKBBBBBBSSCCCCCCCCBBK.......",
    ".KBBBBBBBK...KKKKBBBBBBCCCCBBBK........",
    "..KKBBBKK........KKBBBBBBKKKKK.........",
    "....KKK............KKKKKK.............."
  ] };

  const head = { x: 23, y: -1, rows: [
    "......KKKKK........KKKKK..........",
    "....KKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKKFFFKKKKKKKKKKBBBKKKK.......",
    "..KKKFFFFFFFKKwBBBFFFFFBBKKK......",
    ".KKKFFFFFFFFFBSSSSSSBBFFBBKK......",
    ".KKBFFFpppFFFBSSSSSSSSBFFBKKK.....",
    "KKKFFFpppppFFFSSSSSSSSSBFFBKK.....",
    "KKBFFpppppppFFBSSBBBBBBBBFFKK.....",
    "KKBFFpppppppFFBSBBBBBBBBBBFKKK....",
    "KKBBFpppppppFBBBBBBBBBBBBFFFKK....",
    "KKKBFFpppppFFBBBBBFFBBBFFFFFKKK...",
    ".KKBBFFpppFFBBBDDDFFFFFFFFFFFKK...",
    ".KKKBBBFFFBBDDDDDDDDFFFDDFFFFKK...",
    "..KKwBBBBBBDDDDDDDDDDDDDDDDFFKKK..",
    "..KKwwFBBBDDDDDDDDDDDDDDDDDKKKKKK.",
    "..KKwwFFBDDDDDDDDDDDDDDDDDKSSKKKKK",
    "..KKSwwFDDDDDDDDDDDDDDDDDKKKKKKKKK",
    "..KKKwwFDDDDDDDDDDWWDDDWWWKKKKKKKK",
    "...KKSwwDDDDDDDDDWWWFFFWWWWKKKWKK.",
    "...KKKSwDDDDDDDWWFFFFFFFFFWWWWWKK.",
    "....KKSSwFDDDPPPWFFFFFFFFFWHWWWKK.",
    "....KKKSSwwFDDDWFFFFFFHHFFHWWWKKK.",
    ".....KKKSSSwFFFFFFFFFFFFHHWWWKKK..",
    "......KKKSSSSSwFFFFFFFFFFFWWKKK...",
    ".......KKKKSSSSSSSSSFFFWWWWKKK....",
    "........KKKKKKSSSSSKKKKKKKKKK.....",
    "..........KKKKKKKKKKKKKKKKKK......",
    ".............KKKKKKK.............."
  ] };

  const eye = { x: 38, y: 11, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };

  const blink = { x: 37, y: 13, rows: [
    "KKK..KKK",
    "KKKKKKKK",
    "..KKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const reach = pulse(t, 4, 17, 23, 35) + .5 * pulse(t, 36, 42, 44, 50);
    const dx = Math.round(2 * reach), dy = -Math.round(3 * reach);
    const lift = Math.round(3 * pulse(t, 13, 28, 33, 45));
    paint(tail, 0, -lift);
    paint(feet);
    paint(back);
    paint(head, dx, dy);
    paint(t === 26 || t === 27 || t === 49 ? blink : eye, dx, dy);
    return canvas;
  };
})();
return ferret_16bit;
},
function(){
const leopard_16bit = (() => {
  // ヒョウ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#37202a", W: "#fffef8", H: "#733b29",
    J: "#9f5127", O: "#c86e37", T: "#ef8b20", G: "#ffbe24",
    I: "#ffdc71", F: "#fff0c1", U: "#71a340", p: "#ffac92"
  };

  const tail0 = { x: -4, y: 5, rows: [
    "....KKKKKKKK..............",
    "...KKKKKKKKKK.............",
    "..KKKHDDDHHKKK............",
    "..KKHDDDDDDDKK............",
    ".KKKHTTTDDDDKKK...........",
    ".KKHDTTTDDDDDKK...........",
    "KKKDDDDDDDDDDKK...........",
    "KKHDIIDDDDDDKKK...........",
    "KKHDIIDDDDDHKK............",
    "KKHDIIDDDHHKKK............",
    "KKHDDDDDKKKKK.............",
    "KKKIIIDHKKKK..............",
    ".KKIIITHHKK...............",
    ".KKIIITTHKK...............",
    ".KKIIITTHKK...............",
    ".KKKKKKKKKK...............",
    ".KKKKKKKKKK......KKK......",
    ".KKKKKKKKKKK....KKKKKK....",
    ".KKKHTTTHHKK....KKHKKKKK..",
    "..KKHTTTTHKK....KKHHHKKKK.",
    "..KKHTTTTHKKK..KKKHHHTHKKK",
    "..KKHHTTTHHKKKKKKHHHTTHHKK",
    "..KKKHTTTTHHKKKKKHHTTHHKKK",
    "...KKHHTKKTHKKKHHHTTTHHKK.",
    "...KKKHTKKTTHHHTTTTTHHKKK.",
    "....KKHKKKTTTDDTTTTTHHKK..",
    "....KKKKKTTTTDDTTTTHHKKK..",
    ".....KKKKHTTTDDTTHHHHKK...",
    ".....KKKHHHHHDDHHHHHKKK...",
    "......KKKKHHHDDHHHKKKK....",
    ".......KKKKKHDDKKKKKK.....",
    ".........KKKKKKKKKK.......",
    "...........KKKKK.........."
  ] };

  const tail1 = { x: -4, y: 5, rows: [
    ".....KKKKKKKK.............",
    "....KKKKKKKKKK............",
    "...KKKHDDDHHKKK...........",
    "..KKKHDDDDDDDKK...........",
    "..KKHDTTTDDDDKKK..........",
    ".KKKDDTTTDDDDHKK..........",
    "KKKDDDDDDDDDDHKK..........",
    "KKHDIIIDDDDDHKKK..........",
    "KKHHIIIDDDDHHKK...........",
    "KKHHIIIDDDHHKKK...........",
    "KKHHDDDDDKKKKK............",
    "KKKHIIDDHKKKK.............",
    ".KKHIITTHKK...............",
    ".KKHIITTHKK...............",
    ".KKHIITTHKKK..............",
    ".KKKKKKKKHKK..............",
    ".KKKKKKKKHKK......KKK.....",
    ".KKKKKKKKHKK.....KKKKK....",
    ".KKKHTTTTHKK.....KKHKKKK..",
    "..KKHTTTTHKK....KKKHHKKKK.",
    "..KKHTTTTHKKK...KKHHHTHKKK",
    "..KKHHTTTHHKKKKKKKHHTTHHKK",
    "..KKKHTTTTHHKKKKKHHTTHHKKK",
    "...KKHHTKKTHKKKHHHTTTHHKK.",
    "...KKKHTKKTTHHHTTTTTHHKKK.",
    "....KKHKKKTTTDDTTTTTHHKK..",
    "....KKKKKTTTTDDTTTTHHKKK..",
    ".....KKKKHTTTDDTTHHHHKK...",
    ".....KKKHHHHHDDHHHHHKKK...",
    "......KKKKHHHDDHHHKKKK....",
    ".......KKKKKHDDKKKKKK.....",
    ".........KKKKKKKKKK.......",
    "...........KKKKK.........."
  ] };

  const tail2 = { x: -3, y: 5, rows: [
    ".....KKKKKKKK............",
    "....KKKKKKKKKK...........",
    "...KKKHDDDHHKKK..........",
    "..KKKHDDDDDDDKK..........",
    "..KKHDTTTDDDDKKK.........",
    ".KKKDDTTTDDDDHKK.........",
    "KKKDDDDDDDDDDKKK.........",
    "KKHDIIDDDDDDHKK..........",
    "KKHDIIDDDDDHKKK..........",
    "KKHDIIDDDHHKKK...........",
    "KKHDDDDDKKKKK............",
    "KKHIIIDHKKKK.............",
    "KKHIIITHKK...............",
    "KKHIIITHKK...............",
    "KKKIIITHKKK..............",
    ".KKKKKKKKKK..............",
    ".KKKKKKKKKK......KKK.....",
    ".KKKKKKKKKK.....KKKKK....",
    ".KKHTTTTHKK.....KKHKKKK..",
    ".KKHTTTTHKK....KKKHHKKKK.",
    ".KKHTTTTHKKK...KKHHHTHKKK",
    ".KKHHTTTHHKKKKKKKHHTTHHKK",
    ".KKKHTTTTHHKKKKKHHTTHHKKK",
    "..KKHHTKKTHKKKHHHTTTHHKK.",
    "..KKKHTKKTTHHHTTTTTHHKKK.",
    "...KKHKKKTTTDDTTTTTHHKK..",
    "...KKKKKTTTTDDTTTTHHKKK..",
    "....KKKKHTTTDDTTHHHHKK...",
    "....KKKHHHHHDDHHHHHKKK...",
    ".....KKKKHHHDDHHHKKKK....",
    "......KKKKKHDDKKKKKK.....",
    "........KKKKKKKKKK.......",
    "..........KKKKK.........."
  ] };

  const tail3 = { x: -2, y: 5, rows: [
    ".....KKKKKKKK...........",
    "....KKKKKKKKKK..........",
    "...KKKHDDDHHKKK.........",
    "..KKKHDDDDDDDKK.........",
    "..KKHDTTTDDDDKKK........",
    ".KKKDDTTTDDDDHKK........",
    "KKKDDDDDDDDDDKKK........",
    "KKHDIIDDDDDDHKK.........",
    "KKHDIIDDDDDHKKK.........",
    "KKHDIIDDDHHKKK..........",
    "KKHDDDDDKKKKK...........",
    "KKHIIDDHKKKK............",
    "KKHIITTHKK..............",
    "KKHIITTHKK..............",
    "KKHIITTHKK..............",
    "KKKKKKKKKK..............",
    "KKKKKKKKKK......KKK.....",
    "KKKKKKKKKK.....KKKKK....",
    "KKHTTTTHKK.....KKHKKKK..",
    "KKHTTTTHKK....KKKHHKKKK.",
    "KKHTTTTHKKK...KKHHHTHKKK",
    "KKHHTTTHHKKKKKKKHHTTHHKK",
    "KKKHTTTTHHKKKKKHHTTHHKKK",
    ".KKHHTKKTHKKKHHHTTTHHKK.",
    ".KKKHTKKTTHHHTTTTTHHKKK.",
    "..KKHKKKTTTDDTTTTTHHKK..",
    "..KKKKKTTTTDDTTTTHHKKK..",
    "...KKKKHTTTDDTTHHHHKK...",
    "...KKKHHHHHDDHHHHHKKK...",
    "....KKKKHHHDDHHHKKKK....",
    ".....KKKKKHDDKKKKKK.....",
    ".......KKKKKKKKKK.......",
    ".........KKKKK.........."
  ] };

  const tail4 = { x: -2, y: 5, rows: [
    "......KKKKKKKK..........",
    ".....KKKKKKKKKK.........",
    "....KKKHDDDHHKKK........",
    "...KKKHDDDDDDDKK........",
    "...KKHDTTTDDDDKKK.......",
    "..KKKDDTTTDDDDHKK.......",
    ".KKKDDDDDDDDDDKKK.......",
    ".KKHDIIDDDDDDHKK........",
    ".KKHDIIDDDDDHKKK........",
    ".KKHDIIDDDHHKKK.........",
    ".KKHDDDDDKKKKK..........",
    ".KKHITDDHKKKK...........",
    ".KKHITTTHKK.............",
    "KKKHITTTHKK.............",
    "KKHHITTTHKK.............",
    "KKKKKKKKKKK.............",
    "KKKKKKKKKK......KKK.....",
    "KKKKKKKKKK.....KKKKK....",
    "KKHTTTTHKK.....KKHKKKK..",
    "KKHTTTTHKK....KKKHHKKKK.",
    "KKHTTTTHKKK...KKHHHTHKKK",
    "KKHHTTTHHKKKKKKKHHTTHHKK",
    "KKKHTTTTHHKKKKKHHTTHHKKK",
    ".KKHHTKKTHKKKHHHTTTHHKK.",
    ".KKKHTKKTTHHHTTTTTHHKKK.",
    "..KKHKKKTTTDDTTTTTHHKK..",
    "..KKKKKTTTTDDTTTTHHKKK..",
    "...KKKKHTTTDDTTHHHHKK...",
    "...KKKHHHHHDDHHHHHKKK...",
    "....KKKKHHHDDHHHKKKK....",
    ".....KKKKKHDDKKKKKK.....",
    ".......KKKKKKKKKK.......",
    ".........KKKKK.........."
  ] };

  const tail5 = { x: -2, y: 5, rows: [
    ".......KKKKKKKK.........",
    "......KKKKKKKKKK........",
    ".....KKKHDDDHHKKK.......",
    "....KKKHDDDDDDDKK.......",
    "....KKHDTTTDDDDKKK......",
    "...KKKDDTTTDDDDHKK......",
    "..KKKDDDDDDDDDDKKK......",
    "..KKHDIDDDDDDDKKK.......",
    "..KKHDIDDDDDHKKK........",
    "..KKDDIDDDHHKKK.........",
    ".KKKDDDDDKKKKK..........",
    ".KKHIIDDHKKKK...........",
    ".KKHIITTHKK.............",
    ".KKHIITTHKK.............",
    ".KKHIITTHKK.............",
    ".KKKKKKKKKK.............",
    "KKKKKKKKKKK.....KKK.....",
    "KKHKKKKKKKK....KKKKK....",
    "KKHTTTTHKKK....KKHKKKK..",
    "KKHTTTTHKK....KKKHHKKKK.",
    "KKHTTTTHKKK...KKHHHTHKKK",
    "KKHHTTTHHKKKKKKKHHTTHHKK",
    "KKKHTTTTHHKKKKKHHTTHHKKK",
    ".KKHHTKKTHKKKHHHTTTHHKK.",
    ".KKKHTKKTTHHHTTTTTHHKKK.",
    "..KKHKKKTTTDDTTTTTHHKK..",
    "..KKKKKTTTTDDTTTTHHKKK..",
    "...KKKKHTTTDDTTHHHHKK...",
    "...KKKHHHHHDDHHHHHKKK...",
    "....KKKKHHHDDHHHKKKK....",
    ".....KKKKKHDDKKKKKK.....",
    ".......KKKKKKKKKK.......",
    ".........KKKKK.........."
  ] };

  const tail6 = { x: -2, y: 5, rows: [
    "........KKKKKKKK........",
    ".......KKKKKKKKKK.......",
    "......KKKHDDDHHKKK......",
    ".....KKKHDDDDDDDKK......",
    "....KKKDDTTTDDDDKKK.....",
    "...KKKDDDTTTDDDHHKK.....",
    "..KKKDDDDDDDDDDHKKK.....",
    "..KKHDIIDDDDDDHKKK......",
    "..KKHDIIDDDDDHKKK.......",
    "..KKHDIIDDDHHKKK........",
    ".KKKHDDDDDKKKKK.........",
    ".KKHHITDDHKKKK..........",
    ".KKHTITTTKKK............",
    ".KKHTITTHKK.............",
    ".KKHTITTHKK.............",
    ".KKKKKKKKKK.............",
    "KKKKKKKKKKK......KKK....",
    "KKHKKKKKKKK.....KKKKK...",
    "KKHTTTTTKKK....KKKHKKK..",
    "KKHTTTTHKK.....KKHHHKKK.",
    "KKHTTTTHKKK...KKKHHTHKKK",
    "KKHHTTTHHKKKKKKKHHTTHHKK",
    "KKKHTTTTHHKKKKKKHTTHHKKK",
    ".KKHHTKKTHKKKHHHTTTHHKK.",
    ".KKKHTKKTTHHHTTTTTHHKKK.",
    "..KKHKKKTTTDDTTTTTHHKK..",
    "..KKKKKTTTTDDTTTTHHKKK..",
    "...KKKKHTTTDDTTHHHHKK...",
    "...KKKHHHHHDDHHHHHKKK...",
    "....KKKKHHHDDHHHKKKK....",
    ".....KKKKKHDDKKKKKK.....",
    ".......KKKKKKKKKK.......",
    ".........KKKKK.........."
  ] };

  const legs = { x: 17, y: 24, rows: [
    ".KKKKKK.........................",
    "KKKKKKKKKKK.......KKKKKKKKK.....",
    "KKHHHHKKKKKK.....KKKKKKKKKKK....",
    "KKHHHHHHHHKK.....KKHHHHHHHKK....",
    "KKHOOOOOOHKK.....KKHOOOOOHKK....",
    "KKHOOOOOOHKK.....KKHOOOOOHKK....",
    "KKHOOOOOOKKK.....KKHOOOOOHKK....",
    "KKHOOOOOHKK......KKHOOOOOHKK....",
    "KKHOOOOOHKK......KKHOODDDHKK....",
    "KKHOOOOOHKK......KKHOODDDHKK....",
    "KKHOKKKKHKK......KKHOODDDHKK....",
    "KKHOKKKKKKK......KKKHOOOOHKK....",
    "KKHOOOOHKK........KKHOOOOHKKK...",
    "KKHOOOOHKKK.......KKHOOOOHKKKKK.",
    "KKHOOOOOHKKK......KKHOOOOHHHKKKK",
    "KKHHOOOOOHKKK.....KKHOOOOOOHHHKK",
    "KKHHOOOOOOHKK.....KKHOOOOOOOHHKK",
    "KKKHHOOOHHHKK.....KKHOOOOHHHHHKK",
    ".KKHHHHHHHHKK.....KKHHHHHHHHHHKK",
    ".KKKKKKKKKKKK.....KKKKKKKKKKKKKK",
    "..KKKKKKKKKK.......KKKKKKKKKKKK."
  ] };

  const body = { x: 8, y: 14, rows: [
    "..............KKKKKK...........KKKK...",
    "..........KKKKKKKKKKKKKK...KKKKKKKKK..",
    ".......KKKKKKKKJJJJKKKKKKKKKKKKKJJKK..",
    "......KKKKKJJJGGGIIIGTJKKKKKJJJJJJKK..",
    "......KKJJGGGGGIIIIIIIIIGTJJJJJJJJKKK.",
    ".....KKKGGGGGIIIIIIIIIIGGGGTJJJJJJJKK.",
    "....KKKGGIGIIIIIDDDIIIIGGGGGTJJJJJJKK.",
    "...KKKGGIIIIIIIDDIDDIIGGGGGGGTJJJJJKK.",
    "...KKGIIIIIIIIDDIIIDDGGGGGGGGGTJJJJKK.",
    "...KKIIHHKKKTGGDDIDDGGGGGGGGGGTFJJJKK.",
    "..KKKIIHHKKKKHGGDDDGGGGGGGGGGGFFFJJKKK",
    "..KKTIIKKKTKKKGGGGGGGGGGGGGGGFFFFJJJKK",
    "..KKTIIKKTTTKKHGGGKGGGGGGGGGFFFFFFJJKK",
    "..KKTTIKKKTKKKHGGKKKGGTTTGGJJFFFFFJJKK",
    "..KKKTIIKKKKKTHGKKTKKGTTTTTTJFFFFFJJKK",
    "..KKKTITTKKKTKKGGKKKGJTTTTTTJFFFFJJKKK",
    "..KKHTITTTTTTKKFFTKTFJTTTTTTJFFFFJJKK.",
    "..KKTTTTTTTTHHFFFFFFFJTTTTTJJFFFFJKKK.",
    "..KKTKKKTTTTHFFFFFFFJJTTTTTJJFFFJKKK..",
    ".KKKTKKKTTTHHTFFFFFFJJTTTTTJFFFFKKK...",
    ".KKHTKKKTTTHTTTTTFFFJJTTTTTJFFFJKK....",
    ".KKHTTTTTTHHKKKTTTTTJTKKKKTJFJJKKK....",
    ".KKHTTTTKKKHKKKKKKKKJTKKKKJJJJKKK.....",
    "KKKTTTTTKKKHKKKKKKKKJTTTTTJJKKKK......",
    "KKHTTTTTTHHKKK...KKJJTTTTTJJKKKK......",
    "KKHTTTTTTHHKKKK..KKJJTTTTTTJJKKKK.....",
    "KKHTTIIIIIIHHKKK.KKJJTIIIIIIIJJKKK....",
    "KKHHIIFFFFFFHHKK.KKKJIIFFFFFFFJJKKK...",
    "KKKIIFFFJFFFFHKK..KKIIFFFFJFFFFJJKK...",
    ".KKHIFFFJFFFFHKK..KKKIFFFFJFFFFJKKK...",
    ".KKHHIFFJFFFHHKK...KKJIFFFJFFFJKKK....",
    ".KKKKKKKKKKKKKKK...KKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKK.....KKKKKKKKKKKK......"
  ] };

  const head = { x: 20, y: -2, rows: [
    ".......................KKKKK.........",
    ".......KKKKK.........KKKKKKKKK.......",
    "....KKKKKKKKKKK.....KKKKDDDKKKK......",
    "...KKKKKDDDKKKKKKKKKKKDDTTTDDKKK.....",
    "..KKKDDDTTTDDDKKKKKKKDTTTHHHTDKKK....",
    ".KKKDDTTHHHTTDDKKTGGGGGTHHHHHTDKK....",
    ".KKDDTTHHHHHTTDDGGIIIIIGGGHHHTDKKK...",
    ".KKDTTHHHHHHHTTDIIIDIIIIIIGGHHTDKK...",
    "KKKDTTHHpppHHTTDIIDDDIIIIIIGGHTDKK...",
    "KKDTTHHpppppHHTTDDDGDDIIDDDIGGTDKK...",
    "KKDTTHpppppppHTTDIDDDIIIDDDIIGGKKK...",
    "KKDTTHpppppppHTTDIIDIIIIIIIIIGGKKK...",
    "KKKDTTpppppppTTDIIIIIIIIIIIIHGGGKK...",
    ".KKDTTHppppGHTTDIIIIIIIIIIIHHHGGKKK..",
    ".KKDDTTHppGGGGDDIIIIIIIIIIIHHHGGGKK..",
    ".KKKDDTTHGGGGGGGIIIIIIIIIIGHHHGGGKK..",
    "..KKKDDTTGGGDDDGGGIIIIIGGGGGHGGGGKK..",
    "...KKKTTTTTGDDDGGGGGGGGIGGGGGGGGGKK..",
    "...KKKTTTTTTTTDGGGGGGIIIIIGGGGGGGKKK.",
    "..KKKTTTTTTIIDDDGGGIIFFFFFKKHHHHKKKK.",
    "..KKTTTTTTTIDDODDIFFFFFFFFKKHHHHKKKK.",
    "..KKKKTTTTTTIDDDFFFFFFFFFFFKKKKKKKKKK",
    "...KKKTTTTTTIIDFFFFFFHHFFFFKKKKKKWWKK",
    "...KKTTTTTKKKIFFFFFFFFFFFFFWKKKKWWWKK",
    "...KKKKKHKKKKKFFFFFHHFFFFFFWWWHWWWWKK",
    "....KKKKHTKKKIFFFFFFFFFHHWWWHHWWWWKKK",
    "......KKKHHTTIIFFFFFFFFFWHHHWWWWWKKK.",
    ".......KKKHHTTIIFFFFFFFFFFFWWWFKKKK..",
    "........KKKHHHIIIIFFFFFFFFFFFKKKKK...",
    ".........KKKHHHHIIIIIFFFFFHKKKKK.....",
    "..........KKKKHHHHHHIIIIHKKKKK.......",
    "...........KKKKKKHHHHHKKKKKK.........",
    ".............KKKKKKKKKKKKK...........",
    "................KKKKKKK.............."
  ] };

  const eye = { x: 37, y: 11, rows: [
    "KKKKKKK.",
    ".KKKKWWK",
    ".KKKKWWK",
    ".KKKKKKK",
    ".KKKKKKK",
    ".KKKKKKK",
    ".KUUUUUK",
    "..KKKKK."
  ] };

  const lids = { x: 38, y: 15, rows: [
    "DD....DD",
    "DDDDDDDD",
    ".DDDDDD.",
    "...DD..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const t = frame % 64;
    const a = t * Math.PI / 32;
    paint([tail0, tail1, tail2, tail3, tail4, tail5, tail6][3 + Math.round(3 * Math.sin(a - .52))], 0, Math.round(2 * Math.sin(a)));
    paint(legs);
    paint(body);
    paint(head);
    const close = pulse(t, 21, 23, 24, 26) + pulse(t, 52, 53, 54, 56);
    if (close > .8) paint(lids);
    else stretch(eye, 41, 15, 1, 1 - close);
    return canvas;
  };
})();
return leopard_16bit;
},
function(){
const owl_plain_16bit = (() => {
  // フクロウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", W: "#fffef8", H: "#733b29",
    J: "#9f5127", O: "#c86e37", T: "#de893e", G: "#ffb31c",
    Y: "#ffdd54", I: "#ffd48a", F: "#ffebbf"
  };

  const body = { x: -1, y: 16, rows: [
    "....................KKKKKKK....................",
    "................KKKKKKKKKKKKKKK................",
    "..............KKKKKKKJJJJJKKKKKKK..............",
    ".......KKK...KKKKJJJOOOOOJJJJJKKKK.............",
    "......KKKKKKKKKJOOOOOOTTTTTOOJJJKKKK...KKK.....",
    "......KKHKKKKKOOOOOTTTTTTTTTTTOJJKKKK.KKKKK....",
    ".....KKKHHHKJOOOOTTTTTTTTTTTTTTTJJJKKKKKHKK....",
    ".....KKHHHHHHOOOTTTTTTTTTTTTTTTTTJJJKKKHHKKK...",
    "....KKKJJHHHHHHTTTTTTTTIIIIITTTTTTJJJHHHHHKK...",
    "....KKHJJJJJJHHHHTTTIIIIFFFFFIITTTTJHHHHHHKK...",
    "....KKHJJJJJJJJHHTIIIFFFFFFFFFFFITTTHHHHHHKK...",
    "...KKKOOOOOOOOJHHIIIFFFFFFFFFFFFFITTHOOOOHKKK..",
    "...KKHOOOOOOOOJHHIFFFFFFFFFFFFFFFFFTHOOOOHHKK..",
    "..KKKHOOOOOOOOJHHFFFFFFFFFFFFFFFFFFFHOOOOHHKK..",
    "..KKHHOOOOOOOOJHHFFFFFFFFFFFFFFFFFFFHOOOOHHKK..",
    ".KKKHOOOOOOOOOJHHFFFFFFFFFFFFFFFFFFFHHOOOHHKKK.",
    ".KKHHOOOOOJOOOJHHFFFFFFOFFFFFFFFOFFFFHOOOOHHKK.",
    ".KKHHOOOOOJJOOJHHOFFFFOOFFOFFFFOOFFFFHOOOOHHKK.",
    ".KKHHOOOOJJJJOJHHFOOFFOOFFFOOFOOOFFFFHOOOOHHKK.",
    ".KKHHHOOJJJJJJHHHFOOOOOFFFFOOOOOFFFFFHOOOOHHKKK",
    "KKKHHHJJJJJJJHHHHFFOOOOFFFFFOOOOFFFFFHHHOOHHHKK",
    "KKHHHJJJJJJJJHHHFFFOOOOFFFFFOOOOFFFFFHHHHHHHHKK",
    "KKHHHJJJJJJJHHHIFFFFFFFFFFFFFFFFFFFFFHHHHHHKKKK",
    "KKHHHJJJJJJHHHIIFFFFFFTFFFFFTFFFFFFFFHHHHHHKKK.",
    "KKHHHJJJJJHHHHTIIFFFFFFTTFFTTFFFFFFFJJHHHHHKK..",
    "KKKKKHHHHHHHHOTIIFFFFFFTTTTTTFFFFFFFJHHKKHHKK..",
    ".KKKHHHHHHHHOOOTIIFFFFFFTTTTFFFFFFFJJHKKKKKKK..",
    "..KKKKHHHHHJOOOOTIIIFFFFTTTTFFFFFIJJHKKKKKKK...",
    "...KKKKKHHHHJJJJJJJJJFFFFFFFFJJJJJJJHKK........",
    ".....KKKKKKKGIIIIIIIGJIIFFFFGIIIIIIGGKKK.......",
    ".......KKKKGGIIIIIIIGGJIIIIGGIIIIIIGGGKK.......",
    ".........KKGGGGHGGGHGGJOOJJGGGHGGGHGGGKK.......",
    ".........KKGGGGHGGGHGGJJJJHGGGHGGGHGGGKK.......",
    ".........KKKGGGHGGGHGJKKKKKKGGHGGGHGGKKK.......",
    "..........KKKJJHJJJHJKKKKKKKKJHJJJHJKKK........",
    "...........KKKKKKKKKKKK....KKKKKKKKKKK.........",
    "............KKKKKKKKKK......KKKKKKKKK.........."
  ] };

  const mask0 = { x: -1, y: -2, rows: [
    "....................KKKKKKKKKK..................",
    "...............KKKKKKKKKKKKKKKKKKKKK............",
    "............KKKKKKKKKHJJJJJJJKKKKKKKKK..........",
    "..........KKKKKKJOOOOOOOOOOOOOOOOOJKKKKK........",
    "........KKKKKJJOOTTOOOOOOOTTOOOOOOOOJKKKKK......",
    "......KKKKKJJTTTTTTOOTOOOOTTTTTOOOOOOJJKKKKK....",
    ".....KKKKJJTTTTTTTOOTTTTOTTTTTTOOOOOOJJJJKKKK...",
    "....KKKJJOJJTTTTTTTTTTTTTTTTTTOOOJJJJJJJOJJKK...",
    "....KKJJOTTJJJJJTTTTTTTTTTTTTTOOJJJJJJJOOOJKKK..",
    "...KKKJJOTTTTJJJJJJJTTTTTTTTTOOJJJJJJFFFFOJJKK..",
    "...KKJJOTTTIIIJJJJJJJJTTOOTTTOOJJJJHHHFFFFJJKKK.",
    "...KKJJTTIIIFFFFJJJJJJJIOOOOOOJJHHHDDDHHHFFJHKK.",
    "..KKKJOOIIIFFFFHHHHHJJJJIOOOOJJHDDDDDDDDDHFFHKK.",
    "..KKJJOIIIFFFHHHDDDHHHJJJIOOJJHDDDDDDDDDDDHFFKKK",
    ".KKKJOIIIFFHHDDDDDDDDDHHJFIOJHDDDDDDDDDDDDDHFHKK",
    ".KKJJOIIFFHHDDDDDDDDDDDHHJFJJHDDDDDDDDDDDDDHFHKK",
    ".KKJOIIFFFHDDDDDDDDDDDDDHJJJJHDDDDDDDDDDDDDHFFKK",
    "KKKJOIIFFHDDDDDDDDDDDDDDDHJJHDDDDDDDDDDDDDDDHFKK",
    "KKJOOIIFFHDDDDDDDDDDDDDDDHJJHDDDDDDDDDDDDDDDHFKK",
    "KKJOIIFFHHDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDDDHFKK",
    "KKHJIIFFHDDDDDDDDDDDDDDDDDHJJHDDDDDDDDDDDDDHFWKK",
    "KKHJIIFFHDDDDDDDDDDDDDDDDDHHHHDDDDDDDDDDDDDWWWKK",
    "KKHHIWFFHDDDDDDDDDDDDDDDDDHHTTHDDDDDDDDDDDWWWHKK",
    "KKHHIIWFHHDDDDDDDDDDDDDDDHTYYYTTHDDDDDDDWWWWWHKK",
    "KKHHHIWWWHDDDDDDDDDDDDDDHTTYYYTTHDDDDDWWWWWWIHKK",
    "KKHHHIIWWWDDDDDDDDDDDDDDDHTTTTTHHHWWWWWWWWWWHKKK",
    "KKHHHIIWWWWDDDDDDDDDDDDWWHHTTTTHWWWWWWWWWWIIKKK.",
    "KKHHHHIIWWWWWDDDDDDDWWWWWWHHTTHWWWWWWWWWWWIHKK..",
    "KKHHHHWWWWWWWWWDDWWWWWWWWWHHHTHWWWWWWWWWIIHKKK..",
    "KKKHHWWWWWWWWWWWWWWWWWWWWWWHHHWWWWWWWIIIIHKKK...",
    ".KKKKHHHWWWWWWWWWWWWWWWWWWWHHHHHHHHIIIHHHKKK....",
    "..KKKKKHHIIIFFFWWWWWWWWIHHHHHHHHHHHHHHHKKKK.....",
    "....KKKKKHHIIIIFFFFFIIHHHHHHHHHHHHHHKKKKKK......",
    "......KKKKKKHHIIIIIHHHHHHHKKKKKKKKKKKKKK........",
    "........KKKKKKKKKKHHHHKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKK.....................",
    ".................KKKKKK........................."
  ] };

  const mask1 = { x: -1, y: -2, rows: [
    "...................KKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKJJJJJJJJKKKKKKKKK............",
    "..........KKKKJJJJOOOOOOOOOOOOJJJKKKKKK..........",
    "........KKKKJJJJTTTTOOOOOOOTOOOOOOOJKKKKKK.......",
    "......KKKKKJTTTTTTTOOOTOOOTTTTOOOOOOOJKKKKK......",
    ".....KKKKJJJJTTTTTTOTTTTTOTTTTTTOOOOOOOJJKKK.....",
    "....KKKJJJTTJJJTTTTTTTTTTTTTTTTOOOOJJJJJOJKKK....",
    "....KKJJOOTTTJJJJJITTTTTTTTTTTTOOJJJJJJOOOJKKK...",
    "...KKKJJOTTIIIIJJJJJIITTTTTTTTOOJJJJJJOOOOJHKK...",
    "...KKJJOTIIIFFFFJJJJJJFIOOTTTOOOJJJJJFFFFOJJKKK..",
    "...KKJJTIIIFFFFHHHHHJJJFIOOOOOOJJJJHHHFFFFOJHKK..",
    "...KKJOIIIFFFHHHDDDHHHJJFIOOOOJJHHHDDDHHHFFJJKKK.",
    "..KKKJIIIFFHHDDDDDDDDDHHJFIOOJJHDDDDDDDDDHFFJHKK.",
    "..KKJJIIFFHHDDDDDDDDDDDHHJFOFJHDDDDDDDDDDDHFFHKKK",
    "..KKJIIFFFHDDDDDDDDDDDDDHJJFJHDDDDDDDDDDDDDHFJHKK",
    ".KKKJIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFJHKK",
    ".KKJOIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFFHKK",
    ".KKJIIFFHHDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKJIIFFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKHIIFFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKHIWFFHDDDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDHFWKKK",
    "KKKHIIWFHHDDDDDDDDDDDDDDDHHHTHDDDDDDDDDDDDDWWWKK.",
    "KKHHHIWWFHDDDDDDDDDDDDDDDHTYYYTHDDDDDDDDDWWWWHKK.",
    "KKHHHIIWWHDDDDDDDDDDDDDDHTTYYYTTHDDDDDDWWWWWWHKK.",
    "KKHHHIIWWWHDDDDDDDDDDDDDHHTTTTTTHDWWWWWWWWWWIHKK.",
    "KKHHHHIIWWWWDDDDDDDDDDDWWHHTTTTHWWWWWWWWWWWWHKKK.",
    "KKHHHHIWWWWWWWDDDDDWWWWWWWHHTTTHWWWWWWWWWWIIKKK..",
    "KKKHHWWWWWWWWWWWWWWWWWWWWWHHHTHWWWWWWWWWWIIKKK...",
    ".KKKKHHWWWWWWWWWWWWWWWWWWWWHHHHWWWWWWWWIIIKKK....",
    "..KKKKHHHIWWWWWWWWWWWWWWWWWHHHJHWWWWWIIIIKKK.....",
    "....KKKHHHHIIIIWWWWWWWWHHHHHHHHHHHHIIIHKKKK......",
    ".....KKKKHHHHHIIIIIHHHHHHHHHHHHHHHHHHKKKKK.......",
    "......KKKKKKHHHHHHHHHHHHHKKKKKHHHHHKKKKK.........",
    "........KKKKKKKKKHHHHKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKK...KKKKKKK.............",
    "................KKKKKK..........................."
  ] };

  const mask2 = { x: -1, y: -2, rows: [
    "....................KKKKKKKKKK...................",
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKKJJJJJJJJKKKKKKKKK...........",
    "..........KKKKKJJJOOOOOOOOOOOOOJJJKKKKKK.........",
    "........KKKKKJJJOTTTTOOOOOOOTOOOOOOOJKKKK........",
    "......KKKKKJJTTTTTTTOOOTOOOTTTTOOOOOOOJKKKK......",
    ".....KKKKJJOJJTTTTTTOTTTTTOTTTTTTOOOOOOJKKKK.....",
    ".....KKJJOOTTJJJTTTTTTTTTTTTTTTTOOOOOOJJJJKKK....",
    "....KKKJJOTTTTJJJJJTTTTTTTTTTTTTOOJJJJJJJOJKKK...",
    "....KKJJOTTIIIIJJJJJJITTTTTTTTTOOJJJJJJJOOOJKK...",
    "...KKKJJTIIIFFFFJJJJJJJITOOTTTOOJJJJJJFFFOOJKKK..",
    "...KKJJOIIIFFFFHHHHHJJJJIOOOOOOJJJJHHHFFFFOJJKK..",
    "...KKJJIIIFFFHHHDDDHHHJJJIOOOOFJHHHDDDHHHFFJJKKK.",
    "..KKKJIIIFFHHDDDDDDDDDHHJJIOOFJHDDDDDDDDDHFFJHKK.",
    "..KKJJIIFFHHDDDDDDDDDDDHHJFOFJHDDDDDDDDDDDHFFHKK.",
    ".KKKJIIFFFHDDDDDDDDDDDDDHJJFJHDDDDDDDDDDDDDHFJKKK",
    ".KKJJIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFJHKK",
    ".KKJOIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFFHKK",
    ".KKJIIFFHHDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKHIIFFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKHIWFFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    "KKKHIIWFHDDDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDHFFHKK",
    "KKHHIIWWHHDDDDDDDDDDDDDDDHHHTHDDDDDDDDDDDDDHFWKKK",
    "KKHHHIIWWHDDDDDDDDDDDDDDDHTYYYTHDDDDDDDDDDDWWWKK.",
    "KKHHHIIWWWDDDDDDDDDDDDDDHTTYYYTTHDDDDDDDDWWWWHKK.",
    "KKHHHIIFWWWDDDDDDDDDDDDDHHTTTTTTHDDDDDDWWWWWWHKK.",
    "KKHHHHIWWWWWWDDDDDDDDDDWWHHTTTTHWWWWWWWWWWWWHHKK.",
    "KKKHHWWWWWWWWWWDDDDWWWWWWWHHTTTHWWWWWWWWWWWWHKKK.",
    ".KKKKHHWWWWWWWWWWWWWWWWWWWHHHTHWWWWWWWWWWWIHKKK..",
    "..KKKKHHIIWWWWWWWWWWWWWWWWWHHHHWWWWWWWWWIIHKKK...",
    "....KKKHHIIIFWWWWWWWWWWWWWWHHHJHWWWWWIIIIHKKK....",
    ".....KKKKHHIIIIFFWWWWWWHHHHHHHHHHHHIIIHHHKKK.....",
    "......KKKKKHHHIIIIIHHHHHHHHHHHHHHHHHHHHKKKK......",
    "........KKKKKKHHHHHHHHHHHKKKKKHHHHHKKKKKKK.......",
    "..........KKKKKKKKHHHKKKKKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKK...KKKKKKK.............",
    ".................KKKKK..........................."
  ] };

  const mask3 = { x: -1, y: -2, rows: [
    ".....................KKKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKJJJJJJJJKKKKKKKKK..........",
    ".........KKKKKKJJJJOOOOOOOOOOOOOJJJKKKKK.........",
    ".......KKKKKKJJJOOTTTTOOOOOOOTOOOOOOOJKKK........",
    "......KKKKJJOOTTTTTTTOOOTOOOTTTTOOOOOOJKKKK......",
    "......KKJJOOOJJTTTTTTOTTTTTOTTTTTTOOOOOJKKKK.....",
    ".....KKKJOOTTTJJJTTTTTTTTTTTTTTTTOOOOOOOOJKKK....",
    ".....KKJJOTTTTIJJJJJTTTTTTTTTTTTTOOJJJJJJJJKKK...",
    "....KKKJOTTIIIIFJJJJJJTTTTTTTTTTOOJJJJJJJJOJKKK..",
    "....KKJJOIIIFFFFFJJJJJJJTTOOTTTOFJJJJJJJFOOOJKK..",
    "...KKKJOIIIFFFFHHHHHJJJJJOOOOOOFJJJHHHFFFFOOJKKK.",
    "...KKJOIIIFFFHHHDDDHHHJJJIOOOOFJHHHDDDHHHFFOJHKK.",
    "..KKKJIIIFFHHDDDDDDDDDHHJJIOOFJHDDDDDDDDDHFFJHKK.",
    "..KKJOIIFFHHDDDDDDDDDDDHHJJOFJHDDDDDDDDDDDHFFJKK.",
    ".KKKJIIFFFHDDDDDDDDDDDDDHJJFJHDDDDDDDDDDDDDHFJKKK",
    ".KKJOIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFJHKK",
    ".KKJOIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFFHKK",
    ".KKHIIFFHHDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDDDHFHKK",
    ".KKHIWFFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    "KKKHIIWFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    "KKHHIIWWHDDDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDHFFHKK",
    "KKHHIIFWWHDDDDDDDDDDDDDDDHHHTHDDDDDDDDDDDDDHFIHKK",
    "KKHHHIIWWWDDDDDDDDDDDDDDDHTYYYTHDDDDDDDDDDDHFWKKK",
    "KKHHHIIFWWWDDDDDDDDDDDDDHTTYYYTTHDDDDDDDDDHWWWKK.",
    "KKHHHIIWWWWWDDDDDDDDDDDDHHTTTTTTHDDDDDDDDWWWWHKK.",
    "KKKHHWWWWWWWWWDDDDDDDDDWWHHTTTTHWWHDDDHWWWWWWHKK.",
    ".KKKKHIWWWWWWWWDDDDWWWWWWWHHTTTHWWWWWWWWWWWWHHKK.",
    "..KKKKHIIIWWWWWWWWWWWWWWWWHHHTHWWWWWWWWWWWWWHKKK.",
    "....KKKHIIIFFWWWWWWWWWWWWWWHHHHWWWWWWWWWWWHHKKK..",
    ".....KKKKIIIFFFWWWWWWWWWWWWHHHJHWWWWWWWIIHHKKK...",
    "......KKKKKIIIIFFWWWWWWHHHHHHHHHHHHIIIHHHHKKK....",
    "........KKKKKHIIIIIHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "..........KKKKKKHHHHHHHHHKKKKKHHHHHHHKKKKKK......",
    "............KKKKKKHHHKKKKKKKKKKKKKKKKKKKKK.......",
    "...............KKKKKKKKKKK...KKKKKKKKK...........",
    ".................KKKKK..........................."
  ] };

  const mask4 = { x: -1, y: -2, rows: [
    "...............KKKKKKKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKK................",
    "...........KKKKKJJJJJJJJJJJJJJKKKKKKKK............",
    ".........KKKKKJJJJJJOOOOOOOOOOOJJKKKKKKK..........",
    ".......KKKKKJJJTTTTTTTTOOOOOOOTOOOOJJKKKK.........",
    "......KKKKJJOOJTTTTTTTOOTTOOOTTTOOOOOOJKKK........",
    "......KKJJOOOTTJJTTTTTTTTTTOTTTTTTOOOOOJKKKK......",
    ".....KKKJOOTTTIIJJJTTTTTTTTTTTTTTTTOOOOOJKKKK.....",
    ".....KKJJOTIIIIFFJJJJITTTTTTTTTTTTOOOOOJJJJKK.....",
    "....KKKJOIIIFFFFFFJJJJJITTTTTTTTTOOJJJJJJJOKKK....",
    "....KKJJIIIFFFFHHHHHJJJJITOOTTTOOOJJJJJJJOOOKKK...",
    "...KKKJIIIFFFHHHDDDHHHJJJIOOOOOOFJJJJJJFFOOOJKK...",
    "...KKJIIIFFHHDDDDDDDDDHHJJIOOOOFJJJHHHFFFFOOJKKK..",
    "..KKKJIIFFHHDDDDDDDDDDDHHJJOOOFJHHHDDDHHHFFOJJKK..",
    "..KKJIIFFFHDDDDDDDDDDDDDHJJFOFJHDDDDDDDDDHFFJJKKK.",
    "..KKJIIFFHDDDDDDDDDDDDDDDHJJFJHDDDDDDDDDDDHFFJHKK.",
    "..KKJIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFJHKK.",
    ".KKKIIFFHHDDDDDDDDDDDDDDDHHJJHDDDDDDDDDDDDDHFJJKKK",
    ".KKHIWFFHDDDDDDDDDDDDDDDDDHJJHDDDDDDDDDDDDDHFFJHKK",
    ".KKHIWWFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFJHKK",
    ".KKHIIWWHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHHKK",
    "KKKHIIWWWHDDDDDDDDDDDDDDDHHHHDDDDDDDDDDDDDDDHFHHKK",
    "KKHHHIIWWHDDDDDDDDDDDDDDDHHHTHDDDDDDDDDDDDDHFFHKKK",
    "KKHHHIIWWWDDDDDDDDDDDDDDDHTYYYHDDDDDDDDDDDDHFIHKK.",
    "KKHHHIIFWWWDDDDDDDDDDDDDHTTYYYTHDDDDDDDDDDDHWWHKK.",
    "KKKHHWWWWWWWWDDDDDDDDDDHHHTTTTTTHDDDDDDDDDWWWWHKK.",
    ".KKKHHWWWWWWWWWDDDDDDDHWWHHTTTTHWWDDDDDWWWWWWHKKK.",
    "..KKKHHIWWWWWWWWWWWWWWWWWWHHTTTHWWWWWWWWWWWWWHKK..",
    "...KKKKHIIWWWWWWWWWWWWWWWWHHHTHWWWWWWWWWWWWWHHKK..",
    "....KKKKHIIIFWWWWWWWWWWWWWWHHHHWWWWWWWWWWWIWHKKK..",
    "......KKKHHIIIIWWWWWWWWWWWWHHHWWWWWWWWWWIIHHKKK...",
    ".......KKKKHHHIIIWWWWWWHHHHHHHHHIIWWWIIIIHKKKK....",
    "........KKKKKHHHHHHHHHHHHHHHHHHHHHHIIIHHHKKKK.....",
    "..........KKKKKHHHHHHHHHKKKHHHHHHHHHHHHKKKK.......",
    "............KKKKKHHHKKKKKKKKKKKHHHHKKKKKKK........",
    "..............KKKKKKKKKKK.KKKKKKKKKKKKKK..........",
    "................KKKKK.........KKKKKK.............."
  ] };

  const mask5 = { x: -1, y: -2, rows: [
    "................KKKKKKKKKKKKKKKK..................",
    ".............KKKKKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKJJJJOOOOOJJJJJKKKKKKKK...........",
    "........KKKKKKJJJOOOOOOOOOOOOOOOJJKKKKKKK.........",
    ".......KKKKJJOOTTTTTTTTTOOOOOOOTOOOOJJKKKK........",
    "......KKKJJOOOJTTTTTTTTOTTOOOOTTTOOOOOOJKKK.......",
    "......KKJJOOTTTJJTTTTTTTTTTTOTTTTTOOOOOOJKKK......",
    ".....KKKJJOTTTTIJJJITTTTTTTTTTTTTTTOOOOOOJKKK.....",
    ".....KKJJOTTIIIIFJJJJIITTTTTTTTTTTOOOOOOOOJKKK....",
    "....KKKJJOIIIFFFFFJJJJJFITTTTTTTTTOOJJJJJJJJKKK...",
    "....KKJJOIIIFFFFHHHHHJJJJITOTTTTTOOJJJJJJJJOJKKK..",
    "...KKKJOIIIFFFHHHDDDHHHJJJIOOOTTOFJJJJJJJFOOOJKK..",
    "...KKJJIIIFFHHDDDDDDDDDHHJFIOOOOFJJJHHHFFFFOOJKK..",
    "..KKKJOIIFFHHDDDDDDDDDDDHHJFOOOJJHHHDDDHHHFFOJKKK.",
    "..KKJJIIFFFHDDDDDDDDDDDDDHJJFOJJHDDDDDDDDDHFFJHKK.",
    "..KKJOIIFFHDDDDDDDDDDDDDDDHJFJJHDDDDDDDDDDDHFFHKK.",
    ".KKKJOIIFFHDDDDDDDDDDDDDDDHJJJHDDDDDDDDDDDDDHFJKK.",
    ".KKHHIIFFHHDDDDDDDDDDDDDDDHHJJHDDDDDDDDDDDDDHFJKKK",
    ".KKHHIWFFHDDDDDDDDDDDDDDDDDHJJHDDDDDDDDDDDDDHFFHKK",
    ".KKHHIWWFHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    "KKKHHIIWWHDDDDDDDDDDDDDDDDDHJHDDDDDDDDDDDDDDDHFHKK",
    "KKHHHIIWWHHDDDDDDDDDDDDDDDHHJHDDDDDDDDDDDDDDDHFHKK",
    "KKHHHHIWWWHDDDDDDDDDDDDDDDHHTJHDDDDDDDDDDDDDHFFHKK",
    "KKHHHHIIWWWDDDDDDDDDDDDDDHTYYYHDDDDDDDDDDDDDHFIKKK",
    "KKKHHHIWWWWWDDDDDDDDDDDDHTTYYYTHDDDDDDDDDDDDHFHKK.",
    ".KKKHWWWWWWWWWDDDDDDDDDDHHTYYYTTHDDDDDDDDDDHWWHKK.",
    "..KKKHHWWWWWWWWDDDDDDDDWWHHTTTTTHDDDDDDDDDWWWWHKK.",
    "...KKKHHIIWWWWWWWWWWWWWWWHHTTTTHWWHHDDDWWWWWWHKKK.",
    "....KKKHHIIIWWWWWWWWWWWWWHHHTTTWWWWWWWWWWWWWWHKK..",
    ".....KKKHHIIIFWWWWWWWWWWWWHHHTWWWWWWWWWWWWWWHHKK..",
    "......KKKKHHIIIIWWWWWWWWWWHHHHWWWWWWWWWWWWIHHKKK..",
    ".......KKKKKHHHIIIIIHHHHHHHHHHHHHWWWWWIIIIHKKKK...",
    ".........KKKKKKHHHHHHHHHHHHHHHHHHHHHIIIHHHKKKK....",
    "...........KKKKKKHHHHHKKKKKHHHHHHHHHHHHHKKKK......",
    "..............KKKKKKKKKKKKKKKKKHHHHHKKKKKKK.......",
    "................KKKKKKK...KKKKKKKKKKKKKKK.........",
    "..............................KKKKKKK............."
  ] };

  const eyes = { x: 8, y: 10, rows: [
    ".......GGG................GGG......",
    "....GGGYKKKGG..........OGGYKKKGO...",
    "...GGYKKKKKKKG........OGYYKKKKKGO..",
    "..GGYKKWWWKKKKG......OGYYKWWWKKKGO.",
    ".OGYYKKWWWKKKKGO.....OGYYKWWWKKKGO.",
    ".OGYYKKWWWKKKKGO.....GYYKKWWWKKKKG.",
    ".GYYKKKKKKKKKKKG....OGYYKKKKKKKKKGO",
    "OGYYKKKKKKKKKKKGO...OGYYKKKKKKKKKGO",
    "OGYYKKKKKKKKKKKGO...OOGYYKKKKKKKGOO",
    "OOGYYKKKKKKKKKGOO....OGYYKKKKIIKGO.",
    ".OGYYKKKKKKIIKGO.....OOGYYKKKKKGOO.",
    ".OGGYKKKKKKIIKGO.....OOOGGYKKKGOOO.",
    ".OOGGYKKKKKKKGOO......OOOOGGGOOOO..",
    "..OOGGGYKKKGGOO........OOOOOOOOO...",
    "...OOOOGGGOOOO............OOO......",
    "....OOOOOOOOO......................",
    ".......OOO........................."
  ] };

  const blink = { x: 8, y: 10, rows: [
    ".......FFF................FFF......",
    "....FFFFFFFFF..........FFFFFFFFF...",
    "...FFFFFFFFFFF........FFFFFFFFFFF..",
    "..FFFFFFFFFFFFF......FFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFF.....FFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFF.....FFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFF....FFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFF...FFDDDFFFFFFDDDF",
    "FFDDDFFFFFFFDDDFF...FFDDDDDFFDDDDDF",
    "FFDDDDDFFDDDDDDFF....FFFDDDDDDDDFF.",
    ".FFFDDDDDDDDDFFF.....FFFFFDDDDFFFF.",
    ".FFFFFDDDDFFFFFF.....FFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFF......FFFFFFFFFFF..",
    "..FFFFFFFFFFFFF........FFFFFFFFF...",
    "...FFFFFFFFFFF............FFF......",
    "....FFFFFFFFF......................",
    ".......FFF........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const lean = pulse(t, 5, 17, 28, 39) - .65 * pulse(t, 39, 48, 56, 65);
    const shut = pulse(t, 24, 26, 27, 29) + pulse(t, 55, 57, 59, 62);
    paint(body);
    const nod = Math.round(3 * lean);
    paint([mask0, mask1, mask2, mask3, mask4, mask5][nod + 2]);
    const face = shut > .5 ? blink : eyes;
    face.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = face.x + i;
        const dy = Math.round(nod * (x < 26 ? -.34 : .54));
        dot(x + Math.round(nod * .32), face.y + j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return owl_plain_16bit;
},
function(){
const budgie_16bit = (() => {
  // セキセイインコ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#26303b", B: "#675a70", W: "#fffefa",
    H: "#77422d", J: "#a95c31", T: "#f5b671", G: "#fcbf1e",
    Y: "#ffeb24", I: "#ffde9b", F: "#fffeb0", V: "#12482e",
    N: "#258333", U: "#4dbf30", L: "#9ee524", Q: "#134461",
    Z: "#068d94", X: "#2ee8c6", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", h: "#777afa", p: "#ffbfa5"
  };

  const tail = { x: -2, y: 27, rows: [
    ".................KKK.........",
    "................KKKKKK.......",
    "...............KKKQKKKKKK....",
    "..............KKKQQZZKKKKK...",
    ".............KKKQQZZZZZZKKKK.",
    "............KKKQQZZXXZZQQKKKK",
    "............KKQQZXXXZZQQQQQKK",
    "...........KKKQXXXXZZQNNQQKKK",
    "..........KKKXXXXXXZQNNNQKKK.",
    ".........KKKXXXXXXZQNNNQKKK..",
    "........KKKXXXXXXZQNNNKKKK...",
    ".......KKKXXXXXXZQNNNKKKK....",
    "......KKKQXXXXXZQNNNKKK......",
    ".....KKKQXXXXZZNNNNKKK.......",
    "....KKKQXXXZZZNNNNKKK........",
    "....KKQXXZZZZNNNQKKK.........",
    "...KKKQZZZZZNNNKKKK..........",
    "..KKKQZZZZQNNNKKKK...........",
    ".KKKQZZQQQNNNKKK.............",
    "KKKQQQQQQQNNKKK..............",
    "KKQQQKQQQQKKKK...............",
    "KKKKKQQQKKKKK................",
    ".KKKKQKKKKK..................",
    "...KKKKKK....................",
    "....KKK......................"
  ] };

  const chest = { x: 9, y: 10, rows: [
    "...................KKKKKKKKK...........",
    "................KKKKKKKKKKKKK..........",
    "..............KKKKKKUUUUUNNKKKK........",
    ".............KKKKUUUUUUUUUUUKKKK.......",
    "...........KKKKUUUUUUULLLLLUUUKKK......",
    ".......KKKKKKKUUUUUULLLLLLLLLUUKKK.....",
    ".....KKKKKKKNUUUUULLLLLLLLLLLLLUKKK....",
    "....KKKKNNNNUUUUULLLLLLLLLLLLLLLUKKK...",
    "....KKNNNNNUUUUULLLLLLLLLLLLLLLLLUKKK..",
    "....KKNNNNNUUUULLLLLLLLLLLLLLLLLLLKKKK.",
    "...KKKNNNNUUUULLLLLLLLLLLLLLLLLLLYYYKK.",
    "...KKNNNNNUUUULLLLLLLLLLLLLLYYYYYYYYKK.",
    "...KKNNNNUUUULLLLLLLLLLLLYYYYYYYYYYYKK.",
    "...KKNNNNUUUULLLLLLLLLLLLYYYYYYYYYYYKK.",
    "..KKKNNNNUUUULLLLLLLLLLLLLYYYYYYYYYYKK.",
    "..KKNNNNNUUUULLLLLLLLLLLLLYYYYYYYYYYKKK",
    "..KKNNNNUUUUUUUUUULLLLLLLLYYYYYYYYYYLKK",
    "..KKNNNNUUUUUUUUUUUUUUUULLYYYYYYYYYYLKK",
    ".KKKNNNNUUUUUUUUUUUUUUUULLLYYYYYYYYYLKK",
    ".KKNNNNNUUUUUUUUUUUUUUUULLLYYYYYYYYYLKK",
    ".KKNNNNNUUUUUUUUUUUUUUUULLLYYYYYYYYYLKK",
    ".KKNNNNNNUUUUUUUUUUUUUUULLLYYYYYYYYYNKK",
    "KKKNNNNNNUUUUUUUUUUUUUUULLLLYYYYYYYYNKK",
    "KKNNNNNNNUUUUUUUUUUUUUULLLLLYLLYYYYLNKK",
    "KKNNNNNNNUUUUUUUUUUUUUULLLLLLLLLYYYLKKK",
    "KKNNNNNNNNUUUUUUUUUUUULLLLLLLLLLYYLNKK.",
    "KKKNNNNNNNUUUUUUUUUUUULLLLLLLLLLYYLKKK.",
    ".KKKNNNNNNNUUUUUUUUUULLLLLLLLLLLYLNKK..",
    "..KKKKNNNNNUUUUUUUUUULLLLLLLLLLLLUKKK..",
    "...KKKKNNNNNUUHHHUUULLLLLLLLLLLLUNKK...",
    ".....KKKNNNNUUHHHHHHHLLLLLLLLLLUNKKK...",
    "......KKKNNNNNHHHHHHHLLLLLLLLUUNKKK....",
    ".......KKKKNNNNHppHHHULLLLLUUUHHKK.....",
    "........KKKKNNNHppppHUUUUUUUppHHKK.....",
    "..........KKKKKHppppHUUUUNHpppHHKKKKK..",
    "..........KKKKKHpppHHNNNHHHpppHHHKKKKK.",
    "........KKKKKHHppppHHKKKKHHpppppppHHKK.",
    ".......KKKKHHppppppppHHKKHHHppppppHHKK.",
    ".......KKHHppppHpppHpppHHHHHHHHHHHHHKK.",
    ".......KKKHHHHHHHHHHHHHHKKKKKKKKKKKKKK.",
    "........KKKHHHHHHHHHHHHKKKKKKKKKKKKKK..",
    ".........KKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKKKKKKK..............."
  ] };

  const wing = { x: 5, y: 14, rows: [
    "................K............",
    "...............KVKK..........",
    "..............KVVNVKK........",
    ".............KVVLNNNVKK......",
    "...........KKVVLLLLNNVVKK....",
    "..........KVVDLLLLLLLNNVVK...",
    ".........KVVNDDLLLLLDLLNVK...",
    "........KVVNDDDDLLLDDDLLVVK..",
    ".......KVVNLDDDDLDDDDDDLNVK..",
    ".......KVNLDDDDDDDDDDDDDNVVK.",
    "......KVVNLDDLDDDDDDDDDDNVVK.",
    "......KVNNDLLLLDDDDLDDDLNNVVK",
    ".....KVVNLLDLLLLDLLLLLDLNNVVK",
    ".....KVVNLLDDLLLLLLDDLLLNNVVK",
    ".....KVVNLDDDDDLLDDDDDDDNVVK.",
    "....KVVNNLDDDDDDDDDDDDDLNVVK.",
    "....KVVNNDDLDDDDDDDDDDLNVVK..",
    "...KVVVNNLLLQDDDLLDDLLNNVVK..",
    "...KVVVNLLLQQDLDDLLLLNNVVK...",
    "..KVVVNNLLQQQLLDDDDDNNNVK....",
    "..KVVVNNLQQQLLDDDDDNNNVK.....",
    "..KVVVNNQQQQDLDDDDNNVVK......",
    ".KVVVVNQQQQDDDDDNNVVVK.......",
    ".KVVVNQQQQDDDDDNVVVVK........",
    "KVVVVQQQQDDDNNVVVVVK.........",
    "KVVVQQQQVVVVVVVVVKK..........",
    ".KKKKKKVVVVVVVKKK............",
    ".....KVVVVKKKK...............",
    "....KVVKKK...................",
    ".....KK......................"
  ] };

  const head = { x: 16, y: -2, rows: [
    "..............KKKKKKK..................",
    "..........KKKKKKKKKKKKKKK..............",
    "........KKKKKKKLLLLLKKKKKKKKK..........",
    ".......KKKKULLLLLLLLGGGGKKKKKK.........",
    "......KKKULLLLNNLLLGYYYYYYYGKKK........",
    ".....KKKLLLLLLNNNNGYYYYYFFFYGKKK.......",
    "....KKKLLLDDLLLNNNYYFFFFFFYYYGKKK......",
    "...KKKLLLLDDDDLLLGYFFFFFFYYYYYGKK......",
    "..KKKLLLLLLDDDDDGYYFFFFFYYYYYYGKKK.....",
    "..KKULLDDLLLLDDGYYFFFFFFYYYYYYYGKKK....",
    ".KKKLLLDDDDLLLLGYYFFFFFYYYYYYYYYGKK....",
    ".KKULLLLDDDDDLGYYFFFFFFYYYYYYYYYGKKK...",
    ".KKUDDLLLLDDDDGYYYYYYYYYYYYYYYYYGGKK...",
    "KKKLDDDDLLLLDDYYYYYYYYYYYYYYYYYYGGKK...",
    "KKULDDDDDDLLLLYYYYYYYYYYYYYYYYYYGGKKK..",
    "KKULDDDDDDDDLYYYYYYYYYYYYYYYYYcccGGKK..",
    "KKUDDDDDDDDLLYYYYYYYYYYYYYYYYcddddGKK..",
    "KKUDDDDDDDLLYYYYhbbYYYYYYYYYccddbbcKKK.",
    "KKUDDDDDLLLLYYYhhhbbYYYYYYYYHcccbbHHKK.",
    "KKNUDDDDDDLLGYhhhhhbbYYYYYYYHTcccITHKKK",
    "KKKULDDDDDDDGYbhhhbbbYYYYYYYYHTIIITHHKK",
    ".KKUULLDDDDDDDbbhbbbbYYYYYYYYHTIIITTHKK",
    ".KKNULLLDDDLDDKbbbbbKYYYYYYYYHHTTTTTHKK",
    ".KKNUULLLLLLDDGKbbbKYYYYYYYYYHHTTTTHKKK",
    ".KKKNUULLLLLLGGGKKKYYYYYYYYYYYHHTTTHKK.",
    "..KKKNUULLLLLGGGGGYYDDYYDDYYYGHHHTHKKK.",
    "...KKNNUUULLLLGGGGGGDDYYDDYGGGKHHHHKK..",
    "...KKKNNUUUULLLGGGGGDDYYYGGGGKKKKHKKK..",
    "....KKKNNUUUUUULGGGGGGGGGGGGKKKKKKKK...",
    ".....KKKNNNUUUUUUGGGGGGGGGGKKK..KKK....",
    "......KKKKNNNNNUUUUUNNNNNKKKK..........",
    ".......KKKKKNNNNNNNNNNNKKKKK...........",
    ".........KKKKKKNNNNNKKKKKK.............",
    "...........KKKKKKKKKKKKK...............",
    "..............KKKKKKK.................."
  ] };

  const eye = { x: 34, y: 7, rows: [
    "....WWW....",
    "..WWBKKKW..",
    ".WWBKKWWWW.",
    ".WBKKKWWWK.",
    "WBKKKKWWWKK",
    "WBKKKKKKKKK",
    "WBKKKKKKKKK",
    ".WBKKKKKKK.",
    ".WWBKJJJKW.",
    "..WWBKKKW..",
    "....WWW...."
  ] };

  const blink = { x: 35, y: 12, rows: [
    "DD.....DD",
    "DDDD.DDDD",
    ".DDDDDDD.",
    "...DDD..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const bob = pulse(t, 6, 11, 12, 19) + pulse(t, 20, 24, 25, 31);
    const y = Math.round(bob * 3);
    paint(tail, 0, -Math.round(2 * Math.sin(t * Math.PI / 15)));
    paint(chest);
    paint(wing);
    paint(head, Math.round(bob), y);
    const closed = t === 11 || t === 12 || t === 42 || t === 43;
    paint(closed ? blink : eye, Math.round(bob), y);
    return canvas;
  };
})();
return budgie_16bit;
},
function(){
const stagbeetle_plain_16bit = (() => {
  // クワガタムシ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1426", D: "#492c34", B: "#805e65", A: "#c6a2a1",
    W: "#fffef8", H: "#643336", J: "#733e3a", O: "#995549",
    T: "#c77958", I: "#ffc394"
  };

  const legs = { x: 0, y: -1, rows: [
    "........................KK..........",
    "......................KKDDK.........",
    "....................KKDDDDK.........",
    "..................KKDDDDDK.....KK...",
    ".................KDDDDDKK.....KDDK..",
    ".................KDDDKK......KDDDK..",
    "..KKKKKK.........KDBDK......KDDDK...",
    ".KDDDDDDK.........KBDK.....KDDDK....",
    ".KDDDDDDDK........KDBK.....KDDK.....",
    "..KKKKKDDK........KDBK.....KDDK.....",
    "......KDDDK.......KDBDK....KDDK.....",
    ".......KDDK........KDDK....KDDK.....",
    ".......KDDDK.......KDDK....KDDK.....",
    "........KDDK.......KDDK....KDDK.....",
    "........KDDDK......KDDDK...KDDK.....",
    ".........KDDK.......KDDK...KDDK.....",
    ".........KDDDK......KDDK...KDDK.....",
    "..........KDDK.......KK....KDDK.....",
    "..........KDDDK.............KK......",
    "...........KDDK.....................",
    "...........KDDK.....................",
    "............KK......................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "..........KK...............KK.......",
    ".........KDDK........KK...KDDK......",
    ".........KDDK.......KDDK..KDDK......",
    "........KDDDK.......KDDK..KDDK......",
    "........KDDK........KDDK..KDDDK.....",
    ".......KBDDK........KDDK...KDDK.....",
    ".......KBDK.........KDDK...KDDK.....",
    "......KBDDK.........KDDK...KDBK.....",
    "......KDDDK........KDDDK...KDDBK....",
    "......KDDK.........KDBK.....KDBK....",
    "....KKDDDK.........KDBK.....KDDDKKK.",
    ".KKKDDDDK..........KDBK.....KDDDDDDK",
    "KDDDDDDDK..........KDBK......KKDDDDK",
    "KDDDDKKK...........KDDKK.......KKKK.",
    ".KKKK..............KDDDDKK..........",
    "....................KDDDDDK.........",
    ".....................KKDDDDK........",
    ".......................KKDDK........",
    ".........................KK........."
  ] };

  const shell = { x: -2, y: 8, rows: [
    ".............KKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKK..KKKK......",
    ".......KKKKKKKHHHHHKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKHHJJJJJHHKKDHHHHHHHKKKKKKKKKKKK...",
    "....KKKKJJJJTTTTTTJJKKHHHAAAAHKKKKKKKKKKKK..",
    "...KKKJJJJJOTTTTTTJJKKDHBBBBBBKKKKKDDDKKKKK.",
    "..KKKJJJJJOOOJJJJJJJJKKHBBBBBBKDDDDHHHKKKKK.",
    ".KKKJJJJOIIIIJJJJJJJJKKDHHHHHHKDHHHHHHDKKKK.",
    ".KKHJJJOOOOJJJJJJJJJJJKKHHHHHHKDHHHHHHDKKKK.",
    ".KKJJJOOOJJJJJJJJJJJJJKKDHHHHHKDDHHHHHHDKKK.",
    "KKKJJJOOJJJJJJJJJJJJJJKKDHHHHHKDDHHHHHHDKKK.",
    "KKHJJJJJJJJJJJJJJJJJJJKKDHHHHHKDDHHHHHHDKKKK",
    "KKHKKKKKKKKKKKKKKKKKKKKKDHHHHHKKDHHHHHHDKKKK",
    "KKHKKKKKKKKKKKKKKKKKKKKKDHHHHHHKDDKKKHDDKKKK",
    "KKDHHHHHHHHHHHHHHHHHHHKKHHHHHHHKDKKWWKDDKKKK",
    "KKDHHHHHHHHHHHHHHHHHHHKKHHHHHHDKKKKWWKKDKKKK",
    "KKKHHHHHHHHHHHHHHHHHHHKKHHHHDDDKKKJJJKKDKKKK",
    ".KKDHHHHHHHHHHHHHHHHHHKDHHDDDDDKKJJJJJKKKKKK",
    ".KKKDHHHHHHHHHHHHHHHHHKDDDDDDDDKDKJJJKDKKKKK",
    "..KKDDHHHHHHHHHHHHHHHKDDDDDDDDDKKDKJKDKKKKK.",
    "..KKKDHHHHHHHHHHHHHHHKDDDDDDDDDKKKKDDKKKKK..",
    "...KKKKHHHHHHHHHHHHHKDDDDDDDDKKKKKKKKKKKKK..",
    "....KKKKDDHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKDDDDDDHHHKKKKKKKKKKKKKKKKKKKKK....",
    ".......KKKKKKKDDDDDKKKKKKKKKKKKK...KKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKK.............",
    ".............KKKKKKK........................"
  ] };

  const upperJaw0 = { x: 34, y: 9, rows: [
    "......KKKKKKKK......",
    ".....KDDDDDDDDK.....",
    "...KKDDBBBBBBBDKK...",
    "..KDDDAAAABBBBBBDK..",
    ".KDDBBBBBBDDDDBBBDK.",
    "KDDBBBBDDDDDDDDDDDDK",
    ".KDDBBDDDDDDDKKDDDDK",
    ".KDDBDDKKDDDK..KKDDK",
    "..KDDDDK.KKDK....KK.",
    "..KDDDDK...K........",
    "...KKDDDK...........",
    ".....KKK............"
  ] };

  const upperJaw1 = { x: 34, y: 8, rows: [
    "..........KKKK......",
    "......KKKKDDDDK.....",
    ".....KDDDDDBBBDKK...",
    "...KKDDBBBBBBBBBDK..",
    "..KDDDAAAABDDDBBBDK.",
    ".KDDBBBBBDDDDDDDDDDK",
    "KDDBBBBDDDDDDKKDDDDK",
    ".KDDBBDDDDDDK..KKDDK",
    ".KDDBDDKKKDDK....KK.",
    "..KDDDDK..KK........",
    "..KDDDDK............",
    "...KKDDDK...........",
    ".....KKK............"
  ] };

  const upperJaw2 = { x: 34, y: 8, rows: [
    "......KKKKKKKK......",
    ".....KDDDDDDDDKK....",
    "....KDDBBBBBBBBDKK..",
    "...KDDAAAABBBBBBBDK.",
    "..KDDBBBBBDDDDDDDDDK",
    ".KDDBBBDDDDDDDDDDDDK",
    "KDDBBBBDDDDDDKKKDDDK",
    ".KDDBBDDKDDDK...KKK.",
    ".KDDBDKK.KKDK.......",
    "..KDDDDK...K........",
    "..KDDDDDK...........",
    "...KKKKK............"
  ] };

  const upperJaw3 = { x: 34, y: 7, rows: [
    "..........KKKK......",
    "......KKKKDDDDKK....",
    ".....KDDDDDBBBDDKK..",
    "....KDDBBBBBBBBBDDK.",
    "...KDDAAAABDDDBBBDDK",
    "..KDDBBBBDDDDDDDDDDK",
    ".KDDBBBDDDDDDKKKDDDK",
    "KDDBBBBDDDDDK...KKK.",
    ".KDDBBDKKKDDK.......",
    ".KDDBDDK..KK........",
    "..KDDDDK............",
    "..KDDDDDK...........",
    "...KKKKK............"
  ] };

  const upperJaw4 = { x: 34, y: 6, rows: [
    "............KK......",
    "........KKKKDDKK....",
    "......KKDDDDBBDDKK..",
    ".....KDDDBBBBBBBDDK.",
    "....KDDBBBBBBBBBBDDK",
    "...KDDBBBBBDDDDDDDDK",
    "..KDDBBBBDDDDKKKDDDK",
    ".KDDBBBDDDDDK...KKK.",
    "KDDBBBDDKDDDK.......",
    ".KDDBDKK.KKDK.......",
    ".KDDDDDK...K........",
    "..KDDDDK............",
    "..KDDDDDK...........",
    "...KKKKK............"
  ] };

  const upperJaw5 = { x: 34, y: 6, rows: [
    "............KKK.....",
    "........KKKKDDDKK...",
    "......KKDDDBBBBDDKK.",
    ".....KDBBBBBBBBBBDDK",
    "....KDBBBBBDDDDDDDDK",
    "...KDBBBBDDDDDDDDDDK",
    "..KDBBBDDDDDDKKKKKK.",
    ".KDBBBBDDDDDK.......",
    "KDDDBBDDKKDDK.......",
    ".KDDBDKK..KK........",
    ".KDDDDDK............",
    "..KDDDDDK...........",
    "...KKKKK............"
  ] };

  const upperJaw6 = { x: 34, y: 5, rows: [
    "............KKK.....",
    "........KKKKDDDKK...",
    "......KKDDDDBBBDDKK.",
    ".....KDDDBBBBBBBBDDK",
    "....KDDBBBBBDDDDDDDK",
    "...KDDBBBBDDDDDDDDDK",
    "...KDBBBDDDDDKKKKKK.",
    "..KDBBBDDDDDK.......",
    ".KDBBBBDDDDDK.......",
    "KDDDBBDDKKDDK.......",
    ".KDDBDKK..KK........",
    ".KDDDDDK............",
    "..KDDDDDK...........",
    "...KKKKK............"
  ] };

  const lowerJaw0 = { x: 34, y: 19, rows: [
    ".......KK..........K.",
    ".....KKDDK........KDK",
    "....KDDDDK...K...KDDK",
    "...KDDDDDK..KDK..KDDK",
    "..KDDHDDK..KDDKKKDDDK",
    "..KDHHDDDKKDDDKDDDDDK",
    ".KDDHBHDDDDDDDDDHDDK.",
    "KDDHHHBBHDDDDDHHDDK..",
    ".KDDHHHHBHHHHHHDDK...",
    "..KKDDHHHHHHHHDDK....",
    "....KKDDDDDDDDDK.....",
    "......KKKKKKKKK......"
  ] };

  const lowerJaw1 = { x: 34, y: 19, rows: [
    ".......KK............",
    ".....KKDDK.........K.",
    "....KDDDDK........KDK",
    "...KDDDDDK...K...KDDK",
    "..KDDHDDK...KDK..KDDK",
    "..KDHHDDKK.KDDKKKDDDK",
    ".KDDHBHDDDKDDDKDDDDDK",
    "KDDHHHBBDDDDDDDDHDDK.",
    ".KDDHHHHBHHDDDHHDDK..",
    "..KKDDHHHHHHHHHDDK...",
    "....KKDDDDHHHHDDK....",
    "......KKKKDDDDDK.....",
    "..........KKKKK......"
  ] };

  const lowerJaw2 = { x: 34, y: 20, rows: [
    ".....KKKK............",
    "....KDDDDK.........K.",
    "...KDDDDDK...K....KDK",
    "..KDDHDDDK..KDK..KDDK",
    "..KDHHDDK..KDDK.KKDDK",
    ".KDDHBHDDKKDDDKKDDDDK",
    "KDDHHHBDDDDDDDDDDDDDK",
    ".KDDHHHBHDDDDDDHHDDK.",
    "..KDDHHHBHHHHHHHDDK..",
    "...KKDDHHHHHHHDDKK...",
    ".....KDDDDDDDDDK.....",
    "......KKKKKKKKK......"
  ] };

  const lowerJaw3 = { x: 34, y: 20, rows: [
    ".......KK............",
    ".....KKDDK...........",
    "....KDDDDK.........K.",
    "...KDDDDDK...K....KDK",
    "..KDDHDDK...KDK..KDDK",
    ".KDDHHDDKK.KDDK.KKDDK",
    "KDDHHBHDDDKDDDKKDDDDK",
    ".KDDHHBBDDDDDDDDDDDDK",
    "..KDDHHHBHHDDDDHHDDK.",
    "...KKDDHHHHHHHHHDDK..",
    ".....KDDDDHHHHDDKK...",
    "......KKKKDDDDDK.....",
    "..........KKKKK......"
  ] };

  const lowerJaw4 = { x: 34, y: 21, rows: [
    ".....KKKK............",
    "....KDDDDK...........",
    "...KDDDDDK.........K.",
    "..KDDHDDK....K....KDK",
    ".KDDHHDDKK.KKDK..KDDK",
    "KDDHHBHDDDKDDDK.KKDDK",
    ".KDDHHBHDDDDDDKKDDDDK",
    "..KDDHHBHHHDDDDHHDDDK",
    "...KKDDHBHHHHHHHDDDK.",
    ".....KDDDHHHHHHDDDK..",
    "......KKDDDDHHDDKK...",
    "........KKKKDDDK.....",
    "............KKK......"
  ] };

  const lowerJaw5 = { x: 34, y: 21, rows: [
    ".....KKKK............",
    "....KDDDDK...........",
    "...KDDDDDK...........",
    "..KDDHDDDK...K.....K.",
    ".KDDHHDDK...KDK...KDK",
    "KDDDHBHDKK.KDDK.KKDDK",
    ".KDHHHBDDDKDDDKKDDDDK",
    "..KDHHHBHDDDDDDDDDDDK",
    "...KKHHHBHHDDDDHHDDDK",
    ".....KDHHHHHHHHHDDDK.",
    "......KKDDHHHHDDDDK..",
    "........KKDDDDDDKK...",
    "..........KKKDDK.....",
    ".............KK......"
  ] };

  const lowerJaw6 = { x: 34, y: 21, rows: [
    ".....KKKK............",
    "....KDDDDK...........",
    "...KDDDDDK...........",
    "..KDDHDDDK...........",
    ".KDDHHDDK....K.....K.",
    "KDDDHBHDKK.KKDK...KDK",
    ".KDHHHBDDDKDDDK.KKDDK",
    "..KDHHHBDDDDDDKKDDDDK",
    "...KDHHHBDDDDDDDDDDDK",
    "....KDDHHHHDDDDHHDDDK",
    ".....KDDDHHHHHHHDDDK.",
    "......KKDDDDHHDDDKK..",
    "........KKKKDDDKK....",
    "............KKK......"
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
    const open = pulse(t, 3, 14, 16, 21) + .7 * pulse(t, 24, 32, 33, 39);
    const spread = Math.round(6 * open);
    for (const side of [-1, 1]) {
      const baseY = 20 + side * 5;
      const x = 39 + Math.round(2 * Math.sin(t * Math.PI / 7));
      stroke(33, baseY, x, 20 + side * 16, 3, "K");
      stroke(33, baseY, x, 20 + side * 16, 1, "H");
      stroke(x, 20 + side * 16, x + 4, 20 + side * 19, 2, "K");
    }
    paint(legs);
    paint(shell);
    paint([upperJaw0, upperJaw1, upperJaw2, upperJaw3, upperJaw4, upperJaw5, upperJaw6][spread]);
    paint([lowerJaw0, lowerJaw1, lowerJaw2, lowerJaw3, lowerJaw4, lowerJaw5, lowerJaw6][spread]);
    return canvas;
  };
})();
return stagbeetle_plain_16bit;
},
function(){
const cicada_16bit = (() => {
  // セミ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#3c2631", B: "#4d4459", S: "#9a8d91",
    A: "#dac4a0", C: "#fff2cd", W: "#fffef8", H: "#643727",
    J: "#92502b", O: "#cb6c21", T: "#feb23b", I: "#ffdf89",
    x: "#bba589c9"
  };

  const legs = { x: 10, y: 19, rows: [
    "...............................KK...........",
    "..............................KJJK..........",
    "..............................KJJJK.........",
    "....................KK.........KJJJK........",
    "...................KJJK.........KJJJK.......",
    "...................KJJK..KK......KJJK.......",
    "...........KK......KJJJKKDDK.....KJJJK......",
    "..........KHHK......KJJKKDDK......KJJJKK....",
    "..........KHHK....KKKJJJKDDDK......KJDDDKKK.",
    ".........KHHHK...KHHKKJJKKDDK.......KDDDDDDK",
    ".........KHHK....KHHKKJJKKDDDK.......KKDDDDK",
    ".........KHHK...KHHHKKJJJKKDDK.........KKKK.",
    "........KHHHK...KHHK..KJJKKDDDK.............",
    "........KHHK....KHHK..KJJJKKDDK.............",
    "........KHHK....KHHK...KDDDKDDDK............",
    ".......KHHHK...KHHHK...KDDDDDDDK..KKKK......",
    "...KKKKDDDK....KHHK.....KKDDDDDDKKDDDDK.....",
    ".KKDDDDDDDK....KHHK.......KKKKDDDDDDDDK.....",
    "KDDDDDDDKK....KHHHK..........KDDDDDKKK......",
    "KDDDKKKK......KDDDDKKKK.......KKKKK.........",
    ".KKK..........KDDDDDDDDK....................",
    "...............KKKDDDDDK....................",
    "..................KKKKK....................."
  ] };

  const belly = { x: 1, y: 9, rows: [
    "...........................KKKKK..........",
    ".......................KKKKKKKKKK.........",
    "...................KKKKKKKKKDDDKKK........",
    "...............KKKKKKKKKDDHHHDDDKKK.......",
    "............KKKKKKKKDHHHHHHHHHDDDKKK......",
    "...........KKKKKHHHHHHHHHHHHHHDDDDKKK.....",
    "..........KKKHHHHHHHHHHHHHHHHHHDDDDKKK....",
    ".........KKKHHHHHHHHHHHHHHHHHHHDDDDDKK....",
    "........KKKHHHHHHHHHHHHHHHHHHHHHDDDDKKK...",
    "........KKHHHHHHHHHHHHHHHHHHHHHHDDDDDKKK..",
    ".......KKKHHHHHHHHHHHHHHHHHHHHHHHDDDDDKKK.",
    "......KKKHHHHHHHHHHHHDDHHHHHHHHHHDDDDDDKKK",
    ".....KKKHHHHHHHHHHHHHDDDHHHHHHHHHHDDDDDDKK",
    "....KKKHHHHHHHHHDDHHHHDDHHHHHHHHHHDDDDDKKK",
    "...KKKHHHHHHHHHHDDHHHHDDDHJJJHHHHHHDDDKKK.",
    "...KKHHHHHHHHHHHDDDHHJJDDJJJJJHHHHHDDKKK..",
    "..KKKHHHHHDDHHHHHDDJJJJDDDJJJJJJHHDDDKK...",
    ".KKKHHHHHHDDDHHJJDDDJJJJDDJJJJJJJDDDKKK...",
    "KKKHHHHHHHHDDJJJJJDDJJJJDDDJJJJDDDDKKK....",
    "KKHHHHHHHJJDDDJJJJDDDJJJJDDJJDDDDDKKK.....",
    "KKKHHHHJTJJJDDJJJJJDDJJJJDDDDDDDDKKK......",
    ".KKKDJJJJTTJDDDJJJJDDDJJHDDDDDDKKKK.......",
    "..KKKDDHHJJJJDDJJJJJDDDDDDDKKKKKKK........",
    "...KKKDDDDDDHDDDHHDDDDDKKKKKKKKK..........",
    "....KKKKKKKKDDDDDDDKKKKKKKKK..............",
    ".....KKKKKKKKKKKKKKKKKKK..................",
    "...........KKKKKKKKK......................"
  ] };

  const thorax = { x: 17, y: 0, rows: [
    ".........................KKKKK.........",
    "......................KKKKKKKKKKK......",
    "...........KKKKKKK...KKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKOOOKKKKKKKKK.",
    ".......KKKKKHHTHHKKKKKKKOOKKKOOKKKKKKKK",
    ".....KKKKDHJTTTTHHHDKKKOOWWWKKOOKKKKDKK",
    "....KKKKJJTTTTTTJJJHHKJOKWWWKKKOJKKKDKK",
    "....KKDJTTTTTTTTTJHHHKOOKWWWKKKOOKKDKKK",
    "...KKKJJTTTTTJTTTHHHKJOKKKKKKKKKOJDKKK.",
    "..KKKJJJTTTTTDDTTHHHKJOKKKKKKKKKODKKK..",
    "..KKJJJJDTTTDDDDHHHHKJJKKKKKKCCKJDKKK..",
    ".KKKJJJJJTTDDDDDHHHHHKJOKKKKKCCODKHKKK.",
    ".KKDJJJJJTTDDDDHHHHHHKJJKKKKKKKDJKHHKK.",
    ".KKJJJJJJTDDDJJHHHHHHKKJJKKKKKJJKKOHKK.",
    "KKKJJJJJJJDDDJJHHHHHHHKKJJKKKJJKKIIHKK.",
    "KKDJJJJJJJJDJJJHHHHHHHHKKKJJJKKKOIIHKK.",
    "KKDHJJJJJJJDJJJHHHHHHIIOHHKKKOOOOOOHKK.",
    "KKDHJJJJJJJJJJJDHHHHHIIOHHHOOOOOOOODKK.",
    "KKDHJJJJJJJJJJJJHHHHHHOOOHHOOOOOOOOKKK.",
    "KKDDHJJJJJJJJJJJDHHHHHHOOHOOODDOOODKK..",
    "KKKDHHJJJJJJJJJJDHHHHHHOOOOOOOODDHDKK..",
    ".KKDHHHJJJJJJJJJJDHHHHHHOOOOODOOODKKK..",
    ".KKDDHHHJJJJJJJJJDDHHHHHOOOOOODDDDKK...",
    ".KKKDHHHHHHJJJJJHHDDDHHHHHHHOOODDKKK...",
    "..KKDDHHHHHHHHHHHHHDDDDHHHHHDDDDKKK....",
    "..KKKDDHHHHHHHHHHHHHHDDDDDDDDDKKKK.....",
    "...KKKDDHHHHHHHHHHHHHDDDDDDDKKKKK......",
    "....KKDDDDHHHHHHHHHDDDDKKKKKKKK........",
    "....KKKKDDDDHHHHHDDDDKKKKKKKK..........",
    ".....KKKKDDDDDDDDDDDKKKK...............",
    ".......KKKKKDDDDDKKKKK.................",
    "........KKKKKKKKKKKKK..................",
    "...........KKKKKKK....................."
  ] };

  const wing = { x: -4, y: 8, rows: [
    ".........................KKKKKKK...........",
    "......................KKKBBBBBBBKKKKKKK....",
    "....................KKBBBBBxAAABABBBBBBK...",
    ".................KKKBBBxWWWAAAABAAAAAABBK..",
    "..............KKKBBxWWWWAAAAAAABAAAAxxxBK..",
    "............KKBxAAAACCABAAAAAAAABAxxxBBxBK.",
    "...........KBxAAACCCCAAABAAAAAAxBxBBBxxxBK.",
    ".........KKBBACCCCCAAAAAABAxxxxxBBxxxxxBxBK",
    "........KBxxCBCCCAAAAAAxxBxxxBBBxxxxxBBxBBK",
    ".......KBxxCCCBAABBSSSxxxxBBBxxxxxxxBxxBBK.",
    ".....KKBxxCCCCABBxxxxxSSSBxxxxxxxxBBxxBBK..",
    "....KBxxCCCCABBBxxxxxBBBxxxxxxxxxBxxxBBK...",
    "...KBxxCCCABBxxxBxxBBxxxxxxxxxxBBxxxBKK....",
    "..KBxxCCCAxxxxxxxBBxxxxxxxxxxxBxxxxBK......",
    "..KBxCCAxxxxxxxxBxxxxxxxxxxxBBxxxxBK.......",
    "..KBCAxxxxxxxxBBBBBBBBBBBBBBBBxxxBK........",
    ".KBBxxxxxxxxxBxBxxxBxxxxxxxxxxxBKK.........",
    ".KBxBBxxxxxBBxxBxxxBxxxxxxxxxBKK...........",
    ".KBxxxBBxxBxxxBxxxBxxxxxxxxBBK.............",
    ".KBxxxxxBBxxxBxxxBxxxxxxxBBKK..............",
    "KBxxxxxBxxxxBxxxxBxxxxxBBKK................",
    "KBxxxBBxxxxxBxxxBxxxBBBKK..................",
    "KBxxBxxxxxxBxxxxxBBBBKK....................",
    ".KBxxxxxxxBxxxxBBBKKK......................",
    ".KBxxxxxxxxxBBBKKK.........................",
    ".KBBBxxxxBBBKKK............................",
    "..KKKBBBBKKK...............................",
    ".....KKKK.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const buzz = t % 3 === 1 && t < 31;
    const lift = Math.round(1.5 * Math.sin(a)) - (buzz ? 1 : 0);
    paint(legs);
    stretch(belly, 36, 23, buzz ? .93 : 1, 1, 0, buzz ? 1 : 0);
    paint(thorax);
    paint(wing, 0, lift);
    return canvas;
  };
})();
return cicada_16bit;
},
function(){
const earthworm_16bit = (() => {
  // ミミズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321524", P: "#ef6c74", O: "#db6846", I: "#ffb47b",
    F: "#ffdfb4", m: "#982443", r: "#cf3e59", p: "#ffa095",
    u: "#ffceb5"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const body = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const slide = 1.9 * Math.sin(a - 6 * u);
      const x = Math.round(1 + 45 * u + slide);
      const arch = (1 - Math.cos(u * Math.PI * 3.1)) * .5;
      const y = Math.round(32 - 12 * arch - 16 * u ** 8 + 2.6 * Math.cos(a - u * 7));
      const band = i >= 19 && i <= 23;
      const r = Math.round(2 + 2 * Math.min(i / 6, 1) + (band ? 1.15 : 0) + .6 * Math.cos(a - u * 6));
      body.push([x, y, r, band]);
    }
    for (const [x, y, r] of body) disk(x, y, r + 2, "K");
    for (const [x, y, r, band] of body) disk(x, y, r, band ? "O" : "m");
    body.forEach(([x, y, r, band], i) => {
      const crease = i > 1 && i < 29 && i % 3 === 0 && !band;
      disk(x, y - 1, r - 1, band ? "I" : crease ? "r" : "P");
      if (!crease) disk(x, y - Math.max(1, r - 2), 1, band ? "F" : "p");
      if (i === 30) span(x, y - 2, 2, "u");
    });
    return canvas;
  };
})();
return earthworm_16bit;
}
]);
