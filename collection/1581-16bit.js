window.pixelBatch("1581-16bit",[
function(){
const bacon_16bit = (() => {
  // ベーコン　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", M: "#9c2c2a", R: "#da4740",
    P: "#fe7770", H: "#702528", I: "#ffcc9c", F: "#fff3cf"
  };

  const strip = { x: -27, y: -18, rows: [
    ".......................................KKKKKKK.........",
    "......................................KKKKKKKKK........",
    ".....................................KKKHHHHHKK........",
    "...................................KKKKHHMMMMKKK.......",
    "..................................KKKKHMMRRRRHKK.......",
    "..........................KKKKKKKKKKHHMRRRRRRMKKK......",
    "........................KKKKKKKKKKKHHMRRRRIIIIHKK......",
    "......................KKKKKHHHHHHHHMMRRRIIIIIIMKKK.....",
    "....................KKKKKHHMMMMMMMMRRRRIIIIFIIIHKKK....",
    "..................KKKKKHHMMRRRRRRRRRRRIIIIFIIIIPHKKK...",
    ".................KKKKHHMMRRRRRRRRRRRIIIIFFIIIPPPPHKK...",
    "................KKKHHMMRRPRRRRRRIIIIIIIFIIIPPPPRPHKKK..",
    "...............KKKHHMRRPPRRIIIIIIIIIIIFIIIPPMRRRRPHKKK.",
    "..............KKKHHMRPPRRIIWWIIIIIIIIIIIPPMMRRRRRRMHKK.",
    ".............KKKHHMRRRRIIWWIIIIIIIIIIIPPMMPRRRRRRMIHKK.",
    "..........KKKKKHMMRRRRIWWIIIIIIIIIIPPPPMPRRRRRRRIIIIKKK",
    ".......KKKKKKKHMRRRRRIIIIIIIIIIPPPPPPPPPRRRRRRRIIIIIHKK",
    ".....KKKKKKHHHMRRRRIIIIIIIIIPPPPPPPPPPRRRRRRRIIIIIIMHKK",
    "....KKKKHMMMMMRRRRIIFFFIIIPPPPPPPRRRRRRRRRRIIIIIIMMMHKK",
    "..KKKKHMMRRRRRRRRIFFFFIIIPPPRRRRRRRRRRRRRIIIIIIMMMHHHKK",
    ".KKKKHMRRRRRRRRIIFFFFIIIPPPRRRRRRRRRRRRIIIIIIMHHHHHKKKK",
    "KKKHMRRRRRIIIIIFFFFFIIPPPPRRRRRRRRRIIIIIIIIIHHHHKKKKKK.",
    "KKHMRRRRIFFFFFFFFFIIPPPPRRRRRRIIFFFFFIIIIIMHHHKKKKKK...",
    "KKKHMMIFFFFFFFFFFPPPPPPRRRRIIIIIIIIIIIIIIMMHHKKKK......",
    ".KKHMFFFFFFFFFFPPPPPPRRRRRIIIIIIIIIIIIRRMMHHHKK........",
    ".KKKHIFFFFFMMPPPPRRRRRRRRIIIIIMMMMMRRRRMMHHHKKK........",
    "..KKHMFFIIMPPPPRRRRRRRRIIIIIMMMRRRRRRHHHHHHKKK.........",
    "..KKKHIIMPPPPPRRRRRRRRIIIIIMRRRRRRRHHHHHHHKKK..........",
    "...KKHIMPPPPPRRRRRIIIIIIIIRRRRRRHHHHHKKKKKKK...........",
    "...KKKHMMPPRRRIIIIIIIIIIRRRHHHHHKKKKKKKKKKK............",
    "....KKHMMPRRRIIIIIIIIIRRRHHHHHKKKKKKKK.................",
    "....KKKHMRRMIIIIIIIMRRRHHHHHKKKKK......................",
    ".....KKHMMMIIIIIMMRRMHHHHHKKKKK........................",
    ".....KKHHMIIIMMMRRMHHHHHKKKKK..........................",
    ".....KKKHMMMMMRRMHHHHHKKKKK............................",
    "......KKHHMMMMMHHHHHKKKKK..............................",
    "......KKKHHHHHHHHHKKKKK................................",
    ".......KKHHHHHHHKKKKK..................................",
    ".......KKKKKKKKKKKK....................................",
    "........KKKKKKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const heat = t * Math.PI / 20;
    strip.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = strip.x + i;
        const lift = Math.round((x / 26) ** 2 * (2 + 2.4 * Math.sin(heat + x * .072)));
        dot(x, strip.y + j - lift, row[i]);
      }
    });
    if (t >= 5 && t <= 13) shine(-8, 2, t < 11 ? 1 : 2, "F");
    if (t >= 23 && t < 30) shine(11, -6, 1);
    return canvas;
  };
})();
return bacon_16bit;
},
function(){
const shumai_16bit = (() => {
  // シュウマイ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#905039", J: "#b2501e",
    T: "#dfab6a", I: "#ffe4ad", F: "#fff6d5", s: "#ffc894",
    t: "#f5b88d", y: "#bd7254", w: "#dd9670"
  };

  const dumpling = { x: -25, y: -23, rows: [
    "...........................KKKK.....................",
    "...............KKKK......KKKKKKK....................",
    ".............KKKKKKKKK.KKKKKJJKKKK..................",
    "............KKKKJJKKKKKKKKJJJIJKKKK.................",
    "..........KKKKJJJIJJJKKKJJJIIFIJJKKKKKKK............",
    ".......KKKKKKJJIIFIIJJJJJIIIFFFIJJKKKKKKKKKKK.......",
    "...KKKKKKKKJJJIIFFFFIIwwwwwwwFFFIJJJJJJKKKKKKK......",
    "..KKKKKKJJJJIIIFFwwwwwwwwwwwwwwwwwJJJJJJJJJJKK......",
    "..KKJJJJJJIIIFwwwwwwwwwwwwwwwwwwwwwwwIIIIIIJKKK.....",
    "..KKJIFFFIIIwwwwwwwwwwwwwwwwwwwwwwwwwwwFFFIJJKK.....",
    ".KKKJIFFFFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFFFJJKK.....",
    ".KKJJIFFFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFFIJKKK....",
    ".KKJIIFFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFFJJKK....",
    ".KKJIIFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFJJKKKK..",
    "KKKJIFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFJJKKKK.",
    "KKJJIFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFIIJJKKK",
    "KKJIIFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFIIJJKK",
    "KKJIIFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFIIJJKK",
    "KKJIIFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHIIIJJKK",
    "KKJIIIFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFIIJJKKK",
    "KKJIIIFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFIIJJKK.",
    "KKJIIIFFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFIIIJJKK.",
    "KKJIIIIFFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFFIIIJJKK.",
    "KKJIIIIFFFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFFFIIJJKKK.",
    "KKJIIIIFFFFHHHwwwwwwwwwwwwwwwwwwwwwwwHHHFFFIIIJJKK..",
    "KKKIIIIIFFFFFFHHHwwwwwwwwwwwwwwwwwHHHFFFFFFIIIJJKK..",
    ".KKIIIIIFFFFFFFFHHHHHHwwwwwwwHHHHHHFFFIIIIIIIIJJKK..",
    ".KKJIIIIFFFFFFFFFFFFFFHHHHHHHFIIIIIIIIIIIIIIIIJJKKK.",
    ".KKJIIIIIFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKKK.",
    ".KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK..",
    ".KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKKK..",
    "..KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJKK...",
    "..KKJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKKK...",
    "..KKKJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJKK....",
    "...KKKKJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJKKK....",
    "....KKKKKJJJJJJJIIIIIIIIIIIIIIIIIIIIJJJJJJJKKKK.....",
    "......KKKKKJJJJJJJJJIIIIIIIIJJJJJJJJJJJJKKKKKK......",
    "........KKKKKJJJJJJJJJJJJJJJJJJJJJJJJKKKKKKK........",
    "..........KKKKKKKKJJJJJJJJJJJJKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKK....................."
  ] };

  const filling = { x: -17, y: -17, rows: [
    "...............ttttt...............",
    "............wwtsssttt..............",
    "........wwtttwsIIIsttywtttw........",
    ".....wwwtssssstwssttttssssstw......",
    "...wwwwttsssssttwttHttsssssttwH....",
    "..wwwwwttsIIIsttwyyyttsIIIsttwyH...",
    ".wwttttttttttttwwyywtttttttttwyHH..",
    ".wtssstttttssssstwwwyttttttHHyyHHH.",
    "wysIIIsttttsssssttwwwyytttwyyywHHH.",
    "wytssstttttsIIIstttttttttwytttttHHH",
    "wyyttttHHtttttttttssssstttwssstttHH",
    "HwyyyyyytttwtttttssssssstttwIIsttyH",
    ".wwwyytssssstwtwttssIIIttttwysttty.",
    ".HwwwttsssssttwytttttttttttwyttHHy.",
    "..HwwttsIIIsttwyytttttttHHwyyyyyy..",
    "...HHtttttttttwywytttttttwyyyyyH...",
    "....HyttttttHHyywwyyyyyyyyyHHHH....",
    "......yytttwyyywwwwyyyyyyyHHH......",
    ".......yyyyyyyHHHHHHHHHHHH.........",
    "..............HHHHHHH.............."
  ] };

  const folds = { x: -23, y: -11, rows: [
    ".K..............................................",
    "KTK.............................................",
    "KITKK....K......................................",
    "KFITTK.KKTK...............................KKK...",
    "KFFIITKTTITK.............................KTTTKK.",
    "KFWWFITTTWITKK..........................KTTITTTK",
    "KFWWWFIWWWWITTK..............KKK......KKTTIITTTK",
    "KFFWWFTTWWWTITTKKKKK...KKKKKKTTTKKK..KTTIIWITTTK",
    "KFFWwWTTWWWWTITTTTTTKKKWWWTTTTTITTTKKTTIIWIITTK.",
    "KFFFwWFTTWWWTFFFFFFWWWWWWWWWTFTTTIITTTIIWIIITTK.",
    "KFFFwFFTTTWWWFFFFWWWWWWWWWWWIFFFTTTIITIWIIIITTK.",
    "KFFFwFFTTTWWWFFFFWWWWWWWWWWIIFFFFFTTTTWIIIIITTK.",
    ".KFFFwFTTTTWWFFFFFWWWWWWWWWIIFFFFTTTIIIIIIITTTK.",
    ".KFFWwFFTTTWWFFFFFWWWWWWWWWIFFFFFTTIIIIIIIITTTK.",
    ".KFFWwFFTTTTWFFFFFWTWWWWWWIIFFFFTTIIIIIIIITTTK..",
    ".KFFFWFFTTTTTFFFFFFTWWWWWWIIFFFTFFIIITTIIITTTK..",
    ".KFFFWwFTTTTTFFFFFFWTWWWWIIIFFFTFFIIITTIITTTTK..",
    ".KFFFWwFFTTTTTFFFFFWTWWWWIIIFFFTFFIIITTIITTTTK..",
    ".KFFFFFwFTTTTTFFFFFFTWWWWIIFFFFTFFIITyTIITITTK..",
    ".KFFFFFwFFITTTTFFFFFyWWWWIIFFFFFFFIITyIIIIITK...",
    ".KFFFFFFwFTITTTFFFFFyTWWWIIFFFFFFIIIyTIIIIITK...",
    "..KFFFFFwFIITTTTFFFFFyWWIIIFFFTFFIIIyTIIIIITK...",
    "..KTFFFFFwFTITTTFFFFFyFIIIFFFTTFFIIyIIIIIITTK...",
    "..KTIFFFFwFITITTFFFFFFyIIIFFTTIFFIIyIIIIIITTK...",
    "..KTIIFFFFIIIITTFFFFFFyIIIFITTIIIIyIIIIIITTK....",
    "...KTIIFIIIIIIIIFFFFFFFIIIITTIIIIIyIIIIITTTK....",
    "....KTTIIIIIIIIIIFFFFFFIIIITIIIIIIIIIIITTTK.....",
    ".....KTTTIIIIIIIIIIFFFFIIIIIIIIIIIIIIIITTK......",
    "......KKTTTIIIIIIIIIIFFIIIIIIIIIIIIIIITKK.......",
    "........KTTTTTIIIIIIIIIIIIIIIIIIIITTTKK.........",
    ".........KTTTTTTTTIIIIIIIITTTTTTTTTKK...........",
    "..........KKKKTTTTTTTTTTTTTTTTTKKKK.............",
    "..............KKKKKKTTTTTTKKKKK.................",
    "....................KKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 54;
    const puff = pulse(t, 3, 14, 18, 32) - .28 * pulse(t, 31, 34, 37, 44);
    const wobble = pulse(t, 7, 18, 22, 37);
    stretch(dumpling, 0, 19, 1 + .045 * puff, 1 - .082 * puff);
    paint(filling, Math.round(wobble), Math.round(3 * puff - 3 * wobble));
    stretch(folds, 0, 19, 1 + .045 * puff, 1 - .12 * puff);
    return canvas;
  };
})();
return shumai_16bit;
},
function(){
const springroll_16bit = (() => {
  // 春巻き　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#813219", J: "#aa461c", O: "#d9741d",
    T: "#f29325", G: "#ffb533", Y: "#ffd569", I: "#ffea91",
    F: "#fff2c8"
  };

  const roll = { x: -26, y: -22, rows: [
    "..................................KKKKKKKKKK..........",
    ".................................KKKKKKKKKKKK.........",
    "...............................KKKKHHJJJJJJKKK........",
    "..............................KKKKHHJJJJJJJJKKK.......",
    ".............................KKKHHTJIIIIIJJJJKKK......",
    "...........................KKKKHHTJJJJJJJJJJJHKKK.....",
    "..........................KKKKHHGOOJJYYGGGJJJJHKKK....",
    ".........................KKKHHTGYOOYYYGGGTGJOJJHKKK...",
    ".......................KKKKHHGYYYYYYYGGGGGTTJJJHHKKK..",
    "......................KKKKHHGYYYYYYYGGGGGGTTGTJJHHKK..",
    ".....................KKKHHTYYYYYYYGGGGGGGGTTTGOJJHKKK.",
    "...................KKKKHHGYYYYYYYGGGGGGGGTTTTGOJJHHKK.",
    "..................KKKKHHGYYYYYYYGTTJJGGTTTTTOOGJJHHKK.",
    ".................KKKHHTYYYFYYYYGGTTJJGTTTTTOOOGOJHHKK.",
    "...............KKKKHHGYYFFYJYYGGGGGGTTTTTTTOOOOOJJHKKK",
    "..............KKKKHTYYFFYYYJGGGGGGGTTTTTTTOOOOOOJJHHKK",
    ".............KKKHHTYYFYYYYJJGGGIITTTTTJJGGGOOOOOJJHHKK",
    "...........KKKKHHYYYYYYYYYJJGGGIITTTTTJJJJGOOOOOJJHHKK",
    "..........KKKKHTYYFFYYYYYJJJGGTTTTTTTTTOJJOOOOOJJJHKKK",
    ".........KKKHHGYFFFFYYYYGJJJGTTTTTTTTOOOOOOOOOJJJJHKK.",
    ".......KKKKHHYYFFFFYYYGGIIJJTTTTTTTTOOOOOOOOOJJJJHHKK.",
    "......KKKKHTYYFFFYYYYGOGJJJJTTTTTTTOOOOOOOOOJJJJJHKKK.",
    ".....KKKHHYYFFFFYYYYGOGGJJJJTTTTTOOOOOOOOOOJJJJJHHKK..",
    "...KKKKHHYYFFFFYYYYGOGGTJJJJTTIIIOOOGGGOOJJJJJHHHKKK..",
    "..KKKKHTYYYFFYYYYGGGGTTTJJJIIIGGGGGGJJJJJJJJJHHKKKK...",
    ".KKKHHYYYYYYYYYGGGGGTTTTJJJGGGJJJJJJJJJJJJJHHHKKKK....",
    "KKKHHYYYYYYYYYYGGGTTTTTJJJJJJJJJJJJJJJJJJJHHHKKK......",
    "KKHHHHHYYYYYYYGGOOTTTTTJJJJJJJJJJOOOJJJJJHHKKKK.......",
    "KKHHHTTHHYYYGGGTTTTTTYJJJJJJJOOOOOOJJJJHHHKKKK........",
    "KKHTIIITTHHGGGTTTTYYYYYYJOOOOOOOOJJJJJHHKKKK..........",
    "KKHHIIIIIIHHHTTYYYYYYYOOOOOOOOOOJJJJHHHKKKK...........",
    "KKKHOOIIIITTHYYYYYYTTOOOOOOOOOOJJJJHHHKKK.............",
    ".KKHHOOOOTTTJYYYTTTOOTTOOOOOOJJJJHHHKKKK..............",
    ".KKHHOOJJOOOTTTHTTOOOTTOOOOOJJJJHHHKKKK...............",
    ".KKHHHOOJJJOOOTHHOOOOOOOOOJJJJHHHHKKK.................",
    ".KKHHHTOOJJJJOTTHOOOOHHHOJJJJHHHKKKK..................",
    ".KKKHHHTOOOJJOTTHOJJJOOOJJJHHHHKKKK...................",
    "..KKKHHTOOOOJOOTHHJJJOJJJJHHHKKKK.....................",
    "...KKKHHTOOOOOOTHHOOOJJJJHHHKKKK......................",
    "....KKKHHTTTOOOTTHOOJJJHHHHKKK........................",
    ".....KKHHHHTTTTTTHHJJJHHHKKKK.........................",
    ".....KKKHHHHTTTHHHHJHHHHKKKK..........................",
    "......KKKHHHHHHHHHJHHHKKKK............................",
    ".......KKKHHHHHHHHHHHKKKK.............................",
    "........KKKKHHHHHHHHKKK...............................",
    ".........KKKKKKKHHKKKK................................",
    "...........KKKKKKKKKK.................................",
    "...............KKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const settle = pulse(t, 3, 15, 18, 30) - .35 * pulse(t, 30, 34, 35, 42);
    tilt(roll, 0, 0, -.117 * settle, Math.round(settle), -Math.round(1.4 * settle));
    if (t > 18 && t < 37) {
      const i = t - 19;
      const x = -13 + i;
      const y = 2 - Math.round(i * .74 + 1.5 * settle);
      stroke(x, y, x + 3, y - 2, 1, "F");
    }
    return canvas;
  };
})();
return springroll_16bit;
},
function(){
const friedchicken_16bit = (() => {
  // フライドチキン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", S: "#818db3", C: "#deeeff", W: "#fffefa",
    H: "#76291e", J: "#b14317", O: "#e36715", T: "#f98922",
    G: "#ffb52f", Y: "#ffd562", I: "#ffe282", F: "#fff2c8"
  };

  const bone = { x: -26, y: 1, rows: [
    "....................KKK.........",
    "...................KKKKK........",
    "..................KKKSKKK.......",
    ".................KKKSSSKKK......",
    "................KKKSSSCSKKKK....",
    "...............KKKSFFFCCSKKKK...",
    "..............KKKSFFFFCCCSSKKK..",
    ".............KKKSFFFFFCCCCSSKKK.",
    "............KKKFFFFFFCCCCCCSSKKK",
    "....KKKKK..KKKFFFFFFCCCCCCSSSSKK",
    "...KKKKKKKKKKFFFFFFCCCCCSSSSSKKK",
    "..KKKSSSKKKKFFFFFCCCCCCSSSSKKKK.",
    ".KKKSWWWSSSFFFFFCCCCCCSSSKKKKK..",
    "KKKWWWWWWFFFFFFCCCCCSSSSKKKK....",
    "KKWWWWWWFFFFFFCCCCCSSSKKKK......",
    "KKWWWWWFFFFFFCCCCSSSKKKKK.......",
    "KKWWWWWFFFFCCCCCSSSKKKK.........",
    "KKKWWWWFSSSWCCCSSKKKK...........",
    ".KKKSWWWWWWWWSSKKKKK............",
    "..KKKSCWWWWWWWSKKK..............",
    "...KKKCWWWWWWWSKK...............",
    "....KKSWWWWWWWSKK...............",
    "....KKSCWWWWWCSKK...............",
    "....KKSSCWWWCSSKK...............",
    "....KKKKSSCSSSKKK...............",
    ".....KKKKKSSKKKK................",
    ".......KKKKKKKK.................",
    ".........KKKK..................."
  ] };

  const meat = { x: -19, y: -25, rows: [
    "......................KKKKKKK..................",
    "....................KKKKKKKKKKKKKKKKKK.........",
    "...................KKKKOOOOOKKKKKKKKKKKKK......",
    "..................KKKTTTTTTTOOKKJJJJJKKKKK.....",
    ".............KKKKKKKTIIIIITTTOTTTTTOOOJJKKK....",
    "...........KKKKKKKKTGIIIIIGTOTTTTTTTOOOJJKKK...",
    "..........KKKKOOOOOTTGGGGGTOTTTTTGGGTOOOJJKK...",
    ".........KKKTGGGTTTOTTTTTTTOOTTTTGGGGGOOJJKKK..",
    ".........KKTGGGGGIITGGGJJTOOOTTTTTTGGGOOOJHKK..",
    "........KKKGGGGIIIIJJJJJJTHOOOOOOOOOOOOOJJHKK..",
    "........KKTTGIIIIITJJJJOTGGGGGTTTOOOOJJOJJHKK..",
    "........KKTTTIIITTTTTOJTGGGGGGGTTTOOOJJJJHKKK..",
    "........KKTTTTTTTTTTTTOGGGGGGGGGTTTOOTTTOJJKKK.",
    "........KKJTTTTTTGGGTTTTOGGGGGGTTTTOTTTTTOJHKK.",
    "........KKKTTTTGGGGYYYTTTOGGGOOTTTOOTTTTTOOJKK.",
    "........KKKJTTTGGGGYYYTTTTOTOOOTTTOOTTTTTOOJKKK",
    "........KKHHJTGGGGGGGGGTYYYYOOTTTTOOOTTTOOOJHKK",
    "........KKHOOTTGGGGGGGTTYYYYOOOOOTOOOOOOOOOJHKK",
    "........KKHOTTTGGGGGGGTTTTTOOTTTTTOOOOOOOOOJHKK",
    "......KKKKHOJTTTTGGGTTTTTTOOOGGGGTOOJJJOOOJHKKK",
    ".....KKKKOOOJTTTTTTTTTTTTTOOGGGGGTGGGTOJJJJHKK.",
    "....KKKTGGGTJTTTTTTTTTTTTTTTGGGGGTGGGTTOJHHHKK.",
    "....KKTGGGGIIIITTTTTTTTTTOTTTTTTTTTOJTTOOJHKKK.",
    "...KKKGGGGGIIIITTTTTTTTTOOJTTTTTTTOOJTTOOJKKK..",
    "...KKTTGGGGGTJJOOTTTTTOOOJJJTTTTTTOJTTOOOJHKK..",
    "...KKTTTGGGTTTOOOOOOOOOOOOOOOTTTOJJJOOOOOJHKK..",
    "..KKKTTTTTTTTTTHOGGGOOOOTTTOOOJJJJJOOOOOOJHKK..",
    ".KKKOJTTTTTTTTHTTGGGJJJTTTTTOOJJJOOJOOOOJHKKK..",
    ".KKOTTTTTTTHOHTTOOOHJJHOTTTOOOHOOOOJHOOJJHKK...",
    "KKKTTTJGGGTHOOOOOOOHTTHOHHOOOOHOOOOJHJJHHHKK...",
    "KKHOTTTGGGOHHOOOOOHHTOHOHHOOOOHOOOJHHHHHHKKK...",
    "KKHOOOOOJJJJHHOOOHHOOOOHHHOOOHOOOJHHHHHKKKK....",
    "KKHOOOOOOOJJJHHHHHOOOOOHHJJJHHJJHHHKKKKKKK.....",
    "KKKHOOOOOHTTTTHHHOOOOOOJHHHHHHHHHHKKKKKK.......",
    ".KKHHJJJHHTTTTOOJHJJJJJHHHHHHHHHHKKK...........",
    ".KKKHHHHHTTTTTTTJHHHHHHHHHHHHKKKKKK............",
    "..KKKHHHOOOOOOOOJHHHHHHHHKKKKKKKKK.............",
    "...KKKHHOOOOOOOJJHHHHHHKKKKKKK.................",
    "....KKHHOOOOOOOJHHHHHKKKKK.....................",
    "....KKKHHHHJJJHHHHHKKKKK.......................",
    ".....KKKKHHHHHHHHKKKKK.........................",
    "......KKKKKHHHHKKKKK...........................",
    "........KKKKKKKKKK.............................",
    "..........KKKKKK..............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const rattle = pulse(t, 3, 10, 11, 16) + .57 * pulse(t, 16, 20, 21, 25);
    paint(bone);
    stretch(meat, -13, 11, 1 + .034 * rattle, 1 + .057 * rattle);
    for (const [x, y, start] of [[-8,-3,3], [6,-10,10], [14,-18,17], [18,-6,23]]) {
      if (t >= start && t <= start + 7) shine(x, y, t - start < 4 ? 2 : 1, "I");
    }
    return canvas;
  };
})();
return friedchicken_16bit;
},
function(){
const cupnoodles_16bit = (() => {
  // カップ麺　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76"
  };

  const cup = { x: -24, y: -26, rows: [
    "..................KKKKKKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKWWWWWWWWWWWKKKKKKKKKKK........",
    "......KKKKKKKWWWWWWWWWWWWWWWWWWWWWWWKKKKKKK......",
    "....KKKKKWWWWWWWWWWJJJJJJJJJJJWWWWWWWWWWKKKKK....",
    "...KKKKWWWWWJJJJJJJJJJJJJJJJJJJJJJJJJWWWWWKKKK...",
    "..KKKWWWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWWWKKK..",
    ".KKKWWWJJJJJJJYYYJTTTYYYTTTTTYYJJJJJYYJJJJWWWKKK.",
    "KKKWWJJJJJYTTYOOOYTTYOOOYTTTYOOYTTTYOOYJJJJJWWKKK",
    "KKWWWJJTTTOYYYYTTOYYYYTTOYYYYTTOYYYYTTOYYJJJWWWKK",
    "KKWWJJTTYTTYOOOYTTYOOOYTTOYOOYTTOYOOYTTOYJJJJWWKK",
    "KKWWWTTTOYYYYTTOYYYYTTOYYYYTTOYYYYYTOYYYYTJJWWWKK",
    "KKBWWJTTTYOOOYTTYOOOYTTOYOOYTTOYOOOYTOYOOJJJWWBKK",
    "KKKBWWWTTOTTTOYYOTTTOYYYOTTOYYYOTTTOYYOTJJWWWBKKK",
    ".KKSBWWWWJJTTTOOTTTTTOOOTTTTOOOTTTTTOOJJWWWWBSKK.",
    ".KKKSBBWWWWWJJJJJJTTTTTTTTTTTJJJJJJJJWWWWWBBSKKK.",
    "..KKSCWBBWWWWWWWWWWJJJJJJJJJJJWWWWWWWWWWBBCSSKK..",
    "..KKSCWWWBBBBWWWWWWWWWWWWWWWWWWWWWWWBBBBCCCSSKK..",
    "..KKSCWWWWWWWBBBBBBWWWWWWWWWWWBBBBBBCCCCCCCSSKK..",
    "..KKSCWWWWWWWWWWWWWBBBBBBBBBBBWWWWWCCCCCCCCSSKK..",
    "..KKSERRRWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCMMSKK..",
    "..KKKERRRRRRRREWWWWWWWWWWWWWWWWWWWWCCEEEEMMMKKK..",
    "...KKERRRRRRRRRRRRRRRRRRRWWWWEEEEEEEEEEEEMMMKK...",
    "...KKSERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMSKK...",
    "...KKSERRPPRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMSKK...",
    "...KKSERRPPRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMSKK...",
    "...KKSERRPPRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMSKK...",
    "...KKKERRPPRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMKKK...",
    "....KKSERPPPRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMKK....",
    "....KKSERRPPRRRRRRRRRRRRRRRRRRRRREEEEEEEMMSKK....",
    "....KKSERRPPRRRRRRRRRRRRRRRRRRRRREEEEEEEMMSKK....",
    "....KKSERRPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMMSKK....",
    "....KKSERRPPRRRRRRRRRRRRRRRRRRRREEEEEEEMMMSKK....",
    "....KKKMERPPRRRRRRRRRRRRRRRRRRRREEEEEEEMMMKKK....",
    ".....KKSERRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMSKK.....",
    ".....KKSERRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMSKK.....",
    ".....KKSMMMMRRRRRRRRRRRRRRRRRRREEEEEMMMMMSKK.....",
    ".....KKSCWMMMMMMMMRRRRRRRRRRRRRMMMMMMMMCSSKK.....",
    ".....KKSSCWWWWMMMMMMMMMMMMMMMMMMMMMCCCCCSSKK.....",
    ".....KKKSCWWWWWWWWMMMMMMMMMMMMMWWWCCCCCCSKKK.....",
    "......KKOOWWWWWWWWWWWWWWWWWWWWWWWWCCCCOOOKK......",
    "......KKOOGGGGWWWWWWWWWWWWWWWWWWWCOOOOOOOKK......",
    "......KKSOGGGGGGGGOOOOOOOOOOOOOOOOOOOOOOSKK......",
    "......KKSOOOOGGGGGGGGOOOOOOOOOOOOOOOOOOOSKK......",
    "......KKSSCWOOOOOGGGGOOOOOOOOOOOOOOOOCCSSKK......",
    "......KKKSCWWWWWWWWWWOOOOOOOOOOWWCCCCCCSKKK......",
    ".......KKSCWWWWWWWWWWWWWWWWWWWWWWCCCCCCSKK.......",
    ".......KKSSCCWWWWWWWWWWWWWWWWWWWCCCCCSSSKK.......",
    ".......KKKSSSCCWWWWWWWWWWWWWWWCCCCSSSSSKKK.......",
    "........KKKKSSSSSSSSSSSSSSSSSSSSSSSSSSKKK........",
    ".........KKKKKSSSSSSSSSSSSSSSSSSSSSSKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const foil = { x: -24, y: -26, rows: [
    "..................KKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKK.......",
    ".....KKKKKKKCCWWWWWWWWCCCCCCWWWWWWCCCKKKKKKK.....",
    "...KKKKKCCCWWWWWWWSSSSSSSSSSSSSWWCCCCCCCCKKKKK...",
    "..KKKKCCWWWWSSSSSSWWCCCCCCCWWWWSSSSSSCCCCCCKKKK..",
    ".KKKCCWWWSSSWWWWWWWCCCCCCCWWWWWCCCCCCSSSCCCCCKKK.",
    "KKKACCWWSWWWWWWWWWCCCCCCCWWWWWCCCCCCCCCCSCCCCAKKK",
    "KKACCCWSWWWWWWWWWWCCCCCCWWWWWWCCCCCCCCCCCSCCCCAKK",
    "KKAACWSWWWWWWWWWWCCCCCCCWWWWWCCCCCCCCCCCCCSCCAAKK",
    "KKAACWWSWWWWWWWWCCCCCCCWWWWWCCCCCCCCCCCCCSCCCAAKK",
    "KKBAAACWSWWWWWWCCCCCCCWWWWWCCCCCCCCCCCCCSCCAAABKK",
    "KKKBAAAACSSSWWCCCCCCCWWWWWCCCCCCCCCCCSSSCAAAABKKK",
    ".KKKBBAAAAAWSSSSSSCCCWWWWCCCCCCSSSSSSAAAAAABBKKK.",
    "..KKKBBBAAAAAAAAAASSSSSSSSSSSSSAAAAAAAAAABBBKKK..",
    "...KKKKBBBBBAAAAAAASSCCCCCCCSSAAAAAAABBBBBKKKK...",
    "....KKKKKBBBBBBBBBBSCWWWWCCCCSBBBBBBBBBBKKKKK....",
    "......KKKKKKKBBBBBBSCWWWWCCCCSBBBBBBKKKKKKK......",
    "........KKKKKKKKKKKSCCCCCCCCCSKKKKKKKKKKK........",
    "............KKKKKKKSSCCCCCCCSSKKKKKKK............",
    ".................KKKSSSSSSSSSKKK.................",
    "..................KKKKKKKKKKKKK..................",
    "...................KKKKKKKKKKK..................."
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const peel = pulse(t, 4, 20, 31, 47);
    paint(cup);
    stretch(foil, 0, -24, 1, 1 - .53 * peel);
    const y = -7 - Math.round(9.5 * peel);
    if (peel > .25) {
      stroke(-7, y - 3, 7, y - 3, 2, "S");
      span(-6, y - 2, 12, "C");
    }
    return canvas;
  };
})();
return cupnoodles_16bit;
},
function(){
const natto_16bit = (() => {
  // 納豆　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", j: "#7c391c", H: "#8e4420",
    J: "#b05820", O: "#d88534", T: "#ea9e54", Y: "#f2ae59",
    I: "#ffe3af", F: "#fff4d2", q: "#fff8d8b4"
  };

  const tray = { x: -27, y: -20, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK...",
    "..KKKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK..",
    ".KKKACCCCjjjCCCCCCCCCCCCCCCCCCjjjCCCCCCCCCCCCCCCCAAKKK.",
    "KKKACCCjJOOOJjAAjjjAAAAAAAAAjJOOOJjAAjjjAAAAAAACCCAAKKK",
    "KKBCCCjHYIIOOHjJOOOJjHHjjjHjHTIIOOHjJOOOJjHjjjAACCCABKK",
    "KKBCCCjHOOOOOjHTIIOOHjJOOOJjHOOOOOjHYIIOOjJOOOJjACCABKK",
    "KKBCCAjHOOOOOjHOOOOOjHYIjjjjHOOOOOjHOOOOjHTIjjjHjACABKK",
    "KKBCCAAjHOjjjjHOOOOOjHjJOOOJjHOjjjjHOOOOjHjJOOOJjACABKK",
    "KKBCCAAHjJOOOJjHOjjjjjHYIIOOHjJOOOJjHOjjjjHTIIOOHjCABKK",
    "KKBCCAAjHYIIOOHjJOOOJjHOOOOOjHTIIOOHjJOOOjHOOOOOHjCABKK",
    "KKBCCAAjHOOOOOjHjjjOOjHOOOOOjHOOOOOjHjjjOjHOOOOOHjCABKK",
    "KKBCCAAjHOOOOOjJOOOJjHjjjjOHjHOOOOOjJOOOJjjjjjOHjACABKK",
    "KKBCCAAHjjjjOjHTIIOOHjJOOOJjHjjjjOjHYIIOOjJOOOJjAACABKK",
    "KKBCCAAjJOOOJjHOOOOOjHYIIOOHjJOOOJjHOOOOjHTIIOOHjACABKK",
    "KKBCCAjHYIjjjjHOOOOOjHOOOOOjHTIjjjjHOOOOjHOOOOOHjACABKK",
    "KKBCCAjHjJOOOJjHOjjjjHOOOOOjHjJOOOJjHOjjjHOOOOOHjACABKK",
    "KKBCCAjjHYIIOOHjJOOOJjHOjjjjjHTIIOOHjJOOOJjOjjjjAACABKK",
    "KKBCCAAjHOOOOOjHTIIOOHjJOOOJjHOOOOOjHYIIOOjJOOOJjACABKK",
    "KKBCCAAjHOOOOOjHOOOOOjHjjjOOjHOOOOOjHOOOOjHjjjOOHjCABKK",
    "KKBCCWAHjjjjOHjHOOOOOjJOOOJjHjjjjOHjHOOOOjJOOOJjHjCABKK",
    "KKBCCWAjJOOOJjHjjjjOjHYIIOOHjJOOOJjHjjjjjHTIIOOHjjCABKK",
    "KKBCCWjHYIIOOHjJOOOJjHOOOOOjHTIIOOHjJOOOjHOOOOOHjACABKK",
    "KKBCCWjHOOOOOjHTIIOOjHOOOOOjHOOOOOjHYIIOjHOOOOOHjACABKK",
    "KKBCCWjHOOOOOjHOOOOOHjHOOOHjHOOOOOjHOOOOOjHOOOHjAACABKK",
    "KKBCCWAjHOOOHjHOOOOOHjHjjjHHjHOOOHjHOOOOOHjjjjAAACCABKK",
    "KKBACCCAAjjjHHjHOOOHjHHHHHHHHHjjjHHjHOOOHjHHHAAACCAABKK",
    "KKKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACCAABKKK",
    ".KKKBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKKK.",
    "..KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK..",
    "...KKSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "...KKKSCCCWWWWCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSSSKKK....",
    "....KKSCCCWWWWCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSSSKK.....",
    "....KKSCCCWWWWCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSSSKK.....",
    "....KKSSCCWWWWCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSSSKK.....",
    "....KKKSSCCCCCCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCSSSKKK.....",
    ".....KKKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSKKK......",
    "......KKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.......",
    ".......KKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const bean = { x: -5, y: -4, rows: [
    "...jjjjj...",
    "..jOOOOOj..",
    ".jOFFTOOOj.",
    "jHTFFTTOOHj",
    "jHOTTTOOOHj",
    "jHHOOOOOHHj",
    ".jHHHHHHHj.",
    "..jjHHHjj..",
    "....jjj...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 56;
    const lift = pulse(t, 3, 18, 20, 39);
    const h = Math.round(15 * lift);
    paint(tray);
    for (const [x,y] of [[-10,-1],[2,2],[6,-3],[-4,2]]) {
      stroke(x, y, -3 + Math.round(lift), -4 - h, 1, "q");
    }
    stroke(-16, -8, 8, -3, 1, "q");
    stroke(5, -3, 18, -9, 1, "q");
    paint(bean, -3 + Math.round(lift), -4 - h);
    return canvas;
  };
})();
return natto_16bit;
},
function(){
const potatochip_16bit = (() => {
  // ポテトチップス　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#974815", O: "#e2881d", T: "#ffac28",
    G: "#ffca39", Y: "#ffe86c", I: "#fff19f", F: "#fffcda"
  };

  const crisp = { x: -26, y: -19, rows: [
    "...........................KKKK......................",
    ".........................KKKKKKKKKK..................",
    ".......................KKKKKHHKKKKKKK................",
    ".....................KKKKKHGGGGHHHKKKK...............",
    "..............KKKKKKKKKKHGGGGGGGGGGHKKKK.............",
    "............KKKKKKKKKKGGGGYYYYYGGGGGHKKKK............",
    "...........KKKKHHHHHGGGGYFFYYYYYYYYYGOHKKKKKKKKKKK...",
    ".........KKKKHHHHHGGGGYYYTTTYYYYYYYYGGGHKKKKKKKKKKK..",
    "........KKKKHHHHGGGYYYYYYTTTYYYYYYYYGGGGOHHHHHHOOKK..",
    "......KKKKHHHOGGYYYYYYYYYYYYYYYYYYYYYGGGGOOHHOOOIKKK.",
    ".....KKKKHOOYYYFFFFFFYYYYYYYYYYYYYYYYGGGGGOOOOOITHKKK",
    "....KKKHOOYYYYFFFYYYYYYYYYYYYYYYFFYYYGGGGGGOOOIGTOHKK",
    "...KKKHOOGYYYFFFYYYYYFFYYYYYYYYTYYYTYGGGGGGGOTIGTOHKK",
    "...KKHHOOYYFFFFYYYYYYYYYYYYYYYYYTTTYGGGGGGGOTIGGTOHKK",
    "..KKKHOOGYFFFFYYYYYTYYYYYTYYYYYYYYYGGGGGGGGOIGGTTOHKK",
    "..KKHOOGYFFFFYYYYYYYTTTTTYYYYYYYYYGGGGGGGGOIGGGTTOHKK",
    ".KKKOOGGYFFTTTYYYYYYYTTTYYYYYYYYGGGGGGGGGGTGGGGTOOKKK",
    ".KKHOOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGTTOOKK.",
    "KKKOOGGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGYGGGGTTOOHKK.",
    "KKTTGGYYYYYYYYYFFYYYYYYYYYFFYYYGGGGGGGYYGGGTTTTOOHKK.",
    "KKTTTTYYYYYYYYTYYYTYYYYYYYTTTYYGGGGGYYGGGGTTTTOOOHKK.",
    "KKTTTTTYYYYYYYYTTTYYYYYYYYYYYYGGGGYYFFYGGTTTTOOOOKKK.",
    "KKKTGTIIYYYYYYYYYYYYYYYYYYYYYYGGYYGGTTTGTTTTOOOOKKK..",
    ".KKTTGIIIIYYYYYYYYYYYYYYYYYYGGYYGGGGGGTTTTTOOOOKKK...",
    ".KKTTTGIIIIIYYYYYYYYYYYYYTGGGGGGGGGGGTTTTTOOOOHKK....",
    ".KKHTTGGGIIIIIYYYYYYYYTTGGGGGGGGGGGTTTTTTOOOHHKKK....",
    ".KKKHTTGGGGIIIIIIIIIIIIIIGGGGGGGGTTTTTTTOOOHHKKK.....",
    "..KKKHOTGGGGGGIIIIIIIIIIIGGGGGGTTTTTOOOOOOHHKKK......",
    "...KKKKHOTGGGGGGGGGGGGGGGGGGGTTTOOOOOOOHHHKKKK.......",
    "....KKKKHOOOGGGGGGGGGFFYGGGTTTOOOOOHHHHHKKKKK........",
    "......KKKHHOOOGGGGGGGTTTTTTTTOOOHHHHHKKKKKK..........",
    ".......KKKKHHHOOOOOTTTTTTTTTOOOHHHHKKKKKK............",
    "........KKKKHHHHHHOOOOOTTTOOOHHHHHKKKK...............",
    "..........KKKKHHHHHHHHHOOOOOHHHHKKKK.................",
    "...........KKKKKKHHHHHHHHHHHHHHKKKK..................",
    ".............KKKKKKKKHHHHHHKKKKKK....................",
    "................KKKKKKKKKKKKKKKK.....................",
    "....................KKKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    crisp.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = crisp.x + i;
        const curl = 4.2 * (x / 24) ** 2 * Math.sin(a + x / 15);
        const bend = Math.round(curl + Math.cos(a) * (1 - (x / 25) ** 2));
        dot(x, crisp.y + j + bend, row[i]);
      }
    });
    return canvas;
  };
})();
return potatochip_16bit;
},
function(){
const chococornet_16bit = (() => {
  // チョココロネ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#4b2430", j: "#442028", H: "#6a281a",
    J: "#ae4817", O: "#d4721b", T: "#f69825", G: "#ffb344",
    I: "#ffdc8d", F: "#fff2c8", k: "#864337", w: "#c57951"
  };

  const tip = { x: -27, y: -5, rows: [
    "....KKKKKKK......",
    "...KKKKKKKKK.....",
    "..KKKIIITTKKKK...",
    ".KKKIIIITTTKKKK..",
    ".KKIIFIIGTTTJKKK.",
    "KKKIFFIIGGTTJJKK.",
    "KKOIIIIGGGTTOJKKK",
    "KKOIIIGGGGTOOJJKK",
    "KKOOGGGGGTOOOJJKK",
    "KKJOOOOOOOOOJJJKK",
    "KKHJOOOOOOOJJJHKK",
    "KKKJJJOOOJJJJJKKK",
    ".KKHJJJJJJJJJHKK.",
    ".KKKHHHJJJHHHKKK.",
    "..KKKHHHHHHHKKK..",
    "...KKKKHHHKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const second = { x: -22, y: -10, rows: [
    ".....KKKKKKK.......",
    "....KKKKKKKKKK.....",
    "...KKKIIITJKKKK....",
    "..KKKIIIIGTTJKKK...",
    "..KKIIIIIGGTTJKKK..",
    ".KKKIFIIIGGTTJJKKK.",
    ".KKIIFIIGGGTTOJJKK.",
    "KKKIIFIGGGGTTTJJKK.",
    "KKOIIIIGGGGTTTOJKKK",
    "KKOIIIGGGGGTTTOJJKK",
    "KKOOGGGGGGGTTOOJJKK",
    "KKOOTGGGGGTTTOOJJKK",
    "KKOOTTTTTTTTTOOJJKK",
    "KKJOOTTTTTTTOOJJJKK",
    "KKHOOOOTTTOOOOJJHKK",
    "KKKJOOOOOOOOOJJJKKK",
    ".KKJOOOOOOOOOJJJKK.",
    ".KKHJOOOOOOOJJJHKK.",
    ".KKKHJJOOOJJJJHKKK.",
    "..KKHHJJJJJJJHHKK..",
    "..KKKHHHJJJHHHKKK..",
    "...KKKHHHHHHHKKK...",
    "....KKKKHHHKKKK....",
    ".....KKKKKKKKK.....",
    ".......KKKKK......."
  ] };

  const third = { x: -16, y: -16, rows: [
    "........KKKKKK.........",
    "......KKKKKKKKKK.......",
    ".....KKKKOOOJKKKKK.....",
    "....KKKIIIOOOOJKKKK....",
    "...KKKIIIIGTTTOJJKKK...",
    "..KKKIIIIIGGGTTOJJKK...",
    "..KKIIFIIIGGGTTTOJKKK..",
    ".KKKIFFIIGGGGGTTOJJKK..",
    ".KKOIFIIGGGGGGTTTOJKKK.",
    ".KKIIFIGGGGGGGTTTOJJKK.",
    ".KKIIIIGGGGGGGGTTTJJKK.",
    "KKKIIIIGGGGGGGTTTTJJKK.",
    "KKOIIIGGGGGGGGTTTTOJKKK",
    "KKOTTGGGGGGGGGTTTTOJJKK",
    "KKOTTTGGGGGGGTTTTTOJJKK",
    "KKOOTTGGGGGGGTTTTOOJJKK",
    "KKOOTTTTGGGTTTTTTOOJJKK",
    "KKJOOTTTTTTTTTTTOOJJJKK",
    "KKHOOTTTTTTTTTTTOOJJHKK",
    "KKHOOOTTTTTTTTTOOOJJHKK",
    "KKKOOOOTTTTTTTOOOOJJKKK",
    ".KKJOOOOOOOOOOOOOJJJKK.",
    ".KKHOOOOOOOOOOOOOJJHKK.",
    ".KKHJOOOOOOOOOOOJJJHKK.",
    ".KKKHTOOOOOOOOOJJJHKKK.",
    "..KKHTTOOOOOOOTJJJHKK..",
    "..KKKHTTTOOOTTTJJHKKK..",
    "...KKKHHTTTTTJJHHKKK...",
    "....KKKHHHJJJHHHKKK....",
    ".....KKKHHHHHHHKKK.....",
    "......KKKKHHHKKKK......",
    ".......KKKKKKKKK.......",
    ".........KKKKK........."
  ] };

  const fourth = { x: -8, y: -20, rows: [
    ".........KKKKKK..........",
    ".......KKKKKKKKKK........",
    "......KKKKOOOJKKKKK......",
    ".....KKKOOOOOOOJKKKK.....",
    "....KKKOGGGGGOOOJJKKK....",
    "...KKKOIIIIGGGTOOJJKK....",
    "...KKOIIIIIGGGGTOOJKKK...",
    "..KKKIIIIIIGGGGTTOJJKKK..",
    "..KKOIFFIIGGGGGGTTOJJKK..",
    ".KKKIIFIIGGGGGGGTTOJJKK..",
    ".KKOIFFIGGGGGGGGTTTOJKKK.",
    ".KKOIFIIGGGGGGGGTTTOJJKK.",
    ".KKIIIIGGGGGGGGGTTTOJJKK.",
    "KKKIIIIGGGGGGGGGTTTTJJKK.",
    "KKOIIIGGGGGGGGGGTTTTOJKKK",
    "KKOIIIGGGGGGGGGTTTTTOJJKK",
    "KKOTTTGGGGGGGGGTTTTTOJJKK",
    "KKOTTTTGGGGGGGTTTTTTOJJKK",
    "KKOOTTTTGGGGGTTTTTTOOJJKK",
    "KKOOTTTTTTTTTTTTTTTOOJJKK",
    "KKOOTTTTTTTTTTTTTTTOOJJKK",
    "KKJOOTTTTTTTTTTTTTOOJJJKK",
    "KKHOOTTTTTTTTTTTTTOOJJHKK",
    "KKKOOOTTTTTTTTTTTOOOJJKKK",
    ".KKOOOOTTTTTTTTTOOOOJJKK.",
    ".KKJOOOOTTTTTTTOOOOJJJKK.",
    ".KKHOOOOOOOOOOOOOOOJJHKK.",
    ".KKHJOOOOOOOOOOOOOJJJHKK.",
    ".KKKJOOOOOOOOOOOOOJJJKKK.",
    "..KKHTOOOOOOOOOOOJJJHKK..",
    "..KKKTTOOOOOOOOOJJJHKKK..",
    "...KKHTTOOOOOOOTTJJHKK...",
    "...KKKHTTTOOOTTTJJHKKK...",
    "....KKKHHTTTTTJJHHKKK....",
    ".....KKHHHHJJJHHHHKK.....",
    ".....KKKKHHHHHHHKKKK.....",
    "......KKKKKHHHKKKKK......",
    "........KKKKKKKKK........",
    "..........KKKKK.........."
  ] };

  const mouth = { x: -2, y: -21, rows: [
    "...........KKKKKK............",
    "........KKKKKKKKKKKK.........",
    ".......KKKKKOOOJKKKKK........",
    "......KKKOOOOOOOOOJKKK.......",
    ".....KKKOOGGGGGOOOOJKKK......",
    "....KKKOOGGGGGGGOOOOJKKK.....",
    "...KKKOOIIIIGGGGGTOOOJKKK....",
    "...KKOOIIIIIGGGGGGTOOOJKKK...",
    "..KKKOIIIIIIGGGGGGTTOOJJKK...",
    "..KKOIIFIIIGGGGGGGGTTOOJKKK..",
    "..KKOIFFIIGGGGGGGGGTTTOJJKK..",
    ".KKKIIFIIGGGGGGGGGGTTTOJJKK..",
    ".KKOIFFIGGGGGGGGGGGTTTTOJKKK.",
    ".KKOIFIIGGGGGGGGGGGTTTTOJJKK.",
    ".KKIIIIGGGGGGGGGGGGTTTTOJJKK.",
    "KKKIIIIGGGGGGGGGGGGTTTTTJJKK.",
    "KKOIIIIGGGGGGGGGGGTTTTTTOJKKK",
    "KKOIIITGGGGGGGGGGGTTTTTTOJJKK",
    "KKOTTTTTGGGGGGGGGTTTTTTTOJJKK",
    "KKOTTTTTTGGGGGGGTTTTTTTTOJJKK",
    "KKOOTTTTTTGGGGGTTTTTTTTOOJJKK",
    "KKOOTTTTTTTTTTTTTTTTTTTOOJJKK",
    "KKOOTTTTTTTTTTTTTTTTTTTOOJJKK",
    "KKJOOTTTTTTTTTTTTTTTTTOOJJJKK",
    "KKHOOTTTTTTTTTTTTTTTTTOOJJHKK",
    "KKKOOOTTTTTTTTTTTTTTTOOOJJKKK",
    ".KKOOOOTTTTTTTTTTTTTOOOOJJKK.",
    ".KKJOOOOTTTTTTTTTTTOOOOJJJKK.",
    ".KKHOOOOOTTTTTTTTTOOOOOJJHKK.",
    ".KKHOOOOOOOOOOOOOOOOOOOJJHKK.",
    ".KKKJOOOOOOOOOOOOOOOOOJJJKKK.",
    "..KKHOOOOOOOOOOOOOOOOOJJHKK..",
    "..KKHJOOOOOOOOOOOOOOOJJJHKK..",
    "..KKKHTOOOOOOOOOOOOOJJJHKKK..",
    "...KKHTTOOOOOOOOOOOTJJHHKK...",
    "...KKKHTTOOOOOOOOOTTJHHKKK...",
    "....KKKHHTTJOOOJTTJJHHKKK....",
    ".....KKKHHTTTTTTTJJHHKKK.....",
    "......KKKHHHHJJJHHHHKKK......",
    ".......KKKHHHHHHHHHKKK.......",
    "........KKKKKHHHKKKKK........",
    ".........KKKKKKKKKKK.........",
    "............KKKKK............"
  ] };

  const chocolate = { x: 4, y: -17, rows: [
    "..........KKKKK..........",
    ".......KKKKKKKKKKK.......",
    "......KKKKKJJJKKKKK......",
    ".....KKKJJIIITJJJKKK.....",
    "....KKKJGGIIIIITTJKKK....",
    "...KKKGGGGIIIIIIITJKKK...",
    "...KKGGGGIIjjjIIIITJKK...",
    "..KKKGGIIjjjjjjjIITTKKK..",
    "..KKIIIIjjjjjjjjjIITJKK..",
    ".KKKIIIjjjjJJDDjjjITTKKK.",
    ".KKIIIHjjJJkkkDDDjHITJKK.",
    ".KKIIIjjjwwwwkkkDDjITTKK.",
    ".KKIIHjjkFFkkkkkkDDHTTKK.",
    "KKKIIHjkkkkkDDDkkkDDTTKKK",
    "KKIIIjjkkkDDDDDDDkDDITTKK",
    "KKIIHjkkkDDDDDHDDDkDHTTKK",
    "KKIIHjkkkDDDDHKKDDkDDTTKK",
    "KKIIHjkkDDDHHKKKKDDDDTTKK",
    "KKIIHjDkDDHDKKKKKDDDDTTKK",
    "KKTIHHDkDDDKKKKKKKDDDTTKK",
    "KKTIIHDDkkDKKKKKKKDDDTTKK",
    "KKKIIHjDkkkKkkkkKKDDTTKKK",
    ".KKIIHHDDkkkKKKKKDDDTTKK.",
    ".KKTIIHDDDkkkKKKKDDDTTKK.",
    ".KKJIIHHDDDkkkKKDDDTTJKK.",
    ".KKKTIIHHDDDkkDDDDTTTKKK.",
    "..KKJIIIHHDDDDDDDFTTJKK..",
    "..KKKTIIIHHHDDDHFTTTKKK..",
    "...KKJTTIIIHHHIFTTTJKK...",
    "...KKKJTTTIIITTTTTJKKK...",
    "....KKKJTTTTTTTTTJKKK....",
    ".....KKKJJJTTTJJJKKK.....",
    "......KKKKKJJJKKKKK......",
    ".......KKKKKKKKKKK.......",
    "..........KKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 38, 1, 1);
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
    const t = frame % 54;
    const parts = [tip, second, third, fourth, mouth];
    parts.forEach((layer, i) => {
      const puff = pulse(t, 2 + i * 3, 8 + i * 3, 12 + i * 3, 20 + i * 3);
      stretch(layer, 0, 2, 1 + .035 * puff, 1 + .1 * puff, 0, -Math.round(puff));
    });
    const filling = pulse(t, 17, 24, 25, 32) - .6 * pulse(t, 31, 34, 35, 42);
    stretch(chocolate, 9, 0, 1 + .074 * filling, 1, 0, Math.round(filling));
    return canvas;
  };
})();
return chococornet_16bit;
},
function(){
const creampuff_16bit = (() => {
  // シュークリーム　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#753320", J: "#aa4f1c", O: "#dc7624",
    T: "#f9a338", G: "#ffc65a", Y: "#ffe589", I: "#ffde91",
    F: "#fff5c8"
  };

  const lower = { x: -24, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKK......................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    ".KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJKK.",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJKKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK",
    "KKKJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHHKK",
    ".KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHHKK",
    ".KKHJJTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKKK",
    ".KKHJJTIIIIIIITTTTTTTTTTTTTTTTTTTTTOOOOTTTTJHHKK.",
    ".KKHJJJTTIIIIIIIITTTTTTTTTTTTTOOOOOTTTTTTTTHHKKK.",
    ".KKKHJJJJTTTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTJHHKK..",
    "..KKKHJJJJJTTTTTTTGGGGGGGGGGGTTTTTTTTTTTJJHHKKK..",
    "...KKHHHJJJJJJTTTTGGGGGGGGGGGTTTTTTTTJJJJHHHKK...",
    "...KKKHHHHJJJJJJJJJTTTTTTTTTTTTTTJJJJJJJHHHKKK...",
    "....KKKHHHHHHJJJJJJJJJJJTTTTTJJJJJJJJHHHHKKKK....",
    ".....KKKKHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHKKKKK.....",
    "......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK.......",
    "........KKKKKKKHHHHHHHHHHHHHHHHHHHHKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const custard = { x: -26, y: -7, rows: [
    ".......KKK...........KKK...........KKK...............",
    ".....KKJJJKKKKKKKKKKKJJJKKKKKKKKKKKJJJKKKKKKKK.......",
    "....KJJYYYJJJJJJJJJJJYYYJJJJJJJJJJJYYYJJJJJJJJK......",
    "...KJYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYJK.....",
    "..KJYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYJK.....",
    ".KJYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYJK....",
    ".KJYYYFFFYYYYYYYYYYYFFFYYYYYYYYYYYFFFYYYYYYYYYYYJK...",
    ".KJYYFFFFFYYYYYYYYYFFFFFYYYYYYYYYFFFFFYYYYYYYYYYYJK..",
    "KJYYFFFFFFYYYFFFYYFFFFFFYYYFFFYYFFFFFFYYYFFFYYYYYTJK.",
    "KJYFFFFFFFYYFFFFYFFFFFFFYYFFFFYFFFFFFFYYFFFFFYYYYTJK.",
    "KJYFFFFFFYYFFFFFYFFFFFFYYFFFFFYFFFFFFYYFFFFFFFYYYYJK.",
    ".KJFFFFFFYFFFFFFFFFFFFFYFFFFFFFFFFFFFYFFFFFFFFFYYYTJK",
    ".KJYFFFFFYFFFFFFFYFFFFFYFFFFFFFYFFFFFYFFFFFFFFFYYYTJK",
    ".KJYYFFFFFFFFFFFFYYFFFFFFFFFFFFYYFFFFFFFFFFFFFFYYTTJK",
    "..KJYYFFFYYFFFFFFFYYFFFYYFFFFFFFYYFFFYYFFFFFFFYYYTJK.",
    "...KJYYYYYYYFFFFFYYYYYYYYYFFFFFYYYYYYYYYFFFFFYYYYTJK.",
    "....KJTYYYTYYFFFYYYYTYYYTYYFFFYYYYTYYYTYYFFFYYYYTTJK.",
    ".....KJJTTTJYYYYYYYTTJTTTJYYYYYYYTTJTTTJYYYYYYYTTJK..",
    "......KKJJJKJTYYYTTTJKJJJKJTYYYTTTJKJJJKJTYYYTTTJK...",
    "........KKK.KJJTTTJJK.KKK.KJJTTTJJK.KKK.KJJTTTJJK....",
    ".............KKJJJKK.......KKJJJKK.......KKJJJKK.....",
    "...............KKK...........KKK...........KKK......."
  ] };

  const top = { x: -25, y: -24, rows: [
    "....................KKKKKKKK......................",
    "..................KKKKKKKKKKKKK...................",
    "................KKKKKTTTTTOKKKKK..................",
    "............KKKKKKKTTGGGTTTTOOKKKKKKKK............",
    ".........KKKKKKKKTGGGGGFFFFFTTOKKKKKKKKKK.........",
    "........KKKKKTTTTGGGIIIFFFFFTTTTTTTTOKKKKK........",
    ".......KKKTTGGGTGGGGIIIIIIIGGTTGGGTTTTOOKKK.......",
    "......KKKTGGGGGTGGGGGGGGGGGTGGGGGGIIGTTTOKKK......",
    ".....KKKTGGGGGGTGGGGGGGGGGTGGGGGGGIIIITTTOKKK.....",
    ".....KKTGGGGGGGGGGGGGGGGGGGGGGGGGGGIIIIITOOKK.....",
    ".....KKTGGGGFFGGGGGGGGGGGTGGGGGGGGGGOIIITTOKKK....",
    "....KKKGGGGFFFGGGGGGGGGGTTTTTTTOGGOOOGGTTTOOKK....",
    "...KKKTGGFFFFGGGGGGGGGGTTOOOGGTTOOOOGGTTTOOOKKK...",
    "..KKKTTGFFFFGGGGGGGGGGGGOOOOOOOOOOOOTGGGTTTTOKKK..",
    ".KKKTGTGFFGGGGGFFGGGGGOOOOOOOOOOOOOTOOGGGGTTTOKKK.",
    ".KKTGGOTGGGGGGGFFGGGGOOOOOOOOOOOOOOTTOGGGGGTTOOKK.",
    "KKKGGGOTTGGGGGGGGGGGGOOOOOOGIIIGGGGTTOOGGGGTTTOKKK",
    "KKTGGGJTTTGGGGGTTTTTTTOOOOGGIIIGGGGTTTOGGGGTTTOOKK",
    "KKTGGGGOTTTTTTTTTTTTGGTOOOGGGGGGGGGTTTOOGGTTTTOOKK",
    "KKTTIIIJOTTTTYYYYYYGGGTOTOOGGGGGGIIITTOOTTTTTOOOKK",
    "KKOTIIIJOOTTGYYYYYYGGGGTTTOGGGGGGTTTTOOOTTTTTOOJKK",
    "KKJTTTGGJOOTTGGGGGGGGGTTTTOOGGGGTTTTTOOJTTTTHOOKKK",
    "KKJOTTTTTJJTTGGGGGGGGGIIITOOGGTTTTTTOOOTTOHHOOJKK.",
    "KKKOOTTTTTJOTTTTGGGTTTIIIOOOTTTTTTTOOOJOOHOOOJJKK.",
    ".KKJOOJJJTOJOTTTTTTTTTTTOOOJTTTTTTOOOOJOOOJJJJKKK.",
    ".KKKJOJJJJJJJOTTTTTTTTTOOOOTTTTOOJJOJJJJJJJJJKKK..",
    "..KKKJJJJJJJJJJJTTTTTOOOOOJOOOOJJOOJJOOJJJOKKKK...",
    "...KKKJJJJJJJJJJOOOOOOOOJJJOJJJOJJJJOOOOOOKKKK....",
    "....KKKKJJJOOOJJJOOOOOJJJJJJJJJJJJJOOOOOKKKK......",
    ".....KKKKKKKKOOJJJJJJJJJOOOJJJJJOOOOOOKKKKK.......",
    ".......KKKKKKKKKOJJJJJOOOOOOOOOOOOOKKKKKK.........",
    "............KKKKKKKKKOOOOOOOOOKKKKKKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const t = frame % 54;
    const lift = pulse(t, 3, 16, 20, 35);
    const squish = pulse(t, 20, 34, 36, 46);
    paint(lower);
    stretch(custard, 0, 9, 1 + .085 * squish, 1 + .17 * lift);
    paint(top, 0, -Math.round(4 * lift) + Math.round(squish));
    return canvas;
  };
})();
return creampuff_16bit;
},
function(){
const montblanc_16bit = (() => {
  // モンブラン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#733821", J: "#994425",
    O: "#c07124", T: "#efa439", G: "#ec9e3f", I: "#ffd96b",
    F: "#fff0ac"
  };

  const sponge = { x: -24, y: 3, rows: [
    ".................KKKKKKKKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".......KKKKKKKKKKKWWWWWWWWWWWKKKKKKKKKKK.........",
    ".....KKKKKKKWWWWWWWWWWWWWWWWWWWWWWWKKKKKKK.......",
    "...KKKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKKK.....",
    "..KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK....",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK..",
    "KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK.",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIKKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIJKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIKK",
    "KKJWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIJKK",
    "KKJIWWWWWFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIJKK",
    "KKJOIIWWWWWWWFFFFWWWWWWWWWWWWWWWWWWWWWWWWIIIOOJKK",
    "KKOGGIIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIOOOOOKK",
    "KKJOGIIIIIIIWWWWWWWWWWWWWWWWWWWWWWWIIITGGOOOOOJKK",
    "KKHOOGGIIITTTTIIIIWWWWWWWWWWWIIIITTTGGGGOOOOOOHKK",
    "KKKHHOOGGGIIIITTTTIIIIITTTIIIIIGGGGGGGOOOOOOHHKKK",
    ".KKKHHHOOOGGGGGGIIIIIIITTTGGGGGGGGGOOOOOOOHHHKKK.",
    "..KKKKHHHHHOOOOOOGGGGGGGGGGGOOOOOOOOOOHHHHHKKKK..",
    "...KKKKKHHHHHHHHHHHOOOOOOOOOOOHHHHHHHHHHHKKKKK...",
    ".....KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK.....",
    ".......KKKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..................KKKKKKKKKKKKK.................."
  ] };

  const filling = { x: -24, y: -27, rows: [
    "........................KKK.......................",
    ".......................KKKKK......................",
    "......................KKKHKKK.....................",
    ".....................KKKHHHKKKK...................",
    "....................KKKHHHHHKKKK..................",
    "...................KKKHHHHHHHHKKK.................",
    ".................KKKKHHHHOOHHHHKKK................",
    "...............KKKKKHHHOOOOOHHHHKKK...............",
    ".............KKKKKHHHOOOOOOOOHHHHKKK..............",
    "............KKKKHHHOOOOOOOOOOOHHHHKKK.............",
    "...........KKKHHHHOOOOOOOOOOOOOHHHHKK.............",
    "..........KKKHHHHOOOOOOOOOOOOOOOHHHKKK............",
    ".........KKKHHHHOOOOOOOOOOOOOOOOOHHHKKK...........",
    "........KKKHHHHHOOOOOOOOOOOOOOOOOOHHHKKK..........",
    ".......KKKHHHHHOOOOOOOOOOOOOOOOOOOOHHHKK..........",
    "......KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOHHKKK.........",
    ".....KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOHHKKK........",
    "....KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHKKK.......",
    "....KKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKKK......",
    "...KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK......",
    "..KKKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK.....",
    "..KKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKKK....",
    ".KKKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK....",
    ".KKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK...",
    ".KKHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK...",
    ".KKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK..",
    "KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK..",
    "KKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK..",
    "KKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK..",
    "KKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK.",
    "KKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK.",
    "KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK.",
    "KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK.",
    "KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK",
    "KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKK",
    "KKKKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHKKK",
    ".KKKKKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHKKKK.",
    "...KKKKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHKKKK..",
    ".....KKKKKKHHHHHHOOOOOOOOOOOHHHHHHHHHHHHHHKKKK....",
    ".......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK.....",
    "..........KKKKKKKKKKHHHHHHHHHHKKKKKKKKKKKKK.......",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...................KKKKKKKKKKKK..................."
  ] };

  const swirl0 = { x: -24, y: 4, rows: [
    "KKHHH............................................",
    "KKITHHHH.........................................",
    "KKTIIITHHH.......................................",
    "KKTTTTIITHH......................................",
    "KKTTTTTTITHHHH...................................",
    ".KHHHTTTTFFFTHHHHHHHHH.....................HHHHKK",
    "....HHHTTTTTFFFFFFFFTHHHHH.....HHHHHHHHHHHHHTOOKK",
    "......HHTTTTTTTTTTTTFIIITHHHHHHHTIIIOOOOOOOOOOOKK",
    ".......HHHHTTTTTTTTTTTTTIIIIIIIIITTTOOOOOOOOOTTKK",
    "..........HHHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTHKK",
    "..................HHHHHTTTTTTTTTTTHHHHHHHHHHHHH..",
    "......................HHHHHHHHHHHHH.............."
  ] };

  const swirl1 = { x: -24, y: 2, rows: [
    "KKHHHHH..........................................",
    "KKIIITHHH........................................",
    "KKTTTIITHHH................................HHHHKK",
    "KKTTTTTIITHHHHH..........................HHHTOOKK",
    "KKHHTTTTTFFFFTHHHHHHHHH.......HHHHHHHHHHHHTOOOOKK",
    "...HHHTTTTTTTFFFFFFFFTHHHHHHHHHTIIIIOOOOOOOOOTTKK",
    ".....HHHTTTTTTTTTTTTTIIIIIIIIIIITTTTOOOOOOOTTTHKK",
    ".......HHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHH..",
    "...........HHHHHHHHHTTTTTTTTTTTTTHHHHHHHHHHHH....",
    "...................HHHHHHHHHHHHHHH..............."
  ] };

  const swirl2 = { x: -23, y: -2, rows: [
    ".........................................HHHHKK",
    "........................................HHTOOKK",
    "......................................HHHTOOOKK",
    "KKHHHH.............................HHHHTOOOTTKK",
    "KKIITHHHHH................HHHHHHHHHHTOOOOOTTHKK",
    "KKTTIIIITHHHHHHHHHHHH..HHHHTIIIIIIIOOOOOTTTHH..",
    "KKTTTTTTIFFFFFFFFFFTHHHHTIIITTTTTTTOOTTTTHHH...",
    "KKHTTTTTTTTTTTTTTTTFIIIIITTTTTTTTTTTTTHHHH.....",
    "..HHHHHTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHH........",
    "......HHHHHHHHHHHHTTTTTTTTHHHH.................",
    ".................HHHHHHHHHH...................."
  ] };

  const swirl3 = { x: -22, y: -5, rows: [
    ".......................................HHHHKK",
    ".....................................HHHTOOKK",
    "KKHHHH.............................HHHTOOOOKK",
    "KKIITHHHHHHHHH..................HHHHTOOOOTTKK",
    "KKTTIIIIIFFFTHHHH.....HHHHHHHHHHHTOOOOOTTTHKK",
    "KKTTTTTTTTTTFFFTHHHHHHHTIIIIIIIIIOOOOTTTHHH..",
    "KKHTTTTTTTTTTTTFFFFIIIIITTTTTTTTTOTTTTHHH....",
    "..HHHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTHHHH......",
    "..........HHHHTTTTTTTTTTTHHHHHHHHHHH.........",
    ".............HHHHHHHHHHHHH..................."
  ] };

  const swirl4 = { x: -20, y: -9, rows: [
    "KKHHHHH..................................",
    "KKIIITHHHH...............................",
    "KKTTTIIITHHH........................HHHKK",
    "KKTTTTTTFFTHH.....................HHHTOKK",
    "KKHHTTTTTTFTHHHH...............HHHHTOOOKK",
    "...HHHHTTTTFFFTHHHHHHHHHHHHHHHHHTOOOOOTKK",
    "......HHHTTTTTFFFIIIIIIIIIIIIIOOOOOOTTTKK",
    "........HHTTTTTTTTTTTTTTTTTTTTOOOTTTTHHK.",
    ".........HHHHTTTTTTTTTTTTTTTTTTTTTHHHH...",
    "............HHHHHHHHHHHHHHHHHHHHHHH......"
  ] };

  const swirl5 = { x: -18, y: -12, rows: [
    "...............................HHHHKK",
    "KKHHHH.......................HHHTOOKK",
    "KKIITHHH...................HHHTOOOOKK",
    "KKTTIITHHH...............HHHTOOOOTTKK",
    "KKTTTTIFTHHHHHHHHHHHHHHHHHTOOOOTTTHKK",
    "KKHTTTTTFFFFFFFFIIIIIIIIIIIOOTTTHHH..",
    "..HHHTTTTTTTTTTTTTTTTTTTTTTTTTHHH....",
    "....HHHTTTTTTTTTTTTTTTTTTTTTHHH......",
    "......HHHHHHHHHHHHHHHHHHHHHHH........"
  ] };

  const swirl6 = { x: -16, y: -17, rows: [
    "............................HHHKK",
    "..........................HHHTOKK",
    ".........................HHTOOOKK",
    ".......................HHHTOOOTKK",
    "KKHHHH................HHTOOOTTTKK",
    "KKIITHHHH..........HHHHTOOOTTHHK.",
    "KKTTIIITHHHHHHHHHHHHTIIIOTTTHH...",
    "KKTTTTTFFFFFFFIIIIIIITTTTTHHH....",
    "KKHTTTTTTTTTTTTTTTTTTTTTTHH......",
    "..HHHHTTTTTTTTTTTTTTTTHHHH.......",
    ".....HHHHHHHHHHHHHHHHHH.........."
  ] };

  const swirl7 = { x: -13, y: -19, rows: [
    "KKHHHH.....................",
    "KKIITHHH..............HHHKK",
    "KKTTIITHHH..........HHHTOKK",
    "KKTTTTFFTHHHH.....HHHTOOOKK",
    "KKHTTTTTFFFTHHH.HHHTOOOOTKK",
    "..HHHTTTTTTFITHHHTIOOOTTTKK",
    "....HHHTTTTTTIIIIITOTTTHHK.",
    "......HHHHTTTTTTTTTTTHHH...",
    ".........HHHTTTTTTTHHH.....",
    "...........HHHHHHHHH......."
  ] };

  const swirl8 = { x: -11, y: -27, rows: [
    "...........KK..........",
    ".........KKOOK.........",
    ".......KKOOIITK........",
    ".KKKKKKOIIITTTOKKKKKKK.",
    "KKKHHOIITTTTOOOHHHHHKKK",
    "KKKOOTTTTTOOHHHIIOTOKKK",
    "KKKTOTTTHHHHIIIOOOOOKKK",
    "KKKTTIHHOIIIOOOOOOOTKKK",
    "KKKTTTFIIOOOOOOOOOTTKKK",
    ".KKHTTTFFOOOOTIIOTTHKK.",
    "..KHHTTTTFIIIITTTTHHK..",
    "...KHHTTTTTTTTTTTHHK...",
    "....KHHHTTTTTTTHHHK....",
    ".....KKHHHHHHHHHKK.....",
    ".......KKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    paint(sponge);
    paint(filling);
    const layers = [swirl0, swirl1, swirl2, swirl3, swirl4, swirl5, swirl6, swirl7, swirl8];
    layers.forEach((layer, i) => {
      const k = i * 2 + 3;
      const wave = pulse(t, k, k + 5, k + 6, k + 13);
      paint(layer, 0, -Math.round(wave * 2));
    });
    return canvas;
  };
})();
return montblanc_16bit;
}
]);
