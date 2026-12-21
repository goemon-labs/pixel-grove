window.pixelBatch("2151-16bit",[
function(){
const shisoleaf_16bit = (() => {
  // シソ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", Y: "#d4f886", V: "#174327", N: "#217b3a",
    U: "#51b231", L: "#9ed94b"
  };

  const leaf = { x: -26, y: -25, rows: [
    "........................................KKKKKKKKKK.",
    "...............................KKKKKKKKKKKKKKKKKKKK",
    "..............................KKKKKKKKKKKVVVVVVVVKK",
    ".......................KKKKKKKKKVVVVVVVVVNNNNNNNVKK",
    "......................KKKKKKKKKKKVNNNNNNNNNNNNNNVKK",
    "......................KKVVVVVKKKKVNNNNNNNNNUULNVKKK",
    ".....................KKKKVNNNNNVVVVNNNNNUUUULNNVKK.",
    "................KKKKKKKKKVVNNNNNNNNNUUUUUUULNNNVKK.",
    "...............KKKKKKKVVVVVNNNNNNNUUUUUUUULNNNVVKK.",
    "...............KKVVVNNNNNNNNNNNNNNUUUUUULLNNNNVVKK.",
    ".............KKKKKVVVNNNNNNNNNLLLNNULUULLLNNNNVVKK.",
    "..........KKKKKKKKVVVNUUUUUUUNNNNNNULULLLLNNNVVKKKK",
    ".........KKKKKVVVVNNNNNUUUUUUUUUUUULULLLLNNNNVVKVKK",
    ".........KKVVNNNNNNNNNNUUUUULUUUUUULLLLLNNNNNNNVVKK",
    ".........KKKVVNNNNNNNNNNUUUULUUUUUULLLLNNNNNNNVVKKK",
    "........KKKKKVVNNNNNNNNNNUUULUUUUULLLLNNNNNNNNVVKK.",
    ".....KKKKKKKKVVVNNNNNNNNNNUULUUUUNLLLNNNNNNNNVVKKK.",
    "....KKKKKVVVVVNNUUUUUUNNNNUULUUUNLLLNNNNNNNNNVVKK..",
    "....KKVVVNNNNNNNNUUULUUUUUUULUUNLLLNNNNNNNNNVVKKK..",
    "....KKKVVVNNNNNNNNUULUUUUUULUUNLLLNNNNUUUNNNVVKKKK.",
    ".....KKKKVVNNNNNNNNULUUUUUULUNLLLNUUUUUUNNNVVKVVKK.",
    "...KKKKKVVVVVNNNYYYNLUUUUUULNLLLUUUUUUUNNNNVVVVVKK.",
    "..KKKKVVVVVNNNNNNNNULUUUUUNLLLLUUUUULLLNNNNNNVVKKK.",
    ".KKKVVVVVNNNNUUUUUUULUUUUNNLLLULLLLLNNNNNNNNVVVKK..",
    ".KKVVVVNNLLUUUUUUUUUULUUNNLLLLLUUUUUUNNNNNNNVVKKK..",
    ".KKKVVVVNNNLLLUUUUUUULUNNLLLUUUUUUUUUUUNNNNVVVKK...",
    "..KKKKVVVVNNNLUUUUUUULNNLLLUUUUUUUUUUUUUNNNVVKKK...",
    "..KKKKVVNNNNNNLUUUUUULNLLLUUUUUUUUUUUNNNNNVVVKKKK..",
    ".KKKVVVNNNNNNNLUUUUUNLLLLUUUUUUUNNNNNNNNNNVVVVVKK..",
    "KKKVVNNNNUUUUULUUUUNNLLLUUNNNLLLLLLNNNNNNNNVVVKKK..",
    "KKVVNNUUUUUUUUULUUNNLLLLLLLLLNNNNNNNNNNNNNVVVKKK...",
    "KKKKVVVUUUUUUUULNNYLLLNNNNNNNNNNNNNNNNNNNVVVKKK....",
    ".KKKKVVVUUUUUUULNYLLLNNUUUUUUUUUUUUUNNNNVVVKKK.....",
    "..KKVVVVNUUUUUNLYLLLNNUUUUUUUUUUUUUNNNNVVVKKK......",
    ".KKKVVVNNNUUUNNYLLLNNUUUUUUUUUUUUNNNNNVVVVKKKK.....",
    ".KKVVVVVNNNUNNYLLLLLLLLLUUUUUUUNNNNNNNNNVVVVKK.....",
    ".KKKKKKKVNNNNNLLLNNUUUUULLLLLLLUNNNNNNVVVVKKKK.....",
    "..KKKKKVVVVNNLLLNNUUUUUUUUUUUUUUUUNVVVVVKKKKK......",
    ".....KKVVVVVLLLNNUUUUUUUUUUUUNNNVVVVVKKKKKK........",
    ".....KKKKKVLLLNNUUUUUNNNNNNNNNNNVVVVVVKKK..........",
    "......KKKKULLVVNNNNNNNNNNNNNNNNNNVVVVVVKK..........",
    "......KKKUUUVVVVNNNNNVVVVVVVVVVVVVVKKKKKK..........",
    ".....KKKUUUVVVVVVNNNNVVVVVVVVVVKKKKKKKKK...........",
    "....KKKUUUVVVVVKKVVNVVVVVVVVVVVKKKKK...............",
    "...KKKUUUVVKKKKKKKVVVVVKKKKVVVVKK..................",
    "..KKKUUUVVKKKKKKKKVVVVKKKKKKKKKKK..................",
    ".KKKUUUVVKKK....KKKVKKKK..KKKKKK...................",
    ".KKUUUVVKKK......KKKKKK............................",
    ".KKUUVVKKK........KKK..............................",
    ".KKVVVKKK..........................................",
    ".KKKKKKK...........................................",
    "..KKKKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    leaf.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = leaf.x + i;
        const lift = (x + 25) / 49;
        const offset = 2.5 * Math.sin(phase) + 1.5 * Math.sin(x * .24 - phase * 2);
        dot(x, leaf.y + j - Math.round(lift * offset), row[i]);
      }
    });
    return canvas;
  };
})();
return shisoleaf_16bit;
},
function(){
const chives_16bit = (() => {
  // ニラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", J: "#a64e29", I: "#ffda94",
    F: "#fff2cf", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58"
  };

  const rear = { x: -19, y: -24, rows: [
    "..K.......................KKKK...........",
    ".KVK....................KKVVVVKKKKKK.....",
    ".KVK..................KKVVVVUUUUUVVVKKKK.",
    ".KVVK...............KKVVVUUUUUUUUUUUUUVVK",
    ".KNVK.............KKVUUUUUUUUUUUUUUVVVKK.",
    ".KNVK............KVUUUUUUUUUUVVVVVKKKK...",
    "KVNVVK..........KVUUUUUUUVVVVVKKKK.......",
    "KVNNVK..........KVUUUUUUVVVVKK...........",
    "KVNNVK.........KVUUUUUUVVVVK.............",
    "KVNNVK.........KVUUUUNVVVVK..............",
    "KVNNVVK.......KVUUUUNNVVVK...............",
    "KVNNNVK.......KUUUUNNVVKK................",
    "KVNNNVK......KVUUUNNNVK..................",
    "KVNNNVK......KUUUNNNNK...................",
    "KVNNNVK.....KVUUUNNNNK...................",
    "KVNNNVK.....KVUUUNNNVK...................",
    "KVNNNNK.....KVUUNNNNVK...................",
    "KVNNNNVK....KUUUNNNNK....................",
    "KVNNNNVK...KVUUUNNNNK....................",
    "KVNNNNNK...KVUUUNNNVK....................",
    "KVNNNNNK...KVUUNNNNVK....................",
    "KVNNNNNNK..KVUUNNNNVK....................",
    "KVVNNNNNK..KVUUNNNNVK....................",
    "KVVNNNNNNK.KVUUNNNVK.....................",
    "KVVVNNNNNKKVUUUNNNVK.....................",
    ".KVVNNNNNNKVUUNNNNVK.....................",
    ".KVVVNNNNNKVUUNNNNVK.....................",
    "..KVVNNNNNNVUUNNNNVK.....................",
    "..KVVVNNNNNVUUNNNVVK.....................",
    "..KVVVNNNNNVUNNNNVK......................",
    "...KVVVNNNVUUNNNNVK......................",
    "...KVVVNNNVUUNNNNVK......................",
    "....KVVVNNVUVNNNNVK......................",
    "....KVVVNNVUNNNNVVK......................",
    "....KVVVVNVVNNNNVVK......................",
    ".....KVVVNVVNNNNVK.......................",
    ".....KVVVVVVVNNNVK.......................",
    "......KVVVVVVNNVVK.......................",
    "......KVVVVVVVNVVK.......................",
    "......KVVVVVVVNKK........................",
    ".......KVVVVVVK..........................",
    ".......KVVVVVK...........................",
    "........KVVKK............................",
    "........KVK..............................",
    ".........K..............................."
  ] };

  const middle = { x: -15, y: -26, rows: [
    "...........K............................",
    "..........KVK...........................",
    ".........KVVK...........................",
    "........KVUK............................",
    ".......KVUUK............................",
    "......KVUUVK............................",
    ".....KVUUUK.............................",
    "....KVUUUVK.............................",
    "...KVUUUUVK.............................",
    "...KVUUUUK..............................",
    "..KVUUUUVK..............................",
    "..KVUUUUVK................KKK...........",
    "..KVUUUVVK............KKKKNNNKKK........",
    "..KVUUUVVK..........KKNNNNLLLNNNKK......",
    ".KVUUUVVVK.........KNNLLLLLLLLLNNNK.....",
    ".KVUUUVVVK........KNLLLLLLLLLLLLLNNK....",
    ".KVUUUVVVK.......KNLLLLLNNNNNLLLLLLNK...",
    "KVUUUUVVVK.......KNLLLLNNNNNNNNNNNNNNK..",
    "KVUUUUUVVK......KNLLLNNNNNNKKKNNNNNNNK..",
    "KVUUUUUVVK.....KNLLLNNNNKKK...KKKNNNNNK.",
    "KVUUUUUVVK....KNLLLLNNNK.........KKKKNNK",
    ".KVUUUUVVVK...KNLLLNNNK..............KK.",
    ".KVUUUUVVVK..KNLLLLNNK..................",
    ".KVUUUUUVVK..KNLLLNNNK..................",
    ".KVUUUUUVVK..KLLLLNNK...................",
    "..KVUUUUVVVKKNLLLNNNK...................",
    "..KVUUUUUVVKKNLLLNNK....................",
    "..KVUUUUUVVKKNLLNNNK....................",
    "..KVUUUUUVVVNLLLNNK.....................",
    "...KUUUUUVVVNLLNNNK.....................",
    "...KVUUUUUVNNLLNNK......................",
    "...KVUUUUUVNLLNNNK......................",
    "...KVUUUUUVNLLNNNK......................",
    "....KUUUUUNNLNNNK.......................",
    "....KVUUUUNNLNNNK.......................",
    "....KVUUUUNLNNNK........................",
    "....KVUUVNNLNNNK........................",
    ".....KVVVNNNNNK.........................",
    ".....KVVVNNNNNK.........................",
    ".....KVVVVNNNK..........................",
    ".....KVVVVNNNK..........................",
    "......KVVVKNK...........................",
    "......KVVKKNK...........................",
    "......KVK..K............................",
    ".......K................................"
  ] };

  const front = { x: -15, y: -13, rows: [
    "................KK...................",
    "..............KKNNK..................",
    "............KKNNNNK..................",
    "...........KNNNNNK...................",
    "...........KLNNNNK...................",
    "..........KNLNNNNK...................",
    "..........KLLNNNNK...................",
    ".........KNLLNNNK....................",
    ".........KLLLNNNK....................",
    "........KNLLNNNNK........KK..........",
    "........KLLLNNNNK......KKUUKKKK......",
    "........KLLLNNNK.....KKUUUUUUUUKK....",
    ".......KNLLLNNNK...KKUUUUUUUUUUUUK...",
    ".......KNLLLNNNK..KUUULLUUUUUUUUUUK..",
    ".......KLLLLNNNK.KUUULLLUUUUUUUUUUK..",
    ".......KLLLLNNK.KUUULLLUUUUKKUUUUUUK.",
    ".......KLLLLNNK.KUULLLUUUKK..KKUUUUK.",
    "....KKKNLLLNNNKKUUULLUUKK......KKKUUK",
    "...KNNKNLLLNNNKUUULLLKK...........KK.",
    "...KNNKNLLLNNNKUULLLUK...............",
    ".K.KNNKLLLLNNKUULLLUK................",
    "KLKKNNKLLLNNNUULLLUK.................",
    "KLLKNNKLLLNNNUULLUK..................",
    "KLLLNNNLLLNNUUUUUUK..................",
    "KLLLNNNLLLNUULUUUK...................",
    "KLLLNNLLLLLULLUUK....................",
    ".KLLNNLLLLLULLIK.....................",
    ".KLLLLLLLLLLLLIK.....................",
    ".KLLLLLLWLLLLIK......................",
    ".KLFLLLLWLLLLIK......................",
    "KILFLFIWWLLLLIK......................",
    "KILFLFIWWIIIIK.......................",
    "KIIFLFWWIIIIIK.......................",
    "KIFFFFWFFFFIK........................",
    "KIFFFIWFFFFIK........................",
    "KIFFFWWFFFFIK........................",
    "KIIJJJWFFFFK.........................",
    ".KKKKKJJJJFK.........................",
    "......KKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    bend(rear, (_, y) => Math.max(0, 14 - y) * .07 * Math.sin(a));
    bend(middle, (_, y) => Math.max(0, 14 - y) * .08 * Math.sin(a - 1.3));
    bend(front, (_, y) => Math.max(0, 13 - y) * .12 * Math.sin(a - 2.5));
    return canvas;
  };
})();
return chives_16bit;
},
function(){
const radishsprouts_16bit = (() => {
  // かいわれ大根　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", H: "#783b28",
    I: "#ffda94", F: "#fff2cf", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58", y: "#92736a"
  };

  const roots = { x: -11, y: 11, rows: [
    ".KKKKKKKKKKKKKKKKKKKK.",
    "KHIIIIIIIIIIWWIIIIIIHK",
    "KHIFFIIIIIIIWWIIIFFIHK",
    "KHIFFFIIIIIIWWIIIFFIHK",
    "KHIIFFFIIIIIWWIIIFFIHK",
    "KHIIIFFIIIIIWWIIIFFIHK",
    "KHIIIFFFIIIIWWIIIFFIHK",
    "KHIIHHFFIIHIWWIIIIIIHK",
    "KHHHHHIIIHHIWWIIHIIHK.",
    "KHHHKHIIHHHHIIIHHIHHK.",
    "KHKKKHIHHHKHIIIHKHHK..",
    ".K..KHHHKK.KHIHKKHHK..",
    "....KHKK...KHHHKKHK...",
    ".....K......KHK..K....",
    ".............K........"
  ] };

  const stem1 = { x: -18, y: -15, rows: [
    "...D..........",
    ".DDyD.........",
    "DFFFyD........",
    "DFFWyyD.......",
    "DFFWFyD.......",
    "DFFFWyyD......",
    ".DFFWFyD......",
    ".DFFWFyyD.....",
    "..DFFWyyD.....",
    "..DFFWFyD.....",
    "..DFFFWyyD....",
    "...DFFWFyD....",
    "...DFFWFyyD...",
    "....DFFWyyD...",
    "....DFFWFyD...",
    "....DFFWFyyD..",
    ".....DFFWyyD..",
    ".....DFFWFyD..",
    ".....DFFFWyyD.",
    "......DFFWFyD.",
    "......DFFWFyyD",
    ".......DFFWyyD",
    ".......DFFWyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyyD",
    ".......DFFFyD.",
    "........DDyD..",
    "..........D..."
  ] };

  const leaf1 = { x: -23, y: -18, rows: [
    "...KKKK..KKKK....",
    "..KUUUNKKUUUNKK..",
    ".KULLLUNUULLLNNK.",
    "KUULLLUUUULLLUNNK",
    "KNUUUUUNUUUUUNNNK",
    "KNNUNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem2 = { x: -9, y: -22, rows: [
    "...D......",
    ".DDyD.....",
    "DFFFyD....",
    "DFFWyyD...",
    "DFFWyyD...",
    "DFFWyyD...",
    "DFFWyyD...",
    "DFFWFyD...",
    "DFFFWyyD..",
    ".DFFWyyD..",
    ".DFFWyyD..",
    ".DFFWyyD..",
    ".DFFWyyD..",
    ".DFFWyyD..",
    ".DFFWyyD..",
    ".DFFWFyD..",
    ".DFFFWyyD.",
    "..DFFWyyD.",
    "..DFFWyyD.",
    "..DFFWyyD.",
    "..DFFWyyD.",
    "..DFFWyyD.",
    "..DFFWyyD.",
    "..DFFWFyD.",
    "..DFFWFyyD",
    "...DFFWyyD",
    "...DFFWyyD",
    "...DFFWyyD",
    "...DFFWyyD",
    "...DFFWyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyyD",
    "...DFFFyD.",
    "....DDyD..",
    "......D..."
  ] };

  const leaf2 = { x: -14, y: -25, rows: [
    "...KKKK..KKKK....",
    "..KNNNNKKNNNNKK..",
    ".KNLLLNNNNLLLNNK.",
    "KNNLLLNNNNLLLNNNK",
    "KNNNNNNNNNNNUNNNK",
    "KNNNNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem3 = { x: 2, y: -20, rows: [
    ".......D...",
    ".....DDyD..",
    "....DFFFyD.",
    "....DFFWyyD",
    "....DFFWyyD",
    "...DFFFWyyD",
    "...DFFFWyD.",
    "...DFFWyyD.",
    "...DFFWyyD.",
    "...DFFWyyD.",
    "...DFFWyyD.",
    "..DFFFWyyD.",
    "..DFFFWyD..",
    "..DFFWyyD..",
    "..DFFWyyD..",
    "..DFFWyyD..",
    "..DFFWyyD..",
    ".DFFFWyyD..",
    ".DFFFWyD...",
    ".DFFWyyD...",
    ".DFFWyyD...",
    ".DFFWyyD...",
    ".DFFWyyD...",
    "DFFFWyyD...",
    "DFFFWyD....",
    "DFFWyyD....",
    "DFFWyyD....",
    "DFFWyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyyD....",
    "DFFFyD.....",
    ".DDyD......",
    "...D......."
  ] };

  const leaf3 = { x: 1, y: -23, rows: [
    "...KKKK..KKKK....",
    "..KUUUNKKUUUNKK..",
    ".KULLLUNUULLLNNK.",
    "KUULLLUUUULLLUNNK",
    "KNUUUUUNUUUUUNNNK",
    "KNNUNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem4 = { x: 5, y: -10, rows: [
    "...........D...",
    ".........DDyD..",
    "........DFFFyD.",
    ".......DFFFWyyD",
    ".......DFFWFyD.",
    "......DFFFWyyD.",
    "......DFFWFyD..",
    ".....DFFFWyyD..",
    "....DFFFWFyD...",
    "....DFFFWyD....",
    "...DFFFWyyD....",
    "..DFFFWFyD.....",
    "..DFFFWyD......",
    ".DFFFWyyD......",
    ".DFFFWyD.......",
    "DFFFWyyD.......",
    "DFFFWyD........",
    "DFFWyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyyD........",
    "DFFFyD.........",
    ".DDyD..........",
    "...D..........."
  ] };

  const leaf4 = { x: 8, y: -13, rows: [
    "...KKKK..KKKK....",
    "..KUUUNKKUUUNKK..",
    ".KULLLUNUULLLNNK.",
    "KUULLLUUUULLLUNNK",
    "KNUUUUUNUUUUUNNNK",
    "KNNUNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem5 = { x: -9, y: -10, rows: [
    "...D.....",
    ".DDyD....",
    "DFFFyD...",
    "DFFWyyD..",
    "DFFWyyD..",
    "DFFWyyD..",
    "DFFWFyD..",
    "DFFFWyyD.",
    ".DFFWyyD.",
    ".DFFWyyD.",
    ".DFFWyyD.",
    ".DFFWyyD.",
    ".DFFWFyD.",
    ".DFFWFyyD",
    "..DFFWyyD",
    "..DFFWyyD",
    "..DFFWyyD",
    "..DFFWyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyyD",
    "..DFFFyD.",
    "...DDyD..",
    ".....D..."
  ] };

  const leaf5 = { x: -14, y: -13, rows: [
    "...KKKK..KKKK....",
    "..KLLLNKKLLLNKK..",
    ".KLLLLLNLLLLLNNK.",
    "KLLLLLLLLLLLLLNNK",
    "KNLLLLLNLLLLUNNNK",
    "KNNLNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem6 = { x: 0, y: -14, rows: [
    "...D...",
    ".DDyD..",
    "DFFFyD.",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyD.",
    ".DDyD..",
    "...D..."
  ] };

  const leaf6 = { x: -5, y: -17, rows: [
    "...KKKK..KKKK....",
    "..KLLLNKKLLLNKK..",
    ".KLLLLLNLLLLLNNK.",
    "KLLLLLLLLLLLLLNNK",
    "KNLLLLLNLLLLUNNNK",
    "KNNLNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
  ] };

  const stem7 = { x: -3, y: -5, rows: [
    "...D...",
    ".DDyD..",
    "DFFFyD.",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFWyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyyD",
    "DFFFyD.",
    ".DDyD..",
    "...D..."
  ] };

  const leaf7 = { x: -8, y: -8, rows: [
    "...KKKK..KKKK....",
    "..KUUUNKKUUUNKK..",
    ".KULLLUNUULLLNNK.",
    "KUULLLUUUULLLUNNK",
    "KNUUUUUNUUUUUNNNK",
    "KNNUNNNNNNUUNNNNK",
    "KVNNNNNNUUNNNNNVK",
    ".KVVNNNNNNNNNVVK.",
    "..KVVVVNNNVVVVK..",
    "...KVVVKNKVVVK...",
    "....KKK.K.KKK...."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(roots);
    const stems = [stem1, stem2, stem3, stem4, stem5, stem6, stem7];
    const leaves = [leaf1, leaf2, leaf3, leaf4, leaf5, leaf6, leaf7];
    stems.forEach((stem, i) => {
      const y = stem.y + 2;
      const x = leaves[i].x + 8;
      const wave = Math.sin(t * Math.PI / 24 - .78 * i);
      const dx = Math.round(wave * 2);
      bend(stem, (j, h) => (13 - h) * dx / (13 - y));
      tilt(leaves[i], x, y, wave * .22, dx);
    });
    return canvas;
  };
})();
return radishsprouts_16bit;
},
function(){
const staranise_16bit = (() => {
  // 八角　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", j: "#5e2223", H: "#8e3920",
    J: "#b2501e", O: "#d9711a", T: "#f59330", I: "#ffcf78"
  };

  const pod = { x: -26, y: -26, rows: [
    "...........................KKK.......................",
    ".........................KKKKKK......................",
    "........................KKKKjKK......................",
    ".......................KKKjjJKKK.....................",
    ".......................KKjOJJjKK.....................",
    "..........KKKK........KKKOOJJjKKK....................",
    ".........KKKKKKKK.....KKjOOJHJjKK....................",
    ".........KKjjKKKKKKK.KKKOTOHHJjKKK...................",
    ".........KKJjjjjKKKKKKKjTTOjHJjjKK....KKKKKK.........",
    "........KKKJJJjjjjjKKKKOTTHjHHjjKKKKKKKKKKKKKKK......",
    "........KKOJJJJjjjjjjKjTTjjjjjJjjKKKKKKjjOOKKKKK.....",
    "........KKOOJHJJJjjjjjOTKTIHjjKjjKKjjjjOOOJJJjKK.....",
    "........KKjOOHHHJJJjjjTTHHHHHjKjjKjjOTTTOJJJjjKK.....",
    "........KKjOTHjjjjjjjjTTKHHHjjKjjjTTHHHHHHJJjKKK.....",
    "........KKKjTHHKTIHjjKjTKjjjjjKJjTTHHHHjHJJjjKK......",
    ".........KKjTHHHHHHHjKjTKKKKKKKjJTjjjjjjHJJjjKK......",
    ".........KKjOHHKHHHjjKjTTKKKKKjJTKTIHjjKJJjjKKK......",
    ".........KKjjTHKjjjjjKjOTHjjjjJTTHHHHHjKJjjjKK.......",
    ".........KKKjTTKKKKKKKjJTOjjjjJTOKHHHjjKJjjjKK.......",
    ".......KKKKKKjTTKKKKKjHjOOHjJJTOHKjjjjjKjjjKKK.......",
    ".....KKKKKjjjjjOTTHHjjjjOOHjjJOOjKKKKKKKjjjKK........",
    "...KKKKKjjjjjjjjJTTOHHjHJHHHjOOHjjKKKKKjjjKKKK.......",
    ".KKKKKjjjjJjjjjjjJOTOOJJJJJJJHJjjHHJJJjjjOjKKKKK.....",
    "KKKKjjJJJHKTIHjjKjjJOOJOTTTOJHHHJJJJJjjjTTTOjKKKKK...",
    "KKjJJJHHHHHHHHHjKjjjjJJOTTjTTJHjjjjjjjjjjjTTTOjKKKK..",
    "KKKjJJJHjjKHHHjjKjjjjJJOOjjjJJHjjjjjjjIHjjKTTTOOjKKK.",
    ".KKjOOOOHHKjjjjjKjjHHJJJjjjjjJHjHHjjHHHHHjKHOOOOOjKK.",
    ".KKKjOOTTTKKKKKKKHHOOjJJJjjjJHHjjjjjKHHHjjKjjHJJJJKKK",
    "..KKKjjOTTTKKKKKTTTOOJJJJJjJJHjjjJjjKjjjjjKHHHHJJJjKK",
    "...KKKKjjOTTTTTTTOJjjHjjjHHHjjjOJJjjKKKKKKKHJJJjjKKKK",
    "....KKKKKjjOTTJjjjjHHjHjjjjjjjJOOTJJjKKKKKJjjjjKKKKK.",
    "......KKKKKjjjjjjjjjjHOOjjjjJHjHOOTTJjJjjjjjjKKKKK...",
    "........KKjjjKTIHjjKjHOOjjHOOjHjjHOTTJjjjjjKKKKK.....",
    ".......KKKjjjHHHHHjKHOTJjjHOOjHjjjjjjTTjKKKKKK.......",
    ".......KKjjjJKHHHjjKHTOjjjjHTJjKTIHjjKTTjKKK.........",
    ".......KKjjjJKjjjjjKTTJjjjjHTOjHHHHHjKHTjjKK.........",
    "......KKKjjJJKKKKKKKTJjjjjjjTTjKHHHjjKHHOjKK.........",
    "......KKjjjJHjKKKKKTOjKTIHjjKTjKjjjjjKHHTjKKK........",
    "......KKjjJJHjHHHHTTjjHHHHHjKTJKKKKKKKHHTOjKK........",
    ".....KKKjJJHHHHHHTTjjjKHHHjjKTTjKKKKKjjHTOjKK........",
    ".....KKjjJJJOTTTOjjKjjKjjjjjKTTjjjJJJHHHOOjKK........",
    ".....KKjJJJOOOOjjjKKjjKKKKKKKTOjjjjjJJJHJOOKK........",
    ".....KKKKJOOjjjKKKKKjjJKKKKKTTjKjjjjjJJJJJOKK........",
    "......KKKKKKKKKKKKKKKjjHHjHTTOjKKKjjjjjJJJJKK........",
    "........KKKKKKKK...KKjjJHjHTTjKKKKKKKjjjjJKKK........",
    "...................KKKjJHHOTOjKK.KKKKKKKjjKK.........",
    "....................KKjJHJOOjKKK....KKKKKKKK.........",
    "....................KKKjJJOOjKK........KKKK..........",
    ".....................KKjJJOjKKK......................",
    ".....................KKKJJjKKK.......................",
    "......................KKjKKKK........................",
    "......................KKKKKK.........................",
    ".......................KKK..........................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(pod);
    const a = Math.floor(t / 5) * Math.PI / 4 + .095;
    const x = Math.round(13 * Math.cos(a)) - 1;
    const y = Math.round(13 * Math.sin(a)) - 1;
    disk(x, y, t % 5 === 2 ? 2 : 1, "O");
    span(x - 1, y - 1, 2, t % 5 === 2 ? "W" : "I");
    return canvas;
  };
})();
return staranise_16bit;
},
function(){
const hazelnut_16bit = (() => {
  // ヘーゼルナッツ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    T: "#f59330", Y: "#ffe579", I: "#ffcf78", F: "#fff2c8"
  };

  const nut = { x: -23, y: -26, rows: [
    "....................KKK........................",
    "...................KKKKK.......................",
    "...................KKHKKKK.....................",
    "..................KKKJHKKKK....................",
    "..................KKHOJHHKKKK..................",
    "...............KKKKKOOJJJHKKKKKK...............",
    ".............KKKKKKOOOOJJJJHKKKKKK.............",
    "...........KKKKKJJJOOOOJJJJJJJJKKKKK...........",
    ".........KKKKKOJJJOOOOOJJJJJJJJJJKKKK..........",
    "........KKKKOOJJJOOTTOJOOJJJJJJJJJJKKK.........",
    ".......KKKOOOJJOTTTTOJOOOOJJJJJJJJJJKKKK.......",
    "......KKKOOOJJTTTTTOJJOOTOOOJJJHOOJJJKKKK......",
    ".....KKKOOJJOTTYYYTOJOOTTOOOOOOOHOOJJJJKK......",
    "....KKKOOJJOTTTYYYOJJTTTTTTOOOOOHHOOJJJKKK.....",
    "....KKOOJJJTTTTTTTJJTTTTTTJTOOOOOHHOOJJJKKK....",
    "...KKKOJJJIIIITTTJJJTTTTTTJTOOOOOHHHOJJJJKKK...",
    "...KKOJJJTIIIITTTJJTTTTTTTJJTOOOOOHHOOJJJJKK...",
    "..KKKOOOTTTTTTTTJJJTTTTTTTJJTOOOOOHHHOJJJJKKK..",
    "..KKOOOOIITTTTTJJJTTTTTTTTJJJOOOOOOHHHOJJJJKK..",
    ".KKKOOOTIITTTTTJJJTTTTTTTTJJJOOOOOOHHHHJJJJKKK.",
    ".KKHOOOTIITTTTJJJJTTTTTTTTJJJJOOOOOOHHHHJJJHKK.",
    ".KKJOOOOTTTTTTJJJTTTTTTTTTJJJJOOOOOOHHHHJJJJKK.",
    ".KKOOOOOTTTTTTJJJTTTTTTTTTJJJJOOOOOOOHHHJJJJKK.",
    "KKKOOOOOOTTTTJJJTTTTTTTTTTJJJJOOOOOOOHHHJJJJKKK",
    "KKHOOOOOOTTTTJJJTTTTTTTTTTJJJJOOOOOOOHHHHJJJHKK",
    "KKHJOOOOOOTOOJJJTTTTTTTTOOJJJJOOOOOOOHHHHJJJHKK",
    "KKHJOOOOOOTOJJJOOOTTTTTOOOJJJJOOOOOOOHHHHJJJHKK",
    "KKHJOOOOOOOOJJJOOOTTTTTOOOJJJJOOOOOOOHHHHJJJHKK",
    "KKHJOOOOOOOJJJJOTTTTTTTHOOJJJJOOOOOOOHHHHJJJHKK",
    "KKHJJOOOOOOTTTFFFFFIIIITTTTTJJOOOOOOOHHHHJJJHKK",
    "KKHJJOOOOTTFFFFFFFFFFFIIIIITTTHOOOOOOHHHJJJJHKK",
    "KKKJJJOTTFFFFFFFFTTTFFFFIIIIITTTOOOOOHHHJJJJKKK",
    ".KKHJJTTFFFFFFFFFTTTFFFFFIIIIIITTHOOOHHJJJJHKK.",
    ".KKHJTTIFFFFFFFFFFFFTTTFFIIIIIIITTHOJHHJJJJHKK.",
    ".KKHTTIFFFFFFFFFFTTTTIIITTIIIIIIITTJJHJJJJJHKK.",
    ".KKKTTIFFFFFFFFFTTIIIIIJJIIIIIIIITTHJJJJJJHKKK.",
    ".KKTTIIFFFFTTTFTTTIIIIIJJIIOOOIIIITTJJJJJJHKK..",
    ".KKTTIIIFFFTTTFTTIIIIIIIIIIIIIIIIITTHJJJJHKKK..",
    ".KKTTIIIFFFFFFFTTTIIIIIIIIITIIIIIITTHJJJHHKK...",
    ".KKKTTIIIFFFFFFFTTOOOIIIIIIIIIIIITTHHJJHHKKK...",
    "..KKTTIIIIIFFFFFFTOOOIIITTIIIITTTTTHJJJHKKK....",
    "..KKKTTIIIIIIIFFFFFITTTIIIIIIITTTTHHJHHKKK.....",
    "...KKKTTIIIIIIIIIIIIIIIIIIIIIIITTHHJHHHKK......",
    "....KKHTTTIIIIIIIIIIIIIIIIIIITTTHHHHHKKKK......",
    "....KKKHHTTTIIIIIIIIIIIIIIITTTHHHHHHKKKK.......",
    ".....KKKKHHTTTTTIIIIIIITTTTTHHHHHHHKKK.........",
    "......KKKKHHHHHHTTTTTTTHHHHHHHHHHKKKK..........",
    "........KKKKKHHHHHHHHHHHHHHHHHHKKKKK...........",
    ".........KKKKKKKKHHHHHHHHHHKKKKKKK.............",
    "............KKKKKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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
    const t = frame % 44;
    const roll = pulse(t, 2, 15, 17, 30) - .32 * pulse(t, 29, 33, 34, 41);
    tilt(nut, 0, 0, .31 * roll, Math.round(3 * roll), -Math.round(roll));
    return canvas;
  };
})();
return hazelnut_16bit;
},
function(){
const guava_16bit = (() => {
  // グアバ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", R: "#f75d6f", P: "#ffa687",
    H: "#8e3920", T: "#f59330", I: "#ffcf78", F: "#fff2c8",
    V: "#124135", N: "#43822f", U: "#8db925", L: "#cced74",
    r: "#d73c63", p: "#f992a0", u: "#ffced5", o: "#ec5632"
  };

  const fruit = { x: -23, y: -26, rows: [
    ".................KKK..KKK......................",
    "................KKKKKKKKKK.KKKK................",
    "................KKHKKKKHKKKKKKKK...............",
    "................KKHHHKHHKKKKHHKK...............",
    "................KKHHHHHHHKHHHHKK...............",
    "...............KKKHTTHHHHHHHHKKK...............",
    "..............KKKHHTTHHVVVVVHKKK...............",
    ".............KKKUUUUUUUUUUUUVVKKK..............",
    "............KKKUUUUUUUUUUUUUUVVKKKK............",
    "..........KKKKUUUFFFFFFFFFUUUUVVKKKK...........",
    "........KKKKKUULFFFFFFFFFFFLUUUVVVKKKK.........",
    ".......KKKKUULLFFFFFFppppFFFFLUUVVVKKKK........",
    "......KKKUULLFFFppppppppppFFFFLLUUVVVKKK.......",
    ".....KKKUULLFFFppppppppppppFFFFLLUUVVVKK.......",
    "....KKKUULFFFFpppppppppppppppFFFFLUUNVKK.......",
    "....KKUULFFFpppppppppppppppppppFFFLUUNKKK......",
    "...KKKULLFFppppppppppppppprpppppFFFLUNNKKK.....",
    "..KKKUULFFppppppppppppppppprrppppFFLUUNNKKK....",
    "..KKUULFFFpppppppppppppppppprrpppFFFLUUNNKKK...",
    "..KKULLFFppppppppppppppFIppprrrpppFFLLUNNNKK...",
    ".KKKULFFppppWWWppppppRRIIpppprrrpppFFLUNNNKKK..",
    ".KKUULFFppppWWWpppFIRRRooRRppprrpppFFLUUNNNKK..",
    ".KKULFFppppppppppRIIPFIRRRRRpprrrpppFFLUNNNKKK.",
    "KKKULFFppppuupppRRooPIIPPRFIRprrrrppFFLUNNNNKK.",
    "KKUULFFppppuuppRRPPPPooPPPIIRRrrrrppFFLUUNNNKK.",
    "KKULFFFppppuupRRPFIPPPPPPPooRRRrrrppFFFLUNNNKK.",
    "KKULFFpppppuupRPPIIPPPPFIPPPRRRrrrpppFFLUNNNKKK",
    "KKULFFpppppuupRPPooPpppIIPFIRRRrrrrppFFLUNNNNKK",
    "KKULFFpppppuuRFIPPPppppooPIIFIRRrrrppFFLUNNNNKK",
    "KKULFFpppppuuRIIPPppFIpppPooIIRRrrrppFFLUNNNNKK",
    "KKULFFpprppuuRooFIppIIpppPPPooRRrrrppFFLUNNNNKK",
    "KKNLFFFprppppRPPIIppoopppFIPPRRRrrrpFFFLNNNNNKK",
    "KKVULFFppppppRPPooppppFIpIIPPRFIrrppFFLUNNNNVKK",
    "KKVULFFpppppppRPPpppppIIpooPRRIIrrppFFLUNNNNVKK",
    "KKKNLFFpprppppRPPPFIppoopPPPRRoorrppFFLNNNNNKKK",
    ".KKNULFFprrpppRRPPIIpppppPPFIRRrrrpFFLUNNNNNKK.",
    ".KKVULFFpprppppRRPooppFIPPRIIRrrrppFFLUNNNNVKK.",
    ".KKKNLLFFpprppppRRPPppIIPRRoouurppFFLLNNNNNKKK.",
    "..KKVNLFFFprrppppRRRFIooRRRRuuurpFFFLNNNNNVKK..",
    "..KKVNULFFpprrrpppRRIIRRRRRrrrrppFFLUNNNNNVKK..",
    "..KKKVNLLFFpprrrrpppooRRrrrrrrppFFLLNNNNNVKKK..",
    "...KKKVNLFFFpprrrrrrrrrrrrrrrppFFFLNNNNNVKKK...",
    "....KKVVNLFFFFpprrrrrrrrrrrppFFFFLNNNNNVVKK....",
    "....KKKVVNLLFFFFppprrrrrpppFFFFLLNNNNNVVKKK....",
    ".....KKKVVNLLFFFFFFpppppFFFFFFLLNNNNNVVKKK.....",
    "......KKKVVVNLLFFFFFFFFFFFFFLLNNNNNVVVKKK......",
    ".......KKKKVVVNLLLLFFFFFLLLLNNNNNVVVKKKK.......",
    "........KKKKVVVVNNNLLLLLNNNNNNNVVVVKKKK........",
    "..........KKKKVVVVVVNNNNNNNVVVVVVKKKK..........",
    "...........KKKKKVVVVVVVVVVVVVVVKKKKK...........",
    ".............KKKKKKKVVVVVVVKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    paint(fruit);
    const gloss = pulse(t, 4, 19, 21, 36);
    if (gloss > 0) {
      const x = Math.round(5 * gloss);
      span(-5 - x, 1 - x, x, "u");
      span(x, 6 + x, x, "u");
      if (x > 2) {
        span(-5 - x, 1 - x, 2, "W");
        dot(x, 5 + x, "W");
      }
    }
    return canvas;
  };
})();
return guava_16bit;
},
function(){
const datefruit_16bit = (() => {
  // デーツ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#532637", j: "#47202a", H: "#7b2f26",
    J: "#9f411d", O: "#d36723", T: "#f59330", I: "#ffcf78",
    F: "#fff2c8"
  };

  const date = { x: -18, y: -26, rows: [
    ".......................KKKK..........",
    "..............KKKKK..KKKKKKK.........",
    ".............KKKKKKKKKKKjjKK.........",
    ".............KKjTjKKKKjjTjKKK........",
    "............KKKjTTTjjjTTTjjKKKK......",
    "...........KKKjTTTIIITTTTTjjKKKK.....",
    "..........KKKKjjTTIIITTTTTTTjjKK.....",
    ".........KKKDHJjjjTTTTTTTTTjjKKK.....",
    "........KKKHHJJJJjjjjjTTTTjjjKKK.....",
    ".......KKKHHOOOOOOOjjjjjjjjjHDKKK....",
    ".......KKHHOOOOOOOOOjjjjjjjHHDDKKK...",
    "......KKKHJOOOOOOOOjjjjJJJJJHHDDKK...",
    "......KKHJOOIIOOOOJjjjjJJJJJJHHDKKK..",
    ".....KKKJOOIIIOOJJJjjjjJJJJJJHHDDKK..",
    ".....KKJJOOIIOOOHJJjjjjJTJJJJJHHDKKK.",
    ".....KKJOOIIIOOHHJJjjjTTTJJJJHHHDDKK.",
    ".....KKOOIIIOOOHJJJjjjTTTJJHHHHHHDKKK",
    "....KKKOOIIOOOHHJJJjjTTTTJHHHHHHHDDKK",
    "....KKOOTTOOOHHHJJjjjTTTJJJHHHHHHDDKK",
    "....KKOOTTHOOHHHJJjjjTTTJJJHHHHHHDDKK",
    "...KKKOTTTHOHHHJJJjjjTTTJJJHHHjHHDDKK",
    "...KKHOTTHOOHHHJJJjjTTTJJJJHHHjHHDDKK",
    "..KKKHOTTHOOHHHJJJjjTTJJJJJJHjjHHDDKK",
    "..KKDHOFFHOOHHHJJJjjTTJJJJJJHjHHHDKKK",
    "..KKHHOFFHOOHHJJJjjTTJJJJJJJjjHHHDKK.",
    ".KKKHJOFFOOOHHJJJjjTjJJJJJJJjjHHHDKK.",
    ".KKDHOHHHOOOHHJJjjjjjJJJJJJHjjHHHDKK.",
    "KKKHHOHHHOOOHHJJjjjjjJJJJJJjjHHHHDKK.",
    "KKDHHOHHOOOOHJJjjjjjJJJJJJJjjHHHHDKK.",
    "KKDHHOHHOOOOHJjjjjjjJJJJJJjjjHHHHDKK.",
    "KKDHHHHOOOOOHJjjjjjJJJJJJJjjjHHHDKKK.",
    "KKDHHHHOOOOJJjjjjjJJJJJJJjjjHHHHDKK..",
    "KKDHJHOOOOOJJjjjjJJOJJJJJjjjHHHHDKK..",
    "KKDHJOOOOOJJJjjjJJJOJJJJJjjjHHHDDKK..",
    "KKDDJJOOOJJJJjjJJTOJJJJJjjjjHHHDKKK..",
    "KKDDJJOOOJJJjjjJJTOJJJJJjjjjHHHDKK...",
    "KKDDJJJOJJJJjjJJTOJJJJJJjjjjHHDDKK...",
    "KKDDHJJJJJJJjjJJJOJJJJJjjjjHHHDDKK...",
    "KKDDHJJJJJJjjjJJOJJJJJJjjjjHHHDKKK...",
    "KKKDHHJJJJJjjjJJOJJJJJjjjjjHHDDKK....",
    ".KKDHHJJJJjjjJJOJJJJJHjjjjjHHDDKK....",
    ".KKDDHJJJjjjjJJJJJJJHjjjjjHHHDDKK....",
    ".KKKDDHJJjjjJJJJHHJJHjjjHHHHDDKKK....",
    "..KKDDDJjjJJJJHHHHJHjjjHHHHHDDKK.....",
    "..KKDDDHHHHHHHHHHHHHjjHHHHHDDKKK.....",
    "..KKKDDDHHHHHHHHHHHjHHHHHDDDKKK......",
    "...KKDDDDHHHHHHHHHHHHHHHDDKKKK.......",
    "...KKKDDDDHHHHHHHHHHHHDDDKKKK........",
    "....KKKKDDDDDDDDDDDDDDDDKKK..........",
    ".....KKKKKDDDDDDDDDDDDKKKK...........",
    ".......KKKKKDDDDDKKKKKKKK............",
    ".........KKKKKKKKKKKKKK..............",
    "...........KKKKKKK..................."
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
    const t = frame % 44;
    paint(date);
    if (t < 27) {
      const y = t - 13;
      const x = y < -3 ? 3 - Math.round(y / 4) : 2 - Math.round(y / 2);
      stroke(x, y - 1, x - 1, y + 2, 1, "T");
      span(x, y, 2, "I");
      if (t > 7 && t < 18) dot(x, y, "F");
    }
    return canvas;
  };
})();
return datefruit_16bit;
},
function(){
const ginkgonut_16bit = (() => {
  // ぎんなん　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", j: "#5e2223", H: "#835335",
    J: "#bd8547", O: "#d9711a", T: "#ebb875", Y: "#ffe579",
    I: "#ffe0a0", F: "#fff2c8", V: "#124135", N: "#167341",
    U: "#96b52e", L: "#d3e547"
  };

  const nut = { x: -16, y: -22, rows: [
    ".............KKKKKKK.............",
    "..........KKKKKKKKKKKKK..........",
    ".........KKKKKNNNNUKKKKK.........",
    "........KKKNUUUUUUULNNKKK........",
    ".......KKKUUUUUUUULLLNNKKK.......",
    "......KKKUUUUUUULLLLLLNNKKK......",
    ".....KKKULLLLLLLLLLLLLUNNKKK.....",
    "....KKKULLLLLLLLLLLLLLLUNNKKK....",
    "....KKULLLLLLLLLLLLLLLLUUNNKK....",
    "...KKKLLLLLLLYYYYYYYLLLUUNNKKK...",
    "...KKULLLLLLLYWWWWYYLLLLUUNNKK...",
    "..KKKULLLYYLLYWWWWYYLLLLUUNNKKK..",
    "..KKULLLLYLLLYWWWWYYLLLLUUUNNKK..",
    ".KKKULLLLYLLLYYYYYYYLLLLUUUNNKKK.",
    ".KKVULLLLYLLLLLLLLLLLLLLUUUNNVKK.",
    ".KKNUULLLLLLLLLLLLLLLLLLUUUUNNKK.",
    ".KKUUULLLLLLLLLLLLLLLLLLLUUUNNKK.",
    ".KKUUULLLLLLLLLLLLLLLLLLLUUUNNKK.",
    "KKKUUUULLLLLLLLLLLLLLLLLLUUUNNKKK",
    "KKVUUUUULLLLLLLLLLLLLLLLLUUUNNVKK",
    "KKVUUUUUULLLLLLLLLLLLLLLUUUUNNVKK",
    "KKVNUUUUULLLLLLLLLLLLLLLUUUNNNVKK",
    "KKVNUUUULLLLLLLLLLLLLLLUUUUNNNVKK",
    "KKVNUUUULLLLLLLLLLLLLLUUUUUNNNVKK",
    "KKVNUUUULLLLLLLLLLLLLUUUUUUNNNVKK",
    "KKVNNUUUUULLLLLLLLLLLUUUUUNNNNVKK",
    "KKKNNUUUUUUUULLLLLLLUUUUUUNNNNKKK",
    ".KKNNNUUUUUUUUUUULLUUUUUUNNNNNKK.",
    ".KKVNNUUUUUUUUUUUUUUUUUUUNNNNVKK.",
    ".KKVNNNUUUUUUUUUUUUUUUUUNNNNNVKK.",
    ".KKVNNNNUUUUUUUUUUUUUUUNNNNNNVKK.",
    ".KKKVNNNNUUUUUUUUUUUUUNNNNNNVKKK.",
    "..KKVNNNNNUUUUUUUUUUUNNNNNNNVKK..",
    "..KKKVNNNNNNUUUUUUUNNNNNNNNVKKK..",
    "...KKVNNNNNNNNNNNNNNNNNNNNNVKK...",
    "...KKKVNNNNNNNNNNNNNNNNNNNVKKK...",
    "....KKVVNNNNNNNNNNNNNNNNNVVKK....",
    "....KKKVVNNNNNNNNNNNNNNNVVKKK....",
    ".....KKKVVNNNNNNNNNNNNNVVKKK.....",
    "......KKKVVNNNNNNNNNNNVVKKK......",
    ".......KKKVVVVNNNNNVVVVKKK.......",
    "........KKKKVVVVVVVVVKKKK........",
    ".........KKKKKVVVVVKKKKK.........",
    "...........KKKKKKKKKKK...........",
    ".............KKKKKKK............."
  ] };

  const left = { x: -18, y: -24, rows: [
    "..................j...",
    "................jjHj..",
    "..............jjHHj...",
    "............jjHHHHj...",
    "...........jHHHHTj....",
    "..........jHHHHTTj....",
    ".........jHHHHTTj.....",
    ".........jHHHTITj.....",
    "........jHHHTIIj......",
    ".......jHHHTIITj......",
    "......jHHHTIFIj.......",
    ".....jHHHTIFFTj.......",
    ".....jHHTTIFIHHj......",
    "....jHHTTIFFTHHj......",
    "...jHHTTIFFIHHj.......",
    "...jHHTIFFFIHHj.......",
    "..jHHTIIFFFTHj........",
    "..jHHTIFFFIHHj........",
    "..jHHTFFFFTHj.........",
    ".jHHTTFFFIHHjj........",
    ".jHHTTWFFTHHHHj.......",
    "jHHTITWFITTTHHHj......",
    "jHHTITWFIIITTHHHjj....",
    "jHHITFWFFIIITTHHHHj...",
    "jHTITFWFFFFIIITTHHHj..",
    "jHTITFWFFFFFIIITTHHj..",
    "jHTITFFFFFFFFIITHHj...",
    "jHTTOIFFFFFFFITTHHj...",
    "jHTTOIFFFFFFIITHHj....",
    "jHTTIOIFFFFFIITHHj....",
    "jHHTIOIFFFFIITHHj.....",
    "jHHTIOIFFFFIITTHHjj...",
    "jHHTTIOIFFFFIITTHHHj..",
    ".jHTTIOIFFFFIITTTHHHj.",
    ".jHTTIOIIFFFIIITTTHHHj",
    "..jTTTIOIIFFFIIITTTHHj",
    "..jHTTTOIIIIFIIIITTHHj",
    "..jHTTTOIIIIIIIIITTHHj",
    "...jHTTTOIIIIIIIIITHj.",
    "...jHHTTOIIIIIIIITTHj.",
    "....jHTTTTTIIIIITTTHj.",
    "....jHHTTTTTTIITTTTHj.",
    ".....jHHHTTTTTTTTTTHj.",
    "......jjHHHTTTTTTTTHj.",
    "........jHHHHTTTTHHj..",
    ".........jjHHHHHHHHj..",
    "...........jjHHHHHHj..",
    ".............jjjjjj..."
  ] };

  const right = { x: -9, y: -23, rows: [
    "..............j..............",
    ".............jHj.............",
    "..............jHj............",
    "..............jHHj...........",
    "...............jIHjj.........",
    "...............jHIHHj........",
    "................jIIHHj.......",
    "................jHIIHHj......",
    ".................jHIHHHj.....",
    ".................jHIIHHj.....",
    "..................jHIIHHj....",
    "................jjHIIIIHj....",
    "...............jHHHIIFIIHj...",
    "..............jHHHIIIFIIHj...",
    "..............jHHIIIIFFIIHj..",
    "..............jHHIIIFFFIIHj..",
    "..............jHHIIIFFFFIIHj.",
    "...............jHIIIFFFFIIHj.",
    "...............jHHIIFFFFIIHj.",
    "...............jHHIFFFFFITHj.",
    "..............jjHHIFFFFIITHj.",
    "............jjHHIIIFFFFITTHj.",
    "...........jHIIIIIFFFFFITTHHj",
    "...........jHIIIFFFFWWFITTHHj",
    "..........jHIIIFFFFFWWFITTHHj",
    "..........jHIIFFFFFWWWITTTHHj",
    ".........jHHIIFFFFFWWFITTTHHj",
    ".........jHIIFFFFFWWWFITJTHHj",
    ".......jjHHIIFFFFFWWFITTJTHHj",
    ".....jjHHHIIFFFFFWWWFITJTTHj.",
    "...jjHHHHIIIFFFFFWWFIITJTHHj.",
    ".jjHHHIIIIFFFFFFFWWIITJTTHHj.",
    "jHHHIIIIFFFFFFFFFFFIITJTIHHj.",
    ".jHHHIFFFFFFFFFFFFIITTJIHHj..",
    "..jHHHHFFFFFFFFFFIIITJIIHHj..",
    "...jjHHHIFFFFFFFFIITTJIHHHj..",
    ".....jHHIFFFFFFFIIITJIIHHj...",
    ".....jHIIFFFFFFIIITTJIHHHj...",
    ".....jHIIIFFFFIIIITIIHHHj....",
    ".....jHIIIFFIIIIIIIIHHHj.....",
    ".....jHHIIFIIIIIIIHHHHj......",
    ".....jHHHIIIIIIIIHHHHj.......",
    ".....jHHHIIIIIIIHHHHj........",
    "......jHHHIIIHHHHHHj.........",
    ".......jHHHHHHHHHHj..........",
    "........jHHHHHHHjj...........",
    ".........jHHjjjj.............",
    "..........jj................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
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
    const t = frame % 44;
    paint(nut);
    const split = pulse(t, 3, 16, 21, 38);
    tilt(left, 0, 20, -.135 * split);
    tilt(right, 0, 20, .15 * split);
    return canvas;
  };
})();
return ginkgonut_16bit;
},
function(){
const misopaste_16bit = (() => {
  // みそ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", H: "#7e3823",
    J: "#9e411e", O: "#c75f1e", T: "#ec942d", I: "#ffd588"
  };

  const tub = { x: -24, y: -21, rows: [
    "..................KKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKK...................",
    "............KKKKKKKOOKOOOOOKKKKKK................",
    "..........KKKKKKKKOOOOTTTTOOOKKKKKK..............",
    "........KKKKKJJOOOTOOOOOOOOOOOJJKKKKK............",
    ".......KKKKOOOOOTTTTOOOOOOOOOJJJJJKKKKK..........",
    "......KKKOOOOOTTTTIIITOOOOOOTTJJJOOOKKKKK........",
    ".....KKKOOOOOTTTJJJTTTTOOOOOOHHHOOOOOJKKKK.......",
    "....KKKOOOOOTTTTJJJTJJJOOOOOOHHHHTTOOOJJKKKK.....",
    "...KKKJOOOTTIITTOOOOOOOOOOOOOOHHHOOOOJJJJKKKKK...",
    "..KKKKJOOTTTIIOOOOTTOOOHHHHHHHOOOOOOOOHJJJTKKKK..",
    ".KKKTIJJOOOTTJOOOOTTHHHHHHHHHHHHHHJTHHHJJJJTTKKK.",
    ".KKTIJJJJOOJJJHOOHHHHHHJJJJJJJHHHHHHJOOOJJJJTTKK.",
    "KKKIIJJJJJTTHHHOHHJJJJHHHHJJJJJJJJJHHOOOJJJJTTKKK",
    "KKTIIJJHJJJJJJJHHJJJOOOOOJJJJJJJJJJJHHJJJJJJTTTKK",
    "KKTIIIJJHHHJJJJJJOOHHHOOOOOOJJJTTTJJJJJJJJJITTTKK",
    "KKTTIIIJHHHJJJJJOOOOOOOOOOOOOJJJJJOOOOJJJJITTTTKK",
    "KKHTTIIIJJJJJHHHHOOOOOOOOOOOJJJJJJOOOOJJJITTTTHKK",
    "KKHTTTIIIJJJJJHHTTTHHHHHHJJJTTJJJJJJJJJJITTTTTHKK",
    "KKKHTTTIIIIJJJJJHHHHHHHHHHHHHJJJJJJJJJIITTTTTHKKK",
    "KKHHHHTTTTIIIIJJJJHHHHHHJJJJJJJJJJJIITTTTTTHHHHKK",
    "KKHHHHHHTTTTTIIIIIIIJJJJJJJJJIIIIITTTTTTTHHHHHHKK",
    "KKHHHHHHHHTTTTTTTTTIIIIIIIIITTTTTTTTTTTHHHHHHHHKK",
    "KKHHHHHHOOOHHTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHKK",
    "KKKHHHHHOOOHHHHHHHHHTTTTTTTTTHHHHHHHHHOHHHHHHHKKK",
    ".KKHHHHHOOOHHTOJOHHHHHHHHHHHHHHHHHHOOOOOHHHHHHKK.",
    ".KKKHHHHOOOHHHOJOHTTTTTTTHOOOOOOOHHOOOOOHHHHHHKK.",
    "..KKHOTHOOOHHHOJOHTTTTTTTHOOOOOOOHHOOOOOHHOHHKKK.",
    "..KKHOOTOOOHHHOJOHTTTTTTTHOOOOOOOHHOOOOOJOOHHKK..",
    "..KKDSDTOOOITTOJOHTTTTTTTHOOOOOOOHOOOOOOJODSDKK..",
    "..KKDSSDJTIIITOJOTTTTTTTTJOOOOOOOOOOOOOOODSSDKK..",
    "..KKDDSSDTTIITOJOTTTTTTTTTOOOOOOOOHOOOOJDSSDDKK..",
    "..KKDDDDSSSDITTTJTTTTTTTJTOOOOOOOOHOODSSSDDDDKK..",
    "..KKHDDDDDDSSSSSDTTTTTTTJTTTTOOODSSSSSDDDDDDHKK..",
    "..KKKJODDDDDDDDDSSSSSSSSSSSSSSSSSDDDDDDDDDJJKKK..",
    "...KKHOOTJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJOOJHKK...",
    "...KKHOOOJTIITTDDDDDDDDDDDDDDDDDDDHOOOOJOJJHKK...",
    "...KKHHHOJOIITTTJTTTTTTTJTTTTOOOOOHOOOOJJHHHKK...",
    "...KKKHHHHJOOOOTJTTTTTTTJTTTTOOOOOHOOJJHHHHKKK...",
    "....KKKKHHHHHJJOJTTTTTTTJTTTTOOOOOHJHHHHHKKKK....",
    ".....KKKKKHHHHHHJHHJJJJJJJJJJJHHHHHHHHHKKKKK.....",
    ".......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHKKKKK.......",
    ".........KKKKKKKKKKHHHHHHHHHHHKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..................KKKKKKKKKKKKK.................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(tub);
    const tinge = pulse(t, 1, 16, 19, 38);
    if (tinge > 0) {
      const x = Math.round(-6 + 14 * tinge);
      span(x - 1, -8, 4, "O");
      span(x - 2, -7, 4, "T");
      span(x - 1, -7, 2, "I");
      if (tinge > .4) span(2 - x, -5, 2, "T");
    }
    return canvas;
  };
})();
return misopaste_16bit;
},
function(){
const pickledradish_16bit = (() => {
  // たくあん　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", J: "#b2501e", O: "#ed9908", T: "#f59330",
    G: "#ffcc19", Y: "#ffe647", I: "#fff589", F: "#fff2c8"
  };

  const slice = { x: -25, y: -11, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKGGIIIIFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIGGKK",
    "KKGGIIIIFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIGGKK",
    "KKGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGKK",
    "KKGGGYYYYYYYYYYYYYYYYGGYYYYYGGYYGGYYYYYYYYYYYYGGOKK",
    "KKGGGYYYYYFFFFFFYYYGGGGGYYYYGGGYYYGGGYYYYYYYYYGGOKK",
    "KKGGGYYYYYFFFFFFYGGGGGGYYGYYYGGGYYYYYGGYYYYYYYGGOKK",
    "KKOGGGYYYYYYYYFFGGGGYYGYYGYYYYGGGYYYYYYGGGYYYGGOOKK",
    "KKOGGGGYYYYYYGFFGGYYYGYYYGYYYYYGGGYYYYYYYYGGGGGOOKK",
    "KKJGGGGYYYYGGGGGYYYYGYYYYGYYYYYYGGYYYYYYYYYYGGOOJKK",
    "KKKOGGGGYGGGGGYYYYYYGYYYYYGYYYYYGGGYYYYYYYYGGOOOKKK",
    ".KKOGOGGGGGGYYYYYYYGYYYYYYGYYYYYYGGGYYYYYYGGGOOOKK.",
    ".KKJOGOGGGGYYYYYYYGYYYYYYYGYYYYYYYGGGYYYGGGGOOOJKK.",
    ".KKJOOOGGGGGYYYYYYGYYYYYYYGYYYYYYYYGGGYGGGOOOOOJKK.",
    ".KKKJOGOGGGGGGYYYGYYYYYYYYGYYYYIIIYYGGGGGGOOOOJKKK.",
    "..KKJOOGOGGGGGGGGYYYYYYYYYYYYYYYYYGGGGGGGOOOOOJKK..",
    "..KKKJOOOGGGGGGGGGGGGGYYYYYYYGGGGGGGGGGGOOOOOJKKK..",
    "...KKKJOOOGGGOGGTGGGGGGGGGGGGOGGGGGGJGGOOOOOJKKK...",
    "....KKJJOOOOGGOGGTGGGOGGGGGGGOGGGGGGJOOOOOOJJKK....",
    "....KKKJJOOOOOOGGTGGGOGGGGGGGOGGGGGOJOOOOOJJKKK....",
    ".....KKKJJJOOOOOGGTGGOGGGGGGGOGGGOOJOOOOJJJKKK.....",
    "......KKKKJJOOOOOOTOOGOGGGGGOOOOOOOJOOOJJKKKK......",
    ".......KKKKJJJOOOOOOOOOOOOOOOOOOOOOJOJJJKKKK.......",
    ".........KKKKJJJJOOOOOOOOOOOOOOOOOJJJJKKKK.........",
    "..........KKKKKJJJJJJJOOOOOOOJJJJJJJKKKKK..........",
    "............KKKKKJJJJJJJJJJJJJJJJJKKKKK............",
    "..............KKKKKKKKJJJJJJJKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKK................",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const spring = pulse(t, 4, 13, 15, 21) - .55 * pulse(t, 21, 24, 25, 32);
    slice.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + slice.x;
        const dy = Math.round((1 - x * x / 119) * spring);
        dot(x, j + slice.y + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return pickledradish_16bit;
}
]);
