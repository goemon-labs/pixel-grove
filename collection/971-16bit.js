window.pixelBatch("971-16bit",[
function(){
const wardrobe_16bit = (() => {
  // 洋服だんす　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffc779"
  };

  const frameWood = { x: -3, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "KKjTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK",
    "KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    ".KKKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKKK.",
    "..KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjjjjjjjjjjjjjjjjjKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjHHHHHHHHHHHHHHHHKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKjHHHHHHHHHHHHHHHHKHjKK..",
    "..KKjJKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHHHHKHjKK..",
    ".KKKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjKKK.",
    ".KKjOTTIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTOjKK.",
    ".KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK.",
    ".KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK.",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKjJJJJJJHjKKKKKKKKKKKKKKKKKKKKKjJJJJJJHjKKK..",
    "...KKjHJJJJHHjKKKKKKKKKKKKKKKKKKKKKjHJJJJHHjKK...",
    "...KKjjHHHHHjjKK.................KKjjHHHHHjjKK...",
    "...KKKjjjjjjjKKK.................KKKjjjjjjjKKK...",
    "....KKKKKKKKKKK...................KKKKKKKKKKK....",
    ".....KKKKKKKKK.....................KKKKKKKKK....."
  ] };

  const leftDoor = { x: 2, y: 5, rows: [
    "..KKKKKKKKKKKKKKKK..",
    ".KHOOOOOOOOOOOOOOHK.",
    "KHTTIIIIIITTTTTTTOHK",
    "KHTTTTTTTTTTTTTJJOHK",
    "KHTTOOOOOOOOOOOJJOHK",
    "KHTTOOHHHHHHHHOJJOHK",
    "KHTTOHJJJJJJJJHJJOHK",
    "KHTTHJJOOOOOOOJHJOHK",
    "KHTTHJOOOOOOOOOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTKKKOHK",
    "KHTTHJOOTOOOOKGGGKHK",
    "KHTTHJOOTOOOOKWWGHHK",
    "KHTTHJOOTOOOOKWWGHHK",
    "KHTTHJOOTOOOOKYGGHHK",
    "KHTTHJOOOOOOOKYGGHHK",
    "KHTTHJOOOOJOOKYGGHHK",
    "KHTTHJOOOOJOOKYGGHHK",
    "KHTTHJOOOOJOOKYGGHHK",
    "KHTTHJOOOOJOOKGGGHHK",
    "KHTTHJOOOOOJOKGGGHHK",
    "KHTTHJOOOOOJOKKHHKHK",
    "KHTTHJOOOOOJOTKKKOHK",
    "KHTTHJOOOOOJOTOHJOHK",
    "KHTTHJOOOOOJOTOHJOHK",
    "KHTTHJOOOOJOOTOHJOHK",
    "KHTTHJOOOOJOOTOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJTTTTTTTTOHJOHK",
    "KHTTOHJOOOOOOOHJJOHK",
    "KHTTOOHHHHHHHHOJJOHK",
    "KHTTOOOOOOOOOOOJJOHK",
    "KHTTOOOOOOOOOOOOOOHK",
    "KHHOOOOOOOOOOOOOOHHK",
    ".KHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKK.."
  ] };

  const rightDoor = { x: 21, y: 5, rows: [
    "..KKKKKKKKKKKKKKKK..",
    ".KHOOOOOOOOOOOOOOHK.",
    "KHTTIIIIIITTTTTTTOHK",
    "KHTTTTTTTTTTTTTJJOHK",
    "KHTTOOOOOOOOOOOJJOHK",
    "KHTTOOHHHHHHHHOJJOHK",
    "KHTTOHJJJJJJJJHJJOHK",
    "KHTTHJJOOOOOOOJHJOHK",
    "KHTTHJOOOOOOOOOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTTHJOOTOOOOTOHJOHK",
    "KHTKKKOOTOOOOTOHJOHK",
    "KHKGGGKOTOOOOTOHJOHK",
    "KHKWWGHOTOOOOTOHJOHK",
    "KHKWWGHOTOOOOTOHJOHK",
    "KHKYGGHOTOOOOTOHJOHK",
    "KHKYGGHOOOOOOTOHJOHK",
    "KHKYGGHOOOJOOTOHJOHK",
    "KHKYGGHOOOJOOTOHJOHK",
    "KHKYGGHOOOJOOTOHJOHK",
    "KHKGGGHOOOJOOTOHJOHK",
    "KHKGGGHOOOOJOTOHJOHK",
    "KHKKHHKOOOOJOTOHJOHK",
    "KHTKKKOOOOOJOTOHJOHK",
    "KHTTHJOOOOOJOTOHJOHK",
    "KHTTHJOOOOOJOTOHJOHK",
    "KHTTHJOOOOJOOTOHJOHK",
    "KHTTHJOOOOJOOTOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJOOOOOOOTOHJOHK",
    "KHTTHJTTTTTTTTOHJOHK",
    "KHTTOHJOOOOOOOHJJOHK",
    "KHTTOOHHHHHHHHOJJOHK",
    "KHTTOOOOOOOOOOOJJOHK",
    "KHTTOOOOOOOOOOOOOOHK",
    "KHHOOOOOOOOOOOOOOHHK",
    ".KHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const swing = pulse(t, 7, 21, 35, 53);
    paint(frameWood);
    paint(leftDoor);
    rightDoor.rows.forEach((row, j) => {
      const width = Math.round((1 - .36 * swing) * row.length);
      for (let i = 0; i < width; i++) {
        const x = rightDoor.x + row.length - width + i;
        const drop = Math.round(2 * swing * (1 - i / width));
        const source = Math.round(i * (row.length - 1) / (width - 1));
        dot(x, rightDoor.y + j + drop, row[source]);
      }
    });
    return canvas;
  };
})();
return wardrobe_16bit;
},
function(){
const stool_16bit = (() => {
  // スツール　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const legs = { x: 0, y: 10, rows: [
    ".......KKKKKK..................................",
    "......KKKKKKKKKKKK...........KKKKKKKKKKK.......",
    "......KKHHHHKKKKKKK.........KKKKKKKKKKKKK......",
    "......KKHJJJHHHHHKK.........KKHJJJHHHHHKK......",
    ".....KKKHJOOOOOJHKK.........KKHJOOOOJJHKK......",
    ".....KKHHJOOOOOJKKK.........KKHHOOOOJJHKKK.....",
    ".....KKHJJOOOOJHKK..........KKKHOOOOJJHHKK.....",
    ".....KKHJOOOOOJHKK...........KKHJOOOOJJHKK.....",
    ".....KKHJOOOOOJHKK...........KKHJOOOOJJHKK.....",
    "....KKKHJOOOOOJKKK...........KKHHTOOOJJHKK.....",
    "....KKHHJTTOOJHKK............KKKHTOOOJJHKKK....",
    "....KKHJOTTOOJHKK.............KKHJTOOOJJHKK....",
    "....KKHJOTTOOJHKK.............KKHJTOOOJJHKK....",
    "....KKHJTTTOJHKKK.............KKHHTOOOJJHKK....",
    "...KKKHJTTOOJHKK..............KKKHTOOOJJHKK....",
    "...KKHJOTTOOJHKK...............KKHJTOOOJHKKK...",
    "...KKHJOTTOOHKKK...............KKHJTOOOJJHKK...",
    "...KKHJTTTOJHKKKKKKKKKKKKKKKKKKKKHHTOOOJJHKK...",
    "...KKHJTTOOJHKKKKKKKKKKKKKKKKKKKKKHTOOOJJHKK...",
    "..KKKHOHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJHKKK..",
    "..KKHJOHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHJJHKK..",
    "..KKHJTHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJJHKK..",
    "..KKHJTHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJJHKK..",
    "..KKHOTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJHKK..",
    ".KKKHOTTOJHKKKKKKKKKKKKKKKKKKKKKKKKHJTOOOJHKKK.",
    ".KKHJTTTOJHKKKKKKKKKKKKKKKKKKKKKKKKHHTOOOJJHKK.",
    ".KKHJTTOOHHKK....................KKKHOOOOJJHKK.",
    ".KKHOTTOJHKKK.....................KKHJOOOOJHKK.",
    ".KKHOTTOJHKK......................KKHJOOOOJHKK.",
    "KKKJJJJJJHKK......................KKHHOOOOJJKKK",
    "KKHJJJJJHHKK......................KKKHJJJJJJHKK",
    "KKHJJJJJHKKK.......................KKHJJJJJJHKK",
    "KKHHHHHHHKK........................KKHHHHHHHHKK",
    "KKKKKKKKKKK........................KKKKKKKKKKKK",
    ".KKKKKKKKK..........................KKKKKKKKKK."
  ] };

  const front = { x: 18, y: 14, rows: [
    ".KKKKKKKKK.",
    "KHHHHHHHHHK",
    "KHJJJJJJJHK",
    "KHJJJJJJJHK",
    "KHOOOOOOJHK",
    "KHOOOOOOJHK",
    "KHOOOOOOJHK",
    "KHOOOOOOJHK",
    "KHOOOOOOJHK",
    "KHOOOOOOJHK",
    "KHOTTOOOJHK",
    "KHOTTOOOJHK",
    "KHOITOOOJHK",
    "KHOITOOOJHK",
    "KHOITOOOJHK",
    "KHOITOOOJHK",
    "KHOITOOOJHK",
    "KHOITOOOJHK",
    ".KHITOOOJHK",
    ".KHITOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHTTOOJHK.",
    ".KHOOOOJHK.",
    ".KHJJJJJHK.",
    ".KHJJJJJHK.",
    ".KHHHHHHHK.",
    "..KKKKKKK.."
  ] };

  const seat = { x: -2, y: -3, rows: [
    "....................KKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKHHHHHHHHHKKKKKKKKKKK..........",
    "........KKKKKKHHHHHHTTTTTTTTTOHHHHHHHKKKKKK........",
    "......KKKKKHHTTTTTTIIIIIIIIITTTTTTTTOHHHKKKKK......",
    "....KKKKKHTTTIIIIIIFFFFFIIIIIIIIIITTTTTOHHKKKKK....",
    "...KKKKHTTIIIIFFFFFIITTTTTTTTTIIIIIIITTTTOHHKKKK...",
    "..KKKHTTIIIIFFFFTTTTTTTTTTTTTTTTTTTIIIITTTTOHHKKK..",
    ".KKKHTIIIIFFFFFTTTTTTTTTTTTTTTTTTTTTTTIIITTTOOHKKK.",
    ".KKHTIIIFFFFFTTTTTTTTTIIIOOOOOTTTTTTTTTTIITTTOOHKK.",
    "KKKTTIFFFFFTTTTTIIIIIITTTTTTTTOOOOOTTTTTIITTTTOHKKK",
    "KKHTTIFFFITTTIIITTTTTTTTTTTTTTTTTTTTTTTTTITTTTOOHKK",
    "KKHTTTIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTITTTTTOOHKK",
    "KKHOTTTTIIITTTTTTTTTTTTTOOOOOOOTTTTTTTTTTTTTTOOOHKK",
    "KKOHOTTTTTIIITTTTTTOOOOOTTTTTTTOOOTTTTTTTTTTOOOHOKK",
    "KKJHOOTTTTTTTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOHJKK",
    "KKJOHOOOTTTTTTTTTTTIITTTTTTTTTTTTTTTTTTTTOOOOOHOJKK",
    "KKHJOHHOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOHHOJHKK",
    "KKKJJOTHHOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOHHOOJJKKK",
    ".KKHJJJTTHHOOOOOOOOOTTTTTTTTTOOOOOOOOOOOHHOOJJJHKK.",
    ".KKKHJJTTTTHHHOOOOOOOOOOOOOOOOOOOOOOOHHHOOJJJJHKKK.",
    "..KKKHHJTTTTTTHHHHHHHOOOOOOOOOHHHHHHHOOOJJJJHHKKK..",
    "...KKKHHHTTTTTOOOOOOOHHHHHHHHHOOOOOOOJJJJJHHHKKK...",
    "....KKKHHHHTTTTJJJJJJOOOOOOOOOJJJJJJJJJJHHHHKKK....",
    ".....KKKKHHHHHTTJJJJJJJJJJJJJJJJJJJJHHHHHHKKKK.....",
    "......KKKKKKHHHHHHHHHJJJJJJJHHHHHHHHHHHKKKKKK......",
    "........KKKKKKKHHHHHHHHHHHHHHHHHHHHHKKKKKKK........",
    "...........KKKKKKKKKKHHHHHHHHHKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const rock = pulse(t, 3, 10, 12, 18) - .76 * pulse(t, 13, 21, 23, 31) + .37 * pulse(t, 27, 35, 36, 43);
    const lift = Math.round(Math.abs(rock) * 2);
    function lean(piece) {
      for (let v = piece.y - 3; v < piece.y + piece.rows.length + 3; v++) {
        const shift = Math.round((42 - v) * rock * .065);
        for (let i = 0; i < piece.rows[0].length; i++) {
          const x = piece.x + i;
          const row = piece.rows[v - Math.round((x - 23) * rock * .095) - piece.y];
          if (row) dot(x + shift, v - lift, row[i]);
        }
      }
    }
    lean(legs);
    bend(front, (i, y) => (42 - y) * rock * .065, -lift - Math.round(1.3 * Math.abs(rock)));
    lean(seat);
    return canvas;
  };
})();
return stool_16bit;
},
function(){
const bench_16bit = (() => {
  // ベンチ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#282438", B: "#41455f", S: "#72778b",
    j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const iron = { x: 2, y: 0, rows: [
    "...KKKKKKKK.............................KKKKKKKK.....",
    "..KKKKKKKKKK...........................KKKKKKKKKK....",
    "..KKDDDDDDKK...........................KKDDDDDDKK....",
    "..KKDBBBDDKK...........................KKDBBBDDKK....",
    "..KKDBBBDDKK...........................KKDBBBDDKK....",
    "..KKDBBBDDKK...........................KKDBBBDDKK....",
    "..KKDBBBDDKK...........................KKDBBBDDKK....",
    ".KKKDBBBDDKK...........................KKDBBBDDKKK...",
    ".KKDDBBBDDKK...........................KKDBBBBDDKK...",
    ".KKDDBBBDDKK...........................KKDBBBBDDKK...",
    ".KKDDBBBDDKK...........................KKDBBBBDDKK...",
    ".KKDDBBBDDKKK..........................KKDBBBBDDKK...",
    ".KKDDBBBBDDKK..........................KKDDBBBDDKK...",
    ".KKDDBBBBDDKK..........................KKDDBBBDDKK...",
    ".KKDBBBBBDDKK..........................KKDDBBBDDKK...",
    ".KKDBBBBBDDKK..........................KKDDBBBDDKK...",
    ".KKDBBBBBDDKK..........................KKDDBBBDDKK...",
    ".KKDBSBBBDDKK..........................KKDDBBBBDKK...",
    "KKKDBSBBBDDKK..........................KKDDBBBBDKKK..",
    "KKDDBSBBBDDKK..........................KKDDBBBBDDKK..",
    "KKDDBSBBBDDKKKK......................KKKKDDBBBBDDKK..",
    "KKDDBSBBBBDDKKKKK...................KKKKDDDBBBBDDKK..",
    "KKDDBSBBBBBDDDKKKKK................KKKDDDDBBBBDDDKK..",
    "KKDDBBBBBBBDDDDDKKKK..............KKKDDDBBBBBBDDDKK..",
    "KKDDDBBBBBBBDDDDDDKK..............KKDDDBBBBBBDDDDKK..",
    "KKKDDBBBBBBBDDDDDDKKKKKKKKKKKKKKKKKKDDBBBBBBBDDDKKK..",
    ".KKKDDBBBBBDDDDDDKKKKKKKKKKKKKKKKKKKDDDBBBBBDDDDKK...",
    "..KKKDBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKK...",
    "...KKDBDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKKK....",
    "..KKKDBDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK....",
    "..KKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDKK....",
    "..KKDBBBBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBBBDKKK...",
    "..KKDBBBBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBBDDKK...",
    "..KKDBBBDDDKK.........................KKDDBBBBDDKK...",
    ".KKKBBBBDDDKK.........................KKKDBBBBDDKKK..",
    ".KKDBBBBDDDKK..........................KKDBBBBBDDKK..",
    ".KKDBBBBDDKKK..........................KKDDBBSBDDKK..",
    ".KKDBBBDDDKK...........................KKKDBBSBDDKKK.",
    "KKKBBBBDDDKK............................KKDBBBSBDDKK.",
    "KKDBBBBDDDKK............................KKDDBBSBDDKKK",
    "KKDBBBBBBKKK............................KKKBBBBBBBDKK",
    "KKDDDDDDDKK..............................KKDDDDDDDDKK",
    "KKKKKKKKKKK..............................KKKKKKKKKKKK",
    ".KKKKKKKKK................................KKKKKKKKKK."
  ] };

  const back = { x: 0, y: -4, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHIIIIIIIIIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "KjJTTTIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHjK",
    "KjJTTTTHHTTTTTTTTTOOOOOOOOTTTTTTOOOOOOTTTTTTTTHHTTTTJHjK",
    "KjJTTTTHHTTTOOOOOOTTTTTTTTOOOTTTTTTTTTOOOOOOOTHHTTTTJHjK",
    "KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "........................................................",
    "........................................................",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHIIIIIIIIIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "KjJTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIIIIIIITTTTTTTTTTTTJHjK",
    "KjJTTTTHHOOOTTTTTTTTTOOOOOOOTTTTTTTTTTTTTTTTTTHHTTTTJHjK",
    "KjHTTTTHHTTTOOOOOOOOOTTTTTTTTTTTTTTTTTTJJJTTTTHHTTTTHHjK",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHHHHHHHHHHHjK.",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const seat = { x: -1, y: 19, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KIIIIIIIIIOOOOOOIIIIIIIIIIIIOOOOOOOOOOOOOIIIIIIK.....",
    "....KTTTTTTTTTTIIIIIIIIOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTK....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK..",
    "..KTTTTTTTTTOOOTTTTTTTTTTTIIIIIIIIIIITTTTTTTTTTTTTTTTTTK..",
    ".KHTTTTTTTTTTTTOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.",
    "KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(iron);
    paint(back);
    paint(seat);
    function light(wood, elapsed) {
      if (elapsed < 0 || elapsed > 34) return;
      const focus = 2 * elapsed - 4;
      wood.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = wood.x + i;
          if (Math.abs(x + Math.round(j / 2) - focus) <= 4) {
            if (row[i] === "I") dot(x, wood.y + j, "F");
            if (row[i] === "T") dot(x, wood.y + j, "I");
          }
        }
      });
    }
    light(back, t);
    light(seat, t - 13);
    return canvas;
  };
})();
return bench_16bit;
},
function(){
const floorlamp_16bit = (() => {
  // フロアランプ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#7f391a", J: "#993d17",
    O: "#b56325", T: "#df9033", G: "#ffbc2c", Y: "#ffed68",
    I: "#ffd387", F: "#fff5c2"
  };

  const post = { x: 7, y: 19, rows: [
    "...........KKKKKKK...........",
    "..........KHHHHHHHK..........",
    "..........KHHHHHHHK..........",
    "..........KHGGGOOHK..........",
    ".........KGIIIIIGOK..........",
    "........KGGIIIIIGGOK.........",
    "........KGGIIIIIGGOHK........",
    "........KGGGGGGGGGOHK........",
    "........KHGGGGGGGOHHK........",
    ".........KHHGGGOOHHK.........",
    "..........KHHHHHHHK..........",
    "..........KHGHHHOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    "..........KHGIGOOHK..........",
    ".........KOHGGGOOHOK.........",
    "....KKKKKHOHOOOOOHOHKKKKK....",
    "..KKOOOIIHOGYYYGGOOHOOOOOKK..",
    ".KOGIIIIIHOGYYYGGOOHGGGGOOOK.",
    "KOGGGGGIIIHOOOOOOOHGGGGGGOOOK",
    "KHOGGGGGGGGHHHHHHHGGGGGGOOOHK",
    ".KHHOOOOOGGGGGGGGGOOOOOOOHHK.",
    "..KHHHHHHHOOOOOOOOOHHHHHHHK..",
    "...KKHHHHHHHHHHHHHHHHHHHKK...",
    ".....KKKKKHHHHHHHHHKKKKK.....",
    "..........KKKKKKKKK.........."
  ] };

  const shade = { x: -2, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKKHHHHHHHHHHHHHHHHHHKKKKKK........",
    ".........KKHHHHHHOOOOOOOOOOOOOOOHHHHHKK........",
    "........KKKHOOOOOOOOOOOOOOOOOOOOOOOOHKKK.......",
    "........KKHOOGGGGGGGGGGGGGGGGGGOOOOOOHKK.......",
    ".......KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK......",
    ".......KKHHTIIIIFFFFFFFFIIIIIIITTTTTOHHKK......",
    "......KKKHOTIIIIFFFFFFFFIIIIIIITTTTTOOHKK......",
    "......KKHHTIIIIIFFFFFFFFIIIIIIITTTTTTOHKKK.....",
    "......KKHOTIIIIFFFFFFFFFIIIIIIITTTTTTOOHKK.....",
    ".....KKKHOTIIIIFFFFFFFFFIIIIIIIITTTTTOOHKK.....",
    ".....KKHOTIIFIIFFFFFFFFFIIIIIIIITTTTTTOHKKK....",
    "....KKKHOTIIIIIFFFFFFFFFIIIIIIIITTTTTTOOHKK....",
    "....KKHOTIIIIIFFFFFFFFFIIIIIIIIITTTTTTTOHKKK...",
    "...KKKHOTIIFIIFFFFFFFFFIIIIIIIIIITTTTTTOOHKK...",
    "...KKHOTIIIFIIFFFFFFFFFIIIIIIIIIITTTTTTTOHKK...",
    "...KKHOTIIIIIIFFFFFFFFFIIIIIIIIIITTTTTTTOHKKK..",
    "..KKKOOTIIFIIFFFFFFFFFFIIIIIIIIIITTTTTTTOOHKK..",
    "..KKHOTIIIFIIFFFFFFFFFFIIIIIIIIIIITTTTTTTOHKK..",
    ".KKKOOTIIFFFFFFFFHHHHHHHHHHHHHIIIITTTTTTTOOKKK.",
    ".KKHOTIIIHHHHHHHOOOOOOOOOOOOOOOHHHHHHHTTTTOHKK.",
    "KKKOOHHHOOIIIIOOJJJJJTTTTTJJJJJOOOOOOOOHHHOOKKK",
    "KKHHOIIIIIJJJJJJJJTTTIIIIITTTJJJJJJJJJJOOOOHHKK",
    "KKHOOOJJJJJJJJJJJTTIIIIIIIIITTJJJJJJJJJJJOOOHKK",
    "KKKHOOOOJJJJJJJJJJTTTIIIIITTTJJJJJJJJJJOOOOHKKK",
    ".KKKKHHHOOOOOOOOJJJJJTTTTTJJJJJOOOOOOOOHHHKKKK.",
    "..KKKKKKKHHHHHHHOOOOOOOOOOOOOOOHHHHHHHKKKKKKK..",
    "....KKKKKKKKKKKKKHHHHHHHHHHHHHKKKKKKKKKKKKK....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "................KKKKKKKKKKKKKKK................"
  ] };

  const warm = { x: 1, y: 5, rows: [
    ".........GGYYYFFFFFFFFFFFFYYYYGGG........",
    ".........GGYYYFFFFFFFFFFFFYYYYGGG........",
    "........GGYYYFFFWWWWWWWFFFFYYYYGGG.......",
    "........GGYYYFFFWWWWWWWFFFFYYYYGGG.......",
    ".......GGYYYFFFWWWWWWWWWFFFFYYYYGGG......",
    ".......GGYYYFFFWWWWWWWWWFFFFYYYYGGG......",
    "......GGYYYYFFFWWWWWWWWWFFFFFYYYGGGG.....",
    "......GGYYYFFFFWWWWWWWWWWFFFFYYYYGGG.....",
    ".....GGYYYYFFFWWWWWWWWWWWFFFFYYYYGGG.....",
    ".....GGYYYYFFFWWWWWWWWWWWFFFFFYYYGGGG....",
    "....GGYYYYFFFFWWWWWWWWWWWFFFFFYYYYGGG....",
    "....GGYYYYFFFWWWWWWWWWWWWWFFFFFYYYGGGG...",
    "...GGYYYYFFFFWWWWWWWWWWWWWFFFFFYYYYGGG...",
    "...GGYYYYFFFFFFFFFFFYYYYYYYYYYYYYYYGGGG..",
    "..GGGGGGGGGG.TTTTTTTTTTTTTTT.GGGGGGGGGG..",
    ".....TTTTTTTTGGGYYWWWWWYYGGGTTTTTTTT.....",
    ".TTTTGGGGGYYYYYWWWWWWWWWWWYYYYYGGGGGTTTT.",
    "TTTGGGGGGYYYYYWWWWWWWWWWWWWYYYYYGGGGGGTTT",
    ".TTTTGGGGGYYYYYWWWWWWWWWWWYYYYYGGGGGTTTT.",
    ".....TTTTTTTTGGGYYWWWWWYYGGGTTTTTTTT.....",
    ".............TTTTTTTTTTTTTTT............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    paint(post);
    paint(shade);
    const power = pulse(t, 7, 14, 47, 57);
    if (power) {
      warm.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = warm.x + i, y = warm.y + j;
          if (Math.abs(x - 21) + Math.abs(y - 20) * .44 < 25 * power) dot(x, y, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return floorlamp_16bit;
},
function(){
const mirror_16bit = (() => {
  // 鏡　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", B: "#365480", S: "#719eca",
    A: "#8fc3ee", C: "#cfedff", W: "#fcffff", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9", n: "#a6d8fa"
  };

  const rim = { x: -2, y: -2, rows: [
    "..................KKKKKKKK...................",
    "...............KKKKKKKKKKKKKKK...............",
    ".............KKKKKKTTTTTOKKKKKKK.............",
    "...........KKKKKTTIIIIITTTTOJKKKK............",
    "..........KKKKTIIIIIOOOOOITTTOJKKKK..........",
    ".........KKKTIIIIOOOOOOOOOOOTTTOKKKK.........",
    "........KKKTIIIOOOOOHHHHHOOOOOTTOJKKK........",
    ".......KKKIIIIOFFHHHHHHHHHHHOOOTTOJKKK.......",
    "......KKKIIIIOFFFHHHHHHHHHHHHHOOTTOJKKK......",
    "......KKJIIIOFFFHHHHHHHHHHHHHHHOOTOOJKK......",
    ".....KKKIIIOFFFHHHHHHHHHHHHHHHHHOOTOOKKK.....",
    "....KKKIIIOFFFHHHHHHHHHHHHHHHHHHHOOTOJKKK....",
    "....KKJIIOFFFHHHHHHHHHHHHHHHHHHHHHOOOOJKK....",
    "...KKKIIIFFFHHHHHHHHHHHHHHHHHHHHHHOOTOOKKK...",
    "...KKJIIFFFHHHHHHHHHHHHHHHHHHHHHHHHOOOOJKK...",
    "..KKKIIIFFHHHHHHHHHHHHHHHHHHHHHHHHHHOTOJKKK..",
    "..KKJIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOJKK..",
    "..KKIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKK..",
    ".KKKIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHOTOJKKK.",
    ".KKJIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOJKK.",
    ".KKJIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKK.",
    ".KKJIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK.",
    ".KKIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK.",
    "KKKIIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKKK",
    "KKJIIOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOOJKK",
    "KKJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJOOJKK",
    "KKJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJOOJKK",
    "KKJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK",
    "KKJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK",
    "KKJTIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK",
    "KKJOIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJOJKK",
    "KKHJIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJJHKK",
    "KKHJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJHKK",
    "KKKJIIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKKK",
    ".KKJTIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKK.",
    ".KKJOIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKK.",
    ".KKHJTIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJHKK.",
    ".KKHJTIOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJHKK.",
    ".KKKJOTOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKKK.",
    "..KKHJTIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJHKK..",
    "..KKKJOTOHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOJKKK..",
    "...KKHOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHKK...",
    "...KKHJOTOHHHHHHHHHHHHHHHHHHHHHHHHHOOOJHKK...",
    "...KKKHJOTOHHHHHHHHHHHHHHHHHHHHHHHOOOJHKKK...",
    "....KKHHOTTHHHHHHHHHHHHHHHHHHHHHHHOOOHHKK....",
    "....KKKHJOTTHHHHHHHHHHHHHHHHHHHHHOOOJHKKK....",
    ".....KKKHJOTTHHHHHHHHHHHHHHHHHHHOOTTHKKK.....",
    "......KKKHJOTTHHHHHHHHHHHHHHHHHOOTTTKKK......",
    ".......KKHHJOOTHHHHHHHHHHHHHHHOOTTTHKK.......",
    ".......KKKHHHOOOTHHHHHHHHHHHOOTTTTHKKK.......",
    "........KKKHHHJOOOOTHHHHHOOOOTTTTHKKK........",
    ".........KKKKHHHJOOOOOOOOOOOTTTHKKKK.........",
    "..........KKKKHHHHHHOOOOOHHHTTHKKKK..........",
    "............KKKKHHHHHHHHHHHHHKKKK............",
    ".............KKKKKKKHHHHHKKKKKKK.............",
    "...............KKKKKKKKKKKKKKK...............",
    "...................KKKKKKK..................."
  ] };

  const glass = { x: 4, y: 4, rows: [
    "..............KKKKK..............",
    "...........KKKBBBBBKKK...........",
    "..........KBBBBBBBBBBBK..........",
    "........KKBBBBSSSSSBBBBKK........",
    ".......KBBBSSSAAAAASSSBBBK.......",
    "......KBBBSSAAAAAAAAASSBBBK......",
    ".....KBBSSAAAAnnCCCCAAASSBBK.....",
    ".....KBSSAAnCCCCCCCCCCAASSBK.....",
    "....KBSSAAnCWWWWWCCCCCCAASSBK....",
    "...KBBSAnCCWWWWWCCCCCCCCCASBBK...",
    "...KBSAnCWWWWWWWCCCCCCCCCCASBK...",
    "..KBSAACWWWWWWWCCCCCCCCCCnAASBK..",
    "..KBSAnCWWWWWWCCCCCCCCCCnnnASBK..",
    "..KSAnCWWWWWWCCCCCCCCCCnnnnnASK..",
    ".KBSAnCWWWWWWCCCCCCCCCnnnnnnASBK.",
    ".KBSnCWWWWWWCCCCCCCCCnnnnnCnnSBK.",
    ".KSAnCWWWWWCCCCCCCCCCnnnnCCCnASK.",
    ".KSnCWWWWWCCCCCCCCCCnnnnCCCCCnSK.",
    ".KSnCWWWWWCCCCCCCCCnnnnnCCCCCnSK.",
    "KBSCWWWWWCCCCCCCCCnnnnnCCCCCCCSBK",
    "KSACWWWWCCCCCCCCCnnnnnCCCCCCCCASK",
    "KSnCWWWCCCCCCCCCnnnnnCCCCCCCCCnSK",
    "KSnCWWWCCCCCCCCnnnnnCCCCCCCCCnnSK",
    "KSnCWWCCCCCCCCnnnnnnCCCCCCCCCnnSK",
    "KSnCWCCCCCCCCnnnnnnCCCCCCCCCnnnSK",
    "KSnCCCCCCCCCnnnnnnCCCCCCCCCnnnnSK",
    "KSnCCCCCCCCnnnnnnCCCCCCCCCCnnnnSK",
    ".KnCCCCCCCCnnnnnCCCCCCCCCCnnnnnK.",
    ".KSCCCCCCCnnnnnCCCCCCCCCCnnnnnSK.",
    ".KSnCCCCCnnnnnnCCCCCCCCCnnnnnnSK.",
    ".KSnCCCCnnnnnnCCCCCCCCCnnnnnnnSK.",
    "..KnnCCnnnnnnCCCCCCCCCnnnnnnnnK..",
    "..KSnCnnnnnnCCCCCCCCCCnnCCnnnSK..",
    "..KSnnnnnnnCCCCCCCCCCnnCCWWnnSK..",
    "...KSnnnnnnCCCCCCCCCnnCCWWWnSK...",
    "...KSnnnnnCCCCCCCCCnnCCWWWnnSK...",
    "....KSnnnCCCCCCCCCnnCCWWWnnSK....",
    ".....KSnnnCCCCCCCnnCCWWWnnSK.....",
    ".....KSnnnnCCCCCCnCCWWWnnnSK.....",
    "......KSnnnnnCCCnCCCWWnnnSK......",
    ".......KSSnnnnCnnCCnnnnSSK.......",
    "........KKSnnnnnnnnnnnSKK........",
    "..........KSSSnnnnnSSSK..........",
    "...........KKKSSSSSKKK...........",
    "..............KKKKK.............."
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
    const t = frame % 60;
    paint(rim);
    paint(glass);
    if (t >= 5 && t < 38) {
      const stripe = Math.round(6 + 1.62 * (t - 5));
      reflect(glass, stripe);
      reflect(glass, stripe + 6);
    }
    return canvas;
  };
})();
return mirror_16bit;
},
function(){
const carpet_16bit = (() => {
  // じゅうたん　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1727", M: "#6e1231", E: "#961331", R: "#bc1d3b",
    P: "#d43847", J: "#9d4820", O: "#cb7131", G: "#f3b842",
    Y: "#fff3b6", I: "#fde38f"
  };

  const rug = { x: -1, y: -4, rows: [
    "........KK...KK...KK...KK...KK...KK...KK...KK...KK........",
    ".......KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.......",
    ".......KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.......",
    ".......KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.......",
    ".......KIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGK.......",
    "......KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK.......",
    "......KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK.......",
    "......KMERGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGREMK.......",
    ".....KMEERIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGREEMK......",
    ".....KMERRIMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMGRREMK......",
    ".....KMERGIMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMGGREMK......",
    ".....KMERIGMERPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREMGGREMK......",
    ".....KMERIGMERRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEMMGREEMK.....",
    "....KMEERIMEERRRRREPPEEEEEEEEEEEEEEERRRREEEREEMGRREMK.....",
    "....KMERRIMERRRRRPPEEEEEEEEEEEEERRRRRRRRRRRRREMGGREMK.....",
    "....KMEROIMERRRPPEEEEEEEEEEERRRRRRRRRRRRERRRREMGGREMK.....",
    "....KMERIGMERREEEEEEEEEEERRRRRRRRRRRRRRRRRRRREMGGREMK.....",
    "....KMERIGMEPEEEEEEEEEEERRRRRRRRRRRRRRRRRRRRREEMGRREMK....",
    "...KMEERIGMEPEEEEEEEEEERRRRRRRRRRRRRRRRRRRRRREEMGRREMK....",
    "...KMERRIMERPEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRREMGGREMK....",
    "...KMEROIMEPREEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRREMGGREMK....",
    "...KMERIGMEPEEEEEEERREERRRRRRRRRRRRRRRRRRRRRRREEMGRREMK...",
    "...KMERIGMEPEEEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRREEMGRREMK...",
    "...KMERIGMEPEEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRREEMGRREMK...",
    "..KMEROIGERPEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRREMGGREMK...",
    "..KMEROIMEPREEEEEEERRRRRRRRRRRRRRRRRPPPPPPRRRRREMGGREEMK..",
    "..KMERIGMEPREEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMGRREMK..",
    "..KMERIGMEPEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMGRREMK..",
    "..KMERIGMEREEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMGGREMK..",
    ".KMEROIGMRRERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREREMGGREMK..",
    ".KMEROIGERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERREEGGRREMK.",
    ".KMERIGMERRRRRRRRRRRRRRRRRRMMMMMMMMMMMMMMMMMERRREEMGRREMK.",
    ".KMERIGMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMGRREMK.",
    ".KMERIGMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMGGREMK.",
    "KMEROGGYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRREMK",
    "KMEROGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRREMK",
    "KMEROOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJOORREMK",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK.",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGKKKIGK..",
    "..KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK.KIGK..",
    "..KGGK.KGGK.KGGK.KGGK.KGGK.KGGK.KGGK.KGGK.KGGK.KGGK.KGGK..",
    "...KK...KK...KK...KK...KK...KK...KK...KK...KK...KK...KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const wave = Math.PI * (t - 8) / 12;
    const strength = pulse(t, 1, 8, 23, 37);
    for (let x = 0; x < rug.rows[0].length; x++) {
      const rise = strength * Math.sin(wave - x * .148);
      for (let j = 0; j < rug.rows.length; j++) {
        const y = rug.y + j;
        const v = Math.round(Math.max(0, y - 22) * .155 * rise);
        const color = rug.rows[j][x];
        dot(rug.x + x, y + v, color);
        if (v > 0 && y + v > 23) dot(rug.x + x, y + v - 1, color);
      }
    }
    return canvas;
  };
})();
return carpet_16bit;
},
function(){
const television_16bit = (() => {
  // テレビ　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#262137", B: "#343657", S: "#555c80",
    C: "#deefff", W: "#fffefd", R: "#fe5543", L: "#7cfb98",
    a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };

  const caseTV = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "KKKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSSSDDDDDDDDDDDDDDDRRRDDDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKDDBBBBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBDDKKKKKK..",
    "...KKKKKDBBBBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBDDKKKK...",
    ".....KKDBBBBBDKKK...........................KKDBBBBDDKKK....",
    "....KKKBBBBBDDKK............................KKKDBBBBDDKK....",
    "....KKDBBBBDDKKK.............................KKDBBBBDDKKK...",
    "...KKKBBBBDDDKK..............................KKKDBBBBDDKK...",
    "...KKDDDDDDDKKK...............................KKDDDDDDDKK...",
    "...KKKKKKKKKKK................................KKKKKKKKKKK...",
    "....KKKKKKKKK..................................KKKKKKKKK...."
  ] };

  const screen = { x: 3, y: 3, rows: [
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "annnnnnnnnnnndddddddddddcccCCCCccccbbbbbbbbbbbbbba",
    "annnnnnnnnnndddddddddddcccCCCCccccbbbbbbbbbbbbbbba",
    "annnnnnnnnndddddddddddcccCCCCccccbbbbbbbbbbbbbbbba",
    "annnnnnnnndddddddddddcccCCCCccccbbbbbbbbbbbbbbbbba",
    "annnnnnnndddddddddddccccCCCCccccbbbbbbbbbbbbbbbbba",
    "annnnnnndddddddddddccccCCCCccccbbbbbbbbbbbbbbbbbba",
    "annnnnnddddddddddddcccCCCCccccbbbbbbbbbbbbbbbbbbca",
    "annnnnddddddddddddcccCCCCccccbbbbbbbbbbbbbbbbbbcca",
    "annnnddddddddddddcccCCCCccccbbbbbbbbbbbbbbbbbbccca",
    "annnddddddddddddcccCCCCccccbbbbbbbbbbbbbbbbbbbccca",
    "annddddddddddddcccCCCCccccbbbbbbbbbbbbbbbbbbbcccca",
    "anddddddddddddccccCCCCccccbbbbbbbbbbbbbbbbbbccccca",
    "addddddddddddccccCCCCccccbbbbbbbbbbbbbbbbbbcccccca",
    "adddddddddddccccCCCCccccbbbbbbbbbbbbbbbbbbccccccca",
    "addddddddddccccCCCCccccbbbbbbbbbbbbbbbbbbbccccccca",
    "adddddddddccccCCCCccccbbbbbbbbbbbbbbbbbbbcccccccca",
    "addddddddccccCCCCccccbbbbbbbbbbbbbbbbbbbccccccccca",
    "adddddddccccCCCCcccccbbbbbbbbbbbbbbbbbbcccccccccba",
    "adddddddcccCCCCcccccbbbbbbbbbbbbbbbbbbcccccccccbba",
    "addddddccccCCCCccccbbbbbbbbbbbbbbbbbbcccccccccbbba",
    "adddddccccCCCCccccbbbbbbbbbbbbbbbbbbbcccccccccbbba",
    "addddccccCCCCccccbbbbbbbbbbbbbbbbbbbcccccccccbbbba",
    "adddccccCCCCccccbbbbbbbbbbbbbbbbbbbcccccccccbbbbba",
    "addccccccccccccbbbbbbbbbbbbbbbbbbbcccccccccbbbbbba",
    "adcccccccccccccbbbbbbbbbbbbbbbbbbcccccccccbbbbbbba",
    "acccccccccccccbbbbbbbbbbbbbbbbbbbcccccccccbbbbbbba",
    "accccccccccccbbbbbbbbbbbbbbbbbbbcccccccccbbbbbbbba",
    "acccccccccccbbbbbbbbbbbbbbbbbbbcccccccccbbbbbbbbba",
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  ] };

  const off = { x: 3, y: 3, rows: [
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSSSSBBBBBBBSSDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSSBBBBBBBBSSDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSBBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DSSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDBD",
    "DSSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDBBD",
    "DSSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDBBBD",
    "DSSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBD",
    "DSSSSSSSBBBBBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBD",
    "DSSSSSSBBBBBBBBSSDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBD",
    "DSSSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBD",
    "DSSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBD",
    "DSSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBD",
    "DSSBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBD",
    "DSBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBD",
    "DBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBD",
    "DBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBD",
    "DBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBD",
    "DBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBD",
    "DBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBD",
    "DBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 80;
    paint(caseTV);
    paint(off);
    const power = pulse(t, 5, 11, 58, 66);
    if (power) {
      screen.rows.forEach((row, j) => {
        if (Math.abs(j - 14.5) > power * 15) return;
        for (let i = 0; i < row.length; i++) dot(screen.x + i, screen.y + j, row[i]);
      });
      span(48, 35, 3, "L");
      if (t > 15 && t < 51) reflect(screen, 2 * (t - 16));
    }
    return canvas;
  };
})();
return television_16bit;
},
function(){
const fridge_16bit = (() => {
  // 冷蔵庫　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#252036", D: "#38384c", B: "#51617f", S: "#7e92af",
    A: "#adc4dc", C: "#dcecf8", W: "#fffefa"
  };

  const fridge = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "KKKSWCWWWWWWWWWWWWWWWWWWWWWCCCCCCSSKKK.",
    "KKBACWWWCCCCCCCCCCCCCCCCCCCCCCCAASBSKKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWBCCSBBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWSWWSSBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWSWWSSBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWSCCSSBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWSCCSSBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCWSCCSSBWWWWWWWWWWWWWWWWWWCCCACCABKK",
    "KKBCCSCCSSBWWWWWWWWWWWWWWWWWCCCCACCABKK",
    "KKBCCSCCSSBWWWWWWWWWWWWWWWWCCCCCACCABKK",
    "KKBACBSSSBBCCCCCCCCCCCCCCCCCCCCAACCABKK",
    "KKBAABBBBBBCCCCCCCCCCCCCCCCCCCAAACCABKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBSBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBASBKK",
    "KKBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBASBKK",
    "KKBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBASBKK",
    "KKBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBASBKK",
    "KKBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBASBKK",
    "KKBABSSSSSSSSSSSSSSSSSSSSSSSSSSSSSASBKK",
    "KKBABSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABAWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBKK",
    "KKBABASSSSSSSSSSSSSSSSSSSSSSSSSSSSASBKK",
    "KKBABASSSSSSSSSSSSSSSSSSSSSSSSSSSSASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABACCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABSAAAAAAAAAAAAAAAAAAAAAAAAASSBASBKK",
    "KKBSABSSSSSSSSSSSSSSSSSSSSSSSSSSBASSBKK",
    "KKKBSABBBBBBBBBBBBBBBBBBBBBBBBBBASSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKDDDDDDDKKKKKKKKKKKKKKDDDDDDDKKK...",
    "...KKKDDDDDKKKKKKKKKKKKKKKKDDDDDKKK....",
    "....KKKKKKKKK............KKKKKKKKK.....",
    ".....KKKKKKK..............KKKKKKK......"
  ] };

  const door = { x: -1, y: 18, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK..",
    ".KSWCWWWWWWWWWWWWWWWWWWWWWWCCCCCSK.",
    "KBACWCCCCCCCCCCCCCCCCCCCCCCCCCAAABK",
    "KBCWWSSSBWWWWWWWWWWWWWWWWWWWWCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWWCCAABK",
    "KBCWSWWASBWWWWWWWWWWWWWWWWWWWCCAABK",
    "KBCWSWWASBWWWWWWWWWWWWWWWWWWWCCAABK",
    "KBCWSWWASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSWWASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSWWASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSCCASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWSAAASBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWBSSSBBWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWBBBBWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "KBCCCWWWWWWWWWWWWWWWWWWWWWWCCCCAABK",
    "KBACCCCCCCCCCCCCCCCCCCCCCCCCCCAAABK",
    "KBAASSSSSSSSSSSSSSSSSSSSSSSSSSAAABK",
    "KBSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 10, 1, 1);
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
    const t = frame % 68;
    paint(fridge);
    const ease = pulse(t, 7, 19, 34, 49);
    const open = .5 - .5 * Math.cos(ease * Math.PI);
    const spanWidth = door.rows[0].length;
    const width = Math.round(spanWidth * (1 - .31 * open));
    door.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const x = door.x + spanWidth - width + i;
        const y = door.y + j + Math.round(2 * open * (1 - i / width));
        dot(x, y, row[Math.round(i * (spanWidth - 1) / (width - 1))]);
      }
    });
    return canvas;
  };
})();
return fridge_16bit;
},
function(){
const washer_16bit = (() => {
  // 洗濯機　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", L: "#7cf591",
    a: "#142957", b: "#21519f", c: "#217dcc", d: "#5ec2f4",
    n: "#addfff"
  };

  const caseWhite = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    ".KKKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSKKK.",
    "KKKSCBSSSSSSSSSSSBWWWWWAAAWWWWWWWWWWWWCCCASSKKK",
    "KKBCBCWWWWWWWWWWWCBWWWCCWAAWWBDDDDDDDDDDBCASBKK",
    "KKBCBAWWWWWWWWWWWSBWWCCCWCAAWBDDDDDDDDDDBCASBKK",
    "KKBCBAWWSSSSSSSSWSBWBACWCAAABBDdddDDLLDDBCASBKK",
    "KKBCBAAASSSSSSSSASBWBAAAAAAABBDdddDDLLDDBCASBKK",
    "KKBCBSAAAAAAAAAASSBWBBAAAAABBBDDDDDDDDDDBCASBKK",
    "KKBCBBSSSSSSSSSSSBBWWBBAAABBWBBBBBBBBBBBBCASBKK",
    "KKBCWBBBBBBBBBBBBBWWWWBBBBBWWWWWWWWWWWWCCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWBBBWWWWWWWWWWWWWCCCASBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBCCCCCCCCCCCCCCCCCCWWWWWCCCCCCCCCCCCCCCCASBKK",
    "KKBCWWWWWWWWWWWWWCWWWWWWWWWWWCWWWWWWWWWCCCASBKK",
    "KKBCWWWWWWWWWWWCWWWWWBBBBBWWWWWCWWWWWWWCCCASBKK",
    "KKBCWWWWWWWWWSCWWWBBBBBBBBBBBWWWCSWWWWWCCCASBKK",
    "KKBCWWWWWWWWCCWWWWBBBDDDDDBBBBBWWCCWWWWCCCASBKK",
    "KKBCWWWWWWWCCWWWWBDDDDDDDDDDDBBBBWCCWWWCCCASBKK",
    "KKBCWWWWWWCCWWWWDDDDDaaaaaDDDDDBBBWCCWWCCCASBKK",
    "KKBCWWWWWSCWWWWDDDaaabbbbbaaaDDDBBBWCSWCCCASBKK",
    "KKBCWWWWWCWWWBDDDaabbbbbbbbbaaDDDBBWCCWCCCASBKK",
    "KKBCWWWWSCWWBDDDabbbbbbbbbbbbbaDDDBBWCSCCCASBKK",
    "KKBCWWWSCCWBSDDabbbbbcccccbbbbbaDDSBWCCSCCASBKK",
    "KKBCWWWSCCBBDDabbbbcccccccccbbbbaDDBBCCSCCASBKK",
    "KKBCWWWSCCBSDaabbcccccccccccccbbaaDSBCCSCCASBKK",
    "KKBCWWWCCWBSDabbcccccccccccccccbbaDSAABCCCASBKK",
    "KKBCWWSCCBBDDabcccccccccccccccccbaDACAABSCASBKK",
    "KKBCWWSCCBSDabbcccccccccccccccccbbaACAABSCASBKK",
    "KKBCWWSCCBSDabbcccccccccccccccccbbaACAABSCASBKK",
    "KKBCWWSCCBSDabcccccccccccccccccccbaACAABSCASBKK",
    "KKBCWWSACBSDabcccccccccccccccccccbaBAABBSCASBKK",
    "KKBCWWBSCCSSabcccccccccccccccccccbaBBBBBBCASBKK",
    "KKBCWWWSCCBSDabcccccccccccccccccbaDSBBBSCCASBKK",
    "KKBCWWWSACBSDabcccccccccccccccccbaDSBCASCCASBKK",
    "KKBCWWWSSCCSSaacccccccccccccccccaaSSCCSSCCASBKK",
    "KKBCWWWBSACBSDabcccccccccccccccbaDSBCASBCCASBKK",
    "KKBCWWWWBSCCSSDabcccccccccccccbaDSSCAABCCCASBKK",
    "KKBCWWWWBSACBSSDabbcccccccccbbaDSSBAAABCCCASBKK",
    "KKBCWWWWWBSACBSSDaabbcccccbbaaDSSBAAABWCCCASBKK",
    "KKBCWWWWWBBSAABSSSaaabbbbbaaaSSSBAAABBWCCCASBKK",
    "KKBCWWWWWWBBSSACSSSSSaaaaaSSSSSCAAABBWWCCCASBKK",
    "KKBCWWWWWWWBBSSAACSSSSSSSSSSSCAAAABBWWWCCCASBKK",
    "KKBCWWWWWWWWBBBSSAAAASSSSSAAAASAABBWWWWCCCASBKK",
    "KKBCWWWWWWWWWBBBBSSSSAAAAASSSSBBBBWWWWWCCCASBKK",
    "KKBCWWWWWAAAAAABBBBBBSSSSSBBBBBBWWWWWWWCCCASBKK",
    "KKBCCCCCCCCCCCCCCBBBBBBBBBBBBBCCCCCCCCCCCCASBKK",
    "KKBCCCCCCCCCCCCCCCCCCBBBBBCCCCCCCCCCCCCCCCASBKK",
    "KKBACBBBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK",
    "KKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "..KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKK..",
    "..KKKDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDKKK..",
    "...KKKKKKKKKK.....................KKKKKKKKKK...",
    "....KKKKKKKK.......................KKKKKKKK...."
  ] };

  const gloss = { x: 12, y: 22, rows: [
    ".....WW.AAA........",
    "...WWWW............",
    "..WWWW.............",
    "..WWC..............",
    ".CCC...............",
    "CCC................",
    "CC.................",
    "...................",
    "...................",
    "...................",
    ".................dd",
    "................dnd",
    "...............dnd.",
    "..............dnd..",
    ".............ddd...",
    ".............dd...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(caseWhite);
    const u = Math.min(1, t / 48);
    const spin = 2 * Math.PI * (u - Math.sin(u * Math.PI * 2) / (2 * Math.PI));
    for (let i = 0; i < 3; i++) {
      const a = spin + i * Math.PI * 2 / 3;
      const x = Math.round(8 * Math.cos(a)), y = Math.round(8 * Math.sin(a));
      const tx = Math.round(8 * Math.cos(a + .64)), ty = Math.round(8 * Math.sin(a + .64));
      stroke(21 + x, 30 + y, 21 + tx, 30 + ty, 4, "a");
      stroke(21 + x, 30 + y, 21 + tx, 30 + ty, 2, "d");
      for (let j = 0; j < 3; ++j) {
        const p = a + 1 + j * .36;
        dot(21 + Math.round(6 * Math.cos(p)), 30 + Math.round(6 * Math.sin(p)), "a");
      }
    }
    disk(21, 30, 4, "b");
    disk(21, 29, 3, "c");
    paint(gloss);
    return canvas;
  };
})();
return washer_16bit;
},
function(){
const bathtub_16bit = (() => {
  // 浴槽　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242034", B: "#4d587a", S: "#758bb4", A: "#a9c5e5",
    C: "#daeaff", W: "#fffefd"
  };

  const tub = { x: -3, y: -2, rows: [
    ".......KKKKKKK...............................................",
    "....KKKKKKKKKKKKKKK..........................................",
    "...KKKKKBBBBBKKKKKKKKKK......................................",
    "..KKKBCCCCCCCCBBBBKKKKKKK....................................",
    ".KKKBCWWWWWWWWCCCCBBBBKKKKK..................................",
    "KKKBCWWWWWWWWWWWWCCCCBBBKKKKKKKKKK...........................",
    "KKBCWWWWWWSSSWWWWWWWWCCBBBKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "KKBWWWWSSSSSBBBSSWWWWWWWCCBBBBBBBKKKKKKKKKKKKKKKKKKKKK.......",
    "KKBBWWWWSBBBBBBBBBSSSWWWWWWCCCCCCCBBBBBBBBBBBBBBBBBKKKKK.....",
    "KKKBWWWWSSBBBBBBBBBBBBSSWWWWWWWWWWWWWWWCCCCCCCCCCCCBBKKKKK...",
    ".KKBBWWWWSSSBBBBBBBBBBBBBBSWWWWWWWWWWWWWWWWWWWWWWWWCCBBKKKK..",
    ".KKBBCWWWSSSAAAABBBBBBBBBBBBBBSSSSSSSSSWWWWWWWWWWWWWWCCBBKKK.",
    ".KKKBBWWWWSSSAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBSSWWWWCCBKK.",
    "..KKKBCWWWWSSSSACCCAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBSSWWWWBKKK",
    "...KKBBCWWWAWSSSAACCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAABBSSSWWCBKK",
    "...KKBBCCCWWAAWSSSAACCCCCCCAAAAAAAAAAAAAAAAAAAAAAAASSSWWWCBKK",
    "...KKKBBCCCCWWAAWSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAASSWWCCBKK",
    "....KKBABBCCCCWWWWWWSSSAAACCCCCCCCCCCCCCCCCCCCCCAAASSWWWCCBKK",
    "....KKBSACBBCCCCWWWWWWWWSSSACCCCCCCCCCCCCCCCCCAAASSSWWWWCBKKK",
    "....KKKSACCBBCCCCCWWWWWWWWWWSSAAAAAACCCCCCCCAAASSWWWWWCCCBKK.",
    ".....KKBACCWWCCCCCCCCWWWWWWWWWWWWWWWSSSSSSSSSWWWWWWWCCCCCBKK.",
    ".....KKBSACCWWWCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCBKKKK.",
    ".....KKBSACCWWWWWBBCCCCCCCCCCCCWWWWWWWWWWWWCCCCCCCCCCBBKKKK..",
    ".....KKKSACCCWWWWWWWBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCBASBKK....",
    "......KKBACCCWWWWWWWWWBBBBBBBBBBCCCCCCCCCCCBBBBBCCAAASBKK....",
    "......KKBSACCWWWWWWWWWWWWWWWWWWBBBBBBBBBBBWWWCCCCAAASSBKK....",
    "......KKKSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAASBKKK....",
    ".......KKSAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAASSBKK.....",
    ".......KKBSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSKKK.....",
    ".......KKBSAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSBKK......",
    ".......KKKBSACCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSSKKK......",
    "........KKBSAACCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSSBKK.......",
    "........KKKBSACCCCWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSSBKKK.......",
    ".........KKBSSACCCCCWWWWWWWWWWWWWWWCCCCCCCCAAASSSBBKK........",
    ".........KKKBSAAACCCCCCCCCWWWWWWCCCCCCCCCAAAASSSBBKKK........",
    "..........KKBSSAAAACCCCCCCCCCCCCCCCCCCAAAAAASSSBBKKK.........",
    "..........KKBBSSSAAAACCCCCCCCCCCCCAAAAAAAASSSSBBKKK..........",
    "..........KKKSBBSSSAAAAAAAAAAAAAAAAAAAAASSSSBBBBKK...........",
    "...........KKBCCBBSSSAAAAAAAAAASSSSSSSSSSBBBBSBBKK...........",
    "..........KKKBCCSSBBSSSSSSSSSSSSSSSSSSBBBBBCCSBBKK...........",
    ".........KKKKBCCSSBKBBBBBBBBBBBBBBBBBBBKKBBCCSBBKKK..........",
    "........KKKBSCCCSBBKKKKKKKKKKKKKKKKKKKKKKBBCCCSBBKKK.........",
    "........KKBSSCCSSBBKKKKKKKKKKKKKKKKKKKKKKBBSCCSSBBKKK........",
    "........KKBSSCCSSBKKK..................KKKBSCCSSBBBKK........",
    "........KKBSSCCSSBKK....................KKBSCCSSSBBKK........",
    "........KKBBBBBBBBKK....................KKBBBBBBBBKKK........",
    "........KKKKKKKKKKKK....................KKKKKKKKKKKK.........",
    ".........KKKKKKKKKK......................KKKKKKKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    paint(tub);
    if (t < 44) {
      const x = 2 + Math.round(t * 1.18);
      const y = Math.round(6 + 15 * Math.sin(.031 * x));
      shine(x, y, 2, "C");
      shine(x, y, 1);
      if (x > 10 && x < 48) span(x - 3, y, 3, "W");
    }
    return canvas;
  };
})();
return bathtub_16bit;
}
]);
