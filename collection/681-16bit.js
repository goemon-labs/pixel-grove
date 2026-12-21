window.pixelBatch("681-16bit",[
function(){
const snowshoer_16bit = (() => {
  // かんじきの雪旅人　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", m: "#981859", s: "#f39964",
    t: "#ffdab3", o: "#ff6b22"
  };

  const hiker = { x: 1, y: -6, rows: [
    "..................KKKKK.......................",
    "................KKAAAAAKK.....................",
    "...............KCCCCCCCAAK....................",
    "..............KCWWWWWCCCAAK...................",
    ".............KCWWWWWWWCCCAK...................",
    ".............KCCWWWWWCCCCASK..................",
    ".............KCCCCCCCCCCCASKK.................",
    "............KKSCCCCCCCCCAASggKK...............",
    "...........KffgSCCCCCCCAAShggffK..............",
    ".........KKffgiSSSAAAAASSShgghffKK............",
    "........KffghhiiSSSSSSSSShhgghggffK...........",
    ".......KffghhiiihhgSSShhhhhggghgggfK..........",
    ".......KfgghiiihhggghhhhhhhhgghggggfK.........",
    "......KffghhiihhhgghhhhhhhhhgghhgggfK.........",
    "......KfghhhhhhhggghhhhhhhhhgghhggggfK........",
    ".....KfggggggggggggggggggggggggggggggK........",
    ".....KgiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigK.......",
    "....KghiiihhhhiiihhhhiiihhhhiiihhhhiiigK......",
    "...KfghiAAAAAhiiihhhhiiihhhhiiihhhhiiigfK.....",
    "....KfACCCCCAAAiihhhhiiihhhhiiihhhhiiifK......",
    "....KCWWWWWCCCAAgggggggggggggggggggggfsK......",
    "...KCWWWWWWWCCCASffffffffffffffffffffKtK......",
    "...KCWWWWWWWCCCAAKKKKKtKKKKKKKKttKKKKKKsK.....",
    "..KCCWWWWWWWCCCCAKKKKKKKtKKKKKttttKKtKKsK.....",
    "..KCCCWWWWWCCCCCASKKKKWWKttKKttttKWWKtttK.....",
    "..KCCCCCCCCCCCCCASKtKKWWKttttttttKWWKtttK.....",
    "..KSCCCCCCCCCCCAASttKKKKKttttttttKKKKtttK.....",
    "...KCCCCCCCCCCCAStttKKKKKttttttttKBBKttK......",
    "...KSCCCCCCCCCAAStttKBBBKtttttttttKPPPtK......",
    "...KSSACCCCCAAASSPPPtKKKtttmmmttttPPPPPK......",
    "....KSSSAAAAASSSPPPPPPttttmmmmmttttPPPK.......",
    ".....KSSSSSSSSSstPPPtttttttmmmtttttttK........",
    "....KKJJJJJSDgggggggggggggggggggggttJJK.......",
    "...KTTTTTooJJhhhhhhhhhhhhhhhhhhhhhgooJJK......",
    "..KTTTTTTTooJJiiiiiiiiiiiiiiiiiiiggfoJJKK.....",
    ".KoTTTTTTToooJJgggggggggggggggggggfooogggKK...",
    "KooTTTTTTTooooJfffffffffffffffffffoiiiiiiigK..",
    "KoooTTTTToooooJHooooooooGGGooooooooihhhhhiggK.",
    "KoooooogggooooJHooooooooGGGHooooooiihhhhhiigK.",
    "KHooiiiiiiigoJJHooooooooGGGHooooooiihhhhhiigfK",
    ".KHoihhhhhiggJHoooooooooGGGHHoooooiiiiiiiiigfK",
    ".KHiihhhhhiigHHoooooooooGGGoHHoooofiiiiiiiggfK",
    "..KiihhhhhiigfooooooooooGGGooHHHJJJiiiiiiigfK.",
    "..KiiiiiiiiigfooooooooooGGGHHJHHHHHfffgggfffK.",
    "..KfiiiiiiiggfSSSSSSSSSSSSSSSSSSHHHHfffffffK..",
    "...KiiiiiiigfWWWWWWCCCCCCCCCCCCCCCCSHKfffKK...",
    "...KfffgggfffAAAAAAAAAAAAAAAAAAAAASSBHKKK.....",
    "....KfffffffSSSSSSSSSSSSSSSSSSSSSSSBHHK.......",
    ".....KKfffBBBBBBBBBBBBBBBBBBBBBBBBBKKK........",
    ".......KKKKKKKDBBBBBBBBBBBBBBDDKKKK...........",
    ".............KKDDDDDDDDDDDDDDDKK..............",
    "..............KKKKKKKKKKKKKKKKK...............",
    "...............KKKKKKKKKKKKKKK................"
  ] };

  const shoe = { x: -2, y: 40, rows: [
    "..........KKKKKKKKKK.........",
    ".........KHHHHHHHHHHK........",
    "........KHOOOOOOOOOOHK.......",
    "......KKDJJJJIIJJJTJHDK......",
    "....KKTTDJJJJIIIJTJJHDTKK....",
    "..KKTJTTDJJJJJITTIJJHDTTTKK..",
    ".KHTTHJHDHJJJJTIIIIHHDJHTTHK.",
    "KHTTHKKJKDHHHTHHHIIIDKJKHTTHK",
    "KHHTTKKKIKDDDDDDDDIIKKKJTTHHK",
    "KHHHTTTIJKKKKJKIKKKKJTTJTHHHK",
    ".KHHHHITTJTTTTITTTTTTJTHJHHK.",
    "..KKHHHHHHJTTTTJTTTHHHJHHKK..",
    "....KKHHHHHHHHHHHHHHHHHKK....",
    "......KKKKHHHHHHHHHKKKK......",
    "..........KKKKKKKKK.........."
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    for (let i = 0; i < 2; i++) {
      const a = phase + i * Math.PI;
      const x = i * 24 + Math.round(3 * Math.cos(a));
      const lift = Math.max(0, Math.sin(a));
      tilt(shoe, 12, 48, -.2 * lift, x, -Math.round(6 * lift));
      const age = (t + i * 18 + 18) % 36;
      if (age < 9) {
        for (const side of [-1, 1]) {
          const u = x + 12 + side * (9 + Math.round(age * .73));
          const v = 50 - Math.round(age * (9 - age) * .42);
          disk(u, v, 2, "A");
          disk(u, v - 1, 1, "W");
        }
      }
    }
    paint(hiker, Math.round(Math.sin(phase)), -Math.round(Math.abs(Math.sin(phase)) * 2));
    return canvas;
  };
})();
return snowshoer_16bit;
},
function(){
const geodebat_16bit = (() => {
  // 鉱洞の宝石コウモリ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff"
  };

  const crystal = { x: 13, y: 7, rows: [
    "..................K..............",
    ".K...............KfK.............",
    "KfKK............KfffK............",
    "KfffKK.........KffgffK.........K.",
    "KfgfffKK......KffgggfK.......KKfK",
    "KfgggfffKK....KfggigffK.....KfffK",
    "KfggWWgfffKK.KfggiiggffK...KfgffK",
    ".KggWWggffffKffgiihgggffKKKfggffK",
    ".KfgWWWgggffffggiihgggffKffgggfK.",
    ".KfggWWgggggfggiihhggggffffggffK.",
    ".KfggWWWggggggiiihhgggggffgggffK.",
    ".KfgggWWgggggiiiihhgggggfggggffK.",
    ".KfgggWWgggiDiiihhhggggggggDgffK.",
    ".KfgggggggDDDDDihhhggggggDDDgffK.",
    ".KfggggggDDDgDDDDhhggggDDDDDgffK.",
    "..KfgggDDDgggggDDDDggDDDKKKDffK..",
    "..KfgDDDggggKKKKgDDDDDDKKWWKffK..",
    "..KfDDgggggKKKWWKggDDDgKKWWKDfK..",
    "..KfDggggggKKKWWKggggggKKKKKDfK..",
    "..KfgDgggggKKKKKKggggggKKKKKDfK..",
    "..KffDgggggKKKKKKggggggKiiiKDfK..",
    "...KfgDggggKKKKKKgggggggKKKgDK...",
    "...KffDDgggKiiiiKgggggggggggDK...",
    "....KfDDggggKKKKgggKKKgggggDfK...",
    "....KfgDDgggggggggKKKKKgggDffK...",
    ".....KfDDDgggggggWWWKKgggDffK....",
    ".....KfgDDiigggggWWWgggDDffK.....",
    ".....KfgggiiiiggggWgggDDfffK.....",
    "......KfggiiiiiiDDWDDDDgffK......",
    "......KfggiiiiiiiggggggffK.......",
    ".......KfgiiiiiiigggggffK........",
    ".......KfgiiiiiiiigggffK.........",
    "........KfiiiiiiiigggfK..........",
    "........KffiiiiiiiigffK..........",
    ".........KKKiiiiiifffK...........",
    "............KiiiiiffK............",
    ".............KiiiKKK.............",
    "..............KiK................",
    "...............K................."
  ] };

  const leftShell = { x: 5, y: 6, rows: [
    "....................KKK....",
    "..............KKKKKKDDDK...",
    "..........KKKKDDDDDBBBDK...",
    ".........KDDDDBBBBSAABDK...",
    "........KDDBBBSSAAAAADDK...",
    "........KDBSSAAAAAAABDDDK..",
    ".......KDDSAAAAAAAAADDDDK..",
    "......KDDBAAAAAAAAASDDDDK..",
    ".....KDDBSAAAAAAAAADDDDDK..",
    ".....KDBSAAAAAAAAASDDDDDK..",
    "....KDDSAAAAAAAASSSDDDDK...",
    "...KDDBSAAAAASSSSSSDDDK....",
    "...KDBSAASSSSSSSSSDDDK.....",
    "...KDBSSSSSSSSSSSSDDK......",
    "..KDBBSSSSSSSSSSSSDK.......",
    "..KDBSSSSSSSSSSSSDK........",
    "..KDBSSSSSSSSSSSSDDK.......",
    "..KDBSSSSSSSSSSBBDDK.......",
    ".KDBBSSSSSDDBBBBBBDDK......",
    ".KDBBSSSSDDDDDDBBBBDK......",
    ".KDBSSSSDDDDDDDDgBBDDK.....",
    ".KDBSSDDDDDDDDDDggBBDK.....",
    "KDBBSDDDDDDDDDDggggBBDK....",
    "KDBBDDDDDDDDDDDgiiggBDK....",
    "KDBBDDDDDDBDDDDgiiiggBDK...",
    ".KDBBDDDDDBBDDgggiiiBDK....",
    ".KDBBDDDDBBBBDggggiiBDK....",
    "..KDBDDDDBBBBggggggBDK.....",
    "..KDBDDDBBBBBgggggBDDK.....",
    "...KDBDDBBBBBggggBBDK......",
    "...KDBDBBBBBggggBBDDK......",
    "....KDBBBBBBgggggBBK.......",
    "....KDBBBBBBBggggBBDK......",
    ".....KDBBBBBBBBgggBBDK.....",
    "......KDBBBBBBBBggBBBK.....",
    ".......KDBBBBBBBBBgBBDK....",
    "........KDBBBBBBBBBBBBDK...",
    "........KDDBBBBBBBBBBBBDK..",
    ".........KDDBBBBBBBBBBBDK..",
    "..........KDDBBBBBBBBBBBDK.",
    "...........KDDDDDDDDDDDDDDK",
    "............KKKKKKKKKKKKKK."
  ] };

  const rightShell = { x: 21, y: 6, rows: [
    ".....KK........................",
    "....KDDKKKK....................",
    "....KDDDDDDKKKK................",
    ".....KBSSDDDDDDKKK.............",
    ".....KDSSAASBBDDDDK............",
    ".....KDBSAAAASSBBDDK...........",
    ".....KDDSSAAAAASSBDDK..........",
    "......KDBSAAAAAAASBDDK.........",
    "......KDDSSAAAAAAASBDDK........",
    "......KDDSSAAAAAAASSBBDK.......",
    ".....KDDBBSSSSSAAAASSBBDK......",
    "....KDDBBBSSSSSSSSSSSSBBDK.....",
    "...KDDBBBBDDBBSSSSSSSSSBBDK....",
    "..KDDBBBBDDDDDBBBBBBSSSSBBDK...",
    ".KDDBBBBDDDDDDDDBBBBBBDDDDDK...",
    "KDDBBBBBDDDDDDDDDDDDDDDDDDBDK..",
    ".KDDBBBDDDDDDDDDDDDDDDDDDDBDK..",
    ".KDDBBhDDDDDDDDDDDDDDDDDDDDDK..",
    "..KDDBhhDDDDDDDDDDDDDDDDDDDDK..",
    "..KDDBBhhhDDDDDDDDDDDDDDDDDBDK.",
    "...KDDBhhhhDDDDDDBBBBDDDDDDBDK.",
    "...KDDBhhhDDDBBBBBBBBBBDDDDDDK.",
    "....KDDBhhDDBBBBBBBBBSSBBDDDDK.",
    "....KDDBhDDDBBBBBBBSSSSBBBBDBDK",
    ".....KDDBDDBBBBBBSSSSSBBBBBBBDK",
    "....KDDBBDBBBBSSSSSASSBBBBBBBDK",
    "....KDDBBBBBSSSSSAASSSBBBBBBDK.",
    "...KDDBBBBSSSSSSAAASSBBBBBBBDK.",
    "...KDDBBBSSSSSAAAASSSBBBBBBDK..",
    "..KDDBBBSSSSSAAAAASSSBBBBBBDK..",
    "..KDDBBBSSSSAAAAASSSSBBBBBDK...",
    ".KDDBBBSSSSAAAAAASSSBBBBBBDK...",
    "..KDDBSSSSAAAAAASSSSBBBBBDK....",
    "..KDDBSSSAAAAASSSSSSBBBBBDK....",
    "...KDDBSAASSSSSSSSSBBBBBDK.....",
    "....KDDSSSSSSSSSSSSBBBBBDK.....",
    "....KDDBSSSSSSSSBBBBBBBDK......",
    ".....KDDSSSBBBBBBBBBDDDDK......",
    "......KDBBBBBBBBDDDDDKKK.......",
    "......KDDBBBDDDDKKKKK..........",
    ".......KDDDKKKKK...............",
    "........KKK...................."
  ] };

  const onyxLeft = { x: -6, y: 1, rows: [
    "...KK......................",
    "..KDDKKKK..................",
    "..KDBBDDDKK................",
    "..KDBBBBBDDK...............",
    "..KDBBBBBBBDKK.............",
    ".KDDBSAAABBBDDK............",
    ".KDBBSSAAABBBDDK...........",
    ".KDBBSSSAAAABBDDKK.........",
    ".KDBBSSSAAAAABBBDDK........",
    ".KDBBSSSSAAAAABBBDDK.......",
    ".KDBBBSSSSAAAAAABBDDK......",
    ".KDBBBSSSSSSSAAAABBDK......",
    "KDBBBBSSSSSSBBSSSBBDDK.....",
    "KDBBBBSSSSBBBBBSSSBBDK.....",
    "KDBBBBSSBBDDDBBBSSBBDDK....",
    "KDBBBBDDDDDDDDBBBSSBBDK....",
    "KDBBBBDDDDDDggDBBBBSBDDK...",
    ".KDBBBDDDgiiiggDBBBBSBDK...",
    ".KDBBBDDDghhhhhhDBBBBSDK...",
    ".KDBBBDDDggghhhhgDBBBBSDK..",
    ".KDDBBBDDgggggggggDBBBBDK..",
    "..KDBBBDDggggggggggDBBBBDK.",
    "..KDBBBDDgggDgggggggDBBBDK.",
    "..KDBBBDDDBBDDgggggDDDBBDK.",
    "..KDDBBDBBBBDDggggDDDDDBDK.",
    "...KDBBBBBBBBDggggDDDDDDDK.",
    "...KDBBBBBDBBDDggDDDDDDDDK.",
    "...KDDBBBDDBBDDgDDDDDDDDDK.",
    "...KDDBDDDKDBBDDDDBBDDDDDK.",
    "....KDDDKKKDBBDDBBBBBDDDBK.",
    "....KDKK...KDBBBBBBDBBBDBDK",
    ".....K.....KDBBBBBDDDBBBBDK",
    "............KDBBDDDKDDBBBDK",
    "............KDBDDDK.KDBBBDK",
    ".............KDDKK...KDBBDK",
    ".............KDK......KDBDK",
    "..............K........KDDK",
    "........................KDK",
    ".........................K."
  ] };

  const onyxRight = { x: 38, y: 4, rows: [
    ".................KK.....",
    "...............KKDDKKK..",
    ".............KKDDBBDDDK.",
    "...........KKDDBBBSBBDK.",
    ".........KKDDDBBSSASBDK.",
    "........KDDDBBBSSAASSDK.",
    ".......KDDBBBSSAAASSBDK.",
    "......KDDBBSSSAAAASBBDK.",
    "......KDBBSSSAAASSSBBDK.",
    ".....KDDBSSAAASSSSBBBBDK",
    "....KDDBBSAASSSSSBBBBBDK",
    "....KDBBSSSSSSSBBDDDBBDK",
    "...KDDBSSSSSSDDDDDDDBBDK",
    "...KDBBSSSDDDDDgggDDBBDK",
    "..KDBBSSBDDggiiiggDBBBDK",
    ".KDBBBBBDDgghhhggDDBBBDK",
    ".KDBBBBDDgghhhgggDDBBBDK",
    "KDBBBBDDgghhhDggDDDBBDK.",
    "KDBBBDDgghhhgDDgDDDBBDK.",
    "KDBBDDggghhgDBDDDDBBBDK.",
    "KDBBDDDggggDDBBDDDBBDDK.",
    "KDBBDDDDgggDBBBBBDBBDK..",
    "KDBDDDDDDgDBBBBBBBBBDK..",
    "KDBDDDBDDDBBBBDBBBBDDK..",
    "KDBDDBBDDDBBBBDBBBBDK...",
    "KDBDDBBBDBBBBDKDBBBDK...",
    "KDDDBBDBBBBBDDKKBBDDK...",
    "KDDBBBDDBBBDDK.KDBDDK...",
    "KDBBBDKDBBBDK...KDDK....",
    "KDBBDK.KDBDDK....KDK....",
    "KDBBDK..KKDK......K.....",
    "KDBDK.....K.............",
    "KDDK....................",
    "KDK.....................",
    ".K......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 22, 1, 1);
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
    const t = frame % 66;
    const k = (t + 28) % 66;
    const open = pulse(k, 6, 23, 45, 59);
    const lift = -Math.round(6 * open + 1.4 * Math.sin(t * Math.PI / 11) * open);
    const unfold = Math.max(0, (open - .36) / .64);
    const fold = Math.max(0, 1 - open / .6);
    const flap = 1 + .1 * Math.sin(t * Math.PI / 5.5);
    if (unfold > 0) {
      stretch(onyxLeft, 18, 26, unfold, flap, 0, lift);
      stretch(onyxRight, 40, 26, unfold, flap, 0, lift);
    }
    paint(crystal, 0, lift);
    if (fold > 0) {
      const x = Math.round(6 * (1 - fold));
      stretch(leftShell, 12, 27, fold, 1, x, lift);
      stretch(rightShell, 46, 27, fold, 1, -x, lift);
    }
    if (k > 19 && k < 45) {
      shine(30, 14 + lift, Math.round(2.5 + Math.sin(t * .55)), "i");
      shine(30, 14 + lift, 1);
    }
    return canvas;
  };
})();
return geodebat_16bit;
},
function(){
const cormorant_16bit = (() => {
  // 羽を乾かす鵜　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", N: "#237942", c: "#258ee8", n: "#bcf4ff"
  };

  const torso = { x: 4, y: 18, rows: [
    "....................KKKKK...............",
    "...................KDDDDDK..............",
    ".................KKBBBBBDDKK............",
    "................KDBBBBBBBDDDK...........",
    "...............KBBBBBBBBBBBDKK..........",
    "...............KBBBBBBBBBBBDDK..........",
    "..............KBBBBBBBBBBBBBDDK.........",
    "..............KBBBBBBBBBBBBBBDK.........",
    ".............KBBBBBBBBBBBBBBBBKK........",
    ".............KBBBBBBBBBBBBBBBBDK........",
    ".............KBBBBBBBBBBBBBBBBDK........",
    ".............KBBBBBBBBBBDDDBBBDK........",
    "............KKBBBBBBBBBDDDBBBBBKK.......",
    "............KKBBBBBBBBDDDDBBBBBKK.......",
    "............KKBBBBBBBDDDDDBBBBBKK.......",
    "............KKBBBBBBBDDDDDBBBBBKK.......",
    "............KKBBBBBBDDDDDDBBBBBKK.......",
    "...........KKKDBBBBBDDDDDDBBBBBK........",
    "..........KKKKKBBBBBDDDDDDBBBBBK........",
    ".........KKKKKKDBBBBDDDDDDDBBBDK........",
    "........KKKKKKKDBBBBDDDDDDDBBBDK........",
    ".......KKKKKKKBKDDBBBDDDDDDBBBK.........",
    "......KKKKKKBBBKKDDBBDDDDDDBBBK.........",
    "....KKKKKKBBBBBBKDDDDDDDDDDDBHK.........",
    "...KKKKKBBBBBBBBKKKDDDDDDDDDKHHK........",
    "..KKKKBBBBBBBBKKKKKKDDDDDDDKHHHK........",
    ".KKKBBBBBBBKKKKKHTTKKKKKKKTTHHHK........",
    "KKKKKKKKKKKKKHHHTTTTTKKKTTTTTHHHKK......",
    ".KKKKKKKKKKHHHTTTTTHHHHTTTTTTTTTTHKKK...",
    ".....KKKKHHHTTTTTHHHKKHHHTTTTTTTTTTHHKK.",
    "......KHHHTTTTTHHHKK..KHHHTTTTTHHHHHHHHK",
    ".....KHHHHHHHHHHKK.....KKHHHHHHHKKKKKKK.",
    "......KKKHHHHHKK.........KKKKKKK........",
    ".........KKKKK.........................."
  ] };

  const head = { x: 22, y: 1, rows: [
    "..........KKKKK..................",
    "........KKDDDDDKK................",
    ".......KBBBBBBBDDK...............",
    "......KBBBBBBBBBDDK..............",
    ".....KBBBBBBBKKKBDDK.............",
    "....KBBBBBBBKKWWKBDDK............",
    "....KBBBBBBBKKWWKBDDK............",
    "...KBBBBBBBBKKKKKBBDKKKKKKKK.....",
    "...KKBBBBBBBKNNNKBDDKOOOOOOOK....",
    "...KKBBWBBBBBKKKOOOOOOOOOOOOOKK..",
    "....KKBWWWBBBBOGGGGGGGGGGGGGGGOK.",
    "....KKKWWWWWBBGGGGGGGGGGGGGGGGOOK",
    "....KKKKWWWWWGGGGGGGOOOOOOOOOOOK.",
    "...KKDDKWWWWWWGGGGGOOOKKKKKKOOK..",
    "...KKDBBWWWWWWWGGGKKKK.....KOK...",
    "..KKDDBBWWWWWWWWWK..........K....",
    "..KKDBBBDWWWWWWKK................",
    "..KKDBBDDWWWWKK..................",
    "..KKBBBDDWWKK....................",
    "..KDBBDDDDKK.....................",
    ".KKDBBDDDDK......................",
    ".KKDDDDDDKK......................",
    ".KKDDDDDDKK......................",
    ".KKDDDDDDKKK.....................",
    ".KKDDDDDDKKK.....................",
    ".KKDDDDDDKKK.....................",
    ".KKDDDDDDDKK.....................",
    ".KDDDDDDDDKK.....................",
    "KKDDDDDDDDKK.....................",
    "KKDDDDDDDDKKK....................",
    "KKDDDDDDDDKKK....................",
    "KKKKKKKKKKKKK....................",
    ".KKKKKKKKKKKK....................",
    "......KKKKKK....................."
  ] };

  const left = { x: -1, y: 8, rows: [
    ".K.........................",
    "KKKK.......................",
    "KKKKK......................",
    "KKDKKKK....................",
    ".KDDDKKKK..................",
    ".KKDDDKKKK.................",
    ".KKDDDDDKKKK...............",
    ".KKKDBDDDKKKKK.............",
    ".KKKDDBBDDDKKKK............",
    "KKKKKDBBBDDDKKKKK..........",
    "KKKKKDDBBBBDDDKKKKK........",
    ".KKDDKDDBBBBBDDKKKKKK......",
    ".KKDDDDDBBBBBBDDDKKKKK.....",
    ".KKKDDDDDBBBSSBBDDDKKKK....",
    ".KKKDBBDDDBBSSSSBDDDKKKK...",
    "KKKKKDBBBBBBBSSSSBDDDKKK...",
    ".KKKKDDBBBBBBBBSSSBDDDKKK..",
    ".KKDDKDDBBBBBBBBSSSSDDDKK..",
    "..KKDDDDDBBBBBBBBSSSSDDKKK.",
    "..KKKDDDDDBBBBBBBBBSSBDDKK.",
    "...KKDDDBBDBBBBBBBBBBBBDDKK",
    "...KKKDDDBBBBBBBBBBBBBDDDKK",
    "....KKKDDDBBBBBBBBBBBDDDKK.",
    "....KKKKDDDBBBBBBBBBDDDDKK.",
    ".....KKKDDDDBBBBBBBBDDDDKK.",
    ".....KKKKDDDDDBBBBBDDDDKK..",
    "....KKKKDDDDDDDBBBDDDDDKK..",
    "....KKKDDDDDDDDDBDDDDDKKK..",
    ".....KKKDDDDDDDDDDDDDDKK...",
    "......KKKKDDDDDDDDDDDKKK...",
    "........KKKKDDDDDDDKKKK....",
    "..........KKKKDDDKKKK......",
    "............KKKKKKK........",
    "..............KK..........."
  ] };

  const right = { x: 31, y: 9, rows: [
    "......................K.",
    ".....................KKK",
    "....................KKKK",
    "....................KKKK",
    "...................KKKKK",
    "..................KKKDKK",
    "..................KKDDKK",
    "................KKKDDKKK",
    "..............KKKKDDDKKK",
    ".............KKKKDDDDKK.",
    "...........KKKKDDDDDDKK.",
    ".........KKKKKDDDDDDKKK.",
    "........KKKKDDDDDDDDKKKK",
    "......KKKKDDDDDDDDDKKKKK",
    ".....KKKKDDDDBBDDDKKDKK.",
    "....KKKDDDDBBBBDDKDDDKK.",
    "..KKKDDDDDBBBBDDKDDDKKK.",
    ".KKDDDDDBBBBDDDDDDDDKKKK",
    "KKDDDDBBBBBDDDDBBDDKKKK.",
    "KKKDDBBBBDDDDBBBBDDKDKK.",
    ".KKDDBBDDDDDBBBBDDDDKK..",
    ".KKKDDDDDDDBBBDDDDDDKK..",
    "..KKDDDDDBBBBDDDDDDKK...",
    "..KKKDDDBBBBDDDDDDKKK...",
    "...KKDDDBBDDDDDDDKKK....",
    "...KKKDDDDDDDDDDDKKK....",
    "....KKDDDDDDDDDDKKK.....",
    "....KKKDDDDDKKKKKK......",
    ".....KKKKKKKKKKK........",
    ".....KKKKKKK............",
    "......KK................"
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
    const t = frame % 72;
    const k = (t + 25) % 72;
    const open = pulse(k, 4, 20, 49, 67);
    const shake = Math.sin(t * Math.PI / 3) * .11 * pulse(k, 17, 22, 32, 42);
    function spread(wing, pivot, side) {
      if (open === 1) {
        tilt(wing, pivot, 30, side * shake);
        return;
      }
      const width = .47 + .53 * open;
      wing.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const distance = wing.x + i - pivot;
          const x = pivot + Math.round(distance * width);
          const y = wing.y + j + Math.round(Math.abs(distance) * (1 - open) * .86);
          dot(x, y, row[i]);
        }
      });
    }
    spread(right, 33, -1);
    paint(torso);
    tilt(head, 27, 29, .29 * pulse(k, 25, 38, 49, 61));
    spread(left, 21, 1);
    for (let i = 0; i < 3; i++) {
      const age = k - 19 - 4 * i;
      if (age < 0 || age > 12) continue;
      for (const side of [-1,1]) {
        const x = 26 + side * (17 + Math.round(.8 * age));
        const y = 19 + Math.round(.25 * age * (age - 9)) + 4 * i;
        disk(x, y, 2, "c");
        disk(x, y - 1, 1, "n");
      }
    }
    return canvas;
  };
})();
return cormorant_16bit;
},
function(){
const rosepin_16bit = (() => {
  // 薔薇のブローチ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const gold = { x: -1, y: 10, rows: [
    "..................................................KKK.",
    "............................................KKKKKKHHHK",
    ".........................................KKKHHHHHOOOHK",
    ".......................................KKHHHOOOOOOOOHK",
    ".KKKKK...............................KKHHOOOOOOOYYOOHK",
    "KHHHHHKKKKKKK......................KKHHOOOOOOYYYYJJHK.",
    "KHOOOOOHHHHHHKK..................KKHHOOOOOOYYYYYJJJHK.",
    "KHOOOYYOOOOOOHHKK..............KKHHOOOOOYYYYYYYJJJOHK.",
    ".KOOJJYYYGOOOOOHHKK..........KKHHHOOOYYYYYYYYYJJJOOHK.",
    ".KHOJJJJYYYYOOOOOHHKK......KKHHHOOOYYYYYYYYYYJJIGOOHK.",
    ".KHOOJJJJYYYYYGOOOOOHKK..KKHHHOOOGGGYYYYYYYYJJIGGOOHK.",
    ".KHOOOOJJJYYYYYYYGOOOOHKKHHHOOOGGGGGGYYYYYYJJIGGOOHK..",
    ".KHOOOOGJJJJYYYYYYYGOOOOHHOOGGGGGGGGGGGYYJJJIGGGOOHK..",
    ".KHHOOOGGJJJJYYYYYYYYGGOOOGGGGGGGGGGGGGGJJJIGGGOOOHK..",
    "..KHOOOOGGGJJJJYYGGGGGGGGGGGGGGGGGGGGGGJJJIGGGOOOHK...",
    "..KHOOOOGGGGJJJJGGGGGGGGGGGGGGGGGGGGGGJJJIGGGOOOHK....",
    "..KHHOOOOGGGGGJJJGGGGGGGGGGGGGGGGGGGGJJJIGGGOOOHK.....",
    "...KHHOOOGGGGGGJJJJGGGGGGGGGGGGGGGGGJJJIGGGGOOHK......",
    "....KHHOOOGGGGGGJJJJGGGGGGGGOGGGGGGJJJIGGGGOOHK.......",
    ".....KHHOOOGGGGGGGJJGGYYYYYGGGOGGGGJJIGGGGOOHK........",
    "......KHOOOGGGGGGGGGGYYYYYYYGGGOGGGGGGGGGOOHK.........",
    ".......KHOOOGGGGOOOOGGYYYYYGGGGOHOOOGGGGOOHK..........",
    "........KHOOOOOOOOOHGGGGGGGGGGGOHHHHHOOOOHK...........",
    ".........KHOOOHHHHHHHGGGGGGGGGOHHKKKKHHHHK............",
    "..........KHHHKKKKKKKHHGGGGGOHHHK....KKKK.............",
    "...........KKK.......KHHHHHHHHHK......................",
    "......................KKKHHHKKK.......................",
    ".........................KKK.........................."
  ] };

  const petals = { x: 4, y: 2, rows: [
    "..................KKKKKKK.....KKK.........",
    ".........KKKKKKKKKMMMMMMMKKKKKMMMKKK......",
    "......KKKRRRRRMMMMMMMMMMMMMMMMMRRRMMK.....",
    ".....KERRRRRRRRRMMMMMMMMMMMMRRRRRRRRRK....",
    "....KERRPPPPPRRRRMMMMMMMMMMRRRRRRRRRRRK...",
    "...KERPPPPPPPPPRRRMMMMMMMMRRRRRRRRRRRRRK..",
    "..KERPPPPPPPPPPPRRRMMMMMMMRRRRRRRRPPPRRK..",
    ".KEERRPPPPPPPPPRRRRMMMMMMRRRRRRRRPPPPPRRK.",
    ".KERRRRRPPPPPRRRRRRRMMMMMRRRRRRRPPPPPPPRK.",
    ".KERRRRRRRRRRRRRRRRRMMMMRRRRRRRRRPPPPPRRRK",
    "KEERRRRRRRRRRRRRRRRRMMMMRRRRRRRRRRPPPRRRRK",
    "KEEERRRRRRRRRRRRRRREMMMMRRRRRRRRRRRRRRRRRK",
    "KEEERRRRRRRRRRRRRRREMMMMMMMRRRRRRRRRRRRRRK",
    "KEEEERRRRRRRRRRRRRMMMMMMMMMMMMMRRRRRRRRRRK",
    "KEEEEERRRRRRRRRRMMMMMMMMMMMMMMMMMRRRRRRRMK",
    ".KEEEEERRREEEEEMMMMMMMMMMMMMMMMMMMRRRRRRMK",
    ".KEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMRRRRMMK",
    ".KEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMRRRMMK",
    ".KMEEEEEEEEEEEEEEEEMMRRRRRMMMMMMMMMMMRMMMK",
    "..KMEEEEEEEEEEEEEEEERRRRRRRRRRMMMMMMMMMMK.",
    "..KMMEEEEEEEEEEEEEEERRRRRRRRRRRMMMMMMMMMK.",
    "..KMEEEEEEEEEEEEEEEEERRRRRRRRRRRMMMMMMMMK.",
    "...KEEEEEEEEEEEEEEEEERRRRRRRRRRRRMMMMMMK..",
    "...KEEEEPPPEEEEEEEEEERRRRRRRRRRRRRMMMMMK..",
    "....KEPPPPPPPEEEEEEERRRRRRRRRRRRRRMMMMK...",
    "....KPPPPPPPPPEEEEEERRRRRRRRRRRRRRMMMK....",
    ".....KPPPPPPPEEEEEERRRRRRRRRRRRRRMMMMK....",
    "......KEPPPEEEEEEERRRRRRRRRRRRRRMMMMK.....",
    ".......KEEEEEEEEERRRRRRRRRRRRRRMMMMK......",
    "........KKEEEEEMMRRRRRRRRRRRRRMMMMK.......",
    "..........KKKKMMMMMMMRRRRRMMMMMMMK........",
    "..............KKKKMMMMMMMMMMMMMKK.........",
    "..................KKKKMMMMMKKKK...........",
    "......................KKKKK..............."
  ] };

  const rose = { x: 10, y: 0, rows: [
    ".............KKKKK.............",
    "..........KKKMMMMMKKK..........",
    "........KKMMMRRRRRMMMKKK.......",
    "......KKMMMRRRPPPPRRRRRRK......",
    ".....KMMMRRRPPPPPPPPPRRRRK.....",
    "....KMMRRRPPPPPPPRRRRRRRRMK....",
    "...KMRRRPPPPPRRRRRRRRRRRRRMK...",
    "...KMRRPPPPPRRRRRRRRRRRRRRRK...",
    "..KMRRWWWPPRRRRRRRRRRRRRRRRMK..",
    "..KMRWWWWWRRRMMRRRRMRRRRRRRRK..",
    ".KMMRPWWWRRRRRRRRRRRMRRRRRRRMK.",
    ".KMMPPRRRRMRRPPPPPPPRRRRRRRRRK.",
    ".KMRRRRRMMRRPPPPPPPRRRRRRRRRRK.",
    "KMMRRRERMMRPPPPPMRRRRRRRRRRRMMK",
    "KMMRRREEMRPPPPPMMMRRRRRRRRRRMMK",
    "KMRRRREEMRRPPPMMMMMRRRRRRRRRMMK",
    "KMRRRRRREMRRRPRMMMRRRRRRRRRMEMK",
    "KMMRRRRRREMRRRRRMRRRRMRRRREEEMK",
    ".KMMMRRERRMMMRRRRRRRRRRREEEEMK.",
    ".KMMMMMERRRRMMRRRRMMMREEEEEEMK.",
    ".KMMMMMERRRRREEEMMMMEEEEEEEMMK.",
    "..KMMMMERRRRRREEEEERRRREEEEMK..",
    "..KMMMMMERRRRRRRRRRRRREEEEMMK..",
    "...KMMMMERRRRRRRRRRREEEEEEMK...",
    "...KMMMMEEERRRRRRRREEEEEEMMK...",
    "....KMMMEEEEEEERREEEEEEEMMK....",
    ".....KMMMMEEEEEEEEEEEEMMMK.....",
    "......KKMMMMEEEEEEEEMMMKK......",
    "........KKMMMMMEEEMMMKK........",
    "..........KKKMMMMMKKK..........",
    ".............KKKKK............."
  ] };

  const chain = { x: 20, y: 32, rows: [
    "....KKK....",
    "...KHGHK...",
    "...KHGHK...",
    "...KAAAK...",
    "..KCWWAAK..",
    ".KBCWWAABK.",
    ".KBCCCAABK.",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KBBBK...",
    "...KAAAK...",
    "..KCWWAAK..",
    ".KBCWWAABK.",
    ".KBCCCAABK.",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KBACCCAAABK",
    "KBAAAAAAABK",
    "KBBAAAAABBK",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KBBBK...",
    "....KKK...."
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
    const t = frame % 64;
    const angle = Math.sin(t * Math.PI / 16) * .32;
    const s = .78 + .24 * pulse(t, 6, 28, 43, 61);
    tilt(chain, 25, 33, angle);
    paint(gold);
    stretch(petals, 25, 18, s, s);
    paint(rose);
    if (t > 23 && t < 34) shine(16, 9, 3);
    if (t > 40 && t < 49) shine(24 - Math.round(18 * angle), 50, 2);
    return canvas;
  };
})();
return rosepin_16bit;
},
function(){
const friedrice_16bit = (() => {
  // 五目チャーハン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", N: "#237942", L: "#adec55"
  };

  const rice = { x: -1, y: 12, rows: [
    "......................KKKKKKKK....KK...................",
    "..................KKKKYYGGGGGTKKKKGGK..................",
    "...............KKKGYYYYYGGGGGGGGGGGGKKKK...............",
    ".............KKYYYFFYYYYYPPPGGTTGGGTTPPPK..............",
    "...........KKYYYFFFFYYYYHPPPTTTTGGGGHPPPHK.............",
    "..........KYYYYYFFFYYYYYHPPPTTTYGGGGGPPPHK.............",
    ".........KYYYYYYYYYYYYPPPHHFFYYYYGGGGHHHTK.KK..........",
    ".........KYYYYPPPYYYYHPPPFFFFYYIIGGGGNLLGTKYYK.........",
    "........KYYYYHPPPNLLYHPPPFFFYIIIIYGGGNLLGYYYYK.........",
    "........KYYYYHPPPNLLYYTTHYYYYIIIYYGGGNNNGYYYK..........",
    "........KYYYYYIIHNNNTTTTYYIIYYYYGGGGGGFFGGTTK..........",
    ".......KGGYYIIIIYYFFTTTYIIIIYYYYGGGGFFFFGGGTK..........",
    ".......KGGYYIIIYFFFFYYYYIIIYYYYYYGGGFFFGNLLTTK.........",
    ".......KGGGGGYYYFFFYYYYGGYYYYYYYGGGGGGGGNLLTTKK........",
    "......KKGGGGGYYGGYYYYGGGGYYGGYGGGGGGGGGGGNNTTEEKK......",
    ".....KRRGGGGGGGGGYYGGGGGYGGGGGGGGGGGGGGGGGGGGFEEEK.....",
    "....KRROTGGGGGGGGGGGGYYYGGGGGGGGGGGGGGGGGGGGGOFFEEK....",
    "...KRRFOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOTFFEEK...",
    "..KRRFFOOTGGGGGGGGGGGPPPGGGGGGGGGGGGGGYYGTTTOOTFFFEEK..",
    ".KMRRFFTOOGGNLLGGGYYHPPPNLLGGGFFGGGGYYYYGTIIOTTTFFEEMK.",
    ".KRRFFFTOOTGNLLGYYYYHPPPNLLGFFFFGGGGYYYGIIIIOTTTFFFEEK.",
    ".KRRFFFTOOOTNNNGYYYGGHHHNNNGFFFGGGGGGGGTIIIOOTTTFFFEEK.",
    "KMRRFFFFTOOOTTGTTGGGGYYYYOGYYGGGGGGGGTTIIOOOTTTFFFFEEMK",
    "KMERRFFFTTOOOTTTTGGIIYYYYYYYYGGGGGGGTIIIIOOTTTTFFFEEEMK",
    "KMERRFFFFTTOOTTTTIIIIYYYYYYYGNLLGTTTTIIIOOTTTTFFFFEEEMK",
    ".KMERRFFFFTTOOOOTIIITOFFOOGGGNLLTTGGTOOOOTTTTFFFFEEEMK.",
    ".KMEERRFFFFFTOOOOOOTFFFFTTTTTNNNGGGGOOOOTTTFFFFFEEEEMK.",
    ".KMMEERRRFFFFFTOOOOOFFFTYYYYOTOOGGGOOOTTTFFFFFEEEEEMMK.",
    "..KMMEEERRRFFFFFFTOOOOOOYYYYOOOOOOOTTTFFFFFFEEEEEEMMK..",
    "...KMMEEEERRRFFFFFFFFFFOYYYYOOTTFFFFFFFFFFEEEEEEEMMK...",
    "....KMMMEEEEERRRFFFFFFFFOOOOOFFFFFFFFFFEEEEEEEEMMMK....",
    ".....KKMMMEEEEEEEEERRRRFFFFFFFFFEEEEEEEEEEEEEMMMKK.....",
    ".......KMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMK.......",
    "........KKMMMMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMMMKK........",
    "..........KKKMMMMMMMMEEEEEEEEEEEEEMMMMMMMMKKK..........",
    ".............KKKMMMMMMMMMMMMMMMMMMMMMMMKKK.............",
    "................KKKKKKKMMMMMMMMMKKKKKKK................",
    ".......................KKKKKKKKK......................."
  ] };

  const spoon = { x: 17, y: 7, rows: [
    "...................................KKK...",
    "..................................KWWWKK.",
    ".................................KWWWWCBK",
    "................................KWWWWWCBK",
    "...............................KWWWWWCCBK",
    "..............................KWWWWWCCCBK",
    ".............................KWWWWWCCCCBK",
    "............................KWWWWWCCCCBBK",
    "...........................KCWWWWCCCCBBK.",
    "...........................KWWWWCCCCBBK..",
    "..........................KWWWWWCCCBBK...",
    ".........................KWWWWWCCCBBK....",
    "........................KWWWWWCCCBBK.....",
    ".......................KWWWWWCCCCBK......",
    "......................KWWWWWCCCCBBK......",
    ".....................KWWWWWCCCCBBK.......",
    "....................KWWWWWCCCCBBK........",
    "...................KWWWWWCCCCBBK.........",
    "..................KWWWWWCCCCBBK..........",
    ".................KWWWWWCCCCBBK...........",
    ".........KKKKKKKKCWWWWCCCCBBK............",
    "......KKKSSSSSSSKWWWWCCCCBBK.............",
    "....KKSAAAAAAAAASSSWWCCCBBK..............",
    "...KSCCCCCAAAAAAAASSSCCBBK...............",
    "..KACCAAAAAAAAAAAAAASSBBK................",
    ".KSAAAAAAAAAAAAAAAAAASSK.................",
    ".KAAAAAAAAAAAAAAAAAAASSK.................",
    "KBAAAAAAAAAAAAAAAAAAAASBK................",
    "KBAAAAAAAAAAAAAAAAAAASSBK................",
    "KBSAAAAAAAAAAAAAAAAAASSBK................",
    ".KBAAAAAAAAAAAAAAAAASSBK.................",
    ".KBBSAAAAAAAAAAAAASSSBBK.................",
    "..KBBBSAAAAAAAAASSSBBBK..................",
    "...KBBBBBSSSSSSSBBBBBK...................",
    "....KKBBBBBBBBBBBBBKK....................",
    "......KKKKBBBBBKKKK......................",
    "..........KKKKK.........................."
  ] };

  const mouthful = { x: 20, y: 27, rows: [
    "......HHHHHHH......",
    "....HHTTTTTTTHH....",
    "..HHGGGGGGGFFFTH...",
    ".HGGNLLLYFFFFFGTH..",
    ".HGYNLLLYFFFGGGTTH.",
    "HGGGNNNNYYYGPPPHTOH",
    "HOGGGGGGGGGGPPPHTOH",
    "HOGGGGIIIGGGPPPHOOH",
    ".HOOIIIIIGGGHHHHOH.",
    "..HOIIITTTTTTOOOH..",
    "...HOOOOOOOOOOOH...",
    "....HHHOOOOOHHH....",
    ".......HHHHH......."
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
    const t = frame % 60;
    const dip = pulse(t, 4, 13, 18, 27);
    const lift = pulse(t, 16, 29, 39, 55);
    const x = Math.round(lift * 4 - dip * 4);
    const y = Math.round(3 * dip - 12 * lift);
    paint(rice);
    paint(spoon, x, y);
    if (t > 12 && t < 46) paint(mouthful, x, y);
    for (const [u, start] of [[24,27],[34,30],[30,34],[21,37]]) {
      const age = t - start;
      if (age < 0 || age > 10) continue;
      const v = 22 + Math.round(age * .14 * age);
      stroke(u, v, u + 2, v + 1, 2, "O");
      stroke(u, v, u + 1, v, 2, "Y");
    }
    return canvas;
  };
})();
return friedrice_16bit;
},
function(){
const handcar_16bit = (() => {
  // 線路の保線車　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const car = { x: -1, y: 11, rows: [
    ".........................KKKKKK.......................",
    "........................KDDDDDDK......................",
    "........................KOOTTTDDK.....................",
    ".......................KDOOTTTTDK.....................",
    ".......................KOOOTTTTDDK....................",
    "......................KDOOOOTTTTDK....................",
    "......................KOOOODTTTTDDK...................",
    ".....................KDOOOODDTTTTDDK..................",
    ".....................KOOOODDDTTTTDDK..................",
    "....................KDOOOODDDDTTTTDDK.................",
    "....................KOOOODDDKDTTTTTDK.................",
    "...................KDOOOODDK.KDTTTTDDK................",
    "...................KOOOODDDK.KDDTTTTDDK...............",
    "..................KDOOOODDK...KDTTTTDDK...............",
    "..................KOOOODDDK...KDDTTTTDDK..............",
    ".................KDOOOODDK.....KDTTTTTDK..............",
    ".................KOOOODDDK......KDTTTTDDK.............",
    "...KKKKKKKKKKKKKKDOOOODDKKKKKKKKKDDTTTTDDKKKKKKKKKK...",
    "..KBBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBBBK..",
    ".KBAAABFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYBAAAABK.",
    "KDSSSSBDGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGDSSSSSBDK",
    "KDSSSSBDGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGDSSSSSBDK",
    "KDSSSSBDGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGDSSSSSBDK",
    "KDSSSSBDGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGDSSSSSBDK",
    "KDSSSSBDSSSSSBGGGGGGGGGGGGGGGGGGGGGGGGSSSSSBGDSSSSSBDK",
    "KDSSSSSSSSSSSSSBGGGGGGGGGGGGGGGGGGGGSSSSSSSSSBSSSSSBDK",
    "KDBSSSSAAAAASSSSBBJJJJJJJJJJJJJJJJJSSAAAAASSSSBBSSBBDK",
    ".KDBSSAAAADDDSSSSBDJJJJJJJJJJJJJJJSSAAAADDDSSSSBDBBDK.",
    "..KSSAAADDDDDDDSSSBOOOOOOOOOOOOOOSSAAADDDDDDDSSSBDDK..",
    "..KSSAADDDDDDDDDSSBBHHHHHHHHHHHHHSSAADDDDDDDDDSSBBK...",
    "..KSSADDDDAAADDDDSBBKKKKKKKKKKKKKSSADDDDAAADDDDSBBK...",
    ".KDSSSDDDCCCAADDDSBBDK.........KDSSSDDDCCCAADDDSBBDK..",
    ".KDSSDDDBCCCAABDDDBBDK.........KDSSDDDBCCCAABDDDBBDK..",
    ".KDSSDDDBCCCAABDDDBBDK.........KDSSDDDBCCCAABDDDBBDK..",
    ".KDSSDDDBBAAABBDDDBBDK.........KDSSDDDBBAAABBDDDBBDK..",
    ".KDBSSDDDBBBBBDDDBBBDK.........KDBSSDDDBBBBBDDDBBBDK..",
    "..KDBSDDDDBBBDDDDBBDK...........KDBSDDDDBBBDDDDBBDK...",
    "..KDDBSDDDDDDDDDBBDDK...........KDDBSDDDDDDDDDBBDDK...",
    "...KDBBBDDDDDDDBBBDK.............KDBBBDDDDDDDBBBDK....",
    "...KDDDBBBDDDBBBDDDK.............KDDDBBBDDDBBBDDDK....",
    "....KDDDDBBBBBDDDDK...............KDDDDBBBBBDDDDK.....",
    ".....KKDDDDDDDDDKK.................KKDDDDDDDDDKK......",
    ".......KKDDDDDKK.....................KKDDDDDKK........",
    ".........KKKKK.........................KKKKK.........."
  ] };

  const lever = { x: -1, y: 7, rows: [
    ".........................KKK.........................",
    "...KKKKKKK............KKKOOOKK.............KKKKKKK...",
    "..KDDDDDDDKKKKKKKKKKKKGGGGGGGOKKKKKKKKKKKKKDDDDDDDK..",
    ".KDSSSSSSSDDDDDDDDDDDDGYYAAAGOODDDDDDDDDDDDSSSSSSSDK.",
    "KKBSSSSSSSDKSSSSSSSSSGGYCWWAAGOSSSSSSSSSSKBSSSSSSSDKK",
    "KKBBBBBBBBDKBBBBBBBBBGGDCWWAADOHBBBBBBBBBKBBBBBBBBDKK",
    "KKBBBBBBBBDKBBBBBBBBBGGDCCCAADOHBBBBBBBBBKBBBBBBBBDKK",
    "KKDBBBBBBDDKDDDDDDDDDHGDDAAADDOHDDDDDDDDDKDBBBBBBDDKK",
    ".KKDDDDDDDKKKKKKKKKKKKGGDDDDDOHKKKKKKKKKKKKDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKKKKKHHHDDDHHHKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKK............KHHHHHHHK............KKKKKKK...",
    ".......................KKHHHKK.......................",
    ".........................KKK........................."
  ] };

  const rod = { x: 6, y: 40, rows: [
    "...KKK...........................KKK...",
    "..KAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAK..",
    ".KCWWAAEEEEEEEEEEEEEEEEEEEEEEEEECWWAAK.",
    "KDCWWAADPPPPPPPPPPPPPPPPPPPPPPPDCWWAADK",
    "KDCCCAADRRRRRRRRRRRRRRRRRRRRRRRDCCCAADK",
    "KDDAAADDEEEEEEEEEEEEEEEEEEEEEEEDDAAADDK",
    ".KDDDDDMMMMMMMMMMMMMMMMMMMMMMMMMDDDDDK.",
    "..KDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDK..",
    "...KKK...........................KKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 9;
    const twist = Math.sin(a) * .42;
    const x = Math.round(5 * Math.cos(a));
    const y = Math.round(5 * Math.sin(a));
    paint(car);
    const u = 25 + Math.round(16 * Math.cos(twist));
    const v = 13 + Math.round(16 * Math.sin(twist));
    stroke(u, v, 40 + x, 44 + y, 5, "D");
    stroke(u, v, 40 + x, 44 + y, 3, "R");
    tilt(lever, 25, 13, twist);
    paint(rod, x, y);
    return canvas;
  };
})();
return handcar_16bit;
},
function(){
const rainshower_16bit = (() => {
  // 綿雲とにわか雨　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", Q: "#0b5263", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const cloud = { x: -1, y: -2, rows: [
    ".....................KKKKK.............................",
    "..................KKKCCCCCKKK..........................",
    "................KKCCCWWWWWCCCKK....KKKKK...............",
    "...............KCCCWWWWWWWWWCCCK.KKCCCCCKK.............",
    "..............KCCWWWWWWWWWWWWWCCKCCWWWCCCCKK...........",
    ".............KCCWWWWWWWWWWWWWWWCWWWWWWWWWCCCK..........",
    ".........KKKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.........",
    ".......KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK........",
    ".....KKCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK........",
    "....KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.......",
    "...KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.......",
    "..KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK......",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK......",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKK....",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK...",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK..",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK..",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK.",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK.",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSK",
    "KSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSK",
    ".KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWCCCCSK",
    ".KSCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWWWWWWCCCCSSK",
    "..KCCCCCCCWWWWWCCCCCWWWWWWWWWWWWWCCCCCCCCCWWWCCCCCCCSSK",
    "..KSCCCCCCCCCCCCCCCCCCCWWWWWWWCCCCCCCCCCCCCCCCCCCCCCSK.",
    "...KSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSK.",
    "....KSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSK..",
    ".....KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSCCCCCCCCCSSSK..",
    ".......KKSSSSSSSSSSSSCCCCCCCCCSSSSSSSSSSSSSCCCSSSSSK...",
    ".........KKKKKSSSSSSSSSSSSSSSSSSSSSSSKKKSSSSSSSSSKK....",
    "..............KKKKKKKSSSSSSSSSKKKKKKK...KKSSSSSKK......",
    ".....................KKKKKKKKK............KKKKK........"
  ] };

  const rainbase = { x: 1, y: 14, rows: [
    ".......SSSSSCCCCCCC...........CCCCC.AAAAABBB.......",
    "....SSSSCCCCCCCCCCCCCCC...CCCCCCCCCCCCCAAAAAABB....",
    "..SSAAACCCCCCCCCCCCCCCCCACCCCCCCCCCCCCCCAAAAAAAB...",
    ".SAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAB..",
    ".SAAAAACCCCCCCCCCCCCCCCCACCCCCCCCCCCCCCCAAAAAAAAAB.",
    "SAAAAAAACCCCCCCCCCCCCCCAAACCCCCCCCCCCCCAAAAAAAAAAB.",
    "SSAAAAAAAAAACCCCCCCAAAAAAAAAAACCCCCAAAAAAAAAAAAAASB",
    "SSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSB",
    "BSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSB",
    ".SSSSSSSAAAAAAAAAAAAAAAAAAAAAASSAAAAAAAAAAAAASSSSB.",
    ".BSSSSSSSSSSSSSSSSAAAAAAASSSSSSSSSSSAAAAASSSSSSSSB.",
    "..BBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSB..",
    "....BBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBB...",
    ".......BBBBBBBBBBBSSSSSSSSSSSBBBBBBBBBSSSSSBBBB....",
    "..............BBBBBBBBBBBBBBBBBBBBB....BBBBB.......",
    "....................BBBBBBBBB......................"
  ] };

  const puddle = { x: 1, y: 41, rows: [
    ".................KKKKKKKKKKKKKK..................",
    "..........KKKKKKKdddddddddddddcKKKKKKKK..........",
    ".....KKKKKdddddddddddddddddddddddddddccKKKKK.....",
    "...KKccddddddnnnnnnnnnnnnnddddddddddddddccccKK...",
    "..KccddnWWWWWWWnnnnnnnnnnnnnnnnnddddddddddccccK..",
    ".KccdnWWWWWWWWWWWnnnnnnnnnnnnnnnnnddnnnnnddccccK.",
    "KccccddnWWWWWWWnnnnnnnnnnnnnnnnnddnnnnnnnnncccccK",
    "KQcccccddddddnnnnnnnnnnnnnddddddddddnnnnnccccccQK",
    ".KQcccccccdddddddddddddddddddddddddddcccccccccQK.",
    "..KQQccccccccccccdddddddddddddccccccccccccccQQK..",
    "...KKQQQQQcccccccccccccccccccccccccccccQQQQQKK...",
    ".....KKKKKQQQQQQQQcccccccccccccQQQQQQQQKKKKK.....",
    "..........KKKKKKKKQQQQQQQQQQQQQKKKKKKKK..........",
    "..................KKKKKKKKKKKKK.................."
  ] };

  const splash = { x: -8, y: -9, rows: [
    "........Q........",
    ".......QQQ.......",
    "Q......QdQ......Q",
    "QdQ...QQddQ...QdQ",
    ".dddQ.Qdnnd.QQdd.",
    ".QdnndQdnndQdnnQ.",
    ".QdnnnddnndnnnnQ.",
    ".QQdnnndnnnnnnQQ.",
    "..QddnndnnnnddQ..",
    "..QQQQQQQQQQQQQ.."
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
    const k = (t + 23) % 60;
    const rain = pulse(k, 4, 13, 44, 54);
    paint(puddle);
    paint(cloud);
    stretch(rainbase, 26, 23, .91 + .09 * rain, rain);
    for (let i = 0; i < 3; i++) {
      const age = k - 10 - i * 4;
      const v = age % 13;
      if (age < 0 || age > 38) continue;
      const x = 11 + 14 * i;
      if (v < 9) {
        stroke(x, 24 + v * 2, x, 29 + v * 2, 3, "c");
        stroke(x, 25 + v * 2, x, 28 + v * 2, 1, "n");
      } else {
        stretch(splash, 0, 0, 1, v === 10 ? 1 : .62, x, 47);
      }
    }
    return canvas;
  };
})();
return rainshower_16bit;
},
function(){
const schedulepin_16bit = (() => {
  // 予定を確定　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", T: "#ea9647", Y: "#fff28a", V: "#154336",
    U: "#4db349", L: "#adec55", Q: "#0b5263", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", t: "#ffdab3", o: "#ff6b22"
  };

  const calendar = { x: -2, y: -2, rows: [
    "...........KKKK...........................KKKK...........",
    "..........KKKKKK.........................KKKKKK..........",
    ".........KKKBBKKK.......................KKKBBKKK.........",
    "........KKKBWWBKKK.....................KKKBWWBKKK........",
    "....KKKKKKDAAABDKKKKKKKKKKKKKKKKKKKKKKKKKDAAABDKKKKKK....",
    "...KKKKKKKDAAABDKKKKKKKKKKKKKKKKKKKKKKKKKDAAABDKKKKKKK...",
    "..KKKbbbbbDAAABDbbbbbbbbbbbbbbbbbbbbbbbbbDAAABDbbbbbKKK..",
    ".KKKbdddddDAAABDdddddddddddddddddddddddddDAAABDdddddbKKK.",
    "KKKbccccccDAAABDcccccccccccccccccccccccccDAAABDcccccbbKKK",
    "KKQcccccccDAAABDcccccccccccccccccccccccccDAAABDccccccbQKK",
    "KKQcccccccDBABBDcccccccccccccccccccccccccDBABBDccccccbQKK",
    "KKQccccccccDBBDcccccccccccccccccccccccccccDBBDcccccccbQKK",
    "KKQcccccccccDDcccccccccccccccccccccccccccccDDccccccccbQKK",
    "KKQccccccccccccccccccccccccccccccccccccccccccccccccccbQKK",
    "KKQccccccccccccccccccccccccccccccccccccccccccccccccccbQKK",
    "KKQbccccccccccccccccccccccccccccccccccccccccccccccccbbQKK",
    "KKDQbccccccccccccccccccccccccccccccccccccccccccccccbbQDKK",
    "KKDAQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQBDKK",
    "KKDAWQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQABDKK",
    "KKDAWCCCCCCCCCCSSCCCCCCCCCCCSSCCCCCCCCCCCSSCCCCCCCCWABDKK",
    "KKDAWCCCCCCCCCCSSCCCCCCCCCCCSSCCCCCCCCCCCSSCCCCCCCCWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAWWABDKK",
    "KKDAWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAWWABDKK",
    "KKDAWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAAWWWSSWWAAAAAWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWABDKK",
    "KKDAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDAWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWABDKK",
    "KKDBAWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWABBDKK",
    "KKKDBAWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWABBDKKK",
    ".KKKDBAWWWWWWWWSSWWWWWWWWWWWSSWWWWWWWWWWWSSWWWWWWABBDKKK.",
    "..KKKDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDKKK..",
    "...KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const knob = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKJJJJJK....",
    "..KotttoooJK...",
    ".KottYttoooJK..",
    ".KttYYYttooJJK.",
    "KooYYYYYooooJK.",
    "KoooYYYoooooJHK",
    "KooooYooooooJHK",
    "KHoooooooooJJHK",
    ".KoooooooooJHK.",
    ".KHoooooooJHHK.",
    "..KHHJJJJJHHK..",
    "...KHHHHHHHK...",
    "....KHHHHHK....",
    ".....KHTHK.....",
    ".....KHTHK.....",
    "......KHK......",
    "......KHK......",
    ".......K......."
  ] };

  const tick = { x: 35, y: 24, rows: [
    "..................KKKKK.",
    ".................KLLUUVK",
    "................KLLLUUVK",
    "................KLLUUUVK",
    "...............KLLLUUUVK",
    "..............KLLLUUUVVK",
    ".............KLLLUUUUVK.",
    ".............KLLUUUUVVK.",
    "............KLLLUUUVVK..",
    ".KKKKK.....KLLLUUUUVK...",
    "KULLUVK....KLLUUUUVVK...",
    "KULLLUVK..KLLLUUUVVK....",
    "KUULLLUVKKLLLUUUUVK.....",
    "KUUULLLLULLLUUUUVVK.....",
    "KVUUULLLLLLUUUUVVK......",
    ".KVUUUULLLLUUUUVK.......",
    "..KVUUUULLUUUUVVK.......",
    "...KVVUUUUUUUVVK........",
    "....KKVUUUUUUVK.........",
    "......KVUUUUVVK.........",
    ".......KVVVVVK..........",
    "........KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const k = (t + 8) % 60;
    const slide = pulse(k, 3, 9, 48, 52) + pulse(k, 12, 18, 48, 54) + pulse(k, 21, 27, 48, 56);
    const x = 7 + Math.round(13 * slide);
    const y = -Math.round(4 * Math.abs(Math.sin(slide * Math.PI)));
    paint(calendar);
    paint(knob, x, 17 + y);
    const check = pulse(k, 28, 33, 45, 51);
    if (check > 0) stretch(tick, 44, 35, check, check);
    if (k > 31 && k < 38) shine(52, 26, 2);
    return canvas;
  };
})();
return schedulepin_16bit;
},
function(){
const streak_16bit = (() => {
  // 連続記録　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", j: "#482333",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
  };

  const brazier = { x: -1, y: 24, rows: [
    ".........................KKKKK.........................",
    "......................KKKDDDDDKKK......................",
    "..........KKKKK......KDBBBBBBBDDDK......KKKKK..........",
    "........KKDDDDDKK...KBBBBBBBBBBBDDK...KKDDDDDKK........",
    ".......KBBBBBBBDDK.KBBBBBBBBBBBBBDDK.KBBBBBBBDDK.......",
    "......KBBBBBBBBBDDKBBBBBBBBBBBBBBBDDKBBBBBBBBBDDK......",
    ".....KBBBBBBBBBBBDDBBBBBBBBBBBBBBBDDBBBBBBBBBBBDDK.....",
    "....KBBBBBBBBBBBBBKBBBBBBBBBBBBBBBDBBBBBBBBBBBBBDK.....",
    "....KBBBBBBBBBBBBBKBBBBBBBBBBBBBEEEBBBEEEBBBBBBBDKK....",
    "..KKGBBBBBBBBBBBBBKBBBBBBBBBEEEEEEEBBBEEEEEBBBBBDKGKK..",
    ".KHGGKBBEEEEBBBBBDDKBBBBBBEEEEEEEDDKBBBBEEEEEBBDDKGGHK.",
    ".KGGYYKBEEEEEEEBDDKKKBBBBBEEEBBBDDKKKBBBBBEEEBDDKYYGGK.",
    "KHHGGYKKBBBEEEEDDKKjKKDBBBBBBBDDDKKjKKBBBBBBBDDKKYGGHHK",
    ".KHHGGYKKKDDDDDKKKjjjKKKKDDDDDKKKKjjjKKKDDDDDKKKYGGHHHK",
    ".KHHHGGGKKKKKKKKKjjjjjKKKKKKKKKKKjjjjjKKKKKKKKKGGGHHHK.",
    "..KOHHHHGGGKKKYYYYYYYjjjjKKKKKjjjjYYYYYYYKKKGGGHHHHOHK.",
    "..KHOOHHHHHHGGGGGGGGGYYYYYYYYYYYYYGGGGGGGGGHHHHHHOOHK..",
    "...KHOGYYHHHHHHHHHHHHGGGGGGGGGGGGGHHHHHHHHHHHHGGOOOHK..",
    "...KHOOGYYYYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGGGGGOOOHK...",
    "....KHOOGYYYYYYYYYYYYHHHHHHHHHHHHHGGGGGGGGGGGGOOOHHK...",
    "....KHOOGGYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGOOOOHK....",
    ".....KHOOGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGOOOOOHHK....",
    ".....KHHOOOGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOOOOOHHK.....",
    "......KHHHOOOGGGGYYYYYYYYYYYYYYYYYYGGGOOOOOOOHHHK......",
    ".......KKHHHOOOGGGGGGGGGGGGGGGGGGGGGOOOOOOOHHHKK.......",
    ".........KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK.........",
    "...........KKHHHOOOOOOOOOOOOOOOOOOOOOOOHHHKK...........",
    ".............KKHHHHHHHHHHHHHHHHHHHHHHHHHKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const spark = { x: -8, y: 12, rows: [
    ".........M.......",
    "........MMM......",
    "........MMMM.....",
    ".......MMRMM.....",
    ".......MMRRMM....",
    "....M.MMRRRMM....",
    "...MMMMMRRRRMM...",
    "..MMMMMRRRRRMM...",
    "..MMMMMRRRRRRMM..",
    ".MMMMMRRRRoRRMM..",
    ".MMMMMRRRRoRRRMM.",
    "MMRRMRRRRoooRRMM.",
    "MMRRRRRRRoooRRMM.",
    "MMRRRooRooooRRRMM",
    ".MMRRoooYoooRRRMM",
    ".MMRRooYYYoooRRMM",
    ".MMRRoYYYYYooRRMM",
    ".MMRRoYYYYYoRRMM.",
    "..MMRRYYYYYoRRM..",
    "...MMRRYYYoRRMM..",
    "...MMMRRYoRRMM...",
    "....MMMMMMMMM....",
    ".....MMMMMMM.....",
    "........MMM......"
  ] };

  const blaze = { x: 7, y: -1, rows: [
    ".............H..........................",
    "............HMHH........................",
    "............HMMMH.......................",
    "............HMMMMHH.....................",
    ".............HMoMMMH....................",
    ".............HMoooMMHH..................",
    ".............HMMoooMMMH.................",
    ".............HMMoooooMMHH...............",
    "..............HMooooooMMMH..............",
    "..............HMMoooooooMMH.............",
    "..............HMMooGoooooMH.......H.....",
    ".............HMMoooGGooooMMH.....HMH....",
    ".............HMMooGGGGooooMH....HMMH....",
    "..H.........HMMoooGGGGGoooMH....HMMMH...",
    ".HMHH......HMMMoooGGGGGoooMMH..HMMMMH...",
    ".HMMMH.....HMMoooGGGGGGGooMMH.HMMoMMH...",
    ".HMMMMH...HMMMoooGGGGGGGGooMHHMMooMMMH..",
    ".HMoMMMHHHMMMoooGGGGGGGGGooMHHMooooMMH..",
    ".HMoooMMMHMMooooGGGGGGYGGooMMMoooooMMH..",
    ".HMooooMMMMMooooGGGGGYYGGooMMoooooooMMH.",
    "HMMoooooMMMooooGGGGGGYYYGooooooooGooMMH.",
    "HMooooooooMooooGGGGGYYYYGGooooooGGooMMH.",
    "HMooooGooooooooGGGGGYYYYYGooooGGGGoooMMH",
    "HMooooGGGoooooGGGGGYYYYYYGoooGGGGGoooMMH",
    "HMooooGGGGGoooGGGGGYYYYYYGooGGGGGGoooMMH",
    "HMMooooGGGGGGGGGGGYYYYYYYYGGGGGGGGooMMH.",
    ".HMooooGGGGYGGGGGGYYYWYYYYGGGGGGGoooMMH.",
    ".HMMoooGGGGYYYGGGYYYWWYYYYGGGGGGGoooMMH.",
    "..HMMooGGGGGYYYYGYYYWWWYYYYGGGGGGooMMH..",
    "...HMooGGGGGYYYYYYYWWWWYYYYGGGGGGooMMH..",
    "...HMMooGGGGGYYYYYYWWWWYYYYYGGGGGoMMMH..",
    "....HMooGGGGGYYYYYWWWWWYYYYYGGGGooMMH...",
    "....HMMoGGGGGYYYYWWWWWWWYYYGGGGooMMMH...",
    ".....HMMoGGGGGYYYWWWWWWWYYGGGGooMMMH....",
    "......HMMooGGGYYWWWWWWWYYGGGooMMMMH.....",
    ".......HMMooGGGGYWWWWWYYGGGooMMMHH......",
    "........HHMMooGGGGGWWYYGGGooMMMH........",
    "..........HMMoooooooooooooMMMMH.........",
    "...........HMMMMMMMMMMMMMMMMHH..........",
    "............HHMMMMMMMHHHHHHH............",
    "..............HHHHHHH..................."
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
    const k = (t + 38) % 72;
    const merge = pulse(k, 26, 37, 52, 64);
    paint(brazier);
    for (let i = 0; i < 3; i++) {
      const s = pulse(k, 3 + i * 8, 10 + i * 8, 30, 37);
      if (s > 0) stretch(spark, 0, 33, 1, s, 26 + Math.round((i - 1) * 15 * (1 - merge)), 0);
    }
    if (merge > 0) {
      const shift = Math.round(2 * Math.sin(t * .65));
      stretch(blaze, 26, 36, .5 + .5 * merge, merge, shift);
    }
    for (const [base,start] of [[10,33],[36,36],[18,43],[42,47]]) {
      const age = k - start;
      if (age >= 0 && age < 12) {
        const x = base + Math.round(Math.sin(age * .5) * 4);
        disk(x, 19 - 2 * age, 2, "o");
        disk(x, 18 - 2 * age, 1, "Y");
      }
    }
    return canvas;
  };
})();
return streak_16bit;
},
function(){
const cuttrack_16bit = (() => {
  // 音声を切り出す　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", L: "#adec55",
    Q: "#0b5263", a: "#202e63", d: "#64ceff", n: "#bcf4ff"
  };

  const strip = { x: -2, y: 4, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK...",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK..",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK.",
    "KKKDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBDDKKK",
    "KKKBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBDKKK",
    "KKKBBBaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaBBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBQQQQQBQQQQQQQQQBQQQQQQQQQBQQQQQQQQQBQQQQQQQQQBQQQBDKKK",
    "KKKBBQQQQQBQQQQQQQQQBQQQQQQQQQBQQQQQQQQQBQQQQQQQQQBQQQBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBDKKK",
    "KKKBBBaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaBBDKKK",
    "KKKDBBBaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaBBDDKKK",
    "KKKKDBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDDKKKK",
    ".KKKKDBSSSSSSBBBBBBBBBBSSSSSSBBBBBBBBBBSSSSSSBBBBBBBDDKKKK.",
    "..KKKKDSSSSSSBBBBBBBBBBSSSSSSBBBBBBBBBBSSSSSSBBBBBBDDKKKK..",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const grip = { x: -5, y: 2, rows: [
    "....KKK....",
    "...KOOOK...",
    "..KOYYYOK..",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHFFFGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHJJJJJHK.",
    "KHYYYYYYYHK",
    "KHYYYYYYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYJYJYYHK",
    "KHYYYYYYYHK",
    "KHYYYYYYYHK",
    ".KHHHHHHHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHGGGGOHK.",
    ".KHOGGOOHK.",
    "..KHOOOHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const headmark = { x: -5, y: 0, rows: [
    ".KKKKKKKKK.",
    "KBBBBBBBBBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    ".KBWWWWWBK.",
    "..KBWWWWK..",
    "..KBWWWBK..",
    "...KBWBK...",
    "....KBK....",
    ".....K....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 66;
    const trim = pulse(t, 3, 18, 50, 62);
    const left = Math.round(3 + trim * 11), right = Math.round(51 - trim * 11);
    paint(strip);
    const heights = [2,4,7,3,10,6,2,4,6,11,8,4,7,10,5,3,7,4,5,9,3,5,2];
    for (let i = 0; i < heights.length; i++) {
      const x = 5 + i * 2, h = heights[i];
      const inside = x > left && x < right && t >= 18 && t < 54;
      stroke(x, 23 - h, x, 23 + h, 1, inside ? "L" : "d");
      dot(x, 23 - h, inside ? "Y" : "n");
    }
    if (t >= 19 && t <= 50) {
      const x = 15 + Math.round(24 * (t - 19) / 31);
      stroke(x, 6, x, 35, 2, "W");
      paint(headmark, x, 0);
    }
    paint(grip, left);
    paint(grip, right);
    return canvas;
  };
})();
return cuttrack_16bit;
}
]);
