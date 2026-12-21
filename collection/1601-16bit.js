window.pixelBatch("1601-16bit",[
function(){
const tannedhide_16bit = (() => {
  // なめし革　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#69232a", J: "#9e3d23",
    O: "#c05c29", T: "#e78642", I: "#ffd588", F: "#fff1c0"
  };

  const hide = { x: -25, y: -23, rows: [
    "....................KKKKKKKKKKKK..................",
    ".......KKK.........KKKKKKKKKKKKKK........KKKK.....",
    "......KKKKKK.......KKTTTTTTTTTTKK......KKKKKKK....",
    ".....KKKTKKKKK....KKKTIIIIIITTTKKK...KKKKKTTKKK...",
    "....KKKTTTTKKKKKKKKKTTTJJJJJJJTTKKKKKKKKTTTTTKKK..",
    "....KKTTIITTTKKKKKKKTTJJJJJJJJTTKKKKKKTTTTTJTTKK..",
    "...KKKTIIITTTTTTHKKTTTJJJOOOOJJTTKKTTTTTTJJJJTKKK.",
    "..KKKTIIIJJJTTTTTTTTTJJJOOOOOJJTTTTTTTTJJJJJJTTKKK",
    ".KKKTIIIJOJJJJTTTTTTTJJOOOOOOOJJTTTJJJJJOJJJJJHHKK",
    ".KKTTIIJJOOOJJJJJJJJJJJOOOOOOOJJJJJJJJOOOJJJJHHKKK",
    ".KKKTJJJOOOOOOJJJJJJJJOOOOOOOOOJJJOOOOOOJJJJHHKKK.",
    "..KKKTJJJOOOOOOOOOOOOOOOTOOOOOOOOOOOOOOOJJJHHHKK..",
    "...KKKHJJJOOOOOOOOOOOOTTOOOOOOOOOOOOOOOJJJHHHKKK..",
    "....KKKHTJJJOTTTOOOOTTTTOOOOOOOOOOOOTHOJJTHHKKK...",
    ".....KKKHTJJJOTTTTTTTTTOOOOOOOOOOOOTHOJJJHHKKK....",
    "......KKKHTJJJOTTTTTTTOOOOOOOOOOOOTHOJJJTHHKK.....",
    ".......KKHTTTJOTTTTTOOOOOOOOOOOOOTHJJJJJHHKKK.....",
    ".......KKKHTTJJOTTOOOOOOOOOOOOOOOHOJJJJJHHKK......",
    "........KKHTTJJOOOOOOOOOOOOOOOOOHOOOJJJJHHKK......",
    "........KKHTTJJJOTOOOOOOOOOOOOOOOOOOJJJHHKKK......",
    "........KKHTTJJJOTOOOOOOOOOOOOOOOOOOJJJHHKK.......",
    "........KKHTTJJJOTOOOOOOOOOOOOOOOOOOJJJHHKK.......",
    "........KKHTTJJJOTOOOOOOOOOOOOOOOOOOJJJHHKK.......",
    "........KKHTTJJJOTOOOOOOOOOOOOOOOOOJJJJHHKK.......",
    "........KKHTTJJOOOOOTOOOOOOOOOOOOOOJJJJJHKK.......",
    "........KKHTTJJOOOOTOOOOOOOOOOOOOOOJJJJJHKK.......",
    ".......KKKHTTJJOOOOOOOOOOOOOOOOOOOOJJJJJHKK.......",
    ".......KKHHTJJJOOOOOOOOOOOOOOOOOOOOOJJJJHKKK......",
    "......KKKHHTJJJJOOOOOOOOOOOOOOOOOOOOJJJJHHKK......",
    "......KKHHTJJJJJJOOOOOOOOOOOOOOOOOOOOJJJJHKKK.....",
    ".....KKKHHTJJJJJOOOOOOOOOOOOOOOJJOOOOJJJJHHKK.....",
    ".....KKHHTJJJJJJOOHHOOOOOOOOOOOOJJJOOOJJJJHKKK....",
    "....KKKHHTJJJJJHHHOOOOOOOOOOOOOOJJJJJJJJJJHHKK....",
    "...KKKHHIJJJJTHOOOOOOOOOOOOOOOOOJJJJHHJJJJJHKKK...",
    "..KKKHHIJJJTTHJJJJJJJOOOOOOOOOOJJJJJHHHHJJJHHKKK..",
    ".KKKHHIJJJTHJJJJJJJJJJJOOOOOOJJJJJJJJHHHHHJJHHKK..",
    "KKKHHIJJJJHJJJJJJJJJJJJJJOOJJJJJJJJJJJJHHHHJJHKKK.",
    "KKHHIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJHHKKK",
    "KKKHTTJJJJJJJHHHHHHHHHJJJJJJJHHHHHHHHJJJJJJJJJHHKK",
    ".KKKHHJJJJJHHHHHHHHHHHJJJJJJHHHHHHHHHHHJJJJJJHHKKK",
    "..KKKHHJJHHHHHKKKKKKHHHJJJJJHHKKKKKKHHHHHJJHHHKKK.",
    "...KKHHHHHHHKKKKKKKKKHHJJJJHHKKKKKKKKKHHHHHHHKKK..",
    "...KKKHHHHKKKKK....KKHHHHHHHHKK....KKKKKHHHHKKK...",
    "....KKKHKKKKK......KKKHHHHHHKKK......KKKKKHKKK....",
    ".....KKKKKK.........KKHHHHHHKK.........KKKKKK.....",
    "......KKK...........KKKKKKKKKK...........KKK......",
    ".....................KKKKKKKK....................."
  ] };

  const turn = { x: 6, y: 5, rows: [
    ".........K.......",
    "........KTKK.....",
    ".......KTFTTK....",
    "......KTFIIITK...",
    ".....KTFIIIITK...",
    "....KTFIIIIITDK..",
    "...KTFIIIIITTTDK.",
    "..KTFIIIIIITTTDK.",
    ".KTIIIIIITTTTTKKK",
    "KTIIITTTTTTTTKKKK",
    "KDDDTTTTTTTTKKKK.",
    ".KKDDDDDTTTKKKK..",
    "...KKKKKKKKKKK...",
    "......KKKKDDK....",
    "..........KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const curl = pulse(t, 4, 17, 21, 33);
    hide.rows.forEach((row, j) => {
      const y = hide.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = hide.x + i;
        if (x + y <= 43 - 12 * curl) dot(x, y, row[i]);
      }
    });
    if (curl > .08) stretch(turn, 20, 18, curl, curl);
    return canvas;
  };
})();
return tannedhide_16bit;
},
function(){
const fleece_16bit = (() => {
  // 羊毛　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", I: "#ffd39a", F: "#ffefce",
    k: "#955857", y: "#975353", w: "#c27c57"
  };

  const undercoat = { x: -25, y: -18, rows: [
    "................KKKKKKKK..KKKKKKKK.................",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKIIIIIwKKKKIIIIIwKKKKK.............",
    "...........KKKKIIFFFIIIIwIIFFFIIIIwwKKK............",
    "...........KKIIFFFFFFFIIIFFFFFFFIIIIwKKK...........",
    "..........KKKIFFFFFFFFFIFFFFFFFFFIIIwwKKKK.........",
    "........KKKKIIFFFFFFFFIIFFFFFFFFFIIIIwyKKKKK.......",
    ".......KKKKwIIFFFFFFFFIIFFFFFFFFFIIIwwwwwKKKK......",
    "......KKKIIIIIIFFFFFFFIIIFFFFFFFIIFFFFFIIwwKKK.....",
    ".....KKKIFFyIIIIIFFFIyIIIIIFFFIIIFFFFFFFIIwwKKK....",
    "....KKKIFFFyIIIIIIIIIyIIIIIIIIIIIFFFFFFFIIIwwKK....",
    "....KKIFFFFywIIIIIIIIywIIIIIIIIIIFFFFFFFIIIIwKKK...",
    "...KKKIIFFFFyIIIIIIIIIyIIIIIIIIIIIFFFFFIIIIIwyKK...",
    "...KKIIIIFFFywwIIIIIIIywwIIIIIIIIIIIIIIIIIIIwyKK...",
    "...KKyIIIIIIyywwwIIIIIyywwwIIIIyIIIIIIIIIIIwwyKK...",
    "...KKyIIIIIIIyywwwwwwwwyywwwwwwwyIIIIIIwwwwwyKKK...",
    "...KKKyIIIIIIIyyyywwwwwyyyyywwwwyyIIIFFFFFIIwwKKK..",
    "..KKKKwwwwwIIIIIyyyyyyyyyKyyyyyyyyyyFFFFFFFIIwwKKK.",
    ".KKKIIIIIIIwwIIIwwyyyyyKKKKKyyyyIIIIIwFFFFFIIIwwKK.",
    "KKKIFFFFFIIIwwwwyyyKKKKKKKKKKKIIFFFIIIIwwFFIIIIwKKK",
    "KKIFFFFFFFIIIwwwwwKKKKIIIIIwIIFFFFFFFIIIIwIIIIIwyKK",
    "KKIIFFFFFIIIIwyIIIwwIIFFFIIIIwwFFFFFFFIIIwwIIIIwyKK",
    "KKIIIIIIIIIIIwyFIIIwwFFFFFFIIIIwFFFFFFIIIIwyIIwwyKK",
    "KKyIIIIIIIIIwwyFFIIIwwFFFFFFIIIwwFFFFFIIIIwwIwwyKKK",
    "KKKyIIIIIIIwwyFFFFIIIwwFFFFFIIIIwyFFFIIIIIwwwwyyKK.",
    ".KKyyywwwwwyyyFFFIIIIwwFFFFFIIIIwwFIIIIIIIwwyyyKKK.",
    ".KKKyyyyyyyyyFFFIIIIIIwyFFFIIIIIwwIIIIIIIIwwyyKKK..",
    "..KKKKKyyyIIIIIIIIIIIwwyFIIIIIIIwwyIIIIIIwwwyKKK...",
    "...KKKKyIIIIIIIIIIIIIwwyIIIIIIIIwwyIIIIIIwwyKKK....",
    ".....KKKyIIIIIIIIIIIwwyIIIIIIIIwwwyIIIIwwwwyKK.....",
    "......KKyyIIIIIIIIIwwyyIIIIIIIIwwyIIIwwwwwyyKK.....",
    "......KKKyyIIIIIIIwwyyIIIIIIIwwwwywwwwwwwyyKKK.....",
    ".......KKKyyywwwwwyyywIIIIIwwwwwyywwwwyyyyKKK......",
    "........KKKyyyyyyyyywwwwwwwwwwwyyyyyyyyyKKKK.......",
    ".........KKKKyyyyyKyyyywwwwwyyyyKyyyyyKKKKK........",
    "..........KKKKKKKKKKKyyyyyyyyyKKKKKKKKKKK..........",
    "............KKKKKKKKKKKyyyyyKKKKKKKKKKK............",
    "....................KKKKKKKKKKK....................",
    "......................KKKKKKK......................"
  ] };

  const leftTuft = { x: -21, y: -13, rows: [
    "......kkkkkk.......",
    "....KkIIIIIwkk.....",
    "...KIIFFFIIIIwk....",
    "..KIFFFFFFFIIIwk...",
    ".KIIFFFFFFFIIIIwk..",
    ".KIFFWWWIIIIIIIwwk.",
    ".KIIFWWWWFFIIIIwwk.",
    "KIIIFFFFFFFIIIIIwk.",
    "KyIIIIFFFwwIIIIwwyk",
    "KyIIIIIIwwIIIIwwwyk",
    "KyIIIIIIwIIIIIwwwyk",
    ".KwIIIIIwwIIwIwwwk.",
    ".KywIIwwwwwwwwwwyk.",
    ".kyywwwwwwwwwwwwyk.",
    "..kyywwwwwwwwwwyk..",
    "...kyyywwwwwwwyk...",
    "....kyyyyyyyyyk....",
    ".....kkkyyykkk.....",
    "........kkk........"
  ] };

  const rightTuft = { x: 3, y: -13, rows: [
    "......kkkkkk.......",
    "....kkIIIIIwkk.....",
    "...kIIFFFIIIIwK....",
    "..kIFFFFFFFIIIwK...",
    ".kIIFFFFFFFIIIIwK..",
    ".kIFFWWWIIIIIIIwwK.",
    ".kIIFWWWWFFIIIIwwK.",
    "kIIIFFFFFFFIIIIIwK.",
    "kyIIIIFFFwwIIIIwwyK",
    "kyIIIIIIwwIIIIwwwyK",
    "kyIIIIIIwIIIIIwwwyK",
    ".kwIIIIIwwIIwIwwwK.",
    ".kywIIwwwwwwwwwwyK.",
    ".kyywwwwwwwwwwwwyk.",
    "..kyywwwwwwwwwwyk..",
    "...kyyywwwwwwwyk...",
    "....kyyyyyyyyyk....",
    ".....kkkyyykkk.....",
    "........kkk........"
  ] };

  const middle = { x: -11, y: -20, rows: [
    "........KKKKKK.........",
    "......KKKKKKKKKKK......",
    "....KKKKIIIIIwKKKK.....",
    "...KKKIIIIIIIIIwwKK....",
    "..KKIIFFFFFIIIIIIwKK...",
    ".KKIFFFFFFFFFIIIIIwKK..",
    ".KKIFFWWWWIIIIIIIIwwKK.",
    "KkIFFFWWWWFFFFIIIIIwwkK",
    ".kIIFFFFFFFFFIIIIIIwwk.",
    ".kIIFFFFFFFFFIIIIIIwwk.",
    "kyIIIIFFFFFwwIIIIIIwwyk",
    "kyIIIIIIIIwwIIIIIIwwwyk",
    "kywIIIIIIIwIIIIIIIwwwyk",
    ".kwIIIIIIIwwIIIIIIwwwk.",
    ".kywIIIwwwIwwIIwwwwwyk.",
    ".kyywwIwwwwIIIwwwwwwyk.",
    "..kyywwwwwwwwwwwwwwyk..",
    "...kyywwwwwwwwwwwwyk...",
    "....kyyywwwwwwwwwyk....",
    ".....kyyyyyyyyyyyk.....",
    "......kkkyyyyykkk......",
    ".........kkkkk........."
  ] };

  const roll = { x: -6, y: -6, rows: [
    "..........kkkkk..........",
    ".......kkkwwwwwkkk.......",
    ".....kkIIIIIIIIIwwkk.....",
    "....kIIIIIIIIIIIIIwwk....",
    "...kIIFFFFFFFIIIIIIwwk...",
    "..kIIFFWWWWIIIIIIIIIwwk..",
    "..kIFFFWWWWFFFFIIIIIwwk..",
    ".kIIFFFWWWWFFFFIIIIIIwwk.",
    ".kIIFFFFFFFFFFFIIIIIIwwk.",
    "kyIIIFFFFFFFFFIIIIIIIwwyk",
    "kyIIIIFFFFFFwwIIIIIIIwwyk",
    "kyIIIIIIIIIwwIIIIIIIwwwyk",
    "kywIIIIIIIIwIIIIIIIIwwwyk",
    "kywIIIIIIIIwwIIIIIIIwwwyk",
    ".kywIIIIIIIIwwIIIIIwwwyk.",
    ".kywwIIwwwIIIIIIIwwwwwyk.",
    "..kywwwwwwwwIIIwwwwwwyk..",
    "..kyywwwwwwwwwwwwwwwwyk..",
    "...kyyywwwwwwwwwwwwwyk...",
    "....kkyyywwwwwwwwwykk....",
    "......kyyyyyyyyyyyk......",
    ".......kkkyyyyykkk.......",
    "..........kkkkk.........."
  ] };

  const curl = { x: -18, y: -4, rows: [
    ".......kkkkkk........",
    ".....kkIIIIIwkk......",
    "....kIIIIIIIIIwkk....",
    "...kIIFFFFFIIIIFFk...",
    "..kIIFFFFFFFIIIFFFk..",
    ".kIIFFWWWIIIIIIIFFk..",
    ".kIIFFWWWWFFIIIIIwwk.",
    ".kIIFFFFFFFFFIIIIwwk.",
    "kyIIIFFFFFFFIIIIIwwyk",
    "kyIIIIFFFFwwIIIIIwwyk",
    "kyIIIIIIIwwIIIIIwwwyk",
    "kyIIIIIIIwIIIIIIwwwyk",
    "kywIIIIIIwwIIIwIwwwyk",
    ".kywIIwwwIwwIIwwwwyk.",
    ".kyywIwwwwwIwwwwwwyk.",
    "..kywwwwwwwwwwwwwyk..",
    "..kyyywwwwwwwwwwwyk..",
    "...kyyyywwwwwwwyyk...",
    "....kkyyyyyyyyykk....",
    "......kkyyyyykk......",
    "........kkkkk........"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const lift = pulse(t, 2, 15, 17, 33);
    const fluff = pulse(t, 8, 20, 22, 38);
    paint(undercoat);
    paint(leftTuft, -Math.round(fluff), -Math.round(2 * fluff));
    paint(rightTuft, Math.round(fluff), -Math.round(2 * fluff));
    paint(middle, 0, -Math.round(3 * lift));
    paint(roll, Math.round(fluff), -Math.round(lift));
    paint(curl, -Math.round(fluff), -Math.round(fluff));
    return canvas;
  };
})();
return fleece_16bit;
},
function(){
const clothroll_16bit = (() => {
  // 反物　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const bolt = { x: -25, y: -18, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKccccccccccccccccccccccAAAAKK....",
    "....KKKbdbccccccccccccccccccccAAAAKK....",
    "..KKKKcbdbccccccccccccccccccccAAAAKKKK..",
    ".KKKKccbdbccccccccccccccccccccAAAAcKKKK.",
    ".KKdddnnnbWWnnnnnnddddddddddddnnnndddKK.",
    "KKKdddnnnbWWnnnnnnddddddddddddnnnndddKKK",
    "KKcddddnnbddddddddddddddddddddnnnndddcKK",
    "KKcddddbdbddddddddddddddddddddnnnndddcKK",
    "KKcddddbdbddddddddddddddddddddnnnndddcKK",
    "KKcccccbdbccccccccccccccccccccAAAAccccKK",
    "KKbccccbdbccccccccccccccccccccAAAAcccbKK",
    "KKbbcccbdbccccccccccccccccccccAAAAccbbKK",
    "KKbbbccbdbccccccccccccccccccccAAAAcbbbKK",
    "KKBbbbcbdbccccccccccccccccccccAAAAbbbBKK",
    "KKQBbbbbdbccccccccccccccccccccAAAAbbBQKK",
    "KKQQBbbbdbccccccccccccccccccccAAAAbBQQKK",
    "KKQQQBbbdbbbbbbbbbbbbbbbbbbbbbAAAABQQQKK",
    "KKKQQQBbdbbbbbbbbbbbbbbbbbbbbbAAAAQQQKKK",
    ".KKKQQQbbbbbbbbbbbbbbbbbbbbbbbbbBQQQKKK.",
    "..KKKQQQBBBBBBBBBBBBBBBBBBBBBBBBQQQKKK..",
    "...KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK...",
    "....KKKQQQQQQQQQQQQQQQQQQQQQQQQQQKKK....",
    ".....KKKQQQQQQQQQQQQQQQQQQQQQQQQKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const spiral = { x: 0, y: -18, rows: [
    ".........KKKKKKKK..........",
    "......KKKKKKKKKKKKKK.......",
    ".....KKKKKdddddcKKKKK......",
    "....KKKdddnnnnndddcKKKK....",
    "...KKKddnWWnnbbbnddcKKKK...",
    "..KKKdnnWWWnnnnnbbbdccKKK..",
    ".KKKdnnWWWbbbbbbnnbbdccKK..",
    ".KKddnWWWbnnnnnbbbnbbdcKKK.",
    ".KKdnnWWnnbbbbbnnbbnbdccKK.",
    "KKKdnnbnnbbnnnbbnnbnbbccKKK",
    "KKdnnbnnbbnnnnnbbnbbnbdccKK",
    "KKdnnbnnbnnnnannbnnbnbdccKK",
    "KKdnnbnnbnbnaaanbnnbnbdccKK",
    "KKcnnbnbbnbbnanbbnnbnbcccKK",
    "KKcnnbnbbnnbbbbbnnbbnbcccKK",
    "KKDdnbbnbbnnnnnnnbbnbdccDKK",
    "KKKcnnbnnbbnnnnnbbnnbcccKKK",
    ".KKDcnbbnnbbbbbbbnnbbccDKK.",
    ".KKDcnnbbnnnnnnnnnbbcccDKK.",
    ".KKKDcnnbbbnnnnnbbbcccDKKK.",
    "..KKKDDcnnnbbbbbbcccDDKKK..",
    "...KKKDDccnnnnnccccDDKKK...",
    "....KKKDDDDcccccDDDDKKK....",
    ".....KKKDDDDDDDDDDDKKK.....",
    "......KKKKKDDDDDKKKKK......",
    ".......KKKKKKKKKKKKK.......",
    "..........KKKKKKK.........."
  ] };

  const tail = { x: -24, y: -9, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "KKcddddddddddddddddddddddcbbKK............",
    "KKcddWnnddCCCCCddddddddddcbbKK............",
    "KKccdnWnddddddddddddddddddbbKK............",
    "KKbcdnWnddddddddddddddddddcbKK............",
    "KKbcdnnnddddddddddddddddddcbKK............",
    "KKbccnnnccccccccccccccdddccbKKK...........",
    "KKacccnnncccccccccccccdddccbbKK...........",
    "KKacccnnncccccccccccccdddcccbKK...........",
    "KKacccnnncccccccccccccdddcccbKK...........",
    "KKabccnnncccccccccccccddddccbKK...........",
    "KKabccnnnccccccccccccccdddcccKK...........",
    "KKabccnnnccccccccccccccdddcccKKK..........",
    "KKabbcnnnnccccccccccccccdddcccKK..........",
    "KKaabbcnnnccccccccccccccdddcccKKK.........",
    "KKKabbbnnnnccccccccccccccdddcccKKK........",
    ".KKaabbbnnnccccccccccccccdddcccbKKK.......",
    ".KKKabbbnnnnccccccccccccccdddcccbKK.......",
    "..KKaabbbnnnccccccccccccccdddcccbKKKK.....",
    "..KKKabbbnnnnccccccccccbbbbdddbbbbKKKK....",
    "...KKaabbbnnnnbbbbbbbbbbbbbbdddbbbbbKKKK..",
    "...KKKaabbbnnnnbbbbbbbbbbbbbbdddbbbbbKKKK.",
    "....KKKaaabbnnnnbbbbbbbbbbbbbddddbbbbbbKKK",
    ".....KKKaaabbbnnnnbbbbbbbbbbbbddddbbbbbbKK",
    "......KKKaaaabbnnAAAAAAAAAAAAAAAAAAAAbbbKK",
    ".......KKKaaaaaabbbbbbbbbbbbbbbbbbbbbbbaKK",
    "........KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    ".........KKKKKKaaaaaaaaaaaaaaaaaaaaaaKKKKK",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..............KKKKKKKKKKKKKKKKKKKKKKKK...."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(2 * Math.PI * t / 48);
    paint(bolt);
    tilt(spiral, 13, -6, -.24 * wave);
    bend(tail, (_, y) => (y + 7) * .09 * Math.sin(t * Math.PI / 24 - y * .09));
    return canvas;
  };
})();
return clothroll_16bit;
},
function(){
const pearl_16bit = (() => {
  // 真珠　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 56;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#9676be", A: "#d4c8fc",
    C: "#cdefff", W: "#fffefb", F: "#ffdfce", z: "#9dffeb",
    n: "#bdffff", i: "#b49df5", u: "#ffc2dc"
  };

  const gem = { x: -22, y: -22, rows: [
    "..................KKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKSiiiiiSKKKKKKK............",
    "..........KKKKKSiiCCCCCAAAiiiSKKKKK..........",
    ".........KKKKSCCFFFFFuuuCCCAAAiSKKKK.........",
    "........KKKSFCCCCCFFFFFFFuuuCAAAASKKK........",
    "......KKKKCCCCCCCCCCCFFFFFFuuuCAAAiKKK.......",
    ".....KKKKCCCCCCCCCCCCCFFFFFFuuuCAAAAKKK......",
    ".....KKCCCCCCCCCCCCWWWCCFFFFFuuuuAAAAKKK.....",
    "....KKKCCCCCWWWCCFWWWWWCFFFFFFuuuuAAAAKKK....",
    "...KKKCCCCWWWWWWWFFWWWFFFFFFFFFuuuuAAAAKKK...",
    "...KKCCCCWWWWWWWWWFFFFFFFFFFFFFuuuuCAAASKK...",
    "..KKKCCCWWWWWWWWWWWFFFFFFFFFFFFFuuuuAAAAKKK..",
    "..KKCCCCWWWWWWWWWWWFFFFFFFFFFFFFuuuuCAAASKK..",
    ".KKKFCCCWWWWWWWWWWWFFFFFFFFFFFFFFuuuuAAAAKKK.",
    ".KKSFFCCCWWWWWWWWWFFFFFFFFFFFFFFFuuuuAAAASKK.",
    ".KKCFFCCFWWWWWWWWFFFFFFFFFFFFFFFFuuuuCAAASKK.",
    ".KKCFFFCWWWFWWWFFFFFFFFFFFFFFFFFFuuuuCAAAAKK.",
    "KKKCFFFWWWWWFFFFFFFFFFFFFFFFFFFFFuuuuCAAAAKKK",
    "KKSCCFFFWWWFFFFFFFFFFFFFFFFFFFFFuuuuCCAAAASKK",
    "KKSCCFFFFWFFFFFFFFFFFFFFFFFFFFFFuuuuCCAAAASKK",
    "KKSiCCFFFFFFFFFFFFFFFFFFFFFFFFFuuuuCCAAAAASKK",
    "KKSiCCFFFFFFFFFFFFFFFFFFFFFFFFFuuuuCCAAAAiSKK",
    "KKSiCCCFFFFFFFFFFFFFFFFFFFFFFFuuuuCCCAAAAiSKK",
    "KKBiiCCCFFFFFFFFFFFFFFFFFFFFWWWuuCCCAAnnniBKK",
    "KKBSiCCCCFFFFFFFFFFFFFFFFFWWWWWWWCCCAnnnnSBKK",
    "KKKSiiCCCCFFFFFFFFFFFFFFFWWWWWWWWWCAAnnnnSKKK",
    ".KKSiiiCCCCCFFFFFFFFFFFFFuWWWWWWWCAAAnnnnSKK.",
    ".KKBSiiiCCCCCCCCFFFFFuuuCCCCWWWCCAAAnnnnSBKK.",
    ".KKKSiiiiCCCCCCCCCCCCCCCCCCCCCCCAAAAnnnnSKKK.",
    "..KKBiiiiiCCCCCCCCCCCCCCCCCCCCCAAAAnnnnnBKK..",
    "..KKBSiuCCCACCCCCCCCCCCCCCCCCAAAAAWWWWnSBKK..",
    "..KKKBSuCCCiiACCCCCCCCCCCCCAAAAAAAWWWWnBKKK..",
    "...KKKBuuCCCiiAAAACCCCCAAAAAAAAAAWWWWWBKKK...",
    "....KKBBuuCCCCiiiAAAAAAAAAAAAAiWWWWWWBBKK....",
    "....KKKBBuuCCCCiiiiiiAAAAAiiiinWWWWWWBKKK....",
    ".....KKKBBuuCCCCCiiiiiiiiiiinnnWWWWWBKKK.....",
    "......KKKBBuuuCCCCCCiiiiinnWWnnnnnBBKKK......",
    ".......KKKBBCuuuCCCCCCCCnnnnnnnnnBBKKK.......",
    "........KKKKBBCuuuuCCCCCnnnnnnnBBKKKK........",
    ".........KKKKBBBBCuCCCCCnnnnBBBBKKKK.........",
    "...........KKKKKBBBBBBBBBBBBBKKKKK...........",
    "............KKKKKKKKBBBBBKKKKKKKK............",
    "...............KKKKKKKKKKKKKKK...............",
    "...................KKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 28, 1, 1);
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
    const t = frame % 60;
    const gloss = Math.floor(4 * pulse(t, 11, 19, 20, 29));
    paint(gem);
    shine(-10, -10, 3 + gloss);
    if (t > 8 && t < 49) {
      for (let i = 0; i < 15; i++) {
        const a = .23 + (t - 9) * .057 - i * .04;
        if (a < .2 || a > 2.38) continue;
        const x = Math.round(17 * Math.cos(a)), y = Math.round(17 * Math.sin(a));
        disk(x, y, 1, i < 4 ? "W" : i < 9 ? "z" : "u");
      }
    }
    return canvas;
  };
})();
return pearl_16bit;
},
function(){
const fishscale_16bit = (() => {
  // うろこ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 58;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", F: "#fff2cf", L: "#b3ffc0",
    Q: "#1b3367", Z: "#1167a1", X: "#21bfbb", z: "#86f7fc"
  };

  const scale = { x: -22, y: -22, rows: [
    "......................KKKKKKKKKKKKKKK........",
    "..................KKKKKKKKKKKKKKKKKKKKK......",
    "...............KKKKKKKKQQQQQQQQQZZZQKKKKK....",
    ".............KKKKKKQQQQQQQQZZZXXXXZZQQKKKK...",
    "...........KKKKKQQQQQZZZXXXXXXXzzzXZZZQQKKK..",
    ".........KKKKKQQQZZXXXXXXzzzzzzzzXXXXZZQQKK..",
    "........KKKKQQQZZXXXzzzzzzzzzzzXXXFFFLZZQKKK.",
    ".......KKKQQZZXXXXzzzzzzzzzzzzXFFFFWWWZZQQKK.",
    "......KKKQZZXXXXWWzzzzzzzzzzzXLFFFFWWWXZQQKKK",
    ".....KKKQZZXXWWWzzzzzzzzzzzLLLLLLLLLLXXZZQQKK",
    ".....KKQZZXXWWzzzzzzzzzzLLLLLLLZZLLLLXXZZQQKK",
    "....KKKQZXzWWWzzzzzzzzLLLLLLLZZZZLLLXXXZZQQKK",
    "...KKKQZXWWWWzzzzzzzzzLLLLZZZLZZZLLLXXXZZQQKK",
    "..KKKQZZWWWWzzzzzzzzzzLLZZLLZZZZZLLXXXZZZQQKK",
    "..KKQZZZWWzzzzzzzzzzXZZZLLLZLZLZZLLXXXzZQQKKK",
    "..KKQZzXzzzzzzzzzzzzZXLLLLZLLZLZZLLXXzzZQQKK.",
    ".KKKQZzzzzWWzzzzZZZzXXLLLZLLZLLZZLXXXzZZQQKK.",
    ".KKQZZzzzzzzzZZZXXXzzLLLZLLZLLZLZLXXzzZQQQKK.",
    ".KKQZXzzzzzZzzXXXXXZzzZZLLLZLLZLZXXzzZZzzQKK.",
    ".KKQZXzXZZZXZzXXXXXXZzzLLLZLLLZLZXzzZZZzZQKK.",
    "KKKQXXzZXXXXXzXXXXXXZZZzzzLLLLZzzzZZXZQzQKKK.",
    "KKQZZZzzXXXXXZzXXXXZXLLZZzzzzzzzZZXXZZzZQKK..",
    "KKQZXXZzXXXXXXzzXXZLLLLLZZZZZZZZXZXXZzzzZKK..",
    "KKQZZXXzXXXXXXZzzZLLLLLZLLLLLZXXXZXXzzZzQKK..",
    "KKQQZXXzzXXXXXXZzzLLLLZLLLLLLZXXXZXzzZzzQKK..",
    "KKQQZXXZzXXXXXZLZzzLLLZLLLLXZXXXXZzzZQzZKKK..",
    "KKKQZXXXzzXXXZXXXZzzzZLLLXXXZXXXzzzZQzzQKK...",
    ".KKQQZXXZzzXZXXXXXZZzzzXXXXXZXzzzZZZzzZKKK...",
    ".KKQQZXXXZzZXXXXXXXXZZZzzzzzzzZZZZZQzZQKK....",
    ".KKQQZZXXZZzXXXXXXXZXXZZZZZZZZXXZZZzZQKKK....",
    ".KKKQZZZZXXZzzXXXXZXXXXXXXXZXXXZZzzZQQKK.....",
    "..KKQQZZZXXXZzzXXXZXXXXXXXXZXXZZzzZQQKKK.....",
    "..KKQQZZZZZXXZzzzZXXXXXXXXXZZZzzzZQQQKK......",
    "..KKKQQZZZZZXXZZzzzzXXXXXXZzzzzZZQQQKKK......",
    "...KKKQQQZZZZXXXZZZzzzzzzzzzZZZQQQQKKK.......",
    "....KKQQQQZZZZZZZZXZZZZZZZZZZQQQQQKKK........",
    "....KKKQQQQZZZZZZZZZZZZZZZZZXQQQQKKK.........",
    ".....KKKQQQQQZZZZZZZZZZZZZXXQQQQKKK..........",
    "......KKKQQQQQQQZZZZZZQQXXQQQQQKKK...........",
    ".......KKKKQQQQQQXXXXXXXQQQQQKKKK............",
    "........KKKKKQQQQQQQQQQQQQQKKKKK.............",
    "..........KKKKKQQQQQQQQQQKKKKK...............",
    "............KKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 29, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const turn = Math.sin(t * Math.PI / 27);
    const flash = Math.round(1.7 * t) - 40;
    bend(scale, (_, y) => .092 * turn * y);
    scale.rows.forEach((row, j) => {
      const y = scale.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = scale.x + i, c = row[i];
        if (!"XzLZ".includes(c) || Math.abs(x - .45 * y - flash) > 3) continue;
        dot(x + Math.round(.092 * turn * y), y, c === "Z" ? "X" : c === "X" ? "L" : "W");
      }
    });
    return canvas;
  };
})();
return fishscale_16bit;
},
function(){
const fang_16bit = (() => {
  // 牙　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    T: "#f59330", I: "#ffcf78", F: "#fff2c8", y: "#ba7746"
  };

  const tooth = { x: -20, y: -24, rows: [
    "..........KKKKKKKKK.........................",
    ".....KKKKKKKKKKKKKKKKKK.....................",
    "....KKKKKKKTTTTTTTKKKKKKK...................",
    "...KKKHTTTIIIIITTTTTTTKKKK..................",
    "..KKKTIIIIIIIIIIIIITTTTTKKK.................",
    ".KKKTIIIIIIIIJJJJJIITTTTTKKK................",
    "KKKTIIIIIIJJJJHHHHHJJTTTTTKKK...............",
    "KKHTTIIIIJJJHHHHHHHHHJTTTTHKKK..............",
    "KKHTTTIIIIJJJJHHHHHJJTTTTTHHKK..............",
    "KKHHTITTTTIIIJJJJJTTTTTTTHHHKK..............",
    "KKHHHITTTTTTTTTTTTTTTTTTHHJKKK..............",
    "KKHHHIHTTTTTJTTTTTTTHTHHHJHKK...............",
    "KKHIIJJHHTHTJTTTTTHHHHIJyyHKK...............",
    "KKHIIFFFJTJHJHHHHHIHIIIyyyKKK...............",
    "KKKIIFWWWTFFFJFFFFIHIIIyyyKK................",
    ".KKHIFWWWWWWFJFFFFHIIIIyyyKK................",
    ".KKHIFWWWWWWFJFFFFHIIIIyyyKK................",
    ".KKHIFFWWWWWWJFFFFIIIIIyyyKK................",
    ".KKHIIFWWWWWWFFFFFFIIIyyyKKK................",
    ".KKHHIFWWWWWWFFFFFFIIIyyyKK.................",
    ".KKHHIIWWWWWWFFFFFFIIIyyyKK.................",
    ".KKKHIIFWWWWWWFFFFFIIIyyyKK.................",
    "..KKHHIFWWWWWWFFFFFIIIyyyKK.................",
    "..KKKHIIWWWWWWFFFFFIIIyyyKKK................",
    "...KKHHIFWWWWWWFFFFFIIIyyyKK................",
    "...KKHHIIFWWWWWFFFFFIIIyyyKK................",
    "...KKKHHIFFWWWWWFFFFIIIyyyKK................",
    "....KKHHIIFFWWWWFFFFIIIyyyKKK...............",
    "....KKKHHIIFFWWWWFFFFIIIyyyKK...............",
    ".....KKHHIIIFFFWWFFFFIIIyyyKKK..............",
    ".....KKKHHIIFFFFFWFFFFIIIyyyKK..............",
    "......KKKHHIIFFFFFFFFFFIIyyyKKK.............",
    ".......KKHHHIIFFFWWFFFFIIIyyyKKK............",
    ".......KKKHHHyIFFWWWWFFFIIIyyyKKK...........",
    "........KKKHHHyIIFWWWWFFFIIyyyyKK...........",
    ".........KKKHHHyIIFFWWWWFFIIyyyKKK..........",
    "..........KKHHHyyyIFFWWWWFIIIyyyKKK.........",
    "..........KKKHHHyyyIIFFWWFFIIyyyyKKK........",
    "...........KKKHHHyyyyIIFFFFFIIyyyHKKKK......",
    "............KKKKHHHyyyyIIFFFFIIIyyHKKKK.....",
    ".............KKKKHHHHyyyyIIIFFIIIyyyHKKKK...",
    "...............KKKKHHHHyyyyIIIIIIIyyyHKKKK..",
    "................KKKKHHHHHyyyyyIIIIIIyyHHKKK.",
    "..................KKKKHHHHHyyyyyyyIIIyyyHKKK",
    "...................KKKKKKHHHHHHHHHyyyyyyyHKK",
    ".....................KKKKKKKKHHHHHHHHHHHHHKK",
    "........................KKKKKKKKKKKKKKKKKKKK",
    "............................KKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 30, 1, 1);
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
    const t = frame % 48;
    const rock = pulse(t, 3, 14, 18, 33);
    tilt(tooth, 0, 0, -.11 * rock);
    if (t > 8 && t < 26) {
      const u = (t - 8) / 18;
      shine(Math.round(-14 + 30 * u * u), Math.round(-8 + u * 27), 1 + Math.round(2 * Math.sin(Math.PI * u)));
    }
    return canvas;
  };
})();
return fang_16bit;
},
function(){
const antler_16bit = (() => {
  // 鹿の角　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588"
  };

  const horn = { x: -25, y: -25, rows: [
    "...............................KKK.................",
    "................KKK...........KKKKK................",
    "...............KKKKK.........KKKHKK................",
    "...............KKHKKK.......KKKHIKK................",
    "..............KKKIHKKK......KKHIIKK................",
    "..............KKHIIHKK......KKHIIKKK...............",
    "..............KKHIIHKK......KKHIIHKK...............",
    ".............KKKHIIIKK.....KKKHIIHKK.......KKKK....",
    ".............KKHIIIIKK.....KKHIIIHKK......KKKKKKKK.",
    ".............KKHIIIIKKK....KKHIIIHKK.....KKKHHKKKKK",
    ".............KKHIIIIHKK....KKHIIHHKK....KKKHHHHIHKK",
    ".............KKHIIIIHKK...KKKOIOHHKK...KKKHHHIIHKKK",
    ".............KKHOIIIHKK...KKHOOOHKKK..KKKHHHIIIHKK.",
    ".............KKHOOIIHKK..KKKHOOOHKK.KKKKHHHIIIHKKK.",
    ".............KKHHOOIHKK..KKHOOOOHKKKKKKHHIIIIHHKK..",
    "......KKK....KKHHOOOHKKKKKKHOOOHHKKKKHHHIIIIIHKKK..",
    ".....KKKKK...KKHHOOOHHKKKKHHOOOHKKKHHHOOOOIIHHKK...",
    "....KKKHKK...KKHHOOOHHKKKKHOOOOHKHHHOOOOOOHHHKKK...",
    "...KKKHTKK...KKHHOOOOHHKHHHOOOOHHOOOOOOOHHHHKKK....",
    "...KKHITKK..KKKHOOOOOOHHHOOOOOHOOOOOOOHHHHKKKK.....",
    "..KKKHITKK..KKHHOOOOOOHOOOOOOOOOOOOOHHHHHKKKKKKK...",
    "..KKHHITKK.KKKHHOOOOOOOOTOOOOOOOOOHHHHHKHHHHKKKKK..",
    "..KKHITTKK.KKHHOOOOOOOTTOOOOOOOHHHHHHHHHHHTIIIHKK..",
    ".KKKHITTKKKKKHHOOIIOTTOOOOOOTTTTHHHHHHTIIIIHHHKKK..",
    ".KKHTTTHKKKKHHOOIITTOOOOOOOHHTTTTTTTTTTTTHHHHKKK...",
    ".KKHTTTHKKKHHOOITTOOOOOOHHHHHHHTTTTTTTHHHHHKKKK....",
    ".KKHTTTHKKKHOOIIIOOOOOHHHHHHHHHHHTTHHHHHHHKKKK.....",
    ".KKHTTTHKKHOOIIIOOOOHHHHHHHHHHHHHHHHHHHHKKKK.......",
    ".KKHHTTHHHHOOIIOOOOHHKKKKKKKHHHHHHHHHHKKKKK........",
    ".KKHHTTTHHOOIIIOOHHKKKKKKKKKKKKKKKKKKKKKK..........",
    ".KKHHTTTTOOIIIOOHHKKKK.....KKKKKKKKKKKK............",
    ".KKHHTTTTTIIIOOHHKKK...............................",
    ".KKKHTTTTIIIOJHHKKK................................",
    "..KKHHTTOIIOJHHKKK.................................",
    "..KKKHHOOOOOJHHKK..................................",
    "...KKKHOOOOJHHKKK..................................",
    "....KKHOOOOJHHKK...................................",
    "...KKKOOOOJOHKKK...................................",
    "...KKHOOOOJHHKK....................................",
    "..KKKHOOOJOHKKK....................................",
    "..KKTIIIOOOHKKK....................................",
    "..KKTIIHTTTHKKKK...................................",
    ".KKKHHTHTTTTTTKK...................................",
    ".KKHHHTHTTTTTTKK...................................",
    "KKKHTTTHTTTTTHKKK..................................",
    "KKHTTTTTTTTTTTHKK..................................",
    "KKKHTTTTTTTTTHKKK..................................",
    ".KKKHHTTTTTHHKKK...................................",
    "..KKKKHHHHHKKKK....................................",
    "...KKKKKKKKKKK.....................................",
    ".....KKKKKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    bend(horn, (_, y) => .055 * sway * (18 - y));
    for (const [x, y, beat] of [[-19, -5, 10], [-8, -18, 16], [6, -19, 22], [19, -12, 28], [16, -2, 34]]) {
      const a = pulse(t, beat - 4, beat, beat + 1, beat + 5);
      if (a > 0) shine(x + Math.round(.055 * sway * (18 - y)), y, Math.round(a * 2));
    }
    return canvas;
  };
})();
return antler_16bit;
},
function(){
const spiderweb_16bit = (() => {
  // クモの巣　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#282147", B: "#485184", S: "#778fbf",
    A: "#8da5d2", C: "#c7ddff", W: "#ffffff", z: "#33e6ff"
  };

  const silk = { x: -25, y: -25, rows: [
    ".........................K.........................",
    "........................KCK........................",
    ".......................KCCCK.......................",
    "......................KCCCCCK......................",
    ".....................KCCKCKCCK.....................",
    "...................KKCCKKCKKCCKK...................",
    ".................KKCCKK.KCK.KKCCKK.................",
    "........KKKKKKKKKCCCK...KCK...KCCCKKKKKKKKK........",
    ".......KCCCCCCCCCKKK....KCK....KKKCCCCCCCCCK.......",
    ".......KBCKKKKKKK......KACAK......KKKKKKKCBK.......",
    ".......KCBCK.........KKAACAAKK.........KCBCK.......",
    ".......KCKBCK......KKAAAKCKAAAKK......KCBKCK.......",
    ".......KCK.BCKKKKKKAAAKKKCKKKAAAKKKKKKCB.KCK.......",
    ".......KCK..BCAAAAAKKK..KCK..KKKAAAAACB..KCK.......",
    ".......KCK..KBCKKKK.....KCK.....KKKKCBK..KCK.......",
    ".......KCK..KABCK.......KCK.......KCBAK..KCK.......",
    ".......KCK..KAKBCK.....KACAK.....KCBKAK..KCK.......",
    "......KCK...KAK.BCKKKKKAACAAKKKKKCB.KAK...KCK......",
    "......KCK...KAK..BCAAAAAKCKAAAAACB..KAK...KCK......",
    ".....KCCK..KAK...KBCKKKKKCKKKKKCBK...KAK..KCCK.....",
    ".....KCK...KAK...KABCK..KCK..KCBAK...KAK...KCK.....",
    "....KCK...KAAK...KAKSCK.KCK.KCSKAK...KAAK...KCK....",
    "...KCCK...KAK....KAK.BCKKCKKCB.KAK....KAK...KCCK...",
    "..KCCK...KAAK...KAAK..BCKAKCB..KAAK...KAAK...KCCK..",
    ".KCCKKKKKAAKKKKKAAKKKKKKAWAKKKKKKAAKKKKKAAKKKKKCCK.",
    "KCCCCCCCCCCCCCCCCCCCCCCAWWWACCCCCCCCCCCCCCCCCCCCCCK",
    ".DCCDDDDDAADDDDDAADDDDDDAWADDDDDDAADDDDDAADDDDDCCD.",
    "..DCCD...DAAD...DAAD..BCDADCB..DAAD...DAAD...DCCD..",
    "...DCCD...DAD....DAD.BCDDCDDCB.DAD....DAD...DCCD...",
    "....DCD...DAAD...DADSCD.DCD.DCSDAD...DAAD...DCD....",
    ".....DCD...DAD...DABCD..DCD..DCBAD...DAD...DCD.....",
    ".....DCCD..DAD...DBCDDDDDCDDDDDCBD...DAD..DCCD.....",
    "......DCD...DAD..BCAAAAADCDAAAAACB..DAD...DCD......",
    "......DCD...DAD.BCDDDDDAACAADDDDDCB.DAD...DCD......",
    ".......DCD..DADBCD.....DACAD.....DCBDAD..DCD.......",
    ".......DCD..DABCD.......DCD.......DCBAD..DCD.......",
    ".......DCD..DBCDDDD.....DCD.....DDDDCBD..DCD.......",
    ".......DCD..BCAAAAADDD..DCD..DDDAAAAACB..DCD.......",
    ".......DCD.BCDDDDDDAAADDDCDDDAAADDDDDDCB.DCD.......",
    ".......DCDBCD......DDAAADCDAAADD......DCBDCD.......",
    ".......DCBCD.........DDAACAADD.........DCBCD.......",
    ".......DBCDDDDDDD......DACAD......DDDDDDDCBD.......",
    ".......DCCCCCCCCCDDD....DCD....DDDCCCCCCCCCD.......",
    "........DDDDDDDDDCCCD...DCD...DCCCDDDDDDDDD........",
    ".................DDCCDD.DCD.DDCCDD.................",
    "...................DDCCDDCDDCCDD...................",
    ".....................DCCDCDCCD.....................",
    "......................DCCCCCD......................",
    ".......................DCCCD.......................",
    "........................DCD........................",
    ".........................D........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sway = pulse(t, 3, 15, 16, 28) - .38 * pulse(t, 26, 33, 34, 43);
    silk.rows.forEach((row, j) => {
      const y = silk.y + j;
      const dx = Math.round(3 * sway * (1 - Math.abs(y) / 25));
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        const x = silk.x + i;
        if (t > 18 && (c === "C" || c === "A") && Math.abs(x + y - 3 * t + 99) <= 3) c = "z";
        dot(x + dx, y, c);
      }
    });
    return canvas;
  };
})();
return spiderweb_16bit;
},
function(){
const birdnest_16bit = (() => {
  // 鳥の巣　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", I: "#ffd588"
  };

  const bowl = { x: -25, y: -17, rows: [
    "..................KKKKKKKKKKKKK....................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKKKKTTTTTTTTTTTKKKKKKKKKKK..........",
    "......KKKKKKKTTTTTTTIIITTTTTTTTTTTTTJKKKKKK........",
    "....KKKKKTTTTTTTIIJJJJHHHHHHIIITTTTTTHTTKKKKK......",
    "...KKKKTTTTTIJJJJIIIIJjjjjjjjjjOOOIIITHTTTKKKKK....",
    "..KKKTTJJJJJJIIIIJJjjjjjHHHHHHjOOOOOOIIHTTTTKKKK...",
    ".KKKJJJJJJJJJJjjHHHHHHHHDDDDDDDjjOOOOOOjHTTTTJKKK..",
    "KKKTJJJJTHHjjjHHjDDDDDDDDDDDDDDDDDDDOOOOOHTTTTJKK..",
    "KKTTTTTTHHHjHHjDDDDDDDDDDDDDDDDDDDDDDDOOOOHOOTTKKK.",
    "KKTTTTTTHHjjjjDDDDDDDDDDDDDDDDDDDDDJJJJJJOOHOOIIKKK",
    "KKTTTTTTOOHjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjHTIIIIHKK",
    "KKHTTTTTTHOOOODDDDDDDDDDDDDDDDDDDDDDDDDjjjTIIIIOHKK",
    "KKKHTTTTTTTHHjOOOOOOOOODDDDDDDDDDDDDDDjjHIIIIOOOKKK",
    ".KKHOOTTTTTTTHHHjDDDDDDOOOOOOODDDDDDTTTTIIIIOOJHKK.",
    ".KKHOOOOJITTTTTHHHHHHHDDDDDDDDDTTTTTTTTTIIOOHHHHKK.",
    ".KKHHOOOOOTITTTTTITTTHHHHTTTTTTTTTTTTIIIIHHHHHHHKK.",
    ".KKKHHJOOOOODTTTTIIIIITTTTTTTTTTTOIIOIIHHHHHHHHKKK.",
    "..KKHHJJOOOOOODDDIIIIITTTTTTTTOOIIOOHHHHHHHHHHHKK..",
    "..KKHHHJOOOOOOOOJDDDDIIIIIIIOIIIOOHHHHHHHHHHHOHKK..",
    "..KKHHHHJJHHOOOOTTTTHDDDIOIIIOOHHHHHHHHHHHHOOHOKK..",
    "..KKKHHHJJJJHHOTTTTTTTTOIIOOOHHHHHJHHHTTTHOOHOKKK..",
    "...KKHHHHJTJJJHHOOOTOOIIOOHHHHHHDHTTTTTTTOOHTHKK...",
    "...KKKHHHJJTJJJHHHOOOOOOHHHHHHTTTTTTTTTOOTHHHKKK...",
    "....KKKHHHHHTJJJOOOOOHHHHHHTTTTTTTTTHOOTTHHHKKK....",
    ".....KKKHHHHJJJJOOOHHHHHHTTTTTTTTTTTTTTHHHHKKK.....",
    "......KKHHJJHHJJJHHHHHTTTTTTHOOOOOTTTTHHHKKKK......",
    "......KKKHJJJHHHTHHHTTTTHHHHHHHHTTOOOOHHKKKK.......",
    ".......KKKHHHHTTHTTTTHHHHHHHHHTTOOOOOOHKKK.........",
    "........KKKKHIIIIHHJJJJJJJJJJJJJJJJJHKKKK..........",
    ".........KKKKKHHHHIHHIIHHHHHHOOHHHHKKKKK...........",
    "...........KKKKKHHHHHHHHHHHHHHHHHKKKKK.............",
    ".............KKKKKHHHHHHHHHHHHHKKKKK...............",
    "...............KKKKKKKKKKKKKKKKKKK.................",
    ".................KKKKKKKKKKKKKKK..................."
  ] };

  const grass = { x: -25, y: -17, rows: [
    ".....K........",
    "....KOK.......",
    "....KOK.......",
    ".....KOK......",
    ".....KOK......",
    "......KOK.....",
    "..KK..KOK.....",
    ".KJJK.KOK.....",
    ".KJTJK.KOK....",
    "..KJTJKKOK....",
    "...KJTK.KOK...",
    ".KKKJJTKKOK...",
    "KIIKKJJTKK....",
    ".KKIIIJJTK....",
    "...KKKIIITK...",
    "......KJJIIK..",
    ".......KJJJTK.",
    "........KJJKTK",
    ".........KK.K."
  ] };

  const straw = { x: 12, y: -17, rows: [
    ".......K.......",
    "......KHK......",
    "......KHK......",
    "......KHK.KK...",
    "......KHKKOOK..",
    "......KHKOIOK..",
    "......KHKIOK...",
    "......KHOIOK...",
    "......KHIOK....",
    "......KHIOK....",
    "......KIOK.....",
    ".....KIOOK.....",
    ".....KIOK...KK.",
    "....KIOOK.KKTTK",
    "...KIOOKKKTTTTK",
    "...KIOKKTTTTTK.",
    "..KIOOTTTTTKK..",
    "..KIOTTTTKK....",
    ".KIOOTTKK......",
    ".KOOTKK........",
    "KOOOK..........",
    "KOOK...........",
    ".KK............"
  ] };

  const fiber = { x: -16, y: -2, rows: [
    "......................III..........",
    "................IIIIII............T",
    "............IIII............O...TT.",
    "..........................OO...T...",
    ".........................O....T....",
    "........................O...TT.....",
    "II....................OO...T.......",
    "..III................O...TT........",
    ".....III...........OO...T..........",
    "........III.......O...TT...........",
    "...........II....O...T.............",
    "...............OO...T..............",
    "..............O...TT...............",
    ".................T................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);
    paint(bowl);
    tilt(grass, -14, -1, .22 * wind);
    tilt(straw, 14, 1, .18 * Math.sin((t - 6) * Math.PI / 26));
    paint(fiber, Math.round(wind));
    return canvas;
  };
})();
return birdnest_16bit;
},
function(){
const beehive_16bit = (() => {
  // ハチの巣　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#863125", O: "#ce5b16",
    T: "#ee8e16", G: "#ffbc22", Y: "#fff393", I: "#ffda56",
    F: "#fff1c0"
  };

  const nest = { x: -23, y: -25, rows: [
    "....................KKKKKKK....................",
    ".................KKKKKKKKKKKKK.................",
    "................KKKKKTTTTTKKKKK................",
    "..............KKKKTTGGGTTTTTTKKKK..............",
    "............KKKKKTGGOOOOOOOTTTKKKKK............",
    "..........KKKKKOOOTTTTTTTOOOOOOOKKKKK..........",
    ".........KKKKOTTTGGGGGGGTTTTTOOOOOKKKK.........",
    "........KKKTTGGGGGGGGGGGGGGGTTTTOOOOKKK........",
    ".......KKKTGGGGYYYGGGGGGGGGGGGTTTOOOOKKK.......",
    "......KKKTGGGYYFFFYYGGGGGGGGGGGTTTOOOOKKK......",
    "......KKTGGGYFFFFFYYYGGGGGGGGGGGTTTOOOOKK......",
    "......KKTGGGGFFFYYYYGGGGGGGGGGGGTTTOOOOKK......",
    "......KKTGGGGGGYYYGGGGGGGGGGGGGGTTTOOOOKK......",
    "......KKHTGGGGGGGGGGGGGGGGGGGGGTTTOOOOHKK......",
    "....KKKKKHTGGGGGGGGGGGGGGIIIIGTTTOOOOHKKKKK....",
    "...KKKKOTTHTTGGGGGGGGIIIIGGGTTTTOOOOHOOOKKKK...",
    "..KKKOTGGGGHHOTTTGGGGGGGTTTTTOOOOOHHTOOOOOKKK..",
    ".KKKTGGGFFFFYHHOOOTTTTTTTOOOOOOOHHGGTTTOOOOKKK.",
    ".KKTTGGGFFFFYYYHHHHHOOOOOOOHTYYYTGGGTTTTOOOOKK.",
    ".KKTGGGGGGYYYYYYYGGGHHHHHHYYYHHHYYYGGTTTOOOOKK.",
    ".KKTTGGGGGGGYYYGGGGGGGGGTYHHHHHHHHHYTTTTOOOOKK.",
    ".KKHTGGGGGGGGGGGGGGGGGGTYHHHHKKKHHHHYTTOOOOHKK.",
    ".KKKHOTGGGGGGGGGGGGGGGGYHHHKKKKKKKHHHYOOOOHKKK.",
    "..KKKHHOTTGGGGGGGGGGGITYHHKKKKKKKKKHHYTOHHKKK..",
    ".KKKOTGHHOOTTTTTGGGGGGTYHKKKKKKKKKKKHYTHOOOKKK.",
    "KKKTTGGFFFFHOOOOOTTTTTYHHKKKKKKKKKKKHHYTOOOOKKK",
    "KKOTGGGFFFFYHHHHHHHOOTYHKKKKKKKKKKKKKHYTOOOOOKK",
    "KKTGGGGGGGYYYYYYYGGHHTYHKKKKKKKKKKKKKHYTTOOOOKK",
    "KKOTGGGGGGGGYYYGGGGGGTTYKKKKKKKKKKKKKYTTOOOOOKK",
    "KKHTTGGGGGGGGGGGGGGGGTTYHKKKKKDDDKKKHYTTOOOOHKK",
    "KKKHOTGGGGGGGGGGGGGGGGTYHKKKDDDDDDDKHYTOOOOHKKK",
    ".KKKHHOTTGGGGGGGGGGGGITTYHKDDDDDDDDDYTTOOHHKKK.",
    "..KKKKHHOOTTTTTTGGGGGGGTTYHKDDDDDDDYTTOHHKKKK..",
    "...KKTTGHHFFFOOOTTTTTTTTTTYYYKDDDYYTTTHOOOKK...",
    "...KKTGGGGFFFHHHHHOOOOOOTTTTTYYYTTTTTTOOOOKK...",
    "...KKTTGGGGGGYYYGGHHHHHHHHTTTTTTTTTTTTOOOOKK...",
    "...KKHTGGGGGGGGGGGGGGGGGGGGGTTTTTGTTTOOOOHKK...",
    "...KKKHTTGGGGGGGGGGGGGGGGIIIIGGGTTTTOOOOHKKK...",
    "....KKKHOTTGGGGGGGGGGIIIIGGGGGTTTTOOOOOHKKK....",
    ".....KKKHHOOTTTTGGGGGGGGGTTTTTTOOOOOOHHKKK.....",
    "......KKKKHHHOOOOTTTTTTTTTOOOOOOOOHHHKKKK......",
    ".......KKKKOOHHHHHHOOOOOOOOOHHHHHHHHKKKK.......",
    ".........KKHOOGGGGGHHHHHHHHHGOOOOHHHKK.........",
    ".........KKKHOOOGGGGGGGGGGGOOOOOHHHKKK.........",
    "..........KKKHHOOOOGGGGGOOOOOOHHHHKKK..........",
    "...........KKKHHHHHOOOOOOOHHHHHHHKKK...........",
    "............KKKKHHHHHHHHHHHHHHHKKKK............",
    ".............KKKKKKKHHHHHHHKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const wind = 2 * Math.PI * t / 56;
    bend(nest, (_, y) => .085 * (y + 23) * Math.sin(wind - Math.max(0, y) * .018));
    return canvas;
  };
})();
return beehive_16bit;
}
]);
