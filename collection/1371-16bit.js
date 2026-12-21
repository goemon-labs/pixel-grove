window.pixelBatch("1371-16bit",[
function(){
const lotusroot_16bit = (() => {
  // れんこん　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#683126", J: "#9c5525",
    O: "#c47e3b", T: "#e9a656", I: "#ffd18e", F: "#fff4ca"
  };

  const rhizome = { x: -2, y: 0, rows: [
    ".................KKKKKKKK..........................",
    ".............KKKKKKKKKKKKKKKK......................",
    "...........KKKKKKKHHHHHHKKKKKKKKK..................",
    "..........KKKKHHHOTTTTHHHHHHKKKKKKKKKK.............",
    ".........KKKHHHOTTIIIITTTTTTHHHHKKKKKKKKKK.........",
    ".......KKKKHHOTTIIIIIIIIIIIIIITTTTHHHKKKKKKKK......",
    "......KKKKHOTTIIIIIIIIIIIIIIIIIIIIITTTHHHKKKKK.....",
    ".....KKKHOTTIIIIIIIIIIIIIIIIIIIIIITTTTOHHHHHKK.....",
    "....KKKHOTIIIIIIIIIIIIIIIIIIIIIITTTTTOOOOOHHKKK....",
    "....KKHOOOOOJJIIIIIIIIIIIIIIIIITTTTTTOOOOOHHHKK....",
    "...KKKHOOOOJJJFFFFFFFFFIIIIIITTTTTTTOOOOOHHHHKK....",
    "...KKHOOOOOJJIIIIIIIIIIIIIIITTTTTTTTOOOOOHHHHKKK...",
    "..KKKHOOOOJJJIIIIIITTTIIIITTTTTTTTTOOOOOOHHHHHKK...",
    "..KKHOOOOOJJIIIIIITTTTTTTTTTTTTTTTTOOOOOOHHHHHKK...",
    ".KKKOOOOOJJJIIIITTTTTTTTTTTTTTTTTTOOOOOOHHHHHHKKK..",
    ".KKHOOOOJJJTTTTOOOOTTTTTTTTTTTTTTTOOOOOOHHHHHHHKK..",
    "KKKOOOOOJJJTTTTTTTTOOOOOTTTTTTTTTOOOOOOOHHHHHHHKK..",
    "KKHOOOOJJJTTTTTTTTTTTTTTTTTTTTTTTOOOOOOHHHHHHHHKKK.",
    "KKHOOOOJJJIIIITTTTTTTTTTTTTTTTTTOOOOOOOHHHHHHHHHKK.",
    "KKHOOOOJJJIIIIIIIIIITTTTTTTTTTTTOOOOOOOHHHHHHHHHKK.",
    "KKHOOOOJJJTTTIIIIIIIIIITTTTTTTTTOOOOOOHHHHHHHHHHKKK",
    "KKHOOOJJJTTTTTTTTTTIIIITTTTTTTTOOOOOOOHHHHHHHHHHHKK",
    "KKKOOOJJJTTTOOOTTTTTTTTTTTTTTTTOOOOOOOHHHHHHHHHHHKK",
    ".KKOOOJJJTTTTTTOOOOOTTTTTTTTTTOOOOOOOOHHHHHHHHHHHKK",
    ".KKOOOJJJTTTTTTTTTTTOOOTTTTTTTOOOOOOOHHHHHHHHHHHKKK",
    ".KKOOOJJJJTTTTTTTTTTTTTTTTTTTOOOOOOOOHHHHHHHHHHHKK.",
    ".KKHOOOJJJJTTTTTTTTTTTTTTTTTTOOOOOOOOHHHHHHHHHHKKK.",
    ".KKHHOOJJJTJJJTTTTTTTTTTTTTTOOOOOOOOHHHHHHHHHHHKK..",
    ".KKKHHOJJJTTTTJJJJTTTTTTTTTTOOOOOOOOHHHHHHHHHHKKK..",
    "..KKHHOJJJJTTTTTTTJJTTTTTTTOOOOOOOOOHHHHHHHHHHKK...",
    "..KKKHOJJJJTTTTTTTTTTTTTTTTOOOOOOOOHHHHHHHHHHHKK...",
    "...KKHHOJJJOTTTTTTTTTTTTTTOOOOOOOOOHHHHHHHHHHKKK...",
    "...KKKHHHOOOOOTTTTTTTTTTTTOOOOOOOOOHHHHHHHHHHKK....",
    "....KKKHHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHKKK....",
    ".....KKKKHHOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHKK.....",
    "......KKKKHHHOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHKKK.....",
    "........KKKKHHHHHOOOOOOOOOOOOOOOOOHHHHHHHHHKK......",
    ".........KKKKKHHHHHHHHHOOOOOOOOOOHHHHHHHHHKKK......",
    "...........KKKKKKKHHHHHHHHHHHOOOOHHHHHHHKKKK.......",
    ".............KKKKKKKKKKKKHHHHHHHHHHHHHHKKKK........",
    ".................KKKKKKKKKKKKKKKKHHHHKKKK..........",
    "........................KKKKKKKKKKKKKKKK...........",
    "................................KKKKKK............."
  ] };

  const slice = { x: 16, y: 4, rows: [
    "...............KKKKK...............",
    "...........KKKKTTTTTKKKK...........",
    "..........KTTTTIIIIITTTTK..........",
    "........KKTTIIIFFFFFIIITTKK........",
    ".......KTTIIFFFFFFFFFFFIITTK.......",
    "......KTIIFFFFWWWWWWWWFFFIITK......",
    ".....KTIIFFFWWWWWWWWWFFFFFIITK.....",
    "....KTIIFFWWWWWWWWWFFFFFFFFIITK....",
    "...KTTIFWWWWWWWWFFFFFFFFFFFFITTK...",
    "...KTIFWWWWWFFFFFFFFFFFFFFFFFITK...",
    "..KTIFFWWWFFFFFFFFFFFFFFFFFFFFITK..",
    "..KTIFWWWWFFFFFFFFFFFFFFFFFFFFITK..",
    ".KTIFFWWWFFFFFFFFFFFFFFFFFFFFFFITK.",
    ".KTIFWWWFFFFFFFFFFFFFFFFFFFFFFFITK.",
    ".KTIFFWWFFFFFFFFFFFFFFFFFFFFFFFITK.",
    ".KTIFFWFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    "KTIFFFFFFFFFFFFFFHFFFFFFFFFFFFFFITK",
    "KTIIFFFFFFFFFFFFHHHFFFFFFFFFFFFFITK",
    "KTIIFFFFFFFFFFFTTHTTFFFFFFFFFFFFITK",
    "KTIIFFFFFFFFFFFFTTTFFFFFFFFFFFFFITK",
    "KTIIFFFFFFFFFFFFFTFFFFFFFFFFFFFFITK",
    "KJTIFFFFFFFFFFFFFFFFFFFFFFFFFFFITJK",
    "KJTIFFFFFFFFFFFFFFFFFFFFFFFFFFFITJK",
    ".KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    ".KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    ".KJTIFFFFFFFFFFFFFFFFFFFFFFFFFITJK.",
    "..KTIFFFFFFFFFFFFFFFFFFFFFFFFFITK..",
    "..KJTIFFFFFFFFFFFFFFFFFFFFFFFITJK..",
    "..KJTTIFFFFFFFFFFFFFFFFFFFWFITTJK..",
    "...KJTIIFFFFFFFFFFFFFFFFWWFIITJK...",
    "....KJTIIFFFFFFFFFFFFFWWFFIITJK....",
    "....KJJTIIFFFFFFFFFFFWFFFIITJJK....",
    ".....KJJTTIIFFFFFFFFFFFIITTJJK.....",
    "......KJJJTTIIIFFFFFIIITTJJJK......",
    ".......KJJJTTTTIIIIITTTTJJJK.......",
    "........KKJJJJJTTTTTJJJJJKK........",
    "..........KKJJJJJJJJJJJKK..........",
    "............KKKJJJJJKKK............",
    "...............KKKKK..............."
  ] };

  const small = { x: -2, y: -3, rows: [
    "..H..",
    ".HHH.",
    "JHHHJ",
    "IOOHI",
    "IOOII",
    ".III.",
    "..I.."
  ] };

  const large = { x: -3, y: -4, rows: [
    "..TTT..",
    ".THHHT.",
    ".HHHHH.",
    "HHHHHHH",
    "JOOOHHJ",
    "OOOOOJJ",
    ".OOOJJ.",
    ".TIIIT.",
    "..TTT.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 56;
    const roll = Math.sin(t * Math.PI / 28);
    const dx = Math.round(roll * 1.8);
    paint(rhizome, dx);
    span(12 + dx, 11 + Math.round(roll * 2), 6, "F");
    paint(slice, dx);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + roll * .21;
      const hole = i % 2 ? small : large;
      const x = 33 + dx + Math.round(9 * Math.cos(angle));
      const y = 22 + Math.round(10 * Math.sin(angle));
      paint(hole, x, y);
    }
    return canvas;
  };
})();
return lotusroot_16bit;
},
function(){
const burdock_16bit = (() => {
  // ごぼう　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#542622", J: "#7a3d25", O: "#a35a32",
    T: "#c98543", I: "#f3ce91", F: "#fff3bc"
  };

  const root = { x: -1, y: 0, rows: [
    ".................................................K.",
    "...............................................KKHK",
    ".............................................KKHHHK",
    "............................................KHHJHK.",
    "...........................................KHHJJHK.",
    ".........................................KKHHJJHK..",
    "........................................KHHHJJJHK..",
    ".......................................KHHJJJJHK...",
    "......................................KHHJOJJJHK...",
    "....................................KKHHJOJJJHK....",
    "...................................KHHHJOJJJJHK....",
    "..................................KHHTTOJJJJHK.....",
    "................................KKHHTOOOJJJHHK.....",
    "..............................KKHHTTOOOJJJHHK......",
    "............................KKHHJTOOOOJJJHHK.......",
    "..........................KKHHHTTTOOOJJHHHK........",
    "........................KKHHHHTTTOOOJJHHKK.........",
    "......................KKHHHTTTHOOOOJJHHK...........",
    "....................KKHHHTTTTOOHOJJJHHK............",
    "...................KHHHTTTTTOOOOOJJHKK.............",
    ".................KKHHTTTTTOOOOOHJJHK...............",
    "...............KKHHTTJTTOOOOOOHJHHK................",
    "..............KHHTTJJTTOOOOJOHJHHK.................",
    ".............KHTTJJTTTOOOHOOHJHHK..................",
    "............KHTTJTTTTOOHHOJHHHHK...................",
    "...........KHTTTTTTTOHHOOJJHHHK....................",
    "..........KHTTIITTTOTOOJJJHHHK.....................",
    "........KKHOTIIITOOTOJJJJHHKK......................",
    ".......KHHOTIIITOOTOJJJHHKK........................",
    "......KHJJIIIITOOTHJJJHKK..........................",
    ".....KHJOIJJITOOTHOJJHHK...........................",
    "....KHJJIIITJOOOHOJJHHK............................",
    "...KHJJIIITTOOOHOJJJHK.............................",
    "...KHJOIITOOOOOHJJJHK..............................",
    "..KHJOHHHOOOOOHJJJHHK..............................",
    "..KHHIIITHHOOOJJJHHK...............................",
    ".KHHIFFFITTHOJJJJHK................................",
    ".KHIFFTTFITTHJJJHK.................................",
    "KHIFFFTTFFITHJJHHK.................................",
    "KHIFFFFFFFITTHHHK..................................",
    "KHIFTTFFFFITTHHHK..................................",
    "KHTITTFFFITTTHHK...................................",
    ".KHTIFFFITTTHHK....................................",
    ".KHTTIIITTTTHHK....................................",
    "..KHTTTTTTTHHK.....................................",
    "...KHHTTTHHKK......................................",
    "....KKHHHKK........................................",
    "......KKK.........................................."
  ] };

  const roots = { x: 13, y: 1, rows: [
    "..............................J.....",
    ".............................J......",
    "............................J.......",
    "...........................JJ.......",
    "...........................JJ.......",
    "...........................JJ.......",
    "...........................JJ.......",
    "...............J..........JJJ.......",
    "...............JJ.........JJ........",
    "................J.........JJ........",
    "................JJ........JJ........",
    "................JJ.......JJ.........",
    "...............JJJ.......JJJJ.......",
    ".H.............JJ.........JJJJ.....J",
    ".H............JJJ...........JJJJ.JJ.",
    ".H............JJJ............JJJJ...",
    "HHH............................JJ...",
    "HHH.................................",
    "HHH.................................",
    "HHH.................................",
    "HHOH................................",
    ".HOHH...................H...........",
    ".HOH...................H............",
    ".H...................HHH............",
    ".............HHHHOOOOOH.............",
    ".............HHHHHHHHH..............",
    ".............HHHHHHH................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "...........H........................",
    "..........H.........................",
    "........HH..........................",
    ".HHHHHHHHH..........................",
    ".HHHHHHHH...........................",
    ".HHHHHHH............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    for (const part of [roots, root]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i, y = part.y + j;
          const wave = Math.max(0, x - 8) / 40;
          const flex = 3 * wave * Math.sin(phase - wave);
          const flutter = part === roots ? Math.sin(phase * 2 - .4) : 0;
          dot(x, y + Math.round(flex + flutter), row[i]);
        }
      });
    }
    return canvas;
  };
})();
return burdock_16bit;
},
function(){
const wasabi_16bit = (() => {
  // わさび　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", H: "#733828", J: "#aa5128",
    T: "#ea9647", Y: "#f4fc95", I: "#ffdf9e", F: "#fff2ce",
    V: "#284124", N: "#477e24", U: "#81b629", L: "#bfde43"
  };

  const stalks = { x: 18, y: -2, rows: [
    "............KKK....................",
    "...........KYYYKK..................",
    "...KKK....KYFFFYVK.................",
    "..KYYYKK.KYYFFFYYK....K.KKK........",
    ".KYIIIYVKKVYYYYYVK...KVKYYYK.......",
    "KYYIIIYYKKVLYYYNVK...KVYFFFYK......",
    "KVYYYYYVKKVLLNNNVK..KVYYFFFYYK.....",
    "KVNYYYNVVKVLLNNNVK..KVVYYYYYVK.....",
    ".KNNUUUNVKVLLNNNVK.KVVULYYYNVK.....",
    ".KNNNUUNVKVLLNNNVK.KVVULUNNVK......",
    ".KVNNUUNVKVLLNNNVKKVVULUUNNVK......",
    ".KVNNUUNVVVLLNNNVKKVNULUUNVK.......",
    ".KVNNUUUNVVLLNNNVKKVULUUNNVK.......",
    "..KNNNUUNVVLLNNNVKVNULUUNVK........",
    "..KNNNUUNVVLLNNNVKNNLUUNNVK....K...",
    "..KNNNUUNVVLLNNNVVNULUUNVVK..KKYK..",
    "..KVNNNNNNVLLNNNVNNLUUUNVK..KVYYYK.",
    "..KVNNNNNNVNNNNNNNULUUNVVKKKVYYYYYK",
    "..KVNNNNNNNNNNNNNNLUUUNVKKVVNYYYYYK",
    "...KNNNNNNNNNNNNNNUUUNVVKVNNUYYYYYK",
    "...KVNNNNNNNNNNNNNUUUNVVNNNUUUYYYVK",
    "...KVVVNNNNNNNNNNNNNNVNNNNUUUNVYVK.",
    "....KKVVNNNNNNNNNNNNNNNNUUUUNVVKK..",
    "......KKVVNNNNNNNNNNNNNUUUUVVVK....",
    "........KKKNNNNNNNNNNNNUUNVVKK.....",
    "...........KKNNNNNNNNNNNVVVK.......",
    ".............KKNNNNNNNVVVKK........",
    "...............KNNNNNVVVK..........",
    "................KKNKVVKK...........",
    "..................K.KK............."
  ] };

  const tuber = { x: -1, y: 10, rows: [
    "............................KKKK.............",
    ".......................KKKKKVVVVKKKK.........",
    ".....................KKVVVVVUUUNNVVVKKK......",
    "...................KKVVVVNULLLLUUNNVVVVK.....",
    ".................KKVVVNUULLLLLLLLLUNVVVVK....",
    "................KVVVVUYYYYYYYYYLLUUUUNVVVK...",
    "................KVVVVLYYYYYYYYLLUUUUUNNNVVK..",
    "................KVVVVLNNNNNNNNLLLUUUUUNNNVK..",
    "................KVVVLLNUUUNNNNNLLLLLLLNNNVVK.",
    "................KVVVLLYYYYYNNNNNVLLHHLVNNVVVK",
    "...............KKVULLNYYJJYNLUNNNLLLLLNNNVVVK",
    ".............KKVUUULLLYYYYYLUUUUNNVVVNUNNNVVK",
    "...........KKVUUULLLLLLNNNLLLUUUUNNNNNNNNNVVK",
    "..........KVVUUNNUUUNNNNLLLLLLUUUUNNNNNNNNVK.",
    "..........KVVUUNYFFYYNNNLUUULLLLUUUUNNNNNNVK.",
    "..........KVVUUNYYYYYNLLUUUVVLLLLUUUNNNNVVVK.",
    "..........KVVNULYYYYYLLUUUUUUVULLUUNNNNVVVK..",
    "..........KVVNULLNNNLUUUULLLLLVUUUNNNNNVKK...",
    "..........KVNNLLLLLLLLUUVLLJJLVVNNNNVVVK.....",
    ".........KKNNNNNNNNLLLLLULLLLLVVVNNNVVK......",
    ".......KKULNUUUNNNNUULLLLLVVVNNVVVNVVVK......",
    "......KVVULYYYYYLLUUUVVLLLUUNNNNVVVVKK.......",
    "......KVUUNYYJJYNLUUUVVVUUUNNVVVVVKK.........",
    "......KVULLYYYYYLUUUUUVVVUUNVVVVKK...........",
    "......KUNNNNNNNUULLLUUUVVVNNVVVK.............",
    "...KKKVUNNNNNNNNVLJJVNNNVVVVVVK..............",
    "..KVVVULLLLLNNNVVLLLNNNNNVVVVVK..............",
    "..KVVULLLLLLUUUVVVVNNNNNNVVVVK...............",
    ".KVVVLLILLLUUUUNVVVNNNNVVVVKK................",
    ".KVVLLILLLLUUUNNNVVNVVVVKKK..................",
    ".KVUUIULLLUUUNNNNVVVVVVK.....................",
    ".KTTIUUUUUUUNNNNNNVVVVK......................",
    "KVTFTTTUUUNNNNNNNNVVVVK......................",
    "KVTTFTTTUNNNNNVVVVVVVK.......................",
    ".KTTFTTTNNVVVVVVVKKKK........................",
    ".KTTTTTTTNVVVKKKK............................",
    "..KTTTTTTVVVK................................",
    "...KVTTVVVVK.................................",
    "....KKKVVVK..................................",
    ".......KKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const wind = Math.sin(phase);
    bend(stalks, (j,y) => (18 - y) * .155 * wind);
    paint(tuber);
    for (let i = 0; i < 4; i++) {
      const age = t - 6 - 5 * i;
      if (age < 0 || age > 7) continue;
      const x = [32,22,16,11][i], y = [18,19,24,31][i];
      span(x, y, 3, age > 5 ? "Y" : "W");
    }
    return canvas;
  };
})();
return wasabi_16bit;
},
function(){
const celery_16bit = (() => {
  // セロリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#ecfc94", I: "#ffdf9e",
    F: "#fff2ce", V: "#12482e", N: "#339142", U: "#62bd41",
    L: "#b0e65a"
  };

  const leaves = { x: 14, y: -1, rows: [
    "...................KKK...............",
    "..................KVVVKKK............",
    "..................KVNNVVVK...........",
    "..................KVNNUNVVK..........",
    "...............KKKVVNNUUNNKKKKK......",
    "..............KVVVVVNNLLNNVVVVVK.....",
    ".......KKKK...KVNNNNNULLLLVVNNVK.....",
    "......KVVVVK.KVVNNUUNUULLLNNNNVK.....",
    "......KVUVVVKKVNNNUUUUUUUUVNNVK......",
    "..KK..KVUUVVKKVNNUUUUUUUUVNNNVK......",
    ".KVVKKVVUUUUVKVNNUUUUUUUNVNNVVK......",
    ".KVVVVVUUUUUUVVNNUUUUUNNVVVVVK.......",
    ".KVVUUVUUUUUUVNNNUUUNVVVVVVVVK.......",
    "KVVUUUUULLUUUVNNUUUUNKKVVVVNVVK..KK..",
    "KVUUUUUUVLUUUVNNUUUNVKVKVVNNNVVKKVVK.",
    ".KVUUUUUVLLUVVNNUUNNKVVVNNUNNNNVVVVK.",
    "..KVUUUUVLLUVNNNUNNVVVVNNUUUNNNUUUVVK",
    "...KUUUUUVLUVNNUUNNVVVNUUUUULLLUUNVVK",
    "....KUUUUVUVVNNUNNVVNNUUULLLLLLUNVVVK",
    ".....KUUUVUVVNNNNNVNNUUUULLLVUUNNVVK.",
    ".....KVVUVVVNNNNNNVUUUUUUUVVUUUUUVVK.",
    ".....KVVVVVVNNNNNVUUUUUUVVUUUUUNVVK..",
    ".....KVVVVVVNNNNVNUUUUUVUUUUUNNVVKK..",
    ".....KVVVVVVVNNNVUUUUVVUUUUNNNNVVVVK.",
    ".....KVVVVVVVNNVNUUUVUNNNNNNNNNNVVVVK",
    ".....KVVVVVVVVNNUUVVUUVVVVVNNNNNNVVK.",
    ".....KVVVVVVVVNNVVUUUUVVVVVVVVVVVKK..",
    ".....KVVVVVVVVNVNNNNUUNVKKKVVVVKK....",
    "......KKVVVVVVVNNNNNNNNVVK.KKKK......",
    "........KKVVVVVNNNNNNNNVVK...........",
    "..........KKKVVVVVVVVVVVVK...........",
    ".............KKKVVVVVVVVK............",
    "................KKKVVVKK.............",
    "...................KKK..............."
  ] };

  const stalk = { x: -1, y: 10, rows: [
    "............................KKKKK.....",
    "...........................KVVVVVK....",
    "...........................KVVNVVK....",
    "..........................KVVNNVVK....",
    "..........................KVVNNNVK....",
    ".........................KVVNNNNVK....",
    ".........................KVVUNNNVK....",
    "........................KVVUUNNVK.K...",
    "........................KVVUNNNVKKVK..",
    ".......................KVVUUNNVKKVVVK.",
    ".......................KVUUUNNVKVNVVK.",
    "......................KVNUUNNVVVNNNNVK",
    ".....................KVLUUUNNVVNNNNVK.",
    "....................KVLLUUUNVNNNUNNVK.",
    "...................KVLLUUUUNNNNUNNVK..",
    "..................KVLYLUUULNNUUUNVVK..",
    ".................KVLYYUUULLNUUUNVVK...",
    "................KVVYYLUNLLLUUUUNVVK...",
    "...............KVVYYYLNLYLUUUUNVVK....",
    ".............KKVNLYYLNLYLUUYYNVVK.....",
    "..........KKKVVNLYYYNLYYULYYYVVK......",
    ".......KKKVVVVNLYYYNLYYULYYYVVK.......",
    ".....KKVVVVVNNYYYYNLYYULYYYVVK........",
    "....KVVVVVVNYYYYYYNYYULYYYVVK.........",
    "...KVVVVVNYFFYYYYNYYYUYYYVVK..........",
    "..KVVVVYYFFFYYYYNYYYULYYVVK...........",
    ".KVVVYFWWWFYYYFNYYYULYYYVK............",
    "KVVYFWWWWWFYFFNFYYULYYYVK.............",
    "KVFWWWWWFWFFFNFYYULYYYVK..............",
    ".KIWWWFFWFFFFFFYULYYYVVK..............",
    ".KIIFFFWFFFFFFYUYYYYVVK...............",
    ".KIFFIWFFFFFFYYYLYYNVK................",
    "..KFFFIFFFFFFYFFFUNVK.................",
    "..KIFFFIFFFFFFFFFUNVK.................",
    "..KIIFFIIFFFFFFFUNVK..................",
    "...KIFFFIIFFFFFFNNK...................",
    "....KIFFIIIIIFFFNVK...................",
    ".....KVIIIIIIIIIIVK...................",
    "......KKIIIIIIIIVK....................",
    "........KVNIIIIVVK....................",
    ".........KKVVVKKK.....................",
    "...........KKK........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const angle = Math.sin(phase);
    bend(leaves, (j, y) => angle * 1.5 + .13 * Math.sin(phase - .72) * (21 - y), Math.round(angle));
    bend(stalk, (j, y) => Math.max(0, 40 - y) * angle * .065);
    return canvas;
  };
})();
return celery_16bit;
},
function(){
const walnut_16bit = (() => {
  // くるみ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#773a21", J: "#9c5525",
    O: "#c47e3b", T: "#e9a656", I: "#ffd18e", F: "#fff3bc"
  };

  const nut = { x: -1, y: -1, rows: [
    ".........................K.........................",
    ".......................KKjK........................",
    "....................KKKjjjjKK......................",
    "..................KKjjjjjHHHjK.....................",
    "................KKjjjHHHHHHHHjKKKKKK...............",
    "..............KKjjjHHHHHHJJJHHjjjjjjKK.............",
    ".............KjjjHHHOOOOOJJJJJHjjjHHHjK............",
    "...........KKjjHHJOOTTTTOOOOOOJJHHHHHHjK...........",
    "..........KjjHJJOOTTJJJTTTTTTOOOJJJJJJJjKK.........",
    ".........KjjHJJOTJJJJJTTTTTTHHTTTOJJJJJHjjK........",
    ".......KKjjHHJTTJJJJJJTTTTTTTHHHTTOOJJJJHjjK.......",
    "......KjjHHHOTTJJJJJJTTTTTTTTTHHHHTOOJJJHHjK.......",
    ".....KjjHHHOOTJJJJJJTTTTTTTTTTHHHHHTOJJJJHjK.......",
    ".....KjjHHOOIFTTTTTTTHTTTTTTTTTHHHHTOOJJJHjjK......",
    ".....KjHHHOIFITTTTTHHHTTTTTTTTTTHHHHTOOJJHHjK......",
    "....KjjHHOJFIJJTTTTHHHTTTTTTTTTTHHHHTTOOJJHjK......",
    "....KjHHJJFIIJTIITTHHHTTTTTTTTTHHHHHHTTOJJJjjK.....",
    "....KjHJJIIIJJIIITHHHTTTTTTTTTTHHHHHIIOOJJJHjjK....",
    "...KjHJJJIIJJTIITTHHHTTTTTTTTTTTHHHTIIIOJJJJHjjK...",
    "...KjHJJJJJJTIIITHHHHTTTTTTTTTTTTHTTTIIIOJJJHHjjK..",
    "..KjHHJJJJJJTIIHHHHHHTTTTTTTJTTTTTTHHHIIOJJJJHjjjK.",
    ".KjjHJOJJJJJJTHHHHHHTTTTTTTTJJOOTTTHHHHHHOJJJJHjjK.",
    ".KjjHJJJJJJJJTHHHHTTTTTTTTTTJJJJOOHHHHHHHOJJJJHHjK.",
    ".KjjHOJJJJJJJTHHHHHTTTTTTTTTJJJJJOHHHHHHOOJJJJHHjK.",
    ".KjjHJJJJJJJTTHHHHHTTTTTTTTTJJJJOHHHHHHHOOJJJJHHjK.",
    ".KjjHJJJJJJJTTHHHHHHTTTTTTTTJJJJOHHHHHHOOOOJJJHHjjK",
    ".KjHHOJJJJJTTIITHHHHTTTTTTTTJJJOOHHHHOOOOOJJJJHHjjK",
    "KjjHJOJJJJTTIIITTHHHTTTTTTTOJJJOOOHHIOOOOJJJJJHHjjK",
    "KjjHJJOJJJJTIIJTTHHHTTTTTTTOJJJOOOHHIOOOOJJJJJHHjjK",
    "KjjHJJOJJJJIIIJJTHHHTTTTTTOOJJJJOOHHIHOOJJJJJJHHjjK",
    "KjjHJJOOJJJIIJJJJHHHTTTTOOOOJJTJOOHHHHOJJJJJJJHHjjK",
    "KjjHHJOOJJJJJJJJJHHHOOOOOOOOJJTJOHHHHHOJJJJJJHHHjK.",
    ".KjjHJOOOJJJJJJJHHHOOOOOOOOOJJJTOHHHHHJJJJJJHHHjjK.",
    ".KjjHJJOOJJJJJJJHHHOOOOOOOOOJJOTHHHHHOJJJJJHHHHjK..",
    "..KjHHJJOOJJJJJOHHHOOOOOOOOOJOOTHHHHOJJJJJHHHHjK...",
    "..KjjHJJOOOOJJJHHHHOOOOOOOOOOOOHHHHOOJJJJJHHHjjK...",
    "...KjHJJJOOHHHHHHHHOOOOOOOOOOOOHHHOOOJJJJHHHHjjK...",
    "...KjHHJJJOOHHHTTTTOOOOOOOOOOOHHHHHOJJJJJHHHjjjK...",
    "...KjjHJJJJOOOHTTTTTTTOOOOOOOOHHHHHHJJJJOHHHjjK....",
    "....KjHHJJJOOOOOOOTTTTOOOOOOOOOHHHHJJJJOHHHHjjK....",
    "....KjjHHHJJOOOOOOOOOOOOOOOOOOOHHHHJJOOJHHHHjjK....",
    "....KjjjHHHJJOOOJJOOOOOOOOOOOOOOHHJJOJJHHHHjjK.....",
    ".....KjjjHHHHJJJJJTTOOOOOOOOOOJJHJJJJHHHHjjjK......",
    "......KjjjHHHHHJJJJJTTTOOOJJJJJJJJJHHHHHjjjK.......",
    ".......KjjjHHHHHHJJJJJJJJJJJJJJJJHHHHHjjjKK........",
    "........KjjjHHHHHHHJJJJJJJHHHHHHHHHHjjjjK..........",
    ".........KjjjjHHHHHHHHHHHHHHHHHHjjjjjjjK...........",
    "..........KjjjjjjjHHHHHHHHHHHHjjjjjjKKK............",
    "...........KKKjjjjjjjHHHHHHHjjjjKKKK...............",
    "..............KKKKjjjjjjHHjjjjjK...................",
    "..................KKjjjjjjjjjKK....................",
    "....................KKKKKKKKK......................"
  ] };

  const join = { x: 20, y: 2, rows: [
    "....O..",
    "....OH.",
    "...OOH.",
    "...IIHH",
    "..HIIHH",
    "..OIIHH",
    "..OIIHH",
    ".HIIIHH",
    ".OIIOH.",
    "HOIIOH.",
    "HOIIOH.",
    "HOIIOH.",
    "HHOOOH.",
    "HHOOOH.",
    "HHOOOH.",
    ".HOOJHH",
    ".HTOJOH",
    ".HTOJOH",
    ".HTOJOH",
    ".HTOJOH",
    ".HTOJOH",
    ".HTOJHH",
    ".OTOJHH",
    ".OTOOH.",
    "HOTOOH.",
    "HOTOHH.",
    "HOTOHH.",
    "HOTOHH.",
    "HOTOHH.",
    "HOTOHH.",
    ".OOTHH.",
    ".HOTHH.",
    ".HOTOHH",
    ".HOTOHH",
    "..OTOHH",
    "..OTOHH",
    "..OTOHH",
    "..OTOHH",
    "..OTOHH",
    "..OOOH.",
    "..OOHH.",
    ".HOOHH.",
    ".HOHH..",
    ".HOHH..",
    ".HHHH..",
    ".HHH...",
    "..HH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 60;
    const roll = Math.sin(t * Math.PI / 30);
    const dx = Math.round(2 * roll);
    bend(nut, (j, y) => dx + (24 - y) * roll * .066);
    bend(join, (j, y) => dx + (24 - y) * roll * .066 + Math.sin(Math.PI * y / 50) * 1.5 * roll);
    if (roll > 0) span(13 + dx, 14, 3, "F");
    else span(32 + dx, 15, 2, "I");
    return canvas;
  };
})();
return walnut_16bit;
},
function(){
const coffeebean_16bit = (() => {
  // コーヒー豆　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#210f1e", j: "#341521", H: "#512027", J: "#733023",
    O: "#944329", T: "#c86835", I: "#ed9859", F: "#ffd99b"
  };

  const bean = { x: -2, y: -2, rows: [
    ".................................KKKKKK...............",
    "...........................KKKKKKKKKKKKKK.............",
    ".......................KKKKKKKKKKKjjjjKKKKK...........",
    ".....................KKKKKKKjjjjjjHHHjjjKKKKK.........",
    "...................KKKKKjjjjjHHHHJJJJJHjjjKKKK........",
    ".................KKKKKjjjHHJJJJJJJJJJJJJHjjjKKK.......",
    "...............KKKKKjjjHHJJJJOOOOOOOOOJJJHHjjKKK......",
    "..............KKKKjjjHHJJJOOOOOTTTTOOOOJJJJHjjKKK.....",
    ".............KKKjjjHHJJOOOTTTTTTTOOOOOOOJJHJHjjKKK....",
    "............KKKjjHHJJOOOTTTTTTTOOOOOOOOOOJjJJHjjKKK...",
    "...........KKKjjHJJOOOTTTTTTTOOOOOOOOOOOJHjJJHHjjKKK..",
    "..........KKKjHHJJOOTTTTTTTOOOOOOOOOOOOJJjjJJJHHjjKK..",
    ".........KKKjHHJJOTTTTTTTOOOOOOOOOOOOJJJHKjJJJJHHjKKK.",
    "........KKKHHHJOTTIITTTTOJOOOOOOOOOOJJJHjKHJJJJJHjjKK.",
    ".......KKKHHJJOTTIFITTTJJOOOOOOOOOOJJJHHKKHOJJJJHHjKK.",
    "......KKKHHJOOTTFFITTJJOOOOOOOOOOJJJJHHjKKHOOOOJJHjKK.",
    ".....KKKjHJOOTTFIITTOOOOOOOOOOOJJJJJHHHKKjOOOOOJJHjKKK",
    "....KKKjHJOOTTIIITOOOOOOOOOOJJJJJJJHHHjKKHOTTOOJJHjjKK",
    "....KKjHJJOOTIIIOOOOOOOOOOJJJJJJJHHHjjKKKOTTTOOJJHHjKK",
    "...KKKjHJOOTIIIOOOOOOOOOOJJJJJJHHHHjjKKKHOTTOOOOJHHjKK",
    "...KKjHJJOTTIIOOOOOOOOOOJJJJHHHHHjjKKKKHOTTTOOOOJHHjKK",
    "..KKKjHJOTTTTOOOOOOOOOOJJJHHHHjjjjKKKKHHTTTOOOOOJHHjKK",
    "..KKjHJOTTIITOOOOOOOOOJHHHjjjjjjKKKKKjHTTTOOOOOOJHjKKK",
    ".KKKHJJOOTIIOOOOOOOOJHHHjjjjKKKKKKKKjHOTTOOOOHHJJHjKK.",
    ".KKjHJOOOTIIOOOOOOOHHHjjKKKKKKKKKKKHOOTTTOOOOHHJHHjKK.",
    "KKKHJJOOOOTOOOOOOOHHHjKKKKKKKKKKKHHOOOTTOOOOHHHJHjjKK.",
    "KKjHJJOOOOOOOOOOOHHjjKKKKKKKKjHHHOOOOOOOOOOOHHJHHjKKK.",
    "KKjHJJOOOOOOOOOOHjjKKKKKKjjHHHTTTOOOOOOOOOOHHHHHjjKK..",
    "KKjHJJOOOOOOOOOHjjKKKKjHHHHTTTTTTOOOOOOOOOOHHJHHjjKK..",
    "KKjjHJOOOOOOOOHjjKKKHHHTTTTTTTTOOOOOOOOOOOHHHHHjjKKK..",
    "KKjjHJOOOOOOOHjKKKKHHTTTTTTTOOOOOOOOOOOOOJHHHHjjjKK...",
    "KKKjHJJOOOOOHjKKKKHHHTTTJOOOOOOOOOOOOOOJJJJHHjjjKKK...",
    ".KKjHJJJOOOHjKKKjHHHJJJJJOOOOOOOOOOOOJJJJJJHjjjKKK....",
    ".KKjHJJJJOHHKKKjjHHJJJJJOOOOOOOOOOOJJJJJJJHHjjKKK.....",
    ".KKjjHJJJJHjKKjjHHHJJJJOOOOOOOOOOJJJJJJJJHHjjjKK......",
    ".KKjjHJJJHjKKjjHHHJJJOOOOOOOOOOJJJJJJJJHHHjjjKKK......",
    ".KKKjjHJHjKKjjHHHJJJOOOOOOOOOOJJJJJJJHHHHjjjKKK.......",
    "..KKjjHHjKKjjHHHJJOOOOOOOOOOJJJJJJJJHHHHjjjKKK........",
    "..KKKjHjjKHHHHHJOOOOOOOOOOJJJJJJJJHHHHjjjKKKK.........",
    "...KKKjHKJJJJJJOOOOOOOOOJJJJJJJJHHHHjjjjKKKK..........",
    "....KKjKHHJJJJJJJJOOOOJJJJJJJJHHHHjjjjjKKK............",
    "....KKKjjHHHHJJJJJJJJJJJJJHHHHHHjjjjjKKKK.............",
    ".....KKKjjjHHHHHHJJJJJHHHHHHHHjjjjjKKKKK..............",
    "......KKKKjjjHHHHHHHHHHHHHjjjjjjKKKKKK................",
    ".......KKKKKjjjHHHHHjjjjjjjjjjKKKKKK..................",
    ".........KKKKKjjjjjjjjjjjjjKKKKKK.....................",
    "...........KKKKKKKKKKKKKKKKKKKK.......................",
    ".............KKKKKKKKKKKKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll = Math.sin(t * Math.PI / 28);
    const gloss = (t + 6) % 56;
    bean.rows.forEach((row, j) => {
      const y = bean.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = bean.x + i;
        let color = row[i];
        const d = x + 8 - gloss;
        if (y > 12 && y < 34 && Math.abs(d) < 3 && color === "T") color = "I";
        dot(x, y + Math.round((x - 25) * .09 * roll), color);
      }
    });
    return canvas;
  };
})();
return coffeebean_16bit;
},
function(){
const chikuwa_16bit = (() => {
  // ちくわ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#70301c", J: "#aa4920",
    O: "#d46b22", T: "#f39838", I: "#ffd893", F: "#fff1c9"
  };

  const cake = { x: -1, y: -1, rows: [
    ".......................................KK............",
    "....................................KKKJJKK..........",
    "..................................KKJJJIIIIK.........",
    ".................................KJIIIIIIIIIK........",
    "................................KJWWWWWFFFIIIKK......",
    "...............................KJWWWWWFFFFFIIIIK.....",
    "............................KKKIWWWWWFFFFFFFIIIIK....",
    "...........................KHHIWWWWWWFFFFFFFFIIIIK...",
    "..........................KHHJHHHWWWFFFFFFFFFFIIIK...",
    ".........................KHJOJJJHHWFFFFFFFFFFFFIIIK..",
    "........................KHJOOTOJJHHFFFFFFFFFFFFFIIJK.",
    "......................KKHOOTIITTOJJHFFFFFFFFFFFFFIJK.",
    ".....................KHHOOIIIIITTTOJJFFFFFFFFFFFFIJJK",
    "....................KHJOOTTIIIITTTTTJJFFFFFFFFFFIIIJK",
    "..................KKHJOTTTTIIJJJJTTOJJJFFFFFFFFFIIIK.",
    ".................KHHOOTTTTTJJJJJJJJOOJJFFFFFFFFIIIJK.",
    "................KHHOOTTTTTJJJJJJJJOOOJJJFFFFFFFIIIK..",
    "................KHOOTTTTTTTJJJJJJOOOOOJJJFFFFFIIIJK..",
    "...............KHJOTTFITTTTTJJJJOOOOOOJJJHFFFFIIIK...",
    "...............KHOTTFIITTTTTTTTOOOOOOOOJJJHFFIIIK....",
    ".............KKHJTTFIITTTTTTTTOOTOOOOOOJJJHHIIIK.....",
    "...........KKHHJTTIIITTTTTTTTOOTTOOOOOJJJJJHIIK......",
    "..........KHHHJTTIIITTTTTTTOOITTHOOOOJJJJJHHIK.......",
    ".........KHHJOTTTIITTTJJTOOOITTTHHOOJJJJJJHKK........",
    "........KHHJOITTTTTTJJTOOOOITTTOOOOJJJJJJHHK.........",
    ".......KHHJOIIITTIITTTOOOOITTTOOOOJJJJJJHHHK.........",
    "......KHJOOIIIIIIIITTOOOOOTTTOOOOJOOJJJHHHK..........",
    ".....KHJOOIIIIIIIITTTOOOOOTTOOOOOOJJJHHHKK...........",
    ".....KHOOIIIIIIIIITTTJJJJOOOOOOJJJJJHHHK.............",
    "....KIFHIIIJJIIIITTTJJJJJOOOOOJJJJJHHKK..............",
    "...KIFWHOIIJJIIIITTJJJJJOOOOJJJJJHHHK................",
    "..KIIWWHJOIIIIIIITJJJJJJOOJJJJJJHHHHK................",
    "..KIWWWHHJOOOTIIIOJJJJJOJJJJJJJHHHHK.................",
    ".KIFWWWWHJOOOOOOOJJJJJJJJJJJJHHHHHK..................",
    ".KIWWWWWHHJOOOOOJJJJJJJJJJJHHHHHHK...................",
    "KIWWWWWWHHJOOOOJJJJJOJTJJJHHHHHKK....................",
    "KIWWWWWWWHHJOOOOOJJOJTJJJHHHHKK......................",
    ".KIWWWWWWWHHJJJOOOOJTJJJHHHKK........................",
    ".KIWWWWWWWWHJJJJJJJTJJJHHHK..........................",
    ".KIIWWWWWWFFFJJJJJTJJJHHHK...........................",
    "..KIFWWWWFFFFFHJJJJJJHHHK............................",
    "..KIIFFFFFFFFFFHHHJJHHHK.............................",
    "..KJIFFFFFFFFFFFFHHHHHK..............................",
    "...KJIFFFFFFFFFFIIIHHK...............................",
    "...KJJIFFFFFFFIIIIJJK................................",
    "....KJJIIIFFIIIIIJKK.................................",
    ".....KJJIIIIIIIIJK...................................",
    "......KKJIIIIJJJK....................................",
    "........KJJJJJJK.....................................",
    ".........KKKKKK......................................"
  ] };

  const cut = { x: 31, y: -1, rows: [
    ".......KKK............",
    "...KKKKTTTKK..........",
    "..KTTIFFFIITKK........",
    ".KTTIFFWWFFFFTKK......",
    ".KTFFWWWWWWWFFTTK.....",
    "KTFWWWWWWWWFFFFTTK....",
    "KTFWWWWTTTTTTFFFIK....",
    "KTTFWWWTJJJJJTFFFIK...",
    "KTTFWWTTJJJJJJTFFFTK..",
    ".KTIWWTTJJJJJJHTFFIK..",
    ".KTIFWWTHJJJJJJHTFITK.",
    ".KTTIWFTHHHHHHHHTFFIK.",
    ".KTTIFFFTHHHHHHHTFFIK.",
    "..KTIIFFFTHHHHHHTFFITK",
    "...KTIIIFFFTHHTTTFFITK",
    "...KTTIIIFFFFTTFFFITTK",
    "....KTTIIIFFFFFFFFITK.",
    ".....KTTIIIIFFFFFIITK.",
    "......KTTTIIIIIIIITK..",
    ".......KKTTTTIIITTK...",
    ".........KKTTTTKKK....",
    "...........KKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const swing = Math.sin(t * Math.PI / 28);
    cake.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cake.x + i;
        dot(x, cake.y + j + Math.round(Math.sin(x * .073) * swing * 2.3), row[i]);
      }
    });
    bend(cut, (j, y) => (y - 11) * swing * .15);
    return canvas;
  };
})();
return chikuwa_16bit;
},
function(){
const narutomaki_16bit = (() => {
  // なると巻き　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", S: "#ae7593", A: "#dba1aa", C: "#ffe2dc",
    W: "#fffcee", r: "#f54074", p: "#ff7995"
  };

  const slice = { x: -2, y: -2, rows: [
    "....................KKKKK...KKKKK....................",
    "..................KKKKKKKKKKKKKKKKK..................",
    ".................KKKKWWWKKKKKWWWKKKK.................",
    "................KKKWWWWWWWKWWWWWWWKKK................",
    "............KKKKKKWWWWWWWWWWWWWWWWWKKKKKK............",
    "..........KKKKKKKKWWWWWWWWWWWWWWWWWKKKKKKKK..........",
    ".........KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK.........",
    "........KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK........",
    "........KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK........",
    ".......KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.......",
    ".......KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK.......",
    ".....KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK.....",
    "....KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK....",
    "...KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK...",
    "...KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK...",
    "..KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK..",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK..",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK..",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK..",
    "..KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAKK..",
    "..KKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK.",
    "KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAKK",
    "KKSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK",
    "KKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASKK",
    "KKKSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASKKK",
    ".KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSKK.",
    ".KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKKK.",
    "..KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK..",
    "..KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAKK..",
    "..KKACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAKK..",
    "..KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKK..",
    "..KKSAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAASKK..",
    "..KKKSAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAASKKK..",
    "...KKSSSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASSSKK...",
    "...KKKSSSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASSSKKK...",
    "....KKKKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKKK....",
    ".....KKKKSACCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCASKKKK.....",
    ".......KKSAAACCCACWWWWWWWWWWWWWWWWWCACCCAAASKK.......",
    ".......KKKSAAAAAAACWWWWWWWCWWWWWWWCAAAAAAASKKK.......",
    "........KKSSSAAASACCCWWWCCCCCWWWCCCASAAASSSKK........",
    "........KKKSSSSSSSACCCCCCCACCCCCCCASSSSSSSKKK........",
    ".........KKKKSSSKSAAACCCAAAAACCCAAASKSSSKKKK.........",
    "..........KKKKKKKKSAAAAAAASAAAAAAASKKKKKKKK..........",
    "............KKKKKKSSSAAASSSSSAAASSSKKKKKK............",
    "................KKKSSSSSSSKSSSSSSSKKK................",
    ".................KKKKSSSKKKKKSSSKKKK.................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "....................KKKKK...KKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 56;
    const bounce = pulse(t, 4, 10, 12, 18) - .72 * pulse(t, 18, 23, 25, 31) + .42 * pulse(t, 31, 34, 35, 41);
    const sx = 1 + bounce * .055, sy = 1 - bounce * .085;
    stretch(slice, 24, 48, sx, sy);
    const spin = .3 * bounce - 1.12;
    const cy = 48 - 25 * sy;
    for (let y = Math.floor(cy - 22); y <= cy + 22; y++) {
      for (let x = 2; x <= 46; x++) {
        const u = (x - 24) / sx, v = (y - cy) / (.95 * sy);
        const r = Math.hypot(u, v);
        const a = Math.atan2(v, u) - spin;
        for (let turn = -1; turn <= 2; turn++) {
          const angle = a + turn * 2 * Math.PI;
          const d = r - angle * 1.43;
          if (r < 1.8 || (angle >= 0 && angle < 12.9 && Math.abs(d) <= 2.15)) {
            dot(x, y, d < -.85 && r > 2 ? "r" : "p");
          }
        }
      }
    }
    return canvas;
  };
})();
return narutomaki_16bit;
},
function(){
const noriroll_16bit = (() => {
  // 海苔巻き　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#1d3032", B: "#31514b", S: "#547566",
    A: "#aba3b1", C: "#e6e1da", W: "#fffefa", M: "#7e1933",
    R: "#f43c49", P: "#fc9373", H: "#77422d", O: "#d58a4e",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#263c3d"
  };

  const nori = { x: -2, y: 8, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDQQDDKKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDQQQQDDKKK",
    "KKKDBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDQQQQQQQDDKKK",
    "KKKDBAASSBDDDDDDDDDDDDDDDDDDDDDDDDDDDQQQQQQQQQDDKKK",
    "KKKDBAASSSSBBDDDDDDDDDDDDDDDDDDDDDDQQQQQQQQQQQDDKKK",
    "KKKDBAAASSSBBBBBBDDDDDDDDDDDDDDDDDDQQQQQQQQQQQDDKKK",
    "KKKDBBAASSSBBBBBBBBDDDDDDDDDDDDDDDDQQQQQQQQQQQDDKKK",
    ".KKKBBAASSSBBBBBBBBKKKKKKKDDDDDDDDDQQQQQQQQQQQDDKKK",
    ".KKKBBBSSSBBBBBBBBDKKKKKKKDDDDDDDDDDQQQQQQQQQQDDKKK",
    ".KKKDBBSSSBBBBBBBBDKKKKKKDDDDDDDDDDDQQQQQQQQQQDDKKK",
    ".KKKDBBSSSBBBBBBBDDKKKKKKDDDDDDDDDDDQQQSSQQQQQDDKKK",
    ".KKKDBBSSSSBBBBBBDDKKKKKDDDDQDDDDDDDQQQSSQQQQQDDKKK",
    ".KKKDBBSSSSBBBBBBBDDKKKKDDDDQDDDDDDDQQQSSQQQQQDDKKK",
    ".KKKDBBSSSSSBBBBBBDDKKKDDDDDQDDDDDDDQQQSSQQQQQDDKKK",
    ".KKKDBBBSSSSBBBBBBDDKKKDDDDDQDDDDDDDQQQSSQQQQDDDKKK",
    ".KKKDBBBSSSBBBBBBBBDKKKKDDDDQDDDDDDDQQQSSQQQQDDDKKK",
    ".KKKDBBBBSSBBBBBBBBDKKKKDDDQDDDDDDDDDQQSSQQQDDDKKKK",
    ".KKKDDBBBSBBBBBBBBBDKKKKDDDQDDDDDDDDDQQQQQQDDDKKKK.",
    ".KKKKDDBBBBBSBBBBBDDKKKKDDDQDDDDDDDDDQQQQDDDDKKKKK.",
    "..KKKKDBBBBBBSBBBBDDKKKKKDDQDDDDDDDDDQQDDDDDKKKKK..",
    "...KKKKKBBBBBBSBBBDDKKKKKDDDDDDDDDDDDDDDDDDKKKKK...",
    "....KKKKKDBBBBBBBBDDKKKKDDDDDDDDDDDDDDDDDDKKKKKK...",
    ".....KKKKKDDBBBBBDDDKKKDDDDDDDDDDDDDDDDDKKKKKKK....",
    "......KKKKKKDDDBBDDDKDDDDDDDDDDDDDDDDDKKKKKKKK.....",
    ".......KKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKK......",
    "........KKKKKKKKKKKKKDDDDDDDDDKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKK...................."
  ] };

  const rice = { x: -1, y: -1, rows: [
    "....................KKKKKKKKK....................",
    "...............KKKKKBBBBBBBBBKKKKK...............",
    "............KKKBBBBBWWWWWWWCABBBBBKKK............",
    "..........KKBBWWWWWWWWWWWWWWWWWWWCBBBKK..........",
    "........KKBBWWWWWWWWWWWWWWWWWWWWWWWCCBBKK........",
    ".......KBWWWWWWWWCCWWWAAAAAAAWWWWWWWWWCBBK.......",
    ".....KKBWWWWWWWWWCCAAAHHHHHAAAACCCWWWWWCABKK.....",
    "....KKBWWWWWWWWWAAHHHHOOOHVVVHHCCCCCWWWWCCBKK....",
    "...KKBWWWCCCWWWAHHGGGGGVVLLLLLVHHCCCWWWWWCCBKK...",
    "..KKBWWWWWWWWWAHHGGYYGGVVLLLLLLLVHAAAWWWWWCABKK..",
    "..KBAWWWWWWWWAHOGYYYYGGGVLLLLLLLLVVAAAWWWWCCABK..",
    ".KKBWWWWWWWWWCOGYYYYGGGGVLLLLLLLVVVCAACCCWWCABKK.",
    ".KKBWWWWWWWWAHHOYYGGGGGGOVVLRRRRMMVHAACCCWWCCBKK.",
    "KKBAWWWWWWWWCHHHOGGNNNNRRRRRPPRRMMHHCAAWWWWCCABKK",
    "KKBACWWWWWWWCHHNNUUUUUNRRPPPRRRRRMMHAAAWWWCCCABKK",
    "KKBAAWWWWWWWCCHNNUUUUUUMRRRRRRRRRMMCCAWWWWCCAABKK",
    "KKKBACWWWWWWWCHHNUUUUUUNRRRRRRRRMMHCAAWWWCCCABKKK",
    "KKKBAACWWWWWWCCHNNUUUUUUMMRRRRMMMHCCAWWWCCCAABKKK",
    ".KKBAACCWWWWAAACHNNNUUNNMMMMMMMHHWWWWWWCCCCAABKK.",
    ".KKKBAACCWWWWWWWWCHNNNNNHHHHHHHCCWWWWWCCCCAABKKK.",
    "..KKKBAAACCCWWWWWCCCCCHHHHHCCCCCCWWCCCCCAAABKKK..",
    "..KKKKBAAACCCCWWWWCCCCCCCCCCCCCWWCCCCCCAAABKKKK..",
    "...KKKKBAAAACCCCCCCCWWCWWWWCCCCCCCCCCAAAABKKKK...",
    "....KKKKBBAAAAACCCCAAACWWWWCCCCCCCAAAAABBKKKK....",
    ".....KKKKKBBAAAAAAAAACCCCCCCAAAAAAAAABBKKKKK.....",
    ".......KKKKKBBBAAAAAAAAAAAAAAAAAAABBBKKKKK.......",
    "........KKKKKKKBBBBBAAAAAAAAABBBBBKKKKKKK........",
    "..........KKKKKKKKKKBBBBBBBBBKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 56;
    const lift = pulse(t, 5, 12, 14, 21);
    const impact = pulse(t, 20, 23, 24, 29) - .38 * pulse(t, 29, 32, 33, 39);
    const dy = -Math.round(lift * (2 + 2 * lift));
    const sx = 1 + impact * .075, sy = 1 - impact * .14;
    stretch(nori, 23, 46, sx, sy, 0, dy);
    stretch(rice, 23, 46, sx, sy, 0, dy - Math.round(1.3 * pulse(t, 29, 32, 34, 40)));
    return canvas;
  };
})();
return noriroll_16bit;
},
function(){
const inarisushi_16bit = (() => {
  // いなり寿司　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", H: "#792e22", J: "#ae4919",
    O: "#d56318", T: "#e9841b", G: "#fba237", I: "#fec563",
    F: "#fff3bc"
  };

  const tofu = { x: -2, y: -2, rows: [
    ".................................KKKKKKKKKK............",
    "...............................KKKKKKKKKKKKKK..........",
    ".............................KKKKKHHHHHHHHKKKK.........",
    "...........................KKKKKHHHHJJJHHHHHKKK........",
    ".........................KKKKKHHHHJOTTOOOOOHHKKKK......",
    ".......................KKKKKHHHHJOTTTTTTTTOOHHKKKK.....",
    ".....................KKKKKHHHHJOTTGGGGGGGGGTOHHHKKK....",
    "....................KKKKHHHHJOTTGGGGGGGGGOGGTOOHHKK....",
    "..................KKKKHHHHJOTTGIIIIIIGGGGOGGGTOOHKKK...",
    ".................KKKKHHHJOTTGIIIIIIIGGGGOGGGJGTOOHKK...",
    "................KKKHHHJOTTGIIIIIIIIGGGGGOGGGJJGTOHKKK..",
    "..............KKKKHHJOTTGIIIFIIIIGGGGGGOOGGGJJJTTJHKK..",
    ".............KKKKHHJOTTGIIFFIIIIGGGGGGGGGOOOGJJJTJHKK..",
    "...........KKKKHHJOTTGGIIFIIIIIGGGGGGGGGGGGGGJJJOJHKKK.",
    ".........KKKKKHHOTIIIIIIIIIIIGGGGGTTTTGGGGGGTJJTOOJHKK.",
    ".......KKKKKHHJTIIFFIIIOOIIGGGTTTTTTTTGGGGGJJJJTOOJHKK.",
    ".....KKKKKHHJTTIFFFFIIIIIGGGGGTTTTTGGGGGGGJJJJTOJOJHKK.",
    "....KKKKHHJTTIFFFFFIIIIGGGGGGGGGGGGGITTTTTJJJTTJJOJHKK.",
    "...KKKHHJOTIIIFFFGGGGGGGGGGGGOOGTTIITTTTTJJTTTJJOOJHKK.",
    "...KKHHJOTIIIIIIGGGGGGGGGGGGGOOTIITTTTTTTTTTTJJJOJJHKKK",
    "..KKKHJOTGGIIIIGGGGGGGGOOOGGOOOTTTTTTTTTTTTTJJJJOJJJHKK",
    "..KKHHTGGGIIGIGGGGGOOOOOOOTTOOTTTTTTTTTTTJOJJJJOJJJJHKK",
    ".KKKHTGGIIGGGGGGOOOOOOOOTTTOOOTTTTTTTTJJOOJJJJJJJJJJHKK",
    ".KKHTTTGGGGGGGGGOOOOTGGGTTTOOTTTTTJJTTJOOOJJJJJJJJJHHKK",
    "KKKOTTTGGGGGGGGGOTTGGGGGTTTOOTTTTTTTTOOOOJJJJOJJJJHHHKK",
    "KKHHOTTTGGGGGGTOTTTGGGTTTTTTTTTTTTTTOOOOJJJOOJJJJJHHKKK",
    "KKHJOTTTTTTTTTJOTTTTTTTTTITTTTTTTTOOOOOOJJOOJJJJJHHKKK.",
    "KKHJJOJTTTTTTTTJTTTTTTTTITTTTTTOOOOOOOOJJJJJJJJJHHHKK..",
    "KKHHJOJJTTTTTTTTJJTTTTTTTTTTTOOOOOOOJJJJJJJJJJJHHHKKK..",
    "KKKHJJTJJTTTTTTTTTJTTTTTTTTOOOOOOOOJJJJJJJJJJHHHHKKK...",
    ".KKHJHOJJJTTTTTTTTTTTTTTOJOOOOJJOOJJJJJJJJJJHHHHKKK....",
    ".KKHHHHTTTJTTTTTTTTTTTOOOJOOJJJJOOJJJJJJJJHHHHKKKK.....",
    ".KKHHJHHTITTJTTTTTOOOOOOJOJJJJJOOJJJJJJJHHHHKKKKK......",
    ".KKKHJHTTTIITTOOOOOOOOOOJJJJJOOJJJJJJJJHHHHKKKK........",
    "..KKHJHHTTTTITTTOOOOOOJJJJJOOJJJJJJJJHHHHKKKK..........",
    "..KKKHJHHHTTTTTTTTJJOOJJJOJJJJJJJJJHHHHKKKKK...........",
    "...KKHJJHHHHHTTTTTTJJJOOJJJJJJJJJHHHHKKKKK.............",
    "...KKKHJJHHHHHHHHTTJJJJJJJJJJJJHHHHKKKKK...............",
    "....KKHHHJJHHHHHHHHJJJJJJJJJJHHHHKKKKK.................",
    "....KKKHHHJJJJHHJJJJJJJJJJHHHHHKKKKK...................",
    ".....KKKKHHHJJJJJJJJJJJJHHHHHKKKKK.....................",
    "......KKKKHHHHHHJJJJJJHHHHKKKKKK.......................",
    "........KKKKHHHHHHHHHHHHKKKKKK.........................",
    ".........KKKKKKKHHHHHHKKKKK............................",
    "...........KKKKKKKKKKKKKK..............................",
    "...............KKKKKKKK................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const dent = pulse(t, 6, 15, 18, 29) - .4 * pulse(t, 29, 34, 35, 44);
    for (let i = 0; i < tofu.rows[0].length; i++) {
      const x = tofu.x + i;
      const lift = Math.max(0, 1 - Math.abs(x - 25) / 22);
      const scale = 1 - .17 * dent * lift;
      const glow = t - 22 - x / 2;
      for (let y = tofu.y - 3; y < tofu.y + tofu.rows.length; y++) {
        const source = y >= 32 ? y : 32 + Math.round((y - 32) / scale);
        const row = tofu.rows[source - tofu.y];
        if (!row) continue;
        const c = row[i];
        dot(x, y, glow > 0 && glow < 4 && c === "I" ? "W" : c);
      }
    }
    return canvas;
  };
})();
return inarisushi_16bit;
}
]);
