window.pixelBatch("1971-16bit",[
function(){
const zucchini_16bit = (() => {
  // ズッキーニ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", Y: "#d2ef6e", I: "#bcf685",
    V: "#113733", N: "#12603c", U: "#299146", L: "#80c848"
  };

  const skin = { x: -24, y: -20, rows: [
    "................................KKKKK.........",
    "...............................KKKKKKKKKK.....",
    "..............................KKKVVVKKKKKK....",
    ".............................KKKVNNNVVVVKKK...",
    "............................KKKVNNNNNNNNVKK...",
    "...........................KKKVNNUUNNNNNVKKK..",
    ".........................KKKKNNUUUUUUUNNNVKK..",
    "........................KKKKNNUUUUUUUUNNNVKKK.",
    "......................KKKKVNUULUUUUUUNNNNVVKK.",
    "....................KKKKKNNULLUUUUUUUNNNNNVKKK",
    "...................KKKKNNUULUNUUUUUUNNNNNNVVKK",
    ".................KKKKVNUULLUNUUUUUUUNNUNNVVVKK",
    "................KKKKNNULLUUNUUUUUUUNNUNNNVVKKK",
    "..............KKKKNNUULUUNNUUUUUUUUNUNNNVVVKK.",
    ".............KKKKNNUUUUUNUUUUUUUUUNUNNNVVVKKK.",
    "............KKKVNUULLUUNUUUUUUUUUNUNNNVVVVKK..",
    "..........KKKKNNULLLLUNUUUUUUUUUNUNNNNVVVKKK..",
    ".........KKKKNNULLLLUNUUUUUUUUUNUNNNNVVVKKK...",
    "........KKKVNULLLLUNNUUUUUUUUUNUNNVNVVVKKK....",
    "......KKKKVNULLLLUNUUUUUUUUUUNUNNVNVVVVKK.....",
    ".....KKKKNULLLLUUNUUUUUUUUUUNUNNVNNVVVKKK.....",
    "....KKKVNULLLLNNNUUUUUUUUUUNUNNVNNVVVKKK......",
    "...KKKVNLLLLUUNNUUUUUUUUUUNUNNVNNVVVKKK.......",
    "...KKVNLLLLUUNNUUUUUUUUUUNUNNVNUUUVKKK........",
    "..KKKVNLLUUUNUUUUUUULLUUNUNNVNNNVVVKK.........",
    "..KKVNUUUUUNUUUUUUUULLUNUNNVNNNVVVKKK.........",
    ".KKKVUUUUUNUUUUUUUUUUNNUNNVNNNVVVKKK..........",
    ".KKVNYYUUUUUUUUUUUUUNNUNVVNNNVVVKKK...........",
    "KKKVUYYUUUUUUUUUUUUNNUNVNNNNVVVKKK............",
    "KKVNUUUUUUUUUUUUUUNNUNVNNNNVVVKKK.............",
    "KKVNUUUUUUUUUUUUUNNUNVNNNNVVVKKK..............",
    "KKVVUUUUUUUUUUUNNNUNVNNNNVVVKKK...............",
    "KKVVUUUUUUUUUUNNNUNVNNNVVVVKKK................",
    "KKKVUUUUUUUUNNNNUNVNNNVVVVKKK.................",
    ".KKVUUUUUUNNNNNUNVNNNVVVVKKK..................",
    ".KKVVNNNNNNNNNUNVNNNVVVVKKK...................",
    ".KKVVNNNUUUNNNNNNNNVVVVKKK....................",
    ".KKVVNNNUUUNNNNNNVVVVVKKK.....................",
    ".KKKVVVNNNNNNNNVVVVVKKKK......................",
    "..KKKVVVVVNNNVVVVVVKKKK.......................",
    "...KKKVVVVVVVVVVVKKKK.........................",
    "....KKKKVVVVVVVKKKKK..........................",
    ".....KKKKKKKKKKKKK............................",
    ".......KKKKKKKKK.............................."
  ] };

  const stalk = { x: 7, y: -24, rows: [
    "...........K......",
    "..........KVK.....",
    ".........KVYUKK...",
    ".........KVUYLVK..",
    "........KVVLLYYVK.",
    ".......KVVLLLUUYVK",
    ".....KKKVLLLUUNVK.",
    ".KKKKVVVLLLUUNVK..",
    "KVVUUUULLLUUNUVK..",
    ".KVLLULLLUUNUVK...",
    "..KLLLLLUUNUVK....",
    ".KLLLLVUUNUVK.....",
    ".KLLLVVVUUUVK.....",
    "KLLKKVVVVUUVK.....",
    "KLKKVVVVVVUVK.....",
    ".K.KVVVVVVVVK.....",
    "....KKKKVVVVK.....",
    "........KKKK......"
  ] };

  const sheen = { x: -16, y: -6, rows: [
    ".................LL.",
    "................LLL.",
    "..............LLLL..",
    ".............LLLL...",
    "............LLL.....",
    "...........LLL......",
    "..........LLL.......",
    "........LLLL........",
    ".......IILL........L",
    "......III.........L.",
    "....IIII.........L..",
    "...IWWW.........L...",
    "..IIIL........LL....",
    ".LIIL........L......",
    "LLL.........L.......",
    "LL.........L........",
    "..........L........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 29, 1, 1);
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
    const t = frame % 50;
    const turn = pulse(t, 3, 17, 23, 43);
    tilt(skin, 2, 0, -.08 * turn);
    paint(sheen, Math.round(turn * 2), Math.round(turn * 2));
    tilt(stalk, 13, -14, .22 * turn, -Math.round(turn), -Math.round(turn));
    return canvas;
  };
})();
return zucchini_16bit;
},
function(){
const radish_16bit = (() => {
  // ラディッシュ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", S: "#8496b8", C: "#dfeefa", W: "#fffef6",
    M: "#8c0e3d", E: "#c9143e", R: "#f52951", P: "#ff7487",
    Y: "#ffe673", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58"
  };

  const root = { x: -18, y: -12, rows: [
    "..............KKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKRRRRREEKKKKKK.........",
    "......KKKKRRRRMMMMMMMMMMEKKKKK.......",
    ".....KKKRRPPPPMMMMMMMMMMRREKKKK......",
    "....KKKPPPPPPPPPPPRRRRRRRRREEKKK.....",
    "...KKKPPPPPPPPPPPPPRRRRRRRRREEKKK....",
    "..KKKPPPWWWWWRRRPPPPRRRPPRRRREEKKK...",
    "..KKPPPWWWWWWRRRRRPPPRRRPPPPRREEKKK..",
    ".KKKPPPWWWRRRRRRRRRPPRRRPPPPRREEEKK..",
    ".KKRPPPWWWRRRRRRRRRRPRRRRRRRRRREEKKK.",
    ".KKRRPRRRRRRRRRRRRRRRRRRRRRRRRREEMKK.",
    ".KKRRPPRRRRRRRRRRRRRRRRRRRRRRRRREEKK.",
    "KKKRRPPRRRRRRRRRRRRRRRRRRRRRRRRREEKKK",
    "KKMRRPPRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMRRPPRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMRRRRRRPPRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMERRRRRPPRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKMERRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKKMERRRRRRRRRRRRRRRRRRRRRRRRREEEMKKK",
    ".KKMERRRRRRRRRRRRRRRRRRRRRREEEEEEMKK.",
    ".KKMEERRRRRRRRRRRRRRRRRREEEEEPPEEMKK.",
    ".KKKMEERRRRRRRRRRRRRRRRREEEPPPPEMKKK.",
    "..KKMMPPRRRRRRRRRRRRRRRRRPPPCPEMMKK..",
    "..KKKMMPPPPPRRRRRRRPPPPPPPCCCPMMKKK..",
    "...KKKMMCCCCPPPPPPPPPCCCCCCCPMMKKK...",
    "....KKKMMCCCCCWWWWWWWCCCCCCCPMKKK....",
    ".....KKKMMMCCCWWWWWWWCCCCCCPMKKK.....",
    "......KKKKMMMCWWWWWWWCCCCCPKKKK......",
    ".......KKKKKMMMCCCCCCCCCCKKKKK.......",
    ".........KKKKKKKMMMCCCCCKKKK.........",
    "...........KKKKKKKKKKSCCKK...........",
    "...............KKKKKKSWCKK...........",
    "................KKKKSWCCKK...........",
    "...............KKKSWWSSSKK...........",
    "...............KKSWSSKKKKK...........",
    "...............KKSSKKKKKK............",
    "...............KKKKKKK...............",
    "................KKKK................."
  ] };

  const leaves = { x: -21, y: -26, rows: [
    ".....................KKKK.................",
    ".................KKKKVVVVK................",
    "................KVVVUUUUUVKK..............",
    "................KVVLLLUUUUUVK.............",
    "....KKKKKKK.....KVVLLLUUUUUUVK............",
    "...KNNNNNNNK.K..KVUUULLUUUUVK.............",
    "..KNUUUUUUNNKNKKVUUUULLUUUVVKK......K.....",
    "..KNUYYYYUUNNNNKVUUUULLUVVVKKNKK..KKNK....",
    ".KNNUYYYYUUUUUUNVVUUULLUUUKKKNNNKKNNUNKK..",
    "KNNUULLLLUUUUUUNNVUUULLUUVVVKNNNNNNUUUUNK.",
    ".KNUUULLLLLUUUUNNVUUULLUUVVKNNUNNUUUUUUUNK",
    "..KNNUUULLLLUUUNNKUUULLUVVVKNUUUUUULLUUNNK",
    "..KNNNNUUUNNLLUNNKVUULLUVVKNNUUUULLLLUUNK.",
    "...KNNNNNUNNLLLNNKKUULLVVVNNUUULLLLLUUNNK.",
    "....KKKKKNNNNLLLLNKUULLVVNNUULLLLLUUUNNK..",
    ".......KNNNNNKLLLLLUULLVVNNLLLLLKNNNNNNK..",
    ".......KNNKKK.KKLLLLULLVNLLLLLNNKKNNNKK...",
    "........KK......KKLLULLLLLLLKKNK..KKK.....",
    "..................KNNVNLLLNK..K...........",
    "...................KKKKKNNK...............",
    "........................KK................"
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
    const lean = Math.sin(t * Math.PI / 23);
    paint(root);
    bend(leaves, (_, y) => Math.max(0, -y - 7) * lean * .18, -Math.round(pulse(t, 9, 14, 15, 22)));
    return canvas;
  };
})();
return radish_16bit;
},
function(){
const bokchoy_16bit = (() => {
  // チンゲンサイ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", O: "#cb7130", Y: "#ddf77c",
    F: "#f5ffd1", V: "#113933", N: "#126136", U: "#38a43f",
    L: "#94d952", Z: "#c8ed86"
  };

  const middle = { x: -12, y: -26, rows: [
    "..........KKKKK..........",
    ".......KKKNNNNNKKK.......",
    "......KNNNNNNNNNNNK......",
    "....KKNLLLUUUUNNNNNK.....",
    "...KLLLLLLLLLUUNNNNNK....",
    "...KLLLLLLLLLUUUNNNNNK...",
    "..KLLLLLLLLLLLUUUNNNNNK..",
    ".KNNLLLLLLLLLUUUUUNNNNNK.",
    ".KNULLLLLLLLLUUUUUUNNNNK.",
    ".KNUUUULLLLLUUUUUUUNNNNK.",
    "KNNUUUUUUULLUUUUUULNNNNNK",
    "KNNUULLUUULLUUUUULLNNNNNK",
    "KNNUUULLLULLLVUULLUNNNNNK",
    "KNNUUUULLLLLLVVVLLUNNNNNK",
    "KNNUUUUULLLLLVVLLUUNNNNNK",
    ".KNNUUUVVLLLLLLLLVNNNNNK.",
    ".KNNNUUVVVLLLLLLLVNNNNNK.",
    ".KNNNNUVVVVLLLLLVVNNNNNK.",
    "..KNNNVVVVVLLLLLVVVNNNK..",
    "...KNNVVVVVLLLLVVVVNNK...",
    "....KNVVVVVLLLLVVVVNK....",
    ".....KNVVVLLLLLVVVNK.....",
    "......KVVVLLLLLVVVK......",
    "......KVVVLLLLLVVVK......",
    ".......KVVLLLLLLVK.......",
    "........KVLLLLLLK........",
    ".........KLLLLLLK........",
    "........KLLLLLLLK........",
    "........KLLLLLLLK........",
    "........KLLLLLLLK........",
    "........KLLLLLLLK........",
    "........KLLLLLLLK........",
    "........KLLLLLLLLK.......",
    ".......KLLLLLLLLLK.......",
    ".......KLLLLLLLLLK.......",
    ".......KLLLLLLLLLK.......",
    "........KKKKKKKKK........"
  ] };

  const leafLeft = { x: -21, y: -17, rows: [
    ".....KKKKKK..........",
    "....KVUUUNNKKK.......",
    "...KUUUUUUUNNNK......",
    "..KUULLLUUUUNNNK.....",
    ".KUULLLLLUUUUNNNK....",
    "KVULLLLLLLUUUNNNNK...",
    "KUUULLLULUULUUNNNK...",
    "KUUUULLUUUULUUNNNK...",
    "KUUUUUUUUUULUUNNNNK..",
    "KNUUUUUULUULUUNNNNK..",
    "KNUUUUUUULLLUUNNNNK..",
    "KVNUUUUUUULLLUNNNK...",
    "KVNNUUUUULLLLLNNNK...",
    "KVNNNULLLUULLLLNNK...",
    ".KVNNNUUUUUULLLNK....",
    "..KVNNNNUUUULLLLK....",
    "...KKNNNNNUUULLLK....",
    ".....KVVNNNVULLLLK...",
    "......KVVVVVUULLLK...",
    ".......KVVVVVULLLLK..",
    "........KVVVVULLLLK..",
    ".........KKVVVULLLLK.",
    "...........KVVULLLLK.",
    "...........KVVVULLVK.",
    "............KVVULVVK.",
    "............KVVVVVVVK",
    ".............KVVVVVVK",
    ".............KVVVVVK.",
    "..............KVVVK..",
    "..............KVKK...",
    "...............K....."
  ] };

  const leafRight = { x: 1, y: -15, rows: [
    "..........KKKKKK.....",
    ".......KKKNNUUUVK....",
    "......KNNNUUUUUUUK...",
    ".....KNNNUUUULLLUUK..",
    "....KNNNUUUULLLLLUUK.",
    "...KNNNNUUULLLLLLLUVK",
    "...KNNNUULUULULLLUUUK",
    "...KNNNUULUUUULLUUUUK",
    "..KNNNNUULUUUUUUUUUUK",
    "..KNNNNUULUULUUUUUUNK",
    "..KNNNNUULLLUUUUUUUNK",
    "...KNNNULLLUUUUUUUNVK",
    "...KNNNLLLLLUUUUUNNVK",
    "...KNNLLLLUULLLUNNNVK",
    "....KNLLLUUUUUUNNNVK.",
    "....KLLLLUUUUNNNNVK..",
    "....KLLLUUUNNNNNKK...",
    "...KLLLLUVNNNVVK.....",
    "...KLLLUUVVVVVK......",
    "..KLLLLUVVVVVK.......",
    "..KLLLLUVVVVK........",
    ".KLLLLUVVVKK.........",
    ".KLLLLUVVK...........",
    ".KVLLUVVVK...........",
    ".KVVLUVVK............",
    "KVVVVVVVK............",
    "KVVVVVVK.............",
    ".KVVVVVK.............",
    "..KVVVK..............",
    "...KKVK..............",
    ".....K..............."
  ] };

  const stems = { x: -15, y: -10, rows: [
    "...............K...............",
    "..............KZK..............",
    "..............KZK..............",
    ".............KUZZK.............",
    "..K..........KUZZK.............",
    ".KLK.........KZUZK.............",
    ".KLLK........KZUZUK............",
    ".KLFLK....KKKLZUZZKKK......K...",
    ".KLFFLK.KKLLLLWWZZLLLKK...KLK..",
    "..KFFLLKLLLLLLWWZZULLLLK.KLLK..",
    "..KFFFLLULLLLZWWZZULLLLLKLLFK..",
    "..KFFFFLLULLLZWWZZZULLLLLLFFK..",
    "..KFFFFFZUZLLZWWZZZZLLLLLLFFK..",
    "..KLFFFFFZUZZZWWZZZZLLLLLFFFK..",
    "..KLFFFFFFUZZWWWZZZZZLLLLFFFK..",
    "..KLFFFFFFFUZWWWZZZZZLLLFFFFK..",
    ".KNFFFFFFFFUZWWWZZZZZLLLFLFFFK.",
    ".KLFFFFFFFFZUWWWZZZZZLLFFLFFFK.",
    "KNFFWWWFFFFZUWWWZZZZZLLFLFFFFNK",
    "KNFFWWWFFFFZLWWWZZZZZLFFLFFFFNK",
    "KNFFWWWFFFFZLWWWWZZZZLFLFFFFFNK",
    "KNFFWWWFFFFZLWWWWZZZZLFLFFFFFNK",
    "KNFFWWWFFFFLWWWWWZZZLZLFFFFFNNK",
    ".KZFWWWFFFFLWWWWWZZZLZFFFFFFNK.",
    ".KNFFFFFFFFLZWWWWWZZLUFFFFFLNK.",
    "..KZFFFFFFFZZWWWWWZZLUFFFFFNK..",
    "..KZZFFYYYZZZZWWWZZZLUFFFFNNK..",
    "...KZZFYYYZZZZWZZZZZUUFFFLNK...",
    "....KZZZZZZZZZZZZZZZUUFLNNK....",
    ".....KZZZZYYYYZZZZZULLLNNK.....",
    "......KNZZYYYYLZZZLLLNNNK......",
    ".......KKNNNNLLLLLNNNNKK.......",
    ".........KKOONNNNNOOKK.........",
    "...........KOOOOOOOK...........",
    "............KKKKKKK............"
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
    const t = frame % 46;
    const fan = pulse(t, 4, 16, 21, 41);
    tilt(middle, 0, 4, .1 * Math.sin(t * Math.PI / 23));
    tilt(leafLeft, -5, 5, -.18 * fan);
    tilt(leafRight, 4, 4, .15 * fan);
    paint(stems);
    return canvas;
  };
})();
return bokchoy_16bit;
},
function(){
const parsley_16bit = (() => {
  // パセリ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", Y: "#dcec62", V: "#0f3d2d", N: "#137339",
    U: "#49b52e", L: "#9dda33"
  };

  const stems = { x: -19, y: -15, rows: [
    "....................K..............",
    "...................KVK.............",
    "..................KUUUK............",
    ".................KVULUVK...........",
    ".................KVULUVK...........",
    ".................KVULUVK...........",
    ".................KUULUVK.......K...",
    "................KVULUUK.......KVK..",
    "................KVULUVK......KUUUK.",
    "................KVULUVK.....KUULUVK",
    "................KVULUVK....KVULUUK.",
    "................KVULUVK....KUULUVK.",
    "................KUULUVK...KUULUUK..",
    "...K...........KVULUUK...KVULUUK...",
    "..KVK..........KVULUVK...KUULUVK...",
    ".KUUUK.........KVULUVK..KUULUUK....",
    "KVULUUKK.......KVULUVK.KUULUUK.....",
    ".KUULUUVK......KVULUVKKVULUUK......",
    "..KUULUUUK.....KUULUVKKUULUVK......",
    "...KUULLUUK...KVULUUKKUULUUK.......",
    "....KUUULUUK..KVULUVKUULUUK........",
    ".....KVUULUUK.KVULUVUULUUK.........",
    "......KKUULUUKKUULUUULUUK..........",
    "........KUULUUVULUULLUUK...........",
    ".........KUULUUUUULUUUK............",
    "..........KUULUUULUUVK.............",
    "...........KUUVULUUKK..............",
    "............KUUUUUK................",
    "............KVUUVVK................",
    "............KUUVUVK................",
    "...........KVULUUK.................",
    "...........KUULUVK.................",
    "..........KVULUUK..................",
    "..........KUULUVK..................",
    ".........KVULUUK...................",
    ".........KUULUVK...................",
    "........KVULUUK....................",
    "........KUULUVK....................",
    ".......KVULUUK.....................",
    ".......KVYYYVK.....................",
    "........KUUUK......................",
    ".........KVK.......................",
    "..........K........................"
  ] };

  const left = { x: -26, y: -9, rows: [
    "..........KKKKK......",
    ".........KNNNNNK.....",
    "...K.KK.KNNNLNNNK....",
    "..KNKNNKVNNLLLNVVK...",
    ".KNNNNNNVNUULNNNKK...",
    "KVNNLLNNNNUUUNNNLNK..",
    "KVNNLLNNVVNUUNNVLLVK.",
    "KVNUUUNNVVVVVNVVLNVVK",
    "KVNUUUNNNVVNVVVVUNVVK",
    "KVVNNNNNNNNNNNNNNNVK.",
    "KVNNNNVNNLLNNNNLNNNK.",
    "KVNLLLNNNLLNNVLLLNVVK",
    "KVUNLUVUUUUNNVULUNNK.",
    "KNNUUUVNUUUNNUUUNNNK.",
    "KVNNUUVVNUUNLVUUNNVK.",
    "KVVNUNVVVVVVVLVVVVVK.",
    "KVVVVLLVVVVVVLNLVVVK.",
    ".KVKUNLUNNNNNNNVLVK..",
    "..KVUUUUNVVVVVVVVVK..",
    "...KVUUUVVVVVVVKKK...",
    "...KVVUVVVKKKKK......",
    "...KVVVVVK...........",
    "....KKKKK............"
  ] };

  const right = { x: 4, y: -13, rows: [
    ".......KKKKK..........",
    "......KNNNNNK.........",
    ".....KVNNLLNNK..K.....",
    "....KKNNNLLNNVKKVKK...",
    "..KKNLVNUUUNNVKNNNNK..",
    ".KVVLLVNNUUUNNNNNNNNK.",
    ".KVVULVNNUUNVVNLLLNNK.",
    ".KVNUUVVVVVVVVNNLNNNK.",
    ".KVVNNNNVVVNVNNNUUUNVK",
    ".KNNNLNNNNNNNNNUUUNNK.",
    ".KVNLLLVNNNLNNNNNNNVK.",
    ".KVNNLNNNNLLNNVVLNNVK.",
    ".KNNNUUVNNUUNUVLLLNVK.",
    ".KVNUUUVNNUUUNNUUNNVK.",
    "KVVVVUNLLNUUNNVUUUNVK.",
    ".KVVVLLLVVVVVVVUUNNVK.",
    "..KLLNNNVVVVVVNNVVVVK.",
    ".KVVVVNNVNNVNLLVVVVK..",
    "..KKVVVVVVVVUUUUVVK...",
    "....KVKVVVVVUUUVVK....",
    ".....K.KKKVVVUVVK.....",
    "..........KVVVVVK.....",
    "...........KKKVK......",
    "..............K......."
  ] };

  const crown = { x: -11, y: -26, rows: [
    "...........KKKK........",
    ".........KKNNNVK.......",
    "....KKK.KVNNNNNVK......",
    "...KNNNKKNNLLNUNVK.....",
    "..KNNNNVKNNLLUUNVK.....",
    ".KNNLLNNVNNNUUUNNVK....",
    ".KNNLLUUNVNNNUNNNNVK...",
    "KNNNUUUNVVNNNNNLLNNVK..",
    "KVNNNUUNVVNNNVLLUUNVK..",
    ".KVNNNVVVNNNNNVUUUNVVK.",
    ".KLVVVVVNNLLNUNVUUNVVK.",
    "KNLLVVNVNNLLUUNVVUVVVK.",
    "KVNUUNNNNNNUUUNVVNVVK..",
    "KVVNNNNNVNNNUUVVVLNUVK.",
    ".KVVNNLLNVNLNVVVVLUUVVK",
    "..KVNNLLUUVLVVVNNUUUVVK",
    "...KVNNUUUNLVVNVVNUUVVK",
    "...KVNNUUVLLNNVVVVVVVK.",
    "....KVNNVLNNVVVKVVVKK..",
    ".....KVVVLVVVVK.KKK....",
    ".....KVVVLVVVK.........",
    "......KKKVKKK..........",
    ".........K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 35, 1, 1);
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
    const t = frame % 50;
    const unfold = pulse(t, 3, 16, 20, 39);
    paint(stems);
    paint(crown, 0, -Math.round(2 * pulse(t, 10, 20, 23, 41)));
    tilt(left, -2, 3, -.15 * unfold);
    tilt(right, 1, 3, .16 * pulse(t, 7, 20, 24, 45));
    return canvas;
  };
})();
return parsley_16bit;
},
function(){
const adzukibean_16bit = (() => {
  // 小豆　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301129", W: "#fffefa", P: "#ffcb97", j: "#4c192f",
    H: "#782536", J: "#9e3444", O: "#c45456", T: "#e8826f",
    I: "#edb581", F: "#ffe2b4"
  };

  const seed = { x: -24, y: -19, rows: [
    "....................KKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKHHHHHHHKKKKKKKKK............",
    "..........KKKKKKHHHHJJJJJJJHHHHHHKKKKKK..........",
    "........KKKKKHHOOOOOOOJJJJJJJJJJHHHHKKKK.........",
    "......KKKKKOOOOOOOOOOOOOOOJJJJJJJJHHHHKKKK.......",
    ".....KKKKOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHKKKK......",
    "....KKKOOOOTTTOOOJJJJJJJOOOOOOJJJJJJJJHHHKKK.....",
    "....KKOOOTTTPPPTJJJJJJJJJJJJOOOJJJJJJJJHHHKKK....",
    "...KKKOOTTTTPPPTTJJJJJJJJJJJJJOOOOOOJJJJHHHKK....",
    "...KKOOOOTTTTTTTJJJJJJJJJJJJJJJOOOOOJJJJJHHKKK...",
    "..KKKOOOJJJTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKK..",
    "..KKHOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK..",
    ".KKKHJOJTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKK.",
    ".KKjJJOJTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK.",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "KKjHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjKK",
    "KKjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjjKK",
    "KKjjHHJJJJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjjKK",
    "KKKjHHJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjKKK",
    ".KKjjHHJJJHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjjKK.",
    ".KKjjjHHJJJHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjjjKK.",
    ".KKKjjHHHJJHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHjjKKK.",
    "..KKjjjHHHHJHHHHHHJJJJJJJJJJJJJJJHHJHHHHHHjjjKK..",
    "..KKKjjjHHHHHJHHHHHHHHJJJJJJJHHHHJHHHHHHHjjjKKK..",
    "...KKKjjjjHHHHHJHHHHHHHHHHHHHHHJHHHHHHHjjjjKKK...",
    "....KKjjjjjHHHHHHHHHHHHHHHHHHHHJJJJHHHjjjjjKK....",
    "....KKKjjjjjjHHHHHHHHHHHHHHHHHHJJJJHjjjjjjKKK....",
    ".....KKKKjjjjjjjHHHHHHHHHHHHHHHHHjjjjjjjKKKK.....",
    "......KKKKjjjjjjjjjjjHHHHHHHjjjjjjjjjjjKKKK......",
    "........KKKKjjjjjjjjjjjjjjjjjjjjjjjjjKKKK........",
    ".........KKKKKjjjjjjjjjjjjjjjjjjjjjKKKKK.........",
    "...........KKKKKjjjjjjjjjjjjjjjjjKKKKK...........",
    ".............KKKKKKKKjjjjjjjKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKK...................."
  ] };

  const hilum = { x: -15, y: -5, rows: [
    "............HHHHH.HHHH.H.....",
    "..........HHjjjjjHjjjjHjHH...",
    ".......HHHjjjjjjjjjjjjjIjjjH.",
    ".....HHjjjjjjHHHHHFFFFFFIjjH.",
    "....HHjjjjjHHFFFFFFFFFFTIIjjH",
    "..HHjjjjFFFFFFFFFFFTTTTTIHjH.",
    "..jjjjFFWWWWWFFFFFFTTTTTHjjH.",
    ".HjjjFFWWWWWWHHHHHIIIIIIHjHH.",
    ".HjjIFFWHHHHHFIIIIHHHHHHHH...",
    "HHjjHHIFIFFFFHHHHHHHHHHj.....",
    "..HjjHHIHHHHHHHHHHHHHHHH.....",
    "..HHHjHHHHHHHHHHHHH..........",
    ".....HHjHHHHHHHHHHH..........",
    ".......H....HH..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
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
    const roll = pulse(t, 3, 15, 18, 35) - .13 * pulse(t, 35, 38, 39, 42);
    const x = Math.round(2 * roll);
    tilt(seed, 0, 0, -.09 - .13 * roll, x);
    tilt(hilum, 0, 0, -.12 * roll, x, -Math.round(7 * roll));
    return canvas;
  };
})();
return adzukibean_16bit;
},
function(){
const breadroll_16bit = (() => {
  // バターロール　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", T: "#f59330", G: "#ffbb37", Y: "#ffe579",
    I: "#ffcf78", F: "#fff2c8"
  };

  const roll = { x: -25, y: -13, rows: [
    "................................KKKKKKK............",
    ".........KKKKKKK....KKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJKKKKKK.......",
    ".....KKKKKOOOOOKKKKKKHHHHHHHHJJJJJJJJJJJJJKKKK.....",
    "....KKKKOOOOOOOOOHHHJJJJJJJJJJJJJJJOOOOOJJJKKKK....",
    "...KKKOOOGGGTOOOOOOJJJJJJJJJJJJJOOOOTTTTTOOJJKKK...",
    "..KKKOGGGGGGGIITOOOOJJJJJJJJJJJOOOTTTTTGGTTOJJKKK..",
    "..KKOGGGGGIIIIGGTOOOOOOOJJJJJJOOTTTTTTTGGGTTTJJKK..",
    ".KKKOGGGGIIIIIGGTTOOOOOOJJJJJOOTTTTTTTTTGGGGTTJKKK.",
    ".KKOGGGIIIIIIGGGGTTOOOOJJJJJOOOTTTTTTTTTTGYYYTOJKK.",
    "KKKOGGFFFFIIGGGGGTTOOOOJJJJJOOTTTTTTTTTTTTGGYTTJKKK",
    "KKOOGIFFFFIGGGGGGTTOOOJJJJJJOOTTTTTTTTTTTTGGIITJJKK",
    "KKOTTIIIIIIGGGGGTTTTOOJJJJJOOOTTTTTTTTTTTTGGIITOJKK",
    "KKOTTIIIIIGGGGGGTTTTOOJJJJJOOOOTTTTTTTTTTGGGITOOJKK",
    "KKOTIIIIIIGGGGGTTTTTOOJJJJJOOOOTTTTTTTTTTGGIITOOJKK",
    "KKOOIIIIIIGGTTTTTTTOOOJJJJJJOOOOTTTTTTTTTGGITOOJJKK",
    "KKOOTIIIIITTTTTTTTTOOOJJJJJJOOOOOOTTTTTTIGGOOOOJHKK",
    "KKOOTTIIIITTTTTTTTTOOOJJJJJJOOOOOOOOTTTTIIOOOOOJHKK",
    "KKOTOTIIIIITTTTTTTOOOJJJJJJJJOOOOOOOOOOIIIOOOOJHKKK",
    "KKKTOOTIIIIIITTTTOOOOJJJJJJJJJOOOOOOOOOIIOOOOJJHKK.",
    ".KKTTOOTIIIIIITTOOOOJJJJJJJJJJJOOOOOOOOOOOOOJJHHKK.",
    ".KKKTTOOOOTTTOOOOOOJJJJJJJJJJJJJOOOOOOOOOOOJJHHKKK.",
    "..KKKIIIOOOOOOOOOJJJJJJJJJJJJJJJJJJOOOOOJJJJHHKKK..",
    "...KKKIIIIOOOOOIIIIIIIJJJJJJJJJJJJJJJJJJJJJHHKKK...",
    "....KKIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJOJJHHHKKK....",
    "....KKKKIIIIIIIIIIIIIIIIIIIIIIIIITTTOJJJHHHKKK.....",
    ".....KKKKKHIIIIIIIIIIIIIIIIIIITTTOJJJHHHHKKKK......",
    ".......KKKKKKHHJIIIIIIIIITTOJJJJJJHHHHKKKKKK.......",
    ".........KKKKKKKHHHHJJJJJJJJJHHHHHHKKKKKKK.........",
    "............KKKKKKKKKHHHHHHHHHKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKKKK...................."
  ] };

  const fold = { x: -17, y: -17, rows: [
    ".............KKKKKKKKKK............",
    "...........KKHHHHHHHHHHKK..........",
    ".........KKHHHHHHHHHHHHHHKK........",
    ".......KKHHHHOTTTTTOOOOHHHHKK......",
    "......KHHHTTGGGGGTTTTTTOOHHHHK.....",
    ".....KHHGGGGGGGGGYYYYTTTOOOHHHK....",
    "....KHGGGGGGYYGGGYYYYGGTTTOOOHHK...",
    "...KJGGGGGYYWWGGGGGIIIIGTTTOOOJK...",
    "..KJGGGGYYWFFFGGTTTTTGGGGTTTOOHJK..",
    "..KJGGGYWWWFFFTTTTTTTTTTGTOOOOOHJK.",
    ".KJGGGGYWWWTTTTTTTTTTTTTTGGGOOOHJK.",
    ".KJGGGGGGTTTTTTTTTTTTTTTTGGGOOOOHJK",
    ".KJGGFFGTTTTTTTTTTTTTTTTTTTOOOOOHJK",
    ".KJTGFFTTGGGGTTTTTTTTTTTTTTTOOOOHJK",
    ".KJOGGGTTGGGGTTTTTTTTTTTTTTTOOOOHJK",
    ".KJOOGGTTTTTTTTTTTTTTTTTTTTTTOOOHJK",
    ".KJTOOGGTTTTTTTTTTTTTTTTTTTTTOOOHJK",
    "KJHOIOOTGTTTTTTTTTTTTTTTTTTTTOOOJK.",
    "KJHOIIOOTTTTTTTTTTTTTTTTTTTTTIOHJK.",
    "KJHOIIIOTTTTTTTTTTTTTTTTTTTTIIOHJK.",
    "KJHOIIIIOTTTTTTTTTTTTTTTTOOOIOOHJK.",
    "KJHOIIIIIOOTTTTTTTTTTTTTTOOOIOOHJK.",
    ".HJHIIIIIIIOOTTTTTTTTTTTIIIIIOHJH..",
    ".HJHIIIFIIIIIIITTTTTIIIIIIIIIHHJH..",
    "..HJHIIIFFIIIIIIIIIIIIFIIIIIOHJH...",
    "..HJHOIIIFFFFFFFFFFFFFFIIIIIHJH....",
    "...HJHOIIIIFFFFFFFFFFFFIIIIHHJH....",
    "...HJHHHIIIIIIIIFFFFFIIIIHHHJH.....",
    "....HJHHHHOIIIIIIIIIIIHHHHHJH......",
    ".....HJJHHHHHHHIIIIHHHHHHJJH.......",
    "......HHJJHHHHHHHHHHHHHJJHH........",
    "........HHJJJJJJJJJJJJJHH..........",
    "..........HHHHHHHHHHHHH............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const rise = pulse(t, 1, 14, 18, 43);
    stretch(roll, 0, 15, 1 + .032 * rise, 1 + .045 * rise);
    stretch(fold, 0, 11, 1 + .06 * rise, 1 + .105 * rise);
    return canvas;
  };
})();
return breadroll_16bit;
},
function(){
const rusk_16bit = (() => {
  // ラスク　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", T: "#f59330", G: "#ffbb37", Y: "#ffe579",
    I: "#ffc969", F: "#ffe1a2"
  };

  const toast = { x: -25, y: -20, rows: [
    "........................KKKKKKKKKKKKK..............",
    ".......................KKKKKKKKKKKKKKKKKK..........",
    "...................KKKKKKOKOOOOGOGOOKKKKKK.........",
    ".................KKKKKKKOOOOIGIIIIIIGGOOKKKK.......",
    "................KKKKOKOOIIIIIIIIIIIIGGGGOKKKK......",
    "..............KKKKOOIGIIIIIIIIIIIIIIIIGGOOOKKK.....",
    "............KKKKKOOIIIIFIFIIIIIIIIIIIIIIGGOKKKKK...",
    "...........KKKKOOIIIIFFIIIIIITIIIIIIOIIIGGGOHKKKK..",
    "..........KKKOOIIFFFFIOTTIIIIOOTTIIIOTTIIGGTTHHKK..",
    ".........KKKTTGIFFFFFITFFIIIITTTIIIITFFIGGGOTHHKKK.",
    "........KKKKOOFFFFFFIIIIIIIITTTFFIIIIIIIIGGOOOHHKKK",
    ".......KKKOOIIFFFFIIIIIIIIIIIIIFIIIIIIIIIGGOTOHHHKK",
    "......KKKTOIIFFFFFIIIIIIIIIIIIIIIIIIIIIIIGGOTOJHHKK",
    ".....KKKKOGFFFTTFIIIIIIIIIIIIIIIIIIIIIIIIGGOTOHHHKK",
    ".....KKOOIIFFOOTTIIIIIIIIIIIIIIIIIIIIIIIGGOTTOJHHKK",
    "....KKKTGIFFFTTTTIIITTIIIIIITTIIIIITTIIIIGGTTOHHHKK",
    "....KKOOIIFFFTTTFFIIOTTIIIIOOTTIIITFFIIGGGOTTOOHHKK",
    "...KKKOGFFFFFFFIIIIITTTIIIIITTTIIIIIIIIGGOOOOOJHHKK",
    "..KKKOIIFFFFFFFFIIITTTFFIIITTTFFIIIIIIGGGTTOOOJHHKK",
    "..KKTOGIFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIGGJGTOOOHHHKK",
    ".KKKTGIFFOTTFFFFIIIIIIIIIIIIIIIIIIIIGGGGJGOOOOHHKKK",
    ".KKTTGIIOTTTFFFFIIIIIIIIIIIFIIIIIIIIGGOOTGOOOJHHKK.",
    "KKKTOGIITTTFFFFFFTTIIIIFIFFIIIIIIIIGGGOTTGOOOJHHKK.",
    "KKTTOGIIFTFFFFFFTTFFFFFOFTIIIIIIIGGGGOTTTJOOOHHKKK.",
    "KKTTGGIIIFFFFFFFFFFFFFFFTTIIIIIIGGGOOGTOOOOOJHHKK..",
    "KKTOOGIIIIFFFFFFFFFFIIITFFIIIIIIGGOOJGOOOOOJHKKKK..",
    "KKKTOGIIIIOTFFFTTIIIIIIIIIIIIIGGGGTTTJOOOOOJHHKK...",
    "KKTTTGGIITTFFIIOTTTIIIIIIIIIGGGGOOTTOGOOOOJHKKKK...",
    "KKKTOGGGGIIIIIITTTIIIIIIIGIGGGGOOTTOOJOOJJHHKKK....",
    "KKTTTOGGGIIIIITTTFFIIIIGGGGGGGOTTTTOOJOOOHHKKK.....",
    "KKKTTOOOGGGIIIIIIFIIGGGGGOGOOJGTTOOOOOOJJHHKK......",
    ".KKKTTTOGGGGGGGGGGGGGGGGOOTOTJTOOOOOOJJHHKKKK......",
    "..KKTTTTTOOGGGGGGGGGOOOOTTTTTTGOOOOOJJHHKKKK.......",
    "..KKKOTTTTTTOOGOOOTOGTTTGTOTOJOOOOOOHHHKKK.........",
    "...KKOTOTTTTTTTGTTTJGGTJGOOOOOOOOOJJHHKKK..........",
    "...KKKOOTTTTTTJGTTTTJOTJJOOOOOOOOJJHKKKK...........",
    "....KKKJOOOOOOOGOOOOOGOOGOOOOJOJJHHKKKK............",
    ".....KKHJOOOOOOGOOOOJOOJJOOJJHJHHKKKK..............",
    ".....KKKKHJOOOOJOOOOOJOOJOJJHHKKKKKK...............",
    "......KKKKKHHJJJOOJOJOJJHJHHKKKKKK.................",
    "........KKKKHKHHHJHJKHKHKKKKKKK....................",
    "..........KKKKKKKKKKKKKKKKKKK......................",
    "...........KKKKKKKKKKKKKK.........................."
  ] };

  const crystals = { x: -16, y: -13, rows: [
    ".............................WW",
    "..............................Y",
    "...............................",
    "...............................",
    "...............................",
    "...........................WW..",
    ".................WW.........Y..",
    "..................Y............",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    ".....WW........................",
    "......Y..............WW........",
    "......................Y........",
    "...........WW..................",
    "............Y..................",
    "...............................",
    "...............................",
    "WW.............................",
    ".Y.............................",
    "............WW.................",
    ".............Y................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(toast);
    paint(crystals);
    for (const [x, y, start] of [[-16, 6, 0], [-11, -1, 6], [-5, 2, 12], [1, -7, 18], [5, 0, 23], [11, -8, 30], [13, -13, 34]]) {
      const flash = Math.round(3 * pulse(t, start, start + 4, start + 5, start + 10));
      if (flash) {
        shine(x, y, flash, "W");
        if (flash > 1) {
          dot(x + 1, y + 1, "Y");
          dot(x - 1, y - 1, "Y");
        }
      }
    }
    return canvas;
  };
})();
return rusk_16bit;
},
function(){
const friedtofu_16bit = (() => {
  // 油揚げ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#db6d13",
    T: "#e98623", G: "#ffb332", Y: "#ffe98d", I: "#ffce70",
    F: "#fff3a6"
  };

  const pouch = { x: -25, y: -19, rows: [
    "...............................KKKKK...............",
    ".............................KKKKKKKKK.............",
    "..........................KKKKKKGGGKKKK............",
    "........................KKKKKKGGGGGGGKKK...........",
    "......................KKKKKGGIIIIGGGGGKK...........",
    "...................KKKKKKGGIIIIIIIIIGGKKK..........",
    ".................KKKKKKGGIIFFFIIIIIIIGGKK..........",
    "..............KKKKKKGGIIIFFFFFGTIIYYYGGKKK.........",
    "............KKKKKKGTIIIFFFFFIGGOOGIIIIGTKKK........",
    "..........KKKKKGGGIIIFFFFFIYYYIITTTIIIGGGKK........",
    ".......KKKKKKGGIIIGFFFFFOOIIIIIIIIGGIIIGGKKK.......",
    ".....KKKKKKGTIIIGFFFFFIIITTTIIIIIIGGIIIIGTKKK......",
    "...KKKKKGGGIIIGFFFFFIITIIIIIIIIIIIIGGIIIGGGKK......",
    ".KKKKKGGGITIIFFFFFIYYYIIIIIIIIIIIIITGGYYYGGKKK.....",
    "KKKKTGGGIIIFFFFFOOIIIIIIIIITIIIIIIIOOGIITGGGKK.....",
    "KKHHGTIIIFFFFFIIITTTIIIIIIIIIYYYIIIITTTIIIGTKKK....",
    "KKHGGIIFFFFFIIIIIIIIITIIIIOOIIIIIIIIGGGGIIIGGKKK...",
    "KKHGGGIFFFIIYYYITIIIIIIIIIITTTTIIIIGGGGGIIIGGGKK...",
    "KKHOGGIIIOOIIIIIIITIIIIIIIIIIIIIIIIGTGGGGIIIGGKKK..",
    "KKHJGGGIIITTTIIIITIIIIIIIIIIIIIIITGGYYYGGIIIGGGKKK.",
    "KKHHOGGTIIIGGIIIIIIIIIYYYITIIIIIIOOGGGGGIIIIIGGOKK.",
    "KKHHJOTTIIIGGGIIIIIOOIIIIIIIIIIIGGTTTTGGIIIIGGGGKKK",
    "KKKHHJTTTIIIGGGTIIIITTTIIIITIIGGGGGGGGGGIIIIGGGGOKK",
    ".KKHHJOTTIITGGGGIIIIIIIIIIIGGGGYYYGGGGTIIIIGGGGOHKK",
    ".KKKHHJTTTIIGGGGYYYIIIIIIGGGOOGTGGGGGGGIIGGGGOOHHKK",
    "..KKKHJJTTTIGOOGGIIIIIGGGGGGTTTTGGGGGITTGGGOOTJHKKK",
    "...KKHHJOTTIIGTTTGIIGGGGGGYYYGGGGGTTTTGGOOOTTTJHKK.",
    "...KKKHHJTTTIGGGGGGGGGGOOGGGGGGIITTGGGOOOTTTTHHHKK.",
    "....KKHHJJTTTTGGGYYYGTGGTTTIIITTTGGOOOTTTTTHHHKKKK.",
    "....KKKHHJOTTIOOGGGGGGGGTIIITTGGGOOTTTTTHHHHKKKKK..",
    ".....KKKHJJTTTITTTGGGIIIIIGGGTOOOTTTTTHHHKKKKKK....",
    "......KKHHJTTTIIIIIIIIIGGGGGOOTJTTTHHHKKKKKKK......",
    "......KKKHJJGGIIIIIIGGGTGOOTTJJTHHHHKKKKKK.........",
    ".......KKKHJTGGGIIGGGGGOOTTJJJHHHKKKKKK............",
    "........KKHJJTGGGGTGOOTTTTJHHHHKKKKKK..............",
    "........KKKHJJOOGGOTTTTTJHHHKKKKKK.................",
    ".........KKHHJJOOTTTTJHHHHKKKKKK...................",
    ".........KKKHHJJTTJHHHHKKKKKK......................",
    "..........KKKHHJJHHHKKKKKKK........................",
    "...........KKKKHHHKKKKKK...........................",
    "............KKKKKKKKK..............................",
    "..............KKKKK................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const puff = pulse(t, 2, 18, 21, 40);
    pouch.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = pouch.x + i;
        const rise = Math.round((2.6 - x * x / 143) * puff);
        dot(x, pouch.y + j - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return friedtofu_16bit;
},
function(){
const potatosalad_16bit = (() => {
  // ポテトサラダ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", C: "#deeeff", W: "#fffefa",
    R: "#f33743", P: "#ff7f7d", O: "#d9711a", T: "#f7a83b",
    G: "#ffca5d", Y: "#ffe579", I: "#ffe498", F: "#fff6ce",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  const bowl = { x: -24, y: -10, rows: [
    "....................KKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKbbbbbbbKKKKKKKKK............",
    "..........KKKKKKbbbcccccccbbbbbbbKKKKKK..........",
    "........KKKKKbbcccccBBBBBBBBBcbbbbbbKKKKK........",
    ".......KKKKbcBBBBBBBBBBBBBBBBBBBBBBBbbKKKK.......",
    ".....KKKKbBBBBBBBBBBBBBBBBBBBBBBBBBBBBBbKKKK.....",
    "....KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCKK",
    "KKCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCKK",
    "KKCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCKK",
    "KKKCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCKKK",
    ".KKKCCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCKKK.",
    "..KKdCCCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCbKK..",
    "..KKbddCCCCCCBBBBBBBBBBBBBBBBBBBBBBBCCCCCCbbbKK..",
    "..KKKddddCCCCCCCCCCCBBBBBBBBBCCCCCCCCCCCbbbbKKK..",
    "...KKKdddddddCCCCCCCCCCCCCCCCCCCCCCCccbbbbbKKK...",
    "....KKbddddWWWWWdddCCCCCCCCCCCcccccccbbbbbbKK....",
    "....KKKKbddWWWWWddddddddddddccccccccbbbbbKKKK....",
    ".....KKKKbcddddddCCCCCCCCCcccccccccbbbbbKKKK.....",
    ".......KKKKbcccddCCCCCCCCCcccccccbbbbbKKKK.......",
    "........KKKKKbbcccccccccccccccbbbbbbKKKKK........",
    "..........KKKKBBbbbcccccccbbbbbbbBBKKKK..........",
    "............KKKBBBBBBbbbbbbbBBBBBBKKK............",
    ".............KKKKBBBBBBBBBBBBBBBKKKK.............",
    "..............KKKKKKKBBBBBBBKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const salad = { x: -21, y: -19, rows: [
    ".................KKKKK.....................",
    "...............KKIIIGGKKKKKKK..............",
    "............KKKIFFFFFIGIIIIIGKK............",
    "..........KKGGIIFFFFFIIGFIIIIIGKK..........",
    ".........KIIIIIIFFFFFIIGTFFIIIIGGK.........",
    "........KIFFFFIIIIIIIIIGTFFIIIIIGGK........",
    ".......KIFFFFFTIIIIIIIGTTFFFIIIIIGK........",
    "......KIFFFFFFFTTIIIGGTTFFFIIIIIIGGK.......",
    "......KIIFFFFFFFTTTTTTTTPPPRIIIIIGGK.......",
    ".....KIIIIFFFFFTIITTTFFTRRRRIIGGGGGTK......",
    "....KKTIIIIIIIITIIIIIIITRRRRFFFFFIIGGK.....",
    "...KFFTIIIIIIIITGIIIIIITTTTTFFFFFFIIGGK....",
    "..KFFFFTIOIIIIIITGIIIIFFFIIIIGGFFFIIIGGK...",
    ".KIFFFFTOROGGGGGTGIIFFFFFFFIIIIGFFIIIIGK...",
    "KIIFFFFORRRROIIIGGIFFFFFFFFFIIIGGIIIIIGTK..",
    "KIIIFFORRRRRROIIIIIFFFFFFFFFIIIIGTIIIGGTK..",
    "KIIIIORRRRRROOFIIIIFFFFFFFFFIIIIRRRRFFIGGK.",
    "KTIIIIOORRROOFFFIIIIFFFFFFFIIIIORRRROFIIGGK",
    "KGTIIIOOOOOOOFFITIIIIIFFFIIIIIIORRRROFIIGTK",
    "KGTTIIIIIOOOFFIITIIIIIIIIIIIIIIOOOOOOIIIGTK",
    "KOGTTTIFFFFIIIIITGIIIIIIIIIIIIITOOOOIIIGTTK",
    "KOOGTTIIIIIIIIIIITIIIIIIIIIIIIIGTTIIIGGTTOK",
    ".KOOGGTIIIIIGGGGITGGIIIIIIIIIGGGGTTTTTTTOK.",
    "..KOOGTTIIIIGGGGITTGGGIIIIIGGGGGTTGTTTOOK..",
    "...KOOOTTIIIIIIIGGTTGGGGGGGGGGGTTGGOOOOK...",
    "....KOOOTTTGGGGGTTTTTTTGGGGGTTTTOOOOOOK....",
    ".....KKKOTTTTTTTTTGGGTTTTTTTTTOOOOOKKK.....",
    "........KKKTTTTTOOOOOOOTTTTTOOOOKKK........",
    "...........KKKKKKOOOOOOOOOKKKKKK...........",
    ".................KKKKKKKKK................."
  ] };

  const slice = { x: -5, y: -5, rows: [
    ".......UV..",
    "...LLLLLVVV",
    "..LLLNLLLVV",
    "..LLFNLLLUV",
    ".LLFFLYYLUV",
    "UFFFFLYYVVV",
    "VLFLLLLLVV.",
    "ULLLLLLVV..",
    "VVULVVVVV..",
    "VVVVVVVV...",
    "..VV......."
  ] };

  const lip = { x: -24, y: 0, rows: [
    ".aaa.........................................aaa.",
    "aCCCa.......................................aCCCa",
    "aCCCa.......................................aCCCa",
    "aCCWCa.....................................aCdCCa",
    "aCCWWCaa.................................aaCddCCa",
    "aCCCWWWCaa.............................aaCCddCCCa",
    "aaCCCCWWWCaaa.......................aaaCCdddCCCaa",
    ".aaCCCCCWWWWCaaaaa.............aaaaaCCCdddCCCCaa.",
    "..aaaCCCCCCWWWWWWCaaaaaaaaaaaaaCCCCCddddCCCCaaa..",
    "...aaaaCCCCCCCCCCWWWWWWWWWCCCCCCCCCCdCCCCCaaaa...",
    ".....aaaaaaCCCCCCCCCCCCCCCCCCCCCCCCCCCaaaaaa.....",
    ".......aaaaaaaaaCCCCCCCCCCCCCCCCCaaaaaaaaa.......",
    "...........aaaaaaaaaaaaaaaaaaaaaaaaaaa...........",
    "................aaaaaaaaaaaaaaaaa................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 29, 1, 1);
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
    const t = frame % 36;
    const settle = pulse(t, 2, 12, 16, 24) - .44 * pulse(t, 24, 27, 28, 35);
    const press = Math.round(settle * 3);
    paint(bowl);
    stretch(salad, 0, 7, 1 + .018 * settle, 1 - .12 * settle);
    tilt(slice, 0, 0, .18 * settle, -8, -12 + press);
    tilt(slice, 0, 0, 1.1, 4, 2 + Math.round(settle));
    paint(lip);
    return canvas;
  };
})();
return potatosalad_16bit;
},
function(){
const dryspaghetti_16bit = (() => {
  // スパゲッティの乾麺　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", T: "#f59330", G: "#ffbb37", Y: "#ffe579",
    I: "#ffcf78"
  };

  const base = { x: -24, y: -21, rows: [
    "..............................KKKKK................",
    ".............................KYGTOHK...............",
    "............................KYGIITHK...............",
    "...........................KYGTIITTKKK.............",
    "..........................KYGGTTTYGTOHK............",
    ".........................KYGGTGOYGIITHK............",
    "........................KYGGTGOYGTIITTKKK..........",
    ".......................KYGGTGOYGGTTTYGTOHK.........",
    "......................KYGGTGOYGGTGOYGIITHK.........",
    ".....................KYGGTGOYGGTGOYGTIITTKKK.......",
    "....................KYGGTGOYGGTGOYGGTTTYGTOHK......",
    "...................KYGGTGOYGGTGOYGGTGOYGIITHK......",
    "..................KYGGTGOYGGTGOYGGTGOYGTIITTKKK....",
    ".................KYGGTGOYGGTGOYGGTGOYGGTTTYGTOHK...",
    "................KYGGTGOYGGTGOYGGTGOYGGTGOYGIITHK...",
    "...............KYGGTGOYGGTGOYGGTGOYGGTGOYGTIITTKKK.",
    "..............KYGGTGOYGGTGOYGGTGOYGGTGOYGGTTTYGTOHK",
    ".............KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGIITHK",
    "............KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGTIITTK",
    "...........KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTTTTHK",
    "..........KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOTHHK",
    ".........KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK.",
    "........KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK..",
    ".......KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK...",
    "......KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK....",
    ".....KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK.....",
    "....KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK......",
    "...KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK.......",
    "..KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK........",
    ".KYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK.........",
    "KJGGTGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK..........",
    "KJJGGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK...........",
    "KGJGOYGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK............",
    "KOOJJGGTGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK.............",
    "KHHHJJGGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK..............",
    ".KKKGJGOYGGTGOYGGTGOYGGTGOYGGTGOOHHK...............",
    "...KOOJJGGTGOYGGTGOYGGTGOYGGTGOOHHK................",
    "...KHHHJJGGOYGGTGOYGGTGOYGGTGOOHHK.................",
    "....KKKGJGOYGGTGOYGGTGOYGGTGOOHHK..................",
    "......KOOJJGGTGOYGGTGOYGGTGOOHHK...................",
    "......KHHHJJGGOYGGTGOYGGTGOOHHK....................",
    ".......KKKGJGOYGGTGOYGGTGOOHHK.....................",
    ".........KOOJJGGTGOYGGTGOOHHK......................",
    ".........KHHHJJGGOYGGTGOOHHK.......................",
    "..........KKKGJGOYGGTGOOHHK........................",
    "............KOOJJGGTGOOHHK.........................",
    "............KHHHJJGGOOHHK..........................",
    ".............KKKGJGOOHHK...........................",
    "...............KOOJOHHK............................",
    "...............KHHHHHK.............................",
    "................KKKKK.............................."
  ] };

  const strand0 = { x: -8, y: -24, rows: [
    "................KKK....",
    "...............KTITKK..",
    "...............KIIIOIK.",
    "...............KTITOYOK",
    "..............KYGOIYYYK",
    ".............KYGOIGOYOK",
    "............KYGOIGHHKK.",
    "...........KYGOIGHHK...",
    "..........KYGOIGHHK....",
    ".........KYGOIGHHK.....",
    "........KYGOIGHHK......",
    ".......KYGOIGHHK.......",
    "......KYGOIGHHK........",
    ".....KYGOIGHHK.........",
    "....KYGOIGHHK..........",
    "...KYGOIGHHK...........",
    "..KYGOIGHHK............",
    ".KYGOIGHHK.............",
    "KYGOIGHHK..............",
    "KGGGGHHK...............",
    "KGGGHHK................",
    "KHHHHK.................",
    ".KKKK.................."
  ] };

  const strand1 = { x: -5, y: -21, rows: [
    "................KKK....",
    "...............JTITKK..",
    "...............JIIIOIK.",
    "...............JTITOYOK",
    "..............JYGOIYYYK",
    ".............JYGOIGOYOK",
    "............JYGOIGHHKK.",
    "...........JYGOIGHHK...",
    "..........JYGOIGHHK....",
    ".........JYGOIGHHK.....",
    "........JYGOIGHHK......",
    ".......JYGOIGHHJ.......",
    "......JYGOIGHHJ........",
    ".....JYGOIGHHJ.........",
    "....JYGOIGHHJ..........",
    "...JYGOIGHHJ...........",
    "..JYGOIGHHJ............",
    ".JYGOIGHHJ.............",
    "JYGOIGHHJ..............",
    "JGGGGHHJ...............",
    "JGGGHHJ................",
    "JHHHHJ.................",
    ".JJJJ.................."
  ] };

  const strand2 = { x: -2, y: -18, rows: [
    "................KKK....",
    "...............JTITKK..",
    "...............JIIIOIK.",
    "...............JTITOYOK",
    "..............JYGOIYYYK",
    ".............JYGOIGOYOK",
    "............JYGOIGHHKK.",
    "...........JYGOIGHHK...",
    "..........JYGOIGHHK....",
    ".........JYGOIGHHK.....",
    "........JYGOIGHHK......",
    ".......JYGOIGHHJ.......",
    "......JYGOIGHHJ........",
    ".....JYGOIGHHJ.........",
    "....JYGOIGHHJ..........",
    "...JYGOIGHHJ...........",
    "..JYGOIGHHJ............",
    ".JYGOIGHHJ.............",
    "JYGOIGHHJ..............",
    "JGGGGHHJ...............",
    "JGGGHHJ................",
    "JHHHHJ.................",
    ".JJJJ.................."
  ] };

  const strand3 = { x: 1, y: -15, rows: [
    "................KKK....",
    "...............JTITKK..",
    "...............JIIIOIK.",
    "...............JTITOYOK",
    "..............JYGOIYYYK",
    ".............JYGOIGOYOK",
    "............JYGOIGHHKK.",
    "...........JYGOIGHHK...",
    "..........JYGOIGHHK....",
    ".........JYGOIGHHK.....",
    "........JYGOIGHHK......",
    ".......JYGOIGHHJ.......",
    "......JYGOIGHHJ........",
    ".....JYGOIGHHJ.........",
    "....JYGOIGHHJ..........",
    "...JYGOIGHHJ...........",
    "..JYGOIGHHJ............",
    ".JYGOIGHHJ.............",
    "JYGOIGHHJ..............",
    "JGGGGHHJ...............",
    "JGGGHHJ................",
    "JHHHHJ.................",
    ".JJJJ.................."
  ] };

  const strand4 = { x: 4, y: -12, rows: [
    "................KKK....",
    "...............KTITKK..",
    "...............KIIIOIK.",
    "...............KTITOYOK",
    "..............KYGOIYYYK",
    ".............KYGOIGOYOK",
    "............KYGOIGHHKK.",
    "...........KYGOIGHHK...",
    "..........KYGOIGHHK....",
    ".........KYGOIGHHK.....",
    "........KYGOIGHHK......",
    ".......KYGOIGHHK.......",
    "......KYGOIGHHK........",
    ".....KYGOIGHHK.........",
    "....KYGOIGHHK..........",
    "...KYGOIGHHK...........",
    "..KYGOIGHHK............",
    ".KYGOIGHHK.............",
    "KYGOIGHHK..............",
    "KGGGGHHK...............",
    "KGGGHHK................",
    "KHHHHK.................",
    ".KKKK.................."
  ] };

  const label = { x: -13, y: -12, rows: [
    ".........K...................",
    "........KMKK.................",
    ".......KRRRRK................",
    "......KRRPPPRK...............",
    ".....KRRPYPPPRK..............",
    "....KRRPYPPPPPPK.............",
    "...KMRPYPPPPPPPPK............",
    "..KMRPYPPWWPPPPPPK...........",
    ".KMRPYPPWWWPPPPPRRK..........",
    "KMRPYPPWWWPPPPPRRRRK.........",
    ".KMYPPPWWPPPPPRRRRRRK........",
    "..KMRPPPPPPPPRRRRRRRRK.......",
    "...KMRPPPPPRRRRRRRRRRRK......",
    "...KMMRPPPRRRRRRRRRRRRRK.....",
    "....KMMRPRRRRRRRRRRRRRRRKKK..",
    ".....KMMRRRRRRRRRRRRRRRRREEK.",
    "......KMMRRRRRRRRRRRRRRREEEK.",
    ".......KMMRRRRRRRRRRRRREEERK.",
    "........KMMRRRRRRRRRRREEERRRK",
    "........KMMMRRRRRRRRREEERYRMK",
    ".........KMMMRRRRRRREEERYRMMK",
    "..........KMMMRRRRREEERYRMMMK",
    "...........KMMMRRRREERYRMMMMK",
    "............KMMMRRRRRYRMMMMK.",
    ".............KMMMRRRYRMMMMK..",
    ".............KMMMMRYRMMMMK...",
    "..............KMMMMRMMMMK....",
    "...............KMMMMMMMK.....",
    "................KMMMMMK......",
    ".................KKKKK......."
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
    const t = frame % 48;
    const flare = pulse(t, 4, 19, 23, 42);
    paint(base);
    [strand0, strand1, strand2, strand3, strand4].forEach((strand, index) => {
      const slide = Math.round((index % 2 ? 3 : 1) * flare);
      tilt(strand, 0, 0, .052 * (index - 2) * flare, slide, -slide);
    });
    paint(label);
    return canvas;
  };
})();
return dryspaghetti_16bit;
}
]);
