window.pixelBatch("1771-iso",[
function(){
const papaya_iso = (() => {
  // パパイア　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#613238", A: "#acbfdf", W: "#fffefa",
    G: "#ffbb37", Y: "#ffe579", O: "#fa741c", H: "#ac3218",
    w: "#df9570", o: "#df401a", N: "#80a022", L: "#b6c937",
    T: "#ff9737", F: "#fff2c8", I: "#ffcf78"
  };
  const fruit = { x: -33, y: -26, rows: [
    "............................................KKKKKKKKK..........",
    ".......................................KKKKKGGGGGGGGGKKK.......",
    "...................................KKKKGGGGFFFFFFFYGGGGGKK.....",
    "................................KKKGGGGYFFFFFFFFFFFYYYGGGGK....",
    "............................KKKKGGGGFFFFYYTTTTTTTYYYYYYYYGGK...",
    "........................KKKKGGGYFFFFYYTTTTTIIIIIIIITYYYYYYLLK..",
    "....................KKKKGGGFFFFFYYTTTTTTTTTTTTTTTTTIITTYYYYLLK.",
    ".................KKKGGGFFFFYYTTTTTTTTTTTTOOOTTTTTTTTTTTTYYYYLK.",
    "..............KKKGGYFFFYYTTTTTTTTTTTTOOOOOOOOOGGTTTTTTTTTYYYLLK",
    "...........KKKGGGFFFYYTTTTTTTTTTOOOOOOOOOOOOOOOOGOOTTTTTTYYYLLK",
    ".........KKGGGYFFFYTIIITTTTOOOOOOOOoooooooooOOOOOOOOTTTTTYYYLLK",
    ".......KKGGGYFFFYIIITTTTOOOOOOoooooooHKKKoooooOOOOOOTTTTTYYYLLK",
    "......KGGGYFFFYIWTTTTTOOOOoooooHKKKHHKwDDKHHoooOOOOOTTTTTYYYLLK",
    ".....KGGYFFFYIWWTTTTOOOooooHHHHKwDDKHKDDKKHHHoooOOOOTTTTTYYLLLK",
    "....KGGFFFYIWWTTTTTOooooHHHKKKHKDDKKHKKKKKKKHoooOOOOTTTTTYYLLK.",
    "...KGGFFFYIWTTTTTOooooHHHHKwDDKKKKKKKKKKKwDDKHooOOOOTTTTYYYLLK.",
    "..KGGFFFYWWFTTTOOoooHHHHHHKDDKKHKKKKwDDKKDDKKHToOOOOTTTTYYYLLK.",
    "..KGFFFYWIFTTTOoooHHHHHHHHKKKKKKKKHKDDKKKKKKKTooOOOOTTTTYYLLNK.",
    ".KGYFFYTWFTTTOoooHHHHKKKHHHKKKKwDDKKKKKKKKKKHToOOOOOTTTTYYLLK..",
    ".KGFFFYWTTTTOoooHHHHKwDDKHKKKHKDDKKHKKKwDDKHTooOOOOTTTTYYLLNK..",
    ".KGFFYTWTTTTOooHHHHHKDDKKKwDDKKKKKKKKKKDDKKTHoOOOOOTTTYYYLLNK..",
    "KGGFFYITTTTToooHHHHHKKKKKKDDKKHKKKKwDDKKKKTHooOOOOTTTTYYLLNK...",
    "KGGFFYITTTTTooHHHKKKHKKKHKKKKKHHHHKDDKKKTTHooOOOOTTTTYYLLLNK...",
    "KGGFFFYTTTToooHHKwDDKHKKKHKKKHHHHHKKKKKTHHHooOOOTTTTYYYLLNK....",
    "KGGFFFYTTTToooHHKDDKKKwDDKHHHHHHKKKKKKTHHHooOOOOTTTTYYLLNNK....",
    "KGGYFFYTTTToooHHKKKKKKDDKKHKKKHKwDDKHHHHHooOOOOTTTTYYLLLNK.....",
    "KGGGFFYTTTTTooHHHKKKHKKKKKKwDDKKDDKKHHHHHooOOOTTTTYYYLLLNK.....",
    "KGGGFFYTTTTToooHHHHHHHKKKHKDDKKKKKKKHHHHooOOOOTTTTYYLLLNK......",
    ".KGGFFYTTTTToooHHHHHHHHHHHKKKKKHKKKHHHoooOOOOTTTTYYLLLNK.......",
    ".KGGFFFYTTTTToooHHHHHHHHHHHKKKHHHHHHHoooOOOOTTTTTYYLLLNK.......",
    ".KGGYFFYTTTTTTooooHHHHHHHHHHHHHHHHHoooOOOOOTTTTTYYLLLNK........",
    ".KGGGFYYYTTTTTToooooHHHHHHHHHHHHHooooOOOOOTTTTTYYYLLLNK........",
    "..KGGYYYYYTGTTTTToooooooHHHHHooooooOOOOOOTTTTTTYYLLLNK.........",
    "..KGGGYYYYYYGGTTTTToooooooooooooOOOOOOTTTTTTTTYYYLLLNK.........",
    "...KGGGYYYYYYYGGGTTTTTTOOOOOOOOOOOTTTTTTTTTTTYYYLLLNK..........",
    "...KGGGGYYYYYYYYYGGGTTTTTTTTOTTTTTTTTTTTTTTYYYYLLLNK...........",
    "....KGGGGGYYYYYYYYYYYYYYYTTTTTTTTTTTTTTTTYYYYYLLLLNK...........",
    "....KGGGGGGGYYYYYYYTTTTTTTTTTTTTTTTTTTYYYYYYLLLLLNK............",
    ".....KGGGGGLLLLYYYYYYYTTTTTTTTTTTTYYYYYYYYLLLLLLNK.............",
    "......KGGGGGGLLLLLYYYYYYYYYYYYYYYYYYYYYLLLLGLLLLNK.............",
    ".......KGGGGGGGLLLLLYYYYYYYYYYYYYYYLLLLLLGGLLLLNK..............",
    "........KGGGGGGGGGGLLLLLLLLLLLLLLLLLLLGGGLLLLNNK...............",
    ".........KGGGGGGGGGGGGGGGGGGLLGGGGGGGGGGLLLLNNK................",
    "..........KGGGGGGGGGGGGGGGGGGGGGGGGGGLLLLLLNNK.................",
    "...........KKGGGGGGGGGGGGGGGGGGGGGGGLLLLLNNNK..................",
    ".............KKGGGGGGGGGGGGGGGGGLLLLLLLLNNKK...................",
    "...............KKGLGGGGGGGGGGLLLLLLLLNNNNK.....................",
    ".................KKLLLLLLLLLLLLLLLNNNNKKK......................",
    "...................KKKKKLNLLLNNNNNKKKK.........................",
    "........................KKKKKKKKKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 41, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(fruit);
    const seeds=[[6,-13],[0,-12],[9,-10],[-5,-10],[4,-9],[-11,-6],[-1,-7],[7,-6],[-6,-5],[3,-4],[-15,-2],[-10,-1],[-5,1],[0,0]];
    seeds.forEach(([x,y],i)=>{
      const flash=t-i*3;
      if(flash>=0&&flash<=7){
        dot(x-1,y-1,flash<5?"W":"A");
        if(flash===2||flash===3)dot(x,y-1,"Y");
      }
    });
    return canvas;
  };
})();
return papaya_iso;
},
function(){
const durian_iso = (() => {
  // ドリアン　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffbb37", Y: "#ffff96", O: "#d9711a",
    H: "#8e3920", V: "#3b411f", N: "#758327", U: "#afba39",
    L: "#d8ea55", F: "#fff2c8", I: "#ffcf78", J: "#b2501e"
  };
  const core = { x: -19, y: -31, rows: [
    "............KKKKKKK....................",
    "...........KHHHIIHHK...................",
    "..........KHIIIOIIHK...................",
    ".........KHIIOOIIIHHK..................",
    ".........KHIIIIIIHHHK..................",
    ".........KHHIIHHHJJHHK.................",
    "..........KHJOOJJJJHHK.................",
    "..........KHHJOOJJJJHHK................",
    "...........KHJOOJJJJHHK................",
    "...........KHJJOOJJJJHK................",
    "...........KHJJOOJJJJHK................",
    "...........KHHJJOJJJJHHK...............",
    "............KHJJOOJJJHHK...............",
    "............KHJJOOJJJJHK...............",
    "............KHJJOJJJJJHK...............",
    "............KHHJOJJJJJHHKK.............",
    "...........KKYHJOJJJJJHHGGKK...........",
    ".........KKYYYHHHHHHHHHHGGGGKK.........",
    "........KYYYYYHHHHHYYYYYYGGGOOK........",
    ".......KYYYYYYYYYYYYYYYYYYGGGOOK.......",
    "......KYYYYYYYYYYYYYYYYYYYGGGOOOK......",
    ".....KYYYYYYYYYGYYYYYFFYYYGGGGOOOK.....",
    "....KYYYYYYYYYYYYYYYYFFYYYGGGGOOOJK....",
    "....KYYYYYYYYYGYYYYYYFFYYYGGGOOOJOK....",
    "...KYYYYYYYYYYGYYYYYYYYYYYGGGOOOOOJK...",
    "..KGYYYYYYYYYYGGYYYYYYYYYGGGGOOOJOJJK..",
    "..KYYYYYYYYYYYGGGYYYYYYYYGGGOOOOJOOJK..",
    "..KYYYYYYYYYYYGGGGGYYYYYGGGOOOOOJOOJK..",
    ".KGYYYYYYYYYYYGGGGGGGGGGGGOOOOOJJOOJHK.",
    ".KGYYYYYYYYYYYOGGGGGGGGGOOOOOOOJJOOJHK.",
    ".KGYYYYYYYYYYYYOOGGGGGOOOOOOOOJJOOOJJK.",
    "KGGYYYYYYYYYYYYOOOOOOOOOOOOOOJJJOOOJJHK",
    "KGGYYYYYYYYYYYYYOOOOOOOOOOOJJJJGOOJJHHK",
    "KGGYYYYYYYYYYYYYYOOOOOOOOJJJJJGOOOJJHHK",
    "KGGYYYYYYYYYYYYYYYJJJJJJJJJJJGGOOOJJHHK",
    "KGGGYYYYYYYYYYYYYYYYYJJJJJYYYGGGOOJJHHK",
    "KGGGGYYYYYYYYYYYYYYYYFFFYYYYYGGGOJJJHHK",
    "KGGGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGJJHHHK",
    "KGGGGGGYYYYYYYGYYYYYYYYYYYYYYGGGGOJHHHK",
    "KGGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGGOJHHHK",
    "KGGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGGOHHHHK",
    "KOGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGOOOHHHK",
    ".KGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGOOOHHK.",
    ".KOGGGGGGGGGGGGYYYYYYYYYYYYYGGGGOOJHHK.",
    ".KOGGGGGGGGGGGGGYYYYYYYYYYYYGGGOOOJHHK.",
    "..KOGGGGGGGGGGGGGYYYYYYYYYYGGGGOOOJHK..",
    "..KOOOGGGGGGGGGGGGGGGGGGGGGGGGOOOOHHK..",
    "..KJOOOOGGGGGGGGGGGGGGGGGGGGGOOOOJHHK..",
    "...KJOOOOOOOOOOGGGGGGGGGGGGGOOOOOJHK...",
    "....KJOOOOOOOOOOGGGGGGGGGGGOOOOOJHK....",
    "....KJJJOOOOOOOOOGGGGGGGGOOOOOOJJHK....",
    ".....KHJJJJJJJJJJOOOGGOOOOOOOOJJHK.....",
    "......KHJJJJJJJJJJOOOOOOOOOOOJJHK......",
    ".......KHHHJJJJJJJHOOOOOOOOJJJHK.......",
    "........KHHHHHHHHHHHJOOOOJJJJHK........",
    ".........KKHHHHHHHHHHHHJJJHHKK.........",
    "...........KKHHHHHHHHHHHHHKK...........",
    ".............KKHHHHHHHHHKK.............",
    "...............KKKKKKKKK..............."
  ] };
  const leftHusk = { x: -28, y: -22, rows: [
    "...............K..................",
    "..............KYK.......K.........",
    "..............KYUK.....KYK........",
    "..............KYLUK....KYUH.......",
    "..............KYVUUK..KLYUH.......",
    "..............KLYUUUK.KLYUUH......",
    ".......K.....KLLYVUUKKLYLVUH......",
    "......KYK....KLLYVUUYLLYLVUUH.....",
    "......KVYKK..KLLYVUUYULYLVUUH.....",
    "......KLYUUK.KLLLLVLYULLLVUUH.....",
    "......KLVYUUKKULLLVLYUULLLVLYH....",
    ".......KLYUUULLUULLYLVUULLVLYH....",
    ".......KLLYUUUUVVULYLVUUUUVYLVH...",
    "..K....KLLYUUUUULLLYLVUUUVLYLVH...",
    ".KYKK..KLLLVUUUUULLYLVYUULLYLVH...",
    ".KVYUKKKULLLYUUUVLLLLVYUULLYLVUH..",
    "..KVYUUKUUULYUUVLULLLLYUULLLLVUH..",
    "..KLYUUUVVVUYLUVLLUULLYVUULLLLVH..",
    "..KLLYUUUULLLYUULLVVULYVUUUULLLYH.",
    "..KULLYUUUULLYUUULLLLLYVUUUVUULYH.",
    "...KLLVLUUULLYVUUULLLLYLVUUULLYLH.",
    "...KULLVUUULLYVUUUULLLLLVUUUULYLVH",
    "....KUULVUULLLLVUUUUULLLVUUULLYLVH",
    ".KK.KVVUUVVULLLVUYUVLUULLVUVLLLLVH",
    "KYUKKUVLYVVLUULLVYUULVVUUVVVYLLLLH",
    "KVYYUUVVVYULVVUUVLYUULLLVVVLYUULH.",
    ".KVLYUUULYUUVLLVLLYUUULLLLLLYUUUH.",
    ".KLVLUUULVYUUULLLLYVUUUULLLYLVUUH.",
    ".KULVVUULLYUUUUULLLVUUUUULLYLVUUH.",
    "..KUULVULLLVUUUUULLLVUUUVLLLLVUUUH",
    "..KVVUUVULLLVUUUVUULVUUVUULLLVUUUH",
    "...KKUUUUUULVUUVUVVUUVYVUUUULLVUVH",
    "..KULUUUVVYUUVVVUUUUVVYUUUVVUUVVVH",
    ".KLLUUVVVVVYYUUVVUUUULYVUUUUUVVVUH",
    "KLUUVVVVVVVVLYUUUUVUULYVUUUUUUUUYH",
    "KUVVVVVVVVVLVLUUUUUULLLLVUUUUULYLH",
    "KVVKVVVVVVVULVVUUUUVULLLVUUUVLLLLH",
    ".KKKVVVVVVVUUULVUUVUUUULLVUVUULLLH",
    "....KKKVULUUUVVVVVVNNNVUUVVVUNUUH.",
    ".......KLUUUVVVVNUNNNVVVVVVNNVVVH.",
    "......KULUUVVVVVUNNVVVVVNNNNVVVNH.",
    "......KLUVVVVVVVNVVVVVVVVNVLLNNH..",
    ".....KLUVVVVVVVVVNNNVVVVVUUUVNNH..",
    ".....KUVVVVVVVNUNNNVVVVVNNNUUVNH..",
    ".....KVKKKKKVVNUNNVVVNUNNNNVVVH...",
    "......K.....KVUNNVVVVVNNNNVVVNH...",
    ".............KUNNVVNUNNNNVVVVVH...",
    "............KUNNVVVNUNNNVVVNUH....",
    "............KUNVVVVNUNNNVVVVNH....",
    "............KNVKKKVNUNNVVVVVH.....",
    "............KVK...KKUNNVVVVVH.....",
    ".............K.....KUNVVVVVKH.....",
    "...................KUNVVVVKH......",
    "...................KNVKKKK........",
    "...................KVK............",
    "....................K............."
  ] };
  const rightHusk = { x: -2, y: -21, rows: [
    "..........K....................",
    ".........KLK...................",
    "H.......KULK...................",
    "H.......KLVNK.......K..........",
    ".HKKKKKKULVNK......KLK.........",
    ".HUUUUUULUVNNK....KLVK.........",
    "..HLLUUULUVNNK...KLUVK.........",
    "..HLLLULUUVNNNKKKLUVNK.........",
    "..HULUUUUUVNNNLULUUVNK.........",
    "...HLNUUUUVNNLVLUUUVNK.........",
    "...HULNNUUVNULVNUUVNNK....K....",
    "....HUVVNNVULUVNUUVNNK..KKLK...",
    "....HULLLVVLUUVNUNVNVK.KLLVK...",
    "....HUULLLULUUVNUVNVNKKLUUVK...",
    ".....HULLULUUVNNNVVVNULUUVNK...",
    ".....HUUUUUUUVNNNVLNLLUUUVK....",
    ".....HUVNUUUUVNNVLVLUUUUVNK....",
    "......HLLNNUUVNVLUVUUUUNVNK....",
    "......HULVVNNVULUUVNUUUVNVK.KK.",
    "......HUUUUUVULUUVNNUUNVVKKKLLK",
    ".......HUUUUULUUUVNNNNVVVKLLUVK",
    ".......HUUUUUUUUUVNNNVVVLLUUVNK",
    ".......HUUUNUUUUNVNVNVLLUUUUVK.",
    ".......HUUVUNNLUVNVNUUUUUUUVNK.",
    "......HVUVUUVLVNVVVNNUUULUVNVK.",
    "......HVVVUULUVNVVNNVNLLVNVVK..",
    "......HVVUULUUVNNNNVLLUUVVVVK..",
    "......HUUULUUUVNNVLLUUUVNVVK...",
    ".......HUUUUUVNNUUUUUUNVVVK....",
    ".......HNUUUUVNNNUUUUUVVVVKKKK.",
    ".......HUNNUUVNVNNNUUVLLLLLLLLK",
    ".......HUVVNNVVVVVVNUUUUUUUUUVK",
    ".......HUUUNVVVVVVLLLUUUUUUNVK.",
    ".......HUUNNNVLLLLUUVNNUUNVVK..",
    ".......HUUUNUUUUUUUVNNNNNVVVK..",
    ".......HUUUUNUUUUNUUUNNNVVVK...",
    ".......HVUUVNNNUUNVNNUUUUNKK...",
    "......HLVUNNNVVNNVVVVVNNNUUUK..",
    "......HNUUUNNNVVVVVVVVVVVVNNK..",
    "......HVVNNUUUUNNNVVVVVVVKVVK..",
    ".....HVVVVVVNUUNNNNVVVVVVKKK...",
    ".....HNVVVVVVNNUUNNNVVVVK......",
    ".....HNVVVNNNVVNNUUNNKKK.......",
    "....HNNNUNNNNVVVVNNUUVK........",
    "....HNNNNUUNNNVVVVVNNUUK.......",
    "....HNNVVNNUNNVVVVVVVNNK.......",
    "...HNNNVVVVNUNNVVVVKKKVK.......",
    "...HNNNVVVVVNUUVKKK...K........",
    "..HNUNNVVVVVVNNUK..............",
    "..HVUNNVVVVVVVVNK..............",
    "..HVNUNVVVKKKKKVK..............",
    ".HVVVNUVVK.....K...............",
    "..KKKVNVK......................",
    ".....KVK.......................",
    "......K........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const apart=Math.round(4*pulse(t,5,21,28,47));
    paint(core);
    bend(leftHusk,(_,y)=>-apart*Math.max(0,1-(y-5)**2/420));
    bend(rightHusk,(_,y)=>apart*Math.max(0,1-(y-5)**2/420));
    return canvas;
  };
})();
return durian_iso;
},
function(){
const grapefruit_iso = (() => {
  // グレープフルーツ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", R: "#da3136", P: "#f65353",
    G: "#ffbb37", Y: "#ffe579", O: "#d9711a", H: "#8e3920",
    s: "#ff784f", T: "#f59330", u: "#ff9f76", F: "#fff2c8",
    I: "#ffcf78"
  };
  const citrus = { x: -32, y: -28, rows: [
    ".......................KKKKKKKKKKKKKKKKKKK.......................",
    "...................KKKKYYYYYYYYYYYYYYYYYYYKKKK...................",
    "................KKKYYYYYIIIIIIIIIIIIIIIYYYYYYYKKK................",
    ".............KKKYYYIIIIIFFFFFFFFFFFFFFFFFIIIYYYYYKKK.............",
    "...........KKYYYIIIIFFFFFFWWWWWWWWWWWWWFFFFFFIIYYYYYKK...........",
    "..........KYYIIIIFFFFWWWWWWRRRRRRRRRRRWWWWWWFFFFIIYYYYK..........",
    "........KKYIIIFFFFWWWRRWRWRRPPPPPPPPPRRWRWRRWWWFFFFIYYYKK........",
    ".......KYYIIFFFFWWWRRRRPRWWRPPssPPPRRRWWRPRRRRWWWFFFFYYYYK.......",
    "......KYIIIFFFWWWRRRPPPPPRWRPPssPPuPPRWRPPPPPRRRWWWFFFIYYYK......",
    ".....KYIIIFFWWWRRRPPPPFPPRWWRPssPsuPRWWRPssPPPPRRRWWWFFIYYYK.....",
    "....KYIIFFFWWWWRPPsssPsuuPRWRPPsPsuPRWRPPsPPPFPPPRWWWWFFFYYYK....",
    "...KYIIFFFWWWWWWRPPPssPsuPRWWRPsPuPRWWRPsPsuuPPPRWWWWWWFFFYYYK...",
    "..KYIIIFFWWRRRRWWWRPPssPsuPRWWPuPuPWWRPsPsuPPPRWWWRRRRWWFFIYYYK..",
    "..KYIIFFWWRRRPRPRWWWRRPsusuPWWRuPsRWWPuusuPRRWWWRPPPRRRWWFFYYYK..",
    ".KYIIFFFWWRRPPPFuPRRWWRRPussRWWsPRWWRuPsPRRWWRRPPPssPRRWWFFFYYYK.",
    ".KYIIFFWWRRPPPPPuuuPPRWWWRuusRWRPRWRusPRWWWRPPssssPPPPRRWWFFYYYK.",
    "KYIIFFFWWRRPsssPPsssuuPRWWWRPRWWRWWRsRWWWRPuusPPssPPPPRRWWFFFYYYK",
    "KYIIFFWWRRRPPPssssssuusssRRWWRRIIIRRWWRRuuPsssuuuuuuRPRRRWWFFYYYK",
    "KYIIFFWWWRPPPPPPPPPPPPPsuuPRRIFWWFFIRRssPPPPPPPPuuPPRPPRWWWFFYYYK",
    "KYIIFFWWWWWWWWWWWWWWWWWWWWWWWIFWWFFIWWWWWWWWWWWWWWWWWWWWWWWFFYYYK",
    "KYIIFFWWWRPPPPPuuPPPPPPPPssRRIFFFFFIRRPuusPPPPPPPPPPPPPRWWWFFYYYK",
    "KYIIFFWWRRRPPuuuuuusssPuuRRWWRRIIIRRWWRRsssuussssssPPPRRRWWFFYYYK",
    "KYIIFFFWWRRPPPPssPPsuuPRWWWRsRWWRWWRPRWWWRPuusssPPsssPRRWWFFFYYYK",
    "KTYIIFFWWRRPPPPssssPPRWWWRPsuRWRPRWRsuuRWWWRPPuuuPPPPPRRWWFFYYYTK",
    "KTYIIFFFWWRRPssPPPRRWWRRPsPuRWWRPsWWRssuPRRWWRRPuuPPPRRWWFFFYYYTK",
    ".KTYIIFFWWRRRPPPRWWWRRPusuuPWWRsPuRWWPususPRRWWWRPPPRRRWWFFYYYTK.",
    ".KTYIIIFFWWRRRRWWWRPPPusPsPRWWPuPuPWWRPusPssPPRWWWRRRRWWFFIYYYTK.",
    ".KYTYIIFFFWWWWWWRRPPuusPsPRWWRPuPsPRWWRPusPssPPPRWWWWWWFFFYYYTOK.",
    ".KGTTYIIFFFWWWWRPPPuuPPsPPRWRPusPsPPRWRPuusPsssPPRWWWWFFFYYYTTOK.",
    ".KGYTTYIIIFFWWWRRRPPPPssPRWWRPusPssPRWWRPuuPPPPRRRWWWFFIYYYTTOOK.",
    "..KGFTTYIIIFFFWWWRRRPPPPPRWRPPuPPssPPRWRPRPPPRRRWWWFFFIYYYTTOOK..",
    "..KGYFTTYYIIFFFFWWWRRRRPRWWRPPPPPssPPRWWRPRRRRWWWFFFFYYYYTTOOOK..",
    "..KGGFYTTTYIIIFFFFWWWRRWRWRRPPPPPPPPPRRWRWRRWWWFFFFIYYYTTTGOOOK..",
    "...KGFFYTTTYYIIIIFFFFWWWWWWRRRRRRRRRRRWWWWWWFFFFIIYYYYTTTGOOOK...",
    "...KGGFYYYTTTYYYIIIIFFFFFFWWWWWWWWWWWWWFFFFFFIIYYYYYTTTGGOOOOK...",
    "...KGGFFYYYYTTTTYYYIIIIIFFFFFFFFFFFFFFFFFIIIYYYYYTTTTGGGGOOOOK...",
    "....KGGFFYYYYYTTTTTYYYYYIIIIIIIIIIIIIIIYYYYYYYTTTTTGGGGGOOOOK....",
    "....KGGFFFFYYYYYTTTTTTTYYYYYYYYYYYYYYYYYYYTTTTTTTGGGGGGOOOOHK....",
    ".....KGGFFFFFYYYYYYYTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGGGGGOOOOOK.....",
    "......KGGFFFFFFYYYYYYYYYTTTTTTTTTTTTTTTTTGGGGGGGGGGGGOOOOOK......",
    "......KGGYIFFFFFFFYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGOOOOOHK......",
    ".......KGGYIGFFFGGGGGYYYYYYYGGGGGGGGGGGGGGGGGGGGGGOOOOOOOK.......",
    "........KGGYYIGGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOK........",
    "........KOGGGYYIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOTOHK........",
    ".........KOGGGGYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOHK.........",
    "..........KOGGGGTTGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOHK..........",
    "...........KOOGGGTGGGGGGGGGGGTGGGTTGGGTGGOOOOOOOOOOOHK...........",
    "............KOOOGGGGGGGGGGTGGTGGGGGGGTTOOOOOTOOOOOHHK............",
    ".............KKOOGGGGGGGGGGGGGGGGGOGOOOOOOGOOOOOOHKK.............",
    "...............KOOOOGGOOGGGGGGGOOOOOOOOOOOOOOOOHHK...............",
    "................KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK................",
    ".................KKOOOOOOOOOOOOOOOOOOOOOOOOHHHKK.................",
    "...................KKOOOOOOOOOOOOOOOOOOOOHHHKK...................",
    ".....................KKKOOOOOOOOOOOOOHHHHKKK.....................",
    "........................KKKKHHHHHHHHHKKKK........................",
    "............................KKKKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(citrus);
    for(let i=0;i<10;i++){
      const shineAt=(t+60-i*6)%60;
      const angle=(i+.5)*Math.PI/5;
      const radius=13+Math.round(shineAt/3);
      const x=Math.round(radius*Math.cos(angle));
      const y=-9+Math.round(.602*radius*Math.sin(angle));
      if(shineAt<14)shine(x,y,Math.min(2,13-shineAt,Math.floor(shineAt/2)));
    }
    return canvas;
  };
})();
return grapefruit_iso;
},
function(){
const passionfruit_iso = (() => {
  // パッションフルーツ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#32152f", W: "#fffefa", G: "#ffbb37",
    Y: "#ffe579", O: "#d9711a", H: "#8e3920", p: "#de6782",
    h: "#bc4366", g: "#802056", T: "#f59330", u: "#ffafb0",
    F: "#fff2c8", I: "#ffcf78", J: "#b2501e", j: "#5e2223",
    f: "#53183d"
  };
  const rind = { x: -31, y: -29, rows: [
    ".......................KKKKKKKKKKKKKKKKK.......................",
    "...................KKKKgggggggggggggggggKKKK...................",
    "................KKKgggppppppuuuuuuuppppgggggKKK................",
    ".............KKKggpppuuuuFFFFFFFFFFFFFuuuupggggKKK.............",
    "...........KKggpppuuFFWWWWWWWWWWWWWFFFFFFFFuupggggKK...........",
    "..........KggppuuFWWWWWWWWWWWWWWWWWWWWWFFFFFFFuuggggK..........",
    "........KKgppuuWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFuugggKK........",
    ".......KgppuuWWWWWWWWWWWIIIIIIIIIIIIIWWWWWWWFFFFFFuugggK.......",
    "......KgppuuWWWWWWWWIIIIIIHHHHHHHHHHHIIIIWWWWWFFFFFFugggK......",
    ".....KppuuWWWWWWWIIIIHHHHHHHHHHHHHHHHHHHHHIIWWWFFFFFFupggK.....",
    "....KpuuuWWWWWWIIIHHHHHHHHJJJJJJJJJJJHHHHHHHHIWWFFFFFFuuggK....",
    "...KpuuuWWWWWIIIHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHIWFFFFFFuuggK...",
    "..KgppuWWWWWIIIHHHJJJJJJJJOOOOOOOOOOOJJJJJJJJHHHIWFFFFFFugggK..",
    "..KppuWWWWIIIHHHJJJJJOOOOOOOOOOOOOOOOOOOOOJJJJJHHHIFFFFFFuggK..",
    ".KppuuWWWIIIHHHJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHHIFFFFFuuggK.",
    ".KppuWWWWIIHHJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHFFFFFFuggK.",
    "KppuuWWWIIHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHFFFFFuuggK",
    "KppuFWWIIIHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHIFFFFFuggK",
    "KppuFWWIIHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHFFFFFuggK",
    "KppuFWWIIHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHFFFFFuggK",
    "KppuFWIIIHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHIFFFFuggK",
    "KppuFWIIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJIFFFFuggK",
    "KppuFFIIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJIFFFFuggK",
    "KppuFFWIIJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJFFFFFuggK",
    "KppuuFFIIHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHFFFFuuggK",
    "KDppuFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFFFuggDK",
    "KgppuuFFIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFuuggfK",
    "KgDppuFFFIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFFuggDfK",
    "KgDgppuFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFFFugggDDK",
    ".KgDppuuFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFFFuuggDfK.",
    ".KggDppuuFFFIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFFuuggDfDK.",
    ".KggDDpppuFFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIFFFFFupggDDfDK.",
    "..KghDDgppuFFFFFFIOOOOOOOOOOOOOOOOOOOOOOOOOOOFFFFFFFugggDDfDK..",
    "..KgghDDgppuuFFFFFFFFOOOOOOOOOOOOOOOOOOOOFFFFFFFFFuugggDDffDK..",
    "..KggphDDDgppuuFFFFFFFFFFFFOOOOOOOOOFFFFFFFFFFFFuugggDDDffDDK..",
    "...KgguhhDDggppuuFFFFFFFFFFFFFFFFFFFFFFFFFFFFFuuggggDDDfffDK...",
    "...KggguhhDDDggpppuuFFFFFFFFFFFFFFFFFFFFFFFuupggggDDDffgfDDK...",
    "...KfggguuhDDDDDggpppuuuuFFFFFFFFFFFFFuuuupggggDDDDDffgffDDK...",
    "....KfgggpuuhDDDDDDgggppppppuuuuuuuppppgggggDDDDDDffggffDDK....",
    "....KfffgghpphhgDDDDDDDgggggggggggggggggDDDDDDDfffggfffDDDK....",
    ".....KfffgghhphhhhgDDDDDDDDDDDDDDDDDDDDDDDDDffhhggfffffDDK.....",
    "......KfffgghppphhhhhhhDDDDDDDDDDDDDDDDDfffhhhggffffffDDK......",
    "......KfffffgghhphgghhhhhhhgggggffffhhhhhhhhhhfffffffDDDK......",
    ".......KffffffgghhhhgggghhhhhhhhhhhhhhhhhhhhhfffffffDDDK.......",
    "........KffffffffghhhhhhggggggggghhhhhhhhhhffffffffDDDK........",
    ".........KfffffffffffhhhhhhhhhhhhhhhhhhhffffffffffDDDK.........",
    ".........KfffffffffffffffhhhhhhhhffgggffffffffffffDDDK.........",
    "..........KfffffffffffffffffffffgggfffffffffffffDDDDK..........",
    "...........KffffffffffgggffgfffffffffffffffffffDDDDK...........",
    "............KKffffffffffffffffffffffffffffffffDDDKK............",
    "..............KffffffffffffffffffffffffffffffDDDK..............",
    "...............KfffffffffffffffffffffffffffDDDDK...............",
    "................KKffffffffffffffffffffffffDDDKK................",
    "..................KKfffffffffffffffffffffDDKK..................",
    "....................KKffffffffffffffffDDDKK....................",
    "......................KKKKffffffffffDKKKK......................",
    "..........................KKKKKKKKKKK.........................."
  ] };
  const jelly = { x: -20, y: -18, rows: [
    "..............GGG..YYYYGG................",
    "............GYYYGGYFYjjGGTGGG............",
    "..........TYFYjjGGYjIKKjGYYYGGG..........",
    "........GGGYjIKKjJGjKKKjGYFYjjGGT........",
    "......GYYYGGjKKKjJGjKKKjJGjIKKjGTGG......",
    "....TYFYjjGGjKKGGJJJjjjJGGjKKKjYYYYGG....",
    "...TTYjIKKjGJYYYGGGJJJYYYYGGKKjYFYjjGG...",
    "...TJGjKKKjGJYFYjjGGTYFYjjGGjjJGjIKKjG...",
    "..TTGGjKKKjJJGjIKKjGTYjIKKjGJJJGjKKKjGJ..",
    ".TYYYYGGjjGGJGjKKKjGJGjKKKjGJTTJjKKKGGJT.",
    ".YFYjjGGYYYYGGjKKKjGGGjKKKjGGGTJJjYYYYGG.",
    ".YjIKKjGYFYjjGGjjYYYYGGjjjYYYGGGTYFYjjGG.",
    "JGjKKKjJGjIKKjGJJYFYjjGGJJYFYjjGGYjIKKjGJ",
    "JGjKKKjJGjKKKjGJJGjIKKjGTTGjIKGGJGjKKKjGJ",
    ".JJjjYYYYGGKKjGGJGjKKKjGGTGjGYYYGGjKKKjJ.",
    "..JJJYFYjjGGYYYGGGjKKYYYYGGYFYjjGGJjjjJJ.",
    "...TJGjIKKjGYFYjjGGjYFYjjGGYjIKKjGJJJJ...",
    "....JGjKKKjJGjIKKjGJYjIKKjJGjKKKjGJTT....",
    ".....JjKKKjJGjKKKjGJGjKKKjJGjKKKjJT......",
    "......JjjjJJJjKKKjGJGjKKKjJJJjjjJJ.......",
    "........JJJTJJjjjJJTJJjjjJJTJJJJ.........",
    "..............JJJJTTTJJJJTT.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24;
    paint(rind);
    bend(jelly,(_,y)=>Math.sin(phase+.25*y),Math.round(.82*Math.cos(phase)));
    for(let k=0;k<3;k++){
      const beat=(t+16*k)%48;
      if(beat<9)shine([-13,4,11][k],[-8,-13,-2][k],Math.min(beat,8-beat,2));
    }
    return canvas;
  };
})();
return passionfruit_iso;
},
function(){
const cacao_iso = (() => {
  // カカオの実　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#ffbb37", Y: "#ffe579",
    O: "#e76213", H: "#8e3920", y: "#ba7746", T: "#ff9923",
    F: "#fff2c8", I: "#ffcf78", J: "#b24019"
  };
  const fruit = { x: -23, y: -29, rows: [
    "...................................K...........",
    "..............................KKKKKOKK.........",
    "...........................KKKOOOOOOOOK........",
    ".........................KKOOOOOOOOOOJOK.......",
    ".......................KKOOOOOOOOOOOOJOHK......",
    ".....................KKOOOOOOOOOOOOOOJJJHK.....",
    "....................KOOOOOIIyOOOOOOOOJJJOHK....",
    "..................KKOOOOOWFFFIyyyOOOOJJJJHK....",
    ".................KOOOOOOIWWWFFyyyyyyyyJJJOHK...",
    "................KOOOOOOIWWWWWFFyWFFFIyyIJOHK...",
    "...............KOOOOOOIIFWWWFFFyWWWFFyyIJOHHK..",
    "..............KOOOOOOIIyFFFFFFIWWWWWFFyIJJHHK..",
    ".............KOOOOOOIIyyFFFFFFIFWWWFFFyIJJOHK..",
    "............KOOOOOOIIIyyFFFFFIyFFFFFFIyIJJOHHK.",
    "...........KOOOOOOOIIyyyyIIIIIyFFFFFFIyIJJOHHK.",
    "..........KJOOOOOOIFFFFFFIIIyyyFFFFFIyIIJJOHHK.",
    ".........KJOOOOOOIFWWWWWFFIyyyyyIIIIIyIIJJOHHK.",
    "........KJJOOOOOOIFWWWWWFFFyyFFFFFFyyyIIJJOHHK.",
    "........KJOOOOOOIFFWWWWWFFFIFWWWWWFFIyIIJJOHHK.",
    ".......KJJOOOOOIIFFFFFFFFFFIFWWWWWFFFyIIJJOHHHK",
    "......KJJOOOOOOIIFFFFFFFFFFFFWWWWWFFFIIJJJOHHK.",
    "......KJJOOOOOIIyyFFFFFFFFIFFFFFFFFFFIIJJJOHHK.",
    ".....KJJOOOOOOIIyyIIIIIIIyyFFFFFFFFFFyIJJOJHHK.",
    ".....KJJOOOOOIIyyyyyIIIIyyyyFFFFFFFFIIIJJOJHHK.",
    "....KJJJOOOOOIIFFFFFFIyyyyyyIIIIIIIyyIJJJOHHHK.",
    "....KJJJOOOOIIFWWWWWFFIyyyyyyyIIIIyyIIJJJOHHHK.",
    "...KJJJOOOOOIFFWWWWWFFFIyFFFFFFIyyyyIIJJOJHHHK.",
    "...KJJJOOOOIIFFWWWWWFFFIFWWWWWFFIyyIIJJJOHHHK..",
    "...KJJJOOOOIIFFFFFFFFFFFFWWWWWFFFIyIIJJJJHHHK..",
    "..KJJJJOOOIIIFFFFFFFFFFFFWWWWWFFFIIIIJJOJHHHK..",
    "..KJJJJOOOIIyIFFFFFFFFIFFFFFFFFFFIIIJJJJHHHK...",
    "..KJJJJOOOIIyyIIIIIIIIyFFFFFFFFFFyIIJJHJHHHK...",
    ".KJJJJOOOIIyyyyIIIIIyyyIFFFFFFFFIyIJJJJJHHHK...",
    ".KJJJJOOOIIFFFFFFyyyyyyyIIIIIIIIyIIJJHHHHHK....",
    ".KJJJJOOOIFWWWWWFFIyyyyyyIIIIIyyIIJJHHHHHHK....",
    ".KJJJJOOIIFWWWWWFFFyFFFFFFyyyyyyIIJJHHHHHK.....",
    ".KJJJJOOIFFWWWWWFFFFWWWWWFFIyyyIIJJHHHHHHK.....",
    ".KJJJJOOIFFFFFFFFFFFWWWWWFFFyyyIIJJHHHHHK......",
    ".KJJJJOOIFFFFFFFFFFFWWWWWFFFIyIIJJHHHHHHK......",
    "KJJJJJOIIyFFFFFFFFFFFFFFFFFFIIIIJHHHHHHK.......",
    ".KJJJJJIIyIIIIIIIyFFFFFFFFFFyIIJHHHHHHK........",
    ".KJJJJJIIWFFFIIIyyyFFFFFFFFIIIJJHHHHHHK........",
    ".KJJJJJIIWWWFFyyyyyIIIIIIIyyIIJHHHHHHK.........",
    ".KJJJJJIWWWWWFFyyWFFFIIIIyyIIJHHHHHHK..........",
    ".KJJJJJIFWWWFFFyyWWWFFyyyyIIJHHHHHHK...........",
    ".KJJJJJIFFFFFFIyWWWWWFFyyIIIHHHHHHK............",
    "..KJJJJIFFFFFFIyFWWWFFFyyIIHHHHHHK.............",
    "..KJJJJIFFFFFIyyFFFFFFIyIIHHHHHHK..............",
    "..KJJJJIyIIIIIyyFFFFFFIIIHHHHHHK...............",
    "...KJJJIyIIIyyyyFFFFFIyIHHHHHHK................",
    "...KJJJJJyyyyyyyyIIIIIIHHHHHHK.................",
    "....KJJJJJOJJJyyyIIIyyHHHHHKK..................",
    "....KJJJJJJJJJJJJHyIIHHHHHK....................",
    ".....KJJJJJJJJJJHHHHHHHHKK.....................",
    "......KJJJJJJJJHHHHHHHKK.......................",
    ".......KJJJJJJHHHHHHKK.........................",
    "........KJJJJHHHHKKK...........................",
    ".........KKHKKKKK..............................",
    "...........K..................................."
  ] };
  const peel = { x: -22, y: -28, rows: [
    "..................................O....",
    ".............................OOGGYYO...",
    "..........................OOGGTYTYYGT..",
    "........................OOTGTGYYYYYGO..",
    "......................OOOTGTGYYTYYGOOO.",
    "....................OOOTTTOGYYTYYYGOOO.",
    "...................OOOTTTOGYYTYYYYGOOTJ",
    ".................OOOOTTTOIYYTTYYYYGOOTJ",
    "................OOJJTTTIIYYGTYYYYGGOOTJ",
    "...............OOJOTTTITGYGTTYYYYGGOOTJ",
    "..............OOJOTTTITTYYTTYYYYYGGOOTJ",
    ".............OOJOTTTTFTYYGOGYYYYGGOOOTJ",
    "............JOOOTTOTFTYYGOOYYYYYGGOOOTJ",
    "...........JOOOTTTTIFGYYOOGYYYYYGTOOOOJ",
    "..........JOOJOTTTOFTYYGOOYYYYYGTOOOJOJ",
    ".........JJOJOTTOTFTYYYOOYYYYYYGTOOOJJJ",
    "........JJJOOTTOTIFGYYOOOYYYYYGTTOOJOJJ",
    "........JJOJOTTOTITGYGOOYYYYYYTTTOOJOJJ",
    ".......JJJJOTTOTITGGGOOOYYYYYGTTOOJJOJJ",
    "......JJJJJOTTTOITGGGOOYYYYYGTTTOOJJOJ.",
    "......JJJJOTTOTITGGGOOOYYYYGGTTOOJJOJJ.",
    ".....JJJJOOTTTOITGGGOOYYYYYGTTTOOJJOJJ.",
    ".....JJJJOOTOTOTGGGOOOYYYGGGTTTOJJJOJJ.",
    "....JJJJOOOOTOTTGGGOOGYGYGGGTTOJJJOJJ..",
    "....JJJJOOOOTOTTGGOOOGGYGGGTTTJJJJOJJ..",
    "...JJJJOOOOTOTTGGTOOTGGYGGGTTTJJJJOJH..",
    "...JJJJOOOOTOOTGGOOOGGYGGGTTTJJJJOJJ...",
    "...JJJJOOOTOOOGGTOOTGGYGGGTTTJJJJOJH...",
    "..HJJJOOOOTJOTGGTOOGGYGGGTTTJJJJOOHH...",
    "..HJJJOOOOTOOGGGOOOGGYGGGTTOJJJJOJH....",
    "..HJJJOOOOJOTGGTOOGGYGGGTTTJJJJJOHH....",
    ".HHJJOOOOJJOGGGOOOGGGGGGTTOJJJJOHH.....",
    ".HHJJOOOOJOOGGTOOGGGGGGGTOJJJJHOHH.....",
    ".HHJJOOOOJOTGGOOOGGGGGGTOOJJJHOHH......",
    ".HHJJOOOJJOTGTOOTGGGGGGOOJJJHHOHH......",
    ".HHJOOOOJOOTTTOOGGGGGGOOOJJJHTHH.......",
    ".HHJOOOOJOTTTOOOGGGGGTOOJJJHTOHH.......",
    ".HHJOOJOJOTTTJJGGGGGTOOOJJHHTHH........",
    "HHHJOOJJJOTTOJJGGGGTTOOJJHHTOHH........",
    ".HHJOOJJOTTTOJTGGGTTOOOJHHHTHH.........",
    ".HHJOOJJOOTTOJGGTTTTOOJHHHTHH..........",
    ".HHJOOJJOTTOJJGTTTTOOOHHHHTHH..........",
    ".HHJOOJJOTTOJTTTTTTOOHHHHTHH...........",
    ".HHJOOJJOTTOJTTTTTOOOHHHTHH............",
    ".HHHOOJJOTOJJTTTTTOOHHHHTHH............",
    "..HHOOJOOTOJTTTTTOOHHHHTHH.............",
    "..HHJOJOOTOJTTTTOOOHHHTHH..............",
    "..HHJOJOTTOJTTTTOOHHHTHH...............",
    "...HJOJOTOJTTTTOOHHHJHH................",
    "...HHJJOTOJTTTTOOHHHHH.................",
    "....HJJHTOJTTTOOHHHHH..................",
    "....HHJHTOJTTTOHHHHH...................",
    ".....HJJOJTTTOHHJH.....................",
    "......HJOJTTOHHJH......................",
    ".......HJJTOHHH........................",
    "........JOOHJ.........................."
  ] };
  const tip = { x: 7, y: -32, rows: [
    ".......KKK...",
    ".....KKHyyK..",
    "...KKHyIIyyK.",
    "..KHyIIyyyyHK",
    "..KHyyyyyHHHK",
    ".KHHHyyOOHHK.",
    ".KHHOOOOHHHK.",
    "KHHOOOOOHHK..",
    "KHHHHOOHHHK..",
    ".KKHHHHHHK...",
    "...KKHHKK....",
    ".....KK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 40, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const slide=pulse(t,5,22,31,50);
    const dx=Math.round(3*slide);
    paint(fruit,dx,0);
    turn(peel,0,16,-.29*slide*180/Math.PI,-Math.round(6*slide),0,true);
    paint(tip,dx,0);
    return canvas;
  };
})();
return cacao_iso;
},
function(){
const artichoke_iso = (() => {
  // アーティチョーク　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", g: "#84558a", V: "#233d32", N: "#50803d",
    U: "#9cbc47", L: "#d9ee61", l: "#cef58a"
  };
  const bud = { x: -26, y: -32, rows: [
    ".................................K.........................",
    "................................KVK........................",
    "......................K.......KKVgVKK......................",
    ".....................KVKKKKKKKVVgggVVK....K................",
    "....................KVgVUUUUUVggggggUVK..KVK...............",
    "..................KKVgggVLLLVLggVgggUUVKKVgVK..............",
    "................KKLVgggggVLVLLgVgVggUUNVVgggVK.............",
    ".............KKKLLVLgggggUVUULVgggVUUUVggggggVK............",
    "............KVULLVLLggggggUVUVgggggVUVUggggggNVK...........",
    "...........KVgVLLVUUggggggUVVgggggggVUUggggggNNVK.K........",
    "..........KVgggVVUUULUUUUUVLLgggggggUVUggUUgNNNVKKVK.......",
    "..........KVggggVUUUlLUUUUVLLgggggggUUVLUUUUNNNVVVgVK......",
    ".........KVggggggVUUVLUUUVULLgggggggUNNVUUUNNNNVVgggVK.....",
    "........KVLggggggUVVgVUUVUUULLUUUUUgUNNNVVNNNNVVgggggVK....",
    "......KKUVLLgggggUVgggVVUUUULLUUUUUUUNNNVgVNNNVggggggVK....",
    ".....KVKVULLgggggVgggggVUUUUlLUUUUUUUNNVgggVNVUgggggNNVK...",
    "....KVgVVUULLUUUVgggggggVUUUlLUUUUUUNNVgggggVUUgggggNNVK...",
    "...KVgggVUUULUUVLgggggggUVUUlLUUUUUUVVgggggggVUgUUggNNNVK..",
    "...KVggggVUUlUVLLgggggggUUVUlLUUUNUVUUggggggUNVUUUUNNNVVK..",
    "..KVggggggVUlVULLgggggggUUNVLLUUUNVUUUggggggUNVUUUNNNNVVVK.",
    ".KVLLgggggUVlVUUULLUUUUgUUNNVVUUUNVUUgggggggNNNVUNNNVVVVVK.",
    ".KVUUgggggUNVUUUULLUUUUUUUNNVgVUUVUUUgggUUggNNNNVNNVgVVVVK.",
    "KVUUUggUgggNVUUUUlLUUUUUUNNVgggVVUUULLLUUUUUNNNNVNVggVVVVK.",
    "KVUUULLUUUUVUUUUUlLUUUUUUVVgggggVVUULLLUUUUNNNNVVVggggVVVK.",
    "KVUUUlLUUUUVUUUUUlLUUUUUVUgggggggUVULLUUUUUNNNNVVVggggNVK..",
    "KVUUUlLUUUUVUUUUUlLUUUNVUUgggggggUNVLLUUUUNNNNNVVVggggNVK..",
    "KVUUUUlUUUVUUUUUULLUUUVUUUgggggggNNNVLUUUUNNNNVVVVVgggNNVK.",
    "KVUUUUlLUUNVUUUUULLLUUVUUUgggUgggNNNVLUUUNNNNNVVVVVUggNNVK.",
    "KVUUUULLUUNVUUUUULLLUVUUULLLUUUUUNNNNVUUUNNNNNVVVVVUNNNVVK.",
    "KVUUUUULUUUVUUUUUUUUVUUUULLLUUUUUNNNNVVUNNNNNVVVVVUNNNNVVVK",
    ".KVUUUULLUUNVUUUUUUUVUUUULLLUUUUNNNNVVVNNNNNNVVVVVUNNNNVVVK",
    ".KVNUUUUUUUNNVUUUUUVUUUUULLLUUUUNNNNVVVVNNNNNVVVVUNNNNVVVVK",
    "..KVNUUUUUUUNNVUUUUVUUUUULLLUUUNNNNNVVVVNNNNVVVVUNNNNNVVVVK",
    "...KVVUUUUUUNNNVUUUVNUUUULLLUUUNNNNNVVVVNNNNVVVNNNNNNVVVVVK",
    "....KNVUUUUUNNNNVUUVNUUUULLLUUUNNNNNVVVVNNNVVVNNNNNNNVVVVK.",
    ".....KNVUUUUNNNNVVVVNNUUULLLUUNNNNNVVVVVNNNVVNNNNNNNVVVVVK.",
    ".....KNNVVUNNNNNVUUVVNUUUUUUUNNNNNNVVVVNNNVVNNNNNNNNVVVVK..",
    "......KNNNVNNNNVUUUUVNNUUUUUUNNNNNNVVVVNNVVNNNNNNNNVVVVK...",
    "......KNNNNVVVVNNNNNNVNNUUUUNNNNNNNVVVNNVNVNNNNNNNNVVVK....",
    ".......KNNNNNNNNNNNNNNVNNNNNNNNNNNVVVVVVNNVVNNNNNNVVVK.....",
    ".......KNNNNNNNNNNNNNNNVNNNNNNNNNNVVNNNNVVVVNNNNNNVVK......",
    "........KNNNNNNNNNNNNNNNVVNNNNNNNVVNNNNVVVVVVNNNNVVK.......",
    ".........KNNNNNNNNNNNNNNNNVNNNNNVNNNNVVVVVVVVNNNVVK........",
    "..........KNNNNNNNNNNNNNNNNVVVVVNNNNVVVVVVVVVVVVKK.........",
    "...........KNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVKKK...........",
    "............KVNNNNNNNNNNNNNNNNNVVVVVVVVVVVVVK..............",
    ".............KVVVNNNNNNNNNNNVVVVVVVVVVVVVVVK...............",
    "............KVVUVVVVVVVVVVVVVVVVVVVVVVVVVKK................",
    "............KVVUULVVVVVVVVVVVVVVVVVVVVVKK..................",
    "...........KVVUULUUUVVVVVVVVVVVVVVVVVKK....................",
    "...........KVNUULUUUUUNVVVVVVVVVVVKKK......................",
    "..........KVVUULUUUUUNNNNNNVVKKKKK.........................",
    "..........KVNUULUUUUUNNNNNNVVK.............................",
    ".........KVVUULUUUUUNNNNNNNVVK.............................",
    ".........KVNULUUUUUUNNNNNNVVK..............................",
    "........KVVNULUUUUUUNNNNNNVVK..............................",
    "........KVVVVVVVVVUNNNNNNNVVK..............................",
    "........KVVNNNNNNNVVVNNNNVVK...............................",
    "........KVVNNUUNNNNNVVNNNVVK...............................",
    "........KVVNNNNUUUUNNNVNVVK................................",
    ".........KVVVNNNNNNNNNVVVVK................................",
    "..........KVVVVNNNNNNNVVVK.................................",
    "...........KKVVVVVVVVVVVK..................................",
    ".............KKKKVVVVVKK...................................",
    ".................KKKKK....................................."
  ] };
  const leftLeaf = { x: -27, y: -9, rows: [
    "......V...............",
    ".....VgV..............",
    "....VgggVV............",
    "...VggggggV...........",
    "..VLgggggggVV.........",
    "..VLgggggggUUV........",
    ".VULLggggggUUNV.......",
    ".VUUUgggggggUNNV......",
    "VUUUULLUUUUgUNNNV.....",
    "VUUUULLUUUUUUNNNNV....",
    "VUUUUllLUUUUUNNNNVV...",
    "VUUUUUlLUUUUUUNNNNVV..",
    "VUUUUUlLUUUUUUNNNNVVV.",
    "VUUUUUUlLUUUNUNNNNVVVV",
    "VUUUUUULLUUUNNNNNNVVVV",
    ".VUUUUUULLUUUNNNNNNVVV",
    "..VUUUUUUUUUUNNNNNNVVV",
    "...VUUUUUUUUUUNNNNNVVV",
    "....VUUUUUUUUUNNNNNVVV",
    ".....VVUUUUUUUUNNNNNVV",
    ".......VUUUUUUUNNNNNV.",
    "........VVUUUUUNNNNNV.",
    "..........VVUUNNNNNV..",
    "............VVNNNNV...",
    "..............VVVV...."
  ] };
  const rightLeaf = { x: 6, y: -6, rows: [
    ".................V......",
    "................VgV.....",
    "..............VVgggV....",
    ".............VggggggV...",
    "...........VVgggggggV...",
    "..........VUUgggggggNV..",
    ".........VUUgggggggNNNV.",
    ".......VVUUUgggggggNNNV.",
    "......VUUUULLUUUUgNNNNV.",
    ".....VUUUULLLUUUUNNNNVV.",
    "....VUUUUULLUUUUNNNNNVVV",
    "...VUUUUULLLUUUUNNNNVVVV",
    "..VNUUUUULLUUUUNNNNVVVV.",
    "..VNUUUULLLUUNNNNNNVVVV.",
    ".VNNUUUULLUUUNNNNNVVVVV.",
    ".VNNUUULLUUUNNNNNVVVVV..",
    "VNNNUUUUUUNNNNNNVVVVV...",
    "VNNNUUUUUNNNNNNVVVVV....",
    ".VNNUUUUNNNNNNNVVVV.....",
    ".VNNNNNNNNNNNNVVVV......",
    ".VNNNNNNNNNNNVVV........",
    "..VNNNNNNNNNVV..........",
    "..VNNNNNNNVV............",
    "...VNNNNVV.............."
  ] };
  const outer = { x: -13, y: -4, rows: [
    "...............K............",
    "..............KVK...........",
    "............KKVgVKK.........",
    "..........KKVVgggVVK........",
    ".........KVVgggggggVK.......",
    "........KVLggggggggUVK......",
    ".......KVUUggggggggUUVK.....",
    "......KVUUUggggggggUNNVK....",
    ".....KVUUUUggggggggUNNNVK...",
    "....KVUUUULLUUUUUUgNNNNVK...",
    "...KVUUUUULLUUUUUUUNNNNNVK..",
    "..KVUUUUULLLUUUUUUNNNNNVVVK.",
    ".KVUUUUUULLLUUUUUUNNNNNVVVK.",
    ".KVUUUUUULLLUUUUUNNNNNVVVVK.",
    "KVUUUUUUULLLUUUNNNNNNNVVVVVK",
    "KVNUUUUUULLUUUUNNNNNNVVVVVVK",
    "KVNUUUUUULLUUUUNNNNNNVVVVVK.",
    "KVNUUUUUUUUUUUNNNNNNNVVVVVK.",
    ".KVNUUUUUUUUUUNNNNNNVVVVVK..",
    ".KVNUUUUUUUUUNNNNNNNVVVVK...",
    "..KVNUUUUUUUNNNNNNNVVVKK....",
    "...KVNUUUUUNNNNNNNNVVK......",
    "....KVNUUNNNNNNNNNVVK.......",
    ".....KVVNNNNNNNNVVKK........",
    "......KKVNNNNNVVKK..........",
    "........KVVVVVKK............",
    ".........KKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    paint(bud);
    const open=pulse(t,2,21,26,48);
    turn(leftLeaf,-8,12,-.196*open*180/Math.PI,0,0,true);
    turn(rightLeaf,9,13,.196*open*180/Math.PI,0,0,true);
    stretch(outer,0,17,1,1-.17*open);
    return canvas;
  };
})();
return artichoke_iso;
},
function(){
const beansprout_iso = (() => {
  // もやし　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#ffbb37", Y: "#ffe579",
    O: "#d9711a", H: "#8e3920", y: "#b67544", F: "#fffad8",
    I: "#ffe4ad", J: "#b2501e"
  };
  const stalk = { x: -21, y: -18, rows: [
    ".........................KKKKK..............",
    "........................KyyyyyK.............",
    ".......................KyIIIIIyK............",
    "......................KyIIIIIFIyK...........",
    "......................KyIIIFFFIIyK..........",
    "......................KyIIIFFFIIyK..........",
    ".....................KyFFFFFFFFFFyK.........",
    ".....................KyFFFFFFFFFFyKK........",
    ".....................KyFFWWFFFFFFFyyK.......",
    "......................KyWWWWFFFFFFFFyK......",
    "......................KyIWWFFFFFFFFFFyK.....",
    "......................KyIIWFFFFFFFFFFFyK....",
    ".......................KyIIFFFFFFFFFFFFyK...",
    "........................KyIWFFFFFFFFFFFIyK..",
    ".........................KyIFFFFFFFFFFFFIyK.",
    "..........................KyIFFFFFFFFFFFIyK.",
    "..........................KyIIFFFFFFFFFFIIyK",
    "...........................KyIIFFFFFFFFFIIyK",
    "............................KyIFFFFFFFFFIIyK",
    ".............................KyWFFFFFFFFIIyK",
    "..............................KyFFFFFFFFIIyK",
    ".............................KKyWFFFFFFFIIyK",
    "............................KyyWWWFFFFFFIIyK",
    "..........................KKyWWWWWWFFFFFIIyK",
    "........................KKyyWWWWWWWWFFFIIIyK",
    ".....................KKKyyWWWWWWWWWWFFFIIIyK",
    "....................KyyyWWWWWWWWWWFFFFIIIyK.",
    ".................KKKyWWWWWWWWWWWWFFFFIIIIyK.",
    "...............KKyyyWWWWWWWWWWWFFFFFIIIIyK..",
    ".............KKyyWWWWWWWWWWWWFFFFFFIIIIyK...",
    "............KyyWWWWWWWWWWWFFFFFFFIIIIIyK....",
    "..........KKyWWWWWWWWWWWWFFFFFFFIIIIyyK.....",
    ".........KyyWWWWWWWWWWFFFFFFFFIIIIIyKK......",
    "........KyWWWWWWWWWWFFFFFFFIIIIIIyyK........",
    ".......KyWWWWWWWWWFFFFFFFIIIIIyyyKK.........",
    "......KyWWWWWWWWWFFFFFIIIIIIyyKKK...........",
    ".....KyWWWWWWWWFFFFIIIIIIyyyKK..............",
    ".....KyWWWWWWWFFFIIIIIyyyKKK................",
    "....KyWWWWWWWFIIIIIIyyKKK...................",
    "...KyFFFWFFIIIIIIyyyKK......................",
    "...KyFFWFFIIIIyyyKKK........................",
    "..KyFFWFFIIIIyKKK...........................",
    "..KyFFWFIIIIyK..............................",
    ".KyIIWIIIIIyK...............................",
    "KyIIIIIIIIyK................................",
    "KyIIIIIIyyK.................................",
    "KyyIIIyyKK..................................",
    ".KKyyyKK....................................",
    "...KKK......................................"
  ] };
  const seed = { x: -20, y: -33, rows: [
    "................KKKKKKKKK.....................",
    "............KKKKGGGGGGGGGKK...................",
    "..........KKGGYYYYYYYGGGGGGKK.................",
    "........KKGYYYYYYYYYYYYYGGGGGKK...............",
    ".......KGYYYFFFFYYYYYYYYYOOGGGGKKKK...........",
    "......KYYYFFFFFFYYYYYYYGYYYYYYYYYGGKKK........",
    ".....KYYYFFWWWWFYYYYYGYYYYYYYYYYYYYYGGK.......",
    "....KYYYFWWFFFFYYYYOGYYYYYFFFFFFFYYYYYGKK.....",
    "...KYYYFWFFFFFYYYYYGYYYYYFFFWWWWWFFYYYYYGK....",
    "..KYYYYFFFFFFYYYYYOGYYYYYYFFFFFFFWWFFYYYYGK...",
    ".KOYYYYFFFFYYYYYYYGGYYYYYYYYFFFFFFFFFFYYYYGK..",
    ".KGYYYYYYYYYYYYYYYGGGYYYYYYYYYFFFFFFFYYYYYGK..",
    ".KGYYYYYYYYYYYYYYOGGGYYYYYYYYYYYYYYYYYYYYYYGK.",
    "KOGYYYYYYYYYYYYYYOOGGGJOYYYYYYYYYYYYYYYYYYYGK.",
    "KOGYYYYYYYYYYYYYYOJGGGGJOYYYYYYYYYYYYYYYYYYGGK",
    "KOGYYYYYYYYYYYYYYOJOGGGGJOYYYYYYYYYYYYYYYYGGGK",
    "KOGGYYYYYYYYYYYYYYJOGGGGGJOOYYYYYYYYYYYYYGGGGK",
    ".KOGGYYYYYYYYYYYYYOJOGGGGGJJOOYYYYYYYYYOOGGGJK",
    ".KOGGGGGYYYYYYYGGGOJJOGGGGGGJJOOOOOOOOOGGGGGJK",
    "..KOGGGGGGGGGGGGGGOIIOOOGGGGGGJJJJJJGGGGGGGOJK",
    "..KJOOGGGGGGGGGGGIIIIIIIIGGGGGGGGGGGGGGGGGOJK.",
    "...KJOOOGGGGGGGGIIIFFFIIIIIOGGGGGGGGGGGGOOJK..",
    "...KHJJOOOOOOOOOIFFIIIIIIIIIOOOOGGGGOOOOOJJK..",
    "....KHJJJJOOOOOOJIIIIIIIIIIIIOOOOOOOOOJJJKK...",
    ".....KHHJJJJJJJJJIIIIIIIIIIIJJJJJJJJJJJKK.....",
    "......KKHHHHJJJJJIIIIIIIIIKKOOHHHJJKKKK.......",
    "........KKHHHHHHHHIIIIIIKK..KKKKKKK...........",
    "..........KKKKKKKKKKIIKK......................",
    "....................KK........................"
  ] };
  const tip = { x: -29, y: 22, rows: [
    "..............I..",
    ".............III.",
    "...........IIIII.",
    "..........IIFIIII",
    "........IIFFIIII.",
    ".....IFFFFIIII...",
    "..IFFFIIIIII.....",
    "IIIIIII.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 38, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sway=Math.sin(t*Math.PI/27);
    paint(seed,0,3);
    drape(tip,(x,y)=>{
      const wave=Math.round(.29*Math.max(0,-18-x)*Math.sin((t-6)*Math.PI/27));
      return [x+Math.round(3*sway),y+wave];
    });
    bend(stalk,(_,y)=>Math.max(0,y+8)*sway*.10);
    return canvas;
  };
})();
return beansprout_iso;
},
function(){
const taro_iso = (() => {
  // 里芋　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", O: "#b0643c", H: "#612f28",
    w: "#d99367", y: "#dfa371", T: "#ca8051", F: "#fff2c8",
    I: "#ffdfac", J: "#88432d"
  };
  const root = { x: -26, y: -30, rows: [
    "........................JJJJJJJJJ....................",
    "....................JJIFFFFFFFFFIIIJJ................",
    "..................JJFFFFFFWWFFFFFFFIIJJ..............",
    ".................JFFFWWWWWWWWWWWFFFFFIIJ.............",
    "................JFFWWWWWWWWWWWWWWFFFFFIIJ............",
    "...............JFFWWWWWWWWWWWWWWWFFFFFFIIJ...........",
    "...............JFFWWWWWWWWWWWWWWFFIIFFFIIJ...........",
    "..............JJFFFWWWWWWWWWWWFFFFFFIIFIIJH..........",
    ".............HJJIFFFFFFWWFFFFFFFFFFFFFIIIJHH.........",
    "............HHJJIIFFFFFFFFFFFFFFFFFFFIIIIJHHH........",
    "............HHJOJIIIFFFFFFFFFFFFFFFIIIIIJJHHH........",
    "..........JJHHJOOJIIIIIFFFFFFFFFIIIIIIIJHJHHH........",
    ".........JJHHHJOOOJJIIIIIIIIIIIIIIIIIJJOJJHHHH.......",
    "........JJJJHHJOOOTTJJIIIIIIIIIIIIIJJJOOJJHHHHH......",
    "........JJJJHHJJHTTTTTTTJJJJJJJJJOOOOOOOJHHHHHH......",
    ".......JJJJJHHJJHHTTTTTTTTTTTTTTTTTOOOOOHHHHHHHH.....",
    ".......JJJJJJHJJOHHTTTTwwwwwTwTTTTTTHHHHHHHHHHHH.....",
    "......JJJJyIwJJJOOHHHTTHHHTTwTTTTTTOHHHHHHHHHHHHH....",
    "......HJJJJIIIJJOOOHHHHHHHHHTHHHHHHHHHHHHHHJHHHHH....",
    ".....JJJJJJJOIwOOOOOOOHHHHHHHHHHHHHJJJHHHHJJJHHHH....",
    "....JOJJJJJJOOOTOTOOOOOOOOOOHOOOJJJJJJHJJJJJJHHHHH...",
    "....JOJJJJJJOOOOTTTTTOOOOOOOOOOOJJJJOJJOJJJJHHHHHH...",
    "...JJOOJJJJJHOOOOOTTTTTTTTTTOTTTOOOOOOOOOJJJHHHHHH...",
    "...JJOOJJJJJOHOOOOTTTTTTTTTTTTTTOOOOOOOOOJJHHHHHHJ...",
    "..JJJOOOJJJJOOHyIHTTTTTTTTTTTTTTTTOOOOOHJHHHHHHHJJH..",
    "..JJJOOOOOJJOOOHIIyHOTTTTTTTTTTTTTOOOHHHHHHHHHJJJHH..",
    "..JJJJOOOOOTOOOTHywHHTTTTHHTTTOOOOOOHHHHHJHJJJJJJHH..",
    "..JJJJOOOOOTTTOTTTHHHHHHHHHHTHHHHHHHHHHJJJJJJJJJJHH..",
    ".OJJJJHOOOOTTTTTTTTTTHHHHHHHHHHHHHHHJJJOJJOJOOJJHHHJ.",
    ".OOJJJJOOOTOTTTTTTTTTTTTTTTTHTTTOOOOOOOOOOOOOOJJHHHJ.",
    ".OOJJJJHOOIIwTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOJHHHHJ.",
    ".OOOOJJJHJOTIwyTTTTTTTTTTTTTTTTTTOOOTOOOOOOOOHHHHJJJ.",
    ".OOOOOJJHHJOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOHHHHHJJJ.",
    ".HOOOOOJOHHJJTTTTTTTwwwwwwwTTTTTTTTTTTTOOOHHHHJHJJJH.",
    ".JOOOOOOOOHHHJJTTTTTwwwwwwwwTTTTTTTTTOOOJHHHHJJJJJJH.",
    ".JOOOOOOTTTTHHHJJwTTTTTTTTTwTTTTTTTTJJHHJHHJJJJJOJJH.",
    "OJOOTTOTTTTTTTHHHHwIITJJJJHTJJJJJJJJOJHHHJJJOOOOOJJHH",
    "OJJOOTTTTTTTTTTTHHHHwwHHHHHJHHHHHHHHHJHOOOOOOOOOOJHHH",
    "OJJJOTTTTTTTTTTTTTTHHHHHHHHHHHHHHHHHOOOOOOOOOOOOJHHHH",
    "OOOJHOTTTTTTwwTTTTTTTTTTTTTHTTTOOOOOOOOOOOOOOOOJHHHHJ",
    "OOOOHHOTTTTTTTwwwTTwwwwwwwTTTTTTTTTOTTTTTOOOOOOHHHHJJ",
    "OOOOOHHTTTTTTwwwwwwwwwwwwwwwwwwwTTTTTTTTTOOOOOHHJHJJJ",
    ".OOOOOHHJTTTTwwwwwwwwwwwwwwwwwwwTTTTTTTTTOOOHHHJJJJJ.",
    ".OOOOOOHHJJTTTwwwwwwwwwwwwwwwwwwwTTTTTTOOOJHHHJJJJJJ.",
    ".OOOOOOTHHHJJJTTTwwwwwwwwwwwwwwwTTTTTTTJJJHHHJJJJJJJ.",
    ".HOOOOOTTTHHHwwTTTTwwwwwwwwTTTTTTTTTJHHHHHHJOOOJJJJH.",
    "..OOOOOOTTTTHHHwywwJJJJJJHwJJJJJJJJJHHHHHOOOOOOOJJJ..",
    "..HOOOTTTTTTTTHHHHHHHHHHHHHHHHHHHHHHHHHOOOOOOOOOJJH..",
    "...HOOTTTTTTTTTTTTHHHHHHHHHHHHHHHHHOOOOOOOOOOOOJJH...",
    "...HHOOOTTTTTTTTTTTTTTTTTTHTTTTTTTTOTTOOOOOOOOOJHH...",
    "...HHJJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHHH....",
    "....HHHJOOTTTTTTTTTTTwwwTTTTTTTTTTTTTTTOOOOOOHHH.....",
    ".....HHHHJOTTTTTTTTTTwwwTTTTTTTTTTTTTTOOOOOHHHH......",
    "......HHHHHJJTTTTTTTTTTTTTTTTTTTTTTTOOOOJHHHHH.......",
    ".......HHHHHHJJJJTTTTTTTTTTTTTTTTTTOHJJJHHHH.........",
    "........HHHHHHHHHJJJJJHHHJTJJJJJJJJHHHHHHHH..........",
    "..........HHHHHHHHHHHHHHHHJHHHHHHHHHHHHHHH...........",
    ".............HHHHHHHHHHHHHHHHHHHHHHHHHHH.............",
    "..............HHHHHHHHHHHHHHHHHHHHHHHHH..............",
    "................HHHHHHHHHHOHHHHHHHHHH................",
    "...................HHHHHHHHHHHHHHH...................",
    "..........................H.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const roll=pulse(t,3,16,20,36)-.2*pulse(t,34,40,42,49);
    const x=Math.round(3*roll);
    const angle=.13*roll;
    turn(root,0,7,angle*180/Math.PI,x,0,true);
    const quiver=Math.round(Math.cos(t*Math.PI/2)*pulse(t,10,14,24,38));
    const hairs=[
      ["H",-5,-16,-8,-20,-12,-22],
      ["H",-10,-11,-16,-14,-19,-17],
      ["J",3,-10,1,-12,-1,-15],
      ["H",15,-11,16,-16,19,-18],
      ["H",18,-6,23,-10,26,-15],
      ["J",14,0,17,-4],
      ["H",-18,0,-22,-4,-29,-7],
      ["H",-10,3,-15,2,-18,-1],
      ["T",0,4,-3,0,-3,-3],
      ["H",10,11,14,7,15,3],
      ["H",21,11,27,9,29,5],
      ["H",-21,10,-26,8,-29,5],
      ["J",-15,11,-11,14,-10,17],
      ["H",-8,19,-11,17,-13,14],
      ["J",1,17,3,13],
      ["H",7,21,9,17,13,15],
      ["H",19,21,22,18,26,16],
      ["H",-12,26,-15,24,-22,23],
      ["H",-6,26,-8,31],
      ["H",8,24,10,28,13,29]
    ];
    for(const [color,...path] of hairs){
      let px,py;
      for(let i=0;i<path.length;i+=2){
        const u=path[i], v=path[i+1]-7;
        const ix=x+quiver+Math.round(u*Math.cos(angle)-v*Math.sin(angle));
        const iy=7+Math.round(u*Math.sin(angle)+v*Math.cos(angle));
        if(i)stroke(px,py,ix,iy,1,color);
        px=ix;
        py=iy;
      }
    }
    stroke(16+x,-7,25+x+quiver,-11,1,"H");
    stroke(-20+x,4,-29+x+quiver,1,1,"H");
    stroke(18+x,8,28+x+quiver,4,1,"H");
    return canvas;
  };
})();
return taro_iso;
},
function(){
const buttonmushroom_iso = (() => {
  // マッシュルーム　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", O: "#d9711a", H: "#8e3920",
    w: "#dfb081", y: "#bc8558", T: "#f59330", F: "#fff2ce",
    I: "#ffe0ad", J: "#8d4b2f"
  };
  const gills = { x: -29, y: -8, rows: [
    ".................................KKKKKKKKK.................",
    "..........................KKKKKKKHHHHHHHHHKKKKKK...........",
    "......................KKKKHHHHHHHHHHHHJOHHHHHHHHKKK........",
    "..................KKKKHHHHHHHJOHHHJOHJOHHHJOHHJOHHHKK......",
    "................KKHHHHHHJOHHHJOHHHJOHJOHHJOHJOOHHHJOHKK....",
    ".............KKKHHHHJOHHJOHHHJOHHJOHJOHHJOHJOHHHJOOHHHHK...",
    "...........KKHHHHHHHHJOHHJOHHJOHHJOJOHHJOHJOHHJOOHHJOOHHK..",
    ".........KKHHHHJOHHHHHJOHJOHHJOHHJOJOHJOJOOHJOOHHJOOHJOOHK.",
    "........KHHHJOOHJOOHHHHJOHJOHJOHJOJOHJOJOHJOOHHJOOJOOOHHHHK",
    "......KKHHHHHHJOOHJOOHHJOHJOHJOHJJOHJOJOJOOHJOOJOOOHHHJOOOK",
    ".....KHHJOOHHHHHJOOHJOOHJOHJOJOJOJOJJOJOOHJJOOOOHHJOOOOHHHK",
    "....KHHHHHJOOOHHHHJOOHJOOJOJOJOJJOJJOJOHJOOOHHJOOOOHJOOOOOK",
    "...KHHHHHHHHHJOOOOHHJOOHJOJOHHHHHHHHHHJOOHJOOOOOOOOOOHHHHHK",
    "..KHHHJOOOOOOOHHHJOOOHJOOHHHHHHHHHHHHHHJOOOOOHHHJOOOOOOOOOK",
    ".KHHHHHHHHHHHJOOOOOOJOOHHHHHHHHHHHHHHHHJOOOOOOOOOHHHHHHHHHK",
    ".KHHJOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHJOOOOOOOOOOOOOOOOOHK.",
    "KHHHHHHHHHHJOOOOOOOOOHHHHHHHHHHHHHHHHJOOOOOOOOHHHHHHHHHHHK.",
    "KHJOOOOOOOOOHHHJOOOOOHHHHHHHHHHHHHHJOOHJOOOHHJOOOOOOOOHHK..",
    "KHHHHHHJOOOOOOOOOOHJOOHHHHHHHHHHJOJOHJOOHHJOOOOHHHHHHHHK...",
    "KHJOOOOOHJOOOOHHJOOOHJOJOOJOOJOJOJOJOOHJOOHHHHJOOOHHHHK....",
    "KHHHHJOOOOHHHJOOOOHJOOOOOJOJOJOJOHJOHJOOHJOOHHHHHJOOHK.....",
    "KHJOOOHHHJOOOOOOHJOOJOJOHJOOHJOHJOHJOHHJOOHJOOHHHHHKK......",
    "KHHHHHJOOOJOOHHJOOHJOJOHJOJOHJOHJOHJOHHHHJOOHJOOHHK........",
    ".KHHJOOHJOOHHJOOHJOOJOHJOHJOHJOHHJOHJOHHHHHJOHHHKK.........",
    "..KHHHJOOHHJOOHHJOHJOHHJOJOHHJOHHJOHHJOHHHHHHHKK...........",
    "...KHHHHHJOOHHHJOHJOHHJOHJOHHJOHHHJOHHJOHHHKKK.............",
    "....KKHHJOHHHJOOHJOHHJOHJOHHHJOHHHJOHHHHHKK................",
    "......KKHHHHJOHHJOHHHJOHJOHHHJOHHHHHHKKKK..................",
    "........KKKHHHHHHHHHJOHHHHHHHHHHHKKKK......................",
    "...........KKKKKKHHHHHHHHHKKKKKKK..........................",
    ".................KKKKKKKKK................................."
  ] };
  const stem = { x: -11, y: 0, rows: [
    "..................KKKK............",
    "............KKKKKKyyyJK...........",
    ".....KKKKKKKJJyyyyyyyyJK..........",
    ".KKKKJJJJyyyyyyyyyyyyyJK..........",
    "KJJJJyyyyyyyyywwwwyyyyyJK.........",
    "KJyyyyywwwwwwwwwwwwyyyyJK.........",
    "KJywwwwwwwIIIIIwwwwyyyyyJK........",
    ".KywIIIIIIIIIIIIwwwwyyyyJK........",
    ".KJwIIIIIIIIIIIIwwwwwyyyyJK.......",
    ".KJyIIIIIIIIIIIIIwwwwyyyyJK.......",
    ".KJywFFFFFIIIIIIyIwwwwyyyyJK......",
    ".KJywFFWFFIIIIIIIywwwwwyyyJJK.....",
    ".KJywIFWFFFIIIIIIyIwwwwwyyyJK.....",
    "..KyyIFFWFFIIIIIIIyIwwwwyyyJJK....",
    "..KJyIFFWFFFIIIIIIIywwwwwyyyJK....",
    "..KJywFFWFFFIIIIyyyyyyyyyyyyJJK...",
    "..KJywIFFWFFFyyyTTTTTTTTTTTyyJK...",
    "..KJyyIFFWFyyTTTIIIIIIIIIIITTyJK..",
    "..KJyyIFFyyTTIFFFFFFFFFFIIIIITyK..",
    "...KyywFyTTFFFFFFFFFFFFFFIIIIITyK.",
    "...KJywyTFFWWWWWWWWWFFFFFFIIIIITK.",
    "...KJyyTFWWWWWWWWWWWFFFFFFFIIIITyK",
    "...KJyTFWWWWWWWWWWWFFFFFFFFIIIITJK",
    "....KTIWWWWWWWWWWWFFFFFFFFIIIIITJK",
    "....KTFWWWWWWWWWFFFFFFFFIIIIIITyK.",
    "...KyTFFFFFFFFFFFFFFFFFIIIIIITyK..",
    "....KTIFFFFFFFFFFFFFFFFFIIIITyK...",
    "....KyTIFFFFFFFFFFFFFFIIIITTyK....",
    ".....KyTIFFFFFFFFFFIIIIITTyyK.....",
    "......KyTTIIIIIIIIIIITTTyyKK......",
    ".......KyyTTTTTTTTTTTyyyKK........",
    "........KKKyyyyyyyyyyKKK..........",
    "...........KKKKKKKKKK............."
  ] };
  const cap = { x: -32, y: -28, rows: [
    ".............................KKKKKKKKKKKKKKKK...................",
    "..........................KKKFFFFFFFFFFFFFFFFKKKK...............",
    ".......................KKKFFFFFFFFFFFFFFFFFFFFFFFKK.............",
    ".....................KKFFFFFFWFFFFFFFFFFFFFFFFFFFFIKK...........",
    "...................KKFFFFWWWWWWWWFFFFFFFFFFFFFFFFFFIIK..........",
    ".................KKFWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFIIIK.........",
    "...............KKWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFIIIKK.......",
    "..............KWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIK......",
    ".............KWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIIK.....",
    "............KWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIK.....",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIwK....",
    "..........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIwK...",
    ".........KFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIwK...",
    "........KFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIIwK..",
    ".......KFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIwK..",
    "......KFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFIIIIwwK.",
    "......KFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFIIIIwK.",
    ".....KFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIwK.",
    "....KFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFIIIIIyK",
    "....KFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFIIIIIwK",
    "...KFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFIIIIIIwK",
    "...KIFFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFIIFFFFFFIIIIIIIK",
    "..KFIFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIFFFFFIIIIIIIK",
    "..KFIFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFIIFFFIIIIIIIwK",
    ".KFFIFFWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIwyK",
    ".KFFIFFWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIwJK",
    ".KFFIFFWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIwHK",
    ".KFFFIWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIwyHK",
    "KFFFFIFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIwwwwyK.",
    "KFFFFFFFFFFFFFIIIFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIwwwwwwHK.",
    "KFFFFFwFFFFFFFFIIwFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIwwwwwwwyHK.",
    "KFFFFFFwFFFFFFFIIwFFFFFFFFFFFIIIIIIIIIIIIIIIIIwIwwwwwwwwwyyyyHK.",
    "KFFFFFFwFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIwwIwwwwwwwwwwwwyyyyyJHK.",
    "KFFFFFFFwFFFFFFFFFFFFFFFIIIIIIIIIIIIwwwwwwwwwwwwwwywyyyyyyyJHK..",
    "KwFFFFFFwwwFFFFFFFFFFIIIIIIIIIIIwwwwwwwwwwwwwyywyyyyyyyyJJJJHK..",
    "KJFFFFFFFFFwwwwFFIFIIIIIIIIIwwwwwwwwwwyyyyyyyyyyyyyyyyJJJHHHHK..",
    ".KIFFFFFFFFFFFFIIIIIIIIIIIIwwwwwKKKKKKKKKKyyyyJyyJJJJJHHHHHHHK..",
    ".KIFFFFFFFFFFIIIIIIIIIIIwwwKKKKK..........KKKKKJJJHJHHHHHHHHK...",
    ".KwFFFFIIFIIIIIIIIIwIwwwKKK....................KKKKHHHHHHHHHK...",
    ".KyIIIIIIIIIIIIIIwwwwKKK...........................KKKKKKKKK....",
    ".KyIIIIIIIIIIIIwwwwKK...........................................",
    "..KIIIIIIIwwIwwwwKK.............................................",
    "..KwIIIwwwwwwwwKK...............................................",
    "..KywwwwwwwwwKK.................................................",
    "..KyywwyyyKKK...................................................",
    "...KyyyKKK......................................................",
    "....KKK........................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 40, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const lift=pulse(t,3,17,21,34)-.18*pulse(t,32,37,39,48);
    const up=-Math.round(4*lift);
    paint(gills,0,Math.round(up/3));
    for(const side of [-1,1]){
      stroke(10*side,5,14*side,11,1,"y");
      stroke(11*side,5,19*side,9,1,"y");
    }
    paint(stem);
    paint(cap,0,up);
    return canvas;
  };
})();
return buttonmushroom_iso;
},
function(){
const peanutbutter_iso = (() => {
  // ピーナッツバター　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", O: "#ca6b22", H: "#8e3920",
    T: "#ef963e", F: "#fff2c8", I: "#ffc97a", J: "#99461d"
  };
  const jar = { x: -26, y: -28, rows: [
    "...................KKKKKKKKKKKKKKK...................",
    "..............KKKKKWWWWWWWWWWWWWWWKKKKK..............",
    "............KKWWWWWWWWWWWBBBBBBWWWWWWWWKK............",
    ".........KKKWWWWWWBBBBBBBBBBBBBBBBBBBWWWWKKK.........",
    "........KWWWWWWBBBBBBHHHHHHHHHHHBBBBBBBBWWWWK........",
    "......KKWWWWWBBBHHHHHHHHHHHHHHHHHHHHHBBBBBWWWKK......",
    ".....KWWWWWBBHHHHHJJJJJJJJJJJJJJJJJHHHHHBBBBWWWK.....",
    "....KWWWWBBHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHBBBWWWK....",
    "...KWWWBBHHHJJJJJJOOOTTTTTTTTTTTOOOJJJJJJHHHBBWWWK...",
    "...KWWWBHHJJJJOOTIIIIIIIITTTTTTTTTTTTOOJJJJHHBBWWK...",
    "..KWWWBHJJJOOTIIITTTTTTTTTTTTTTTTTTTTTTTOOJJJHBBWWK..",
    "..KWWWHJJJOTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJJHBWWK..",
    "..KCWBHJOOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHBCCK..",
    "..KCCBJOOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJBCCK..",
    "..KCCBJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJBCCK..",
    "..KSCCJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJCCBK..",
    "..KSCCCOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOCCCBK..",
    "...KSCCOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOCCBK...",
    "...KSSCWOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOCCBBK...",
    "...KASSAWWOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOCCBBBBK...",
    "...KAASAACWWWTTTTTTTTTTTTTTTTTTTTTTTTTTTOOCCBBBBBK...",
    "..KCSAWCAAAACWWOTTTTTTTTTTTTTTTTTTTTTOOCCBBBBCBBBBK..",
    "..KCSSWCCAAAAACWWWWOOTTTTTTTTTTTOOOCCCCSSBBBSSBBBBK..",
    ".KCCCSSWCCCCAAAAAAAWWWWWWWWWCCCCCCSSSSSSSCSSSSBBBBBK.",
    ".KCCCCSWWWCCCCAAAAAAAAAAAAAAAAAAASSSSSSCASSSBBBJBBBK.",
    "KCCCCCCWAAWWCCCCCSSSSSAAAAAAAAASSSSSCAAAASBBBBJJBBBBK",
    "KACCCCCWAAAAWWCCCCCCCCSSSSSSSSSCCCAAAAAASBBBBJJJBBBBK",
    "KACCCCCWTAAAAAWWWWWWWCCCCCCCCCCCCCAAASSSSBBBJJJJBABBK",
    "KACCWWWCTTTAAAAAAAAAAAACCCCCCCAAASSSSSSSSBJJJJJJBABBK",
    "KACCWWWCTTTTTAACAAAAAAAAAAAAAAAAASSSSSSSOOJOJJJCCABBK",
    "KACCWWWCTTIIIITTCCCCCCCAAAAAAAAAAAASSOOOOOJJOJJCCABBK",
    "KACCWWWCTTIIIITTTTTTCCCCCCCAAAAAATTOOOOOJJOOOJJCCABBK",
    "KACCWWWCTTIIIITITTTTTTTTTTTTTTTTTTTOOOJJOOOIIJJCCABBK",
    "KACCWWWCTTIIIITITTTTTTTTTTTTTTTTTTOOJJOOOOOIIJJCCABBK",
    "KACCWWWCTTIIIITITTTTTTTTTTTTTTTTOOJJOOOOOOOIIJJCCABBK",
    "KACCWWWCTTIIIITITTTTTTTTTTTTTTOJJJOOOOOOOOJIIJJCCABBK",
    "KACCWWWCTTIIIITTTTTTTTTTTTTTJJJOOTTOOOOOOOJIIJJCCABBK",
    "KACCWWWCTTIIIITTTTTTTTTTOJJJOTTTTTOOOOOOOOTIIJJCCABBK",
    "KACCWWWCJTTTTTTTTTTTOOJJJTTTTTTTOOOOOOOOTTTIIJJCCABBK",
    "KACCWWWCOJJJTTTTOJJJJJTTTTTTTTOOOOOOOOTTTTTIIJJCCABBK",
    "KACCWWWCOOTTJJJJJTTTTTTTTTTTOOOOOOTOTTTTTOTIIJJCCABBK",
    "KACCWWWCOOOTTTTTTTTTTTTTTOOOOOOTTTTTTTTOOTJIIJJCCABBK",
    "KACSWWWOOOOOOTTTTTTTTTOOOOOOOTTTTTTTTOOTTTJIIJJCCABBK",
    "KACACOTTOOOOOOOTTTOOOOOOTTTTTTTTTTTOOTTTTTJIIJJCCABBK",
    "KCSCCWWWTTOOOOOOOOOOTTTTTTTTTTTTTOOTTTTTTOJJJJJHAASBK",
    "KCSCCWWWTTTTIIIIITTTTTTTTTTTTOOOOTTTTTTOOOJJJJJCAASBK",
    "KCSCCWWWTTTTIIIIIIOOTTTTTTTOOTTTTTTTTOOOOOJJJJHCAASBK",
    "KCSACWWWTTTTIIIIIIITTTTTTTTTTTTTTTTOOOOOOOJJJHHASASBK",
    "KCSSCCCOOTTTIIIIIIITTTTTTTTTTTTTTTTOOOOOOOJJHHCSASSBK",
    ".KBSACCCOOTTIIIIIITTTTTTTTTTTTTTTTTOOOOOOOJJHCSAASBK.",
    ".KCSSACCCOOOTTTIIITTTTTTTTTTTTTTTTTOOOOOOJJHCSAASSBK.",
    "..KBSSACCCCOOOOTTTTTTTTTTTTTTTTTTTTOOOJJJJCSSAASSBK..",
    "..KABSSSAWCCCOOOOTTTTTTTTTTTTTTTTTTOOJJJCSSAASSSBBK..",
    "...KCBBSSSWWWWCCHHHHHHHHHHHHHHHHHHHHHCCCAAASSSBBSK...",
    "....KACBBSSSWWWWWWWCCHHHHHHHHHHHCCCCCAAAASSSBBSBK....",
    ".....KKCCBBSSSWWWWACCCCCCCCCCCCCAAAAAASSSSBBASKK.....",
    ".......KACCBBBSSSSWWWWWWAAAAAAAAASSSSSSBBBAABK.......",
    "........KKKACCBBBBBSSSSSSSSSSSSSSSBBBBBAASKKK........",
    "...........KKKCCCCCBBBBBBBBBBBBBBBCCCCSKKK...........",
    "..............KKKKKCCCCCCCCCCCCCAAKKKKK..............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  const swirl = { x: -18, y: -31, rows: [
    "......................KK.............",
    ".....................KHHK............",
    "....................KHHOHK...........",
    "....................KHOTOHK..........",
    "...................KHJOTOHK..........",
    "...................KJOTTTOHK.........",
    ".................KKHOOTTTOHK.........",
    "..............KKKHHJOTTTTOJK.........",
    "............KKHHHJOOOTITTOJHK........",
    "..........KKHJJJOOOTTITTOOJHK........",
    "........KKHJJOOTTTTIITTTOOJHKK.......",
    "......KKHJJTTTTTIIITTTTOOOHHHHKK.....",
    "....KKHJJTTIIIIITTTTTTOOOJJJHHHHK....",
    "...KHJJTTIFFTTIITTTTTOHHHJJJJJJHHK...",
    "..KHJTTIFFIIIITTTTTOOHOJJJOOOJJJHHK..",
    "..KHOTIFIITTTTTTTTOHHJOOOOOOOOOJJHHK.",
    ".KHJTTFITTTTTTTTHHHOOOOOTTTOOOOOOJHK.",
    ".KHJTFITTTTTTHHHOOOTTTIIIITTTOOOOOJHK",
    "KHJTIITTTTTTTTTTTTIIFFFFTTIIITTOOJJHK",
    ".HJTTTTTTTTTTTTIIITTTTTTTTTTTTTTOJHH.",
    "..HOOTTTTTTTTTTTTTTTTTTTTTTTTTOOJJHH.",
    "...HJOOOOTTTTTTTTTTTTTTTTTOOOOJJHHH..",
    "....HHJJJOOOOOOOOOOOOOOOOOJJJHHHH....",
    "......HHHHHHJJJJJJJJJJJHHHHHHH.......",
    "..........HHHHHHHHHHHHHHHH..........."
  ] };
  const rim = { x: -18, y: -9, rows: [
    "WW.................................CC",
    "ACWWW.............................CCB",
    "AAAACWW........................CCBBBB",
    "CAAAAACWWWW................CCCCSSBBBS",
    "CCCCAAAAAAAWWWWWWWWWCCCCCCSSSSSSSCSSS",
    "WWCCCCAAAAAAAAAAAAAAAAAAASSSSSSCASSSB",
    "AAWWCCCCCSSSSSAAAAAAAAASSSSSCAAAASBBB"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const melt=pulse(t,0,18,30,51);
    paint(jar);
    bend(swirl,(_,y)=>Math.max(0,-y-18)**2*-.045*melt,Math.round(2*melt));
    paint(rim);
    return canvas;
  };
})();
return peanutbutter_iso;
}
]);
