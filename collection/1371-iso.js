window.pixelBatch("1371-iso",[
function(){
const lotusroot_iso = (() => {
  // れんこん　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", O: "#c47e3b", H: "#683126",
    T: "#e9a656", F: "#fff4ca", I: "#ffd18e", J: "#9c5525"
  };
  const root = { x: -1, y: -1, rows: [
    "...................KK....................................",
    "...............KKKKFFKKKK................................",
    ".............KKFFFFFFFFFFKKKKKK..........................",
    "...........KKIIIFFFFFFIIFFFFFFFKKKK......................",
    "..........KIIIIIIIIIIIIFFJFFFFFFFFFKKK...................",
    ".........KIIIIIIIIIIIIIJJIFFFFFFFFFFFFKKK................",
    "........KIIIIITTTIIIIJJIIIIIIFFFFFFFFFFFFK...............",
    ".......KIIIIITTTIITJJIIIIIIIIIFFFFFFFFFFFFKK.............",
    "......KIIIIITTIIITJIIIFFIIIIIIIIFFFFFFFFFFFFKK...........",
    ".....KTIIIITTIIITJIIIIIIFFIIIIIIIIIFFFFFFFFFFFK..........",
    "....KTTTTITTIITTJIIIIIIIIIFFIIIIIIIFFFFFFFFFFFFK.........",
    "....KTTTTTTIITIIJIIIIOIIIIIIFFIIIIIIIIIFFFFFFFIIKK.......",
    "...KTTTTTTITTTIJIIIIOIIIIIIIIIFFIIIIIIIIIIIIIIIIIIK......",
    "..KTTTTTOTITTTJTTIIOIIIIIIIIIIIIFFIIIIIIIIIIIIIIIIIK.....",
    "..KTTTTOOITTTJTTTTOIIIIIIIIIIIIIIIFFIIIIIIIIIIIIIIIIK....",
    "..KTTTOOOITTTJTTTOTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK....",
    ".KTTTTOOITTTJTTTOTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK...",
    ".KTTTTOOITTTJTTOTTTTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK..",
    ".KTTTOOITTTJTTTOTITTTTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIITK..",
    "KOTTTOOTTTTJTTOTTTIITTTTTTTIIIIIIIIIIIIIIIIIIIIIIIITTTTK.",
    "KOOOTOOTTTJTTTOTTTTTIITTTTTTIIIIIIIIIIIIIIIIIIIITTTTTTTK.",
    "KOOOOOOTTTJTTOTTTTTTTTIITTTTTTIIIIIIIIIIIIIIIITTTTTTTTTK.",
    "KOOOOOOTTJTTTOTTTTTTTTTTIITTTTTTTIIIIIIIIITTTTTTTTTTTTTK.",
    "KOOOJOOTOJTTOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK",
    "KOOOJJOTJOTTOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK",
    "KOOOJJTOJOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOK",
    "KOOOJJTOJOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOK",
    "KOOOJJOOJOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOK",
    ".KOOJJOJOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOK",
    ".KOOJJOJOOOOOOOOOOOTOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOK",
    ".KOOOJJOOOJJOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOK",
    "..KOOHHOOOOOJJOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOK.",
    "..KOOHHOOOOOOOJJOOOOOOOOOTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOK.",
    "...KOOHOOOOOOOOOJJOOOOOOOOOOTTTTTTTTTTOOOOOOOOOOOOOOOOJK.",
    "....KJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJK.",
    "....KJJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJK..",
    ".....KJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJK..",
    "......KJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJK..",
    ".......KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJK...",
    ".........KJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHK...",
    "..........KJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHK....",
    "...........KJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHK.....",
    "............KJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHK.....",
    ".............KJJJJOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHK......",
    "..............KJJJJJJOOOOOOOOOOOOJJJJJJJJJJJHHHHHK.......",
    "...............KKJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHK........",
    ".................KJJJJJJJJJJJJJJJJJJJJJJHHHHHHHK.........",
    "..................KKJJJJJJJJJJJJJJJJJJHHHHHHHHK..........",
    "....................KKJJJJJJJJJJJJJJHHHHHHHHHK...........",
    "......................KKJJJJJJJJJHHHHHHHHHHKK............",
    "........................KKHJJHHHHHHHHHHHHKK..............",
    "..........................KKKHHHHHHHHHKKK................",
    ".............................KKKKKKKKK..................."
  ] };
  const slice = { x: 18, y: 8, rows: [
    "..................KKKKKKKKKKK............",
    "...............KKKIIIIIIIIIIIKK..........",
    ".............KKIIIIFFFFFFFFIIIIK.........",
    "............KTIIFFFFFFFFFFFFFIIIKK.......",
    "...........KIIIFWWWWFFFFFFFFFFFIITK......",
    "..........KIIFWWWWFFFFFFFFFFFFFFIITK.....",
    ".........KIIFWWWWFFFFFFFFFFFFFFFFIITK....",
    "........KIIFWWWFFFFFFFFFFFFFFFFFFFIIK....",
    ".......KIIFWWWWFFFFFFFFFFFFFFFFFFFFITK...",
    "......KIIFFWWWFFFFFFFFFFFFFFFFFFFFFIIK...",
    ".....KTIFFWWWFFFFFFFFFFFFFFFFFFFFFFFITK..",
    "....KTIFFWWWFFFFFFFFFFFFFFFFFFFFFFFFIIK..",
    "....KIIFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    "...KTIFFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    "...KIIFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFITK.",
    "..KTIFFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFIIK.",
    "..KTIFFFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFIITK",
    "..KIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITK",
    ".KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITK",
    ".KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITK",
    ".KTIFFFFFFFFFFFFFFFTHHHFFFFFFFFFFFFFFIITK",
    ".KIIFFFFFFFFFFFFFFFTHHHFFFFFFFFFFFFFFIITK",
    "KTIIFFFFFFFFFFFFFFTTHHHFFFFFFFFFFFFFFITTK",
    "KTIIFFFFFFFFFFFFFFFTTTFFFFFFFFFFFFFFFITJK",
    "KTIIFFFFFFFFFFFFFFFTTTFFFFFFFFFFFFFFFITK.",
    "KTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITK.",
    "KTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTK.",
    "KTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFITJK.",
    "KTTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFIITK..",
    "KJTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFITTK..",
    "KJTIFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFIITJK..",
    ".KTIIFFFFFFFFFFFFFFFFFFFFFFFFFWFFFITTK...",
    ".KTTIFFFFFFFFFFFFFFFFFFFFFFFFWFFFITTJK...",
    ".KJTIIFFFFFFFFFFFFFFFFFFFFFFWFFFIITTK....",
    ".KJTTIFFFFFFFFFFFFFFFFFFFFWWFFFIITTJK....",
    "..KJTIIFFFFFFFFFFFFFFFFFFWFFFFIITTJK.....",
    "..KJTTIIFFFFFFFFFFFFFFFFWFFFFIITTJK......",
    "...KJTTIIFFFFFFFFFFFFFFFFFFFIITTJK.......",
    "...KJTTTIIFFFFFFFFFFFFFFFFIIITTJJK.......",
    "....KJTTTIIIFFFFFFFFFFFFFIITTTJJK........",
    ".....KJTTTIIIIFFFFFFFFIIIITTTJJK.........",
    "......KJJTTTIIIIIIIIIIITTTTTJKK..........",
    ".......KJJTTTTTTTTTTTTTTTTJJK............",
    "........KJJJTTTTTTTTTTTJJJKK.............",
    ".........KKJJJJJJJJJJJJJKK...............",
    "...........KKKKJJJJJKKKK.................",
    "...............KKKKK....................."
  ] };
  const small = { x: -2, y: -3, rows: [
    ".OOH.",
    ".OHHH",
    "OOHHH",
    "OOHHH",
    "IOOHI",
    "IIII.",
    ".II.."
  ] };
  const large = { x: -4, y: -4, rows: [
    "...JHHHH.",
    "..JHHHHH.",
    ".TJHHHHHH",
    ".JHHHHHHH",
    "TJOOOHHHT",
    "TOOOOOHH.",
    "TOOOOOHT.",
    ".IOOOOJ..",
    ".TIIII..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll=Math.sin(t*Math.PI/28);
    const dx=Math.round(1.8*roll), y=11+Math.round(2*roll);
    paint(root,dx);
    line("F",15+dx,y,20+dx,y);
    paint(slice,dx);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+roll*.21;
      const x=38+dx+Math.round(11*Math.cos(a)-2.4*Math.sin(a));
      const y=29+Math.round(12.6*Math.sin(a));
      paint(i%2?small:large,x,y);
    }
    return canvas;
  };
})();
return lotusroot_iso;
},
function(){
const burdock_iso = (() => {
  // ごぼう　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#a35a32", H: "#542622", T: "#c98543",
    F: "#fff3bc", I: "#f3ce91", J: "#7a3d25"
  };
  const roots = { x: 13, y: 0, rows: [
    ".......................................J.......",
    ".......................................J.......",
    "......................................J........",
    "......................................J........",
    ".....................................J.........",
    ".....................................J.........",
    ".....................................J.........",
    "......................................J........",
    "......................................J........",
    ".................O....................J........",
    "..................O............................",
    "...................O...........................",
    "...................O.J.........................",
    "....................OJJ............H...........",
    "....................OJJ............H...........",
    "....................OJJJ............H..........",
    ".....................OJJ............H..........",
    ".....................OJJ............H..........",
    "...H.................OJJ.............HH........",
    "...H................JOJ................HH....HH",
    "..H.................JJJ..................HJHH..",
    "..H.................JJJ....................J...",
    "..H................JJJ......................J..",
    "..H................JJJ.........................",
    "..HO................J..........................",
    "...O.................................H.........",
    "...O...................HH...........H..........",
    "...HO...................JJHH......HH...........",
    "...HHO....................JJJHHHJJ.............",
    ".....HOH.....................JJJ...............",
    "........HH.....................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "............H..................................",
    "............H..................................",
    "...........JH..................................",
    "...........J...................................",
    "..........JH...................................",
    "..........JH...................................",
    ".........JH....................................",
    ".......JJH.....................................",
    ".....JJH.......................................",
    "....HHH........................................",
    "HHHH..........................................."
  ] };
  const root = { x: 0, y: 0, rows: [
    "..........................................................HHH",
    ".........................................................HHJH",
    ".......................................................HHJJH.",
    "......................................................HHJJJH.",
    ".....................................................HJJJJH..",
    "...................................................HHJJJJJH..",
    "..................................................HJJJOJJH...",
    "................................................HHJJOOJJHH...",
    "...............................................HHJOOOJJJH....",
    "..............................................HJJOOOJOJHH....",
    "............................................HHJOOOOJOJJH.....",
    "...........................................HJOOOOOJOJJH......",
    "..........................................HJOOJOOOOJJH.......",
    "........................................HHOOOJOJOJJJHH.......",
    "......................................HHOOOJJOJOJJJHH........",
    "....................................HHOOOOJOOJJJJJHH.........",
    ".................................HHHOOOOOJOOJHJJJHH..........",
    "..............................HHHHOOOOOJJOOHHJJHHH...........",
    "............................HHHHOOTTOJJOOHHJJJHHH............",
    "..........................HHHHOTTTTJJOOHHJJJJHHH.............",
    "........................HHHJTTTTTJJOOOHJJJJJHH...............",
    ".......................HHJTTTTTJJTOOOJHJJJJHH................",
    ".....................HHOTTTTTTOTTOOJJHJJJJHH.................",
    "....................HOOTTTTTTTTOOOJJJHJJHHH..................",
    "..................HOOTTTTTTTTOOOJJJJHJJHH....................",
    ".................HOTTTTTTTTOOOJJJJJJJJHH.....................",
    "................JOTTTTTTTOOOOJJJJJHJHHH......................",
    "...............JOTJTTTTTOOOOJJJJHHJHHH.......................",
    "..............OOTJTTTTTOOOJOJJHHJJHHH........................",
    "............HOOTJTTTTTOOOJOJHHJJHHHH.........................",
    "...........JOTTJTTTTTOOOJOJHJJJHHHH..........................",
    "..........JOTJJITTTTOOOOTJJHJJJHHH...........................",
    ".........JOTJTITTHOOOOOTJJHJJJHHH............................",
    "........JJTJIITTOHOOOOJTJOHJJHHH.............................",
    ".......HJTJITTTTOHOOJJTJOHJJHHH..............................",
    ".......JOJITTTTOHOJJOOTJOJJJHHH..............................",
    "......HJTITTTTOOHJOOOTJOJJJHHH...............................",
    "......JOITTTTTOOJOOOJJOJJJHHH................................",
    ".....JJTITTTTOOJOOOJJOJJJHHH.................................",
    ".....JTITTTTOOJOOOJJHOJJJHH..................................",
    "....HHITTTTOOOJOOOJHOJJJHH...................................",
    ".HHOOOOOHHTOOJOOOJHJJJJHHH...................................",
    "HOOIIIIIOOHOJOOOJJJJJJHHH....................................",
    "HOIIFFFIIIOOHOOJJJJJJHHH.....................................",
    "OOFFFFFFFIIIOHJJJJJJJHH......................................",
    "OIFFFFFFFFFIIOHJJJJJHH.......................................",
    "OIFFFFFFFFFFIIOHJJJHH........................................",
    "HOFFFFIIIFFFIIIHJJHH.........................................",
    "HOFFFFFFFIFFFIIOHHH..........................................",
    ".HIFFFFFFFIFFIIOHHH..........................................",
    ".HOFFFFFFTFFFIIIOH...........................................",
    "..HOFFFFFFFFFIIIO............................................",
    "...HOIFFFFFFFIIOO............................................",
    "....HOOIFFFIIIIOH............................................",
    "......HOOIIIIIOOH............................................",
    ".......HHOOOOOHH.............................................",
    "...........HH................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const t = frame % 60;
    const phase=t*Math.PI/30;
    for(const part of [roots,root]){
      const flutter=part===roots?Math.sin(phase*2-.4):0;
      for(const rim of [true,false]){
        each(part,(x,y,c)=>{
          const wave=Math.max(0,x-10)/48;
          const dy=Math.round(3*wave*Math.sin(phase-wave)+flutter);
          if(!rim)dot(x,y+dy,c);
          else if(part===root)disc("K",x,y+dy,1);
        });
      }
    }
    return canvas;
  };
})();
return burdock_iso;
},
function(){
const wasabi_iso = (() => {
  // わさび　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#f4fc95", H: "#733828",
    V: "#284124", N: "#477e24", U: "#81b629", L: "#bfde43",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const stalks = { x: 18, y: -1, rows: [
    "...............KKK.........................",
    "..............KNNNK........................",
    ".............KLYYYNK.......................",
    "............KYFFFFFYK......................",
    "....KKKK...KYFFFFFFFYK......KKK............",
    "..KKUYYYK..KYYFFFFFYYK....KKNNNKK..........",
    ".KVYFFFFYKKNYYYYYYYYYNK..KYYYYUNNK.........",
    ".KYFFFFFYK.KNYYYYYYYNK..KYFFFFFYNVK........",
    "KVYFFFFYYNKKNNNYYYNNNK..KYYFFFFFYNK........",
    "KNYYYYYYYNKKNLNNNNNNNK.KNYYYFFFFFYVK.......",
    "KNYYYYYYNNVKNLLLUUUNNK.KLNYYYYYYYYVK.......",
    "KVNYYYNNNNNKNLLLUUUNNKKNLNNYYYYYYYNK.......",
    ".KVNNNNUUNNKNLLLUUUNNKKLLLNNNYYYYNVK.......",
    ".KVVUULUUNNKNULLLUUNNKNLLLLLNNNNNNK........",
    "..KVNULUUUNKNULLLUUNNKLLLLLUUNNUVVK........",
    "..KVNUULUUNKNNLLLUUNKNLLLLLUUNUNVK.........",
    "..KVVNULUUUKVNLLLUUNKNLLLLUUNUNVVK.........",
    "...KVNULLUUKVNLLLUUKVLLLLLUUUNNVK..........",
    "...KVVUULUUNKNLLLUUKNLLLLUUUNNVVK..KKKK....",
    "....KVNULLUUKNLLLUUKLLLLLUUNNNVK..KYFFYKK..",
    "....KVNULLUUKNLLLUKNLLLLUUUNNNVK.KYFFFFYVK.",
    "....KVVUULLUKNLLLUKLLLLUUUNNNVVKKUYYFFFYYK.",
    ".....KVNULLUKNLLLKNLLLLUUUNNNVKVLLYYFFFFYVK",
    ".....KVNUULLKNULUKLLLLUUUNNNVKVLUUYYYFFYYVK",
    ".....KVVNULLKNUUKNLLLLUUUNNNKVLUUUNYYYYYYVK",
    "......KVNUUUKNNUKLLLLUUUNNKKULUUUULNYYYYNK.",
    "......KVVNUUKVNKNLLLLUUUNKVLLUUULLNNNNNNNK.",
    ".......KVNNUKVVKNLLLUUUNKVLUUULLNNNNUUUUK..",
    ".......KVVNNNKKVNLLLUUKKULUUUUUUUUUUVVVK...",
    "........KVVNNNKVNUUUUKVLUUUUUUNNNNVVVKK....",
    "........KVVVVVKVNUUUKVLULLUUNNNNNVVVK......",
    ".........KKVVVKVNNNKVLLLUUUNNNNNVVVK.......",
    "...........KKK.KVNNKUUUUUUNNNNVVVVK........",
    "...............KVVKVNUUUNNNNNVVVKK.........",
    "................KVKVNNUNNNNNVVVK...........",
    ".................KKVVNNNNNVVVVK............",
    "...................KVVNNNVVVKK.............",
    "...................KVVVVVVVK...............",
    "....................KKVVVKK................",
    "......................KKK.................."
  ] };
  const tuber = { x: -2, y: 10, rows: [
    "..............................KKK.....................",
    "...........................KKKVVVKKKK.................",
    ".........................KKVVVYYYVVVVKKK..............",
    "........................KVVYYYYYYYYYYVVVKK............",
    ".......................KVLYYYYYYYYYYLLLLVVK...........",
    "......................KVLLYYYYYYYYLLLLLLLLVK..........",
    "......................KVVVVVVVVVLLLLLLLLLLYVKK........",
    ".....................KVVYYYYYYYLVVVLLLLLLLLLVVK.......",
    "....................KVYYYYYYYYLLLLLVUULLLLLLLLVK......",
    "...................KVYYYYYYYLLLLLLLYVVLLLLLLLLUVK.....",
    "..................KVYYYYYLLLLLLLLLLYYYVLLLLLUUUVK.....",
    ".................KVYYYYLYYYYYYLLLLLYYLLVVLLUUUUNVK....",
    ".................KVVVVVVVVVYYYYLLLLLLLLLUVUUUNNNNVK...",
    "................KVVYYYYYLLLVVYYYLLLLLLLUUUVUNNNNNNVK..",
    "...............KVYYYYYYLLLLYYVVYYLLLLUUUUUVNNNNNNNVK..",
    "..............KVYYYYYLLLLLLYYYYVVLLLUUUUNUUVLUNNNNUVK.",
    ".............KVYYYYLYYYYYYLYYYYLLVUUUUNNNNUUVLNNNNUVK.",
    ".............KVYYYYLYFYYYYYLYYLLLUVUNNNNNNUUVLUNNNNNVK",
    "............KKVVVVVVVVFFYYYYLLLLUUUVNNNNNNUUUVNNNNNNVK",
    "...........KVVYYYYLLYYVVYYYYYLYUUUUUVNLLUNUUUVNNNNNNVK",
    "..........KVYYLLLLLLYYYYVVYYYHUYYUUUUVNLLNUUNNVNNNNNVK",
    "..........KVLYYYYYYLYYYYYLVLLLUUYUUUUUVLLUNNNNVNNNNVVK",
    ".........KVYLYYYJYYYLYYYLLLVVLNNNYUUUUVUUNNNNNVNNNVVVK",
    ".........KVVVVVVYJJYYLLLLLUUUVNNNYUUUUUVUNNNNNVNVVVVVK",
    "........KVVYYYYYVVVYYYLLUUUUUUVLJLLUUUNVNNNNVVVVVVVVK.",
    ".......KVYLLLLYYYYYVVYLUUUUUUULVLJLLUNNNVNNVVVVVVVVVK.",
    "......KVLYYYYYYLYYYLLVLUUUUUUULVLLLLUNNNVVVVVVVVVVVK..",
    ".....KVYLYYFYYYYLYLLLLVVNNUUUUUUVUUUNNNVVVVVVVVVVVK...",
    ".....KVLLLYYFFYYYLLUUULLVNUUUUUUNVUUNNVVVVVVVVVVKK....",
    "....KVVVVVLYYYYYYYLUUUULLVLNLLUNNVNNVVVVVVVVVKKK......",
    "...KVVLLLLVVVVYYYYLUUULLLLVLNLLNNNVVVVVVVVVVK.........",
    "..KVLYYYYYYLYYVVLLLUUUULLUVLLLLUNNVVVVVVVVVK..........",
    "..KVLYJYYYYYLLLLVLLUUUUUUUNVUUUNVNVVVVVVVKK...........",
    "..KVLLYJJYYYYLLLLVUVUUUUUNNNVUUVVVVVVVVVK.............",
    ".KVLLLLYYYYYYYLLLLVUUUUULUNNVVVVVVVVVVVK..............",
    ".KVLLLLLYYYYYYLLLLLVULLJULNNVVVVVVVVVVK...............",
    ".KVVVVVVLLLLLLLLLLUUVULLULUNNVVVVVVVKK................",
    ".KVUUYYYYYLLVLLUUUUNNVUUUUNNNVVVVVKK..................",
    ".KVVUUUULLLLLVLLUUNNNVUUUUNNNVVVVVK...................",
    ".KVVLYUUUULLLNVVLNLLUNVVVVNNNVVVVK....................",
    ".KVVVVVVVULLUNNVLLNLLNVVVVNNVVVKK.....................",
    ".KVTTTTTVVVVNNNNULLLLUVVVVVVVKK.......................",
    ".KTIIIITTTVVVNNNVUUUUNVVVVVVK.........................",
    "KVTIFIIITTTVUVNNVUUUUNVVVVVK..........................",
    "KVTTIFFIITTTVNVVVUVNNVVVVVK...........................",
    ".KVTTIIIIITTVUVVVVNVVVVVKK............................",
    ".KVTTTIIIITTTVUVVVVVVKKK..............................",
    "..KVTTTTTTTTTVUVVVVVVK................................",
    "..KVVTTTTTTTTUVVVVVVK.................................",
    "...KVVVTTTTTVUVVVVKK..................................",
    "....KKVVVVVVKVKVVVK...................................",
    "......KKKKKK.K.KVK....................................",
    "................K....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const wind=Math.sin(t*Math.PI/28);
    bend(stalks,(j,y)=>(23-y)*.155*wind);
    paint(tuber);
    for(let i=0;i<4;i++){
      const age=t-6-5*i;
      if(age<0||age>7)continue;
      const x=[34,24,19,13][i],y=[20,23,28,34][i];
      line(age>5?"Y":"W",x,y,x+2,y);
    }
    return canvas;
  };
})();
return wasabi_iso;
},
function(){
const celery_iso = (() => {
  // セロリ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#ecfc94", V: "#12482e",
    N: "#339142", U: "#62bd41", L: "#b0e65a", F: "#fff2ce",
    I: "#ffdf9e"
  };
  const leaves = { x: 14, y: -1, rows: [
    ".........................KK....................",
    "........................KVVKK..................",
    "........................KVVVVKK................",
    "........................KVNVVVVKK..............",
    "........................KVNNNVVVVK.............",
    "....................K..KVVNNNNNVVVK............",
    "..........K........KVKKKVNNNNNNNVVK...KKK......",
    ".........KVKK......KVVVKVNNUNNNNVVVKKKVVVK.....",
    ".........KVVVKK...KVVVVVVNNUUUNNNVVVVVVVVK.....",
    "........KVVNVVVK..KVVNVVVNUUUUUUNVVVVVNNVK.....",
    "...K....KVVNNVVVKKVVVNNVNNUUULLUNNVNNNNNVK.....",
    "..KVKK..KVVNNNVVKKVVNNNNNNULLLLUNNNNNNNVVK.....",
    "..KVVVKKKVNUNNVVVVVVNNUNNUULLLLUNNNUUNNVVK.....",
    "..KVVVVVVVNLUNNVVVVNNNLUNULLLNUUNUUUNNNVVK.....",
    "..KVVNVVVVNLUUNNVVVNNULUUULLNLUUUUUNNNVVVK.....",
    "...KVNNVVVNLUUUNVVNNNLUUUULNLLUUUUNNNNVVK......",
    "...KVVNNNNNLUUUVVVNNULUUULNLLUUUNNNNVVVVK......",
    ".KKKVVNUNNUULUUVVNNNLUUUUNVVVVVNNVVVVVVK..KK...",
    "KVVVVVNNUNUULUUVVNNNUUUUNLUUNNNVVVVVVVKKKKVVK..",
    "KVVVVVNNUUVULUUVVNNUUUUNLUUUUVVVNVVVKKVVVVVVK..",
    ".KVVVVVNNUUVLUUVNNNUUUNUUUUVVVVNNNVVVVVVVNVVK..",
    ".KVVNNVNNUUUVUUVNNUUUNUUUUVVVNNUNNNVVVVNNVVVK..",
    ".KVVVNNNNNUUVLVVNNUUNNNNNVVVNNUUUNNVVNNNNVVK...",
    ".KVVVVNNNNUUUVVNNNNNNNNNVVVNNUUUUNNNNNUUVVVK...",
    "..KVVVNNNNNUUUVNNNNNNNNVVVNNUUUUUUNUULUNVVVKK..",
    "..KVVVVNNNNUUUVVVNVVVVVVVNNUUULLUUULLUNNNVVVVK.",
    "...KVVVVNNNNUUVVVVVVVVVVNNUUULUULLLUUUNNNNNNVVK",
    "....KVVVVNNNUNVVVVVKKVVNNUULLUUUUVVVVNNNNNVVVK.",
    ".....KVVVNNNNNVVVVKKVVNNNULUUVVVVUUUNNNNVVVKK..",
    "......KVVVNNNNNVVK.KVNNNNNUVVUUUNNNNNNVVVVK....",
    ".......KVVVVVVVVVK..KVNNNVVUUUUUUUNNNNVVKK.....",
    "........KVVVVVVVK...KVNVVNNUUUUUUUUUNNNVVVKK...",
    ".........KKKVVVVK...KVVNNNNUUUUUNNNNNNNNVVVVK..",
    "............KKKK....KVVNNNNNNNNVVVVVNNNNNVVVVK.",
    ".....................KVVVNNNNNNVVVVVVVVVVVVKK..",
    ".....................KVVVVVVNNVVVVVVVVVVVKK....",
    "......................KKVVVVVVVKKKVVVVVKK......",
    "........................KKVVVVVK..KKKKK........",
    "..........................KKVVK................",
    "............................KK................."
  ] };
  const stalk = { x: -1, y: 13, rows: [
    "....................................KK........",
    ".................................KKKVVK.......",
    "................................KVVVUVK.......",
    "...............................KVVVUUVVK......",
    "...............................KVVUUUVVK......",
    "..............................KVVUUUUVVK......",
    "..............................KVUUUUUVVK......",
    ".............................KVUUUUUUVK.......",
    "............................KVVUUUUUVVK...KK..",
    "............................KVUULUNUVK..KKVVK.",
    "...........................KVUULLUNVVKKKVVVVK.",
    "...........................KUULLUNUVKKVVVVUUVK",
    "..........................KVULLLUNVVVVVVUUUUVK",
    ".........................KVUULLUNUVVVVUUUUUVVK",
    "........................KVUULLLUNVVUUUUUUUUVK.",
    "........................KUUYLLUNUUUUUUULLUVVK.",
    ".......................KVUYLLLUNUUUUULLLUUVK..",
    "......................KVULYLLUNUUUULLLLNUVVK..",
    ".....................KVULYLLLNUUYLLLLNNUUVK...",
    "....................KVULYYLLUNUYLLLLNLUUVK....",
    "....................KULYYLLLNUYYLLNNLUUVVK....",
    "...................KULUYYLLNUYYLLNLLUUVVK.....",
    "..................KUUUYYLLNLYYLLNLLUUVVK......",
    ".................KVULYYLLLNYYYLNLLLUVVK.......",
    "................KVULYYYLYNYYYLNLLLUVVK........",
    "...............KVULYYYLYNYYYLLNLLVVVK.........",
    "..............KVUYYYYYYNFYYLLNLLVVKK..........",
    "............KKVFYUYYYYNFYYLLNLLVVK............",
    "..........KKVFFYUYYYFNFYYYLNLLVVK.............",
    "........KKVFFYYYYYFFNFYYYLNLLVVK..............",
    "......KKVFFYYFFYFWNNFYYYLNFLUVK...............",
    "....KKVFFYYWFFFWWNFYYYYLNFLLVK................",
    "..KKVFFYYWWWFWWWNFYFFYYNFLLVVK................",
    ".KVFFYYWWWWWWWWNFYFFYYNFLLUVK.................",
    ".KYWWWWWWWWWWWNFYFFYYLFLLUVK..................",
    "KIFFWWWWWWWWWWFYFFYYYFLLUVK...................",
    "KIIWFFWWWWWWWFFFFFYYFLLUUK....................",
    "KIIYWWFFWWWWFFFFFYYFLLUUVK....................",
    ".KIIYYWWFFWFFFFFYYFLLUUVK.....................",
    ".KIIFFYYWWFFFFFFYFLLLUUVK.....................",
    ".KIIIFFFYYWWWFFYYYLLUUVK......................",
    "..KIIIFFFFYYFWWWFLLUUVVK......................",
    "...KIIIFFFFFYYYYFFFFIVVK......................",
    "....KIIIIFFFFFFFYYFIIVK.......................",
    ".....KKIIIIFFFFFFFIIIVK.......................",
    ".......KIIIIIIIFFIIIVK........................",
    "........KKIIIIIIIIIIVK........................",
    "..........KKIIIIIIIKK.........................",
    "............KKIIIKK...........................",
    "..............KKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 60;
    const phase=t*Math.PI/30, angle=Math.sin(phase);
    bend(leaves,(j,y)=>angle*1.5+.13*Math.sin(phase-.72)*(25-y),Math.round(angle));
    bend(stalk,(j,y)=>Math.max(0,48-y)*angle*.065);
    return canvas;
  };
})();
return celery_iso;
},
function(){
const walnut_iso = (() => {
  // くるみ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c47e3b", H: "#773a21", T: "#e9a656",
    F: "#fff3bc", I: "#ffd18e", J: "#9c5525", j: "#49212b"
  };
  const nut = { x: -1, y: -1, rows: [
    ".............................K.............................",
    "............................KJK............................",
    "...........................KJJJK...........................",
    "...........................KOOOOK..........................",
    ".........................KKOOOOOOKKKK......................",
    ".....................KKKKOOOOOOOOOOOOKKKKK.................",
    "...................KKOOOOOOOOOOOOOOOOOOOOJKK...............",
    ".................KKOOITTTTOOOOOOOTOOOOOOOOJJK..............",
    "...............KKOOTITJJJTTTTOOOOOJJJOOOOOOJJKK............",
    ".............KKOOTTITJJOJTTTTTOOOOJHJJJOOOOOJJJKK..........",
    "............KOOTTIITJJOJJTTTTTTOOOJJHHJJJOOOOJJJJK.........",
    "...........KOOTIITJJJOJJTTTTTTTTOOIJJJHHJJOOOJJJJJK........",
    "..........KOOIITJJJOOJJTTTTTTTTTOOOIOJJJHJOOJJJJJJHK.......",
    "........KKOIITJJJOOJJITTTTTTTTTTTOOOIOOJHJJOJjJJJJJK.......",
    ".......KOOIOJJJOOJJIITJJJTTTTTTTTOOOOIOJJHJOJJjJJJJJK......",
    "......KOOIOJJOOFIIITJJJOJTTTTTTTTOOOOIOOJHJJOJjJJJJJK......",
    ".....KOOOIJJOFFIITJJJOOJJTTTTTTTTOOOOOIOJJHJOJJOJJJJJK.....",
    "....KOOOIOJOFITTIJJOOJJITTTTTTTTTOOOOOITOJHJOOJjJJJJJK.....",
    "....KOOIOJJIITTITJOJJIITTTTTTTTTTOOOOOITJJHJOOJJJjJJJHK....",
    "...KOOIOJJIJJTTIJJOJITTTTTTTTTTTOOOOOOTOJHJJOOOJJHjJJJK....",
    "...KOOOJJIJJTIITJOJJTTTTTTTTTTTTJJJOOOTJJHJOOTJJjHjJJJHK...",
    "..KOOOOJOIIIITJJJOJTTTTTTTTTTTTOJHJJOOOJHJJOOTJjHJJjJJHHK..",
    "..KOOOOJIIOJJJJOOJJTTTTTTTTTTTTOJJHJJOOJHJJOTOJjHJJJjJJHK..",
    ".KJOOOOIIJJJOOOJJJTTTJJJTTTTTTOOOJJHJJOJJHJOTOJjJHJJJjJHHK.",
    ".KJOOOOIJJOOJJJJTTTTTJJJTTTTTOOOOOJJHJOOJHJJOTJJjHJJJjJJHK.",
    "KJJOOOIOJOJJJTITTTTTJJHJTTTTOOOOOOOJHJOOJJHJJTJJJjHJJJjJHK.",
    "KJOOOIOJJOJOOITJJJJJJJHJTTOOOOOOHOOJHJJOOJJHJOTJJJHJOJjJHK.",
    "KJOOIOJJOJJIIOJJHJJTJHJJOOOOOOOOOHHJJHJOOOJHJJOJJJjHOJjJHK.",
    "KJOOIJJOJJIOIJJHJJOOJHJOOOOOOOOOOOOHHHJOOOJJHJOJJJjHOJjJHK.",
    "KJJIOJOJJOIIJHHJJJOOJHJJOOOOOOOOOOTOJHJOOOTJHJJJjJJjHJjJHK.",
    "KJJOJJOJOOIJHJJJOOOOJJHJOOOOOOOOOOTJJHJOOTOJHJJJjJJjHJjJHjK",
    "KJJOJOJJOOIJHJJOOOOTTJHJOOOOOOOOOTOJHJJOOTJJHJTJJjJjOJjJHjK",
    "KJJOJJJOOOIJJHJOOOOTJJHJOOOOOOOOOTJJHJOOOTJHJTOJJjJJOJjJHjK",
    "KJJJOOOOOOIOJHJOOOTOJHJJOOOOOOOOOTJHJJOOOOJHJTOJJjJOHJjJHjK",
    "KJJJOOOOOIOJJHJOOTTJJHJOOOOOOOOOOTJHJOOOOJJHTOJJjJHJJJjJHjK",
    "KJJJOOOOOIJJHHJOTTOJHJJOOOOOOOOOOTJHJOOOJJJTOJJJjHJJJjJJjjK",
    "KJIIIOOOIOJHJHOOTTJJHJOOOOOOOOOOOOJHJOOJJJTOJJJjJHJJjJJHjjK",
    ".KJJJJJJOJJHHOOOTTJHJJOOOOOOOOOOOOJHJJJJTTOJJJjJHJHJJJHHjjK",
    ".KJJHHHJJJHHJOOTOTJHJOOOOOOOOOOOOOJJHJJTJOJJJjHHJHjOHHHjjK.",
    ".KHJJJJHHHHJOOOTOTJHJOTOOOOOOOOOOOTJHJJJOJJJjJJjjjOHJJJjjK.",
    ".KHJJJJJJJJOOOOOOTJHJOTJJJOOOOOOOTJJHJJOJJJjJJJJOOHJJjJjK..",
    "..KJJJJTOOOOOOOOTOJHJOTJHJOOOOOJJTJJHJJOJJjJJJJOHJJJjJJjK..",
    "..KHJJJJJJOOOTOOJJJHJOOJHJOOOJJJTJJHJJJOJjJJJJOHJJjjJJjjK..",
    "..KHJJJJJHHJOOJJJHHJJOOJHJJJJJJJTJJHJJOJJjJJJHOJJjJJJjjK...",
    "...KHJJJJJJHHJJHHJJJJJJJJHJJJJJTJJHJJJOJJjJJHOHJjJJHjjjK...",
    "...KHHJJJJJJJHHJJJJJJJJTJHJJJJJJJJHJJJOJjJJHHOJJjJHjjjK....",
    "....KHHJJJJJJJJJJJJJJJTJJHJJJJJJJHJJJOJJjJHOOHJjJJHjjjK....",
    ".....KHHJJJJJJJJJJJJTTJJJHJJJJJJJJJOOJJJjOOHJJJjJHjjjK.....",
    "......KHHJJJJTTTTTTTJJJJHJJJJJJJJJOJJJJOOJJJJjjJJjjjK......",
    "......KHHHJJJJJJJJJJJJHHJJJJJJJJJJJJJOOJJJJjjJJJjjjjK......",
    ".......KHHHHJJJHHHHHHHJJJJTJJJJJJJJJjJJJJjjJJJHjjjjK.......",
    "........KHHHHHJJJJTTTTJJJJTJJJJJHHHJJJJjjJJJHjjjjjK........",
    ".........KKHHHHHHJJJJJJJJTJJHJHHHHHHHHJJJJHHjjjjjK.........",
    "...........KHHHHHHHJHHHHJJJJHJHHHHHHHHHHHHHjjjjjK..........",
    "............KKHHHHHJJJJJHHHHJJHHHHHHHHHHHjjjjjKK...........",
    "..............KKHHHHHHHJJJJJJHHHHHHHHHHjjjjjKK.............",
    "................KKHHHHHHHHHHHHHHHHHHHjjjjjKK...............",
    "..................KKKHHHHHHHHHHHHHjjjjjKKK.................",
    ".....................KKKHHHjjjjjjjjjKKK....................",
    "........................KKKKjjjjjKKK.......................",
    "............................KKKKK.........................."
  ] };
  const join = { x: 21, y: 1, rows: [
    ".......H....",
    ".......H....",
    "......HOH...",
    "......HOH...",
    ".....HOOHH..",
    ".....HTOHH..",
    "....HOIOHHH.",
    "....HTIOOHH.",
    "...HOITOOjHH",
    "...HTITOOjHH",
    "...OTITOOjHH",
    "..HTITTOjHHH",
    "..HTITTOjHH.",
    "..HTITTOjHH.",
    ".HOITTOOjHH.",
    ".HOITTOOjHH.",
    ".HOITTOOjHH.",
    ".HOITOOjHH..",
    ".HTITOOjHH..",
    ".HTITOOjHH..",
    "HOTITOOjHH..",
    "HOTITTOjHH..",
    "HOTITTOHjH..",
    "HOTTITOHjH..",
    "HHTJITOHjH..",
    "HHOTJTTOjH..",
    ".HOTIJTOjHH.",
    ".HHTTIJOjHH.",
    ".HHTTIJOHjH.",
    "..HOTIJOHjH.",
    "..HOTTJTHjH.",
    "..HHTTTJHjH.",
    "...HTTTJOjH.",
    "...HTTTJOjH.",
    "...HOTTJOjH.",
    "...HOTTJOjH.",
    "...HOTOJOjH.",
    "...HOOOJOjH.",
    "...HOOOOOjHH",
    "...HOOOOOjHH",
    "...HOOJOOjHH",
    "...HOOJOOjHH",
    "...HOOJOOjHH",
    "...HOOJOOjHH",
    "...HOOOOOjHH",
    "...HOOOOOjHH",
    "...HOOOOOjH.",
    "...HOOOOOjH.",
    "...HHOJOjHH.",
    "...HHOJOjHH.",
    "....HOOOjH..",
    "....HOOOjH..",
    "....HHOjHH..",
    "....HHOjHH..",
    ".....HHHHHH.",
    ".....HHHHHH.",
    ".....HHHHHH."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const roll=Math.sin(t*Math.PI/30),dx=Math.round(2*roll);
    bend(nut,(j,y)=>dx+(28-y)*roll*.066);
    bend(join,(j,y)=>dx+(28-y)*roll*.066+Math.sin(Math.PI*y/59)*1.5*roll);
    if(roll>0)line("F",14+dx,16,16+dx,16);
    else line("I",36+dx,17,37+dx,17);
    return canvas;
  };
})();
return walnut_iso;
},
function(){
const coffeebean_iso = (() => {
  // コーヒー豆　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#210f1e", O: "#944329", H: "#512027", T: "#c86835",
    F: "#ffd99b", I: "#ed9859", J: "#733023", j: "#341521"
  };
  const bean = { x: 0, y: -2, rows: [
    ".....................................KKKKKKKK................",
    "................................KKKKKJJJJJJJHKKKKK...........",
    "............................KKKKJJJJJJJJJJJJJJJHHHKK.........",
    "..........................KKJJJOOOOOOOJJJJJJJJJJJHHHKK.......",
    "........................KKJOOOOOOOOOOOOOOJJJJJJJJJHHHHK......",
    "......................KKOOOOOOOOOOOOOOOJJJJJJJJJJJJHHHHK.....",
    "....................KKOOOOOOOOOOOOOOJJJJOOOOJJJJJJJJHHHHK....",
    "..................KKOOOOOOOOOOOOHJJOOOOOOOOOOOOOJJJJJHHHHK...",
    ".................KOOOOOOOOOOOHJOOOOTTTTTTTOOOOOOOOJjJHHHHjK..",
    "...............KKOOOOOOOOHHJJOOOTTTTTTTTOOTTTOOOOOjjJJHHHHK..",
    "..............KOOOOOOOOHHJOOTTTTTTTTTOOOOOOOJOOOOjjKJJHHHHjK.",
    ".............KOOOOOOOHHJOTTTTTTTTTTOOOOOOOJJOOOOjjKKJJHHHHjK.",
    "............KOOOOOOOHJOTTTIITTTTOOOOOOOOJJOOOOOjjjKKJJHHHHjjK",
    "...........KOOOOOOHJJOTTIITTTTOOOOOOOOJJOOOOOOOjjKKKJJHHHHjjK",
    "..........KOOOOOOJJJTTTITTTTOOOOOOOJJJOOOOOOOOjjjKKKJJJHHHjjK",
    ".........KOOOOOHJJJTTIITTTTOOOOOOJJOOOOOOOOOOjjjKKKJJJJJHHjjK",
    "........KOOOOOHJJOFIITTTTOOOOOOOOOOOOOOOOOOOjjjjKKKJJOJJJHjjK",
    ".......KOOOOOHHJTFITTTTOOOOOOOOOOOOOOOOOOOOjjjjKKKJJOOJJJHjjK",
    "......KOOOOOOHJTFTTTTOOOOOOOOOOOOOOOOOOOOjjjjKKKKJJTOOJJJHjjK",
    ".....KOOOOOOHJTFTTTOOOOOOOOOOOOOOOOOOOjjjjjjKKKKJJTTOOJJJHjjK",
    "....KOOOOOOHJTTITOOOOOOOOOOOOOOOOOJJjjjjjjKKKKKJJTTOOOJJJjjjK",
    "....KOOOOOOJOTITOOOOOOOOOOOOOOOJJjjjjjjjKKKKKKJJTTTOOOJJHjjjK",
    "...KOOOOOOHJTITOOOOOOOOOOOOJJJjjjjjjjjKKKKKKKKJTTTOOOOJJHjjjK",
    "...KOOOOOHJOTTOOOOOOOOOOJJJJjjjjjjjKKKKKKKKKKJTTTTOOOOJJjjjjK",
    "..KOOOOOHJJTTTOOOOOOOOJJJJjjjjjjKKKKKKKKKKKKJTTTTOOOOJJJjjjjK",
    "..KOOOOOHJOTTOOOOOOJJJJJjjjjjKKKKKKKKKKKKKJTTTTTTOOOJJJjjjjjK",
    ".KOOOOOHJOTTOOOOOJJJJJjjjjjKKKKKKKKKKKKJJTTTTTTTOOOOJJJjjjjjK",
    ".KOOOOOHJOTOOOOTJJJJJjjjjKKKKKKKKKKKKJJTTTTTTTOOOOOJJJjjjjjjK",
    ".KOOOOOJOTOOOTTJJJJjjjjKKKKKKKKKKKJJJTTTTTTTTOOOOOJJJJjjjjjjK",
    "KOOOOOOJOOOTTOOJJJjjjKKKKKKKKKKJJJIITTTTTTTOOOOOOJJJJjjjjjjjK",
    "KOOOOOOOOOTOOOJJJjjKKKKKKKKKJJIIIITTTTTTTOOTOOOOOJJJjjjjjjjK.",
    "KOOOOOJJOOTOOJJJjKKKKKKKKKJJIITTTTTTTTOOOOTOOOOOJJJJjjjjjjjK.",
    "KOOOOOJJJTOOJJjjKKKKKKKKJJIITTTTTTOOOOOOOTOOOOOJJJJjjjjjjjjK.",
    "KOOOOJJJTJOJJjjjKKKKKKJJTTTTTTTOOOOOOOOOTOOOOOJJJJJjjjjjjjK..",
    "KOOOOJJJJJJJjjjKKKKKJJJTTTTTTOOOOOOOOOTTOOOOJJJJJJjjjjjjjjK..",
    "KJOOJJJJJJJjjjKKKKJJJJTTTTTOOOOOOOOOTTOOOOJJJJJJJjjHjjjjjK...",
    "KJOOJJJJJJJjjKKKKJJJJTTTTOOOOOOOOOTTOOOOJJJJJJJjjjHHjjjjjK...",
    "KJOOOJJJJJjjjKKKJJJTTTTOOOOOOOOOTTOOOOJJJJJJJjjjjHHHjjjjK....",
    "KJJOOJJJJjjjKKKjJJTTTOOOOOOOOOTTOOOJJJJJJJJJjjjjHHHHjjjjK....",
    "KHJJOOJJJjjKKKjJJTTOOOOOOOOOOOOOJJJJJJJJJJHjjjjHHHHHjjjK.....",
    "KHJJJOJJjjKKjjJJTOOOOOOOOOOOOJJJJJJJJJJJHHjHjjHHHHHHjjK......",
    "KHHJJJJjjjKjjJJOOOOOOOOOOOOJJJJJJJJJJJHHjHHjHHHHHHHjjK.......",
    "KHHJJJJjjKjjJJOOOOOOOOOOJJJJJJJJJJJJHHHHHjjHHHHHHHjjK........",
    "KHHHJJjjKjjjJOOOOOOOOJJJJJJJJJJJJHHHHHHjjHHHHHHHHjjK.........",
    "KHHHHJJjjjjJOOOOJJJJJJJJJJJJJJJHHHHHHjjHHHHHHHHHjjK..........",
    "KjHHHHHJJjJJJJJJJJJJJJJJJJJJHHHHHHHjjHHHjjHHHHHjjK...........",
    "KjHHHHHHHJJjJJJJJJJJJJHHHHHHHHHjjjjHHHjjHHHHHHjjK............",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjHHHjjHHHHHHjjjK.............",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHjjjHHHHjjjHHHHHHHjjjK..............",
    "..KjHHHHHHHHHHHHjHHjjjjjHHHHHHHjjHHHHHHHHjjjKK...............",
    "..KjjHHHHHHHHHHHHHHHHHHHHHHHjjjHHHHHHHHjjjjK.................",
    "...KjjHHHHHHHHHHHHHHHHHHHjjHHHHHHHHHHjjjjKK..................",
    "....KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjKK....................",
    ".....KjjjHHHHHHHHHHHHHHHHHHHHHHHHjjjjKK......................",
    "......KjjjjHHHHHHHHHHHHHHHHHHjjjjjjKK........................",
    ".......KKjjjjjjjHHHHHHHHjjjjjjjjjKK..........................",
    ".........KKjjjjjjjjjjjjjjjjjjKKKK............................",
    "...........KKKKKjjjjjjjjKKKKK................................",
    "................KKKKKKKK....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll=Math.sin(t*Math.PI/28),gloss=(t+6)%56;
    each(bean,(x,y,c)=>{
      const d=x*.84+8-gloss;
      const light=y>12&&y<38&&Math.abs(d)<3&&c==="T";
      dot(x,y+Math.round((x-30)*.09*roll),light?"I":c);
    });
    return canvas;
  };
})();
return coffeebean_iso;
},
function(){
const chikuwa_iso = (() => {
  // ちくわ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", O: "#d46b22", H: "#70301c",
    T: "#f39838", F: "#fff1c9", I: "#ffd893", J: "#aa4920"
  };
  const cake = { x: 0, y: 4, rows: [
    ".........................................KKKKKKKK...........",
    ".......................................KKWWWWWWWWKKK........",
    ".....................................KKWWWWWWWWWWWWWK.......",
    "....................................KWWWWWWWWWWWWWWWWK......",
    "...................................KWWWWWWWWWWWWWWWFFFK.....",
    "..................................KWWWWWWWWWWWWWWFFFFFFK....",
    "...............................KKKWWWWWWWWWWWWFFFFFFFFFFK...",
    ".............................KKIIIIIIITFWWWWFFFFFFFFFFFFFK..",
    "............................KIIIIIIIITTTTTFFFFFFFFFFFFFFFFK.",
    ".........................KKKIIITTTIIITTTTTTFFFFFFFFFFFFFFFK.",
    ".......................KKIIIIITTTTTTTTTTTTTTTFFFFFFFFFFFFFK.",
    "......................KIITTTITTTTTTTTTTTOOTTTTFFFFFFFFFFFFFK",
    ".....................KIITTTTTTTTTTJTTTTOOOOOTOOFFFFFFFFFFFFK",
    "....................KIITTTTTIIIITOOJTTTOOOOOOOOFFFFFFFFFFFFK",
    "...................KIIITTTIIIIIIOOOOJOOOOOOOOOOOFFFFFFFFFFFK",
    "...................KTTTTTIIIIIIIOOOOOJOOOOOOOOOOOFFFFFFFFFFK",
    ".................KKTTTTTIIIIIIIOOOOOOOJOOOOOOOOOOFFFFFFFFFFK",
    "................KITTTTTIIIIIOOOOOOJJJOOJOOOOOOOOOJFFFFFFFFFK",
    "..............KKITTOTTTIIIIOOOOOOOOJJJOJOOJJOOOOJJFFFFFFFFFK",
    ".............KIIITTTTTTIIIOOOOOOOOOJJJJOJJJJJJJJJJFFFFFFFFK.",
    "............KIITTTTTTITTTTOOOOOOOOJJJJOOJJJJJJJJJJFFFFFFFK..",
    "...........KTTTTTTTIIIITTTTOOOOOOJJJJJJJJJJJJJJJJJFFFFFFFK..",
    "..........KTTTTTTIIIIITTTTTJJJJJJJJJJJJJJJJJJJJJJJIIIFFKK...",
    ".........KITTTTTIFIIIITTTTJJJJJJJJJJJJTJJJJJJJJJJJIIIFK.....",
    "........KITTTTTIFIIIIJJJOOJJJJTTJJJJTTJJJJJJJJJJJJIFFK......",
    "........KTTTOTIFIIIIIJJJOOJJJTTTTJJJJJJJJJJJHHHJJJFFK.......",
    "........KTTTTIFIIIIITTJJOJJJITTTTJJJJJJJJJJHHHHHHHFK........",
    ".......KTTTTIFIIIIITJJJJJJJITTTTJJJJJJHHJJHHHHHHHKK.........",
    "......KKTTTTIIIIOOOOJJJJJJJITTTTJJJJJHHHHHHHHHHHHK..........",
    ".....KWWOTTIIIIOOOOOOJJJJJITTTTTHJJHHHHHHHHHHHHJK...........",
    "....KWWWOTTIIIIOOOOOOOJJJJTTTTTHHHHHHHHHHHHHHHHJK...........",
    "...KWWWFOTIIIITTOOOOOOJJJJTTTTHHHHHHHHHHHHHHHHJK............",
    "..KWWWFFTOWITTTTTOOOOJJJJJJTTHHHHHHHHHHHHHHHHJK.............",
    "..KWFFFFWWTTTTTTTJJJJJJJHJJJOHHHHHHHHHHHHHHHJJK.............",
    ".KWFFFWWFOTTTTTTJJJJJJJHHHOOHHHHHHHHHHHHHHHJJK..............",
    "KWFFFWFFFOOOOOJJJJJJJJJHOOHHHHHHHHHHHHHHHHJKK...............",
    "KFFFWFFFFJJJOJJJJJJJJJJOHHHHHHHHHHHHHHHHHKK.................",
    "KFFFWFFFFFJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHK...................",
    "KFFWFFFFFFJJJJJJTJHJJJJHHHHHHHHHHHHHHHKK....................",
    "KFWFFFFFFFFJJJJJJTHJJJHHHHHHHHHHHHHHHK......................",
    "KFFFFFFFFFFFJJJJJHTTHHHHHHHHHHHHHHHHHK......................",
    "KFFFFFFFFFFFJJJJJHHHTTTHHHHHHHHHHHHHK.......................",
    "KFFFFFFFFFFFFHHHHHHHHHHTTTHHHHHHHHHK........................",
    ".KFFFFFFFFFFFFFHHHHHHHHHHHHHHHHHHHK.........................",
    ".KFFFFFFFFFFFFIIHHHHHHHHHHHHHHHHHK..........................",
    ".KFFFFFFFFFFFIIIIIHHHHHHHHHHHHHKK...........................",
    "..KFFFFFFFFFIIIIIIIIIHHHHHHHHKK.............................",
    "...KFFFFFFIIIIIIIIIIIIIIFFKKK...............................",
    "....KFFFFIIIIIIIIIIIIIIFKK..................................",
    ".....KFFIIIIIIIIIIIIIIFK....................................",
    "......KIIIIIIIIIIIIIIFK.....................................",
    ".......KIIIIIIIIIIIFKK......................................",
    "........KKKIIIIIIIKK........................................",
    "...........KKKKKKK.........................................."
  ] };
  const cut = { x: 34, y: 0, rows: [
    ".....KKKKKKKK..............",
    "....KIWWWWIIIKK............",
    "...KWWWWWWWWWFIKK..........",
    "..KIWWWWWWWWWWFFIK.........",
    ".KIIWWWWWWWWWWWFFFKK.......",
    "KTIIWWWWWWTWWWWWFFFIK......",
    "KIIFWWWTTTHJJTTWWFFFFK.....",
    "KIIFWWWTHJJJJJJTWWFFFFK....",
    "KIIFFWTHHJJJOJJJJWFFFFK....",
    "KIIFFWTHHJJJJOOJJJWFFFFK...",
    "KTIIFFTHHJJJJJJOJJTFFFFFK..",
    "KTIIFFTHHHJJJJJJOJJTFFFFK..",
    "KTIIFFFTHHHJJJJJOJJJFFFFFK.",
    ".KTIIFFTHHHJJJJJJOJJTFFFFK.",
    ".KTIIFFFTHHHJJJJJJJJTFFFFTK",
    "..KTIIFFFTHHHHJJJJJJTFFFFFK",
    "..KTTIIFFFTHHHHHJJHHTFFFFFK",
    "...KTTIFFFFTTHHHHHHTFFFFFFK",
    "....KTIIFFFFTTTHHTTTFFFFFFK",
    ".....KTIIIFFFFFFTFFFFFFFFTK",
    "......KTTIIFFFFFFFFFFFFFFTK",
    ".......KTTIIIFFFFFFFFFFFTTK",
    "........KTTTIIIFFFFFFFFTTK.",
    ".........KKTTTIIIIIIIITTK..",
    "...........KKTTTTTTTTTTK...",
    ".............KKKTTTTTKK....",
    "................KKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const swing=Math.sin(t*Math.PI/28);
    each(cake,(x,y,c)=>{
      dot(x,y+Math.round(Math.sin(x*.063)*swing*2.3),c);
    });
    bend(cut,(j,y)=>(y-13)*swing*.15);
    return canvas;
  };
})();
return chikuwa_iso;
},
function(){
const narutomaki_iso = (() => {
  // なると巻き　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", S: "#ae7593", A: "#dba1aa", C: "#ffe2dc",
    W: "#fffcee", p: "#ff7995", r: "#f54074"
  };
  const spiral = { x: -30, y: -24, rows: [
    ".............................KKK.............................",
    "...........................KKCCCKK...........................",
    "..................KKKKKK..KCCCCCCCK..KKKKKK..................",
    ".................KCCCCCCKKCCWWWWWCCKKCCCCCCK.................",
    "................KCCCWWWCCKCWWWWWWWCKCCWWWCCCK................",
    "................KCCWWWWWWCWWWWWWWWWCWWWWWWCCK................",
    "...........KKKKKKCWWWWWWWWWWWWWWWWWWWWWWWWWCKKKKKK...........",
    ".........KKCCCCCKCWWWWWWWWWWWWWWWWWWWWWWWWWCKCCCCCKK.........",
    "........KCCCCWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWCCCCK........",
    "........KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK........",
    "........KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK........",
    "........KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK........",
    ".......KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.......",
    ".....KKCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKK.....",
    "....KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK....",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK...",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK..",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAK..",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK..",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSK..",
    "..KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSSK..",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK..",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.",
    ".KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAK",
    "KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAK",
    "KCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSSSAK",
    "KACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSSAK",
    "KACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSSK",
    "KACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSSK",
    "KACACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KAAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAASSK",
    ".KAACACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAASK.",
    ".KAACCCAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAASSAASK.",
    "..KACCCCAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSSSAAK..",
    "..KACCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSSSSAK..",
    "..KACCCAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSSSSAK..",
    "..KAACCAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSSSSAK..",
    "..KAACCAAAACCWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWCCAASSSSSSK..",
    "..KAAAAAAACAAAAAACWWWWWWWWWWWWWWWWWWWWWWWWWCSAAAAAAASSSSSSK..",
    "...KAAAAAACCCCAAACWWWWWWWWWWWWWWWWWWWWWWWWWCSSSSSAAASSSSSK...",
    "....KAAAAAACCCAAAACWWWWWWCWWWWWWWWWCWWWWWWCASSSSSSAASSSSK....",
    ".....KKAAAACCCAAAACCWWWCAACWWWWWWWCSACWWWCCASSSSSSAASSKK.....",
    ".......KKAACCAAAAAAACCAAAAACWWWWWCASSAACCAAASSSSSSAAKK.......",
    "........KAACAAAAAAAACCCAAASACCCCCAASSSSAAAAASSSSSSAAK........",
    "........KAAAAAAAAAAACCCAAASAAAAACAASSSSAAAAASSSSSSSAK........",
    "........KAAAAAAASAAACCAAASSSAAACAAASSSSSAAAASSSSSSSAK........",
    "........KAAAAAAASSAAAAAAASSSAAAAAAASSSSSAAAASSSSSSSSK........",
    ".........KKAAAASKSAAAAAAASSSSAAAAAASSSSSAAAAKSSSSSKK.........",
    "...........KKKKKKSAAAAAAASSSSAAAAAASSSSSSAAAKKKKKK...........",
    "................KSAAAAAASSSSSAAAAASSSSSSSAAAK................",
    "................KSAAAAAASKSSSAAAAASKSSSSSAAAK................",
    ".................KAAAAAAKKSSSAAAAASKKSSSSSAK.................",
    "..................KKKKKK..KSSSAAAAK..KKKKKK..................",
    "...........................KKSAAKK...........................",
    ".............................KKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 36, 1, 1);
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
    const t = frame % 56;
    const bounce=pulse(t,4,10,12,18)-.72*pulse(t,18,23,25,31)+.42*pulse(t,31,34,35,41);
    const sx=1+bounce*.055,sy=1-bounce*.085;
    stretch(spiral,0,32,sx,sy);
    const spin=.3*bounce-1.12,cy=32-32*sy;
    for(let y=Math.floor(cy-22);y<=cy+22;y++){
      for(let x=-25;x<=25;x++){
        const u=x/sx,v=(y-cy)/(.804*sy);
        const radius=Math.hypot(u,v),a=Math.atan2(v,u)-spin;
        for(let i=-1;i<=2;i++){
          const angle=a+i*2*Math.PI,d=radius-angle*1.595;
          if(radius<2||(angle>=0&&angle<12.9&&Math.abs(d)<=2.39)){
            dot(x,y,d<-.95&&radius>2?"r":"p");
          }
        }
      }
    }
    return canvas;
  };
})();
return narutomaki_iso;
},
function(){
const noriroll_iso = (() => {
  // 海苔巻き　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#1d3032", B: "#31514b", S: "#547566",
    A: "#aba3b1", C: "#e6e1da", W: "#fffefa", R: "#f43c49",
    M: "#7e1933", P: "#fc9373", G: "#ffbf2f", Y: "#fff28a",
    O: "#d58a4e", H: "#77422d", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#263c3d"
  };
  const nori = { x: -28, y: -16, rows: [
    "......................KKKKKKKKKKKKK......................",
    ".................KKKKKDKKKDDQQQBBQQKKKKK.................",
    "..............KKKBBQQQDKKKDDQQQBBQQQDKKKKKK..............",
    "...........KKKBBBBBQQQDKKKDDQQQBBQQQDKKKKKKKKK...........",
    ".........KKQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQKK.........",
    ".......KKQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQKK.......",
    "......KQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDK......",
    ".....KBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKK.....",
    "....KBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKK....",
    "...KBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKK...",
    "..KBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKK..",
    ".KBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKK.",
    ".KBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKK.",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBQQQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBBBBQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDDKKKKKKK",
    "KBBBBBSBBQQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDKKKKKKKK",
    "KBBBBBSSSBQQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDKKKKKKKK",
    "KBBBBBSSSSSQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDKKKKKKKK",
    "KBBBBBSSSSSQQQBBBBBQQQDKKKDDQQQBBQQQDKKKKKKDQQQQDKKKKKKKK",
    "KBBBBBSASSSQQQBBBBBQQQDKKKDDQQQBBQQDDKKKKKDDQQQQDSKKKKKKK",
    "KBBBBBSASSSQQQBBBBBQQQDKKKDDQQQBBQQDKKKKKKDDQQQQDSKKKKKKK",
    "KBBBBBSSASSQQQBSBBBQQQDKKKDDQQQBBQQDKKKQKKDDQQQDDSKKKKKKK",
    "KBBBBBSSASSQQBBSBBBQQDDKKKDQQQQBQQQDKKKQKKDQQQQDDSKKKKKKK",
    "KBBBBBBSASSSQBBBSBBQQDKKKKDQQQBBQQQDKKKQKKDQQQQDKSKKKKKKK",
    "KBBBBBBSSSSSQBBBSBBQQDKKKKDQQQBBQQQDKKKQKKDQQBQDKSKKKKKKK",
    "KBBBBBBSSSSSQBBBSBQQQDKKKDDQQQBBQQQDKKKQKKDQQBQDSKKKKKKKK",
    "KBBBBBBSSSSSQBBBSBQQQDDKKBDQQQQQQQQDKKKQKDDQQBDDSKKKKKKKK",
    "KBBBBBBSSSSSQBBBSBQQQDDKKBDQQQQQQQQDKKQKKDDQQQBDSKKKKKKKK",
    "KBBBBQBSSBBSQBBBSBQQQDDKKBDQQQQQQQQDKKQKKDDQQQBDSKKKKKKKK",
    "KQBBBQQSSBBBQBBBSQQQQDDKDBQQQQQQQQDDKKQKKDDQQQBDSKKKKKKKK",
    "KQBBBQQSBBBBBBBBSQQQQDDKDBQQQQQQQQDDKKQKKDDQQDBDKKKKKKKKK",
    ".KQBBQBBBBBBBBBBSQQQQDDKDBQQQQQQQQDDKKQKKDDDDDBDKKKKKKKK.",
    ".KQBBQBBBBBBBBBBQQQQQDDKDBQQQQQQQQDDKKQKDDDDDDBKKKKKKKKK.",
    "..KQBQBBBBBQBBBBQQQQQDDKDDBQQQQQQQDDKKQKDDDDDDBKKKKKKKK..",
    "..KQQBQBBBBQBBBBQQQQQDDKDDBQQQQQQQDDKKKQDDDDDDDKKKKKKKK..",
    "...KQQQQBBBQBBBBQQQQQDDKDQQBQQQQQQDDKKKQDDDDDDDKKKKKKK...",
    "....KQQQQQBQBBBBQQQQQDDKDQQQQQQQQQDDDKKDQDDDDDDKKKKKK....",
    ".....KQQQQQQQBBBQQQQQDDKDQQQQQQQQQDDDDKDQDDDDDDKKKKK.....",
    "......KKQQQQQBBBQQQQQQDKQQQQQQQQQQDDDDDDDDDDDDKKKKK......",
    "........KQQQQQBBQQQQQQDKQQQQQQQQQQDDDDDDDDDKKKKKK........",
    ".........KKQQQQQDQQQQQQKQQQQQQQQQQDDDDDDKKKKKKKK.........",
    "...........KKKQQDDDDKKQQQQQQQQQQQQDKKKKKKKKKKK...........",
    "..............KKKDDDDKKKKKKKDDDKKKKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKKKKKK......................"
  ] };
  const rice = { x: -28, y: -17, rows: [
    "..........................KKKKK..........................",
    "..................KKKKKKKKBBBBBKKKKKKKK..................",
    "...............KKKBBBBBCCCCCCCCCBBBBBBBKKK...............",
    "............KKKBBCCCWWWWWWWWWWWWWCCCCCABBBKKK............",
    "..........KKBBCWWWWWWWWWWWWWWWWWWWWWWWCCCABBBKK..........",
    "........KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABBKK........",
    "......KKBWWWWWWWWWWWWWWWWWAAAAAWWWWWWWWWWWWWCCABBKK......",
    ".....KBBWWWWWWWWWWWWWAAAAHGGOOHHVVVVWWWWWWWWWCCAABBK.....",
    "....KBWWWWWWWWWWCWWAAOOGGGGGVVVVVUUUVVWWCWWWWWWCCABBK....",
    "...KBWWWWWWWCCCCWAAHOGYYYYYGVULLLLLUUVVVWWWWWWWWCCABBK...",
    "..KBWWWWWWWWWWWWAAOGYYYYYYGGVULLLLLLLUUVVWWWWWWWWCCABBK..",
    ".KBWWCCWWWWWWWWAAGYYYYYYYGGGGUULLLLLLLLUVACWWWWWWWCAABBK.",
    ".KBWWWCCCCWWWWAAGYYYYYYGGGGGGUULLRRRMLUUVAACCCCWWWWCAABK.",
    "KBBWWWWWWWWWWWAHGGYYYYGGGGGGGUURRPPPPPRRMVAWWWWWCWWWAABBK",
    "KBBWWWWWWWWWWWAHGGGYGGNNNNNNNRRRPPPPPRRRMVAWWWWWCCWWWABBK",
    "KBAWWWWWWWWWCCAHHGGGNUUUUUURRRPPPPPRRRRRMMAWWWWWWCCCCAABK",
    "KBAWWWWWWCCCCWAHHGNUUULLLLRRRPPPPRRRRRRRMMAWWWWWWWCCAAABK",
    "KBAWWWWWWWWWWWAHNNUULLUUUURRPPPRRRRRRRRRMMAWWWWWWWWWAAABK",
    "KBBCWWWWWWWWWWAAHNNLUUUUUUMRRRRRRRRRRRRMMAAWWWWWWWWWAABBK",
    "KBBACWCWWWWWWWWAAHNUUUUUUUMRRRRRRRRRRMMMAAWWWWWWWWWCAABBK",
    "KDBACCWCCCCWWWWWAANNUUUUUUURRRRRRRRMMMMAAWWWWWWCCCCAAABDK",
    ".KBBACCCWWWWWWWWWAANNNUUUUNMMMMMMMMMMHAAWWWWWCCCCCAAABBK.",
    ".KDBBACCCWCWWWWWWWWANNNNNNNMMMMMMMMMAAWWWWWWWWWCCAAABBDK.",
    "..KDBBAACCCCWWWWWWWWWANNNNNNHHHHAAAAWWWWWCCWWWWWAAABBDK..",
    "...KDBBAACCCCCCWWWWWWWWWNNAAAAAWWWWWWWCCCCCAWWWWAABBDK...",
    "....KDBBAAACCCCWWWWWWWWWWWWWWWWWWCCCCWWWWCCCAAAAABBDK....",
    ".....KDDBBAAAACAWWWWCCWWWWCCCCCCCCCCWWWWWAAAAAABBDDK.....",
    "......KDDDBBAAAAAAAACWWWWWCCCWWWCCCCWWWWAAAAABBDDDK......",
    ".......KKDDDBBBAAAAAAWWWWACCWWWWWAAAAAAAAABBBDDDKK.......",
    ".........KKDDDDBBBAAAAAAAAAAAWWWAAAAAAABBBDDDDKK.........",
    "...........KKDDDDDBBBBBBBAAAAAAAABBBBBBDDDDDKK...........",
    ".............KKKDDDDDDDDDDBBBBBDDDDDDDDDDKKK.............",
    "................KKKKKDDDDDDDDDDDDDDDKKKKK................",
    ".....................KKKKKKKKKKKKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 29, 1, 1);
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
    const t = frame % 56;
    const lift=pulse(t,5,12,14,21);
    const impact=pulse(t,20,23,24,29)-.38*pulse(t,29,32,33,39);
    const dy=-Math.round(lift*(2+2*lift));
    const sx=1+impact*.075,sy=1-impact*.14;
    stretch(nori,0,39,sx,sy,0,dy);
    stretch(rice,0,39,sx,sy,0,dy-Math.round(1.3*pulse(t,29,32,34,40)));
    return canvas;
  };
})();
return noriroll_iso;
},
function(){
const inarisushi_iso = (() => {
  // いなり寿司　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", G: "#fba237", O: "#d56318",
    H: "#792e22", T: "#e9841b", F: "#fff3bc", I: "#fec563",
    J: "#ae4919"
  };
  const tofu = { x: 0, y: 1, rows: [
    ".....................................HHJJJH..................",
    ".................................HHJJJJOOOOJHHH..............",
    "..............................HHJJOOOOOOTTTOOJHHH............",
    "............................HHJJOOTGGGGGGTTTTOOJHHH..........",
    "..........................HHJJTTTGGGGGGGGGGGGGTOOJHHH........",
    "........................HHJJTTGGGGGGIIIIIIGGGGGGOOOJHHH......",
    "......................HHJJTTGGGIIIIIIIIIIIIIIIGGGGOOJHHH.....",
    "....................HHJJTGGGIIIIIIIIIIIIIIIIGGGGGGGGOJHHH....",
    "..................HHJJTGGGIIIIIIIIIIIITTIIGGGGGGGGGGGOOHH....",
    "................HHJJTGGGIIIIIIIIIGGGIITTGGGGGGGGGGGGGOOJHH...",
    "..............HHJJTGGGIIIFFFFIIIGGGGGGGGGGGGGGGGGGGGGOOOHH...",
    "............HHJJTGGGIIIFFIIIIIIGGGGGGGGGGGGGGGGGGGGGGOOOOHH..",
    "..........HHJJTGGGIIIFFIIIIIIGGGGGGGOOGGGGGGGTGGGGGGOTTOJOH..",
    "........HHJJTTGGIIIIIIIIIIIGGGGGGGOOGGOOGGGGTGGGGGGGOTTOJOJH.",
    ".......HJJOTGGIIIIIIIIIIIIGGGGGGOOGGGGGGGGTTGGGGGGGGOTTOJOJH.",
    "......HJOTGGIIIFFIIIIIIIGGGGGGGGGGTTTTTTTTGGGGGGGGGTTOTJOOJH.",
    ".....HJTGGIIIFFIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOTJOOJH.",
    "....HTTGGIIIFIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTOTJOOJH.",
    "...HTTGGIIFFIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTOTTJOJJHH",
    "..HHTTGGIFIIIIIGGGGGGGGGGGGGGGGTGGGGGGGGGGGIIIIITTOOTTOOJJJHH",
    "..HTTGGIFIIIIIGGGGIIIGGGGGGGGTTGGGGGGGGGGIIGGTOOOOTTTOOOJJJHH",
    ".HHTGGIIIIIIGGGGGGGGGGGGGGGTTGGGGGGGGGGIIGGTGGGTTTTTOOOOOJJHH",
    ".HTTGIIIIGGGGGGGGGGTTTTTTTTGOGGGGGGGGGIGGTTTTTTTTTTTOOOOOJJHH",
    ".JTGGGGGGGGGGGGGGTTGGGGGGGGOGGGGGGGGGGGTTTTTTTOTTTTOOOOOJJJHH",
    ".JTGGGGGIIIIGGGTTGGGOOOOOOOGGGGGIIIIGTTTTTTTTOTTTTOOOOJJJJJH.",
    "HJJTGGGGIIIIGGGGGGGOGGGGGGGGGGGGIGGTTTTTTTTTOTTTOOOOOJHJJJHH.",
    "HHHTGGGGGGGGGGGGGGOGGGGGGGGGGGGIGGGGGGTTTTTOTTOOOOOOJHJJJJHH.",
    "HHHHGGGGGGGGGOOOOOGGGGGGGGGGGTGTTTTTTTTTTTOTTOOOOOOOHJJJJHHH.",
    "HHJHHGGGGGGGGGGGGGGGGGGGGGTTTGTTTTTTTTTTOOTOOOOOOOOJHJJJJHH..",
    "HHHHHJGGGGGGGGGGGGGGGGTTTTTGGTTTTTTTTTOOTOOOOOOOOOJHJJJJHHH..",
    ".HHJHHTTGGGGGJJGGGGTTTTTTGGTTTTTTTTTOOTOOOOOOOOOJJHJJJJHHH...",
    ".HHJTHHJTTJJJTTJTTTTTTTTTTTTTTTTTTTOTTOOOOOOOOJJHHJJJHHHH....",
    ".HHHHTHHJJJJTTTJTTTTTTTTTTTTJJJJJJJTOOOOOOOOJJHHJJJJHHH......",
    ".HHHJOIHJJJJJGGTJJTTTTTTTTJJTTTTTTOOJJJOOOJJJHJJJJHHHH.......",
    ".HHHJHTIIHJJJJJGIIJJJTTTJJTTTTJJOOOOOOOOOJJHHJJJHHHHH........",
    "..HHJJOTTIIHHHJJJGIIIJJJTTTTJJJOOOOOOOOJJHHJJJJHHHH..........",
    "..HHHJHOOTTOHHHHJJJGJJJTJJJJJJOOOOOOOJJHHJJJJHHHH............",
    "...HHJJOOOOOOOOOHHJJGJJJJJJJOOOOOOOJJHHJJJJHHHH..............",
    "...HHHJJOOOOOOOOOOHHJGJJJJJOOOOOOOHHHJJJJHHHH................",
    "....HHHJOOOOOOOOOOOHHHJJJJOOOOOHHHJJJJJHHHH..................",
    ".....HHHJJOOOOOOOOOOHHHJOOOOOHHJJJJJJHHHH....................",
    "......HHJJJJOOOOOOOOHHOOOOOHHJJJJJJHHHH......................",
    ".......HHJJJJJJHHOOOOOOOOHHJJJJJJHHHH........................",
    ".......HHHJJJJJJJJHHJJJHHJJJJJJHHHH..........................",
    "........HHHHJJJJJJJJJJJJJJJJJHHHH............................",
    ".........HHHHHJJJJJJJJJJJJJHHHH..............................",
    "...........HHHHHJJJJJJHHHHHHH................................",
    ".............HHHHHHHHHHHHHH..................................",
    "................HHHHHH......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 60;
    const dent=pulse(t,6,15,18,29)-.4*pulse(t,29,34,35,44);
    for(const rim of [true,false])for(let i=0;i<tofu.rows[0].length;i++){
      const x=tofu.x+i;
      const lift=Math.max(0,1-Math.abs(x-30)/26);
      const scale=1-.17*dent*lift;
      const glow=t-22-x*.427;
      const top=tofu.y+tofu.rows.findIndex(row=>row[i]!==".");
      const height=k=>tofu.y+tofu.rows.findIndex(row=>row[k]!==".");
      const smooth=i>5&&i<tofu.rows[0].length-6?(height(i-2)+height(i-1)+2*top+height(i+1)+height(i+2))/6:top;
      const cap=38+Math.round((smooth-38)*scale);
      for(let y=cap;y<tofu.y+tofu.rows.length;y++){
        const source=y>=38?y:top+Math.round((y-cap)*(38-top)/(38-cap));
        const c=tofu.rows[source-tofu.y]?.[i];
        if(!c||c===".")continue;
        if(rim)disc("K",x,y,1);
        else dot(x,y,glow>0&&glow<4&&c==="I"?"W":c);
      }
    }
    return canvas;
  };
})();
return inarisushi_iso;
}
]);
