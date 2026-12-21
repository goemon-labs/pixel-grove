window.pixelBatch("1121-16bit",[
function(){
const shrimp_16bit = (() => {
  // エビ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192a", W: "#fffefd", M: "#9f2231", E: "#c82b2f",
    R: "#f75134", P: "#ff916b", H: "#863537", J: "#aa5128",
    T: "#ffa052", I: "#ffce90"
  };

  const feet = { x: 23, y: 22, rows: [
    "..............HH.....",
    "..............HHH....",
    ".....HH...HH...TH....",
    "HH...TH...HH...HTH...",
    "THH..THH..HTH...TH...",
    ".TH...TH...TH...HTH..",
    ".THH..THH..HTH...TH..",
    "..TH...TH...TH...HTH.",
    "..HTH..TH...THH...TH.",
    "...TH..HTH...TH...HTH",
    "...HTH..TH...TH....HH",
    "...HHH.HHH..HHH...HHH",
    "...HH..HH...HH....HH.",
    "..HHH.HHH...HH....HH.",
    ".HHH..HH....HH...HHH.",
    ".HH..HHH...HHH...HH..",
    ".....HH....HH....HH..",
    "...........HH........"
  ] };

  const tail = { x: 1, y: 20, rows: [
    "........KKK..................",
    "......KKKKKKK................",
    "....KKKKKEKKKKK..............",
    "...KKKKEEEEEKKKKK............",
    "..KKKEEEERREEEKKKK...........",
    "..KKEEERRRRRRREEKKK..........",
    "..KKERRRRRRRRRRREKK..........",
    ".KKKERRRRRRRRRREKKK..........",
    ".KKEERRRRRRRRRREKK...........",
    ".KKEPIIIIIPRRREKKK...........",
    ".KKEPPIIIIIIREEKK............",
    "KKKPPPPPPIIIIPKKK............",
    "KKEPPPPPPPPPPPPKK............",
    "KKEERRRRRPPPPPKKK............",
    "KKEERRRRRRRPPKKK.............",
    "KKKERRRRRRRRRKKKKKKK.........",
    ".KKEERRRRRRRRKKKKKKKKK.......",
    ".KKKERRRRRRRREEEEEEKKKKK.....",
    "..KKEERRRRRREEEERREEEKKKKK...",
    "..KKKEERRRREEEERRRRRRREKKKK..",
    "...KKEERRREEERRRRPPPPPRREKK..",
    "...KKKEEREEERPPPPPPPPPREKKK..",
    "....KKKEEEEEEPPPPPRRREEKKK...",
    ".....KKKEEEEERRRRRREEKKKKK...",
    "......KKEEEEEERPPPRREKKKKKKK.",
    "......KKKEKEEERPPPPPPREEEKKKK",
    ".......KKKKKEEERRPPPPRRREEEKK",
    "........KKKKKEEEERRRRREEEEKKK",
    "...........KKKEEEEEEEEEEKKKK.",
    "............KKKKKEEEEEKKKKK..",
    ".............KKKKKKKKKKKK....",
    "................KKKKKKK......"
  ] };

  const abdomen = { x: 1, y: 6, rows: [
    ".........................KKKKK..........................",
    ".................KKKKKKKKKKKKKKKKK......................",
    "..............KKKKKKKKKKKKMMMKKKKKKKKK........KKKKKKKKK.",
    ".............KKKKKMMMMMMMMEEEMMMMKKKKKKKKKKKKKKKKKKKKKKK",
    "...........KKKKMMRMMMMMEEEEERPPPEMMMMKKKKKKKKKKMMEEEEMKK",
    "..........KKKKRRMMMMEEEERPPPPPPPPPPEEMMMMMMEEEEEEEEEMKKK",
    ".........KKKMPPPPMEEERRPPWWWWWWPPPPPPEEEEEEERRRRREMMKKK.",
    "......KKKKKMPPPPPMMEEERPPWWWWWWPPPPPIIIRRRRRRRRREMKKKK..",
    ".....KKKKKEPPPPIIPMEEERRPPPPPPPPPPIIKKKKIRRRRREMMKKKK...",
    "....KKKEERPPPPIIIPPMEEERPPPPPPRRRIIKKKWWKIRRREMMKKK.....",
    "...KKKRRRRPPIIIIPPPMMEERRPPPPPPRRIIKKKWWKIREMMKKKK......",
    "..KKKRRRRMPIIIIIPPPPMEEERPRPPPPRIIIKKKKKKIIEMMKKK.......",
    ".KKKRRRRRRRIIIIIPPPPPMEERRPPPPPPIIIKKKKKKIIEMMKKK.......",
    ".KKMRRRRRRRIIIIPPPPPPMEERPPPPPPRIIIKKKKKKIIREMMKK.......",
    ".KKMRRRRRRIIIIIPPPPPPPMERRPPPPPRRIIKJJJJKIRREMMKK.......",
    "KKKRRRRRPMIIIIIRPPPPPRMERRRPPPRRRIIIKKKKIIRREMMKKK......",
    "KKMRRRRPPPIIIRRRRRRRRRMEERRRPRRRRRIIIIIIIIREEEMKKKKK....",
    "KKMRRPPPPPRRRRRRRRRRRREEERRRRRRRRRIIIIIIIIIIEEEMMKKKK...",
    "KKMMPPPPPPPRRRRRRRRRRMEEERRRIIIIIIIIIIIIIHHIIIEEMMMKK...",
    "KKKMRRRRRRRMRRRRRRRRRMEIIIIIIIIIIIIIIIIHHIIIEEMMMKKKK...",
    ".KKMRRRRRRRRMRRRRRRRRMMEEIIIIIIIIIIIIIIIIIEEMMMKKKKK....",
    ".KKMMRRRRRRRRRRRRRRRRRMMEEEEEIIIIIIIIIIEEMMMKKKKKK......",
    ".KKKMMRRRRRRRRRMMRRRRRMMMEEEEEEEEEEEEEEMMMKKKKKK........",
    "..KKKMMEERRREEEEMMMMMMMKKMMMMMMMMMMMMMMMMKKKK...........",
    "...KKKKMMMEEEMMMKKKKKKKKKKMMMMMMMMMMMMMKKKK.............",
    "....KKKKKMMMMMKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "......KKKKKKKKKKK........KKKKKKKKKKKKKKK................",
    "........KKKKKKK........................................."
  ] };

  const feelers = { x: 11, y: -2, rows: [
    "....................TTTTTH...................",
    "...............TTTTTHHHHHTTTTH...............",
    "..........TTTTTHHHHHH....HHHHTTTTH...........",
    ".......TTTHHHHHH.............HHHHTTTH.HH.....",
    ".....HHHHHH......................HHHH.HTH....",
    "...HHHHH...........................HHH.HTHH..",
    ".HHHHH..............................HH..HTTH.",
    "HHHH................................HH....HTH",
    "HH..................................HHH....TH",
    ".....................................HT....TH",
    "....................................HTH....TH",
    "....................................HT.....HH",
    "...................................HTH....HHH",
    "...................................TH...HHHH.",
    "..................................THH..HHHH..",
    ".................................HTH..HHH....",
    ".................................TH.HHHH.....",
    "................................HHHHHHH......",
    "................................HHHHH........",
    "..................................HH........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 10, 1, 1);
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
    const t = frame % 42;
    const curl = pulse(t, 6, 16, 17, 30);
    bend(tail, (j, row) => (row - 25) * .26 * curl, -Math.round(curl * 2));
    paint(feet);
    paint(abdomen);
    bend(feelers, (j, row) => (14 - row) * .135 * Math.sin(t * Math.PI / 21));
    return canvas;
  };
})();
return shrimp_16bit;
},
function(){
const starfish_16bit = (() => {
  // ヒトデ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#381d2d", E: "#de3820", R: "#ff6724", H: "#99222a",
    T: "#ffa136", Y: "#ffef95", I: "#ffdc73", F: "#fff9dd"
  };

  const star = { x: -2, y: -2, rows: [
    "............................KKK...........................",
    "..........................KKKKKKK.........................",
    ".........................KKKKHKKKK........................",
    "........................KKKHHRHHKK........................",
    "........................KKHERTIEKKK.......................",
    "........................KKERIIIRHKK.......................",
    ".......................KKKERIIIREKKK......................",
    ".......................KKHERIITTEHKK......................",
    ".......................KKHEIIIITRHKK......................",
    ".......................KKERIIIITRHKKK.....................",
    "......................KKKERIIITRREHKK.....................",
    "......................KKHERIITTRREHKK.....................",
    "......................KKHERIITTRREHKK.....................",
    "......................KKHEIIYYTRREHKKK....................",
    ".....................KKKHEIIYYRRRRHHKK....................",
    ".....................KKHERITYYRRRREHKK....................",
    ".....................KKHERTTTTRRRREHKK....................",
    ".....KKKKKKKKK......KKKHERTTITRRRREHKKKK.....KKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKHHERTIIITRRRRHHKKKKKKKKKKKKKKKKKK...",
    ".KKKKKHHHHHHHKKKKKKKKHEERTIIIIIRRRRREHHKKKKKKKHHHHHHKKKKK.",
    "KKKKHEEEEEEEHHHHHHHHEEEEETTIIITRRRRREEEHHHHHHHEEERRREHKKKK",
    "KKHHEEEETTTTTTTRREEEEEREETTTITTRRRRRRRREEEEERRRRRTTTRRHHKK",
    "KKHHRRIIIIIIIIITTTTTTTTTTTTTTTTTRRERRRRRRRRRRTTTTYYRRRRHKK",
    "KKHEERIIIIIIIIITTTTITTTTTTTTTTTTTTERRIRRTTTIIITTTTRRRREHKK",
    "KKHHERRRRRRTTYYTTTIIITTTTTTTTTTTTTTTIIITTTTIIITTRRRREEHHKK",
    "KKKHHERRRRRRTYYTTIIIIITTTTTIIITTTTTIIIIITTTTTTRRRRREEHHKKK",
    ".KKKHHEERRRRRRTTTTIIITTTTTFFFIITTTTTIIITTTTRRRRRRREHHHKKK.",
    "..KKKHHEEERRRRRRRTTITTTTTIFFFIIITTTTTITRRRRRRRRREEHHHKKK..",
    "...KKKHHHEEERRRRREERRTTTTIIIIIIITTTTTTRRRRRRRREEEHHKKKK...",
    "....KKKHHHHEEERRREERRTTTTIIIIIIITTTTTEERRRRREEEHHHKKKK....",
    ".....KKKKHHHEEEERRRRRETTTTIIIIITTTTETEERREEEEHHHHKKK......",
    "......KKKKKHHHEEEERRRRTTTTTIIITTTTTTRRRREEEHHHHKKKK.......",
    "........KKKKKHHHEERRRRETTTTTTTTTTTETRRREEHHHHKKKKK........",
    "..........KKKKKHHEERRRIETTTTTTTTTTIRRRREHHHKKKKK..........",
    "............KKKKHEERRIIIETTTTTTTEIIIRREEHHKKKK............",
    "..............KKHHERIIIIITTTEEEEIIIIIRREHHKK..............",
    "..............KKHHRRRIIITTTEEETTTIIITRREHHKK..............",
    ".............KKKHERRRTITTTTTTRRRTTITTRRRHHKKK.............",
    ".............KKHHERRRTTTTTRRRRRRRTTTTTRREHHKK.............",
    "............KKKHERRRTTTTTRRRRRRRRRRTTTRRRHHKKK............",
    "............KKHHERYYTTTRREEEEERRRRRRTYYRREHHKK............",
    "...........KKKHERRYYTTRREEEEEEEERRRRRYYRRRHHKKK...........",
    "...........KKHHERRRTTRREEEEEHHEEEERRRRRTRREHHKK...........",
    "..........KKKHERRRTRRREEEHHHHHHEEEEERRRRRREEHKKK..........",
    "..........KKHHERRRRRREEHHHHKKKHHHEEEERRRRRREHHKK..........",
    "..........KKHERIIRRREEHHHKKKKKKKHHEEEEERRIIEEHKKK.........",
    "..........KKHERIIRREEHHHKKKK.KKKKHHEEEEERIIEEHHKK.........",
    ".........KKKHRRRREEEHHHKKK.....KKKHHEEEEERRREEHKK.........",
    ".........KKHERREEEEHHHKKK.......KKKKHHEEEEEREEHKK.........",
    ".........KKHEEEEEEHHKKKK.........KKKKHHEEEEEEEHKK.........",
    ".........KKHEEEEEHHKKKK............KKKHHEEEEEEHKK.........",
    ".........KKKHHHHHHKKK...............KKKKHHEEHHHKK.........",
    "..........KKKHHHKKKK.................KKKKKHHHKKKK.........",
    "...........KKKKKKKK....................KKKKKKKKK..........",
    "............KKKKK........................KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const flex = [0, 1, 2, 3, 4].map(i => pulse((t + 60 - i * 12) % 60, 0, 7, 9, 19));
    star.rows.forEach((row, j) => {
      const y = star.y + j;
      const dx = Math.round(flex[0] * Math.max(0, 15 - y) * .22);
      for (let i = 0; i < row.length; i++) {
        const x = star.x + i;
        const sway = flex[x > 26 ? 1 : 4] * Math.max(0, Math.abs(x - 26) - 15) * .25;
        const curl = flex[x > 26 ? 2 : 3] * Math.max(0, y - 36) * .23;
        const shift = x > 26 ? -Math.round(curl) : Math.round(curl);
        dot(x + dx + shift, y - Math.round(sway), row[i]);
      }
    });
    return canvas;
  };
})();
return starfish_16bit;
},
function(){
const rhinobeetle_16bit = (() => {
  // カブトムシ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c101f", D: "#382030", B: "#684552", W: "#fffefd",
    H: "#632e2b", J: "#a75030", O: "#c66a37", T: "#ffac60",
    I: "#ffe4ad"
  };

  const rearLegs = { x: 0, y: 4, rows: [
    "..........K............................................",
    ".........KDKK..........................................",
    ".........KDDDK.........................................",
    ".........KDDDK.........................................",
    ".........KDDDK.........................................",
    "........KDDDDK.........................................",
    "........KDDDDK.........................................",
    "........KDDBDKK........................................",
    "........KDDDBDDKK......................................",
    ".........KDDDBDDDKK....................................",
    ".........KDDDDBDDDDKK..................................",
    "..........KDDDDBDDDDDKK................................",
    "...........KDDDDDDDDDDDK...............................",
    "............KDDDDDDDDDDDKK.............................",
    "............KDDDDDDDDDDDDDK............................",
    ".............KDDDDDDDDDDDDDK...........................",
    "..............KDDDDDDDDDDDDDK..........................",
    "...............KDDDDDDDDDDDDK..........................",
    "...............KDDDDDDDDDDDDK..........................",
    "................KDDDDDDDDDDDK..........................",
    ".................KDDDDDDDDDDDK.........................",
    ".................KDDDDDDDDDDDK.........................",
    "..................KDDDDDDDDDDK.........................",
    "...................KDDDDDDDDDK.........................",
    "...................KDDDDDDDDDK...KKKKK.................",
    "......KKK...........KDDDDDDDK...KDDDDDKKKKK............",
    "..KKKKDDDK.........KKDDDDDKK....KDDDDDDDDDDK...........",
    ".KDDDDDDDDK.......KDKKDDKK......KDDDDDDDDDDDK........K.",
    ".KDDDDDDDDDK.....KDDDKKK.........KDDDDDDDDDDDK.....KKDK",
    "KDDDDDDDDDDDK...KDDDDK...........KDDDDDDDDDDDDK..KKDDDK",
    "KDDDDDDDDDDDK..KDDDDDDK..........KDDDDDDDDDDDDDKKDDDDDK",
    ".KKKKKKDDDDDDKKDDDDDDDK..........KDDDDKKKKDDDDDDDDBBDK.",
    ".......KKKKDDDDDDDDDDDDK..........KKKK....KDDDDBBBDDDK.",
    "...........KKDDDDDDDDDDK...................KKDDDDDDKK..",
    "...........KDDDDDDDDDDK......................KDDKKK....",
    "..........KDDDDDDDDDKK........................KK.......",
    ".........KDDDDDDDDDK...................................",
    ".........KDDDDDDDKK....................................",
    "........KDDDDDDKK......................................",
    ".........KKKKKK........................................"
  ] };

  const feet = { x: -1, y: 31, rows: [
    "...........KK..............",
    "..........KDDKKK...........",
    ".........KDDDDDDKK...KK....",
    "........KDDDDDDDDDK.KDDKK..",
    ".......KDDDDDDDDDK.KDDDDDK.",
    "......KDDDDDBBDDK..KDDDDDK.",
    ".....KDDDDBBBBDDK.KDDDDDK..",
    "....KDDDDBBBBDDK..KDDBBDK..",
    "....KDDDDBBDDDK..KDDDBBDK..",
    "....KDDDDDDDDK...KDDBBBK...",
    "....KDDDDDKKK....KDDBBDK...",
    "...KDDDDDK.......KDDBBK....",
    "...KDDDDDK.......KDDDDK....",
    "...KDDDDK........KDDDDDK...",
    "...KDDDDK.........KDDDDDK..",
    "..KDDDDK..........KDDDDDK..",
    "..KDDDDK...........KDDDDDK.",
    ".KDDDKK............KDDDDDDK",
    "KDDKK...............KDDDDDK",
    ".KK..................KDDDDK",
    "......................KKDDK",
    "........................KK."
  ] };

  const front = { x: 28, y: 32, rows: [
    ".KKKK...................",
    "KDDDDKKKK...............",
    "KDDDDDDDDK..............",
    ".KDDDDDDDDK.............",
    ".KDDDDDDDDDK............",
    ".KDDDDDBBDDDK...........",
    "..KDDDDBBBDDDK..........",
    "...KKDDDBBBBDDK.........",
    ".....KKDDBBBBDK.........",
    ".......KKDDBBDK.........",
    "........KDDDDDDK........",
    ".........KDDDDDK........",
    ".........KDDDDDK........",
    ".........KDDDDDDKK...KK.",
    "..........KDDDDDDDKKKDDK",
    "..........KDDDDDDDDDDDDK",
    "...........KKDDDDDDDDDK.",
    ".............KKDDDDDDDK.",
    "...............KKKKKKK.."
  ] };

  const elytra = { x: -1, y: 8, rows: [
    "..................................KKKKK.....",
    ".................................KKKKKKK....",
    "................................KKKDDDKK....",
    "....................KKKKKK......KKDDDDKK....",
    ".............KKKKKKKKKKKKKKKKKKKKKDDHDKK....",
    "..........KKKKKKKKKKKDDDDKKKKKKKKDDHDDKK....",
    ".......KKKKKKKDDDDDDDDDDDDKKDDDDDDHDDDKK....",
    "......KKKKKHHHHHHHHHDDDDDKDHHHHDDHDDDKKK....",
    "....KKKKHHHHHHHHHHHHHHHDDDHHHTTDDDDDDKKK....",
    "...KKKKHHJJJJJHHHOOOHHHDDHHHJTDDDDDDHDKKK...",
    "..KKKHHHJJJJHOOOTTTOOODDDHJJJJJDDDDDHHDKKK..",
    "..KKHHHJJJBOOTTTTTTOOKDDHJJJJHHHHDDJJHHKKKK.",
    ".KKKHHJJJHOOIIITTTHHKDDHHJJJHHHHHHHHHHHDKKK.",
    ".KKHHHJJHHOTIIITHHHDKDDHHJJHHHHHHHHHHHDDKKK.",
    ".KKHHHJHHOTTTTHHDDDDDDDHHJHHHHHHHHHHHHDDDKKK",
    "KKKHHHHHOTTOHHDDDDDKDDDDHHHHHHHHHHHHHDDDDKKK",
    "KKKHHHHHOOOHDDDDDDDKDDDDHHHHHHHHHHHHHDDDDKKK",
    "KKKHHHHOOHDDDDDJJJJKDDDDHHHHHHHHHHHHDDDDDKKK",
    "KKKHHHHHHDDDDHHJJJJKDDDDHHHHHHHHHHHHDDDDDKKK",
    "KKKHHHHHDDDHHHJJJJJKKDDDDDHHHHHHHHDDDDDDKKKK",
    "KKKDHHHHDDHHHJJJJJJHKDDDDDDDHHHDDDDDDDDDKKKK",
    "KKKKHHHDDHHJJJJJHHHHKKDDDDDDDDDDDDDDDDDKKKK.",
    "KKDKDHDDHHJJJHHHHHHHKKDDDDDDDDDDDDDDDDDKKKK.",
    "KKDDKDDHHJJHHHHHHHHHHKKDDDDDDDDDDDDDDDKKKKK.",
    "KKKDKDDDJHHHHHHHHHHHHHKKDDDDDDDDDDDDDKKKKK..",
    ".KKDDKKDDDDHHHHHHHHHDDDKKKDDDDDDDDDKKKKKK...",
    ".KKKDDKKKDDDDDDDDDDDDDDDKKKKDDDDDKKKKKKK....",
    "..KKDDDKKKKDDDDDDDDDDDDDKKKKKKKKKKKKKKK.....",
    "..KKKDDDDKKKKKDDDDDDDKKKKKKKKKKKKKKKKK......",
    "...KKDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...KKKKKDDDDDDDKKKKKDKKKKKKKKKKKKK..........",
    "....KKKKKKKKDDDDDKKKKKKKK...................",
    ".......KKKKKKKKKKKKKKK......................",
    "...........KKKKKKK.........................."
  ] };

  const horn = { x: 29, y: -2, rows: [
    "...........KKK...............",
    "..........KKKKKK.............",
    "..........KKDKKKKK...........",
    ".........KKKDDDKKKK...KKKKKK.",
    ".........KKDDHODDKKK.KKKKKKKK",
    ".........KKKDDHODDKKKKKDDDDKK",
    "..........KKKDDHOHDKKKDDDHDKK",
    "...........KKKDHOHHKKKDDJHKKK",
    "............KKKDHOHDKDDJHDKK.",
    ".............KKDDHHHKDJHHDKK.",
    ".............KKDDHHHDDJHDKKK.",
    ".............KKKDHHHHJHHDKK..",
    "..............KKDHHHJHHDKKK..",
    "..............KKDHHHHHDKKK...",
    ".............KKKDHJHHDKKK....",
    ".............KKDDTJHDKKK.....",
    ".............KKDDTJHDKK......",
    ".............KKDDTHHDKK......",
    "............KKKDDJHDDKK......",
    ".......KKKKKKKDDHJHDDKK......",
    ".....KKKKKKKKKDDHJHDKKK......",
    "....KKKKDDHHHKDDJHHDKK.......",
    "...KKKDDHHHHHDDHJHDDKK.......",
    "..KKKDDHHHHHHDDHHHDDKK.......",
    ".KKKDDHHHHHHDDHHHHDDKK.......",
    ".KKDDDHHHHHHDDHHDDDKKK.......",
    "KKKDDHHHHKKKDDDDDDDKKK.......",
    "KKDDDHHHKKWWKDDDDDDDKK.......",
    "KKDDDHHHKKWWKHDDDDDDKK.......",
    "KKDDDDHHKKKKKDDDDDDDKK.......",
    "KKKDDDHHKOOOKDDDDDDDKK.......",
    ".KKDDDDHHKKKHDDDDDDDKK.......",
    ".KKKDDDDHHHHHDDDDDDDKK.......",
    "..KKKDDDDDHHHDDDDDDKKK.......",
    "...KKKDDDDDDDDDKDKKKK........",
    "....KKKKDDDDDKKKKKKK.........",
    ".....KKKKKKKKKKKKK...........",
    ".......KKKKKKK..............."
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
    const t = frame % 54;
    const brace = pulse(t, 3, 10, 29, 40);
    const lift = pulse(t, 9, 22, 26, 39);
    paint(rearLegs);
    paint(feet);
    bend(front, (j, y) => brace * (y - 33) * .18);
    paint(elytra);
    bend(horn, (j, y) => (1 - lift) * Math.max(0, 25 - y) * .13, Math.round(2 - 4 * lift));
    return canvas;
  };
})();
return rhinobeetle_16bit;
},
function(){
const grasshopper_16bit = (() => {
  // バッタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    Y: "#fff176", I: "#ffdf9e", F: "#fff2ce", V: "#173e30",
    N: "#23733a", U: "#5eb531", L: "#acdf38"
  };

  const feelers = { x: 33, y: -2, rows: [
    ".N....................",
    "NNN.................N.",
    ".NDD...............NNN",
    "..DDD..............DND",
    "...DDD............DDD.",
    "....DD...........DDD..",
    "....DDD.........DDD...",
    ".....DDD.......DDD....",
    "......DD.......DD.....",
    "......DDD.....DDD.....",
    ".......DD.....DD......",
    ".......DD.....DD......",
    ".......DDD....DD......",
    "........DD...DDD......",
    "........DDD..DD.......",
    ".........DD..DD.......",
    ".........DD..DD.......",
    ".........DDDDDD.......",
    "..........DDDD........",
    "..........DDDD........"
  ] };

  const feet = { x: 5, y: 8, rows: [
    ".....K............................................",
    "....KVK...........................................",
    "...KVVVK..........................................",
    "...KVVVVKK........................................",
    "...KVVVVVVK.......................................",
    "...KVVVVVVVK......................................",
    "...KVVVVVVVVK.....................................",
    "...KVVVVVVVVK.....................................",
    "...KVVVVVVVVVK....................................",
    "...KVVVVVVVVVK....................................",
    "...KVVVKVVVVVVK...................................",
    "...KVVVKKVVVVVK...................................",
    "...KVVVKKVVVVVK...................................",
    "...KVVK..KVVVVVK...............KKKKK..............",
    "...KVVK..KVVVVVK..............KVVVVVKKKKK.........",
    "...KVK....KVVVVK.......K......KVVVVVVVVVVK........",
    "...KVK....KVVVVVK.....KNK.....KVVVVVVVVUVK........",
    "...KVK.....KVVVVK...KKNNNK.....KVVVVVVVUVVK.......",
    "..KVVK.....KVVVVVK.KNNNNNNK....KVVVVVVVVUVK.......",
    "..KVVKK.....KVVVVKKNNNNNNNK....KVVVVVVVVUVK.......",
    ".KVVVVVK....KVVKK..KNNNNNNUK...KVVVVKKVVVUVK......",
    ".KVVVVVK.....KK.....KKNNNNUNK...KKKK..KVVUVK......",
    ".KVVVVVK..............KKNUNNK.........KVVUVVK.....",
    "KVVVVVVK..............KNNUNK...........KVVUVK.....",
    "KVVVVVVKK.............KNUNNK...........KVVUVK.....",
    ".KVVVVVVVKK..........KNNUNK.............KVVUVK....",
    "..KVVVVVVVVK.........KNUNNK.............KVVUVVKKK.",
    "...KKVVVKKK.........KNNNNK...............KVVVVVVVK",
    ".....KKK.............KNNNNKK.............KVVVVVVK.",
    ".....................KNNNNNNKK............KKVVKK..",
    "......................KNNNNNNNK.............KK....",
    ".......................KKKKKKK...................."
  ] };

  const hopper = { x: -2, y: 4, rows: [
    ".......................................KKKKKKKK..........",
    "....................................KKKKKKKKKKKKKK.......",
    "..................................KKKKKKNUUUUUKKKKK......",
    ".................................KKKKNUUUUULLLLLUKKKK....",
    "...............................KKKKNNUUUULLLLLLLLLKKKK...",
    "..............................KKKKNUUUIIIILLFFFLLLLLKKK..",
    ".............................KKKVNUUUUIIIIFFFFFFFLLLLKKK.",
    "......................KKKKKKKKKVNNUUULLLLFFFKKKKKFLLLLKK.",
    "...................KKKKKKKKKKKVVNUUULLLLFFFKKKKWWKFLLLKK.",
    ".................KKKKKKNNNNNNKVNNUULLLLLFFFKKKKWWKFLLLKKK",
    "..............KKKKKKNNNUUUUUUVVNUULLLLLFFFFKKKKKKKFFLLLKK",
    "...........KKKKKKKNNUUUULLUUUVNNUULLLLLFFFFKKKKKKKFFLLLKK",
    "........KKKKKKKNNUUUULLLUUUUVVNNUULLLLLFFFFKKKKKKKFFLLLKK",
    "......KKKKKKNNNUUULLLUUUUUUVVVNNULLLLLLLFFFKKKKKKKFLLLUKK",
    "...KKKKKKNNNUULLLLUUUUUVVVVUVVNNULLLLLLLFFFKHHHHHKFLLYYKK",
    ".KKKKKKNNUULLLUUUUUVVVVUUUUUVVNNNULLLLLLLFFFKKKKKFYYYYYKK",
    "KKKKNNUUULLUUUUUVVVUUUUUUUUUVVVNNUUULULLLLFFFFFFFYYYYYYKK",
    "KKNNUUUUUUUUUUUUUUUUUUUUUUNNNVVNNNUUUUULLLLLFFFYYYYYYYKKK",
    "KKKVVVNNNNNNNNNNNNNNNNNNNNNNNVVVNNUUUUUUULLYYYYYYYNNNYKK.",
    ".KKKVVVUUUUUNNNNNNNNNNLLLLLLLLVVNNNUUUUUUUYYYYYNNNYYYYKK.",
    "..KKKVVVLLLLLLLLLLLLLNLLLLNLLLVVVNNNNUUUUUUYYYYYYYYYYKKK.",
    "...KKKVVVVLLLLLLLLLLLNLLLLNLLLLVVVNNNNUUUUUYYYYYYYYVKKK..",
    "....KKKVVVVVLLLLLLLLLNLLLLNLLLLUVVVNNNNNNUUUUUYYYNVKKK...",
    ".....KKKKVVVVVULLLLLNLLLLNLLLLUUUVVVVNNNNNNNNNNNVKKKK....",
    "......KKKKKVVVVVVVVVNUUUUNUUUVVVVVVVVVVVNNNNNVVVKKKK.....",
    "........KKKKKKKVVVVVVVVVVVVVVVKKKKKKKKKVVVVVKKKKKK.......",
    "..........KKKKKKKKKKVVVVVKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKKKKKKKK.......KKKKKKK............",
    "...................KKKKKKK..............................."
  ] };

  const fore = { x: 33, y: 23, rows: [
    "....K..........",
    "...KVKK........",
    "..KUUVVKK......",
    ".KVVUUUVVKK....",
    "KVVVVUUUUVVK...",
    ".KVVVUUUUVVK...",
    "..KKVVUUUVVK...",
    "....KKUUVVK....",
    "....KUUUVVK....",
    "....KUUUVVK....",
    "....KUUVVVK....",
    "...KVUUVVK.....",
    "...KVUVVVKK....",
    "..KVVUVVVVVKK..",
    "..KVVLLLVVVVVK.",
    "...KVVVVLLLVVVK",
    "...KVVVVVVVVVVK",
    "....KKKKKKKKKK."
  ] };

  const jumper = { x: 3, y: 5, rows: [
    "..........KKK...............",
    ".........KVVVKKK............",
    "........KVVUVVVVK...........",
    ".......KVVUUULVVVK..........",
    "......KVVUULYLLUVVK.........",
    "......KVUULLLYLLLVVK........",
    "......KVUUULLLYYLLVVK.......",
    ".....KVVUUVVVLLLYLLVVK......",
    ".....KVUUUKKKVLLLYLLVK......",
    ".....KVUUVK.KVVLLLLLVVK.....",
    ".....KVUUK...KVLLLLLLVVK....",
    "....KVVUUK...KVVLLLLLLVVK...",
    "....KVVUUK....KVVLLLLLLVVK..",
    "..K.KVVUUK....KVVVLLLLLVVVK.",
    ".KNKKVUUVK.....KVVULLLLLVVK.",
    "..KNKVUUVK.....KVVVLLLLUUVK.",
    "..KNVVUUK.......KVVULLLUUVK.",
    "...KNVUUK.......KVVVULUUUVVK",
    "...KVVUUK........KVVUUUUUVVK",
    ".K.KVUUVK........KVVVUUUUVVK",
    "KNKVVUUVK.........KVVVVVVVVK",
    ".KNVVUUK..........KVVVVVVVVK",
    ".KNVVUUK...........KKKKKKKK.",
    "..KNVUVK....................",
    "..KVUUVK....................",
    ".KVVUUVK....................",
    ".KVVUUVK....................",
    ".KVVUUK.....................",
    ".KVVUVK.....................",
    "KVVVUVKK....................",
    "KVVUUVVVKK..................",
    "KVVUUUUVVVKK................",
    "KVVUUUUUUVVVK...............",
    ".KVVVVVVVVVVK...............",
    ".KVVVVVVVVVVK...............",
    "..KKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const squat = pulse(t, 2, 6, 7, 10) + pulse(t, 21, 23, 24, 30);
    const hop = Math.max(0, 1 - ((t - 15) / 6.5) ** 2);
    const y = -Math.round(6 * hop);
    const top = y + Math.round(3 * squat);
    paint(feet, 0, y);
    bend(feelers, (j, row) => (row - 16) * .21 * hop, top);
    paint(hopper, 0, top);
    paint(fore, 0, y);
    stretch(jumper, 21, 38, 1 + hop * .14, 1 - .13 * squat, -Math.round(hop), y);
    return canvas;
  };
})();
return grasshopper_16bit;
},
function(){
const ladybug_plain_16bit = (() => {
  // テントウムシ　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211729", D: "#32263a", B: "#584863", S: "#978299",
    C: "#daeaff", W: "#fffefd", M: "#8c1736", E: "#c9112d",
    R: "#ff303c", P: "#ff8980"
  };

  const far = { x: 0, y: 28, rows: [
    ".........K...........................................",
    "........KDK..........................................",
    ".......KDDDK.............................KKK.........",
    ".....KKDDDDDK........K................KKKDDDK........",
    "....KDDDDDDDDK......KDKK.............KDDDDDDDK.......",
    "...KDDDDDDDDDDK.....KDDDK.............KDDDDDDK.......",
    "..KDDDDDDDDDDDDK...KDDDDDK.............KDDDDDDK......",
    ".KDDDDDDDDDDKKK....KDDDDDK..............KDDDDDKK.....",
    ".KDDDDDDKKKK......KDDDDDDK...............KDDDDDDKK...",
    ".KDDDDKK..........KDDDDDDK................KDDDDDDDKK.",
    "KDDDDK.............KDDDDDK.................KKDDDDDDDK",
    "KDDDDK.............KDDDDDK...................KKDDDDDK",
    "KDDDK...............KDDDDDK....................KKDDK.",
    ".KKK................KDDDDDK......................KK..",
    ".....................KDDDDDK.........................",
    "......................KKKKK.........................."
  ] };

  const legs = { x: 4, y: 32, rows: [
    "........KKK.....................KK........",
    ".......KDDDK........KK.........KDDKKK.....",
    "......KDDDDDK......KDDKKK......KDDDDDK....",
    ".....KDDDDDDK......KDDDDDK....KDDDDDDK....",
    "....KDDDSDDDDK....KDDDDDK.....KDDDDDDK....",
    "...KDDDSDDDDDK....KDSDDDK....KDDDDSDDK....",
    "..KDDSSDDDDKK....KDDSDDK......KDDDSDDK....",
    "..KDSDDDKKK......KDSDDDK.......KDDSDDK....",
    ".KDDDDDK........KDDDDDK........KDDSDDK....",
    ".KDDDDDK........KDDDDDDK........KDDDDKK...",
    ".KDDDDDK.........KDDDDDDK.......KDDDDDDKK.",
    ".KDDDDK..........KDDDDDDK.......KDDDDDDDDK",
    "KDDDDDK...........KDDDDDDK.......KKDDDDDDK",
    "KDDDDDK...........KDDDDDDDK........KKKDDK.",
    ".KKKKK.............KKDDDDDK...........KK..",
    ".....................KKDDK................",
    ".......................KK................."
  ] };

  const feelers = { x: 36, y: 1, rows: [
    ".....K................",
    "....KDK...............",
    "...KSSDK..............",
    "..KDSSDDK.............",
    "...KDDDK..............",
    "..KDDDK...............",
    "..KDDK................",
    ".KDDDK................",
    ".KDDK.................",
    "KDDDK.............K...",
    "KDDK.............KDK..",
    "KDDK............KSSDK.",
    "KDDDK..........KDSSDDK",
    ".KDDK.........KDDDDDK.",
    ".KDDK........KDDDDDK..",
    ".KDDK........KDDKKK...",
    ".KDDK.......KDDDK.....",
    ".KDDK.......KDDK......",
    ".KDDDK.....KDDDK......",
    "..KDDK.....KDDK.......",
    "..KDDK....KDDDK.......",
    "..KDDK....KDDK........",
    "...KK......KK........."
  ] };

  const beetle = { x: -1, y: 4, rows: [
    "...............KKKKKKKKKKKKK............................",
    "..............KKKKKKKKKKKKKKKK..........................",
    ".............KKKDDDMMEEEDDDKKKK.........................",
    "...........KKKKDDMEERRKKKREMDKKKK.......................",
    "..........KKKKERRRRPPKKKKKRDDEKKKKK.....................",
    ".........KKKERRRPPPPKKKKKKKRRREEKKKK....................",
    "........KKKEKKKPPPPDDKKKKKRRRRRREKKKK...................",
    ".......KKKEKKKWWWWWPPPKKKRRRRRRRKKKKKK..................",
    ".....KKKKRKKKWWWWWWWPPPPPRRRRRRKKKKKKKK.................",
    "....KKKKRPKKKWWWWWWWPPPPRRKKKRRRKKKMDKKK................",
    "...KKKKERPKKKKWWWWWPPPRRRKKKKKRRRKEEMDKKKKKKKKK.........",
    "..KKKKKKDDPWWKKKPPPPRRRRKKKKKKKRRRREEMDKKKKKKKKKKK......",
    "..KKKKKKKPWWWWKPPPRRRRRKKKKKKKKKRRREEMDKKBBBDDKKKKK.....",
    "..KKKKKKPPPWWPPPPRRRRRRKKKKKKKKKRRRRKWBBBBBBBBBDDKKK....",
    "...KKEKPPPPPPPPPRRRRRRRKKKKKKKKKRRKWWWBBBBBBBBBBDDKKK...",
    "..KKKRPPKKKPPPPRRRPPPRRRKKKKKKKRRWWWWWWBBBBBBBBBBDDKKK..",
    "..KKERRKKKKKPPRRRRPPPRRRRKKKKKRRKWWWWWWBBBBBBBBBBDDDKKK.",
    ".KKKRRKKKKKKKRRRRRPPPRRRRRKKKRRKKWWWWWBBBBKKKKKBBDDDDKK.",
    ".KKDRKKKKKKKKKRRRRRRRRRRRRRRRRKKKWWWWWBBBKKKKWWKDDDDDKK.",
    ".KKEEKKKKKKKKKRRRRRRKKKRRRRRRRKKKWWWWDBBBKKKKWWKDDDDDKKK",
    "KKKEEKKKKKKKKKRRRRRKKKKKRRRRRKKKKWWWDDDDDKKKKKKKDDDDDDKK",
    "KKDMEEKKKKKKKRRRRRKKKKKKKRRRRKKKKDDDDDDDDKKKKKKKDDDDDDKK",
    "KKDDMEEKKKKKRRRRRKKKKKKKKKRRRKKKKDDDDDDDDKKKKKKKDDDDDDKK",
    "KKKDMMEEKKKRRRRRRKKKKKKKKKRRRKKKKKDDDDDDDKKKKKKKDDDDDKKK",
    ".KKDDMMEEEEEEERRRKKKKKKKKKREEKKKKKDDDDCCCKBBBBBKDDDDDKKK",
    ".KKKDMMMMEEEEEEEEEKKKKKKKEEEEEKKKKDDCCCCCCKKKKKDDDDDDKKK",
    "..KKDDMMMMMEEEEEEEEKKKKKEEEEEEKKKKKCCCCCCCCCDDDDDSSDKKK.",
    "..KKKDDDMMMMMEEEEEEEKKKEEEEEEEEKKKKKCCCCCCCDDDDSSDDKKKK.",
    "...KKDDDDDMMMMMMMMMMMMMMMMMMMMMMKKKKKDCCCDDDDDDDDDKKKK..",
    "...KKKKDDDDDMMMMMMMMMMMMMMMMMMMMMKKKKKDDDDDDDDDDDKKKK...",
    "....KKKKKDDDDDDDDDDMMMMMMMMMMMDDDDKKKKKKKDDDDDKKKKKK....",
    "......KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKKKKKDDDDDKKKKKKKKKKKKKKKKKK........",
    "................KKKKKKKKKKKKKKKKKKK...KKKKKKK...........",
    "........................KKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 24;
    const phase = t * Math.PI / 6;
    const step = Math.sin(phase);
    const a = Math.round(2 * step);
    const y = -Math.round(Math.abs(step));
    paint(far, a, -Math.round(Math.max(0, Math.cos(phase)) * 2));
    paint(legs, -a, Math.round(Math.min(0, Math.cos(phase)) * 2));
    bend(feelers, (j, row) => Math.sin(phase / 2) * (19 - row) * .16, y);
    paint(beetle, 0, y);
    return canvas;
  };
})();
return ladybug_plain_16bit;
},
function(){
const sweetpotato_16bit = (() => {
  // さつまいも　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#33152c", M: "#611737", E: "#941c47", R: "#bf2a56",
    P: "#e55573", H: "#622131", J: "#9e4a35", I: "#ff96a1",
    F: "#ffd0b0"
  };

  const root = { x: -2, y: -2, rows: [
    "................................................KKKK....",
    "...............................................KKKKKKKK.",
    "..............................................KKKMMKKKKK",
    "............................................KKKKMEHHHMKK",
    "...........................................KKKKMEJJHHMKK",
    "........................................KKKKKMMEEJJEMKKK",
    "..................................KKKKKKKKKKMEEEEEEEMKK.",
    "..............................KKKKKKKKKKKMMMEEEEEEEMKKK.",
    "............................KKKKKKKMMMMMMERRRREEEEEMKK..",
    "..........................KKKKKMMMMMERRRRRRRRRREEEMMKK..",
    "........................KKKKKMMMMEERRRRRRRRRRRREEEMKKK..",
    ".......................KKKKMMEEEERRRRPPRRRRRRRRREEMKK...",
    "......................KKKMMEEERRRPPPPPPPRRRRRRRREEKKK...",
    ".....................KKKMMEERRRPPPPPPPPPRRRRRRRREMKK....",
    "....................KKKMEERRRPPPPPPPPPPRRRRRRRREEMKK....",
    "..................KKKKMEERRPPPPPPPPPPPRRRRRRRRREEMKK....",
    ".................KKKKMEERPPPPPPPPPPPRRRRRMMRRRREEMKK....",
    "................KKKMMERRPPPPPPPPRRRRRRRRRMMRRREEMKKK....",
    "...............KKKMEERRPPPPPRRRRRRRRRRRRRRPPRREEMKK.....",
    "..............KKKMEERPPPPPPRRRRRRRRRRRRRRRRRREEEMKK.....",
    ".............KKKMEERPPPPPPRRRRRRRMRRRRRRRRRRREEMMKK.....",
    "............KKKMEERPPPPPPRRRRRRMMMRRRRRRRRRREEEMMKK.....",
    "...........KKKMMRPPPPPPPRRRRRMMMMPRRRRRRRRREEEMMKKK.....",
    "...........KKMMRPPPPPPPRRRRRRMMPPRRRRRRRRREEEEMMKK......",
    "..........KKKMRRPPPPPRRRRRRRRRRRRRRRRRRRREEEEMMKKK......",
    ".........KKKMERPPPPRRRRRRRRRRRRRRRRRRRRMMEEEEMMKK.......",
    ".........KKMMRRPPRRRRRRRRRRRRRRRRRRRRMMMMEEEMMKKK.......",
    "........KKKMERPPRRRRRRRRRRRRRRRRRRRRMMMMREEMMMKK........",
    "........KKMEERPPRRRMRRRRRRRRRRRRRRRRMMRREEMMMKKK........",
    ".......KKKMERPPRRRMMRRRRRRRRRRRRRRRRRREEEMMMKKK.........",
    ".......KKMEERPRRRMMMRRRRRRRRRRRRRRREEEEEMMMKKK..........",
    ".......KKMERPRRRMMMPPRRRRRRRRRRREEEEEEEMMMKKK...........",
    ".......KKMERRRRRMRRRRRRRRRRRRREEEEEEEEMMMKKK............",
    "......KKKMERRRRRRRRPPPPRRRRREEEEEEEEEMMMKKK.............",
    "......KKMERRRRRRRPPPPPRRRRREEEEEEEEEMMMKKK..............",
    "......KKMERRRRRPPPPPRRRRREMEEEEEEEMMMMKKK...............",
    ".....KKKMRRRRPPPPRRREEEEMMEEEEEMMMMMMKKK................",
    ".....KKMERRRRRREEEEEEEEMEEEMMMMMMMMKKKK.................",
    "....KKKMRRERREEEEEEEEEEEMMMMMMMMMKKKKK..................",
    "...KKKMERREREEEEEMMMMMMMMMMMMMMKKKKK....................",
    "...KKMERREEEEEEMMMMMMMMMMMMKKKKKKK......................",
    "..KKKMERREEEEEMMMMMMMKKKKKKKKKKK........................",
    ".KKKMEREEEEEMMMMMMKKKKKKKKKK............................",
    "KKKMEEEEEEEMMMMMKKKKKK..................................",
    "KKMEEEEEEMMMMMKKKKK.....................................",
    "KKKMMMMMMMMMKKKKK.......................................",
    ".KKKMMMMMKKKKKK.........................................",
    "..KKKMMKKKKKK...........................................",
    "...KKKKKKK..............................................",
    "....KKKK................................................"
  ] };

  const glow = { x: 13, y: 13, rows: [
    ".............III",
    "..........IFIII.",
    ".........FFIII..",
    ".......FFIII....",
    "......IIIII.....",
    ".....IIIII......",
    "...IIIIII.......",
    "..IIIII.........",
    "................",
    "................",
    "III.............",
    "III............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const roll = Math.sin(t * Math.PI / 24);
    const shift = (j, y) => (y - 23) * .049 * roll;
    bend(root, shift);
    bend(glow, (j, y) => shift(j, y) + 2 * roll, Math.round(1.5 * roll));
    return canvas;
  };
})();
return sweetpotato_16bit;
},
function(){
const bellpepper_16bit = (() => {
  // ピーマン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#c6f581", V: "#12482e",
    N: "#137132", U: "#2ba937", L: "#7ddd35"
  };

  const pepper = { x: -2, y: 8, rows: [
    "............KKKKKKK.....KKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKKKKKNNNVVKKKKKKKVVVVVVVKKKKKKKK.........",
    ".....KKKKVNNNNNNNNNNVVVVVNNNNNNNNNNNNKKKKK.......",
    "....KKKVNNUUUUNNNNNNNNNNNNNNNNNNNNNNNNNKKKKK.....",
    "...KKKVNNLLLLUUUUUUNNNNNNNNNNNNUUUUNNNNNVKKKK....",
    "...KKVNULLLLLLLLLUUNNVVNNNNNNNNUUUUUUUUNNVVKKK...",
    "..KKKVUULLLLLLLLUUUVVVNNNVNNNNNUUUULLUUUNNNVKK...",
    ".KKKVUULLLLLLLLUUUVVNUUUNNNNVVUUUUUULLLLUUNNKKK..",
    "KKKVNULYYYLLLUUUVVNUUULLUUUNNVUUUUUULLLLLUUNVKK..",
    "KKVNUULYYYLLUUUVNUUULLLLLLUUUNVUUUUUULLLLLUUVKKK.",
    "KKVNULLYYYLLUUUVUUULLLLLLLLLUNVVUUUUULLLLLUUVVKK.",
    "KKVNULLYYYLLUUVNUULLLLLLLLLUUUNVVUUUUULYYLLUNVKKK",
    "KKVNULLLLLLUUUVUUULLLYYLLLUUUUNNVVVUUULYYLLUNVVKK",
    "KKVUULLLLLLUUVNUULLLYYYLLUUUUUUNVVVVUUUYYLLUNVVKK",
    "KKVUUULLLLLUUVUULLLYYYLLUUUUUUUNVVVVUUULLLLUNVVKK",
    "KKVUUULLLLLUVNUULLYYYLLUUUUUUUUNVVVVUUULLLLUNVKKK",
    "KKVNUULLLLUUVNNULLYYLLLUUUUUUUUNNVVVUUULLLUUVVKK.",
    "KKVNUULLLLUUVVNUULLLLLUUUUUUUUUNNVVVUUULLLUUVVKK.",
    "KKKVNULLUUUUVVNUULLLLLUUUUUUUUUNNVVUUULLLLUNVVKK.",
    ".KKVNUUUUUUUUVNNULLLLLUUUUUUUUNNNVVUUULLLLUVVKKK.",
    ".KKVNUUUUUUUUVNNULLLLLUUUUUUUUNNNVVUUULLLUUVVKK..",
    ".KKKVNUUUUUUUVVNNULLLUUUUUUUUUNNVVVUUULUUUUVVKK..",
    "..KKVNUUUUUUUVVNNULLLUUUUUUUUUNNVVNUUUUUUUVVKKK..",
    "..KKVVUUUUUUUNVNNULLUUUUUUUUUUNNVVNUUUUUUUVVKK...",
    "..KKKVNUUUUUUNVNNNUUUUUUUUUUUUNVVVNUUUUUUUVVKK...",
    "...KKVNUUUUUUNVVNNUUUUUUUUUUUNNVVVNUUUUUUNVVKK...",
    "...KKVVNUUUUUNVVNNUUUUUUUUUUUNNVVNNUUUUUUNVVKK...",
    "...KKKVNUUUUUNVVNNUUUUUUUUUUNNVVVNUUUUUUUNVVKK...",
    "....KKVNUUUUUNVVNNUUUUUUUUUUNNVVVNUUUUUUUNVVKK...",
    "....KKVNNUUUUNVVNNUUUUUUUUUNNNVVVNUUUUUUUVVKKK...",
    "....KKVNNUUUUNNVNNUUUUUUUUUNNNVVVNUUUUUUNVVKK....",
    "....KKVNNUUUUNNVNNUUULLUUUUNNNVVVNUUUUUUNVVKK....",
    "....KKVNNNUUUNNVNNUUULLUUUUNNNVVVNUUUUUUNVVKK....",
    "....KKVVNNUUNNNVNNUUULLUUUUNNVVVVNNUUUUNNVVKK....",
    "....KKVVVNNNNNNVNNUUULLUUUUNNVVVVNNUUUNNVVVKK....",
    "....KKKVVNNNNNNVNNUUULLUUUUNNVVVVNNNUNNVVVKKK....",
    ".....KKKVVNNNVVVVNNUUUUUUUUNNVVVNNNNNNVVVKKK.....",
    "......KKVVVVVVVVVNNNUUUUUUNNNVVVVVVNNVVVVKK......",
    "......KKKVVVVVVVVVNNNNUUNNNNVVVVVVVVVVVVKKK......",
    ".......KKKVVVKKKVVNNNNNNNNNVVKVVVVVVVVVKKK.......",
    "........KKKKKKKKKVVNNNNNNNVVKKKKVVVVKKKKK........",
    ".........KKKKK.KKVVVVVVVVVVKKKKKKKKKKKKK.........",
    "...............KKKVVVVVVVVKKK..KKKKKK............",
    "................KKKKKKKKKKKK.....................",
    ".................KKKKKKKKKK......................"
  ] };

  const stem = { x: 7, y: -1, rows: [
    "............KKKK............",
    "...........KLLLLKK..........",
    "..........KLLLLLLVK.........",
    ".........KVNLLLLNVK.........",
    "..........KVNUUUUVVK........",
    "..........KVNUUUUNVK........",
    "...........KVUUUUNVK........",
    "...........KVNUUUNVK........",
    "..........KVVNUUUNVVK.......",
    ".........KKVVNUUUNNVKK......",
    "......KKKVVVNNULUNNVVVKK....",
    "...KKKVVVVNNUULLUNNNVVVVKK..",
    ".KKVVVNNNNULLLLLUUUNNNVVVVK.",
    "KVVNNNNNNNNNNLLLUUUUUNNNVVVK",
    ".KVVVVVVVVNNNNNNNNVVVVNNNNK.",
    "..KVVVVVVVVVNNNNNVVVVVVVVVK.",
    "...KVVVKKKKVVVNVVVKKKVVVVK..",
    "....KKK....KKVVVKK...KKKK...",
    ".............KKK............"
  ] };

  const left = { x: 4, y: 17, rows: [
    ".WW.",
    "WWWW",
    "WWWW",
    "WWWW",
    ".WW.",
    "....",
    "WW..",
    "WW.."
  ] };

  const middle = { x: 16, y: 20, rows: [
    "...WWW",
    "..WWWW",
    ".WWWWW",
    "WWWWW.",
    "WWWW..",
    "WWW...",
    "......",
    "......",
    "WW....",
    "WW....",
    "WW...."
  ] };

  const right = { x: 36, y: 19, rows: [
    "WWW.",
    "WWW.",
    "WWW.",
    "....",
    "..WW",
    "..WW"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 8, 1, 1);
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
    const rock = Math.sin(t * Math.PI / 24);
    paint(pepper);
    bend(stem, (j, y) => rock * (14 - y) * .23);
    [left, middle, right].forEach((band, i) => {
      const glow = pulse((t + 48 - i * 9) % 48, 0, 6, 10, 20);
      if (glow > 0) stretch(band, band.x + 1, 21, 1, glow);
    });
    return canvas;
  };
})();
return bellpepper_16bit;
},
function(){
const garlic_16bit = (() => {
  // にんにく　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301a32", B: "#805475", S: "#ba8fb0", A: "#debbce",
    C: "#f9e4df", W: "#fffdf2", H: "#985439", T: "#efac6a"
  };

  const bulb = { x: -2, y: 2, rows: [
    ".......................KKKK.........................",
    ".....................KKKKKKKK.......................",
    "....................KKKKBBKKKKK.....................",
    "....................KKBBBBBBKKKK....................",
    "....................KKBBSBBBBBKKK...................",
    "....................KKBCSSSBBBBKK...................",
    "...................KKKBCCCSSSSSKK...................",
    "...................KKBBCCCCSSSSKK...................",
    "...................KKBBCCCCSSSSKKK..................",
    "...................KKBSCCCCSSSSBKK..................",
    "..................KKKBSCCCCSSSSBKK..................",
    "..................KKBBSCCCCSSSSBKK..................",
    ".................KKKBSSCWCCSSASBKK..................",
    "................KKKBBSSCWCCSSASBKKK.................",
    "................KKBBSSSWWCCSASABBKKK................",
    "..............KKKKBBCSCWWCCSAAASBBKKK...............",
    "............KKKKKBBSSSCWWCCSSAAASBKKKKK.............",
    "...........KKKKBBSSCSSWWWCCSSAAASSBBKKKKK...........",
    ".........KKKKBBSSWCSSCWWWCCSSAASAASBBBKKKKK.........",
    ".......KKKKKBBCWWCCSSWWWWCCCSAAASSAASBBBKKKKK.......",
    "......KKKKBBCWWWCCSSCWWWCCCCSSAASSSAAAABBBKKKK......",
    ".....KKKBBBCWWWWCCSSWWWWCCACCSAWASSSWAAAASBBKKK.....",
    "....KKKBBSWWWWWCCSSWWWWWCCAACSAAWASSSWWWAASSBKK.....",
    "...KKKBSWWWWWWCCSSCWWWWCCCAACCAAWWASSWWWWWASSKKK....",
    "...KKBSWWWWWWCCCSCWWWWWCCCAAACSAAWWASSWWWWWASBKKK...",
    "..KKKBCWWWWWWCCSSWWWWWWCCCAAACCAAWWWASSWWWWAASBKKK..",
    ".KKKBSWWWWWWCCSSWWWWWWWCCCAAAACAAAWWWSSWWWWWAABBKK..",
    ".KKBBSWWWWWCCCSCWWWWWWCCCCAAAACAAAWWWASSWWWWWASBKKK.",
    ".KKBSCWWWWWCCSSCWWWWWWCCCCAAAACSAAAWWWSSWWWWWAABBKK.",
    ".KKBSCWWWWCCCSCWWWWWWWCCCCAAAACSAAAWWWASSWWWWWASBKK.",
    "KKKSSWWWWWCCCSCWWWWWWWCCCCAAAACSAAAWWWASSAWWWWASBKK.",
    "KKBSSWWWWWCCSSCWWWWWWCCCCCAAAACCAAAWWWAASAAWWWASBKKK",
    "KKBSCCWWWWCCSCCWWWWWWCCCCCAAAACCAAAAWWWASAAAWWAABBKK",
    "KKBBCCCWWCCCSCWWWWWWWCCCCAAAAACCAAAAWWWASAAAAWAASBKK",
    "KKBBSCCCWCCCSCWWWWWWWCCCCAAAAACCAAAAWWASSAAAAAAASBKK",
    "KKKBSCCCCCCCCCWWWWWWWCCCCAAAAACAAAAAWWASSAAAAAASSBKK",
    ".KKBSSCCCCCSCCCWWWWWWWCCCAAAAACAAAAAWAASSAAAAAASSBKK",
    ".KKKBSSCCCCSSCCCWWWWWWCCAAAAACCAAAAAAAASSAAAAASSBBKK",
    "..KKBBSCCCCSSCCCWWWWWWCCAAAAACSAAAAAAASSAAAAAASSBKKK",
    "..KKKBBSCCCCSSCCCWWWWWCCCCAACSSAAAAAAASAAAAAASSBBKK.",
    "...KKBBSSSCCCSCCCCWWCCCCCCCCCSSSAAAAASSSAAASSSBBKKK.",
    "...KKKBBSSSSSSSCCCCCCCCCCCCCSSSSSAASSSSSSSSSSSBBKK..",
    "....KKKKBSSSSBBBBCCCCCCCCCSSSSSSSSSSSSSSSSSSSBBKKK..",
    ".....KKKKKBBBBBBBBBSCCCSSSSSSSSSSSBSSSSSSBBBBBKKK...",
    ".......KKKKKKKKHBBBBBSSSSSSSSSBBBBBBBBBBBBBBKKKK....",
    ".........KKKKKHHHHBBBBBBBSSSBBBBHTTHHHKKKKKKKKK.....",
    "............KKKKHHHHTTTTBBBBBBHHHHHHKKKKKKKKK.......",
    ".............KKKKKHHHHTTTHHTTHHHHHKKKKK.............",
    "...............KKKHHKKHHHHHKKKHHHKKKK...............",
    "................KKKKKKKKHHKKKKKKKKK.................",
    ".................KKKKKKKKKKK.KKKKK..................",
    ".......................KKKK........................."
  ] };

  const skin = { x: 16, y: -1, rows: [
    ".KK............",
    "KSSKK.......K..",
    "KSSSSKK...KKSK.",
    "KSCCSSSKKKSCSK.",
    "KSSCWCCSSCCCSK.",
    ".KSSCWWCCCCCSK.",
    "..KSSWWWWCCCK..",
    "...KKSWWWCCSK..",
    "....KSWWCCCSK..",
    "....KCWWCCCSK..",
    "....KCWWCCCSK..",
    "....KCWWCCCSSK.",
    ".....CWWC..SSK.",
    ".....CWWC..CSK.",
    "....CWWWC..CSK.",
    "....CWWCC..CSSK",
    "....CWWC...CSSK",
    "....CWWC...SSK.",
    "....WWCC...SSK.",
    "...CWWCC...SK..",
    "...CWCC....K...",
    "...CCC.........",
    "...C..........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    paint(bulb);
    bend(skin, (j, row) => Math.max(0, 14 - row) * (.26 * sway + .06 * Math.sin(row / 3 + t * Math.PI / 14)));
    return canvas;
  };
})();
return garlic_16bit;
},
function(){
const ginger_16bit = (() => {
  // しょうが　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", P: "#ff9192", H: "#7d3a20", J: "#ae5e24",
    O: "#d58737", T: "#efae55", I: "#ffd783", F: "#fff4bb"
  };

  const knob = { x: -2, y: 1, rows: [
    "...............................KKKKKKKKK.................",
    "..............................KKKKKKKKKKK................",
    "............................KKKKHHHHHHHKKK...............",
    "...........................KKKKHHOOTHHHHKK...............",
    "..........................KKKHHOOTTITTOHKKK..............",
    ".........................KKKHOOOTIIIIITTHKKK.............",
    "...........KKKKKK........KKHOOTIIFFFFIITHHKK.............",
    "......KKKKKKKKKKKK.......KKHOTIIIFFFFIITOHKKK............",
    ".....KKKKKKKHHHHKKKK.....KKHOTIIIIIIIIITTHHKK............",
    "....KKKHHHHHOOOOHKKKK....KKHOOIIIIIIIIITTOHKK............",
    "...KKKHHOOOIITTTTHHKKK...KKHOOIIOOOOITTTTOKKKKKKK........",
    "..KKKHHOOIIIIIIITOHHKK...KKKHOOOIITTOOTTOHKKKKKKKKK......",
    ".KKKHOOTFFFFFIIITOOHKK....KKHOIITTTTTTTTOHKKKKHHKKKKK....",
    ".KKHOTIIFFFFFIIITOOHKK....KKHOOTTJJJJJJOHKHHHHOOHHKKKK...",
    ".KKHOIIIIIIIIIITTOOHKK....KKHOOJJTTTTTTOHHHHOOOTOOHHKKK..",
    ".KKKHOIIIIIIIIITTTOHKKKK.KKKHJJTTTTTTTOHHOOOOIIIIIOOHKK..",
    "..KKHOIIIIIIIITJJJOHKKKKKKKHOOOTTTTTTTOOOOOIIIIIIITTOKKK.",
    "..KKHOTIIIIIIIJTTTOHHHHKKKKHOOTTTTTTTOOOOIIOIIIIIIITOHKK.",
    "..KKKHOIIIIIIJTTTTOOHHHHHHHOOOTTTTTTTOTIJIIIOIIIIIITOHKKK",
    "...KKHOOIIIIJTTTOTOOOOOOHHHOTTTTTTTTTIIIIJIIOTTIIIITTHHKK",
    "...KKKHOOTTJTTTOTTTOTTOOOTTTTTTTTTTTIIIIIIJTTOTTTTTTTOHKK",
    "....KKKHOOJTTOOTTTTOTTTTTTIIITTTTTTTTIIIITTJTTOTTTTTTOHKK",
    ".....KKKHOOOOTTTTTTTOTIIIIIITTTTTTTTTTITTTTTJTOTTTTTTOHKK",
    "......KKKHHOOTTTTTTIIIIIIIIITTTTTTTTTTTTTTTTJTTOTTTTOOHKK",
    "....KKKKKKHHOOTTTTIIIIIIIIITTTTTTTTTTTTTTTTTJTTTTTTOOOHKK",
    "...KKKKKKHHHTTTTIIIIIIIIIITTTTTTTTTTTTTTTTTTJTTTTTOOOHHKK",
    "..KKKHHHOOTTTJTIIIIIIITTTTTTTTTTTTTTTTTTTTTTJTTTTOOOOHKKK",
    "..KKHHOOTIIIIIJJIITTTTTTTTTTTTIITTTTTTTTTTTTJOOOOOOOHHKK.",
    ".KKKHOTTIIOIIIIIJTTTTTTTTTTTTIIIIITTTTTOOOOOOOOOOOOHHKKK.",
    "KKKHOTIIIIIOIIITJTTOOOTTTTTIIIIIITTTTTTOOOHHHHHHHHHHKKK..",
    "KKHOOIIIIIIIOITTJTOOOOOOOTIIIIIITTTTTTOOOHHHHHHHKKKKKK...",
    "KKHOTTIIIIIIOTTTOJOOOOOOOOIIIIJJJJTTTOOOOHHKKKKKKKKKK....",
    "KKKHOTTTIITTTOTOOJOOOOOOOOIJJJITTTJJJOOOHHKKKKKKK........",
    ".KKHOOTTTTTTTOOOOJOOOOOOOJJIIIITTTTTTOOHHHKK.............",
    ".KKKOOOOTTOOOOOOOOOOOHHHOOTIIIIITTTTTOOHHKKK.............",
    "..KKHOOOOOOOOOOHHHHHHHHHHOOIIIIOOOOTOOHHKKK..............",
    "..KKKHOOOOOOOHHHHHHKKKHHHOOOOOOITTTTOOHHKK...............",
    "...KKKHHOOHHHKKKKKKKKKKHHOOTTIIITTTTOHHKKK...............",
    "....KKKKHHKKKKKKKKKK.KKHHOOOTTTTTTOOOHHKK................",
    ".....KKKKKKKKK.......KKKHHOOOOTTOOOOHHKKK................",
    ".......KKKK...........KKHHOOOOOOOOOOHHKK.................",
    "......................KKKHHOOOOOOOHHHKKK.................",
    ".......................KKKHHHOOOHHHHHKK..................",
    "........................KKKKHHHHHKKKKKK..................",
    ".........................KKKKKKKKKKKKK...................",
    "...........................KKKKKKK......................."
  ] };

  const sprout = { x: 27, y: -2, rows: [
    "..KK......",
    ".KJJKK....",
    ".KPJJJKK..",
    "KJPFPJJJK.",
    "KJPPFPPJK.",
    "KJPPFPPJJK",
    ".KPPPPPJJK",
    ".KJPPPPJJK",
    ".KJJJPPJK.",
    "..KKJJJK..",
    "....KKK..."
  ] };

  const bud = { x: 9, y: 5, rows: [
    "......KK.",
    "....KKJJK",
    "...KJJPJK",
    "..KJJPPJK",
    "..KJPPPJK",
    ".KJJPPPJK",
    ".KJPPPJK.",
    "KJPPJJK..",
    ".KKJJK...",
    "...KK...."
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
    const t = frame % 48;
    const swell = pulse(t, 4, 9, 10, 16);
    paint(knob);
    paint(sprout, Math.round(swell), -Math.round(swell * 2));
    paint(bud, 0, -Math.round(2 * pulse(t, 15, 20, 21, 26)));
    const gleams = [[6, 31], [15, 26], [21, 24], [28, 20], [36, 21], [45, 18]];
    gleams.forEach(([x, y], i) => {
      const size = Math.round(1.6 * pulse(t, 5 * i, 5 * i + 4, 5 * i + 5, 5 * i + 10));
      if (size) span(x - 1, y, size + 1, "F");
    });
    return canvas;
  };
})();
return ginger_16bit;
},
function(){
const scallion_16bit = (() => {
  // 長ねぎ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#82a79a", A: "#b8d0c4", C: "#dff3d7",
    W: "#fffef2", H: "#733828", T: "#ea9647", I: "#ffdf9e",
    V: "#12482e", N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const blade = { x: 18, y: -2, rows: [
    "................KKKK......",
    "...............KKKKKKK....",
    "..............KKKVVKKKKK..",
    "..............KKVLLVVKKKK.",
    ".............KKKVLLLLNVKK.",
    ".............KKVUULLLLLKKK",
    "............KKKVUUUULLLVKK",
    "............KKVUUUUNNNNVKK",
    "...........KKKVUUUUNNNVKKK",
    "...........KKVUUUUNNNNVKK.",
    "..........KKKVUUUUNNNVKKK.",
    "..........KKVUUUUNNNNVKK..",
    ".........KKKVUUUUNNNVKKK..",
    ".........KKVUUUUNNNNVKK...",
    "........KKKVUUUUNNNVKKK...",
    "........KKVUUUUNNNVVKK....",
    ".......KKKLUUUUNNNVKKK....",
    ".......KKVLLUUNNNVVKK.....",
    "......KKKLLLUNNNNVKKK.....",
    "......KKVLLLUNNNVVKK......",
    ".....KKKLLLUNNNNVKKK......",
    ".....KKVLLLNNNNVKKK.......",
    "....KKKVLLLNNNNVKK........",
    "....KKVLLLLNNNVKKK........",
    "...KKKVLLLNNNNVKK.........",
    "...KKVLLLLNNNVKKK.........",
    "..KKKVLLNNNNNVKK..........",
    "..KKVNNNNNNNVKKK..........",
    ".KKKVNNNNNNNVKK...........",
    ".KKVNNNNNNNVKKK...........",
    "KKKVNNNNVVKKKK............",
    "KKVVVVVKKKKKK.............",
    "KKVVKKKKKKK...............",
    "KKKKKKKK..................",
    ".KKKK....................."
  ] };

  const tube = { x: 17, y: 10, rows: [
    ".............................KKKK......",
    "..........................KKKKKKKKK....",
    ".......................KKKKKKKLLKKKKK..",
    "....................KKKKKKKVVUUVLLKKKK.",
    "..................KKKKKKVVUUUUUUVVVVKKK",
    "................KKKKKVVVUUULLUUUVVVVVKK",
    "...............KKKKVVUUULLLLUUUUVVVVVKK",
    "..............KKKVVUUULLLLUUUUUNNNVVKKK",
    "............KKKKVUUULLLLUUUUUNNNVVVVKK.",
    "...........KKKKVUULLLLUUUUUNNNVVVVKKKK.",
    ".........KKKKVNULLLLLUUUNNNNVVVVKKKKK..",
    "........KKKKVUULLLLUUUNNNNVVVVKKKKK....",
    "......KKKKVVULLLLLUUNNNNVVVVKKKKK......",
    ".....KKKKVULLLLLUUUNNNVVVVKKKKK........",
    "....KKKVVLLLLLLUUNNNVVVVKKKKK..........",
    "..KKKKVNLLLLLUUUNNNVVVKKKKK............",
    ".KKKKVUUUUUUUUUNNVVVKKKKK..............",
    "KKKVNUUUUUUUUUNNVVVKKKK................",
    "KKVNNNNUUUUUNNNVVKKKK..................",
    "KKKVNNNNNUUNNNVVKKKK...................",
    ".KKKVVNNNNNNNVVKKK.....................",
    "..KKKVVNNNNVVKKKK......................",
    "...KKVVVVNVVKKKK.......................",
    "...KKKVVVVKKKK.........................",
    "....KKKVKKKKK..........................",
    ".....KKKKKK............................",
    "......KKK.............................."
  ] };

  const stalk = { x: -1, y: 18, rows: [
    "............................LLLLL......",
    "........................K..LLLLL.......",
    ".......................KL.LLLLLL.UULLUU",
    "......................KLLLLLLLLUULLLLU.",
    ".....................KLLLLLLLLULLLLLUU.",
    ".....................KLLLLLLLLLLLLUUU..",
    "....................KLLLLLLULLLLUUUU...",
    "....................KLLLLLUULLUUUUUUUK.",
    "...................KLLLLLLUUUUUUUUUUK..",
    "..................KLLLLLLLLUUUUUUUKK...",
    ".................KSLLWLLLWCUUUUULLK....",
    "................KSLWWWLLWWCUUULLLK.....",
    "...............KSCWWWLLWWCUULLLLK......",
    "..............KSCWWWWLWWCLLLLLSK.......",
    ".............KSCWWWWWWWCCLLLSSK........",
    "............KSCWWWWWWWCCLLSSSK.........",
    "...........KSCWWWWWWWCCLSSSSK..........",
    "..........KSCWWWWWWWCCASSSSK...........",
    ".........KSCWWWWWWWCCASSSSK............",
    "........KSCWWWWWWWCCASSSSK.............",
    ".......KSCWWWWWWWCCSSSSSK..............",
    "......KSAWWWWWWWCCSSSSSK...............",
    "......KSWWWWWWWCCCSSSSK................",
    ".....KSWWWWWWWCCCSSSSK.................",
    "....KSWWWWWWWCCCSSSSSK.................",
    "...KSWWWWWWWCCCSSSSSK..................",
    "..KSWWWWWWWCCCASSSSK...................",
    ".KIWWWWWWWCCCASSSSK....................",
    "KHHIWWWWWCCCASSSSK.....................",
    ".HTTIWWWCCCCASSSK......................",
    ".HTTTIICCCCASSSK.......................",
    "HTHKIHTICCASSSK........................",
    "HT..IHTTIAASSK.........................",
    "HH.IHHSTHTSSK..........................",
    "...IH.THHTKK...........................",
    "..IHH.THKK.............................",
    "..HH.THH...............................",
    ".....HH................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const phase = t * Math.PI / 28;
    bend(blade, (j, row) => Math.max(0, 23 - row) * .16 * Math.sin(phase));
    tube.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = tube.x + i;
        const flex = Math.round(Math.max(0, x - 30) * .14 * Math.sin(phase - .9));
        dot(x, tube.y + j + flex, row[i]);
      }
    });
    paint(stalk);
    return canvas;
  };
})();
return scallion_16bit;
}
]);
