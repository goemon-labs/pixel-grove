window.pixelBatch("1481-16bit",[
function(){
const turnip_16bit = (() => {
  // かぶ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE",
    W: "#fffef3", Y: "#def36c", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#97d638", z: "#f3ffb1"
  };

  const tip = { x: 15, y: 38, rows: [
    ".KKKKK...........",
    "KSSSSSK..........",
    "KSSSSSK..........",
    ".KSSSSK..........",
    ".KSCCSK..........",
    ".KSCCCK..........",
    ".KSSCCCK.........",
    "..KSSCCSK........",
    "..KSSCCCKKKK.....",
    "...KSSCCCSSSKKKK.",
    "....KSSCWWWWWWSSK",
    ".....KKSSSSSSSSK.",
    ".......KKSSSSKK..",
    ".........KKKK...."
  ] };

  const root = { x: -1, y: 16, rows: [
    ".............KKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKSSSSSzzzzzzSKKKKKKK........",
    "......KKKKKKSSzzzzzzzzzzzzzASSKKKK.......",
    ".....KKKKSSAAzzzzzzzzzzzzzzzzASSKKK......",
    "....KKKSAAACzzzzzzzzzzzzzzzzzzzASKKKK....",
    "...KKKSAACzzzzzzzzzzzzzzzzzzzzCCAAKKKK...",
    "...KKSAACzzzzzzzzzzzzzzzzzzzWWWCCAASKKK..",
    "..KKKSCCzzzzzzzzzzzzzzzzzWWWWWWWCCAASKKK.",
    ".KKKCCCWWWWWWzzzzzzzWWWWWWWWWWWWWCCASSKK.",
    "KKKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKK.",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKK.",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAKKK",
    "KKSCCWWWWWWCCCCWWWWWWWWWWWWWWWWWCCCCAASKK",
    "KKSACWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAASKK",
    "KKKACCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAASKK",
    ".KKACCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASSKK",
    ".KKACCCWWWWWWWWWWWWWWWWWWWWWWWAACCCAASKKK",
    ".KKSACCCWWWWWWWWWWWWWWWWWWWAAACCCCAAASKK.",
    ".KKSSACCCCWWWWCCCCCWWWWWWWWCCCCCCAAASKKK.",
    ".KKKSAAACCCCWWWWWWWWWWWWWWCCCCCCAAASSKK..",
    "..KKKSAAACCCCCWWWWWWWCCCCCCCCCAAAASSKKK..",
    "...KKKSAAAACCCCCCCCCCCCCCCCCCAAAASSKKK...",
    "....KKKSSAAAAACCCCCCCCCCCCAAAAASSKKKK....",
    ".....KKKSSSAAAAAAACCCCAAAAAAASSSKKKK.....",
    "......KKKKSSSAAAAAAAAAAAAAASSSKKKK.......",
    ".......KKKKKSSSSSSSSSSSSSSSSKKKKK........",
    ".........KKKKKKSSSSSSSSSKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKK............",
    "..............KKKKKKKKKKK................"
  ] };

  const left = { x: -1, y: 2, rows: [
    "......KKKK............",
    "....KKVVVVKKKK........",
    "..KKVVVUUUVVVVK.......",
    ".KVVUUUUUUUUVVVK......",
    ".KVVUULLLUUUUUVK......",
    "..KVVULLLLLLUUVVK.....",
    "..KVVUULYYLLUUVVK.....",
    "..KVUUULYYYLUUVVK.....",
    ".KVLLLUULYYYUUVK......",
    ".KUUULLLLLYYYUVK......",
    "KVVUUUULLLLYYUUK......",
    ".KVVUUUUULLYYYUK......",
    "..KVVUUUUUULYYYUK.....",
    "...KKVVVVVVUUYYYUK....",
    ".....KVVVVVVUUYYYVK...",
    "......KKKKKKVUUYYYK...",
    "............KVUUYYVK..",
    ".............KVVYYYVK.",
    "..............KKVYYYVK",
    "................KVYYYK",
    ".................KVYYK",
    "..................KKK."
  ] };

  const right = { x: 19, y: 3, rows: [
    "..........KKKKKKK.....",
    ".........KVVVVVVVK....",
    "........KVVVVNNUVVK...",
    ".......KVVVNNUUUUNVK..",
    "......KVVNNUUUUUUUNNK.",
    ".....KVNNUUUUULLUUUVVK",
    ".....KVNNUUUULLLNNNVVK",
    ".....KVNNUUULLLNNNVVK.",
    ".....KVNUUULLLNNNNVVK.",
    "....KVVNUULLLNNNNVVK..",
    "....KVVNULLLUNNVVVVK..",
    "....KVNNLLLNNNVVKKK...",
    "....KVNNYLNNNNVVK.....",
    "...KVNNYLLNVVVVK......",
    "...KVNYLLVVVVVVK......",
    "..KVNYLLKKKKKKK.......",
    "..KVYLLVK.............",
    ".KVYLLVK..............",
    ".KLLLVK...............",
    "KVLLVVK...............",
    "KVVVVK................",
    ".KKKK................."
  ] };

  const middle = { x: 12, y: -1, rows: [
    ".......KKK.....",
    "...KKKKNNNK....",
    "..KNNNNNLUNKK..",
    "..KNNULLLLUUNK.",
    "...KNLLLLLLUUNK",
    "..KKULLLLLLLUNK",
    ".KNNUULYYLLUNNK",
    ".KNUUULYYUUUNK.",
    "KNNLLLLYYUUNNK.",
    "KNUULLLYYUUNNK.",
    ".KNUULLYYUUUNNK",
    "..KNUUUYYUUUNNK",
    "..KNNNUYYUUNNK.",
    "...KNNUYYUNNK..",
    "...KNNYYYNNK...",
    "...KNNYYUNK....",
    "...KNNYYUNK....",
    "....KNYYUNK....",
    "....KNYYNNK....",
    "...KNNYYNNK....",
    "...KNNYYNK.....",
    "...KNNYYNK.....",
    "...KNNYYNK.....",
    "....KKNNNK.....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    bend(tip, (j, y) => Math.max(0, y - 42) * Math.sin(a + 1) * .27);
    paint(root);
    bend(right, (j, y) => (22 - y) * .124 * Math.sin(a - .92));
    bend(left, (j, y) => (22 - y) * .124 * Math.sin(a + .92));
    bend(middle, (j, y) => (22 - y) * .1 * Math.sin(a));
    return canvas;
  };
})();
return turnip_16bit;
},
function(){
const chinesecabbage_16bit = (() => {
  // 白菜　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE",
    W: "#fffef3", Y: "#def36c", F: "#fff9dd", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#97d638", z: "#f3ffb1"
  };

  const heart = { x: -1, y: -2, rows: [
    "...................KKKK...................",
    "..........KKKKK..KKKKKKKK.................",
    ".........KKKKKKKKKKKNNKKKKK..KKKKK........",
    ".......KKKKNNNKKKKNNNUNNKKKKKKKKKKK.......",
    "......KKKKNUUNNNNNNULUUNNNKKKKNNNKKK......",
    ".....KKKNNUUUUUNNUULLLUUUNNNNUUUNNKKK.....",
    ".....KKNNUUULLUUUUULzzLUUUUUUUUUUNNKK.....",
    ".....KKNUUUzzzzzzULLLLzzUUULLLUUUUNKKK....",
    ".....KKNUUUzzzzzzLLLLLYYLLLLLLLUUUNNKK....",
    ".....KKNUULLLLLLLLLLLYYYYLLLLLUUUUUNKK....",
    "...KKKKNUUULLLLYYLLLLYYYYYYYYUUULUUNKK....",
    "..KKKKKNUUUULLYYYYYLYYYYYYYYUUULLLUNKK....",
    "..KKNNNNUUUUUUYYYYYYYLYYYYYUUULLLLNNKKK...",
    ".KKKNNUUUULUUUUYLLYYYLLYYYYUUYLLLUNNKKKKK.",
    ".KKNUUUUUULLLUUYLLLYYLLLYYYYYYLLLUUNNNKKKK",
    ".KKNUUUUULLLLYYYYLLYYLLLLYYYYLLLUUUUUNNNKK",
    ".KKNUUUULLLLLLYYYLLLYLLLLLYYYLLLUUUUUUUNKK",
    "KKKNUUUULLLLLYYYYYLLYLLLLLYYYLLUUUUUUUUNKK",
    "KKNUUUULLLLLYYYYYYLLLLLLLLYYYYLLLUUUUUUNKK",
    "KKNUUULLLLLYYYYYYYYLLLLLLLLYYYLLLLLUUUNKKK",
    "KKNUUULLLLYYYYYYYYYYLLLLLLLLYYYLLLLLUUNKK.",
    "KKKUUULLLLYYYYYYYYYYLLLLLLLLLYYLLLLLUUNKK.",
    ".KKNUUULLLYYYYYYYYYYLLLLLLLLLYYLLLLUUUNKK.",
    ".KKNUUULLLYYYYYYYYYYLLLLLLLLYYLLLLLUUUNKK.",
    ".KKNUUULLLLYYYYYYYYYLLLLLLLLYYLLLLUUUNNKK.",
    ".KKKNUULLLLYYYYYYYYYYLLLLLLYYYLLLLUUUNKKK.",
    "..KKNUULLLLYYYYYYYYYYYLLLLLYYYLLLLUUUNKK..",
    "..KKNUULLLLYYYYYYYYYYYYYLLYYYLLLLUUUUNKK..",
    "..KKNNUULLLYYYYYYYYYYYYYYLYYYLLLLUUUUNKK..",
    "..KKKNUULLLLYYYYYYYYYYYYYYYYYLLLUUUUNNKK..",
    "...KKNUULLLLYYYYYYYYYYYYYYYYLLLLUUUUNNKK..",
    "...KKNNULLLLYYYYYYYYYYYYYYYYLLLUUUUUNKKK..",
    "...KKKNUULLLLYYYYYYYYYYYYYYYLLLUUUUNNKK...",
    "....KKNUULLLLYYYYYYYYYYYYYYLLLLUUUUNNKK...",
    "....KKKNUULLLYYYYYYYYYYYYYYLLLUUUUNNNKK...",
    ".....KKNUULLLLYYYYYYYYYYYYYLLLUUUUNNKKK...",
    ".....KKNUUULLLYYYYYYYYYYYYYLLUUUUNNNKK....",
    ".....KKKNUULLLYYYYYYYYYYYYLLLUUUUNNKKK....",
    "......KKNUUULLLYYYYYYYYYYYLLUUUUNNNKK.....",
    "......KKNUUULLLYYYYYYYYYLLLLUUUUNNKKK.....",
    "......KKKUUUUUUYYYYYYYLLLLLUUUUNNNKK......",
    ".......KKNUUUUUUYYYYLLLLLLLUUUUNNKKK......",
    ".......KKKUUUUUUYYUUUUULLLUUUUNNNKK.......",
    "........KKUUUUUUUUUUUUUUUUUUUUNNKKK.......",
    "........KKNUUUUUUUUUUUUUUUUUUNNNKK........",
    "........KKKUUUUUUUUUNNNNNNNNNNNKKK........",
    ".........KKNNNNNNNNNNKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKK...................."
  ] };

  const left = { x: -1, y: 10, rows: [
    "......KK.................",
    "....KKVVK................",
    "..KKVVVUVK...............",
    ".KVVVUUUUVK..............",
    ".KVUUUUUUVVK.............",
    ".KVUUUUUUUVK.............",
    ".KVUUUFUUUVK.............",
    "KVVUUUFUUVK..............",
    "KVUUUUFUUVKKKK...........",
    "KVUUUULFVVVVVVK..........",
    "KVUUUULFUUVVVVVK.........",
    "KVUUULLFUUUUVVVVK........",
    "KVUUULLFLUUUUVVVK........",
    ".KUULLLWWLLLLUVVVK.......",
    ".KVULLLWWWLLLUUVVVKK.....",
    ".KVUULLLWWLALUUUVVVVKK...",
    ".KVUULLLWWWAALUUUVVVVVKK.",
    "..KUUULLLWWAAAUUUUUVVVVVK",
    "..KVUULLLWWWAAAUUUUUUVVVK",
    "..KVUUUALLWWACAALUUUUUUVK",
    "..KVUUUAAAWWWCCAALLUUUUVK",
    "..KVUUULAAAWWACCAAALLUUVK",
    "...KVUUUAACWWWCCCCAAAUUVK",
    "...KVUUUAACCWWACCCCAAUUVK",
    "...KVUUUAACCWWWCCCCCAUUVK",
    "....KVUUUAACCWWCCCCCAUUVK",
    "....KVVUUAACCWWCCCCCAUUVK",
    ".....KVUUAACCCCCCCCCAUUVK",
    "......KVUAACCCCCCCCCAAUVK",
    ".......KVUACCCCCCCCCCAUVK",
    ".......KVVACCCCCCCCCCAUVK",
    "........KVAACCCCCCCCCAUVK",
    ".........KAACCCCCCCCCAUVK",
    ".........KVACCCCCCCCCAUVK",
    "..........KAAAAACCCCCAVVK",
    "...........KKKKKKVVVVVVVK",
    ".................KKKKKKK."
  ] };

  const right = { x: 19, y: 12, rows: [
    "...............K.......",
    ".............KKVK......",
    "...........KKVVNVK.....",
    "..........KVVNNNNVK....",
    ".........KVNNNUNNVVK...",
    ".........KVNNNUNNNVK...",
    ".........KVNNUUNNVK....",
    ".........KVNNUUNNVKK...",
    ".........KVNNzzNNVVVKK.",
    ".........KVNUzzNNNNVVVK",
    "........KVVNUzzUUNNNNVK",
    ".......KVVNUzzzUUUUNNK.",
    ".......KVVNUzzUUUULNVK.",
    "......KVVNUUzzUUULNNVK.",
    ".....KVVNUULzzUULLNNVK.",
    "....KVVNNULLzzLLLNNVK..",
    "....KVVNUULzzzLLUNNVK..",
    "...KVVNNULAzzLLLNNNVK..",
    "..KVVNNULAAzzLLUANVK...",
    ".KVVNNULAAAzzLAAANVK...",
    ".KVVNNUAAAALAAAANVK....",
    "KVVNNUAACAAAAAAANVK....",
    "KVVNNAACCAAAACANVK.....",
    "KVVNAACCCAACCAAVVK.....",
    ".KVAAACCAACCCANVK......",
    ".KVAACCCCCCCAAVVK......",
    ".KVACCCCCCCCANVK.......",
    ".KVVCCCCCCCAAVK........",
    "..KVCCCCCCCAVVK........",
    "..KVCCCCCCAAVK.........",
    "..KVCCCCCCAVVK.........",
    "..KVCCCCCAVVK..........",
    "...KCCCAVVKK...........",
    "...KVAVVKK.............",
    "...KVVKK...............",
    "....KK................."
  ] };

  const front = { x: 8, y: 14, rows: [
    "................S.......",
    "...............SAS......",
    "..........S....SASL.....",
    ".........SLS..SAALL.....",
    ".........SLLS.SALLL.....",
    ".........YYLLSACLLL..S..",
    ".........YYYYLALLYL.SAS.",
    ".....LL.LYYYYLLLYYLSAAS.",
    "....SLLLLLYYYLYYYYLACAS.",
    "....SALLLLYYYYYYYLLCCAS.",
    "....SALLLLYYYYYYYLLCCS..",
    "....SALLCLYYCCYYYLCCAS..",
    "....SACLLCLYCCYYLCCCAS..",
    "....SACLLCCYCCYLCCCCAS..",
    "....SAACCCCCCCLCCCCCAS..",
    "....SAACCCCCCCCCCCCCAS..",
    "....SAACCCCCCCCCCCCCS...",
    "....SAACCWCCCCCCCCCAS...",
    "....SACCCWWCCCCCCCCAS...",
    "...SAACCCCWWFFCCWCCAAS..",
    "...SACCCCCWWFFCWWCCCAS..",
    "..SAACCCCWWWFFWWWCCCCAS.",
    "..SACCCWWWWWFFWWWCCCCAS.",
    ".SACCCWWWWWWFFWWCCCCCCAS",
    ".SACCWWWWWWWFFWWCCCCCCAS",
    "SACCCWWWWWWWFFWWCCCCCCAS",
    "KACCCWWWWWWWFFWWCCCCCCAK",
    "KACCCCWWWWWWFFWWWCCCCCAK",
    "KACCCCWWWWWWFFWWWCCCCAAK",
    "KACCCCWWWWWWFFWWWCWCCAAK",
    "KACCCCWWWWWWWWWWWCCCCAAK",
    "KACCCCCCCWWWWWCCCCCCCAAK",
    "KAACCCCCCCCCCCCCCCCCAAK.",
    ".KAACCCCCCCCCCCCCCAAAK..",
    "..KAACSSSSSSSSSSSSAKK...",
    "...KKAAAAAAAAAAAAAK.....",
    ".....KKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint(heart);
    const loosen = .5 - .5 * Math.cos(a);
    bend(left, (j, y) => Math.max(0, 42 - y) * -.105 * loosen);
    bend(right, (j, y) => Math.max(0, 44 - y) * .057 * (1 - Math.cos(a - .8)));
    paint(front);
    return canvas;
  };
})();
return chinesecabbage_16bit;
},
function(){
const cauliflower_16bit = (() => {
  // カリフラワー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE",
    W: "#fffef3", J: "#c29554", T: "#e4b561", Y: "#def36c",
    I: "#ffd894", F: "#fff9dd", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#97d638"
  };

  const stalk = { x: 9, y: 27, rows: [
    ".KKKKKK...................",
    "KSSSSSSKKKKKKKKKKKK.......",
    "KSSSSSSSSSSSSSSSSSSKKKKKK.",
    ".KSSSSSSSSSSSSSSSSSSSSSSSK",
    ".KSSSSSSSSSSSCCCCCCCCCCSK.",
    ".KSCCCCCCCCCCCCCCCCCCCSSK.",
    "..KSCCCCCCCCCCCCCCCCCCSK..",
    "..KSCCCWWCCCCCCCCCCCCSSK..",
    "...KSCCWWWWWWCCCCCCCSSK...",
    "...KSCCWWWWWWWWCCCCSSK....",
    "...KSSCWWWWWWWWCCCCSSK....",
    "....KSCWWWWWWWWCCCSSK.....",
    "....KSSWWWWWWWWCCCSSK.....",
    "....KSSCWWWWWWWCCCSSK.....",
    "....KSSCWWWWWWCCCCSSK.....",
    "....KSSCWWWWWWCCCCSSK.....",
    "....KSCCWWWWWWAAASSK......",
    "....KSCCWWWWWWAAASSK......",
    "....KSCCWWWWWWAAASSK......",
    "....KSCCCCCCCCCCCSSK......",
    "....KSSSSSSSSSSSSSSK......",
    ".....KKKKKKKKKKKKKK......."
  ] };

  const left = { x: -1, y: 17, rows: [
    "..KK......................",
    ".KVVKK....................",
    ".KVNVVKKK.................",
    ".KVNNNVVVKK...............",
    "KVVNNNNNVVVK..............",
    "KVVNNLLNNNVK..............",
    "KVVNNLLLNNNVK.............",
    ".KVVNULLUUNVK.............",
    ".KVVNNLLLUUNVK............",
    "..KVVNULLUUNVK............",
    "..KVVNULLLUUNVKK..........",
    "...KVVUULLUUNVVVKKKK......",
    "...KVVNULLLYYVVVVVVVK.....",
    "...KVVNNULLYYNVVNNNVVK....",
    "..KVVNNNNULYYNNNNNNNVK....",
    "..KVVNNNNULYYUUNNNNNVVK...",
    "..KVVNNNNUUYYUUUUUNNNVK...",
    "...KVVNNUUULLLUUULNNNNVK..",
    "...KVVNNUUUULLUUULNNNNVK..",
    "....KVVNUUUULLLUULNNNNNVK.",
    "....KVVNNUUUULLLLLUNNNNVK.",
    ".....KVVNNNUUULLLLUNNNNVVK",
    "......KVVNNNNUUULLLLNNNVVK",
    ".......KVVVNNNNUULLLLLNVK.",
    "........KKVVVNNNNUULLLLVK.",
    "..........KVVVVVVNNNNLLVK.",
    "...........KKKVVVVVVVNNK..",
    "..............KKKKKKVVVK..",
    "....................KKK..."
  ] };

  const right = { x: 18, y: 16, rows: [
    "..........................KK.",
    ".......................KKKVVK",
    "....................KKKVVNNVK",
    "..................KKVVVNNNNK.",
    ".................KVVVNNNNNVK.",
    "................KVVNNNNNUNVK.",
    "................KVVNNNNUUVVK.",
    "...............KVVNNNUUUNVK..",
    "...............KVVNNUUUUVVK..",
    "..............KVVNNNULLLVVK..",
    "..............KVVNNLLLLLVVK..",
    ".............KVVNNLLLLLNVVVK.",
    "...........KKVVVNLLLLLNNNVVK.",
    "..........KVVVVNLLLLLUNNNVVK.",
    ".........KVVVNNNLLLLLUUNNVVK.",
    ".......KKVVVNNNLYLLLLLUNVVK..",
    "......KVVVVNNULYLLUUUUUUVVK..",
    ".....KVVVNNUUUYLLUUUUUUUVK...",
    ".....KVVNNUUUYLLUUUUUUVVK....",
    "....KVVVNUUUYLUUUUUUNVVK.....",
    "....KVVNUUUYLLUUUNNNVVVK.....",
    "...KVVVNUUYLLLNNNNNVVVK......",
    "...KVVNUUYLLLNNNNVVVVK.......",
    "..KVVVUUYLLLNNNVVVVKK........",
    "..KVVNNNLLLNNVVVVKK..........",
    ".KVVVNNNLLNVVVVKK............",
    ".KVVNNNVVVVVVKK..............",
    "KVVVVVVVVVVKK................",
    ".KKKVVVVKKK..................",
    "....KKKK....................."
  ] };

  const curds = { x: 0, y: -2, rows: [
    "...................KKKKKKKKK...................",
    "..................KKKKKKKKKKK..................",
    ".................KKKFFFTFFFKKK.................",
    "...........KKKKKKKKFFWWWFFFFKKKKKKKK...........",
    "..........KKKKKKKKTFWWWWWFFFTKKKKKKKK..........",
    ".........KKKFFFTFFTWWWWWWWFFFFFTFFFKKK.........",
    "........KKKFFWWWFFIWWWWWWWIFFWWWFFFFKKK........",
    ".......KKKTFWWWTFFIWWWWWWWTFWWWWWFFFTKKK.......",
    ".....KKKKFTWWWWTFFIIWWWWWFTWWWWWWWFFTIKKK......",
    "....KKKKFFIWWWWTTFFIIWWWFFIWWWWWWWITTIIKKK.....",
    "...KKKFFFIIIFFFFFFIIIFFFFFIWWWWWWFFFTFFFKKK....",
    "..KKKFFFFFIFFFFFFFFIFFFFFFFFTFFFFFWWWFFFFKKK...",
    ".KKKTFFFWWWFFTFFFWWWFFFFFFWWWFFFFWWWWWFFFTKKK..",
    ".KKITFFWWWWWITFFWWWWWFFTFWWWWWFFFTWWWWWFFTIKKK.",
    ".KKITTWWWWWWITTWWWWWWWFTWWWWWWWFFTIWWWWITTIIKKK",
    "KKKFFIWWWWWWFFIWWWWWWFFIWWWWWWWITTIIWWWITIIIJKK",
    "KKTFFIWWWWWTFFIWWWWWTFFIWWWWWWWITIIIJWIIIIIIJKK",
    "KKTFFIIITIIIFFIIWWWWTFFIIWWWWWIIIIIIJIIIIIIJJKK",
    "KKTTIFWWWFFFTFFIIWWWTTFFIIWWWIIIFFFTFFFIIJJJKKK",
    "KKJITWWWWWFFFFIIIFFFIFFFIIIFFFIFFWWWFFFFIJJKKK.",
    "KKKIIWWWWWFFFFFIFFFFFFFFFIFFFFFFWWWWWFFFTJJJKK.",
    "KKIFIWWWWTFFFWWWFFFTFFFWWWFFFFFTWWWWWWFFTIJJKK.",
    "KKTFIIWWITFFWWWWWFITFFWWWWWFFFFTWWWWWWITTIIJKK.",
    "KKIFFIIIITTWWWWWWWITTWWWWWWWFFTTTWWWWWITIIIJKK.",
    "KKJTTIIIFFIWWWWWWWFFIWWWWWWWITTIIWWWWIIIIIIJKK.",
    "KKKTJIITFFIWWWWWWTFFIWWWWWWWITIIIJWWIIIIIIJJKK.",
    ".KKJTIITFFIIWWWWWIIITIIIWWIWWWIIIJIIIIIIJJJKKK.",
    ".KKKJTJTTFFIIWWWIFWWWFFFWIWWWWWFFJIIJIIIJJJKK..",
    "..KKKJJJTTTTIIIITWWWWWFFTIWWWWWIFTIJJIIJJJKKK..",
    "...KKJJJTTTTIIIIIWWWWWIFIIWWWWWIFIJJJJJJTJKK...",
    "...KKKJJJJIIIIIFIWWWWWIITIIWWWIITIJTJJJTJKKK...",
    "....KKKJJJJIIITFIIWWWIIIIFIIIIIIIIJTTJJJKKK....",
    ".....KKKJJJJJJIFFIIIIITTJJTIIIIIIJJJJJJKKK.....",
    "......KKKJJJJJJTTIIIIIIIJTIIITIIITJJJJKKK......",
    ".......KKKJJJJTTJIIIJIIIJJTJTTTJTJJJJKKK.......",
    "........KKKJJJJJTIIITIIITJJJTTTJJJJJKKK........",
    ".........KKKKJJJJTJTTTJTJJJJJJJJJJKKKK.........",
    "..........KKKKKKJJJTTTJJJJJJJJJKKKKKK..........",
    "............KKKKKKKJJJJJJJJKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "..................KKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 64;
    paint(stalk);
    paint(curds);
    const open = pulse(t, 5, 23, 31, 53);
    bend(right, (j, y) => Math.max(0, 43 - y) * .15 * open);
    bend(left, (j, y) => Math.max(0, 43 - y) * -.14 * pulse(t, 11, 29, 37, 59));
    return canvas;
  };
})();
return cauliflower_16bit;
},
function(){
const bittermelon_16bit = (() => {
  // ゴーヤ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#bfec65", V: "#0d4826", N: "#0b7838",
    U: "#2fa442", L: "#72d43c", z: "#cfffb6"
  };

  const stalk = { x: 37, y: 0, rows: [
    ".............K.",
    "............KVK",
    "....K......KVVK",
    "...KVKK...KKVVK",
    "...KVVVKKKVVLVK",
    "..KVVVVVVVVLVVK",
    "..KVUUUVVVLVVVK",
    "..KVUUUUULVVVK.",
    ".KVVVVUUUVVVK..",
    ".KVVVVVKVVVK...",
    "KVVVVVVKKKK....",
    "KVVVVVK........",
    ".KVVVVK........",
    "..KKVVK........",
    "....KK........."
  ] };

  const melon = { x: -2, y: 4, rows: [
    ".....................................KKKKK.......",
    "....................KKKKK.KKKKK....KKKKKKKKK.....",
    "...................KKKKKKKKKKKKKKKKKKKLLLKKKK....",
    "..................KKKUUUKKKUUUKKKKKKVYYYLLLKKK...",
    "...............KKKKKLLLUUKKLUUKKVVVUUUYLLLLLKKK..",
    "..............KKKKKKLLLUUKLLLUVVVLUUUUNLLLLLNKK..",
    "..............KKUUUVLLLUUVVLLLLVNVUUUUNLLLLLNKK..",
    "...........KKKKKLUUVUUULLLVUYLLNYVUUUUNNLLLNNKKK.",
    "..........KKKKKLLLUVUUYYYLLYYYLNUVVUUUVNNNNNVVKK.",
    "..........KKUUUVLUUVVUYYYLLNYUUULUVVVVVUNNUUUVKK.",
    ".........KKKLUUVUUUVVNYYYLLNLLLLLLUVVVUVVUUUUUKKK",
    ".......KKKKLLLUVVVVLLNLLLLLNLLLVLUULLLUVVUUUUUVKK",
    "......KKKKKVLUUVKVKYLNLLLLLVLLLVULLVLUUUVUUUUUVKK",
    "......KKUUUVUUUVKKYYYLNLLUUVUUUUVLLVUUUUVVUUUVVKK",
    ".....KKKLUUKVVVLLLNYLLNNNLUVUUUUVLLLVVUUUVVVVVKKK",
    ".....KKLLLUVKVKYLLNLLLNNLLLUVUUUVUUUUVUUUVVVVVKK.",
    ".....KKVLUUVKKYYYLNNNNUUVLUUVVVUVUUUUVUUUVNNVKKK.",
    "....KKKVUUULLLNYLLNUNUUUVUUUVVVLUVUUUUVVVNNVVKK..",
    "....KKUUVVYYYLNLLLNUULUUUVVVNNLLLVVUUUUVNNVVKKK..",
    "...KKKLUUVYYYLLNNUUULLLUVUVUUUVLUUVUUUUUVVVVKK...",
    "...KKLLLUNYYYLLNLLLUVLUUVUULUUVUUUVUUUUUVVVKKK...",
    "...KKVLUUNLLLLLNLLLUVUUUUULLLUVVVVVUUUUUVVVKK....",
    "..KKKVUULNLLLLLVLLLUUVLLLUVLUUVNVNUVUUUVVVKKK....",
    "..KKUUVVYLNLLLNVUUUUUVLLLUVUUUVNNVUVVVVVVKKK.....",
    ".KKKLUUYYYNNNUUVUUUUUVLLLUUVVVUUUVUUVVVVKKK......",
    ".KKLLLUNYLLNNLUUVUUUUVUUUUUVVNUUUVUUUVVKKK.......",
    ".KKVLUUNLLLNLLLUVVVLUVUUUUUUUVUUUVVVVVKKK........",
    ".KKVUULLNNNUVLUUVVLLLUVUUUUUUVUUUVVVVKKK.........",
    ".KKKVVYLLNUUVUUUVUVLUUVVVUUUUVUUUVVVKKK..........",
    "..KKKYYYLNLUUVUUUUVUUUVVVUUUUUVVVVVKKK...........",
    "...KKNYLLLLLUVLUUNNVVUUUVUUUUUVVVVKKK............",
    "..KKKNUUUUUUULLLUVNNVUUUVUUUUUVVVKKK.............",
    ".KKKKLUUULLUUVLUUUNNVUUUVVUUUVVVKKK..............",
    ".KKLLLLLUULUUVUUUUNNVUUUVVVVVVKKKK...............",
    "KKKYVLLLUUVUUVVUUUVNVUUUVVVVVKKKK................",
    "KKYYVLLLUUVUUVVUUUVNNVVVVVVKKKK..................",
    "KKNUUUUUUVVUUVVUUUVNNNVVVKKKKK...................",
    "KKNLLLVVVVUUVNNVVVNVVVVKKKKK.....................",
    "KKNLLLNVVVVVVNNNVVVVVKKKKK.......................",
    "KKVLLLVVVVVVNNVVVVKKKKKK.........................",
    "KKKKNKVVVVVVVKKKKKKKKK...........................",
    ".KKKKKKKKKKKKKKKKKK..............................",
    "...KKKKKKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    bend(stalk, (j, y) => (11 - y) * Math.sin(a) * .15, Math.round(Math.cos(a)));
    paint(melon);
    melon.rows.forEach((row, j) => {
      const y = melon.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = melon.x + i;
        const d = Math.abs(x - y + 42 - t * 1.74);
        if (d < 4 && row[i] === "L") dot(x, y, "Y");
        if (d < 2 && row[i] === "Y") dot(x, y, "z");
      }
    });
    return canvas;
  };
})();
return bittermelon_16bit;
},
function(){
const enoki_16bit = (() => {
  // えのき　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#773a21", J: "#9c5525",
    O: "#c47e3b", T: "#e9a656", I: "#ffda92", F: "#fff6da",
    y: "#b48a5d"
  };

  const backLeft = { x: -1, y: 4, rows: [
    "..........KKKK..........",
    ".........KFFFIKK........",
    "........KFWWWFIIK.......",
    ".......KFFFFFFFIIK......",
    ".......KyFFFFFIIyK......",
    "........KyFFFIyyKK......",
    "...KKKK..KKyyyFFFIKK....",
    "..KFFFIKK.KFWFWWWFIIK...",
    ".KFWWWFIIKKFFFFFFFFIIK..",
    "KFFFFFFFIIKyyFFFFFIIyK..",
    "KyFFFFFIIyKKFyFFFIyyK...",
    ".KyFFFIyyK.KFWFyyyyK....",
    "..KKyyyFyK.KFWFFWFyK....",
    "...KFFWFyK.KyWFFWFFyK...",
    "...KyFWFFyKKyFWFWFFyK...",
    "....KFFWFyK.KFWyWFFyK...",
    "....KyFWFFyKKFWFWFFyK...",
    ".....KFFWFyKKFWFWFFyK...",
    ".....KyFWFFKKyFWFWFyK...",
    "......KFFWFyKyFWFWFyK...",
    "......KyFWFFKKFWFWFFyK..",
    "......KyFFWFyKFWFWFFyK..",
    ".......KyFFWFKyFyWFFyK..",
    ".......KyFFWFyyFWWFFyK..",
    "........KyFFWyKFWFWFyK..",
    "........KyFFWFKFWFWFyK..",
    ".........KFFFWyFFFWFFK..",
    ".........KyFFWFyFFWFFK..",
    ".........KyFFFWyFyWFFyK.",
    "..........KyFFWFFyWFFyK.",
    "..........KyFFFWFyFWFyK.",
    "...........KyFFWFFFWFyK.",
    "...........KyFFFyFFWFyK.",
    "............KyFFyFFFFFK.",
    "............KyFFFFFFFFK.",
    "............KyyFFFyFFFyK",
    ".............KyFFyyFFFyK",
    ".............KyyFyyFFFyK",
    "..............KyFyFFFFyK",
    "..............KyyyyyyyyK",
    "...............KyyyyyyyK",
    "...............KyyyyyyyK",
    "................KKKKKKK."
  ] };

  const backRight = { x: 21, y: 2, rows: [
    ".........KKKK..........",
    "........KFFFIKK........",
    ".......KFWWWFIIK.......",
    "......KFFFFFFFIIK......",
    "......KyFFFFFIIyK......",
    ".......KyFFFIyyKKKK....",
    "........KKyyyyKFFFIKK..",
    "........KWFFFyFWWWFIIK.",
    "......KKKWFFFyFFFFFFIIK",
    ".....KFFFIFFyyFFFFFIIyK",
    "....KFWWWFIIyKyFFFIyyK.",
    "...KFFFFFFFIIKKWyyyyK..",
    "...KyFFFFFIIyKKWFFFyK..",
    "....KyFFFIyyyKWFFFyyK..",
    ".....KWyyyyyyKWFFFyK...",
    ".....KWFFFyyKWFFFyyK...",
    ".....KWFFFyyKWFFFyK....",
    ".....KWFFyyyWFFFFyK....",
    "....KWFFFyFyWFFFyyK....",
    "....KWFFFyyyFFFFyK.....",
    "....KWFFFyyWFFFyyK.....",
    "....KWFFyyyFFFFyyK.....",
    "...KWFFFyyyFFFyyK......",
    "...KWFFFyFyFFFyyK......",
    "...KWFFFyyyFFFyK.......",
    "..KWFFFyyyyFFyyK.......",
    "..KWFFFyyyFFFyyK.......",
    "..KWFFFyFyFFyyK........",
    "..KWFFFyyyFFyyK........",
    ".KWFFFFyyyFFyK.........",
    ".KWFFFyyyyFyyK.........",
    ".KWFFFyyyFFyyK.........",
    ".KWFFFyFyFyyK..........",
    "KWFFFFyyyFyyK..........",
    "KWFFFyyyyyyK...........",
    ".KFFFyyyyyyK...........",
    "KFFFFyyyFyyK...........",
    "KFFFFyFyyyK............",
    "KFFFyyyyyyK............",
    "KFFFyyyyyyK............",
    "KFFFyyyyyK.............",
    "KyyyyyyyyK.............",
    "KyyyyyyyK..............",
    "KyyyyyyyK..............",
    ".KKKKKKK..............."
  ] };

  const middle = { x: 14, y: 0, rows: [
    "....KKKK.........",
    "...KFFFIKK.......",
    "..KFWWWFIIK......",
    ".KFFFFFFFIIK.....",
    ".KyFFFFFIIyK.....",
    "..KyFFFIyyKKK....",
    "...KKyyyyFFFIKK..",
    "....KWFFFWWWFIIK.",
    "....KWFFFFFFFFIIK",
    "....KWFyFFFFFIIyK",
    "....KWFFyFFFIyyK.",
    "....KWFFyKyyyyK..",
    "...KKWFFyKWFFyK..",
    "..KFFFIFyKWFFyK..",
    ".KFWWWFIIKWFFyK..",
    "KFFFFFFFIIWFFyK..",
    "KyFFFFFIIyFFFyK..",
    ".KyFFFIyyWFFFyK..",
    "..KKyyyyyWFFFyK..",
    "...KWFFyyWFFyyK..",
    "...KWFFyyWFFyyK..",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyyWFFyK...",
    "...KWFFyWFFFyK...",
    "...KWFFyWFFFyK...",
    "...KWFFyWFFFyK...",
    "...KWFFyWFFFyK...",
    "...KWFFyWFFFyK...",
    "...KWFFyWFFyyK...",
    "...KWFFyWFFyyK...",
    "...KFFFyFFFyK....",
    "...KFFFyFFFyK....",
    "...KFFFyFFFyK....",
    "...KFFFyFFFyK....",
    "...KFFFyFFFyK....",
    "...KFFFyFFFyK....",
    "...KyyyyyyyyK....",
    "...KyyyyyyyyK....",
    "...KyyyyyyyyK....",
    "....KKKKKKKK....."
  ] };

  const left = { x: 0, y: 14, rows: [
    "........KKKK..........",
    ".......KFFFIKK........",
    "......KFWWWFIIK.......",
    ".....KFFFFFFFIIK......",
    ".....KyFFFFFIIyK......",
    "......KyFFFIyyK.......",
    "...KKKKKKyyyFyK.......",
    "..KFFFIKKFWFFyK.......",
    ".KFWWWFIIyFWFyK.......",
    "KFFFFFFFIIFWFFyK......",
    "KyFFFFFIIyFFWFyK......",
    ".KyFFFIyyKyFWFFK......",
    "..KKyyyFyKKFFWFyK.....",
    "...KyFFWFyKyFWFyK.....",
    "....KFFWFFKyFWFFK.....",
    "....KyFFWFyKFFWFyK....",
    ".....KyFFWFKyFWFyK....",
    ".....KyFFFWyyFFWFK....",
    "......KyFFFWKFFWFyK...",
    "......KyFFFFWyFFWyK...",
    ".......KyFFFWyFFWFK...",
    ".......KyyFFFWFFFWyK..",
    "........KyFFFFyFFWFK..",
    ".........KyFFFyFFFFK..",
    ".........KyyFFFyFFFyK.",
    "..........KyFFFyFFFFK.",
    "..........KyyFFyFFFFK.",
    "...........KyFFFyFFFyK",
    "...........KyyFFyFFFyK",
    "............KyyyyyyyyK",
    "............KyyyyyyyyK",
    ".............KyyyyyyyK",
    "..............KKKKKKK."
  ] };

  const right = { x: 22, y: 14, rows: [
    ".......KKKK.........",
    "......KFFFIKK.......",
    ".....KFWWWFIIK......",
    "....KFFFFFFFIIK.....",
    "....KyFFFFFIIyK.....",
    ".....KyFFFIyyKKK....",
    "......KWyyyyFFFIKK..",
    "......KWFFFyWWWFIIK.",
    ".....KWFFFyyFFFFFIIK",
    ".....KWFFFyFFFFFIIyK",
    ".....KWFFFyyFFFIyyK.",
    "....KWFFFyyKWyyyyK..",
    "....KWFFFyyWFFFyyK..",
    "....KWFFFyWFFFFyyK..",
    "...KWFFFyyWFFFyyK...",
    "...KWFFFyyFFFFyyK...",
    "..KWFFFFyFFFFyyK....",
    "..KWFFFFyFFFFyyK....",
    "..KWFFFyyFFFyyK.....",
    ".KWFFFFyyFFFyyK.....",
    ".KWFFFFyFFFyyK......",
    "KWKFFFyyFFFyyK......",
    "KWFFFFyyFFyyK.......",
    ".KFFFFyFFFyyK.......",
    ".KFFFyyFFyyK........",
    "KFFFFyyFFyyK........",
    "KFFFFyFFyyK.........",
    "KFFFyyFFyyK.........",
    "KFFFyyFyyK..........",
    "KyyyyyyyyK..........",
    "KyyyyyyyK...........",
    "KyyyyyyyK...........",
    ".KKKKKKK............"
  ] };

  const center = { x: 11, y: 17, rows: [
    "............KKKK....",
    "...........KFFFIKK..",
    "...KKKK...KFWWWFIIK.",
    "..KFFFIKKKFFFFFFFIIK",
    ".KFWWWFIIKyFFFFFIIyK",
    "KFFFFFFFIIKyFFFIyyK.",
    "KyFFFFFIIyKKKyyyyK..",
    ".KyFFFIyyK..KWFFyK..",
    "..KKyyyyKKKKWFFFyK..",
    "...KFWFFFFFIWFFFyK..",
    "...KFWFFWWWFIIFFyK..",
    "...KyWFFFFFFFIIyyK..",
    "...KyWyFFFFFIIyyyK..",
    "....KFWyFFFIyyFyK...",
    "....KFWFyyyyyFFyK...",
    "....KFWFFWFFyFFyK...",
    "....KFWFFWFFyFFyK...",
    "....KyFWFWFFyFFyK...",
    "....KyFWFWFFyFFyK...",
    ".....KFWFWFFyFFyK...",
    ".....KFFFFFFyFFyK...",
    ".....KFFFFFFyFyyK...",
    ".....KFFFFFFyFyyK...",
    ".....KyFFFFFyFyK....",
    ".....KyFFFFFyFyK....",
    "......KFFFFFyFyK....",
    "......KyyyyyyyyK....",
    "......KyyyyyyyyK....",
    "......KyyyyyyyyK....",
    ".......KKKKKKKK....."
  ] };

  const root = { x: 11, y: 34, rows: [
    "...........K...K.....",
    "...KKK...KKHKKKIKK...",
    "..KIFFKKKIIHHIIIKHK..",
    "..KIFFKIIIIIIIIIHHK..",
    "..KTFFFIIIIIIIITTHK..",
    ".KHTIFFIIIIIIIITTHHK.",
    ".KHTIFFIIIIIITTTTOHK.",
    ".KHTIFFIIIIITTTTOOHK.",
    ".KOTTIITIIITTTJJOOHK.",
    "KHOTTITTTTITTTJJOOHHK",
    "KHOTTTTTTTTTTTOOOOOHK",
    "KHOOOOTIITTOOOOOOOOHK",
    ".KHOJJJIIOOOOOOOOOHK.",
    "..KHOOOOOJJJJJJOOHHK.",
    "..KHHHHHHOOOOOOHHHK..",
    "...KHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (const [i, part] of [backLeft, backRight, middle, left, right, center].entries()) {
      const sway = Math.sin(a - i * .52);
      bend(part, (j, y) => Math.max(0, 39 - y) * sway * .066);
    }
    paint(root);
    return canvas;
  };
})();
return enoki_16bit;
},
function(){
const raspberry_16bit = (() => {
  // ラズベリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#8a1035", E: "#bc0b3c",
    R: "#f2184b", P: "#ff6789", j: "#690f30", I: "#ffb5b6"
  };

  const berry = { x: -3, y: -3, rows: [
    "........................KKKKKKK..................",
    "................KKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKKKEEEEEKKK................",
    ".............KKKKEEEEEKRPPPRRREKKKKKKKK..........",
    "........KKKKKKKRPPPRRRRPPPPPRRREKKKKKKKK.........",
    "......KKKKKKKKRPPPPPRRPPIIIPPRREEEEEEEKKK........",
    ".....KKKKEEEEEPPIIIPPRRPIIIPRRRRPPPRRREKKK.......",
    "....KKKRPPPRRRRPIIIPRRRRPPPRRRRPPPPPRRREKKK......",
    "....KKRPPPPPRRRRPPPRRRRRRRRRRRPPIIIPPRREEKK......",
    "...KKKPPIIIPPRRRRRRRRMRRRRRRRRRPIIIPRRRREKKK.....",
    "...KKRRPIIIPRMRRRRRRRRjjjjjRRRRRPPPRRRRREMKKK....",
    "...KKRRRPPPRRRRRRRjjjjjjjjjjjjjRRRRRRREEEEEKKK...",
    "...KKRRRRRRRRRMRjjjjjjjjjjjjjjjEEEEERPPPRRREKKK..",
    "...KKMRRRRRREEEEEjMjjjjjjjjjjRPPPRRREPPPPRRREKKK.",
    "..KKKKEEEERPPPRRREjjjEEEEEjjRPPPPPRRREIIPPRREEKK.",
    ".KKKRPPPRRPPPPPRRRERPPPRRREjPPIIIPPRREEIPRRRREKKK",
    ".KKRPPPPPPPWWIPPRRRPPPPPRRRRRPIIIPRRRREPRRRRREMKK",
    "KKKPPIIIRRPWWIPRRRPPIIIPPRRRRRPPPRRRRREMRRRRREMKK",
    "KKRRPIIIRRRPPPRRRRRPIIIPRRRRRRRRRRRRRREMRRRREEMKK",
    "KKRRRPPPRRRRRRRRRRRRPPPRRRRMRRRRRRRRREEEEERREMKKK",
    "KKRRRRRRMRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRREEMMKK.",
    "KKMRRRREEEEERRRRRMRRRRRRRRREMRRRRRRPPPPPRRREMKKK.",
    "KKKRRRPPPRRRERRRRERRRRRRRREEEEEEEEPPIIIPPRREEKK..",
    ".KKMRPPPPPRRREEEEEEEERRRRPPPRRREMRRPIIIPRRRREKKK.",
    ".KKKPPWWIPPRRERPPPRRREERPPPPPRRRERRRPPPRRRRREMKK.",
    ".KKRRPWWIPRRRRPPPPPRRREPPIIIPPRREERRRRRRRRRREMKK.",
    ".KKRRRPPPRRRRPPWWIPPRRRRPIIIPRRRRERRRRRRRRREEMKK.",
    ".KKRRRRRRRRRRRPWWIPRRRRRRPPPRRRRREEEEEERRRREMKKK.",
    ".KKMRRRRRRRRRRRPPPRRRRRRRRRRRRRRRPPPRRRERREMMKK..",
    ".KKKRRRRRRRRRRRRRRRRRREEEEERRRRRPPPPPRRREEMMKKK..",
    "..KKMRRRRRRREEEEERRRERRRRREEERRPPIIIPPRREEMKKK...",
    "..KKKMMEEERPPPRRRERRPPPPPRRREERRPIIIPRRRREKKK....",
    "...KKKMMMRPPPPPRRRRPPIIIPPRRREMRRPPPRRRRREMKK....",
    "....KKKKMPPWWIPPRRRPPIIIPPRRREERRRRRRRRRREMKK....",
    ".....KKKRRPWWIPRRRRPPPPPPPRRRRERRRRRRRRREEMKK....",
    "......KKRRRPPPRRRRRRPPPPPRRRRREMRRRRRRRREMKKK....",
    "......KKRRRRRRRRRRRRRRRRRRRREEEEERRRRRREMMKK.....",
    "......KKMRRRRRRRRMRRRRRRRRRPPPRRREEEEEEMMKKK.....",
    "......KKKRRRRRRRRREEERRRRRPPPPPRRREMMMMMKKK......",
    ".......KKMRRRRRRRRRRRRERRPPIIIPPRREEMMKKKK.......",
    ".......KKKMMEEERWWIPPREERRPIIIPRRRREKKKKK........",
    "........KKKMMMRRWWIPPRRERRRPPPRRRRREMKK..........",
    ".........KKKKMRRPPPPPRREMRRRRRRRRRREMKK..........",
    "..........KKKKRRRRRRRRREMRRRRRRRRREEMKK..........",
    "............KKMRRRRRRREEMRRRRRRRRREMKKK..........",
    "............KKKRRRRRRREMMMRRRRRRREMMKK...........",
    ".............KKMMMEEEMMMMMMMEEEEEMMKKK...........",
    ".............KKKMMMMMMMMMMMMMMMMMMKKK............",
    "..............KKKKMMMKMMMMMMKMMMKKKK.............",
    "...............KKKKKKKKKKMMKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKK................",
    "........................KKKK....................."
  ] };

  const bottom = { x: 15, y: 37, rows: [
    ".....MMM.....",
    "..MMMEEEMM...",
    ".MRRRRRRREM..",
    ".MRPIIPPREEM.",
    "MRRPIIPPRREM.",
    "MRRPPPPPRREMM",
    "MRRRRRRRRREMM",
    "MMRRRRRRREEMM",
    ".MRRRRRRREMM.",
    ".KKKKEEEKKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 48;
    const spring = pulse(t, 5, 11, 12, 20) - .5 * pulse(t, 20, 25, 26, 32);
    stretch(berry, 21, 46, 1, 1 - .065 * spring);
    const y = Math.round(1.3 * pulse(t, 9, 13, 14, 19));
    paint(bottom, 0, y);
    const glow = 44 - t * 1.21;
    berry.rows.forEach((row, j) => {
      const sy = 46 + Math.round((berry.y + j - 46) * (1 - .065 * spring));
      if (Math.abs(sy - glow) > 3) return;
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "P") dot(berry.x + i, sy, "I");
      }
    });
    return canvas;
  };
})();
return raspberry_16bit;
},
function(){
const dragonfruit_16bit = (() => {
  // ドラゴンフルーツ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", M: "#87133a", E: "#ce214d", N: "#18733a",
    U: "#39ad32", L: "#91df38", m: "#a90d42", r: "#f82364",
    p: "#ff6994", u: "#ffbbc9"
  };

  const body = { x: 2, y: 7, rows: [
    "................KKKKKKK...................",
    "............KKKKKKKKKKKKKK................",
    "...........KKKKKKMMMMMKKKKKKK.............",
    "..........KKKMMMMMMMMMMMMKKKKKK...........",
    ".........KKKMMMMMMMMmmmmMMMMKKKK..........",
    "........KKKMMMMmrrrmmmmmmmMMMMKKK.........",
    ".......KKKMMMMmrrrrrrrrrmmmmMMMKKK........",
    "......KKKMMMmmrrppppprrrrrrmmmMMKKK.......",
    ".....KKKMMMmrrppppppppppprrrmmmmMKKK......",
    "....KKKMMMmrpppppppppppprrrrrmmmmMKK......",
    "...KKKMMmmrpppuupppppprrrrrrrrrmmmKKK.....",
    "...KKMMmmrrppuuuppppprrrrrrrrrrrmmMKKK....",
    "..KKKMMmrrpppuupppprrrrrrrrrrrrrrmmMKKK...",
    "..KKMMmmrpppuuupprrrrrrrrrrrrrrrrrmMMKKK..",
    "..KKMMmrpppuuuppprrrrrrrrrrrrrrrrrmmMMKK..",
    "..KKMmmrppuuuppprrrrrrrrrrrrrrrrrrmmMMKK..",
    ".KKKMmrpppuupppprrrrrrrrrrrrrrrrrrrmmMKKK.",
    ".KKMmmpppuuuppprrrrrrrrrrrrrrrrrrrrmmMMKK.",
    ".KKMmrpppuupppprrrrrrrrrrrrrrrrrrrrmmmMKK.",
    "KKKmmrpppppppprrrrrrrrrrrrrrrrrrrrrmmmMKK.",
    "KKMmrrpppppppprrrrrrrrrrrrrrrrrrrrrrmmMKK.",
    "KKMmrrpppppppprrrrrrrrrrrrrrrrrrrrrrmmMKK.",
    "KKMMmppppppppprrrrrrrrrrrrrrrrrrrrrrmmMKKK",
    "KKMMmpppppppppprrrrrrrrrrrrrrrrrrrrrmmMMKK",
    "KKKMmpppppppppprrrrrrrrrrrrrrrrrrrrmmmMMKK",
    ".KKMmpppppppppprrrrrrrrrrrrrrrrrrrrmmmMMKK",
    ".KKMMmppppppppprrrrrrrrrrrrrrrrrrrrmmmMMKK",
    ".KKMMmrppppppprrrrrrrrrrrrrrrrrrrrmmmmMMKK",
    ".KKMMmrrpppprrrrrrrrrrrrrrrrrrrrrrmmmmMKKK",
    ".KKMMmmrrprrrrrrrrrrrrrrrrrrrrrrrrmmmmMKK.",
    ".KKKMMmrrrrrrrrrrrrrrrrrrrrrrrrrrmmmmmMKK.",
    "..KKMMmrrrrrrrrrrrrrrrrrrrrrrrrrrmmmmMKKK.",
    "..KKMMmmrrrrrrrrrrrrrrrrrrrrrrrrEmmmMMKK..",
    "..KKMMMmrrrrrrrrrrrrrrrrrrrrrrEEmmmmMKKK..",
    "..KKKMMMmmrrrrrrrrrrrrrrrrrrEEEmmmmMMKK...",
    "...KKKMMMmmmrrrrrrrrrrrrrrEEEEEmmmMMKKK...",
    "....KKKMMMmmmmrrrrrrrrrrEEEEEEmmmMMKKK....",
    ".....KKMMMMMmmEEEEEEEEEEEEEEEmmmMMKKK.....",
    ".....KKKMMMMMmmEEEEEEEEEEEEmmmMMKKKK......",
    "......KKKMMMMMmmmEEEEEEEmmmmMMMKKKK.......",
    ".......KKKKMMMMMMMMEEmmmmmMMMMKKK.........",
    "........KKKKKKMMMMMMMMMMMMMKKKKK..........",
    "..........KKKKKKKKMMMMKKKKKKKKK...........",
    ".............KKKKKKKKKKKKKKK..............",
    ".................KKKKKK..................."
  ] };

  const top = { x: 8, y: -1, rows: [
    "............KK..............",
    "...........KNmK.............",
    "...........KUNNKK...........",
    "...........KULNNNK..........",
    ".KKKK.....KNULLNNmK.......K.",
    "KmmmmKKKK.KUULLUNmK......KUK",
    ".KUUUmmmmKKUULLUNmK....KKUUK",
    ".KmUUUUUmmKUULUNNmK...KmULmK",
    "..KmUUUUUmNNULUNNmmK.KUULUmK",
    "..KmUUUUUmNNUUUNNmmKKUULUUmK",
    "...KmUUUUUmNNUNNmmmmUULUUmK.",
    "...KmmUUUUrNNUNNrmmUUUUUUmK.",
    "....KmmUUUUrNNNrrrrrUUUUmmK.",
    "....KmmrrUUrNNNrrrrrUUUUmmK.",
    "....KmmrrrrrrNrrrrrrrUUmmK..",
    "....KmrrrrrrrrrrrrrrrUmmK...",
    "....KmrrrrrrrrrrrrrrmmmmK...",
    "....KmmmrrrrrrrrrrrmmmmK....",
    ".....KmmmmrrrrrrrrmmmmK.....",
    "......KKmmmmrrrrrmmmKK......",
    "........KmmmmmrrmmKK........",
    ".........KmmmmmmKK..........",
    "..........KKmmKK............",
    "............KK.............."
  ] };

  const lower = { x: 13, y: 27, rows: [
    ".K...............................",
    "KNK..............................",
    "KNNK.............................",
    "KNUNKK.........................K.",
    "KNNLLNKK.....K...............KKNK",
    "KNNLLLNNKK.KKMK.............KNNNK",
    "KNNNLLLLNNKMMMK...........KKNNUK.",
    ".KNNULLLLUNNMMK..........KNNULUK.",
    "..KNNUULLUUNMMK....KKKKKKNNLLUNK.",
    "...KrUUUUUUrMK....KMMMMMNULUUUMK.",
    "..KrrrNUUUNrMK..KKMMMMNNUUUUUNK..",
    ".KrrrrrNNNrMMK.KMMMMMNNNNUUNNMK..",
    "KrrrrrrrrNrMMKKMMMMMMMMMNNNMMK...",
    "KMrrrrrrrrrMK..KMMMMMMMMMMMKK....",
    ".KMrrrrrrMMMK..KMMMMMMMMMKK......",
    ".KMMrrMMMMMK....KMMMMMMKK........",
    "..KMMMMMMMK......KKKKKK..........",
    "..KMMMMKKK.......................",
    "...KKKK.........................."
  ] };

  const left = { x: -1, y: 21, rows: [
    ".KK...............",
    "KMNKK.............",
    ".KMUNKK...........",
    ".KMNLUNKK.........",
    "..KMNLLUNKKK......",
    "..KMNUULUUNNKK....",
    "...KMNUUUUUUUNK...",
    "...KMNNUUUUUNNMK..",
    "....KMNNNUUNNrMMK.",
    "....KMMrNNNNNrrMK.",
    ".....KMMrrNNrrrMMK",
    ".....KMMMrrrrrrrMK",
    "......KMMMrrrrrMMK",
    "......KMMMMrrMMMK.",
    ".......KMMMMMMMMK.",
    "........KKKKMMMMK.",
    "............KKKK.."
  ] };

  const right = { x: 30, y: 12, rows: [
    ".............K..",
    "............KmK.",
    "...........KmNK.",
    "...........KNNK.",
    "..........KmNUK.",
    ".........KmNUUmK",
    ".......KKKULUNmK",
    "....KKKmNULUUNmK",
    "...KmmNNULUUNNmK",
    "..KmNNUULUUUNNmK",
    "..KNNUUUUUUNNmK.",
    ".KmmmNNUUNNmmmK.",
    ".KmrrrrNNrmmmK..",
    "KmrrrrrrrrmmmK..",
    "KmrrrrrrrmmmK...",
    ".KmrrrrmmmmmK...",
    ".KmrrmmmmmmK....",
    "..KmmmmmmKK.....",
    "..KmmKKKK.......",
    "...KK..........."
  ] };

  const center = { x: 16, y: 16, rows: [
    "...........N....",
    "..........NU....",
    ".........MUU....",
    ".....MMMrNUUN...",
    "...MrrNNNUUNN...",
    "..NNNNULLLUNNM..",
    "..rUULLLLLUNNM..",
    "..rNULLLUUNNrrM.",
    ".rrrNNUUNNNrrrrM",
    ".ruuuNNNNNrrrrrM",
    "MMuuurrNNrrrrrM.",
    ".MMrrrrrrrrrrrM.",
    "..MMrrrrrrrrrMM.",
    "...MMrrrrrrrrM..",
    "....MMrrrrMMMM..",
    ".....MMMMMMMM...",
    "......MMMMM.....",
    ".......MM......."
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
    const t = frame % 64;
    paint(body);
    for (const [i, part, pivot, sign] of [[0,lower,42,1],[1,left,33,-1],[2,right,29,1],[3,center,30,-1],[4,top,19,1]]) {
      const flick = pulse(t - i * 6, 3, 12, 15, 26);
      bend(part, (j, y) => (pivot - y) * flick * sign * .17);
    }
    return canvas;
  };
})();
return dragonfruit_16bit;
},
function(){
const pistachio_16bit = (() => {
  // ピスタチオ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", H: "#724130", J: "#9d5c39",
    T: "#c68c5e", Y: "#f1fb80", I: "#efbd7c", F: "#ffe3a6",
    V: "#12482e", N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const shell = { x: -1, y: 2, rows: [
    "...................................KKKKK............",
    "................................KKKKKKKKKK..........",
    ".............................KKKKKKKHHHKKKKKK.......",
    ".........................KKKKKKKKHHHJJHHHKKKKKK.....",
    "......................KKKKKKKKHHHHJJJJJJJJHHKKKK....",
    "....................KKKKKKHHHHHHJJJJJJJJJJJJJHKKK...",
    "...................KKKKHHHHHHHHJJJJJJJJJJJJJJJHKKK..",
    "..................KKKHHHHHHHHJJJJJJJJJJJJJJJJJJHKK..",
    "................KKKKHHHHHHHJJJJJJJJJJJJJJJJJJJJHKKK.",
    "...............KKKKHHHHHHHJJJJJJJJJJJJJJJTTTJJJJHKKK",
    "..............KKKHHHHHHHJJJJJJJJJJJJJJJTTTTTITTTJHKK",
    ".............KKKHHHHHHHJJJJJJJJJJJJJJJTTTTIIITTTJHKK",
    "............KKKHHHHHHJJJJJJJJJJJJJJJTTTTTIIIITTTJHKK",
    "..........KKKKHHHHHJJJJJJJJJJJJJJJJTTTTTIIIIITTTJHKK",
    ".........KKKKHHHHHJJJJJJJJJJJJJJJJTTTTIIIIIIIITTJHKK",
    "........KKKHHHHHJJJJJJJJJJJJJJJJTTTTTIIIIIIIIITJJHKK",
    ".......KKKHHHHJJJJJJJJJJJJJJJJJTTTTTIIIIIIIIIITJJHKK",
    "......KKKHHHHJJJJJJJJJJJJJJJJTTTTTIIIIIIIIIIIITJJHKK",
    "......KKHHHHJJJJJJJJJJJJJJJJTTTTTIIIIIIIIIIIITTJJHKK",
    ".....KKKHHHHJJJJJJJJJJJJJJTTTTTIIIIIIIIIIIIITTTJJHKK",
    ".....KKHHHHJJJJJJJJJJJJJJTTTTTIIIIIIIIIIIIITTTJJHKKK",
    "....KKKHHHJJJJJJJJJJJJJTTTTTTIIIIIIIIIIIIITTTJJHHKK.",
    "....KKHHHJJJJJJJJJJJJTTTTTTIIIIIIIIIIIIIITTTJJHHKKK.",
    "...KKKHHHJJJJJJJJJJJTTTTTTIIIIIIIIIIIIIITTTTJHHKKK..",
    "...KKHHHJJJJJJJJJJTTTTTTIIIIIIIIIIIIIIITTTTJJHKKK...",
    "..KKKHHJJJJJJJJJTTTTTTIIIIIIIIIIIIIIIITTTTJJHHKK....",
    "..KKHHHJJJJJJJJTTTTTIIIIIIIIIIIIIIIIITTTTJJHHKKK....",
    ".KKKHHJJJJJJJTTTTTIIIIIIIIIIIIIIIIIITTTTJJHHKKK.....",
    ".KKHHJJJJJJTTTTTTIIIIIIIIIIIIIIIIIITTTTJJHHKKK......",
    "KKKHJJJJJJTTTTTIIIIIIIIIIIIIIIIIIITTTTJJHHKKK.......",
    "KKHHJJJJTTTTTIIIIIIIIIIIIIIIIIIIITTTJJJHHKKK........",
    "KKHJJJTTTTTIIIIIIIIIIIIIIIIIIIIITTTJJJHKKKK.........",
    "KKHJJTTTTIIIIIIIIIIIIIIIIIIIIITTTTJJJHKKKK..........",
    "KKHJJJTIIIIIIIIIIIIIIIIIIIIITTTTTJJJHKKK............",
    "KKHJJJIIIIIIIIIIIIIIIIIIIITTTTTJJJHHKKK.............",
    "KKHJJJJIIIIIIIIIIIIIIIIITTTTTTJJJHHKKK..............",
    "KKHJJJJJIIIIIIIIIIIIIITTTTTTJJJJHKKKK...............",
    "KKHHJJJJIIIIIIIIIIIITTTTTTJJJJJHKKKK................",
    "KKKHHJJJJIIIIIIIIITTTTTJJJJJJHHKKK..................",
    ".KKKHJJJJJTTIIIITTTTJJJJJJHHHKKKK...................",
    "..KKKHJJJJJJJTTTTTJJJJJHHHKKKKKK....................",
    "...KKKHHHJJJJJJJJJJJHHHHKKKKKK......................",
    "....KKKKKHHHHJJJJHHHHKKKKKK.........................",
    ".....KKKKKKKKKHHHHKKKKKKK...........................",
    "........KKKKKKKKKKKKKK..............................",
    ".............KKKKKK................................."
  ] };

  const kernel = { x: 4, y: 7, rows: [
    "............................KKKKK.......",
    ".........................KKKHHHHHKKKKK..",
    "......................KKKHHHVVVVHHHHHHK.",
    "....................KKHHHHVNNNNVVVVVHHK.",
    "...................KHHHVVVNNNNNUUUNVHHK.",
    "..................KHHVVVNNNULLLUUUUNVHK.",
    "................KKHHVVVNUULLLLLLLLUNVHHK",
    "...............KHHHVVVNUULLLLLLLLUUUNHHK",
    "..............KHHHVVVNULLYYLLLLLUUUUNVHK",
    ".............KHHHVVNNULLYYYLLLUUUUUNVVHK",
    "............KHHVVVNNLLLYYYLLLUUUUUNVVHHK",
    "...........KHHVVVNNLLYYYYLLLUUUUUNVVHHK.",
    ".........KKHHVVNNULLYYYYLLUUUUUUNVVVHK..",
    "........KHHHVVNNULLYYYLLLUUUUUUNVVVHK...",
    ".......KHHHVVNNUULLYYLLLUUUUUNNVVVHK....",
    "......KHHHVVNNUULLLLLLUUUUUNNNVVVHK.....",
    ".....KHHHVVVNUULLLLLLUUUUNNNNVVVHK......",
    ".....KHHHVVNUULLLLLUUUUNNNNVVVHHK.......",
    "....KHHHVVNUUULLLUUUUUNNNNVVVHHK........",
    "....KHHHVVNUULLUUUUUUNNNNVVHHHK.........",
    "...KHHHVVNUULUUUUUUUUNNVVVHHKK..........",
    "...KHHHVNNUUUUUUUUUUNNVVVHKK............",
    "...KHHVNNUUUUUUUUUUNVVVHHK..............",
    "..KHHVVJJUUUUUUUUUNVVVHKK...............",
    "..KHHVJJJJJUUUUJJVVVHKK.................",
    ".KHHVNJJJJJJJJJJVVHKK...................",
    ".KHHVJJJJJJJJJJJHHK.....................",
    "KHHVJJJJJJJJJJJHKK......................",
    "KHHHHJJJJJJJJJKK........................",
    ".KKHHJJJJJJJHK..........................",
    "...KKHJJHHHKK...........................",
    ".....KKHHKK.............................",
    ".......KK..............................."
  ] };

  const rim = { x: 3, y: 12, rows: [
    "...........................................T",
    "..........................................TT",
    "..........................................FT",
    ".........................................FF.",
    "........................................FFT.",
    "........................................FFT.",
    ".......................................FFTT.",
    "......................................FFFT..",
    ".....................................FFFTT..",
    "...................................FFFFFTT..",
    "..................................FFFFFTT...",
    ".................................FFWWFFT....",
    "................................FWWWWFT.....",
    "..............................TFWWWWFT......",
    ".............................FFWWWFFT.......",
    "...........................TFWWWWFTT........",
    "..........................TFWWWWFTTT........",
    ".........................FFWWWFFTTT.........",
    ".......................FFWWWWFFTTT..........",
    ".....................FFFWWWWFTTTT...........",
    "....................FFFFWWFFTTTT............",
    "..................FFFFFFFFFTTTT.............",
    "................FFFFFFFFFTTTTT..............",
    "..............FFFFFFFFFTTTTT................",
    "............FFFFFFFFFTTTTT..................",
    "......TTTFFFFFFFFFFTTTTT....................",
    "TTTTTFFFFFFFFFFFFTTTTT......................",
    ".TTFFFFFFFFFFFFIIIT.........................",
    "...TFFFFFFFIIIITT...........................",
    ".....TFFIIITTTT.............................",
    ".......TTTT................................."
  ] };

  const upper0 = { x: -1, y: 2, rows: [
    "...............................KKKKKK...........",
    "............................KKKHHHHHHKKKKKK.....",
    ".........................KKKHHHHHHTTTTTHHHHK....",
    "......................KKKHHHHHTTTTIIIITTTTTHK...",
    "....................KKHHHHHTFFFFFFFIIIIITTTTHK..",
    "..................KKHHHTIIFFFFFFFIIIIIIIIITTTHK.",
    "................KKHHHTIFFFFFFFFIIIIIIIIITTHHHHHK",
    "...............KHHHTFFFFFFFFFIIIIIIIHHHHHHKKKKK.",
    ".............KKHHTFFFFFFIFIIIIIITHHHHKKKKK......",
    "...........KKHHHFWWFFFIIIIIIITTHHHHKK...........",
    "..........KHHHIFWWWFFIIIIIIITTHHHKK.............",
    ".........KHHTIFWWWFIIIIIIITTHHHKK...............",
    "........KHHTIFWWWFIFIIIIITTHHKK.................",
    "........KHTFWWWWFFFIIIIITHHKK...................",
    ".......KHHFWWWWFFFIIIITTHKK.....................",
    "......KHHFWWWFFFFIIIITHHK.......................",
    "......KHFWWWFFFFIIIITHHK........................",
    ".....KHFFWWFFFFIIITTHHK.........................",
    "....KHIFFFFFFFIIITTHHK..........................",
    "...KHIFFFFFFFIIITTHHK...........................",
    "...KHIFFFFFFIIITTHHK............................",
    "..KHIFFFFFFIIIITHKK.............................",
    "..KHIFFFFFIIIITHK...............................",
    "..KHIFFFFIIIITHK................................",
    ".KHHFFFFFIIITHK.................................",
    ".KHIFFFFIIITHK..................................",
    ".KHFFFFFIITHK...................................",
    ".KHFFFFIIIHHK...................................",
    ".KIIFFFIIHHK....................................",
    "KHIIIFIITHHK....................................",
    "KHTIIIITHHK.....................................",
    "KHHTIIITHHK.....................................",
    "KHHTTITHHK......................................",
    "KHHHTTTHHK......................................",
    ".KHHTTHHK.......................................",
    ".KHHHTHHK.......................................",
    ".KHHHHHK........................................",
    "..KKKKK........................................."
  ] };

  const upper1 = { x: -1, y: 1, rows: [
    "..............................KKKKKK...........",
    "............................KKHHHHHHKKKKKK.....",
    "..........................KKHHHHHTTTTTHHHHK....",
    ".......................KKKHHHHTTTIIIITTTTTHK...",
    ".....................KKHHHHFFFFFFFIIIIITTTTHK..",
    "...................KKHHIIFFFFFFFIIIIIIIIITTTHK.",
    ".................KKHHIIFFFFFFFIIIIIIIIITTHHHHHK",
    "...............KKHHIIFFFFFFFIIIIIIIHHHHHHKKKKK.",
    "..............KHHHIFFFFIFIIIIIITHHHHKKKKK......",
    "............KKHHIFFFFFIIIIIITTTHHHKK...........",
    "..........KKHHIFWWFFFIIIIIITTHHHKK.............",
    ".........KHHHIFWWWFIIIIIIITTHHKK...............",
    "........KHHTIFWWWFIIIIIIITTHKK.................",
    ".......KHHTIFWWWFIFIIIIITHKK...................",
    ".......KHTIWWWWFFFIIIIITKK.....................",
    "......KHHIWWWWFFFIIIITTK.......................",
    "......KHTWWWFFFFIIIITHK........................",
    ".....KHHWWWFFFFIIIITHK.........................",
    "....KHHFWWFFFFIIIITHK..........................",
    "....KHIFFFFFFIIIITHK...........................",
    "...KHIFFFFFFFIIITHK............................",
    "...KHIFFFFFFIIITHHK............................",
    "..KHIFFFFFFIIIIHHK.............................",
    "..KHIFFFFFIIIITHK..............................",
    "..KHIFFFFIIIITHK...............................",
    ".KHHFFFFFIIITHK................................",
    ".KHIFFFFIIITHK.................................",
    ".KHFFFFFIITHK..................................",
    ".KHFFFFIIIHHK..................................",
    ".KIIFFFIIHHK...................................",
    "KHIIIFIITHHK...................................",
    "KHTIIIITHHK....................................",
    "KHHTIIITHHK....................................",
    "KHHTTITHHK.....................................",
    "KHHHTTTHHK.....................................",
    ".KHHTTHHK......................................",
    ".KHHHTHHK......................................",
    ".KHHHHHK.......................................",
    "..KKKKK........................................"
  ] };

  const upper2 = { x: -1, y: 0, rows: [
    ".............................KKKKKK...........",
    "...........................KKHHHHHHKKKKKK.....",
    ".........................KKHHHHHTTTTTHHHHK....",
    "......................KKKHHHHTTTTIIITTTTTHK...",
    "....................KKHHHHHTTIFFFIIIIITTTTHK..",
    "..................KKHHHHTIFFFFFFIIIIIIIITTTHK.",
    ".................KHHHTIIFFFFFFIIIIIIIITTHHHHHK",
    "...............KKHHTIIFFFFFFIIIIIIIHHHHHKKKKK.",
    "..............KHHHIFFFFFFFIIIIIIIHHKKKKK......",
    ".............KHHIFFFFFFIIIIIIIHHHKK...........",
    "...........KKHIFWWFFFIIIIIIIHHHHK.............",
    "..........KHHIFWWWFFIIIIIIIHHHKK..............",
    ".........KHHIFWWWFIIIIIIITHHHK................",
    "........KHHIFWWWFIFIIIIITHHKK.................",
    ".......KHHIFWWWFFFIIIIITHHK...................",
    ".......KHIFWWWFFFIIIITHHKK....................",
    "......KHHFWWWFFFIIIITHHK......................",
    ".....KHHFWWWFFFFIIITHHK.......................",
    ".....KHFWWWFFFFIITTHHK........................",
    "....KHFFWWFFFFIITTHHK.........................",
    "...KHIFFFFFFFIITTTHK..........................",
    "..KHIFFFFFFFIIITTHK...........................",
    "..KHIFFFFFFIIITTHHK...........................",
    ".KHHIFFFFFIIITTHHK............................",
    ".KHIIFFFFIIIITHHK.............................",
    ".KHIFFFFFIIITHHK..............................",
    ".KHIFFFFIIITHHK...............................",
    ".KHIFFFFIIITHK................................",
    ".KHFFFFIIITHK.................................",
    "KHIFFFFIITHHK.................................",
    "KHIIFFIIIHHK..................................",
    "KHIIIFIITHHK..................................",
    "KHTIIIITHHK...................................",
    "KHHTIIITHHK...................................",
    "KHHTTITHHK....................................",
    "KHHHTTTHHK....................................",
    ".KHHTTHHK.....................................",
    ".KHHHTHHK.....................................",
    ".KHHHHHK......................................",
    "..KKKKK......................................."
  ] };

  const upper3 = { x: -1, y: 0, rows: [
    "............................KKKKKKKKKKKK......",
    "..........................KKHHHHHHHHHHHHK.....",
    "........................KKHHHHHTIIITTTTTHKK...",
    "......................KKHHHHIIIIIIIIITTTTHHK..",
    "....................KKHHIIFFFFFFIIIIIIITTTHHK.",
    "..................KKHHIIFFFFFFFIIIIIITTTHHHHHK",
    "................KKHHIIFFFFFFFIIIIITTTHHHKKKKK.",
    "...............KHHIIFFFFFFFIIIIITHHKKKKK......",
    "..............KHHIFFFFIFFIIIITTHHKK...........",
    "............KKHIFFFFFIFIIIITTTHKK.............",
    "...........KHIFWWFFFIIIIIITTHHK...............",
    ".........KKHIFWWWFIIIIIIITTHKK................",
    "........KHTIFWWWFIFIIIIITTHK..................",
    ".......KHTIFWWWFIFIIIIITHKK...................",
    "......KHTTFWWWFFFFIIIITKK.....................",
    "......KHTIWWWFFFFIIITTK.......................",
    ".....KHTIWWWFFFFIIITHK........................",
    ".....KHIWWWFFFFIIITHK.........................",
    "....KHIWWWFFFFIIITHK..........................",
    "...KHHFWWFFFFIIITHK...........................",
    "...KHIFFFFFFIIITTK............................",
    "..KHIFFFFFFFIIITHK............................",
    "..KHIFFFFFFIIITHK.............................",
    ".KHHFFFFFFIIITHK..............................",
    ".KHIFFFFFIIIIHK...............................",
    ".KHIFFFFFIIIHK................................",
    ".KHFFFFFIIIHK.................................",
    ".KHFFFFFIIIK..................................",
    ".KFFFFFIIIHK..................................",
    "KHFFFFFIIHK...................................",
    "KHIFFFIIIHK...................................",
    "KHIIIFIIHHK...................................",
    "KHTIIIIHHK....................................",
    "KHHTIIIHHK....................................",
    "KHHTTITHK.....................................",
    "KHHHTTTHK.....................................",
    ".KHHTTHHK.....................................",
    ".KHHHTHK......................................",
    ".KHHHHHK......................................",
    "..KKKKK......................................."
  ] };

  const upper4 = { x: -1, y: -1, rows: [
    "...........................KKKKKKKKKKKK......",
    ".........................KKHHHHHHHHHHHHK.....",
    ".......................KKHHHHHTTTTTTTTTHKK...",
    ".....................KKHHHHHTTTIIIITTTTTTHK..",
    "...................KKHHHHTFFFFFIIIIIIIITTTHK.",
    ".................KKHHHTIFFFFFFIIIIIIITTTHHHHK",
    "...............KKHHHTIFFFFFFIIIIIITTHHHKKKKK.",
    "..............KHHHTIFFFFFFIIIIITHHKKKKK......",
    ".............KHHTIFFFFFFIIIITTHHHK...........",
    "...........KKHHTFFFFFIIIIITTTHHKK............",
    "..........KHHHFFFFFFIIIIITTHHHK..............",
    "........KKHHIFWWFFFIIIIITTHHHK...............",
    ".......KHHHIFWWWFIIIIIITTHHKK................",
    "......KHHTIFWWWFIFIIIITTHHK..................",
    ".....KHHTIFWWWFIFIIIITTHHK...................",
    ".....KHTTFWWWFFFIIIITHHKK....................",
    "....KHHTIWWWFFFIIIITHHK......................",
    "....KHTIWWWFFFFIIITHHK.......................",
    "...KHHIWWWFFFFIIITHHK........................",
    "...KHIFWWFFFFIIITTHK.........................",
    "..KHHFFFFFFFIIITTHK..........................",
    "..KHIFFFFFFIIITTHK...........................",
    ".KHIFFFFFFFIIITHHK...........................",
    ".KHIFFFFFFIIITHHK............................",
    "KHHIFFFFFIIITTHK.............................",
    "KHIIFFFFFIIITHK..............................",
    "KHIFFFFFIIITHK...............................",
    "KHIFFFFFIITHK................................",
    "KHIFFFFIIIHK.................................",
    "KHFFFFFIITHK.................................",
    "KIFFFFIITHK..................................",
    "KIIFFFIIHHK..................................",
    "KIIIFIITHHK..................................",
    "KTIIIIIHHK...................................",
    "KHTIIITHHK...................................",
    "KHHTTITHK....................................",
    "KHHTTTTHK....................................",
    ".KHHTTHHK....................................",
    ".KHHHTHK.....................................",
    ".KHHHHHK.....................................",
    "..KKKKK......................................"
  ] };

  const upper5 = { x: -2, y: -2, rows: [
    "............................KKKKKKKKKKK......",
    "..........................KKHHHHHHHHHHHKK....",
    "........................KKHHHHTTTTTTTTTHHKK..",
    "......................KKHHHHTTTIIIITTTTTTHHK.",
    "....................KKHHHHTIIFFFIIIIIIITTTHHK",
    "..................KKHHHIIFFFFFFIIIIIITTTHHKK.",
    ".................KHHHIIFFFFFFIIIIIITHHHKKK...",
    "................KHHHIFFFFFFIIIIIIHHHKKK......",
    "..............KKHHIFFFFFFFIIIIHHHHKK.........",
    ".............KHHHFFFFIFFIIIITHHHKK...........",
    "............KHHFFFFFIFIIIITTHHHK.............",
    "..........KKHFWWFFFIIIIIITTHHKK..............",
    ".........KHHFWWWFFIIIIIITTHHK................",
    "........KHHTWWWFFIIIIIITHHKK.................",
    ".......KHHTWWWFFIFIIIITHHK...................",
    "......KHHTFWWFFFFIIIITHKK....................",
    "......KHTTWWWFFFIIIITHK......................",
    ".....KHHTWWWFFFIIIITHK.......................",
    ".....KHTWWWFFFFIIITHHK.......................",
    "....KHHWWWFFFFIIITHHK........................",
    "....KHIWWFFFFIIITTHK.........................",
    "...KHHFFFFFFIIITTHK..........................",
    "...KHIFFFFFIIIITHHK..........................",
    "..KHIFFFFFFIIITHHK...........................",
    "..KHIFFFFFIIIITHK............................",
    ".KHHIFFFFIIIITHK.............................",
    ".KHIIFFFFIIITHK..............................",
    ".KHIFFFFIIIIHHK..............................",
    ".KHIFFFFIIIHHK...............................",
    ".KHIFFFFIITHK................................",
    ".KHFFFFIIIHHK................................",
    "KHIFFFFIIHHK.................................",
    "KHIIFFIIIHHK.................................",
    "KHIIIFIITHHK.................................",
    "KHTIIIIIHHK..................................",
    "KHHTIIITHHK..................................",
    "KHHHTTITHK...................................",
    ".KHHTTTTHK...................................",
    ".KHHHTTHHK...................................",
    "..KHHHTHK....................................",
    "..KHHHHHK....................................",
    "...KKKKK....................................."
  ] };

  const upper6 = { x: -2, y: -3, rows: [
    ".................................KKKKK......",
    "...........................KKKKKKHHHHHKK....",
    ".........................KKHHTTTTTTTTTHHKK..",
    ".......................KKHHTTTIIIITTTTTTHHK.",
    ".....................KKHHTTIFFFIIIIIIITTTHHK",
    "...................KKHHTTFFFFFIIIIIITTTHHKK.",
    ".................KKHHTIFFFFFIIIIIITTHHKKK...",
    "................KHHTIFFFFFFIIIIITTHKKK......",
    "...............KHTTIFFFFFIIIITTHHKK.........",
    ".............KKHTIFFFFFIIIITTHHHK...........",
    "............KHHTFFFFIFIIITTTHHKK............",
    "...........KHHFFFFFIIIIITTTHHK..............",
    ".........KKHTFWWFFIIIIITTTHHK...............",
    "........KHHTFWWWFIFIIITTTHKK................",
    ".......KHHTFWWWFIFIIITTHHK..................",
    "......KHHTIWWWFIFIIIITHHK...................",
    "......KHTIFWWFFFIIIITHKK....................",
    ".....KHHTFWWWFFFIIITHK......................",
    ".....KHTFWWWFFFIIITHK.......................",
    "....KHHFWWWFFFIIITTHK.......................",
    "....KHIWWWFFFIIITTHK........................",
    "...KHIFWWFFFFIITTHK.........................",
    "...KHFFFFFFFIITTHK..........................",
    "..KHIFFFFFFIIITTHK..........................",
    "..KIIFFFFFIIITTHK...........................",
    ".KHIFFFFFFIIITHK............................",
    ".KHIFFFFFIIITHK.............................",
    ".KHIFFFFFIIITK..............................",
    ".KHIFFFFIIITHK..............................",
    ".KHIFFFFIITHK...............................",
    ".KIFFFFFIIHK................................",
    ".KIFFFFIITHK................................",
    "KHIFFFFIIHK.................................",
    "KHIIFFIITHK.................................",
    "KHIIIFIITHK.................................",
    "KHTIIIITHHK.................................",
    "KHHTIIITHK..................................",
    "KHHHTITTHK..................................",
    ".KHHTTTTHK..................................",
    ".KHHHTTHHK..................................",
    "..KHHHTHK...................................",
    "..KHHHHHK...................................",
    "...KKKKK...................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const gape = pulse(t, 6, 22, 32, 52);
    paint(shell);
    paint(kernel);
    paint(rim);
    paint([upper0, upper1, upper2, upper3, upper4, upper5, upper6][Math.round(gape * 6)]);
    return canvas;
  };
})();
return pistachio_16bit;
},
function(){
const soysauce_16bit = (() => {
  // しょうゆ差し　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#381923", H: "#581d1a",
    J: "#792411", O: "#ad401c"
  };

  const glass0 = { x: -1, y: 8, rows: [
    "............KKKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKBBBBBBBBBBBBBBBBBKKK..........",
    "..........KKBBBSSSSSSSSSSSSSBBBKK..........",
    ".........KKKBBSCCCCCCCCCCCCSSBBKKK.........",
    ".........KKBBBCCCCCCCCCCCCCCSBBBKK.........",
    "........KKKBBSCCCCCCCCCCCCCCSSBBKKK........",
    "........KKBBSCCCjjjjjjjjjjjCCSBBBKK........",
    ".......KKKBBCCWWjJJJJJJJjjjjCSSBBKKK.......",
    ".......KKBBSCCWWHJJJJJJJHjjjCCSBBBKK.......",
    "......KKKBSCCWWWJJJJJJJJHjjjjCSSBBKKK......",
    "......KKBBSCCWWHJJJJJJJJJHjjjACSSBBKK......",
    ".....KKKBSCCWWWJJJJJJJJJJHHjjjCCSBBKKK.....",
    ".....KKBSCCCWWHJJJJJJJJJJHHjjjjCSSBBKK.....",
    "....KKKBSCCWWWJJJJJJJJJJJHHHjjjACSBBKKK....",
    "....KKBSCCCWWHJJJJJJJJJJJJHHjjjjCSSBBKK....",
    "...KKKBSCCWWWJJJJJJJJJJJJJHHHjjjjCSBBKKK...",
    "...KKBBCCCWWHJJJJJJJJJJJJJHHHHjjjCSSBBKK...",
    "...KKBSCCjjHHJJJJJJJJJJJJHHHHHjjjCCSBBKK...",
    "..KKKBSCCjjHOJJJJJJJJJJJHHHHHHHjjjCSSBKK...",
    "..KKBBCCjjHHOJJJJJJJJJJHHHHHHHHjjjCCSBKKK..",
    "..KKBBCCWWHOJJJJJJJJJJJHHHHHHHHHjjCASBBKK..",
    "..KKBSCCWWHOJJJJJJJJJJHHHHHHHHHHjjCjCSBKK..",
    "..KKBSCjWWHOJJJJJJJJJJHHHHHHHHHHjjjCCSBKK..",
    ".KKKBCCWWWOJJJJJJJJJJJHHHHHHHHHHHjjCCSBKK..",
    ".KKBBCCWWHOJJJJJJJJJJJHHHHHHHHHHHjjCCSBKKK.",
    ".KKBSCCWWOHJJJJJJJJJJHHHHHHHHHHHHjjCjCSBKK.",
    ".KKBCCCWWOJJJJJJJJJJJHHHHHHHOOHHHHjjCCSBKK.",
    ".KKBCCjjHOJJJJJJJJJJJHHHHHHHOOOHHHjjCCSBKK.",
    "KKKBCCjHOHHJJJJJJJJJHHHHHHHHHOOHHHHjjCSBKK.",
    "KKBCCCjHOHHJJJJJJJJJHHHHHHHHHHHHHHHjjjCBKKK",
    "KKBCCCCjHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjCSBKK",
    "KKBSCCCjjjHHHHHHHHHHHHHHHHHHHHHHHHjjjjCSBKK",
    "KKKBSCCCjjjjjjjjjjjjjjjjjjjjjjjjjjjjjCSSBKK",
    ".KKBSSCCjjjjjjjjjjjjjjjjjjjjjjjjjjjCCSSBKKK",
    ".KKKBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBBKK.",
    "..KKBSSSSCCCCCCCCCCCCSSSSSSSSSSSSSSSSBBKKK.",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKK..",
    "...KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const glass1 = { x: -1, y: 7, rows: [
    ".............KKKKKKKKKK....................",
    "............KKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKBBBBBBBBKKKKKKKKKKK..........",
    "...........KKBBBSSSSSSBBBBBBBBBKKK.........",
    "..........KKKBBSCCCCCCSSSSSSSBBBKK.........",
    "..........KKBBBCCCCCCCCCCCCCSSBBKKK........",
    ".........KKKBBSCCCCCCCCCCCCCCSBBBKK........",
    ".........KKBBSCCCjjjjjACCCCCCSSBBKKK.......",
    "........KKKBBCCWWjJJJjjjjjjjCCSBBBKK.......",
    "........KKBBSCCWWHJJJJJJJjjjjCSSBBKKK......",
    ".......KKKBSCCWWWJJJJJJJJHjjjCCSBBBKK......",
    ".......KKBBSCCWWHJJJJJJJJHjjjjCSSBBKKK.....",
    "......KKKBSCCWWWJJJJJJJJJJHjjjACSSBBKK.....",
    "......KKBSCCCWWHJJJJJJJJJJHHjjjCCSBBKKK....",
    ".....KKKBSCCWWWJJJJJJJJJJJHHjjjjCSSBBKK....",
    ".....KKBSCCCWWHJJJJJJJJJJJHHHjjjACSBBKKK...",
    "....KKKBSCCWWWJJJJJJJJJJJJJHHjjjjCSSBBKK...",
    "....KKBSCCCWWHJJJJJJJJJJJJJHHHjjjjCSBBKKK..",
    "...KKKBSCCjjHHJJJJJJJJJJJJJHHHHjjjCSSBBKK..",
    "...KKBBSCCjjHOJJJJJJJJJJJJHHHHHjjjCCSBBKK..",
    "...KKBBCCjjHHOJJJJJJJJJJJHHHHHHHjjCASSBKK..",
    "...KKBSCCWWHOJJJJJJJJJJJHHHHHHHHjjjCCSBKK..",
    "..KKKBCCjWWHOJJJJJJJJJJJHHHHHHHHHjjCASBKKK.",
    "..KKBBCCWWWOJJJJJJJJJJJHHHHHHHHHHjjCASBBKK.",
    "..KKBSCCWWHOJJJJJJJJJJJHHHHHHHHHHjjCjCSBKK.",
    "..KKBCCWWWOJJJJJJJJJJJHHHHHHHHHHHjjCjCSBKK.",
    ".KKKBCCWWHOJJJJJJJJJJJHHHHHHHHHHHHjCjCSBKK.",
    ".KKBSCCWWOJJJJJJJJJJJJHHHHHHHHHHHHjjCCSBKK.",
    ".KKBCCCjHOJJJJJJJJJJJHHHHHHHOOHHHHjjCCSBKK.",
    ".KKBCCjHOHHJJJJJJJJJJHHHHHHHOOOHHHjjCCSBKK.",
    "KKKCCCjHOHHJJJJJJJJJHHHHHHHHHOOHHHHjjjCBKKK",
    "KKBCCCCjHHHHHHHJJJJJHHHHHHHHHHHHHHHjjjCSBKK",
    "KKBSCCCjjjHHHHHHHHHHHHHHHHHHHHHHHHHjjjCSBKK",
    "KKKBSCCCjjjjjjjjjjjjjHHHHHHHHHHHHHjjjjCSBKK",
    ".KKBSSCCjjjjjjjjjjjjjjjjjjjjjjjjjjjjjCSSBKK",
    ".KKKBSSCCCCCCCCCCCCCCjjjjjjjjjjjjjjCCSSBKKK",
    "..KKBSSSSCCCCCCSSSSSSCCCCCCCCCCCCCCCSSBBKK.",
    "..KKKBSSSSSSSSSCCCCCCSSSSSSSSSSSSSSSSBBKKK.",
    "...KKBBBBBBBBBBBBBBBBSSSSSSSSSSSSSSSBBBKK..",
    "...KKKKKKKKKKKKKKKKKKBBBBBBBBBBBBBBBBBKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....................KKKKKKKKKKKKKKKKKKK...."
  ] };

  const glass2 = { x: -1, y: 7, rows: [
    "...............KKKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKKKKK.........",
    ".............KKKBBBBBBBBKKKKKKKKKKK........",
    ".............KKBBBSSSSSSBBBBBBBBBKK........",
    "............KKKBBSCCCCCCSSSSSSSBBKKK.......",
    "...........KKKBBSCCCCCCCCCCCCCSBBBKK.......",
    "...........KKBBBCCCCCCCCCCCCCCSSBBKK.......",
    "..........KKKBBSCCjjjjjACCCCCCCSBBKKK......",
    "..........KKBBSCWWjJJJJJJJjjjCCSSBBKK......",
    ".........KKKBSCWWWHJJJJJJJHjjjCCSBBKK......",
    "........KKKBSCCWWjJJJJJJJJHjjjCCSSBKKK.....",
    "........KKBSCCWWWHJJJJJJJJJHjjjCCSBBKK.....",
    ".......KKKBSCCWWHJJJJJJJJJJHjjjCCSSBKKK....",
    "......KKKBSCCWWWHJJJJJJJJJJHHjjjCCSBBKK....",
    "......KKBSCCCWWHJJJJJJJJJJJHHjjjCCSBBKK....",
    ".....KKKBSCCWWWHJJJJJJJJJJJHHHjjjCSSBKKK...",
    ".....KKBSCCjWWHJJJJJJJJJJJJJHHjjjACSBBKK...",
    "....KKKBSCCjjHHJJJJJJJJJJJJJHHHjjjCSSBKK...",
    "....KKBBCCjjjHHJJJJJJJJJJJJJHHHjjjACSBKKK..",
    "....KKBSCjjjHOJJJJJJJJJJJJJHHHHHjjjCSSBKK..",
    "...KKKBCCWWjHOJJJJJJJJJJJHHHHHHHjjjCCSBKK..",
    "...KKBBCCWWHOJJJJJJJJJJJHHHHHHHHjjjjCSBKK..",
    "...KKBSCjWWHOJJJJJJJJJJHHHHHHHHHHjjjCSBKK..",
    "..KKKBCCWWWOHJJJJJJJJJJHHHHHHHHHHjjjCSBKKK.",
    "..KKBSCCWWHOJJJJJJJJJJJHHHHHHHHHHjjjCSSBKK.",
    "..KKBCCCWWHOJJJJJJJJJJJHHHHHHHHHHjjjCCSBKK.",
    ".KKKBCCCWWOJJJJJJJJJJJHHHHHHHHHHHHjjCCSBKK.",
    ".KKBCCCjjHOJJJJJJJJJJJHHHHHHHHHHHHjjjCSBKK.",
    ".KKBCCCjHOHHJJJJJJJJJJHHHHHHHOOHHHjjjCSBKK.",
    "KKKCCCCjHOHHJJJJJJJJJHHHHHHHHOOOHHjjjCSBKK.",
    "KKBCCCCjjHHHHHHHJJJJJHHHHHHHHHOOHHHHjjSBKK.",
    "KKBSCCCCjjHHHHHHHHHHHHHHHHHHHHHHHHHjjjCBKKK",
    "KKKBSCCCjjjjjjjjHHHHHHHHHHHHHHHHHHHjjjCSBKK",
    ".KKBSSCCjjjjjjjjjjjjjjjjjjjHHHHHHHjjjjCSBKK",
    ".KKKBSSCCCCCCCCjjjjjjjjjjjjjjjjjjjjjjCCSBKK",
    "..KKBSSSSCCCCCCCCCCCCCCCCCCCjjjjjjjCCCSSBKK",
    "..KKKBSSSSSSSSSCCCCCCSSSSSSSCCCCCCCCSSSBKKK",
    "...KKBBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBBKK.",
    "...KKKKKKKKKKBBBBBBBBBBBBBBBSSSSSSSSBBBKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBBKKK..",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "............................KKKKKKKKKKK...."
  ] };

  const glass3 = { x: 0, y: 6, rows: [
    "...............KKKKKK.....................",
    "..............KKKKKKKKKKKKKKK.............",
    ".............KKKBBBBKKKKKKKKKKKKKK........",
    ".............KKBBBSSSBBBBBBBKKKKKKK.......",
    "............KKKBBSCCCSSSSSSBBBBBBKK.......",
    "...........KKKBBSCCCCCCCCCCSSSSBBKKK......",
    "..........KKKBBBCCCCCCCCCCCCCCSBBBKK......",
    "..........KKBBBSCCCjjjCCCCCCCCSSBBKK......",
    ".........KKKBBSCWWjjjjjjjjjCCCCSBBKKK.....",
    "........KKKBBSCCWWjJJJJJJJjjjjCSSBBKK.....",
    "........KKBBSCCWWWJJJJJJJJHjjjCCSBBKK.....",
    ".......KKKBSCCCWWHJJJJJJJJHjjjjCSBBKKK....",
    "......KKKBBSCCWWWJJJJJJJJJHHjjjCSSBBKK....",
    ".....KKKBBSCCCWWHJJJJJJJJJHHjjjjCSBBKKK...",
    ".....KKBBSCCCWWWJJJJJJJJJJJHHjjjCSSBBKK...",
    "....KKKBBSCCjWWJJJJJJJJJJJJHHjjjjCSBBKK...",
    "....KKBBSCCCWWWJJJJJJJJJJJJHHHjjjCSSBKKK..",
    "...KKKBBSCCjWWJJJJJJJJJJJJJHHHjjjjCSBBKK..",
    "...KKBBBCCjjHHJJJJJJJJJJJJJHHHHjjjCSBBKK..",
    "...KKBBSCjjjHOJJJJJJJJJJJJHHHHHjjjCSSBKKK.",
    "...KKBBCCWWHHOJJJJJJJJJJJHHHHHHHjjCCSBBKK.",
    "..KKKBBCjWWHOJJJJJJJJJJJHHHHHHHHjjCjSSBKK.",
    "..KKBBSCWWWHOJJJJJJJJJJJHHHHHHHHjjjCCSBKK.",
    "..KKBBCCWWHOJJJJJJJJJJJHHHHHHHHHHjjCASBKK.",
    "..KKBSCWWWHOJJJJJJJJJJJHHHHHHHHHHjjCASBKK.",
    ".KKKBCCWWHOJJJJJJJJJJJHHHHHHHHHHHjjCASBKK.",
    ".KKBBCCWWHOJJJJJJJJJJJHHHHHHHHHHHjjCASBKK.",
    ".KKBCCCjHOJJJJJJJJJJJJHHHHHHHHHHHHjCASBKK.",
    ".KKBCCjHHOJJJJJJJJJJJHHHHHHHHHHHHHjjCSBKKK",
    "KKKCCCjHOHHJJJJJJJJJJHHHHHHHOOHHHHjjCCSBKK",
    "KKBCCCjjHHHJJJJJJJJJHHHHHHHHOOOHHHjjCCSBKK",
    "KKBSCCCjjHHHHHHJJJJJHHHHHHHHHOOHHHHjCCSBKK",
    "KKBSSCCjjjHHHHHHHHHHHHHHHHHHHHHHHHHjjCSBKK",
    "KKKBSCCjjjjjjjjjHHHHHHHHHHHHHHHHHHHjjCSBKK",
    ".KKBSSCCCCAAjjjjjjjjjjjjjjHHHHHHHjjjjCSBKK",
    ".KKBBSSSCCCCCCCCAAAAjjjjjjjjjjjjjjjjjCSBKK",
    ".KKKBSSSSSSCCCCCCSSSCCCCCCCCAjjjjjjCCSSBKK",
    "..KKBBBBBBSSSSSSSCCCSSSSSSSSSSCCCCCSSSBKKK",
    "..KKKKKKBBBBBBBBBBBBSSSSSSSSSSSSSSSSSBBKK.",
    "...KKKKKKKKKKKKKBBBBBBBBBBBBBBSSSSSBBBKKK.",
    ".......KKKKKKKKKKKKKKKKKBBBBBBBBBBBBBBKK..",
    "...............KKKKKKKKKKKKKKKKKBBBBBKKK..",
    ".......................KKKKKKKKKKKKKKKK...",
    "...............................KKKKKKK...."
  ] };

  const glass4 = { x: 0, y: 6, rows: [
    ".................KKKKKK...................",
    "................KKKKKKKKKKKKKKK...........",
    "...............KKKBBBBKKKKKKKKKKKKK.......",
    "..............KKKBBSSSBBBBBBBBKKKKKK......",
    ".............KKKBBSCCCSSSSSSBBBBBBKK......",
    ".............KKBBSCCCCCCCCCCSSSSBBKKK.....",
    "............KKKBSCCCCCCCCCCCCCCSBBBKK.....",
    "...........KKKBSSCCCjjjACCCCCCCSSBBKK.....",
    "..........KKKBBSCCWWjJJJjjjjCCCCSBBKKK....",
    ".........KKKBBSCCWWWJJJJJJJJjjjCSSBBKK....",
    "........KKKBBSCCWWWHJJJJJJJJjjjCSSBBKK....",
    "........KKBBSCCWWWHJJJJJJJJJHjjjCSBBKKK...",
    ".......KKKBSSCCWWHJJJJJJJJJJHjjjCSSBBKK...",
    "......KKKBSSCCWWWJJJJJJJJJJJHHjjjSSBBKKK..",
    ".....KKKBBSCCWWWHJJJJJJJJJJJHHjjjCSSBBKK..",
    ".....KKBBSCCWWWHJJJJJJJJJJJJHHHjjjSSBBKK..",
    "....KKKBBSCCWWHJJJJJJJJJJJJJHHHjjjCSSBKKK.",
    "....KKBBSCCCjHHJJJJJJJJJJJJJHHHjjjCSSBBKK.",
    "....KKBBSCCjHHOJJJJJJJJJJJJJHHHHjjjSSBBKK.",
    "...KKKBBCCjjHOJJJJJJJJJJJJJHHHHHjjjCSSBKKK",
    "...KKBBSCCWWHOJJJJJJJJJJJJHHHHHHHjjCSSBBKK",
    "...KKBBCCjWWOJJJJJJJJJJJJHHHHHHHHjjCSSSBKK",
    "..KKKBSCCWWWOJJJJJJJJJJJHHHHHHHHHjjCjSSBKK",
    "..KKBBCCjWWOJJJJJJJJJJJJHHHHHHHHHjjCjSSBKK",
    ".KKKBSCCWWWHJJJJJJJJJJJHHHHHHHHHHjjCjSSBKK",
    ".KKBBCCjWWOHJJJJJJJJJJJHHHHHHHHHHHjCjSSBKK",
    ".KKBBCCjHOHJJJJJJJJJJJHHHHHHHHHHHHjjCCSBKK",
    "KKKBCCjjHOHJJJJJJJJJJJHHHHHHHHHHHHjjCCSBKK",
    "KKBBCCjHOHHJJJJJJJJJJHHHHHHHHHHHHHjjCCSBKK",
    "KKBCCCCjHHHJJJJJJJJJJHHHHHHHOOHHHHjjCjSBKK",
    "KKBSCCCjjHHHHHHJJJJJHHHHHHHHOOOHHHjjCjSBKK",
    "KKKSSCCCjjHHHHHHHHHHHHHHHHHHHOOHHHHjCjSBKK",
    ".KKBSCCCjjjjjjHHHHHHHHHHHHHHHHHHHHHjjjCBKK",
    ".KKBSSCCCCCjjjjjjjjjjHHHHHHHHHHHHHHjjjCBKK",
    ".KKBBSSSCCCCCCAAjjjjjjjjjjjjjHHHHHHjjjCBKK",
    ".KKKBSSSSSSCCCCCCCCCAjjjjjjjjjjjjjjjjjCBKK",
    "..KKBBBBSSSSSSSSSCCCCCCCCAjjjjjjjjjjjCSBKK",
    "..KKKKKKBBBBBBSSSSSSSSSSSSCCCCCjjjjCCSBKKK",
    "...KKKKKKKKKKKBBBBBBSSSSSSSSSSSSCCCSSBBKK.",
    ".......KKKKKKKKKKKKKBBBBBBSSSSSSSSSSBBKKK.",
    ".............KKKKKKKKKKKKKKBBBBBSSSBBBKK..",
    "...................KKKKKKKKKKKKKKBBBBKKK..",
    "..........................KKKKKKKKKKKKK...",
    "................................KKKKKK...."
  ] };

  const glass5 = { x: 0, y: 5, rows: [
    "..................KKKKK...................",
    ".................KKKKKKKKKKK..............",
    "................KKKBBBKKKKKKKKKKKK........",
    "...............KKKBBBSSBBBBKKKKKKKKKK.....",
    "..............KKKBBBSCCSSSSBBBBBBKKKKK....",
    "..............KKBBBSCCCCCCSSSSSBBBBBKK....",
    ".............KKKBBSCCCCCCCCCCCSSSSBBKK....",
    "............KKKBBSCCCCCCCCCCCCCCSSBBKKK...",
    "...........KKKBBSCCWWjjjACCCCCCCSSSBBKK...",
    "..........KKKBBBSCWWWjJJJjjjjCCCCSSBBKK...",
    ".........KKKBBBSCWWWjJJJJJJJJjjjCSSBBKK...",
    ".........KKBBBSCWWWjHJJJJJJJJjjjCSSBBKKK..",
    "........KKKBBSCCWWjHJJJJJJJJJHjjjCSSBBKK..",
    ".......KKKBBSCCWWWHJJJJJJJJJJHjjjCSSBBKK..",
    "......KKKBBSCCWWWHJJJJJJJJJJJHjjjASSBBKK..",
    "......KKBBBCCWWWHHJJJJJJJJJJJHHjjjCSSBKK..",
    ".....KKKBBSCCWWHHJJJJJJJJJJJJHHjjjCSSBKKK.",
    ".....KKBBBCCCjHHJJJJJJJJJJJJJHHjjjjCSBBKK.",
    "....KKKBBSCCjHHHJJJJJJJJJJJJJHHHjjjCSSBKK.",
    "....KKBBBCCjjHHOJJJJJJJJJJJJJHHHjjjASSBKK.",
    "...KKKBBSCWWHHOJJJJJJJJJJJJJHHHHjjjjCSBKKK",
    "...KKBBBCCWWHHOJJJJJJJJJJJJHHHHHHjjjCSBBKK",
    "...KKBBSCWWWHOJJJJJJJJJJJHHHHHHHHjjjCSSBKK",
    "..KKKBBCCWWHHOJJJJJJJJJJHHHHHHHHHjjjCCSBKK",
    "..KKBBSCWWWHOJJJJJJJJJJJHHHHHHHHHjjjCASBKK",
    ".KKKBBCCWWHOJJJJJJJJJJJHHHHHHHHHHjjjCASBKK",
    ".KKBBSCCjHHOJJJJJJJJJJJHHHHHHHHHHHjjCASBKK",
    "KKKBBCCjjHOJJJJJJJJJJJHHHHHHHHHHHHjjCASBKK",
    "KKBBSCCjHHOHJJJJJJJJJJHHHHHHHHHHHHjjCASBKK",
    "KKBBCCCjjOHHJJJJJJJJJHHHHHHHHHHHHHjjCASBKK",
    "KKBSSCCCjHHHHHJJJJJJJHHHHHHHHOOHHHjjCjCBKK",
    "KKKSSSCCjjHHHHHHHHJJHHHHHHHHHOOOHHjjCjCBKK",
    ".KKBSSCCjjjjjHHHHHHHHHHHHHHHHHOOHHHjCjCBKK",
    ".KKBSSSCCCCjjjjjjjjHHHHHHHHHHHHHHHHjjjCBKK",
    ".KKBBSSSSSCCCCAjjjjjjjjjHHHHHHHHHHHjjjCBKK",
    ".KKKBSSSCCCSSSCCCCAjjjjjjjjjjHHHHHHjjjCBKK",
    "..KKBBBBSSSCCCCCCSSCCCAjjjjjjjjjjjjjjjCBKK",
    "..KKKKKBBBBBBSSSSCCCSSSCCCCjjjjjjjjjjCSBKK",
    "...KKKKKKKKKBBBBBBSSSSSSSSSSCCCjjjjCCSSBKK",
    "......KKKKKKKKKKKBBBBBSSSSSSSSSSCCCSSSBKKK",
    "...........KKKKKKKKKKKKBBBBSSSSSSSSSSBKKK.",
    "................KKKKKKKKKKKKBBBBSSSBBKKK..",
    "......................KKKKKKKKKKKBBBKKK...",
    "...........................KKKKKKKKKKK....",
    "................................KKKKK....."
  ] };

  const glass6 = { x: 1, y: 5, rows: [
    "...................KKKKK..................",
    "..................KKKKKKKKKKK.............",
    ".................KKKBBBKKKKKKKKKKK........",
    "................KKKBBSSBBBBBKKKKKKKKK.....",
    "...............KKKBBSCCSSSSBBBBBBKKKKK....",
    "..............KKKBBSCCCCCCCSSSSBBBBBKK....",
    ".............KKKBBSCCCCCCCCCCCCSSSBBKK....",
    "............KKKBBSCCCjjCCCCCCCCCCSBBKKK...",
    "...........KKKBBSCCWWjJJjjCCCCCCCSSBBKK...",
    "..........KKKBBSCCWWWJJJJJJjjjCCCCSBBKK...",
    ".........KKKBBSCCWWWHJJJJJJJJjjjCCSBBKK...",
    "........KKKBBSCCWWWHJJJJJJJJJjjjCCSBBKKK..",
    ".......KKKBBSCCCWWHJJJJJJJJJJHjjjCSSBBKK..",
    "......KKKBBSCCCWWWJJJJJJJJJJJHjjjCCSBBKK..",
    "......KKBBSCCCWWWHJJJJJJJJJJJHjjjCCSBBKK..",
    ".....KKKBBSCCWWWHJJJJJJJJJJJJHHjjjCSSBKK..",
    ".....KKBBSCCjWWHJJJJJJJJJJJJJHHjjjCCSBKKK.",
    "....KKKBBCCjjjHHJJJJJJJJJJJJJHHjjjjCSBBKK.",
    "....KKBBSCjjjHHOJJJJJJJJJJJJJHHHjjjCSBBKK.",
    "...KKKBBCCWWjHOJJJJJJJJJJJJJJHHHjjjCCSBKK.",
    "...KKBBSCjWWHHOJJJJJJJJJJJJJHHHHjjjjCSBKKK",
    "...KKBBCCWWWHOJJJJJJJJJJJJHHHHHHHjjCCSBBKK",
    "..KKKBCCjWWHOJJJJJJJJJJJHHHHHHHHHjjCCSBBKK",
    "..KKBBCCWWWHOJJJJJJJJJJJHHHHHHHHHjjCjCSBKK",
    ".KKKBCCjWWHOJJJJJJJJJJJHHHHHHHHHHjjCjCSBKK",
    ".KKBCCCjWWOHJJJJJJJJJJJHHHHHHHHHHjjCjCSBKK",
    "KKKBCCjjHOHJJJJJJJJJJJHHHHHHHHHHHjjCjCSBKK",
    "KKBCCCjHHOHJJJJJJJJJJJHHHHHHHHHHHjjjCCSBKK",
    "KKBSCCjjOHHJJJJJJJJJJHHHHHHHHHHHHjjjCCSBKK",
    "KKBSCCjjjHHHHJJJJJJJJHHHHHHHHHHHHHjjCCSBKK",
    "KKBSSCCjjjHHHHHHHJJJHHHHHHHHOOHHHHjjCCSBKK",
    "KKBBSCCjjjjjjHHHHHHHHHHHHHHHOOOHHHjjCCSKKK",
    "KKKBSSCjjjjjjjjjjHHHHHHHHHHHHOOHHHjjCCBKK.",
    ".KKBSSSSCCjjjjjjjjjjjHHHHHHHHHHHHHHjjCBKK.",
    ".KKBSSSSCCCSCCjjjjjjjjjjjHHHHHHHHHjjjCBKK.",
    ".KKBBBBSSSSCCCCCCCjjjjjjjjjjHHHHHHjjjCBKK.",
    ".KKKKKBBBBBSSSSSCCCSCCjjjjjjjjjjjjjjjCBKK.",
    "..KKKKKKKKBBBBBSSSSSSSSSCCjjjjjjjjjjjCBKK.",
    ".....KKKKKKKKKKBBBBSSSSSSSSSCCjjjjjCCSBKK.",
    ".........KKKKKKKKKKBBBBSSSSSSSSSCCCSSBKKK.",
    "..............KKKKKKKKKBBBBSSSSSSSSSBKKK..",
    "..................KKKKKKKKKKBBBSSSBBKKK...",
    "......................KKKKKKKKKKBBBKKK....",
    "...........................KKKKKKKKKK.....",
    "...............................KKKKK......"
  ] };

  const lid0 = { x: 6, y: -1, rows: [
    "............KKKKKKK..............",
    "....KKKKKKKKMMMMMMMK.............",
    "...KMMMMMMMMRRRRRREMK............",
    "..KMMEPPPPPPPPPPPRREMK...........",
    "..KMRPPPWWWPPPPPPPRREMKKKKKKKK...",
    ".KMRRWWWWWWPPPPPPPPRRRMMMMMMMMK..",
    "KMERPWWWWPRRRRRRRRRRRRRRRREEEEEK.",
    "KMERPPPPPRRRRRRRRRRRRRRRRRRRREEK.",
    "KMMRPPPPPRRRRRRRRRRRRRRRREEEKKKKK",
    ".KMEPPPPRRRRRRRRRRRREEEEEEMMMMMK.",
    ".KMEPPPPRRRRRRRRRRRREEEEEMMMMKK..",
    ".KMERRRRRRRRRRRRRRREEEEEMMMKK....",
    ".KMMHHHHHHHHHHHHHHHHHHHEMMK......",
    "..KMEEEEEEEEEEEEEEEEEEEMMK.......",
    "..KMEEEEEEEEEEEEEEEEEEEMMK.......",
    "..KMMMMMMMMMMMMMMMMMMMMMK........",
    "...KKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const lid1 = { x: 8, y: -1, rows: [
    "....KKKKKKKKKKKKKKK.............",
    "...KMMMMMMMMMMMMMMMK............",
    "..KMMEPPPPPRRRRRRREMK...........",
    "..KMRPPPWWWPPPPPPRREMK..........",
    ".KMRRWWWWWWPPPPPPPRREMKKKKKKKK..",
    "KMERPWWWWRRRRRPPPPPRRRMMMMMMMMK.",
    "KMERPPPPPRRRRRRRRRRRRRRRRREEEEEK",
    "KMERPPPPRRRRRRRRRRRRRRRRRRRRREEK",
    "KMEPPPPPRRRRRRRRRRRRRRRREEEKKKKK",
    "KMMPPPPRRRRRRRRRRRREEEEEEMMMMMK.",
    ".KMRRRRRRRRRRRRRRRREEEEEMMMMKK..",
    ".KMHHHHHHHHHRRRRRREEEEEMMMKK....",
    ".KMEEEEEEERRHHHHHHHHHHEMMK......",
    ".KMEEEEEEEEEEEEEEEEEEEMMK.......",
    ".KMMMMMMMMMMEEEEEEEEEEMMK.......",
    "..KKKKKKKKKKMMMMMMMMMMMK........",
    "............KKKKKKKKKKK........."
  ] };

  const lid2 = { x: 9, y: -1, rows: [
    ".....KKKKKKKKKKKKKKK.............",
    "....KMMMMMMMMMMMMMMMK............",
    "..KKMRPPPPPPPPPPPREMMK...........",
    ".KMRRPPPWWWPPPPPPPREMMK..........",
    "KMERRWWWWWWPPPPPPPRREMKKKK.......",
    "KMERPWWWWPRRRRPPPPPRRRMMMMKKKK...",
    "KMERPPPPPRRRRRRRRRRRRRRRRRMMMMK..",
    "KMMEPPPPPRRRRRRRRRRRRRRRRRRRREEK.",
    "KMMEPPPPRRRRRRRRRRRRRRRRREEEKKEK.",
    ".KMEPPPPRRRRRRRRRRRREEEEEEEEMMKKK",
    ".KMERRRRRRRRRRRRRRRREEEEMMMMMMKK.",
    ".KMMHHHHHHHHHRRRRRREEEEEMMMKKK...",
    ".KMMEEEEEEERRHHHHHHHHHHMMKK......",
    ".KMMEEEEEEEEEEEEEEEEEEEMMK.......",
    "..KKKKKMMMMMMEEEEEEEEEMMK........",
    ".......KKKKKKKKKKMMMMMMK.........",
    ".................KKKKKK.........."
  ] };

  const lid3 = { x: 11, y: -2, rows: [
    "....KKKKKKK.....................",
    "...KMMMMMMMKKKKKKKK.............",
    "..KMMEPPPPPRRRRRRRMK............",
    "..KMRPPPWWWPPPPPPRRMK...........",
    ".KMRRWWWWWWPPPPPPPRRMK..........",
    "KMERPWWWWRRRPPPPPPRREMKKKK......",
    "KMERPPPPPRRRRRRRPPPRRRMMMMKKKK..",
    "KMERPPPPRRRRRRRRRRRRRRRREEMMMMK.",
    "KMEPPPPPRRRRRRRRRRRRRRRRRRREEEEK",
    "KMMPPPPRRRRRRRRRRRRRRRRRRRRRREEK",
    ".KMRRRRRRRRRRRRRRRREEEEEEEEKKKKK",
    ".KMHHHHHRRRRRRRRRREEEEEEMMMMMKK.",
    ".KMEEEEEHHHHHHHHHEEEEEEMMMKKK...",
    ".KMEEEEEEEEEEEEEEHHHHHEMMK......",
    ".KMMMMMMEEEEEEEEEEEEEEMMK.......",
    "..KKKKKMMMMMMMMMMEEEEEMMK.......",
    ".......KKKKKKKKKKMMMMMMK........",
    ".................KKKKKK........."
  ] };

  const lid4 = { x: 13, y: -3, rows: [
    "....KKKK........................",
    "...KMMMMKKKKKKK.................",
    "..KMMMMMMMMMMMMKKKK.............",
    "..KMMRPPPPPRRRRRRRMK............",
    ".KMRPWWWWWWPPPPPPRRMK...........",
    "KEEPPWWWWWWPPPPPPRREMK..........",
    "KEEPPPPPPRRPPPPPPPRREKKKK.......",
    "KEEPPPPPPRRRRRRPPPRRRMMMMKKKK...",
    "KEEPPPPPRRRRRRRRRRRRRRREEMMMMK..",
    "KMEPPPPPRRRRRRRRRRRRRRRRRREEEEK.",
    "KMERRPPRRRRRRRRRRRRRRRRRRRRREEK.",
    "KMEHHHRRRRRRRRRRRRREEEEEEEEKKMMK",
    "KMEEEEHHHHHHRRRRRREEEEEMMMMMMKKK",
    "KMEEEEEEEEEEHHHHHHEEEEEMMMMMMKK.",
    "KMMMMEEEEEEEEEEEEEHHHEMMMKKKK...",
    ".KKKKMMMMMMEEEEEEEEEEEMKK.......",
    ".....KKKKKKMMMMMMEEEEMMK........",
    "...........KKKKKKKMMMMK.........",
    "..................KKKK.........."
  ] };

  const lid5 = { x: 14, y: -3, rows: [
    ".....KKKK.......................",
    "....KMMMMKKKKKKK................",
    "..KKMMEPPPRRRMMMKKKK............",
    ".KMMERPPPPPPPPPRRRRMK...........",
    "KMERRWWWWWWPPPPPPPRRMK..........",
    "KMERPWWWWWWPPPPPPPRREMK.........",
    "KMERPPPPPRRRPPPPPPPRREKK........",
    "KMERPPPPPRRRRRRRPPPRREMMKKKK....",
    "KMEPPPPPRRRRRRRRRRRRRRREMMMMKK..",
    "KMMPPPPRRRRRRRRRRRRRRRRRREEEMMK.",
    "KMMRRRRRRRRRRRRRRRRRRRRRRRREEEEK",
    "KMMHHHRRRRRRRRRRRRREEEERRRRREEMK",
    "KMMEEEHHHHHHRRRRRREEEEEEEEEKKKKK",
    "KMMEEEEEEEEEHHHHHHEEEEEMMMMMMKK.",
    ".KKKMMEEEEEEEEEEEEHHHHEMMMKKK...",
    "....KKKKKMMMEEEEEEEEEEMMKK......",
    ".........KKKKKMMMMEEEMMK........",
    "..............KKKKKMMMK.........",
    "...................KKK.........."
  ] };

  const lid6 = { x: 16, y: -4, rows: [
    ".....KKK........................",
    "....KMMMKKKK....................",
    "...KMMMMMMMMKKKKK...............",
    "..KMMRPPPMMMMMMMMKKK............",
    ".KMRRPPPPPPPPPRMMMMMK...........",
    "KMERPWWWWWWPPPPPPREMMK..........",
    "KMERPWWWWWWPPPPPPPREMK..........",
    "KMERPPPPPRRRPPPPPPRRMMK.........",
    "KMRPPPPPPRRRRRRRPPPRRMKKK.......",
    "KMRPPPPPRRRRRRRRRRRRRRRMMKKKK...",
    "KMRRRPPRRRRRRRRRRRRRRRRRRMMMMK..",
    "KMHHHRRRRRRRRRRRRRRRRRRRRRRMMMK.",
    "KMEEEHHHHRRRRRRRRRREEEERRRRREEK.",
    "KMEEEEEEEHHHHHRRRREEEEEEEEEKKEMK",
    "KMMMMEEEEEEEERHHHHEEEEEMMMMMMKKK",
    ".KKMMMMMMEEEEEEEEEHHHEMMMMMKKKK.",
    "...KKKKMMMMMMEEEEEEEEMMKKKK.....",
    ".......KKKKMMMMMMEEEMMMK........",
    "...........KKKKMMMMMMMK.........",
    "...............KKKKMMK..........",
    "...................KK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 64;
    const pour = pulse(t, 6, 22, 34, 53);
    const pose = Math.round(pour * 6);
    const angle = pose * .04;
    const glass = [glass0, glass1, glass2, glass3, glass4, glass5, glass6][pose];
    glass.rows.forEach((row, j) => {
      const y = glass.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = glass.x + i;
        let color = row[i];
        if (["j","H","J","O"].includes(color)) {
          const h = y - 21 + Math.round(pour * (2 + Math.sin(t * .5 + x * .36)));
          if (h < 0) color = "A";
          else if (h === 0) color = "O";
        }
        dot(x, y, color);
      }
    });
    paint([lid0, lid1, lid2, lid3, lid4, lid5, lid6][pose]);
    if (pour > .8) {
      const x = 36 + Math.round(36 * Math.sin(angle));
      const h = Math.round(pulse(t, 21, 29, 32, 37) * 3);
      if (h) {
        stroke(x, 9, x, 10 + h, 2, "j");
        disk(x, 10 + h, h > 1 ? 2 : 1, "j");
        dot(x - 1, 10 + h, "O");
      }
    }
    return canvas;
  };
})();
return soysauce_16bit;
},
function(){
const mayonnaise_16bit = (() => {
  // マヨネーズ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", H: "#875036", T: "#cf9455",
    I: "#ffdb8c", F: "#fff2bd"
  };

  const jar = { x: -2, y: 4, rows: [
    "..........KKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKK.........",
    ".........KKHHHHHHHHHHHHHHKK.........",
    ".........KKHTTTTTTTTTTTTHKKK........",
    "........KKKHIIIIIIIIIIITHHKK........",
    "........KKHIFFFFFFFFFFITTHKKK.......",
    "........KKIIIIIIIIIIIIIIIIHKK.......",
    ".......KKKIIIIIIIIIIIIIIIIHKKK......",
    "......KKKHFFFWWWWFFFFFFFITHHKKK.....",
    ".....KKKHIFFWWWWWFFFFFFFFTTHHKKK....",
    "....KKKHHFFFWWWWFFFFFFFFFFTTHHKKK...",
    "....KKHHIFFWWWWWFFFFFFFFFFIITHHKK...",
    "....KKHHIFFWWWWFFFFFFFFFFFFIITHKK...",
    "....KKHTIFWWWWWFFFFFFFFFFFFIITHKK...",
    "....KKHTIFWWWWWFFFFFFFFFFFFIITHKK...",
    "....KKHTIFFWWWWFFFFFFFFFFFIITTHKK...",
    "....KKHHIFFWWWWFFFFFFFFFFFIITTHKK...",
    "....KKKHTIFWWWWFFFFFFFFFFFIITTHKK...",
    ".....KKHTIFFFWWFFFFFFFFFFFIITTHKK...",
    ".....KKHTIFFFFFFFFFFFFFFFFITTHKKK...",
    ".....KKKHIIFFFFFFFFFFFFFFIITTHKK....",
    "......KKHTIFFFFFFFFFFFFFFIITHKKK....",
    ".....KKKHTIFFFFFFFFFFFFFFIITHKK.....",
    ".....KKHHTFFFFFFFFFFFFFFFIITHKKK....",
    ".....KKHTIFFWFFFFFFFFFFFFFIITHKK....",
    "....KKKHTIFFWFFFFFFFFFFFFFIITHKK....",
    "....KKHTIFFWWWFFFFFFFFFFFFIITHKKK...",
    "...KKKHTIFFWWWFFFFFFFFFFFFIITTHKK...",
    "...KKHTIIFWWWWWFFFFFFFFFFFFITTHKK...",
    "...KKHTIFFWWWWWFFFFFFFFFFFFIITHKKK..",
    "..KKKTIIFWWWWWFFFFFFFFFFFIIIITTHKK..",
    "..KKHTIIFWWWWWFFFFFFFFFFFIIIIITHKKK.",
    "..KKHIIFWWWWWFFFFFFFFFFFFIIIIITHHKK.",
    ".KKKTIIFWWWWFFFFFFFFFFFFFFIIIITTHKK.",
    ".KKHTIFWWWWWFFFFFFFFFFFFFFIIFIITHKKK",
    "KKKTTIFWWWWFFFFFFFFFFFFFFFIIIIITHHKK",
    "KKHTTIFWWWWFFFFFFFFFFFFFFFFIIIIITHKK",
    "KKHTIFFWWWWFFFFFFFFFFFFFFFFIIFIITHKK",
    "KKHTIFFWWWWFFFFFFFFFFFFFFFFFFFIITHKK",
    "KKHHIIFFFWWFFFFFFFFFFFFFFFFFFIITTHKK",
    "KKKHIIIFFFFFFWWWWWWWWFFFFFFFFIITHKKK",
    ".KKHTIIIFFFFFFFFFFFFFFFFFFFFIITTHKK.",
    ".KKHTTIIIIIIIIIIIIIIIIIIIIIIIITTHKK.",
    ".KKKHTTTIIIIIIIIIIITTTTTTTTTTTTHKKK.",
    "..KKKHHTTTTTTTTTTTTTTTTTTTTTTHHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const cap = { x: 7, y: -1, rows: [
    "...KKKKKKKKKKKK...",
    "..KEEEEEEEEEEEEK..",
    ".KEWWWWWWWPPPPPEK.",
    "KMRPPRERRERRERREMK",
    "KMRPPRERRERRERREMK",
    "KMRPPRERRERRERREMK",
    "KMRPPRERRERRERREMK",
    "KMEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEMK",
    ".KMMMMMMMMMMMMMMK.",
    "..KMMMMMMMMMMMMK..",
    "...KKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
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
    const t = frame % 56;
    const squeeze = pulse(t, 6, 16, 19, 29) + .52 * pulse(t, 30, 36, 38, 45);
    jar.rows.forEach((row, j) => {
      const y = jar.y + j;
      const distance = (y - 26) / 7;
      const pinch = Math.exp(-distance * distance);
      const scale = 1 + squeeze * (.07 - .36 * pinch);
      for (let x = -3; x <= 34; x++) {
        const i = Math.round(15.5 + (x - 15.5) / scale) - jar.x;
        if (i >= 0 && i < row.length) dot(x, y, row[i]);
      }
    });
    paint(cap, 0, -Math.round(squeeze));
    return canvas;
  };
})();
return mayonnaise_16bit;
}
]);
