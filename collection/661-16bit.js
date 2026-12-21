window.pixelBatch("661-16bit",[
function(){
const basketweaver_16bit = (() => {
  // 竹細工の職人　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    s: "#f39964", t: "#ffdab3"
  };

  const weaver = { x: -6, y: -2, rows: [
    "....................KKKKK...........................",
    "................KKKKDDDDDKKKK.......................",
    "..............KKDDDDDDDDDDDDDKK.....................",
    ".............KDDDDDDDDDDDBBBBDDK....................",
    "...........KKDDDDDDDDBBBBBBBBBBDKK..................",
    "..........KDDDDDDDBBBBBBBBBBBBBBBDK.................",
    ".........KDDDDDDDBBBBBBBBBBBBBBBBBBK................",
    ".KK......KDDDDDDBBBBBBBBBBBBBBBBDDDKK...............",
    "KAAKKKKKKDDDDDDBBBBBSSSSSSSSSSSSSSSSSK..............",
    ".KAAAAWWWDDDDDBSSSSWWWWWWWWWWWWWWWWWWSKK............",
    ".KAAAWWWWWSSSSSWWWWWWWWWWWWWWWWWWWWWWWSSK...........",
    "..KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSK..........",
    "..KWWWWWWWWWWWWWWWWWWWWWWSSSSSSSSSWWWWWWWK..........",
    "..KWWWWWWWWWWWWWWWWWSSSSSSSSSSSSSSSSSSSSSK..........",
    "..KWWWWWWWWWWWWSSSSSSSSSSDDDDDDSSSSSSSSSSK..........",
    "...KWWWWWWWSSSSSSSSSDDDDDDDDDDDtttttDSSSSK..........",
    "...KAWWWWWSSSSSDDDDDDDDDtDDDDDttttttttttK...........",
    "...KAAWWWSDDDDDDDDDDDDDtttDDDtttttttttttsK..........",
    "...KAAAADDDDDDDDDDDDDttKKKDDttttttttKKtttK..........",
    "...KAAAADDDtttDDDDDDttKKWWKttttttttKWWKttK..........",
    "..KAAAAKKDttsttDDDDtttKKWWKttttttttKWWKttK..........",
    "..KAAAAKKttsssttDDDtttKKKKKttttttttKKKKtsK..........",
    "..KAAAK.KtssssstDDDtttKKKKKttttttttKHHKtK...........",
    ".KAAAK..KttsssttDDttttKHHHKtttttttttKKttK...........",
    ".KAKK....KttsttsDDttPPPKKKtttttttttttttK............",
    "..K.......KtttsssDPPPPPPPtttttttttttttsK............",
    ".........KKNNNNNssttPPPtttttHHHHtttttsK.............",
    "........KULLLUUUNsstttttttttttttttttKK..............",
    ".......KULLLLLUUUNssstttttttttttttsNNK..............",
    ".......KLLLLLLLUUNNKssssstttttsssCCUNNK.....KKK.....",
    "......KUULLLLLUUUUNCCKKKsssssVVCCCVUUNVK.KKKsssKK...",
    "......KUUULLLUUUUUNVCCCVVVVVVVCCCVVUUNVKKtttttttsK..",
    "......KUUUUUUUUUUUNVVCCCCVVVVCCCVVUUUNVKKtFFFFFtssK.",
    "......KVUUUUUUUUUNNVVVCCCCVVCCCVVVUUUNVKttFFFFFttsK.",
    ".......KUUUUUUUUUNVVVVVVCCCCCCVVVUUUUNVKttFFFFFttsHK",
    ".......KVUUUUUUUNVVVVVVVVCCCCVVVVUUUUNVKtttttttttsHK",
    ".......KVVVNNNNNVVVVVVVVVVCCCVVVUUUUUNVKHtttttttssHK",
    ".......KVUVVVVVVVVVVVVVVVCCCCVVVUUUUUNVKKtttttttsHK.",
    ".......KVUUUVVVVVVVVVVVVCCCVVVVUUUUUUNVKKHHHsssHHHK.",
    ".......KVUUUUUUUVVVVVVVCCCVVVVVUUUUUUNVK.KHHHHHHHK..",
    ".......KVNUUDDDDDDDDDDDDDDDDDDDDDDDDDDVK..KKHHHKK...",
    "........KVNUDDDHHHHHHHHHHHHHHHHHHDDDDDK.....KKK.....",
    ".........KVNDDDHHHHHHHHHHHHHHHHHHDDDDDK.............",
    ".........KKVDDDDDDDDDDDDDDDDDDDDDDDDDDK.............",
    "........KVVVVNNNNNNNNNNNNNNNNNNNNNVKKK..............",
    ".......KVNNNNVVVVVVVVVVVVVVVVVVVVVKK................",
    "......KVVNNNNNNNNNVVVBBBBBDVVVVVVDKK................",
    ".....KKVVNNNNNNNNNVBSSSSSBBBDVVVDDKK................",
    ".....KKVVVVVVVVVVVBSSSSSSSBBBDVDDKK.................",
    ".....KKKVVVVVVVVVVBBSSSSSBBBBDKDKK..................",
    "......KKKVVVVVVVVVBBBBBBBBBBBDKKK...................",
    ".......KKKKKDDDDDDKBBBBBBBBBDKKK....................",
    "........KKKKKKKKKKKKKBBBBBDKKKK.....................",
    "..........KKKKKKKKKKKKKKKKKKKK......................",
    ".............KKKKK..KKKKKKKKK.......................",
    ".......................KKK.........................."
  ] };

  const basket = { x: 17, y: 28, rows: [
    ".............KKKKKKKKK..............",
    ".......KKKKKKJJJJJHHJJKKKKKK........",
    "....KKKJJJJJJHHHHHHHHHJJTTJJKKKK....",
    "..KKJJHHHHHHHHHHHHHHHHHHTTHHJJHHK...",
    ".KJJJHHHHHHTTHHHHHHHHHHHTTHHHHHHJK..",
    ".KJJHHHHHHHTTHHHHHHHHHHHTTHHHHHHJKK.",
    "KJJHHHHHHHHTTHHHHHHHHHHHTTHHHHHHJJHK",
    "KHJJHHHHHHHTTHHHHHHHHHHHTTHHHHHHJOHK",
    "KHJJJHHHHHHTTHHHHHHHHHHHTTHHHHHJJOHK",
    "KHOOJJJHHHHTTTHHHHHHHHHHTTHHJHHOOOHK",
    ".KHOOOOHHHJJTTHHHHHHHHJJTTJJOHHOOOK.",
    ".KHOOOOOHHOOTTJJJJHHJJOOTTOOOHHOOHK.",
    ".KHOGGGYYYYYYYYYGGHHGGGTTTGGGHHGOHK.",
    ".KHOGGGGHHGGTTGGGGHHGGGTTGGGHHHGOHK.",
    ".KHOOOOOHHOOTTOOOOHHOOOTTOOOHHOOOHK.",
    ".KHOOOOOHHHOTTOOOOHHOOOTTOOOHHOOOHK.",
    ".KHHOIIIIHHITTIIYYYYYIITTIIIHHIIOK..",
    "..KHOIIIIHHITTTIIIHHIIITTIIIHHIIHK..",
    "..KHOOOOOHHOOTTOOOHHOOOTTOOOHHOOHK..",
    "..KHOOOOOHHHOTTOOOHHOOOTTOOHHHOOHK..",
    "..KHHOOOGGHHGTTGGGHHGIIIIIIIHOOHK...",
    "...KHHOOGGHHGTTGGGHHGGGTTGGHHHHK....",
    "....KHHHOOHHOTTOOOHHOOOTTOOHHHK.....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHK......",
    ".......KHHHHHHHHHHHHHHHHHHHHK.......",
    "........KKKKKKKKKKKKKKKKKKKK........"
  ] };

  const hand = { x: 13, y: 27, rows: [
    ".....KKK.....",
    "..KKKsssKK...",
    ".KtttttttsK..",
    ".KtFFFFFtssK.",
    "KttFFFFFttsK.",
    "KttFFFFFttsHK",
    "KtttttttttsHK",
    "KHtttttttssHK",
    ".KtttttttsHK.",
    ".KHHHsssHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const rim = { x: 16, y: 32, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK..",
    ".KOYYIIIIIIIIIIIYYYYYYYYYYYYYYYYYYYOK.",
    "KHGGGIIIIIIIIIIIGGGGGGGGGGGGGGGGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const t = frame % 60;
    const weave = pulse(t, 3, 19, 27, 42);
    const finish = pulse(t, 36, 45, 51, 59);
    const handX = 16 + Math.round(17 * weave + 6 * finish);
    const handY = 32 + Math.round(4 * Math.cos(t * .54) * weave + 3 * finish);
    paint(weaver);
    paint(basket);
    for (let x = 13; x <= 48; x++) {
      const y = 34 + Math.round(2 * Math.sin((x - handX) * .46) - 9 * (1 - weave) * (48 - x) / 35);
      if (weave > .3 && x % 12 < 2 && x > handX) continue;
      span(x, y + 2, 1, "H");
      span(x, y + 1, 1, "G");
      span(x, y, 1, "I");
    }
    if (finish > 0) stretch(rim, 34, 35, finish, 1);
    stroke(7, 32, handX, handY, 8, "K");
    stroke(7, 32, handX, handY, 6, "N");
    stroke(7, 31, handX, handY - 1, 3, "U");
    paint(hand, handX - 19, handY - 33);
    return canvas;
  };
})();
return basketweaver_16bit;
},
function(){
const paperfish_16bit = (() => {
  // 泳ぐ折り紙の鯉　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const tail = { x: -1, y: 12, rows: [
    ".K..................",
    "KMK.................",
    "KMMKK...............",
    "KMRMMK..............",
    ".KRRMMK.............",
    ".KMRRMMK............",
    ".KMWRRRMK...........",
    ".KMRWRRRMKK.........",
    "..KMWWWRRMMK........",
    "..KMRWWWRRMMK.......",
    "..KMRWWWWRRMMK......",
    "..KMRRWWWWWRMMK.....",
    "..KMMRWWWWWWRMMKK...",
    "...KMRRWWWWWWRRMMK..",
    "...KMRRWWWWWWWWRMMK.",
    "...KMMRRWWWWWWWWRMMK",
    "...KMMRAAAAAWWWWWRMK",
    "...KMMRAAAAAAAAAARMK",
    "..KMMRAAAAAAAAAAWRMK",
    "..KMMRAAAAAAAAWWRRMK",
    "..KMMRAAAAAAAWRRRMMK",
    "..KMRAAAAAAWRRRMMMK.",
    "..KMRAAAAAWRRMMMKK..",
    ".KMMRAAAWRRRMMKK....",
    ".KMRAAARRRMMMK......",
    ".KMRARRRMMMKK.......",
    ".KMRRRRMMKK.........",
    ".KRRRMMKK...........",
    "KMRMMMK.............",
    "KMMMKK..............",
    "KMKK................",
    ".K.................."
  ] };

  const fish = { x: 9, y: 14, rows: [
    ".................KKKKKKKKKKKKKK...............",
    "................KDDDDDDDDDDDDDDK..............",
    "...............KDDSPPPPPPPPPPPPDKK............",
    "..............KDDSWRRRPPPPPPPPPPDDK...........",
    "............KKDSWWWWRRRRRRPPPPPPPDDK..........",
    "...........KDDSWWWAWRRRRRRRRRRRPPPRDK.........",
    "..........KDDSWWWWWAWRRRRRRRRRRRRRRRDKK.......",
    ".........KDDWWWWWWWAWRRRRRRRRRRRRROOODDK......",
    "........KDDWRWWWWWWWAWRRRRRRRRRGGGGGGGODK.....",
    ".......KDSWRRRWWWWWWAWRRRRRRRRRGYYYKKKOODKK...",
    "......KDWRRRRRRWWWWWWAWRRRRRRWGGYYKKKWKOWDDK..",
    "....KKDWRRRRRRRRWWWWWAWRRRRRRWGGYKKKWWWKHWDDK.",
    "...KDDWRRRRRRRRRRRWWWWAWRRRRWWGGGKKKKWKKHWWDDK",
    "..KDWRRRRRRRRRRRRRRWWWAWRRRWWWHGGKKKKKKKHWWWDK",
    ".KDWRRRRRRRRRRRRRRRRWWWAWRRWWWWGGGKKKKKHCCCSDK",
    "KDWRRRRRRRRRRRRRRRRRRWWWWRWWWWWHHHOKKKHHCCSSDK",
    ".KDSEEEEEMMMRRRRRRRRRRWWWWWWWWWCHHHHHHHCCSSDK.",
    "..KDDSEEEEMRRRMMMMEEEEWWWWCCCCCCCCHHHCCCSSMMK.",
    "...KKDSEEEMMRRRRRRMMMMECCCCCCCCCCCCCCCCMMMSDK.",
    ".....KDSSEEMRRRRRRRRRMMMCCCCCCCCCCCCCCSSSSDDK.",
    "......KDDSEMMRRRRRRRMMMMMMCCCCCCCCCCCSSSDDDK..",
    ".......KKDSSMMRRRRRRMMMMMMMCCCCCCCCSSSSDDKK...",
    ".........KDSSMRRRRRMMMMMMMCCCCCCCCSSSDDDK.....",
    "..........KDDMMRRRMMMMMMSSSCCCCCCSSSDDKK......",
    "...........KKDMRRRMMMMMSSSSSCCCCSSDDKK........",
    ".............KMMRMMMMMSSSSSSCCCSSDDK..........",
    "..............KMMMMMSSSSSSSSSCSDDKK...........",
    "..............KMMMMKDDDSSSSSSSDDK.............",
    "...............KMKK.KKKDDDSSDDKK..............",
    "................K......KKKDDKK................",
    "..........................KK.................."
  ] };

  const fan = { x: 10, y: 0, rows: [
    "..................KKK..........",
    "............KKKKKKHHHKK........",
    ".........KKKHHHHHHOOOHHKK......",
    "........KHHHHOOOOJJYYGOHHKK....",
    ".......KHHOGGGGGGJJYYGGGHHHKK..",
    "......KHHOGGGGGGGJJYYGGGGGHHHK.",
    "....KKHJJYYGGGGGGJJYYGGGGGIIHHK",
    "...KHHOJJYYYGGGGGJJYYGGGGGIIOHK",
    "..KHHOGGJJYYGGGGGGJYYGGGGIIIOHK",
    ".KHOGGGGJJYYYGGGGGJYYGGGGIIOHK.",
    "KHOGGGGGGJJYYGGGGGJYYYGGGIIOHK.",
    ".KHOGGGGGJJYYYGGGGJJYYGGIIIOHK.",
    ".KHOGGGGGGJJYYYGGGJJYYGGIIOOHK.",
    "..KHOGGGGGGJJYYGGGJJYYGGIIOHK..",
    "...KHGGGGGGJJYYYGGJJYYGIIIOHK..",
    "...KHOGGGGGGJJYYGGJJYYGIIOOHK..",
    "....KHGGGGGGGJYYYGGJYYGIIOOHK..",
    ".....KOGGGGGGJJYYGGJYYIIIOHK...",
    ".....KHGGGGGGGJYYYGJYYIIOOHK...",
    "......KHGGGGGGJJYYGJJOIIHHHK...",
    ".......KGGGGGGGJJOHHHHHHKKK....",
    ".......KHGGGHHHHHHKKKKKK.......",
    "........KHHHKKKKKK.............",
    ".........KKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    const unfold = pulse(t, 4, 18, 37, 49);
    const y = Math.round(2 * Math.sin(phase));
    tilt(tail, 15, 29, .3 * Math.sin(phase * 3), 0, y);
    stretch(fan, 28, 21, .6 + .4 * unfold, .21 + .79 * unfold, 0, y);
    paint(fish, 0, y);
    if (t >= 19 && t < 30) shine(27, 6 + y, 3);
    return canvas;
  };
})();
return paperfish_16bit;
},
function(){
const sloth_16bit = (() => {
  // 枝を渡るナマケモノ　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", U: "#4db349", L: "#adec55", p: "#ff90b5",
    k: "#63515a", y: "#9b7d71", w: "#dec0a1"
  };

  const branch = { x: -1, y: 4, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHHK",
    "KTTTTTTTTTTTTTTTTTTTIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHHK",
    "KJJVVJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    "KJJVVVVJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    "KHHVUUVVVVHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHVULUUVVVVHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKVUULUUUVVKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KVUULUUUVVK...............................................",
    "..KVUUULUUVK................................................",
    "..KVUUULUUVK................................................",
    "..KVUUUUUVVK................................................",
    "..KVVUUUUVVK................................................",
    "...KVVVUUVK.................................................",
    "....KKVVVVK.................................................",
    "......KKVVK.................................................",
    "........KK.................................................."
  ] };

  const fur = { x: 2, y: 2, rows: [
    "............KK..KK.............KK.KK.....",
    "...........KFFKKFFK...........KFFKFFK....",
    "...........KFFKKFFK.........KKKFFKFFK....",
    "...........KFFKKFFK........KDkFFFFFFK....",
    "..........KFFFKFFFKK.......KDkFFkFFDK....",
    "..........KFFkkFFkDDK......KDFFFFFFDK....",
    "..........KFFyyFFkDDK......KDFFkFFkDK....",
    "..........KFFyyFFkDDK......KDFFkFFkDK....",
    "..........KDkyyyykDDK......KDkkkkkkDK....",
    "..........KDkyyyykDDK......KDkkkkkkDK....",
    "..........KDkyyyykDDK......KDkkkkkkDK....",
    "..........KDkyyyykDDK......KDkkkkkkDK....",
    "..........KDkyyyykDDK......KDkkkkkkDK....",
    "..........KDkyyyykDDK.....KDDkkkkkkDK....",
    "..........KDkyyyykDDK.....KDkkkkkkkDK....",
    "..........KDkyyyykDDDKKKK.KDkkkkkkkDK....",
    "..........KDkyyykkkkkkkkkKKDkkkkkkkDK....",
    "..........KDyyyyyyyyyyyyykkkkkkkkkkDK....",
    "........KKyyyyyyyyyyyyyyyyykkkkkkkkDK....",
    "....KKKKyywwwwwwwwwwwyyyyyyyykkkkkDDK....",
    "...KDyyyyyDwwwwwwwwwwwwyyyyyyyykkkDK.....",
    "...KDyyyyyDwwwwwwwwwwwwwyyyyyyyykkkK.....",
    "...KDyyyyyyDwwwwwwwwwwwwyyyyyyyyykkkK....",
    "...KDyyyyyyDwwwwwwwwwwwwwyyyyyyyykkkkK...",
    "..KyDyyyyyyyDwwwwwwwwwwwwyyyyyyyyykkkDK..",
    "..KyDyyyyyyyDwwwwwwwwwwwwyyyyyyyyykkkkK..",
    ".KyyDDyyyyyyDDwwwwwwwwwwyyyyyyyyyyykkkDK.",
    ".KyyDDyyyyyyyDwwwwwwwwwwyyyyyyyyyyykkkkK.",
    ".KyyyDDyyyyyyDDwwwwwwwwyyyyyyyyyyyykkkkK.",
    "KDyyyDDyyyyyyDDwwwwwwyyyyyyyyyyyyyykkkkDK",
    "KDyyyyDyyyyyyyDDyyyyyyyyyyyyyyyyyyykkkkDK",
    "KDkyyyDDyyyyyyDDyyyyyyyyyyyyyyyyyykkkkkDK",
    "KDkyyyyDyyyyyyyDyyyyyyyyyyyyyyyyyykkkkkDK",
    "KDkyyyyDyyyyyyyDyyyyyyyyyyyyyyyyykkkkkkDK",
    ".KDyyyyyDyyyyyyDyyyyyyyyyyyyyyyyykkkkkDK.",
    ".KDyyyyyDyyyyyyDyyyyyyyyyyyyyyyykkkkkkDK.",
    ".KDDyyyyyDyyyyyDyyyyyyyyyyyyyyykkkkkkDDK.",
    "..KDyyyywDyyyyyDwyyyyyyyyyyyykkkkkkkkDK..",
    "..KDyyyywwwwwwwwwyyyyyyyyyykkkkkkkkkDDK..",
    "...KDyyywwwwwwwwwyyyyyyyykkkkkkkkkkDDK...",
    "....KDDyywwwwwwwkkkkkkkkkkkkkkkkkkDDK....",
    ".....KDDkkwwwwwkkkkkkkkkkkkkkkkkkDDK.....",
    "......KDDDkwwwkkkkkkkkkkkkkkkkkDDDK......",
    ".......KKDDDDkkkkkkkkkkkkkkkDDDDKK.......",
    ".........KDDDDDDkkkkkkkkkDDDDDDK.........",
    "..........KKKDDDDDDDDDDDDDDDKKK..........",
    ".............KKKKDDDDDDDKKKK.............",
    ".................KKKKKKK................."
  ] };

  const face = { x: 18, y: 18, rows: [
    ".............KKKKKKK.............",
    ".........KKKKkkkkkkkKKK..........",
    ".......KKyyyyyyyyyyykkkKK........",
    ".....KKyyyyyyyyyyyyyyykkkK.......",
    "....KyyyywwwwwwwyyyyyyyykkK......",
    "...KyyywwwwwwwwwwwyyyyyyykkK.....",
    "...KyywwwwwwwwwwFFFFFyyyykkkK....",
    "..KyywwwwwwwwFFFFFFFFFFFyykkkK...",
    ".KyyywwwwwwFFFFFFFFFFFFFFFykkkK..",
    ".KyyywwwwwFFFFFFFFFFFFFFFFFkkkK..",
    ".KyyywwwwFFFFFFFFFFFFFFFFFFFkkkK.",
    ".KyyywwwFFFHHFFFFFFFFFFFFHHHFkkK.",
    ".KyyyywFFFHHKKKHFFFFFFHHKKKHHFkK.",
    "KDyyyyyFHHHKKWWKHHFFFFHKKWWKHHkDK",
    "KDyyyyFHHHHKKWWKHHFFFFHKKWWKHHFDK",
    "KDyyyyHHHHHKHHHKHFFFFFHKHHHKHHHDK",
    "KDyyyyHHHHHHKKKHHFFKKKHHKKKHHHHDK",
    "KDkyyyHHHHHHHHHHFFKKKKKHHHHHHHFDK",
    ".KkkyyFHHHHHHHHHFKKKKKKKHHHHHHFK.",
    ".KDkyyyHHpppHHFFFFKKKKKFFFFHHFDK.",
    ".KDkkyyHpppppFFFFFFKKKFFFFFFFFDK.",
    "..KDkkkHHpppFFFFHFFFFFFHFFFFFDK..",
    "..KDDkkkkFFFFFFFFHHFFHHFFFFFDDK..",
    "...KDDkkkkFFFFFFFFFHHFFFFFFDDK...",
    "....KDDkkkkFFFFFFFFFFFFFFFDDK....",
    ".....KDDkkkkkFFFFFFFFFFFkDDK.....",
    "......KDDDkkkkkkFFFFFkkDDDK......",
    ".......KDDDDDkkkkkkkDDDDDK.......",
    "........KKDDDDDDDDDDDDDKK........",
    "..........KKKKDDDDDKKKK..........",
    "..............KKKKK.............."
  ] };

  const claw = { x: -6, y: -7, rows: [
    ".....KKK.....",
    "...KKkkkKK...",
    "..KFFwwFFkK..",
    ".KyFFwwFFkFK.",
    "KyyFFwwFFyFK.",
    "KyyFFwwFFyFK.",
    "KyFFFwFFFFkDK",
    "KyFFyyFFyFkDK",
    "KyFFyyFFyFkDK",
    ".KFFyyFFykDK.",
    ".KDyyyyykkDK.",
    ".KDDDkkkDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 80;
    const reach = pulse(t, 8, 36, 53, 77);
    const swing = Math.sin(Math.PI * reach);
    const x = 24 + Math.round(24 * reach), y = 6 + Math.round(9 * swing);
    const dx = Math.round(3 * reach);
    paint(branch);
    bend(fur, (j, v) => dx * Math.max(0, (v - 8) / 37));
    const elbow = 22 + Math.round(reach * 16);
    for (const [width,color] of [[10,"K"], [8,"k"], [5,"y"]]) {
      stroke(19 + dx, 33, elbow, y + 14, width, color);
      stroke(elbow, y + 14, x, y, width, color);
    }
    paint(claw, x, y);
    paint(face, dx, Math.round(2 * swing));
    return canvas;
  };
})();
return sloth_16bit;
},
function(){
const hookblade_16bit = (() => {
  // 紅銅の鉤剣　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", o: "#ff6b22"
  };

  const sword = { x: 0, y: 0, rows: [
    "........................................KKKKK...........",
    "......................................KKHHHHHKKKKK......",
    "....................................KKHHHTTTTHHHHHK.....",
    "..................................KKHHHTTTFFFFFTToHK....",
    "................................KKHHHTFFFFFFFFFooooHK...",
    "...............................KHHHTTTFFFFFoooooooooHK..",
    "..............................KHHTIITToooooJooooooooHHK.",
    ".............................KHHTIIIoooooJJJJJoooooooHHK",
    "............................KHHTIIIooooJJJJJJJJJooooooHK",
    "...........................KHHTIIIoooJJJHHHJJJJJooossoHK",
    "..........................KHHTIIIoooJJJHKKHHHJJJooossoHK",
    ".........................KHHTIIIoooJJJHK..KKHJJJJoossoHK",
    "........................KHHTIIIoooJJJJHK....KHJJJoossoHK",
    ".............K.........KHHTIIIooooJJJHK.....KHJJJoossoHK",
    "............KHK........KHTIIIooooJJJHK.....KKHJJJoossoHK",
    "...........KHHHK......KHTIIIooooJJJJHKK..KKHHHJoooossJHK",
    "...........KHHHHK....KHTIIIooooJJJHJJJHKKHHHJJoooosssHHK",
    "..........KHGYGHHK..KHTIIIToooJJJHHHooJJHHJJJoooosssHHK.",
    ".........KHHGGYGHHKKHTIIIToooJJJJHKHJooooJJoooossssJHK..",
    "..........KHGGGYGHHOOOOOToooJJJJHK.KHJoooooooossssJHHK..",
    "..........KHHGGGYGYYYGGGOooJJJJHHK.KHJJJoooooossoJHHK...",
    "...........KHHGGGYYYdddGGOJJJJHHK...KHJJJooooJJJJHHK....",
    "............KHHGYYYnnnddGOOJJHHK.....KKHJJJJJHHHHHK.....",
    ".............KHGGYnnnnnddGOJHHK........KKHHHHHKKKK......",
    ".............KHGGQdnnndddQOHHHK..........KKKKK..........",
    "..............KGGQdddddddQOHHK..........................",
    "..............KHGQQdddddQQOHK...........................",
    "..............KKGGQQdddQQOHKK...........................",
    ".............KKHHGGQQQQQOHHHK...........................",
    "............KKKHHHHOQQQOHHGHHK..........................",
    "...........KKKDBHHHHHHHHHGYGHHK.........................",
    "..........KKKDBBBHHTHHHHGGGYGHHK........................",
    ".........KKHTBBBDDHHTKKHHGGGYGHHK.......................",
    "........KKKHHTBDDDDHHTKKKHGGGGGK........................",
    ".......KKKDBHHTDDDDKHHHK.KHGGGGK........................",
    "......KKKDBBBHHTDDKKKHHK..KHGGGK........................",
    ".....KKHTBBBDDHHTKKK.KK....KKKK.........................",
    "....KKHHHTBDDDDHHTK.....................................",
    "...KHHGGGHHDDDDKHHHK....................................",
    "..KHGYYGGGGHDDKKKHHK....................................",
    ".KHGYYYHHGGGHKKK.KK.....................................",
    ".KHYYYBDDHGGHTK.........................................",
    "KHYYYDDDDDHGGHHK........................................",
    "KHYYHDDDDDHGGHHK........................................",
    "KHGGHKKKKKHGGHK.........................................",
    ".KHGGHKKKHGGHK..........................................",
    ".KHGGGHHHGGGHK..........................................",
    "..KHGGGGGGGHK...........................................",
    "...KHHGGGHHK............................................",
    "....KKHHHKK.............................................",
    "......KKK..............................................."
  ] };

  const silk = { x: 6, y: 41, rows: [
    "....KKK.......................",
    "...KcccK......................",
    "..KdddccK.....................",
    ".KdddddccK....................",
    "KacdddcccaK...................",
    "KacccccccaaKKKKKKKKKKK........",
    "KaacccccaabaaaaaaaaaaaKK......",
    ".KaacccaaddbbbbbbbbbbbaaK.....",
    "..KaaaaadddddcccccccbbbbaK....",
    "...KaaabbbdddddcccccccbbbbKK..",
    "....KKabbbbbdddccccccccbbbbaK.",
    "......KaabbbbbbbbbbbbbaaaaaaaK",
    ".......KaabbbbbbbbbbbbaKKKKKK.",
    "........KKaaaaaaaaabbbbaK.....",
    "..........KKKKKKKKKaabbaK.....",
    "...................KKaabaK....",
    ".....................KKaaK....",
    ".......................KK....."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    paint(sword);
    const phase = t * Math.PI / 33;
    silk.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = Math.round((i / 7) * Math.sin(phase * 2 - i * .24));
        dot(silk.x + i, silk.y + j + y, row[i]);
      }
    });
    if (t >= 8 && t <= 40) {
      const k = t - 8;
      const a = (k - 12) * .225 - Math.PI * .87;
      const x = k < 12 ? 21 + k : Math.round(43 + 9 * Math.cos(a));
      const y = k < 12 ? 21 - k : Math.round(12 + 9 * Math.sin(a));
      shine(x, y, k % 9 < 4 ? 3 : 2);
    }
    return canvas;
  };
})();
return hookblade_16bit;
},
function(){
const gratinbread_16bit = (() => {
  // パングラタン　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", E: "#bf1c39", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const loaf = { x: 0, y: 13, rows: [
    "......................KKKKKKKKK......................",
    "................KKKKKKIIIIIIIIIKKKKKKK...............",
    ".............KKKIIIIIIIIIIIIIIIIIIINNNKK.............",
    "..........KKKIIIIIIIIIJJJJJJJJJIUUUUUUUNKKK..........",
    "........KKIIIIIIJJJJJJJJJJJJJJJJULLLLLUNNIIKK........",
    ".......KIIIIUUUJJJJJJJFFFFFFFFFUUULLLLUUNIIIIK.......",
    ".....KKIIIILLLUUFFFFFFFFFFFFFFLLLUULLLUUUVIIIIKK.....",
    "....KHIIIJLLLLLUUFFFFPFPPPWWWLLLLLUUULLLUUJJIIIHK....",
    "...KHIIIJVULLLUUUVWPPPPFPPPPVULLLUUULLLLLUUJJIIIHK...",
    "...KIIIJJVUUUUUUUVFPPPPFPPPFVUUUUUUVULLLUUUVJJIIIK...",
    "..KHIIIJJVVUUUUUVVPFFPEEEPFPVVUUUUUVUUUUUUUVJJIIIHK..",
    "..KIIIJJFFVUUUUVVPPPPFWWWFPPPVVUUUVVVUUUUUVVFJJIIIK..",
    ".KHIIIJFFFLLLUUVEPPPEWWWWWWWWWVVVVVVVVUUUVVWWFJIIIHK.",
    ".KHIIIJFFVLLLUUVEPPPPWWWWWWWWWEVVVGGGVVVVVWWWFJIIIHK.",
    ".KHHIIIFFVLLLUUVEEPPPPWWWPPPPEEWWWGGGGVVVWWWWFIIIHHK.",
    "KTTHIIIJFVVUUUVVWEPPPPPPPPPPPEWGWWWWWWWWWWWWFJIIIHHK.",
    "KTTHHIIIJFVVVVVWWEEPPPPPPPPPEEGGGWWWWWWWWWWFJIIIHHHK.",
    "KTTTHHIIIJFVVVWWWWEEEPPPPPEEEGGGGGWWWWWWWFFJIIIHHJJK.",
    "KTTTHHHIIIIFFFFFFWWEEEEEEEEEWWGGGWWWWWFFFFIIIIHHHJJHK",
    "KTTTTHHHIIIIIFFFFFFFFEEEEEWWWWWGFFFFFFFFIIIIIHHHOJJHK",
    "KHTTTTTHHHIIIIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIHHHOOOJJHK",
    "KHTTTTTIHHHHHIIIIIIIIIFFFFFFFFFIIIIIIIIIHHHHHOOOJJJHK",
    "KHHTTTTIIIHHHHHHIIIIIIIIIIIIIIIIIIIIIHHHHHHTOOOOJJHHK",
    ".KHTTTTIIIIIIHHHHHHHHHIIIIIIIIIHHHHHHHHHTTTTOOOJJJHK.",
    ".KHJTTTTIIIIIIIIHHHHHHHHHHHHHHHHHHHHHTTTTTTOOOOJJJHK.",
    ".KHHJTTTIIIIIIIIIIIIITHHHHHHHHHTTTTTTTTTTTOOOOJJJHHK.",
    "..KHHJTTTIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTOOOJJJHHK..",
    "..KHHJJOTTIIIIOOOIITTTTTTTTTTTTTTTTTTTTTTOOOJJJJHHK..",
    "...KHHJJOTTTTOOOOOTTTTTTTTTTTTTTTTTTTTOTOOOJJJJHHK...",
    "....KHHJJOOOTTOOOTTTTTTTTTTTTTTTTTTOOOOOOOJJJJHHK....",
    ".....KHHHJJOOOTTTTTTTTTTTTTTTTTTTOOOOOOOJJJJHHHK.....",
    "......KHHHJJJOOOOOOOTTTTTTTOOOOJJJOOOOJJJJJHHHK......",
    ".......KHHHHJJJJOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK.......",
    "........KKHHHHJJJJJJJJOOOOOOOJJJJJJJJJJHHHHKK........",
    "..........KKHHHHHJJJJJJJJJJJJJJJJJJJHHHHHKK..........",
    "............KKHHHHHHHHHJJJJJJJHHHHHHHHHKK............",
    "..............KKKHHHHHHHHHHHHHHHHHHHKKK..............",
    ".................KKKKKHHHHHHHHHKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  const lid = { x: 1, y: 10, rows: [
    "..................KKKKKKKKKKK......................",
    "...........KKKKKKKTTTTTTTTTOOKKKKKKK...............",
    "........KKKTTTTTTTTTTTTTTTTTTTTTTTOOKKK............",
    "......KKTTTTTTTTTTTTIITTTTTTTTITTTTTTOOKK..........",
    "....KKTTTTTTTTTTTIIIITTTTTTTIITTTTTTTTTOOKK........",
    "...KTTTTTTTTTTIIIIIITTTTTTIIIITTTTTTTTTTTOOKK......",
    "..KTTTTTTTTTIIFFIITTTTTTIIIIITTTTTTTITTTTTOOOKK....",
    ".KTTTTTTTTTIIFFFITTTTTIIFIIITTTTTTTIIIITTTTOOOJK...",
    "KTTTTTTTTTTIFFFITTTTTTIFIIIITTTTTTTIIIIITTTTOOOJK..",
    "KTTTTTTTTTIFFFIITTTTTIFIIIITTTTTTTIIIIITTTTTOOOJJK.",
    "KTTTTTTTTTFFFIITTTTTTIFIIITTTTTTTIIIIIITTTTTOOOOJK.",
    "KOTTTTTTTIFFIIITTTTTIFIIIITTFTTTTIIIIITTTTTOOOOOJJK",
    "KOOTTTTTTIIIIITTTTTTFIIIITTFFFTTIIIIITTTTTOOOOOOJJK",
    "KJOOTTTTIIITTTTTTTTIIIIIITTTFTTIIIIIITTTTOOOOOOJJJK",
    "KHOOOOTTTTTIIITTTTTIIIIITTTTTTTIIIIITTTOOOOOOOOJJHK",
    ".KJOOOOOTTIIIIITTTIIITTTTTTTTTIIITTTTOOOOOOOOOJJJK.",
    ".KHJOOOOOOOIIITTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJHK.",
    "..KHJJOOOOOOOOOOOOTTTTTTTTTOOOOOOOOOOOOOOOOJJJJHK..",
    "...KHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK...",
    "....KKHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHKK....",
    "......KKHHJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHKK......",
    "........KKHHHHJJJJJJOOOOOOOOOJJJJJJJJHHHHKK........",
    "..........KKKKHHHHHHJJJJJJJJJJJHHHHHHKKKK..........",
    "..............KKKKKKHHHHHHHHHHHKKKKKK..............",
    "....................KKKKKKKKKKK...................."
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
    const t = frame % 66;
    const k = (t + 28) % 66;
    const open = pulse(k, 3, 20, 44, 60);
    paint(loaf);
    if (open > .6) {
      for (const [x,y,delay] of [[18,28,0],[29,26,7],[39,27,3],[22,24,11]]) {
        const age = (k + delay) % 13;
        if (age > 10) continue;
        const r = 1 + Math.floor(age / 4);
        disk(x, y, r, "T");
        disk(x, y - 1, r - 1, "F");
        dot(x - 1, y - 1, "W");
      }
    }
    paint(lid, Math.round(2 * open), -Math.round(16 * open));
    return canvas;
  };
})();
return gratinbread_16bit;
},
function(){
const hangglider_16bit = (() => {
  // 風を切るハンググライダー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const pilot = { x: 8, y: 12, rows: [
    "................KKK....................",
    "...............KDDDK...................",
    "..............KDDCDDK..................",
    "..............KKKDCDDK.................",
    ".............KDKKDDCDK.................",
    ".............KDKKDDDCDK................",
    "............KDWKKKDDCDDK...............",
    "...........KDDWKKKKDDCDDKKKKK..........",
    "...........KDWDDKKKKDDCDbbbbbK.........",
    "..........KDDWDKKKK.KDcdddcccbK........",
    "..........KDWDDKKKK.KcdddddcccbK.......",
    ".........KDWDDKKKKK.KddnnnddccbbK......",
    "........KDDWDDKKKKKKccdnnndccccbK......",
    "........KDWDDK.KKKKKcccddQnnnnnnQK.....",
    ".......KDWDDKKKKKKKKccccccQQQQQQQK.....",
    "....KKKDDWKKKKKbbbbKacccccQQQQQQQK.....",
    ".KKKKKKKKKbbbbbcccccbccccccQQQQQQK.....",
    "KKKKKbbbbbccccccccccbacccccQQQaaK......",
    "KKbbbbbbbbccccccbbbbbbaabbbbbaaCDK.....",
    "KKbbbbbbbbbbbbbbbbbbbbbbaaaaaaDDCDK....",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbaaKKDDDCDK...",
    "KKbbbbbKKKKKbbbbbbbbbbbbbbbbKKKDDCDDK..",
    "KKbbKKKKKKKKKKKKKKKKKKbbbbbbbsssDDCDK..",
    "KKKKKDDKKKKKKKKKKKKKKKKKbbbbFFFtKDDCDK.",
    ".KDWAAAAAAAAAAAAAAAAAAAAAAbbHtttHAAACDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDbtttDDDDDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDHDDDDDDDK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const wing = { x: -1, y: 1, rows: [
    ".KKK.....................................................",
    "KMMMKKKKKK...............................................",
    ".KMRRRMMMMKKKKK..........................................",
    "..KMRRPPPPRRMMMKKKKK.....................................",
    "...KMRPPPPPPPPPRRMMMKKKKKK...............................",
    "...KMMRGGPPPPPPPPPPPRRRMMMKKKKK..........................",
    "....KMRRGGGGGIPPPPPPPPPPPPRRMMMKKKKKK....................",
    ".....KMRGGGGGIIIIIIPPPPPPPPPPPPRRRMMMKKKKK...............",
    "......KMRGGGGGGGIIIIIIIIIPPPPPPPPPRRRRRRMMKKKKK..........",
    ".......KMRGGGGGGGGGGGIIIIIIIIIPPPPGGGRRRRRRRRMMKKKKKK....",
    "........KMRGGGGGGGGGGGGGGGGIIIIGGGGGGGGGGGGRRRRRRRRMMKKK.",
    "........KMMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGSSSSSSSSSSKKMK",
    ".........KMRGGGGGGGGGKKSSSSSSSSSSSSSSSSSSSSKKKKKKKKKKKKK.",
    ".........KKKSSSSSSSSSSSKKKKKKKKKKKKKKKKKKKKKTTTTMMKKKKK..",
    ".........KKKKKKKKKKKKKYYYYYYYYYYYYYYYYYYTTTTMMKKKK.......",
    "..........KMRTYYYYYYYYYYYYYYYYYYYYYTTTTMMMKKKK...........",
    ".........KMRTYYYYYYYYYYYYYYYYYYTTTTMMMKKKK...............",
    "........KMRTYYYYYYYYYYYYYYTTTTRMMMMKKK...................",
    ".......KMTTYYYYYYYYYYTTTTTRMMMMKKKK......................",
    "......KMTTYYYYYYYTTTTRRMMMMKKKK..........................",
    "......KTTYYYTTTTTRRMMMMKKKK..............................",
    ".....KTTTTTTRRRMMMMMKKK..................................",
    "....KTTTRRRMMMMMKKKK.....................................",
    "...KRRRMMMMMKKKK.........................................",
    "..KMMMMMKKKK.............................................",
    ".KMMKKKK.................................................",
    "..KK....................................................."
  ] };

  const ribbon = { x: -7, y: 21, rows: [
    ".......KKKKKKKK.",
    ".....KKMMMMMMMMK",
    "...KKMMRYYYYRRK.",
    ".KKMRRRRRRRRMK..",
    "KMRRRRRRRRMMK...",
    ".KMRRRRRKKKK....",
    ".KMMRRKK........",
    "..KMMK..........",
    "..KMK...........",
    "...K............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 21, 1, 1);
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
    const phase = t * Math.PI / 30;
    const bank = .19 * Math.sin(phase);
    const dy = Math.round(3 * Math.sin(phase * 2));
    tilt(pilot, 26, 13, bank * .45, 0, dy);
    tilt(wing, 26, 13, bank, 0, dy);
    const ribbonX = 26 + Math.round(-22 * Math.cos(bank) - 10 * Math.sin(bank));
    const ribbonY = 13 + dy + Math.round(10 * Math.cos(bank) - 22 * Math.sin(bank));
    tilt(ribbon, 4, 23, bank + .42 * Math.sin(phase * 5), ribbonX - 4, ribbonY - 23);
    return canvas;
  };
})();
return hangglider_16bit;
},
function(){
const riceears_16bit = (() => {
  // 実りの稲穂　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const blades = { x: 0, y: 17, rows: [
    "....K...............................................",
    "...KVK..............................................",
    "...KVVK.............................................",
    "....KVVK............................................",
    "....KVVVK...........................................",
    ".....KVVVK......................K...................",
    ".....KVUVVK....................KVK..................",
    "......KVUVVK...................KVK..................",
    "......KVUUVK..................KVVK................K.",
    ".......KVUUVK.................KVVK..............KKLK",
    ".......KVUUUVK................KUVK.............KLLK.",
    "........KVUUVVK..............KVUVK...........KKLLK..",
    "........KVUUUVVK.............KUUVK.........KKLLLK...",
    ".........KVUUUVVK............KUUVK........KLLLLK....",
    ".........KVUUUUVK............KUUVK......KKLLLLK.....",
    "..........KVUUUUVK..........KUUVVK.....KLLLLLK......",
    "..........KVUUUUVK..........KUUVK....KKLLLLLK.......",
    "...........KVUUUUVK.........KUUVK..KKLLLLLLK........",
    ".KK........KVUUUUVK........KVUUVK.KLLLLLLLK.........",
    "KNNKKKK.....KVUUUUVK.......KUUUVKKLLLLLLLK..........",
    ".KNNNNNKKK..KVUUUUVK.......KUUUVKLLLLLLLK...........",
    "..KKNNNNNNKKKKVUUUUVK.....KVUUUVKLLLLLLK............",
    "....KNNNNNNNNNVUUUUVK.....KUUUUVLLLLNNK.............",
    ".....KKNNNNNNNNNUUUUVK....KUUUVVLLLNNNK.............",
    ".......KKNNNNNNNNUUUVK...KVUUUVLLLLNNK..............",
    ".........KNNNNNNNUUUUVK..KUUUULLLLNNNK..............",
    "..........KKNNNNNNUUUVK..KUUUULLLNNNK...............",
    "............KNNNNNUUUUVK.KUUULLLLNNK................",
    ".............KKNNNNUUUVKKVUUULLLNNNK................",
    "...............KKNNUUUUVKUUULLLNNNK.................",
    ".................KNNUUUVKUUULLNNNK..................",
    ".................KNNUUUUVUULLLNNK...................",
    "..................KNNUUUUULLLNNNK...................",
    "...................KNUUUUULLNNNK....................",
    "...................KVNUUULLLNNK.....................",
    "....................KNVUULLNNNK.....................",
    "....................KVNVLLLNNK......................",
    ".....................KKKKKKKK......................."
  ] };

  const early = { x: -3, y: 3, rows: [
    "....................K.....",
    "...................KTK....",
    "..................KGTGK...",
    "..............KKKKYTYGGK..",
    ".............KGGGYYTYGGK..",
    "............KYYYGHTYYGGHK.",
    "...........KYYYYGHGGGGGHK.",
    "..........KGHYYYGHGGGGGHK.",
    ".........KYHHGGGGGHGGGHK..",
    ".........KYHHGGGGGHHHHHK..",
    "........KHYHGHGGGHHHHHK...",
    "........KHGGHHHHHHHHHJK...",
    "........KHGGHHHHHHHHGJK...",
    ".......KHYHGGHHHHHHHGJK...",
    "......KYHGHHHHHGGGHKGJK...",
    "......KYHGGHHHHHHHHKGJK...",
    ".....KHYYHGGGHGHHHKKJJK...",
    ".....KHGGHHHHHGGHK.KGJK...",
    "....KYHGGGHHHHHHHK.KGJK...",
    "....KYYHGGGHGHHHK..KJGJK..",
    "...KHYYHHHHHGGGHK...KGJK..",
    "...KHGGGHHHGGGHK....KGJK..",
    "...KHGGGGGHHHHHK....KGJK..",
    "...KYHGGGHYHHHHK....KGJK..",
    "...KYHHHHHGGGGHK....KJJK..",
    "..KHYYHHHGGGGGHK....KGJK..",
    "..KHGGGGGHGGGHK.....KGJK..",
    "..KHGGGGGHHHHHK.....KGJK..",
    ".KYYHGGGHYHHHK......KGJK..",
    ".KYYHHHHHGGGHK......KGJK..",
    "KHYYYHHHGGGGHK......KGJK..",
    "KHGGGGGHGGGHK.......KGJK..",
    "KHGGGGGHHHHHK.......KGJK..",
    ".KHGGGHKHHHK........KJJK..",
    ".KHHHHHKKKK.........KGJK..",
    "..KHHHK.............KGJK..",
    "...KKK..............KJGJK.",
    ".....................KGJK.",
    ".....................KGJK.",
    ".....................KGJK.",
    ".....................KGJK.",
    ".....................KJJK.",
    ".....................KGJK.",
    ".....................KGJK.",
    ".....................KJGJK",
    "......................KGJK",
    "......................KGJK",
    "......................KGJK",
    "......................KGJK",
    "......................KJJK",
    ".......................KK."
  ] };

  const late = { x: 25, y: -2, rows: [
    "...........K.....................",
    "..........KTKK...................",
    ".........KGTGTK..................",
    ".....KKKKYTYGGGKK................",
    "....KGGGKYTYGGGGTK...............",
    "...KYYYGHTYYGGHGTGK..............",
    "...KYYYGHGGGGGHGHGGK.............",
    "..KHYYYGHGGGGGHGHGGK.............",
    "..KHGGGGGHGGGHGGHGGHK............",
    "..KHGGGGGHHHHHGHGGGHGK...........",
    "...KHGGGHGHHHHHHGGGHGTK..........",
    "...KHHHHHGHGHHHGGGHGGHGK.........",
    "...KGHHHHHHGGGHHHHHGGHGGK........",
    "...KGJKHHHGGGHGHHHGGGHGGK........",
    "...KGJKKKHHHHHGGHGGGHYGGHK.......",
    "...KGJK..KHHHGGGHHHHHGGGHK.......",
    "...KGJK...KHGGGHYHHHGGGGHGK......",
    "...KJJK...KHHHHHGGGHGGGHGGK......",
    "...KGJK....KHHHGGGGHHHHHGGHK.....",
    "...KGJK.....KKHGGGHGHHHGGGHK.....",
    "...KGJK......KHHHHHGHGGGGGHGK....",
    "..KGJJK.......KHHHGGGHGGGHYGGK...",
    "..KGJK........KHGGGGGHHHHHYGGK...",
    "..KGJK.........KHGGGHYHHHYYGGHK..",
    "..KGJK.........KHHHHHYGHGGGGGHK..",
    "..KGJK..........KHHHYYGHGGGGGHK..",
    "..KJJK...........KHGGGGGHGGGHGGK.",
    "..KGJK...........KHGGGGGHHHHHGGK.",
    "..KGJK............KHGGGHGHHHYGGHK",
    "..KGJK............KHHHHHGHGGGGGHK",
    "..KGJK.............KHHHYGHGGGGGHK",
    "..KGJK.............KHGGGGGHGGGHK.",
    "..KGJK.............KHGGGGGHHHHHK.",
    "..KGJK..............KHGGGHKHHHK..",
    "..KGJK..............KHHHHHKKKK...",
    "..KGJK...............KHHHK.......",
    "..KJJK................KKK........",
    "..KGJK...........................",
    "..KGJK...........................",
    "..KGJK...........................",
    ".KGJJK...........................",
    ".KGJK............................",
    ".KGJK............................",
    ".KGJK............................",
    ".KGJK............................",
    ".KJJK............................",
    ".KGJK............................",
    ".KGJK............................",
    ".KGJK............................",
    "KGJJK............................",
    "KGJK.............................",
    "KGJK.............................",
    "KGJK.............................",
    "KGJK.............................",
    "KJJK.............................",
    ".KK.............................."
  ] };

  const center = { x: 21, y: -7, rows: [
    ".........K............",
    "........KTK...........",
    ".......KGTGK..........",
    "...KKKKYTYGGK.........",
    "..KGGGKYTYGGGK........",
    ".KYYYGHTYYGGHK........",
    ".KYYYGHGGGGGHHK.......",
    "KHYYYGHGGGGGHHK.......",
    "KHGGGGGHGGGHGHHK......",
    "KHGGGGGHHHHHHGHGK.....",
    ".KHGGGHGHHHHHGHGK.....",
    ".KHHHHHHGHHHGHGGHK....",
    "..KHHHHHGHHHHHGGHK....",
    "...KHHHGHGHHHGGGHK....",
    "...KHHHHHGGHGGGHGHK...",
    "...KGHHHGGGHHHHHGHK...",
    "...KGJHGGGHHHHHGGHK...",
    "...KGJHHHHHGHGGGHGK...",
    "...KJJHHHHGGHHHHHGHK..",
    "...KGJKHGGGHHHHHGGHK..",
    "...KGJKHHHHHHGGGGGHK..",
    "...KGJKHHHHGGHGGGHGK..",
    "...KGJKHGGGGGHHHHHGK..",
    "..KGJJKKHGGGHHHHHGGHK.",
    "..KGJK.KHHHHHHGGGGGHK.",
    "..KGJK.KHHHHGHGGGGGHK.",
    "..KGJK.KHGGGGGHGGGHGK.",
    "..KGJK.KHGGGGGHHHHHGK.",
    "..KJJK..KHGGGHHHHHGGHK",
    "..KGJK..KHHHHHHGGGGGHK",
    "..KGJK..KHHHHGHGGGGGHK",
    "..KGJK..KHGGGGGHGGGHK.",
    "..KGJK..KHGGGGGHHHHHK.",
    "..KGJK...KHGGGHKHHHK..",
    "..KGJK...KHHHHHKKKK...",
    "..KGJK....KHHHK.......",
    "..KGJK.....KKK........",
    "..KGJK................",
    "..KGJK................",
    "..KJJK................",
    "..KGJK................",
    "..KGJK................",
    "..KGJK................",
    "..KGJK................",
    ".KGJJK................",
    ".KGJK.................",
    ".KGJK.................",
    ".KGJK.................",
    ".KGJK.................",
    ".KJJK.................",
    ".KGJK.................",
    ".KGJK.................",
    ".KGJK.................",
    ".KGJK.................",
    "KGJJK.................",
    "KGJK..................",
    "KGJK..................",
    "KGJK..................",
    "KGJK..................",
    "KJJK..................",
    ".KK..................."
  ] };

  const husk = { x: 31, y: 17, rows: [
    "...K...",
    "..KGK..",
    ".KYGGK.",
    "KYYYGK.",
    "KHYGGHK",
    "KHGGGHK",
    "KHGGGHK",
    ".KHGHK.",
    ".KHHHK.",
    "..KHK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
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
    const wind = pulse(t, 9, 26, 32, 56);
    tilt(early, 20, 51, -.09 * wind);
    tilt(late, 26, 51, .13 * wind);
    paint(blades);
    tilt(center, 22, 51, .18 * wind);
    if (t > 30 && t < 59) {
      const age = t - 31;
      tilt(husk, 34, 22, .17 * age, Math.round(5 * Math.cos(age * .27)), Math.round(age * 1.1));
    }
    return canvas;
  };
})();
return riceears_16bit;
},
function(){
const accordionlist_16bit = (() => {
  // 項目を展開　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", U: "#4db349",
    L: "#adec55", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const header = { x: -1, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK.....",
    "....KbddddddddddddddddddddddddddddddddddddddddddbK....",
    "...KbcccSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSccbbK...",
    "..KbcccSWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCSccbbK..",
    ".KbcccSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSccbbK.",
    "KQcccSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSccbQK",
    "KQccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBcbQK",
    "KQccBAWWWWcddddddddddddddcccccWWWWWWWWWWWWWWWWWWSBcbQK",
    "KQccBAWWWccddddddddddddddccccccWWWWWWWWWWWWWWWWWSBcbQK",
    "KQccBAWWWccccccccccccccccccccccWWWWWWWWWWWWWWWWWSBcbQK",
    "KQccBAWWWWccccccccccccccccccccWWWWWWWWWWWWWWWWWWSBcbQK",
    "KQccBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBcbQK",
    "KQcccBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBccbQK",
    "KQbcccBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBccbbQK",
    ".KQbcccBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBccbbQK.",
    "..KQbcccBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBccbbQK..",
    "...KQbcccccccccccccccccccccccccccccccccccccccccbbQK...",
    "....KQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQK....",
    ".....KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const toggle = { x: 35, y: 3, rows: [
    ".K...........",
    "KaKK.........",
    "KacaKK.......",
    "KacccaKK.....",
    "KacddccaKK...",
    "KacddddccaKK.",
    "KaccdddcccaaK",
    "KacccccccaaK.",
    "KacccccaaKK..",
    "KacccaaKK....",
    "KacaaKK......",
    "KaaKK........",
    ".KK.........."
  ] };

  const bodyPanel = { x: -1, y: 8, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK......",
    ".....KbSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSbK.....",
    "....KbSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSbK....",
    "...KbSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSbK...",
    "..KbSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSbK..",
    ".KbcSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSbbK.",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCScbQK",
    "KQccSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCScbQK",
    "KQccSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCScbQK",
    "KQbcSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSbbQK",
    ".KQbcSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSbbQK.",
    "..KQbcSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSbbQK..",
    "...KQbcSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSbbQK...",
    "....KQbcccccccccccccccccccccccccccccccccccccccbbQK....",
    ".....KQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQK.....",
    "......KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const entry = { x: 8, y: 18, rows: [
    "...UUU..............................",
    "..LLLUU.............................",
    ".LLWLLUU.....AAAAAAAAAAAAAAAAAS.....",
    "VUWWWUUUV....AAAAAAAAAAAAAAAAASS....",
    "VUUWUUUUV...SSSSSSSSSSSSSSSSSSSSS...",
    "VVUUUUUVV....SSSSSSSSSSSSSSSSSSS....",
    ".VVUUUVV......SSSSSSSSSSSSSSSSS.....",
    "..VVVVV.............................",
    "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const t = frame % 60;
    const k = (t + 33) % 60;
    const open = pulse(k, 5, 25, 44, 55);
    const dy = Math.round(15 * (1 - open));
    if (open > 0) {
      const bottom = 16 + Math.round(35 * open);
      stretch(bodyPanel, 25, 16, 1, open, 0, dy);
      for (let i = 0; i < 3; i++) {
        const show = Math.min(1, Math.max(0, (bottom - 16 - 10 * i) / 10));
        if (show > 0) stretch(entry, 11, 17, 1, show, 0, 10 * i + dy);
      }
    }
    paint(header, 0, dy);
    tilt(toggle, 40, 9, Math.PI * .5 * pulse(k, 3, 13, 44, 54), 0, dy);
    return canvas;
  };
})();
return accordionlist_16bit;
},
function(){
const armorbreak_16bit = (() => {
  // 鎧を破る　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const plate = { x: -3, y: -1, rows: [
    ".................KK.................KK.................",
    ".............KKKKDDK...............KDDKKKK.............",
    ".........KKKKDDDBBDDK..............KDBBDDDKKKK.........",
    ".......KKDDDDBBBBBBDK.............KDDBBBBBDDDDKK.......",
    "......KDDDBBBBBSSBBDDK............KDBBSBBBBBBDDDK......",
    ".....KDDBBBBBSADDSBBDK...........KDDBSSSSDDBBBBDDK.....",
    ".....KDBBBBDAAADDSBBDDK..........KDBBSSSSDDDDDBBDK.....",
    "....KDDBBDACCAADDSSBBDKK.......KKDDBSSSSSDSSSDDDBDK....",
    "....KDBBACCCCAADCSSSBDDDKK...KKDDDBBSSSAADSCSSSSBDDK...",
    "...KDBACCCCCAAADCCSSSBBDDDKKKDDDBBBSSSAAAASCCCSSDBDK...",
    "..KDDBACDDDCAAADCCCSSBBBBDDDDDBBBBBSAAAAAADSCDDDSBBDK..",
    "..KDBACDDDDDAADDCCCCSSBBBBBDBBBBBSSAAAAAAADSDDDDDDBBDK.",
    ".KDBBADDDDDDDADDCCCCCCSSBBBBBBBSSAAAAAAAAADDDDDDDDBBDK.",
    ".KDBBCDDDDDDDADCCWCCCCCSSSBBBSSAAAAAAAAAAADDDDDDDDBBBDK",
    "KDBBBCDDDDDDDADCCWWCCCCCSSSSSSAAAAAAAAAAAADDDDDDDDDBBDK",
    "KDBBCCCDDDDDAADCCWWWCCCCCSSSAAAAAAAAAAAAAADDDDDDDCSBDK.",
    ".KDBCCAADDDAAADCCWWWWWCCCCSAAAAAAAAAAAAAAADDSDDDCCSBDK.",
    ".KDBAAAAAAAADDDCWWWWWWWCCCSAAAAAAAAAAAAAAAADSSSSSSSDDK.",
    ".KDAAAAAADDDDDCCWWWWWWWWCCSAAAAAAAAAAAAAAAADDDSSSSSSK..",
    "..KAADDDDDDDDDCCWWWWWWWWCCSAAAAAAAAAAAAAAAADDDDDDDSSDK.",
    "..KDBDDDDDDDDDCCWWWWWWWWCCSAAAAAAAAAAAAAAAADDDDDDDDDDK.",
    "..KDBBBBBBBBBCCCWWWWWWWCCCSAAAAAAAAAAAAAAAAABBBBBBDKK..",
    "..KDDBBMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KDBBRRRPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRMMK..",
    "...KDDDRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK..",
    "....KDDRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK..",
    ".....KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".......KKDDBCCCDDDDWWWCCCCSAAAAAAAAAAAABBBBBDDKKKKKK...",
    "........KDDBCCCCDDDDDCCCCCSAAAAAAAAAABBBBBABDDK........",
    "........KDDDBCCCCCDDDDCCCCSAAAAAAAABBBBBAABBDDK........",
    ".........KDDBCCCCCCCDDDDCCCSAAAAABBBBBAAAABBDDK........",
    ".........KDDBCCCCCCCCDDDDDCSAAABBBBBAAAAAABBDK.........",
    ".........KDDBBCCCCCCCCCDDDDSABBBBBAAAAAAASBBDK.........",
    ".........KDDBBCCWWCCCCCCCDDSABBBAAAAAAACCSBBDK.........",
    ".........KDDBBCCWWWWCCCCCCCSAAAAAAAAACCCCSBBDK.........",
    ".........KDDBBBCCWWWWWCCCCCSAAAAAAACCCCCSSBDDK.........",
    "..........KDBBBCCCCWWWWWCCCSAAAAACCCCCAASSBDDK.........",
    "..........KDBBBCCCCCCWWWWWCSAAACCCCCAAAASBBDDK.........",
    "..........KDBBBSCCCCCCCWWWWSACCCCCAAAAASSBBDDK.........",
    "..........KDDBBSCCCCCCCCCWWSACCCAAAAAAASSBBDDK.........",
    "..........KDDBBSSSCCCCCCCCCSAAAAAAAAAASSSBBDK..........",
    "..........KDDBBSSSSSCCCCCCCSAAAAAAAASSSSSBBDK..........",
    "...........KDBBSSSSSSSSCCCCSAAAAAASSSSSSSBBDK..........",
    "...........KDBBBBSSSSSSSSCCSAAAASSSSSSSBBBBDK..........",
    "...........KDDDBBBBSSSSSSSSSAASSSSSSSBBBBDDDK..........",
    "............KKDDDBBBBBSSSSSSSSSSSSSBBBBDDDKK...........",
    "..............KKDDDDBBBBBSSSSSSSBBBBBDDDKK.............",
    "................KKDDDDBBBBBSSSBBBBDDDDKK...............",
    "..................KKDDDDDBBBBBBBDDDDKK.................",
    "....................KKKDDDDBBBDDDDKK...................",
    ".......................KKDDDDDDDKK.....................",
    ".........................KKDDDKK.......................",
    "...........................KKK........................."
  ] };

  const stud = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KYYYGGK..",
    ".KYYYYYGGK.",
    "KHGYYYGGGHK",
    "KHGGGGGGGHK",
    "KHHGGGGGHHK",
    ".KHHGGGHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const flare = { x: 5, y: 0, rows: [
    "...................M...................",
    "...................M...................",
    "...................MM..................",
    "..................MMM..................",
    "..................MRMM.................",
    "..................MRMM.................",
    "..................MRRMM................",
    ".................MMRRMM................",
    ".................MMRRMM................",
    ".................MRRRRMM...............",
    ".................MRRRRMM...............",
    "................MMRRRRMMM..............",
    "................MMRYRRRMM..............",
    "..MMM...........MMRYRRRMM..............",
    "..MMMMMMM.......MMYYYRRMMM.............",
    "...MMMMMMMMMM..MMMYYYRRMMM...........MM",
    "...MMMMMMMMMMMMMMMYYYRRRMMM.......MMMM.",
    "....MMMMRRMMMMMMMYYYYRRRMMM.....MMMMMM.",
    "....MMMMRRRRMMMMMYYYYYRRMMMM.MMMMMMMM..",
    ".....MMMMRRRRRMMMYYYYYRRRMMMMMMMMRMM...",
    ".....MMMMRRRRRRRYYYYYYRRRMMMMMMRRMMM...",
    ".....MMMMMRRRRRRYYWWYYRRRMMMMRRRMMM....",
    "......MMMMRRRRRYYYWWYYYRRRMRRRRMMM.....",
    "......MMMMMRRRRYYYWWYYYRRRRRRRMMM......",
    ".......MMMMRRRRYYYWWYYYRRRRRRRMMM......",
    ".......MMMRRRRYYYYWWYYYRRRRRRMMM.......",
    "......MMMMRRRRYYYYWWYYYYRRRRMMM........",
    "......MMMRRRRRYYYYWWYYYYRRRMMMM........",
    ".....MMMMRRRRRRYYYWWYYYYRRMMMM.........",
    ".....MMMRRRRRRRYYYWWYYYYRRRMMMM........",
    "....MMMMRRRRRRRYYYWWYYYYYRRMMMM........",
    "....MMMRRRRRRRRRYYWWYYYYYRRRMMMM.......",
    "...MMMMRRRRRRMRRYYWWYYYYYRRRMMMM.......",
    "...MMMRRRRRMMMMRYYWWYYYYMRRRRMMMM......",
    "..MMMMRRRMM.MMMRRYYYYYYYMMMRRMMMM......",
    "..MMMRRMM....MMRRYYYYYYMMMMMMMMMMM.....",
    ".MMMMMM......MMRRYYYYYYMM.MMMMMMMM.....",
    ".MMM.........MMMRRYYYYMM....MMMMMMM....",
    "MM............MMRRYYYYMM......MMMMM....",
    "..............MMRRYYYMMM........MMMM...",
    "..............MMRRRYYMM...........MM...",
    "...............MMRRYRMM................",
    "...............MMRRRMM.................",
    "...............MMRRRMM.................",
    "................MRRRMM.................",
    "................MMRRM..................",
    "................MMRMM..................",
    ".................MRMM..................",
    ".................MMM...................",
    ".................MMM...................",
    "..................M....................",
    "..................M...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 16, 1, 1);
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
    const t = frame % 60;
    const crack = pulse(t, 8, 17, 49, 54);
    const split = pulse(t, 17, 27, 39, 51);
    const gap = Math.round(split * 4);
    if (split > 0) stretch(flare, 24, 25, split, .91 + .09 * Math.sin(t * 1.5));
    plate.rows.forEach((row, j) => {
      const y = plate.y + j;
      const cut = 24 + Math.round(2 * Math.sin(j * .51));
      for (let i = 0; i < row.length; i++) {
        const x = plate.x + i;
        const dir = x < cut ? -1 : 1;
        const broken = row[i] !== "." && y < crack * 51 && (x === cut || x === cut - 1);
        dot(x + dir * gap, y, broken ? "K" : row[i]);
      }
    });
    const lift = Math.round(12 * pulse(t, 15, 24, 27, 41));
    paint(stud, 6 - gap, 12 - lift);
    paint(stud, 43 + gap, 12 - lift);
    return canvas;
  };
})();
return armorbreak_16bit;
},
function(){
const pollresult_16bit = (() => {
  // 投票する　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", U: "#4db349", L: "#adec55",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const box = { x: -1, y: 19, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KffffffffffffffffffffffffffffffffK.........",
    ".......KffghhhhhhhhhhhhhhhhhhhhhhhhhhhhhffK........",
    "......KffghiiiiiiiiiiiiiiiiiiiiiiiiiiihhhffK.......",
    "......KfghiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhffK......",
    ".....KffhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhffK.....",
    "....KffhhDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDhhffK....",
    "...KffhhiDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDhhhfK....",
    "..KffhhiiDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDhhhhfK...",
    "..KfhhhiiDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDhhhhhfK..",
    ".KfhhhiiiDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDihhhhhfK.",
    "KfhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhfK",
    "KfgBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBgfK",
    "KfgBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBgfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfgggggggggggggggggggggggggggggggggggggggggggggggfK",
    "KfffffffffffffffffffffffffffffffffffffffffffffffffK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const front = { x: -1, y: 30, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KgggggggggggggggggggggggggggggggggggggggggggggK..",
    ".KgiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigK.",
    "KfhhhhhhhhhhhhhhhhhhhhOOOOOJhhhhhhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhhhOOTTTOOOOJhhhhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhhOTTTOOOOOOOJhhhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhOOTGYYYGGGOOOJhhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhOTGYYYYYGGGOOJJhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhOOYYYYYYYGGOOJJhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhOOGGYYYYYGGGGOOJhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhHOGGGYYYGGGGGOJJHhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhHOGGGGGGGGGGGOJJHhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhHOJGGGGGGGGGOOJJHhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhJOGGGGGGGGGOJJJhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhHJJGGGGGGGOJJJHhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhHHJJJOOOOOJJJHHhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhhHHJJJJJJJJJHHhhhhhhhhhhhhhhhhgfK",
    "KfhiihhhhhhhhhhhhhhhHHHJJJJJHHHhhhhhhhhhhhhhhhhhgfK",
    "KfhhhhhhhhhhhhhhhhhhhHHHHHHHHHhhhhhhhhhhhhhhhhhhgfK",
    "KfhhhhhhhhhhhhhhhhhhhhhhHHHhhhhhhhhhhhhhhhhhhhhhgfK",
    "KfghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggfK",
    ".KfgggggggggggggggggggggggggggggggggggggggggggggfK.",
    "..KfffffffffffffffffffffffffffffffffffffffffffffK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const vote = { x: 10, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKK...",
    "..KSSSSSSSSSSSSSSSSSSSSSSK..",
    ".KSWWWWWWWWWCCCCCCCCCCCCCSK.",
    "KBAWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWUUUUUWWWWWWWWASBK",
    "KBAWWWWWWULUUUUUUUWWWWWWASBK",
    "KBAWWWWWULLLVVVUUUUWWWWWASBK",
    "KBAWWWWUUULVVVVVVUUUWWWWASBK",
    "KBAWWWVUUVVVWWWVVVUUVWWWASBK",
    "KBAWWWUUUVWWWWWWWVUUUWWWASBK",
    "KBAWWVUUVVWWWWWWWVVUUVWWASBK",
    "KBAWWVUUVWWWWWWWWWVUUVWWASBK",
    "KBAWWVUUVWWWWWWWWWVUUVWWASBK",
    "KBAWWVUUUWWWWWWWWWUUUVWWASBK",
    "KBAWWVVUUVWWWWWWWVUUVVWWASBK",
    "KBAWWWVUUUWWWWWWWUUUVWWWASBK",
    "KBAWWWVVUUUUWWWUUUUVVWWWASBK",
    "KBAWWWWVVUUUUUUUUUVVWWWWASBK",
    "KBAWWWWWVVVUUUUUVVVWWWWWASBK",
    "KBAWWWWWWVVVVVVVVVWWWWWWASBK",
    "KBAWWWWWWWWVVVVVWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBSAAAAAAAAAAAAAAAAAAAAASSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const drop = pulse(t, 6, 26, 46, 55);
    paint(box);
    if (drop < 1) {
      const y = Math.round(30 * drop);
      vote.rows.forEach((row, j) => {
        const v = vote.y + j + y;
        if (v > 28) return;
        for (let i = 0; i < row.length; i++) {
          const skew = Math.round((j - 22) * .23 * (1 - drop));
          dot(vote.x + i + skew, v, row[i]);
        }
      });
    }
    paint(front);
    if (t > 24 && t < 48) {
      disk(24, 41, 7, "G");
      disk(23, 40, 5, "Y");
      disk(21, 39, 2, "W");
      if (t < 34) shine(22, 39, 4);
    }
    return canvas;
  };
})();
return pollresult_16bit;
}
]);
