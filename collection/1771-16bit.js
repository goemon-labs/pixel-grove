window.pixelBatch("1771-16bit",[
function(){
const papaya_16bit = (() => {
  // パパイア　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#613238", A: "#acbfdf", W: "#fffefa",
    H: "#ac3218", O: "#fa741c", T: "#ff9737", G: "#ffbb37",
    Y: "#ffe579", I: "#ffcf78", F: "#fff2c8", V: "#494c15",
    N: "#80a022", L: "#b6c937", o: "#df401a", w: "#df9570"
  };

  const fruit = { x: -23, y: -27, rows: [
    "......................KKKKKK...................",
    "....................KKKKKKKKKKKK...............",
    "..................KKKKKYYYYKKKKKK..............",
    "................KKKKKYYYYYYYYYYKKK.............",
    "...............KKKKYYYYYTTTTYYYYKKK............",
    "...............KKYYYFFTTTTTTTTTYGKKK...........",
    "..............KKKYYFFFTTTTTTTTTTYGKKK..........",
    "..............KKYYYFFTTTTTOOTTTTTYGKKK.........",
    ".............KKKYYFFFTTOOOOOOTTTTYGGKK.........",
    ".............KKYYFFFTOOOOOOOOOTTTTYGKK.........",
    "............KKKYYFFTTOOOOOOOOOTTTTYGKKK........",
    "............KKYYYTTTOOOOOOOooOOTTTYGGKK........",
    "...........KKKYYYTTTOOOOoooooOOOTTYGGKK........",
    "...........KKYYYTTTTOOooooooooOOTTYYGKK........",
    "..........KKKYYYTTTOOOooHHHoooOOTTTYGKKK.......",
    ".........KKKYYYTTTTOOoHHHHKHHoOOTTTYGGKK.......",
    "........KKKYYYYTTTTOOHHHHwDKHHOOTTTYGGKK.......",
    ".......KKKYYYITTTTOOHHHHKDDKKHHOOTTYGGKKK......",
    "......KKKYYYITTTTTOOHHHKHKKKHHHOOTTYYGGKK......",
    ".....KKKYYYITTTTTOOoHHwDKHKHHHHOOTTTYGGKKK.....",
    "....KKKYYYIITTTTOHHHHKDDKKHHKHHHOTTTYYGGKK.....",
    "...KKKYYIWWTTTTOHHHKHHKKKHHwDKHHOTTTTYGGKKK....",
    "..KKKYYIWWWTTTOHHHwDKHHKKHKDDKKHOOYYTYYGGKKK...",
    ".KKKYYIWWWTTTOHHHKDDKKHwDKHKKKHooOYYYTYGGVKK...",
    ".KKYYIWWWTTTOHHHHHKKKHKDDKKHKHHHoOOYYTYYGGKKK..",
    ".KKYYIWWTTTOOHHHKHHKHKHKKKHHKHHHooOYYYTYGGVKK..",
    ".KKYYTIITTOOOHHwDKHHwDKHKHHwDKHHooOOYYTYGGVKK..",
    ".KKYYTITTOOOHHKDDKKKDDKKHHKDDKKHHooOYYYTGGVKKK.",
    ".KKYYYITTOOOHHHKKKHHKKwDKHHKKKKHHooOOYYTGGNVKK.",
    ".KKGYYTTTOOOHHHHKHHHHKDDKKHHKwDKHooOOYYTGGGVKK.",
    "KKKGYYTTTOOOOHHHHKHHHHKKKHKHKDDKKoOOOTTTYGGVKK.",
    "KKGGYYTTGOOOOHHHwDKHHKHKHwDKHKKKooOOOTTTYGGVKKK",
    "KKGGYYTTGGOOOHHKDDKKwDKHKDDKKHKHooOOOTTTYGGNVKK",
    "KKGGYYTTGGGOOOHHKKKKDDKKKKKKHHHoooOOTTTTYGGNVKK",
    "KKGGYYYGGGGOOOOHHKHHKKKwDKKHHHoooOOOTTTYYGGNVKK",
    "KKGGGYYGGGGGOOOOHHHHHKKDDKKHHooooOOTTTYYYGLNVKK",
    "KKGGGGYTGGGGGOOOoHHHHHHKKKHHoooOOOOTTYYYGGLVKKK",
    "KKKGGGYYTGGGGGGOOOOoHHHHKooooOOOOOTTTYYGGLNVKK.",
    ".KKGGGGYYTTGGGGGOOOOOOOooooOOOOOTTTTYYYGGLVVKK.",
    ".KKKGGGGYYTTTGGGGOOOOOOOOOOOOOOTTTTYYYGGLNVKKK.",
    "..KKVGGGGYYYTTTGGGGOOOOOOOOOOTTTTTYYYGGGNVVKK..",
    "..KKVGGGGGGYYTTTTTGGTOOOOOOTTTTTYYYYGGGLNVKKK..",
    "..KKKVGGGGGGYYYTTTTTTTTTTTTTTTYYYYYGGGLNVVKK...",
    "...KKKNGGGGGGGYYYYYTTTTTTTTTYYYYYGGGGLNNVKKK...",
    "....KKKNLGGGGGGGYYYYYYYTTTYYYYYGGGGGLNNVKKK....",
    ".....KKVVNGGGGGGGGGGGGYYYYYYYGGGGGLNNNVKKK.....",
    ".....KKKVVNNGGGGGGGGGGGGGGGGGGGGGLNNVVKKK......",
    "......KKKVVVNNGGGGGGGGGGGGGGGGGLLNNVVKKK.......",
    ".......KKKVVVVNNLLLGGGGGGGGLLLLNNNVVKKK........",
    "........KKKKVVVNNNNNNNNNNNNNNNNNVVKKKK.........",
    ".........KKKKKVVVNNNNNNNNVVVVVVVKKKKK..........",
    "...........KKKKKVVVVVVVVVVVVVKKKKKK............",
    ".............KKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(fruit);
    const seeds = [[3,-10], [0,-7], [5,-5], [-4,-4], [1,-3], [-7,0], [-2,0], [5,0], [0,2], [7,3], [3,5], [-6,5], [-2,6], [1,8]];
    seeds.forEach(([x, y], i) => {
      const flash = t - i * 3;
      if (flash >= 0 && flash <= 7) {
        dot(x - 1, y - 1, flash < 5 ? "W" : "A");
        if (flash === 2 || flash === 3) dot(x, y - 1, "Y");
      }
    });
    return canvas;
  };
})();
return papaya_16bit;
},
function(){
const durian_16bit = (() => {
  // ドリアン　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    G: "#ffbb37", Y: "#ffff96", I: "#ffcf78", F: "#fff2c8",
    V: "#3b411f", N: "#758327", U: "#afba39", L: "#d8ea55"
  };

  const core = { x: -18, y: -27, rows: [
    "................KKKK...............",
    "............KKKKKKKKK..............",
    "..........KKKKKKKHHKK..............",
    ".........KKKKIIIHHHKKK.............",
    ".........KKIIIIIIIHHKK.............",
    ".........KKHHIIIJHHHKKK............",
    ".........KKHJJOOJJHHHKK............",
    ".........KKKJJOOJJHHHKKK...........",
    "..........KKJJOOOJHHHHKK...........",
    "..........KKHJJOOJJHHHKKK..........",
    "..........KKHJJOOJJHHHHKK..........",
    "..........KKHJJOOJJHHHHKK..........",
    "........KKKKHJJJJJJHHHHKKK.........",
    ".......KKKKGGHJJJJJJHHHKKKK........",
    "......KKKGGGGHJJJJJJHHHOOKKK.......",
    ".....KKKGGGGGHJJJHHHHHHOOOKKK......",
    "....KKKGGGYYYYYYYYHHHHHGOOOKKK.....",
    "...KKKGGGYYYGYYFFFYYGGGOGOOOKK.....",
    "...KKGGGYYYYGYYFFFYYGGGOGGOOKKK....",
    "..KKKGGYYYYYGGYYYYYGGGGOJGOOOKKK...",
    "..KKGGYYYYYYGGGYYYGGGGGOJGGOOOKK...",
    ".KKKGGYYYYFFGGGGGGGGGGGOJGGOOOKKK..",
    ".KKGGGYYYYFFJGGGGGGGGGOOJGGGOOOKK..",
    ".KKGGGYYYYFFJGGGGGGGGGOOJGGGOOOKK..",
    ".KKGGGYYYYFFFJGGGGGGGOOJGGGGOOOKKK.",
    ".KKGGGYYYYYYYJOOGGGOOOOJGGGGOOOHKK.",
    ".KKGGGYYYYYYYYJOOOOOOOJOGGGGOOOOKK.",
    ".KKGGGGYYYYYYYJJJOOOJJJOOGGGOOOOKK.",
    "KKKGGGGGYYYYYYYJJJJJJJGGOJGGOOOOKKK",
    "KKHGGGGGGYYYYYGYYJJJYYGGGOGGOOOOHKK",
    "KKHGGGGGGGYYYYGYYFFFYYGGGOJGOOOOHKK",
    "KKHGGGGGGGGGGGGYYFFFYYGGGOOGOOOOHKK",
    "KKHGGGGGGGGGGGGYYFFFYYGGGGOGOOOOHKK",
    "KKHGGGGGGGGGGGGYYYYYYYGGGGOGOOOOHKK",
    "KKHGGGGGGGGGGGGGYYYYYGGGGGOJOOOOHKK",
    "KKHOGGGGGGGGGGGGGYYYGGGGGGOJOOOOHKK",
    "KKKOGGGGGGGGGGGGGGGGGGGGGGOJOOOOKKK",
    ".KKHOGGGGGGGGJGGGGGGGGGGGOOJOOOHKK.",
    ".KKHOGGGGGGGGJGGGGGGGGGGGOOJOOOHKK.",
    ".KKHOOGGGGGGGGGGGGGGGGGGGOOOOOOHKK.",
    ".KKKOOOGGGGGGGJGGGGGGGGGOOJOOOOKKK.",
    "..KKHOOOGGGGGGJOGGGGGGGOOOJOOOHKK..",
    "..KKHOOOOGGGGGJJOGGGGGOOOJJOOOHKK..",
    "..KKKHOOOOOGGGGJOOOOOOOOOJOOOHKKK..",
    "...KKHHOOOOOOOOJJOOOOOOOJJOOHHKK...",
    "...KKKHOOOOOOOOOJJJOOOJJJOOOHKKK...",
    "....KKKHOOOOOOOOOJJJJJJJOOOHKKK....",
    ".....KKHHOOOOOOOOOOJJJOOOOHHKK.....",
    ".....KKKHHOOOOOOOOOOOOOOOHHKKK.....",
    "......KKKHHHOOOOOOOOOOOHHHKKK......",
    ".......KKKKHHHHOOOOOHHHHKKKK.......",
    "........KKKKHHHHHHHHHHHKKKK........",
    "..........KKKKKHHHHHKKKKK..........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const leftHusk = { x: -26, y: -20, rows: [
    "....................KKK......",
    "...................KKKKK.....",
    "...........KKK.....KKYKKK....",
    "..........KKKKK....KKLYKKKKK.",
    "..........KKYKKKKKKKKLYKKKKKK",
    "..........KKLYKKKKKKVLLUNNHKK",
    ".....KKK..KKVYUKVVVVULLUVNH..",
    "....KKKKKKKKVLLUNNNNULLUUNH..",
    "....KKYKKKKKKULLUNUUULLLUVH..",
    "....KKKYUKKKKULLUUUVUYLLUHV..",
    ".....KKYLUUVVVULLUUVVLYLUHV..",
    ".....KKKULLUUVULLUUUULYUVHV..",
    "......KKVULLUYUULLUVULUUUHV..",
    "..KKKKKKVVULLLYUVUVVLLLUUHV..",
    ".KKKKKKKVVVULLYUVVUULLLUUNH..",
    ".KKYUKKVVVVVVULUUUVULLLUUNH..",
    ".KKKYLUVVNNUVULLUUVVYLLUVVH..",
    "..KKYLLUUUUUVULLUUUVLYUVVNH..",
    "..KKKVULLUUUVULLLUUULYVUUNH..",
    "...KKVVULYUVVVULLUVULUUUUNH..",
    "...KKKVVVLYVUVVVUVVLLLUUUNH..",
    ".KKKKKVNVLYUUUUVVUULLLUUUNH..",
    "KKKKKKVNUULLUUUYUVULLLUUUUH..",
    "KKYLUUVNVULLUUULYVVULLUVVHV..",
    "KKKYLLLUVULLLUVLYUVVVYVVUHV..",
    ".KKYVVULVVULLUVLLUUUVLYUUHV..",
    ".KKKKVVVUVVVUVULLUUUULYUUHV..",
    "..KKKKVVVYUVVUULLUUVULUVUHV..",
    "....KKVVNLYUUVULLLUULLLUUHV..",
    "...KKKKVNUYUUVVULLUVLLLUVUH..",
    "..KKKKULLVLLUUVVVUVULLLUUUH..",
    "..KKYLLLLVULLUUUVYVULLLUUVH..",
    "..KKKYKVVVULLUUUULYVULLUVVH..",
    "...KKYKKVVVULLUVVLYUVVUVVUH..",
    "...KKKKKKVVVVUVVUULLUVVUUUH..",
    "....KKKKKKULVVUUVULLUUUUUUH..",
    ".......KKULLLLUVVULLLUUUUUH..",
    "......KKKLLLVUVVVVULLUVVUUH..",
    "......KKYLVKVVVNNVVVUVVUUUH..",
    "......KKKYKKKVVULNNVVNNNNNH..",
    ".......KKYKKKKVULLLUULNNNUH..",
    ".......KKKKKKKVLLLUVVLLLUNH..",
    "........KKK.KKULLVVVVULLUVHKK",
    "............KKYVKKKVVVLUVNKKK",
    "............KKKYKKKKKKYVKKKK.",
    ".............KKYKKKKKKKYKKK..",
    ".............KKKKK...KKYKK...",
    "..............KKK....KKKKK...",
    "......................KKK...."
  ] };

  const rightHusk = { x: -2, y: -20, rows: [
    "......KKK....................",
    ".....KKKKK...................",
    "....KKKUKK.....KKK...........",
    ".KKKKKNUKK....KKKKK..........",
    "KKKKKKUUKKKKKKKKUKK..........",
    "KKHNNNUUVKKKKKKUUKK..........",
    "..HNVNUUNVVVVKNUVKK..KKK.....",
    "..HNNNUUNNNNNNUUVKKKKKKKK....",
    "..HVNUUUNUUNNUUNKKKKKKUKK....",
    "..VHNUUUNVUNNUUNKKKKNUKKK....",
    "..VHNUNUVVNNUUNVVVNNUVKK.....",
    "..VHVNNUNNNNUUNVNNUUNKKK.....",
    "..VHUNNUNVNUUNNUNUUNVKK......",
    "..VHUNUUUVVNVNNUUUNVVKKKKKK..",
    "..HNNNUUUNUVVNUUUNVVVKKKKKKK.",
    "..HNNNUUUNVUNNUNVVVVVVKKNUKK.",
    "..HVVNUUUVVUNUUNVUNNVVNUUKKK.",
    "..HNVVNNUVUNNUUNVUUNNNUUVKK..",
    "..HNUUVNUNNNUUUNVNNNUUNVKKK..",
    "..HNUUNNUNVNUUNVVVNUUNVVKK...",
    "..HNUUNUUUVVNVVVUVUUVVVKKK...",
    "..HNUNNUUUNUVVUUUNUUVNVKKKKK.",
    "..HUUNNUUUNVUUUUNUUNUNVKKKKKK",
    "..VHVVNUUNVVNUUNNUUNVNVNNUUKK",
    "..VHUVVUVVVUUUVNUUUNVNUUUVKKK",
    "..VHUUVUVUUNUUVNUUNVVUNVVKKK.",
    "..VHUUNUNUNNUUNVNVVVNVVVKKK..",
    "..VHUVNUNVNNUUNUVVUUVVVKKK...",
    "..VHUNUUUNNUUUNVUUUUNVVKK....",
    "..HUVNUUUVNUUNVVUNUNNVKKKK...",
    "..HUNNUUUNVNVVVNNUUVUUNKKKK..",
    "..HVNNUUUNVUVUNNUUNVUUUUUKK..",
    "..HVVNUUNVUUUNNNUUNVVVKKKKK..",
    "..HUVVNVVNUUVVNUUNVVVKKKKK...",
    "..HUUUVVNUUNUVVNVVVVKKK......",
    "..HUUUUNNUUNVNNVVUNKKK.......",
    "..HUUUNNUUUNVVNUUUUNKK.......",
    "..HUUVVNUUNVVVVNVUUUKKK......",
    "..HUUUVVNVVVNNVVVKVUUKK......",
    "..HNNNNNVVNNUNVVKKKKKKK......",
    "..HNNNNUNNUUUNVKKKKKKK.......",
    "..HNNUUUVVNUUUVKK............",
    "KKHVNUUNVVVVUUNKK............",
    "KKKNVNUVVVKKKVUKK............",
    ".KKKKVUKKKKKKKKKK............",
    "..KKKKKKKKK.KKKK.............",
    "....KKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 35, 1, 1);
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
    const t = frame % 62;
    const crack = pulse(t, 5, 21, 28, 47);
    const apart = Math.round(crack * 4);
    paint(core);
    bend(leftHusk, (_, y) => -apart * Math.max(0, 1 - (y - 5) ** 2 / 420));
    bend(rightHusk, (_, y) => apart * Math.max(0, 1 - (y - 5) ** 2 / 420));
    return canvas;
  };
})();
return durian_16bit;
},
function(){
const grapefruit_16bit = (() => {
  // グレープフルーツ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", R: "#da3136", P: "#f65353",
    H: "#8e3920", O: "#d9711a", T: "#f59330", G: "#ffbb37",
    Y: "#ffe579", I: "#ffcf78", F: "#fff2c8", u: "#ff9f76",
    s: "#ff784f"
  };

  const citrus = { x: -25, y: -24, rows: [
    "....................KKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKIIIIIIIYKKKKKKKKK.............",
    "..........KKKKKKIIIIIIFFFFFFFIIIIYKKKKKK...........",
    ".........KKKKIIIIFFFFFWWWWWWWFFFFFIIYKKKKK.........",
    ".......KKKKIIIFFFFWWWWWWRPRWWWWWWFFFFIYKKKK........",
    "......KKKKIIFFFWWWWFWRRPPPPPRRWFWWWWFFFYYKKK.......",
    ".....KKKIIIFFWRRRRRRFPPPPPPPPRRFRRRRRWFFIYKKK......",
    "....KKKIIFFFWWRPPPPPFPPsPPPPPRFPPPPPRRWFFFYKKK.....",
    "...KKKIIFFFWWRRPPPPPPFPsPPuPRRFPsPPPRRWWFFFYKKK....",
    "..KKKIIFFFFWWRPsPPPuPFPPsPuPRFPsPPPPPRRWFFFFYKKK...",
    "..KKIIIFFWWFFRPPssPPuPFPsPuPRFPsPuPPPRFFWWFFIYKKK..",
    ".KKKIIFFWWWRPFFPPPssuPFPsPuRFPsPuPPPFFPRWWWFFYYKK..",
    ".KKIIFFWWRPPPPPFFPPPsuPFPPPPFsPuPPFFPPPPPRWWFFYKKK.",
    ".KKIIFFWRPPPPPuPPFFPPPPFPPRFPPuPFFPPPssPPPRWFFYYKK.",
    "KKKIIFFWRPPPPPPuuPPFFPPPFPRFPPFFPPsssPPPPPRWFFYYKK.",
    "KKIIFFWWWRPsssPPPuuPPFFPIFIPFFPPssPPuuPPPRRWWFFYKKK",
    "KKIIFFWWPPPPPPPPPPPPPPRIFFFIRPPPPPPPPPPPPPPWWFFYYKK",
    "KKIIFFWFFFFFFFFFFFFFFFIFFFFFIFFFFFFFFFFFFFFFWFFYYKK",
    "KKIIFFWWPPPPPPPPPPPPPPRIFFFIRPPPPPPPPPPPPPPWWFFYYKK",
    "KKIIFFWWWRPPPuuuPssPPFFPIFIPFFPPuPPPssssPRRWWFFYYKK",
    "KKYIIFFWRPPPPPsssPPFFPPPFPRFPPFFPuuPPPPPPPRWFFYYYKK",
    "KKTIIFFWRPPPssPPPFFRuPPFRPPFPPPPFFPuuPPPPPRWFFYYTKK",
    "KKYIIFFWWRPPPPPFFRPuPsPFPPPPFusPPPFFPPPPPRWWFFYYHKK",
    "KKYYIIFFWWRRPFFRPPuPsPFRuPsPFPussPPPFFPRRWWFFYYYOKK",
    "KKYTIIIFFWWFFRPPPuPPsPFRuPsPPFuPPssPPRFFWWFFIYYTOKK",
    "KKGYYIIFFFFWWRPPPPPsPFRPuPPsPFPuPPPsPRRWFFFFYYYOOKK",
    "KKGYTYIIFFFWWRRPPPsPPFRPuPPsPRFPPPPPRRWWFFFYYYTOOKK",
    "KKOYYTYIIFFFWWRPPPPPFWPPPPPsPPFPPPPPRRWFFFYYYTOOOKK",
    "KKHYYTTYIIIFFWRRRRRRFRPPPPPPPPRFRRRRRWFFIYYYTTOOHKK",
    "KKKGYYTTYYIIFFFWWWWFWRRPPPPPPRWFWWWWFFFYYYYTTGOOKKK",
    ".KKGYYYTTYYIIIFFFFWWWWRRRPPRRWWWWFFFFIYYYYTTGGOOKK.",
    ".KKOGYFFTTYYYIIIIFFFFFWWRRRWWFFFFFIIYYYYYTTGGOOOKK.",
    ".KKKGGFFFTTTYYYYIIIIIIFFFFFFFIIIIYYYYYYTTTGGGOOKKK.",
    "..KKOGYFFFFTTTYYYYYYYIIIIIIIYYYYYYYYYTTTGYGGOOOKK..",
    "..KKHOGYFFFFTTTTTYYYYYYYYYYYYYYYYYTTTTTGGOOOOOHKK..",
    "..KKKHGGYYFFFYTTTTTTTTYYYYYYYTTTTTTTTGGGGGGOOHKKK..",
    "...KKKOGGGYYFYYYYTTTTTTTTTTTTTTTTTYGGYGGGGOOOKKK...",
    "....KKHOGGGOOYYYYYYYYYTTTTTTTYYYYYGGGOOGGOOOHKK....",
    "....KKKHOGGGGYYYYYYYYYYYYYYYYYYYGGGGGGGGOOOHKKK....",
    ".....KKKHHOGGGGYYYYYYYYOOYYYYYYGGGGGGGOOOHHKKK.....",
    "......KKKHHOGGGGGGOOYYYYYYGGGGOOGGGGGOOOHHKKK......",
    ".......KKKHHHOGGGGGGGGGGGGGGGGGGGGGOOOHHHKKK.......",
    "........KKKKHHHOOGGGGGGGGGGGGGGGOOOOHHHKKKK........",
    ".........KKKKHHHHOOOOGGGGGGGOOOOOOHHHHKKKK.........",
    "...........KKKKHHHHHHHOOOOOOOHHHHHHHKKKK...........",
    "............KKKKKKHHHHHHHHHHHHHHHKKKKKK............",
    "..............KKKKKKKKHHHHHHHKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(citrus);
    for (let i = 0; i < 10; i++) {
      const shineAt = (t + 60 - i * 6) % 60;
      const a = (i + .5) * Math.PI / 5;
      const r = 10 + Math.round(shineAt / 3);
      const x = Math.round(r * Math.cos(a));
      const y = -6 + Math.round(.75 * r * Math.sin(a));
      if (shineAt < 14) shine(x, y, Math.min(2, 13 - shineAt, Math.floor(shineAt / 2)));
    }
    return canvas;
  };
})();
return grapefruit_16bit;
},
function(){
const passionfruit_16bit = (() => {
  // パッションフルーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#32152f", W: "#fffefa", j: "#5e2223",
    H: "#8e3920", J: "#b2501e", O: "#d9711a", T: "#f59330",
    G: "#ffbb37", Y: "#ffe579", I: "#ffcf78", F: "#fff2c8",
    f: "#53183d", g: "#802056", h: "#bc4366", p: "#de6782",
    u: "#ffafb0"
  };

  const rind = { x: -25, y: -24, rows: [
    ".....................KKKKKKKKK.....................",
    "................KKKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKKgggggggKKKKKKKKK.............",
    "...........KKKKKKggggguuuuuuugggggKKKKKK...........",
    ".........KKKKKggguuuuFFFFFFFuuuuuugggKKKKK.........",
    "........KKKKggpuuFWWWFFFFFFFFFFFuuuupggKKKK........",
    ".......KKKggpuFFWWWWWFFFFFFFFFFFFFFuuupggKKK.......",
    "......KKKgguFFWWWWWFFIIIIIIIFFFFFFFFFuuuggKKK......",
    ".....KKKgpuFFFWWWIIIIIHHHHHHHIIIFFFFFFuuupgKKK.....",
    "....KKKgpFWWFFIIIIHHHHHHHHHHHHHHHIIFFFFFuupgKKK....",
    "...KKKgpFWWWFIIIHHHHHHJJJJJJJHHHHHHIFFFFFuupgKKK...",
    "..KKKgpFWWWIIIIHHHJJJJJJJJJJJJJJJHHHIIFFFFuupgKKK..",
    "..KKgpuFWWIIIHHHJJJJJJOOOOOOOJJJJJJHHHIFFFuuupgKK..",
    ".KKKgpFWWWIIHHJJJJOOOOOOOOOOOOOOOJJJJHHIFFFuupgKKK.",
    ".KKgpFWWWIIHHJJJOOOOOOOOOOOOOOOOOOOJJJHHIFFFuupgKK.",
    ".KKgpFWWIIIHJJOOOOOOOOOOOOOOOOOOOOOOOJJHIFFFuupgKK.",
    "KKKgpFFIIIHJJOOOOOOOOOOOOOOOOOOOOOOOOOJJHIFFuupgKKK",
    "KKgpFFFIIIJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJIFFFuupgKK",
    "KKgpFFIIIHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHIFFuupgKK",
    "KKgpFFIIIHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHIFFuupgKK",
    "KKgpFFIIIJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJIFFuupgKK",
    "KKgpFFIIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJIFFuupgKK",
    "KKDgpFIIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJIFuupgDKK",
    "KKggpFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFuupgfKK",
    "KKggpFFIIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJIFFuupgfKK",
    "KKgDgpFFIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJFFuupgDfKK",
    "KKgfgpuFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFuuupgffKK",
    "KKgfDgpFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFuupgDffKK",
    "KKfgfDgpFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOIFFuupgDfffKK",
    "KKKgfDDgpFFIIIOOOOOOOOOOOOOOOOOOOOOOOIFFuupgDDffKKK",
    ".KKghfDDgpuFFIIIOOOOOOOOOOOOOOOOOOOIFFuuupgDDfffKK.",
    ".KKggfpDDgguFFIIIIOOOOOOOOOOOOOOOIIFFuuuggDDffffKK.",
    ".KKDgffpDDggpuFFFIIIIIOOOOOOOIIIFFFuuupggDDffffDKK.",
    ".KKKggffpDDDggpuuFFFFIIIIIIIFFFFuuuupggDDDfffffKKK.",
    "..KKfgffpppDDDggguuuuFFFFFFFuuuuuugggDDDgffffffKK..",
    "..KKKgfffppfDDDDDggggguuuuuuugggggDDDDDgffffffKKK..",
    "...KKDgfffffffDDDDDDDDgggggggDDDDDDDDggffffffDKK...",
    "...KKKffffffffhhhDDDDDDDDDDDDDDDDDgggffffffffKKK...",
    "....KKKffffffffhhhhhhhDDDDDDDhhhhgggffffffffKKK....",
    ".....KKDffffffffhhhhhhhhhhhhhhhhggfffffffffDKK.....",
    ".....KKKDfffffffffhhhhhhhhhhhhggffffffffffDKKK.....",
    "......KKKDffffffffffhhhhhhhffffffffffffffDKKK......",
    ".......KKKKDgffffffffffffffffffffffffffDKKKK.......",
    "........KKKKDfgfffffffffffffffffffffffDKKKK........",
    "..........KKKDDfgfffffffffffffffffffDDKKK..........",
    "...........KKKKDDDffgggffffffffffDDDKKKK...........",
    "............KKKKKKDDDDfffffffDDDDKKKKKK............",
    "..............KKKKKKKKDDDDDDDKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const jelly = { x: -16, y: -13, rows: [
    "...........GGGTTTTT.............",
    "..........GYYjGTTGGGTTT.........",
    ".....GGGTGGGIKKGGYYjGTTGGG......",
    "....GYYjGTGGjKKGGGIKKGGYYjG.....",
    "...GGGIKKGTGjjjJGGjKKGGGIKKG....",
    "....GGjKKJJTJjJTTGjjjJGGjKKJJ...",
    "...TTGjjGGGTTTTGGGJjJTTGjjjJTT..",
    "..GGGTJGYYjGTTGYYjGTTGGGJjJTTT..",
    ".GYYjGGGGIKKGGGGIKKGGYYjGTGGGT..",
    "GGGIKKGGGjKKJJGGjKKGGGIKKGYYjGT.",
    ".GGjKKJJGjjjJTTGjjjJGGjKGGGIKKG.",
    "..GjjGGGTJjGGGTTJjGGGGjjjGGjKKJJ",
    "...JGYYjGTGYYjGTTGYYjGJjJTGjjjJ.",
    "...GGGIKKGGGIKKGGGGIKKGGGTTJjJ..",
    "...TGGjKKJGGjKKJJGGjKGYYjGTTTT..",
    "....TGjjjJTGjjGGGTGjGGGIKKGTT...",
    ".....TJjJTTTJGYYjGTJjGGjKKJJ....",
    "......TTTTTTGGGIKKGTTTGjjjJ.....",
    "........TTTTTGGjKKJJTTTJjJ......",
    "..........TTTTGjjjJTTTT.........",
    "..............TJjJT............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(rind);
    bend(jelly, (_, y) => Math.sin(phase + .25 * y), Math.round(.82 * Math.cos(phase)));
    for (let k = 0; k < 3; k++) {
      const beat = (t + 16 * k) % 48;
      if (beat < 9) shine([-10, 3, 9][k], [-4, -9, 1][k], Math.min(beat, 8 - beat, 2));
    }
    return canvas;
  };
})();
return passionfruit_16bit;
},
function(){
const cacao_16bit = (() => {
  // カカオの実　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b24019",
    O: "#e76213", T: "#ff9923", G: "#ffbb37", Y: "#ffe579",
    I: "#ffcf78", F: "#fff2c8", y: "#ba7746"
  };

  const fruit = { x: -19, y: -26, rows: [
    "..................KKK..................",
    "................KKKKKKK................",
    "...............KKKKHKKKKK..............",
    ".............KKKKHHOHHKKKKK............",
    "............KKKKHHOOOHHHKKKKK..........",
    "..........KKKKHHOOOOOOOHHHKKKKK........",
    ".........KKKKHHOOOOOOOOOHHHHKKKK.......",
    ".......KKKKHHHOOOOOIOOOOOJHHHHKKK......",
    "......KKKKHHOOOOOIIIIOOOOOOJHHHKKK.....",
    ".....KKKHHHOOOOFFFIIIIIOOOOOJJHHKK.....",
    ".....KKHHJOOOOWWWFFIIFFFOOOOOJJHKKK....",
    "....KKKHJJOOOIWWWFFIWWWFFOOOOOJHHKK....",
    "....KKHJJOOOIyWWWFFyWWWFFIIOOOJJHKKK...",
    "...KKKHJJOOOIyFFFFFyWWWFFyIIOOOJHHKK...",
    "...KKHJJOOOIIyFFFFFyFFFFFyIIIOOJJHKKK..",
    "..KKKHJJOOOIFFFIIFyyFFFFFyIIIOOOJHHKK..",
    "..KKHJJOOOFWWWWWFIyIyFFFFIIIIOOOJJHKKK.",
    ".KKKHJJOOFFWWWWWFFIIFWWWWWFIIOOOOJHHKK.",
    ".KKHJJOOOFFWWWWWFFIFFWWWWWFFIIOOOJJHKK.",
    ".KKHJJOOOFFFFFFFFFIFFWWWWWFFIyOOOJJHKK.",
    ".KKHJJOOIyFFFFFFFIyFFFFFFFFFIyOOOJJHKK.",
    ".KKHJJOOIIyyFFFIIyyyFFFFFFFIyyOOOJJHKK.",
    ".KKHJJOOIIFWWWWWFIIIyyFFFIIyyIOOOJJHKK.",
    ".KKHJJOOIFFWWWWWFFIIFWWWWWFIIIOOOJJHKK.",
    "KKKHJJOOIFFWWWWWFFIFFWWWWWFFIIOOOJJHKK.",
    "KKHHJJOOIFFFFFFFFFIFFWWWWWFFIyOOOJJHKKK",
    "KKHHJJJOIyFFFFFFFIyFFFFFFFFFIyOOJJJHHKK",
    "KKHHJJJOIIyyFFFIIyyyFFFFFFFIyyOOJJJHHKK",
    "KKHHJJJOOIFWWWWWFIIIyyFFFIIyyIOOJJJHHKK",
    "KKHHJJJOOFFWWWWWFFIIFWWWWWFIIOOOJJJHHKK",
    "KKHHJJJOOFFWWWWWFFIFFWWWWWFFIOOOJJJHHKK",
    "KKHHJJJOOFFFFFFFFFIFFWWWWWFFIyOOJJJHHKK",
    "KKKHHJJOOyFFFFFFFIyFFFFFFFFFIyOOJJJHHKK",
    ".KKHHJJJOIyyFFFFFFyyFFFFFFFIyyOOJJHHHKK",
    ".KKKHHJJOIIyyyWWWFFIyFFFFIIyyOOJJJHHHKK",
    "..KKHHJJJOIIIyWWWFFIWWWFFyyyIOOJJHHHHKK",
    "..KKKHHJJOOIIyWWWFFyWWWFFyIIOOJJJHHHKKK",
    "...KKHHJJJOIIyFFFFFyWWWFFyIIOOJJHHHHKK.",
    "...KKKHHJJOOIyFFFFFyFFFFFyIOOJJJHHHKKK.",
    "....KKHHJJJOOIyFFFyyFFFFFyOOOJJHHHKKK..",
    "....KKKHHJJOOOyyyyyIyFFFyOOOJJHHHHKK...",
    ".....KKHHHJJOOIyyyIIyyyyyOOOJJHHHKKK...",
    ".....KKKHHHJOOOIIIIIIyyyOOOJJHHHKKK....",
    "......KKHHHHJOOOIIIIIIIOOOOJJHHKKK.....",
    "......KKKHHHJOOOOOOOOOOOOOJJHHHKK......",
    ".......KKKHHHJJOOOOOOOOOOJJHHHKKK......",
    "........KKKHHHJJJOOOOOOJJJHHHKKK.......",
    ".........KKKHHHJJJJOOJJJHHHKKKK........",
    "..........KKKKHHHHHJJJJHHHKKKK.........",
    "...........KKKKHHHHHHHHHHKKK...........",
    ".............KKKHHHHHHHKKKK............",
    "..............KKKKKKKKKKKK.............",
    "...............KKKKKKKKK..............."
  ] };

  const peel = { x: -17, y: -26, rows: [
    "...............KKK............",
    "..............KKKKK...........",
    ".............KKKOKKK..........",
    "............KKKOOHKKK.........",
    "...........KKKOTJJHKKK........",
    "..........KKKOTTJJHHKKK.......",
    ".........KKKOOTOOJJHHKKK......",
    "........KKKJOTTJGJJHHHKKK.....",
    ".......KKKJOTTTJGOJJHHHKKK....",
    "......KKKJOTTTTOGOJJHHHHKK....",
    ".....KKKHOOTTTOGGOOJJHHHKKK...",
    ".....KKHOOTTTTJGGGOJJHHHHKK...",
    "....KKKHOOTIITJGGGOOJJHHHKKK..",
    "....KKHOOTTIITOGGGOOJJHHHHKK..",
    "...KKKHOOTIIIJOGGGOOJJTTHHKK..",
    "..KKKHJOOTIITJOYYGOOJJTTHHKKK.",
    "..KKHJOOTIIITJGYYGOOJJTTHHHKK.",
    ".KKKHJOOTIITOOGYYGOOOJTTTHHKKK",
    ".KKHJJOOIIITOOGYYGOOOJJTTHHHKK",
    "KKKHJOOTIITTJOGYYGGOOJJTTHHHKK",
    "KKHJJOOTTTTTJOGYYGGOOJJTTHHHKK",
    "KKHJJOOTTTTOJOGYYGGOOJJTTHHHKK",
    "KKHJJOTTTTTOJOGYYGGOOJJJHHHHKK",
    "KKHJJOTTTTTOJOGGGGGOOOJJJHHHKK",
    "KKHJJOTTTTTOJOGGGGGOOOJJJHHHKK",
    "KKHJJOTTTTTOJOGGGGGOOOJJJHHHKK",
    "KKHJJOTTTTTJJOGGGGGOOOJJJHHHKK",
    "KKHJJOOTTTTJJOGGGGGOOOJJJHHHKK",
    "KKHJJOOTTTOJJOGGGGGOOOJJJHHHKK",
    "KKHJJOOTTTOJJOGGGGGOOOJJJHHHKK",
    "KKHJJOOTTTOJJOGGGGGOOOJJJHHHKK",
    "KKHJJOOTTTOOJOGGGGGOOJJJJHHHKK",
    "KKHJJJOOTTOOJOGGGGOOOJJJHHHHKK",
    "KKHJJJOOOOOOOOGGGGOOOJJJHHHHKK",
    "KKKJJJJOOOOOOJGGGGOOOJJJHHHKKK",
    ".KKHJJJOOOOOOJOGGGOOOJTTHHHKK.",
    ".KKKHJJJOOOOOOOGGGOOOJTTHHHKK.",
    "..KKKJJJOOOOOOJOGGOOOTTTHHHKK.",
    "...KKHJJJOOOOOJOGGOOJTTHHHKKK.",
    "...KKKHJJOOOOOJOOGOOTTTHHHKK..",
    "....KKKHJJOOOOOOOGOOTTHHHHKK..",
    ".....KKHJJJOOOOJOOOOTTHHHHKK..",
    ".....KKKHJJJOOOJOOOOJHHHHKKK..",
    "......KKKHJJOOOJJOOJHHHHHKK...",
    ".......KKHHJJOOOJOOJHHHHKKK...",
    ".......KKKHHJJOOJJOHHHHKKK....",
    "........KKKHHJJOJJHHHHKKK.....",
    ".........KKKKHHJJJHHHKKK......",
    "..........KKKKHHJHHHKKK.......",
    "............KKKHHHHKKK........",
    ".............KKKKHKKK.........",
    "..............KKKKKK..........",
    "................KKK..........."
  ] };

  const tip = { x: -4, y: -27, rows: [
    "...KK....",
    "..KHHKKK.",
    "..KHHHHHK",
    ".KHOOHHHK",
    ".KHOOOHHK",
    "KHHHOOHK.",
    "KHHHOOHK.",
    ".KKKHHHK.",
    "....KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 34, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const slide = pulse(t, 5, 22, 31, 50);
    paint(fruit, Math.round(3 * slide), 0);
    tilt(peel, 0, 16, -.29 * slide, -Math.round(6 * slide));
    paint(tip, Math.round(3 * slide), 0);
    return canvas;
  };
})();
return cacao_16bit;
},
function(){
const artichoke_16bit = (() => {
  // アーティチョーク　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", V: "#233d32", N: "#50803d", U: "#9cbc47",
    L: "#d9ee61", g: "#84558a"
  };

  const bud = { x: -22, y: -26, rows: [
    ".................KKKKKKKKK...................",
    "...............KKKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKVKKKKKKKKK.............",
    "...........KKKKKKKVKVVgVVKKKKKKKKK...........",
    "..........KKKVKKVVVVVNggVVVVVKKVKKK..........",
    "........KKKKKgVNNVVVNgggNVVVVVVgKKKK.........",
    ".......KKKKKVggVNVVVUggggNVVVVNggKKKK........",
    "......KKKKKNgggNVVVUggUggNVVVUgggVKKKK.......",
    ".....KKKKNVNggggNVUUULUUNNNVUUggggVKKKK......",
    ".....KKKNNVggLggVUUUULUUUNNNVggUggVVKKKK.....",
    "....KVKKNNVVULUUVUUULUUUUNNNVUUNNVVVVKKVK....",
    "...KKgVVNNVVULUUVUUULUUUUNNNVUUNNVVVVVVgKK...",
    "...KKggNVVVVULUUVUUULUUUNNNNVUUNNVVVVNUggK...",
    "..KKgggNNNVNULUVgVULUUUUNNNVgVNNNNVNUUgggKK..",
    "..KKggggUNNNVUUNggVLUUUUNNVNggNNVNUUUUggggK..",
    ".KKggVggUUNNNNVgggNVUUUNNVNgggVNUUUUUggVggKK.",
    ".KKKNVLUUUUNNVUggggNVUUNVNUggggVUUUULNNVVKKK.",
    ".KKKNVULUUUUVNggLggNNVNVUUggUggNVULLUNNVVKKK.",
    "KKKKNVULUUUUVUULUUUNNNVUUUULUUNNVLUUNNNVVKKK.",
    "KKKNNVULUUUVUUULUUUUNVUUUULUUUNNNVUUNNNVVKKKK",
    "KKKNNNUULUUVUUULUUUUNVUUUULUUUNNNVUNNNNNVVKKK",
    "KKKNVNUULUUVUUULUUUUNVUUULUUUUNNNVUNNNNNVVKKK",
    "KKKNVNUUUUUVUULUUUUNNVUVULUUUNNNNVNNNNNNVVKKK",
    "KKKNVVUUUUVNUULUUUUNVNVgVUUUUNNNNNVNNNNNVVKKK",
    "KKKNNVVUUUVNUULUUUUNVVNggVUUUNNNNNVNNNNVVVKKK",
    "KKKNNNVVNUVNUUUUUUNVNUgggNVUNNNNNNVNNVVVVVKKK",
    "KKKVNNNVVVVVUUUUUUVNUUggggNVNNNNNNVNVVVVVVKKK",
    "KKKKNNNNNVVVVUUUVVUUUggUggNNVNNNNVVVNVVVVKKKK",
    ".KKKNNNNNNVVVVNVUUUUUULUUNNNNVNVVVVNNVVVVKKK.",
    ".KKKVNNNNNNVNVVUUUUUULUUUNNNNNVVNVNNVVVVVKKK.",
    ".KKKVNNNNNNNNNVUUUUUULUUUNNNNNVNNNNNVVVVVKKK.",
    ".KKKKVNNNNNNNNVUUUUULUUUUNNNNNVNNNNVVVVVKKKK.",
    "..KKKVNNNNNNNNNUUUUULUUUNNNNNNNVNNNVVVVVKKK..",
    "..KKKKVNNNNNNVNUUUULUUUUNNNNNNNVNNVVVVVKKKK..",
    "...KKKVVNNNNNVNUUUUUUUUNNNNNNNNVNVVVVVVKKK...",
    "...KKKKVNNNNNVVUUUUUUUUNNNNNNNNVNVVVVVKKKK...",
    "....KKKKVNNNNNVVVUUUUUNNNNNNNNVNVVVVVKKKK....",
    ".....KKKKVVNNNNNVVNNUUNNNNNNVNVVVVVVKKKK.....",
    "......KKKKVVNNNNNVVVNNNNNNVVNVVVVVVKKKK......",
    ".......KKKKVVVNNNNNVVVNNVVNVVVVVVVKKKK.......",
    "........KKKKVVVVVVNNVVVVVVVVVVVVVKKKK........",
    ".........KKKKKVVVVVVVVVVVVVVVVVKKKKK.........",
    "..........KKKKKKVVVVVVVVVVVVVKKKKKK..........",
    "...........KKKKKKNUUVVVVVVVVKKKKKK...........",
    ".............KKKKNUUUUUNNVVKKKKK.............",
    "............KKKKVNLUUUUNNVVKKK...............",
    "............KKKVVNULUUUNNVVKKK...............",
    "............KKKKVVULUUUNNVVKKK...............",
    ".............KKKVVNNUUUNNVKKKK...............",
    ".............KKKKVVVVVVVVVKKK................",
    "..............KKKKKKKVVVVKKKK................",
    "...............KKKKKKKKKKKKK.................",
    "................KKKKKKKKKKK..................",
    "....................KKKKKK..................."
  ] };

  const leftLeaf = { x: -21, y: -8, rows: [
    "...K................",
    "..KVKK..............",
    "..KgNVKK............",
    "..KggNNVKK..........",
    ".KgggUNNNVKK........",
    ".KggggUNNNNVKK......",
    "KggVggUUUNNNNVKK....",
    ".KKVULUUUUNNNNNVKK..",
    "..KVULUUUUUUNNNNNVK.",
    "..KVUULUUUUUUNNNNVK.",
    "..KVUULUUUUUUNNNNVK.",
    "..KNUUULUUUUNNNNNNVK",
    ".KVNUUULUUUUNNNNNNVK",
    ".KVNUUUUUUUNNNNNNNVK",
    ".KVVUUUUUUUNNNNNNNVK",
    "..KVVVUUUUNNNNNNNVK.",
    "...KVVVNUUNNNNNVVK..",
    "....KKVVNNNNNVVKK...",
    "......KVVVNVVVK.....",
    ".......KVVVVVK......",
    "........KKVKK.......",
    "..........K........."
  ] };

  const rightLeaf = { x: 2, y: -8, rows: [
    "................K...",
    "..............KKVK..",
    "............KKVNgK..",
    "..........KKVNNUggK.",
    "........KKVNNUUgggK.",
    "......KKVNUUUUUggggK",
    "....KKVUUUUUULggVggK",
    "..KKVUUUUUUULUNNVKK.",
    ".KVUUUUUUUULUNNNVK..",
    ".KVUUUUUUULUNNNNVK..",
    ".KVUUUUULLUUNNNNVK..",
    ".KNUUUULUUUNNNNNNVK.",
    "KVNUUULUUUUNNNNNNVK.",
    "KVNUUUUUUUNNNNNNNVK.",
    "KVVUUUUUUUNNNNNNNVK.",
    ".KVVVUUUUNNNNNNNVK..",
    "..KVVVNUUNNNNNVVK...",
    "...KKVVNNNNNVVKK....",
    ".....KVVVNVVVK......",
    "......KVVVVVK.......",
    ".......KKVKK........",
    ".........K.........."
  ] };

  const outer = { x: -11, y: -2, rows: [
    "...........K...........",
    "..........KVK..........",
    "........KKVgVKK........",
    ".......KVVNggVVK.......",
    "......KVNUgggNNVK......",
    "....KKVNUUggggNNVKK....",
    "...KVVUUUggUggNNNVVK...",
    "..KVUUUUUULUUNNNNNNVK..",
    ".KVUUUUUULUUUUNNNNNNVK.",
    ".KVUUUUUULUUUUNNNNNNVK.",
    ".KVUUUUULUUUUUNNNNNNVK.",
    "KVNUUUUULUUUUNNNNNNNNVK",
    "KVNUUUUUUUUUUNNNNNNNNVK",
    "KVVUUUUUUUUUNNNNNNNNNVK",
    ".KVVVUUUUUUUNNNNNNNVVK.",
    "..KKVVVNNUUNNNNNNVVKK..",
    "....KKVVVNNNNNNVVKK....",
    "......KVVVVNNVVVK......",
    ".......KKVVVVVKK.......",
    ".........KKVKK.........",
    "...........K..........."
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
    paint(bud);
    const open = pulse(t, 2, 21, 26, 48);
    tilt(leftLeaf, -7, 11, -.196 * open);
    tilt(rightLeaf, 7, 11, .196 * open);
    stretch(outer, 0, 16, 1, 1 - .17 * open);
    return canvas;
  };
})();
return artichoke_16bit;
},
function(){
const beansprout_16bit = (() => {
  // もやし　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", G: "#ffbb37", Y: "#ffe579", I: "#ffe4ad",
    F: "#fffad8", y: "#b67544"
  };

  const stalk = { x: -20, y: -16, rows: [
    "........................KKKKK.......",
    ".......................KKKKKKK......",
    "......................KKKyyyKKK.....",
    ".....................KKKyIIIyKKK....",
    ".....................KKyIFFFIyKK....",
    ".....................KKyWWWFIyKK....",
    ".....................KKyWWWFIyKK....",
    ".....................KKyWWWFIyKK....",
    ".....................KKyWWWFIyKK....",
    ".....................KKyWWWFIyKKK...",
    ".....................KKyWWWFFIyKK...",
    ".....................KKyWWWWFIyKKK..",
    ".....................KKKWWWWFFIyKKK.",
    "......................KKyWWWWFFIyKK.",
    "......................KKKWWWWFFIyKKK",
    ".......................KKKWWWWFFIyKK",
    "........................KKWWWWFFIyKK",
    "........................KKKWWWFFIyKK",
    "........................KKyWWWFFIyKK",
    "........................KKyWWWFFIyKK",
    ".......................KKKWWWWFIyKKK",
    "......................KKKyWWWWFIyKK.",
    "...................KKKKKyWWWWFFIyKK.",
    "...............KKKKKKKKWWWWWWFIyKKK.",
    ".............KKKKKKKWWWWWWWWFIyKKK..",
    "............KKKKyWWWWWWWWWWFFIyKK...",
    "...........KKKyWWWWWWWWWWFFFIyKKK...",
    "..........KKKyWWWWWWWWFFFFFIyKKK....",
    ".........KKKyWWWWWWFFFFFFIIyKKK.....",
    "........KKKyWWWWWFFFFFIIIyyKKK......",
    ".......KKKyWWWWWFFIIIIyyyKKKK.......",
    "......KKKyWWWWWFIIyyyyKKKKKK........",
    ".....KKKyWWWWWFIyyKKKKKKKK..........",
    "....KKKyIWWWWFIyKKKKKKK.............",
    "...KKKIIFWWWFIyKKKK.................",
    "..KKKIIIIFFFIyKKK...................",
    "..KKIIIIIIIIyKKK....................",
    ".KKKIIIIIIIyKKK.....................",
    "KKKIIIIIIIyKKK......................",
    "KKIIIIKyyyKKK.......................",
    "KKKIKKKKKKKK........................",
    ".KKKKKKKKKK.........................",
    "..KKK..............................."
  ] };

  const seed = { x: -13, y: -26, rows: [
    ".........KKKKKKKK................",
    "......KKKKKKKKKKKKKK.............",
    "....KKKKKKGGGGGOKKKKK............",
    "...KKKKGGYYYGGGGGGOKKKKKK........",
    "..KKKGYYYYYYYYYGGGGGKKKKKKKK.....",
    ".KKKGYYYYFFFYYYYGGGGGGGGKKKKKK...",
    ".KKGGYYFFFFFYYYYGGGYYYYYGGGKKKK..",
    "KKKGYYYFFFYYYYOGGYYYFFFYYYGGOKKK.",
    "KKGGYYYYYYYYYOGGYYYYFFFFFFYGGOKK.",
    "KKGGYYYYYYYYYGGYYYYYYYFFFFYYGGKKK",
    "KKGGGYYYYYYYOGGJJYYYYYYYYYYGGGOKK",
    "KKJGGYYYYYYYOGGJJJJYYYYYYYGGGGOKK",
    "KKJGGGYYYYYYOOGGJJJJJYYYGOOOGOOKK",
    "KKHJGGGGGYYYHOOGGGJJJOOOOGGGOOHKK",
    "KKKJJGGGGGGGGOOOGGGGJJGGGGGOOOKKK",
    ".KKHJOOGGGGGGHOOOOOGGGGGOOOOOHKK.",
    ".KKKJJJOOOGGGGHHOIOOOOOOOOOHHKKK.",
    "..KKHHJJOOOOOOOHIIIOOOOOHHHHKKK..",
    "..KKKKHJJJJOOOOIIIIIHHHHHHHKKK...",
    "...KKKKHHHJJJJJHIIIHHHHHKKKKK....",
    ".....KKKKKHHHHHKKIKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKK.............."
  ] };

  const tip = { x: -26, y: 19, rows: [
    "..........KKKK.",
    ".......KKKKKKKK",
    ".....KKKKKKIIKK",
    "...KKKKKIIIIKKK",
    ".KKKKKIIIIIKKK.",
    "KKKKIIIIIIKKK..",
    "KKIIIIKKKKKK...",
    "KKKKKKKKKKK....",
    ".KKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 33, 1, 1);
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
    const t = frame % 54;
    const sway = Math.sin(t * Math.PI / 27);
    paint(seed);
    tip.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = tip.x + i;
        const wave = Math.round(.29 * Math.max(0, -17 - x) * Math.sin((t - 6) * Math.PI / 27));
        dot(x + Math.round(3 * sway), j + tip.y + wave, row[i]);
      }
    });
    bend(stalk, (_, y) => Math.max(0, y + 8) * sway * .10);
    return canvas;
  };
})();
return beansprout_16bit;
},
function(){
const taro_16bit = (() => {
  // 里芋　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#612f28", J: "#88432d",
    O: "#b0643c", T: "#ca8051", I: "#ffdfac", F: "#fff2c8",
    y: "#dfa371", w: "#d99367"
  };

  const root = { x: -23, y: -24, rows: [
    "...............KKKKKKKKKKKKKKKK................",
    "..............KKKKKFFFFFIIIKKKKKK..............",
    ".............KKFFFFFFFFFFFFFIIIHKK.............",
    "............KHFFFWWWWWFFFFFFFIIIIHKK...........",
    "...........HJFFFFFFFFFFFFFFFTTIIIyHHKK.........",
    "..........KJyIFFFFFFFFFFFFFFFIIIIIyHKKK........",
    ".........KJJJyIFFFFFFFFFFFFFIIIIIyJHHKKK.......",
    "........KKKJJJIIIIIFFFFFIIIIIIIIIJHHHHKK.......",
    ".......KKKHHJJJJIIIIIIIIIIIIIIIJJHHHHHKKK......",
    ".......KHHHHTHJJJJJJIIIIIIIJJJJHHHJHJJHKK......",
    "......KKHHJJHTTHHHHJJJJJJJHHHHHHOOHJJHHKKK.....",
    ".....KKKHHHJJJwwwwTTHHHHHHHTTTTOHJJJHHHHKK.....",
    ".....KKHJHHHHJJJJwwwwwwTTTTTHJJJJJHHHHJHKKK....",
    "....KKKJOTHHHHHHHJJJJJJJJJJJJJHHHHHHHJJHHKK....",
    "...KKHHHHTIIHHHHHHHHHHHHHHHHHHHHHHHOJJHJJHKK...",
    "...KKHHJJHIIIIIIHHHHHHHHHHHHHHHOOOOOJHJJHHKK...",
    "..KKKHHHJJJJwwwwwTTTTTTTTTTTTTOOOOHJJJJHHHKKK..",
    "..KKHHHHHHHJJJJJwwwwwwwTTTTTOOHJJJJJHHHHHHHKK..",
    "..KKHHOHHHHHHHHHJJJJJJJJJJJJJJJHHHHHHHHHJHHKK..",
    ".KKKHJOOTIHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHKK..",
    ".KKHHHHTTIIIIITHHHHHHHHHHHHHHHHHOOOOOJJJHJJHKK.",
    ".KKHHJJHTIIIIITTTTTTTTTTTTTTTOOOOOOOOOJHJJHHKK.",
    ".KKHHHHJJJHwwwwwTTTTTTTTTTTTTTOOOOOOHJJJHHHHKK.",
    ".KKHHHHHHJJJJJJwwwwwwwwTTTTTTTHHJJJJJHHHHHHHKK.",
    ".KKHHOHHHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHHJHHKK.",
    "KKKHJOOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHKKK",
    "KKHHJOOOTTTIIIHHHHHHHHHHHHHHHHHHHOOOOOJJJJHHHKK",
    "KKHHHHHOTTTTTIITTTTTTTTTTTTTTTTTOOOOOOJJHJJHHKK",
    "KKHHHJJHTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJHJJHHHKK",
    "KKHHHHHJJJHwwwwwTTTTTTTTTTTTTTTOOOOOHJJJHHHHHKK",
    "KKKHHHHHHJJJJJJwwwwwwwwTTTTTTTHHJJJJJHHHHHHHKKK",
    ".KKHHJHHHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHHJHHKK.",
    ".KKKHHJOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHKK.",
    "..KKHHJJOOOOOOHHHHHHHHHHHHHHHHHHHOOOOJJJJJHKKK.",
    "..KKKHHHHOOOOOOOTTTTTTTTTTTTOOOOOOOOJJHJJHHKK..",
    "...KKHHJJHOOOOOOOOTTTTTTTOOOOOOOOOOJJHJJHHHKK..",
    "...KKHHHJJJJwwwwwOOOTTOOOOOOOOOOOOHJJJJHHHKKK..",
    "....KKHHHHHJJJJJwwwwwwwOOOOOOOHJJJJJHHHHHHKK...",
    "....KKKHHHHHHHHHJJJJJJJJJJJJJJJHHHHHHHHHHKKK...",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHHHKKK....",
    ".....KKKHHHJJHJHHHHHHHHHHHHHHHHHJHJJHHHKKK.....",
    "......KKKHHHJJJwwwOOOOOOOOJJJJJHJJJHHHKKK......",
    ".......KKKHHHHJJJwwwwwwJJJJJHJJJJHHHHKKK.......",
    "........KKKHHHHHHJJJJJJJJJJJJJHHHHHHKKK........",
    "..........KKKHHHHHHHHHHHHHHHHHHHHHHKKK.........",
    "...........KKKKHHHHHHHHHHHHHHHHHHKKKK..........",
    "............KKKKHHHHHHHHHHHHHHHKKKKK...........",
    "..............KKKKKKKHHHHHHHKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKK.................."
  ] };

  const hair = { x: -23, y: -17, rows: [
    "..........H..................................",
    "...........H.................................",
    "............H....H...........................",
    ".............H...H...........................",
    "..............H...H..........................",
    "..................H..........................",
    "........................................H....",
    "...H...J...............................H.....",
    "....H...J..............................H.....",
    ".....H...JJ...........................HH.....",
    "......H....J...........................H.....",
    "......................................H......",
    "......................................H......",
    "...........T.........................H.......",
    "............T........................H.......",
    ".............T...............................",
    "H.............T..............................",
    ".H...........................................",
    "..HH.........................................",
    "....H........................................",
    ".....H.......................................",
    "...................................H.........",
    "..................................H..........",
    "..H.............................HH..........H",
    "...HH..........................H...........H.",
    ".....HH...................................H..",
    "......H..................................H...",
    ".......H................................HH...",
    "...........J...........................HH....",
    "............J.........................HH.....",
    ".............J.......................H.......",
    "..............J...........J.........H........",
    ".........................J...................",
    ".........................J...................",
    "........................J....................",
    ".............................................",
    "...................H......H..................",
    "..................H........HH................",
    "..................H..........H...............",
    ".................H..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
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
    const t = frame % 52;
    const roll = pulse(t, 3, 16, 20, 36) - .2 * pulse(t, 34, 40, 42, 49);
    const x = Math.round(3 * roll);
    tilt(root, 0, 7, .13 * roll, x);
    const quiver = Math.round(Math.cos(t * Math.PI / 2) * pulse(t, 10, 14, 24, 38));
    tilt(hair, 0, 7, .13 * roll, x + quiver);
    stroke(14 + x, -7, 19 + x + quiver, -10, 1, "H");
    stroke(-18 + x, 4, -22 + x + quiver, 1, 1, "H");
    stroke(16 + x, 8, 22 + x + quiver, 5, 1, "H");
    return canvas;
  };
})();
return taro_16bit;
},
function(){
const buttonmushroom_16bit = (() => {
  // マッシュルーム　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#8d4b2f",
    O: "#d9711a", T: "#f59330", I: "#ffe0ad", F: "#fff2ce",
    y: "#bc8558", w: "#dfb081"
  };

  const gills = { x: -22, y: -8, rows: [
    "..................KKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKHHHHHHHKKKKKKKKKK.........",
    ".......KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK.......",
    "......KKKKHHHHHHHHHJJJJJJJHHHHHHHHHKKKK......",
    "....KKKKHHHHHJJJJJJOOOOOOOJJJJJJHHHHHKKKK....",
    "...KKKKHHHHJJOOOOOOOOOOOOOOOOOOOJJHHHHKKKK...",
    "..KKKHHHHJJOOOOOOOOOOOOOOOOOOOOOOOJJHHHHKKK..",
    "..KKHHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHHKK..",
    ".KKKHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKKK.",
    ".KKHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKK.",
    "KKKHHJOOOOOOOOOHHHHHHHHHHHHHHHOOOOOOOOOJHHKKK",
    "KKHHJOOOOOOOOHHHHHHHHHHHHHHHHHHOOOOOOOOOJHHKK",
    "KKHHJOOOOOOHHHHHHHHHHHHHHHHHHHHHHOOOOOOOJHHKK",
    "KKHHJOOOOOHHHHHHHHHHHOHHHHHHHHHHHHOOOOOOJHHKK",
    "KKKHHJOOHHHHOHHHHHHHHOHHHHHHHHHOHHHOOOOJHHKKK",
    ".KKHHJHHHHHOHHHOHHOHHOHHHHOHHHHHOHHHHOOJHHKK.",
    ".KKKHHHHHOOHHHOHHHHHHHHHHHOHHOHHHOHHHHJHHKKK.",
    "..KKHHHJJOHHHOOHHOHHOHHOHHOHHHOHHOOOHHHHHKK..",
    "..KKKHHHHHHHOOHHHOHHOHHOHHOOHHOHHHJJHHHHKKK..",
    "...KKKKHHHHJJOHHOOHHOHHOHHHOHHHOHHHHHHKKKK...",
    "....KKKKHHHHHHHHJHHHOHHOOHHJJHHJHHHHHKKKK....",
    "......KKKKHHHHHHHHHJJHHJJHHHHHHHHHHKKKK......",
    ".......KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK.......",
    ".........KKKKKKKKKKHHHHHHHKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKK.................."
  ] };

  const stem = { x: -12, y: 1, rows: [
    "...KKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKK...",
    "..KKyyyyyyyyyyyyyyyyyKK...",
    "..KKyyyyyyyyyyyyyyyyyKK...",
    "..KKywwIIIIIIIIyyyyyyKK...",
    "..KKywwIIIIIIIIwwwyyyKK...",
    "..KKywwIIIIIIIIwwwyyyKK...",
    "..KKywwIIIIIIIIwwwyyyKK...",
    "..KKywIIIIIIIIIwwwyyyKK...",
    "..KKywFFFFFIIIIwwwyyyKK...",
    "..KKywFFFFFIIIIwwwyyyKK...",
    "..KKwwFFFFFIIIIwwwyyyKK...",
    ".KKKwwFFFFFIIIIwwwyyyKK...",
    ".KKywwFFFFIIIIIwwwyyyKKK..",
    ".KKywFFFFTTTTTTTwwyyyyKK..",
    ".KKywTTTTIIIIIIITTTTyyKKK.",
    "KKKTTIIFFFFFFFIIIIIITTyKK.",
    "KKyTFFWWWWWWFFFFFIIIITyKKK",
    "KKTFFFFFFFFFFFFFFFIIIITyKK",
    "KKyTFFFFFFFFFFFFFIIIITyKKK",
    "KKKTTIIFFFFFFFIIIIIITTyKK.",
    ".KKKyTTTTIIIIIIITTTTyyKKK.",
    "..KKKyyyyTTTTTTTyyyyyKKK..",
    "...KKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  const cap = { x: -24, y: -25, rows: [
    "...................KKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKK................",
    "...........KKKKKKKKKwwwwwwwKKKKKKKKK.............",
    ".........KKKKKKwwwFFFFFFFIIwwwwwKKKKKK...........",
    "........KKKKwwFFFFFFFFFFFFFFFIIIwwwKKKK..........",
    "......KKKKwFFFFFWWWWWFFFFFFFFFFFIIwwwKKKK........",
    ".....KKKKwFFWWWWWWWWWWWWWFFFFFFFFIIIwwKKKK.......",
    "....KKKwFFWWWWWWWWWWWWWWWWWFFFFFFFFIIIwwKKK......",
    "...KKKwFFWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIwwKKK.....",
    "...KKwFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIwwKKK....",
    "..KKKFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIwJKK....",
    ".KKKwFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIIwKKK...",
    ".KKwFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIwwKKK..",
    ".KKwFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFIIIIwJKK..",
    "KKKFFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFIIIwJKKK.",
    "KKwFFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIIIwJKK.",
    "KKwFFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIIIwJKK.",
    "KKwFFFFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIIIIwJKKK",
    "KKwFFFFFFWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIIIwJJKK",
    "KKwIFFFFFFWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIIIIwJJKK",
    "KKywFFFFFFFFWWWWWWWWWWWWWFFFFFFFFFFFFFwIIIIwyJJKK",
    "KKywIFFFFFFFFFFFWWWWWFFFFFFFFFFFFFFFFwwwIIIwyJJKK",
    "KKJwwFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFwIIIwwJJJKK",
    "KKKwwFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFyyyIIIwyJJKKK",
    "KKwwwFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFyyyyyIwwyJJHKK",
    "KKwwwwFFFFFFFFFFFFFFFFFFFFFFFFFFFyFIyyyIwwwyJJHKK",
    "KKywIIFFFIFFFFFFFFFFFFFFFFFFFFFFyyyIIIIwwwyyJJHKK",
    "KKyyIIIFFFIFFFFFFFFFFFFFFFFFFFFFIyIIIIwwwyyyJJHKK",
    "KKyyyIIIFFFIIIFFFFFFFFFFFFFFFIIIIIIIwwwwyyyyJJHKK",
    "KKJyyyIIIFFwwIIIIIFFFFFFFIIIIIIIIIwwwwwyyyyJJJHKK",
    "KKKJyyyIIIwwwIIIIIJJJJJJJJJJJJJJwwwwwwyyyyJJJHKKK",
    ".KKKJyyyIIIIIwJJKKKKKKKKKKKKKKKKJJJJwyyyyJJJHKKK.",
    "..KKKJyyyyyyJJKKKKKKKKKKKKKKKKKKKKKJJJJyJJJHKKK..",
    "...KKKJyyyJJKKKKK..............KKKKKKJJJJJHKKK...",
    "....KKKJyJKKKKK...................KKKKJJJJKKK....",
    ".....KKKKKKKK.......................KKKKJJJKK....",
    "......KKKKK..........................KKKKKKKK....",
    ".......................................KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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
    const t = frame % 52;
    const lift = pulse(t, 3, 17, 21, 34) - .18 * pulse(t, 32, 37, 39, 48);
    const up = -Math.round(4 * lift);
    paint(gills, 0, Math.round(up / 3));
    for (const side of [-1, 1]) {
      stroke(9 * side, 5, 12 * side, 11, 1, "y");
      stroke(10 * side, 5, 16 * side, 9, 1, "y");
    }
    paint(stem);
    paint(cap, 0, up);
    return canvas;
  };
})();
return buttonmushroom_16bit;
},
function(){
const peanutbutter_16bit = (() => {
  // ピーナッツバター　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", H: "#8e3920", J: "#99461d",
    O: "#ca6b22", T: "#ef963e", I: "#ffc97a", F: "#fff2c8"
  };

  const jar = { x: -21, y: -26, rows: [
    "................KKKKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKBBBBBBBBBKKKKKKKKKK.......",
    ".....KKKKKKBBBBBBCCCCCCCCCBBBBBBKKKKKK.....",
    "...KKKKKBBCCCCCCCHHHHHHHHHCCCCCCCBBKKKKK...",
    "..KKKKBCCCCHHHHHHHHHHHHHHHHHHHHHCCCCBKKKK..",
    ".KKKBBCCHHHHHHHHTTTTTTTTTTTHHHHHHHHCCBBKKK.",
    ".KKBBCCHHHTTTTTTTTTTTTTTTTTTTTTTTHHHCCBBKK.",
    ".KKBCCHHTTTTTTTTTTTTTTTTTTTTTTTTTTTHHCCBKK.",
    ".KKBBCCTTTTTTTTTTTTTTTTTTTTTTTTTTTTTCCBBKK.",
    ".KKBBBCCTTTTTTTTTTTTTTTTTTTTTTTTTTTCCBBBKK.",
    ".KKBAABCCCTTTTTTTTTTTTTTTTTTTTTTTCCCBASBKK.",
    ".KKBSAJJBBCCCCCCTTTTTTTTTTTCCCCCCBBJJSSBKK.",
    ".KKKBSSJJJJBBBBBBCCCCCCCCCBBBBBBJJJJSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK...",
    "...KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK...",
    "..KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK..",
    ".KKKBWWCTTTTTTTTTTTTTTTTTTTTTTTTTTCCCCBKKK.",
    "KKKBCWWCTTTTTTTTTTTTTTTTTTTTTTTTTTCCCCCBKKK",
    "KKBSCWWCTTTTTTTTTTTTTTTTTTTTTTTTTTHCCCCSBKK",
    "KKBSCWWJTTIIIIIITTTTTTTTTTTTTOOOJJJHCCCSBKK",
    "KKBSCWWWTTIIIIIITTTTTTTTTTOOOOOOOJIIHCCSBKK",
    "KKBSCWWWTTIIIIIITTTTTTTTOOOOTTOOOJIIHCCSBKK",
    "KKBSCWWWTTIIIIIITTTTTOOOOTTTTOOOOJIIHCCSBKK",
    "KKBSCWWWTTIIIIIITTOOOOTTTTTTOOOOOJIIHCCSBKK",
    "KKBSCWWWTTIIIIIOOOOTTTTTTTOOOOOOOJIIHCCSBKK",
    "KKBSCWWWTTIIIOOOTTTTTTTTTOOOOOOOOJIIHCCSBKK",
    "KKBSCWWWTTOOOTTTTTTTTOOOOOOOOTOOOJIIHCCSBKK",
    "KKBSCWWWOOOTTTTOOOOOOOOOOOOOTTOOOJIIHCCSBKK",
    "KKBSCWWWTOOOOOOOOOOOOOOOOOTTTTOOTTIIHCCSBKK",
    "KKBSCWWWTTIOOOOOOOOOOOOTTTTTTTTTTTIIHCCSBKK",
    "KKBSCWWWTTIIIOOOOOOOTTTTTTTTTTTTTTIIHCCSBKK",
    "KKBSCWWWTTIIIIIOOTTTTTTTTTTTTTTTTTIIHCCSBKK",
    "KKBSCWWWTTIIIIIITTTTTTTTTTTTTTTTTJIIHCCSBKK",
    "KKBSCWWWTTTIIIITTTTTTTTTTTTTTTTOOJJJHCCSBKK",
    "KKBSCCJOTTTTIITTTTTTTTTTTTTTTTOOOJJJHCCSBKK",
    "KKBSCCJOTTTTTTTTTTTTTTTTTTTTTTOOOJJJHCCSBKK",
    "KKBSCWWWOTTTTTTTTTTTTTTTTTTTTOOOOJJJHCCSBKK",
    "KKBSCWWWOOTTTTTTTTTTTTTTTTTTOOOOJJJJHCCSBKK",
    "KKBSCWWWJOOTTTTTTTTTTTTTTTTOOOOJJJJHHCCSBKK",
    "KKBSCWWWJJOOOOOOOOOOOOOOOOOOOOJJJJHHHCCSBKK",
    "KKBSSCCHHJJOOOOOOOOOOOOOOOOOOJJJJHHHCCSSBKK",
    "KKBSSSCCHHJJJJJJJJJJJJJJJJJJJJJJHHHCCSSSBKK",
    "KKBBSSSCCHHHHHHHHHHHHHHHHHHHHHHHHHCCSSSBBKK",
    "KKKBBSSSCCHHHHHHHHHHHHHHHHHHHHHHHCCSSSBBKKK",
    ".KKKBBSAAAWWWWWWWWAAAAAAAAAAAAAAAAAASBBKKK.",
    "..KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK..",
    "...KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const swirl = { x: -14, y: -29, rows: [
    "................K............",
    "...............KKK...........",
    "...............KKKK..........",
    "..............KJOOJK.........",
    "............KKJOOOTJK........",
    ".........KKKJJJOOTTOJK.......",
    ".....KKKKJJJJOOTTTOOJK.......",
    "...KKJJJJJOTTTTTTTOJJKK......",
    "..KJJJOTTIIITTTTTOOOJJJKK....",
    "..KJOTTIFFIITTTOOOOOOOOJJKK..",
    ".KJOTIFFIITTTOHHHTTTTOOOOJJK.",
    ".KJTTIIITTTHHHTTTTIIITTOOJJK.",
    "KJTTTTTTTTTTTTIIIITTTTTOOOJJK",
    ".KKJJOOOOOOOTTTTTTTTTTOOOOJJK",
    "...KKJJJJJJJJJJJJJJJJJJJKKKK.",
    ".....KKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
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
    const t = frame % 58;
    const melt = pulse(t, 0, 18, 30, 51);
    paint(jar);
    bend(swirl, (_, y) => Math.max(0, -y - 18) ** 2 * -.045 * melt, Math.round(2 * melt));
    return canvas;
  };
})();
return peanutbutter_16bit;
}
]);
