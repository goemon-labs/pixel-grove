window.pixelBatch("1611-16bit",[
function(){
const twig_16bit = (() => {
  // 小枝　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588"
  };

  const wood = { x: -26, y: -19, rows: [
    ".............................................KKK....",
    "..............KKK..........................KKKKKKK..",
    ".............KKKKK.......................KKKKKHKKKK.",
    "............KKKIKKK....................KKKKKHHTIHKKK",
    "............KKIIIKKKK................KKKKKHHTTJHIHKK",
    "...........KKKJIJHKKKK.............KKKKKHJTTJJHHHKKK",
    "...........KKHJJTJHHKKK...........KKKKHJTTJJJHHHKKK.",
    "...........KKKHJJTJHHKKK.........KKKHTTTJJJHHHKKKK..",
    "............KKHJJJTJHHKK........KKKHTJJJJJHHKKKKK...",
    "............KKKHJJJOJHKKK......KKKHTJJJJJHKKKKK.....",
    ".............KKKJJJOJHHKK.....KKKHTJJHHHKKKKK.......",
    "..............KKKJJOJHHKK....KKKHJHJHHKKKKK.........",
    "...............KKJJJOJHKKK..KKKHJHJHHKKKK...........",
    "...............KKKJJOJHHKKKKKKJJTHJHHKK.............",
    "................KKJJOJHHKKKKKJJTHJHHKKK.............",
    "................KKJJJJHHKKKHJJTHJHHKKK..............",
    "................KKHJJJJHKHJJTTJJHHKKK...............",
    "................KKKJJJJHJJTTJJJHHHKK................",
    ".................KKJJJJJJTJJJJHHHKKK................",
    ".................KKJJJJJTOOJHHHHKKK.................",
    "................KKKJOIIHJJOHHHHKKK..................",
    "...............KKKJOOOOOHJJHHKKKK...................",
    "..............KKKHJHOOOHHHJHKKKK....................",
    ".............KKKHOJJHHHHHJJKKK......................",
    "............KKKHJOOJJHHHJJKKK.......................",
    "...........KKKHJTJHJHJJJKKKK........................",
    "..........KKKHJJTHJJHHKKKKK.........................",
    ".........KKKHJJTHJJHHHKKK...........................",
    "........KKKHHOTHJJHHHKKK............................",
    ".......KKKHHOOOHJHHHKKK.............................",
    "....KKKKKHOOOOHJHHHKKK..............................",
    "...KKKKKHOOOOJJHHHKKK...............................",
    "..KKKHHHOOOJJHHHHKKK................................",
    ".KKKITTHHOJJHHHHKKK.................................",
    "KKKIIITTHHJHHHHKKK..................................",
    "KKIIIJITTHHHHKKKK...................................",
    "KKTIJJJTTHHHKKKK....................................",
    "KKTTIJTTTHHKKK......................................",
    "KKKTTTTTHHKKK.......................................",
    ".KKKTTTHHKKK........................................",
    "..KKKHHHKKK.........................................",
    "...KKKKKKK..........................................",
    "....KKKKK..........................................."
  ] };

  const tip = { x: 2, y: -22, rows: [
    "...K......",
    ".KKHK.....",
    "KHTHHKK...",
    ".KHTHHHK..",
    "..KHTHHHK.",
    "...KKTOHK.",
    "....KHOHK.",
    "....KHOHHK",
    "....KHOHHK",
    "....KHOHHK",
    "....KHOHHK",
    "....KHOHHK",
    "....KHHHHK",
    "...KHHHHK.",
    "...KHHHHK.",
    "..KHHHHK..",
    "..KHHKK...",
    "...KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 31, 1, 1);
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
    const t = frame % 46;
    const bow = pulse(t, 4, 15, 16, 25) - .42 * pulse(t, 23, 29, 31, 38);
    tilt(tip, 7, -8, .21 * bow, -Math.round(bow));
    bend(wood, (_, y) => Math.min(0, y) * .11 * bow);
    return canvas;
  };
})();
return twig_16bit;
},
function(){
const deadtree_16bit = (() => {
  // 枯れ木　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#805033", J: "#b5794b",
    T: "#e4ad6c"
  };

  const trunk = { x: -22, y: -23, rows: [
    ".............................KKK...............",
    "............................KKKKK..............",
    "..........................KKKKDKK..............",
    ".........................KKKKDDKK..............",
    "........................KKKDDHDKK..............",
    "...........KKK.........KKKDDHHKKK..............",
    "..........KKKKK........KKDDHHDKK...............",
    "..........KKDKKKK.....KKKDHHHDKK...............",
    "..........KKDDKKKK....KKDDHHHKKK...............",
    ".KKKK.....KKDDJDKKK..KKKDHHHKKK................",
    "KKKKKKK...KKDDDJDKKKKKKDDTHHKK.................",
    "KKDDKKKK..KKKDDDJJKKKKKDDTHHKK..........KKKKKK.",
    "KKDHDDKKK..KKKDDDDJDKKDDHTHDKK.........KKKKKKKK",
    "KKKDHDDKKK..KKKKDDDJDKDDTHHDKK........KKKDDDDKK",
    ".KKDHHDDKK...KKKKDDDDKDDTHHDKK......KKKKDDDDKKK",
    ".KKKDHHDKKKKK..KKDDDDDDHTHDDKK.....KKKKDDDDDKK.",
    "..KKDDHHDKKKKKKKKKDDDDDHTJDDKK...KKKKDDDDHDKKK.",
    "..KKKDDHHDDDKKKKKKDDDDDTJJDDKKKKKKKKDDDHHDDKK..",
    "...KKDDHTTHHHDDDKKDDDDDTJHDDKKKKKKDDDHHHHDKKK..",
    "...KKKDDHHTTHHHHHHDDDDJTJHDDKKKDDDDHJHHHDDKK...",
    "....KKDDDDDHTTHHHHHDDHJJJHDKDDDDDHJTHHDDDKKK...",
    "....KKKKDDDDDDHHHHHDDHTJJDDDDDDHJTTHDDDKKKK....",
    ".....KKKKKDDDDDHHHHHHJTJHDDDHHJJHHDDDKKKKK.....",
    ".......KKKKKKDDDHHHHHTJJHDHHHJHDDDKKKKKK.......",
    ".........KKKKKKDDHHHJTJJHHHHHDDDKKKKKK.........",
    "............KKKDDDHJTJJDHHHDDDKKKKK............",
    ".............KKKDDJJJJDKDHHDKKKKK..............",
    "..............KKDDJTTDKKKDDDKKK................",
    "..............KKKDJTTDKKKDDDKK.................",
    "...............KKHJTTDKKKDDDKK.................",
    "...............KKHJTTJDKDHHDKKK................",
    "..............KKKJTTTJJDHHHDDKK................",
    "..............KKDJTTJJJJJHHDDKK................",
    "..............KKDJTTJJJJJHHDDKK................",
    ".............KKKHJTTHJJJJHHHDKK................",
    ".............KKDJJJHHJJJHHHHDKK................",
    "............KKKJTJJHHJJJHHHHDKKK...............",
    "...........KKKDTJJJHHJJJHHHHHDKKK..............",
    "..........KKKDTJJJHHJJJHDHHJHHDKKK.............",
    ".........KKKDTJJHHDHJJJHDHHHJHHDKKKK...........",
    ".....KKKKKKKJJHDDDDHJJHDDDHHHJJHDKKKK..........",
    "...KKKKKKKHHHDDDDDDTJHHDDDDDHHHJHDDKKKK........",
    "..KKKKDDHHDDDDDDDDHTHHHDKDDDDDHHHHDDKKKK.......",
    "..KKDDDDDDDDDDDDKDTHHHDDKKKDDDDDDHHDDDKKK......",
    "..KKKKKKDDDDDDKKKDHHDDDKKKKKKKKKKDDDDDDKK......",
    "...KKKKKKKKKKKKKDDDDDDKKK.KKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKK........KKKKKKKK.......",
    "...............KKKKKKKK........................"
  ] };

  const west = { x: -25, y: -22, rows: [
    "....KK......K.",
    "...KHHK....KHK",
    "...KHTHK..KTHK",
    "....KHTHKKTHHK",
    ".....KHTHHTHHK",
    ".K....KHHHHHHK",
    "KHK....KHHHHK.",
    "KHJK....KHHHK.",
    ".KHJK...KHHHK.",
    ".KHHJK..KJHHK.",
    "..KHJHKKKJHHK.",
    "..KHHJHHHHJHHK",
    "...KHHJHHHJHHK",
    "...KHHHHHHJHHK",
    "....KHHHHHHHHK",
    ".....KKHHHHHK.",
    ".......KHHHHK.",
    ".......KHHHK..",
    "........KHK...",
    ".........K...."
  ] };

  const crown = { x: -9, y: -24, rows: [
    ".....KK..........",
    "....KDDKK........",
    "....KTDDDKK......",
    ".KKKKKTTDDDKK....",
    "KHTTHKDDTTDDDK...",
    "KHHHTTHHDDJDDDK..",
    ".KKKHHHHDDDJDDDK.",
    "....KKKKKDDDJDDK.",
    ".........KKDJDDDK",
    "..........KDDJDK.",
    "...........KDDK..",
    "...........KDK...",
    "............K...."
  ] };

  const east = { x: 10, y: -21, rows: [
    ".....K........",
    "....KHK.......",
    "....KHHK......",
    "....KHHK......",
    "....KHHHK..K..",
    "....KHHHK.KHK.",
    "....KHHHKKHJHK",
    "...KHTHHKHJHHK",
    "...KHTHHHJHHK.",
    "..KHTHHHJHHK..",
    ".KHHTHHJHHK...",
    ".KHTHHHHHK....",
    "KHHTHHHHK.....",
    "KHTHHHHK......",
    "KHHHHHK.......",
    "KHHHHHK.......",
    "KHHHHK........",
    "KHHHHK........",
    ".KKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    tilt(west, -15, -5, .14 * Math.sin(a));
    tilt(crown, 4, -15, .17 * Math.sin(a - .55));
    tilt(east, 13, -4, .14 * Math.sin(a - 1.25));
    paint(trunk);
    return canvas;
  };
})();
return deadtree_16bit;
},
function(){
const ivy_16bit = (() => {
  // ツタ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", V: "#083836", N: "#007948", U: "#31b23b",
    L: "#a2ec46"
  };

  const vine = { x: -5, y: -25, rows: [
    "....KKK............",
    "...KVVVK...........",
    "...KVUVK...........",
    "..KVVUVK...........",
    "..KVVUVK...........",
    ".KVVUVK............",
    ".KVVUVK............",
    ".KVVUK.............",
    ".KVVUVK............",
    ".KVVVUK............",
    "..KVVUK............",
    "..KVVUK............",
    "..KVVUVK...........",
    "..KVVVUK...........",
    "...KVVUVK..........",
    "...KVVUVK..........",
    "....KVVUVK.........",
    "....KVVUVK.........",
    ".....KVVUVK........",
    ".....KVVUVK........",
    "......KVUVK........",
    "......KVUVK........",
    "......KVUVK........",
    "......KUVVK........",
    "......KUVVK........",
    "......KUVVK........",
    ".....KVUVVK........",
    "....KVUVVVK........",
    "...KVUVVVK.........",
    "..KVUVVVK..........",
    "..KUVVVK...........",
    ".KVUVVK............",
    ".KVUVVK............",
    "KVUVVK.............",
    "KVUVVK....KKKKK....",
    "KVUVK....KNLLLNK...",
    "KVUVK...KNKKKKLNK..",
    "KVUVK..KNK....KLNK.",
    "KVVUVK.KNK.....KLNK",
    "KVVUVK.KNK...K..KLK",
    ".KVUVK.KNK..KNK.KNK",
    ".KVVVK..KNKKKNK.KNK",
    ".KVVVVK..KNNNK..KNK",
    ".KVVVVVK..KKK...KNK",
    "..KVVVVK.......KNK.",
    "...KVVVVK.....KNK..",
    "...KVVNNKKKKKKNK...",
    "....KVVVNNNNNNK....",
    ".....KKKKKKKKK....."
  ] };

  const leafTop = { x: -1, y: -24, rows: [
    ".............K........",
    "...........KKNK.......",
    ".........KKNUNK.......",
    ".KKKKKKKKNNUUNVK......",
    "KNNNNNNNNUUUUVVK......",
    ".KLUUUUUUUUUNVVKK.....",
    ".KVLLUUUUUUULLVVVKK...",
    "..KNULUULLLLUUNNNVVK..",
    "..KVNULLUUUUUUUUUNNVK.",
    "..KVNUULLUUUUUUUNNVK..",
    ".KVNNUUULLUUUUNNVVK...",
    ".KVNUUUULULLUULLNVK...",
    ".KNNUUUULUULLLUNNVVK..",
    "KVNNNUUULNNUULUUNNVK..",
    "KVVVVVUULNNNNULLUNVVK.",
    ".KKVVVNULNVVNNNULNNVK.",
    "...KKVVNNNVVVVVNNUNVK.",
    ".....KVNNVVVVVVVVVNNVK",
    ".....KVNVVVKKKKKVVVVVK",
    "......KVVVK.....KKKKK.",
    "......KVKK............",
    ".......K.............."
  ] };

  const leafLeft = { x: -20, y: -18, rows: [
    "........K.............",
    ".......KNKK...........",
    ".......KNUNKK.........",
    ".......KNUUNNKKKKKKKK.",
    "......KVVUUUUNNNNNNNNK",
    ".....KKVVNUUUUUUUUULVK",
    "...KKVVVLLUUUUUUULLNK.",
    "..KVVNNNUULLLLUULUNVK.",
    ".KVNNUUUUUUUUULLUNVK..",
    "..KVNNUUUUUUULLUUNVK..",
    "...KVVNNUUUULLUUUUNVK.",
    "...KVNLLUULLULUUUUNVK.",
    "..KVVNNULLLUULUUUUNNK.",
    "..KVNNUULUUNNLUUUNNNVK",
    "..KVNULLUNNNNLUUVVVVVK",
    ".KVNNLUNNNVVNLUNVVVKK.",
    ".KVNUNNVVVVVVNNVVKK...",
    "KVNNVVVVVVVVVNNVK.....",
    "KVVVVVKKKKKVVVNVK.....",
    ".KKKKK.....KVVVK......",
    "............KKVK......",
    "..............K......."
  ] };

  const leafRight = { x: 2, y: -7, rows: [
    "..........KK......",
    ".........KUNK.....",
    ".KKKKKKKKUUNK.....",
    "KNNNNNNNUUUNVK....",
    ".KLUUUUUUUNVVKK...",
    ".KNLLUUUULLLNVVKK.",
    "..KNULLLLUUUUUNNVK",
    "..KNUULUUUUUUNNVK.",
    ".KVUUUULLUUUNVVK..",
    ".KNUUUULULLLLNVK..",
    "KVNNUUULUULUUNVVK.",
    "KVVVVUULNNULLUNVK.",
    ".KKVVVULVVNNULNNK.",
    "...KKVNNVVVVNNUNVK",
    "....KVNVVVVVVVVNNK",
    ".....KVVVKKKKKKKK.",
    ".....KVKK.........",
    "......K..........."
  ] };

  const leafEnd = { x: -17, y: 4, rows: [
    ".....K..........",
    "....KNKK........",
    "....KNUNKKKKKKK.",
    "....KVUUUNNNNNNK",
    "...KKLLUUUUUULVK",
    ".KKVNNULLUULLNK.",
    "KVNUUUUUULLUNVK.",
    ".KVNUUUUULUUNVK.",
    "..KNLLULLLUUUNVK",
    ".KVNUULLULUUUNVK",
    ".KNNLLUNNLUUVVVK",
    ".KNLUUNVVLUVVKK.",
    "KNNUVVVVVNNVK...",
    "KVVVVKKKVVNK....",
    ".KKKK...KKVK....",
    "..........K....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const wave = t * Math.PI / 33;
    bend(vine, (_, y) => (y + 23) * .075 * Math.sin(wave - y * .05));
    for (const [leaf, y, side] of [[leafTop, -20, 1], [leafLeft, -14, -1], [leafRight, -4, 1], [leafEnd, 7, -1]]) {
      const sway = Math.sin(wave - y * .05);
      const dx = Math.round((y + 23) * .075 * sway);
      tilt(leaf, 0, y, side * .115 * sway, dx);
    }
    return canvas;
  };
})();
return ivy_16bit;
},
function(){
const sunflowerseed_16bit = (() => {
  // ひまわりの種　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#402535", B: "#5f5157", S: "#99847a",
    A: "#bda995", C: "#ebd6b8", W: "#fffef6", F: "#fff2cf"
  };

  const shell = { x: -19, y: -25, rows: [
    ".................................KKK...",
    "...............................KKKKKK..",
    "..............................KKKKDKKK.",
    "............................KKKKDDKDKK.",
    "..........................KKKKKDKBKDKKK",
    "........................KKKKKDKBBKKDDKK",
    "......................KKKKKDKBBBKBKDDKK",
    "....................KKKKKDKAABBKBKKDDKK",
    "..................KKKKKDKAAABBKBBKKDDKK",
    "................KKKKKDKAAAABBKCBKKKDDKK",
    "..............KKKKKDKAAAAABBKCBBKKKDDKK",
    "............KKKKKDKAAAAABSBKCCBKKKKDDKK",
    "...........KKKKDKAAFAAABSBKKCBBKKKKDDKK",
    "..........KKKDKAAFFAAABSBKKCCBKKKSKDKKK",
    "........KKKKDBAFFFAAABBSKKCCBBKKKSKDKK.",
    ".......KKKKDBAFFFAAABBSKKCCBBKKKSSKDKK.",
    "......KKKDDBAFFFAABBBSKKCCCBBKKKSSKDKK.",
    ".....KKKDDBAFFFAABBBSKKCWCBBKKKKSSKDKK.",
    "....KKKDDDAFFFAABBBBKKKWWCBBKKKKSSKDKK.",
    "....KKDDDAFFFAABBBBKKKWWCBBKKKKSSSKDKK.",
    "...KKKDDAFFFFBBBBBKKKCWWBBBKKKKSSSKDKK.",
    "...KKDDAFFFFBBBBBBKKCWWCBBKKKKKSSKKDKK.",
    "...KKDBFFFFBBBBBBKKKWWWBBBKKKKKSSKKKKK.",
    "..KKKDBFFFABBBBBBKKCWWCBBBKKKKSSSKKKK..",
    "..KKDDFFFFBBBBBBKKKWWWBBBKKKKKSSSKDKK..",
    "..KKDDFFFABBBBBBKKCWWCBBBKKKKKSSSKDKK..",
    ".KKKDBFFABBBBBBKKCWWWBBBBKKKKSSSSKDKK..",
    ".KKDDBFABBBBBBBKKCWWCBBBKKKKKSSSSKKKK..",
    ".KKDDFFABBBBBBKKCWWCBBBBKKKKKSSSSDKK...",
    "KKKDDFABBBBBBBKKCWCCBBBBKKKKSSSSSDKK...",
    "KKDDDAABBBBBBBKCWCCCBBBKKKKKSSSSKDKK...",
    "KKDDDABBBBBBBBKCCCCBBBBKKKKKSSSSKDKK...",
    "KKDDBBBBBBBBBKKCCCCBBBBKKKKSSSSSDKKK...",
    "KKDDBBBBBBBBBKKCCCCBBBKKKKKSASSKDKK....",
    "KKDDBBBBBBBBBKKCCCCBBBKKKKSASSSDDKK....",
    "KKDDBBBBCBBBBKKCCCBBBBKKKKSASSSDKKK....",
    "KKKDBBBBCBBBBKCCCCBBBKKKKKASSSDDKK.....",
    ".KKDKBBBCBBBKKCCCCBBBKKKKSASSSDKKK.....",
    ".KKDKBKCBBBBKKCCCCBBKKKKKASSSDDKK......",
    ".KKDKKKCBBBBKKCCCBBBKKKKASSSDDKKK......",
    ".KKDDKBKBSBBKKCCCBBBKKKKASSSDDKK.......",
    ".KKKDKBKBBSBKKKBBBBKKKKASSSDDKKK.......",
    "..KKDDKKBBSBBKKBBBBKKKSASSDDKKK........",
    "..KKKDKBBBBSBKKBBBKKKSASSDDKKK.........",
    "...KKKDKKBBBBKKBBBKKKSSDDDKKK..........",
    "....KKDKKKKBBKKBBKKKSDDDKKKK...........",
    "....KKKDDDKKKKKKKDDDDDDKKKK............",
    ".....KKKKDDDDDDDDDDDDDKKK..............",
    "......KKKKKKDDDDDDKKKKKK...............",
    "........KKKKKKKKKKKKKKK................",
    "...........KKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 32, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const roll = pulse(t, 4, 18, 20, 37) - .27 * pulse(t, 35, 40, 41, 47);
    shell.rows.forEach((row, j) => {
      const y = shell.y + j;
      const swing = Math.round((22 - y) * .082 * roll);
      for (let i = 0; i < row.length; i++) {
        let col = row[i];
        if (col !== "." && i > 3 && i < row.length - 4 && row[i - 4] !== "." && row[i + 4] !== ".") {
          col = row[i - Math.round(2 * roll)];
        }
        dot(i + shell.x + swing, y, col);
      }
    });
    return canvas;
  };
})();
return sunflowerseed_16bit;
},
function(){
const petal_16bit = (() => {
  // 花びら　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fff5ed", m: "#ab1c50", r: "#ed3273",
    p: "#ff80a1", u: "#ffbed0"
  };

  const petal = { x: -18, y: -24, rows: [
    ".................KKKKK....................",
    ".............KKKKKKKKKKKKK................",
    "...........KKKKKKKmmmKKKKKKK..............",
    "..........KKKKmmmmmpprmmmKKKK.............",
    ".........KKKmmmmpppuuuprmmmKKK............",
    ".......KKKKmmmpuuuuuuuupprmmKKK...........",
    "......KKKKmmpuuuuuWWWuuuupprmKK...........",
    ".....KKKmmruuuuWWWWWWWWuuuprmKK...........",
    "....KKKmruuuuWWWWWWWWWuuuuprmKK...........",
    "...KKKmruuuuWWWWWWWWuuuuuuprmKK..KKKK.....",
    "...KKmmpuuuWWWWWWWuuuuuuuuprmKKKKKKKKK....",
    "..KKKmpuuuWWWWWWWuuuuuuuuuprmKKKKKmmKKK...",
    "..KKmrpuuWWWWWWWWuuuuuuuuuurmKmmmmurmKKK..",
    ".KKKrpuuuWWWWWWWuuuuuuuuuuurmmmmuuuurmKKK.",
    ".KKmppuuWWWWWuWuuuuuuuuuuuurmmuuuWWupmmKK.",
    "KKKppuuuWWWWuuuuuuuuuuuuuuuruuWWWuuuupmKK.",
    "KKmppuuuWWupuuuuuuuuuuuuuuuuuuuuuuuuupmKKK",
    "KKmpuuuWWuupuuuuuuuuuuuuuuuuuuuuuuWWupmmKK",
    "KKmpuuuWuupuuuuuuuuupuuuuuuuuuuuuWWWppmmKK",
    "KKmpuuuuuupuuuuuuuupuuuuuuuuuuuuuWWuprmmKK",
    "KKmpuuuuupuuuuuuuuupuuuuuuuuuuuuuuupprmmKK",
    "KKmppuuuupuuuuuuuupuuuuuuuuuuuuuuuupprmmKK",
    "KKKrpuuupuuuuuuuupuuuuuuuuuuuuuuuupprrmKKK",
    ".KKrpuuupuuuuuuuupuuuuuuuuuuuuuupppprmmKK.",
    ".KKrpuuuuupuuuuupuuuuuuuuuuuuuppppprrmKKK.",
    ".KKrpppuuppuuuupuuuuuuuupuuuppppppprmmKK..",
    ".KKmppppppuuuuupuppuuuuppuuppppppprmmKKK..",
    ".KKmppppppuuuupupppuuuppupppppppprmmmKK...",
    ".KKmpppppuuurpupppuuupppppppppprrrmmKKK...",
    ".KKKpppppuuurpppppuuppppppppprrrrmmKKK....",
    "..KKpppppuurppppppupppppppprrrrrmmKKK.....",
    "..KKmpppuuurppprpppppppppuurrrmmKKKK......",
    "..KKmpppuprppprppppppppuurrrmmmKKKK.......",
    "..KKKppppprpprpppppppuurrrmmmmKKK.........",
    "...KKpppprpprpppppprrrrrmmmmKKKK..........",
    "...KKmppprprrppprrrrrmmmmmKKKKK...........",
    "...KKmpprprrpprrrmmmmmmmKKKKK.............",
    "...KKKpprrrrrrrmmmmmmKKKKKK...............",
    "....KKmrrrrrrrmmmmKKKKKKK.................",
    "....KKmrrrrrrmmmKKKKKK....................",
    "...KKKrrrrrmmmKKKKK.......................",
    "...KKmrrrrmmmKKKK.........................",
    "...KKrrrrmmmKKK...........................",
    "..KKKrrmmmmKKK............................",
    "..KKrmmmmmKKK.............................",
    "..KKmmmmmKKK..............................",
    "..KKmmmmKKK...............................",
    "..KKKKKKKK................................",
    "...KKKKKK................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 29, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const sway = Math.sin(phase);
    const dy = Math.round(2.2 * (1 - Math.cos(phase)));
    tilt(petal, 0, 0, .20 * sway, Math.round(1.5 * sway), dy);
    const fold = Math.round(3 * pulse(t, 6, 13, 15, 22));
    if (fold > 0) {
      for (let k = 0; k < fold; k++) {
        const y = dy - 3 + k;
        span(13 - k * 2, y, 9, k === 0 ? "W" : "u");
      }
    }
    return canvas;
  };
})();
return petal_16bit;
},
function(){
const poppy_16bit = (() => {
  // ポピー　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", W: "#fffefa", M: "#901630",
    E: "#db1025", R: "#ff3826", P: "#ff865a", G: "#ffbf24",
    Y: "#fff18b", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", s: "#ff975a", t: "#ffdaaf"
  };

  const stalk = { x: -6, y: -8, rows: [
    "....KKK...",
    "...KVVVK..",
    "...KVVVK..",
    "...KVVVK..",
    "...KVVVVK.",
    "...KVVVVK.",
    "....KVVVK.",
    "....KVVVK.",
    "....KVUVVK",
    "....KVUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    ".....KUVVK",
    "....KUVVVK",
    "...KKUVVVK",
    "..KNNUVVVK",
    "...KVUVVK.",
    "...KUVVNNK",
    "...KLVVKK.",
    "...KLVVK..",
    "..KVLVVK..",
    "..KUVVVK..",
    ".KKUVVK...",
    "KVVUVVK...",
    ".KVUVVK...",
    ".KUVVVK...",
    ".KUVVK....",
    ".KVVVK....",
    "..KKK....."
  ] };

  const back = { x: -19, y: -25, rows: [
    "......................KKKKK..........",
    "..........KKKKKK...KKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKMMMKKKKK......",
    ".......KKKKMMMMKKKKKMMMMERRMKKKKK....",
    "......KKKKMEEEEMMMMMEEERRPPPRMKKKK...",
    ".....KKKMMRRRRREEEEEERPPPPPPRRRMKKK..",
    "....KKKMERsRRRRRRRRRPPPPPPRRRRRRMKKK.",
    "...KKKMERsRRRRRRRRRRPPPRRRRRRRRREMKK.",
    "..KKKMEssRRRRRRRRRRRRRRRRRRRRRRRRMKKK",
    "..KKMMsRRRRRRRRRRRRRRRRRRRERRRRRRMMKK",
    ".KKKMERRRERRRRRRREERRRRRREEEEEERREMKK",
    ".KKMMRREEEEERRRRREERRRRRREEEEEEEEEMKK",
    ".KKMEEEEEEEEERRREEERRRRREEEEEEEEEEMKK",
    ".KKMEEEEEEEEEEEREEERRRREEEEEEEEEEEMKK",
    "KKKEEEEEEEEEEEEEEEERREEEEEEEEEEEEMKKK",
    "KKMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK.",
    "KKMMMMMMMMEEEEEEEEEEEEEEEEEEEEEEMMKK.",
    "KKKKMMMMMMMMMMMEEEEEEEEEEEEEEEEMMMKK.",
    ".KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.",
    "...KKKKKMMMMMMMMMMMMMMMMMMMMMMKKKKK..",
    ".....KKKKKMMMMMMMMMMMMMMMMMMKKKKK....",
    ".......KKKKKMMMMMMMMMMMMMMKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKK.........."
  ] };

  const left = { x: -24, y: -18, rows: [
    ".......KKKK...............",
    ".....KKKKKKKKKK...........",
    "...KKKKKMMKKKKKKKK........",
    "..KKKKMRRRRMMMKKKKK.......",
    ".KKKMMRRPRRRRRRMMKKK......",
    ".KKMRRRPWPPRRRRRMMKKKK....",
    ".KKRRRWWPPPPPRRRRMMKKKK...",
    ".KKERPPPPPPRRRRRRREMMKKK..",
    "KKKERRRRPPPRRRRRRREEMMKKK.",
    "KKMEERRRRRRRRRRRRRREEMMKKK",
    "KKMRRRRRRRRRRRRRRRRREEMMKK",
    "KKMERRRRRRRRRRRRREEEEMMMKK",
    "KKMERRRRRRRREEEEEEEEMMMKKK",
    "KKKMERRRRRRRREEEEEEEMMMKK.",
    ".KKMEERRRRRRRRRRRREMMMMKK.",
    ".KKMMERRRRRRRRRRREMMMMMKK.",
    ".KKKMMERRRRRRRRREMMMMMKKK.",
    "..KKKMEEEERRRREEEMMMMMKK..",
    "...KKKMEEEEEEEEEMMMMMKKK..",
    "....KKKMMMMEEEEMMMMKKKK...",
    ".....KKKKMMMMMMMMKKKKK....",
    "......KKKKKKKMMKKKKK......",
    "........KKKKKKKKKK........",
    "............KKKK.........."
  ] };

  const right = { x: -1, y: -17, rows: [
    "...............KKKKKK.....",
    "...........KKKKKKKKKKK....",
    ".........KKKKKKKRRRRKKK...",
    ".......KKKKKRRRRRPPRRKKK..",
    ".....KKKKKRRRPPPtttPRRKKK.",
    "...KKKKKMRRPPPPPPPPPPRRKKK",
    ".KKKKKMRRRRRRRRRRPPPPPRRKK",
    "KKKKMMRRRRRRRRRRRRPPRRRRKK",
    "KKMMMMMMMMMMMMRRRRRRRRRRKK",
    "KKMMMMMMMMMMRRRRRRRRRRRMKK",
    "KKKMMMMMMMRRRRRRRRRRRRRMKK",
    ".KKMMMMMRRRRRRRRRRRRRRRMKK",
    ".KKMMMRRRRRRRRRRRRRRRMMKKK",
    ".KKMMMMRRRRRRRRRRRRRMMKKK.",
    ".KKKMMMMRRRRRRRRRRRRMKKK..",
    "..KKMMMMMRRRRRRRRRRMMKK...",
    "..KKMMMMMMMRRRRRRRRMMKK...",
    "..KKKMMMMMMMRRRRRRRMKKK...",
    "...KKKKMMMMMMRRRMMMMKK....",
    "....KKKKMMMMMMMMMMMMKK....",
    "......KKKMMMMMMMMMKKKK....",
    ".......KKKKMMMKKKKKKK.....",
    "........KKKKKKKKKKK.......",
    "..........KKKKK..........."
  ] };

  const front = { x: -14, y: -14, rows: [
    "..............K...............",
    "..........K.DUUUD.K...........",
    ".......K.KKKLLLUUKKK..........",
    "......KKYYKLYYLLUUKDDK........",
    ".......KDDVULLLUUUVDKKK.......",
    "......KDDDVUUUUUUUVDDKK.......",
    ".....KKKDDVVUUUUUVVGGKKK......",
    "......KKDDDVVUUUVVDDDKK.......",
    "......KKKDDDVVVVVDDDKKK.......",
    "....KKEKKGKKDVVVDKKKKKKKK.....",
    "..KKEEEEKKKKKKKKGKKKKKEEMKK...",
    ".KEEERRRRKKKKKKKKKKKRREEEEMKK.",
    "KEEERRRRRRRRKKKKKRRRRRRRRRREMK",
    "KEERRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRREMK.",
    "KMERRRRRRRRRRRRRRRRRRRRRRREMK.",
    "KMERPPPRRRRRRRRRRRRERPPPREMMK.",
    ".KMEPPPPPPRRRRRREEEERRRRREMK..",
    "..KEEEPPPPRREEEEEEEEEEEEEMMK..",
    "...KMEEEERREEEMMMMMEEEEMMMK...",
    "....KKMMEEEMMMMKKKKMMMMMKK....",
    "......KKKKMMMKK....KKKKK......",
    "..........KKK................."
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
    const t = frame % 62;
    const breeze = Math.sin(t * Math.PI / 31);
    const x = Math.round(2.5 * breeze);
    const open = Math.round(2 * pulse(t, 3, 17, 20, 40));
    bend(stalk, (_, y) => (24 - y) * .09 * breeze);
    paint(back, x, -open);
    paint(left, x - open, open);
    paint(right, x + open, open);
    paint(front, x, Math.round(open * .5));
    return canvas;
  };
})();
return poppy_16bit;
},
function(){
const violetflower_16bit = (() => {
  // スミレ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#7a1536", G: "#ffb735",
    Y: "#ffe673", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", f: "#41165b", g: "#6324a2", h: "#924ae4",
    i: "#e497ff"
  };

  const sprig = { x: -3, y: -3, rows: [
    ".....KKKK.",
    "....KVVVVK",
    "....KVVVVK",
    "...KVVVVK.",
    "...KVVVVK.",
    "..KVVVVK..",
    "..KVVVVK..",
    "..KVVVVK..",
    ".KVVVVK...",
    ".KVVVVK...",
    "KVVVVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVVUVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVUVVK....",
    "KVVVVK....",
    "KVVKK.....",
    ".KK......."
  ] };

  const greens = { x: -22, y: 1, rows: [
    "...............KKKK.....",
    "............KKKKKKKK....",
    "......KKK..KKKKKVVKKK...",
    "....KKKKKKKKKVVVNNVKKK..",
    "..KKKKKVKKKKKVNNNNNVKKK.",
    ".KKKKVVNVVKKKVNNUNNVVKK.",
    ".KKVVNNNNNVVVNUUUUNNVKKK",
    ".KKVNNUUUNNNVNUUUUNNVVKK",
    "KKKVNUUUUUUUNNUUUUUNNVKK",
    "KKVVNUUUUULUUNUUUUUNNVKK",
    "KKVNUUUUUUULUNUUUUUNNVKK",
    "KKVNNUUUUUUULUUUULUNNVKK",
    "KKKVNNUUUUUULUUUULUNNVKK",
    ".KKKVNNUULLUULUUULUNVKKK",
    "..KKKVNNUUULLLLULUNNVKK.",
    "...KKVVNNNUUUULLLUNNVKK.",
    "...KKKVVNNNNNUUULUNNVKK.",
    "....KKKVVVNNNNNNLUNNVKK.",
    ".....KKKVVVVNNNNNLNVKKK.",
    "......KKKKVVVVVNNNLVKK..",
    ".......KKKKKKVVVVNNKKK..",
    ".........KKKKKKKKVVKK...",
    "............KKKKKKKKK...",
    "................KKKK...."
  ] };

  const bloom = { x: -20, y: -26, rows: [
    ".................KKKKKKK....KKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKK........",
    ".............KKKKKgggggKKKKKKhhhggKKKK.......",
    "............KKKhhhhhhhhhggKhhhhhhhggKKK......",
    "...........KKKhhhhhhhhhhhhhiiiiihhhhgKKK.....",
    "..........KKKhiiiiiiihhhhhiiiiiiihhhggKK.....",
    ".........KKKhiiiiiiiiihhhhiiiiiiihhhhgKKK....",
    ".........KKhhiiiiiiiiihhhiiiiiiiiihhhggKK....",
    ".......KKKKhiiiiiiiiiiihhhiiiiiiihhhhggKKK...",
    ".....KKKKKKhhiiiiiiiiihhhhiiifiiihhhhhgfKK...",
    "....KKKKhhhhhhhgiiiiiihfhhhiffiihhhhhggfKK...",
    "...KKKhiiiiihhhhfgiiihhfhhhfffhhhhhhhggfKK...",
    "..KKKiiiiiiiiihhhffghhhfhhfffhhhhhhhhggfKK...",
    ".KKKhiiiiiiiiihhhhfighhfghfifhhhhhhggggfKK...",
    ".KKhiiiiiiiiiiihhhffiihhfiiifhiiihhhhggKKK...",
    ".KKhhiiiiiiiiihhhhhffiWiiiiifiiiiiihhhhgKKK..",
    "KKKhhiiiiiiiiihhhhhhfiGGGiifiiiiiiiihhhggKKK.",
    "KKfhhhhiiiiihfffffiWWYWYYGiffiiiiiiihhhhgfKK.",
    "KKfhhhhhfffffiiiWWWWGYYYYGGWfffffiiihhhhggKK.",
    "KKfghhhhhhfffffiiiWWMGGGGGMWWiifffffhhhhggKKK",
    "KKKfghhhhhhhgfffffiiWMGGGMWiiiiiihhhhhhhggfKK",
    ".KKfgghhhhhggghhhfiWWWMMMWfffggggghhhhhhggfKK",
    ".KKKfggghhhgghhhhiiWWiiiWWifhhgggghhhhhgggfKK",
    "..KKfffggggghhhhiiifiiiiiiifhhhggghhhhhggfKKK",
    "..KKKKfffggghhhiiffffiiffiiifhhgggghhggggfKK.",
    "...KKKKfffghhhhffffffiiffffifhhhggggggggffKK.",
    ".....KKKKKghhhffffhhhiiffhffffhhgggggggffKKK.",
    "......KKKKfhhhhhhiiihfiffiiiffhhggfgffffKKK..",
    "........KKKghhhiiiiiiiifiiiiiihgggffffKKKK...",
    ".........KKghhiiiiiiiiffhiiihhhgggffKKKKK....",
    ".........KKfghhiiiiiiihfhhhhhhgggfKKKKK......",
    ".........KKKfghhhiiihhhhhhhhhgggfKKKK........",
    "..........KKKffghhhhhhhhhhhgggffKKK..........",
    "...........KKKKfggghhhhhgggggfKKKK...........",
    "............KKKKffffgggggffffKKKK............",
    "..............KKKKKKfffffKKKKKK..............",
    "...............KKKKKKKKKKKKKKK...............",
    "...................KKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const tiltHead = Math.sin(phase) * .18;
    paint(sprig);
    tilt(greens, -3, 20, .12 * Math.sin(phase - 1.1));
    tilt(bloom, 2, 3, tiltHead, Math.round(5 * tiltHead));
    return canvas;
  };
})();
return violetflower_16bit;
},
function(){
const mint_16bit = (() => {
  // ミント　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", Y: "#dcffaf", F: "#fff2cf", V: "#00382f",
    N: "#008054", U: "#27bb58", L: "#98e646"
  };

  const stem = { x: -5, y: -12, rows: [
    "....KKK...",
    "...KVVVK..",
    "...KVVVK..",
    "...KVVVK..",
    "...KVVVK..",
    "...KVVVK..",
    "...KVUVVK.",
    "...KVUVVK.",
    "...KVUVVK.",
    "...KVUVVK.",
    "...KVUVVK.",
    "...KVUVVK.",
    "....KUVVK.",
    "....KUVVK.",
    "....KVUVK.",
    "....KVUVK.",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KVUVVK",
    "....KUVVK.",
    "...KVUVVK.",
    "...KVUVVK.",
    "...KUVVVK.",
    "..KVUVVVK.",
    "..KVUVVK..",
    "..KVUVVK..",
    "..KUVVVK..",
    ".KVUVVVK..",
    ".KVUVVVK..",
    ".KUVVVK...",
    "KVUVVVK...",
    "KVVVVVK...",
    ".KKKKK...."
  ] };

  const youngL = { x: -12, y: -20, rows: [
    "...KK..........",
    "..KVYK.........",
    "..KVYLKK.......",
    ".KVNLYLLK......",
    "KVVVNLLVKK.....",
    "KVVVNLYYVVK....",
    ".KVNYLYYVVK....",
    "KVNNNLLYLLVK...",
    "KVVNYLLLLLLK...",
    "KVVNNNYLYLLLK..",
    "KVVVNNLLLLLLVK.",
    "KVVNNNNLLLYLLVK",
    "KVVNYYYYYYLLLLK",
    "KVVVNNNNLLFLLNK",
    "KVVVVNNNNLLLLK.",
    ".KVVVVNNLLLLNNK",
    "..KKVVNNNLLLNK.",
    "...KVVVVVVVKK..",
    "....KKKKVKK....",
    "........K......"
  ] };

  const youngR = { x: -3, y: -25, rows: [
    ".............KK....",
    "............KLNK...",
    "...........KLYNK...",
    ".........KKLYNNKK..",
    "........KVLYLNNVVK.",
    ".......KVVLYLNNVVK.",
    ".......KVYLLLLNNVK.",
    "......KVLYYYLNNVVK.",
    ".....KLLLLYLLNNVVK.",
    ".....KLLLYYLNNNNVK.",
    ".....KYYLLLLLYNNVK.",
    "...KKLLYYYYYYNNNVK.",
    "..KVLLLLYYLLNNNVVK.",
    "..KLYYLFLLLNNNNNVVK",
    ".KVLLLFLLLLNNNNNVK.",
    "KNLLLLYYYYYYYYNNVK.",
    "KNNLLLYLLNNNNNVVVK.",
    ".KNLLLLLLNNNNNNVVK.",
    ".KNLYYLLLNNNNVVVVK.",
    ".KNNYLLLLLNNVVVKK..",
    "..KNYLLLNNNVVKK....",
    "...KKKNNVNVVVVK....",
    ".....KVVVVVKKK.....",
    "......KKVKK........",
    "........K.........."
  ] };

  const leafL = { x: -24, y: -8, rows: [
    ".KKKKK.KKK................",
    "KNLUUUKUVVKKKK............",
    "KVNLLUUUULVVVVKK..........",
    ".KNNULLUUULUVULVK.K.......",
    "..KNNNULLLLUUULUUKVK.K....",
    ".KVVNNUUULLUUUUUUUNVKVK...",
    ".KVVNNNULUULLLUUUULUNUNK..",
    "..KVVNLLUUUUULFUUULUUUNK..",
    "..KVVNNNNUUULLUFULUUUUNK..",
    "...KVVNNLLLLUUUUFFFUUUUUK.",
    "..KVVVNNNNNNUUUULLLFUUUUNK",
    "...KKVVNNNNNNULLUUUUFLLUNK",
    "....KVVVVVNNNNNNUUUUUUULNK",
    ".....KVVVNNNNLNNNNUUUUUNK.",
    "......KVVNNNLNNNNNUUUUNK..",
    ".....KVVVVNNNNNNNUUUUNVK..",
    "......KVVVVVNNNNNNNNNVVK..",
    ".......KKKKVVVVVNNNNVVK...",
    ".........KVVVVVVVVVVVK....",
    "..........KKVVVVVKKKK.....",
    "............KKKKK........."
  ] };

  const leafR = { x: -1, y: -7, rows: [
    ".................K.KK.KK.",
    "............K.KKKVKUUKUUK",
    "...........KVKVVVVUUUULNK",
    ".......K.KKVUVVULUULLLNVK",
    "....K.KVKUVLUUUULULUUNNK.",
    "...KVKVUUULUUUULLLUUNNNK.",
    "..KNUUUUUUULLUUUULLNNVVK.",
    "..KNUUULUUFLLLUUUUNNVVK..",
    ".KKUUUUFFFUUUULUUNNVVVK..",
    "KNUUUUFLLUUUUUULLLNNVK...",
    "KNULUFUUUUUUUNNNNNVVVVK..",
    "KNLULUUUULLNNNNNNNVVKK...",
    ".KNUUUUNNNNLLNNNVVVK.....",
    "..KNUUUNNNNNNLNNNVVK.....",
    ".KVVUUUUNNNNNNNNNVVK.....",
    "..KVNNNNNNNNNNVNVVVK.....",
    "...KVVNNNNNVVVVVVKK......",
    "...KVVVVVVVVVVVVK........",
    "....KKKKVVKKKKKK.........",
    "........KK..............."
  ] };

  const lowL = { x: -18, y: 7, rows: [
    "......KKKKKKKKKKKK...",
    "....KKVVVVUVUULUUNK..",
    ".KKKUUULUUULUULUUNK..",
    "KUNLUULLLLLLFULUUUUK.",
    ".KVNNUUULLULFFFFUULNK",
    "..KVVNLNUULUUUUUUUUNK",
    "..KVVVNNNLNUULUNUUUVK",
    "...KVVVNNNNNLNNNUNNVK",
    "....KVVVVVNNLNNNNNVK.",
    ".....KVVVVNNNNNNNVVK.",
    "......KKVVVVVVVVVKK..",
    "........KVVVVVVVVK...",
    ".........KKKKKKKK...."
  ] };

  const lowR = { x: 0, y: 6, rows: [
    "..........K.........",
    "...KKKKKKKVKKKKKK...",
    "..KNUULUULUUULUUUKK.",
    ".KKNUUUUUUUULUUULUUK",
    "KNUUUUUFFLULLUUUNNNK",
    "KNLLFFFUULLUULNNNNK.",
    ".KUUUUULUULLNNNVVVK.",
    ".KUUUNUNNUNNLNNVVK..",
    ".KVNUNNNLNNVNNVVVK..",
    ".KVVNNNNLLNVVVVKK...",
    ".KVVVNNVNVVVVVVK....",
    "..KKVVVVVVVVVKK.....",
    "....KVVVVVVKK.......",
    ".....KKKKKK........."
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
    const t = frame % 64;
    const spread = pulse(t, 3, 18, 25, 46);
    const sway = Math.sin(t * Math.PI / 32 - .8);
    paint(stem);
    tilt(youngL, 0, -4, -.28 * spread);
    tilt(youngR, 0, -4, .32 * spread);
    tilt(leafL, 0, 5, -.1 * sway);
    tilt(leafR, 0, 4, .12 * sway);
    tilt(lowL, 1, 12, -.12 * Math.sin(t * Math.PI / 32 - 1.4));
    tilt(lowR, 1, 12, .13 * sway);
    return canvas;
  };
})();
return mint_16bit;
},
function(){
const sugarcane_16bit = (() => {
  // サトウキビ　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", H: "#783b28", J: "#a64e29",
    T: "#e5964e", Y: "#ffe673", I: "#ffda94", F: "#fff2cf",
    V: "#124135", N: "#407326", U: "#92ba28", L: "#b1ed58",
    m: "#7d3238", y: "#be6951"
  };

  const cane = { x: -15, y: -26, rows: [
    "...............KKK.KK...........",
    ".............KKKKKKKKKKK........",
    "............KKKKLKKLLKKKK.......",
    "...........KKLKLLLLFFLLLKKKK....",
    "...........KKLLFFWWWFFFFKKKK....",
    "...........KKLLIFFFFWFFFLLKKK...",
    "...........KKLLLIFFFFFFFFILKKK..",
    "..........KKKLLLIIFFFFTTFFIKKKK.",
    "...........KKVLLIIIIFFYFFIILVKK.",
    "...........KKVNVLLIIIIIYYILVVKKK",
    "..........KKVNNUVLLLIIIIILVVVKK.",
    ".........KKKVNUYYVVLLLVLLVVVVKK.",
    ".........KKmmmYYYLLVVVUVVNVVKKK.",
    "........KKKmmTTTYYmLLUUVNNVKK...",
    ".........KKmTTTTTTTmmmUVNNVKK...",
    ".........KKVmmmTTTymmmmmmmVKK...",
    ".........KKVVVVmmmmyyymmmmKKK...",
    "........KKVNUYYVVVVmmmyyymmKK...",
    "........KKVNUYYLLLVVVVmmmmmKK...",
    "........KKVNUYYLLLLNUVVNVKKKK...",
    ".......KKVVNUYYLLLLNUVNNVKK.....",
    ".......KKVNUYYLLLLLNUVNNVKK.....",
    ".......KKVNUYYLLLLNUVNNVVKK.....",
    ".....KKKKVNUYYLLLLUUVNNVKK......",
    ".....KKKmmYYYLLLLLUUVNNVKK......",
    ".....KKmmTYYYYLLLUUVNNNVKK......",
    ".....KKmmTTTTTmmmUUVNNVKK.......",
    ".....KKmmmTTTTTmmmmmmNVKK.......",
    ".....KKVVVmmmTyyymmmmmmKK.......",
    ".....KKVNUVVVmmmmyyymmmKKK......",
    "....KKVVNUYYLVVVVmmmymmKK.......",
    "....KKVNUYYLLLLLNVVVmmKKK.......",
    "....KKVNUYYLLLLNUVNNVVKKK.......",
    "..KKKKVNUYYLLLLNUVNNVKK.........",
    "..KKJVNUYYYLLLLNUVNNVKK.........",
    "..KKKVNUYYLLLLUUVVNNVKK.........",
    "..KKKJNUYYLLLUUUVNNVKK..........",
    ".KKHmmYYYYLLLUUUVNNVKK..........",
    ".KKmHJTTTYmmLUUUVNNVKK..........",
    ".KKKmTTTTTTmmmmVNNVKKK..........",
    ".KKVVHmmTTTymmmmmmmKK...........",
    ".KKVNHVVmmmmyyymmmmKKK..........",
    ".KKVNLLLVVVmmmmyyymmKK..........",
    ".KKUULLLUUUVVVVmmmmKK...........",
    "KKNULLLLUUUUNUVVNVKKK...........",
    "KKKNUUUUUUUNUUVNNVKK............",
    ".KKKNNUUUUUNUUNNVKK.............",
    ".KKKKKNUUUUNUUUNVKK.............",
    "....KKKNNNNNNNNNNKK.............",
    "....KKKKKKNNKKNKKKK.............",
    ".......KKKKKKKKKKK..............",
    "..........KKK.KK................"
  ] };

  const blade = { x: 2, y: -19, rows: [
    "............KK...........",
    "..........KKVVKK.........",
    "........KKVVLLUVKK.......",
    "......KKUULLUULLUVKK.....",
    ".....KVULLUUUUUULLUVK....",
    "....KVULUUUUUUUUUUUUVK...",
    "...KVVUUUUUUUVVVVVVVVK...",
    "...KVUUUUUUUVVVVVVVVVVK..",
    "..KVUUUUUUVVVKKKKKKVVVVK.",
    ".KVUUUUUUVVKK......KKVVK.",
    "KVVVUUUUUVK..........KKVK",
    ".KVVVUUUVK.............K.",
    "..KVVVUVVK...............",
    "...KKVVVK................",
    ".....KVK.................",
    "......K.................."
  ] };

  const bladeLeft = { x: -24, y: -15, rows: [
    ".KKKKKKKKK..............",
    "KVVUUUVVVVKK............",
    ".KVVULLUUUVVK...........",
    "..KKVVULLLLUVKK.........",
    "....KKVVUUULLUVKK.......",
    "......KKVVUUUUUUVK......",
    "........KKKVUUUUUVK.....",
    "...........KKUUUUVVK....",
    "............KVUUUUVK....",
    ".............KVUUUUVK...",
    ".............KVVUUUVK...",
    "..............KVVUUUVK..",
    "..............KVVVUUVK..",
    "...............KVVVVUVK.",
    "...............KVVVVVVK.",
    "................KVVVVVVK",
    ".................KKKVVVK",
    "....................KKK."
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
    const t = frame % 62;
    const wind = t * Math.PI / 31;
    tilt(blade, 6, -9, .16 * Math.sin(wind));
    tilt(bladeLeft, -4, -1, -.13 * Math.sin(wind - 1));
    paint(cane);
    const light = pulse(t, 12, 18, 19, 25);
    if (light > 0) shine(4, -21, Math.round(3 * light));
    return canvas;
  };
})();
return sugarcane_16bit;
},
function(){
const horsetail_16bit = (() => {
  // つくし　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588", F: "#fff1c0"
  };

  const stalk = { x: -10, y: -15, rows: [
    "......KKKKKKKK.......",
    ".....KKKKKKKKKK......",
    ".....KKTIIITTKKK.....",
    ".KKKKKKTIIITTHKKKKKK.",
    "KKKKKKHTjIITTHjKKKKKK",
    "KKjKKKHjJjITTjjKKKjKK",
    "KKKJjKHjJJIjjjJKjjKKK",
    ".KKjJjjjTJjjjJJjJjKK.",
    ".KKKJTJJTJJjjJJJjKKK.",
    "..KKjJTJJTJjJJJJjKK..",
    "..KKKJTJJTJJJJJjKKK..",
    "...KKjJJJJJJJJjjKK...",
    "...KKKHHHHHHHHjKKK...",
    "....KKHTIIITTHHKK....",
    "....KKHTIIITTHHKK....",
    "....KKHTIIITTHHKK....",
    ".KKKKKHTIIITTHHKKKKK.",
    "KKKKKKHTjIITTHjKKKKKK",
    "KKjKKKHjJjITTjjKKKjKK",
    "KKKJjKHjJJIjjjJKjjKKK",
    ".KKjJjjjTJjjjJJjJjKK.",
    ".KKKJTJJTJJjjJJJjKKK.",
    "..KKjJTJJTJjJJJJjKK..",
    "..KKKJTJJTJJJJJjKKK..",
    "...KKjJJJJJJJJjjKK...",
    "...KKKHHHHHHHHjKKK...",
    "....KKHTIIITTHHKK....",
    "....KKHTIIITTHHKK....",
    ".KKKKKHTFIITTHHKKKKK.",
    "KKKKKKHTjIITTHjKKKKKK",
    "KKjKKKHjJjITTjjKKKjKK",
    "KKKJjKHjJJIjjjJKjjKKK",
    ".KKjJjjjTJjjjJJjJjKK.",
    ".KKKJTJJTJJjjJJJjKKK.",
    "..KKjJTJJTJjJJJJjKK..",
    "..KKKJTJJTJJJJJjKKK..",
    "...KKjJJJJJJJJjjKK...",
    "...KKKHHHHHHHHjKKK...",
    "....KKKKHHHHHKKKK....",
    ".....KKKKKKKKKKK.....",
    ".......KKKKKKK......."
  ] };

  const spore = { x: -11, y: -28, rows: [
    ".........KKKKK.........",
    "......KKKKKKKKKKK......",
    ".....KKKKKHHHKKKKK.....",
    "....KKKHHJJJHHHHKKK....",
    "...KKKHIIIJJJOOOHKKK...",
    "..KKKJTFIITJTOOOTHKKK..",
    "..KKJOTTJJTOTTJJTHHKK..",
    ".KKKOOHTTTHOHTTTHHHKKK.",
    ".KKJOOOHHHOOOHHHJJHHKK.",
    ".KKOIIIOOIIIIIJJOOOHKK.",
    "KKKTFIITTIIIIITTOOOTKKK",
    "KKJTTJJTTTTJJTTTTJJTHKK",
    "KKJHTTTHHTTTTTHHTTTHHKK",
    "KKJOHHHOOHHHHHJJHHHHHKK",
    "KKJJIIIOOIIIIIJJOOOHHKK",
    "KKJTFIITTIIIIITTOOOTHKK",
    "KKKTTJJTTTTJJTTTTJJTKKK",
    ".KKHTTTHHTTTTTHHTTTHKK.",
    ".KKJHHHIIIHHHOOOHHHHKK.",
    ".KKKJJTFIITJTOOOTHHKKK.",
    "..KKJJTTJJTJTTJJTHHKK..",
    "..KKKJHTTTHJHTTTHHKKK..",
    "...KKKHHHHJJJHHHHKKK...",
    "....KKKHHJJJHHHHKKK....",
    ".....KKKKKHHHKKKKK.....",
    "......KKKKKKKKKKK......",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const angle = .17 * Math.sin(t * Math.PI / 31);
    const nod = Math.round(1.4 * Math.sin(t * Math.PI / 15.5));
    bend(stalk, (_, y) => angle * Math.max(0, 16 - y) ** 2 / 45);
    tilt(spore, 0, -8, angle, Math.round(angle * 13), nod);
    return canvas;
  };
})();
return horsetail_16bit;
}
]);
