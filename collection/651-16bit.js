window.pixelBatch("651-16bit",[
function(){
const deejay_16bit = (() => {
  // 夜のディスクジョッキー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", U: "#4db349", L: "#adec55",
    c: "#258ee8", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", r: "#de4180", s: "#f39964", t: "#ffdab3"
  };

  const dj = { x: -2, y: -1, rows: [
    ".....................KKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKKKKKKKKK...........",
    ".................KKKKKfffffWWWffffKKKK..........",
    "...............KKKKKfffggWWWWWgggggfKKKK........",
    "..............KKKKfffgWWWWWWhhhhggggfKKKKK......",
    ".............KKKfffgWWWWWWhhhhhhhhgggffKKKK.....",
    ".............KKffgggWWWhhhhhhhhhhhhhgggffKKK....",
    "............KKKffggBCCBhhhhhhhhhhhhhhhggffKK....",
    "...........KKKDfgggCCCBhhhhhhhhhhhhhhhgggfKKK...",
    "...........KKDffggBCCBBhhhhhhhhhhDDDhhhgggfKK...",
    "..........KKKDffggBCCBBhhhhhhhhhDDDDhhhgggfKKK..",
    ".....KKKKKKKDDfgggCCCBBhhhhhhhhhDDDDhhhhgggfKK..",
    "....KKKKKKKKfffffBCCBBhhhggggggDDDDhhhhhgggfKKK.",
    "...KKKffffffAAAAASCCBBggggggggDDDDDgggggggggfKK.",
    "..KKKffhhhhACCCAAASCBBgggfffGGGGGGGGGGGGggggfKKK",
    ".KKKfhhhhhACCCCCAAASBgffffffGGGGGGGGGGGGffffffKK",
    "KKKfhhhhhACCCCgggAAASfffffffffffffffffffffffffKK",
    "KKfffffffACCWiiiiiAASSKKKKKKKKKKKKKKKKKKKKKKtKKK",
    "KKKKffffAACCihhhiiiAASKKKKKKKKKKKtKKKKtKKKKKtsKK",
    ".KKKKKKfAAAChhhhhiiAASBKKKKKKKKKtttKKKKttttKKtKK",
    "...KKKKKAAssshhhiiifASBKKttKKKtttttttKKKKKttttKK",
    ".....KKtttttttsiiiifSSBKttKKWWKtttttttKKWWKtttKK",
    "....KKKtFFFFFtssiiifSSBtttKKWWKtttttttKKWWKttsKK",
    "....KKttFFFFFttsiifSSSBtttKKKKKtttttttKKKKKttKKK",
    "....KKttFFFFFttsHffSSBttttKKKKKtttttttKKKKKttKK.",
    "....KKtttttttttsHfSSBBttttKBBBKtttttttKBBBKtKKK.",
    "....KKHtttttttssHSSBBstPPPtKKKtttMMMtttKKKtsKK..",
    "....KKKtttttttsHSSBBssPPPPPtttttMMMMMtttttsKKK..",
    ".....KKHHHsssHHHDBBHHHsPPPttttttMMrMMttttKKKK...",
    ".....KKKHHHHHHHDDDBBHHHssstttttttrrrtttsDDKKK...",
    "......KKKKHHHDDDDDDBBBHHHsssssttttrsssBBBDDKKK..",
    ".......KKKDDDDDDDDDBBBBggGHHHsssssGggBBBBBDDKKK.",
    "........KKDDDDDDDDDDBBBgggGGGGGGGGgggBBBBBBDKKK.",
    "........KKKDDDDDDDDDDBBgggGYYYGGGggggBBBBBBDKKK.",
    ".........KKKDDDDDDDDDDBBggHYYYGGHggggBBBBBBDKKK.",
    "..........KKKDDDDDDDDDBBggHYYYGGHgggBBBBBBBDKKK.",
    "...........KKDDDDDDDDDBBBgHHGGGHHgggBBBBBBBDKKK.",
    "...........KKKDDDDDDDDBBBggHHHHHggggBBBBBBBDKKK.",
    "............KKKDDDDDDDBBBgggHHHgggggBBBBBBDDKKK.",
    "............KKKKDDDDDDBBBBgggggggggBBBBBBDDKKKK.",
    ".............KKKKDBBBBBBBBgggggggggBBBBBDDKKKK..",
    "..............KKKKDBBBBBBBBBBBBBBBBBBBBDDKKKK...",
    "...............KKKKDDDDDDDDDDDDDDDDDDDDDKKKK....",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".................KKKKKKKKKKKKKKKKKKKKKKKKK......",
    "..................KKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const console = { x: -1, y: 35, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "....KDCCCCCCDDDDDCCCCCCCCCCCCCCCCCCCCCDDDDDCCCCCCDK....",
    "...KDDCCDDDDDDDDDDDDDCCCCCCCCCCCCCDDDDDDDDDDDDDCCDDK...",
    "...KDCDDDDDDDRRRDDDDDDDCCCBBBCCCDDDDDDDcccDDDDDDDCDK...",
    "..KDDKDDDDDDRRWRRDDDDDDKCCBBBCCKDDDDDDccWccDDDDDDKDDK..",
    "..KDKDDDDDDRRWWWRRDDDDDDKKKKKKKDDDDDDccWWWccDDDDDDKDK..",
    "..KDKKDDDDDDRRWRRDDDDDDKKKKKKKKKDDDDDDccWccDDDDDDKKDK..",
    ".KDSKKDDDDDDDRRRDDDDDDDKKCBBBCKKDDDDDDDcccDDDDDDDKKDDK.",
    ".KDSCKKKDDDDDDDDDDDDDKKKCCBBBCCKKKDDDDDDDDDDDDDKKKCSDK.",
    "KDSCCCKKKKKKDDDDDKKKKKKCCCCCCCCCKKKKKKDDDDDKKKKKKCCCDDK",
    "KDSCCCCCKKKKKKKKKKKKKCCCCCCCCCCCCCKKKKKKKKKKKKKCCCCCSDK",
    "KDSSSSSSSSSSKKKKKSSSSSSSSSSSSSSSSSSSSSKKKKKSSSSSSSSSSDK",
    "KDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSDK",
    "KDSDDDDUUUUUUDLLLLDRRRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDSDDDDUUUUUUDLLLLDRRRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const hand = { x: 34, y: 32, rows: [
    "....KKKKK....",
    "..KKtttssK...",
    ".KtFFFFFtsK..",
    "KttFFFFFttsK.",
    "KttFFFFFttsHK",
    "KtttttttttsHK",
    "KHtttttttsHHK",
    ".KHHttHssHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const scratch = Math.sin(phase * 4);
    const x = 40 + Math.round(scratch * 5);
    const y = Math.round(1.5 * Math.sin(phase * 2));
    paint(dj, 0, y);
    paint(console);
    for (const [cx, a] of [[13, phase * 3], [39, scratch * 1.45 + 1]]) {
      const u = Math.round(7 * Math.cos(a));
      const v = Math.round(3 * Math.sin(a));
      span(cx + u - 1, 41 + v, 3, "A");
      span(cx - u, 41 - v, 2, "B");
    }
    stroke(37, 32 + y, x, 37, 9, "K");
    stroke(37, 32 + y, x, 37, 7, "g");
    paint(hand, x - 40, y);
    return canvas;
  };
})();
return deejay_16bit;
},
function(){
const stitchbear_16bit = (() => {
  // 縫い目のクマ人形　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", Q: "#0b5263", c: "#258ee8", t: "#ffdab3"
  };

  const stuffed = { x: 0, y: -1, rows: [
    "..................................KKKKKK.......",
    "................................KKOOOOOJKK.....",
    "...............................KOOTTTOOOOJK....",
    "..................KKKKKKKKK...KOTTTTTTTOOOJK...",
    "..............KKKKTTTTTTTOJKKKOOTTTTIIIOOOOJK..",
    "............KKTTTTTTTTTTTTTTTOJTTTIIIIIIIOOJJK.",
    "...........KTTTTTTTTTTTTTTTTTTTOJJIIIIIIIIOJJK.",
    ".........KKTTTTTTTTTTTTTTTTTTTTTOOJIIIIIIIOOJK.",
    "........KTTTTTTIIIIITTTTTTTTTTTTTTOJJIIIIIIJJHK",
    ".......KTTTTIIIIIIIIIIITTTTTTTTTTTTOOJIIIIIJJHK",
    "......KTTTTIIIQQIIIIIIIITTTTTTTTTTTTOOJIIIIJJHK",
    "......KTTTIIQQQcQIIIIIIIITTTTTTTTTTTOOJJIIJJJK.",
    ".....KTTTIQQQWcccIIIIIIIIITTTTTTTTTHTOOJJIJJHK.",
    "....KOTTQQQWccWccQIIIIIIIITTTTTTTTTHHOOOJJJHHK.",
    "....KTTTQQWcccWcccQDDDKIIITTTTTTTTHGHTOOJJHHK..",
    "...KHTTTTWccccccccDDDDDKKTTTTTTTTTHGHHOOJJHK...",
    "...KOTTTTQcccccccDFDDDFDKKTTTHHHHHGWGHHHHHHK...",
    "...KOTTTTTQcccWcDDDFDFDDDKTTTTHGGGWWWGGGGJJK...",
    "..KHOTTTTTQccccWDDDDFDDDDKKTTTTHGGGWGGGGOJJHK..",
    "..KHOOTTTTTccQQTDDDFDFDDDKKTTTTTHGGGGGHOOJJHK..",
    "..KHOOTTTTTQQTTTKDFDDDFDKKKTTTTTGGGGGGHOOJJHK..",
    "..KHJOOTTTTTTTTTTKDDDDDKKKFFFFFTGGHHGGGHJJJHK..",
    "..KHHOOTTTTTTTTTTKKDDDKFFFFHHHFFFFHTHHGHJJHHK..",
    "...KHOOOTTTTTTTTTTKKKKFFFFHHHHHFFFFOOOHHJJHK...",
    "...KHJOOOTTTTTTTTTTTKFFFFHHHHHHHFFFFOOOJJJHK...",
    "...KHHJOOOOTTTTTTTTTFFFFFFHHHHHFFFFFFOJJJHHK...",
    "....KHJOOOOOTTTTTTTTFFFFFFFHDHFFFFFFFOJJJHK....",
    ".....KHJOOOOOOTTTTTTFFFFFFFFDFFFFFFFFJJJHK.....",
    ".....KHHJJOOOOOOOOTTTFFFFFFDDDFFFFFFJJJHHK.....",
    "......KHHJJOOOOOOOOOOOFFFDDFFFDDFFFJJJHHK......",
    "......KOHHJJJOOOOOOOOOOFFFFFFFFFFFJJJHHOJK.....",
    ".....KOTTTHHJJJOOOOOOOOOOOFFFFFJJJJHHTOOJK.....",
    ".....KOTTTTHHJJJJJJOOOOOOOJJJJJJJJHHTTOOOJK....",
    "....KOOTTTTTTHHHJJJJJJJJJJJJJJJHHHTTTTOOOJK....",
    "....KOOOTTTTTOOOHHHHJJJJJJJHHHHOTTTTTOOOOJHK...",
    "....KOOOOTTTOOOOOOJHHHHHHHHIIIOOOTTTOOOOOJHK...",
    "....KHOOOOOOOOOOOJJHIIHIIIIIIIOOOOOOOOOOOJHK...",
    "....KHOOOOOOOOOOOJJHIIHIHIIIIIHOOOOOOOOOJJHK...",
    "....KHJOOOOOOOOOJJJHIIHHIIIIIIHOOOOOOOOOJJHK...",
    ".....KHJOOOOOOOJJJHIIHIHIIIIIIIHOOOOOOOJJHK....",
    ".....KHHJOOOOOJJJHHIIIIIHIIIIIIHJJOOOJJJJHK....",
    "....KJOHHJJJJJJJHHIIIIIIHIHIIIIJHJJJJJJJHJK....",
    "...KOTTTHHJJJJJHHIIIIIIIHHIIIIOTHHHJJJHHHJJK...",
    "..KOTTTTTHHHHHHHJJIIIIIHIHIIIOTTTHHHHHHHOOJJK..",
    ".KOOTTTTTIIHHHOOOJJIIIIIIIHIOOTTTTTHHHIOOOOJJK.",
    ".KOOTTIIIIIIIIIOOJJIIIIIIIHIOOTTTIIIIIIIIIOJJK.",
    "KHOOOIIIIIIIIIIIOJJHIIIIIIIHOOOTIIIIIIIIIIIJJHK",
    "KHOOIIIIIIIIIIIIIJJHIIIIIIIHOOOIIIIIIIIIIIIIJHK",
    "KHOOIIIIIIIIIIIIIJJHJJIIIIIHOOOIIIIIIIIIIIIIJHK",
    ".KHOIIIIIIIIIIIIIJHJJJJJJJJJHOOIIIIIIIIIIIIIHK.",
    ".KHHOIIIIIIIIIIIJHHJJJJJJJHHHHOOIIIIIIIIIIIHHK.",
    "..KHHJIIIIIIIIIJHHHHHHHHHHHHKHHJOIIIIIIIIIHHK..",
    "...KHHHHJIIIJHHHHKKKHHHHHKKK.KHHHHJJIIIHHHHK...",
    "....KHHHHHHHHHHHK...KKKKK.....KHHHHHHHHHHHK....",
    ".....KKKHHHHHKKK...............KKKHHHHHKKK.....",
    "........KKKKK.....................KKKKK........"
  ] };

  const looseEar = { x: -1, y: -1, rows: [
    ".......KKKKKK........",
    ".....KKOOOOOJKKK.....",
    "...KKOOTTTOOOOJJK....",
    "..KOOTTTTTTTOOOOJK...",
    "..KOTTTTtttITOOOJJK..",
    ".KOOTTTtttttIIOOOJHK.",
    ".KOOTTtttttttIIOOJJK.",
    ".KOOOtttttttttIOOJJK.",
    "KHOOOtttttttttIIOJJHK",
    "KHOOOtttttttttIIOJJHK",
    "KHJOOItttttttIIIJJJHK",
    ".KHOOOItttttIIIHHJHK.",
    ".KHJJOIItttIIHHJJJHK.",
    ".KHHJJJIIIIHHIJJJHHK.",
    "..KHHJJJJIIIJJJHHHK..",
    "...KHHHHJJJJJHHHHK...",
    "....KKHHHHHHHHHKK....",
    "......KKHHHHHKK......",
    "........KKKKK........"
  ] };

  const paw = { x: 3, y: 29, rows: [
    ".....KKKKK.....",
    "...KKJJJJJK....",
    "..KTIIITTTJK...",
    ".KTIIIIITTTJK..",
    ".KIIIIIIITTJJK.",
    "KTTIIIIITTTTJK.",
    "KTTTIIITTTTTJHK",
    "KTTTTTTTTTTTJHK",
    "KHTTTTTTTTTJJHK",
    ".KTTTTTTTTTJHK.",
    ".KHTTTTTTTJHHK.",
    "..KHHJJJJJHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 8, 1, 1);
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
    const t = frame % 68;
    const tug = pulse(t, 9, 27, 47, 63);
    const dx = -Math.round(6 * (1 - tug)), dy = Math.round(7 * (1 - tug));
    const hand = Math.round(7 * tug);
    tilt(looseEar, 12, 12, -.37 * (1 - tug), dx, dy);
    paint(stuffed);
    for (const [width,color] of [[3,"M"],[1,"R"]]) {
      stroke(9 + dx, 12 + dy, 10, 19, width, color);
      stroke(10, 19, 3 + dx, 24 + hand, width, color);
      stroke(3 + dx, 24 + hand, 9, 33 + hand, width, color);
      stroke(9, 33 + hand, 2, 38 + hand, width, color);
    }
    paint(paw, 0, hand);
    if (t >= 27 && t < 37) shine(12, 11, 2, "Y");
    return canvas;
  };
})();
return stitchbear_16bit;
},
function(){
const hippo_16bit = (() => {
  // 水浴びカバ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#665586", S: "#9786b9",
    A: "#c3b6df", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    F: "#fff2ce", Q: "#0b5263", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", p: "#ff90b5"
  };

  const water = { x: -1, y: 31, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    ".............KKKKKKKdddddddddddddcKKKKKKKK.............",
    ".........KKKKdddddnnnnnnnnnnndddddddddddccKKKK.........",
    "......KKKddnnnnnnnnnnnnnnnnnnnnnnnnnddddddddccKKK......",
    "....KKddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddddccKK....",
    "..KKdddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddddddccKK..",
    ".KccddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddddccccK.",
    ".KcddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddddddcccK.",
    "KcccddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddddddcccccK",
    "KQccdddddddnnnnnnnnnnnnnnnnnnnnnnnnndddddddddddddccccQK",
    "KQccccddddddddddddnnnnnnnnnnnddddddddddddddddddccccccQK",
    ".KQQcccccdddddddddddddddddddddddddddddddddddcccccccQQK.",
    "..KQQQcccccccdddddddddddddddddddddddddddcccccccccQQQK..",
    "...KKQQQQcccccccccccdddddddddddddcccccccccccccQQQQKK...",
    ".....KKQQQQQQcccccccccccccccccccccccccccccQQQQQQKK.....",
    ".......KKKQQQQQQQQQQQcccccccccccccQQQQQQQQQQQKKK.......",
    "..........KKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK..........",
    "..............KKKKKKKQQQQQQQQQQQQQKKKKKKK..............",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const ears = { x: 7, y: 2, rows: [
    "..................................KKK.....",
    ".....KKKKK......................KKBBBKK...",
    "...KKBBBBBK....................KSAAASBBK..",
    "..KSAAASSSBK..................KSAAAAASBDK.",
    ".KSAAAAASSSBK................KSSAApppSSBK.",
    ".KAAApppASSBBK...............KSSApppppSBK.",
    "KSSApppppSSSBK...............KSSpppppppBDK",
    "KSSpppppppSSBDK..............KSSpppppppBDK",
    "KSSpppppppSSBDK..............KSSpppppppBDK",
    "KDSpppppppSBBDK...............KSSpppppBDK.",
    ".KSSpppppSSBDK................KDSSpppBBDK.",
    ".KDSSpppSSBDDK................KDDDBBBDDDK.",
    "..KDDBBBBBDDK..................KDDDDDDDK..",
    "...KDDDDDDDK....................KKDDDKK...",
    "....KKDDDKK.......................KKK.....",
    "......KKK................................."
  ] };

  const animal = { x: 0, y: 6, rows: [
    ".....................................KKKKKK............",
    "..................KKKKKK.KKKKKKKK...KSSSSSBK...........",
    "................KKSSSSSBKSSSSSSSBKKKSAAASSSBK..........",
    "...............KSSAAASSSSBSSSSSSSSSSAAAAASSSBK.........",
    "..............KSAAAAAAASSSBSSSSSSSSAAAAAAASSSBK........",
    ".............KSSAAAAAAASSSSBSSSSSSSAAAAAAASSSBBK.......",
    ".............KSAAAAAAKKKKSSBBSSSSSSAAAAAKKKSSSBK.......",
    ".............KSSAAAAKKKWWKSBBSSSSSSSAAAKKWWKSSBDK......",
    "............KSSSAAAAKKKWWKSSBSSSSSSSSAAKKWWKSSBDK......",
    "............KDSSSSAAKKKKKKSBBDSSSDSSSSSKKKKKSBBDK......",
    "...........KBDSSSSSSKKKKKKSBBDSSSDSSSSSKKKKKSBBDK......",
    "..........KDSDSSSSSSKKKKKKSBBDSSSDBSSSSKKKKKBBBDK......",
    "..........KBSSBSSSSSKBBBBKBBBSSSSSDBSSSKBBBKBBDBK......",
    ".........KDBSSDBSSSSSKKKKBBBDSSAAAAAAABSKKKBBDDBDK.....",
    ".........KDSSSDDBBSSSSSBBBSAAAAAAAAAAAAAAASBBBBBDK.....",
    ".........KBSSSSDDBBBBBBBAAAABBBAAAAAAAAAAAABBBBBBK.....",
    "........KDBSSSSSPPPBBBAAAAABBBBBAAAAAAAAAAABBBDBBDK....",
    "......KKSDBSSSPPPPPPPAAACCCBBBDBAAAAAAAAAABBBDDDBBK....",
    "....KKSSSDBSSSSSPPPSAACCCCCCCDDDBAAAAAAAAABBDDDDDSBK...",
    "...KSSSAADBBSSSSSSSSAAAACCCBDDDDDAAAAAAAAABBDDDDDSBBK..",
    "..KSSSAAADDBSSSSSSSAAAAAAABBDDDDDAAAAAAAAAABDDDDDASBBK.",
    ".KSSSAAAAADBSSSSSSSAAAAAAAABDDDDDAAAAAAAAAABBDDDAASBBK.",
    ".KSSSAAAAADBBSSSSSSAAAAAAAABBDDDAAAAAAAAAAAABBDAAASSBK.",
    ".KSSSAAAAADDBSSSSSSSAAAAAAAABBDAAAAAAAAAAAAAAAAAASSSBBK",
    ".KSSSSAAAAADBBSSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBBK",
    "KDSSSSSAAAADDBBSSBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBBBK",
    "KDSSSSSSSSSSDDBBSDSSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBDK",
    "KDSSSSSSSSSSSDDBBBBSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBBK.",
    ".KDSSSSSSSSSSSDDBBBSSSSSSSSAAAAAAAAAAAAAAASSSSSSDSBBBK.",
    ".KDBSSSSSSSSSSSDDDDBBSSSDDSSSSSAAAAAAASSSSSSSSDDBBBBDK.",
    ".KDDBBSSSSSSSSSSDDDDBBSSSSDDSSSSSSSSSSSSSSSSDDSBBBBDK..",
    "..KDDBBBSSSSSSSSSDDDDBBBSSSSDFFFDDDDDDDDDDDFFFBBBBDK...",
    "...KDDDBBBBBBBBBBBBDDDDBBBSSFFFFFSSSSSSSSSFFFFFBDDK....",
    "....KDDDDBBBBBBBBBBBBBDDDBBBFFFFFSSSSSBBBBFFFFFDDK.....",
    ".....KKDDDDDBBBBBBBBBDDDDDDBFFFFFBBBBBBBBBFFFFFDK......",
    ".......KKDDDDDDDDDDDDDDDKDDDDFFFBBBBBBBDDDDFFFKK.......",
    ".........KKKKDDDDDDDKKKK.KKKDDDDDDDDDDDDDDDKKK.........",
    ".............KKKKKKK........KKKKDDDDDDDKKKK............",
    "................................KKKKKKK................"
  ] };

  const ripple = { x: 2, y: 39, rows: [
    "....QQQQQQ...............................QQQQQQ....",
    "QccccccnnnnnnQQQ...........QQQQQQQQQQQQQQnnnnncccc.",
    "..QccccnnnnnnnnnnnQQQQQQQQQQcccccccccnnnnnnnnncccQQ",
    "....QQccccccnnnnnncccccccccccccccccccnnnnncccccQQQ.",
    ".......QQQcccccccccdddddddddddddddddccccccccccQQ...",
    "..........QQQccccccdddddddddddddddddccccccccQQ.....",
    "............QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ......."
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
    const t = frame % 72;
    const k = (t + 35) % 72;
    const surface = pulse(k, 12, 28, 47, 65);
    const lift = pulse(k, 2, 9, 62, 71);
    const y = Math.round(31 - 8 * lift - 23 * surface);
    const twitch = Math.sin(t * Math.PI / 3) * pulse(k, 17, 26, 40, 50);
    paint(water);
    for (const part of [ears, animal]) {
      part.rows.forEach((row, j) => {
        const v = part.y + j + y + (part === ears ? Math.round(2 * twitch) : 0);
        if (v <= 41) for (let i = 0; i < row.length; i++) dot(part.x + i, v, row[i]);
      });
    }
    bend(ripple, j => Math.sin(t * Math.PI / 12 + j * .2));
    return canvas;
  };
})();
return hippo_16bit;
},
function(){
const moonboots_16bit = (() => {
  // 月面歩行の脚装具　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const boot = { x: -1, y: -1, rows: [
    "..........KKKKKKKKKKKKKKKKKKK...........................",
    ".........KBBBBBBBBBBBBBBBBBBBK..........................",
    "........KAAAAAAABWCCCCCCCCCCCBK.........................",
    ".......KDACWdddABBAAAAAAAAAAABDK........................",
    ".......KAACnnnddABAAAAAAAAAAABDK........................",
    ".......KAAQnnnddQBDAAAAAAAAAABDK........................",
    ".......KAAQnnnddQBDAASSSSAAAABDK........................",
    ".......KDAQQdddQQBDASWWWCSAAABDK........................",
    ".......KBAAQQQQQBDABAAAAASBABBDK........................",
    ".......KBDDDQQQDDDDBAAAAASBBBDK.........................",
    ".......KBADDDDDDDBBBAWWAASBKDK..........................",
    ".......KBABBDDDSBCCBAWWAASBKK...........................",
    ".......KBABBAAASBCCBAWWAASBKK...........................",
    ".......KBABBAAASBBBBAWWAASBKK...........................",
    ".......KBABBAAASBSSBAWWAASBKDK..........................",
    ".......KBABBAAASBSSBAWWAASBKDK..........................",
    ".......KBABBAAASBDDBAWWAASBKDK..........................",
    ".......KBABBAAASBKKBAWWAASBBDK..........................",
    ".......KBABBAAASBCCBAWWAASBBDK..........................",
    "..KKKKKKBABBAAASBCCBAWWAASBBDK..........................",
    ".KDBBBBBBBBDAAASBCWBAWWAASBBDK..........................",
    "KDWWWWCCCCCCDAAAAABBAWWAASBBDK..........................",
    "KDAAAAAAAAABDCCCAAAABAAAASBBDK..........................",
    "KDBAAAAAAABBDCCCCCAAABAAASBBDK..........................",
    "KDDBBBBBBBBDDCCbbbAAAABAASBBDK..........................",
    ".KDDDDDDDDDDcccccccbAABBSSBBDK..........................",
    "..KKKKKKBAACcCCCddcbbABBSBCBDDKK........................",
    ".......KAAAcCCCCCdccbAABBWCCBBBBK.......................",
    ".......KDAAccCCCddccbQBBDWWBBBBBK.......................",
    ".......KDAAcccccccccbQBBDBBBBBBDDKKKK...................",
    ".......KDAAQcccccccbbQBBDBBBCCBBDDDDDKKKKKKK............",
    "........KBAAcccccccbQBBBWWWWWCCBBBBBDDDDDDDDKKKK........",
    "........KDBAQQQbbbQQQBBDWWWWWWBBBBBBBBBBBBBBDDDDK.......",
    "........KDDBBQQQQQQQBBDDWWWWBBBBBBCCCCCBBBBBBBBBDK......",
    ".........KDDBBBQQQBBBDDWWWWWBBBWWWWWWCCCCCCCCCCBBDK.....",
    "..........KDDDBBBBBDDDWWWWWWWWWWWWWWWWWWWWWWWCCCBBDK....",
    "...........KDDDDDDDDDWWWWWWWWWWWWWWWWWWWWWWWWWCCCBBDK...",
    "...........KDBBDDDCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCBDDK..",
    "...........KDBBCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCBDDK.",
    "...........KDBBCCCCCCCCCCCCCCCCCCCQbbbbbbbbbbbbbQCCCBDK.",
    "...........KDBBBBBBBBBBBBBBBBBBBBQdddddddddddddddQBBBDK.",
    "...........KDBAAAAAAAAAAAAAAAAAAAQbccccccccccccbbQAAABK.",
    "...........KDSSSSSSSSSSSSSSSSSSSSQQbbbbbbbbbbbbbQQSSSBDK",
    "...........KDSSSSSSSSSSSSSSSSSSSSSQQQQQQQQQQQQQQQSSSSBDK",
    "...........KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "...........KDBSSKKKKKSSSSSKKKKKSSSSSKKKKKSSSSSKKKKKSBBDK",
    "............KDBBKKKKKBBBBBKKKKKBBBBBKKKKKBBBBBKKKKKBBDK.",
    ".............KDDKKKKKDDDDDKKKKKDDDDDKKKKKDDDDDKKKKKDDK..",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const spring = { x: 0, y: 22, rows: [
    "..KKK..........",
    ".KQQQKK...KKKK.",
    ".KQQQQQKKKbddbK",
    ".KQQQQQQbddddbK",
    "..KQQQQbddddbbK",
    "...KKbddddbbbbK",
    "..KKbddddbbbbK.",
    ".KbdnnnbbbbQKK.",
    "KbddnnnbbbbddbK",
    "KbddbbbbbddddbK",
    "KbbbbbbbddddbbK",
    "KbbbbbddddbbbbK",
    ".KKKbddddbbbbK.",
    ".KbdnnnbbbbQKK.",
    "KbddnnnbbbbddbK",
    "KbddbbbbbddddbK",
    "KbbbbbbbddddbbK",
    "KbbbbbddddbbbbK",
    ".KKKbddddbbbbK.",
    ".KbdnnnbbbbQK..",
    "KbddnnnbbbQQK..",
    "KbddbbbbKKKK...",
    "KbbbbbbK.......",
    "KbbbbKK........",
    ".KKKK.........."
  ] };

  const heel = { x: -1, y: 40, rows: [
    "...KKKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBBK..",
    ".KBWWWWWWWCCCCCCCCBK.",
    "KDAAAAAAAAAAAAAAAABDK",
    "KDBAAAAAAAAAAAAAABBDK",
    ".KDBKKKKKKBBBBBBBBDK.",
    "..KDKKKKKKDDDDDDDDK..",
    "...KKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 54;
    const compress = pulse(t, 4, 10, 11, 17);
    const jump = pulse(t, 12, 23, 26, 42);
    const letGo = pulse(t, 12, 17, 23, 34);
    const y = Math.round(-10 * Math.sin(jump * Math.PI / 2));
    const sy = 1 - .42 * compress + .32 * letGo;
    const h = Math.round((sy - 1) * 18);
    paint(boot, 0, y);
    stretch(spring, 7, 23, 1, sy, 0, y);
    paint(heel, 0, y + h);
    return canvas;
  };
})();
return moonboots_16bit;
},
function(){
const baklava_16bit = (() => {
  // ピスタチオのバクラヴァ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const bottom = { x: -1, y: 11, rows: [
    ".........................KK.........................",
    ".......................KKHHKK.......................",
    "....................KKKHHOOOHKK.....................",
    "..................KKHHHOOGGOOOHKK...................",
    "...............KKKHHOOGGGGYYGOOOHKK.................",
    ".............KKHHOOOGGGYYYYYYGGOOOHKK...............",
    "..........KKKHHOOGGGYYYYYYYYYYYGGOOOHKK.............",
    "........KKHHOOGGGGYYYYYYYYYYYYYYGGGOOOHKK...........",
    ".....KKKHOOGGGGYYYYYYYYYYYYYYYYYYGGGGOOOHKK.........",
    "...KKHHOOGGGYYYYYYYYYYYYYYYYYYYGGGGGGGGTTOHKK.......",
    ".KKHOOGGGYYYYYYYYYYYYYYYYYYGGGGGGGGGGTTGGOOOHKK.....",
    "KHOOGGGYYYYYYYYYYYYYYYYGGGGGGGGGGGTTTGGGGGGOOOHKK...",
    "KHHOOGGGGYYYYYYYYYYGGGGGGGGGGGGGTTGGGGGGGGGGGOOOHKK.",
    "KHJJHOOGGGGYYYYGGGGGGGGGGGGGGGTTGGGGGGGGGGGGGGGOOOHK",
    "KHJTTJHOOGGGGGGGGGGGGGGGGGGTTTGGGGGGGGGGGGGGGOOOJJHK",
    "KHJTTTTJHOOGGGGGGGGGGGGGGTTGGGGGGGGGGGGGGGGOOOJJJJHK",
    "KHVVTTTTTTJOOGGGGGGGGGTTTGGGGGGGGGGGGGGGGOOOJJJJJJHK",
    "KHVNNVTTTTTTJOOGGGGGTTGGGGGGGGGGGGGGGGGOOJJJJJJJJVVK",
    "KHVNNLLLTTTTTTJOOGTTGGGGGGGGGGGGGGGGGOOJJJJJJJJVNNVK",
    ".KVNNLLLLLVTTTTTTOOGGGGGGGGGGGGGGGOOOJJJJJJJVVNLNNVK",
    ".KVNNNNLLLLLVTTTTTTOOGGGGGGGGGGGOOOJJJJJJVVNNLLNNNVK",
    ".KVVVNNNNLLLLLVVTTTTTOOGGGGGGGOOJJJJJJJVVNNLLNNNNNVK",
    ".KHTVVVNNNNLLLNNVVTTTTTOOGGGOOJJJJJJVVNNNLLNNNNNVVVK",
    ".KHTIIVVVNNNNNNNNLLLTTTTTOOOJJJJJVVNNNNNNNNNNNVVVJHK",
    ".KHTTTIIVVVVNNNNNLLLLLVTTTJJJJJVVNNUUUNNNNNVVVVTTJHK",
    ".KHTTTTTIITVVVNNNNNLLLLLVTJJVVNNNUUUUUNNNVVVJTTJJJHK",
    ".KHHHTTTTTIIIVVVNNNNNLLLNVVVNNNUUUUUNNVVVJTTTJJJHHHK",
    "..KKHHHTTTTTTIITVVNNNNNNNNNNNUUUUUNVVVVJTTJJJJHHHKK.",
    "....KKHHHJTTTTTIITVVVNNNNNNNNUUUNVVVJJTTJJJJHHHKK...",
    "......KKHHHHTTTTTIIIVVVNNNNNNNVVVJJTTTJJJHHHHKK.....",
    "........KKKHHHTTTTTTIITVVNNNVVVJJTTJJJJHHHKKK.......",
    "...........KKHHHJTTTTTIITVVVJJTTTJJJJHHHKK..........",
    ".............KKKHHJTTTTTIIJJTTJJJJJHHKKK............",
    "................KKHHHJTTTTTTJJJJHHHKK...............",
    "..................KKHHHJTTJJJJHHHKK.................",
    "....................KKKHHJJJHHKKK...................",
    ".......................KKHHHKK......................",
    ".........................KKK........................"
  ] };

  const top = { x: 2, y: 0, rows: [
    "......................KK.......................",
    "....................KKOOKK.....................",
    "..................KKOOGGOOKK...................",
    "................KKOOGGGGGGOOKKK................",
    "..............KKOOYYYGGGGGGGOOOKK..............",
    "............KKOOYYYYYGGGGGGGGGOOOKK............",
    "..........KKOOYYYYYGGGGGGGGGGGGGOOOKK..........",
    "........KKOOYYYIIITTTGGGNNNNNGGGGGGOOKKK.......",
    "......KKOOYYYIIIIUUUUUTLLLLLUUGGGTTTGOOOKK.....",
    "....KKOOGGYIIIIIULLLUUVUUUUUUUVTTTTTGGGOOOKK...",
    "..KKOOGGGTTIIITVLLLLLUUUUUUUUUTTTTGGGGGGGOOOKK.",
    ".KOOGGGTTTTTTTTVULLLUUUVGVVVTTTTGGGGGYYGGGGOOOK",
    "KOOGGTTTTTTTTTTVVUUUUUNNNTTTTTGGGGGYYGGGGGOOOHK",
    "KHTOOGGTTTTTTTGGVVVVVLLLUUTTGGGGGYYGGGGGOOOJJHK",
    "KHTTTOOGGGTTGGGGGGVVVUUUUUVGGGGYYGGGGGOOOJJOJHK",
    "KHYYTTTOOGGGGGGGGGTTTUUUUUGGGYYGGGGGOOOJJOOJJHK",
    "KHTTYYTTTOOOGGGGTTTTTGVVVGGYYGGGGGOOOOJOOJJJVVK",
    "KHTTTTYYTTTOOOGGTTTGGGGGGYYGGGGGGOOOJOOJJJVVUVK",
    "KVVTTTTTYYYTTOOOGGGGGGGYYGGGGGGOOOJOOJJJVVUUUVK",
    "KVUUVVTTTTTYYTTOOOOGGGGGGGGGGOOOJJOJJJVVLLUUUVK",
    "KVUULLLVVTTTTYYTTOOOOGGGGGGOOOOJOOJJVVLLLLUUUVK",
    "KHVULLLLLVVVTTTYYYTOOOOGGOOOOJOOJJVVLLLLLUUVVVK",
    "KHVUUULLLLLUVVTTTTYYTOOOOOOJOOJJVVLLLLLUUVVVJHK",
    "KHVVVUUULLLUUUUVVTTTYYTOOJOOJJVVULLLLUUVVVJJHHK",
    "KHTTVVVVUUUUUUULLLVVTTYYJOJJVVUUULLUUVVVJJHHHK.",
    "KHHHTTTVVVVUUUULLLLLLVVTJJVVUUUUUUUVVJJJHHHKK..",
    ".KKHHHTTTTVVVVUUULLLLUUVVVUUUUUUVVVJJJHHHKK....",
    "...KKHHHHTTTTVVVVUUUUUUUUUUUUUVVVJJJHHHKK......",
    ".....KKKHHHTTTTTTVVVUUUUUUUUVVJJJJJHHKK........",
    "........KKHHHTTTTTTTVVVUUUVVJJJJJHHKK..........",
    "..........KKKHHHTTTTTTTVVVJJJJJHHKK............",
    ".............KKKHHTTTTTTJJJJJHHKK..............",
    "................KKHHHTTTJJJHHKK................",
    "..................KKKHHTJHHKK..................",
    ".....................KKHHKK....................",
    ".......................KK......................"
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
    const t = frame % 54;
    const shift = pulse(t, 7, 23, 34, 48);
    paint(bottom);
    paint(top, Math.round(8 * shift) - 2, -Math.round(3 * shift));
    for (const [start, u, v] of [[18, 44, 16],[22, 40, 20],[28, 49, 15]]) {
      const age = t - start;
      if (age < 0 || age > 13) continue;
      const x = u + Math.round(6 * Math.sin(age * .2)), y = v + Math.round(.16 * age * age);
      disk(x, y, 2, "V");
      disk(x, y - 1, 1, "L");
    }
    return canvas;
  };
})();
return baklava_16bit;
},
function(){
const barn_16bit = (() => {
  // 牧場の赤い納屋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", a: "#202e63"
  };

  const building = { x: -2, y: -3, rows: [
    ".........................KKKKK...........................",
    ".......................KKKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKK......................",
    "..................KKKKKKKKaaaKKKKKKKKK...................",
    "...............KKKKKKKKKaaaaaaaKKKKKKKKKK................",
    "............KKKKKKKKKaaaaBBBaaaaaaKKKKKKKKK..............",
    "..........KKKKKKKKKaaaaBBBBBaaaaaaaaKKKKKKKKKK...........",
    "........KKKKKKKKKaaaBSSBBBaaaaaaaaaaaaaKKKKKKKKK.........",
    ".......KKKKKKKaaaaBSSBBBaaKKKaaaaaaaaaaaaaKKKKKKK........",
    ".......KKKKKaaaBBSSBBaaKKKEEEKKKaaaaaaaaaaaaKKKKKK.......",
    "......KKKKaaaBBSSBBaaKKKEEEEEEEEKKKaaaaaaaaaaaKKKK.......",
    "......KKKKaBBSSBaaKKKEEEEEEEEEEEEEKKKKaaaaaaaaaKKKK......",
    ".....KKKKaaBBBaKKKEEEEEEEEEEEEEEEEEEEKKKKaaaaaaKKKK......",
    ".....KKKKaBBBKKKEEEEEESCCCCCCCCCCSEEEEEEKKKaaaaaKKKK.....",
    "....KKKKaaBBaKEEEEEEESCWWWWWWWWWCCSEEEEEEEKaaaaaKKKK.....",
    "....KKKKaBBBKKEEEEEEESWDDDDCCDDDDCSEEEEEEEKKaaaaaKKKK....",
    "....KKKaaBBaKEEEEEEEESWDDDDCCDDDDCSEEEEEEEEKaaaaaKKKK....",
    "...KKKKaBBBKKEEEEEEEESWDDDDCCDDDDCSEEEEEEEEKKaaaaaKKKK...",
    "...KKKaaBBaKEEEEEEEEESWCCCCCCCCCCCSEEEEEEEEEKKaaaaaKKK...",
    "..KKKKaBBBKKEEEEEEEEESWDDDDCCDDDDCSEEEEEEEEEEKaaaaaKKKK..",
    "..KKKaaBBaKEEEEEEEEEESWDDDDCCDDDDCSEEEEEEEEEEKKaaaaaKKK..",
    ".KKKKaBBBKKEEEEEEEEEESCDDDDCCDDDDCSEEEEEEEEEEEKKaaaaKKKK.",
    ".KKKaaBBaKRRRRRRRRRRRSSCCCCCCCCCCSSRRRRRRRRRRREKaaaaaKKK.",
    "KKKKaBBBKKRREERRREERRRSSSSSSSSSSSSRRREERRREERREKKaaaaKKKK",
    "KKKaaBBaKCRREERRREERRRRRRRRRRRRRRRRRREERRREERRECKaaaaaKKK",
    "KKKKKaaKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKaaKKKKK",
    "KKKKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKKKKKK",
    ".KKKKKMWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCMKKKKK.",
    "....KKMCCCRREERRKKKKKKKKKKKKKKKKKKKKKKKKKREERRECCCMKK....",
    "....KKMCCCRREERRKKKKKKKKKKKKKKKKKKKKKKKKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHHHHHHHHHHHHHHHHHHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCCCRREERRKKHHjjjjjjjjjjjjjjjjHHHKKREERRECCCMKK....",
    "....KKMCWWWWWWWWKKHHjjjjjjjjjjjjjjjjHHHKKWWWWWWWCCMKK....",
    "....KKMCWWWWWWWWKKHHjjjjjjjjjjjjjjjjHHHKKWWWWWWWCCMKK....",
    "....KKMCWWWWWWWWKKHHHHHHHHHHHHHHHHHHHHHKKWWWWWWWCCMKK....",
    "....KKMMMMMMMMMMKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const left = { x: 13, y: 24, rows: [
    "..KKKKKKKKKKK..",
    ".KSAAAAAAAAASK.",
    "KSWWWWWWWWWWWSK",
    "KSCEEEEEEEEEASK",
    "KSCWWEEEEEWWASK",
    "KSCWWEEEEEWWASK",
    "KSCWWWEEEWWWASK",
    "KSCEWWEEEWWEASK",
    "KSCEWWWEWWWEASK",
    "KSCEEWWEWWEEASK",
    "KSCEEWWWWWEEASK",
    "KSCEEEWWWEHHHSK",
    "KSCEEEWWWEHHHSK",
    "KSCEEEWWWEHHHSK",
    "KSCEEWWWWWEEASK",
    "KSCEEWWEWWEEASK",
    "KSCEWWWEWWWEASK",
    "KSCEWWEEEWWEASK",
    "KSCWWWEEEWWWASK",
    "KSCWWEEEEEWWASK",
    "KSCWWEEEEEWWASK",
    "KSAEEEEEEEEEASK",
    "KSSAAAAAAAAASSK",
    ".KSSSSSSSSSSSK.",
    "..KKKKKKKKKKK.."
  ] };

  const right = { x: 25, y: 24, rows: [
    "..KKKKKKKKKKK..",
    ".KSAAAAAAAAASK.",
    "KSWWWWWWWWWWWSK",
    "KSCEEEEEEEEEASK",
    "KSCWWEEEEEWWASK",
    "KSCWWEEEEEWWASK",
    "KSCWWWEEEWWWASK",
    "KSCEWWEEEWWEASK",
    "KSCEWWWEWWWEASK",
    "KSCEEWWEWWEEASK",
    "KSCEEWWWWWEEASK",
    "KSHHHEWWWEEEASK",
    "KSHHHEWWWEEEASK",
    "KSHHHEWWWEEEASK",
    "KSCEEWWWWWEEASK",
    "KSCEEWWEWWEEASK",
    "KSCEWWWEWWWEASK",
    "KSCEWWEEEWWEASK",
    "KSCWWWEEEWWWASK",
    "KSCWWEEEEEWWASK",
    "KSCWWEEEEEWWASK",
    "KSAEEEEEEEEEASK",
    "KSSAAAAAAAAASSK",
    ".KSSSSSSSSSSSK.",
    "..KKKKKKKKKKK.."
  ] };

  const hay = { x: 15, y: 30, rows: [
    "........KKKKKK.........",
    "......KKGGGGGOKKK......",
    "....KKGGGGGGGGGOOK.....",
    "...KGGYYYYYGGGGGGOK....",
    "..KIHYYYYTTYYYGGGGOK...",
    "..KIHYYTYYYYYYTTGGOOK..",
    ".KGHIHTTYYYYYTTTTGGOOK.",
    ".KGGIHTTYYJJJGGTTTGOOK.",
    ".KGGHIHYJJYYYJJGTTGOOK.",
    "KHGGTIHJJYYGYGJJGTTOOHK",
    "KHGGTHIHGGGYGGGJGTTOOHK",
    "KHOGTTIHJGGGGGJJGTTOOHK",
    ".KOGGTIHJJGGGJJGTTOOOK.",
    ".KHOGTHIHGJJJGGTTTOOHK.",
    ".KHHOOTIHTGGGTTTTOOHHK.",
    "..KHHOOHIHTTTTTTOOHHK..",
    "...KHHOOIHTTTTOOOHHK...",
    "....KHHHHIHOOOHHHHK....",
    ".....KHHHIHHHHHHHK.....",
    "......KKKHHHHHKKK......",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 64;
    const doors = pulse(t, 5, 17, 46, 59);
    const roll = pulse(t, 16, 34, 40, 51);
    const x = Math.round(12 * doors);
    paint(building);
    paint(left, -x);
    paint(right, x);
    if (roll > 0) tilt(hay, 26, 40, 4.5 * roll, Math.round(5 * roll), Math.round(5 * roll - 3 * Math.sin(Math.PI * roll)));
    return canvas;
  };
})();
return barn_16bit;
},
function(){
const geyser_16bit = (() => {
  // 温泉の間欠泉　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", Q: "#0b5263", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const spring = { x: -1, y: 30, rows: [
    "..............................KKKKKKKKK................",
    ".............KKKKKKK..KKKKKKKKAAAAAAAAAKKK.............",
    "..........KKKAAAAAAAKKWWWWWWWWWWWWWCCCCCAAKK...........",
    ".........KCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCAAK..........",
    "........KCWWWWWWWWWWWWQQQQQQQQQWWWWWWWWWWCCAAK.........",
    ".......KCCWWWWWQQQQQQdddddddddddQQQQQQWWWWWCAAK........",
    "......KSWWWWQQQdddddddddddddddddddddddQQQWWWWASK.......",
    "....KKSWWWWQcdddddddddddddddddddddddddddcQWWWWSSKKK....",
    "..KKAAWWWWQcdddddddddddddddddddddddddddddcQWWWWAASSK...",
    ".KAACWWWWQcccdddddddddddddddddddddddddddcccQWWWSAASSK..",
    ".KACCWWWWWQccccdddddddddddddddddddddddccccQWWWWSBAASSK.",
    "KAAACCBWWWWQcccccccccdddddddddddcccccccccQWWWWSSBAASSBK",
    "KBAAAABCCCCCAQQccccccccccccccccccccccCCCCCCCASSBBAASSBK",
    "KBAAACCCWWWCCCAQQQQQQcccccccccccQQQQCWWWWWCCCAABAASSBBK",
    ".KBBACCWWWWWCCAWWWWWWCCCCCCCAQQWWWWCWWWWWWWCCCAAASSBBK.",
    "KBABBCCCWWWCCCASWWCCWWWWWWWCCCCAWWWSCWWWWWCCCAASBBBBSBK",
    "KBSABBSCCCCCASSSSCCWWWWWWWWWCCCCAASSSCCCCCCCASSBBBSSSBK",
    "KBBSSASSSSSSSSSBBCCCWWWWWWWCCCCCAABBBSSSSSSSSSBSSSSSBBK",
    ".KBBSSSAASSSAAAASCCCCCCCCCCCCCCCAASBBBBSSSSSSSSSSSSBBK.",
    "..KBBBSSSSAAAAAAASCCCCCCCCCCCCCASSAAAAASSSSSSSSSSBBBK..",
    "...KKBBBBSSSSSSSASSSSCCCCCCCASSSSSSSSSSSSSSSSSBBBBKK...",
    ".....KKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBKK.....",
    ".......KKKBBBBBBBBBSSSSSSSSSSSSSSSSSBBBBBBBBBKKK.......",
    "..........KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..........",
    "..............KKKKKKKBBBBBBBBBBBBBKKKKKKK..............",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const column = { x: 10, y: -3, rows: [
    "............QQQQQQ..............",
    "..........QQnnnnndQQ............",
    ".........QnnWWWnnnndQ...........",
    "........QnWWWWWWWnnndQ..........",
    ".......QnnWWWWWWWnnnndQ.........",
    ".......QnWWWWWWWWWnnnddQ........",
    ".......QnnWWWWWWWnnnnddQ........",
    "......QnnnWWWWWWWnnnnndQ........",
    "......QcnnnnWWWnnnnnnddcQQ......",
    "....QQdcnnnnnnnnnnnnnddcddQQ....",
    "...QWWWcnnnnWWWWWnnnnddcnnddQ...",
    "..QWWWWWdWWWWWWWWWWWdddWWnnddQ..",
    ".QnWWWWWWWWWWWWWWWWWWdcWWnnnddQ.",
    "QnnWWWWWWWWWWWWWWWWWWWcWWnnnndQ.",
    "QnnnWWWWWWWWWWWWWWWWWWWWnnnnndQQ",
    "QnnnnnnWWWWWWWWWWWWWWWnnnnnnndQQ",
    "QQnnnnnnWWWWWWWWWWWWWnnnnnnnddQQ",
    ".QQnnnnnnWWWWWWWWWWWnnnnnnnddQQ.",
    ".QQQnnnnnnndWWWWWQQnnnnnnnddQQQ.",
    "..QQQQdddddQQQdWWnQQQdddddQQQQ..",
    "...QQQQQQQQQQddWWnnQQQQQQQQQQ...",
    "....QQQQQQQccddWWnndcQQQQQQQ....",
    ".......QQQQcccdWWnndcQQQQ.......",
    ".........QQcccdWWnndQQ..........",
    "..........QQccdWWWncQQ..........",
    "..........QQccdnWWncQQ..........",
    "..........QQccdnWWnccQQ.........",
    ".........QQccddnWWnccQQ.........",
    ".........QQccddnWWddcQQ.........",
    ".........QQccddnWWddcQQQ........",
    ".........QQccddnWWddccQQ........",
    "........QQcccddnWWddccQQ........",
    "........QQcccdnnWWddccQQ........",
    "........QQccddnnWWndccQQQ.......",
    ".......QQQccdnnWWWnddccQQ.......",
    ".......QQcccdnnWWnnndccQQQ......",
    "......QQQccddnWWWnnndcccQQQ.....",
    ".....QQQcccdnnWWnnnnncccQQQ.....",
    "....QQQcccddnWWWnnnnndcccQQQ....",
    "...QQnnncddnnWWnnnnnnndcccQQQ...",
    "..QnnnnnnndnWWWnnnnnnnddcccQQQ..",
    ".QnnnnnnnnnnWWnnnnnnnWWWWWcQQQ..",
    ".QQnnnnnnnnnnnnnnnnWWWWWWWWWQQQ.",
    "..QQQnnnQQQQQQQQQQQQQWWWWWQQQQ..",
    ".....QQQ.............QQQQQ......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const up = pulse(k, 10, 24, 33, 51);
    paint(spring);
    if (up > 0) {
      stretch(column, 25, 39, .75 + .25 * up, up, Math.round(Math.sin(k * 1.3)));
    }
    for (const [origin, side] of [[19,-1],[22,1],[26,-1],[29,1]]) {
      const age = k - origin;
      if (age >= 0 && age < 22) {
        const x = 25 + side * Math.round(10 + age * .52);
        const y = 14 - Math.round(.18 * age * (15 - age));
        disk(x, y, 3, "Q");
        disk(x, y, 2, "d");
        disk(x, y - 1, 1, "W");
      }
    }
    return canvas;
  };
})();
return geyser_16bit;
},
function(){
const photolab_16bit = (() => {
  // 写真の現像　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    Y: "#fff28a", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tray = { x: -1, y: 30, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK......",
    ".....KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMK.....",
    "....KMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK.....",
    "....KMERRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMREMMK....",
    "...KMMERRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMRREMK....",
    "...KMERRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQMREMMK...",
    "..KMMERRQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQMRREMK...",
    "..KMERRQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQMRREMK..",
    ".KMMERRQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQMRREMK..",
    ".KMERRQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQMRREMK.",
    "KMMERRQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQMRREMK.",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK",
    ".KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK.",
    "..KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const print = { x: 7, y: 0, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "KBWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const boat = { x: 12, y: 5, rows: [
    "dddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddddddd",
    "dddddYYYdddddddddEEddddddddddd",
    "ddddYYYYYddddddddEEEEEEddddddd",
    "dddYYYYYYYddddddKEEEEEEEEddddd",
    "ddYYYYYYYYYddddWKEEEEEEddddddd",
    "ddYYYYYYYYYdddWWKEEddddddddddd",
    "ddYYYYYYYYYddWWWKKdddddddddddd",
    "dddYYYYYYYdddWWWKKFddddddddddd",
    "AAAAYYYYYAAAWWWWKKFFAAAAAAAAAA",
    "AAAAAYYYAAAWWWWWKKFFFAAAAAAAAA",
    "AAAAAAAAAAWWWWWWKKFFFFAAAAAAAA",
    "AAAAAAAAAWWWWWWWKKFFFFFAAAAAAA",
    "AAAAAAAAWWWWWWWWKKFFFFFAAAAAAA",
    "AAAAAAAAWWWWWWWWKKFFFFFFAAAAAA",
    "cccccccWWWWWWWWWKKFFFFFFFccccc",
    "cnnnnnWWWWWWWWWWKKFFFFFFFFcccc",
    "ccccccccccccccccKKcccccccccccc",
    "cccccHHHHHHHHHHHKKHHHHHHHHcccc",
    "ccccccOOOOOOOOOOOOOOOOOOHnnnnn",
    "cccccccOOOOOOOOOOOOOOOOHcccccc",
    "cccdddddHOOOOOOOOOOOOHcccccccc",
    "cccccccccHHHHHHHHHHHHccccccccc",
    "cccccccccWWWWWWWWWWWWWcccccccc",
    "ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ",
    "ZZZZZZZZZZZZZCCCCCZZZZZZZZZZZZ",
    "ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ",
    "ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ"
  ] };

  const rim = { x: -1, y: 41, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK...",
    "..KEPPPWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEK..",
    ".KERPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRREEK.",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK.",
    "..KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const t = frame % 72;
    const k = (t + 44) % 72;
    const rise = pulse(k, 6, 25, 56, 68);
    const y = Math.round((1 - rise) * 28);
    paint(tray);
    for (const layer of [print, boat]) {
      layer.rows.forEach((row, j) => {
        const v = layer.y + j + y;
        if (v > 41) return;
        for (let i = 0; i < row.length; i++) {
          if (layer === boat && (j > (k - 20) * 1.4 || k > 59)) continue;
          dot(layer.x + i, v, row[i]);
        }
      });
    }
    paint(rim);
    if (k > 25 && k < 46) {
      disk(19, 39 + Math.round((k - 25) / 3), 2, "Z");
      dot(18, 39 + Math.round((k - 25) / 3), "W");
    }
    return canvas;
  };
})();
return photolab_16bit;
},
function(){
const wavecount_16bit = (() => {
  // 次の群れが来る　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", R: "#f43c49", H: "#733828", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const cliff = { x: 0, y: 27, rows: [
    "...........KKKKKKKKKKKKK..............................",
    "..........KDDDDDDDDDDDDDKKKKKKKKKKKKKK................",
    ".........KDDBBSSSSBBBBBBBDDDDDDDDDDDDDKK..............",
    "........KDDBSSSSSSSSSSSSSBBBBBBBBBBBBBDDKK............",
    ".......KDDBSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDDKK..........",
    ".....KKDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDK.........",
    "....KDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK.......",
    "...KDDSSSSSSSAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK.....",
    "..KDDSSSSSSAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK...",
    ".KDSSSSSSAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "KDSSSSSAAAAASSSSSSSDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK.",
    "KDBSSSSAAASSSSSSSSDDSSSSSSSSSSSAASSSDSSSSSSSSSSSSBBDK.",
    "KDBBBSSSSSSSSSSSSSDDSSSSSSSSSAAAASSSDDSSSSSSSBBBBBBDK.",
    "KDDBBBBSSSSSSSSSSDDDSSSSSSSAAAAABBBBDDDSSBBBBBBBBBBDK.",
    "KDDBBBBBBSSSSSSSDDDDDSSSSAAAAABBBBBDDDDDBBBBBBBBBBBBDK",
    ".KDBBBBBBBBSSSSDDDDDDSBBBAAABBBBBBBDDDDDBBBBBBBBBBBBDK",
    ".KDBBBBBBBBBBSSDDDDDDBBBBBBBBBBBBBBDDDDDBBBBBBBBBBBBDK",
    ".KDDBBBBBBBBBBDDDDDDDBBBBBBBBBDDDBBBDDDDBBBBBBBBBBBBDK",
    ".KDDBBBBBBBBBBBDDDDDDBBBBBBBDDDDDDDDDDDDBBBBBBDDDDDDDK",
    ".KDDDDBBBBBBBBBBDDDDBBBBBBDDDDKKKDDDDDDDDDDDDDDDDDKKK.",
    ".KDDDDDDDBBBBBBBDDDDBBBDDDDDKK...KKKKKDDDDDDKKKKKK....",
    "..KKDDDDDDDDDBBBBDDBBDDDDDKK..........KKKKKK..........",
    "....KKKKDDDDDDDDBBDDDDDDKK............................",
    "........KKKKDDDDDDDDDDKK..............................",
    "............KKKKDDDDKK................................",
    "................KKKK.................................."
  ] };

  const rearLeft = { x: 0, y: 10, rows: [
    "......................K..",
    ".K...................KKK.",
    "KKKK................KKKK.",
    "KKKKKK.............KKKKK.",
    "KKKKKKKK..........KKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKDDDDDKKKKKKKKKK.",
    ".KKKKKDDDDDDDDDDDKKKKKKK.",
    ".KKKKDDDDDDDDDDDDDKKKKKK.",
    ".KKKDDDDDDDKKKKKDDDKKKK..",
    ".KKDDDDBBKKKKKKKKKKDKKK..",
    ".KKDDDBBBKKKKKKKKKKKKKKK.",
    ".KDDDBBBKKKKKKKKKKKKKKKK.",
    "KKDDBBBKKKKKKKKKKKKKKKKKK",
    "KKDDBBKKKKKKKKKKKKKKKKKKK",
    "KKKDKKKKKKKKKKKKKKKKKKKKK",
    "KKKDKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKK......",
    ".......KKKKKKKKKKK.......",
    "..........KKKKK.........."
  ] };

  const rearRight = { x: 29, y: 9, rows: [
    ".......................K.",
    ".K....................KKK",
    "KKKK.................KKKK",
    "KKKKK..............KKKKKK",
    "KKKKKKK...........KKKKKKK",
    "KKKKKKKKK.KKKKK..KKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKDDDDDKKKKKKKKKK.",
    ".KKKKKDDDDDDDDDDDKKKKKKK.",
    ".KKKKDDDDDDDDDDDDDKKKKKK.",
    ".KKKDDDDBBDDDDDDDDDKKKKK.",
    ".KKDDDDBBBDKKKKKDDDDKKKK.",
    ".KKDDDBBBKKKKKKKKKKDKKKK.",
    ".KDDDBBBKKKKKKKKKKKKDKKK.",
    "KKDDDBBKKKKKKKKKKKKKKKKKK",
    "KKDDDKKKKKKKKKKKKKKKKKKKK",
    "KKKDDKKKKKKKKKKKKKKKKKKKK",
    "KKKDKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKK......",
    ".......KKKKKKKKKKK.......",
    "..........KKKKK.........."
  ] };

  const front = { x: 10, y: 14, rows: [
    "..............................K.",
    ".K..........................KKDK",
    "KDKK.......................KDDDK",
    "KDDDK.....................KDDDDK",
    "KDDDDK..................KKDDDDDK",
    "KDDDDDKK...............KDDDDDDDK",
    "KDDDDDDDK....KKKKKK..KKDDDDDDDK.",
    ".KDDDDDDDKKKKDDDDDKKKDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDKDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDKDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDBBDDDDDDDDDDDDDDDKDDK.",
    ".KDDDDDDDBBBDDKKKKKDDDDDDDDKKDK.",
    ".KDDDDDDBBBKKKKKKKKKKKKDDDDDKDK.",
    ".KDDDDDBBBKKKKKKKKKKKKKKKDDDKKK.",
    ".KDDDDBBBKKKKKKKKKKKKKKKKKDDDKK.",
    ".KDDDDBBKKKKKKKKKKKKKKKKKKKDDKKK",
    ".KDDDKKKKKKKKKKKKKKKKKKKKKKKDKKK",
    ".KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKDKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKK.........",
    "..............KKKKK............."
  ] };

  const eyes = { x: -8, y: -2, rows: [
    "RR.............RR",
    "RRRRR.......RRRRR",
    ".RRYYRR...RRYYRR.",
    ".RRYYRR...RRYYRR.",
    "..RRRRR...RRRRR..",
    "..RRRRR...RRRRR.."
  ] };

  const warning = { x: 23, y: -3, rows: [
    "...K...",
    "..KJK..",
    ".KJGJK.",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHYYJHK",
    "KHooJHK",
    "KHJJJHK",
    ".KHJHK.",
    "..KHK..",
    "...K..."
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
    const t = frame % 54;
    paint(cliff);
    paint(rearLeft);
    paint(rearRight);
    if (t > 12 && t < 47) paint(eyes, 12, 26);
    if (t > 20 && t < 49) paint(eyes, 41, 25);
    paint(front);
    if (t > 4 && t < 45) paint(eyes, 26, 33);
    const alert = pulse(t, 22, 28, 41, 49);
    if (alert > 0) {
      for (const sign of [-1,0,1]) tilt(warning, 26, 15, sign * .91 * alert, 0, 2 - Math.round(alert * 3));
    }
    return canvas;
  };
})();
return wavecount_16bit;
},
function(){
const quickreply_16bit = (() => {
  // 返信する　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const envelope = { x: 0, y: 4, rows: [
    ".....................KKKKKKK......................",
    "....................KBBBBBBBK.....................",
    "...................KBBAAAAABBKK...................",
    ".................KKBBAAAAAAABBBK..................",
    "................KBBAAAAAAAAAAABBK.................",
    "...............KBBAAAAAAAAAAAAABBK................",
    "..............KBBAAAAAASSSSAAAAABBKK..............",
    ".............KBBAAAAASSSSSSSSAAAABBBK.............",
    "............KBAAAAASSSSSSSSSSSSAAAABBK............",
    "..........KKBAAAASSSSSSSSSSSSSSSSAAABBK...........",
    ".........KBBAAAASSSSSSSSSSSSSSSSSSAAABBK..........",
    "........KBBAAASSSSSSSSSSSSSSSSSSSSSSAABBKK........",
    ".......KBAAASSSSSSSSSSSSSSSSSSSSSSSSSSABBBK.......",
    "......KBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABBK......",
    "....KKBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABBK.....",
    "...KBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK...",
    "..KBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK..",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK",
    "KBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAABK",
    "KBAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAABK",
    "KBAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAABK",
    "KBAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAABK",
    "KBAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAABK",
    "KBAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAABK",
    "KBAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAABK",
    "KBAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAABK",
    "KBAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAASSSSSSSSSSSSSAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAASSSSSSSSSSSAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const letter = { x: 6, y: 4, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KbbbbbbbbbbbbbbbbbQnnnnnnQQQQQQQQK",
    "..KbnnnnnnnnnnnnddddddQnnnnnnnnnnnnQK",
    ".KbcccdddddddddddddddddQnnnnnnnnnnnQK",
    "KacccdddddddddddddddddddQnnnnnnnnnnQK",
    "KaccdddddddddddddddddddddQnnnnnnnnnQK",
    "KaccddddddddddddddddddddddQnnnnnnnnQK",
    "KaccdddWWWWWWWWWWWWddddddddQnnnnnnnQK",
    "KaccdddWWWWWWWWWWWWdddddddddQQnnnnnQK",
    "KaccdddWWWWWWWWWWWWdddddddddddQnnnnQK",
    "KaccdddddddddddddddddddddddddddQnnnQK",
    "KaccddddddddddddddddddddddddddddQnnQK",
    "KaccdddddddddddddddddddddddddddddQnQK",
    "KaccdddCCCCCCCCCCCCCCCCCCddddddddcQQK",
    "KaccdddCCCCCCCCCCCCCCCCCCddddddddcbQK",
    "KaccdddCCCCCCCCCCCCCCCCCCddddddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KaccdddCCCCCCCCCCCCCCCCCCCCCCddddcbaK",
    "KaccdddCCCCCCCCCCCCCCCCCCCCCCddddcbaK",
    "KaccdddCCCCCCCCCCCCCCCCCCCCCCddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KaccdddddddddddddddddddddddddddddcbaK",
    "KacccdddddddddddddddddddddddddddccbaK",
    "KaccccdddddddddddddddddddddddddcccbaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KabccccccccccccccccccccccccccccccbbaK",
    ".KabccccccccccccccccccccccccccccbbaK.",
    "..KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK..",
    "...KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const flap = { x: -1, y: 20, rows: [
    ".K...............................................K.",
    "KBKK...........................................KKBK",
    "KBBBKK.......................................KKBBBK",
    "KBWBBBK.....................................KBBBWBK",
    "KBWWWBBKK.................................KKBBWWWBK",
    "KBWWWWBBBKK.............................KKBBWWWWWBK",
    "KBWWWWWWBBBKK.........................KKBBBWWWWWWBK",
    "KBWWWWWWWWBBBK.......................KBBBWWWWWWWWBK",
    "KBWWWWWWWWWBBBKK...................KKBBWWWWWWWWWWBK",
    "KBWWWWWWWWWWWBBBKK...............KKBBWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWBBBBK.KKKKKKKKKKK.KBBBWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWWBBBKSSSSSSSSSSSKBBWWWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWWWBBSSSSSSSSSSSSSWWWWWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWWWSSSFFFFFFFFFFFSSSWWWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWWSSSFFFFFFFFFFFFFSSSWWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWWWSSFFFFFFFFFFFFFFFFFSSWWWWWWWWWWWWWBK",
    "KBWWWWWWWWWWWSSSFFFFFFFFFFFFFFFFFFFSSSWWWWWWWWWWWBK",
    "KBWWWWWWWWWWSSSFFFFFFFFFFFFFFFFFFFFFSSSWWWWWWWWWWBK",
    "KBWWWWWWWWWSSFFFFFFFFFFFFFFFFFFFFFFFFFSSWWWWWWWWWBK",
    "KBWWWWWWWWSSFFFFFFFFFFFFFFFFFFFFFFFFFFFSSWWWWWWWWBK",
    "KBWWWWWWSSSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFSSSWWWWWWBK",
    "KBWWWWWSSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFSSWWWWWBK",
    "KBWWWWSSFFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCFFFFSSWWWWBK",
    "KBWWSSSFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCFFFSSSWWBK",
    "KBWSSFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCFFFSSWBK",
    "KBSSFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCFFSSBK",
    "KBBFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCFBBK",
    ".KBBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBK",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const arrow = { x: 13, y: 5, rows: [
    ".........................K.................",
    "........................KVK................",
    "........................KVVK...............",
    "........................KVNVK..............",
    "........................KVNNVKK............",
    "........................KVNUNVVK...........",
    "........................KVNUUNNVK..........",
    "........................KVNUUUNNVK.........",
    "........................KVNUUUUNNVK........",
    ".......................KKVNUUUUUNNVK.......",
    ".................KKKKKKVVVNUUUUUUUNVK......",
    "..............KKKVVVVVVVNNNUUUUUUUUNVKK....",
    "............KKVVVVVVNNNNNUUUUUUUUUUUNNVK...",
    "...........KVVVVVNNNNUUUULLLLUUUUUUUUNNVK..",
    "..........KVVVVNNUULLWWWLLLLLUUUUUUUUUNNVK.",
    "........KKVVVNUULLWWWLLLLLUUUUUUUUUUUUUNNVK",
    ".......KVVVNUULLLLLLUUUUUUUUUUUUUUUUUUNNVK.",
    "......KVVNNULLLLLUUUUUUUUUUUUUUUUUUUUNNVK..",
    ".....KVVNULLLLLUUUUUUUUUUUUUUUUUUUUUNNVK...",
    ".....KVVULLLLUUUUUUUUUUUUUUUUUUUUUUNNVK....",
    "....KVVNULLUUUNNNNNNNNNNNNNNUUUUUUNNVK.....",
    "....KVNUUUUUNNNNNNNNNNNNNNNNUUUUNNNVK......",
    "...KVNNUUUUNNNNVVVVVVVVVVVNNUUUNNNVK.......",
    "...KVNUUUNNNNVVVKKKKKKKKKVNNUUNNVVK........",
    "..KVNNUUNNNNVVKK........KVNNUNNVKK.........",
    "..KVNUUNNNVVKK..........KVNNNNVK...........",
    "..KVNUUNVVKK............KVNNNVK............",
    "..KVUUNVKK..............KVNNVK.............",
    ".KVVUNNVK...............KVNVK..............",
    ".KVNNNVK................KVVK...............",
    ".KVNNVK.................KVK................",
    ".KVNNVK..................K.................",
    ".KVNVK.....................................",
    ".KVVK......................................",
    "KVVK.......................................",
    "KVVK.......................................",
    "KVK........................................",
    ".K........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 58;
    const k = (t + 27) % 58;
    const move = pulse(k, 4, 18, 30, 45);
    const reply = pulse(k, 15, 28, 39, 53);
    paint(envelope);
    paint(letter, -Math.round(6 * move), 9 - Math.round(14 * move));
    paint(flap);
    if (reply > 0) stretch(arrow, 15, 40, reply, reply);
    return canvas;
  };
})();
return quickreply_16bit;
}
]);
