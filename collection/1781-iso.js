window.pixelBatch("1781-iso",[
function(){
const tamagoyaki_iso = (() => {
  // 卵焼き　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffc537", Y: "#ffe765", O: "#e67418",
    H: "#8e3920", T: "#ffa01c", F: "#fff2c8", I: "#fff29c",
    J: "#b2501e"
  };
  const roll = { x: -32, y: -27, rows: [
    "...............................KKKKKKKK..........................",
    ".............................KKYYYYYYYYKK........................",
    "...........................KKYTTTTYYYYYYYKK......................",
    ".........................KKYTGGGGGTTTTYYYYYKK....................",
    "......................KKKYTGGGGGGGGGGGGTYYYYYKK..................",
    "....................KKYYTGGGGOOOGGGGGGTTTTYYYYYKK................",
    "..................KKYYTGGOOOOGGGGOOTTTTTTTTTYYYYYKK..............",
    "................KKYYTGGOOGGGGGGTOOTTTTTTTTTTTTYYYYYKK............",
    ".............KKKYYTGGOOGGGGGGGTGTTTTTTTTTTTITTTTYYYYYKK..........",
    "...........KKYYYTGGOOGGGGGGGGGTTTTTTTTTTTIITTTYYYYYYYYYKK........",
    ".........KKYYYTGGOOGGGGGGGGGTTTTTTTTTTTIITTTYYYYYTTTTYYYYKK......",
    ".......KKYYYTGGGOGGGGGGGGGTTTTTTTTTTTIITTTYYYYYTTTTTTTTTTYYKK....",
    ".....KKYYYTGGGGGGGGGGGTTTTTTTTTIITTTITTTYYYYYTTTTTTTTTTTTYYYYK...",
    "....KYYYTGGGGGGOOGGGTTTTTTTIIIITFFTTTTYYYYYTTTTTTTTTTTTTTYYYYYK..",
    "..KKYYTGGGGGGOOGGGGTTTTTTIITTTFFTTTTYYYYYTTTTTTTTTTTTTTTYOOOOOYK.",
    ".KYYYTTTGGGGGGGGGGTTTTTIITTTFFTTTYYYYYYTTTTTTTGGGGGTTTYOOYYYYYOK.",
    "KYYYYYTFFFGGGGGGTTTTTIITTTFFTTTYYYYYYTTTTTTTGGGGGGTTYOOIIIIIYYOOK",
    "KYYYYFFTTTFFFGGTTTTIITTTFFTTTYYYYYYYTTTTTTGGGGGGTTYOOIIIIIIIYYYOK",
    "KGIIYYYYTTTTTFFTTIITTTFFTTTYYYYYYYTTTTTTGGGGGGGTYOOIIIIYIYIIIYYOK",
    "KGGIIIYYYTTTTTTFITTTFFTTTYYYYYYYTTTTTTGGGOTGGTYOOIIIIYYOGOOOIYYOK",
    "KGGGIIIIYYYTTIITTTTTTTTYYYYYYYTTTTTTGGGGOOGTYOOIIFFYYOOTOTGOIYYOK",
    "KGGGGIIIIIYYYYTTTTTYYYYYYYYYTTTTTTTTTGGGTTTOOIIFFYYOOTTTTTTGOYYOK",
    "KGGGGGGIIIIIYYYYYYYYYYYYYYTTTTTTTTTTTTTTTOOIIFFYYOOTTTTTTTTGOYYOK",
    "KGGGGGGGIIIIIIYYYYYYYYYYTTTTTTTTTTTTTTTOOIIFFYYOOTTTTYTTTTTGOYYOK",
    "KTGGGGGGGIIIIIIIYYYYYYYTTTTTTTTTTTTTTOOIIFFYYOOTTTTOOOOOTTTGOYYOK",
    "KOTTGGGGGGGIIIIIIIYYYYYYTTTTTTTTTTTOOIIFFYYOOTTTTOOYYYYOTTTGOYYOK",
    "KGOOTTGGGGGGGIIIIIIIYYYYYYTTTTTTTOOIIFFYYOOTTTTOOYYGGGYYOTTGOYYOK",
    "KYYGOOTTGGGGGGGIIIIIIIYYYYYYTTTYOIIFFYYOOTTTTOOYYGGGGGYYOTTGOYYOK",
    "KYYYYGOOTTGGGGGGGIIIIIIIYYYYYYYOYIFYYOOTTTTOOYYGGGGGGGYOTTTGOYYOK",
    "KYYIYYYGOOTTGGGGGGGIIIIIIIYYYYOIIFYOOTTTTOOGGGGGGOGGGGYOTTTGOYYOK",
    "KYYYIIYYYGOOTTGGGGGGGIIIIIIIYOYFFOOTTTTOOGGYYGGOOGOGGYYYTTTOIYYOK",
    "KYYYYIIIYYYGOOTTGGGGGGGIIIIIYYIIYGTTTOOGGYYGGOOGGTGGGOOTTTGOYYYHK",
    "KGYYYIIIIIIYYGOOTTGGGGGGGIIGOYIOOTTTYYGYYGGOOGGTTGGGYYYTTGGIYYOHK",
    "KTGYYYIIIIIIIYYGOOTTGGGGGGGGOIOYGTTOOYYGGOOGGGTGGGGOOYTTTOOYYYOHK",
    "KTTGGYYIIIIIIIIIYYOOTTGGGGGOYOIGTTOYYGGGOGGGGTGGGOOYYTTGGIIYYOHK.",
    "KJTTTGGYYIIIIIIIIIYYOOTTGGGOYOYGTOYYGGGOGGGTTGGOOYYTTGGOIYYYYHHK.",
    "KJJOOTTGGYYIIIIIIIIIYYOOTTGOYIYGTOYYGGOGGTTGGOOYYTTGGOOIIYYOOHK..",
    "KHJJTOOTTGGYYIIIIIIIIIYYOOTOOIYGTTYYGGOTTGGOOYYTTGGOOIIYYYYHHHK..",
    ".KHJJTTOOTTGGYYIIIIIIIIYYYOOOIYGOTYYGGOOGOOYYTTGGOOIIYYYYOOHHK...",
    ".KHHJJJTTOOTTGGYYIIIIIIIIYYOOIYGOTYYYYGYOYYTTGGOOIIYYYYOOHHHK....",
    "..KHHJJJJTTOOTTGGYYIIIIIIIIOOIYGOTYYYYYYYTTGGOOIIYYYYOOHHHKK.....",
    "..KHHHHJJJJTTOOTTTGGYYIIIIIOOIYGOTYYYYYTTGGOOIIYYYYOOHHHHK.......",
    "...KHHHHHJJJJTTOOTTTGGYYIIIOOIYGOTTTYTTGGOOIIYYYYOOHHHHHK........",
    "....KKHHHHHJJJJTTOOTTTGGYYYOOIYGOTTTTGGOOIIYYYYOOHHHHHKK.........",
    "......KKHHHHHJJJJTTOOTTTGGYOOIYGOOTOGOOIIYYYYOOHHHHHKK...........",
    "........KKHHHHHJJJJJTOOTTTGOOIYYGGOGOYYYYYYOOHHHHHKK.............",
    "..........KKHHHHHJJJJJTOOTTOOYIYYYGYYYYYYOOHHHHHKK...............",
    "............KKHHHHHHJJJJTOOOYYIIYIYYYYYOOHHHHHKK.................",
    "..............KKHHHHHHJJJJTOYYYYYYYYYOOHHHHHKK...................",
    "................KKHHHHHHJJJJOYYYYYYOOHHHHHKK.....................",
    "..................KKHHHHHHJJOOYOYOOHHHHHKK.......................",
    "....................KKHHHHHHJJOHOHHHHHKK.........................",
    "......................KKHHHHHHHHHHHHKK...........................",
    "........................KKHHHHHHHHKK.............................",
    "..........................KKKKKKKK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const puff=pulse(t,1,12,16,31);
    const lower=pulse(t,9,20,23,39);
    for(let y=roll.y-6;y<roll.y+roll.rows.length;y++){
      const lift=Math.round(Math.max(0,20-y)*.09*puff + Math.max(0,1-Math.abs(y-6)/16)*2*lower);
      const row=roll.rows[y+lift-roll.y];
      if(!row)continue;
      for(let i=0;i<row.length;i++){
        if(row[i]!==".")dot(i+roll.x,y,row[i]);
      }
    }
    return canvas;
  };
})();
return tamagoyaki_iso;
},
function(){
const salmonroe_iso = (() => {
  // いくら　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#5a1421", W: "#fffefa", R: "#ff3a0c", E: "#da1c16",
    M: "#9c131f", P: "#ff9653", Y: "#ffe579", o: "#fe6011",
    T: "#ff9926", F: "#fff2c8"
  };
  const base = { x: -31, y: -15, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPEERRRToEEEK.",
    ".KMRPPPPPPEERoooRToEMK.",
    "KMRRPFPPPEERoooooRoEEMK",
    "KMRRPPPPTEERRoooRRTEEMK",
    "KMEEPPPTTEERRRRRRRTEEMK",
    "KMEEPPTTTEEERRRRRETEEMK",
    "KMEETTTTTEEEERRREETEEMK",
    ".KMETTTTTTEEEEEEETTEMK.",
    ".KMooTTTTTTEEEEEYTooMK.",
    "..KMoTTTTTTTTTTFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };
  const core = { x: -17, y: -20, rows: [
    "..........KKKKK..........",
    ".......KKKEEEEEKKK.......",
    "......KEEEEPPEEEEEK......",
    ".....KEEEPPEEEEEEEEK.....",
    "....KERREooooooPEEEEK....",
    "...KERRRPPPTTTTTPEEEEK...",
    "..KERRoPFFPPTTTTTPoEEEK..",
    ".KEERRPWWFPPEEEETTTEEEEK.",
    ".KERRPWWFPPPERRRRTToEEEK.",
    ".KMRoPPPPPPRRoooRRTToEMK.",
    "KMMRoPFPPPERoooooRTToEMMK",
    "KMRRoPPPPEERRoooRRTToEEMK",
    "KMEEoPPPTEERRRRRRRTToEEMK",
    "KMEEoPPTTEERRRRRRRTToEEMK",
    "KMMETTTTTEEERRRREETTTEMMK",
    ".KMETTTTTEEEEEEEETTTTEMK.",
    ".KMooTTTTTEEEEEEETTTooMK.",
    ".KMMooTTTTTEEEETTYTooMMK.",
    "..KMooTTTTTTTTTTFTTooMK..",
    "...KMoooYYTTYYYYToooMK...",
    "....KMoooTTTTTTToooMK....",
    ".....KMMoooooooooMMK.....",
    "......KMMMMoooMMMMK......",
    ".......KKKMMMMMKKK.......",
    "..........KKKKK.........."
  ] };
  const back = { x: 1, y: -18, rows: [
    "..........KKKKK..........",
    ".......KKKEEEEEKKK.......",
    "......KEEEEPPEEEEEK......",
    ".....KEEEPPEEEEEEEEK.....",
    "....KERREooooooPEEEEK....",
    "...KERRRPPPTTTTTPEEEEK...",
    "..KERRoPFFPPTTTTTPoEEEK..",
    ".KEERRPWWFPPTTTTTTTEEEEK.",
    ".KERRPWWFPPPEEEETTToEEEK.",
    ".KMRoPPPPPPEERRRRTTToEMK.",
    "KMMRoPFPPPERRoooRRTToEMMK",
    "KMRRoPPPPEERoooooRTToEEMK",
    "KMEEoPPPTEERRoooRRTToEEMK",
    "KMEEoPPTTEERRRRRRRTToEEMK",
    "KMMETTTTTEERRRRRRRTTTEMMK",
    ".KMETTTTTEEERRRREETTTEMK.",
    ".KMooTTTTEEEEEEEETTTooMK.",
    ".KMMooTTTTEEEEEEEYTooMMK.",
    "..KMooTTTTTEEEETFTTooMK..",
    "...KMoooYYTTYYYYToooMK...",
    "....KMoooTTTTTTToooMK....",
    ".....KMMoooooooooMMK.....",
    "......KMMMMoooMMMMK......",
    ".......KKKMMMMMKKK.......",
    "..........KKKKK.........."
  ] };
  const side = { x: 10, y: -1, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPERRRTToEEEK.",
    ".KMRPPPPPPERoooRTToEMK.",
    "KMRRPFPPPERoooooRToEEMK",
    "KMRRPPPPEERRoooRRTTEEMK",
    "KMEEPPPTEERRRRRRRTTEEMK",
    "KMEEPPTTEEERRRRRETTEEMK",
    "KMEETTTTEEEERRREETTEEMK",
    ".KMETTTTTEEEEEEETTTEMK.",
    ".KMooTTTTTEEEEETYTooMK.",
    "..KMoTTTTTTTTTTFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };
  const left = { x: -32, y: 0, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPTTTTTToEEEK.",
    ".KMRPPPPPPTEERRRTToEMK.",
    "KMRRPFPPPTEERoooRToEEMK",
    "KMRRPPPPTEERoooooRTEEMK",
    "KMEEPPPTTEERRoooRRTEEMK",
    "KMEEPPTTTEERRRRRRRTEEMK",
    "KMEETTTTTEEERRRRRETEEMK",
    ".KMETTTTTEEEERRREETEMK.",
    ".KMooTTTTTEEEEEEYTooMK.",
    "..KMoTTTTTTEEEEFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };
  const middle = { x: -4, y: 2, rows: [
    "..........KKKKK..........",
    ".......KKKEEEEEKKK.......",
    "......KEEEEPPEEEEEK......",
    ".....KEEEPPEEEEEEEEK.....",
    "....KERREooooooPEEEEK....",
    "...KERRRPPPTTTTTPEEEEK...",
    "..KERRoPFFPPTTTTTPoEEEK..",
    ".KEERRPWWFPPTEEETTTEEEEK.",
    ".KERRPWWFPPPEERRRRToEEEK.",
    ".KMRoPPPPPPERRoooRRToEMK.",
    "KMMRoPFPPPEERoooooRToEMMK",
    "KMRRoPPPPTEERRoooRREoEEMK",
    "KMEEoPPPTEEERRRRRRREoEEMK",
    "KMEEoPPTTEEERRRRRRRToEEMK",
    "KMMETTTTTTEEERRRREETTEMMK",
    ".KMETTTTTTEEEEEEEETTTEMK.",
    ".KMooTTTTTTEEEEEETTTooMK.",
    ".KMMooTTTTTTTEEETYTooMMK.",
    "..KMooTTTTTTTTTTFTTooMK..",
    "...KMoooYYTTYYYYToooMK...",
    "....KMoooTTTTTTToooMK....",
    ".....KMMoooooooooMMK.....",
    "......KMMMMoooMMMMK......",
    ".......KKKMMMMMKKK.......",
    "..........KKKKK.........."
  ] };
  const front = { x: -21, y: 5, rows: [
    "..........KKKKK..........",
    ".......KKKEEEEEKKK.......",
    "......KEEEEPPEEEEEK......",
    ".....KEEEPPEEEEEEEEK.....",
    "....KERREooooooPEEEEK....",
    "...KERRRPPPTTTTTPEEEEK...",
    "..KERRoPFFPPTTTTTPoEEEK..",
    ".KEERRPWWFPPTTTTTTTEEEEK.",
    ".KERRPWWFPPPEEEETTToEEEK.",
    ".KMRoPPPPPPEERRRRTTToEMK.",
    "KMMRoPFPPPERRoooRRTToEMMK",
    "KMRRoPPPPEERoooooRTToEEMK",
    "KMEEoPPPTEERRoooRRTToEEMK",
    "KMEEoPPTTEERRRRRRRTToEEMK",
    "KMMETTTTTEERRRRRRRTTTEMMK",
    ".KMETTTTTEEERRRREETTTEMK.",
    ".KMooTTTTEEEEEEEETTTooMK.",
    ".KMMooTTTTEEEEEEEYTooMMK.",
    "..KMooTTTTTEEEETFTTooMK..",
    "...KMoooYYTTYYYYToooMK...",
    "....KMoooTTTTTTToooMK....",
    ".....KMMoooooooooMMK.....",
    "......KMMMMoooMMMMK......",
    ".......KKKMMMMMKKK.......",
    "..........KKKKK.........."
  ] };
  const high = { x: -25, y: -22, rows: [
    "..........KKKKK..........",
    ".......KKKEEEEEKKK.......",
    "......KEEEEPPEEEEEK......",
    ".....KEEEPPEEEEEEEEK.....",
    "....KERREooooooPEEEEK....",
    "...KERRRPPPTTTTTPEEEEK...",
    "..KERRoPFFPPTTTTTPoEEEK..",
    ".KEERRPWWFPPTEEETTTEEEEK.",
    ".KERRPWWFPPPEERRRRToEEEK.",
    ".KMRoPPPPPPERRoooRRToEMK.",
    "KMMRoPFPPPEERoooooRToEMMK",
    "KMRRoPPPPTEERRoooRREoEEMK",
    "KMEEoPPPTEEERRRRRRREoEEMK",
    "KMEEoPPTTEEERRRRRRRToEEMK",
    "KMMETTTTTTEEERRRREETTEMMK",
    ".KMETTTTTTEEEEEEEETTTEMK.",
    ".KMooTTTTTTEEEEEETTTooMK.",
    ".KMMooTTTTTTTEEETYTooMMK.",
    "..KMooTTTTTTTTTTFTTooMK..",
    "...KMoooYYTTYYYYToooMK...",
    "....KMoooTTTTTTToooMK....",
    ".....KMMoooooooooMMK.....",
    "......KMMMMoooMMMMK......",
    ".......KKKMMMMMKKK.......",
    "..........KKKKK.........."
  ] };
  const upper = { x: 1, y: -23, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPTTTTTToEEEK.",
    ".KMRPPPPPPEERRRTTToEMK.",
    "KMRRPFPPPEERoooRTToEEMK",
    "KMRRPPPPEERoooooRTTEEMK",
    "KMEEPPPTEERRoooRRTTEEMK",
    "KMEEPPTTEERRRRRRRTTEEMK",
    "KMEETTTTEEERRRRRETTEEMK",
    ".KMETTTTEEEERRREETTEMK.",
    ".KMooTTTTEEEEEEEYTooMK.",
    "..KMoTTTTTEEEEEFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };
  const peak = { x: -11, y: -30, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPEERRRToEEEK.",
    ".KMRPPPPPPEERoooRToEMK.",
    "KMRRPFPPPEERoooooRoEEMK",
    "KMRRPPPPTEERRoooRRTEEMK",
    "KMEEPPPTTEERRRRRRRTEEMK",
    "KMEEPPTTTEEERRRRRETEEMK",
    "KMEETTTTTEEEERRREETEEMK",
    ".KMETTTTTTEEEEEEETTEMK.",
    ".KMooTTTTTTEEEEEYTooMK.",
    "..KMoTTTTTTTTTTFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };
  const face = { x: -11, y: -11, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKEEEPPEEEEKK.....",
    "....KEEEPPEEEEEEEEK....",
    "...KERRPPPTTToPEEEEK...",
    "..KERRPFFPPTTTTPoEEEK..",
    "..KERPWWFPPTTTTTPoEEK..",
    ".KERPWWFPPPTTTTTToEEEK.",
    ".KMRPPPPPPEERRRTTToEMK.",
    "KMRRPFPPPEERoooRTToEEMK",
    "KMRRPPPPEERoooooRTTEEMK",
    "KMEEPPPTEERRoooRRTTEEMK",
    "KMEEPPTTEERRRRRRRTTEEMK",
    "KMEETTTTEEERRRRRETTEEMK",
    ".KMETTTTEEEERRREETTEMK.",
    ".KMooTTTTEEEEEEEYTooMK.",
    "..KMoTTTTTEEEEEFTToMK..",
    "..KMooTYYTTYYYYTTooMK..",
    "...KMoooTTTTTTToooMK...",
    "....KMMoooooooooMMK....",
    ".....KKMMoooooMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    disc("M",-15,4,8);
    paint(base);
    paint(core);
    paint(back);
    paint(side);
    disc("E",-17,6,6);
    paint(left);
    const wave=Math.sin(t*Math.PI/20);
    paint(high,-Math.round(wave),0);
    paint(upper,Math.round(wave),0);
    paint(peak,Math.round(2*wave),Math.round(Math.sin(t*Math.PI/10)));
    paint(middle);
    paint(front);
    paint(face,0,Math.round(wave));
    for(const [x,y,s] of [[-17,-14,0],[-3,-23,7],[9,-16,14],[-3,-4,21],[4,10,28]]){
      const flash=pulse(t-s,0,4,5,9);
      if(flash)shine(x,y,Math.round(2.5*flash));
    }
    return canvas;
  };
})();
return salmonroe_iso;
},
function(){
const driedplum_iso = (() => {
  // 梅干し　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", R: "#df2c3a", E: "#aa182c", M: "#5f1026",
    P: "#f96b63", m: "#811329", F: "#fff2c8", j: "#391327"
  };
  const plum = { x: -31, y: -25, rows: [
    "..........................mmmmmmmmmmmmmmmmM...................",
    ".......................RRRREEEEEEmmmmmmmmmmmmmM...............",
    ".....................RRRRRRRRRRREEEEEERRREEEEmmmM.............",
    "...................RRRRRRRRRRRRRRRRRRRRRRRREEEEmmM............",
    "................mRRRRRRRRRRRRRRRREEERRPPRRRRREEEEmM...........",
    "..............mRRRRRPPPPPRRRREEEEEEFFFRRPPPRRRREEEMM..........",
    "............mERRRRPPPPPPRREEEEEEERPPRRRRPPRRRRRREEEmM.........",
    "..........mEERRRPPPPPPRRREEEEEERRPRRRRPPRRRRRRRRRREEmm........",
    ".........mEERRPPPFFFPRRRmmEEERRRRRRRRRRRRRRRRRRRRRREmmm.......",
    "........mERRPPFFFFFPRmmmmEEEERRRRRRRRRRRRRRRRRRRRRRRmmmm......",
    ".......mERRPPFFFFFRRmREmEEEERRRRRRRRRRRRRRRRRRRRRREEmmmmj.....",
    "......mmRRPPFFFFFRRmREmEEEEERRRRRRRRRRRRRRRRRREEEEEEMMMMMM....",
    "......mRRRPFFFFFRRmEEmEEEEERRRRRRRRRRRRRRRREEEEEEEMMMMMMMMj...",
    "......mRRPFFFFPPEmEEEEEEEEERRRRRRRRRRMMMMMREEEEEMMMMMMMMmMMj..",
    ".....mRRPPPPPPPEEEEEEEEEEERRRRRRRRMMMMMMMMMMMMMMMMMMMMmmmMMMj.",
    ".....mRPPFFPPPEEEEEEEEEEEEPPRRRMMMMMMjjjjjMMMMMMMMMMMmmmmMMMjj",
    ".....RRRFFPPPEEEEEEEEEEPPPEEEMMMjjjjjjjjjjjjjjMMMMMmmmmmmmMMMj",
    "....mRRRRPPREEEEEEEEEEPEEEEMMMjjjjjmmmmmjjjjjMMMMmmmmmmmEmmMMj",
    "....RRRRRRRREEEEEEEEEPEEEMMMjjjjjmmjjjjjmmjMMMMmmmmmmmEEmmmmMj",
    "...mRRRRRRRREEEEEEEEPEEMMMjjjjjmmjjjjjjjjjjMMMmmmmmEEEEEmmmMMj",
    "...MMMMRRRRRRREEEEEEEMMMMMMMjjjjjjjjjjjjjjMMMMMEEEERREEmmmMMjj",
    "..mmMMMMMMMMRRRRREEMMMMMMEEEEEEjjjjjjjjjjjMmMMMMRRRREEmmmMMMjj",
    "..mmmMMMMMMMMMMMRMMMMMMMRRRRRRREEjjjjjjjjmmmMMMMMPEEmmmmMMMMjj",
    ".mmmEERMMMMMMMMMMMmMMMMRRRPPPPRRREEMjjMMmmEEMMMMMmmmmmmMMMMjjj",
    ".mmmEERRRMMMMMMMmmMMMERRPPRRRRRRRRREEMmmmEERMMMMMmmmmmMMMMMjjj",
    "MmmmEERRRRRRPRRmmmmmERRPRRRRRRRRRREEMMmmEERPMMMMMMmmmmMMMMjjjj",
    "MmmmEERRRRPFFRRmmmmEEPPRRRRRRRRREEEMMMMEERRRRMMMMMmmmMMMMMjjj.",
    "MmmmEERRRRPRRRRmEmmmPRRRRRRRRREEEEEMMMMEERRRRMMMMMmmmMMMMMjjj.",
    "MmmmEERRRPRRRRRmEEEPRRRRRRREEEEEEEMMMMEERRRRmmMMMMmmmMMMMMjjj.",
    "MmmmmRRRRPRRRRmmEERRRRRRRREEEEEEEmMMMMEERREmmmMMMMMmMMMMMjjjj.",
    "MmmmmRRRPRRRRRmmERRRRRRREEEEEEEEmMMMMMEEEEmmmmmMMMMMMMMMMjjjj.",
    ".MmmmRRRRRRRRRmEERRRRRREEEEEEEmmmMMMMEEEmmmmMmmmMMMMMMMMjjjjj.",
    ".MMmmRRRRRRRRRmEEERRRREEEEEEmmmMMMMMMmmmmmmmMmmmMMMMMMMMMMjj..",
    "..MMmRRRRRRRmmmEEERRREEEEEmmmmMMMMMMmmmmmEmmmMmmMMMMMMMMMjjj..",
    "..MMMmmRRRmmmmmEEEREEEEEmmmmMMMMMMmmmmmmEmmmmMmMMMMMMMMMjjjj..",
    "...MMmmmmmmmmmEEEEEEEEmmmmMMMMMMmmmmmmEEmmmmmMmmmMMMMMMjjjj...",
    "...MMMmmmmmmmmmEEEEEmmmmMMMMMMmmmmmmEEmmmmmmmMmmmmMMjjjjjj....",
    "....MMMmmmmmmmEEEEEmmMMMMMMMmmmmEEEEmmmmmmmEmmMmmmmjjjjjj.....",
    "....MMMMmmmMmmEEEmmMMMMMMMmmEEEEmmmmmmmmmmEmmmMmmmjjjjjj......",
    ".....MMMMmmmMEEmmmmMMMMMMmEEmmmmmmmmmmmmmEmmmMmmmmjjjjjj......",
    ".....jMMMMMmMmmmmmMMMMmmmEmmmmmmmmmmmmmEEmmmmMmmmjjjjjj.......",
    "......jMMMMMMMmmmmmMMmmmEmmmmmmmmmmmEEEmmmmmMmmmjjjjjj........",
    ".......jMMMMMMMMMmmmMMmEmmmmmmmmmmEEmmmmmmmMmmjjjjjjj.........",
    "........jjMMMMMMMMMMMMmmmmmmmmmmmmmmmmmmmMMmjjjjjjjj..........",
    ".........jjjMMMMMMMMMMMMmmmmmmmmmmmmmmmmMmjjjjjjjjj...........",
    "...........jjjjMMMMMMMMMMMMMmmmmmmmmmmmMjjjjjjjjjj............",
    ".............jjjjjMMMMMMMMMMMMMMmmmmjjjjjjjjjjjjj.............",
    "...............jjjjjjMMMMMMMMMjjjjjjjjjjjjjjjjj...............",
    "................jjjjjjjjjjjjjjjjjjjjjjjjjjjj..................",
    "..................jjjjjjjjjjjjjjjjjjj.........................",
    "....................jjjjjjjjjjjjj.............................",
    "......................jjjjjjj................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const pucker=pulse(t,4,14,18,36);
    const sx=1-.08*pucker;
    warp(plum,3,(x,y)=>{
      const crease=Math.sign(x)*Math.max(0,1-Math.abs(x)/18)*pucker;
      return [x/sx+crease,y*(1-.05*pucker)];
    });
    if(pucker>.5)span(-11,-17,3,"F");
    return canvas;
  };
})();
return driedplum_iso;
},
function(){
const hamburgsteak_iso = (() => {
  // ハンバーグ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#351121", G: "#ffbb37", O: "#d96529",
    H: "#7d291a", T: "#f59330", F: "#fff2c8", I: "#ffcf78",
    J: "#ae421f", j: "#581620"
  };
  const patty = { x: -32, y: -25, rows: [
    ".............................KKKKKKKKKKKKKKKKKK..................",
    ".........................KKKKJOJOOOJJJTOJJJJOJOKKKK..............",
    "......................KKKOOJJJTJJJOOOJOOJJJJJJJHJJJKK............",
    "...................KKKTOJJOOJJTDDjjjjjjjjjjjDDJHJJJOOKK..........",
    ".................KKOJJTOJJOHHHHHHHHHHHJJJJJjjjjjjDJJOHHKK........",
    "...............KKJOJOJOJHHHHHHHHHHJJJJJJJJJJJJJJjjjDOHHHJK.......",
    "..............KOOJJJJHHHHHHHHHHHJJJJJOOOOOOOOJJJJjjjjDHJJJK......",
    "............KKJJJJOHHHHHHHHHHHHHHHOOTTTTTTIIIOOJJJJjjjDOJJJK.....",
    "...........KJOOJJHHHHHHHJJJHHHHHOOHHHHJJJJHHHHHJJJJJjjjjDJHHK....",
    "..........KJOJOHHHHHHJJJJJOJJJHHHHHHHTTHHHOHHHHHHHHjjjjjDJHHHK...",
    ".........KJOOHHHHHHJJJJJOOJJJHHHHHHHHHOHHHHHHHHHHHHHjjjjjDJHHK...",
    "........KJJOHHHHHHJJJJTOJJJHHHHjHHHHHHHHHHHHHHHHHHHHjjjjjjDHHJK..",
    ".......KJOJHHHHHHJJJOTIJJHHHHjjHHHHHHHHHHHHHHHHHHHHHjjjHjjDHJJK..",
    "......KHJOHHHHHHJJOOIIJJHHHjjjHHHHHJHHHHHHHHHHHHHHHHjHHHjjDHJOJK.",
    ".....KJJJHHHHHHJOOIIJJJHHHjjjHHHHHHJHHHjjHHHHHjjHHHHHHHHjjDHJOJK.",
    "....KJJJOHHHHHJOIIIIIJHHHjjjHHHHHHJHHjjjHHHHHjjHHHHOHHHHHjDJJJHK.",
    "...KJJJJHHHHHJOIIIJJJHHHHjjHHHHHHHJHjjjHHHHHjjjHHHOHHHHHHjDJOJHDK",
    "...KJJJDHHHHHOTIJJHHHHHHjjHHHHHHHJHjjjHHHHHHjJHHHHOHHHHHHjDJOJHDK",
    "..KHJOJHHHHHJOIHHHHHHHHjjHHHHHHHJHHjjjHHHHHjJHJHHTHHHHHHjjDJJHHDK",
    "..KHJJDHHHHHOIHHHHHHHHjjjHHHHHJJHHjjjHHHHHjJHHJHHTHHHHHHjDDJJHHDK",
    "..KJJJDHHHHOTHHHHHHHHjjjHHHHHJHHHjjjHHHHHjJjHJHOTHHHHHHjjDJJJHDjK",
    ".KHJOODHHHHJHHHHHHHHHjjHHHHJJHHHjjjHHHHHjJjHHJOTHHHHHHjjDDJJJHDDK",
    ".KHHOJDHHHJHHHHHHHHHjjHHHJJHHHHHjjHHHHHjJjHHJHHHHHHHHHjjDOJJHHDjK",
    ".KHJJODjHHHHHHHHHHHjHHHJJHHHHHHjjHHHHHHJjHHJjjHHHHHHHHjjDJJJHDjK.",
    "KDHOOODjjHHHHHHHHHHHHHJHHHHHHHjjjHHHHHjJHHJjjHHHHHHHHjjjDJJJHDjK.",
    "KDHOJODjjjHHHHHHHHHHHHHHHHHHHjjjHHHHHjJHjJjjjHHHHHHHHjjDJJHHDjjK.",
    "KDHOJODDjjHHHHHHHHHHHHHHHHHHjjjHHHHHjJjjjjjjHHHHjjHHHjjDOJHDDjK..",
    "KDJOOODDDjHHHHHHHHHHHHHHHHHjjjHHHHHjJjjjjjjjHHjjjjHHjjjDJHjjDjK..",
    "KDHOOJJDDjjHOOHHHHHHHHHHHHjjHHHHHjjjjjjjjjjHjjjjDjHHjjjDHDjjjjK..",
    "KDHOOJOJDDDHTOHHjjjjjjHHHHHHHHHHHjjjjjjjjjjjjjDDDjHjjjDDjDDjjK...",
    "KjHHJJJODDDHTOHHjjjjjjjHHHHHHHHHHjjjjjjjjjjDDDDDJDjjjjDjDjjDDK...",
    ".KJHJJJJOODjHOHHjjjjjjjjjHHHHHHHjjjjjjjjjDDDDDJJJDDDjDDDDjjjK....",
    ".KJHDJJJOJDDHHHHjjjjjjjjjjjHHHHHjjjjjDDDDDDDJJJJHJDDDDHDDDjK.....",
    ".KHHjjJJJODDjHHHjjDDDjjjjjjHHHHjjjjDDDDDDJOOOJOJHJJJJHjDDjDK.....",
    "..KDjHHJJOODjHHjjjDDDDDDDjjHTOHjjjDDDDOOHJJJOJJJJJJHHHDDDjK......",
    "..KDDHHHJJJDDjHjjjDDDDDDDjjHTTHjjjDJOJOOJJJOJOJJJHHHHHDDDK.......",
    "...KDHHHHHJDDjjjjjDJOOJJOjjjOHHjjDDOJOOJJOJJJJHDjJHjjjDDK........",
    "...KjjHHJHDDDDjjDDDOJJOJJDjjHHjjjDJOTOOJJJOHHHHDjHHHjDDK.........",
    "....KHjHHjDjDDDDDDDOOOOOODjjjHjjDDOJJJOJOOTOHHjjHHHjjDK..........",
    ".....KHHjjjHHHDDDDJOOOOOJDjjjjjDDJHJHHHjJJJHHjDjHHjDDK...........",
    "......KHjDjHJHHHHjHJJHHjjHDDjjDDDJJJHHjHJJHHHjDjHHDKK............",
    ".......KjDjHJHHjjHJJHHHHjHDDDDDDHJJHHHjjJJHjjjjjHjK..............",
    "........KDjHHHHjDHJJHHHHJHJDDDjHJJHjHHjjHJHjDjjHKK...............",
    ".........KKHjjjjjHJJHjjjjJjHHHHjHJHjjJJHHHjjjDKK.................",
    "...........KjDjjjHHHjHjjHJJjjJHHjjjjjjjHJjDDKK...................",
    "............KKDDjHHjDjHjHJHjjjHHJHjjHjjHHDKK.....................",
    "..............KKKHHDDjHHHHjjjjjHJHDDjHKKKK.......................",
    ".................KKKKDjHHHDDjHjHDDKKKK...........................",
    ".....................KKKKKKKKKKKKK..............................."
  ] };
  const juice = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKTTTKK..",
    ".KTIITTTOK.",
    ".KIFFITTOK.",
    "KTIFFITTOJK",
    "KTIIITTOOJK",
    "KOTTTTOOOJK",
    ".KOOOOOOJK.",
    ".KJOOOJJJK.",
    "..KKJJJKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(patty);
    for(const [x,y,delay] of [[-9,-7,0],[9,-5,11],[-1,4,26]]){
      const age=t-delay;
      const heat=pulse(age,0,6,8,11);
      if(heat>.23)stretch(juice,0,2,heat,heat,x,y);
      if(age>9&&age<=16){
        for(const side of [-1,1]){
          const dx=side*Math.round((age-8)*.65);
          const dy=Math.round(6-(age-13)**2*.39);
          disc(side>0?"G":"I",x+dx,y-dy,1);
        }
      }
    }
    return canvas;
  };
})();
return hamburgsteak_iso;
},
function(){
const soba_iso = (() => {
  // ざるそば　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#553429", W: "#fffefa", O: "#d9711a",
    H: "#8e3920", w: "#dfc297", y: "#a87b5c", T: "#f59330",
    F: "#fff3c8", I: "#ffcf78", J: "#b2501e"
  };
  const basket = { x: -32, y: -18, rows: [
    "..........................KKKKKKKKKKKKK..........................",
    "....................KKKKKKIIJIIIIIIIJIIKKKKKK....................",
    ".................KKKIIIIIIIIJIIIIIIIJIIIIIIIIKKK.................",
    "..............KKKIIJIFFFHHHHJHHHHHHHJHHHHIIIIJIIKKK..............",
    "............KKIIFFFFFHHHHHJOHIITJOHIITJHHHHHJHIIIIIKK............",
    "..........KKJIFFHHHHHTJOHIITJOHIITJOHIITJOHIHHHHHIIIJKK..........",
    ".........KIIFFHHHTJOHIITJOHIITJOHIHTJOHIITJOHIITHHHIJIIK.........",
    ".......KKIFFHJHOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITHJHIIIKK.......",
    "......KIIFHHHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITHHHIIIK......",
    ".....KJIFHHTJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITHHIIJK.....",
    "....KIFFJHHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHHJJIIK....",
    "...KIFIHHTJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIHHIIIK...",
    "..KIFIHHHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHHHIIIK..",
    "..KIFHHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHHIIK..",
    ".KJFJHHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJHJJJK.",
    ".KIFHHJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHHHIIK.",
    "KIFIHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIHIIIK",
    "KIFHHOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHHIIK",
    "KIIHHTJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITHHIIK",
    "KJJJHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIHJJJK",
    "KIIHHOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHHIIK",
    "KIIHHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITHHIIK",
    "KIIIHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIHIIIK",
    ".KIIHHHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJHHIIK.",
    ".KJJJHJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIIHJJJK.",
    "..KIIHHTJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHHIIK..",
    "..KIIIHHHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIIHHIIIK..",
    "...KIIIHHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHHIIIK...",
    "...KHIIIJHHIITJOHIHTJOHIITJOHIITJOHIITJOHIITJOHIITJOHIIHJIIIOK...",
    "...KOOJFIHHOHIITJOHIITJOHIITJOHIITJOHIITJOHIHTJOHIITJOHHIJJHJK...",
    "....KHTIFFHHHOHIITJOHIITJOHIHTJOHIITJOHIITJOHIITJOHIHHHIIIOJK....",
    ".....KJTIIFIHJHOHIITJOHIITJOHIITJOHIITJOHIITJOHIITHJHIIITOHK.....",
    ".....KHOTTIFFJHHHOHIITJOHIITJOHIITJOHIHTJOHIITJOHHHIJIIOOJHK.....",
    "......KHOTTIJFFIHHHHHIHTJOHIITJOHIITJOHIITJOHHHHHIIIJTOOJHK......",
    ".......KHOOTHOIFFFFHJHHHHHJOHIITJOHIITJHHHHHJHIIIIIHOOJJHK.......",
    "........KHOOHHOTIIIFFFFFHHHHJHHHHHHHJHHHHIIIIJIITTHOOJJHK........",
    ".........KKHOHJTTTTIIIIIIIIIJIIIIIIIJIIIIIIIITTTTOHJJHKK.........",
    "...........KHHJOOTTTTTTIHHIIJIIIIIIIJIIOOTTTTOOOOOHHHK...........",
    "............KKHHOOOOOTTTHHOOTTTTTTTTTHHOOOOOOOOJJHHKK............",
    "..............KKKHHOOOOOHHOOOOOOOOOOOHHJJOOJJJHHKKK..............",
    ".................KKKHHHOHHJJJOOOOOOOJHHJJJHHHKKK.................",
    "....................KKKKKHHHHHHHHHHHHHHHKKKKK....................",
    ".........................KKKKKKKKKKKKKKK........................."
  ] };
  const noodles = { x: -26, y: -23, rows: [
    ".....................KKKKKKKKKKK...................",
    "..................KKKDDDDDDDDDDDKKK................",
    ".................KDFFFFFwwwwwwwwDDDKK..............",
    "...............KKFFwwyyyyyyyyyyywwwDDKK............",
    "..............KDDwyyDDDDDDDDDDDDDyywwDDKKKK........",
    "............KKDDDDDDwwwwwwwwwwwwwDDyywwDDDDK.......",
    "...........KDDDIIIIwyyyyyyyyyyyyywwDDyywwDwDKK.....",
    "..........KDDIIyDDyyDDDDDDDDDDDDDyywwDDyywDwDDK....",
    ".........KDIIyyDwwDDDDDwFFFFFDDDDDDyywwDDywDwwDK...",
    "........KDwyyDDDyywwDFFFDyyyywwwwDDDDyywDDywDwDK...",
    ".......KDwyDDyDyDDyywwwwwDDDDDyyywwDDDDywDDwDwDK...",
    "......KDDwDDwDDDwyDDyyyyywwwIIDDDyywwDDDywDywDDDK..",
    "......KDwyDDywDwyDDwDDDDDyyyyyIIDDDyywDwDwDDywDwDK.",
    ".....KDwyDwDDwDyDDDDwyyDwDDDDDyyIIDDDwDyDDwDDwDwDK.",
    "....KDDwDDwDDywDwwwwDDDDyDDDywDDyywDDywDDwDDDwDwDK.",
    "...KDwDwDwDwDDywDDyywwwwDDDDDywDDDywDDDDwyDDwDDwDK.",
    "...KDwDwDwDwDDDywwDDyyyywwDDDDywwDDywDwwyDDwyDDwDK.",
    "..KDDwDDwyDyFDyDyywDDDDDyywwDDDDDwyDywDyDDwyDDwDDK.",
    "..KDwyDDwDwDwFDyDDywwDDDDDyywwwwDDDwDwDDDwyDDwyDDK.",
    ".KDDywDDywDDywFDywDyywwDDDDDDDDDDwwyDywDwyDwDwDDwDK",
    ".KDDDwDDDwDDDywFFDwDDyywwwwwwwwwwyyDDDwDyDyDwyDDwDK",
    ".KDDDwDDDywDDDyywFFDDDDyyyyyyyyyyDDDwDwDDDDwyDDDwDK",
    "KDwyDwDDDDwDDDDDyywwwDDDDDDDDDDDDwwwyDywDwwyDyDDwDK",
    "KDwDDyDDwDywDDywDDyyywwwwwwwwwwwwyyyDDDwDyyDyDwDyDK",
    "KDwDwDDDwDDwDwDyywDDDyyyyyyyyyyyDDDDwwDwDDDyDDwDDK.",
    "KDwDywDDyDDywDDDDyywwDDDDDDDDDDDwwwwyyDwDyyDDDwDDK.",
    "KDywDwDyDwDDywwDwDDyyyyyyyyDDwwwyyyyDDDwDDDDDwyDK..",
    ".KDwDywDyywwDyywDDyDDDDDDDDwwyyyDDDDDwDwDDDDwyDDK..",
    ".KDywDwDDDyyyDDywwDDDDDDwwwyyDDDDDwwwDwyDDDwyDDK...",
    "..KDyDywwDDDDDDDyywwDDwwyyyDDDDDwwyyDDwDDDwyDDK....",
    "...KDyDyywwDDDDDDDyywwDDDDDDDwwwDDDDwwyDwwyDDK.....",
    "....KDyDDyywwwwwwwDDyywwwwwDDDDDwwwwyyDwyyDDK......",
    ".....KDDDDDyyyyyyyyDDDyyyyywwwwwyyyyDDyyDDDK.......",
    "......KKDDDDDDDDDDDDDDDDDDDyyyyyDDDDyDDDKKK........",
    "........KDDDDDDDDDDDyyyyyyyDDDDDyDDDDDKK...........",
    ".........KKKDDDDyyyyDDDDDDDDDDDDDDDDKK.............",
    "............KKKKDDDDDDDDDDDDDDDDKKKK...............",
    "................KKKKKKKKKKKKKKKK..................."
  ] };
  const strand = { x: -21, y: -1, rows: [
    ".D........................................",
    "DwD.......................................",
    "DywD......................................",
    ".DwD....................................D.",
    ".DywD..................................DwD",
    "..DFD.................................DwyD",
    "..DyFDD..............................DwyD.",
    "...DyFFDD..........................DDwyD..",
    "....DyyFFDD......................DDwwyD...",
    ".....DDyyFFDDDD..............DDDDwwyyD....",
    ".......DDyywwwwDDDDDDDDDDDDDDwwwwyyDD.....",
    ".........DDyyyywwwwwwwwwwwwwwyyyyDD.......",
    "...........DDDDyyyyyyyyyyyyyyDDDD.........",
    "...............DDDDDDDDDDDDDD............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    paint(basket);
    paint(noodles);
    const slide=pulse(t,3,18,25,49);
    bend(strand,(_,y)=>.24*y*slide,Math.round(3*slide));
    if(t<34){
      const x=t-17;
      const level=Math.round(3*Math.sin(t*Math.PI/17));
      shine(x,level-7,Math.round(1.6*Math.abs(Math.sin(t/4))),"F");
    }
    return canvas;
  };
})();
return soba_iso;
},
function(){
const kamaboko_iso = (() => {
  // かまぼこ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefd", m: "#961f45", t: "#ffdaaf",
    p: "#ff80a2", u: "#ffccd5", F: "#fff6df", r: "#d03c6a"
  };
  const slice = { x: -31, y: -22, rows: [
    "..........................KKKKKK...............................",
    ".......................KKKuuuuuuKK.............................",
    ".....................KKuuWWWWWuuuuKK...........................",
    "...................KKuuuWWWuuuuuuuuuKKK........................",
    ".................KKuuuWWuWWuuuuuuuuuuupK.......................",
    "...............KKuuuWWuWWuuuuuuuuuuupuurKK.....................",
    ".............KKuuuWWuWWuuuuuuuuuuuppppprrrKK...................",
    "...........KKuuuuuuuuuuuuuuuuuuuppppppppprrrK..................",
    ".........KKuuuuuruuuuuuuuuuuuupppppuupppppprrK.................",
    ".......KKrrrrrrrrrrppppuuuuupppppppppuuppppprrKK...............",
    "......KrrrrprppppprprrrppppppppppppppppuupppprrrK..............",
    ".....KKrrppppppupupppprrrrpppppppppppppppuppppprK..............",
    "....KrrppppuuuuuuuuupupprrrpppppppppppppppppppprrK.............",
    "....KrrppuuuuuuuuuuuuuuupprrrppppppppppppppppppprrK............",
    "...KrpppuuuuuFFFFFFFuFuuuupprrrpppppppppppppppppprrK...........",
    "..KrrppuuuuFFFFFFFFFFFFFuuuupprrpppppppppppppppprrrrK..........",
    "..KrppuuuFFFFFFWFWFWFFFFFFuupprrrppppppppppppprrrrrrKK.........",
    ".KrrpuuuFFFFFWWWWWWWWWFFFFFFuupprrrppppppppprrrrrrrrrrK........",
    ".KrppuuFFFFWWWWWWWWWWWWWFFFFuuuuprrppppppprrrrrrrrrrrrK........",
    ".KrppuuFFFWWWWWWWWWWWWWWWWFFFFuupprrpppprrrrrrrrrrrrrrmK.......",
    "KrrpuuuFFWWWWWWWWWWWWWWWWWWWFFFuuuprrprrrrrrrrrrrrrrrrmmK......",
    "KrrpuuFFFWWWWWWWWWWWWWWWWWWWFWFFuupprrrrrrrrrrrrrrrrrrppK......",
    "KrppuuFFFWWWWWWWWWWWWWWWWWWFFFFFFuuprrrrrrrrrrrrrrrrpprmK......",
    "KrppuFFFWWWWWWWWWWWWWWWWWWWWFWWWFFuupprrrrrrrrrrrrrprrrmmK.....",
    "KrpuutFFWWWWWWWWWWWWWWWWWWWWWWWWFFFuuprrrrrrrrrrrrrrrrrrmmK....",
    "KmrruFttFFWWWWWWWFWWWWWWWWWWWWWWWWFFuuprrrrrrrrrrrrrrrrrrmK....",
    ".KmmrrFFttFFWWWWFFFWWWWWWWWWWWWWWWFFuupprrrrrrrrrrrrrrrrrmK....",
    "..KKmmrrFFttFFWWWFWWWWWWWWWWWWWWWWWFFuuprrrrrrrrrrrrrrrrrmrK...",
    "....KKmmrrFFttFFWWWWWWWWWWWWWWWWWWWWFFuuprrrrrrrrrrrrrrrrrrK...",
    "......KKmmrrFFttFFWWWWWWWWWWWWWWWWWWFFuupprrrrrrrrrrrrrrrrrrK..",
    "........KKmmrrFFttFFWWWWWWWWWWWWWWWWWFFuuprrrrrrrrrrrrrrrrrrK..",
    "..........KKmmrrFFttFFWWWWWWWWWWWWWWWWFFuprrrrrrrrrrrrrrrrrrK..",
    "............KKmmrrFFttFFWWWWWWWWWWWWWWFFuuprrrrrrrrrrrrrrrrrrK.",
    "..............KKmmrrFFttFFWWWWWWWWWFWWWFFupprrrrrrrrrrrrrrrrrK.",
    "................KKmmrrFFttFFWWWWWWWFFFWFFuuprrrrrrrrrrrrrrrrrK.",
    "..................KKmmrrFFttFFWWWWWFFFFFFFuprrrrrrrrrrrrrrrrrK.",
    "....................KKmmrrFFttFFWWWFFFFFFFuuprrrrrrrrrrrrrrrrmK",
    "......................KKmmrrFFttFFWFFFFFFFuuprrrrrrrrrrrrrrmmmK",
    "........................KKmmrrFFttFFFFFFFFuuprrrrrrrrrrrrmmmmmK",
    "..........................KKmmrrFFttFFFFFFFupprrrrrrrrrmmmmmmmK",
    "............................KKmmrrFFttFFFFFuuprrrrrrrmmmmmmmmmK",
    "..............................KKmmrrFFttFFFuuprrrrrmmmmmmmmmmmK",
    "................................KKmmrrFFttFFuprrrmmmmmmmmmmmmK.",
    "..................................KKmmrrFFttuprrmmmmmmmmmmmKK..",
    "....................................KKmmrrFFupprmmmmmmmmmKK....",
    "......................................KKmmrruuprmmmmmmmKK......",
    "........................................KKmmrrprmmmmmKK........",
    "..........................................KKmmrrmmmKK..........",
    "............................................KKmmmKK............",
    "..............................................KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const wobble=Math.sin(t*Math.PI/17)*pulse(t,0,6,12,41);
    bend(slice,(_,y)=>Math.max(0,19-y)*.105*wobble);
    return canvas;
  };
})();
return kamaboko_iso;
},
function(){
const porkbun_iso = (() => {
  // 肉まん　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", A: "#b2907c", C: "#ddc6aa", W: "#fffefa",
    w: "#dda77d", y: "#b0734d", F: "#fff6df", I: "#ffdeb3"
  };
  const bun = { x: -30, y: -25, rows: [
    "...........................KKKKKKK...........................",
    "..........................KyyyyyyyK..........................",
    ".........................KyyIIWIIIyKK........................",
    "........................KKIIWWIIWIIyyK.......................",
    ".......................KIIWWWWWWIIIIIyKK.....................",
    ".....................KKIFWWwWWWWWWIWIIyyKK...................",
    "...................KKyIFWWWwwWWWWWwIWWIIyyKK.................",
    ".................KKyyIFwwWwwwwWWwywWWWWIIIyyKK...............",
    "...............KKyyyFFWWwwwywwwyywWWWWWFwwIIyyKK.............",
    ".............KKyyyyFFFFWWWWWyyywwwWWWWWFFwwwwIyyKK...........",
    "...........KKyyyyIFFFWwWWwwwwwwwwwwwWWWFFFwwwwwwyyK..........",
    "..........KyyyyIFFFWwwwIWwwwwwwWWWwIIwwwFFFwwwwwwwyK.........",
    ".........KyyyIFFFwwwwwIIWFIWIwyyyWWWIIIwwwFFwwwwwwwyKK.......",
    ".......KKyyIFFFwwwwwwIIFwwIFIIwyyyWWWIIIIwwwFFwwwwwwIyK......",
    "......KyyIFFFWwwwwwIIIFwwIIIWIIwyyyWWWIIIIIwwwFwwwwwwIyK.....",
    ".....KyyIFFFWwwwwIIIWFwwwIIIWIIwwyyyWWWWIIIIwwwFFwwwwwIyK....",
    "....KyyIFFFwwwwIIIWWWwwwIIIIWWIIwwwwWWWWWIIIIIwwFFwwwwwIyK...",
    "....KyyIFFwwwIIIWWWWwwwwIIIIWWIIIwwwwWWWWWIIIIIwwFFwwwwwyK...",
    "...KyyIFFwwIIIWWWWWWwwwIIIIWWWWIIwwwwWWWWWWIIIIIwFFFwwwwIyK..",
    "...KyIFFwIIIIWWWWWWwwwIIIIIWWWWIIIwwwWWWWWWWIIIIwwFFFwwwwIyK.",
    "..KyIFFWWIIIWWWWWWWwwIIIIIWWWWWIIIwwwwWWWWWWIIIIIwwFFFwwwIyK.",
    "..KyIFFWIIWWWWWWWWwwwIIIIWWWWWWWIIIwwwWWWWWWWIIIIwwFFFFIwIyK.",
    ".KyIFFWWIWWWWWWWWWwwIIIIWWWWWWWWIIIwwwWWWWWWWIIIIIwwFFFIIIyK.",
    ".KyIFFWWIWWWWWWWWFwwIIIWWWWWWWWWIIIwwwWWWWWWWWIIIIwwFFFIIIyK.",
    "KFyFFFWIWWWWWWWWWFwwIIWWWWWWWWWWIIIIwwWWWWWWWFIIIIwwFFFIIIIyK",
    "KFyFFFWIWWWWWWWWFFwIIIWWWWWWWWWWWIIIwwWWWWWWWFFIIIwwwFIIIIIyK",
    "KyFFFWIWWWWWWWWWFwwIIWWWWWWWWWWWWIIIIwWWWWWWFFFFIIwwwFIIIIIyK",
    "KyFFFWIWWWWWWWWWFwwIIWWWWWWWWWWWWIIIIwWWWWWFFFFFIIwwwFIIIIIyK",
    "KyFFFWWWWWWWWWWWFwFIWWWWWWWWWWWWWIIIIWWWWWFFFFFFFIFwwFIIIIIyK",
    "KyFFFWWWWWWWWWWWFwIIWWWWWWWWWWWWWIIIIWWWWWFFFFFFIFFwwFIIIIywK",
    "KFIFFWWWWWWWWWWWFFIWWWWWWWWWWWWWWWIIIWWWWFFFFFFIFFFFwFIIIIywK",
    "KIIFFFWWWWWWWWWWFFIWWWWWWWWWWWWWWWIIWWWFFFFFFFIFFFFFFIIIIywwK",
    "KIFIFFFWWWWWWWWWFWWWWWWWWWWWWWWWWWIIWFFFFFFFIIFFFFFFFIIIIywwK",
    "KIIIFFFWWWWWWWWWFWWWWWWWWWWWWWWWWWIFFFFFIIIIFFFFFFFFIIIIyIwwK",
    "KwIFIFFFWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFIIFFFFFFFFFFFIIIIIywwwK",
    "KwIIyIFFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFIIIIIIIyIwwwK",
    ".KwIIFFFFFFWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFIIIIIIIIIIwwwK.",
    ".KwwIyyFFFFFWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIwwwwK.",
    "..KwwIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFIIIIIIwwwwK..",
    "..KywwIIIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIFFFFFIIIIIIIwwwwyK..",
    "...KywwIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIwwwwyK...",
    "....KywwwIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIwwwwwyK....",
    ".....KywwwIIIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIwwwwwyK.....",
    "......KywwwwIIIIIIIFFFFFFFFFFFFFFFFFIIIIIIIIIIIwwwwwwyK......",
    ".......KyywwwwwIIIIIIIIIIIIIIIIIIIIIIIIIIIIIwwwwwwwyyK.......",
    "........KyyywwwwwwIIIIIIIIIIIIIIIIIIIIIIIwwwwwwwwyyyK........",
    ".........KKyyyywwwwwwwwIIIIIIIIIIIIIwwwwwwwwwwyyyyKK.........",
    "...........KKyyyyywwwwwwwwwwwwwwwwwwwwwwwwwyyyyyKK...........",
    ".............KKKyyyyyyywwwwwwwwwwwwwwwyyyyyyyKKK.............",
    "................KKKyyyyyyyyyyyyyyyyyyyyyyyKKK................",
    "...................KKKKKyyyyyyyyyyyyyKKKKK...................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const vapor = { x: -3, y: -10, rows: [
    "....WW",
    "...CWW",
    "..CWW.",
    "..CWW.",
    ".CWW..",
    ".WWC..",
    "..WCC.",
    "...CC.",
    "..ACW.",
    ".AAW..",
    "AAW...",
    "AA...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 44, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const fluff=pulse(t,2,17,21,39);
    stretch(bun,0,16,1+.03*fluff,1+.08*fluff);
    for(const start of [5,32]){
      const age=t-start;
      const steam=pulse(age,0,8,12,24);
      if(steam<.28)continue;
      const x=Math.round(Math.sin(age/4)*3)+(start<20?-2:3);
      stretch(vapor,0,0,steam,steam,x,-23-Math.round(age*.22));
    }
    return canvas;
  };
})();
return porkbun_iso;
},
function(){
const creambun_iso = (() => {
  // クリームパン　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffbb37", Y: "#ffe579", O: "#d9711a",
    H: "#8e3920", T: "#f59330", F: "#fff2c8", I: "#ffcf78",
    J: "#b2501e"
  };
  const bread = { x: -32, y: -26, rows: [
    ".........................KKKKKKK.................................",
    "......................KKKTTTTTTTKKK..............................",
    ".....................KTTTTTGGTTTTTTK.............................",
    "....................KTTGGGGGGGGGTTTTK............................",
    "...................KTGGGGGIIIIIIGTTTTK..KKKKKKKKKKK..............",
    "..................KTGGGGIIIIIIIIIITTTOKKTTTTTTTTTTTKK............",
    ".................KTTGGIIIIIIIIIIIITTTTOTTTTTTTTTTTTTOKK..........",
    "................KTTGGIFFFFFIIIIIIIITTTOOGGGTIIGGGTTTTOOK.........",
    "...........KKK..KTTGFFFFFFFFIIIIIIGTTTOOGIIIIFFFIIGGTTOOK........",
    "........KKKTTTKKTTGIFFFFFFFIIIIIIIGTTTOOHIFFFIIIFFIIGTOOOK.......",
    "......KKTTTTTTHTTTGFFFFFFFFIIIIIIGTTTTOOHIIIIIIIIIIIIGTOOJK......",
    ".....KTTTTTTGGGHHTOIFFFFFIIIIIIIGGTTTTOOHJIIIIIIIIIIIGGOOOHK.....",
    "....KTTTIGGGGGGHHHTOIIIIIIIIIIIGGTTTTTTOJJGIIIIIIIIIGGGOOOJK.....",
    "...KTTIIGIIIIIIJHHHOOIIIIIIIIGGGGTTTTTTOJHJGGGGIIGGGGGGOOOJK.....",
    "...KTTGIIIIIIIIJHHHHOIIIIIIGGGGGTTTTTTTOJHJGGGGGGGGGGTTOOOJHK....",
    "..KTTIIIIIIFFFIIJHHHOOGGGGGGGGTTTTTTTTTOJHJTTTGGGGGTTTTOOJJHK....",
    ".KTTTIIIIFFIFFIIJHHHHOOTGGTTTTTTTTTTTTTJHHJTTTTTTTTTTTTTOJHHK....",
    ".KTTGIIIFFFFIIIIGJHHHOOTTTTTTTTTTTTTTTTJHJTTTTTTTTTTTTTTOOHJK....",
    ".KTTGIIFFIIIIIIIGGJHHHOTTTTTTTTTTTTTTTTJHJTTTTTTTTTTTTTTOOHJOK...",
    "KTTTGIFFIIIIIIIGGTJHHHOJTTTTTTTTTTTTTTTHHJTTTTTTTTTTTTTTOHJOOJK..",
    "KTTTGIIIIIIIIIGGGTTJHHTJTTTTTTTTTTTTTTTHJTTTTTTTTTTTTTTOOHJOOOK..",
    "KTTTGGIIIIIIGGGTTTTJHHHJTTTTTTTTOOOOOTTHJTTTTTTTTTTTTTTOHJOOOOJK.",
    "KTTTTGGGGGGGGGTTTTTTJHHTTTTTTTOOTTTTTTTJTTTTTTTTTTTTTTTOHJOOOOJK.",
    "KTTTTTTGGGGTTTTTTTTTJHHTTTTTOOTTTTTTTTTJTTTTTTTTTTTTTTOHJOOOOOJK.",
    "KTTTTTTTTTTTTTTTTTTTTJHTTTOOTTTTTTTTTTJTTTTTTTTTTTTTTOHOJOOOOJJJK",
    "KTTTTTTTTTTTTTTTTTTTTJHHTTTTTTTTTTTTTTJTTTTTTTTTTTTTOOHJOOTOOJJJK",
    "KOTTTTTTTTTTTTTTTTTTTJHHTTTTTTTTTTTTTJTTTTTTTTTTTTTOOHJOOTTTTJJHK",
    "KOTTTTTTTTTTTTTTTTTTTTJHTTTTTTTTTTTTTJTTTTTTTTTTTOOOHJOOTGTTTTTHK",
    ".KOTTTTTTTTTTTTTTTTTTTJTTTTTTTTTTTTTJTTTTTTTTTTTOOOHJOOTTGTTTTTHK",
    ".KOOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOHJOOTTGTTTTTJHK",
    ".KOOOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHJOOTTGTTTTTTHHK",
    ".KJOOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOTTGTTTTTTTHHK",
    ".KJJOOTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJOOTTTGTTTTTTTHHHK",
    ".KJJOOOOTIITTTTTTTGTTTTTTTTTTTTTTTTTTTTTTTTTTJTTTTTTTTTTTTTTTHHK.",
    "..KJJJOOOTTTTTTTTTTGGIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHK.",
    "..KJJOJJJJJTTTTTTTTTTGGIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHHHHK.",
    "..KIJJOOHHHHHTTTTTTTTTTGGGGTTTTTTTGGGGTTTTTTTTTTTTTTTTTTTJHHHHK..",
    "..KIIJJOOOOHHHOOTTTTTTTTTTTGGGGGGGTTTTTTTTTTTTTTTTTTTTTJJHHHHK...",
    "..KIIIJJOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJHHHHK....",
    "...KIIIJJJOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJHHHHHK.....",
    "...KIIIIIJJOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTHHJJHHHHHHHHK......",
    "....KIIIIIJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHK.......",
    ".....KIIIIIIJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJGGHHKK........",
    "......KIIIIIFFIJJJJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJGGGHHHK..........",
    ".......KHIIIIIFFFIJJJJJOOOOOOOOOOOOOOOOJJJJJJGGGJHHHKK...........",
    "........KKHIIIIIIFFFFFFFJJJJJJJJJJJJJJJGGGGGJJHHHKKK.............",
    "..........KKHHIIIIIIIIIIIIIIIIIIIIIIIIIIJJJHHHHKK................",
    "............KKHHHHHIIIIIIIIIIIIIIIIJJJHHHHHHKKK..................",
    "..............KKKKHHHHHHHHHHHHHHHHHHHHHKKKKK.....................",
    "..................KKKKHHHHHHHHHHHHHKKKK..........................",
    "......................KKKKKKKKKKKKK.............................."
  ] };
  const custard = { x: -17, y: -13, rows: [
    ".GG.....",
    ".YYG....",
    ".YYYG...",
    "GYYYG...",
    "GFFYGG..",
    "GFFYYGH.",
    "GFFYYYGH",
    "GFYYYYGH",
    "GGYYYYGH",
    ".GYYYGGH",
    ".HGYYGH.",
    "..HGGH..",
    "...HH..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const show=pulse(t,3,17,21,37);
    paint(bread);
    if(show>.08)stretch(custard,-12,-5,show,show,0,Math.round(show*2));
    return canvas;
  };
})();
return creambun_iso;
},
function(){
const yokan_iso = (() => {
  // ようかん　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#320e21", R: "#ce6163", E: "#962940",
    M: "#621630", P: "#de8584", H: "#4f1427", m: "#812339",
    u: "#ffe1b9", j: "#421024", r: "#aa3c48"
  };
  const block = { x: -29, y: -27, rows: [
    ".......................K.....................................",
    ".....................KKrKK...................................",
    "...................KKrrRrrKK.................................",
    ".................KKrrrmmRRrrKK...............................",
    "...............KKrrrEEEmmmRRrrKK.............................",
    ".............KKrrRPPPPPREEmmRRrrKK...........................",
    "...........KKrrRPPEEEEEEEmmmmmRRrrKK.........................",
    ".........KKrrRPPEEEEEEEmmmmmmmmmRRrrKK.......................",
    ".......KKrrRPPEEEEEEEmmmmmmmmmmmmmRRrrKK.....................",
    ".....KKrrRPPEEEEEEEmmmmmmmmmmmmmmmmmRRrrKK...................",
    "...KKrrRPPEEEEEEEmmmmmmmmmmmmmmmmmmmmmmrrrKK.................",
    ".KKrrRPPEEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK...............",
    "KPrrPPEEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK.............",
    "KmPurrEEEEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK...........",
    "KmPPuuRREEEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK.........",
    "KmPRPPuuRREEEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK.......",
    "KmPRRRPPuuRREEEEEEEmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK.....",
    "KmPRRRREEmuuRRmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK...",
    "KmPRRRREEmmmuuRRRmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrKK.",
    "KmPRRRREEmmmmmuurRRmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrPrK",
    "KmPRRRREEmmmmmmmPPrRRmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmRmmmrPPrjK",
    "KmPRRRREEmmmmmmmmmPPrRRmmmmmmmmmmmmmmmmmmmmmmmmmmmRmmrPPrjHjK",
    "KmPRRRREEmmmmmmmmmmmPPrRRmmmmmmmmmmmmmmmmmmmmmmmmRmrPPrjHHHjK",
    "KmPEEEEEEmmmmmmmmmmmEmPPrRRmmmmmmmmmmmmmmmmmmmmRRrPPrjHHHMHjK",
    "KmEEEEEEEmmmmmmmmmmmmEEmPPrRRmmmmmmmmmmmmmmmmRRrPPrjHHHMMMHjK",
    "KmEEEEEEEmmmmmmmmmmmmEEEEmPPrRRmmmmmmmmmmmmRRrPPrjHHHmMMMMHjK",
    "KmEEEEEEEmmmmmmmmmmmmmEEEEEmPPrRRmmmmmmmmmmrPPrjHHHMMmMMMMHjK",
    "KmEEEEEEEmmmmmmmmmmmmmmEEEEEEmPPrrmmmmmmmrPPrjHHHMMMMmMMMMHjK",
    "KmEEEEEEEmmmmmmmmmmmmmmEEEEEEEEmPPrrmmmrPPrjHHHMMMMMMmMMMMHjK",
    "KmEEERRREmmmmmmmmmmmmmmmmEEEEEEEEmPPrrPPrjHEHMMMMMMMMmMMMMHjK",
    "KMMmmmRrrmmmmmmmmMmmmmmmmmmEEEEEEEEmPPrRHEEEMMMMMMMMMmMMMMHjK",
    "KMMMMmmmmmmmmmmmMMmmEEmmmmmmmEEEEEEmmHHREEEEMMMMMMMMMmMMMMHjK",
    "KMMMMMMmmmmmmmmmmmmmmEEmmmmmmmmEEEEmmHHREEEEMMMMMMMMMmMMMMHjK",
    "KMMMMMMMMmmmmmmmmmmmmmmmmmmmmmmmEEEmmHHREEEEMMMMMMMMMmMMMMHjK",
    "KMHMMMMMMMMmmmmmmmmmmmmmmmmmmmmmEEEmmHHREEEEMMMMMMMMMmMMMMHjK",
    "KMmHHMMMMMMMMmmmmmmmmmmmmmmmmmmmEREmmHHREEEEMMMMMMMMMmMMMMHjK",
    "KDMMmHHMMMMMMMMmmmmmmmmmmmmmmmmmEREmmHHREEEEMMMMMMMmmMMMMMHjK",
    "KDDDMMmHHMMMMMMMMmmmmmmmmmmmmmmmEREmmHHREEEEMMMMMmmMMMMMMMHjK",
    ".KDDDDMMmHHMMMMMMMMmmmmmmmmmmmmmEREmmHHREEEEMMMMMMMMMMMMMHHjK",
    "..KKDDDDMMmHHMMMMMMMMmmmmmmmmmmmEREmmHHEEEEEMMMMMMMMMMMHHHHjK",
    "....KKDDDDMMmHHMMMMMMMMmmmmmmmmmEREmmHHEEEEEMMMMMMMMMHHHHHjjK",
    "......KKDDDDMMmHHMMMMMMMMmmmmEmmEREmmHHEEEEEMMMMMMMHHHHHjjjjK",
    "........KKDDDDMMmHHMMMMMMMMEEEEEEEEmmHHEEEEEMMMMMHHHHHjjjjjjK",
    "..........KKDDDDMMmHMMMMMMMMMEEEEEEmmHHEEEEMMMMHHHHHjjjjjjjDK",
    "............KKDDDDMMHHMMMMMMMMMEEEEEmHHEEMMMMHHHHHjjjjjjjDDDK",
    "..............KKDDDDMMHHMMMMMMMMMEEmmHHMMMMHHHHHjjjjjjjDDDDK.",
    "................KKDDDDMMHHMMMMMMMMMmmHHMMHHHHHjjjjjjjDDDDKK..",
    "..................KKDDDDMMHHMMMMMMMMMHHHHHHHjjjjjjjDDDDKK....",
    "....................KKDDDDMMHHMMMMMMMHHHHHjjjjjjjDDDDKK......",
    "......................KKDDDDMMHHMMMMMHHHjjjjjjjDDDDKK........",
    "........................KKDDDDMMHHMMMHjjjjjjjDDDDKK..........",
    "..........................KKDDDDMMHHMHjjjjjDDDDKK............",
    "............................KKDDDDMMHHjjjDDDDKK..............",
    "..............................KKDDDDMHjDDDDKK................",
    "................................KKDDDHDDDKK..................",
    "..................................KKDDDKK....................",
    "....................................KKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const shake=pulse(t,1,9,13,31)*Math.sin(t*Math.PI/8);
    const shift=y=>(19-y)*shake*.075;
    bend(block,(_,y)=>shift(y));
    const pos=t*2-28;
    if(pos<24){
      for(let y=-23;y<=-5;y++){
        const x=pos-(y+14);
        if(x>-26&&x<27&&y>-24+Math.abs(x+6)/2&&y<1-Math.abs(x-7)/2){
          span(x+Math.round(shift(y)),y,3,"u");
        }
      }
    }
    return canvas;
  };
})();
return yokan_iso;
},
function(){
const flatbread_iso = (() => {
  // ナン　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", Y: "#ffe579", O: "#db832f", H: "#8e3920",
    T: "#faad4d", F: "#ffe9ac", I: "#ffce85", J: "#b45a22"
  };
  const bread = { x: -32, y: -24, rows: [
    "...................................................KKKKKKKK......",
    "...............................................KKKKIIIIIIIIK.....",
    ".............................................KKHHIIIIFFFFIIIKK...",
    "..........................................KKKHHIFFFFFFFFFFFFIIK..",
    "........................................KKHHOIFFFFFFFFFIIIFFFFIK.",
    ".....................................KKKOOIFFFFFFFFIIIIFFFFFFFIK.",
    "..................................KKKOOOIFFFFFFFFIITTTTTTFFFFFIHK",
    "................................KKOOOIFFFFFFFFTTITTTTTTTTTTFFFIHK",
    "..............................KKOOIIFFFFFFFTTTTTTIIOIJJTTTFFFFIHK",
    "............................KKOOIFFFFFFFFTTTTTIIIIIIOOOOTTFFFFOHK",
    "..........................KKOIIFFFFFFFFTTTJJIIIIIITTOOOOTFFFFIOHK",
    "........................KKHIFFFFFFFFFTTTJJJHHJIIIITTTTTOFFFFFOHK.",
    "......................KKHIFFFFFFFFTTTTITIHHHHHJIIIITTTOOFFFFIOHK.",
    "....................KKHIFFFFFFFFTTTIIIIIJJHHJJJJIIIIOOOFFFFIOHHK.",
    "..................KKHIFFFFFFFFJJJJIIIITTJJJJJJJOIIIITTFFFFFIOHK..",
    "................KKHFFFFFFFFTTJIHHHJIIITTTJJJJJJOIIITTTFFFFIOHHK..",
    "..............KKHFFFFFFFFTTTIIJJJJJJIITTTTTJJTOJOIITTFFFFIIOHK...",
    ".............KHFFFFFFFFTTTTTOTJJJJJJIFFTTTTTTOOOOITTFFFFFIOHK....",
    "...........KKFFFFFFFFTTIIIIOTTTJJJJOFIIIOOOOOOIIIITTFFFFIIOK.....",
    ".........KKFFFFFFFFTTIIIIIIITTTTTTOOOIIIIIIIIIIIITTFFFFIIOHK.....",
    "........KFFFFFFFFTTIIIIIIIIIIOOOOOOIIOOIIIIIIIIIITTFFFIIOHK......",
    "......KKFFFFFFFTTIIIIIIIIIIIIIIIIIITTOOIIIIIIIIITTFFFTIIOHK......",
    ".....KFFFFFFFTYYIJIHHIIIIIIIIIIIIIITTTOIIIIIIIIITFFFTIIOHK.......",
    "....KFFFFFFTYYIIIIJJJJIIIIIIIIIIIIIIOOOIIIIIIIITTFFFTIIOHK.......",
    "...KIFFFFFYYIIIITTJJJJFFIIIIIIIIIIIIIIIIIIIIIIITFFFTIIOHK........",
    "...KFFFFFYIIIIOOTTTTTOIIIIIIIIIIIIIIIIIIIJJHJITTFFTIIOOHK........",
    "..KIFFFYJJJJJJJJITTOOOIIIIIIIIIIIIIIIIIIJIHHHJTFFTIIIOHK.........",
    "..KFFFYJJJHHHHOTFIOOIIIIIIIIIIIIIIIIIIIIIJJHJJJFFTIIOOHK.........",
    ".KIFFFTIJHHHHHJJIIIIIIIIIIIIIIIIIIIIIIITTJJJJJJFTIIOOHK..........",
    ".KFFFIIJJHHHHJJJOIIIIIIIIIIIIIIIIIIIIIITTTJJJJOTIIOOHHK..........",
    "KIIFFTTJJJJJJJJJOIIIIIIIIIIIIIIIIIIIIIITTTTTTOOTIOOHHK...........",
    "KIIFFTTJOJJJJJJJOIIIJJHHJIIIIIIIIIIIIIIIOTTTOOTIOOHHK............",
    "KOIIFTTJJJJJJJJOOITJIHHHJIIIIIIIIIIIIIITFFOOOFIOOHHK.............",
    "KHIIIFTOTOTOOTOOIIIIJHHJJJIIIIIIIIIIITTFFFFFFIOOOHK..............",
    "KHIIIFFTTTTTTOOIIITTJJJJJJIIIIIIIIITTFFFFFFIIOOOHK...............",
    "KHHIIIFFOOOOOOIIIITTJJJJJOIIIIIIITTTFFFFFFIIOOOHK................",
    "KHHIHIIIFFFFFTTTTITTTTTTTOIIITTTTFFFFFFFIIIOOOHK.................",
    ".KHHIHIIIIFFFFFFTTTTTTTOOOTTTFFFFFFFFIIIIIOOOHK..................",
    "..KHHOHIIIIIFFFFFFFFOOOOTFFFFFFFFFIIIIIIOOOOHK...................",
    "..KHHHHOIIIIIIIFFFFFFFFFFFFFFFFIIIFITTTOOOHHK....................",
    "...KHHHHHOIIIIIIIIIIIIIIIIIIIIIITTTTIIOOHHHK.....................",
    "....KHHHHHHOOOIIIIIIIIIIIIIITTTTIIIIOOHHHHK......................",
    ".....KKHHHHHHOOOOOIIIIIIIITTIIIIOOOOHHHHHK.......................",
    ".......KKHHHHHHOOOOOOOOOOOOOOOOOHHHHHHHKK........................",
    ".........KKHHHHHHHHHHOOOOOHHHHHHHHHHKKK..........................",
    "...........KKKHHHHHHHHHHHHHHHHHHHHKK.............................",
    "..............KKKKHHHHHHHHHHHHHKKK...............................",
    "..................KKKKKKKKKKKKK.................................."
  ] };
  const air = { x: -11, y: -3, rows: [
    "....OJJJOT......",
    "..OOOJHJOOOTT...",
    ".IFOOJJJOOOTTT..",
    "IFOOOOOOOOOTTTT.",
    "IITTOOOOOTTTTTTO",
    "IIITTTTTTTTTITTO",
    "TIIIITTTTTIITTTO",
    "TTIIIIIIIIITTTTO",
    ".TTTIIIIITTTTTOO",
    "..TTTTTTTTTTTOO.",
    "...OOTTTTTOOOO..",
    "......OOOOO....."
  ] };
  const crust = { x: -5, y: 8, rows: [
    ".......IIII.....",
    "....FFFFFFFFI...",
    "..FFFFFFFTOOOOO.",
    ".FFFFFFFTOOOOOIO",
    "FFFFFFFTTOOOOTIO",
    "FFFFFFFTTTTTTIIO",
    "FFFFFFFFTTTTIIOO",
    "IFFFFFFFFITTIIOO",
    ".IIITTTTTTIIOOO.",
    ".OIIIIIIIIIOOO..",
    "..OOIIIIOOOO....",
    "....OOOOOO......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const dough=pulse(t,1,13,20,32);
    const edge=pulse(t,15,27,33,48);
    paint(bread);
    stretch(air,-3,4,.55+dough*.55,.5+dough*.6);
    stretch(crust,3,16,.7+edge*.4,.55+edge*.7);
    return canvas;
  };
})();
return flatbread_iso;
}
]);
