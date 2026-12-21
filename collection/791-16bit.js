window.pixelBatch("791-16bit",[
function(){
const bruleechef_16bit = (() => {
  // ブリュレの菓子職人　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce", z: "#9cffe7",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    s: "#f39964", t: "#ffdab3"
  };

  const chef = { x: -3, y: -5, rows: [
    "................KKKKK................",
    "..............KKHHHHHKK..............",
    ".............KJJJJJJJHHK.............",
    "......KKKKK.KJOOOOOJJJHHK.KKKKK......",
    "....KKHHHHHKJOOOOOOOJJJHHKHHHHHKK....",
    "...KHJJJJJHJOOOTTOOOOJJJHJJJJJHHHK...",
    "..KJJJJJJJJJJTTTTOOOJJJJJJJJJJJJHHK..",
    ".KJJJJJJJJJJTTTTOOOJJJJJJJJJJJJJJHjK.",
    ".KJJJJJJJJjJTTJJJJJJJJJJJJJJJJJJJHHK.",
    "KJJJJJJJJJjJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KJJJJJJJJJJjJJJJJJJJJJJJJJJJJJJJJJHjK",
    "KJJJJJJJJJJjjJJJJJJJJJJJJJJJJJJJJJHjK",
    "KjJJJJJJJJJJjjJJJJJJJjJJJJJJJJJJJHHjK",
    ".KJJJJJJJJJJJjJJHHHHHjJJJJJJJJJJJHjK.",
    ".KjJJJJJHHHHHHJJJHHHHHHHHHHHHHJJHHjK.",
    ".KjjHJJJHHHHHHHJJHHHHHHHHHHHHHHHHjjK.",
    "..KjjjHHHHHHHHHJJHHHHHHHHHHHHHHjjjK..",
    "...KjjjjHHHHHHHHHHHHHHHHHHHHHHjjjK...",
    "....KjHjjjJJJJJJJJJJJJJJJJJjjjHjK....",
    "....KHjGGGGGGGGGGGGGGGGGGGGGGGGK.....",
    "...KHHjGGGGGGGGGGGGGGGGGGGGGGGGK.....",
    "...KHjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KHHjjjjjjjjjjjjjjjjtjjjjjttjjjK....",
    "..KHHjjjjtttjjtjjKKKttttjjttKKtjjK...",
    "..KHHHjjtttttjtjKKWWKttttttKWWKtsK...",
    "..KHHHjjtttttttjKKWWKttttttKWWKttK...",
    "..KHHHjHtttttHttKKKKKttttttKKKKttK...",
    "...KHHjHtttttHttKKKKKttttttKHHKttK...",
    "...KHHHHtttttHttKHHHKtttttttKKttsK...",
    "....KHHHHtttHtPPPKKKttttttttttttK....",
    "....KHHHHHHHHPPPPPttttttttttPPPPK....",
    ".....KHHHHHHttPPPttttHtttHttPPPPK....",
    "......KHHHHsstttttttttHHHtttttKK.....",
    ".......KHAAAsstttttttttttttttSK......",
    "......KCCCCCAAsstttttttttttsAASK.....",
    ".....KWWWWWCCAAsssstttttssCCCCCAK....",
    "....KCWWWWWCCCAAHHsssssECWWWWWCAAK...",
    "....KWWWWWWWCCAAMMMMMMMCCWWWWWCCAK...",
    "...KCCWWWWWCCCCAWWWBBWWCCWWWWWCCASK..",
    "...KCCWWWWWCCCCASWWBBWWCCCCCCCCCASK..",
    "...KCCCCCCCCCCCASWWBBWDSCCCCCCCAASK..",
    "...KSCCCCCCCCCAASWWBBWDDCCCCCCCASK...",
    "....KCCCCCCCCCAAWWWBBWWWSSSAAASSSK...",
    "....KSCCCCCCCAASWWWBBWWWWSSSSSSSK....",
    "....KSSCCCCCAASSWWWBBWWWWWWSSSSBK....",
    ".....KSSSAAASSSWWWWBBWDDWWWAAASBK....",
    "......KSSSSSSSWWWWWBBWDDWWWAAASBK....",
    ".......KBSSSWWWWWWWBBWWWWWWAAASBK....",
    ".......KBSAWWWWWWWWBBWWWWWWAASSBK....",
    "........KBSWWWWWWWWBBWWWWWWASSBHK....",
    ".......KHJBWWWWWWWWBBWWWWWWSSBJHHK...",
    "......KDJJJBSSSSSSSSSSSSSSSSBJJJHDK..",
    "......KDJJJJBBBBBBBBBBBBBBBBJJJJHDK..",
    "......KDJJJJJJJJHDKKKDJJJJJJJJJJHDK..",
    "......KDJJJJJJJJHDK.KDJJJJJJJJJJHDK..",
    "......KDHJJJJJJHHDK.KDHJJJJJJJJHHDK..",
    ".......KDHHHHHHHDK...KDHHHHHHHHHDK...",
    "........KDDDDDDDK.....KDDDDDDDDDK....",
    ".........KKKKKKK.......KKKKKKKKK....."
  ] };

  const torch = { x: 9, y: 24, rows: [
    "...........KKKKK..............",
    "..........KMRRRMK.............",
    ".........KKMRRRMKKKK..........",
    "........KBBMMMMMBBDDKKK.......",
    ".......KBAAMMMMMAAWWSSDKKKK...",
    "......KDSSSSSSSSSSSSWWSSDDDKK.",
    "......KDSSSSSSSSSDSSSSWWSSDDDK",
    "....KKKDBSSSSSSSSDDDSSSSWWSSDK",
    "..KKtttssBBBBBBBBDDDDDSSSSSSK.",
    ".KtFFFFFtsDDDDDDDDDDDDDDSSSSK.",
    "KttFFFFFttsdccccbaKKDDDDDDDK..",
    "KttFFFFFttsHccccbaK.KKDDDDDK..",
    "KtttttttttsHccccbaK...KKDDK...",
    "KHtttttttsHHccccbaK.....KK....",
    ".KHHtttssHHdccccbaK...........",
    "..KHHHHHHHddccccbaK...........",
    "...KKHHHacddccccbaK...........",
    ".....KKKacddccccbaK...........",
    ".......KabcccccbbaK...........",
    "........KabbbbbbaK............",
    ".........KaaaaaaK.............",
    "..........KKKKKK.............."
  ] };

  const dish = { x: 26, y: 35, rows: [
    "...........KKKKKKK...........",
    "......KKKKKWWWWWWWKKKKK......",
    "....KKWWWWIIIIIIIIIWWWWKK....",
    "..KKWWIIIIIIIIIIIIIIIIIWWKK..",
    ".KWWIIIIIIIIIIIIIIIIIIIIIWWK.",
    ".KWIIIIIIIIIIIIIIIIIIIIIIIWK.",
    "KWWGIIIIIIIIIIIIIIIIIIIIIGWWK",
    "KBWWGGIIIIIIIIIIIIIIIIIGGWWBK",
    "KBWWWGGGGGIIIIIIIIIGGGGGWWWBK",
    ".KBBWWWGGGGGGGGGGGGGGGWWWBBK.",
    ".KBCBBWWWWWGGGGGGGWWWWWBBCBK.",
    ".KBCCCBBBBBWWWWWWWBBBBBCCCBK.",
    ".KBCCCWWWCCBBBBBBBCCSSCCCCBK.",
    "..KBCCWWWCCWWWCCCCCCSSCCCBK..",
    "..KBCCWWWCCWWWCCCCCCSSCCCBK..",
    "...KBCCCCCCWWWCCCCCCCCCCBK...",
    "....KBCCCCCCCCCCCCCCCCBBK....",
    ".....KBBBBBBBBBBBBBBBBKK.....",
    "......KKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const heat = pulse(k, 6, 12, 42, 48);
    const scan = pulse(k, 10, 42, 59, 70);
    const x = Math.round(11 * scan) - 4;
    paint(chef);
    stroke(7, 36, 14 + x, 36, 7, "S");
    stroke(7, 35, 14 + x, 35, 5, "W");
    paint(torch, x, 1);
    paint(dish);
    for (let i = -10; i <= Math.floor(21 * scan) - 10; i++) {
      const h = Math.round(2.8 * Math.sqrt(1 - i * i / 114));
      for (let j = -h; j <= h; j++) {
        const color = (i * i + j * j) % 5 === 0 ? "J" : j > 1 ? "O" : "T";
        dot(40 + i, 41 + j, color);
      }
    }
    if (heat) {
      const u = 35 + x, v = Math.round(33 + (6 + Math.sin(t * Math.PI / 2)) * heat);
      const end = Math.round(u + (32 + scan * 18 - u) * heat);
      stroke(u, 33, end, v, 5, "b");
      stroke(u, 33, end, v, 3, "d");
      stroke(u, 33, end, v, 1, "z");
    }
    return canvas;
  };
})();
return bruleechef_16bit;
},
function(){
const glasshorse_16bit = (() => {
  // ステンドグラスの仔馬　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", Z: "#10959a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const rear = { x: 6, y: 28, rows: [
    ".......K................",
    "......KaKKKK............",
    "......KaaaaaKKKKK.......",
    ".....KaahaaaaaaaaKKK....",
    ".....KaahhaaaaaaaaaaK...",
    "....KaahhhhhagaaaaaaK...",
    "....KaahhhhhhaagggaaK...",
    "...KaahhhhhhhhaaghaaK...",
    "...KaahhhhhhhaaghhaaK...",
    "..KaahhhhhhccaahhhaK....",
    "..KaahhhhcccaahhhaaK....",
    ".KaahhhhccccaahhhaaK....",
    ".KaahhcccccaaghhhaaK....",
    "KaaaaaccccaaagghhaaK....",
    "KaaaaaaaacaaagghggaaK...",
    "KacccaaaaaaaagghggaaK...",
    "KaccccccaaaKaagggggaaK..",
    "KaaabbbbbbbaaagabbbbbaK.",
    ".KabddddddbbaaabccccbbaK",
    ".KabddddddbbaaabccccbbaK",
    ".KaabbbbbbbaaKaabbbbbaaK",
    ".KaaaaaaaaaaK.KaaaaaaaK.",
    "..KKKKKKKKKK...KKKKKKK.."
  ] };

  const tail = { x: 0, y: 22, rows: [
    ".........aa......",
    "......aaaaaa.....",
    "....aaaaggaaa....",
    "...aaagggggaaa...",
    "...agghhggggaaa..",
    "..aagiihhhhgaaa..",
    "..aggiiihhgggaaa.",
    ".aaghhiihhggggaaa",
    ".aghhhiidgggaaaa.",
    "aagghhhhdgaaa....",
    ".aagghhddgaaa....",
    ".aagghhddgaaa....",
    "..aagghdddgaa....",
    "..aaagddddgaaa...",
    "...aagddddgaaa...",
    "...aaagdddgaa....",
    "...aaagggdaa.....",
    "..aaagggaaaa.....",
    "..aaaggaaaa......",
    ".aaagaaaaa.......",
    ".aaaaaaaa........",
    "..aaaa..........."
  ] };

  const foal = { x: 9, y: 1, rows: [
    ".....................................a.........",
    "......................aa............aaa........",
    "...................aaaaaa.....aaa..aaaa........",
    "..................aaaaaaaaaaaaHHHaaaabaa.......",
    "..................aabaaaaaHHHHGGHHaabhaa.......",
    "..................aabbbHHHGYYYGGGHHbhhaa.......",
    ".............aaaaaHHabdHYYYGGGGGGGHbhhaaa......",
    "............aHHHHHHHabHGGGGGGGGGGGGHhhaaa......",
    ".............aHHHGGGabGGGGGHHHGGGGHhhbaaa......",
    ".............aHGGGGGGHHHHHHHHHGGGHcchbaaa......",
    "..............aHGGGGGabdddbccHGHHccchbaa.......",
    "..............aHHGGGGabddbcccKKKKccccbaa.......",
    "...........aaaaHHGGGYabdbcccKKKWWKcccbaa.......",
    ".........aaHHHHHHYYYYGabccccKKKWWKccccaaa......",
    "........aHHHHGYYYYYYGHacccccKKKKKKcccbbaaa.....",
    ".........aHGYYYYYYYYGHacccccKKKKKKccfffffaa....",
    "..........aHGGYYYYYGHHacccccKKKKKKhhhhhhhhfa...",
    "...........aaHGGYYGGHHabccccKZZZZKiiiiiihhhfa..",
    ".........aaaHHHHGGGHHHabccchhKKKKiiiiiiihKhhfa.",
    "........aHHHHHGGGGGHHcabchPPPPhhhiiiiiiiKKKhfaa",
    "........aaHHGGGGGGHHcdabhhPPPPhhhhhhhhhhhKhhfaa",
    ".....aaaaabbHGGGGGHcddaaabbbhhhahhhhhhhhhhhfaaa",
    "...aaaaabbdcbbHGGHcdddddaaaabbbbahhhhhhhhhfaaa.",
    "..aaaabbddccccbbHbccddddcbbhaaabbaaafffffaaaa..",
    "..aabbddddcccccchbbccddccbbhbaaaaaaaaaaaaaaa...",
    "..aadddddcccccchhhbbcddccbhhhaaaaaaaaaaaaaa....",
    ".aabcddddccccchhhhbbccdccbhhha..aaaaaaaaa......",
    ".aaccccdcccccchhhhhbbcccbhhhhaa...aaa..........",
    ".aacccccccccchhhhhhhbbccbhhhhha................",
    ".aaccccccccchhhhhhhhhbbchhhhhhaa...............",
    "aaccccccggcbbhhhhhhhhbbbhhhhhhaa...............",
    "aaccggggggggbbhhhhhhhhbbbhhhhhaaa..............",
    "aaggggggggggggbhhhhhhbbbbbbhhhhaa..............",
    ".aagggggggggggggbhhhbbabbbbbbhhaaa.............",
    "..aaaggggggggggggbhbcbaabbbbbbbbaa.............",
    "...aaaagggggbaaaabbccbaabbbbbbbbaaa............",
    ".....aaaaaaaaaaaabcccbaaabbhbbbbbaa............",
    "......aaaaaa...aabcccbaaaabbhbbbbaaa...........",
    "...............aabcccbaaaabbhhhbbbaa...........",
    "...............aabcccbaaaabbbhhhbbaa...........",
    "...............aaccccbaaaabbbhhhhbaa...........",
    "...............aaccccbaaaabbbbhhhbaa...........",
    "...............aaccccbaaaaabbbhhhbaa...........",
    "...............aaccbbbaa.aaabbbbbaa............",
    "...............aabbbbbaa.aabddddbbaa...........",
    "..............aabddddbbaaaaddddddbaa...........",
    "..............aabddddbbaaaabddddbbaa...........",
    "..............aaabbbbbaaaaaabbbbbaaa...........",
    "...............aaaaaaaaa..aaaaaaaaa............",
    "................aaaaaaa....aaaaaaa............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const rearUp = pulse(t, 6, 17, 25, 38);
    const angle = -.34 * rearUp;
    paint(rear);
    tilt(tail, 13, 28, .14 * Math.sin(t * Math.PI / 16) + rearUp * .33);
    tilt(foal, 16, 31, angle);
    const facets = [[34, 27], [28, 28], [22, 31], [16, 27], [7, 29], [5, 37]];
    facets.forEach(([u, v], i) => {
      const f = Math.abs(t - 19 - i * 4);
      if (f > 3) return;
      const a = i < 4 ? angle : .14 * Math.sin(t * Math.PI / 16) + rearUp * .33;
      const x = i < 4 ? 16 : 13, y = i < 4 ? 31 : 28;
      const px = x + Math.round((u - x) * Math.cos(a) - (v - y) * Math.sin(a));
      const py = y + Math.round((v - y) * Math.cos(a) + (u - x) * Math.sin(a));
      shine(px, py, 4 - f);
    });
    return canvas;
  };
})();
return glasshorse_16bit;
},
function(){
const salamander_16bit = (() => {
  // 川のオオサンショウウオ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", d: "#64ceff", n: "#bcf4ff"
  };

  const tail = { x: -1, y: 16, rows: [
    ".KK.........................",
    "KjjKK.......................",
    "KjHjjKK.....................",
    ".KjHHjjKKKKKKKKKKKK.........",
    ".KjHJJHjjjjjjjjjjjjKK.......",
    "..KjHJJJJHHHHHHHHHHjjKK.....",
    "..KjHHHJJJJJJJJJJJHHHjjKK...",
    "...KjHHHHJJJJJjjjJJJHHHjjKK.",
    "...KjHHHHHHJJjjjjjJJJJHHHjjK",
    "....KjjHHHHHHJjjjJJJJJJJHHjK",
    ".....KKjjjHHHHHJJJJJJKJHHHjK",
    ".......KKjjjHHHHHHJJKKKHHHjK",
    ".........KKjjHHHHHHKKKKKHHjK",
    "...........KKjHHHHHHKKKHHHjK",
    ".............KjjHHHHHKHHHjK.",
    "..............KjjHHHHHHHHjK.",
    "...............KKjjHHHHHHjK.",
    ".................KKjjHHHHjK.",
    "...................KKjjHHjK.",
    ".....................KKKjjK.",
    "........................KK.."
  ] };

  const feet = { x: 13, y: 9, rows: [
    "...........KK......................",
    "..........KjjK...KK................",
    "..........KjjKKKKjjK...............",
    "......KKKKKjjjjjjjjK...............",
    ".....KjjjjKjjjjjjjK................",
    ".....KjjjjjjjjjjjK.................",
    "......KKKjjjjjjjK..................",
    ".........KjHHHjjK..................",
    ".........KjHHjjjK..................",
    ".........KjHHjjjK..................",
    "........KjjHHjjK...................",
    "........KjjjjjjK...................",
    "........KjjjjjjK...................",
    "........KjjjjjjK...................",
    "........KjjjjjK....................",
    "........KjjjjjK....................",
    "........KjjjjjK....................",
    ".........KKKKK.....................",
    "..........KKKK.....................",
    ".........KjjjjK....KKKK............",
    ".........KjjjjK...KjjjjK...........",
    "........KjHHjjK...KjHHjK...........",
    "........KjHHjjK...KjHHHjK..........",
    "........KHHHjjK...KjjHHjK..........",
    ".......KjHHjjK....KjjHHHjK.........",
    ".......KjHHjjK.....KjjHHjK.........",
    "......KjHHHjjK.....KjjHHHjK........",
    "......KjHHjjK.......KjjHHjK........",
    "......KjHHjjK.......KjjHHHjK.......",
    ".....KjHHHjK.........KjjHHjK.......",
    "...KKKjjjjjK.........KjjHHHjKKK....",
    ".KKjjjjjjjjK..........KjjHHjjjjKKK.",
    "KjjjjjjjjjjjK.........KjjjjjjjjjjjK",
    "KjjjKKjjjjjjK..........KjjjjKKjjjjK",
    ".KKK.KjjjKjjjK........KjjjjjjKKKKK.",
    ".....KjjK.KjjK.......KjjjKKjjK.....",
    ".....KjjK..KK........KjjK.KjjK.....",
    "......KK..............KK..KjjK.....",
    "...........................KK......"
  ] };

  const back = { x: 15, y: 17, rows: [
    "..........HHHHHHH..........",
    ".......JJJJJJJJJJJHH.......",
    ".....JJJJJJjjjJJJJJJHH.....",
    "....JJOOOjjjjjjjJJJJJHH....",
    "...JJKKKOOOjjjOOJJJJJJHH...",
    "..JJKKKKKOOOOOOOOJJJJJJHH..",
    ".HJKKKKKKKOOOOOOOJJJJJJHHH.",
    ".JJJKKKKKOOOOOOOOJJJJJJJHH.",
    ".JJJJKKKOOOOOOOOJJJJJJJJHH.",
    "jJJJJJOOOOOKOOOJJJJJJJJJHHj",
    "jHJJJJJJJJKKKJJJJJJJJJJHHHj",
    "jHJJJJJJJKKKKKJJJJJJJJJHHHj",
    ".HHJJHJJJJKKKJJJJJJJJJHHHH.",
    ".jHHHHHJJJJKJjjjJJJJJHHHHj.",
    ".jjHHHJJJJJJjjjjjJJJHHHHjj.",
    "..jjHHHJJJJjjjjjjjHHHHHjj..",
    "...jjHHHKKKHjjjjjHHHHHjj...",
    "....jjjKKKKKHjjjHHHHjjj....",
    ".....jjjKKKHHHHHHjjjjj.....",
    ".......jjjjjjjjjjjjj.......",
    "...........jjjjj..........."
  ] };

  const jaw = { x: 30, y: 22, rows: [
    ".........KKKKKKK.........",
    ".....KKKKHHHHHHHKKKK.....",
    "....KHTTTTTTTJJJJHHHK....",
    "...KTTTTTTTTTTTJJJJHHK...",
    "..KJTTTTTTTTTTTJJJJJHHK..",
    ".KJJTTTTTTTTTTTJJJJJJHHK.",
    "KjJJJJTTTTTTTJJJJJJJJHHjK",
    "KjJJJJJJJJJJJTTTTTJJJHHjK",
    "KjjJJJJJJJTTTJJJTTTTTHjjK",
    ".KjjJJJJJTTTTJJJTTTTTTjK.",
    "..KjjHJJJJTTTTTTTTTTTjK..",
    "...KjjjjjHHHHTTTTTjjjK...",
    "....KKjjjjjjjjjjjjjKK....",
    "......KKKKjjjjjKKKK......",
    "..........KKKKK.........."
  ] };

  const face = { x: 28, y: 13, rows: [
    "...........KKKKKKK............",
    ".......KKKKJJJJJHHKKKKKK......",
    ".....KKJjjjJJJJKKKJJHGGGK.....",
    "....KJJjjjjjOOKKKKKJGGGKGK....",
    "...KJJOOjjjOOOOKKKJHGGKWWHK...",
    "..KJJOOOOOOOOOOOOOJHGKKKKKK...",
    "..KJJOOOGGKOOOJJJJJHHGKKKHK...",
    ".KJJJKOGGKWWJJJJJJJJHHHKHHHK..",
    ".KJJKKHGKKKKKJJJJJJJJHHHJJJK..",
    "KjJKKKHGGKKKHjJJJJJKJJJJJJJjK.",
    "KjHJKKHHGGKHHjjJJJKKKJjjjJJJK.",
    "KjHJJKHHHHHHjjJJJJJKJjjjjjJHHK",
    ".KjHJJHHHHHJJJJJJJJJJJjjjJJHHK",
    ".KjHHJHHHHJJJJJJJJJJJJJJJHHHHK",
    "..KjHHHHHHHHHHJJJJJJJHHHHHHHK.",
    "..KjjjHHHHHHHHHHHHHHHHHHHHHK..",
    "...KjjjjHHHHHHHHHHHHHHHHHKK...",
    "....KKjjjjKKKKKKKKKKKKKKK.....",
    "......KKjjjjjjjjjjjjjKK.......",
    "........KKKKjjjjjKKKK.........",
    "............KKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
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
    const t = frame % 56;
    const open = pulse(t, 8, 20, 27, 35);
    const a = t * Math.PI / 28;
    for (const [j, row] of tail.rows.entries()) {
      for (let i = 0; i < row.length; i++) {
        const v = Math.round((1 - i / row.length) * 7 * Math.sin(a * 2 + i / 4));
        dot(tail.x + i, tail.y + j + v, row[i]);
      }
    }
    paint(feet);
    paint(back);
    if (open) {
      disk(44, 30, 9, "M");
      disk(45, 29, 7, "K");
      stroke(39, 32, 49, 34, 3, "R");
    }
    tilt(jaw, 32, 28, .36 * open);
    tilt(face, 31, 24, -.21 * open);
    if (open > .4) for (let i = 0; i < 3; i++) {
      const f = ((t + i * 4) % 12) / 12;
      const x = 61 - Math.round(f * 12);
      const y = 28 + i * 3;
      stroke(x, y, x + 3, y + (i - 1), 2, "d");
      dot(x + 1, y, "n");
    }
    return canvas;
  };
})();
return salamander_16bit;
},
function(){
const windsock_16bit = (() => {
  // 風を読む吹き流し　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };

  const post = { x: -1, y: -3, rows: [
    ".....KKK...........",
    "..KKKOOOKK.........",
    ".KGGGGGGGOK........",
    ".KGYWWYYGOOK.......",
    "KGGYWWYYGGOK.......",
    "KGGYYYYYGGOHK......",
    "KGGGGGGGGGOHK......",
    "KHGGGGGGGOOHK..KKK.",
    ".KGGGGGGGOHK..KGHHK",
    ".KHHHOOOHHHK.KGHHHK",
    "..KHHHHHHHK.KGHHHHK",
    "...KDHHHBDKKGHHHHK.",
    "...KDWWSBDKGHHHHK..",
    "...KDWWSBDKGHHHK...",
    "...KDWWSBDGHHHK....",
    "..KHOOOOOOHHHHK....",
    ".KHYYYYYYYYHHK.....",
    ".KHGGGGGGGOHK......",
    ".KHOGGGGGOOHK......",
    ".KHHOOOOOOHHK......",
    "..KHHHHHHHHHK......",
    "...KDWWSBHGHHK.....",
    "...KDWWSBHHGHHK....",
    "...KDWWSBDHHGHHK...",
    "...KDWWSBDKHHGHHK..",
    "...KDWWSBDKKHGHHK..",
    "...KDWWSBDK.KHGHHK.",
    "...KDWWSBDK.KHHGHHK",
    "...KDWWSBDK..KHHHHK",
    "...KDWWSBDK...KHHHK",
    "...KDWWSBDK....KKK.",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWSBDK........",
    "...KDWWBBDK........",
    "...KDDBBDDK........",
    "....KDDDDK.........",
    ".....KKKK.........."
  ] };

  const fabric = { x: -1, y: 2, rows: [
    ".KKK.....................................",
    "KMMMKKKKKK...............................",
    "KRRRMMMMMBKKKKKK.........................",
    "KPPPRRRRRABBBBBBKKKKKK...................",
    "KPPPPPPPPCAAAAAABMMMMMKKKKKK.............",
    "KPPPPPPPPCCCCCCCARRRRRMMMBBBKKKKKK.......",
    "KRRRPPPPPCCCCCCCCPPPPPRRRAAABBBBBMKKKKKK.",
    "KRRRRRRRRACCCCCCCPPPPPPPPCCCAAAAARMMMMMMK",
    "KRRRRRRRRAAAAAAACPPPPPPPPCCCCCCCCPRRRRRRK",
    "KRRRRRRRRAAAAAAAARRRRRPPPCCCCCCCCPPPPPPPK",
    "KRRRRRRRRAAAAAAAARRRRRRRRAAACCCCCPPPPPPPK",
    "KRRRRRRRRAAAAAAAARRRRRRRRAAAAAAAARPPPPPPK",
    "KRRRRRRRRAAAAAAAARRRRRRRRAAAAAAAARRRRRRRK",
    "KRRRRRRRRAAAAAAAARRRRRRRRAAAAAAAARRRRRRRK",
    "KRRRRRRRRAAAAAAAARRRRRRRRAAASSSSSEEEEEEEK",
    "KRRRRRRRRAAAAAAAARRRRREEESSSSSSSSEEEEEEEK",
    "KRRRRRRRRASSSSSSSEEEEEEEESSSSSSSSEEEEEEEK",
    "KRRREEEEESSSSSSSSEEEEEEEESSSSSSSSEMMMMMMK",
    "KEEEEEEEESSSSSSSSEEEEEEEESSSBBBBBMKKKKKK.",
    "KEEEEEEEESSSSSSSSEEEEEMMMBBBKKKKKK.......",
    "KEEEEEEEESSSSSSSBMMMMMKKKKKK.............",
    "KEEEEEEEESBBBBBBKKKKKK...................",
    "KEEEMMMMMBKKKKKK.........................",
    "KMMMKKKKKK...............................",
    ".KKK....................................."
  ] };

  const hoop = { x: 9, y: 1, rows: [
    ".....K.....",
    "....KGK....",
    "...KGGGK...",
    "..KHYYGHK..",
    "..KGYYGGK..",
    ".KHGYYGGHK.",
    ".KHGYYGGHK.",
    ".KHGYYHGHK.",
    ".KGGYYKGGK.",
    "KHGYYYKGGHK",
    "KHGYYKKGGHK",
    "KHGYYKKGGHK",
    "KHGYYKKGGHK",
    "KHGYYKKGGHK",
    "KHGYYKKGGHK",
    "KHGGK.KGGHK",
    "KHGGK.KGGHK",
    "KHGGK.KGGHK",
    ".KGGK.KGGK.",
    ".KHGHKHGHK.",
    ".KHGGKGGHK.",
    ".KHGGKGGHK.",
    "..KGGKGGK..",
    "..KHGHGHK..",
    "...KGGGK...",
    "....KGK....",
    ".....K....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind = .5 + .5 * Math.cos(t * Math.PI / 36);
    paint(post);
    const width = Math.round(22 + wind * 18);
    for (let i = 0; i < width; i++) {
      const f = i / (width - 1);
      const col = Math.round(f * (fabric.rows[0].length - 1));
      const drop = Math.round((1 - wind) * 24 * f ** 1.35 + f * 3 * Math.sin(t * Math.PI / 9 - 5 * f));
      for (let j = 0; j < fabric.rows.length; j++) {
        const row = fabric.rows[j];
        dot(14 + i, fabric.y + j + drop, row[col]);
      }
    }
    paint(hoop);
    return canvas;
  };
})();
return windsock_16bit;
},
function(){
const kamameshi_16bit = (() => {
  // きのこの釜飯　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", o: "#ff6b22"
  };

  const pot = { x: 4, y: 17, rows: [
    "....................KKKKKKKKK....................",
    "...............KKKKKSSSSSSSSSKKKKK...............",
    "............KKKSSSSSDDDDDDDDDSSSSSKKK............",
    "..........KKSSSDDDDDDDDDDDDDDDDDDDSSSKK..........",
    ".........KSSDDDDDDDDDDDDDDDDDDDDDDDDDSSK.........",
    "........KSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSK........",
    ".......KSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSK.......",
    "......KSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSK......",
    ".....KSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSK.....",
    "....KBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBK....",
    "..KKKBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBKKK..",
    ".KDBBBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBBBBDK.",
    "KDBSSKBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBBKSBBDK",
    "KDSSSSKBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBBKSSSBDK",
    "KDBSSSKKBBSSDDDDDDDDDDDDDDDDDDDDDDDDDSSBBKKSSBBDK",
    "KDDBBBBKKBBBSSSDDDDDDDDDDDDDDDDDDDSSSBBBKKBBBBDDK",
    ".KDDDDDDKKKBBBBSSSSSDDDDDDDDDSSSSSBBBBKKKDDDDDDK.",
    "..KKKDDDBBKKKKBBBBBBSSSSSSSSSBBBBBBKKKKBBDDDKKK..",
    "...KKKKDDDDDKKKKKKKKBBBBBBBBBKKKKKKKKDDDDDKKKK...",
    "....KKKKKKKDDDDKKKKKKKKKKKKKKKKKKKDDDDKKKKKKK....",
    ".....KKBKKKKKKKKKKKDKKKKKKKKKDKKKKKKKKKKKDKK.....",
    ".....KKBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDKK.....",
    ".....KKBBSSSBBBBBBBKKKKKKKKKKKBBDDDDDDDDDKKK.....",
    "......KKBSSSSBBBBBBBBBBBBBBBBBBDDDDDDDDDDKK......",
    "......KKBSSAABBBBBBBBBBBBBBBBBBDDDDDDDDDKKK......",
    "......KKBBSAASBBBBBBBBBBBBBBBBDDDDDDDDDDKKK......",
    ".......KKBSAASSBBBBBBBBBBBBBBBDDDDDDDDDKKK.......",
    "........KKBSSSSBBBBBBBBBBBBBBDDDDDDDDDDKK........",
    "........KKKBSSSSBBBBBBBBBBBDDDDDDDDDDDKKK........",
    ".........KKKSSSSBBBBBBBBBBDDDDDDDDDDDKKK.........",
    "..........KKKSSSBBBBBBBBBDDDDDDDDDDDKKK..........",
    "............KKKKKDDBBBBDDDDDDDDDDDKKK............",
    ".............KKKKKKKKDDDDDDDDDDDDKKK.............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKK.................",
    ".....................KKKKKKK....................."
  ] };

  const rice = { x: 12, y: 14, rows: [
    ".......OOOOOJ....................",
    ".....OIIIIIOOOOOOJJ..............",
    "....OIIIIIIIOIIIIIOJ.............",
    "....OOIIIIIOOIIIIIOOJ............",
    "....OOOOOOOOOIIIIIOOJHW..........",
    "....HOOOOOOOOOOOOOOOJHWWWW.......",
    ".....HNNNOOHOOOOOOOJHHWWWJW......",
    "....FUUUUUHHHHOOOJJHHWWWJoJW.....",
    "..FFVUUUUUVHJHHHHHHHWWWWJooJF....",
    ".FFFWUUUUUIIJWJHHHJWWWWJooooJFI..",
    "FFFWWWVVVJIIJWJFFFJWGGOJJooooJFI.",
    "FFFWWWWWWJIIJWWUJJVVYYGOJoooooJII",
    "FFFWWoooWJJJJWUWWVVVYYGGJJoooJFII",
    "IFFFWoooooJJWWUVVVVGGGGOOJoJFFIII",
    ".IFFWooooooWWUVVVVOOGGOOOJWWFIII.",
    "..IIFWoooooWUVVVWWWOOOOOWWWWIII..",
    "....IIFWIIIIFVVFWWWWOOOWWWWII....",
    ".......IIIIFFFFFFWWWWWWWWW.......",
    "............IIIIIIIIWWW.........."
  ] };

  const cover = { x: 7, y: 10, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KJJJJJJJJJJJJJJJJJJJJJJJJK.........",
    ".......KJIIIIIIIIIIIIIIIIIIIIIIIIJK........",
    "......KHTTTTTTTTTTTTTTTTTTTTTTTTTJHK.......",
    "......KHTTIIIIIIIIITTTTTTTTTTTTTTJHK.......",
    "......KHTTIIIIIIIIITTTTTTTTTTTTTTJHK.......",
    "......KHJTTTTTTTTTTTTTTTTTTTTTTTTJHK.......",
    ".......KHJJJJJJJJJJJJJJJJJJJJJJJJHK........",
    ".....KKIIHHHHHHHHHHHHHHHHHHHHHHHHITKKK.....",
    "....KIIIIHOOOOOOOOOOOOOOOOOOOOOJHIIITTK....",
    "...KITTTTHOOOOOOOOOOOOOOOOOOOOOJHTTTTTTK...",
    "..KIITTTTHJOOOOOOOOOOOOOOOOOOOJJHTTTTTTTK..",
    ".KIIIJJJJJHJJJJJJJJJJJJJJJJJJJJHIIIIIIITTK.",
    "KTIIIJJJJJJHHHHHHHHHHHHHHHHHHHHOOOOIIIITTTK",
    "KTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTK",
    "KTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTK",
    "KJTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTJK",
    "KJJTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTJJK",
    "KHJJTTTIIIIIIIITTTTTTTTTTTTTTIIIIITTTTTJJHK",
    ".KJJJTTTTTIIIIITTTTTTTTTTTTTTIITTTTTTTJJJK.",
    ".KHJJJJJTTTTTTTTIIIIIIIIITTTTTTTTTTJJJJJHK.",
    "..KHJJJJJJJTTTTTTTTTTTTTTTTTTTTTJJJJJJJHK..",
    "...KHHJJJJJJJJJJJTTTTTTTTTJJJJJJJJJJJHHK...",
    "....KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK....",
    "......KKHHHJJJJJJJJJJJJJJJJJJJJJHHHKK......",
    "........KKKHHHHHHJJJJJJJJJHHHHHHKKK........",
    "...........KKKKKKHHHHHHHHHKKKKKK...........",
    ".................KKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 28) % 72;
    const off = pulse(k, 5, 24, 45, 64);
    paint(pot);
    paint(rice);
    if (off > .6) {
      for (let i = 0; i < 3; i++) {
        const f = ((k + i * 8) % 24) / 24;
        const y = 20 - Math.round(f * 16);
        for (let j = 0; j < 6; j++) {
          const x = 21 + i * 9 + Math.round(1.5 * Math.sin(j * .7 + f * 8));
          span(x, y + j, 3, "C");
          span(x, y + j, 2, "W");
        }
      }
    }
    tilt(cover, 28, 24, -.28 * off, -Math.round(11 * off), -Math.round(15 * off));
    return canvas;
  };
})();
return kamameshi_16bit;
},
function(){
const punchmachine_16bit = (() => {
  // 町角のパンチングマシン　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const cabinet = { x: -1, y: -1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK....",
    "...KbccWWWWWWWWWWWWWWWccccccccccccccccccbbK...",
    "..KbcccWWWWWWWWWWWWWWWcccccccccccccccccccbbK..",
    ".KbccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbK.",
    "KaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaK",
    "KacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK",
    "KacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK",
    "KacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK",
    "KacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK",
    "KabcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaK",
    ".KabcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaK.",
    "..KabcccccccccccccccccccccccccccccccccccbbaK..",
    "..KaabbbbbbbbbbbbbbbbbbbbDBBBBBBBBBDbbbbbaK...",
    "..KacaaaaaaaaaaaaaaaaaaaDAAAAAAAAAAADaaaaK....",
    "..KacdddaaabbbbbbbbbbbbbDBSSSSSSSSBBDKKKK.....",
    "..KacdddaaabbbbbbbbbbbbbDDBBBBBBBBBDDK........",
    "..KacdddaaabbbbbbbbbbbbaaDDDDDDDDDDDK.........",
    "..KacdddaaaabbbbbbbbbbaaKKKKKKKKKKKK..........",
    "..KacdddaaaabbbbbbbbaaaK......................",
    "..KacdddaaaabbbbbbbaaaK.......................",
    "..KacdddaaaabbbbbaaaKK........................",
    "..KacdddaaaabbbbaaaK..........................",
    "..KacdddaaaabbbbaaaK..........................",
    "..KacdddaaaaabbaaaK...........................",
    "..KacdddaaaaabbaaaK...........................",
    "..KacdddaaaaabaaaK............................",
    "..KacdddaGGGaaaaaK............................",
    "..KacdddYYYGGaaaK.............................",
    "..KacddYYYYYGGaaK.............................",
    "..KacdHGYYYGGGHaK.............................",
    "..KacdHGGGGGGGHaK.............................",
    "..KacdHHGGGGGHHaK.............................",
    "..KacddHHGGGHHbaK.............................",
    "..KacdddHHHHHcbaK.............................",
    "..KacdddcHHHccbaK.............................",
    "..KacdddccccccbaK.............................",
    "..KacdddccccccbaK.............................",
    "..KacdddYYYYYYbaK.............................",
    "..KacdddYYYYYYbaK.............................",
    "..KacdddYYYYYYbaK.............................",
    "..KacdddYYYYYYbaK.............................",
    "..KacdddOOOOOObaK.............................",
    "..KacdddOOOOOObaK.............................",
    "..KacdddccccccbaK.............................",
    "..KacdddccccccbaK.............................",
    "..KaccccccccccbaKKKKKK........................",
    "..KBBBBBBBBBBBBBBBBBBBK.......................",
    ".KBAAAAAAAAAAAAAAAAAAABK......................",
    "KDSSSSSSSSSSSSSSSSSSSSBDK.....................",
    "KDSSSSSSSSSSSSSSSSSSSSBDK.....................",
    "KDBSSSSSSSSSSSSSSSSSSBBDK.....................",
    ".KDBBBBBBBBBBBBBBBBBBBDK......................",
    "..KDDDDDDDDDDDDDDDDDDDK.......................",
    "...KKKKKKKKKKKKKKKKKKK........................"
  ] };

  const bag = { x: 18, y: 13, rows: [
    ".........KKKKK.........",
    "........KKKKKKK........",
    "........KKGGGKK........",
    "........KYYYGGK........",
    ".......KYYYYYGGK.......",
    "......KHGYYYGGGHK......",
    "......KHGGGGGGGHK......",
    "......KHHGGGGGHHK......",
    "......KHGGGGGGGHK......",
    "......KHGGGGGGGHMK.....",
    ".....KMHHHHHHHHHMK.....",
    ".....KMRRPPPRRREEMK....",
    "....KMERWWPPPRREEMK....",
    "....KMRRWWPPPRRREEMK...",
    "...KMERWWWPPRRRREEMK...",
    "...KMERWWPPPRRRREEEMK..",
    "..KMERPWWPPRRRRRREEMK..",
    "..KMERPPPPPRRRRRREEEMK.",
    ".KMERPPPPPRRRRRRRREEMK.",
    ".KMERPPPPPRRRRRRRREEEMK",
    "KMERRPPPPRRRRRRRRREEEMK",
    "KMERRPPPPRRRRRRRRREEEMK",
    "KMERRPPPRRRRRRRRRREEEMK",
    "KMERRPRRRRRRRRRRREEEEMK",
    "KMEMMRRRRRRRRRRRRMMEMK.",
    "KMEERMMMMRRRRRMMMEEEMK.",
    "KMEEERRRRMMMMMRREEEEMK.",
    "KMEEEERRRRRRRRREEEEEMK.",
    ".KMEEEEEERRRREEEEEEMK..",
    "..KMMEEEEEEEEEEEEEMK...",
    "...KKMMEEEEEEEEEMMK....",
    ".....KMMMMMMMMMMMK.....",
    "......KKKKKKKKKKK......"
  ] };

  const pivot = { x: 24, y: 10, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCCCCCAAK.",
    "KDACCCAAADK",
    "KDAAAAAAADK",
    "KDDAAAAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const fly = pulse(t, 9, 15, 16, 27);
    const back = pulse(t, 25, 29, 30, 36);
    const echo = pulse(t, 34, 39, 40, 47);
    paint(cabinet);
    tilt(bag, 29, 15, -1.13 * fly + .26 * back - .14 * echo);
    paint(pivot);
    for (let i = 0; i < 5; i++) {
      const on = t > 10 + 4 * i && t < 53;
      const x = 6 + i * 8;
      disk(x, 6, 3, on ? "O" : "B");
      disk(x, 6, 2, on ? (i < 3 ? "G" : "R") : "S");
      dot(x - 1, 5, on ? "W" : "C");
      if (t === 12 + i * 4 || t === 13 + i * 4) shine(x, 6, 3, "Y");
    }
    return canvas;
  };
})();
return punchmachine_16bit;
},
function(){
const nightbloom_16bit = (() => {
  // 月下美人の一夜　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const stem = { x: -1, y: -1, rows: [
    ".KKKKKKKKKKKK..................",
    "KVVVVVVVVVVVVKK................",
    "KVUUUUUUUUUUUVVKK..............",
    ".KVUUUUUUUUUUUUVVKK............",
    ".KVNNULLUUUUUUUUUVVKK..........",
    "..KVNNLLLLUUUUUUUUUVVK.........",
    "..KVNNNLLLLLUUUUUUUUNVK........",
    "..KVVNNNNLLLLLUUUUUUNVK........",
    "...KVNNNNNULLLLLUUUNNVK........",
    "...KVVNNNNNUULLLLLUNVK.........",
    "....KKVVNNNNNUULLLNNVKK........",
    "......KKVVNNNNUUUUUNNNVKK......",
    "........KKKVNNNUUUUUNNNVVKK....",
    "...........KVNNNNUUUUUNNNVVK...",
    "....KKKK..KVNNNNNNUUUUUNNNVK...",
    "...KVVVVKKKVNNNNNNNUUUUUNNVK...",
    "....KVUUVVVVVVNNNNNNUUUNNNK....",
    ".....KVUUUVVVVVVVNNNNUUUNVK....",
    ".....KVVUUUUUVVVVVVVNNUUNVK....",
    "......KVVUUUUUUVVVVVVVUUUNVK...",
    ".......KKVVUUUUUUVVVVVVVUUNVK..",
    ".........KKVUUUUUUUVVNNNUUNVK..",
    "...........KKVVVVVVNNNNNUUUNVK.",
    ".............KKKKKVVNNNNNUUNNVK",
    "..................KVVNNNNNNNVK.",
    "...................KVVNNNNNNVK.",
    "....................KVVNNNNVK..",
    ".....................KVVNNNVK..",
    "......................KVVNVK...",
    ".......................KVVVK...",
    "........................KVK....",
    ".........................K....."
  ] };

  const bud = { x: 21, y: 19, rows: [
    "..K................",
    ".KMKK..............",
    "KNNMMKK............",
    "KNUUNNNKKKK........",
    "KNNUUUUNNNNKK......",
    "KNNNUUUUUNNNNK.....",
    "KNNNNUUUUNNNNK.....",
    "KNNNNNUUNNNNK......",
    "KNNNNNNUNNNNK......",
    "KNNNNNRNNNNMMK.....",
    ".KNNNNPRNNNEMK.....",
    ".KNNNNPRNNEEEMK....",
    "..KNNNPPRNREEEMK...",
    "..KNNEPPRRREEEMMK..",
    "..KMNEPPPRRREEEMK..",
    "..KMEERPPRRREEEEMK.",
    "..KMEERPPRRRREEEMK.",
    "...KMEEPPPRRREEEMK.",
    "...KMEERPPRRREEEMK.",
    "....KMEEPPPRREEEMK.",
    "....KMEERPPRRREEEMK",
    ".....KMEEPPRRREEEMK",
    ".....KMEERRRRREEEMK",
    "......KMEERRRREEEMK",
    "......KMEERRRRREEMK",
    ".......KMEERRRREEMK",
    "........KMEEEEEEMK.",
    ".........KMEEEEEMK.",
    "..........KMMEEMK..",
    "...........KMMEMK..",
    "............KMMK...",
    ".............KMK...",
    "..............K...."
  ] };

  const outer = { x: 6, y: 8, rows: [
    ".......................K......................",
    "......................KBK.....................",
    ".....................KBAK.....................",
    "..............K......KCAK.....................",
    ".............KBK....KBCABK......K.............",
    ".............KABK..KBAWAAK....KKAK............",
    ".............KCABK.KACWAAK..KKCAAK............",
    "............KBCCAK.KACWAAK.KACCABK............",
    ".....KKK....KACWABKBACWCABKAAWAAK.............",
    "....KBAAKK..KAAWCABBACWCABAAWCABK.............",
    ".....KAAAAKKKAACWCABACWCABACWCABKKKKKKK.......",
    ".....KCAAAAAKBACWCAABWCCBACWCAABKBBBBBBK......",
    "......KCWAAAABACCWCABBCBAACWCAABAAACCAK.......",
    "......KACWCAAAAACWCAABBBACWCABAAACCWABK.......",
    "......KAACWCCAAACWCCAABAACWBAAACCWWAAK........",
    ".......KAACWCCBACCWCAABACWBAACCWWCAAK.........",
    "........KAACWCBAACWCCABACCAACWWCCAABKKKKK.....",
    "...KKKKKKKAACWBBAACCCABACBACWCBBBBBAAAAABKK...",
    "..KBAAAAAABAACWBBACCCABACACCCBAAAAAAAAAAAABKK.",
    "...KCCWWAAABAACWBBACCCACBACBAACCCCCCWWWWWCAABK",
    "....KCCCWWCBBAAACCBACCACACBACCWWWWWWCCCCAABKK.",
    ".....KACCCWWBBBAAACBACAACACCCCBBBCCCCAAABKK...",
    "......KAACCCCWWBBBAABCCACBBAAAAAABBAABBKK.....",
    "......KKKAACCCCCCCCCBACABCCCCCCCCCABBKK.......",
    "....KKAAAABBAAAAAABBCACCCAABBBWWCCCCABBK......",
    "..KKAAAACCCCBBBCCCCABAAACBCAAABBBWWCCCABK.....",
    ".KAAACCCCCWWWWWCCAACACACCABCCAAABBCWWWCCBK....",
    "KBBCCWWWWWCCCCCAABCCACACBCABCWCAABAAACWWCCK...",
    ".KKBBAAAAAAAAAABBCCACCBCACCABBWCAABAAAAAAAK...",
    "...KKBBAAAABBBBCWCABCABCABCCABBWCABBBBBBBBBK..",
    ".....KKKBAAACCWWCAACCABCABWCAABCWCABKKKKKKK...",
    ".......KAAACCWCCAABWCABWCABCCABCCWCABK........",
    "......KAACCWWCAAABWCAABWCABWCAABCCWABK........",
    ".....KBACWWCAAABBCWCABBWCABWCCABAACWBK........",
    ".....KACWCAAABBACWCABBCWCABCWCABBAAACBK.......",
    "....KACCAAABBKAAWCAABCCWCAACWCABKKAAABK.......",
    "...KBBBBBBBKKKACWCABACWCABAACWCABKKKABK.......",
    "....KKKKKKK..KAWCABBACWCABAACWCABK..KK........",
    "............KACCABKKAAWCABKAACWABK............",
    "............KACABK.KAAWCAK.KAAWABK............",
    "...........KBABKK..KAAWABK..KACCBK............",
    "...........KBKK....KBACAK...KAACK.............",
    "............K.......KACBK....KABK.............",
    "....................KABK......KBK.............",
    "....................KBK........K..............",
    ".....................K........................"
  ] };

  const inner = { x: 12, y: 16, rows: [
    "..........A........A............",
    ".........ASA......ASA...........",
    ".........ASCA....ASCA...........",
    ".........AWCCA...AWCA...........",
    "........ASWWCCAAAWWWA....AAA....",
    "........ASWFCCSSWWFWAAAAASSSA...",
    "........ASWFWCCCWFWWSSSSWWCCA...",
    "....AAA.ASWFWCCCFWWCCCWWFWCA....",
    "...ASCCASCCFWWCCWWWSCWFFWCCA....",
    "....ACCCSSCCWWCCWWWCCFWWWCA.....",
    "....AWWFWSSCWWWCSWSCWWWWSSA.....",
    ".....AWWFWSSCWWCCWCWWWSSCWWA....",
    ".....AWWFWWWSCWWCSWWWSCWWWWWAA..",
    ".....ASCWWWWWSCWCCWSWWWWFFFWWSA.",
    "....AASCCCCWWWSWWSWWWWWWWWWWCCSA",
    ".AAACCCCCCCSCCCWWWCCCWCCCCCCSAA.",
    "ASCCCWWWWWWWWWWCCWWWWCCCCCSAA...",
    ".ASWWFFFFWWWWCWWWSWSWWWWWCCSA...",
    "..ASWWWWWWCCSWWCWCWCSWWWFWWSA...",
    "...AASWWCCSWWWCWWCWWCSWWWFWWA...",
    ".....AASSWWWWCCWWCSWWCSSWWFWSA..",
    "......ASWWWFWCWWWCSWWWCSSCWWWA..",
    "......ACWFFWCCWWWCCWWFCCAACCCSA.",
    ".....ACCWWWCCCWWFCCCWFWA..AASSA.",
    "....ASSSAAASSWWFWCCSWFWA....AA..",
    ".....AAA...ASWWFWCSSCWSA........",
    "...........ASWFWSSAACWA.........",
    "...........ASCWWAA.ASCA.........",
    "............ACWSA...ASA.........",
    "............ACSA.....A..........",
    "............ASA.................",
    ".............A.................."
  ] };

  const crown = { x: 22, y: 19, rows: [
    "............GGG.......",
    "............YYY.......",
    "...........OYYYO......",
    "...........OYYY.......",
    "..........OOOO.GGG....",
    ".........OOO...YYY....",
    "....OOOOOOO...OYYYO...",
    "..GYYYGOOO..GGGYYYGGG.",
    ".GYYYYOOOGGGGGG.O.YYY.",
    ".YYFFFOOGGGGG....OYYYO",
    "GGYFFFGGGGGO.GGGGGYYY.",
    "GGGYYYGGGGGGGGGGGG.O..",
    "GGGGGGGGGGGGGG..GGG...",
    "HGGGGGYYYYYYH...YYY...",
    ".GGGGGYYYYYYYYYOYYYO..",
    ".HGGGGGGGOHYYYYYYYY...",
    "..HHOOOOOHH......O....",
    "...HHHHHHH............",
    ".....HHH.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const k = (t + 38) % 84;
    const bloom = pulse(k, 6, 28, 55, 79);
    const heart = pulse(k, 17, 35, 51, 69);
    const center = pulse(k, 26, 39, 48, 60);
    paint(stem);
    stretch(bud, 25, 22, 1 - bloom, 1 - bloom * .45);
    if (bloom) stretch(outer, 28, 31, bloom, .5 + .5 * bloom);
    if (heart) stretch(inner, 28, 31, heart, .3 + .7 * heart);
    if (center) stretch(crown, 28, 31, center, center);
    return canvas;
  };
})();
return nightbloom_16bit;
},
function(){
const rotaryphone_16bit = (() => {
  // ダイヤルを回す　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", H: "#733828"
  };

  const station = { x: -2, y: 5, rows: [
    "..................KKKKK....................KKKKK.........",
    ".................KKKKKKK..................KKKKKKK........",
    "................KKKDBDKKK................KKKDBDKKK.......",
    "................KKDAAADKK................KKDAAADKK.......",
    "................KKDSSBDKK................KKDSSBDKK.......",
    "...............KKKDSSBDKKKKKKKKKKKKKKKKKKKKDSSBDKK.......",
    "..............KKKKDSSBDKKKKKKKKKKKKKKKKKKKKDSSBDKKK......",
    "......KKKKK...KKKKDSSBDKKKKKKKKKKKKKKKKKKKKDSSBDKKK......",
    ".....KKKKKKK..KKKDDSSBDDDDDDDDDDDDDDDDDDDDDDSSBDKKK......",
    "....KKKDDDKKK.KKKDDSSBDDDDDDDDDDDDDDDDDDDDDDSSBDKKKK.....",
    "...KKKDDDDDKKKKKKDDBBBDBBBBBBBBBBBBBBBBBBBBDBBBDKKKK.....",
    "..KKKDDDDDDDKKKKDDDDBDDBBBBBBBDDDDDDDBBBBBBDDBDDDKKK.....",
    "..KKDDDDKDDDDKKKDDBDDDBBBBBBBBBBBBBBBDDDBBBBDDDDDKKK.....",
    "..KKBBDKKKDDDKKKDDBDDDDDBBBBBBBBBBBBBBBDDDDDDDBBDKKK.....",
    ".KKKBBDKKKDDDKKKDBBDDDBBBBSSSSSSSBBBBBBBBDDDDDBBDKKKK....",
    ".KKDBBKKKKKDDDKKDBBDDBBBSSSSSSSSSSSBBBBBBBDDDDBBDKKKK....",
    ".KKDBBKKKKKDDDKKDBDDDBBSSSSSSSSSSSSSBBBBBBDDDDDBDDKKK....",
    ".KKDBBKKDDDDDDKDDBDDBBSSSSSSSSSSSSSSSBBBBBBDDDDBDDKKK....",
    ".KKDBBDDDDDDDDKDDBDBBBSSSSSSSSSSSSSSSBBBBBBBDDDBBDKKK....",
    ".KKDDDDDDDDDDDKDDBDBBBSSSSSSSSSSSSSSSBBBBBBBDDDBBDKKKK...",
    ".KKKDDDDKKDDDDKDDBDBBBSSSSSSSSSSSSSSSBBBBBBBDDDDBDDKKK...",
    ".KKDDDDKKKDDDDKDBBDBBBSSSSSSSSSSSSSSSBBBBBBBDDDDBDDKKK...",
    ".KKDDDDDKDDDDDKDBDDBBBBSSSSSSSSSSSSSBBBBBBBBDDDDBDDKKK...",
    "KKKDDDDDDDDDKKDDBDKBBBBBSSSSSSSSSSSBBBBBBBBBDDDDKDDKKK...",
    "KKDDDKDDDDDKKKDDBDKBBBBBBBSSSSSSSBBBBBBBBBBBDDDDKBDKKKK..",
    "KKDDDKKDDDKKKKDDBDKBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKBDDKKK..",
    "KKDDDKKKKKKKKKDDBDKBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKBDDKKK..",
    "KKDDDKKKKKKKKKDDBDKDBBBBBBBBBBBBBBBBBBBBBBBDDDDDKBDDKKK..",
    "KKDDDKKK..KKKKDBDDDDDBBBBBBBBBBBBBBBBBBBBBDDDDDDDBDDKKK..",
    "KKKDDDKK..KKKDDBDDDKDBBBBBBBBBBBBBBBBBBBBBDDDDDKDBBDKKKK.",
    ".KKDDDKKK.KKKDDBDDDKDDBBBBBBBBBBBBBBBBBBBDDDDDDKDBBDDKKK.",
    ".KKDDDDKKKKKKDDBBDDDKDDDBBBBBBBBBBBBBBBDDDDDDDKDBBBDDKKK.",
    ".KKKDDDDKKKDKDDDBBDDKKDDDDBBBBBBBBBBBDDDDDDDDKKBBBDDDKKK.",
    "..KKKDDDDDDDKDDDDBBDDKKDDDDDDDDDDDDDDDDDDDDDKKBBBBDDDKKK.",
    "...KKKDDDDDDKDDDDBBBDDKKDDDDDDDDDDDDDDDDDDDKKBBBBDDDDKKK.",
    "....KKKKDDDKKDDDDDBBBBBKKDDDDDDDDDDDDDDDDDKKBBBBDDDDDDKKK",
    ".....KKKKKKKKDDDDDDDDDDDKKKDDDDDDDDDDDDDKKKDDDDDDDDDDDKKK",
    ".......KKKKKKDDDDBSSSSSSSKKKKKDDDDDDDKKKKKBBBBBBBDDDDDKKK",
    "..........KKKDDDDBBBBBBBBBBKKKKKKKKKKKKKBBBBBBBBBDDDDDKKK",
    "..........KKKKDDDDDDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDDDDDKKKK",
    "..........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK",
    "...........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const rotor = { x: -14, y: -14, rows: [
    "............KKKKK............",
    ".........KCCCCCCCCCK.........",
    ".......KSCCKCCCCCKCCKK.......",
    ".....KSCCCKKKCCCKKKCCCKK.....",
    "....KSCCCDDKDDCDDKDDCCCKK....",
    "...KSCCCCCDDDCCCDDDCCCCCKK...",
    "...SCCKCCCCDCCACCDCCCCKCCK...",
    "..KCCKKKCCCCCSSSCCCCCKKKCCK..",
    "..SCDDKDDCSSBBBBBSSCDDKDDCK..",
    ".KCCCDDDCCSAAASSSBSCCDDDCCCK.",
    ".KCCCCDCCSAAADDDSSBSCCDCCCCK.",
    ".SCCCCCCSAAADDDDDSBBSCCCCCCK.",
    "KCCCKCCSSSADAAAKDDSBSSCCKCCCK",
    "KCCKKKCCSSDDKKKKKDDBDCCKKKCCK",
    "KCDDKDDCSSDKKKKKKKDBDCDDKDDCK",
    "KCCDDDCCDSDKKKKKKKDBDCCDDDCCK",
    "KCCCDCCSSSSKKKKKKKBDSSCCDCCCK",
    ".KCCCCCCSDSSKKKKKBDDSCCCCCCK.",
    ".KCCCCKCCSDDBKKKBDDSCCKCCCCK.",
    ".KCCCKKKCCSDDDDDDDSCCKKKCCCK.",
    "..KCDDKDDCSSSDDDSSSCDDKDDCK..",
    "..KCCDDDCCCCCSSSCCCCCDDDCCK..",
    "...KCCDCCCCKCCACCKCCCCDCCK...",
    "...KKCCCCCKKKCCCKKKCCCCCKK...",
    "....KKCCCDDKDDCDDKDDCCCKK....",
    ".....KKCCCDDDCCCDDDCCCKK.....",
    ".......KKCCDCCCCCDCCKK.......",
    ".........KCCCCCCCCCK.........",
    "............KKKKK............"
  ] };

  const receiver = { x: 4, y: -1, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK........",
    ".......KKKKKDDDBAAAAAAAAAAAAAAABBBBBBDDDKKKKKK......",
    ".....KKKKKDDDBSCCCCCCCCAAAAAAAABBBBBBBBBDDDKKKKK....",
    "....KKKKDDBBSSSCCCCCCCCBBBBBBBBBBBBBBBBBBBBDDKKKK...",
    "....KKDDBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK...",
    "...KKDDBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK..",
    "...KKDDBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK..",
    "..KKDDBSSSSBBBBDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBDDKK..",
    "..KKDDBSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBDDKK.",
    ".KKDDBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBDDKK.",
    ".KKDDBBBBBBBBDDDKKKKKKKKKKKKKKKKKKKKKDBBBBBBBBBDDKK.",
    "KKDDBBBBBBBBBDDDDKKKKKKKKKKKKKKKKKKKDDDBBBBBBBBBDDKK",
    "KKDDDDDDDDDDDDDDDKK..............KKKDDDBBBBBBBBBDDKK",
    "KKDKKKKKKKKKKKKKDDKK.............KKDDKKKKKKKKKKKKDKK",
    ".KKDBBBBBBBBBDDDKDKK..............KKKBBBBBBBDDDDDKKK",
    "KKDDBBBBBBBBBDDDDKKK..............KKDBBBBBBBDDDDDDKK",
    "KKDDDDDDDDDDDDDDDKK...............KKDDDDDDDDDDDDDDKK",
    "KKKDDDDDDDDDDDDDKKK...............KKKDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKK.................KKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK...................KKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKK.....................KKKKKKKKKKKK..."
  ] };

  const stop = { x: 39, y: 32, rows: [
    ".KK........",
    "KHHKKKK....",
    "KHAAAHHKKK.",
    "KHACCCCAAHK",
    ".KHAAAAAAHK",
    ".KHAAAAAAHK",
    ".KHHHHAAAHK",
    "..KKKKHHHHK",
    "......KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const twist = pulse(t, 5, 25, 31, 63);
    const speed = t < 31 ? twist * twist : twist;
    paint(station);
    tilt(rotor, 0, 0, 3.98 * speed, 31, 30);
    paint(receiver);
    paint(stop);
    return canvas;
  };
})();
return rotaryphone_16bit;
},
function(){
const treasuretrail_16bit = (() => {
  // 地中の宝を探知　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const layer = { x: -1, y: 20, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNK..",
    ".KNLLLLLLYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNK.",
    "KVUUULLLLLLLLLLLUUUUUUUUUUUUUUUULLLLLLLLLLLLLLUUUUUNVK",
    "KVUUUUUUUUUUNNNNNUUUUUUUUUUUUUUUUUUUUNNNNNUUUUUUUUUNVK",
    "KVNUUUUNNNNNNNNNNNNUUUUUUUUUUUUUUUUUUUNNNNNNNNNNUUNNVK",
    ".KVNNNNNNNNNNNNNNNNNNNNUUUUUUUUUNNNNNNNNNNNNNNNNNNNVK.",
    "..KVVVVVVNNNNNNNNNNVVVVVUUUUUUUVVVVVVVVNNNNNVVVVVVVK..",
    "..KjHOOOOONNNNNNNOOOOOOOOOUUUOOOOOOOOOOONNOOOOOOJHjK..",
    "..KjHOOOOOONNNNOOOOOOOOOOOOUOOOOOOOOOOOOOOOOOOOOOHjK..",
    "..KjHOOOOOOONOOOOOOOOOOOOOOOOOOOOOOOOOJJJOOOOOOOOHjK..",
    "..KjHOOJJJJOOOOOOJJJOOOOOOOOOOOOOOOOJJJJJJJJJJOOOHjK..",
    "..KjHOOJJJJOOOTTTTJJJJOOOOOOOOOOOOOJJJJJJJJJJJJJHHjK..",
    "..KjHOOOOOJJJJTTTTJJJJJJOOOOOOOOOJJJJJJJJJJJJJJJHHjK..",
    "..KjHOOJJJJJJJTTTTJJJJJJJJOOOOOOJJJJJJJTTTTTTTJJHHjK..",
    "..KjHJJJJJJJJJJJJJJJJJJJJJJJOOJJJJJJJJJTTTTTTTJJHHjK..",
    "..KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK..",
    "..KjHJJJJHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJHHHJJJJHHHjK..",
    "..KjHJJJJHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJHHHJJHHHHHjK..",
    "..KjHHJJJHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHjK..",
    "...KjHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHjK..",
    "...KjHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHjjK..",
    "....KjHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHJJJJHHHHjK...",
    "....KjHHHHJJJJJHHHHHHJJJJJJJJJJJJJJHHHHHHJJJJHHHjjK...",
    ".....KjHHHHHHHHHHHHHHHHHJJJJJJJJJHHHHHHHHHHHHHHHjK....",
    ".....KjjHHHHHHHHHHHHHHHHHHHHJJJHHHHHHHHHHHHHHHHjjK....",
    "......KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK.....",
    "........KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjK......",
    "..........KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjKK.......",
    "............KKjjHHHHHHHHHHHHHHHHHHHHHHHHjjjKK.........",
    "..............KKjjjjjjjjjjjjjjjjjjjjjjjjjKK...........",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const urn = { x: 16, y: 27, rows: [
    ".........KKKKK.........",
    "......KKKHHHHHKKK......",
    ".....KHHHJJJJJHHHK.....",
    "....KHHJJJJJJJJJHHK....",
    "...KHOHHHJJJJJHHHOHK...",
    "....KHOOOHHHHHOOOHK....",
    "....KOHHHHHHHHHHHKK....",
    "...KGGGGGGGGGGGGOJJK...",
    "..KOGGYYGGGGGGGGOOJJK..",
    ".KOGGFFYGGRRRGGGOOOJK..",
    ".KOOGFFGGPPPRRGGOOOJJK.",
    ".KOOYYYGPPPPPRROOOOJJK.",
    "KHOOYYGMRPPPRRRMOOOJJHK",
    "KHOOOGGMRRRRRRRMOOOJJHK",
    "KHJOOGGMMRRRRRMMOOJJJHK",
    ".KHJOGGGMMRRRMMOOJJJHK.",
    ".KHJJOOGGMMMMMOOJJJJHK.",
    "..KHJJJOOGMMMOJJJJJHK..",
    "..KHHHHOOOOOOOOOHHHHK..",
    "...KKHYYYYYYYYYYYHKK...",
    "....KHHOOOOOOOOOHHK....",
    ".....KHHHHHHHHHHHK.....",
    "......KKKKKKKKKKK......"
  ] };

  const scanner = { x: -13, y: -6, rows: [
    "...KKKKKKK.................",
    "..KabbbbbaK................",
    ".KabccccbbaK...............",
    ".KaccccccbaK...............",
    ".KaccccccbaK...............",
    ".KaccccccbaK...............",
    ".KaccccccbaDK..............",
    ".KaccccccbaDK..............",
    ".KabccccbbaDDK.............",
    ".KaabbbbbaaDDK.............",
    "..KaaaaaaaSSDDK............",
    "...KKKKDSSSSDDK............",
    ".......KDSSSSDDK...........",
    ".......KDSSSSDDKKK.........",
    "......KKKbbbbbbbbbKKK......",
    "....KKcWWdddddddcccbbKK....",
    "...KcWWWWddaaaaadddccbbK...",
    "..KcWWWWaaaaaaaaaaadbcbbK..",
    ".KccWWdaaaaaaaaaaaaadbcbbK.",
    "KacccbbdaaaaaaaaaaadbbcbbaK",
    "KacccbbbdddaaaaadddbbbcbbaK",
    "KaacccbbbbbdddddbbbbbcbbaaK",
    ".KaaccccbbbbbbbbbbbccbbaaK.",
    "..KaaacccccbbbbbcccbbaaaK..",
    "...KaaaaabbbbbbbbbaaaaaK...",
    "....KKaaaaaaaaaaaaaaaKK....",
    "......KKKKaaaaaaaKKKK......",
    "..........KKKKKKK.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const x = 27 + Math.round(13 * Math.sin(t * Math.PI / 36));
    const close = Math.abs(27 - x);
    paint(layer);
    paint(urn);
    paint(scanner, x);
    for (let i = 0; i < 3; i++) {
      const on = close <= 9 - 3 * i;
      const u = x - 5 + i * 5;
      disk(u, 14, 2, on ? "U" : "a");
      dot(u, 13, on ? "Y" : "S");
    }
    if (close <= 3) {
      shine(22, 35, 5 - close, "Y");
      shine(33, 41, 4 - close);
      shine(22, 35, 2);
    }
    return canvas;
  };
})();
return treasuretrail_16bit;
},
function(){
const linkpreview_16bit = (() => {
  // リンクのプレビュー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", p: "#ff90b5",
    o: "#ff6b22"
  };

  const link = { x: 4, y: 33, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK..",
    ".KbdnnnnnnnnnnnnnnnnnnnnnnndddddddddddddbK.",
    "KaccccccccccccccccccccccccccccccccccccccbaK",
    "KabccccccccccccccccccccccccccccccccccccbbaK",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    "..KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const card = { x: -1, y: 0, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK....",
    "...KSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK...",
    "..KSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSK..",
    ".KSAWWfffffffffffffffffffffffWWWWWWWWWWWWWWWWWWWASSK.",
    "KBAWWfgggggggggggggggRgggggggfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfggggggggggggggRRRggggggfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfgYYggggggggggRRRRRRggggfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfgYYYYYYgggggRRRRRRRRgggfWWWWaaaaaaaaaaaaWWWASBK",
    "KBAWWfgYYYYYYYYYYgDDWWYYDDgggfWWWaaaaaaaaaaaaaaWWASBK",
    "KBAWWfhYYYYYYYYYYYYYWWYYDDDhhfWWWaaaaaaaaaaaaaaWWASBK",
    "KBAWWfhYYYYYYYhhhhDDDDDDDDhhhfWWWaaaaaaaaaaaaaaWWASBK",
    "KBAWWfhhhhhYYYhhhhhhFFFFChhhhfWWWWaaaaaaaaaaaaWWWASBK",
    "KBAWWfhhhhYYYYYhhhhCFFFFChhhhfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfpppYYYYYYYpppCFFFFCppppfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfppYYYYYYYYYppRRRRRRppppfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfppYYYYYYYYYppRRRRRRppppfWWWWAAAAAAASSWWWWWWASBK",
    "KBAWWfooYYYYYYYYYooRRRRRRoooofWWWSAAAAAAASSSWWWWWASBK",
    "KBAWWfoooYYYYYYYoooCCCCCCCooofWWWSSSSSSSSSSSWWWWWASBK",
    "KBAWWfaaaaaaaaaaaaCCCCCCCCDaafWWWWSSSSSSSSSWWWWWWASBK",
    "KBAWWfaccccccccaaaCCCCCCCCDDafWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfaccccccccaaDCCCCCCCCDDDfWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfaaaadddddDDDDDDDDDDDDDDDWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWfaaaaaaaaDDDDDDDDDDDDDDDDWWWWWWWWWWWWWWWWWWWASBK",
    "KBAAWWffffffffffffffffDDDDDDDDWWWWWWWWWWWWWWWWWWAASBK",
    "KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSBK",
    ".KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSBK.",
    "..KBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK..",
    "...KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK...",
    "....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    ".....KKKKKKKKKKKKKKKKKBWWWWWBBKKKKKKKKKKKKKKKKKK.....",
    ".....................KBBWWWBBK.......................",
    "......................KBBWBBK........................",
    ".......................KBBBK.........................",
    "........................KBK..........................",
    ".........................K..........................."
  ] };

  const hand = { x: 11, y: 31, rows: [
    "............KK...............",
    ".........KKKBBK..............",
    "........KBBBCCBK.............",
    "........KBCWWWCBK............",
    "........KBCWWWCBK............",
    "........KBCWWWCBKKK..........",
    "........KBCWWWCBKBBKK........",
    "...KK...KBCWWWCSSCCBBKKKK....",
    "..KBBKK.KBCWWWCSSWWCCBBBBK...",
    ".KBBCBBKKCCWWWCSSWWWSSCCCBK..",
    ".KBCCWBBKCWWWWWSSWWWSSWWWCBK.",
    "KBCWWWWBBCWWWWWSSWWWSSWWWCCBK",
    ".KBCWWWWBCWWWWWWWWWWSSWWWCCBK",
    ".KBCCWWWWCWWWWWWWWWWWWWWWCCBK",
    "..KBCWWWWWWWWWWWWWWWWWWWWCCBK",
    "...KBCWWWWWWWWWWWWWWWWWWWCBK.",
    "...KBCCWWWWWWWWWWWWWWWWWWCBK.",
    "....KBCCWWWWWWWWWWWWWWWWCCBK.",
    ".....KBCCWWWWWWWWWWWWWCCCBK..",
    "......KBCCDBBBBBBBBBBBDCBK...",
    "......KBBDACCCCCCCCCCAADBK...",
    ".......KBDSCCCCCCCCCCSBDK....",
    "........KDBSSSSSSSSSSBBDK....",
    "........KDDBBBBBBBBBBBDDK....",
    ".........KDDDDDDDDDDDDDK.....",
    "..........KKKKKKKKKKKKK......"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 29) % 64;
    const touch = pulse(k, 5, 11, 16, 22);
    const popup = pulse(k, 12, 21, 47, 57);
    paint(link, 0, Math.round(touch));
    if (popup) stretch(card, 24, 33, .45 + popup * .55, popup);
    paint(hand, 0, Math.round(4 * touch));
    if (k >= 10 && k < 17) {
      const f = k - 10;
      stroke(17 - f, 32, 14 - f, 29, 2, "G");
      stroke(30 + f, 32, 33 + f, 29, 2, "G");
    }
    return canvas;
  };
})();
return linkpreview_16bit;
}
]);
