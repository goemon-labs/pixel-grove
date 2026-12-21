window.pixelBatch("571-16bit",[
function(){
const archivist_16bit = (() => {
  // 図書館の司書　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", a: "#202e63",
    s: "#f39964", t: "#ffdab3"
  };

  const reader = { x: -1, y: -1, rows: [
    "................KKKKK................",
    "............KKKKJJJJJKKKK............",
    "..........KKJJJJJJJJJJJJJKK..........",
    ".........KJJJJJJJOOOJJJJJJJK.........",
    ".......KKJJJJJJOOOOOOOJJJJJJKK.......",
    "......KJJJJJJOOTTOOOOOOOJJJJJJK......",
    ".....KJJJJJOOTTTTOJJJJOOOOJHJJJK.....",
    ".....KJJJJOTTTTTOJJJJJJJJJJJHJJK.....",
    "....KJJJJOTTTTOJJJJJJJJJJJJJJJJJK....",
    "...KHJJJHOTTOOJJJJJJHHJJJJJJJHJJHK...",
    "...KJJJJOOOOJJJJJJJHHHJJHHJJJJHJJK...",
    "...KJJJOOJJJJJJJJJHHHHHHHHHHJJJJJK...",
    "..KHJJJJJJJJJJJHHHHHHtHHHHHHDDDJJHK..",
    "..KHJJJJJJJHHHHHDDDtttHHHHDDDDDDDHK..",
    "..KHJJJJHHHHHHDDDDDDDtHHtDDDWWIDDDK..",
    "..KHHJJJJHHHHDDDWWIDDDttDDIWWWKIIDDK.",
    "..KOOOOOOOJHDDIWWWKIIDDtDDWWWWWKIDDK.",
    "..KOOOOODDDJDDWWWWWKIDDDDWWWKWWKIIDDK",
    ".KOOOOOODDDDDWWWKWWKIIDDDWWIKKKKIIDDK",
    ".KOOOOOOOODDDWWIKKKKIIDDDIIIKBBKIIDDK",
    ".KOOOOOOOOODDIIIKBBKIIDDDDIIIKKIIDDK.",
    ".KHOOOOOOOJJDDIIIKKIIDDtDDIIIIIIIDDK.",
    "..KOOOOOOOJHDDIIIIIIIDDttDDDIIIDDDK..",
    "..KHOOOOOHHHtDDDIIIDDDttttDDDDDDDK...",
    "..KOOOOOOOHsPPPPPDDDDtttttttDDDKK....",
    ".KHOOOOOOOHsPPPPPDDttHHHHttttsK......",
    ".KHOOOOOOOHKsssstttttttttttssWK......",
    ".KHHOOOOOHHKQZssssstttttsssWWWWK.....",
    "..KHOOOOHHKKQZZZWWsssssZWWWWWWK......",
    "..KOOOOOHK.KQZXXWWWWWWZWWWWWWQQK.....",
    ".KOOOOOOOK.KQXXXWWWWWWWWWWWWWQQK.....",
    "KHOOOOOOOHKQQXXXXWWWWZZWWWWWZQQQK....",
    "KHOOOOOOOHKQXXXXXWWXXZZZZWWZZQQQK....",
    "KHHOOOOOHHKQXXXXXXXXXXZZZZZZZQQK.....",
    ".KHMEEEEEMKXXXXXXXXXXXZZZZZZZQK......",
    ".KMPPPPPPPMXXXXXXXXXXZZZZZZZQK.......",
    ".KMMEEEEEMMXXXXXQQXXZZZZZZZZQQK......",
    "..KMMOOOMMXXXXXXQQXZZZQQZZZZZQK......",
    "..KHOOOOOHXXXXXQQQZZZZQQZZZZZQQK.....",
    "..KHOOOOOHXXXXXQQZZZZZQQZZZZZZQQK....",
    "..KHOOOOOHXXXXXQQZZZZZQQQZZZZZZQQK...",
    "..KHHOOOHHXXXXXQQZZZZZZQQZZZZZZQQK...",
    "...KHHHHHXXXXXQQQZZZZZZQQZZZZZZZQQK..",
    "....KHHHXXXXXXQQZZZZZZZQQZZZZZZZQQQK.",
    ".....KQZZZZZZZQQZZZZZQQQQQQZZZZZZQQK.",
    "....KQZZZZZZZZZZZZQQQQQQQQQHKKKKQQQQK",
    "....KQQQQQHttttQQQQQQQQQQtsHKKKKKKKK.",
    ".....KKKKHHHHHHHHHHQQQtHHHHHHHHHK....",
    ".......KHOOOOOOOOOOHKHHOOOOOOOOOHK...",
    "......KDJJJJJJJJJJJHDDJJJJJJJJJJHDK..",
    "......KDHJJJJJJJJJHHDDHJJJJJJJJHHDK..",
    ".......KDHHHHHHHHHHDKKDHHHHHHHHHDK...",
    "........KDDDDDDDDDDK..KDDDDDDDDDK....",
    ".........KKKKKKKKKK....KKKKKKKKK....."
  ] };

  const books = { x: 12, y: 26, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKK...",
    ".........KOOOOOOOOOOOOOOOOOOOOOK..",
    "........KOYYYYYYYYYYYYYYYYYYYYYOK.",
    ".KKKKKKKHGGGIWWWWWWWWWWWWWWWWWWWHK",
    "KQXXXXQKHGGGIWWWWWWWWWWWWWWWWWWWHK",
    "KQXXXXXQHGGGIIIIIIIIIIIIIIIIIIIIHK",
    "KQXXXXXXtttssIIIIIIIIIIIIIIIIIIIHK",
    "KQXXXXtFFFFFtsOOOOOOOOOOOOOOOOOHK.",
    "KQQXXttFFFFFttsHHHHHHHHHHHHHHHHK..",
    "KQQQXttFFFFFttsHFFFFFFFFFFFFFFFKK.",
    ".KQQQtttttttttsHFFFFFFFFFFFFFFFKK.",
    "..KQQHtttttttsHHIIIIIIIIIIIIIIIKK.",
    "...KQQHHtttssHHIIIIIIIIIIIIIIIIKK.",
    "...KQQQHHHHHHHaaaaaaaaaaaaaaaaKK..",
    "....KQQQQHHHKKKKKKKKKKKKKKKKKKK...",
    ".....KQQQQQQKKKKKKKKKKKKKKKKKK....",
    "......KKKKKK......................"
  ] };

  const top = { x: 18, y: 20, rows: [
    "...KKKKKKKKKKKKKKKKKKKK...",
    "..KEEEEEEEEEEEEEEEEEEEEK..",
    ".KEGGPPPPPPPPPPPPPPPPPPEK.",
    "KMRGGIFFFFFFFFFFFFFFFFFFMK",
    "KMRGGIFFFFFFFFQQQQFFFFFFMK",
    "KMEGGIIIIIIIIIQQQQIIIIIIMK",
    ".KMGGEEEEEEEEEQQQQEEEEEMK.",
    "..KMMMMMMMMMMMQQQQMMMMMK..",
    "...KKKKKKKKKKQQQQQKKKKK...",
    "............KQQKQQK.......",
    "............KQK.KQK.......",
    ".............K...K........"
  ] };

  const fingers = { x: 38, y: 22, rows: [
    "....KKK....",
    "...KsssK...",
    "..KtttttK..",
    ".KtFFFtttK.",
    ".KFFFFFttK.",
    "KHtOOOOttHK",
    "KHtttttttHK",
    "KHtttttttHK",
    ".KHOOOOtHK.",
    ".KHHsssHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 14) % 60;
    const slide = Math.max(0, Math.min(1, (k - 6) / 19, (39 - k) / 7));
    const x = Math.round(7 * slide);
    paint(reader);
    paint(books);
    tilt(top, 34, 27, .2 * slide, x);
    paint(fingers, x, -Math.round(3 * slide));
    if (k >= 34 && k < 41) shine(13, 16, 2);
    return canvas;
  };
})();
return archivist_16bit;
},
function(){
const rockettail_16bit = (() => {
  // 彗星のタヌキ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", a: "#202e63", c: "#258ee8", n: "#bcf4ff"
  };

  const raccoon = { x: -1, y: -4, rows: [
    ".............................KKK..................",
    "............................KRRRK.................",
    "...........................KPPPRRK................",
    "..........................KMPPPRRMK...............",
    "..........................KMPPPRRMK...............",
    ".......................KKKKMMRRRMMK...............",
    ".....................KKDDDDDMMMMMDDKK.............",
    "...................KKDDDDSSSDMMMSSSDDKKKK.........",
    ".................KKDDDDSSCCDDDCCCCSSDDHHHK........",
    "...............KKDDDDSCWWWWDDWCCCCCCSDDJJHK.......",
    "..............KJDDDSSWWWWWWWCCCCCCCCCSSDDJHK......",
    ".............KJODDSSCWWWCCCCCCCSSSSSSSSSDDHHK.....",
    ".............KOODDSCCCCCSSSSSSSSSSSSSSSSSDJHK.....",
    "............KJJDDSCCCCSSSSSSSSSSSSSSSSSSSSDHDK....",
    "............KJJDDCCCSSSSSSSSSSSSSSSBBBBBBBDHDK....",
    "............KJJDCCSSSSSBBBBBBBBBBBBBBBBBBBDHDK....",
    "............KDJDBBBBBBBBBBBBBBBBBBBBSSSSSDDDK.....",
    ".............KDSBBBBBBBBSSSSDDDDDDDDDDDDDDDDK.....",
    ".............KDDDDDDDDDDDDDDDIIIIOOOaaaaaaaJHK....",
    ".............KOOOOIaaaaaaaaIIIIIIOOOaaKKKaaaJK....",
    ".............KOOOOaaaaKKKKaaIIIIOOOaaKKWWKaaJK....",
    "............KHOOOaaaaKKKWWKaaIIOOOOaaKKWWKaaaHK...",
    "............KHOOaaaaaKKKWWKaaOOOOOaaaKKKKKaaaHK...",
    "............KHOaaaaaaKKKKKKaaaOOOOaaaKKKKKaaaaK...",
    "............KHIaaaaaaKKKKKKaaaFFFDDDaKcccKaaaaK...",
    "........KK..KHJIaaaaaKccccKFFFFFDDDDDFKKKaaaaHK...",
    "......KKDDKK.KHOaaaaaaKKKKFFFFFDDDDDDDFaaaaaIK....",
    "....KKDDDDDDKKHJOaaaaaaaaFFFFFFFDDDDDFFFaaIIIK....",
    "..KKDHHHDDDDDDHHJaPPPPPaaFFFFFFFFDDDFFFFIIIIIIK...",
    ".KDHHHHDDDDDDDJHHJPPPPPIIFFFFFFFFHFHFFFFIIIIIIK...",
    ".KDHHTTDDDDDDJJJHHJJJIIIIIFFFFFHHFHHHFFIIIIIIK....",
    ".KDHHTTDDDDDDJJJJHHJJJIIIIIFFFFFFFHGHFIIIIIKK.....",
    ".KDHHTTDDDDDDJJJJJHHJJJIIIIIIIFFFFHYGHIIIKK.......",
    ".KDHHTDDDDDDDJJJJJJHHHJJIIIIIIIIIHGYGHIHK.........",
    "KDHHTTDDDDDDDJJJJJJTHHJJJHHJJJIIIHGYGGHK..........",
    "KDHHTTDDDDDTDHJJJJTTJOOOOOJHHHHHHHGYGGHKKKKKKK....",
    "KDHHTTTDDDDTDHJJJJTJJOOOOOJJHHHHHGYYGGGHHHHJJJKK..",
    "KDHHHTTDDDDDDHJJJJTJJOOOOOJJHDGGGGYYGGGGGGOOOJJHK.",
    "KDDHHHTDDDDDTHHJJJTJJJJJJJJJHDGGYYYYGGGGGOOOOOJJK.",
    ".KDDHHHTDDDDTDHHJJTDJJJJJJJHDDYYYYYYGGGGDJOOOJJJDK",
    "..KDDHHHDDDDTDHHHJJTDDJJJHHDDGYYYYYYGGGGDJJJJJJJDK",
    "...KDDDHHDDDDDDHHHJTTDDDDDDDHHGGYYYYGGGGDDJJJJJDDK",
    "....KDDDHHTDDTDHHHHHTTTDDDIIIHHGGGYYGGGGGDDJJJDDK.",
    ".....KDDDHHHHHTDHHHHHHHDIIIIIHGGGGGGGGGGGHDDDDDK..",
    "......KDDDDHHHHDHHHHHHHHHDIIIHGGGGGGGGGGGGHDDDK...",
    ".......KKDDDDDHHHHHHHHHHHHDIIHGGGGGHGGGGGGHKKK....",
    ".........KKKDDDHHHHHHHHHHHDKIHGGGHHHHHGGGGHK......",
    "............KKKHHHHHHHHHHHDKHGGGHHHHHHHHGGGK......",
    "..............KKHHHHHHHHHDKKHGHHHHHHDDHHHHGHK.....",
    "...............KKKHHHHHDKKKDHHHKKKKKKKKKHHHHK.....",
    "................KKKKKKKKKKKKHKK.KKKKKKK.KKHHK.....",
    ".................KKKKKKKKK..K.....KKK.....KK......",
    "....................KKK..........................."
  ] };

  const plume = { x: -11, y: 25, rows: [
    "......KK..........",
    ".....KaaKKK.......",
    ".....KaaaaaKKK....",
    "......KaccaaaaKK..",
    "......KaacccccaaK.",
    ".......KacccccccK.",
    "......KKaaccccccK.",
    ".....KaaaacccnncK.",
    "....KaaacccnnnnnaK",
    "..KKaacccnnnnnnnaK",
    ".KaacccnnnnnccccaK",
    "KaaccccccccccccaaK",
    ".KKKaaaaaccccaaaaK",
    "....KKKaaccaaaaKK.",
    "......KacaaaaKK...",
    ".....KaaaaKKK.....",
    ".....KaaKK........",
    "......KK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 18, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 9) % 72;
    const flip = Math.max(0, Math.min(1, (k - 17) / 32));
    const arc = Math.sin(flip * Math.PI);
    const angle = -Math.PI * (1 - Math.cos(flip * Math.PI));
    const y = -Math.round(6 * arc + 1.4 * Math.sin(t * Math.PI / 18));
    if (k < 27 || k >= 67) tilt(plume, 23, 25, angle, 0, y);
    tilt(raccoon, 23, 25, angle, 0, y);
    if (k >= 49 && k < 61) shine(34, 31 + y, 3);
    return canvas;
  };
})();
return rockettail_16bit;
},
function(){
const clownfish_16bit = (() => {
  // さんご礁のクマノミ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const tail = { x: -1, y: 15, rows: [
    ".......KK..........",
    ".....KKDDK.........",
    "...KKDDDDDK........",
    "..KDDDDODDDK.......",
    "..KDDDOOODDDK......",
    ".KDDOOoOOODDDK.....",
    ".KDOOoooOOODDDK....",
    "KDDOOooooOOOODDK...",
    "KDDOoooooooOOODDK..",
    "KDDOoGGGooooOOODDK.",
    "KDDOoGGGGGGooOOODDK",
    "KDDOoooGGGGGGoOODDK",
    ".KDOooooooGGGOOODDK",
    ".KDOooooooTTOOOODDK",
    ".KDOooooTToOOOODDDK",
    ".KDOooTTooOOOODDDK.",
    ".KDOOooooOOODDDKK..",
    ".KDDOOOoOOODDKK....",
    "..KDDOOOOODDK......",
    "...KKDDODDKK.......",
    ".....KKDKK.........",
    ".......K..........."
  ] };

  const fish = { x: 9, y: 5, rows: [
    ".........................KK....................",
    "........................KKKKKKK................",
    "................KKK....KKKOOKKKKKK.............",
    "..............KKKKKKKKKKKOOOOOKKKKK............",
    "............KKKKKKKKKKKKKOOGGOOOKKK............",
    "..........KKKKKKKOOOOKKKOOOGGOOOOOKK...........",
    "........KKKKKOOTTOOOOOOOOOOGGGOOOOKK...........",
    ".......KKKOOOOOTTTOOOOOOOHHHGGOOOOOKK..........",
    ".......KKKOOOOOOTTTODDHHHOKCCCHHOOOKK..........",
    ".......KKKOOOOOOOHDWDDOTTTKCWWWWWKHHKK.........",
    ".......KKKOOOOOHDWWWDTTTTTKCWWWWWKOOHHK........",
    ".......KKOOOOHDWWWWWDTTTTTKCWWWWWKoooHHK.......",
    ".......KKOOHHHDWWWWDDTTTTTKCWWWWKTTTToHHK......",
    ".......KKHHHOoDWWWWDooooooKCWWWWKooooooHHK.....",
    "......KKDHOooTDDWWWDooooooKCWWWWKoooooooOHK....",
    "....KKDWDooTToDDWWWDoooooKCCWWWWKoooKKKKoOHK...",
    "..KKDWWWDDooooDDWWDooooooKCCWWWKoooKKKWWKOOHK..",
    ".KHDWWWWDDoooDDCWWDooooooKCCWWWKoooKKKWWKoOOHK.",
    "KHODWWWWWDoooDDCWWCDoooooKCCWWWKoooKKKKKKooOHK.",
    "KHODWWWWWDooDDCWWWWDDooooKCCWWWCKooKKKKKKoooHK.",
    ".KHDDWWWWDDoDDCWWWWCDDoooKCCWWWCKooKHHHHKooOOHK",
    ".KHODWWWWDDDDCWWWWWWCDoooKCCWWWWKoooKKKKoooOOHK",
    ".KHODWWWWWDDDCWWWWWWWCDooKKCCWWWKKooooooooOOOHK",
    ".KHHDDWWWWDDCWWWWWWWWCDDooKCCCWWCKoPPPPoooOKKHK",
    "..KHDDWWWWDDDCWWWWWWWWCDDoKCCCWWCKoPPPPoKKKOHK.",
    "..KHHDDWWDDDDCCWWWWWWCCDDoKCCCCWCKKooooooOOHK..",
    "...KHHDDDDDODDCCWWWWWCCDooKKCCCCCKKoooooOOHK...",
    "....KKHDDOOODDCCCWWWCCDDoooKCCCCCCKooOOOHHK....",
    "......KKHHOOODDCCCWCCCDDoooKCCCCCCKKOOOHHK.....",
    "........KKHHODDCCCCCCCDooooKCCCCCCKKOOHHK......",
    ".........KKHHHDDCCCCCCDOOOOKKCCCCKKHHHHK.......",
    ".........KKKKHDDCCCCCDDOOOOOKCCKKHHHHKK........",
    "..........KKKOODDDCCCDOOOOOHKKKHHHKKK..........",
    "..........KKKOOOOHDDDDHHHHHHKHKKKK.............",
    "..........KKKOOOOOOOOHHHHHHKKK.................",
    "..........KKKKKKOOOOOOOOKKK....................",
    "...........KKKKKKKKKOOOKKK.....................",
    "..............KKKKKKKKKKK......................",
    "....................KKKK......................."
  ] };

  const fin = { x: 21, y: 26, rows: [
    ".....KKKKKKKKKKKK.",
    "....KKKKKKKKKKKKKK",
    "...KKKOOOOOTYTTOKK",
    "..KKKOOTTTYYTTOKK.",
    "..KKKOTTYYTTOOOKK.",
    ".KKKOTTTTTTOOOKK..",
    "KKKOTTTTTTOOOOKK..",
    ".KKOOOTTOOOOOKK...",
    ".KKKOOOOOOOOOKK...",
    "..KKOOOOOOOOKK....",
    "..KKKKKKKKKKKK....",
    "...KKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const brake = Math.max(0, Math.min(1, (t - 17) / 7, (39 - t) / 9));
    const x = Math.round(2 * Math.sin(a - 1.25)), y = Math.round(2 * Math.sin(a));
    const sweep = Math.sin(4 * a) * (1 - .86 * brake);
    tilt(tail, 14, 26, .41 * sweep, x, y);
    paint(fish, x, y);
    tilt(fin, 36, 27, -.88 * brake + .12 * sweep, x, y);
    return canvas;
  };
})();
return clownfish_16bit;
},
function(){
const beadstaff_16bit = (() => {
  // 雷神の数珠　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", n: "#bcf4ff", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff"
  };

  const rosary = { x: 0, y: -2, rows: [
    "........................KKK........................",
    ".....................KKKgggKK......................",
    "................KKK.KhhhhhhhgK..KKK................",
    ".............KKKgggKKhiWWiihggKKgggKK..............",
    "............KhhhhhhhghiWWiihhhhhhhhhgK.............",
    "............KhiWWiihggiiiiihhhiWWiihggK............",
    ".........KKKhhiWWiihhghhhhhhhhiWWiihhgKKKK.........",
    "......KKKggghhiiiiihhgfhhhhhhhiiiiihhgfgggKK.......",
    ".....KhhhhhhhhhhhhhhhgfhhhgghhhhhhhhhhhhhhhgK......",
    ".....KhiWWiifhhhhhhhggffgggffhhhhhhhhiWWiihggK.....",
    "....KhhiWWiihhhhhhgggffffffffhhhhhghhiWWiihhgK.....",
    "....KhhiiiiihfffgggfffKKfffKKfffggghhiiiiihhgfK....",
    "....KhhhhhhhhhfffffffK..KKK..KfffffhhhhhhhhhgfK....",
    "....KfhhhhhhhggffffKK.........KKffffhhhhhhhggfK....",
    "..KKKghhhhhgggfKKKK.............KKKKhhhhhgggggKK...",
    ".KhhhhfffgggfffK...................KfffghhhhhhhgK..",
    ".KhiWWifffffffK.....................KfffhiWWiihggK.",
    "KhhiWWiihfffKK.......................KKhhiWWiihhgK.",
    "KhhiiiiihhgfK.........................KhhiiiiihhgfK",
    "KhhhhhhhhhgfK.........................KhhhhhhhhhgfK",
    "KfhhhhhhhggfK.........................KfhhhhhhhggfK",
    ".KhhhhhgggfK...........................KhhhhhgggfK.",
    ".KfffgggfffK...........................KfffgggfffK.",
    ".KhfffffffK............................KhhhhhhhgK..",
    ".KhiWfffhggK...........................KhiWWiihggK.",
    "KhhiWWiihhgK..........................KhhiWWiihhgK.",
    "KhhiiiiihhgfK.........................KhhiiiiihhgfK",
    "KhhhhhhhhhgfK.........................KhhhhhhhhhgfK",
    "KfhhhhhhhggfK.........................KfhhhhhhhggfK",
    ".KhhhhhgggfgKK......................KKKggghhhgggfK.",
    ".KfffgggfffhhgK....................KhhhhhhhgggfffK.",
    "..KfffffffiihggK...................KhiWWiihggfffK..",
    "...KKfffWWiihhgKKKK.............KKKhhiWWiihhgfKK...",
    "....KhhiiiiihhgfgggKK..KKKKK.KKKggghhiiiiihhgfK....",
    "....KhhhhhhhhhgfhhhhgKKOOOOOKhhhhhhhghhhhhhhgfK....",
    "....KfhhhhhhhggfWiihgOGGGGGOOOiWWiihgghhhhhggfK....",
    ".....KhhhhhgggfWWiihGYYYOOOHGOOWWiihhghhhgggfK.....",
    ".....KfffgggfffiiiiGYGGGGGHHOGOHiiihhgfgggfffK.....",
    "......KfffffffhhhhhGYGYYYHHGOOOOhhhhhgffffffK......",
    ".......KKffffhhhhhGGGGYYHHHGGOGOhhhhggffffKK.......",
    ".........KKKKhhhhhGGGGYHHHHHHHHOHhgggfKKKK.........",
    "............KfffggGGGGHHHHHHHOHOHggfffK............",
    ".............KffffHGHHHHHHHHOOHOHffffK.............",
    "..............KKfffGGGGGGHHGOHOHfffKK..............",
    "................KKKHGHHHHHOHHHOHKKK................",
    "..................KHHOHHHHHHHOHHK..................",
    "...................KHHHHHHHOHHHK...................",
    "....................KHHHHHHHHHK....................",
    ".....................KKKHHHKKK.....................",
    "........................KKK........................"
  ] };

  const fringe = { x: 21, y: 42, rows: [
    "...KK.....",
    "..KMMK....",
    "..KMMK....",
    "..KMPMK...",
    ".KMMPMK...",
    ".KMRPRMK..",
    ".KMRPRMK..",
    ".KMRPRMK..",
    "KMMRPRMMK.",
    "KMRRRRRMK.",
    "KMRRRRRMMK",
    ".KMMRRRMMK",
    "..KKMMMKK.",
    "....KKK..."
  ] };

  const knot = { x: 19, y: 41, rows: [
    "...KKKKKKK...",
    "..KOOOOOOOK..",
    ".KOYYYYYYYOK.",
    "KHOGGGGGGOOHK",
    ".KHOOOOOOOHK.",
    "..KHHHHHHHK..",
    "...KKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 26) % 60;
    const shock = Math.max(0, Math.min(1, (k - 26) / 4, (49 - k) / 12));
    for (let i = -2; i <= 2; i++) tilt(fringe, 25, 44, i * (.29 + .38 * shock));
    paint(rosary);
    paint(knot);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const age = k - 4 * j;
        if (age < 0 || age > 10) continue;
        const angle = j * Math.PI / 7;
        const x = 25 + Math.round(side * 19 * Math.sin(angle));
        const y = 21 - Math.round(17 * Math.cos(angle));
        if (age < 6) {
          disk(x, y, 3, "i");
          const flash = j < 4 ? 1 : -1;
          for (let z = -3; z <= 3; z++) span(x - z * flash + (z > 0 ? 2 : 0) - 1, y + z, 2, "W");
        } else if (age < 9) shine(x, y, 3, "n");
      }
    }
    if (shock > .35) shine(25, 38, 4, "W");
    return canvas;
  };
})();
return beadstaff_16bit;
},
function(){
const cheesecake_16bit = (() => {
  // ベイクドチーズケーキ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const cake = { x: -1, y: 10, rows: [
    ".......................KKKKK.................",
    "................KKKKKKKTTTTTK................",
    "..............KKTTTTTTTTIIIITKK..............",
    "...........KKKTTTTIIIIYYYYYIITTKK............",
    ".........KKTTTIIYYYYYYYGGGYYIITTHK...........",
    ".......KKTIIIIYYYFFFGGGGGGGGYYIITHK..........",
    "......KTIIIIYYYFFFFFGGGGGGGGGYYIITHK.........",
    "....KKIIIIYYFFFFFFGGGGGGGGGGGGYYIITTK........",
    "...KTIIIYYFFFFFFGGGGGGGGGGGGGGGGYIITTK.......",
    "..KIIIYYFFFFFGGGGGGGGGGGGGGGGGGGGYIITTK......",
    ".KIIYYYGFFFGGGGGGGGGGGGGGGGGGGGGGGGYITTKK....",
    "KHIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYIITTK...",
    "KHIIIYGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYIITTK..",
    "KHIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGYYYYIIIIITTK.",
    "KHITIIYYYYGGGGGGGGGGGGGGGGGGGYYYYYIIIIIIIITK.",
    "KHTFIIIYYYYGGGGGGGGGGGGGGGGYYYYIIIIIIIIIIITHK",
    "KHTFIIIYYYYYYGGGGGGGGGGYYYYYYIIIIIIIIIIIIITHK",
    "KHTFTIIIIYYYYYYGGGYYYYYYYYIIIIIIIIIIIIIIIITHK",
    "KHTFFIIIIIIIIYYYYYYYYYYIIIIIIIIIIIIIIIIIIITHK",
    "KHTIFTTIIIIIIIIIIYYYYIIIIIIIIIIIIIIIIIITTTTHK",
    "KHOIFFFTTTTIIIIIIIIIIIIIIIIIIIIIIITTTTTTFFIHK",
    "KHOTFFFFFFFTTTTIIIIIIIIIIIIITTTTTTFFFFFFFFIHK",
    "KHOTFFFOOOFFFFTTTTTIIIITTTTTFFFFFFFFFFFFFFIHK",
    "KHOTFFFOOOFFFFFFFFTTTTFFFFFFFFFFFFFFFFFFFFOHK",
    "KHOTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHK",
    "KHOTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHK.",
    ".KHTIIIFFFFFFFFFFFFFFFFFFFFOOOFFFFFFFFFIIIHK.",
    ".KHTTIIIIFFFFFFFFFFFFFFFFFFOOOFFFFFIIIIIIIHK.",
    "..KHTIIIIIIFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIHK.",
    "..KHOIIIIIIIIFFFFFFFFFFFFFIIIIIIIIIIIIITTTHK.",
    "...KHOOIIIIIIIIIIFFFFFIIIIIIIIIIIITTTTTTOOHK.",
    "...KHOOOOIIIIIIIIIIIIIIIIIIIITTTTTTTOOOOOOHK.",
    "....KHOOOOTTIIIIIIIIIIITTTTTTTTTOOOOOOOHHHHK.",
    "....KHHHOOOOTTIIIITTTTTTTTTTOOOOOOHHHHHHHHHK.",
    ".....KKHHHOOOOJJJJTTTTTTOOOOOHHHHHHHHHHHKKK..",
    ".......KKHHHHOJJJJTTOOOOHHHHHHHHHHHKKKKK.....",
    ".........KKHHHHOOOOHHHHHHHHHHHKKKKK..........",
    "...........KKHHHHHHHHHHHKKKKKK...............",
    ".............KKHHHHKKKKK.....................",
    "...............KKKK.........................."
  ] };

  const slice = { x: 37, y: 20, rows: [
    ".KK............",
    "KHTKK..........",
    "KHTTTK.........",
    "KHYTTTK........",
    "KHYYYTTKK......",
    "KHYYYYYTTK.....",
    "KHYYYYYYYTK....",
    "KHYYYYYYYYYKK..",
    "KHYYYYYYYYYYTK.",
    "KHYYYYYYYTTTTTK",
    "KHYYYTTTTTTFIHK",
    "KHTTTFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFFFFIHK",
    "KHFFFFFFFIIIIHK",
    "KHFFFIIIIIOOOHK",
    "KHIIIOOOOOOOOHK",
    "KHOOOOOOOOOOOHK",
    "KHOOOOOOOOHHHHK",
    "KHOOOHHHHHHHKK.",
    "KHHHHHHHKKKK...",
    "KHHHKKKK.......",
    ".KKK..........."
  ] };

  const fork = { x: 39, y: 0, rows: [
    ".............KKKK.",
    "............KCCCBK",
    "............KWCCBK",
    "...........KCWCCBK",
    "...........KWCCCBK",
    "...........KWCCBBK",
    "..........KCWCCBK.",
    "..........KCWCCBK.",
    "..........KWCCBBK.",
    ".........KCWCCBK..",
    ".........KCWCCBK..",
    ".........KWCCBBK..",
    ".........KWCCBK...",
    "........KCWCCBK...",
    "........KWCCCBK...",
    "........KWCCBBK...",
    ".......KCWCCBK....",
    ".......KCWCCBK....",
    "....KKKKWCCBBK....",
    "...KBBBBWCCBK.....",
    "...KAABBBBBBK.....",
    "...KAABSSBAABK....",
    "..KAAABSSBAABK....",
    "..KAAKSSSAAABK....",
    "..KAAKSSCAAKK.....",
    ".KAAAKSSCAAK......",
    ".KAAKSSSAAAK......",
    ".KAAKSSKAAK.......",
    "KAAAKSSKAAK.......",
    "KAAKSSSAAAK.......",
    "KAAKSSKAAK........",
    ".KKKSSKAAK........",
    "....KK.KK........."
  ] };

  const lemon = { x: 4, y: -1, rows: [
    "..........HHHHH..........",
    ".......HHHGGGGGHHH.......",
    "......HGGGGGGGGGGGH......",
    ".....HGGGGFFFFFGGGGH.....",
    "....HGGGFFFYWYFFFGGGH....",
    "...HGGFFYYYYWYYYYFFGGH...",
    "..HGGFWYYYYYWYYYYYWFGGH..",
    ".HGGGFYWYYYYWYYYYWYFGGGH.",
    ".HGGFYYYWYYYWYYYWYYYFGGH.",
    ".HGGFYYYYWYYWYYWYYYYFGGH.",
    "HGGFFYYYYYWYFYWYYYYYFFGGH",
    "HGGFYYYYYYYFFFYYYYYYYFGGH",
    "HGGFWWWWWWFFFFFWWWWWWFGGH",
    "HGGFYYYYYYYFFFYYYYYYYFGGH",
    "HGGFFYYYYYWYFYWYYYYYFFGGH",
    "HTGGFYYYYWYYWYYWYYYYFGGTH",
    ".HGGFYYYWYYYWYYYWYYYFGGH.",
    ".HGGGFYWYYYYWYYYYWYFGGGH.",
    ".HTGGFWYYYYYWYYYYYWFGGTH.",
    "..HTGGFFYYYYWYYYYFFGGTH..",
    "...HTGGGFFFYWYFFFGGGTH...",
    "....HTGGGGFFFFFGGGGTH....",
    ".....HTGGGGGGGGGGGTH.....",
    "......HTTTGGGGGTTTH......",
    ".......HHHTTTTTHHH.......",
    "..........HHHHH.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const k = (t + 8) % 54;
    const fall = Math.max(0, Math.min(1, (k - 8) / 11, (48 - k) / 9));
    const separate = Math.max(0, Math.min(1, (k - 22) / 10, (47 - k) / 9));
    paint(cake);
    lemon.rows.forEach((row, j) => {
      const y = 22 - Math.round((22 - lemon.y - j) * (1 - .6 * fall));
      for (let i = 0; i < row.length; i++) dot(lemon.x + i + Math.round(fall * 3), y, row[i]);
    });
    const dx = Math.round(7 * separate), dy = -Math.round(4 * separate);
    paint(slice, dx, dy);
    const cut = Math.max(0, Math.min(1, (k - 10) / 13, (53 - k) / 9));
    tilt(fork, 45, 23, -.32 * separate, dx, dy - 7 + Math.round(10 * cut));
    return canvas;
  };
})();
return cheesecake_16bit;
},
function(){
const drawers_16bit = (() => {
  // からくりたんす　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    p: "#ff90b5"
  };

  const dresser = { x: -1, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KJIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTJK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    ".KjJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjOHjK.",
    ".KjJJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjJJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOHjK.",
    ".KjTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOHjK.",
    ".KjTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjTJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjJJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjJJjjDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOHjK.",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjK",
    "KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KjJJJJJJJHjjjjjjjjjjjjjjjjjjjjjjJJJJJJJHjKK..",
    "..KjHJJJJJHHjKKKKKKKKKKKKKKKKKKKKjHJJJJJHHjK...",
    "..KjjHHHHHHjjK..................KjjHHHHHHjjK...",
    "...KjjjjjjjjK....................KjjjjjjjjK....",
    "....KKKKKKKK......................KKKKKKKK....."
  ] };

  const drawer = { x: 3, y: 6, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjTTTTTTTTTTTTTOOOGGGOOOOOOOOOOOOOOOOjK",
    "KjJJJJJJJJJJJJJJJYYYGGJJJJJJJJJJJJJJHjK",
    "KjJJJJOOOOOOOOOOYYYYYGGOOOOOOOJJJJJJHjK",
    "KjJJJJOOOOOOOOOHGYYYGGGHOOOOOOJJJJJJHjK",
    "KjJJJJJJJJJJJJJHGGGGGGGHJJJJJJJJJJJJHjK",
    "KjJJJJJJJJJJJJJHHGGGGGHHJTTTTTTTTTJJHjK",
    "KjJJHHHHHHHHHHJJHHGGGHHJJJJJJJJJJJJJHjK",
    "KjHJJJJJJJJJJJJJJHHHHHJJJJJJJJJJJJJHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const mouse = { x: 25, y: 24, rows: [
    ".........KKK...................",
    "........KAAAK..................",
    ".......KCpppAK.................",
    "......KCpppppAK................",
    ".....KBpppppppBK...............",
    "....KKBpppppppBK...............",
    "...KCWBpppppAAAKKKK............",
    "..KCWWWBppppWWAAAAAKKK.........",
    ".KCWWWWWBppAWWWWWWAAAAK........",
    ".KCCWWWWWBBAWWWWWWKKWAAK.......",
    "KCCCCWWWWWAAWWWWWKWWKWWAKKK....",
    "KSCCCCCCCCAWWWWWWKWWKWWWAAPK...",
    "KSCCCCCCCAAWWWWWWKHHKWWWWPPPK..",
    ".KSCCCCCCAAWWWWWWWKKWWWWPPPPPK.",
    ".KSSCCCCAAAWWWWWWWWWWBBBBBBBBBK",
    "..KSSSSAAAAAAAAWWWWWWAABBKPKKK.",
    "...KKSSWWWCCSSAAAAAAAKKKKBBKK..",
    ".....KSCCCCCSKKKKKKKK....KKBBK.",
    "......KCCCCCK..............KK..",
    ".......KSSSK...................",
    "........KKK...................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 45) % 72;
    paint(dresser);
    for (let i = 0; i < 3; i++) {
      const age = k - 16 * i;
      const hold = i === 2 ? 31 : 12;
      const slide = Math.max(0, Math.min(1, age / 5, (hold - age) / 5));
      paint(drawer, Math.round(3 * slide), i * 12 + Math.round(6 * slide));
    }
    if (k >= 36 && k < 61) {
      const peek = Math.min(1, (k - 36) / 6, (61 - k) / 5);
      const dx = Math.round(-15 * (1 - peek));
      const dy = Math.round(6 * (1 - peek));
      mouse.rows.forEach((row, j) => {
        const y = mouse.y + j + dy;
        for (let i = 0; i < row.length; i++) {
          const x = mouse.x + i + dx;
          if (y < 38 || peek === 1) dot(x, y, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return drawers_16bit;
},
function(){
const osmanthus_16bit = (() => {
  // 金木犀の香り　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const branch = { x: 1, y: 0, rows: [
    "...................K.................................",
    "..................KVK................................",
    "..................KVVK.........................KKK...",
    ".................KVUVK.....................KKKKVVVK..",
    ".................KVUUVK................KKKKVVVVVVK...",
    ".................KVUUVVK............KKKVVVVVVUUVVK...",
    ".................KNLUUVVK.........KKVVVVVNNUUUVVK....",
    "................KVULUUNVK.......KKVVVVNNUUUUUNVVK....",
    "................KVULUUUVVK....KKVVNNNUUUUULLNVVK.....",
    "................KVUULUUNVVK..KVVNNNUUUUUULLLVVVK.....",
    "...............KVNUULUUNNVVK.KVVNUUUUUULLLLNVVK......",
    "...............KVNUULUUNNVVK.KVNNUUUUULLLLNVVVK......",
    "..K............KVNUULUNNNNVVKVVNUUUUULLLNNNVVK.......",
    ".KVKK..........KVUUULUNNNNVVKVVNUUULLLLNNNVVVK.......",
    ".KVVVK........KVNUUULUNNNNVVKVNUUULLLLNNNVVVK........",
    ".KVNUVKK......KVNUUUULNNNNVVKVNUULLLNNNNNVVVK........",
    ".KVNUUVVK.....KVNNUUULNNNVVKVNUUULLNNNNNVVVK.........",
    ".KVNUUUNVKK....KVNUUULNNNVVKVNUUUNNNNNVVVVK..........",
    ".KVNUUUUNNVK...KVNNUULNNNVVKVUUNNNNVVVVVKK...........",
    ".KVVUUUUNNNVK...KVNUUNNNNVVONUNNNVVVVVKKKKKKK........",
    ".KVVULUUUNNNVK..KVNNUNNNVVVVNNVVVVVVKKKVVVVVVKK......",
    ".KVVNLUUUUNNVK...KVNNNNVVVVVVVVVKVVVVVVVVVVVVVVKKK...",
    "..KVNULUUUNNNVK..KVNNNNVVVOJKKKKVVVVVVVVVVVVVVVVVVKK.",
    "..KVNULUUUNNNNK...KVNNVVVVJJK.KVVVNNNNNNNNNNNNNNNNVVK",
    "..KVNUULUUNNNNVK..KVNVVVVVJK.KVVNNNNNNNNNNNUUUNNNVVK.",
    "..KVNUULUUNNNNNK...KVVVVJJHKKVVNNNNNNNNNUUUUUUNVVVK..",
    "..KVNUUULUNNNNNVK..KVVJJJHHVVNNNNNNNNUUUUUUUNNVVKK...",
    "..KVVNUULUNNNNNNK...KJJJHHVNNNNNNNNUUUUUUNNNNVVK.....",
    "..KVVNNNULNNNNNNVK.KJJJHHVNNNNNNUUUUUUNNNNNVVVK......",
    "..KVVNNNNLNNNNNVK.KJJJHHNNNNNUUUUUUUNNNNNNVVKK.......",
    "..KVVNNNNNLNNNNVKKJJJHHNNNNUUUUUUNNNNNNNVVVK.........",
    "...KVVNNNNLNNNVKKJJJHHVVVNNUUUNNNNNNNNVVVKK..........",
    "....KVVNNNNLNNVKJJJHHHHKVVVNNNNNNNNVVVKKK............",
    ".....KKVNNNLNVKJJJHHHHKKKKKVVNNNVVVVKK...............",
    ".......KVVNNNKJJJHHHHKVVVVKKKKVVVKKK.................",
    "........KVVNVJJJHHHHVVVVNNNVVVVKKK...................",
    ".........KKVJJJHHHVVVVNNNUUUNVVVVVK..................",
    ".........KHJJJHHVVVNNNUUUUUUUUNNVVVK.................",
    "........KHJJJHVVNNUUUUUUUUUUUUUUNNVVK................",
    ".......KHJJJVVNUULLLLUUUUUUUUUUUUUNVVK...............",
    "......KHJJVVNUUUULLLLLLLLUUUUUUUUUUNVVK..............",
    ".....KHJJJHHVVNNNUUULLLLLLLLLLUUUUUUNVVK.............",
    "....KHJJJHHHKKVVVNNNNNNULLLLLLLLLLUUUNVVK............",
    "...KHJJJHHHK..KKVVVNNNNNNNNNNLLLLLLLLUNVK............",
    "..KHJJJHHHK.....KKVVVVNNNNNNNNNNNLLLLUUNVK...........",
    ".KHHJJHHHK........KKVVVVVVVVNNNNNNNNNNNNNVK..........",
    "KHHHHHHHK...........KKVVVVVVVVVVVVVVVNNNNNVK.........",
    "KHHHHHHK..............KKKKKKKVVVVVVVVVVVVVVVK........",
    "KHHHHHK......................KKKKKKKKKKVVVVVVK.......",
    "KHHHHK.................................KKKKKK........",
    ".KKKK................................................"
  ] };

  const buds = { x: 12, y: 11, rows: [
    "...................KKK.......",
    "..................KOOOK......",
    ".................KTTTOOK.....",
    "................KHTTTOOHK....",
    "...........KKK..KHTTTOOHK....",
    "..........KOOOK.KHHOOOHHK....",
    ".........KTTTOOK.KHHHHHK.....",
    "........KHTTTOOHK.KHHHK......",
    "........KHTTTOOHK..KKK.KKK...",
    "........KHHOOOHHK.....KOOOK..",
    ".........KHHHHHK.....KTTTOOK.",
    "...KKK....KHHHK.....KHTTTOOHK",
    "..KOOOK....KKK......KHTTTOOHK",
    ".KTTTOOK....KKK.....KHHOOOHHK",
    "KHTTTOOHK..KOOOK.....KHHHHHK.",
    "KHTTTOOHK.KTTTOOK.....KHHHK..",
    "KHHOOOHHKKHTTTOOHK.....KKK...",
    ".KHHHHHK.KHTTTOOHK...........",
    "..KHHHK..KHHOOOHHK...........",
    "...KKK....KHHHHHK.KKK........",
    "...........KHHHK.KOOOK.......",
    "............KKK.KTTTOOK......",
    "...KKK.........KHTTTOOHK.....",
    "..KOOOK........KHTTTOOHK.....",
    ".KTTTOOK.......KHHOOOHHK.....",
    "KHTTTOOHK.......KHHHHHK......",
    "KHTTTOOHK........KHHHK.......",
    "KHHOOOHHK.........KKK........",
    ".KHHHHHK.....................",
    "..KHHHK......................",
    "...KKK......................."
  ] };

  const gold = { x: -7, y: -7, rows: [
    "......HHH......",
    ".....HTTTH.....",
    "....HGGGTTH....",
    "...HJGGGTTJH...",
    "..HTJGGGTTTTH..",
    ".HGGJJGGGGGTTH.",
    "HJGGGFFFYGGTTJH",
    "HJGGGOYYYOGTTJH",
    "HJJTTGYYYTTTJJH",
    ".HJJJGGOTTJJJH.",
    "..HJJGGGTTJJH..",
    "...HJJTTTJJH...",
    "....HJJJJJH....",
    ".....HJJJH.....",
    "......HHH......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 36) % 72;
    paint(branch);
    paint(buds);
    const places = [[32,15],[24,19],[36,23],[16,26],[25,28],[31,34],[16,37]];
    places.forEach(([x,y], i) => {
      const age = k - 4 * i;
      if (age > 1 && k < 69 - i * 2) tilt(gold, 0, 0, i * .39, x, y);
    });
    for (let i = 0; i < 2; i++) {
      const u = k - 25 - i * 8;
      if (u < 0 || u > 28) continue;
      const x = Math.round(17 + 14 * i + 4 * Math.sin(.26 * u));
      shine(x, 25 - u, 2, "Y");
      if (u >= 6) disk(x - 3, 30 - u, 1, "G");
    }
    return canvas;
  };
})();
return osmanthus_16bit;
},
function(){
const stapler_16bit = (() => {
  // ホチキスで綴じる　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const base = { x: -2, y: 18, rows: [
    "...KKKKKKKKKKKKKK...................................",
    "..KKKKKKKKKKKKKKKK..................................",
    "..KKDDDDDDDDDDDDKK..................................",
    "..KKDDDDDDDDDDDDKKK.................................",
    "..KKDDBBBAAABBDDDKK.................................",
    "..KKDDBBCCCAABDDDKK.................................",
    "..KKDDBCCCCCAABDDKK.................................",
    "..KKDDDACCCAAADDDKKK................................",
    "..KKDDDAAAAAAADDDDKK................................",
    "..KKDDDDAAAAADDDDDKK................................",
    "..KKDDBDDAAADDBBDDKK.....KKKKKKKKKKKKKKKKKK.........",
    "..KKDDBBDDDDDBBBDDKKK...KKKKKKKKKKKKKKKKKKKK........",
    "..KKDDBBBDDDBBBBDDDKK..KKKBSSSSSSSSSSSSSSBKKK.......",
    "..KKDDBBBBBBBBBBDDDKKKKKKBCCCCCCCCCCCCCCCCBKKKKK....",
    "..KKDDBBBBBBBBBBBDDKKKKKKBSAAAAAAAAAAAAASSBKKKKKK...",
    "..KKDDBBBBBBBBBBBDDaaaaaaBBSSSSSSSSSSSSSSBBaaaaKKK..",
    ".KKKDDBBBBBBBBBBBDDDCCCCCCBBBBBBBBBBBBBBBBCCCCcaKKK.",
    "KKKaDDBBBBBBDDDDDDDDCCCCCCCCCCCCCCCCCCCCCCCCCCbaaKKK",
    "KKDbDDDDDDDDDDDDDDDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDKK",
    "KKDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDKK",
    "KKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaDKK",
    "KKKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaDKKK",
    ".KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const paper = { x: 20, y: 22, rows: [
    "............BBBBBBBBBBBBBBBBBBBBB..",
    "..........BBWWWWWWWWWWWWWWWWWWWWWB.",
    ".........BWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".......BBWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".....BBWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "....BWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "..BBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWSB",
    ".BSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSB",
    ".BSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSB",
    ".BSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSB",
    ".BSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSB",
    ".BSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSB",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB."
  ] };

  const arm = { x: 0, y: 8, rows: [
    "...............................KKKKKKKK..........",
    "................KKKKKKKKKKKKKKKMMMMMMMMKK........",
    "........KKKKKKKKMMMMMMMMMMMMMMMEEEEEEEEMMKK......",
    "......KKMMMMMMMMMEEEEEEEEERRRRRRPPPPPPPREMMKK....",
    ".....KMMMEERRRRRRRPPPPPPPPPPPPPPPPPPPPPPPEEMMKK..",
    "....KMMEERPPPPPWWWWWWWPPPPPPPPPPPPPPPPPPPPREEMMK.",
    "..KKMMERPWWWWWWWWWWWWWPPPPPPPPPPPPPPRRRRRRRREEMK.",
    ".KMMERPPPWWWWWWWPPPPPPPPPPRRRRRRRRRRRRRRRRRRREMK.",
    "KMMEERRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMK",
    "KMEEEEESSSRRRRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEMK.",
    "KMMMMMAAASSEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK.",
    "KMMMMAAAAASSMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK..",
    ".KKKDSAAASSSDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "...KDSSSSSSSDSDCCCCCCCCCCCCCCCCCCCCCDDAAAABDK....",
    "...KDDSSSSSDDSSSSSSSSSSSSSSSSSSSSSSSSSAAAABDK....",
    "....KDDSSSDDBBBBBBBBBBBBBBBBBBBBBBBBBBAAAADK.....",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAK......",
    "......KDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAK......",
    ".......KKK...........................KAAAAK......",
    "......................................KKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const k = (t + 24) % 54;
    const press = Math.max(0, Math.min(1, (k - 15) / 6, (31 - k) / 7));
    const dx = Math.round(Math.max(0, 13 - k, k - 38) * 2.6);
    paint(base);
    if (k > 3 && k < 50) {
      paper.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = paper.x + i + dx;
          if (x <= 55) dot(x, paper.y + j, row[i]);
        }
      });
      if (k > 21 && dx < 17) {
        span(35 + dx, 29, 6, "D");
        span(36 + dx, 30, 6, "S");
        span(35 + dx, 28, 5, "W");
      }
    }
    tilt(arm, 8, 24, -.45 + .5 * press);
    return canvas;
  };
})();
return stapler_16bit;
},
function(){
const fishingnet_16bit = (() => {
  // 捕獲成功　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const net = { x: 1, y: 25, rows: [
    ".......................KKKKK.",
    "......................KHOOOHK",
    ".....................KHOIOOHK",
    "....................KHOIOOOHK",
    "...................KHOIOOOHHK",
    "..................KHOIOOOHHHK",
    ".................KHOIOOOHHHK.",
    "................KHOIOOOHHHK..",
    ".............KKKHOIOOOHHHK...",
    "............KGGHOIOOOHHHK....",
    "............KGGGIOOOHHHK.....",
    "............KHGGGOOHHHK......",
    "...........KHOIGGGHHHK.......",
    "..........KHOIOOGGGHK........",
    ".........KHOIOOOHGGGK........",
    "........KHOIOOOHHHGGK........",
    ".......KHOIOOOHHHKKK.........",
    "......KHOIOOOHHHK............",
    ".....KHOIOOOHHHK.............",
    "....KHOIOOOHHHK..............",
    "...KHOIOOOHHHK...............",
    "..KHOIOOOHHHK................",
    ".KHOIOOOHHHK.................",
    "KHOIOOOHHHK..................",
    "KHOOOOHHHK...................",
    "KHOOOHHHK....................",
    "KHHHHHHK.....................",
    "KHHHHHK......................",
    ".KKKKK......................."
  ] };

  const mesh = { x: 15, y: 4, rows: [
    ".................C.S...C...........",
    "..............S.C...S.C............",
    ".........C.....C.....C.............",
    "........C.S...C.S...C.S...C........",
    ".....S.C...S.C...S.C...S.C.........",
    "......C.....C.....C.....C..........",
    ".....C.S...C.S...C.S...C.S...C.....",
    "..S.C...S.C...S.C...S.C...S.C...S..",
    "...C.....C.....C.....C.....C.....C.",
    "..C.S...C.S...C.S...C.S...C.S...C.S",
    ".C...S.C...S.C...S.C...S.C...S.C...",
    "C.....C.....C.....C.....C.....C....",
    ".S...C.S...C.S...C.S...C.S...C.S...",
    "..S.C...S.C...S.C...S.C...S.C...S..",
    "...C.....C.....C.....C.....C.......",
    "..C.S...C.S...C.S...C.S...C.S...C..",
    ".....S.C...S.C...S.C...S.C...S.C...",
    "......C.....C.....C.....C.....C....",
    ".....C.S...C.S...C.S...C.S...C.S...",
    "....C...S.C...S.C...S.C...S.C......",
    "...C.....C.....C.....C.....C.......",
    "....S...C.S...C.S...C.S...C.S......",
    ".....S.C...S.C...S.C...S.C...S.....",
    "......C.....C.....C.....C..........",
    ".....C.S...C.S...C.S...C.S...C.....",
    "........S.C...S.C...S.C...S.C......",
    ".........C.....C.....C.....C.......",
    "........C.S...C.S...C.S...C........",
    ".......C...S.C...S.C...S.C.........",
    "............C.....C.....C..........",
    ".............S...C.S...C.S.........",
    "....................S.C............"
  ] };

  const rim = { x: 13, y: 1, rows: [
    "...............KKKKKKKK................",
    "...........KKKKdddddddbKKKK............",
    ".........KKddddcccccccddddbKK..........",
    ".......KKddnncccccccccccccddbKK........",
    "......KddcnnnccbbbbbbbccccccddbKK......",
    ".....KdcnnnnbbbbKKKKKKKbbcccccdbbK.....",
    "....KdcnnnnbbKKK.......KKKbbcccdbbK....",
    "...KdcnnnbKKK.............KKKcccdbbK...",
    "..KdnnnnbK...................KcccdbK...",
    ".KdnnnnbK.....................KccddbK..",
    ".KdnnbbK.......................KccdbbK.",
    ".KdccbK........................KccdbbK.",
    "KdccbbK.........................KccdbK.",
    "KdccbK..........................KccdbbK",
    "KdccbK..........................KccdbbK",
    "KdccbK..........................KccdbbK",
    "KdccbK..........................KccdbbK",
    "KbdccK.........................KccdbbbK",
    ".KdccbK........................KccdbbK.",
    ".KddccK.......................KccddbbK.",
    ".KbdcccK.....................KcccdbbbK.",
    "..KbdcccK...................KcccdbbbK..",
    "...KbdcccKKK.............KKKcccdbbbBBK.",
    "...KbbdcccccKKK.......KKKcccccdbbbbBBK.",
    "....KbbddccccccKKKKKKKccccccddbbbbBBK..",
    "....KbbbbddcccccccccccccccddbbbbbBBK...",
    "...KbbbbbbbddddcccccccddddbbbbbKBBBK...",
    "..KbbbbbbbbbbbbdddddddbbbbbbbKKBBBK....",
    "..KbbbbbbbbbbbbbbbbbbbbbbbbKKKBBBK.....",
    "..KbbbbbbbbbKKKKbbbbbbbKKKK..KBBK......",
    "...KbbbbbbbK....KKKKKKK.....KBBBK......",
    "....KbbbbbK................KBBBK.......",
    ".....KbbbBKKKK............KBBBK........",
    "......KKBBBBBBKKKKKKKK....KBBK.........",
    ".......KBBBBBBBBBBBBBBKKKKBBBK.........",
    "........KKKKKBBBBBBBBBBBBBBBK..........",
    ".............KKKKKKKKBBBBBBK...........",
    ".....................KKKKKK............"
  ] };

  const wing = { x: 18, y: 1, rows: [
    "......KK..........",
    "...KKKHHK.........",
    ".KKHHHOOHKK.......",
    "KHHHGGOOOHHK......",
    "KHOOGGGGOOHHK.....",
    "KHOGYYYGGGOHHK....",
    "KHOGYYYYYGGOHK....",
    "KHOOGGYYYYYOHHK...",
    "KHOOGGGGYYYGOHK...",
    "KHHOOGGGGGGGOHHK..",
    ".KHOOGGGGGGGGOHK..",
    ".KHHOOGGGGGGGOHK..",
    "..KHOOGGGGGGGGHHK.",
    "...KHOOOGGGGGGOHK.",
    "...KHHOOOOOGGGGHHK",
    "...KGGGGGGGOOGGOHK",
    "..KGYYYYYGGGOOOOHK",
    ".KGYYYYYYYGGGOHHHK",
    ".KGGYYYYYGGGGOHKK.",
    ".KGGGGGGGGGGGOHK..",
    ".KHGGGGGGGGGOOHK..",
    "..KHGGGGGGGOOHK...",
    "..KHHHOOOOOHHHK...",
    "...KHHHHHHHHHK....",
    "....KKKHHHKKK.....",
    ".......KKK........"
  ] };

  const small = { x: 31, y: 2, rows: [
    "....KKKK.....",
    "...KGGGOK....",
    "..KGYYYGOK...",
    ".KGYYYYYGOK..",
    ".KGYYYYYGOHK.",
    "KGGYYYYYGGOK.",
    "KGGYYYYYGGOK.",
    "KGGYYYYYGGOHK",
    "KGGGYYYGGGOHK",
    "KGGGGGGGGGOHK",
    "KHGGGGGGGOOHK",
    "KHGGGGGGGOOHK",
    ".KHGGGGGOOHK.",
    ".KHOGGGOOOHK.",
    ".KHHOOOOOHHK.",
    "..KHHOOOHHK..",
    "...KHHHHHK...",
    "....KHHHK....",
    ".....KKK....."
  ] };

  const insect = { x: 30, y: 8, rows: [
    ".........K......",
    "........KDK.....",
    "........KDK..KK.",
    ".......KKDKKKDDK",
    "......KBBBDDDKK.",
    ".....KBBBBBKK...",
    "....KKBBBBBKK...",
    "....KKBBBBBKK...",
    "....KKKBBBKKK...",
    "...KDDKKKKKK....",
    "...KDDDKKKK.....",
    "..KDDDDKKK......",
    ".KDDDDDK........",
    "KDDDDDK.........",
    "KDDDDK..........",
    "KDDDK...........",
    ".KKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const k = (t + 29) % 54;
    const caught = Math.max(0, Math.min(1, (k - 7) / 12, (50 - k) / 10));
    const flap = Math.sin(k * Math.PI / 3);
    const dy = -Math.round(4 * (1 - caught) + flap);
    const x = Math.round(3 * Math.sin(k * Math.PI / 9));
    for (const part of [net, mesh, rim]) {
      tilt(part, 7, 46, .28 * (1 - caught), -Math.round(4 * (1 - caught)));
    }
    tilt(small, 34, 18, -.37 * flap, x, dy);
    tilt(wing, 34, 18, .36 * (flap + 1), x, dy);
    paint(insect, x, dy);
    if (k >= 19 && k < 37) {
      shine(45, 5, 3, "G");
      shine(20, 25, 2, "Y");
    }
    return canvas;
  };
})();
return fishingnet_16bit;
},
function(){
const lockscreen_16bit = (() => {
  // 画面の向きを固定　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const phone = { x: 6, y: 0, rows: [
    ".......KKKKKKKKKKKKKKKKKKK.......",
    "......KDDDDDDDDDDDDDDDDDDDK......",
    ".....KDAAAAAAAAAAASSSSSSSSDK.....",
    "....KDBBBBBBAAAAAAAAABBBBBDDK....",
    "...KDBBBBBBBBBBBBBBBBBBBBBBDDK...",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBDDK..",
    ".KDBBBBaaaaaaaaaaaaaaaaaaaBBBDDK.",
    "KKBBBBabbbbbbbbbbbbbbbbbbbaBBBDKK",
    "KKBBBannnnnnnnnddddddddddccaBBDKK",
    "KKBBabnnnnnnnndddWWdddddcccbaBDKK",
    "KKBBabnnnnnnnnddWWWddddccccbaBDKK",
    "KKBBabnnnnnnnddWWWdddddccccbaBDKK",
    "KKBBabnnnnnndddWWdddddcccccbaBDKK",
    "KKBBabnnnnndddWWWddddccccccbaBDKK",
    "KSSBabnnnnnddWWWddddcccccccbaBDKK",
    "KSSBabnnnnddWWWddddccccccccbaBDKK",
    "KSSBabnnnddWWWddddcccccccccbaBDKK",
    "KSSBabnnddWWWdddddcccccccccbaBDKK",
    "KSSBabnnddWWdddddccccccccccbaBDKK",
    "KSSBabnddWWWddddcccccccccccbaBDKK",
    "KKBBabddWWWddddccccccccccccbaBDKK",
    "KKBBabdWWWddddccccccccccccbbaBDKK",
    "KKBBabdWWdddddcccccccccccbbbaBDKK",
    "KSSBabdddddddcccccccccccbbbbaBDKK",
    "KSSBabddddddccccccccccccbbbbaBDKK",
    "KSSBacdddddccccccccccccbbbbbaBDKK",
    "KSSBacddddccccccccccccbbbbbbaBDKK",
    "KSSBacdddccccccccccccbbbbbbbaBDKK",
    "KKBBacdddcccccccccccbbbbbbbbaBDKK",
    "KKBBacddcccccccccccbbbbbbbbbaBDKK",
    "KKBBacdccccccccccccbbbbbbbbbaBDKK",
    "KKBBacccccccccccccbbbbbbbbbbaBDKK",
    "KKBBaccccccccccccbbbbbbbbbbbaBDKK",
    "KKBBacccccccccccbbbbbbbbbbbbaBDKK",
    "KKBBaccccccccccbbbbbbbbbbbbbaBDKK",
    "KKBBacccccccccbbbbbbbbbbbbbbaBDKK",
    "KKBBaccccccccbbbbbbbbbbbbbbbaBDKK",
    "KKBBaccccccccbbbbbbbbbbbbbbbaBDKK",
    "KKBBacccccccbbbbbbbbbbbbbbbbaBDKK",
    "KKBBaccccccbbbbbbbbbbbbbbbbbaBDKK",
    "KKBBacccccbbbbbbbbbbbbbbbbbbaBDKK",
    "KKBBBabbbbbbbbbbbbbbbbbbbbbaBBDKK",
    "KKBBBBabbbbbbbbbbbbbbbbbbbaBBBDKK",
    "KKBBBBBaaaaaaaaaaaaaaaaaaaBBBBDKK",
    "KKDBBBBBBBBBBBBSSSBBBBBBBBBBBDDKK",
    ".KKDBBBBBBBBBBCCCABBBBBBBBBBDDKK.",
    "..KKDBBBBBBBBBBAAABBBBBBBBBDDKK..",
    "...KKDBBBBBBBBBAAABBBBBBBBDDKK...",
    "....KKDBBBBBBBBBBBBBBBBBBDDKK....",
    ".....KKDDDDDDDDDDDDDDDDDDDKK.....",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKK......."
  ] };

  const arrow = { x: 16, y: 19, rows: [
    "..................KKKKKKK.............",
    "...............KKKOOOOOOOKKK..........",
    ".............KKOOOOGGGGGOOOOKK........",
    "............KOOOGGGGGGGGGGGOOOK.......",
    "...........KOOGGGGGHHHHHGGGGGOOK......",
    "..........KOGGGGHHHHHHHHHHHGGGGOK.....",
    ".........KOGGGHHHHHKKKKKHHHHHGGGOK....",
    "........KOOGGHHHKKK.....KKKHHHGGOOK...",
    ".......KHOGGHHHK...........KHHHGGOHK..",
    "......KKHHHGHHK.............KHHGGGOK..",
    "...KKKHHYYHHHHKK.............KHHGGOHK.",
    ".KKHYYYYYYYYHHHHK.............KHGGOHK.",
    "KHYYYYYYYYYYYYHK..............KHHGGOK.",
    ".KHYYYYYYYYYYHK................KHGGOHK",
    "..KHYYYYYYYYHK.................KHGGOHK",
    "..KHHYYYYYYHK..................KHGGOHK",
    "...KHYYYYYHHK..................KHGGOHK",
    "....KHYYYHHK...................KGGOHHK",
    ".....KHYHHK...................KHGGOHK.",
    ".....KHHHK....................KGGGOHK.",
    "......KHK....................KHGGOHHK.",
    ".......K....................KHGGOOHK..",
    "...........................KHGGGOHHK..",
    ".................KK.....KKKGGGGOHHK...",
    "................KGGKKKKKGGGGGOOHHK....",
    "................KGGGGGGGGGGOOOHHK.....",
    "................KOOGGGGGOOOOHHHK......",
    "................KHOOOOOOOHHHHHK.......",
    "................KHHHHHHHHHHHKK........",
    ".................KHHHHHHHKKK..........",
    "..................KKKKKKK............."
  ] };

  const lock = { x: 27, y: 23, rows: [
    "..........KKK..........",
    "........KKCCCKK........",
    ".......KCCCCCCCK.......",
    "......KBCCBBBCCBK......",
    ".....KBCCBKKKBCCBK.....",
    ".....KBCCK...KCCBK.....",
    ".....KCCBK...KBCCK.....",
    "....KBCCK.....KCCBK....",
    "....KBCCK.....KCCBK....",
    "....KBCCKKKKKKKCCBK....",
    "...KOOOOOOOOOOOOOOOK...",
    "..KOFFFFFFFYYYYYYYYOK..",
    ".KOGGGGGGGHHHGGGGGGOOK.",
    "KHGGGGGGGHHHHHGGGGGGOHK",
    "KHGGGGGGHHHHHHHGGGGGOHK",
    "KHGGGGGGHHDDDHHGGGGGOHK",
    "KHGGGGGGHHDDDHHGGGGGOHK",
    "KHGGGGGGGHDDDHGGGGGGOHK",
    "KHGGGGGGGGDDDGGGGGGGOHK",
    "KHGGGGGGGGDDDGGGGGGGOHK",
    "KHGGGGGGGGDDDGGGGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGOOHK",
    ".KHOGGGGGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 42) % 72;
    const turn = Math.max(0, Math.min(1, (k - 8) / 15, (66 - k) / 12));
    tilt(phone, 22, 25, .25 * Math.PI * (1 + Math.cos(turn * Math.PI)));
    if (k >= 20 && k < 54) {
      const angle = -.13 * Math.max(0, 30 - k);
      tilt(arrow, 37, 34, angle);
    }
    if (k >= 28 && k < 52) {
      const y = -Math.round(Math.max(0, 35 - k) * .84);
      paint(lock, 0, y);
      if (k >= 36 && k <= 42) shine(32, 35, 2);
    }
    return canvas;
  };
})();
return lockscreen_16bit;
}
]);
