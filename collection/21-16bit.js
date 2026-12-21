window.pixelBatch("21-16bit",[
function(){
const barista_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#9090ac",
    C: "#dddbe6", W: "#fffefd", R: "#f43c49", P: "#f79c6c",
    G: "#ffbf2f", Y: "#fff28a", O: "#ae5531", H: "#4b2427",
    J: "#7b3d2c", V: "#7b2622", T: "#a93e27", L: "#dd5e37",
    F: "#efa174", I: "#ffdaae", N: "#126053", U: "#269c70",
    Q: "#8fe4ae"
  };

  const uniform = { x: 13, y: 32, rows: [
    "...............KKKKKKK............",
    "..........KKKKKKKKKKKKKK..........",
    ".........KKKKKKKSSSSSKKKKK........",
    "........KKKSRRRRRRRRRSSKKKKK......",
    "......KKKKSWRRRRRRRRRRSSSKKKK.....",
    "....KKKKKSWVVVVRRRRRRRVWSSSKKK....",
    "...KKKKSSWWVVTVRRRRRRRVVVWSSKKK...",
    "..KKKSWWSSWVTTVVRRRRRRVVVWWSSKK...",
    "..KKSWWWWWSTYYTVRRRRRVYYVWWSSKKK..",
    ".KKKWWWWWWSTYYTVVVVVVVYYVWWWSSKK..",
    "KKKWWWWWWWWSLLLLLLLLLTTVVWWWWSKKK.",
    "KKSWWWWCCCWSLLLLLLLLLTTVVWWWWSSKK.",
    "KKKWCCCSSSSTLLLLLLLLLTTTVWWWWWSKKK",
    "KKKSSSSSSSSKTTTTTTTTTTTTVWWWWSSSKK",
    "KKKKSSSSFKKKTTTTTTVVVVVVVVWSSSSKKK",
    "KKKFIIIIFFKVVPPPPPPPPVVVVVSSSKKKK.",
    "KKKFIIIIFFKVVVVVVVVTTTTTTVVSKKKK..",
    "KKKFIIIIFFKTTTTTTTTTTTTTTVVKKK....",
    ".KKKFFFFFKTTTTTLLLLLLLTTTTVVKK....",
    "..KKKFFFKKTTTTTVJJJJJVTTTTVVKKK...",
    "..KKKKKKVVTTTTTVJJJJJVTTTTTVVKK...",
    "...KKKDDVVTTTTTVJJJJJVTTTTTVVKK...",
    "....KKDDVVTTTTTTTTTVVVVVVVVVKKK...",
    "....KKDVVVVVVVVVVVVVVVVVVVKKKK....",
    "....KKBVVVVVVVVVVVVVVVVVDDKKK.....",
    "....KKBBBBBDDKKKKKKBBBBBDDKKK.....",
    "...KKKDDDDDDDKKKKKKDDDDDDDKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKHJOOOJHHHKKKKHJOOOJHHHKK....",
    "...KKKHJJJJJHHHKKKKHJJJJJHHHKK....",
    "...KKKHHHHHHHHHKKKKHHHHHHHHHKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKK.KKKKKKKKKKKK....."
  ] };

  const bun = { x: 7, y: 13, rows: [
    ".......KKKKK.......",
    "....KKKKKKKKKK.....",
    "...KKKKKJHHKKKKK...",
    "..KKKJOOOJJJHKKKK..",
    ".KKKOOOPPOOJJHHKK..",
    "KKKOOOPPPOOOJJHKKK.",
    "KKJOOPPPOOOOJJJHKK.",
    "KKJOPPPOOOOOJJJHKKK",
    "KKJOPPOOOOOOJJJHHKK",
    "KKJOOOOOOOOLLVJHHKK",
    "KKJJOOOOOOLLLVJHHKK",
    "KKKJJJOOOJLLVVHHKKK",
    ".KKHJJJJJLLLVHHHKK.",
    ".KKKHJHHLLLVVHHKKK.",
    "..KKHHHHLLVVHHHKK..",
    "..KKKHJJVVVVHKKKK..",
    "..KKJJJJVVVHKKKK...",
    "..KKKJJJJJJHKKK....",
    "...KKKJJJJJHHKKK...",
    "..KKKKJJJJHHHHKK...",
    "..KKHHHJHHHHHKKK...",
    "..KKKHHHHHHKKKK....",
    "...KKKKHHKKKKK.....",
    "....KKKKKKKK.......",
    "......KKKK........."
  ] };

  const face = { x: 12, y: 7, rows: [
    "..............KKKKKKKK.............",
    "..........KKKKKKKKKKKKKKK..........",
    "........KKKKKKKHJJJJJKKKKKK........",
    ".......KKKKHJJJJJOOOOOJJKKKKK......",
    ".....KKKKHJJJOOOOOOOOOOOJJKKKKK....",
    "....KKKKHJJOOOOPPPPOOOOOOOJHKKKK...",
    "...KKKHHJOOOOPPPPPPOOOOOOOJJHHKKK..",
    "..KKKHJJOOOOPPPOOOOOOOOJJOOOJJHKK..",
    "..KKHJJOOOYYYPOOOOOOOOJJJOPOOOJKKK.",
    ".KKKHJOOOPPPPOOOOOOOOJJJJJOPOOJJKK.",
    ".KKHJJOOPPPOOOOOOOOOJJJHJJJOPOOJKK.",
    "KKKHJOOOPPOOOOOOOOJJJJJHHJJOOOOJKKK",
    "KKHHOOOOOOOOOOOJJJJJJJHHHHJJOOOOHKK",
    "KKHJJJJJJJOOOJJJJJHHJHHHHHHJJJOOHKK",
    "KKHJJJJJJOOOJJJJJHHJJHHIHHHHJJJJHKK",
    "KKKHJJJJJOJJJJJHHHHJHHIIIHHHHJJJHKK",
    ".KKHHHJJJJJJJHHHHHHHHIIIIIHHHHHJHKK",
    ".KKHHHHJJJJHHHHHHHHHIIIIIIKHHHHHKKK",
    ".KKHHHHJJJHHKKKKKIIIIIIIIKKKKHHHKK.",
    ".KKFFFHHJHHHIKKKKKIIIIIIIKWWKIIHKK.",
    "KKKFFFFHJHHHIKWWKKIIIIIIIKWWKIIIKK.",
    "KKFFPPFHHHHIIKWWKKIIIIIIIKKKKIIIKK.",
    "KKFFPPFHHHHIIKKKKKIIIIIIIKHHKIIKKK.",
    "KKFFPPFFFIIIIKHHHKIIIIIIIIJPPPIKK..",
    "KKKFFGGFIIPPPPJJJIIIIIIIIIIPPPIKK..",
    ".KKKFGGFFIPPPPIIIIIHHHHHIIIIIIKKK..",
    "..KKKKFFFFIIIIIIIIIIHRRHIIIIIKKK...",
    "...KKKKFFFFIIIIIIIIIIRRIIIIIKKK....",
    ".....KKKFFFFIIIIIIIIIIIIIIIKKK.....",
    "......KKKKFFFIIIIIIIIIIIIIKKK......",
    ".......KKKKKFFFFIIIIIIIKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKK..........."
  ] };

  const hand = { x: 37, y: 39, rows: [
    ".KKKK...............",
    "KKKKKKKKKK..........",
    "KKSSKKKKKKKKKKKKKKK.",
    "KKSWWWWWWKKKKKKKKKKK",
    "KKSWWWWWWFFFFFFFFFKK",
    "KKSWWWWWWFFFFFFFFFKK",
    "KKKWWWWWWIIIIIIIIIKK",
    ".KKCCCCCCIIIIIIIIIKK",
    ".KKCCCCCCIIIIIIIIIKK",
    ".KKSSSSSSIIIIIIIIIKK",
    ".KKSSSSKKFFFFFFFFFKK",
    ".KKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKK."
  ] };

  const cup = { x: 42, y: 32, rows: [
    "..KKKKKKKKKKKKKK.......",
    ".KKKKKKKKKKKKKKKKKKKK..",
    "KKKQHOOOOHHHHHQKKKKKKK.",
    "KKQQHHHHHHHHHHQQUUUUKKK",
    "KKNQQQQQQQQQQQQNUUUUUKK",
    "KKNUWWQUUUUUUUNNKKKUUKK",
    "KKNUWWQUUUUUUUNK...KUKK",
    "KKKUWWQUUUUUUUNK...KUKK",
    ".KKUQQQUUUUUUUNK...KUKK",
    ".KKUQQQUUUUUUUNNKKKUNKK",
    ".KKNUUUUUUUUUNNNNNNNKKK",
    ".KKKNNUUUUUUNNNNNNNKKK.",
    "..KKKNNNNNNNNNKKKKKKK..",
    "...KKKNNNNNNNKKKKKKK...",
    "....KKKKKKKKKKK........",
    ".....KKKKKKKKK........."
  ] };

  const steam = { x: 8, y: 7, rows: [
    ".CW.",
    "CW..",
    "CW..",
    ".CW.",
    "..CW",
    "..CW",
    ".CW.",
    "CW.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 6) % 36;
    const reach = [0,1,2,3,3,3,3,3,3,3,3,3,2,1][t] || 0;
    const x = reach - 3;
    const y = reach < 2 ? 0 : -1;
    paint(uniform);
    paint(bun);
    paint(face);
    paint(hand, x, y + 1);
    const heat = t % 18;
    const length = Math.min(8, 2 + heat, 18 - heat);
    for (let j = 0; j < length; j++) {
      const row = steam.rows[j + 8 - length];
      const drift = Math.round(Math.sin(heat * Math.PI / 9));
      for (let i = 0; i < row.length; i++) {
        if (heat < 14 || row[i] === "W") {
          dot(cup.x + x + 10 + i + drift, cup.y + y - Math.min(8, heat + 1) - Math.floor(heat / 3) + j + 1, row[i]);
        }
      }
    }
    paint(cup, x, y);
    return canvas;
  };
})();
return barista_16bit;
},
function(){
const jelly_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#c9feff", W: "#fffefd",
    P: "#ff9cad", N: "#185cae", U: "#178decf2", T: "#26b9f2ec",
    L: "#53d7ffe0", Q: "#97f6ffef"
  };

  const drop = { x: 11, y: 10, rows: [
    "............KKKKKK.............................",
    "...........KKKKKKKKKKK.........................",
    "...........KKNNNNKKKKKKK.......................",
    "...........KKKNUUNNNNKKKKK.....................",
    "............KKKNUTTUUNNKKKKK...................",
    ".............KKKNUTTTTTUNKKKK..................",
    "..............KKKNTTQTTTTNNKKK.................",
    "...............KKNUTQQLTTTUNKKK................",
    "...............KKKNTTQQLLTTUNKKK...............",
    "................KKNUTQQQLLTTUNKK...............",
    "................KKNUTQQQLLLTUUKKK..............",
    "...............KKKUTQQQQLLLTTUNKKK.............",
    "...............KKNULQQQQLLLLTTUNKKK............",
    "..............KKKUTQQQQQLLLLTTUUNKK............",
    "..............KKNTLQCCQLLLLLLTTUNKKK...........",
    ".............KKKTLQCCCLLLLLLLTTUUNKK...........",
    "...........KKKKTLQQCCQLLLWWLLLTTUNKKK..........",
    "..........KKKKTLQQCCCLLLLWWLLLLTUUNKKK.........",
    "........KKKKULQQQQCCLLLLLLLLLLLLTUUNKKK........",
    ".......KKKKLLQQQQQQLLLLLLLLLLLLWWQUUNKKK.......",
    "......KKKLLLQQQWWWQLLLLLLLLLLLQWWTQUUNKKK......",
    ".....KKKLLLQQQWWWWLLLLLLLLLLLLQTTTQLUNNKKK.....",
    ".....KKLLLQQQWWWWWLLLLLLLLLLLLQTTTQLLUNNKKK....",
    "....KKKLLQQQWWWWWLLLLLLLLLLLLLLQQQLLLTUNNKKK...",
    "...KKKLLQQQQWWWWLLLLLLLLLLLQQLLLLLLLLLTNNNKK...",
    "..KKKTLQQQQWWWWLLLLLLLLLLLLQQLLLLLLLLLTTNNKKK..",
    "..KKTLQQQQWWWWWLLLLLLLLLLLLLLLLLLLLLLLLTTNNKK..",
    ".KKKTLQQQWWWWWLLLLLLLLLLLLLLLLLLLLLLLLQQTNNKKK.",
    ".KKUTLQQQWWWWLLLLLLLLLLLLLLLLLLLLLKKKLQQTUNNKK.",
    ".KKTTLQQQWWWLLLLLLLKKKLLLLLLLLLLLKWWKKQQTTNNKKK",
    "KKKTTQQQQWWWLLLLLLKWWKKLLLLLLLLLLKWWKKTTTTNNNKK",
    "KKUTTQQQQQLLLLLLLLKWWKKLLLLLLLLLLKKKKKTTTTUNNKK",
    "KKUTTQQQQQLLLLLLLLKKKKKLLLLLLLLLLKKKKKTTTTUNNKK",
    "KKUTTQWWWLLLLLLLLLKKKKKLLLLLLLLLLLKKKTTTTTUNNKK",
    "KKUUTTWWWLLLLLLLLLLKKKLLLLLLLLLLLLLLLTTTTUUNNKK",
    "KKUUTTWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLPPPPTUUNNKK",
    "KKNUTTTLLLLWWNLLPPPPLLLLKKLLLLKKLLLLPPPPTUNNNKK",
    "KKNUUTTTLLNWWTNLPPPPLLLLLKKKKKKLLLLTTTTTUUNNNKK",
    "KKKUUUTTQQNTTTNLLLLLLLLLLLDDDDLLLLTTTTQQUUNNKKK",
    ".KKNUUUTTQNTTTNLLLLLLLLLLLLLLLLLTTTQQQQUUNNNKK.",
    ".KKNUUUUTQQNNNLLLLLLLLLLLLLLLLTTQQQQQQUUUNNNKK.",
    ".KKKNUUUUTQQQQTQQQQQQLLLLLLLTQQQQQQQCCUUNNNKKK.",
    "..KKKNUUUUQQQQQTTQQQQQQQQQQQQQQQQTQCCCUNNNKKK..",
    "...KKNNUUUUQQQQQTTTQQQQQQQQQQQQTTCCCCUNNNNKK...",
    "...KKKNNUUUUUQQQQTTTTTTTTTTTTTTTCCCCUNNNNKKK...",
    "....KKKNNUUUUUUQQQTTTTTTTTTTTTQQCCUUNNNNKKK....",
    ".....KKKNNNUUUUUUUQTTTTTTTTTTQUUUUNNNNNKKK.....",
    "......KKKKNNNUUUUUUUUUQQQQUUUUUUNNNNNKKKK......",
    ".......KKKKKNNNNUUUUUUUUUUUUUNNNNNNKKKKK.......",
    ".........KKKKKNNNNNNNNNNNNNNNNNNNKKKKK.........",
    "...........KKKKKKNNNNNNNNNNNNNKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const squash = [0,1,3,4,3,1,-1,-2,-2,-1,0,0,-1,-2,1,4,3,1,0,0,0,0,0,0][t];
    const lift = [0,0,0,0,0,0,1,3,4,5,5,4,3,1][t] || 0;
    const width = drop.rows[0].length + 2 * squash + (squash === 2 ? 2 : 0);
    const stretch = squash > 0 ? squash - 1 : Math.round(1.5 * squash);
    const height = drop.rows.length - stretch;
    for (let y = 0; y < height; y++) {
      const row = drop.rows[Math.floor((y + 0.5) * drop.rows.length / height)];
      const bend = Math.round((1 - y / height) ** 3 * Math.sin(t * Math.PI / 12) * 2);
      for (let x = 0; x < width; x++) {
        const color = row[Math.floor((x + 0.5) * row.length / width)];
        dot(drop.x + x - (width - drop.rows[0].length) / 2 + bend, drop.y + y + stretch - lift, color);
      }
    }
    return canvas;
  };
})();
return jelly_16bit;
},
function(){
const puffin_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#343348", B: "#535975", S: "#a0a7c1",
    A: "#acbfe0", W: "#fffefd", R: "#df481d", P: "#ff9d69",
    G: "#ffba28", Y: "#fff28a", O: "#ae431c", H: "#733828",
    V: "#232133", I: "#edf0fa", T: "#ff7a1a"
  };

  const feet = { x: 18, y: 49, rows: [
    "..KKKKKKKK.......KKKKKKKK........",
    ".KKKKKKKKKK.....KKKKKKKKKK.......",
    ".KKOOOOOOKK.....KKOOOOOOKK.......",
    ".KKOOOOOOKK.....KKOOOOOOKK.......",
    ".KKOOOOOOKKKK...KKOOOOOOKKKK.....",
    ".KKOOOOOOKKKKK..KKOOOOOOKKKKK....",
    ".KKOOORTTTTTKKKKKKOOORTTTTTKKKK..",
    ".KKOOTGGGGGTTKKKKKOOTGGGGGTTKKKK.",
    "KKKTTTGGGGGTTTKKKKTTTGGGGGTTTRKKK",
    "KKTTTTTTTTTOTTKKKTTTTTTTTTOTTTRKK",
    "KKKTTTTOTTTORRKKKKTTTTOTTTORRRKKK",
    ".KKRRRRORRRRRKKKKKRRRRORRRRRKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKK....KKKKKKKKKKK...."
  ] };

  const chest = { x: 7, y: 21, rows: [
    ".................KKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKDDDDDVDDDDDDDKKKK........",
    "..........KKDDDDVVVVVVVVVVVVVVVDKKKK.......",
    ".........KKKDVVVVVVVVVVVVVVVVVVVVVKKKK.....",
    "........KKKDVDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    "........KKVVVDDDDDDDDDDDDDDDDDDDDDDDVKK....",
    ".......KKKVVVVDDDDDDDDDDDDDDDDDDDDDDVKKK...",
    ".......KKVVVVVDDDDDDDDDDDDDDDDDDDDDDDVKK...",
    "......KKKVVVVVVDDDDDDDDDDDDDDDDDDDDDDVKKK..",
    ".....KKKDVVVVVVDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".....KKDDDVVVVVDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".....KKDDDVVVVVVDDDDDDDDDDDDDDDDDDDDDWWDKK.",
    "....KKKDDDDDVVVVDDDDDDDDDDDDDDDDDDDWWWWDKKK",
    "....KKDDDDDDDVVVVVVVVVVVVVVVDDDDDVWWWWWWDKK",
    "....KKDDDDDDDDKSVVVVVVVVVVVVVVVWWWWWWWWWDKK",
    "....KKDDDDDDDKKSIIIWWWWVWWWWWWWWWWWWWWWWDKK",
    "....KKDDDDDDKKKSIIIWWWWWWWWWWWWWWWWWWWWWDKK",
    "....KKDDDDDKKKKIIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    "....KKDDDDDKKKKKIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    "....KKDDDDDDKKKKIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    "...KKKDDDDDDDKKKIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    "..KKKDDDDDDDDKKKIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    "..KKDDDDDDDDDDKKIIIWWWWWWWWWWWWWWWWWWWWWIKK",
    ".KKKDDDDDDDDDDDKIIIWWWWWWWWWWWWWWWWWWWWWKKK",
    "KKKDDDDDDDDDDKKKKIIIWWWWWWWWWWWWWWWWWWWIKK.",
    "KKDDDDDDDDDKKKKKKIIIWWWWWWWWWWWWWWWWWWWIKK.",
    "KKKKKDDDKKKKKKKKKIIIIWWWWWWWWWWWWWWWWWIKKK.",
    ".KKDKKKKKKKKKKKKKIIIIIWWWWWWWWWWWWWWWIIKK..",
    ".KKKKKKKKKKKKKDSSSIIIIIWWWWWWWWWWWWWIIKKK..",
    "..KKKKKKKKKDDDDDSSSIIIIIWWWWWWWWWWWIIKKK...",
    "..KKKKKKKKKKDDDDDSSSIIIIIIWWWWWWWIIIKKK....",
    "...KKKKKK.KKKDDDDDSSSSIIIIIIIIIIIISKKK.....",
    "...........KKKDDDDDDSSSSIIIIIIIISKKKK......",
    "............KKKKKKDDDDSSSSSSSSSDKKKK.......",
    ".............KKKKKKKKKKKKKKKKKKKKK.........",
    ".................KKKKKKKKKKKKKKKK.........."
  ] };

  const wing = { x: 10, y: 29, rows: [
    "...........KKK.......",
    "........KKKVVVKK.....",
    ".......KVVVVVVVVKK...",
    "......KVVDDBBDDVVVK..",
    ".....KVVDBBSSBBDVVK..",
    ".....KVBBSSSSBBBDVVK.",
    "....KVDBBBBBBBBBDDVK.",
    "...KVDBBBBBBBBBBDDVVK",
    "...KVDBSSSBBBBBBDDVVK",
    "...KDDBSSSBBBDBBDDVVK",
    "..KVDBBBBBBBDDDDDVVVK",
    "..KVDBBBBBBBDDDDDVVK.",
    "..KVDBBBDBBDDDDDDVVK.",
    "..KDBBDDDBDDVDDDVVVK.",
    "..KDBDDDDDDVDDDVVVK..",
    ".KVDDDDDDDVDDDVVVK...",
    ".KVDDDDDVVDDDVVVVK...",
    ".KDDDDDVDDDDVVVVK....",
    ".KDDDDVVVVVVVVVK.....",
    ".KVVVVVVVVVVVKK......",
    "KVVVVVVVVVKKK........",
    "KVVVVVVKKK...........",
    ".KKKKKK.............."
  ] };

  const head = { x: 12, y: 7, rows: [
    "..............KKKKKKKKK...............",
    "..........KKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKVDDDVVVKKKKKKK.........",
    "......KKKKKDDDDDDBBBBBDDVVKKKK........",
    ".....KKKKDDDBBBBBBBBBBBBDDVVKKKK......",
    "....KKKDDDDSSSSSBBBBBDDDDDDDVKKKK.....",
    "...KKKDDDBBSSSSSBDDDDDDDDDDDDVVKKK....",
    "..KKKDDDBBBBBBDDDDDDIIWWWWWDDDVVKKK...",
    "..KKDDDBBBBBDDDDDIIWWWWWWWWWWWDVVKK...",
    ".KKKDDBBBBDDDDDIIWWWWWWWWWWWWWWWVKKK..",
    ".KKDDDBBBDDDDDIIWWWWWWWWWWWWWWWWWVKK..",
    "KKKDDBBBBDDDDIIWIWWWKKKKWWWWWWWWWWKKK.",
    "KKVDDBBBDDDDAIIIIWWKKKKKKWWWWWWWWWVKK.",
    "KKDDBBBBDDDAIIIIIIKKWWKKKRRWWWWWWWWKK.",
    "KKDDDBBDDIIAIIIIIIKKWWKKKRRWWWWWWWWKKK",
    "KKDDDDDDDDIIIIIIIRKKKKKKKRWWWWWWWWWIKK",
    "KKVDDDDDDDIIIIIIRRRKKDDKRRWWWWWWWWWIKK",
    "KKVDDDDDDDAIIIIIIIRRKKKRRWWWWWWWWWWIKK",
    "KKVDDDDDDDAAIIIIIIIWWRRRRWWWWWWWWWIAKK",
    "KKKVDDDDDDDAIIIPPPPWWWWRWWWWWWWWWWIKKK",
    ".KKVVDDDDDDAAIIPPPPWWWWWWWWWWWWWWIAKK.",
    ".KKKVDDDDDDASSSSSWWWWWWWWWWWWWWWIIAKK.",
    "..KKVVVDDDDDASSSSSIWWWWWWWWWWWIIIAKKK.",
    "..KKKVVVDDDDDAASSSSSIIWWWWWIIIIIAKKK..",
    "...KKKVVVVDDDDAASSSSSSSSSSSSIIAAKKK...",
    "....KKKKVVVVDDDDAASSSSSSSSSAAAKKKK....",
    ".....KKKKVVVVVVVVVAAASSSSAAAKKKKK.....",
    ".......KKKKVVVVVVVVVVVVVVVKKKKK.......",
    "........KKKKKKKVVVVVVVKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKK..............."
  ] };

  const bill = { x: 37, y: 16, rows: [
    "........KKKK.............",
    "......KKKKKKKKK..........",
    "....KKKKKGGKKKKK.........",
    "...KKKKGGGYYGGKKKK.......",
    "...KKBBBBBYYYYGKKKKK.....",
    "...KKBAAAAAYYYGGTKKKK....",
    "...KKBAAAAABBGGGPPTKKK...",
    "..KKKBAAAAABBGGGPPTTKKK..",
    "..KKBAAAAABBBGGGGTTTTKK..",
    "..KKBAAAAABBBGGGGTTTTKKK.",
    ".KKKGKKKKBBBBGGGGTTTTTKKK",
    "KKKGGGBBBKKKKKHHRTTTTTTKK",
    "KKGGGGGBBBBBBGGGHHHHRRRKK",
    "KKKGGGRBBBBBBGGGRRRRHHRKK",
    ".KKKGKKRRRRGGGGGRRRRRRKKK",
    "..KKKKKKKRRRGGKKKKKRRRKK.",
    "...KKKKKKKKKKKKKKKKKKKKK.",
    "........KKKKKKK...KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function turn(part, angle) {
    const dx = Math.tan(angle / 2), dy = Math.sin(angle);
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i - Math.round((y - 30) * dx);
        const ry = y + Math.round((x - 30) * dy);
        dot(x - Math.round((ry - 30) * dx), ry, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const tilt = [0,0,0,0,0,0,0,0,0,2,5,8,11,12,12,12,12,11,8,5,2,0,-2,-2][t] || 0;
    const angle = tilt * Math.PI / 180;
    paint(feet);
    paint(chest);
    paint(wing);
    turn(head, angle);
    turn(bill, angle);
    return canvas;
  };
})();
return puffin_16bit;
},
function(){
const bow_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#db7122",
    H: "#733828", V: "#11393a", N: "#175244", U: "#249468",
    Q: "#85e8a1", J: "#9f451c", T: "#ff9a30"
  };

  const limbs = { x: 18, y: 8, rows: [
    "..KKKKKK.......................",
    ".KKKKKKKK......................",
    "KKKJJNNKKKK....................",
    "KKNQQQUNKKKK...................",
    "KKNUQUUNJJKKK..................",
    "KKNNUUUNNJGKKK.................",
    "KKNNUUNNGYGGKKKK...............",
    "KKKNNNNYYYYGGKKKKKKK...........",
    ".KKKKNHGYYGGJJHKKKKKKK.........",
    "..KKKKKJGGGTGYYTJJHKKKK........",
    "....KKKHGJOTTGYYYYGJHKKKK......",
    ".....KKKJJOTTGGGYYGGGHKKKK.....",
    "......KKHJJJOTGGGGGGGGHHKKK....",
    "......KKKKHJJJOOTGGGGTTJHKKK...",
    ".......KKKKKHJJJOOTTTTTTJHKK...",
    ".........KKKKKHHJJOTTTTTOJKKK..",
    "...........KKKKKHHJJOTTTTJHKKK.",
    ".............KKKKHHHOOOOOJGGKK.",
    "...............KKKKHJOOGYYGGKKK",
    "................KKKKHGYYYYYGGKK",
    "..................KKHGGYYGGGGKK",
    "..................KKHHGGQQGHKKK",
    "..................KKHNQQUUNNKK.",
    "..................KKHNUUUUNNKK.",
    "..................KKKNUUUUNNKK.",
    "...................KKNUUQQNNKK.",
    "...................KKNQQUUNNKK.",
    "...................KKNUUUUNNKK.",
    "...................KKNUUUUNNKK.",
    "...................KKNUUQQNNKK.",
    "...................KKNQQUUNNKK.",
    "...................KKNUUUUNNKK.",
    "..................KKKNUUUUNNKK.",
    "..................KKHNUUQQNNKK.",
    "..................KKHNQQUUNNKK.",
    "..................KKHHGGGGGHKKK",
    "..................KKHGGYYGGGGKK",
    "................KKKKHGYYYYYGGKK",
    "...............KKKKHJOOGYYGGKKK",
    ".............KKKKHHHOOOOOJGGKK.",
    "...........KKKKKHHJJOTTTTJHKKK.",
    ".........KKKKKHHJJOOTTTTOJKKK..",
    ".......KKKKKHHJJOOTTTTTTJHKK...",
    "......KKKKHHJJOOTTGGGTTJHKKK...",
    "......KKHHJJOTGGGGGGGGJHKKK....",
    ".....KKKJJOTTGGGYYGGGHKKKK.....",
    "....KKKHGJOTTGYYYYGJHKKKK......",
    "..KKKKKJGGTTGYYYJJHKKKK........",
    ".KKKKNHGYGGGJJHHKKKKKK.........",
    "KKKNNNNYYYYGGKKKKKKK...........",
    "KKNNUNNNYYGGKKKKK..............",
    "KKNNUUUNNJGKKK.................",
    "KKNUQUUNJJKKK..................",
    "KKNQQQUNKKKK...................",
    "KKKJNNNKKKK....................",
    ".KKKKKKKK......................",
    "..KKKKKK......................."
  ] };

  const ribbon = { x: 27, y: 34, rows: [
    "...........KKK....",
    "..........KVVVK...",
    ".........KVUUUVK..",
    "........KVQQQUUVK.",
    ".......KVUQQQUUUVK",
    ".......KVUQQQUUUVK",
    "......KKVUUUUUUUVK",
    ".....KNQQVUUUUUVK.",
    "....KNQQQUVUUUVK..",
    "...KNQQQUUNVVVK...",
    "...KNUUUUNUNKK....",
    "..KNUUUNNNUNK.....",
    ".KNUUNNNNUNNK.....",
    "KNNNKKNNNUNNK.....",
    ".KKK.KNNUNNNK.....",
    "....KNNNNNNK......",
    "....KNKNNNK.......",
    ".....KKNNK........",
    "......KNK.........",
    ".......K.........."
  ] };

  const arrow = { x: 9, y: 28, rows: [
    ".............................................KKK...........",
    ".KKKKKKKKKKK................................KKKKKK.........",
    "KKKKKKKKKKKKK...............................KKCKKKKK.......",
    "KKCWWWSSWWSKKKK.............................KKCWCKKKK......",
    "KKKCWWWSSWWWKKKKKKK........................KKKKWWWCKKKK....",
    ".KKSCWWWSSWWWSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCWWWCKKKKK..",
    "KKKKSSCCCSSCCCVQQVKKKKKKKKKKKKKKKKKKKKKKKKKKOOHCWWWWWCKKKK.",
    "KKJTTTTTTTTTTTVQQVYYYYYYYYYYYYYGGGGGGGGGGGGGOOHHCCCWWWCCKKK",
    "KKJTTTTTTTTTTTVUUVGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHCBBBBBBBCKK",
    "KKJJJJJJJJJJJJVUUVHHHHHHHHHHHHHHHHHHHHHHHHHHOOHHBSSSSSSBKKK",
    "KKKKSSCCCSSCCCVVVVKKKKKKKKKKKKKKKKKKKKKKKKKKHHHBSSSSSBKKKK.",
    ".KKSCWWWSSWWWSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBSSSSKKKKK..",
    "KKKCWWWSSWWWKKKKKKK........................KKKKSSSBKKKK....",
    "KKCWWWSSWWSKKKK.............................KKBSBKKKK......",
    "KKKKKKKKKKKKK...............................KKBKKKKK.......",
    ".KKKKKKKKKKK................................KKKKKK.........",
    ".............................................KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const pull = [0,0,1,1,2,3,3,4,4,4,4,4,4,4,4,3,2,1,0,0,0][t] || 0;
    const bend = Math.round(pull * 0.35);
    const middle = 36;
    for (let h = -24; h <= 24; h++) {
      const tip = Math.abs(h) / 24;
      const x = Math.round(12 - pull + (7 + pull - bend) * tip);
      dot(x, middle + h, "K");
      dot(x + 1, middle + h, "D");
    }
    limbs.rows.forEach((row, j) => {
      const flex = Math.abs(j - 28) / 28;
      const shift = Math.round(bend * flex * flex);
      for (let i = 0; i < row.length; i++) {
        dot(limbs.x + i - shift - 3, limbs.y + j, row[i]);
      }
    });
    paint(arrow, -pull);
    paint(ribbon, -3, pull >= 4 ? -1 : 0);
    return canvas;
  };
})();
return bow_16bit;
},
function(){
const sushi_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#88859e", A: "#c2bad1", C: "#efe0d0",
    W: "#fffefd", R: "#f53649", E: "#cd1537", M: "#84203a",
    P: "#ff9290", I: "#fff6dc", L: "#ff6368", T: "#ffb299",
    J: "#df4761"
  };

  const rice = { x: 10, y: 21, rows: [
    "................................KKKKKKKK............",
    "......................KKKKKKKKKKKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKKKKKBBBBBBKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKBBBBBBBBBBBBBBBBBKAAAKK......",
    "....KKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAKKK.....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAKK.....",
    "..KKKBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAKK.....",
    "..KKBBBBBBBBBBBBBBAAAAAAAAAAAAAAAWWWWWWIAAAAAKKK....",
    ".KKKBBBBBBBBAAAAAAAAAAWWWWWWWWWWWWWWWWWIIAAAABKKK...",
    "KKKBBBAAAAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIAAAAABKK...",
    "KKBAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIAAAABKK...",
    "KKBAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIAAAABKK...",
    "KKBAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIAAABKK...",
    "KKBAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIAAAAKKK..",
    "KKBAIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWAAAKKK.",
    "KKBBAIWWWWWWWWWIWWWWWWWWWWWWWWWWWWWIWWWWWAAAWWAAAKK.",
    "KKKBAIWWWWWWWIIIWWWWWWWWWWWWWWWWWIIIWWWWWWWWWWWAAKKK",
    ".KKAAIIAWWWWWIIIWWWWWWWIWWWWWWWWWIIIWWWWIWWWWWAAAAKK",
    "KKKAIAAAIWWWWWWWWWWWWIIIWWWWWWWWWWWWWWWIIIWWWABAAKKK",
    "KKAIIAAAIIWWWWWWWWWWWIIIWWWWWWWCWWWWWWWIIIIABBBAAKK.",
    "KKKAIIIIIWWWAWWWWWWWWWWWWWWWWCCCWWWWWWIIIIIIBBBAKKK.",
    ".KKAAIIIWWAAAWWWWWWWAWWWWWWWWCCCWWWWWIIAIIIIIAAKKK..",
    ".KKKAAAIIWAAAWIIIWAAAWWWWWWIIIWWWWWWWAAAIIIIAAAKK...",
    "..KKKBAAIIWWWIIIIIAAAWWWWWIAIIWWWWWWWAAAIIIAAAKKK...",
    "...KKKBAAAIIIIIIIIIWWWWWWAAAIIIIWWAWWIIAAAAAAKKK....",
    "....KKKAAAAIIIIIIIWWWWWWWAAAIIIIAAAWAAAAABAKKKK.....",
    ".....KKKAAAAAAIIAIIWWWWWIIIIIIIAAAAAAAAABKKKKK......",
    "......KKKKABBAAAAAAWWWWIIAAAAAAAAAAAAAAKKKKK........",
    ".......KKKKKBBAAAAAAAAIIIIAAAAAAAAKKAKKKKK..........",
    ".........KKKKKKKAKAAAAAAAAABBBAKKKKKKKKK............",
    "...........KKKKKKKAAAAAAAAKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKK....................",
    ".................KKKKKKKKKK........................."
  ] };

  const tuna = { x: 7, y: 13, rows: [
    "...................................KKKKKKKKKK...........",
    "...........................KKKKKKKKKKKKKKKKKKKKK........",
    ".......................KKKKKKKKKKKKKMRRRRRRRKKKKKK......",
    "...................KKKKKKKKKMRRRPTLLLLLLLPTLLRMKKKK.....",
    "...............KKKKKKKKKMRLLLLLLPPTLLLLLLPPTLLRRMKKK....",
    ".............KKKKKKKMRLPTLLLLLLLLPTLLLLLLLPTPLLLRRKKK...",
    "..........KKKKKKMRRRLLLPPPPPPPLLLPPTLLLLLLLPPPPLLRMKK...",
    "........KKKKKKMRRRLLLLLLPPPPPPLLLLPPTLLLLLLPPPPRRRRKKK..",
    ".......KKKKMERRPTWWLLLLLLPTLLLLLLLLPTPRRRRRRPTPRRRREKKK.",
    "......KKKMMRRLWWWWWWLLLLLPPTLLLLLLRRPTRRRRRRRPTPRRRRMKK.",
    ".....KKKMRRLWWWWWWWLLLLLLLPTPLLRRRRRPTPRRRRRRRPTRRRRMKK.",
    "....KKKRRRLWWWWWWWTLLLLLLLLPTPRRRRRRRPTPRRRRRRPTPRRRMKKK",
    "...KKKRPTLWWWWWWWPPTLLLLLRRRPTRRRRRRRRPTPRRRRRRPTPRREMKK",
    "..KKKERPPWWWWWWLLLPTPLRRRRRRPTPRRRRRRRRTPRRRRRRRPPREEMKK",
    "..KKERRLPPWWWLLLLLLPTRRRRRRRRPTPRRRRRRRPTPRREEEEJJREEMKK",
    ".KKKERLLLPTPRRRRRRRPTPRRRRRRRRPTPRRRRRRRPPEEEEEEJJEEEMKK",
    ".KKERRRWWWWTPRRRRRRRPTPRRRRRRRRTPRRRRRREJJEEEEEJJJEEMMKK",
    ".KKERRRWWWWPTRRRRRRRRPTPRRRRRRRPTPRRREEEJJEMMMEJJEMMMKKK",
    "KKKRRRRRRRRPPTRRRRRRRRTPRRRRRRRRPPEEEEEJJJMMMMMMMMMMMKK.",
    "KKEERRRRRRRRPTPRRRRRRRPTPRRRREEEJJEEEEEJJMMMMMMMMMMMKKK.",
    "KKEERRRRRRRRRPTPRRRRRRRPPEEEEEEEJJEEEMMMMMMMMMMMMKKKKK..",
    "KKKEEEERRRRRRRPPEEEEEEEJJEEEEEEJJJMMMMMMMMMMKKKKKKKKK...",
    ".KKKMEEEEEEEEEJJEEEEEEEJJEEEEEMJJMMMMMMMMMKKKKKKKK......",
    "..KKKKMMMMEEEEJJEEEEEMJJJMMMMMMMMMMMMMMKKKKKK...........",
    "...KKKKKMMMMMJJJMMMMMMJJMMMMMMMMMMMKKKKKKKK.............",
    ".....KKKKKKKMJJMMMMMMMMMMMMMMKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "...........KKKKKKKKKKKKKKKKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(rice, 0, 3);
    const t = frame % 36;
    const settle = [0,0,1,2,2,2,1,1,0,-1,-1,0][t] || 0;
    const shine = (t - 4) * 4;
    tuna.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const depth = Math.round(settle * Math.sin(Math.PI * i / row.length));
        const d = Math.abs(i + Math.floor(j / 2) - shine);
        let color = row[i];
        if (d <= 4 && "RLPT".includes(color)) {
          color = d <= 1 ? "W" : "T";
        }
        dot(tuna.x + i, tuna.y + j + depth, color);
      }
    });
    return canvas;
  };
})();
return sushi_16bit;
},
function(){
const clock_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#392338", B: "#55405a", A: "#dec6ae",
    W: "#fffefd", G: "#ffc044", Y: "#fff28a", O: "#e28a3a",
    H: "#562829", V: "#251628", J: "#833e29", T: "#ac5932",
    I: "#fff2d0"
  };

  const casework = { x: 16, y: 29, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKJJJJJHHHHHHHHHHHHHHHHHHHHHJJJJJKK...",
    "...KKJJJJJDDDDDDDDDDDDDDDDDDDDDJJJJJKK...",
    "...KKJJJJJDDVVVVVVVVVVVVVVVVVDDJJJJJKK...",
    "...KKTTTJJDDVBBBBVVVVVVVVVVVVDDTTTJJKK...",
    "...KKOTTJJDDVBBBBVVVVVVDDDDVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBVVVVVDDDDVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBVVVDDDDDVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBVVDDDDDVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBVDDDDDVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBDDDDDVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBDDDDDDVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBDDDDDDVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDDDDDDVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDDDDDVVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDDDDVVVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDDDBVVVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDDBBVVVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVDBBBVVVVVVVVVVVVDDOTTJJKK...",
    "...KKOTTJJDDVBBBBVVVVVVVVVVVVDDOTTJJKK...",
    "..KKKOTTJJDDVBBBBVVVVVVVVVVVVDDOTTJJKKK..",
    "..KKHGGGGGHDVVVVVVVVVVVVVVVVVDHGGGGGHKK..",
    "..KKHJJJJJHDVVVVVVVVVVVVVVVVVDHJJJJJHKK..",
    "..KKHJJJJJHDVVVVVVVVVVVVVVVVVDHJJJJJHKK..",
    ".KKKHTOOOOOOOOOOOOOOOTTTTTTTTTTTTTTHHKKK.",
    "KKKJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJKKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJHKK",
    "KKHHJJJJJJHHHHHHHHHHHHHHHHHHHHHJJJJJJHHKK",
    "KKKKJJJJJJHHHHHHHHHHHHHHHHHHHHHJJJJJJKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const pendulum = { x: 31, y: 44, rows: [
    "...KGYGK...",
    "..KGYGGOK..",
    ".KWWWYYGOK.",
    "KGWWWGGGGOK",
    "KYWWGGGGGOK",
    "KGYGGGGGGOK",
    "KGYGGGGOOOK",
    "KOGGGGGGOOK",
    ".KOGGGGOOK.",
    "..KOOOOOK..",
    "...KKKKK..."
  ] };

  const crown = { x: 15, y: 8, rows: [
    "...................KKKKK...................",
    "...............KKKKKKKKKKKKK...............",
    "............KKKKKKKKJJJKKKKKKKK............",
    "..........KKKKKKHHHJJJJJHHHKKKKKK..........",
    ".........KKKKJHHHVVOOOOOVVHHHJKKKK.........",
    ".......KKKKJJHVVOGGGGGGGGGOVVHJJKKKK.......",
    "......KKKKJHHVOGGGAAAAAAAGGGOVHHJKKKK......",
    ".....KKKJJHHVYYYAAAAHHHAAAAGGGVHHJJKKK.....",
    "....KKKJTTHVWWYYAWWWHHHWWIAAAGGVHJJJKK.....",
    "....KKHTTHVGWWAWJJWWHHHWJJWIAAGGVHJJKKK....",
    "...KKKJTHVOGAAWWJJWWWWWWJJWWIAAGOVHJJKKK...",
    "...KKJTTHVGGAWWWWWWWWWWWWWWWWIAGGVHJJJKK...",
    "..KKKJTHHOGAWJJWWWWWWWWWWKKWJJIAGOHHJJKKK..",
    "..KKJTTHVGGAWJJWKKWWWWWWKKKWJJIAGGVHJJJKK..",
    ".KKKJTTHVGAAWWWWKKKWWWWKKKWWWWIIAGVHJJJKKK.",
    ".KKHTTTHOGAWWWWWWKKKKHKKKWWWWWWIAGOHJJJHKK.",
    ".KKHJJJHOGAHHHWWWWKKHGHKWWWWWHHHAGOHJJJHKK.",
    ".KKHJJJHOGAHHHWWWWWHGGGHWWWWWHHHAGOHJJJHKK.",
    ".KKHJJJHOGAHHHWWWWWWHGHWWWWWWHHHAGOHJJJHKK.",
    ".KKHJJJHOGAWWWWWWWWWWHWWWWWWWWIIAGOHJJJHKK.",
    ".KKHJJJHVGAIWWWWWWWWWWWWWWWWJJIIAGVHJJJHKK.",
    ".KKHJJJHVGGAWJJWWWWWWWWWWWWWJJIIGGVHJJJHKK.",
    "KKKHHJJHHOGAIJJWWWWWWWWWWWWWWIIAGOHHJJHHKKK",
    "KKHHHHHHHVGGAWWWWWWWWWWWWWWWIIIGGVHHHHHHHKK",
    "KKTTTTTTHVOGAIWWWJJWWWWWJJWWIIAGOVHTTTTJJKK",
    "KKTGGGGTTHVGGAIIWJJWHHHWJJIIIAGGVHTTGGGGJKK",
    "KKJGGGGJJJHVGGAIIIWWHHHWIIIIAGGVHJJJGGGGJKK",
    "KKJJJJJJJJHHVGGGAIIIHHHIIIIGGGVHHJJJJJJJJKK",
    "KKHHHHHHHHHHHVOGGGAAIIIIAGGGOVHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHVVOGGGGGGGGGOVVHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKJHHHVVOOOOOVVHHHJKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKKKKKK.",
    "............KKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(casework);
    const phase = (frame % 24) * Math.PI / 12;
    const swing = Math.cos(phase);
    const rise = Math.round(swing * swing);
    for (let i = 0; i <= 14; i++) {
      const x = 36 + Math.round(swing * 3.3 * i / 14);
      dot(x - 1, 35 + i, "O");
      dot(x, 35 + i, "Y");
      dot(x + 1, 35 + i, "G");
    }
    paint(pendulum, Math.round(3.3 * swing), 1 - rise);
    paint(crown, 0, -1);
    return canvas;
  };
})();
return clock_16bit;
},
function(){
const balloon_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f04432", E: "#c22229",
    M: "#801f34", P: "#ff8b6d", G: "#ffcb2c", Y: "#fff091",
    O: "#de8022", H: "#753c29", J: "#9e4929", T: "#ff9032",
    U: "#22bdb7", Q: "#84eee0", N: "#107c88", V: "#245263"
  };

  const rigging = { x: 25, y: 41, rows: [
    "KHK.................KHK",
    "KHK.................KHK",
    "KKHK................HKK",
    "KKHK...............KHKK",
    ".KHK...............KHKK",
    ".KHK...............KHK.",
    ".KKHK..............HKK.",
    ".KKHK.............KHKK.",
    "..KHK.............KHKK.",
    "..KHK.............KHK..",
    "..KKHK............HKK..",
    "..KKHK...........KHKK..",
    "...KHK...........KHKK..",
    "...KHK...........KHK...",
    "...KKHK..........HKK...",
    "...KKHK.........KHKK...",
    "....KKK.........KKKK...",
    "....KKK.........KKK....",
    "....KKK.........KKK...."
  ] };

  const envelope = { x: 13, y: 7, rows: [
    ".................KKKKKKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKUOGRRREEOONKKKKKKKK..........",
    "........KKKKKKUUUOGGRRRPREEGOOUNNKKKKKK........",
    ".......KKKKUUUOGGGGRRPPPPPEEGGGOOUNNKKKK.......",
    ".....KKKKUUUUOGGGGRPPPPPPRREEGGGOOUUNNKKKK.....",
    "....KKKKUUUUOGGGYYYPPPPPRRREEGGGGOOUUNNKKKK....",
    "...KKKUUUUUQQGGWWYPYYPPRRRRREEGGGGOOUUUNNKKK...",
    "...KKUUUUQQQGYWWWYPYYPPRRRRREEGGGGGOOUUUNNKK...",
    "..KKKUUUQQQQYYWWYPPPPPPRRRRREEGGGGGOOUUUNNKKK..",
    "..KKUUUQQQQGYWWWYPPPPPRRRRRREEGGGGGOOUUUUNNKK..",
    ".KKKUUQQQQOYYWWYGPPPPPRRRRRREEGGGGGOOUUUUNNKKK.",
    ".KKUUUQQQQGYYYYYRPPPPPRRRRRRREEGGGGGOOUUUUNNKK.",
    ".KKUUQQQQOGWWWYGRPPPPPRRRRRRREEGGGGGOOUUUUNNKK.",
    "KKKUUQQQQOGWWWYGRPPPPRRRRRRRREEGGGGGOOUUUUNNKKK",
    "KKUUUQQQQGYWWWYGRPPPPRRRRRRRREEGGGGGGOOUUUUNNKK",
    "KKUUQQQQOGYYYYGGRPPPPRRRRRRRREEGGGGGGOOUUUUNNKK",
    "KKUUQQQQOGGGYYGGRPPPRRRRRRRRREEGGGGGGOOUUUUNNKK",
    "KKUUUUUUOGGGGGGGRPPRRRRRRRRRREEGGGGGGOOUUUUNNKK",
    "KKKUUUUUUOGGGGGGRPRRRRRRRRRRREEGGGGGOOUUUUNNKKK",
    ".KKUUUUUUOGGGGGGRRRRRRRRRRRRREEGGGGGOOUUUUNNKK.",
    ".KKUUUUUUOGGGGGGRRRRRRRRRRRRREEGGGGGOOUUUUNNKK.",
    ".KKKUUUUUUOGGGGGGRRRRRRRRRRREEGGGGGOOUUUUNNKKK.",
    "..KKUUUUUUOGGGGGGRRRRRRRRRRREEGGGGGOOUUUUNNKK..",
    "..KKKUUUUUOGGGGGGRRRRRRRRRRREEGGGGGOOUUUNNKKK..",
    "...KKKUUUUUOGGGGGRRRRRRRRRRREEGGGGOOUUUNNKKK...",
    "....KKKUUUUUOGGGGGRRRRRRRRREEGGGGOOUUUNNKKK....",
    ".....KKKUUUUOGGGGGRRRRRRRRREEGGGGOOUUNNKKK.....",
    "......KKKNUUUOGGOOEERRRRRRREEOOGOOUUNNKKK......",
    ".......KKKNUUUOOOOOEEERRREEEOOOOOUUNNKKK.......",
    "........KKKNNNOOOOOEEEEREEEEOOOOONNNKKK........",
    ".........KKKNNNOOOOEEEEEEEEEOOOONNNKKK.........",
    "..........KKKNNNOOOOEEEEEEEOOOONNNKKK..........",
    "...........KKKNNNOOOEEEEEEEOOONNNKKK...........",
    "............KKKVVHHHMMMMMMMHHHVVKKK............",
    ".............KKKVVMMMMMMMMMMMVVKKK.............",
    "..............KKVHOOOOOOOOOOOHVKK..............",
    "..............KKKHHHHHHHHHHHHHKKK..............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKK................"
  ] };

  const flame = { x: 34, y: 48, rows: [
    "..R..",
    ".RT..",
    ".RGTR",
    ".TYGR",
    "RTWYT",
    "RTYTR"
  ] };

  const basket = { x: 27, y: 52, rows: [
    ".KKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKK",
    "KKGYYYYYYGGGGGGGGKK",
    "KKGGGGGGGGGGGGGGGKK",
    "KKHHHHHHHHHHHHHHHKK",
    "KKHJJJTTTJJJOOOHHKK",
    "KKKJJJTTTJJJOOOHHKK",
    ".KKOOOJJJOOOJJJHKKK",
    ".KKOOOJJJOOOJJJHKK.",
    ".KKHHJJJJJJJJHHHKK.",
    ".KKKHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 8) % 48;
    const phase = t * Math.PI / 24;
    const y = Math.round(3 * Math.cos(phase));
    const drift = Math.round(Math.sin(phase));
    paint(rigging, drift, y);
    paint(envelope, drift, y);
    paint(basket, drift, y);
    if (t >= 2 && t <= 19) {
      const height = [2,3,4,5,6,5,4,5,6,5,6,5,4,5,4,3,2,1][t - 2];
      for (let j = 0; j < height; j++) {
        const row = flame.rows[Math.floor(j * flame.rows.length / height)];
        const flicker = j < 2 ? Math.round(Math.sin(t * 1.5)) : 0;
        for (let i = 0; i < row.length; i++) {
          dot(flame.x + i + drift + flicker, flame.y + j + y + 5 - height, row[i]);
        }
      }
    }
    return canvas;
  };
})();
return balloon_16bit;
},
function(){
const campfire_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffacb", R: "#fc3b1e", M: "#a91e23",
    G: "#ffbd1f", Y: "#ffec67", O: "#cd5b20", H: "#622d29",
    J: "#983d21", T: "#ffac52", F: "#ff7e14"
  };

  const rearLog = { x: 8, y: 38, rows: [
    "........................................KKKKKKK.......",
    ".....................................KKKKKKKKKKKKKK...",
    "..................................KKKKKKKHOOOHKKKKKK..",
    "...............................KKKKKKKHOOOOOOOOOHHKK..",
    "............................KKKKKKKHOOOOOOOOOOOJJJKKK.",
    ".........................KKKKKKKOOOOOOOOOOOOOOJJJJHKK.",
    ".....................KKKKKKKKOOOOOOOOOOOOOOOJJJJJJHKKK",
    "..................KKKKKKKKOOOOOOOOOOOOOOOJJJJJJJJJHHKK",
    "...............KKKKKKKHOOOOOOOOOOOOOOOJJJJJJHHJJJJHHKK",
    "............KKKKKKKHOOOOOOOOOOOOOOOJJJJJJHHHJJJJJJHHKK",
    "......KKKKKKKKKKHOOOOOOOOOOOOOOOJJJJJJHHHJJJJJJJJJHKKK",
    "....KKKKKKKKKOOOOOOOOOOOOOOOOJJJJJJJHHJJJJJJJJJJHHHKK.",
    "...KKKKHHHOOOOOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJHHHHHHKKK.",
    "..KKKHTYYYTHOOOOOOOOOOOOJJJHHHJJTTJJJJJJHHHHHHHHKKKK..",
    ".KKKHYYYYYYYHOOOOOOOOJJJHHHHHTTTJJJJJHHHHHHHHKKKKKK...",
    "KKKHYYYOOOYYYHOOOOJJJHHHHHTTTJJJJHHHHHHHHHKKKKKKK.....",
    "KKHTYYOTTTOYYTHJJJHHHHHTTTJJJJHHHHHHHHKKKKKKKK........",
    "KKHTYOTHHHTOYTHJHHHHHTTJJJHHHHHHHHHKKKKKKKK...........",
    "KKHTYOTHHHTOYTHJHHHJJJHHHHHHHHHHKKKKKKK...............",
    "KKHTYOTTTTTOYTHJJJJHHHHHHHHHHKKKKKKK..................",
    "KKHTYYOTTTOYYTHHHHHHHHHHHHKKKKKKK.....................",
    "KKKHTYYOOOYYTHHHHHHHHHHKKKKKKK........................",
    ".KKKHTTYYYTTHHHHHHHKKKKKKKK...........................",
    "..KKKHTTTTTHHHHHKKKKKKKK..............................",
    "...KKKKHHHKHHKKKKKKK..................................",
    "....KKKKKKKKKKKKK.....................................",
    "......KKKKKKKK........................................"
  ] };

  const frontLog = { x: 10, y: 38, rows: [
    ".......KKKKKKK........................................",
    "...KKKKKKKKKKKKKK.....................................",
    "..KKKKKKHOOOHKKKKKKK..................................",
    "..KKHHOOOOOOOOOHKKKKKKK...............................",
    ".KKKJJJOOOOOOOOOOOHKKKKKKK............................",
    ".KKHJJJJOOOOOOOOOOOOOOKKKKKKK.........................",
    "KKKHJJJJJJOOOOOOOOOOOOOOOKKKKKKKK.....................",
    "KKHHJJJJJJJJJOOOOOOOOOOOOOOOKKKKKKKK..................",
    "KKHHJJJJHHJJJJJJOOOOOOOOOOOOOOOHKKKKKKK...............",
    "KKKHJJJJJJHHHJJJJJJOOOOOOOOOOOOOOOHKKKKKKK............",
    ".KKHJJJJJJJJJHHHJJJJJJOOOOOOOOOOOOOOOHKKKKKKKKKK......",
    ".KKKHHJJJJJJJJJJHHJJJJJJJOOOOOOOOOOOOOOOOKKKKKKKKK....",
    "..KKHHHHHHJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOHHHKKKK...",
    "..KKKKHHHHHHHHJJJJJJTTJJJHHHJJOOOOOOOOOOOOHTYYYTHKKK..",
    "...KKKKKKHHHHHHHHJJJJJTTTHHHHHHJJOOOOOOOOHYYYYYYYHKKK.",
    ".....KKKKKKKHHHHHHHHHJJJJTTTHHHHHHJJOOOOHYYYOOOYYYHKKK",
    "........KKKKKKKKHHHHHHHHJJJJTTTHHHHHHJJHTYYOTTTOYYTHKK",
    "...........KKKKKKKKHHHHHHHHHJJJTTHHHHHHHTYOTHHHTOYTHKK",
    "...............KKKKKKKHHHHHHHHHHJJJJHHHHTYOTHHHTOYTHKK",
    "..................KKKKKKKHHHHHHHHHHJJJJHTYOTTTTTOYTHKK",
    ".....................KKKKKKKHHHHHHHHHHHHTYYOTTTOYYTHKK",
    "........................KKKKKKKHHHHHHHHHHTYYOOOYYTHKKK",
    "...........................KKKKKKKKHHHHHHHTTYYYTTHKKK.",
    "..............................KKKKKKKKHHHHHTTTTTHKKK..",
    "..................................KKKKKKKHHKHHHKKKK...",
    ".....................................KKKKKKKKKKKKK....",
    "........................................KKKKKKKK......"
  ] };

  const blaze = { x: 13, y: 8, rows: [
    ".................KKKKK........................",
    "................KKKKKKK.......................",
    "................KKMMMKKKK.....................",
    "................KKMMMMKKKK....................",
    "................KKKMRMMMKKK...................",
    ".................KKMRRMMMKKK..................",
    "................KKKMRRRMMMKKK.................",
    "................KKMRRFRRRMMKKK................",
    "...............KKKMRRFFRRRMMKK................",
    "...............KKMMRRFFFRRRMKKK...............",
    "..............KKKMRRRFFFRRRRMKKK..............",
    ".............KKKMRRRRFFFFRRRMMKK..............",
    "............KKKMRRRRFFFFFFRRRMKKK...KKK.......",
    "............KKMRRRRFFFFFFFRRRMMKK..KKKKK......",
    "...........KKKRRRRRFFFFFFFRRRRMKK..KKMKKK.....",
    "....KKK...KKKRRRRRFFFGFFFFFRRRMKKKKKKMMKK.....",
    "...KKKKK.KKKMRRRRFFFGGGFFFFRRRMMKKKKMMMKKK....",
    "...KKMKK.KKMMRRRFFFFGGGFFFFRRRMMKKKKMRMMKK....",
    "..KKKMKKKKKMRRRRFFFGGGGGFFFRRRMMKKKMRRRMKKK...",
    "..KKMMMKKKKMRRRFFFFGGGGGFFRRRMMMKKKRRRRRMKK...",
    "..KKMRMKKKKMRRFFFFGGGGGGFFRRRMMMKKRRRRRRMKKK..",
    ".KKKMRRMKKMRRRFFFGGGGGGGFFRRRMMMMMRRRRFRRMKK..",
    ".KKMMRRRMMMRRRFFFGGGGGGFFRRRRMMMMRRRRFFRRMKKK.",
    "KKKMRRRRMMRRRRFYYGGGGGGFFRRRRRMMRRRRFFFRRMMKK.",
    "KKMMRRRRRMRRRFFYYGGGGGGFFFRRRRMRRRRRFFFRRMMKK.",
    "KKMMRRRRRRRRRFFYYGGGYGGGFFRRRRRRRRRFFFFFRMMKK.",
    "KKMMRRRRRRRRRFFYYGGGYYGGGGFRRRRGGGFFFGFFRRMKKK",
    "KKMRRRRRRRRRRFFFFGGGYYYGGGGFRRFGGGFFGGFFRRMMKK",
    "KKMRRRRRRRRRFFFFFGGGYYYYGGGGFFFGGGFFGGFFRRMMKK",
    "KKMRRFRRRRRFFFFFFGGGYYYYGGGGFFFFFFFGGFFFRRMMKK",
    "KKMRRRFRRRRFFFFFGGGGYYYYYGGGGFFFFFGGGFFFRRMMKK",
    "KKMMRRFFGGFFFFFGGGGGYYYYYYGGGFFFGGGGGFFRRRMMKK",
    "KKKMRRRFGGGGFFGGGGGGYYWYYYYGGGGGGGGGGFFRRMMKKK",
    ".KKMRRRFFGGGGGGGGGGYYYWWYYYGGGGGYGGGFFFRRMMKK.",
    ".KKKMRRRFGGGGGGGGGYYYYWWYYYYGGGYYGGGFFRRRMMKK.",
    "..KKMRRRFFGGGYYYYYYYYYWWWYYYGYYYGGGGFFRRMMKKK.",
    "..KKKMRRRFGGGGYYYYYYYYWWWWYYYYYYGGGFFRRRMKKK..",
    "...KKMMMRRFGGGGYYYYYYWWWWWYYYYYGGGFFFRRMMKK...",
    "...KKKMMMRRRFGGYYYYWWWWWWWWYYYYGGFFRRMMMKKK...",
    "....KKKMMMMRRFFGYYWWWWWWWWYYYYGFFRRRMMMKKK....",
    ".....KKKMMMMRRRFGYYWWWWWWWYYGGFRRRMMMKKKK.....",
    "......KKKKMMMMRRRRGYWWWWWYYGGRRRMMMKKKKK......",
    ".......KKKKMMMMMMRRRGGGYYRRRRMMMMKKKKK........",
    ".........KKKKMMMMMMMMRRMMMMMMMKKKKKK..........",
    "..........KKKKKKMMMMMMMMMMMKKKKKKK............",
    "............KKKKKKKKMMMKKKKKKKK...............",
    "...............KKKKKKKKKKKKK..................",
    "...................KKKKK......................"
  ] };

  const ember = { x: 7, y: 6, rows: [
    "..K..",
    ".KOK.",
    "KOGOK",
    ".KRK.",
    "..K.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(rearLog);
    paint(frontLog);
    for (const [x, start] of [[1, 6], [51, 2], [9, 14]]) {
      const t = (frame + start) % 24;
      if (t >= 13) continue;
      const y = (x === 9 ? 10 : 22) - Math.round(t * (x === 9 ? 0.8 : 1.7));
      const drift = Math.round(Math.sin(t / 2));
      if (t < 10) paint(ember, x + drift, y);
      else {
        dot(ember.x + x + drift + 2, ember.y + y + 2, "R");
        dot(ember.x + x + drift + 2, ember.y + y + 1, "O");
      }
    }
    const angle = (frame % 24) * Math.PI / 12;
    const height = blaze.rows.length - 4 + Math.round(1.5 * Math.sin(angle * 3));
    for (let j = 0; j < height; j++) {
      const row = blaze.rows[Math.floor((j + 0.5) * blaze.rows.length / height)];
      const flex = 1 - j / height;
      const bend = Math.round(3 * flex * Math.sin(angle * 2 - 3 * flex));
      for (let i = 0; i < row.length; i++) {
        const x = i + bend;
        const offset = x < 13 ? Math.round(Math.sin(angle * 3)) : x > 33 ? Math.round(Math.cos(angle * 3)) : 0;
        dot(blaze.x + x, blaze.y + blaze.rows.length - height + j + offset - 4, row[i]);
      }
    }
    return canvas;
  };
})();
return campfire_16bit;
},
function(){
const calendar_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#5a536f", S: "#9093ac", A: "#adb9d3",
    C: "#dee6f8", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#fb8885", I: "#edf2ff", U: "#78a8e7",
    T: "#aedaff", L: "#ffb2a5"
  };

  const back = { x: 7, y: 12, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK......",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.....",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBBBBBKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBBKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSBBKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSBKKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSBBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSBBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSBBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSBKK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSBKKK..",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSBBKK..",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSBBKK..",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSBBKK..",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBKK..",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBKK..",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSBKKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSBBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSSBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSSSBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSSSBKK",
    "KKBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBKK",
    "KKBBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSSSSBBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK",
    "KKKBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBBKK.",
    ".KKKSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const page = { x: 8, y: 21, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKK",
    "KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWCCSKK",
    "KKCWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWAAAAAWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWAAAAAWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWPPPRRWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWPPPRRWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWRRRRRWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWRRRRRWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWEEEEEWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWLLLLLWWCCCCCWWCCCCCWWCCCCCWWTTTTTWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWAAAAAWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWPPPPPWWAAAAAWWAAAAAWWAAAAAWWUUUUUWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK",
    "KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKK",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "...KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK..."
  ] };

  const header = { x: 7, y: 13, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKKK..",
    ".KKKRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREEKKK.",
    "KKKRRWWWWWWPPPPPPPPPLLLLLLLLPPPPPPPPPPPPPPRREEKKK",
    "KKRRRWWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const rings = { x: 16, y: 9, rows: [
    "...KKKKK...............KKKKK...",
    "..KKKKKKK.............KKKKKKK..",
    ".KKAWWWBKK...........KKAWWWBKK.",
    ".KKCCWWBKK...........KKCCWWBKK.",
    ".KKCCWWBKK...........KKCCWWBKK.",
    ".KKCCAABKK...........KKCCAABKK.",
    ".KKCCAABKK...........KKCCAABKK.",
    ".KKCCAABKK...........KKCCAABKK.",
    ".KKAAAABKK...........KKAAAABKK.",
    ".KKSSSSSKK...........KKSSSSSKK.",
    "KMKSSSSSKMK.........KMKSSSSSKMK",
    "KMKBBBBBKMK.........KMKBBBBBKMK",
    "KMMKKKKKMMK.........KMMKKKKKMMK",
    ".KKMMMMMKK...........KKMMMMMKK.",
    "...KKKKK...............KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const curl = [0,1,2,4,7,10,12,13,13,12,10,7,4,2,1][t] || 0;
    paint(back);
    const right = page.x + page.rows[0].length - 1;
    const bottom = page.y + page.rows.length - 1;
    page.rows.forEach((row, j) => {
      const y = page.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = page.x + i;
        const dx = right - x, dy = bottom - y;
        if (dx + dy < curl) continue;
        let color = row[i];
        if (curl && dx <= curl && dy <= curl) {
          if (dx + dy <= curl + 1) color = "K";
          else if (dx === curl || dy === curl) color = "B";
          else color = dy > curl - 4 ? "W" : "A";
        }
        dot(x, y, color);
      }
    });
    paint(header);
    paint(rings);
    return canvas;
  };
})();
return calendar_16bit;
},
function(){
const pin_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#bcf3ff", W: "#fffefd", R: "#ff3e4c",
    E: "#ce1839", M: "#951637", P: "#ff8c88", N: "#3078b6",
    U: "#6ecbff"
  };

  const marker = { x: 15, y: 9, rows: [
    "...............KKKKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKK............",
    "..........KKKKKKRRRRRREEEKKKKKK..........",
    "........KKKKKRRRPPPPPPPPPPEEKKKKK........",
    ".......KKKKRRRPPPPPPPPPPPPPPEEKKKK.......",
    "......KKKRRRPPPPPPPPPPPPPPPPPPEEKKK......",
    ".....KKKRRRPPPPPPPPRRRRRRRRRRREEEKKK.....",
    "....KKKRRPPPWWWWWRRRRRRRRRRRRRREEEKKK....",
    "...KKKRRPPPWWWWWWRMMMMMRRRRRRRPPPEEKKK...",
    "..KKKRRPPPWWWWWMMMMMMMMMMMRRRRPPPEEEKKK..",
    "..KKRRRPPWWWWWMMKKKKKKKKKMMRRRRRRREEEKK..",
    ".KKKRRPPWWWWWMMKK.......KKMMRRRRRREEEKKK.",
    ".KKRRRPWWWWWMMKK.........KKMMRRRRRREEEKK.",
    "KKKRRPPWWWWMKK.............KKMRRRRREEEKKK",
    "KKRRRPPWWWRKK...............KKRRRRRREEEKK",
    "KKRRRRRRRRRKK...............KKRRRRRREMMKK",
    "KKEERWWWRRKK.................KKRRRRREMMKK",
    "KKEERWWWRRKK.................KKRRRRREMMKK",
    "KKEERWWWRRKK.................KKRRRRREMMKK",
    "KKEERWWWRRKK.................KKRRRRREMMKK",
    "KKEERRRRRRKK.................KKRRRRREMMKK",
    "KKEERRRRRRKK.................KKRRRRREMMKK",
    "KKEERRRRRRKK.................KKRRRRREMMKK",
    "KKKEERRRRRPKK...............KKPRRRREMMKKK",
    ".KKEERRRRRRKK...............KKRRREEEMMKK.",
    ".KKKEERRRRRPKK.............KKPREEEEMMKKK.",
    "..KKEERRRRRRPPKK.........KKPPEEEEEEMMKK..",
    "..KKKEERRRRRRPPKK.......KKPPEEEEEEMMKKK..",
    "...KKKEERRRRRRPPKKKKKKKKKPPEEEEEEMMKKK...",
    "....KKEERRRRRRRPPPPPPPPPPPEEEEEEEMMKK....",
    "....KKKEERRRRRRRRPPPPPPPEEEEEEEEMMKKK....",
    ".....KKKEERRRRRRRRREEEEEEEEEEEEMMKKK.....",
    "......KKKEERRRRRREEEEEEEEEEEEEMMKKK......",
    ".......KKKEERRREEEEEEEEEEEEEEMMKKK.......",
    "........KKEEREEEEEEEEEEEEEEEEMMKK........",
    "........KKKEEEEEEEEEEEEEEEEEMMKKK........",
    ".........KKKEEEEEEEEEEEEEEEMMKKK.........",
    "..........KKKEEEEEEEEEEEMMMMKKK..........",
    "...........KKKEEEEEEEMMMMMMKKK...........",
    "............KKKEEEMMMMMMMMKKK............",
    ".............KKKEEMMMMMMMKKK.............",
    "..............KKKEEMMMMMKKK..............",
    "...............KKKEEMMMKKK...............",
    "................KKKEMMKKK................",
    ".................KKKMKKK.................",
    "..................KKKKK..................",
    "...................KKK..................."
  ] };

  const ripple = { x: 18, y: 53, rows: [
    "...........UUUUUUUUUUUUU...........",
    "......UUCCCCCCCCCCCCCCCCCCCUU......",
    "...UUCCCCCCCCCCCCCCCCCCCCCCCCCUU...",
    ".UUCWWWW...................CCCCCUU.",
    "UUCCC.........................CCCUU",
    "UUC.............................CUU",
    "UUCCC.........................CCCUU",
    ".NNCUUU.....................UUUCNN.",
    "...NNCCCCUUUUUUUUUUUUUUUWWWWCCNN...",
    "......NNNNNUUUUUUUUUUUUUNNNNN......",
    "...........NNNNNNNNNNNNN..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const lift = [0,0,-1,0,1,2,3,3,3,2,0,-1,0,1,0][t] || 0;
    const wave = (t + 22) % 32;
    const spread = [0,2,4,6,8,10,12,12,12,10,8,6,4,2][wave] || 0;
    const width = ripple.rows[0].length + spread;
    ripple.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        let color = row[Math.floor((i + 0.5) * row.length / width)];
        if (wave > 6 && wave < 11 && color === "N") color = "U";
        dot(ripple.x - spread / 2 + i, ripple.y + j, color);
      }
    });
    paint(marker, 0, -lift);
    return canvas;
  };
})();
return pin_16bit;
}
]);
