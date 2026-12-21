window.pixelBatch("811-16bit",[
function(){
const mouse_16bit = (() => {
  // ネズミ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#666071", S: "#9b94a3",
    A: "#aeadbd", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", m: "#981859", p: "#ff90b5",
    u: "#ffcedc"
  };

  const tail = { x: -1, y: 16, rows: [
    ".......KKK...............",
    "......KppMK..............",
    "......KppMK..............",
    "......KppMK..............",
    "......KpppMK.............",
    "......KMppMK.............",
    ".......KppMK.............",
    "......KpppMK.............",
    ".....KpppMMK.............",
    "....KpppMMK..............",
    "...KpppMMK...............",
    "..KpupMMK................",
    ".KppuMMK.................",
    ".KpuMMK..................",
    ".KpuMK...................",
    ".KupMK...................",
    "KpupMK...................",
    "KppMMK...................",
    "KppMK....................",
    "KppMK...............KKKK.",
    "KpppMK............KKpppMK",
    "KMpppMKK.......KKKpppppMK",
    ".KMppppMK...KKKppppppMMMK",
    "..KMppppMKKKpppppppMMMKK.",
    "...KMMpppMppppppMMMMKK...",
    "....KKMppppppMMMMKKK.....",
    "......KMpppMMMKKK........",
    ".......KMMMMKK...........",
    "........KKKK............."
  ] };

  const mouse = { x: 7, y: -1, rows: [
    "............KKKKK.............................",
    ".........KKKBBBBBKKK..........KKKKK...........",
    "........KBSSSSSSSBBBK......KKKBBBBBKKK........",
    ".......KSSSSSSSSSSSBBK....KSSSSSSSSSBBK.......",
    "......KSAAAAWWmmSSSSBBK..KSSSuuuuupSSBBK......",
    ".....KSAAAmWWWupmmmSSBBKKSAuuuuuuuuupSBBK.....",
    "....KSAAAWWWWuuuupmmSSBBSAuuuuuuuuuuupSBBK....",
    "....KSAAWWWWuuuuuupmmSBBSuuuuuuuuuuuuupSBK....",
    "...KSSAWWWuuuuuuuuupmSSBBuuuuuuuuuuuuuppBBK...",
    "...KSSAWWuuuuuuuuuuppmSBBuuuuuuuuuuuuuppBBK...",
    "...KSSAuuuuuuuuuuuuupmSBBuuuuuuuuuuuuuupBBDK..",
    "..KDSSmuuuuuuuuuuuuuppmBBDuBBuuuuuuuuuppmBDK..",
    "..KDSSmuuuuuuuuuuuuuppmBBDBSSBBBuuuuuuppmBDK..",
    "..KDSSmpuuuuuuuuuuupppmBBDAASSSSBBuuuuppmBDK..",
    "..KDSSmpuuuuuuuuuuupppmBBDAAAAAASSBuupppBBDK..",
    "..KDBSmppuuuuuuuuuppppmBBDAAAAAAAASBpppmBDK...",
    "...KBSSmppuuuuuuuppppmBBBAAAAAAAAAASBpmmBDK...",
    "...KDBSmppppuuuppppppmBBDAAAAAAAAAASSmmBDK....",
    "...KDBBSmpppppppppppmBBBDAAAAAAAAAAASBBDDK....",
    "....KDBBmmpppppppppmmBBDAASSSKKKKAAASSBDK.....",
    "....KDDBBmmpppppppmmBBDDSSSSKKKWWKAAASSBK.....",
    "...KSADDBBmmmpppmmmBBDDSSSSSKKKWWKSSSSSSBK....",
    "..KSSAADDBBBBmmmBBBBDDSSSSSSKKKKKKSSSSSSSBK...",
    "..KSAAAADDDDBBBBBDDDDSSSSSSSKKKKKKSSSSSSSSK...",
    ".KDSAAAAAADDDDDDDDDSSSSSSSSSKHHHHKSSSSSSSSBK..",
    ".KSSAAAAAAAADDDDDSSSSSSSSSSSSKKKKSSCCCCCCSSBK.",
    "KDSSSAAASSSSSAAASSSSSSSSSPPPSCCCCCCCCCCWWCSSK.",
    "KDSSSAACCCAAASAABSSSSSSPPPPPPPCCCCCCCWWWWWCSK.",
    "KDBSSACCCCCAAASAABBSSSSSSPPPCCCCCCCWWWWWWWCCBK",
    "KDBSSCCCCCCCAASSAABBSSSSSSCCCCCCCWWWWWWWWWWCCK",
    "KDDSAACCCCCAAAASAAABBBSSSCCCCCCWWWWWWWWWWWCCBK",
    ".KDBAAACCCAAAAASBSSSBBBBSSCCCCCCCCCWWWWWCCBBK.",
    ".KDDAAAAAAAAAAASBSSSSBBBBSSCCCCCCCCDDDDCCBBK..",
    "..KDBAAAAAAAAASSBSSSSCBBBBBSCCCCCCCCCCCBBKK...",
    "..KDDAAAAAAAAASBSSSSSCCCBBBBBCCCCCBBBBBBK.....",
    "...KDBAAAAAAASBBSSSSCCCCCCBBBBBBBBCpKKKK......",
    "....KDBBSSSSSBBSSSBCCCCCCCCCCCCCCCupmK........",
    ".....KKBBBppppppBBCCCCCCCCpppppppuupmK........",
    ".......KDpuuuuuppBCCCCCCCpuuuuuuppppmK........",
    ".......KmuuuuuuupmCCCCCCmuuuuuuuupmmK.........",
    ".......KmpuuuuuppmDDDKKKmpuuuuuuppmK..........",
    "........KmpppMppmmmmK...KmppppMppmK...........",
    ".........KmmmMmmKKKK.....KmmmmMmmK............",
    "..........KKKKKK..........KKKKKKK............."
  ] };

  const nose = { x: 46, y: 22, rows: [
    "...KKK...",
    "..KpppK..",
    ".KuuuppK.",
    "KMuuuppMK",
    "KMuuuppMK",
    "KMMpppMMK",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const sniff = Math.round(Math.sin(7 * a) * pulse(t, 4, 9, 29, 38));
    bend(tail, (j, y) => (42 - y) * .1 * Math.sin(a + y * .13));
    paint(mouse);
    for (let j = 0; j < 3; j++) {
      stroke(45, 27 + sniff, 32 + j, 27 + (j - 1) * 4 - sniff, 1, "B");
    }
    paint(nose, 0, sniff);
    return canvas;
  };
})();
return mouse_16bit;
},
function(){
const squirrel_plain_16bit = (() => {
  // リス　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#ae4b26", O: "#d96f2c", T: "#f3a444",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const plume = { x: -1, y: 1, rows: [
    ".................KKK..........",
    ".............KKKKjjjKK........",
    "..........KKKjjjHHHjjjKK......",
    ".........KjjjHHHHHHHHjjjKK....",
    "........KjjHHHHHOOOHHHHjjjK...",
    ".......KjjHHOOIIIIIIOHHHHjK...",
    "......KjjHOOOOIIIIIIOOOHHHjK..",
    "......KjHOOOTTOOOOOOJJJJJHjK..",
    ".....KjjHOOTTTOOJJJJJJJJJHHjK.",
    "....KjjHOOTTTOJJJJJJJJJJJHHjK.",
    "...KjjHOOTTTOJJJJJJJJJJJTJHHjK",
    "...KjHOOTTTOHjHHJJTJJJJTTJHHjK",
    "...KjHOOTTJJjHHJJTTJJJTTJJHHjK",
    "..KjjOOOOOJjjHHJTTTTTTTTJJHjK.",
    "..KjOOOOOOHjHHHTTTTTTTTTJHHjK.",
    "..KjOOOOOHjKHHHJTTTTTTTJHHjjK.",
    "..KjOOOOOHjKjHHJJTTTTTTJHHjK..",
    ".KjjOOOOOHjjjHHJJJTTTJJHHjjK..",
    ".KjHOOOOOHHjKjHHHHJJJJHHHjK...",
    ".KjHOOOOOHHjKjHHHHHHHHHHjjK...",
    ".KjHOOOOJHHjKKjHHHHHHHjjKK....",
    "KjjOOOOOJHHjjKKKjHHHjjKK......",
    "KjHOOOOOJJHHjK..KKjjKK........",
    "KjHOOOOOJJHHjKK...KK..........",
    "KjHOOOOOOJHHjjjK..............",
    ".KjOOOOOOJHHHHjjKK............",
    ".KjOOOOOOOJHHHHHjjK...........",
    ".KjHOOOOOOJHHHHHHjjKK.........",
    ".KjjHHOOOOOJHHHHHHHjjK........",
    ".KjjHHHOOOOOHHHHHHHHHjK.......",
    ".KjjHHHJJOOOOHHHHHHHHHjK......",
    "..KjHHHHJJJOOOOHHHHHHHHjK.....",
    "..KjjHHHJJJJOOOOHHHHHHHHK.....",
    "..KjjHHHHJJJJJOOOHHHHHHHHK....",
    "...KjjHHHJJJJJJOOOHHHHHHHjK...",
    "....KjjHHHJJJJJJOOHHHHHHHHjK..",
    ".....KjjHHHJJJJJJHHHHHHHHHHK..",
    "......KjjHHHHJJJJJHHHHHHHHHjK.",
    ".......KjHHHHHHJJJJHHHHHHHjjK.",
    ".......KjjHHHHHHHJJHHHHHHHjK..",
    "........KjjHHHHHHHHJHHHHHjjK..",
    ".........KjjHHHHHHHHHHHHHjK...",
    "..........KjjHHHHHHHHHHHjjK...",
    "...........KjjjjHHHHHHHHjK....",
    "............KKKjjjjjHHHjjK....",
    "...............KKKKKKjjjK.....",
    ".....................KKK......"
  ] };

  const squirrel = { x: 13, y: 0, rows: [
    "..........K.....................K.......",
    ".........KHKK..................KHK......",
    ".........KHHHKK...............KHHK......",
    ".........KHJHHHKK.............KHJHK.....",
    ".........KHJJJHHHK...........KHJJHK.....",
    ".........KHJPJJJHK...........KHJJHK.....",
    ".........KHJPPJJJJK.KKKKK...KHJPJHK.....",
    ".........KHJPPPJJJKKOOOOOKKKHJPPJHHK....",
    ".........KHHJPPPJOOJJTTTTOOOHJPPJHHK....",
    ".........KHHJPPOJJJJTTTTTTTTOOPPJHHK....",
    ".........KHHJPJJJJTTTTTTTTTTTTOPJHHK....",
    "..........KHHJJJJJTIIITTTTTTTTTOHHK.....",
    "...........KOJJJJIIIIITTTTTTTTTTOHK.....",
    "..........KHJJJJJIIITTTTTTTTTTTTOHK.....",
    ".........KHJJJJTTTTTTTKKKKTTTTTTTOHK....",
    ".........KHOTTTTTTTTTKKKWWKTTTTTTOHK....",
    ".........KOOTTTTTTTTTKKKWWKTTTTTTOOK....",
    "........KHOOOTTTTTTTTKKKKKKTTTTTOOOHK...",
    "........KHOOOTTTTTTTTKKKKKKIFFFFFOOHK...",
    "........KHOOOOTTTTTTTKKKKKKFFFFFFFJJJK..",
    "........KHOOOOOTTTTIIKHHHHKFFFFFFIIKKKK.",
    "........KHHOOOOOOTIIIIKKKKFFFFFFHIKKKKKK",
    ".........KHOOOOOOPPPIIFFFFFFFFFFFIIKKKFK",
    ".........KHHOOOPPPPPPPFFFFFFFFFFFFHHHFFK",
    ".........KHHOOOOIPPPIIFFFFFFFFFFFHFFFFFK",
    ".........KKHHOOOIIIIIIIFFFFHHFFHHFFFFFIK",
    "........KJOOHHOOOIIIIIIIFFFFFHHFFFFFFIK.",
    ".......KOTTTHHHOOOIIIIIIIFFFFFFFFFFFIK..",
    "......KOTTTTTTHHHOOIIIIIIIIIFFFFFIIIK...",
    ".....KOTTTTTTTTHHHHHOIIIIIIIIIIIIIKK....",
    "....KJOTTTTTTTTTIHHHHHHHHIIIIIKKKK......",
    "....KOOTTTTTTTTTIIFFHHHHHFFFFK..........",
    "...KJOOTTTTTTTTIIIFFFFFFFFFFFIK.........",
    "...KOOOTTTTTTTTIIIFFFFFFFFFFFIK.........",
    "...KOOOOOOOOJTTIIFFFFFFFFFFFFFK.........",
    "..KHOOOTTTOOOOJJIFFFFFFFFFFFFFIK........",
    "..KOOTTTTTTTOOOOJFFFFFFFFFFFFFIK........",
    "..KOTTTTTTTTTOOOJJFFFFFFFFFFFFIK........",
    ".KOOTTTTTTTTTOOOOJHFFFFFFFFFFFIK........",
    ".KOOTTTTTTTTTOOOOJJFFFFFFFFFFIIK........",
    ".KOOOTTTTTTTOOOOOJJFFFFFFFFFFIK.........",
    "KHOOOOOTTTOOOOOOOJJHFFFFFFFFFIK.........",
    "KHOOOOOOOOOOOOOOOJJHFFFFFFFFIIK.........",
    "KHJOOOOOOOOOOOOOJJJHFFFFFFFFIK..........",
    ".KHOOOOOOOOOOOOOJJHIFFFFFFFIIK..........",
    ".KHJJOOOOOOOOOJJJJHIIIFFFIIIJJK.........",
    ".KHHJJJOOOOOJJJJJHHIIIIIIIIOOJJK........",
    "..KHHJJJJJJJJJJJJJJJJJIIIIOOOOJHK.......",
    "...KHHHHJIIIIIIIIIIIIIJIOOOOOJJHK.......",
    "....KKHHOOOOOOOOOOOOOOJHJJJJJJHK........",
    "......KHJOOOOOOOOOjOOJJHHHHHHHK.........",
    ".......KHJJJJJJJJJjJJJHKKKKKKK..........",
    "........KHHHHHHHHHjHHHK.................",
    ".........KKKKKKKKKKKKK.................."
  ] };

  const paws = { x: 23, y: 28, rows: [
    ".....KKK................",
    ".KKKKHHHKK......KKK.....",
    "KHHHHOOOHHK..KKKJJJKK...",
    "KHOOOOOOOOHKKOOOOOOOJK..",
    "KHOOOOOOOOOHHOOOOOOOJJK.",
    "KHOOOOOOOOOOHHHOOOOOOJK.",
    ".KHOOOOOOOOOTTTTTOOOOJHK",
    ".KHOOOOOOOOTIIITTTOOOJHK",
    ".KHOOOOOOOHIIIIHHHHOJJHK",
    ".KHHHOOOOOHTIIITTTHOJHK.",
    "..KKHHHOOOHHTTTTTHHHHHK.",
    "....KKKHHHHHHHHHHHHHHK..",
    ".......KKKKKKHHHHHHKK...",
    ".............KKKKKK....."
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const hold = pulse(t, 12, 22, 34, 45);
    bend(plume, (j, y) => (43 - y) * .07 * Math.sin(a + .06 * y), -Math.round(1.4 * Math.sin(a)));
    paint(squirrel);
    tilt(paws, 27, 32, -.27 * hold, -Math.round(2 * hold), 0);
    return canvas;
  };
})();
return squirrel_plain_16bit;
},
function(){
const deer_16bit = (() => {
  // シカ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#653728",
    J: "#984e2f", O: "#c87738", T: "#d9934a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const deer = { x: -1, y: -1, rows: [
    ".................................................KKK......",
    "................................................KTHHK.....",
    "........................KKK.....................KTHHK.....",
    ".......................KTHHK..KKK...............KTHHK.....",
    ".......................KTHHK.KTHHK.........KKK..KTHHK.....",
    "...................KKK.KHTHHKKTHHK........KTHHK.KTHHK.....",
    "..................KTHHKKHTHHKKTHHK........KTHHK.KTHHK.KKK.",
    "..................KHTTHHKTHHKKTHHK........KHTHHKKTHHKKTHHK",
    "..................KHHHTTHTHHKKTHHK........KHTHHKKTHHTTHHHK",
    "...................KHHHHTTTHHTHHHK.........KTHHKTHTTHHHHHK",
    "....................KKHHHHTHHTHHHK.........KHTHTTTHHHHHHK.",
    "......................KKHHTHHTHHK....KKKKKKKHTTHHHHHHHKK..",
    "........................KKHTTTHHK.KKKOTTTTTKTTHHHHHHKKK...",
    ".........................KHHHTTHKKOOTTTTFFTTTHHHHKKKKKHK..",
    "..........................KHHHHTTOOTTTTTFFFFTTHHK.KKHHHK..",
    "...........................KKHHHOOTTTTTTFFFFTTTHKKHHHPHK..",
    ".............................KHOOTTTTTTTFFFFTTTTHHHPPHHK..",
    ".............................KOOOTTTTTTTFFFFTTTTOPPPPHHK..",
    "............................KHOOTTTTTTTTTFFFTTTTTHPPHHK...",
    "............................KHOOTTTTTTTTTFFFTTTTTHPHHK....",
    "...........................KHOOOTTTTTTTTTFFFTTTTTOHHHK....",
    "...........................KHOOOOTTTTTTTTFFIFFFFFOHHK.....",
    ".KKK.......................KHOOOOTTTTTTTIFFFFFFFFFKKKK....",
    "KHHHKKK....................KHHOOOOTTTTTIFFFFFFFFFKKKKKK...",
    "KHHFHHHKK.......KKKKKKKKKK.KHHOOPPPTTTIFFFFFFFFFKKKKKKKK..",
    ".KHFFFHHHK..KKKKOOOOOOOJJHKKKHPPPPPPPIIFFFFFFFFFFKKKKKK...",
    ".KHHFFFFHHKKOOOOOOOOOOOOOOOJJHHOPPPOOIIFFFFFFFFFFFKKKFK...",
    "..KHFFFFFOOOOOOOOOFFFOOOOOOOOHHHOOOOOIIIFFFFFFFFHHFFFIK...",
    "..KHHFFFOOOOOOOOOFFFFFOOOOOOOHHHHOOOOOIIIFFFFFHHFFFFIK....",
    "...KHHFOOOOOFFFOOOFFFOOOFFFOHOOHHHOOOOOIIIIIFFFFFIIIK.....",
    "....KHOOOOOFFFFFOOOOOOOFFFFFHOOOOHHHHOOOIIIIIIIIIIIK......",
    ".....KOOOOTTTFFOOOOOOOOOFFFHOOOOOOHHHHHHHHHIIIIIKKK.......",
    "....KJOOOTTTTTOOOOOOOOFOOOOHOOOOOOOIIHHHHHHKKKKK..........",
    "....KJJOOOTTTHHOFFFOOFFFOOOOHOOOOOOIIFFFFFHK..............",
    "....KJJHOOOOOOHFFFFFOOFOOOOOOHOOOOOIIFFFFHK...............",
    "....KHJHHOOOOOHOFFFOOOOOOOOOOOHOOOOIIFFFFHK...............",
    ".....KJJHOIIOOHOOOOOOOOOOOOJJJJIIOOOIIIIHHK...............",
    ".....KHJHOOIIIIIOOOOOOOJJJJIIIIIHHOOOIIIHK................",
    "......KHHOOOIIIIIIIIJJJIIIIIIIIIJHHOOIIHHK................",
    ".......KHHOOOIIIIIIIIIIIIIIIIIIJJHHHOOIHHK................",
    "........KHOOOHIIIIIIIIIIIIIIIIIHHHHHOOOHHK................",
    "........KHOOHHHIIIIIIIIIIIIIIIHHHHHHOOOHHK................",
    ".......KHOOOHKKKKIIIIIIIHHHHHHHHHHKKKOOHHK................",
    ".......KHOOOHK..KHHHHHHHHHKKKKKHHHK.KOOHHK................",
    "......KHOOOOHK..KHHHHKKKKK....KHHHK.KOOOHK................",
    ".....KHHOOOOHK..KHHHHK........KHHHK.KOOOHHK...............",
    ".....KHOOOOOHK..KHHHHHK.......KHHHK.KOOOHHK...............",
    ".....KHOOOOOHK..KHHHHHK.......KHHHK.KOOOHHK...............",
    ".....KHOOOOHHK..KHHHHHK.......KHHHK.KOOOHHK...............",
    ".....KHHOOOHHK..KHHHHHK.......KHHHK.KOOOHHK...............",
    "......KHOOOHHK..KKKKKKKK......KKKKK.KOOOHHKK..............",
    "......KKKKKKKK..KKKKKKKK......KKKKK.KKKKKKKKK.............",
    "......KKKKKKKK..KKKKKKKK......KKKKK.KKKKKKKKK.............",
    "......KKKKKKKK..KKKKKKKK......KKKKK.KKKKKKKKK.............",
    "......KKKKKKKK...KKKKKK........KKK..KKKKKKKKK.............",
    ".......KKKKKK........................KKKKKKK.............."
  ] };

  const ear = { x: 16, y: 11, rows: [
    ".....KKKKK.........",
    ".KKKKHHHHHKKK......",
    "KHHHHOOOOHHHHKKK...",
    ".KOOOOOOOOOHHHHHKK.",
    ".KHOOPPOOOOOOOHHHHK",
    "..KHOOPPPPPOOOOOHK.",
    "..KHOOOPPPPPPPOHHK.",
    "...KHOOOPPPPPPOHK..",
    "...KHHOOOPPPPOHHK..",
    "....KHHHOOOOOOHK...",
    ".....KKHHHHOOHHK...",
    ".......KKKKHHHK....",
    "...........KKK....."
  ] };

  const eye = { x: 34, y: 16, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KKKKKK",
    "KHHHHK",
    ".KKKK."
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
    const t = frame % 72;
    const perk = pulse(t, 12, 16, 17, 24) + pulse(t, 27, 30, 31, 38);
    paint(deer);
    tilt(ear, 30, 17, .37 * perk);
    if (t === 41 || t === 42 || t === 62 || t === 63) {
      stroke(34, 20, 38, 21, 2, "K");
    } else paint(eye);
    return canvas;
  };
})();
return deer_16bit;
},
function(){
const bear_16bit = (() => {
  // クマ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", j: "#391f24", H: "#552b21", J: "#7d4026",
    O: "#9c5c36", T: "#cb8650", I: "#ffd392"
  };

  const paws = { x: 2, y: 28, rows: [
    "...KKKKKK....................................",
    "..KHHHHHHK...............KKKKK...............",
    ".KHJJJJJHHK.............KHHHHHK..............",
    "KjJJJJJJJHjK...........KHJJJJHHK.....KK......",
    "KjJJJJJJJHjK....K.....KjJJJJJJHjK...KHHK.....",
    "KjJJJJJJJHjK...KHK....KjJJJJJJHjK..KHHHHK....",
    "KjJJJJJJJHjK..KHHHK...KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHjK...",
    "KjJJJJJJJHjK.KjHHHjK..KjJJJJJJHjK.KjHHHHHHK..",
    "KjJJHHHHJHjK.KjHHHHK..KjJJHHHHHjK.KjHHHHHHHK.",
    "KjJHOOOOHHjK.KjHHHHHK.KjJHOOOOHjK.KjHHHHHHHHK",
    "KjHJJJJJHHjK.KHHHHHHHKKjHJJJJJHHK..KHHHHHHHHK",
    "KjJJJJJJJHjK.KHHHHHHHKKjJJJJJJJHjK..KHHHHHHK.",
    "KjHJJJJJHIjK..KHHHHHK.KjHJJJJJHIjK...KHHHHK..",
    ".KjHJJIIHIK....KHHHK...KjHJIIHHIK.....KKKK...",
    "..KjHHIIjK......KKK.....KjHIIHjK.............",
    "...KjjjjK................KjjjjK..............",
    "....KKKK..................KKKK..............."
  ] };

  const bear = { x: -1, y: 0, rows: [
    ".........................................KKKKKK.......",
    ".......................................KKJJJJJHKK.....",
    ".....................KKKKKK...........KJJOOOJJJJHK....",
    "...................KKJJJJJHKK.....KKKKJOOOOOOOJJJHK...",
    "..................KJJOOOJJJJHK.KKKJJJJJOOOOOOOJJJJHK..",
    ".................KJOOOOOOOJJJHKJJJJJOOOJJJOjjjOJJJHHK.",
    "................KJJOOOOjjjJJJJJJJJOTTTOOOJJJjjjjJJHHK.",
    "............KKKKJJOOOjjjjjjJJJJOOTTTTTOOOOOJJJjjjJJHK.",
    "..........KKJJJJJJJOjjjjHHJJJOOTTTTTOOOOOOOOOJJjjJHHjK",
    "........KKJJJJJJJJJOjjjHHJJJOTTTTTOOOOOOOOOOOOJJjjHHjK",
    ".......KJJJJJOOOjJJjjjHHJJJJOTTTOOOOOOOOOOOOOOJJJjHHjK",
    "......KJJJJOOOOOjJJjjHHjJJJOOOOOOOOOOOJJJJOOOOOJJjHHK.",
    ".....KJJJJOOOOOOjJJjjHHJJJOOOOOOOOJJJJJJJJJJJKKKJJHjK.",
    "....KJJJJOOOOOOOOHJJjHHJJOOOOOOKKKJJJJJJJJJJKKWWKJHjK.",
    "...KJJJOOOOOOOOOOjHJjjHJJOOOOOKKWWKJJJJJJJJJKKWWKJHK..",
    "..KHJJOOOOOOOOJJJjjHHjJJOOOOJJKKWWKJJJJJJJJJKKKKKJJjK.",
    "..KJJJOOOOOOOJJJJJjjHjJOOJJJJJKKKKKJJJJJJJJJKHHHKJJjK.",
    ".KHJJOOOOJOOOJJJJJHjjHJJJJJJJJKHHHKJJJJJJJJJJKKKJJJHK.",
    ".KJJJOOOJJJOJJJJJJHHjHHJJJJJJJJKKKJJJJJJJJJJJJJJJJJHjK",
    ".KJJJOOOJJJJJJJJJHHHjHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJHjK",
    "KHJJJOOJJJJJJJJJJHHHjHHHHHHJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    "KHJJOOJJJJJJJJJJJHHHjHHHHHJJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    "KHJJOJJJJJJJJJJJJHHHjjHHHHJJJPPPPPJJJJJJJJJJJJJJJJHjjK",
    "KHHJJJJJJJJJJJJJJHHHHHHHHHJJJPPPPPJJJJJJJJJJJJJJJHHjK.",
    "KHHJJJJJJHHJJJJJJjHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJHHjK.",
    "KjHHJJJJHHHHHJJJJJHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJHHHjK.",
    "KjHHJJJJHHHHHHHJJJHHHHHHHHHHHHHJJJJJJJJJJJJJJJJHHHjK..",
    ".KHHHJJHHHHHHHHJJJHHHHjjHHHHHJJJJJJJJJJJJJJJJJHHHjjK..",
    ".KjHHHHHHHHHHHHHJJjHHHHjHHHHHJJJJJJJJJJJJJJJHHHHHjK...",
    ".KjHHHHHHHHHHHHHJJJHHHHjjHHHJJHJJJJJJJJJJJHHHHHHjjK...",
    "..KjHHHHHHHHHHHHHJJjHHHHjjHJJJJJJJJJJJJHHHHHHHHjjK....",
    "..KjjHHHHHHHHHHHHJJJjHHHHjjJJJJJJJJJHHHHHHHHHHjjK.....",
    "...KjjHHHHHHHHHHHJJJJJHHHHJJJJJJJJJHHHHHHHHHjjKK......",
    "....KjjHHHHHHHHHHHJJJJJJHJJJJJJJJJHHHHHHHHjjjK........",
    ".....KjjjHHHHHHHHHJJJJJjHHHJJJJJJjHHHHHjjjjKK.........",
    "......KjjjHHHHHHHHJJJJHjjjHHHHJJHHjjjjjjKKK...........",
    ".......KjjjjjHHHHHHHJHHHjjjjjHHHHHjjjjjK..............",
    "........KjjjjjjjjHHHHHHHjjjjjjjjjjjjjKK...............",
    ".........KKjjjjjjjjjjjjjjjjjjjjjjjKKK.................",
    "...........KKKjjjjjjjjjjjjjjjKKKKK....................",
    "..............KKKKjjjjjjjKKKK.........................",
    "..................KKKKKKK............................."
  ] };

  const muzzle = { x: 30, y: 16, rows: [
    "..........HHHHHHHH.......",
    ".......HHHTTBBBBBDHH.....",
    ".....HHTTTBBBBBBBBBDH....",
    "....HTTTIBBBBBBBBBBBDH...",
    "...HTTTIIBBBBBBBBBBBDKH..",
    "..HTTTTIIBBBBBBBBBBBDKH..",
    ".HHTTTIIIKBBBBBBBBBDKKIH.",
    ".HTTTTIIIIKKBBBBBDKKKIIH.",
    "HHTTTTIIIIIKKKKKKKKKIIIHH",
    "HHTTTTTIIIIIIIKKKIIIIITHH",
    "HHHTTTTIIIIIIHHHIIIIIIHHH",
    ".HHTTTTTIIIHHIIIHHIIITHH.",
    ".HHHTTTTTTIIIIIIIIITTHHH.",
    "..HHHTTTTTTTIIIIITTTHHH..",
    "...HHHHTTTTTTTTTTTHHHH...",
    "....HHHHHHTTTTTHHHHHH....",
    ".....HHHHHHHHHHHHHHH.....",
    ".......HHHHHHHHHHH.......",
    "..........HHHHH.........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lift = Math.sin(t * Math.PI / 15);
    const nose = pulse(t, 14, 19, 22, 29) + pulse(t, 30, 33, 35, 42);
    paint(paws);
    const h = Math.round(lift);
    paint(bear, 0, h);
    paint(muzzle, 1, 2 + h - Math.round(2 * nose));
    return canvas;
  };
})();
return bear_16bit;
},
function(){
const wolf_16bit = (() => {
  // オオカミ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#495579", S: "#707f9e",
    A: "#9cb9d0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", p: "#ff90b5"
  };

  const tail = { x: -3, y: 22, rows: [
    "...........KKKKKKKKK.",
    "..........KDDDDDDDDDK",
    ".........KDDBBBBBBBDK",
    "........KDDBBBBBBBBDK",
    "........KDBBSSSSSBBDK",
    ".......KDDBSSSSSSBDK.",
    "......KDDBBSSSSSBBDK.",
    ".....KDDBBSSSSSSBBDK.",
    ".....KDDBBSSSSSSBBDK.",
    ".....KDDBSSSSSSBBBDK.",
    "......KDDSSSSSSBBDK..",
    "......KDDBSSSSBBBDK..",
    "......KDDBSBBSBBBDK..",
    ".....KDDDBBBSSBBDK...",
    "....KDDDBBCBSBBBDK...",
    "...KDDBBBCCBSCBDDK...",
    "..KDDBBBCCBCCCDDK....",
    ".KDDBBBBCCCCCDDDK....",
    "..KDDDBCCCCCCDDK.....",
    "..KDDBCCCCCCDDK......",
    "..KDBCCCCBDDKK.......",
    ".KDBBBDDDDDK.........",
    "KDDDDDKKKKK..........",
    ".KKKKK..............."
  ] };

  const wolf = { x: 8, y: -1, rows: [
    "................KK................................",
    "...............KDDKKK...................KK........",
    "...............KDDDDDKK................KDDKK......",
    "...............KDDBDDDDK..............KDDDDDK.....",
    "................KDBBDDDDK............KDDDBDDK.....",
    "................KDBBBDDDDK..........KDDDBBDDK.....",
    "................KDBBpBDDDDK.........KDDBBBDDK.....",
    "................KDDBppBDDDK........KDDBBpBDDK.....",
    "................KDDBpppBDDDK....KKKDDBBppBDDK.....",
    ".................KDBppppBDDDKKKKDDDDBBBppBDDK.....",
    ".................KDBBpppBBDDSSAAADBBBBpppBDK......",
    ".................KDBBppppBSSAAAAAAAASBpppDDK......",
    ".................KDBBpppppAAAAAAAAAAAApppDDK......",
    ".................KDBBpppAAAAAAAAAAAAASpppDDK......",
    "..................KDBppSSAAAAAAAAAAAASSSpDDK......",
    "..................KDSSSSSSSAAAAAAAAASSSSSDDK......",
    ".................KKDSSSSSSSSSAAAAAASSSSSBDDK......",
    "................KDDSSSSSSSSSSSSAAAASSSSSBBDDK.....",
    "...............KDDBSSSSSSSSSSSSSSASCSSSBBBBDDK....",
    "..............KDDBSSSSSSSSSSSSSSSCCCCCSBBBBBDDK...",
    "..............KDBBSSSSSSSSSSSSSSCCCWWCCWWWCDDKK...",
    ".............KDBBSSSSCCCSSSSSSSCCCWWWWWWWWWWKKKK..",
    "............KDDBBSSCCCCCCCCSSCCCCWWWWWWWWWWKKKKKK.",
    "..........KKDDBBSCCCCCCCCCCCCCCCCWWWWWWWWWKKKKKKKK",
    "........KKDDDBBCCCCCCCCWWWWCCCCCWCWWWWWWWWWKKKKKK.",
    "......KKDDDDDCCCCCCCCCCCWWWWWWWWWCWWWWWWWWWWKKKCK.",
    "....KKDDSSDDDADDBBCCCCCCCCWWWWWWWCCWWWWWWWWWWWCCK.",
    "...KDDSSSAAAADDBBBBBBCCCCCCWWWWWWWCCDDDWWWWWWCCK..",
    "...KBBSAAAAASDBBBBBBCCCCCCCCCWWWWWWCCCCDDDDCCCK...",
    "..KDBAAAAASSDBBBBDDCCCCCCCCCCCCWWWWWCCCCCCCCCK....",
    "..KBAAAAASSDDDDDDDCCCCDBBBCCCCCCCCCCCCCCCCCKK.....",
    "..KBBSSSSSSSSSSSDDBBDDDDDBBBCCCCCCCCCCCCDDK.......",
    ".KDBSSSSSSSSSSSSDBDDDDSCDDDBBBCCCCCCDDKKKK........",
    ".KDBSSSSSSSSSSSDDDDDSCCCCWWDDDDDWWWCCCK...........",
    ".KBSSSSBBSSSSSSDDDSSCCCCCCWWWWWWWWCCCK............",
    "KDBSSSSSBBBCCCCDCCCCCCCCCCCWWWWWWWCCK.............",
    "KDDDBBBBBBBBCCCCCCCCCCCCCCCCCWWWWCCCK.............",
    ".KDDDDBBBBBBBCCCCCCCCCCCDDCCCCWWWCCDK.............",
    "..KKDBBBBDDDBBCCCCCCCDDDDDDCCCCWCCCDK.............",
    "...KDBBBBDDDDDDCCDDDDDDDDDDDCCCCCCDDK.............",
    "..KDDBBBDDDDDDDDDDDDKKKDDDDDBCCCCDDDK.............",
    "..KDDBBBDDDDDDDDKKKK..KDDDDDDBCCCDDK..............",
    "..KDBBBDDDDDDDDK......KDDDDDKBBCBDDK..............",
    "..KDBBBDKDDDDDDK......KDDDDDKBBBBDDK..............",
    ".KDDBBBDKKDDDDDDK.....KDDDDDKBBBBDDK..............",
    ".KDBBBBBDKDDDDDDK.....KDDDDDKDBBBDDKK.............",
    ".KDAAAAADKDDBBBBDK....KDDBBBDDBBAAAAAK............",
    ".KAWWWWWADDBSSSBBDK...KDBSSBBDDAWWWWWAK...........",
    "KBCCCCCCABDBSSSBBDK...KDBSSBBDBCCCCCCABK..........",
    "KBCCCCCCABDDBBBBDDK...KDDBBBDDBCCCCCCABK..........",
    "KBACCCCAABDDDDDDDK.....KDDDDDKBACCCCAABK..........",
    ".KBAAAAABDDKKKKKK.......KKKKKKDBAAAAABDK..........",
    "..KBBBBBKKK...................KKBBBBBKK...........",
    "...KKKKK........................KKKKK............."
  ] };

  const gaze = { x: 30, y: 12, rows: [
    "DDD................DD",
    "DDDDDDDK.........DDDD",
    "..DDDDDDDD.....DDDDD.",
    "...KGWDDDD.....DDDGK.",
    "..KGGWWKKYK....KGGGK.",
    "..KGGGKKKGK....KGGGK.",
    "..KGGGKKKGK.....KGK..",
    "...KGGGKGK.......K...",
    "....KGGKK............",
    ".....KKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 68;
    const a = t * Math.PI / 34;
    bend(tail, (j, y) => Math.sin(2 * a - j * .09) * (y - 23) * .16);
    paint(wolf);
    const narrow = pulse(t, 15, 21, 26, 31);
    stretch(gaze, 39, 17, 1, 1 - .65 * narrow);
    return canvas;
  };
})();
return wolf_16bit;
},
function(){
const lion_16bit = (() => {
  // ライオン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733123", J: "#ab4822", O: "#d37624",
    T: "#eba139", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const tuft = { x: -3, y: 4, rows: [
    ".....K..............",
    "....KHK.............",
    "...KHJHK............",
    "...KHJJHK...........",
    "..KHJJJJHK..........",
    ".KHHJJJJHK..........",
    ".KHJJJJJJHK.........",
    "KHHJJJJJJHHK........",
    ".KHHJJJJJHHK........",
    ".KHHJJJJHHK.........",
    "..KHHJJJHHK.........",
    "...KHJJHHK..........",
    "...KHHHHHK..........",
    "...KHHHHHK..........",
    "...KHGGGHK..........",
    "...KHHGGHK..........",
    "....KHGGHK..........",
    "....KHGGHHK.........",
    "....KHGGHHK.........",
    "....KHGGHHK.........",
    ".....KGGGHK.........",
    ".....KHGGHHK........",
    ".....KHGGTHHKK......",
    ".....KHGGTTTHHKKK...",
    "......KHHTTTTTTHHKK.",
    "......KHHHHTTTTTTHHK",
    ".......KKHHHHHTTTHHK",
    ".........KKHHHHHHHHK",
    "...........KKKHHHHHK",
    "..............KKKKK."
  ] };

  const body = { x: 4, y: -1, rows: [
    "................................K....................",
    "...............................KjKK..................",
    "..............................KjjjjKK................",
    "....................KKKKK.....KjjHjjjKK..............",
    "...................KjjjjjKKKKKjjHHJHjjjKKK...........",
    "...................KjjjjjjjjjjjjHJJJJHjjjjKK.........",
    "...................KjHHHHHjjjjjHJJJOJJJHjjjjKKK......",
    "..................KjjHJJHHHHHHHJJJOOOOJJJOOOjjjKK....",
    "................KKOOOOOJJJJJHHJJJOOOOOGGGGGGGOjjjK...",
    ".............KKKGGGGGGGOJJOOOOOOOOOOOOGGGGHHHOOjjK...",
    "............KjjGGGGGGGGGOOOOOGGGGGOOOOGGGHHHHHOjK....",
    "............KjjGGGGGGGGGOOGGGGGGGGGGGOOOHHHHHHHHK....",
    "...........KjjGGGGGHHHGGGYYYYYGGYYGGGGGOOHHHHHHHK....",
    "...........KjjGGGGHHHHHGYYYYGGGGGGGGGGGGOOHHHHHHK....",
    "...........KjjGGGHHHHHGYYYGGGGGGGGGGGGGGGOOHHHHK.....",
    "..........KjjjHGGHHHHOGYGGGGGGGGGGGGGGGGGOOOHHHK.....",
    "..........KjjHHGGHHHHGGGGGGGGGGGGGGGGGGGGGOOHHjjKK...",
    "..........KjjHHHGGHHOGGGGGGGGGGGGGGGGGGGGGOOOHHjjjK..",
    ".........KjjHHHHHHOHGGGYGGGGGGGGGGGGGGGGGGGOOHHHjjjK.",
    ".........KjjHHHHHHHHGGGGGGGGGGGGGGGGGGGGGGGOOHHHHjjjK",
    "........KKKTjjjjHHJHGGGGGGGGGGGGGGGGGGGGGGGOOHHHHHjjK",
    ".......KTTTTTjjjHJJHGGGGGGGGGGGGGGGGGGGGGGGOOHHHHHjK.",
    ".....KKTTGGGGjjHHJJHGGGGGGGGGGGGGGGGGGGGGGGOOHHHHjjK.",
    "....KTTTGGGGjjjHJJJHOGGGGGGGGGGGGGGGGGGGGGOOOHHHHjjK.",
    "...KTTTGGGGGjjHHJJJHOGGGPPPGGGGGGGGGGGGGGGPPPHHHHjjK.",
    "...KTTGGGGGjjjHJJJJJOOPPPPPPPGGGGGGGGGGGGOPPPHHHjjK..",
    "..KTTTGGGGGjjHHJJJHHHOGGPPPGGGGGGGGGGGGGGOOOHHHHjjK..",
    "..KTTTGGGGGjjHHHHHHHHOOGGGGGGGGGGGGGGGGGOOOOHHHHHjjK.",
    "..KTTTGGGGjjHHHHHHHHHHOOGGGGGGGGGGGGGGGOOOOHHHHHHjjK.",
    ".KJTTGGGGGjjHHHHHHHHHHHOOOGGGGGGGGGGGGOOOOHHHHHHHHjjK",
    ".KJTGGGGGGjjjjHHHHHHHHHHOOOOOGGGGGGGGGOOOHHHHHHHHHjjK",
    ".KJTTGGGGGGjjjjjjHHHHHHHHOOOOOOOOOOOOOOOHHHHHHHHHjjK.",
    ".KJTTTGGGGGGGjjjjjHHHHHHHHHOOOOOOOOOOOHHHHHHHHHjjjK..",
    ".KJHOTTGGGGGGGGjjjHHHHHHHHHHHOOOOOOOHHHHHHHHHjjjjK...",
    "..KHOOOHGGGGGGGGjHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjKK....",
    "..KHOOOOOHHHGGGGjHHHHHHHHHHHHHHHHHHHHHHHHHjjjjK......",
    "..KHOOOOOOOHHHGGjHHHHHHHHHHHHHHHHHHHHHHHHHjjjK.......",
    "..KHOOOOOOOOHTTTjjjjjjHHHHHHHHHHHHHHHHHHHjjjK........",
    "..KHOOOOOOOOHTTTjjjjjjjjHHHHHHHHHjjjHHHHjjjK.........",
    "..KHOOOOOOOHOOOOOOOOOOjjjHHHHHHHjjjjjjjjjjK..........",
    "..KOOOOOOOOHOOOOOOOOOOHGjjHHHHjjjHOOOjjjjK...........",
    "..KOOOOOOOHJJJOOOOOOOJHGGjjjHjjjKHOOOOJHK............",
    ".KHOOOOOOOKKKJJJJJKKKJHGGGjjjjKKKHOOOOJHK............",
    ".KHOOOOOOHK.KOOJJJK..KHGGGGGjHK.KHOOOOJHK............",
    ".KHOOOOOOHK.KGGGGOK..KHGGGGGOHK.KHOGGGGGOKK..........",
    ".KHOOOOOOK..KGGGGGK..KHGGGGGOHK.KGGGGGGGGGOK.........",
    ".KOIIIIIIOK.KGGGGGK..KHOOOOOOOK.KGGGGGGGGGOK.........",
    "KHGGGGGGGOK.KGGGGGK..KOYYYYYYYOKKGGGGGGGGGOHK........",
    "KHGGGGGGGOK.KGGGGOK.KHGGGGGGGGOHKKHGGGGGOHHK.........",
    "KHOGGGGHOOK.KHHHHHK.KHGGGGGGGGOHKKHHHHHHHHHK.........",
    ".KHOOOOHOHK..KHHHK..KHOGGGGHGOOHK.KKKHHHKKK..........",
    "..KHHHHHHK....KKK....KHOOOOHOOHK.....KKK.............",
    "...KKKKKK.............KHHHHHHHK......................",
    ".......................KKKKKKK......................."
  ] };

  const jaw = { x: 32, y: 27, rows: [
    "....FFFFFII....",
    "..FFFFFFFFFII..",
    ".FFFFFFFFFFFII.",
    "FFFFFFFFFFFFFIH",
    "HFFFFFFFFFFFIIH",
    "HHFFFFFFFFFIIHH",
    ".HHHFFFFFIIHHH.",
    "..HHHHHHHHHHH..",
    ".....HHHHH....."
  ] };

  const face = { x: 28, y: 22, rows: [
    "......HHHHHHHHHHH......",
    "...HHHFHHHHHHHHFFHHH...",
    "..HFFFFFHKKKKKFFFFFFH..",
    ".HFFFFFFFHHHHHFFFFFFFH.",
    "HFFFFFFFFFHHHFFFFFFFFFH",
    "HFFFFFFFFFFHFFFFFFFFFFH",
    "HFFFFFFFFFFFFFFFFFFFFFH",
    ".HFFFFFFFFFFFFFFFFFFFH.",
    "..HFFFFFFFFFFFFFFFFFH..",
    "...HHHFFFHHHHHFFFHHH...",
    "......HHH.....HHH......"
  ] };

  const eyes = { x: 31, y: 16, rows: [
    ".KKK.........KK.",
    "KKWWK.......KWWK",
    "KKWWK.......KWWK",
    "KKKKK.......KKKK",
    "KKKKK.......KKKK",
    "KHHHK.......KHHK",
    ".KKK.........KK."
  ] };

  const shut = { x: 30, y: 19, rows: [
    "KKKK...........KKK",
    "KKKKKKK.....KKKKKK",
    "...KKKK.....KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 72;
    const yawn = pulse(t, 13, 24, 32, 42);
    tilt(tuft, 9, 28, .18 * Math.sin(t * Math.PI / 18));
    paint(body);
    paint(jaw, 0, Math.round(5 * yawn));
    if (yawn) {
      const h = Math.round(6 * yawn);
      stroke(39, 27, 39, 27 + h, 10, "j");
      disk(39, 29 + h, 3, "R");
    }
    paint(face);
    paint(yawn > .16 ? shut : eyes);
    return canvas;
  };
})();
return lion_16bit;
},
function(){
const tiger_16bit = (() => {
  // トラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#b74c12",
    O: "#e7761c", T: "#ffa226", I: "#ffecbd", F: "#fff2ce",
    p: "#ff90b5"
  };

  const tail = { x: -4, y: 5, rows: [
    "....KK................",
    "..KKKKK...............",
    ".KKKKOKK..............",
    ".KKOOOOK..............",
    ".KKOOOOKK.............",
    "KKOOOOOOK.............",
    "KKKKOOOOKK............",
    "KKKKKOOOKK............",
    ".KKKKKKOKK............",
    "..KKKKKKKKK...........",
    "..KKKKKKKKK...........",
    "..KKOKKKKKK...........",
    "..KKOOOKKK............",
    "..KKOOOKK.............",
    ".KKOOOOKKK............",
    ".KKOOOKKKKK...........",
    ".KKKKKKKKKK...........",
    ".KKKKKKKKKK......KK...",
    "..KKKKKKKK....KKKKKK..",
    "..KKOOOOOK.KKKKKKKKK..",
    "...KKOOOOKKKKKKOOKKKK.",
    "...KKOOOOOKOOOOOOOKKK.",
    "....KKOOOKKOOOOOOOKKK.",
    "....KKOOOKKOOOOOOOOKK.",
    ".....KKOOKKOOOOOOOOKKK",
    "......KKOKKOOOOOOKKKKK",
    ".......KKKKOOKKKKKKKK.",
    "........KKKKKKKKKK....",
    ".........KKK.........."
  ] };

  const body = { x: 6, y: 17, rows: [
    "..............KKKKKKKKK...................",
    ".......KKKKKKKKKKKKKKKKKKK................",
    "......KKKKKKKKKHHHHHHHKKKKKKKK............",
    ".....KKKHHHHHKKKKKOOKOHHHKKKKKKK..........",
    "....KKKHHOKOTKKKKKTTKKKTOOHHHKKKK.........",
    "...KKKHHKKKTTKKKKKTTKKKKOOOOOHHKK.........",
    "...KKHKKKKKTTTKKKTTTKKKOOOOOOHHKKK........",
    "..KKKHOKKKKTTTKKKTTTKKKOOOOOOOHHKK........",
    ".KKKHOOTKKKKTTKKKTTTKKOOOOOOOOHHKK........",
    "KKKHOOTTTKKKTTKKKTTTKKOOOOOOOOOHKKK.......",
    "KKHOOTTTTKKKTTKKKTTTKOOOOOOOOOOHHKKK......",
    "KKHOOTTTTTKKTTTKTTTTTOOOOOOOOOOHHKKKK.....",
    "KKHOOTTTTTTKTTTKTTTTOOOOOOOOOOOOIIIKKK....",
    "KKHOOTKKKKOOOOOKOOOOOOOOOOIIIIIIIIJJKKK...",
    "KKHKKKKKKKKKOOOOOOOOOIIIIIIIIIIIIIOJJKKK..",
    "KKHKKKKKKKKKKKOOOIIIIIIIIIIIIIIIIHOOJHKK..",
    "KKKKKKKKKKKOIIIIIIIIIIIIIIIIIIIIHOOOJHKK..",
    ".KKKKKOOOIIIIIIIIIIIIIIIIIIIIIIHHOOOJHKK..",
    ".KKHOOOOOOOIIIIIIIIIIIIIIIIIIIIHHOOOJHKK..",
    ".KKHOOOOOOHHHIIIIIIIIIIIIIIIIIHKHOOOJHKK..",
    ".KKHKKKOOOHHHKHOIIIIIIIIIIIOOHHKHOOOJHKK..",
    ".KKHKKKKKKHHKKHOOOIIIIHOOOOKKKKKHOOOJHKK..",
    ".KKHHOKKKKHHKKHOOOJHKHHOKKKKKKKKHOOOJHKK..",
    ".KKHHOOOOHHKKKHOOOJHKKHOKKKKOHKKHOOOJHKK..",
    ".KKHHOOOOHHKKKHOOOJHKKHOOOOOOHKKHOOOJHKKK.",
    ".KKHHOOOHHKKKKHJOJJHKKHHOIIIIHKKHJIIIIIKKK",
    ".KKKIIIIIIKKKKKIIIIIKKHHIWWWWIKKKIIIIIIIKK",
    "KKKIWWWWWWIKKKIIIIIIIKKBFFFFFIBKKIIIIIIIKK",
    "KKBFFFFFFFIBKKIIIIIIIKKBFFFFFIBKKKIIIIIKKK",
    "KKBIFFFFHIIBHKKIIIIIKKKBIFFHIIBKKKKKKKKKK.",
    "KKKBIIIIHIBKKKKKKKKKKKKKBIIHIBKKKKKKKKKK..",
    ".KKKBBBBHBKKKKKKKKKKK.KKKBBHBKKK..........",
    "..KKKKKKKKKK...........KKKKKKKK...........",
    "...KKKKKKKK.............KKKKKK............"
  ] };

  const ears = { x: 16, y: 0, rows: [
    "......KKKKK.................KKKKK......",
    "....KKJJJJJKK.............KKJJJJJKK....",
    "...KJOOOOOJJJK...........KJOOOOOJJJK...",
    "..KOOOOKKKOOJJK.........KOOOOKKKOOJJK..",
    ".KOOOKKKKKKKOJKK.......KOOOKKKKKKKOJKK.",
    ".KOOKKKKKKKKKJJK.......KOOKKKKKKKKKJJK.",
    "KOOOKKKKpppKKOJK......KOOOKKpppKKKKOJK.",
    "KOOKKKKpppppKKJKK.....KOOKKpppppKKKKJKK",
    "KOOKKKpppppppKJKK.....KOOKpppppppKKKJKK",
    "KKOKKKpppppppKJKK.....KKOKpppppppKKKJKK",
    ".KOOKKpppppppJKK.......KOOpppppppKKJKK.",
    ".KKOKKKpppppKJKK.......KKOKpppppKKKJKK.",
    ".KKKJKKKpppKJKKK.......KKKJKpppKKKJKKK.",
    "..KKKKJKKKJKKKK.........KKKKJKKKJKKKK..",
    "...KKKKKKKKKKK...........KKKKKKKKKKK...",
    "....KKKKKKKKK.............KKKKKKKKK....",
    ".......KKK...................KKK......."
  ] };

  const face = { x: 16, y: 4, rows: [
    "...................KKKK..................",
    "...............KKKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKOOOKKKKKOOKKKKKK........",
    "..........KKKOKKKOTTKKKKKTTOKKKKKK.......",
    ".........KKKKKKKKKTTTKKKTTTTKKKKKKK......",
    "........KKKOOKKKKKTTTKKKTTTKKKKOOKK......",
    "........KKOOOTTKKKKTTKKKTTTKKKTTOKKK.....",
    ".......KKOOTTTTTKKKTTKKKTTTKKTTTOOKK.....",
    "......KKOOTTTTTTTKKKTTKTTTKKTTTTTOKKK....",
    ".....KKOOTTTTTTTTTTKTTKTTTKTTTTTTOOKK....",
    "....KKOOTTTTTTTTTTTTTTKTTTTTTTTTTTOKKK...",
    "....KKKKKTTTTTTTKKKKTTTTTTTTTKKKTTOOKK...",
    "...KKKKKKKKKKTTKKKWWKTTTTTTTKKWWKTOOKK...",
    "...KKOKKKKKTTTTKKKWWKTTTTTTTKKWWKOOOKK...",
    "..KKKOKKOOTTTTTKKKKKKTTTTTTTKKKKKOOKK....",
    "..KKOOOOOOOTTTTKKKKKKTTTTTTTKKKKKOCCK....",
    ".KKKOKKKKKKKKKCKJJJJKTTTTTTTKJJJKCCCCKK..",
    ".KKOOOKKKKKKKWWWKKKKTTTTTTTTTKKKCWWCCKKK.",
    "KKKOOCKKKKKWWWWWWWWWWHHPPPPPHWWWWWCCCCOKK",
    ".KKCCCWKKWWWWWWWWWWWWWHPPPPPWWWWWCCCOKKK.",
    "..KKCCCWWWWKKKKWWWWWWWWHHHHWWWWWWCCOKKK..",
    "...KKKCCKKKKKKKWWWWWWWWWWDWWWWWWWWWCCKK..",
    "..KKKCCCKKKKWWWWWWWWWWWWDWDDWWWWWWCCCCKK.",
    ".KKKCCCWWWWWWWWWWWWWWWWDWWWWDWWWCCKKKKK..",
    "..KKKKCCCWWWWWWWWWWWWWWWWWWWWWWKKKKKK....",
    "...KKKKKCCCCWWWWWWWWWWWWWWWWWCKKKKK......",
    ".....KKKKKCCCCCCWWWWWWWWWWWWCKKKK........",
    ".......KKKKKOCCCCCCCCWWWWWCCKKKKK........",
    "..........KKKKKCCCCCCCCCCCCCKKKK.........",
    "............KKKKKKKKKCCCCCCKKKK..........",
    "..............KKKKKKKKKKKKKKKK...........",
    "......................KKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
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
    const t = frame % 64;
    const swish = t * Math.PI / 32;
    bend(tail, (j, y) => Math.sin(swish - .08 * y) * Math.max(0, 28 - y) * .2);
    paint(body);
    const perk = pulse(t, 16, 19, 20, 26);
    stretch(ears, 35, 12, 1 + perk * .1, 1 - .26 * perk);
    paint(face);
    return canvas;
  };
})();
return tiger_16bit;
},
function(){
const elephant_plain_16bit = (() => {
  // ゾウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#4b5678", S: "#758db2",
    A: "#99b5da", C: "#c7e4f8", W: "#fffefd", P: "#ff8980",
    F: "#fff2ce", p: "#ff90b5", u: "#ffcedc"
  };

  const body = { x: -3, y: 10, rows: [
    "....................KKKKKKK....................",
    "................KKKKSSAAASSKKKK................",
    "..............KKSSSAAAAAAAAAASSKK..............",
    "............KKSAAAAAAAAAAAAAAAAASKK............",
    "..........KKSAAAAAAAAAAAAAAAAASSSSSKK..........",
    ".........KSSAAAAAAAAAAAAAASSSSSSSSSSSK.........",
    "........KSSAAAAAAAAAAASSSSSSSSSSSSSSSSK........",
    ".......KSSAAAAAAAAAASSSSSSSSSSSSSSSSSSSK.......",
    ".......KSAAAAAAAAASSSSSSSSSSSSSSSSSSSSSDK......",
    "......KSAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSDK.....",
    "......KSAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSDDK....",
    ".....KSSAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDK...",
    ".....KSSAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDK...",
    ".....KSSAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDK...",
    "....KDSAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDK..",
    "....KDSAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDK..",
    "....KDBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDDK..",
    "....KDBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDDK..",
    "....KDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDDDBK.",
    "....KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDDSBDK",
    "...KDKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDSBDK",
    "...KDBDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDDSBDK",
    "..KDDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDDSSBDK",
    "..KDDDBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBBDDDSSSBDK",
    "..KDDDDBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBDDDSSSSBDK",
    ".KDDDDDBBBBBBBSSSBBBSSSSSSSSSSSSSSSSDDDSSSSSBDK",
    ".KDDDDDBBBBBBBSSSBBBBBBBBBSSSSSSSSSSDDSSSSSSBDK",
    "KDDDDDDBBBBBBBSKKKKKBBBBBBSSSSSSSSSSKKKSSSSSBDK",
    "KDDDDDDBBBBBBBBK...KBBBBBBSSSSSSSSSSK.KSSSSSBDK",
    ".KDDDDKBBBBBBBBK...KBBBBBBSSSSSSSSSSK.KSSSSSBDK",
    "..KDKKKBAAAAAASK...KSDDDKKKSSSSSSSSBK.KSSSSSBDK",
    "...K..KBAAAAAACK...KSSSSK.KSSSSSSSSBK.KSSSSSBDK",
    "......KBAAAAAAAK...KSSSSK.KSSSSSSSSBK.KSSSSSBDK",
    "......KBAAAAAAAK...KSSSSK.KSSSSSSSSBK.KSSSSSBDK",
    "......KBAAAAAAAK...KSSSBK.KSSSSSSSSBK.KSSSBBBDK",
    "......KBAAAAAAAK...KBBBBK.KBAAAAAASBK.KBBBBBDK.",
    "......KBAAAAAAAK...KDDDDK.KBAABAABSBK.KDDDBDK..",
    "......KBSABAABSK....KKKK..KBSABAABSBK..KKKKK...",
    ".......KBSBSSBSK...........KBSBSSBBK...........",
    "........KBBBBBBK............KBBBBBK............",
    ".........KKKKKK..............KKKKK............."
  ] };

  const head = { x: 18, y: 1, rows: [
    ".............KKKKKKK.............",
    ".........KKKKSSSSSSSKKK..........",
    ".......KKAAAAAAAAAAASSSKK........",
    "......KAAAAAAAAAAAAAAASSSK.......",
    ".....KAACCCCCCCCCAAAAAASSSK......",
    "....KAACCCCCCCCCCCAAAAAASSSK.....",
    "...KAACCCCCCCCCCCCCAAAAAASSSK....",
    "..KAACCCCCCCCCCCCCCCAAAAAASSSK...",
    "..KAACCCCCCCCCCCCCCCAAAAAASSSK...",
    ".KAAACCCCCCCCCCCCCCCAAAAAAASSSK..",
    ".KAAACCCCCCCCCCCCAAAAAAAAAASSSBK.",
    ".KAAACCCCCCCCAAAAAAAAAAAAAASSSSK.",
    ".KAAAACCCCAAAAAAAAAAAAAAAAASSSSK.",
    ".KAAAAACCCAAAAAAAAAAAAAAAAASSSSK.",
    "KBAAAAAACCCAAAAAAAKKKKAAAAASSSSBK",
    "KBAAAAAAAAAAAAAAAKKKWWKAAAAASSSBK",
    "KBAAAAAAAAAAAAAAAKKKWWKAAAAASSSBK",
    "KBAAAAAAAAAAAAAAAKKKKKKAAAAAASSBK",
    "KBSAAAAAAAAAAAAAAKKKKKKAAAAAAASBK",
    ".KSAAAAAAAAAAAAAAKKKKKKAAAAAAASK.",
    ".KBSAAAAAAAAASSAAKBBBBKAAAAAAABK.",
    ".KBSSAAAAAAAASSSSAKKKKAAAAAAASBK.",
    ".KBBSSAAAAAAASSSPPPAAAAAAAAAABBK.",
    "..KBSSSAAAAAASPPPPPPPAAAAAAAABK..",
    "...KBSSSSAAAASSSPPPSSSSAAAAAAK...",
    "...KBBSSSSSSSSSSSSSSSSSSAAAAAK...",
    "....KBBSSSSSSSSSSSSSSSSSSSAAK....",
    ".....KBBSSSSSSSSSSSSSSSSSSSAK....",
    "......KBBBSSSSSSSSSSSSSSSSAAK....",
    ".......KKBBBBSSSSSSSSSSSAAKK.....",
    ".........KKBBBBBSSSSSSSKKK.......",
    "...........KKKBBBBBSSKK..........",
    "..............KKKKKKK............"
  ] };

  const ear = { x: 6, y: 1, rows: [
    "..........KK................",
    "........KKBBKKK.............",
    "......KKBBSSBBBKKKK.........",
    "....KKBBSSAASSBBBBBKK.......",
    "...KBBSSAACCCASSSBBBBK......",
    "...KBSAACCCCCAAAASSBBBK.....",
    "..KBBACCCCCAAAAAAAASSBBKK...",
    "..KBSACCCAApppAAAAAASSSBBK..",
    ".KBBAAAAApppppppAAAAAASSSBK.",
    ".KBSAAAppppuupppppAAAAASSSBK",
    "KBBAAAApppuuuuuuupppAAAASSBK",
    "KBSAAAAppuuuuuuuuuupAAAASBK.",
    "KBSSAAApuuuuuuuuuuupAAASSBK.",
    ".KBSAAppuuuuuuuuuuupAAASSBK.",
    ".KBSAApppuuuuuuuuuppAAASSK..",
    ".KBSAApppuuuuuuuuuppAASSBK..",
    ".KBSSAAppuuuuuuuuupAAASSBK..",
    ".KBBSAApppuuuuuuuupAAASSBK..",
    ".KBBSAAAppuuuuuuuupAAASBK...",
    "..KBSAAApppuuuuuuupAASSBK...",
    "..KBSSAAAppppuuuuppAASBBK...",
    "..KBBSAAApppppuuuppAASBK....",
    "...KBSSAAAppppppupAASSBK....",
    "....KBSSAAppppppppAASBBK....",
    ".....KBSSAAppppppAAASBK.....",
    ".....KBBSSAAAppppAASBBK.....",
    "......KBBSSAAAApAAASBK......",
    ".......KBSSSAAAAASSBBK......",
    "........KBSSSAASSSSBK.......",
    ".........KBSSSSSSSBBK.......",
    "..........KBSSSSBBBK........",
    "...........KBSBBBKK.........",
    "............KBBKK...........",
    ".............KK............."
  ] };

  const tusk = { x: 35, y: 25, rows: [
    "..KK.............",
    ".KBBKK...........",
    ".KBFBBKK.........",
    ".KBWWFBBK........",
    "KBBWWFFBK........",
    "KBBWWWFBK........",
    "KBBBWWFBBK.......",
    ".KBBWWFFBK.......",
    ".KBBWWFFBBKKKK...",
    "..KBFFFFFFBBBBKK.",
    "..KBBFFFFFFFFFBBK",
    "...KKBBFFFFFFBBK.",
    ".....KKBBFFBBKK..",
    ".......KKBBKK....",
    ".........KK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const t = frame % 72;
    const curl = .085 + .915 * pulse(t, 9, 28, 38, 62);
    const flutter = Math.sin(t * Math.PI / 12);
    paint(body);
    paint(head);
    const trunk = [[46, 20]];
    let x = 46, y = 20;
    for (let i = 0; i < 23; i++) {
      const a = .14 + .010 * i + curl * .202 * Math.max(0, i - 7);
      x += Math.sin(a);
      y += Math.cos(a);
      trunk.push([Math.round(x), Math.round(y)]);
    }
    for (const [c, r] of [["K", 5], ["B", 4], ["S", 3]]) {
      for (let i = 0; i < trunk.length; i++) disk(...trunk[i], r - (i > 13 ? 1 : 0), c);
    }
    for (let i = 2; i < 20; i += 6) {
      const [u, v] = trunk[i];
      span(u - 2, v, 3, "B");
    }
    paint(tusk);
    stretch(ear, 32, 16, .94 + flutter * .11, 1 + flutter * .05);
    return canvas;
  };
})();
return elephant_plain_16bit;
},
function(){
const panda_plain_16bit = (() => {
  // パンダ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#383247", B: "#595672", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980"
  };

  const panda = { x: -1, y: 9, rows: [
    "..................KKKKKKK..KK...................",
    "..............KKKKCCCCCCCKKKKKKK................",
    "...........KKKCCCWWWWWWWCCKKKDKKKKK.............",
    ".........KKCWWWWWWWWWWWWWWKKDDDKKKKKK...........",
    "........KCWWWWWWWWWWWWWWWKKKDDDDKKKKKK..........",
    "......KKWWWWWWWWWWWWWWWWKKKDDDDDDKKKKK..........",
    ".....KDWWWWWWWWWWWWWWWWWKKKDDDDDDDDKKKK.........",
    "....KWWWWWWWWWWWWWWWWWWKKKDDDDDDDDDDKKK.........",
    "...KDWWWWWWWWWWWWWWWWWKKKDDDBDDDDDDDDKDK........",
    "...KWWWWWWWWWWWWWWWWWWKKKDDBBDDDDDDDDDKK........",
    "..KCWWWWWWWWWWWWWWWWWKKKDBBBBDDDDDDDDDKCK.......",
    ".KDWWWWWWWWWWWWWWWWWWKKKBBBBBBDDDDDDDDKCDK......",
    ".KDWWWWWWWWWWWWWWWWWWKKBBBBBBBDDDDDDDKKKDK......",
    ".KCWWWWWWWWWWWWWWWWWWKKBBBBBBBDDDDDDDKKKCK......",
    "KDCCWWWWWWWWWWWWWWWWWKKBBBBBBDDDDDDDDKKKCDK.....",
    "KDCCWWWKKKKKKKWWWWWWWKKBBBBBDDDDDDDDDKKKKDK.....",
    "KDCCCWKKKDDDKKKWWWWWKKBBBBBDDDDDDDDDDKKKKDK.....",
    "KDCCCDDDDDDDDKKWWWWWKKBBBBDDDDDDDDDDKKKKKDKK....",
    "KDDCCDDDDDDDDKKKWWWWKKBBBBDDDDDDDDDDKKKKKKKKK...",
    ".KDCCDDDDDDDDDKKKWWWKKDBBBDDDDDDDDDDKKKKKKKKK...",
    ".KDCKDDDDDDDDDDKKKWWKKKDBBDDDDDDDDDDKKKKKKKKK...",
    ".KDKKDDDDDDDDDDKKKWWKKKDBBDDDDDDDDDDKKKKKKKKK...",
    "..KKKDDDDDDDDDDDKKKWWKKKDBDDDDDDDDDKKKKKKKKKK...",
    ".KKKKDDDDDDDDDDDKKKCCCKKKDDDDDDDDDDKKKKKKKKKK...",
    ".KKKKDDDDDDDDDDKKKCCCCCKKKDDDDDDDDDKKKKKKKKKK...",
    "..KKKDDDDDDDDDDKKKCCCCCKKKDDDDDDDDDKKKKKKKKKK...",
    "..KKKDDDDDDDDDDKKCCCCCCCKKKDDDDDDDDKKKKKKKKKK...",
    "..KKKDDDDDDDDDKKKCCCCCCCCKKDDDDDDDDKK.KKKKKKK...",
    "..KKKDDDDDDDDDKKCCCCCCCCCKKDDDDDDDKKK.KKKKKKK...",
    "..KKKDDDDDDDDDKKDDCCCCCCCKKDDDDDDDKKK.KKKKKKK...",
    "..KKKDDDDDDDDKKKDDDDDDDDDKKDDDDDDDKKK.KKKDDDK...",
    "..KKKDDDDDDDDK.KKDDDDKKKDKDDDDDDDDKKK.KKDDDDDK..",
    "..KKDDDDDDDDDK.KDDDDDK..KKDDDDDDDDKKK.KDDDDDDDK.",
    "..KDBBBBBBBBDK.KDDDDDK..KKDDDDDDDDDKK.KDDDDDDDDK",
    ".KKBBBBBBBBBBK.KDDDDDK..KDBBBBBBBBDDK.KDDDDDDDK.",
    ".KKBBDDDDDDDDK.KDDDDDK.KKBBBBBBBBBBDK.KKDDDDDK..",
    ".KKBBDDDDDDDDKKKKDDDDK.KKBBDDDDDDDDDK.KKKDDDK...",
    ".KKDBDDDDDDDDDKKKKDDDK.KKBBDDDDDDDDDK..KKKKK....",
    "..KKDDDDDDDDDDK.KKKKK..KKDBDDDDDDDDDK...........",
    "...KKKKKKKKKKK..........KKDDDDDDDDDDK...........",
    "....KKKKKKKKK............KKKKKKKKKKK............",
    "..........................KKKKKKKKK............."
  ] };

  const head = { x: 15, y: -2, rows: [
    "..........................KKKKKK.......",
    "......KKKKKK............KKBBBBBDKK.....",
    "....KKBBBBBDKK.........KBBBBBBBBBDK....",
    "...KBBBBBBBBBDK.......KBBBBBBBBBBBDK...",
    "..KBBBBBBBBBBBDKKKKKKKBBBBBBBBBBBBBDK..",
    ".KBBBBBBBBBBBBBDCWWWWWCBBBBBBBBBBBBDDK.",
    ".KBBBBBBBBBBAWWWWWWWWWWWWWABBBBBBBBDDK.",
    ".KBBBBBBBBWWWWWWWWWWWWWWWWWWWBBBBBBBDK.",
    "KBBBBBBBAWWWWWWWWWWWWWWWWWWWWWABBBBDDKK",
    "KKBBBBBCWWWWWWWWWWWWWWWWWWWWWWWCBBBDDKK",
    "KKBBBBCWWWWWWWWWWWWWWWWWWWWWWWWWCBBDDKK",
    "KKBBBCWWWWWWWWWWWWWWWWWWWWWWWWWWWCDDDK.",
    ".KDBCWWWWWWWWWWWWWWWWWWWWWWWWKKKWWCDKK.",
    ".KKAWWWWWWWWWKKKWWWWWWWWWWWWKKKKKWWAKK.",
    ".KKCWWWWWWWKKKKKKKWWWWWWWWWKKKKKKKWCK..",
    ".KACWWWWWWKKKKKKKKKWWWWWWWKKKKKKKKKCAK.",
    ".KAWWWWWWKKKKKKKKKKKWWWWWWKKKKDDDKKWAK.",
    ".KCWWWWWWKKDDDKKKKKKWWWWWKKKKDDDDDKKCK.",
    "KACWWWWWWDDDDDDDKKKKWWWWWKKKDDDDDDDKCAK",
    "KACWWWWWDDDDDDDDDKKKKWWWWKKKDDDDDDDKCAK",
    "KACWWWWWDDDDDDDDDKKKKWWWWKKDDDDDDDDDCAK",
    "KACCWWWDDDDDDDDDDDKKKWWWWKKDDDDDDDDDCAK",
    "KAACWWWDDDDDDDDDDDKKWWWKKKKDDDDDDDDDAAK",
    "KKACWWWDDDDDDDDDDDKWWWKKKKKWDDDDDDDCAKK",
    ".KACCWWWDDDDDDDDDKWWWKKKKKKKWDDDDDDCAK.",
    ".KAACCWWDDDDDDDDDKWWWWKKKKKWWDDDDDCAAK.",
    ".KKACCCWWDPPPDDDKWWWWWWKDKWWWWPPPPCAKK.",
    "..KAACCCPPPPPPPKWWWWWWWWDWWWWWPPPPAAK..",
    "..KKAACCCWPPPWWWWWWWWWDDDDDWWWCCCAAKK..",
    "...KKAACCCWWWWWWWWWWWWWWWWWWWCCCAAKK...",
    "....KKAAACCCCWWWWWWWWWWWWWWWWCAAAKK....",
    ".....KKAAACCCCCCCWWWWWWWWWWWCAAAKK.....",
    "......KKAAAAACCCCCCCCCWWWCAAAAAKK......",
    ".......KKKAAAAAACCCCCCCAAAAAAKKK.......",
    "........KKKKAAAAAAAAAAAAAAAKKKK........",
    "..........KKKKKKAAAAAAAKKKKKK..........",
    "............KKKKKKKKKKKKKKK............",
    "................KKKKKKK................"
  ] };

  const eyes = { x: 28, y: 14, rows: [
    "...............KKK.",
    ".KKK..........KKWWK",
    "KKWWK.........KKWWK",
    "KKWWK.........KKKKK",
    "KKKKK.........KBBBK",
    "KBBBK..........KKK.",
    ".KKK..............."
  ] };

  const closed = { x: 27, y: 17, rows: [
    "...............SSSSS",
    "SSSSSS.............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const x = Math.round(2 * Math.sin(t * Math.PI / 32));
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 16));
    paint(panda);
    paint(head, x, y);
    const blink = t === 19 || t === 20 || t === 48 || t === 49;
    paint(blink ? closed : eyes, x, y);
    return canvas;
  };
})();
return panda_plain_16bit;
},
function(){
const monkey_16bit = (() => {
  // サル　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#613022",
    J: "#9b4923", O: "#ce7635", T: "#ea9647", I: "#ffdf9e",
    p: "#ff90b5", s: "#f39964", t: "#ffdab3"
  };

  const tail = { x: -1, y: 14, rows: [
    "..........KKKKK...............",
    ".......KKKJJJJJKKK............",
    "......KHJJOOJJJJJHK...........",
    ".....KJJJOOOJJJJJJJK..........",
    "....KJJJOOOHHHJJJJJJK.........",
    "...KJJOOOOHHHHHHJJJJJK........",
    "..KHJOOOOHHKKKHHHHJJJHK.......",
    "..KJOOOHHKK...KKHHJJJJK.......",
    ".KHJOOHHK.......KHHJJJHK......",
    ".KHJJJHK.........KHJJJHK......",
    ".KJJJHHK.........KHHJJJK......",
    "KHJJJHK...........KHJJJHK.....",
    "KHJJJHK...KKK.....KHJJJHK.....",
    "KHJJJHK..KJJJK....KHJJJHK.....",
    "KHJJJHK.KJJJJJK...KHJJJHK.....",
    "KHHJJJKKHJJJJJHK..KJJJHHK.....",
    ".KHJJJHKJJJJJJJK.KHJJJHK......",
    ".KHJJJJHJJJJJJJHKKJJJJHK......",
    ".KHHJJJHJJJJJJJHKHJJJHHK......",
    "..KHJJJHHJJJJJHHJJJJJHK.......",
    "..KHHKKKHJJJJJHJHJJJJHK.......",
    "...KHK.KHHJJJHHJHJJJJJHK......",
    "....K...KHHHHHJJHJJJJJHK......",
    ".........KHHHJJHHJJJJJJHK.....",
    "..........KKKHHHHHJJJJJJHK....",
    "............KHHKHHJJJJJJJHK...",
    ".............KK.KHHJJJJJJHK...",
    "................KHHHJJJJJJHK..",
    ".................KHHHJJJJJJHK.",
    "..................KHHJJJJJJHK.",
    "...................KHHJJJJJJHK",
    "...................KHHHJJJJJHK",
    "....................KHHJJJJJHK",
    ".....................KHHJJJJHK",
    ".....................KHHHHHHHK",
    "......................KHHHHHHK",
    ".......................KKKKKK."
  ] };

  const body = { x: 15, y: 23, rows: [
    "...............KKKKK..................",
    "............KKKJJJJJKKK...............",
    "..........KKJOOOOOOOJJJKK.............",
    ".........KJOOOOOOOTTTOJJJK............",
    "........KOOOOOOTTTTIIITTJJK...........",
    ".......KOOOOOOTTTIIIIIIITJJKKK........",
    "......KHOOOOOTTTIIIIIIIIIOOOHHK.......",
    "......KOOOOOTTTIIIIIIIIIIOOOHHK.......",
    ".....KHOOHJJJJHIIIIIIIIIIOOOHHK.......",
    ".....KOOOHJJJJJHIIIIIIIIIOOOHHK.......",
    ".....KOOOHJJJJJHIIIIIIIIIOOOOHHK......",
    "....KHOOOHJJJJJJHIIIIIIIIOOtttHK......",
    "....KHOOOHHJJJJJHIIIIIIJJHtttttK......",
    "....KHOJJHHJJJJJJHIIIOOOOtttttttK.....",
    "....KOOOOOHHJJJJJHIITTTTHtttttttHK....",
    "...KOOOOOOHHJJJJtttOTTTTHtttttttHK....",
    "..KOOOOOOOOHHJJtttttTTTTHHtttttHHK....",
    ".KOOOOOOOOOHHJtttttttTTTTHHtttHHK.....",
    ".KOOOOOOOOOOHHtttttttHTTTOHHHHHK......",
    "KOOOOOOOOOOOHHtttttttHOOOOOHHHHK......",
    "KHOOOOOOOOOOOHHtttttHHOOOOOOJJHKK.....",
    "KHOOOOOOOOOOOHHHtttHHOOOOOtttttppKK...",
    ".KHOOOOOOOttttHHHHHHOOOOtttttttttppK..",
    ".KHHOOOOttttttttHHHppOOtttttttttttppK.",
    "..KHHOOtttttttttttttpptttttttttttttpHK",
    "...KHHtttttttttttttttpHtttttttttttppHK",
    "....KHHtttttttttttttppHHtttttttttppHHK",
    ".....KHHtttttttttttppHHHHHtttttppHHHK.",
    "......KHHHtttttttpHHHHKKHHHHHHHHHHHK..",
    ".......KKHHHHHHHHHHHKK..KKKHHHHHKKK...",
    ".........KKKHHHHHKKK.......KKKKK......",
    "............KKKKK....................."
  ] };

  const monkey = { x: 11, y: -4, rows: [
    "...............K...........KK.................",
    "..............KHKK.......KKHHK................",
    "..............KHHHKK...KKHHHHK................",
    "..............KHHOHHKKKHHHOHHK................",
    "...............KHOOHHHHHOOOHHK................",
    "...............KHOOOOHOOOOHHHHKK..............",
    "..............KHHHOOOOOOOOHHJHHHK.............",
    ".............KHHHHOOOOOOOHHHJJJHHK............",
    "............KHJJJHOOOOOOOHHHJJJJJHK...........",
    "...........KHJJJJHHHHHHHHHHHJJJJJJHK..........",
    ".......KKKKHJJJJJHHtttHJJJJJJJtttJJHK.........",
    ".....KKOOOHJJJJJJtttttttJJJJtttttttJHKK.......",
    "....KOOOOOHJJJJJtttttttttJJtttttttttHOJKK.....",
    "...KOOOOOHJJJJJstttttttttsstttttttttsHOOJK....",
    "..KOOOOOpHJJJJsttttttttttttttttttttttsOOOJK...",
    ".KOOOOpppHJJJJsttttKKKttttttttttKKKttspOOOJK..",
    ".KOOOpppHJJJJJttttKKWWKttttttttKKWWKttHppOJJK.",
    ".KOOppppHJJJJsttttKKWWKttttttttKKWWKttspppJJK.",
    "KHOOpppsHJJJJsttttKKKKKtsttttttKKKKKttspppOJK.",
    "KHOpppssHJJJJsttttKKKKKttttttttKKKKKttsppppJHK",
    "KHOpppssHJJJJsttttKHHHKttttttttKHHHKttsppppJHK",
    "KHOpppsssHJJJssttstKKKttttttttttKKKttssppppJHK",
    "KHJOpppssHJJJJststttttttttttttttttttttppppJJK.",
    ".KHJppppsHJJJJssstttttttttttttttttttttppppJHK.",
    ".KHHJppppsHJJJsPPPtttttttHHttHHttttPPPtppJHHK.",
    "..KHJJppppHJJPPPPPPPtttttHHttHHtttPPPPPJJHHK..",
    "..KHHHJJpppHJJsPPPtttttttttttttttttPPPtHHHK...",
    "...KHHHHJJJJHJssstttttttttttttttttttttsHHK....",
    "....KKHHHHHHHHJssttttttHtttttttHHtttttKKK.....",
    "......KKHHHHHKHsssttttttHHtttHHttttttsK.......",
    "........KKKKK.KHssstttttttHHHtttttttsK........",
    "...............KKsssstttttttttttttssK.........",
    ".................KssssssstttttsssssK..........",
    "..................KKsssssssssssssKK...........",
    "....................KKKKsssssKKKK.............",
    "........................KKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const tip = pulse(t, 12, 25, 33, 46);
    bend(tail, (j, y) => (y - 44) * .09 * Math.sin(t * Math.PI / 36 + j * .1));
    paint(body);
    tilt(monkey, 34, 26, .22 * tip);
    return canvas;
  };
})();
return monkey_16bit;
}
]);
