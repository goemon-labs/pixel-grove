window.pixelBatch("711-hi",[
function(){
const goldfishscoop_hi = (() => {
  // 夏祭りの金魚すくい　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "292136 393047 807e93 394f75 625e72 1c1729 48445a 9c1831 c52633 ffaa85 6f1232 ce771e a95520 fff0d5 ff795b fc5046 420f2b fff29a ffdc66 843728 100e1c e8363b ffc438 532136 526b90 eca02b ffffe3 dc5115 be3619 ffda76 ffbb39 98222a 64182a aa4c43 ffb27a eb9262 ffd19e d76d4e ff9720 4b1d32 7d3040 a3502a 8984a6 f8fcff 451d2b ffffff 863e29 271226 635476 e0ecfc c2d3e9 3e3652 ffe2b6 a4afd1 652d2b f87817 ff8e9f dd476a 383b79 76bcfa 312c5b 201c42 4796e8 256fc5 324e9d 17132c 2683c6 bbf6ff 275c99 8be4fc 213f74 63c9f2 152248 b73558 ffaeb7 862050 541842 ffd6d0 c7eaff 39a7e5 edffff fff4bf".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const summer = layer(15, 12, 86, `
......................0
.................11001211110
...............112222333344405
.............1122433324444444610
............122233222224424444665
...........12233322222222444446665
..........124333322222222424446661010000005
.........12233332222222222244011044444444460000
.........022323222222222240006444666666600000000005
........122333322233222220644664644640004444444600055
........124333222332222014666464660004444444446644460055
.......124323222332222144666664401444444444446664666446505
.......12432222332222046666461002247444444446466444666615555
.......122322223222216666444044448897A444444464664666666665105
.......02322223222206BBC0500000548DEFG050000010005010100101510K
.......1232223322214BHHIJK04444K7EEEF8G0420440226K04204244515105
......0443424322204BHHIIJ046661K07FFLG04414460441K04606466651K10K
.......02442432220BHHHIIMJ66111BCAG8GG461466106666066061666605K105
.......04444432211BHHHIIMNOO00BIPNNG2410241O0516O15115K1166O6655005
.......044BBBBBC02BHIIIIMNO0CCIPN0246O1226O5K106OOK516OKK116OO6550K
.......044BHHHHICCBHIIIIPNKBHMPN044OO0426O0K11511OK6511OOKKK6OOO500K
.......56BHHHHHIIMCHIIIMPNBIMNN16OOOK046O0K111101OO11K16OO01KK6OOO5K
........0CIHIHIIIMMJ8MMPBBBBBBC6OOKK566O0K11111511O111516OK111KK6OO05
........56CIIIIIMM8BE7ABHHHHHIMCO666601OK111001150O111151OXK0111K1O0K
.........0CIIIIMM8QIJFFAHIHIIIMMJ66660O1K10000011OK00011OKYZ51111OKK0K
.........06CIMMMMCIIPNFGIHIIIMMPN66160O1K005KKK00O1K0501OKKZ50001OKK5K
..........56JJMP7EJPNFL8GIIIIMMPN6111011K10KaaaKK05K5K00055YZK000KKK5K
...........560JNN7FNFF8GMIIIMPPNK1161511K10KaaaaaKKKKYKK05KYYZK0005KKK
............BBRSIAFLL88GCMMPPNN105111101K00KaaaaaaaKKYaYKKKYYZZK005KK05
............BRTUVIGG8GGHICNNN1115K111101K05KaaaaaaaKaaaaaYKYYYZZK0KK0KK
...........BRTTUWIMPGHHIIIJ1K1115K111101K5KaaaaaaYaaaaaaaaaYYYZZbKKK0KK
.......RRS.BRUUcWMMNHIHIIIN1111115001101K0KaaaaYYaaaaaaaaaaaaZZZbd0K50K
......RUTUSSSUUUWMPNIIIIIMMJ111115000550K5KaaYYYaa555555555aaaaabd00KKK
......RTUUUcVUccRRRSIIIIIMPN11100K5K1555K5KYYYYaa55aaaaaaa55aaaaZd0005K
......SUUUccBCCRUUUUSIIIMMBN110005Ka5555KKYYYYaaaaaaaaaaaaaaaaaabd0005K
.......VcccBQIMJUUUUcVMMMPBN10105Kaaa555KKYYYaaaaKKKaKKKKKKKaaaaZbe005K
.......JVWWCIMMNUUUccWNPPBN100005KaYY555KKYYaaaaaaKKKKKKKfKKKaaaZd0005K
........RRUJMMPNUccWWKKJNN005055KeYYYY55KKYaaaaaaggghhhijjklgmaabd0005K
........RUUUJNNUSWW66646baKKKKKKYZeYYY55KYaaaaaaaagnnooifkklpaaabd0005K
.......RUUUUWTTUUV666444bqaXaaXXYZdYYY555aaaaaaaaaamorrlkkklaaqqbd0005K
.......RUUUIWSUUcI666646baXXaXXYYZdYYY55Kaaaaaaaaaaamppplslaaaqqbd0005K
.......ScccI1RUUcI666664XaXaXXaYYZdYYYY5KaaaaaaaaaaaaaaaalaaaaaqqZe05K
........VWWI1VcctI66666XYYXaXaYYZZbdYYY5Yaaaaaaaaaaaaaaaaaaaaaaqqqqe5K
...........I56VWWI666666XaYaXXYYZbdYYYY5Yaaauvuuvuuaajaaaaaaaaajaaaae
...........I06166I666666baYaYXYZZbdYYYY5Yaauvvuvvuuuaaaaaaaaaaaaaabdded
...........I01166I666666XYYYYXXZZbdYYYY5YaaavuuvuuuaaaaaaaaaaaaaZbd5K
...........I51116I666666XZYYYZXZbXdYYYY5YaaaaaaaaaaaaaaaaaaaaaZZZbdK
...........I.561171666666eZZZZZbXdaYYY55YaaaaaaaaaaaaaaaaaaaaaaZZbdK
...........I.011DEA6666666eZbZbXdYYYYY5YYYaaaaaaaaaaaaaaaaaaaaaXXXd
...........8.517EFFG6666666ddXddaYYYYY5YYYYaaaaaaaaaaaaaaaaaavvvvbd
..........DEA.51ALG1166666666d6XYYYYY55YYYYYYaaaaaaaaaaaaaaaaaabbXd
.........7EFFG.51G1161116616666XYYYYY5YYYYYYYYaaaaaaaaaaaaaaaaZbbbXd
..........AFG...511111111616666XYYYY55YYYYYYYYYYaaaaaaaaaaaaaZZbbXd
...........G....K01111111w11611bYYY55YYYYYYYYYYYYaaaaaaaaaaabbbbXd
.................K001111wxyg11XYYY55YYYYYYYYYYYYZYYZZZZZZZZZZbbXd
..................KK111wxxxzg1XYZZYZYYYZYYZYZYZYZZYZZZZZZZZZbbbd
....................Kwnxxx++zgbZZZZZZZZZYYZYYZYZZZZZZZZZZbbbXXd
....................wxxnxx++xyrgZZZZZYZZZZYYZZZZZZZZZZbbbddddd
..................wwxxxxnx+x+xyhmwyZZZZYZZZZZZZZZZZZddddd5KK
.................w+x++xxxn++x++zhggywyZZZZZZZZZZZZbd0my5KKK
...............yy-+++++x++n++x++yhhmx-wyZZZZZZZZZbd55gyzKK
.................y--+++++++nx++++yyng+--wyyZZZZZZbdKrhy+yy
..................z+++++++++n++++++zngg+++-yyybZbbd.gjyxx+z
...................wywwwwwy++n++++++zhnm+++x+-wyyywghhyx+n-yy
.............wwwwywxxxxxxx-z++n++++++znngg+++++xxxxrhyxxnn++-zz
...........ww=xxxxwyyz++++--z++n++++++yhhnm+++++++ghhyx+n++-*/yy
.........ww=wwyyww--*z+++----yy+n++++-+znnng++++++rjhyx+n-**w/+-yy
.......wwwww++++++--**z+----+++z+n+++---znnngg+++rjhw++n-*www/y+++z
......w=w++++-:++-----*y-*-+++--y+n+-----znhhnm++gjhwx+n*www/-yy+--yy
.....www+++++:;(------**y*+------z+n+----*yzhnnggjhyx+nnwwwy/w-*yy++-z
....wxw+++++:;))[------**z--------z+n------*znhhjjhyx+n*wyy/w-----wy--z
....ww++::(+:))]!-----***/-*----*-/--n----***zhhhhwx+n-*ywyw-----++-y--y
...ww++:;))(:))!+-+-----**z*---*-*-z--n---****znhhyx+n-wyyyw--++-++++yy-z
...ww++(;))][]]::::(---****z*-***---z--n--***wwzhwxxnn*yyzw---+++++++++yyy
..ww++++[)]]QCC);))][---***wz***--**z---n-****wwwxxxn-wwyw--++++++++++++/-z
..ww+++++[!!CIN)))]]!---***wyz*--***-z---n***wwwwxxnn*www---+++++++++r+++z-z
.w+y+++++:))JNN(!!!!----***w/w******w/--**n**wwwxxnn-*wy*---++++++++rhg++z*/
.y+w++++:;;)]!;)[++-----***w/***w***w/-*-**nwwwxxnn+-wwwy--++++++++rhhp++-z-y
.w+w++++:))]!(;)[+-----***w/*********-z--**wnwx+nn+-*wwyy--++++rrrgghnp++-z--z
.ww+-+++()]!!:))][-----***w/**w**w****/--**wwnxnn++**wwy/y+++++rjhhmnnrrrg+y-*z
wxy++-++(!!++(]]]!-----***w/wwwwwwwwww/-***wwx+n++*wwww/-w-++++ghhnQCCjhhhm-z*/
yxy+-+++++++++[!!+----***w/wwwwwwwwwww/****w++nn--wwwwy/-y-+++++mppCMNhhnnp-/**z
y+y++-+++++++++-+------**w/wwwwwwwwwww/-**w+-nn--*wwwy/---y+++++rrhJNNgppp---z*/
y+w+-++-+++++++-------***w/*wwwwwwwwwy/**wx+nn--*wwwwy/---y-++++rjhnpjhg+----z**z
wxy+-+-++--++-+----o--**w/**wwwwwwyyyy/zwx+nn--*wywyy/----z-++++rhhprhhp+-----z*/
wxy+----+----++---nr--**w/wwwwwywyyyyy/yx+nn---*yyyyy/-----y++++mpp+ghnp------*z*z
wxy---------+--hnoor****//wwwwyyyyyyyy/x++n+--*yyyyz/------z++++++++-mpp------*/*/
w+y------------ohQMhnow/***wwwwwywyyy/wx+++--*wyyyyz/-------y+-+++++++-+------**z*z
yxy-------------rPICjrr******wwwwwwyy/x+++++-wwyyyz/--------y-+++++-+++----r--**/*/
wxw-*-----------hhCor/******wwwwwwywy/++++--*wyyyyz/--------z-+-++++-++---rhg-***zy/
yxy****--------nhmnhr********wwwwwwyy/+++--*wwyyyz/****-----*y++--+------rhhp-****/
yxw****-**----**g*og+++*******wwwwwwy/-******wyyyz/**w*******y----+--rrggrhhp***ww/
yxy****-**-*--***++++*********wwwwwwy/7788878887878877778887777------rjhhmnnrrrgwwwz
yxywww*********+++*************wwwwyy/99999999999EEEEEEFFFFLLL87A----mhhnQCJjjhngww/
yxywww*********w/***w**********wwwwyy/99EEEEEEEEEEEFFFFLFLLL8888G-----mppCMNhhhnpwyyz
yxywwww*w*****w/--*ww*w*****w***wwwwy/99999999999999999999LLL8877A---*rrhJNNgpppwyyy//
wxywwwywwwwwww/*****w*w*********wwwwy/99EEEEEEEEEEFFFFFFLLLLL877AG----rhhnpjhmwwwyyz/
wxywyyyyyywww/*--***wwwww*w****w+wwwy/9EEEEEEEEEEFFFFFFFFLLL8877AG****rhnprhhpwwwyy//
yxyyyyyz/////-*-***wwww****wwww*+wwwy/EEEEEEEEEEFFFFFFFFLLL88777AG****gpp*mhnpwwyyz/
y+z/////+++-----****www*w*******++*ww/EEEEEEEEEFEFFFFFFFLLL88777AG*********mppwyyy//
w+++++++-+-g---*--**www**********+****zEEEEEEEEEFFFFFLFLL8888777AG*****w*wwwwwyyzz//
wx++++++++rjg--**-**wwwww********+w**w/EEEEEEEEEFFFFFFLLL888777CCCCJ*w*wwwwwwyyyz//
y++++++++rjjhm-****wwwwwww**www**+wwwy/EEEEEEEEEEFFFFFFL88CCCCCIHIBN*wwwwwwwyyyzz//
y+-++rrg+ghhhp---***wwwwwwwww*www+wwww/EEEFFFFFFFFBCCCCCCCIHHIPBCCJNwwwwwwyyyyzzz//
y+++rjjhmrhhp---****wwwwwwwwwwww*++wwy/BCCCCCCCCCBIHIHIIIPBCCCJNNNNwyyyyyyyzz/////
y+-+gjhhnmnnrrrgg**wwwwwwwwwwwwwww+www/QQQQHHHHPPPBBBBBCCJNNNNN7AGz///////////////
y+-++gnnnQBJjhhhnmwwwwwwwwwwwwwwww+www/PBBBBBBCCNNNNNNNNNN877777AGwwwwwwwwwwyy/
y+-+--mppCMNhhhnnpwwwwwwwwwwwwwwww+www/NNNNNNNNNLLLL88888888777AAGwww*wwwwwwwy/
y-*+--rhhJNNgmpppwwywyyyww%wwwwwww+*ww/FFFFFLFLLLLLLLL888877777AGGwwwwwwwwwyyy/
y***+rjjhhpjhg-*w*wywyyyyv@_wwww**++***/FFFFFLLLLLLLL888887777AAAGwwwwwwwwwwyy/
.y--+ghhhprhhm****wwwvv%v@@&ywwww*w+**w/FFFLLLLLLLLL88888877777AAGyyywwwwwwwy/
.y**+rnnpprhhhm**wwwyv@@_@u&vyywwww+www/FFLFLLLLLLLL8888777777AAGG///*wyw*wwy/
.zw*+mpp-*gnnop*wwwwy%@uQMvv@%%ywww+wwy/FLFFFLLLLLL8888887777AAGG....////*wyy/
..y*+*****-mpp***wwwyy_&PIC@@u&yyyw+wwy/LLLLL8LL88888777777AAAAGG......../////
..yw+**ww-*w****wwwwyyv?@Cv%&&yyyyy++ww/GGGGGGGGGGGGGGGGGGGGGGGy/
...y+*ww**w****wwwwwyv@@&%@&zyzyyyyy+wy/yywyyrjhmywwwwwwwwwwwwwwwz
...z+ww*ww****wwwwwwy_&&&%@@&zzyyzyy+yy/wrrrgghnpwwwyywwwwwwwwwww/
....++*wy****wwwwwwwyyyyzy_&yzzzzzyyzyy/wrjhhmnnrrrgwyyyyyyyyyyyy/
.....++yww*wwwwwwwwwyyyyzzzzzzzzyzzzz////ghhnQBJjhhhmyywyyywywyyy/
.....z/++w*wwwwwwwwwyyyyyzzzzzzzzz///wwwwwmppCMNhhhnpyywwwwwywwwww/
......wzw++wywwwywwwyyyyzzzzzzz///wwwwwwwwrrhJNNgpppyyyyyyyyywwyyy/
......w+zwy++wwwwyyyyyyyyzzz///wwwwwwwwwwwghhnphhmyyyyyyyyyyyyyyyy/
......y+-z/w++wwyyyyyyzyz///ywywwwwwwwwwwyrhnpghhpyyyyyyyyyyyyyyyy/
......y----z//wyyyyyzy///hhnmwwywwwwwwwwwwmppyghnpyyyyyyyyyywwwwywwz
......y------wz///////INhhnnpyyywyyywwywwwwwywymppyyyyyyyyyyyyyyyyy/
......y+--**wzyyzzrrhJNNgpppyyyyyyywywwwwyywwyywyyyyyyyyyyyyyyyyyyz/
......y+---wyyyzzzgjhhpjhmyyyyyyyyyyyyywwwywwyyyyyyyyyyyyyyyzyyyyyy/
......y---wyzzzzzzghnpgjhpyyyyyyyyywywywwwwyywyyyyyyyyyyyyyyyyyyywyw/
......y+-wyyyyyzyymppzghnpyyyyyyyyyyyywwyyywyyyyyyyyyyyyyyyyyyzyyyyy/
......y+wzyyyzzzzzzzzzzmppyyzyyyyyyyyyywyywyyyyyyyyyyyyyyyyyyzzzzyyz/
......ywzzzzzzzzzzzzzzzzzzzzzzzzzzyzzzyyyyyyyyyyyyyyyzzzzzzzzzzzzzzz/
......z///////////////////////////////////////////////////////////////
`);

  const bowl = layer(80, 100, 67, `
.................................(
...................::(:::(:::::(:;:(::::((::(:((
..............:::(:#######;;##;;;);;;;;;)))]]]],(:(((
..........::(:########jjjjjjjjjjjjjjjjjjjjjjj,,,,],,,(:([
.......:::;;;;;jjjjjjjj:::(:((:::)((((:(:((:jjjjjjjj,,],,(([
.....::))))jjjjj:::);;;))));)));)))))))))))))))]:((j((,,,))]([
...::);)jjjj:;;;;;;;)))))))))))))))))))))))))))))))))](:[]]]],([
..:)))):::;;;;;;);;;;;;;));;);)))))))))))))))))))))))))))(([]]],[
.:)))):#;#;;;;;;;);;;;;;););;;))))))))))))))))))))))))))))))[],,,[
.:)]]:#;;;;;;;;;;);;;);)))))))));)))))))))))))))))))))))))]]][,,,!
(]]](;;);)))))))))))))))))))))))))])))))])]]]]]]]]]]]]]]]]]]]]!:::!
.(]]][))))))])]))]]]]]]]]]]]]]]]]]]]]]]]]]]]]]],]]]]],,],,],,!,,(!
.[,],][]]]]]]]]]]]]]]]]]]]]]]]]]]]],]],,,,,,,],,,,,,,,,,,:::!,,::!
..[,,]][!!],,]],]]]]]],]],,,,,,,,,,,,,,,,,,,,,,,,,,,,,:::!!!,,::!
..:[!],]]][!!,:::,:,,,,,,,,,,,,,,:,::,,:,,,,,::::::::(!!!,,,::!!!
..:))[!],,]]]!!!!!!:::(:::((:((((:((((((((((((((!!!!!!(((:::!!,:!
..:])])[!!],,]]));;!!!!!!!!!!!!!!(!!!!!!!!!!!!!!(((((((((!!!,,,:!
..(]]))]))!!!!)]));;#;;))]]]]]]]]!]]],,,,,::::((([[([!!!!]]],,,:!
...())))))))))[!!!!#;;))]],,],,,,],,,,,,::::((([!!!!!,,,:]],,,,:!
...())])))))));;;##[!!!!!!!!!!!!!,!!!!!!!!!!!!!!,,,,,,,::]],,,:!
...:])]])))))));########;;;;;;)))!)))))]]]]],,,,,,,,,,:::],,,,:!
...(]]]]]))))));########;;;))))))))))))))]]],,,,,,,,:::::],,,,:!
....(]]])))])));;#######;;;;)))))))))))))]],,,,,,:,::::::,,,,,:!
....[]]])])])));;#######;;;;))))))))))))]]],,,,,:::::::::],,,:!
.....()])])))));;;######;;;;);))))))))))]]],,,,:::((:::::,,,,:!
.....(]]]]]]))));######;;)))))))))))))]]]]],,:::((::::::(,,,,:!
.....(]]]])))));;;#####;)))))]))]])]]]]]],,,,:::((::::((:,,,:!
......[]]])])));;;####;;)))))]]]]]]]]]],,,,,::((:((:(::(:,,,:!
.......(]]])))));;####;;))]]]]]]]]]]]]],,,,,::((::(:(((((,,:!
.......[]]]]))));;####;;)))))]]]]]]]]]],,,,,::(:(:(((:((:,,:!
........[]]]))));;####;;))]]]]]]]]]]]]],,,:::::(((((:((((,:!
.........(]]]))));;###;;)))]]]]]]]]]]]],,,,:::((((((:(:((,:!
.........[]]]))));;##;;;)])]]]]]]]]]]],,,,,::::((((((((((:!
..........[]]))));###;;)))]]]]]]]]]]]]],,,::::((((((((:((!
...........[]]]));;##;;)))]]]]]]]]]]]],,,,,:::(((((((((((!
............[]]));;##;;;)]]]]]]]]]]]]],,,,::::((((((((((!
.............[!));;##;;))]]]]]]]]]]]]],,,,::::((((((((!!
...............[));##;;))]]]]]]]]]]]],,,,,::::((((([[!
................[!;#;;;))]]]]]]]]]]]]],,,,:::(:(([(!!
..................!#;;))]]]],,,,,,,,,,,,:::(((([(!!
...................[!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
`);

  const scoop = layer(28, 39, 120, `
............................................................................................7
....................................................................................8888888897788787A
.................................................................................888DDEEEEEEEEEEEEEEF78A
..............................................................................888DEEEEE9999999EEEEEEEEEL777
............................................................................88DDEEEDDD999999j99EEEEFFFLLFFL77
...........................................................................89EEEDDDDjjjjjjjjjjjjjjjjjFLLLLLLLA
.........................................................................889EEDDDjjjjjjjjjjjhjjjjjjjhjjhLLLLLL7A
........................................................................89EE99DjjjjjjjjjhhhhhhhhhhhhhjjhjhLLLLLLA
.......................................................................89EEE9jjjjjjjjjjjjhjhhhhhhhhhhhhhhhjhLLLLFA
......................................................................89EEE9jjjjjjjjjhjhhhhhhhhhhhhhhhhhhhhhhL8LFFA
.....................................................................89EEEEjjjjjjjhhjhhhhhhhhhhhhhhhhhhhhhhhhh88FFFA
....................................................................8EEEEjjjjjhjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhjhFFFFA
....................................................................8EEEEjjjjjjhjhjhhhhhhhhhhhhhhhhhhhhhhhhhhhhnFFLLG
...................................................................8EEEEjjjjjhhjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhFFLLA
...................................................................8EEEjjhjjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnhFLLG
..................................................................8EEEEjjjjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnhnnLLLLA
..................................................................8EEFjjhhjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnhnnnLL8G
..................................................................8EFEjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnnnhnooLL8G
..................................................................7EFEjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnnhnhnnooLL8G
..................................................................8EFFjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnnhnnnnnooLL8G
.................................................................7FEFjjhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhnhnnnnnnnooL88G
..................................................................7EFFjjhhhhhhhhhhhhhhhhhhhhhhhhhhhnhnhnnnnnnnnnnooLL8G
..................................................................8EFFjjhhhhhhhhhhhhhhhhhhhhhhhhhhnhhnnnnnnnnnnnnooLL8G
..................................................................8EFFjhhhhhhhhhhhhhhhhhhhhhhhhhnnnhhhnnnnnnnnnnnooL88G
..................................................................8FFFhhhhhhhhhhhhhhhhhhhhhhhnhnnnhhnnnnnnnnnnnnnooL88G
..................................................................7FFFFjhhhhhhhhhhhhhhhhhhhhhhhnnhnnnnnnnnnnnnnnooLL88G
...................................................................7FFFhhhhhhhhhhhhhhhhhhhnhnhnnnnnnnnnnnnnnnnnnooLL8G
...................................................................AFFFFhhhhhhhhhhhhhhhhhnnhnhhnnnnnnnnnnnnnnnnooLLL8G
....................................................................7FFFFjhhhhhhhhhhhhhnnnhnnnnnnnnnnnnnnnnnnnooLLL8G
....................................................................AFFFFhnhhhhhhhhhhhhnnnnnnnnnnnnnnnnnnnnnnoooLLL8G
..................................................................8@@AFFFFFhhhhhhhhnhhnnnhnnnnnnnnnnnnnnnnnnoo77LL8G
...............................................................7@@@D9LAFFFFFhnnhhhhhhnnhnnnnnnnnnnnnnnnnnnoor777L8G
.............................................................7@@@D9F877AFFFFFnnnnhhnnnnnnnnnnnnnnnnnnnnnoooo77778G
...........................................................7@@@DFL877GG.AFLFEEEnnnnonnnnnnnnnnnnnnnnnooooo777777G
.........................................................8@@DDEL88GGG....AGFFE999noonooooooonooooooooooo777777GG
......................................................78@@@DFL88GG.........AFFE99D99noooooooooooooooo88777777G
....................................................7@@@D9FL88GG............AG99999EEFFFFFFFoFFFLLL88887A7AGG
..............................bX..................8@@@9FLL88GG................AGG99EEFFFFFFFFFLLLLLL8777GGG
.......................bbbbXXXYYX...............8@@@EL88LGGG.....................GGGEFFLLLLLFLLLLL888GGG
......................baaaaaaaaYYe...........88@@9EL888GG...........................GGGGGGGGLGGGGGGGG
......................baaaaaaaaYYYe........78@@@FL878GG.....................................G
.....................baaaaadddddYYZe.....7@@@F87778GG
.....................baaaadZXaYbeYZdbX.8@@@F8AA7GGG
.....................XaaadeZXZYbaeddaae@@F8AAAGG
....................bYYYaeaedeZeZYbYYYYe8AAAGG
....................XYYYYeaaaXedeZeYYYYeAAGG
...................rXZYYYdaaaXYZXedXZZYYeG
...................rXZZZdaaaaXZbXYZXedYYZe
..................rjXXbZdaaaaXZdXZbXYZXYZd
.................rjjeddddaaaaXbdXZdXZbXYZd
.................gjjjbYYYYYaYdddXbdXZdXZbd
................rjjjhXYYYYYYYYYYeddXbdXZd
...............gmhhhhheZYYYYYZZZZZZeddXbd
..............w=xmhhnhneZZZZZZZZZZbXXdedd
.............w=xxxmnnnhnedbbbbZbbXXdd
............wxxxxx+mpnnnnnedddXdddd
...........wx+x++++++mnooooooodrp
..........w++++++++++*morooorrgp
........ww+++-++++++***pprrrrgp
......wy+x++++--+--*w*wwwmrgmp
....wwxx+++-------*wwwwwwwppp
..wwxxxx++++----*wwwwwwwwwy/
yy+x+x+x+++----*wywyyywwwy/
.y------------*wyyyyyyyyy/
..z*****----*wwyyyyyyyyz/
...z******-*wwwwyyyzyyz/
....z*******wwyyyyyzzz/
.....z******wwwyyyzzz//
......z*****wyyyyzz//
.......z****yyyyy//
........zw*yyzy//
.........zwyy//
..........z//
`);

  const fish = layer(98, 44, 43, `
..........8
..........7
.........7A......7
........8EA......78887
7......L99FA.....7DD9E88777
.89987L9EFLG....8999887788E78887A
.7E99E9FFFLG....7988EE9EEEEEEEEFL7S
..7FF99EEFFA....88E9E9E9999EFFRRRRUSRSS
..AFFE99EEFL7..8EEE999999E999RTTTUUUUctV
...AEEEF99LFF78EEE99DDDD99EERTTTTUUUKKKtV
...7EFFLF99LF8EEEEE9DDDD9EERUUT~~TUKjKKKtV
....7LLEFFFFL8EFEEE99999EEESUUT~TUUKKKKKRW
.....AGL88LLF7EFEEEEEEEEEEESUUUUUUUKKKKKRW
.......AGLLL7FFFEEEEEEEEEFSAUUUUUUccKKKttSW
.........AGGG7FFFFEFE78777ASUcccUUccccttRW
.............7LFFFFFF8FFFFGScccccccccttRRW
.......7777887LFFFFF7FFFFLGVttcccccctttRSW
......8FFEFFLFALFLFF7EFFLGLLVtttttttttRSW
.....8EFEFLLLL8ALLL7FFLLGFLLLVtRRRtRRSSW
....8EELL8LLF87GAGL7FLLGGLLLLLWWWWSWWWW
...8FFLFLFL887G..78LGGG8888888778GW
.AAL8LFFL88AAG...7AGGGGGGG7GGGGGG
...GGLLLL77GG....7FFL877AGG
.....GA887G......ALL8777G
.......AGG........7L77GG
..................77GG
..................AG
`);

  const rim = layer(76, 105, 71, `
.......bXbXe
.....bbaaaYd
....baaaaaYYe
....XqaaaaYaYe
...baaaaaaaaYd......................................................(:[
..baaabbXaaYaYe.....................................................(]!
..baabaaYXbXaYYe..................................................::;;!
..XaaXYZZYYYXbed...............................................(:(:;;)!
..XaaXZbbZZZYaYXXX.........................................:::((())]]!
..baaabbXbbbZZYYYZe....................................:((::(jjj]]]]!
.baaabaYaXXebbbYYZd::[............................((:(((jjjjj]],,!!!!
.XaYaXYZZYaYXXebbbdjjjjjjj:(:((([.........(((((((jjjjjjjj,::::!!!([!
.baYYeZbbZZZYYYXXeXd::::,:jjjjjjjjjjjjjjjjjjjjjjj::::(((((!!!!::(:(!
.XYYYYbbXbbbZZYYYZe!!!::::::::::::::::::::::::::::((!!!!!!,,,,::(([!
XeZYYbaYYXXXbbbZZZd)))!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!]]]],,,,,::((((!
..eZZbYZZYYYXXebbbd))))))))));););)))))))))))))))]]]]]]],,,,:::(([!
...edeZbbZZZYaYXXe))))));));;)))))))))))))))))))]]]]]]]],,,:::::((!
.....eeddbbbZYYYYZe)))))));)));)))))))))))))))]])]]]]]]],,::::((([!
......eZbdddbbZZZZd)))))))))))))))))))))))))))]]))]]]]]],:::::(([!
.......edddXeddbbbd))))))))))));)))))))))))))))]]]]]]],,:::::((((!
..........(d]]]ddd;])))))))))))))))))))))))))))]]]]],,,,:::::::(!
..........[]]])))];;))))))))))))))))))))))))))]]]]],,,,:,:::::((!
...........[]]]]));;;))))))))))))))))))))))))]]]],,,,,,:::::::(!
............(]]]]));;;;)))))))))))))])]]))]]]]]],,,,,,::::::(((!
............[]]])])]);;;;)]]]]]]]]]]]]]]]]]]],]],,,,,,:::::::(!
.............[]]])]]]]];;;;]]]]]]]]]]]]]]]]],,,,,,,,,:::::::(!
..............(]]]]]]]]]];;;;]]]]]]]]]]]]]]],,],,,,,,,::::::(!
..............(]]]]]]]])]]];;]]]]]]]]]]]]]]],,,,,,,,:::::::(!
...............[]]]]]]]]]]]]]]]]]]]]]]]]]]]]],,,,,,,:,::::(!
................[],]]]]]]]]]]]]]]]]]]]]]]]],],,,,,,,,::::(!
.................[!]]]]]]]]]]]]]]]]]]]]]]],],,,,,,,,,:::(!
...................[],]]]]]]]]]]]]]]]]]]]],,,,,,,,,::::!!
....................[!]]]]]]]]]]]]]]]]]]]],],,,,,,,,::!
......................[],,:::::::(::::::::(::(:::((:!!
.......................[!:###################;#;;;;[
........................()))))))))))))))]]]])]]]]]]]!
.........................[,:::::::::::(((((((((((((!
..........................[!!!!!!!!!!!!!!!!!!!!!!!!
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {sin, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=(t+20)%64,up=pulse(k,5,18,25,38),tip=pulse(k,25,33,38,50);
    const y=round(20*(1-up)),released=pulse(k,32,42,56,63);
    place(summer);
    place(bowl);
    place(scoop,round(4*released),y-round(24*released),.14*tip-.045*released,58,87);
    if(k>3&&k<59){
     const fall=pulse(k,26,37,58,63),py=k<26?y:round(51*fall-7*sin(fall*pi));
     place(fish,2-round(16*fall),py-1,.17*sin(k*.9),122,57);
    }
    place(rim);
    if(k>36&&k<43)glint(126,105,5-abs(k-40));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldfishscoop_hi;
},
function(){
const quiltwyrm_hi = (() => {
  // 毛糸玉の竜　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "64beff 429dfb 8be4fc 2876df 2754be e6ffff 263a95 202567 161441 9fddff 275c99 213f74 2683c6 152248 63c9f2 bbf6ff 39a7e5 eca02b ffc438 ce771e a95520 ffdc66 843728 532136 c53066 a12252 7b1a46 ff88b4 f7649b fff2ec ffbad1 4e1335 dd427a 965040 ffd895 efb76d fffff4 d48e55 6c3343 b56b46 101124 8984a6 a4afd1 f8fcff 635476 ffffff 100e1c e0ecfc c2d3e9 3e3652 edffff 171c37 ffe8b8 fff5d7".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqr";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const tail = layer(20, 30, 46, `
...............................6
..............................68
....................6........408
....................66......4538
....................616....45968
....................4006..495368
....................699166059468
....................499959950678
....................659001923678
....................459001224678
....................450012236678
....................650022146678
....................650221366768
....................652233466768
....................652144677768
....................650344777788
....................6516447788
....................614646788
....................7866478
...................4507888
..................459348
.................459168
.................450448
................459368
...............4991468
..............4590348
............465901448
...........499991AB8
..........49000CAD68
.........49000CED68
........4000CAED68
.......4900C2ED668
......4000CF2D678
.....4000CF22678
.....490C222D78
....4900A22D668
...6900C222D78
...4900A22AD78
..4900A22AD78
..4900C2GAD68
.4999CF2GAB8
.4900AFEGAD8
.6900A2EGAD8
49990A2EGCD8
69000A2EEGGB
60000A22EGCD
40000A22EGCD
60000H2EEGGGB
60IHIJ2EEGGCD
6000JJJEEGGCD
60000AJKGEGGGB6
60100AGGJGGCAD367
61111BCGGCCCAD111667
711111ACHCAAD1111013666666666666666667
.63111BLJABDD1111111000000000000000001667
.73113IIJHD1111111111111111111110101110017
..613HJKKIJ11111111111111111111111101100117
..7333111JKK31111111111111111111111111111117
...731113333311111111111331111111111111111137
....6113333K333311131111131311111111131333348
....7333333K333333331111313331331111333333448
.....73344JIK333343333333333333333313333333437
......7344KHHM33444433333344333333333334334448
.......78KMNNNN4444444444444444433444444444448
.........7333443344444444464446444466466444468
..........744443444444444644466646666666666668
...........8834444444444464446666666666666668
.............88344434444466446666666666666668
...............888344444466666666666776666678
..................88346446664666666677767778
....................78836666666666677777778
.......................8888467776667777778
...........................88888477778888
................................888888
`);

  const thread = layer(62, 132, 71, `
...............................................................OPPPPQ
..OOOOOP...........................RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSQ
.OTRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPOOPOPOOPPPPPOPTTTTTTTTTTTTTTTTTTTQ
OUUUUUUUUUUUUTUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUURRRRRRRRRRRRRRRRSSSV
OUUURRRRRRUUUURRURRRURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRSSSSSSSSSSSSSSSSWV
PSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWSWWWWWWWWWWWWWWOWOOV
.QWOOOOOOWOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOPPPPPPPPPPPPPPPVVVVVVV
..QVVVVVVWOOOOOOPPOPOPPPOPPOPPPPPPPPPPPPPPPPPPPPPVVVVVVVVVVVVV
.........VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV
`);

  const head = layer(67, 12, 78, `
X..............................................d
.bd.............................................d
.dqbd...........................................ddd
.dYqqbd.........................................drqd
..daqqqbd........................................drqX
..baaqqqqX.......................................dqqqd
..dYaaqqqqdd.....................................drqqqX
...dqaaqqqqrd....................................drqqqc
...bqqaaqqrqqbd..................................brqqYYX
...dYqqaaqqqrqqd.................................brqqYYc
....bqqqaaqqrrqqX................................drrqYYYX
....Xqqqqaaqqqqqqdd..............................drqqqYYc
.....dqqqqaaqqqqqqqX.............................brqqqYYZX
.....dqqqqqaaqqqqqqqd............................drqqYYYbc
......XqqqqqaaqqqJJqYX...........................brqqqYZZX
.......dqqqqqaaqJJqYYYX.........................brrqqYYZZZX
.......XqqqqqqaaJqqqYYYX........................drrqqYYZZbc
........XqqqqqJaaqqqYYYYX.......................drqqqqYZZdc
.........dqqqJJqYaaqYYYYYX......................drqqqYZZbdc
.........dqqJJqqYYaaYYYYYZX6........444466.....brrqqqYYZZbc
..........XJJqqYqqYYaaYJJZZX4444444400000146446drqqqqYYZZbbX
...........XqYqqqqYYYaaJZZZZX00000000100110000166qqqqYYZZbdc
...........6XqYYqYYYYJaaZZZbbX111000001011101011167qqYZZZbdc
............6XqYqYYYJJYYZZZbbc1000000000000001001116qYZZbbdc
............63XYYYYJJYYYZZZbbbX0000000000000000010117YZZZbdc
.............61XYYJJZYZZZZZbbbbX4666666670000001111007ZZZbdc
....7........731cJJYYYZZZZZbbbdXX9900011166700000111117ZbbXc
.....46446....601ccYYYZZZZbbdddXcc3333331113670011010117bbdc
.....71001666691140XYZZZZZbbddXc466688888333336700011018bdc
......61110000011401XYZZZbbbddc76888eefee7888138001EEE117dc
......613110101140111ccZbZbbdc688eeggghgfiee088800EEEEE18dc
.......7331111136011100ccZbdc680eggjjhhhh7ffe000000EEE1117c
........73333344010000063ccc680eghjjjh46j1k67e000001111118c
.........734334401100100746680eegjjjj61jjjkkk8e001101111117
..........78346401011000078800eghhjjj4jjjjjkkke000111111118
............784011001000000000efhhhh601jjjkkkk70001001111117
..............4011100000000000eghhhh611kjkkkkk80111101111138
..............601111000000000eeflhhh61kkkkkkkkke001111111138
..............4011110110000000efllll713kkkkkkk81011111111138
.............41111100001000000eeflll733kkkkkFk801111111111117
.............61111111110000000eeimmml73kkkkkkke11111111111118
.............4111111101EEE1001eeeinmm746kkkkk8e1111111111111166666667
.............611111111EEEEE0110eeeeinn8886k88e111111CACCCCACCCAAACAAAA667
.............6111111111EEE011111eeeeeenee8eee111CCCC222222222222EEEEEGAAA7
.............61131111111110011011eeeeeeeeeee11CC2222222o22222EEEEEEEEGEGCAB
.............6331311111111EEE11111eeeeeeeee11CE22222ooFF2222222EEEEEEEGGGCCB
.............433311111111EEEEE11111111e11111CEE2222FFoFFFF2222E22EEEEoGGGCCAB
.............4443311111111EEE11111111111111C2E222FFFoooooF2222222EEEeeeGGGGCAB
............67888333333111111111EEE1111111C22E222FFFooooFF222222EEEeeeeeGGGCAD
.................78888111111111EEEEE111111C222222FFFoFoFF2222222EEEEeeeGGGGGCD
....................706133111133EEE111111AEE2E22222FFFFFF22222222EEEEEGGGGGCAD
.....................661333133888131313331BEEE222222222222222EE2EEEEEEEGGGCCCD
.....................66133438800A7833333333AEEE222222222222222EEEEEEEGGGGGGCD
.....................64344880000B2F78333333BEE2E222222222EE22EEEEEEEEGGGGGGCD
.....................644880000000AFF27333333AEEEE2EE2E22EEEEEEEEEEEEEGGGGGCD
.....................788000000000CFF2F783433AEEEEEEEEEEEEEEEEEEEEGEGGGGGCGXD
.....................790000000000AFF22228844dAEpppEEEEEEEEEEEEEEEGGGGGGGppp
.....................6900000000AACFF22222E7bYbdppppppEEEEEEEEEGEGGGGGppppp8
.....................69000000000AAFFFF2222bYYqqddEppppppppEGGGGpppppppppdc
.....................699000000000AAAA2222bqYqqqqqdbdbppfffgffippppppYYZbc8
....................6909000000000AFFAAAAdXYqYqqqqqrqqqdbfhhlnbqqqYYYZZZbc
....................6900000000000AFF22222EdYYqqqqqqqqqqqqfhlnqYYYYYZZZbc
....................6900000000000AFFF22222EXXYYqqqqqqYqYqihlnYYYYZYZZbc
....................69000000000AAF2F2F2222EEGXYYYYYYYYYYYYnnYYYYZZZbcc
...................690000000000CAAFF222222GEGGXcYYYYYYYYYYYnYZZZZbcc
...................690000000000CFAAAA2222EEEGGAAXYZZZYZZZZZZbbbccc
...................69000000000CFFF2FAAAAAAAAAAACCXZbbZZZccccccc
..................49009000000CF2FFFF22222EEGGGCCCBXccccc
..................49000000000AF2FF222222EEGGGCCCAADA668
.................49000000000C22AA22F2222EEEGGGGCADAA678
.................6900000000C2222AAF2F222EEEEGGGCAAA678
................49000000000A2222FAAAA22EEEEGGGAAAA4668
...............60000000000C2222222F2AAAAAAAAAAACAD4668
...............4000000000C2222222FF222EEEEGGGGCCAD6668
..............4000000000AEEE22222F2222EEEEGGGGCAD66A68
.............600000000000A2EE22AA22222EEEEGGGGCAD4AA8
.............600000000000AEEEE22AA2222EEEGGGGCCCDAA68
............6000000000000BEE22222AAAAEEEEEGGGCAAAA68
...........400000000000000A2E2222222AAAAAAAAAAAAD468
..........4000000000000000A2E22222222EEEEEGGGCAD468
.........40000000000000000AEE2222222EEEEEEGGGCCD468A
.........60000000000000000BEE22AA2222EEEEEGGGCAD46AA
........6010000000000000011A2E22AA222EEEEGGGCCCD6AA
.......60100000000000111111A22222AAAAEEEEGGGGCAAAA
......601100000010111111111CEE222222AAAAAAAAAAA68
.....4011101111111111111111BEE2E2222E2EEGEGGGCD68
....411111111111111111111111A2EE22222EEEEGGGGCD8
..67733331111111111111111111A2222222EEEEGGGGGCD8
.....78813111111111111111111A2E2E222EEEEGGGGGCD8
........78133111111111111111BEE22EEEEEEEGGGGCD8
..........7881111111111111111A2222EEEEEGGGGGCD8
.............7813111111111111A2E22EEEEEGGGGGCD
...............88811311111111AEE22EEEEEGGGGGCD
..................78813111111BE2EEEEEEEGGCCCCD
.....................781331111A2EEEEGGGGGDDDDD
.......................7881111AEGGGGDDDDD4348
..........................8813BDDDDD13333348
............................7881333133334348
...............................788133333348
..................................881333348
....................................788348
.......................................888
`);

  const yarn = layer(17, 46, 97, `
................................................O
.......................................OOOOPPPORROURRWWOOU
...................................TURORURRRRRRRRRRRRRRRURRSWW
................................URURRRRRRRUTUUUTTUUUUUURSRSWWOTUU
.............................SSSSURRSRUUTURUTUOURRSOWOUUUSOOORUUSOOP
...........................OWWRRRUUUTSRRRSRURUPRRWWWOOURSWOPOUUSOOPORU
.........................OOORRSRTUWWSSSSSSSUROURRWOOOURSWOOOUUUOOPOUUUOO
........................UURRRTUOOPSWWWSWWSWSOURRWOPOURRWPOOUUTWOOORUUWPOP
......................SSRRRUUTUUUROOPPSWWWWWURRSOOOURUSOWORUUWOOPRSURPPPRSU
.....................SRRRUURRRURRRUUUUPPOPPURRSSOWURRSOOPURUUOPPRRUROOWRSUUO
...................OWRRUUUSSSSRRRRRRRRUUTUORRWWPPWURSWWPWRUUOOPPRUUOPPPUSUUPQP
..................OPRRUUOOWWOSSSSSSSRRRSUOTRRWOOOURWWOOOUUUOOOORSUUPOOUSUTPPORW
.................TURUUUOPWOOWWWWWWSSSSRRPUURSWOOURRWOOOURUWOOORRUUWOORRUUPQPRSSU
................RUSUUUUURPPPPWPOOOWRWWSOUURSWOPURRSOOPURUSOOOURUUOOPSRSUUPPRRSUUP
...............SRRUURRRRRUUUROOOOPWOOOOOUURWWOOURRWOPOUUUWOPPURUOOQQRWUUPPPRSUUPQV
..............WRRRTSRSRRRRURRUTUUROOOPOTUUWWOOTRRWOOOTRUWOPOURUWOPPUSUUPPPURSURQVWQ
.............WRRTUWWWSWSSSSRRRSRRRRUUOTUUSWWOTURSOOOURUWOPPURUUOOPURSUPQOUSSUUSQVWOU
............ORRUUOWOWWWSWSSSSSSRRRRRORUURWWOTURSOWOUUUUWOWURRUOOPURSUOOOURRUUOQVOWWUU
...........URRUTOOOPSOOOOOWWWWWSSSWOTUUROWOTUURWWOUURUWOOTRRUWOOURRUUOPRRRSUPPVWOWUUWO
..........RRRUUWTUUWOOPOPWOOOWWWWWWQTURSWOOUURWWOOUUUSOPPTRUUOPPURSUOPPURSUOPVQOOUUWWWW
..........SRUUSSSRSSRUURROOPPWOOOOOTRUSOWOTURSWWOUTUUOOPURRUOOORRSUOWPRRWUUPOVSPPUPOWOW
.........SRUWWWWSWSSRRRRRRUUSPPPOQWTURWWOOUUSWWOOUUUWOOPURUWOOOURUUOPQRSWUPPVRRRUQQOWWOW
........QRRRWOOWWOWWRSSSSRRRRSUTTOTTSSWOPTURSWOOUURSOPPURUUOPPURSUOPPRRSUWPVSSSUURRPQWPWW
........PRRWPPOOOOOWWWWWSSSSSSRRUWUUSWOVOTUSSOVWUUUWOVPUUUPOVPSRUOPVPRRUUPVSSSSUWRRRSPOOW
.......ORROOOOWPWOOOWWOWOWWSWSSSWTURSWOOUTRSWOOUUTOOOPURUWWOOURUUOPPRRSUOPVPWSUSSSSSSSPPOW
......SSRRURUURSPOPPWOOOOWSWWWSOOUURWWQQURSWOVPUURWOVPRUUWOVPRUUOPVPRWUOPVWSQUUWSSRSSURSQOO
......SRRRSRRRSSRUSSOOOOQWOOOWWOPURSRWQPRRSWPVPUUSWOQPUUSOOVPRUWOOVPRUUOOVSSSUQWWSSSSRSSSQS
.....WWRRRSRSSSSSSWSUUURSPOPPWPORURSWOOUTRWWWOUUUWWOORUUWOPPRUTWPPPRRUOOPVRSUSSPQWWSSSSSSSQW
.....WSROWWWSWWWWSSSSRRRRRURROOPUUSWOQPRRSWOVOUUSWOVPRUSOOVQRUWOPVPRURPPVWWUUURSSPPWRSSSWSSQ
....OORRPWOOOOOOWWWWSSSSSWRSSUOURRWWOWUURWWOORUUWOOOUTUOWPOUUSOOPPRUUOQOVWRUSSSRRSSPQSSSSSSRP
....PRSQPQQWPPPPOWOWWWWWWWSSSSQUUSWOVOURSWOVQUUWOOVPRUWOPVPURWOQVPURWQOVPQUWSSSSSSURSQSSSSSRS
....QTRPSSWQVVVVWOPOOOOPORWWWOURRWWPOURSWWOORUUWOOORUUWOPPRUSOPPQRUSOPPVWUUPWSSSSSSSSWPQSSSSS
...PRRSSSRSWOOPPQVVVWPPOOOWOSPURSSOVORSSWOVPRRWOOVPRUWOPVPUUWOPVPUUWOQVSTURSQSWWPSWSSRRSQWSSSS
...RRRSSSWOOPPQQQPPPQVVVVWOOOPRRSWOVORSSWOQOUUSOOVOUSSOOVPUSWOPVPUSOOPVSUSSSSPPWWWSSSSSSSQSSSR
...SRRWWOOQPPPQPPSSSSSSWWQVVORRRWOOPURSWOOWRUSOOPOURSOOPPUUWOPQPUSWOQQVUSSSSSSSPQWWWSSSSSWQWWW
..SRRWOOPOPQQOPSSRWWWWWOPPPQORRWOOVOUSWOOVOUUSOPVPUSWPPVOUSWOQVUUSPQQVUUWWWSSSRSSPQSWSSSSWSQSOS
..WRRWQPQQOPPSSWSWSWOPPPQQQWURSWOOORRSOWPORUROOPPURWOPPPRSWOPQPUSOPPQVUQWWOSWSSSTSSPPSSSRSSSPOW
..WRRPPQPOSSSWWWOPPPQQQQQPPPUROWPVORRWOOVORSWOPVOUSWPPVUTSWPPVUUWOPQVUWSPQWWWWSSSSRSSQWSRSSSSSQ
..PRRPPPWRSWOWWPPPPQQQPPOROUSSWOOPRUSWOPORSSOPPPRSSOPPOUSWPOPUUWWPPQUUSSSSPPWWSUSSSSSSPQSSSSSSS
.ORRPRSSSRWWWWPQQQQVOPRURSWUSSOQVORRWOPVORSWOPVORSWOQVPSWOPQVUSWOPQUUWWSSSSSQWWWSSSWSSSSQWWSRSSS
.RSRPSSWWWOOOPPQQPPPSRSSSOURSWOPORRSOOQORSSOPPPRROOPPQSSWOPQPSWWPQQUWWWSSWSSSPQWWWWSSSSSSQSOWSSS
.SRRRPPWOWPPPPQPPSSSSSSWWORRSOOVPUSSPPVPRWWOQVPSWWOQVPSWOPQVQSWOPQVQOWWWSSSSSSSPQWWWWSSSSSQSWSSS
.WSSRSSOPQPQQPPSRSSWRWOOPORSWOPQORSWOPVORSWOPVPRSOOPVPWWOPQVPSWOQQVSPQSWWWWSSWSSWPQWWSSSSSSQWWSW
.WWSSSSSSOPPPWSSSWSOOPPPOURSOPPORRWOOPORSSOPPORSSOPQORSWPPQOSWWPPQVRSSPQWWWWSSSSSSSPQWWWSSSSPQWW
.OOWWSSRSSSPPSWWWOOPPQPQOURWOPVORRWOPVPRSWPPVORSOPQVOSSOPQVPSWOPQVWSSSSSPQWWWWSSSSSSSQWWWSSSSSQS
.QWOWWWSSSSRSPPPPQPQQQPPURSWOPORUSOOPQRSSOPPWRSSOPQOSSWPQQPSSWPQQVWWWSSSSSPQWWWSSSSSSSPQSWSSSSSQ
.QQVWOWWSSSSSRRSOPQVPPSOUUWOPVPRRSOPVPRSWPPVORSOPQVPRSOQQVPRWOPQVOWWWWSSSSSSQWWWWWWWOSSSQWSSWSSS
.QQOPVWOOWWWSSSRSSOPSROURSWOPORSSWOPORUSOOQORSSOOQPRSSOPQPSSWPQQVWOWWWWSSSSSWPQWWWWWWSSWWQWWWSWS
QQPSSWQVWOWSWWSSSSSSOOPUUSWOVPRRSOPVPRSWOPVPRSWOPVPRSWPPVPSSOOQVOQVWOOOOWWSWSSWOQWWWWSSWSWQWWWWSS
.QPSSSSOPQWOWWWWWWSSSSPPRSWOVOUROOPVPUWWOPVPRSOOPVPSSOPPVPRWOPQVWWOQVWSWWWWWSSSSROQWWWWWSSSQWWWS
.QPSWSSSSOPVWOOWOWSWSSSSOPOPPURSOOPORRWOOPPURWOPPPRSWOPQPRWWOPQVOOOWWQWOPWWWWSSRSSSPQSWWSSWRPQOW
.QPQWWSSSSSOPQOOQOWWWWSSSSPOPURSOWVOUSWOPVPRSWWQVPRSWPQVPRSOPQVOOOOOWWVVWOWSWWWSSRSSSQWWWSWSSSQW
.QPQOWWWWSSSSOOPQWOOWWWWSSRRSPPPOPPURWOQQORRSOPPPRRSOQPPRSSOPQVQQOOPWSOWVVWOOWWWWWSSWWPQWWWSSWWQ
.QPQOOOWWWWSSRRSPPVWOPWWWSRSSRRSPQOUUSOPVPUSSPOVPRSWPQVPRSOPQVWWWQOWOOOWWWQVSOWWSWWWWWSWQWWSSWSW
.QPQPVWOOWWWWSSWSSWQVWOOWWWWSSSSSSPPPOOPPURSOQPORSSOPPPRSSOPQVOWWOPQOOOWWWOOQWOWWWWWWSSWSQWWWWSW
.QPPSPQVWOPWWWWOSSSSWPVWPOOOWWWWSRRRWPPPORUOWPVPRSWPPVPRSWPQVOSOWSWWQOOWOOWWWVVWPOWWWOWWWWQWWWWS
.QQPRSSOPQWOOOWWWWRSSSOPQOOPOOOWWWSSSSRSPOPWOPPRSSWPPORSROPQVOOOWWWOWPQOOOOWWWSQVWOOWWWWWWWQSWWW
.QQPWSSSSOPVOOOWWWWWWSSSPOVQOOOOWWWWSSSSRRSOPVPRSWOPVPUSWOPVQQOOWOOWWWOQOPWWWWOWWVVWWWWWWWOWQQWW
..QOQWWSSWSOOVWOPWWWWWSSSSOOPVVWOPOWWWWWSRSSSPOPWWPPVPRSWPPVWWQOOOOOWSOOQQOOPOOWWSWQWWWOWSWSSSQ
..QPQOWWWSSSSOOPVOOOWOWWWSRRSPPPVVWOOOOWWWWSSRRSOOQPORSSOPQVWOOQQOOOWOOWWWPQWPWWWWWWQWWWWWWWSWS
..QQPOOOWWOWSRSWPPVWOOOWWWSSSRRSPQQQWOPOOOWOWRRSRUSPPQSOOPVWOOWWWQOOOOOWWWWWQOSOOWWWWVWSWWWWWWW
..QQPQOOOOWWSSSSSWQPVOOOPWWWWSSSSSPOPVVWOPOOOWWWWSSUSSPQPPVOOOWWOWPQOWOSWWWOWPQOOOWWWWQOOOOSWWW
...QPQQVOPOWWWWWSSSSPPVOOOOOWWWWWSRRSOPPVQOPPOWWWWWWSSSSPPWOOOOOWWOSQOWOWOOOWWWQOOWOWWWVVWWWWS
...QPPWPPVOOOWWWWWSSRSPPVOPPOOOWWWWSSSRSPPPVVOOWPOWWWWSSRRSPPPOOOWWOWPQOOOOWWWWOQQOOOWWOWVOQQQ
...QQPSSSPQVOOOOOWWWWSSWPQVVOPPOOOWWWSSSSRWPPQVOPPPOOWWWSSSRRWOPQWWWWOWQOSOOWWWWWWVOWWWWWWVQQQ
....QPQSRSWPPQOQPOWWWWWSSSOOPVVOPPOOWWWWSWSSOPOPVVOPPOOWWWWWSSSSWPOPWWOWPQOOOOWWWWOPQOOOSSQQQ
....QPPWWWSSSPOPVOPOOWWWWSSUWOPOVVWOWWOOWWWWSRSWPPPVVOPPOOWWWWSSSSRWPPPPPOQQOOOWOOWSWQOWOWQQQ
....QQPQWWWWSSSWPQVOOOOWWWWWWSRWOPQQOPPOOOWWWWSRRSSPPQVVOPOOOOWOWSSSRSRRWPOPOPOWOWWWWOPQOQQQQ
.....QPPOOWWWWSWWWPPQOPOOWWOWWSSSSPPPVVWPPOOOWWWWSWRRWPPQVOPPWWPOWWOWSSSSRRRRWPPOOQWWOWWVQQQ
.....QQPQOOOOPWWWSSWOQVOOOOOWWOWWSWRWQOPVVOPPOOWWWSSWSWWPOQVVWPPWOOOWWSWWWSSSSRRRRSPPPQWQQQQ
......QPPVOOOOOOWOWWSSPQQSPQOOOWWSWSSRWWPPQVVWOOOOOWOWSSUSWPQQVVWPPPOPOPOWWWWWSRSSWRRROOQQQ
......QQPQQVOPOOPOWWWWSWPPVVWPPOOOWWWSSWRSWPPQVOPOPOOOWWWWSRSOPPQVVVPPPPPOOOOOWWWWWSSSWQQQQ
.......QQPWPQVOPPOOOOWWSSWPPQVVOOPOPOWOWWWWSWPPPVVOPPOWOWSWWSSSSWOOQQVVVVOPPPPOWOOOWWWWQQQ
........QPPOWPOQVOOOWWWWWSSSSPPPVVOWOWOOWWSWWSSWPPQVVOPPOOOWWWWSSRSWQQPPQVVVVVOPPPPOOOQQQ
........QQPQSSSSPQVOOOOWWWWSSRSWPPQVOPPOOOOWOWWSRSWPPQVVOPOOOOOOWWWSRRWSWPOOPQQVVVVOPQQQQ
.........QQPWWWSWWPQVOPOOOOWWWSSSWPPQVVOPPOOPWOWOWSSWSPOQVOPPOOOOSWWWSSRWRRUSSPPPPQQVQQQ
..........QPPWWWWWSWPQVOOPOOOOWWWWSSWPQPVVOPPOOOWWWSWOWWPPQVVOPPOOOOOWWOWWSSWSSRRSSPQQQ
..........QQPOOWWWWSWWPPVOQPOOOOWOWWSRSWPPQVVOPOOOOWOWWWSSWPPQVVOPPPOPOOOWSWOSWSSWSQQQQ
...........QQPQWOOOWSWWWPQVVOPPOOOOOWWOWSSWPQQVOPQOOOWWOSWWSSWPPQVVVOPPPPOPOOOSWWWQQQQ
............QQPQPPPOWWWOWWPPPVVOPPOOOWPOWWWWWPPQVVOPQOOOOWWWSSSSWPPQVVVVVWQPPQOOOQQQQ
.............QQPQOPOOWOWOSSSWPPQVVOPOOOOOOOWWSRWPPQVVWPPOOOWOWWSSSSOQPPPQQVVVVOPQQQQ
..............QQPQVOPPPOOOWWWSSWQQVVOPQPOWOPOWWWSSWPPQVVOPOPOOOOWWWSSSRSWPQPPQQQQQQ
...............QQOQQVOOOOOOOWWWWWWPPPVVOPOPPOOOWWWWSSWPQQVWPPOOOOOOWWSSWSWUUSWQQQQ
................QQPPPQVOPQOPOWOOWWSSWQPQVVOPPOOOPOWWWWWOPPQVVOPQOPOOWOOPOWWSWQQQQ
.................QQPPWOQVOQPOOOOOOWWWSSWPOQVVOPPOOOOOWWWSSWOPQVVOPQPPQOPOOOWQQQQ
..................QQPPQWPPVVOPPPPOOOWWOWWSWPQVVOPQPPOWOOWSWSSWPOQVVVOPPPPOQQQQQ
...................QQQPPOWPPOVVOPQPOOOOWWSWWWOPQVVOPPPPOOOOOWWSWWPOQVVVVVQQQQQ
.....................QQOQQSSWPPQVVPPPPWOOOOWWSSSQPQVVOPQPPOOOOWWSSSWPPPQQQQQ
......................QQQPPQWSWWPQQVOPPPPPWOOWWWRSWPOQVVOPPPPOOOWWWWSQQQQQQ
........................QQPPPQWWWWPPPVVOPPPPOOPWWWWSSOOQQVOPQPPOOOOQQQQQQ
.........................QQQPPPQWWSRWQPQVVPPQPOPOOOWWWWWPPQVVOQQPQQQQQQQ
...........................QQQPPPPQSWSSWQPPVVOPPPPOOOPWWSSWPPQQQQQQQQQ
.............................QQQQPPPPQQWSSWPQVVOQOPPPOOOWWQQQQQQQQQQ
................................QQQQQPPQQQQQQQOQVVOQQQQQQQQQQQQQQ
...................................QQQQQQQQQQQQQQQQQQQQQQQQQQQ
.......................................QQQQQQQQQQQQQQQQQQQ
................................................Q
`);

  const puff = layer(-8, -6, 18, `
........g
.....gmgjggf
....mjjjjjjhf
...gjjjjjjhhli
...gjjjjjhhhlg
...gjjjjjhhggjgf
..ghhjjjhhmjjjhhf
...gjjhhhhmjjjhhn
...ghhhhhgjjjjhlmi
...flhhhllghhhhmn
....illmlmfhlllmn
.....inngnninmnn
........g....n
.......mjf
..g...gjhhn
.gjf...fln
gjhhn...n
.iln
..n
.........l
........lhg
.........f
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const k=(t+24)%60,out=pulse(k,4,20,40,54),sneeze=pulse(k,27,30,32,37);
    const d=round(23*(1-out)),shake=round(4*sin(k*2.1)*sneeze);
    place(tail,-4,-1,-.36*sin(k*pi/15),48,91);
    place(thread,0,0,0,65,136,.25+.75*out,1);
    if(out<.95)place(head,-d,d,0,82,81,.57+.43*out);
    else place(head,0,0,.29*sneeze,94,90);
    place(yarn,shake,0,1.45*out,65,94);
    if(k>29&&k<38)place(puff,133+2*(k-30),81);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quiltwyrm_hi;
},
function(){
const frigatebird_hi = (() => {
  // のど袋のグンカンドリ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "48445a 625e72 202c4b 708daf 526b90 393047 171c37 394f75 2b3b60 101124 292136 1c1729 100e1c a8aac0 807e93 9fc3dd 451d2b ffffff 31c2be 159fa6 0e7d8e 5d597d 0b5b73 f8fcff 777d9e 10415a dbe7f2 f4fffa 423858 23203b b3c8dd 97a5c2 9c1831 c52633 fc5046 e8363b ff795b 6f1232 ffaa85 fff0d5 420f2b e8f1ff".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const bird = layer(22, 21, 128, `
......................................................................AAA5AAA
..................................................................5A550000005AAAA
................................................................55110005555500005A5AA
..............................................................55111002282222655550005AB
.............................................................5E118333333344442225555555B
............................................................5122333333478888747766555555AA
..........................................................A5223333344782699999999966555555A
..........................................................583333334782269000055555555555555B
.........................................................8833333347822691330005555555555555C
........................................................8F3333334782269333000000555555555555B
.......................................................8F333333478882333001999995555555555555B
.......................................................83333334788823311199999999955555555555C
......................................................83344447888882911199999999999555555555A5B
.....................................................2333444788888291111999999G9999555555A5A55C
.....................................................23444478888829111199999GHHGG99955555555555B
....................................................233444782222291111199999GGGGG9995555555555AC
....................................................2344778222229111111I999GGGGGGG9955555A55AAAC
...................................................83344482223229111111IJ999GGGGG9JKL55555A5A5AAB
...................................................23444782233691111111IK999GGGGG9JMNOOOOOLAAAAAC
..................................................A333448222369E1111111JK99999G999JPONNNNNQOOOOLC
..................................................233334822339EE11EE1111KK9999999JP0ONNNNNNNNNNQOOOL
..................................................234447822369EE111111111KJJJ9IJJM0OHRNNNNNNNNNNNNNNOOOL
..................................................334447823391E11111111111KMMKMMP00OHRNNNNN22NNNNNNNNNNNNNOL
..................................................3344488236911EEE11111111111101000OHHNNNNNNNNNNNNNNNNNNNNNNNLL
.................................................23344488339EEEEEE11111111111111100OHHHHHHHHHNNNNNNNNNNNNNNNNNNNOL
.................................................23444788329EEEE11E111111111111000BBBBBBHHHHHHHHHHHNNNNNNNNNNNNNNNNLLL
.................................................24444888229EE1E111E11111111111100OHHHHBBBBBBBBBHHHHHHHHHNNNNNNNNNNNNNLOL
.................................................2477788829EE1E1EE1111111111111000LHQRQRRRRRRRRBBBBBBBRRRRRRRRRNNNNNNNNNNLOL
.................................................24777882291EEE111E11111111111111LSSSSSRQQQQRRRQQRQQQBBBBBBQQRQQQRQRQNNNNNRQS
.................................................2477822269EEEE11E111111111100000CCCCCCSTTTSQQUQQQQQQQQQQQBBBBBBQQQQQQQQQNNNQLS
.................................................247782269EE1EEEEEE111111110CCCCC...........STSTSQUUUQQQQQQQQQQBBBBBQQQQQQQQQQQS
.................................................288822269EEEEE111111111110C.....................STTSTQUUUUQQUQQQUUBBBBQQUQQQQUT
................................................268222269EEEE1E1E1E11111110C..........................STTTSQUUUUQUUUUUBBBBUUUUVT
...............................................5DE6222269EEEEE1111111111110C...............................STTTTUVUVVUUUUUBBBUVT
..............................................5DEEE998299EE1E111EE1111111111B...................................STTTTUVVOVVVVBBT
.............................................5DEEEEEE669EEEEE111111111111111C........................................STTTTVVOBBT
............................................5EEEEEEEEE69EEE1EE1EE111111111111B............................................SOOBLT
...........................................5EEEEEEEEEEEEEEEE1EEEEE11111111110C.............................................SBOLT
.........................................AAEEEEEEEEEEEEEEEE1EEEEE111111111110C.............................................BBLT
........................................5DDEEEEEEEEEEEEEEEEEEE1E11111111111111B............................................BOLT
.......................................5DEEEEEEEEEEEEEEEE1E1E1E111111111111111C............................................LOT
.......................................ADEEEEEEEEEEEEEEEEE1E1E11E11111111111111B...........................................SVT
......................................5DEEEEEEEEEEEEEEEEE1E1EE111EE111111111110C...........................................LT
.....................................5DEEEEEEEEEEEEEEEEEE1EEE1E1111111111111110C...........................................T
....................................5DEEEEEEEEEEEEEEEEE1E1EEEEEE1111111111111001B
...................................5DEEEEEEEEEEEEEEEEEEE1E1E11111111111111111000C
..................................5EEEEEEEEEEEEEEEEEEEEEEE11E11E11111111111100110B
.................................5DEEEEEEEEEEEEEEEEEE1E1EEEEE1E111111111111111000C
................................5EEEEEEEEEEEEEEEEEEE1EE111E1E11111111111111011100C
................................5EEEEEEEEEEEEEEEEEEEEE1EE1E11111111111111111100000B
...............................5EEEEEEEEEEEEEE1EEEEEE1E111E11111111111111110000000C
..............................5EEEEEEEEEEEEEEEEEEE1E111E1111E1111111111111011000000B
.............................5EEEEEEEEEEEEEEEEEE1EEEE111111E11111111111111111000005C
.............................5EEE11EE1EEE1EEEEEE1EEEEE1E111111111111111111111000005C
............................5EE11EEEEE1E11EE1EE111111EE11111111111111111111101000000B
...........................5EE1EE1EEEEEEEEE1EE1EE111E1111111111111111110010000000000C
..........................5E1EEEE111EEEE11EEEEE11E111EE1E1111111111111111111000000000C
..........................5E111E11EEE1EE111EEE1E1111E11111111111111111111100000000005C
.........................5E1111E11EEEEEEE1EE1E1E11EE1E1111111111111111111101000000005C
........................AE11111EEEEEE1EEEE11EEE1E111E11111111111111111001100000000005C
........................AE11E11E111EEE1E11E111111111111111111111111110101100000000005C
.......................5E111111111111EEE111111111111111111111111111101111000000000005C
.......................5E111111E111111EE111111E11111111111111111111110000000000000055C
......................5E11111111111111111E1111111111111111111111110111110000000000505C
.....................AE11111111111111111111111111111111111111111111011100000000000055C
.....................5111111111111111111111111111111111111111111111010000000000005005C
....................A1111111111111111111111111111111111111111111010110000000000000505C
....................5101111111111111111111111111111111111111111111110000000000055505C
...................51011111111111111111111111111111111111111000101000000000000000555C
...................51111111111111111111111111111111111111111100111000000000000005555C
..................A10110111111111111111111111111111111111111001000000000000000000555C
..................51010111111111111111111111111111111110110100110100000000000055555C
.................510000011111111111111111111111111111111101110110000000000005005055C
.................50000100111111111111111111111111111101011000000000000000000005555C
................50000000011110111111111111111111111000110010010000000000000000055AC
................A500000000100001111111110011111011122601100100000000000000005555AC
...............505550000011110110111110111110001102334610000000000000000050055555C
...............50550000000000001010011110111011112332269000000000000000000055555C
..............A055550000000001010000010000000001234233490000000000000000055555AC
..............505555500000000000000010000010001232233226600000000000000005055AC
.............5555555555000000000000010000010002423322334600000000000000555555C
.............A5555555550000000000000000010002232342333226900000000550505555AC
............A55555555505000000000000000000023323423422F34600000055055555555C
.............B55555555555500000000000000002342322342333226900000000555555AC
..............A5555555555500000000000000023223243223422334600500555555555C
..............A555555555550050000000000023232232244223332269005005555555C
...............B555A5A555555000000000002323233243224342233460050555555CC
................A5555555555505000000002423232232244222333477905555555C
................BA5A5A55A555555550050242223232233224444478829555555CC
.................B55AAAA66666666666222224223233223347788222695555AC
..................A555556666666666222422242232233478882666695555CC
..................AA5A5A26666666666222272242233477826666999555AC
..................5B5AAA666926266622222222234478222299995555AAC
..................5DAAAA66666662666222224778226699995555555ACC
.................AEEBCCA6996662662226248266699995555555555AC
.................5EE111BCABA69999977882699995555555555555AC
................AEEEE1144BCCCAABAA999999555555555555555ACC
................5EEE11445A5ACCCCCABBBA5A555A5555555555AC
...............5EE11144AAAAAC2344BCCCABAAAA5AAAA5A55AAC
..............AEEE1144AAAABC.23344447CCCCAAAAA5AA5AACC
..............AEE1104AAAABCC2334444447777CCCCABABAAC
.............5EE1E144AAABC..234334447777789..CCCCCC
.............5DEE144AAABC...234444477777889
............ADEE144AAABC....23444447777789
............ADEE44AAABC....234444477777789
...........5DEE14AAABC.....234444477777789
...........ADEE44AABC......24444477777789
..........ADEE445ABC......23444447777789
.........ADDE445AAC.......2344444777789
.........ADEE455AC........244447777789
........5DEE445AC.........24444777789
........5D144AAC.........244747777789
.......5EE44AAC..........24444794779
.......5E44BCC...........244479.679
......AE14AC............244449.279
......AE5BC.............647489.69
.....5E5BC..............27449.279
....AE0BC...............2449..69
....A5BC...............24449..9
...A0AC................6749..9
...A5C.................689
..A5C.................279
..BC..................679
.AC...................69
.B....................9
B....................29
.....................9
`);

  const pouch = layer(75, 47, 65, `
.............W
.............WXXXXXXXXXW
............XYYYYYYYYYYYXXXXW
...........XYYZWZZYZYYYYaaaaYXXWW
...........XYYZWXXXXXXXWWYYYYaaaYXXW
..........XYZZXYYYYYYYaYYWXXWYYYaaaYWXW
..........XYZXYZYYYYYYYYYaaaYWXWYYYYaaYWXW
.........XYYXYZYYYYYYYYYYaaaaaaYWXbYYYYaaYWW
........XYZXYZYYYaaaaaYYaYaaYYaYaaYWXWYYYYYYXW
........WYXYYYYYYaaaaaaYYaaaaYYYYYYaaYWbYYYYYYWWW
.......XYXYYYYYaaaaaaaaaaaaaaYYYYaYYYYYYWbYYYYYYZb
.......XXYYYaYaaaaaaaaaaaaaaaaaaaYaYYYYYYYWWYYYYZYW
......XYXaYaaaaaaaaaaaaaaaaaaaaYYaaYYYYYYYYYbYYYYZZWb
......XXaYYYaaaaaaaccaacccccccccccaaaYYYYYYZYWbYYZZZZb
.....XXYYYYaaaaaccccccccaaaaaaaaaaaYaYYYYYYYYZZbYZYZYZb
.....XYYYaaaaacaccccccccccaaaaaaaYaYaYYYYYaYYZYZWYYZZZZb
....XYYYYaaaacacccccccccccaaaaaaYaYaYYYYYYYYYYZZZWbYYZZZW
...XYYYaYaaaaacdcdddddddcccaaaaaaYYaaYYYYYYYYYaYZZZbYZZZZb
..XYZYYaaaaaaccadddccdddcccaaacaaaYaaccYZYYYYYYZZZZZbZZZZe
.XYZYYaYaaaacadcdcccdcddccccaaaaaaaaYYcccYaYYYYYZZZZZbZZZZb
XYYZYYYaaaYaaaccdcddddddccccaaaaaaaaaYYYcccYYYYZZZZZZeZZZZZb
.WYYYYaaaaaaacccdddddddddcccaaaaaaYYYaYYYYccYYYYZZZZZZbZZZXZb
.WYYYYaaaaaaaccccdddddddccacaaacaYaaYYYYYYYYYYYZZZZZZZXbZZZXe
.WYYYaaaaaaaaacdcdddddddccccaaaaaaaYaYYYYYZYYYZZZZZZZZXbZZZZXb
.XYYYaaaaaacaaacccdddccdccaaaaaaacaaYYYYYYYYYYZZZZZZZZXXbZZXZb
.bYYYaaaaaaaaaaccccccccccaaaaaaaYaaaYYaYYYYYYYYYZZZZZZXXeZZZXXb
..WaYaaaaaaaaaaccccccccacaaaaYaaaYaaaYYYYYYYYZZZZZZZZZXXXbZXZXe
.XXaYaYYaaaaaaaaccccccccaaaaaaaaYaaaaYYYYYaYYYYZZZZZZZZXXeZXZXe
.XWaYaYYYaYaaaaaaaaYacaaaaaaaYYaaaYYYYYYYZYYYZYYYZZZZXXXXXbXXXXb
.WWYaYaaaaaaaaaaaaaaaaaaaacaaacaaaYaYYYYYZYYZYYZZZZZZZXXXWeZXXWe
.XbYaaYaYaaaaaaaaaaaYaaaaaaaaaaaYaYYYYZYYYYYYYZZZZZZZXZXXWeZXXXe
.XYWaYaYcYaaaaaYaaaaacaaaaaaaaaaZaYYaYYYYYZYYYYYZZZYZXXXXWeXXXWe
.WaWaaYaaaaaaaaYaaaaaaaaaaaaaYYcYaYYYYYYYYYYYZZZZZXZZZXXXWeZXXXXb
.XYXaYYYaYaaaaaaaaaaaYaaaaaaaZYaYZYYYZYaYYYYYYZXZZZYZXXXXWeXXXXWe
XYYWaYYYaaaYaYYaaaaaaaaYYYYaaaccaYYYYYYYYYYYYZZZZZZZXXXXXWeXXXXWe
.WYbaYYYYYYYaaaYaaaaaaaaaYYYaYYYYYYYYYYYYYZYZZZZZZZZXXXXXWeXXXXWe
.XYYaaYYYYYaaaaaYYaaaaaaaZaYYYYYYaYYYYYYYYXZXZZZZZZZXXXXWWeXXXXWe
.XYYaaYYYYaYYYaaaaaYaYYYaYaaaYaYYYYYZYYYYYYZZZYZZYZZXXXXXXeXXXXWe
.WYYaaYYYYYYaaYYaaYYaaaaaaaYYaYYYYYYYYYZZYZYYZZZZZZXZZXXXXeXXXXWe
.XYYaaYYYYYYZaYaYYZYYYaYYaYaYYYYYYYYYYYcYZZZZZZZZZZZXXXXWXeXXXWWe
.WZZbaYYYYaYYYaaaYYYYYZYYYYYYYYYYYYYYYYYZYZZZZZZZZXXXXXXXeXXXWWe
.bZYYaYYYYYYYYYYYYYYYYYYYYYYYYaYYYZYZZYaYZZZZZZZZZZXXXXXXeXXXXWe
..WYZaYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZYZZZYZZZZZXZXXXXXXeXXXXXWe
..WYZaaYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZZZZZZZZYZZXXXXXWXeXXXXWWe
..WZZbaZYYYYZYYYYYYYYYYYYYYYYYYYYZZYYZZZZZZZZZZZXXXZZXZXeXXXWWe
..bZZZaYYYYYYYYYYYYYYYYYYZYYYYYYYYZZZZZZZZZZZXZZXXXXXXXeXXXXWWe
...WYZaaZYYYYYYYYYYYaYYaZYZYYYYZYYZZZXZZZZXZZXZXXXXXXZXeXXXXWWe
...XZZbaZZWZYYYYYYYYYYYYYYYYZZYZZZZYZZZZYZZZZXZXXXXXYXeXXXXWWe
...bZZZaaZWWYZZYYYYYYYYYYYZZZZYZZZYZZZZZZXZZXXXXXXXWZXWXXXXWbe
....WZZWXZZWZZYZYZYYYYYZYZZZYXZZZZZZZZZZZZXZXXXXXXWZXXWXXWWWe
....WZZbZZZZWZZYYZZZZZYZYZZZZZZZZZZZZZZZWZXXXXXXXWZXWWXXXWWWe
....bZZZbZXZWWZZZZZXZZZZZZZZZZZZZZZZZZZZXXXXZXXXZZXWWXXXWWWe
.....WZZZWZZZWWZZZZZXZZZZZZZZZZZZZZZZZXXXXXXXXXWXXWWXXXWWWbe
.....WXXZWZZZZbWZZZZZZZZZZZZYZZZZZZXYXXXXXXXXXXZXWWeXXXWWWe
......bZZZbXXZZWWZYZZZXZZZZZZZZYZZZZXXXXXXXXXWXZWWeWXXWWbe
.......WXXZbXXXZWWWWWZZZZZZZZXZXXZZXXWXXXXXXZXXWWeZXWWbbe
.......bXXZXbXXXXWbXWWWWWXZXXZXXXWXXXXXXWXXZZXXWeXXXXWWe
........bXWZXbXWXXbWXXXXXWWWWWXXXXXXZXWXWXXZXWeeXZWXWWbe
.........bXXXXeeXXXXWWXXXWXXXWWWXZXXXXWZXWXXWeXXXWWWWee
..........bXXXXXeeXXXXWWWXXXXXXXXXXWWZXZXWWeeXXXXWWWe
...........bWWXXXXbeXWWWWWWWWWXXXWXWWWWWWeeXXXWWWWWe
............beXXXXXXbeeeXWWWWWWWWWWWWWeeeXXXWWWWbee
..............bXWXXXXXXXbeeeeeeeeeeeeeXXXXXWWWbbe
...............beWWXXXXXXXXXXXXXXXXXXXXWXWWWWbee
.................beeXWWXXXXXXXXXXXXXXXWXWWWeee
....................eeeWWWWWWWWXXXWWWWWWeee
.......................beeeeeeeWWWeeeeee
...............................eee
`);

  const wing = layer(19, 57, 63, `
.............................................A55AAAAAA
.........................................55AA550000005A5AB
.......................................555A51110005555505CA
.....................................A5D5EEE11110000555555BAB
...................................55D55E226111101000555555BC
..................................5DD5EE8F34613310000055555CC
.................................5D55EE2F334333611100005555AB
...............................55D5EEE2343332F3461110000555ACB
..............................5DD5EEE834333233347226000055AAAB
.............................5DD5EEE2333882F43782F346000055AAC
............................5fD5DEE3337822344782F3447226005AAC
...........................5fD5DEE3334828347822F44772F349555AC
..........................5fD5DEE3334828347822344722F3477226AC
.........................5fDADEE3334822347222343323334782F346C
........................5fDD5EE3334722348224443383447722334776B
.......................5ffD5DE33347223472234733234488233447889C
......................5DfD5E3333482234722347332347822344778829C
......................5DD5D33237862F47223373323488623478822295C
.....................5fD5E33248662348223373323482224788262995AC
....................5fDD5332726923786333782234822334822699CAAAC
...................5DDD53328299237663348223378223478266905C5AC
..................5DEEA332869E24893347269238228F488669905C55AC
..................5DEDA27899E27233328669837692F486299005C955AC
.................5DEE52729E1272331286998386923722990005C7795AC
.................ADE527991E28233E286912489923769900005C7789AAC
................5DEE29911127991128291272692486900005CC78829AAC
...............5EEE69111127911128991286992486910005C478829AAC
...............ADE2911C129911128911272912489900005C4788829ABC
..............AEE69CCCE2911116991127291128691100CC4772229AABC
..............5DEACEEE2911112911128991128990000C244722229ABC
.............5DEEEEEE691111291111691112890000CC244782269AABC
............5DDEEEEE510100691111691112891000C1724772269AABC
............ADEEEEE50000069101129100889050CC17244772669AAAC
...........5DEEEEE5000000000002900028905CCA11763477669AABC
..........5DEDEEE555550000000690000690CC78A1723477669AAAAC
..........ADEDDE55555000000000000029CC377AE7764772269AAAC
.........5DDDDE55AAAA55505000000569C56748A7752372269A5AC
.........5fDDDBBBCCCCCC550550555CC102777AE70237726955AC
........5fDDEED24779A17A55555CCC715A7748A7152778269A5AC
.......5DDDDED24779A17A5AAACCA1775B2747A7702377269AAAC
.......ADDDDD24779A177AACCC9AE77A2274827705274869A5AC
......5DDDDD24779A177ABC779A177B247786A710A777869AAC
.....5DDEEE24779A177C24779A177C237726A715A774869BCC
AAAAADEEEE24779A177C24776A177C24779AA77AB2748269C
.AEEDEEEE27779A177C24779A177C24779A177AB2778269C
.A111EEE2777EA077C27779A177C24779A177B22772669C
.A1111E2877EA077127779A177C24779A177C24776699
.AE11128770A07C027795A077C27779A177C2477999C
.A11128775A575027795A77CA27779A077C247799C
.A11299AAA57502775AA77C52779AA077C247799C
.5E29AAAACC5028705A77AA2779AA77CA24779
5E29BAABCAA529915AC7AA277AAA77CA27799
A29BBBBCBA569000ACAAA299AAA77AB2779
69CCCBCCC590000BCAAA29AAABCCAA277
....B...29110ACAAAA69AAAACAC2699
........9E11ACAAA29AAAABCCC289
.......5E115CAAA69BBBACCC.699
......5E155BBABBAABBBCC..69
.....A05BBBBBBBBBBBCC...69
....BBCCCCCCCCCCCCC
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {sin, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const swell=pulse(t,3,23,33,50),tremble=pulse(t,16,22,36,41);
    place(bird);
    place(pouch,0,0,0,98,48,.36+.64*swell,.32+.68*swell);
    place(wing,0,0,sin(t*pi/2)*.16*tremble,72,66);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frigatebird_hi;
},
function(){
const greatscythe_hi = (() => {
  // 星刈りの大鎌　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "a95520 843728 fff29a ce771e 532136 ffffe3 eca02b ffdc66 ffc438 ffffff 777d9e 5d597d b3c8dd 202c4b dbe7f2 f4fffa 2b3b60 708daf 5e2c94 9fc3dd ce9bff 7c3ec0 422162 526b90 b479f7 9458e5 8984a6 fdf8ff 171c37 a4afd1 635476 25163f f8fcff 97a5c2 394f75 101124 423858 e0ecfc c2d3e9 3e3652 23203b eac9ff".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const starlet = layer(77, 64, 45, `
.......................0
......................01
......................021
.....................3231
.....................3314
....................055061
....................335701
...................35357131
...................03552204
..................353552214
..................3355527201
.................35355522211
.................065555222701
................3355555222714
..........33333353555552227181
0003333333556333355555522277000300001
.0833333633322522559955222277703033060000000
..1855555555555555955552722277272778330300304
...18072555555555555555727277777778877866444
....18072222555555555552777777777778666444
.....181222222255555555722277777766668444
......1802222222222555522777776666668414
.......16022222222222772777666666688414
........160722227272227766666666688414
.........1802722277722777666666688414
..........16172777227777776666688444
...........02327777777777766666844
...........0327777777777777666644
...........03277777777777786666131
...........03277777777777777666814
...........03777777777777888866644
..........373777777777778888866644
..........037878777778888888886614
..........037888888884188888886614
..........0388888884444148688666631
.........373888664444..441466663614
.........0388664444......1314666614
.........00664444.........143163344
.........304404.............4411014
........081144................40144
........0344...................44061
........14.......................444
...................................4
`);

  const scythe = layer(21, 14, 123, `
...........................................................0
...........................................................030
.....................................................AAAB..35700................0
.....................................................A99CBD0525830AB..........301
.....................................................A9EEFD352725800GGDB....33524
....................................................A99EEE355227702800HGGG3355564
....................................................A9EEEC05333332033003032555734
....................................................A9FEC333555552555260015557634B
...................................................A99FE3555522222778882281528634DGD
...................................................A9FE3555552222I778868787176634JJHDD
..................................................A993325555KIILLKILIIM8877701304NHHHHGD
...........................................0......A9E355555LKKKKKOKKOOPM877284304H500HHHDD
............................................333330A932225LLKKKKQKKKOOOOPLI2866104N374NHHHHDB
............................................372228032225LKKRRRKQKKKOOOOPOPM666614N144NNNHNNDS
............................................16888237225LKKKRRRKKQKKKKOOOOPPM66661NNNNNNNNNHHNSB
.............................................0787732725IKKKRRRT9UKKKKKOOOPPV66304NNNNNNNNNNHNNSB
.............................................078773222LKKKKKKT999QKKKKOOPPPPM3304NNNNNNNNNNNNNNDS
.............................................06873722LKKKKKKKT99WUKKKKKOOPPPLM3331XXNNNNNNNNNNHHNS
..............................................0570272IKOKKKTK9999WTQKKKOPPPPLV3004NXXYNNNNNNNNNNNNSB
..............................................3273522LKKKTT999999WWWTQKOOOPPLV0014QZNXXYNNNNNNNNNNNSa
..............................................1870522LKTQ9W99999WWWWbcUUOPPPLV0114bTUZYXXYNNNNNNNNNNSB
..............................................A053525IKKKUUWWW9WWWbbddKOOPPPLV00141bbQQZYXXYNNNNN531NSa
..............................................A00752IOOOKKKUUWWWWbddKKKPPPPLLIV10049WbWQUZXXXNNNN084NNSa
.............................................AF050522IKOKKKKKTWWbdKKKKKPPPPLLV1114319bbbbQUZXXXYY144NNYSB
.............................................A9170522LOOOKKKKUbbbdKKKKPOPPPLIV100433199WbbbUSYXXYYYYYYYZCa
............................................BFCC10527IOOOKKKKKQcUKKKKKPPPPLLIV10040349999bbbUSZXXYYYYYYYSCa
.............................................aXCX0277IOOOOKKKKUcdKKKKOPPPPLLIV100403619999bbbQQSXXGYYYYYYSe
..............................................BCX1778MPOOOOOKKKUKKKOOPPPLLLLLV10040364999999bbbQZXXYYYYYYYSa
..............................................BXXX0578MPPOOOOOOKOPPPPPPPPLLLV10041033619999999bbUEXXGGYYYYZXa
...............................................BXX02888IPPOPPOPOPPPPPPPLLLLV11004110334499999bbbbUEXXYYYYYYSXa
...............................................BXX08666MPPPPPPPPPPPPPPLLLLLV1003410004999999bbbbbbUEXXYYYYYYSe
................................................BXX16668MLLPPPPPPPPLLLLLLLV110041114499999999bbbbbbUCXXYYYGYZXa
................................................BXXX16830MVLLLLPPLLLLLLLVV4100444149999999bbb99bbbbbUEXSGGGY500a
...............................................33355L060333MLILLLLLLLLLV14111444449999999bWbbW99bbbbbUXXZZYY084e
...............................................0522551433333MVVVVIVVVVV14411444499999999bbbbbbb99bbbbbUXXASG144Xa
...............................................328855551333666330V1001111114444999999999bbbWbbbb99bbbbbUXXXSGGYSXa
...............................................066778228133366300000114441444W999999999Wbbbbbbbbb99bbbbbUXXXZGGZAe
...............................................11866888771448300001114444444W999999999bWWWbbbbbbbb99bbbbdAXXXZGYZXa
.................................................11633863057144440444441444WWWW999999WWWWWbbbbbbbbb99bbccUAXXAZGZAe
................................................LfK146003027760014111144EE999WWW9999WbWbWbbbbbbbbbbb9bbbccUXXXAZGSXa
................................................LfffO14031877300111144EEEFFF999WW99WbWbWbbbWbbbbbbbbb9bbccdAAXAAZZAe
...............................................IfKfOPPL1481583011444EEEEEEFF99999WWWWbWWWbWbbbbbbbbbb99bcccUAXAAASSAa
..............................................ILfffOPLLLI10530144784aCCEEEFF9999999WbWbbbWbbbbbbbbbbbb99c9ccdAAAAAZAe
..............................................LfKfOOLLLIVM0604416634.aeECEEF99999999bWbWbbbbbbbbbbbbbbc999ccdAAAAAAAAa
.............................................IfKffKPLLLIVI1444433304...aaEEFF99999F999bbWbbbbbbbbbbbbcc9999ccUAAAABBBe
.............................................LfffKPLLLIVIMMMVV.44444.....aeF999999FFE99WWbbbbbbbbbbbbb99999ccdAAAABBae
............................................LfKfKOPLLIIVMMMVV..............aFF999FFFFF99bbbbbbbbbbbbc9999999ccUAAABBBAa
...........................................IIfffOPLLLIVIMMMVV...............ae999FFFEFFE99bbbbbbbbbc999999999cdAABBBBae
.........................................IILRKfKOPLLIVMMMMVV..................aa99FFEFEEE99bbbbbbbb999999999cccdBBBBBae
..........................................IIfffKPLLLIVIIMVV.....................aFEFEEEEEF99bbbbbb9999999999TccdABBBBBAa
..........................................LIIfKOPLLIVIMMMMV......................aaFEEEEEEEE9bbbb999999999c9cTTTdBBBBBBe
.........................................IfffIIPLLLIVIMMVV.........................aECEEEEEEE9bb999999999ccT9TTTdBBBXBae
.........................................LfffKIILLIVIIIMMV..........................aaEEEEEEEE9999999999cccT9TTTTUBBXBBAa
........................................LRffKOPPIIVIIIIMV.............................aEEEEEEC999999999ccccc99TTQdBBXBBBe
.......................................LRfffKOPPLIIIIMMMV..............................BEEEEE999999999ccccccc9TTQdaaBXBBe
.....................................IIIRffKOPPPLVIIIMMV................................aEEEEC9999999cccccccT99TTQdaBXBBe
.................................33355IIfffKPPLLLVIIIIV..................................aECCCC99999ccccccTTTT9TTQdBBXBBe
.................................3522555IfKOPPPIVIIIIII...................................aeECCC9999cccccccTTT99TQdBBXAAXe
.................................328855555IPPLLVIIIIMV......................................aCCCC9X9acccccTcTTT9QQdBBXAAAe
.................................06677825855PPLVIIIIMV.......................................aCCXXAA9ccccTcTTTT9TQQUBXXABe
.................................04866888276555IIIIMV.........................................aCCXXA99cccTTTTTT99QQdBBXAAe
...................................14633863827555IMV...........................................BCXXAA9acTTTTTTTQ9QUdBBXAAe
.................................IILf1460036852655MV...........................................aCXAAAA9TTcTTTTTT9QUdBAXAAe
..................................IIKfK1403688677601............................................aXAAAA9accTTTTTQQ9QQUAXXAe
.................................IKIIfOPP1486366688601...........................................aXAAAA9aTTTTQTQQ9QUdXXXXCa
.................................IfKfIIPPLL14300333784............................................aAAAA99TTTTTTQQ9QddXXXXXe
................................LKKffOIILLLVI143103634.............................................aAAAA9aTTTTTQQ99ddAXXXAe
................................LKKfOPLLIIVIIII4433304..............................................BAAA99aTTTQQQU9ddAXXXAe
...............................IKKffOLLLLIIIIIMV.44444..............................................aAAAA9eTTQQQQU9ddAXXXAe
.............................IILfKfOPLLLIVIIIMMV.....................................................aAAA9AaTQQQQU99dAXXXAe
..............................IIKfOPLLLIVMIMIIV.......................................................BAAA9aQQQUUUd9dAXXXAe
.............................IKIIfOPLLIIVMIMMII.......................................................aAAA9AaQQUUUU9dAXXAAe
.............................IKOfIILLLIVMMMMMV.........................................................BAA9BeQQUUddddXXXAAe
............................IKKffPIIIIIVMMMMV..........................................................aAAA9eQQUdUUddXXAAAe
............................LKOfOPLLIIVMMMMMV...........................................................BAA9CaUUUUdddAXAABe
...........................LfKffPLLIMIIMMMVV............................................................aAA9CeUUUddddAXABBe
.........................IIKKKfOLLIIIVMIIMMV.............................................................BA99XaddddddAXABe
..........................IIKfOPLIIIVMMMIIV..............................................................aAA9XeUdddddXXABe
.........................LKIIfOLLIIMVMMMVII...............................................................BA9AeUdddddXXABe
.........................LfKfIILLIMVMMMMVV................................................................aA9XXaQddddAXABe
........................LfKffPIIIIVMMMMVV..................................................................B99AedddddAAABe
.......................LKKKfOPLLIIVMMMVVV..................................................................BX9AeEUdddAAABe
.......................LfKfKPLIIIIIMMVVV...................................................................aX9XXaUdddAAABe
.....................IIfKKfOLLIIIVMIIVV.....................................................................B9XAeUdddABBae
......................IIKfOPLLIMVMMVIIV.....................................................................BXXAeEUddBBBae
.....................LfIIfOPLIIVMMMMVII.....................................................................aXXXXaUdAABae
....................IffKfIILLIIVMMMMVV.......................................................................aXXAeddAABBe
....................LfKffOIILIVMMMMVV........................................................................BCXAeCUABBae
...................LfKKfOPLLIIVMMMMVV........................................................................BCXAeCdBBBae
...................LfKffPLLLIIIMMMVV.........................................................................BXXAAeABBae
.................IIfKffOPLLIVIMIIVV.........................................................................XeXXBeCABBae
............33355IIIKfKOPLLIVMIMIIV.........................................................................X.aXAeCBBaae
............3522555IIfOPPLIVIMMMVII.........................................................................X.aXBeXBBae
............028855555IIPLLIVMIMMMV..........................................................................X.BXeCABBae
............06677822855ILIVIIIMVV...........................................................................X.BAeCBaaae
............11866888776555VIMMMV............................................................................X.aAeXBaae
..............14636663827555IMMV...........................................................................X..aeEABae
..............Lf1460036852855MV............................................................................X..a9XBaae
.............IKKOf1403678672601............................................................................X..a9XBae
.............IKKffPL1483366687601..........................................................................X..e9Aae
............IKKOfPLLLL44300333884..........................................................................X..9aBe
......33355LKKKffLLLLIVI143103634..........................................................................X..9ae
......3502555OOfPLLIIVIIIM1433304.............................................................................9e
......020055555PLLLIIVMIMMMV44444
......33523022855LIIVIIMMMV
......03555830776555VMMMMMV
......3552722613827555MMVV
......05277783600822855VV
.....35522786375701677601
.....3522206388755816688601
....35533373307277660133784
....35372787781776678314634
....33222777888163630143304
...332755277786610004444444
...0377252788886401114
..3537777578888340144
..308777787888660414
.0550787788886634114
.357088888886663414
028816888886666044
.16661666666630444
..16861633630044V
...06304443444VV
...160100344VV
....100044
.....144
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const cut=pulse(t,10,21,28,44),shrink=pulse(t,16,22,42,52);
    place(starlet,round(9*cut),0,0,99,87,1-shrink);
    place(scythe,8*cut,6*cut,.38*cut,63,75);
    if(t>18&&t<35){
     const age=t-19;
     for(const [u,v] of [[1,-1],[0,1],[-1,-1],[1,.4],[-1,.3]])glint(99+round(2.25*u*age),89+round(2.25*v*age),age<8?4:2);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return greatscythe_hi;
},
function(){
const peachbun_hi = (() => {
  // 桃の中華まん　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "f9c376 ffdc9a 451d2b 863e29 a3502a c17136 652d2b 271226 aa5228 c07033 fff4c4 eca455 512032 803428 d88d42 e2984c dd476a ffd6d0 b73558 8984a6 ffaeb7 ff8e9f a4afd1 f66385 541842 c2d3e9 862050 e0ecfc 635476 ffffff f8fcff 3e3652 124337 32883c 21643b 50ae3c 7bce43 a6e958 d5f97a 102636 fff3c3 9a4126 72302b ef9b43 481929 f5bf71 ffe8ad".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const steamer = layer(16, 76, 129, `
................................................................8
.............................................999999999998999999918989999989999999998
......................................9999999AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1110E8899988
................................999999AAAAAAAAAAA111111111111111101111000000000BBBEB111110E899998
............................9999AAAAAAAAAAAAAAAA1111111111111111601111000000BBBBBBBEBBBBBB01AAAA0888D
........................99991AAAA111AAAAAAAAA6666666666666666666F6666626666266662622BBBB0B0001101AAA0889D
.....................9991AAAA111AAAAA66666666FFFFFFFFFFFFFFFFFFF5F5FF55F5555555555542666666211111111AAAA089D
..................9990AA1001111166666FFFFFFFFFF55555F5555555555555555555555555555444555554442666211111101AAB888
...............9990AA10011166663FFFFFF555555555F555555555555555555555555555555554444444444444444326622100000A1B89D
.............990111001016665F5FF555555F55555555F55555555555555555555555555555455554444444444444334444366200BBB011B88
...........990A10000066655F555555555555555555555555555555555555555555555555555544544444444444443433333333262BBBBB01E88
.........990A1000066655F555555555555555555555555555555555555555555555555555554444444444444444443333333333336622BBBB01E88
.......990A1000666555555555555555555555555555555555555555555555555555555555554444444444444443433333333336636336662BBB01E8D
......90A10006655554545555555555555555555555555555555555555555555555555555555545544444444443444333333333636666636622BBB00ED
.....9110000655444455555555555555555555555555555555555555555555555555555455545544444444444434433333333366666666666667BBEEEED
....9110006654445445444555555555555555555555555555555555555555555555554555554544444444444443433333333336636666666662222E9999D
...90100035544445444445555555555555555555555555555555555555555555555555555554444444444444444433333333366666666666222222799999D
..9010006444444444544445555555555555555555555555555555555555555555555554545454444444444444343333333333336366666662222222299999D
..9A00064444444444555545555555555555555555555555555555555555555555545545444444444444444444333333333336336366666662222222729999C
.901006444444444444544545555545555555555555555555555555555555555555555554454544444444444444333333333363366666666222222272778999D
.8A0006444444444444444445555545555555555555555555555555555555555555555454444444444444444344333333333363666666666622222227779898C
.9A0006444444444444455454455544555545555555555555555555555555555554555545454444444444443444343333333366666666626262222277778998C
80100233444444444444444444444444444444444454554454455444454554444444444444444444433333333333333363666666666622222222727777778999C
.8A0006443333343434333334444444444444444444444444444444444444444444444434434333333333333363663666666626222222222227777777778888C
.810006333333333344433444444444444444444444444444444444444444444443444433343333333333333363663666666626222222222227777777778898C
.8B0002333333333343434344434434444444444444444444444444444444444444444334333333333333333366663666666666622222222227777777778899C
..800B073333333433333334443444444444444444444444444444444444444334433443333333333333333363666366666626622222222772777777778998C
..D0BBBB7333333333333434444443444444444444444444444444444443444444434433333333333333333333666666666666222222222277777777788999C
..9DBBBBB23333333333334343444333444344444444444444444444443444443334334333333333333333336366666666662262222222222777777799998CC
..80DBBBBE773333333334333334443444343444444444444444444444343433434333333333333333363336666666666666226222222272277777799998CDC
..900DBBEEEE736333333333434334334434444344434444444433343443443433433333333333333333636636666666666622222222222277777889998C8DC
..9000DE9EEE97733633333333333444434444434443444343444343444444333333333333333333333633336666666666622262222222277777889989C88DC
..900BBDCE99EE9777363333333433343443444443443444433434444444334434333333333333333363633366666666666622622222777777899988CC888DC
..90BBBB0DCE99EE997773363333433433333434434444444344434434443433333333333333333333633636666666666666222227777778988989CC88888DC
..90BBB000BDCE999999977733633334444344343443444434434444443334333333333333333333333633366666666666262222777788899988CC9988888DC
..90BB0000000DCE98999999777433333433334444434334444344434444334333333333333333333666666366666666622222777888898889CC988888888DC
..90BBBB00B0000DCCE98999988777774333333434433443433434333343333333333333333333333363666666662222277777888888888CCC99988888888DC
..90BBBB000000B000DCC98888888DDD77777433333334433334433343333333333333333333333633336666662677777DDDD8888888CCC99998888888888DC
..9BBBBBBB00B0B00B000DCC9DDD88DD88DD87777777743333333333333333333633336366666666666677777777DDDDDD8DD8888CCCE9999999888888888DC
..8BBBBBBBBBB0B000000000DCCC8DDD888889999999E777777777777777777737777777777777777777DDDDDCCDDDDDDDDD8CCCCEEEE999989988888888DC
...80BBBBBBB0BBB000000000000DCCC98D888999999EEEE99999998888888887D888888888888DDDDDCDDDDDDCCDDDDDCCCCEEBEEEE9999999999888888DC
...90BBBB9BB00B0B000000000000000DCCCCCE999999EE999999988888888888D88888888888DDDDDDCCCCCCCCCCCCCCBBBBEEEEEE99999998989888888DC
...90BBBB9B0BB000000000000000000011010DCCCCCCB9998888888DDDDDDDD8DDDDDDDDDDDDDDCCCCCCCCCCCCBBBBBBBBBBEEEEE999999999889888888DC
...90BBBB9B0BB0000000000000000000000100100111CCCCCCCCCCCCCCCCCCC8CCCCCCCCCCCCCCCCCCC0B0BBBBBBBBBBBEEEEBEE9999999999989888888DC
...8BBBBB9BB00BB009000000000000000000000010000001111100100000000C000000000000000000B0BBBBBBBBBBBBBBBEEEE9E999999999889888888DC
...81BBBB9BB0B000090000000B0000000000000000000000000010010000000000000000000000000B00BBBBBBBBBEEEEEEEEE9E9999999999889888888DC
...91BBBB9BBBB00009000000BBBBBBB0B00000000000000000000000000000000000000000BBBBBBBBBBBBEEEBEEEEEEEEEE999999999999898898888881C
...901BBB90B00B00090000BBBB9BB0BBBBBB0BBBB00B0B00B0B0B0B00B0000BBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEEE99E9999999999999989888881DC
...6611BB9BBBBBB00900BBBBBB9B0BBBBBBBBBBB000BB0B00BB0B00BBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEE99E999999999998888988881166
...66B11B9BBBBB0BB9BBBBBBBB9B0BBBBBB9BBBBBB0BB00BBBBBB000BBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEE9EEEEEEE9999999999999988988988811866
...866B119BBB0B00B9BBBBBBBB9BB0BBB0090B0BB0B0BBBBBBBBB0BB0BBBBBBBBBBBBBBBBBBBBBBEBBEEEEEEE9EEEEEEEE99999999999998888898811866C
...8666B19BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBB000B900BBBBBBB0BBBBBBBBBBBBBBBBBBBBBBBBB9EEEEEEEE9EEEEEEE999999999998889888898118666C
...90666B11BBBBBBB9BBBBBBBB9BBBBB0BB9BBB0B0BB9BB0BBBB09BBBBBBBB9BBBBBBBB9BBBBBBBB9EBEEEEEE9EEEEEEE99E99999999988888888118666DC
...8BB666B111BBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9B0BBB0BB9BBBBBBBB9BBBBBBBB9BBEBBBEB9EBBEEEEE9EEEE9EEE999999999998988881118666DDC
...8BBB666BB111BBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BEEEEEEE9EEEEEEE9999999999989888111886668DDC
...8BBEE6666BB111BBBBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBEBBBEE9EEEEEEEE9EEEEEE999999999999888111886666DDDDC
...8BBBEEE6666BE1111BBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBB09BBBBBBBB9BBBBBBBB9BBBBBBEB9EBEEEEEE9EEE9EEE999999999881111886666D8DDDC
....DBBBBEEB6666BBB1111BBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBEBB9EEEEEEEE9EEEE9E9E99999991111888666688888DDC
.....DBEEEEEBB6666BBBB1111BBBBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBE9EEEEEEEE9EEE9E999999911119888666688888DDDC
......DEEBEEEBBB66666BBBB11111BBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9EBEEEEEE9EEEEEEEE9EE9EE99911111999966666888888DDDC
.......DCBEEBBEBBB666666BBBBBB11111BBBBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9EEBEBBEB9EEEEEEEEEEE91111119999966666688888888DCC
.........DCBEBBEEBBEE6666666BBBBBB11111111BBB9BBBBBBBB9BBBBBBBB9BBBBBBBB9BBBBEBBB9EEEEEE11111119E9E996666666998888888DDC
...........DCBEEEBBEBBBB66666666BBBBBBBBB1111111111BBB9BBBBBBBB9BBBBBBBB9BEEBB1111111111EEEEE99E9666666669999898888DDCC
.............DCBEEBEBBBBBBBB666666666BBBBBBBBBBBBBB1111111111111111111111111111EEEEEEEEEEEEE66666666699999988988888CC
...............DCEEEEBBBBBBBBBBBB666666666666BBBBBBBBBBBBBBBBBBBBBBBBBBBBEBEEEEEEEEE666666666666E999999998988888CCC
.................CCCCBEEBBBBBBBBBBBBBB666666666666666666666BBBBBBBBBBB666666666666666666666EE9999E99999998888CCC
.....................DCCBEEEEBBBBBBBBBBBBBBBBB6666666666666666666666666666666666666EEEEEEEE9EE99EE9998888CCCC
........................DCCCCBEEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEBEEBEEEEEEEEEEEEEE99999998CCCC
.............................DCCCCBEEEEEEEBBBBBBBBBBBBBBBBBBBBBBBBBBEBEBEEEEEEEEEEEEEEEE9999999CCCCCC
..................................CCCCCCCCBEEEEBEEEBBBBBBBBBBBBBBBBBBEBBEEEEEEEE9EEEE999CCCCCCC
..........................................CCCCCCCCCCCCBEBEEEEEEEEEEEEEEEEEECCCCCCCCCCCCC
......................................................DCCCCCCCCCCCCCCCCCCCC
`);

  const buns = layer(21, 66, 119, `
..............................G.......................................................G
.............................GHI.....................................................GHI
............................KHHHIJ..................................................KHHHIJ
...........................KKKLLLGIJ...............................................KKKLLLGIJ
..........................KKKLLLLHHGIJ............................................KKKLLLLHHGIJ
.........................KKKLLLLLKHHHGIJ.........................................KKKLLLLLKHHHGIJ
........................KKKLLLLKKKKKHHKGIJ......................................KKKLLLLKKKKKHHKGIJ
......................MKKKKLLLKKKKKHHKKKKGIJ..................................MKKKKLLLKKKKKHHKKKKGIJ
.....................GKKKKLLLKKKKKHKKKKKKKKIGI...............................GKKKKLLLKKKKKHKKKKKKKKIGI
...................NGKKKKKLLKKKKKHHHKKKKKKKKKLGGQ..........................NGKKKKKLLKKKKKHHHKKKKKKKKKLGGQ
.................GGHKKKKKLLLKKKKKKKKKKKKKKLLLLLLOJ.......................GGHKKKKKLLLKKKKKKKKKKKKKKLLLLLLOJ
................NHHKKKKKKLLKKKKKKKKKKKLLKLLLLLLLNIMJ....................NHHKKKKKKLLKKKKKKKKKKKLLKLLLLLLLNIMJ
...............GKKKKKKKKKLLKKKKKKKLLLLLLLNNNNNGNNGIPJ..................GKKKKKKKKKLLKKKKKKKLLLLLLLNNNNNGNNGIPJ
.............MNKLKKKKKKKKLLKKLKLLLOQQQOOOOOOOOOGGIIQRS...............MNKLKKKKKKKKLLKKLKLLLOQQQOOOOOOOOOGGIIQRS
............PGNGKKKTTTTKKLLKKLLOQOTUUUUUUUUUUUUQOOOQOPS.............PGNGKKKTTTTKKLLKKLLOQOTUUUUUUUUUUUUQOOOQOPS
...........PGQQKTTTTTTTTTLLKKOOTUUUUUUUUUUUUURRRRRRRRPPJ...........PGQQKTTTTTTTTTLLKKOOTUUUUUUUUUUUUURRRRRRRRPPJ
..........PIOUTTTTTTTTTTTLLKKTUTUTUUUUUUUUUUURRRRRRRRPPPS.........PIOUTTTTTTTTTTTLLKKTUTUTUUUUUUUUUUURRRRRRRRPPPS
.........PTTTUTUTUTTTUTTTTLTUUUTUUUUUUUUUUUUUUURRRRRRRPPS........PTTTUTUTUTTTUTTTTLTUUUTUUUUUUUUUUUUUUURRRRRRRPPS
........MTUTUUTTTTTTTTTTTTLLUUTTUTUUUUUUUUUUUURRRRRRPRPPPS......MTUTUUTTTTTTTTTTTTLLUUTTUTUUUUUUUUUUUURRRRRRPRPPPS
........MTUTTTUTTUTTUUTTTUULUUUTTUTUUUUUUUUURRRRRRRRPRPPPV......MTUTTTUTTUTTUUTTTUULUUUTTUTUUUUUUUUURRRRRRRRPRPPPV
.......MTUUUUUTTUUTUTUTTUUULLTUUUUUUUUUUUUUUURUURRRRRRPPPPS....MTUUUUUTTUUTUTUTTUUULLTUUUUUUUUUUUUUUURUURRRRRRPPPPS
......MUUUUUUUTTTTTUUTTTTUTULTUTUTUUUUUUUUUUURURRRRRRPRPPPS...MUUUUUUUTTTTTUUTTTTUTULTUTUTUUUUUUUUUUURURRRRRRPRPPPS
......MTUUUUUTUUUTUTTTTTTTUULTTUUUUUUUUUUUUUUUURRRRRPRPPPPMS..MTUUUUUTUUUTUTTTTTTTUULTTUUUUUUUUUUUUUUUURRRRRPRPPPPMS
.....MUUUUUUUTTTTTTTTTUTTUTTLTTUUUUUUUUUUUURRURRRRRPPRRPPMMV.MUUUUUUUTTTTTTTTTUTTUTTLTTUUUUUUUUUUUURRURRRRRPPRRPPMMV
.....MUUUUUUUTTTTTTTUUTUTUTULUUUUUUUUUUUURURRRRRRRRRPPRPPMMV.MUUUUUUUTTTTTTTUUTUTUTULUUUUUUUUUUUURURRRRRRRRRPPRPPMMV
.....MUUUUUUUTTTTTTTUTUUUUUULUUUUUUUUUUUUURRRRRRRRRRPPPPPMMV.MUUUUUUUTTTTTTTUTUUUUUULUUUUUUUUUUUUURRRRRRRRRRPPPPPMMV
.....MUUUUUUUTTTTTTUTUTUUUUULUUUUUUUUUURRRURRRRRRRRPPPPPPPMV.MUUUUUUUTTTTTTUTUTUUUUULUUUUUUUUUURRRURRRRRRRRPPPPPPPMV
.....MUUUUUUUTTTTTUUUUUUUUTULUUUUUUUUUUUUURRRRRRRRRRPPPPPMJV.MUUUUUUUTTTTTUUUUUUUUTULUUUUUUUUUUUUURRRRRRRRRRPPPPPMJV
....MURRUUUUUUUUUUUUUUUUUUUULUUUUUUUUUUUUURRRRRRRPRPPPPPMPMVMURRUUUUUUUUUUUUUUUUUUUULUUUUUUUUUUUUURRRRRRRPRPPPPPMPMV
....MURUUUUUUUUUUUUUUUUUUUUULUUUUUUUUUUUURRRRRRRRRPRPPPMMMMVMURUUUUUUUUUUUUUUUUUUUUULUUUUUUUUUUUURRRRRRRRRPRPPPMMMMV
....JRRRUUUUUUUUUUUUUUUUUUUULUUUUUUURUUUURRRRRRRRRPPPPPPMMJVJRRRUUUUUUUUUUUUUUUUUUUULUUUUUUURUUUURRRRRRRRRPPPPPPMMJV
W....JURUUUUUUUUUUUUUUUUUUULLUUUUUUURURRRRRRRRRRRRPPPPPMWMJV.JURUUUUUUUUUUUUUUUUUUULLUUUUUUURURRRRRRRRRRRRPPPPPMMMJV..W
.XXY.MRRRURUUUUUUUUUUUUUUUULUUUUURUURRRRRRRRRRPRPPPPPPPMMXXYYMRRRURUUUUUUUUUUUUUUUULUUUUURUURRRRRRRRRRPRPPPPPPPMMMJYYW
.YZaXYYRRURUURUUUUUUUUUUUUULUUURURURRRRRRRRRRRRPPPPPPPMMYYZaXYYRRURUURUUUUUUUUUUUUULUUURURURRRRRRRRRRRRPPPPPPPMMYXXXXd
..YZbbaXXYRRUUURUUUUUUUUUUUUUUURURURRRRRRRRRRPRPPPPPPXXYaZYZbbaXXYRRUUURUUUUUUUUUUUUUUURURURRRRRRRRRRPRPPPPPPXXYaZXYd
..YaabbcbbXXYRRUURUUUUUUURURRRURURURRRRRRRRRPPPPPPYYXaaaZZYaabbcbbXXYRRUURUUUUUUURURRRURURURRRRRRRRRPPPPPPYYXaaaZZXYd
...YbbbbbbbbbYYYUUUUUUURRUUURRRRRRRRRRRRRRRPRRPYYXbbbaaZZZXYbbbbbbbbbYYYUUUUUUURRUUURRRRRRRRRRRRRRRPRRPYYXbbbaaZZZXd
...WbbbbbbbbbbbbYYXYURUUURRRRRRRRRRRRRRRRRRYYYXbbbaaaaaZZZXWbbbbbbbbbbbbYYXYURUUURRRRRRRRRRRRRRRRRRYYYXbbbaaaaaZZZXd
....YbbbccbbbbbbbbbaYYYWRRRRRRRRRRRRRRRYYXXbbbbabbaaaccZZXd.YbbbccbbbbbbbbbaYYYWRRRRRRRRRRRRRRRYYXXbbbbabbaaaccZZXd
....YabbbccccbbbbaaabaadRRRRRRRRRRRRRRXbbbbbaabaaaccccaZZXd.YabbbccccbbbbaaabaadRRRRRRRRRRRRRRXbbbbbaabaaaccccaZZXd
....WdababbbcccbaaaaaaZZWRRRRRRRRRRRRXbbbbbabbaacccaaZaZXdd.WdababbbcccbaaaaaaZZWRRRRRRRRRRRRXbbbbbabbaacccaaZaZXdd
......WbaabbbaccccaaaaZZZWRRRRRRRRPPXbaaabbaaccccaaaaZZZd.....WbaabbbaccccaaaaZZZWRRRRRRRRPPXbaaabbaaccccaaaaZZZd
.......ddaaaaaaaacccZZZZZXWRRRRRPPRXbaaaaaacccaaaaaaZZdd.......ddaaaaaaaacccZZZZZXWRRRRRPPRXbaaaaaacccaaaaaaZZdd
.........WaZaaaaaaacccZZXXXWRRRPRRXaaaaaacccaaaaaaZZZd...........WaZaaaaaaacccZZXXXWRRRPRRXaaaaaacccaaaaaaZZZd
..........WdaZaZZZZZZZccXXXYWPPPPXaZaZaccaaaaaZZZZXdd.............WdaZaZZZZZZZccXXXYWPPPPXaZaZaccaaaaaZZZZXdd
............WZZZZZZZXXXXcccYdWPPYZZZcccZZZZZZZZZXXd.................WZZZZZZZXXXXcccYdWPPYZZZcccZZZZZZZZZXXd
.............ddZZZXXXXXYYYccddYWWXYccZZZZZZZZZZXdd...................ddZZZXXXXXYYYccddYWWXYccZZZZZZZZZZXdd
...............WXXXYYYYWWdddPPPPPWddYYXXXXXXXXXd.......................WXXXYYYYWWdddPPPPPWddYYXXXXXXXXXd
................WdddddddddMMMMMMMPMMddddddddddd.........................WdddddddddMMMMMMMPMMddddddddddd
........................SVVVVVVMMMMJVVVVVV......................................SVVVVVVMMMMJVVVVVV
...............................SVVVV...................................................SVVVV
`);

  const rim = layer(17, 96, 127, `
998.........................................................................................................................88D
9AD.........................................................................................................................81C
9008.......................................................................................................................90EC
90BC.......................................................................................................................819C
8BBD.......................................................................................................................8E8C
.9EB8.....................................................................................................................909C
.DEEE8...................................................................................................................109DC
..D99E1.................................................................................................................119DC
...D9E118.............................................................................................................8119CC
....DEBB11...........................................................................................................1108DC
.....8EBB111.......................................................................................................1119DDC
......DCB00111...................................................................................................11108DCC
........DB0000111.............................................................................................111B09DDC
.........DCBBB011111.......................................................................................11110998DCC
...........DCDBEBBB11111...............................................................................11111B09D8CCC
..............DCEEEB0B811111.......................................................................111118B0998DCC
................DCCEEEBB0B8111111.............................................................1111118B099988CCC
...................DCCCEEEE00BE81111111.................................................11111118B0BB988DCCCC
.......................DCC99889900E988811111111111............................1111111111888B0BB988888CCC
..........................DCCCC988899E01110B88888111111111111111111111111111118888800000099888DDCCCCC
...............................CCCCCCEE9EEEBB0AAAAAAA1110E8888888888801000000000099888888DCCCCCC
.....................................DCCCCCCCBBEEEEEE99999EEEEEE9EEEE9999999888889998989CC
.............................................DCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC81AA10EC
.................................................................................81efgB9C
.................................................................................91fhiB9C
.................................................................................81giiB9C
.................................................................................81100E9C
.................................................................................8100BE9C
.................................................................................91100B9C
.................................................................................90000E9C
.................................................................................90000B9C
.................................................................................8000BE9C
.................................................................................8000BB9C
.................................................................................8100BE8C
.................................................................................9000BE9C
.................................................................................8000BE8C
.................................................................................8000BE8C
.................................................................................8000BE8C
.................................................................................8000BE8C
.................................................................................9000BE8C
.................................................................................8000BE8C
.................................................................................8000BE8C
.................................................................................8000BE8C
.................................................................................80efgE8C
.................................................................................80fhiE8C
.................................................................................80giiE8C
.................................................................................80BBE98C
.................................................................................8BEECCCC
.................................................................................DCCC
`);

  const cover = layer(15, 11, 131, `
.........................................................3399988989983366
.......................................................3999AAAAAAAA1E899D662
.....................................................399AAAAAAABBBE99B11088F62
....................................................991AAABE9999998889EB0A0Dk52
...................................................90A1AA9ECCCCCCCCCCCEEB0BBD542
..............................................9898901AAEECC33366666666DCBEEEED4429998
......................................9998999900039AAA9CC333667777736263DCEEEED442BBB8899888D
................................99998900000000BB090AA9C3337777B0B6027777548EEEC437BBBBBBBBBBE898898
...........................999990000000B09BBB03339AA9C33376639633866363327DE9E9D33236BBBBBBEEBBBBBE89888
.......................9999000000BBB0B399088339938AAEC437999909890999899892AEE9C3678863333632BEEBEEBBBBE8888
....................9990000B00003333388110108D0091AEC437B88111009800000890BAAB99D270988989988663662EEEEEBEEE888
.................999000B000033339999990DC000008D8AAEC437CC0DD000008DB9900BE2A098C270008DBBBBE98898D6662EEEEEBE9888
..............999000B00033339899000000000DCBBBB89AAEC37C00000DDBBBBDDBBBEECCAA98C27BBBBCDDEBEBBBBBE88886632EEEEEEE888
............99000BBBB333j989080000008000000DCCC09A0EC3708000000CCCC0B8CCCCBB8A98C27DCCCBB8BBBEBB9EEBEBE888F668EEEEEE98D
..........9900BBB033399990008B8D00990980000000008A0EC3290980000000008B8D00998A98C27BBBBB9B8DBB99088EEEEBE9888B8D6EE9E998D
........9900BBBB33k990000B8800BB88110118800000888A0EC3711108D00000880BBB88118AE9C67BBB9800BB981110098EEEEE8800BB8DCE9E99988
.......9BBBBB033k9900BB08800BBBCC0DD0000088088009AB9D37D000008D08800BEBCC0DC8AE9C67B8900BBBCCBDC0000088E8800BBBCCDk62E99999D
.....990BBBBB3k9900B008DBBBEECC00000DDBBBB8DBBBE8AB9C370DCBBBB8DBBBEECC000B08AB9C37DBBBEECCBBBBEDCBBBB8DBBBEECC9998Dk29E99998D
....9BBBBBB33k900BBB0900DCCCC000008000DCC900DCCC8AB9C37000DCC800DCCCC00000808ABEC37BDCCCCBBBBB8BBBDCC9EEDCCCC9999989Dj62999999D
...9BBBBBB3k99BBBB0991980000000008B8D009919800008A89C378D009908800000000B9B88AB8C378BBBBBBBBB9B8DEB99098EEEE999999B8D8DF2999998D
..9BBBBBBB3j8BBBB881111088000009900BB881111088099909887BB88111119D000BB9900B989089D188BBBBB980BBB881110088EEEEE980BBBDDC79999988D
..9BBBBBB3j9BBBBBBBDD000008D09900BBBCC08C0000090A1000EDBCC0DD000008D09900BE9111000ED008DB8900BBBCCEDC000008DE9900BEECC8D52999998C
.9BBBBBBB3k9BBBBBBBBBDDBBBBDDBBBEECC00000DDBBB91AA00BECC00000DDBBBB8DBBEEEC91AA00BECBBB8DBBBEECCBEBEEDCBBBB8DBBBEECC999C579999988D
.8BBBBBB6F8EEBBB9BBBBB0DCCC008CCCC008000000CCC800A0BBEC09000B0BDCCCB08CCCCB810A0BBECCCCBB8CCCCEB8EEEEEEDCCCEE8CCCC99988DC47999888C
.9BBBBBBB6F8EB99098BBBB0B0B08B88009909800B00B8B0000BBE9C098B00BBBB0B9B88BB8B0000BBE9CBBB8B8DBE99088EEEEEE9E98B8D9998988C479999888C
8BBEBBB112F8881111198BBBBB990BBB88110019DBB000800BBBE9C111188BBBBB9800BB88180BBBBEECBB8800BB981101198EEE99880BBBDCC988DC471199888DC
98BEBBB1116F8EDD0000088B8900BBECCBDC000008DB988BBBBEE9CD000008DB9800BBBCCBD8BBBBBE9C8800BBBCCEDD000008DE9800BBBCC9988DC3711198888CC
88EBBBBB1125DDEEDDBBBBD8BBBEECCBBBBBDCBBBB8DBBDEEEE998CBDCBBBB8DBBEEECCBBBBDEEEE998CBBEEECCEEEEEDCBBBBDDBBBEECC99898DCC371199988DCC
98EBBBBBB11224DEEEDCCCBBCCCCCBBBBB8BBBDCC9BBDCCDCC9CCC8BBBDCC9BBCCCCCBBBBB8BCCC9CCCEDCCCCEEEEE8EE9DCC8E9DCCCC98988DDC677119988888CC
808EEEBBEB11124DCEEEEEEBEBBBBBBBB9B8DBB99098BBBBBBCBB9B8DBB99098BBBEEBBEB8B88BEC9098EEEEEEEEE8B8D999909899999888DDCC67111998988DCDC
908EEEEEBBB111274DCEEEEEEEEEEEE9800BB881111188BBBBB9800BB881111198BEEBB8900BB881111098EEEEE880BBB9811101888888DDCC6771119898888DCDC
90BDEEEEBEBBB111273DCE999EEEE8800BBBCCBDD000008DE8800BBBCCEDC000008DE8900BBBCCEDD0000088E8900BEECC9DD000008DDDCC67711199998888DC8DC
90BBDEEEEEEEBE1111177DCCCE9DDBBBEECCEEEEEDCBBBB88BBBEECCEEEEEDCBBBB8DBBBEECCEEEEEDCBBBB8DBBEEECC99989DCBBBBCDD77111119988888DDC88DC
988BBDCEEEEEEEBB111112773DCC9DCCCCEEEEEEEEEDCCCEE8CCCCEE9EEEEEEDCCCEE8CCCCEE9999999DCCC99CCCCC899888DDDDCCC7771111198988888DCC8888C
8B8BBBBDE9EEEEEBEEB111112777DCCC999999E9EEEEEEEE9B8DEE99088EEEE9EEEE9B8DE99918899999999999898888DDDCCCC777711111999888888DDC88888DC
DB88BBBBDCE9EEEEEEEEE11111117777DCCCCC999999998800BB881101088999998800BB8811000889999888888DDCCCCCC77771111111998888888DDCC888888DC
.DB88BBBBBDC99EEEEEEEEEEE1111111277777DCCCCC9800BBBCC8DC000008D88900BEBCC88C000008DDDCCCCCCCC777777111111199989888888DDCC8888888DC
..8B88BBBBBBDC999EEEEEEEEEEE1111111111277788BBEEECCCCCCCDCBBBB8DBBBEECCCCCCCDDBBBBCDD77777777111111111199998888888DDDCC88888888DDC
..8BB888BBBBBBDCC999EEEEEEEEEEEEE111111111111CCCC777777777DCCC77DCCCC777777777DCCC777E1111111111119999989888888DDDCCC888888888DDC
...DEBE88BBBBBBBBDCC9999E99EEEEEEEEEEEE11111111111111111111EEEEEE7EEEEE1111111111111111111119999999898988888DDDCCC88888888888DDC
....DBEBB888BBBBBBBBDCC9999E99E9EEEEEEEEEEEEEEE111111111111111111111111111111111111199999999999988888888DDDDCCC9989888888888DDC
.....DCBBBB888BBBBBBBBBDCCC999999E9999E99EEEEE99EEE9EE99E999EE9E99E99E999999999999999999999999888888DDDDCCCC999999888888888DCC
.......DBEEBB8888BBBBBBBBBBDCCCC999989999999999999999999999E999999999999999999999999898898888D88DDDCCCCC99999999998888888DDC
........DCBEBBEB8888BBBBBBBBBBBBCCCCCC9888899899999999999999999999999999999999898888888888DDDCCCCCC9999999999998888888DDDCC
..........DCBEEBBBB88888BBBBBBBBBBBBBBCCCCCCCC9888888888888888888988888888888888D8DD8CCCCCCCCEEEEEE9E9E9999988889988D8CCC
............DCCBEEBBBBB88888BBBBBBBBBBBBBBBB0BCCCCCCCCCCCCCCCCCCC8CCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEE999998888899898888CC
...............DCCBEEBBBBBB888888BBBBBBBBBBB0BBBBBBBBBBBBBBBBBBBBCBBBBBBBBBBBBBEEEBEEEEEEEEEEEEEEE888888999998888CCC
..................DCCBEEBBBBBBBBB8888888BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEE8888888E9999999888CCCC
.....................DCCCBEEEEBBBBBBBBB888888888888BBBBBBBBBBBBBBBBBBBBBBBBEEBEE88888888888EEEE9E9E999989CCCC
.........................DCCCCBBBBBEBBBBBBBBBBBBBB8888888888888888888888888888888EEEEEEEEEEEEE9999999CCCC
..............................DCCCCCBBBEBBEBBBBBBBBBBBBBBBBBBBBBBBEBBBEEBEBBBBEEEEEEEE99999999CCCCCCC
....................................DCCCCCCCBBEBBEBEEEEEBEEEEEEBBBBEEEEEEEEEEEEEEEEE9ECCCCCCCC
............................................DCCCCCCCCCCCCCCCCCCBEEECCCCCCCCCCCCCCCCCCC
...............................................................CCCC
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const k=(t+24)%68,lift=pulse(k,6,21,43,61);
    place(steamer);
    if(lift>.5){
     for(const x of [39,79,120]){
      const start=round(92-lift*36);
      for(let j=0;j<23;j++){
       const u=x+round(4*sin((j+x)*.29+t*pi/8.5));
       oval(u,start+j,2,1,0xffe9d3c2);
       oval(u-1,start+j,1,1,0xffffffff);
      }
     }
    }
    place(buns,0,0,0,80,115,1,.69+.31*lift);
    place(rim);
    place(cover,0,round(55*(1-lift)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peachbun_hi;
},
function(){
const grainmill_hi = (() => {
  // 谷の粉ひき小屋　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "2b3b60 5d597d 423858 e4faff 805958 d3b296 b4927d 652d2b c17136 863e29 708daf b3c8dd 23203b 526b90 997367 e6ceb1 e2984c 202c4b a3502a 101124 97a5c2 ffe5bf 5e4145 292136 393047 1c1729 dbe7f2 625e72 48445a 100e1c 3e293b 777d9e f5bf71 ffe8ad 249459 3ab570 145041 1c714d 7bce43 ebffbc 66d888 a5efa0 0a1b2a f4fffa 10363a ffffff 9fc3dd 171c37 f8fcff 271226 451d2b 394f75 fff6dc 807e93 a6e958 2683c6 275c99 bbf6ff edffff 8be4fc 63c9f2 39a7e5 213f74 152248 ce771e a95520 ffffe3 ffdc66 ffc438 843728 532136 eca02b fdbd62 be592a 9a4126 ffd98b 72302b 481929 ef9b43 db7a2e 8984a6 a4afd1 d48e55 b56b46 ffe8b8 965040 635476 3e3652 fff5d7 ffd895 efb76d 6c3343 e0ecfc c2d3e9".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>|{}$ÀÁÂÃÄ";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const mill = layer(13, 14, 125, `
................................a
..............................bbfba
............................bbssfeeaa
.........................bbbsssaaaeeeba
.......................bbfsssfaaaaaeeeeaa
.....................abfsssffaaaaaaaeeeeeaa
....................bfsssfffaaaaaaaaaeeeeeZai
..................bbsssffffaaaaaaeaaaaeeeeeZZi
.................bfssfffffaaaaaaaeaeaaaaeeZZZZaa
...............bbfsseffffaafafaeaaeaeaeaaeZZZZZZi
..............bffssfeeffaafaafafeaeaeaaeaaZZZZZZZi
.............bfesseffefaafaafeaeeaeeaeaaZaaZZZZZZYi
............bfesseeefeaafeaeeaaeeaeeaeeaaZaaZZZZZYYi
..........bbfssseeeeeaafeaeeeaeeeaeeaaZZaaZaaaZZZZYYi
.........befsseeeeeeaaffaafeeafeeaeeeaZeeaaZZaaYYYYYYi
.........bfsseeeeeeaaeffaeeeaaeeZaeeZaaeeZaZZZaaYYYYYYi
........besseeeeeeaaffeaaeeeaZZZZaZZZZaZZZaaZZYaaYYYYbbi
.......besseeeeeeaaeeeeaeZZZaZZZZaZZZZaaZZZaaZYYaaaYYYbbi
......aesseeeeeeaaeeeeaZZZZZaZZZZaZZZZZaZZYZaaYYYYaaYYYbbi
......beeeeeeeeaaeZZZaaZZZZaZZZZZaZZZZZaYYZYZaaYYYYaabYbbbi
.....beZZeeeeeaaZZZZaaZZZZZaZZZZZaZZZZZZaZYYYYaaYYYYaabbbbg
....beZZZeeZZaaZZZZZaZZZZZZaZZZZZaaZZZZZaYYYYYYaYYYbYaabbbbi
....aZZZZeeZaaZZZZZaaZZZZZaaZZZZZZaZZYYYZaYYYYYaaYbbbbaaabbai
...bZZZZZZZaaZZZZZaaZZZZZZaZZZZZZZaZZYZYYaYYYYYYaabbbbbaaaaag
...aZZZZZZaaZZZZZZaZZZZZZZaZZZZZZZaZZYYZYYaYYYYYbaabbbbbaaaaai
...bZZZYZaaZZZZZZaaZZZZZZZaZZZZZZZaZZZYZYYaYYYYYYbaabddfiaaaag
..aZZYYYaaYYZZZZaaZZZZZZZaZZZZZZZZaZZYYYYYaaYYYbYbbbccccccccccccccccccccccccccccccccccccccccccccccai
bbbbbabbbbbbbbabbabbabbbbbabbaaaabbbbaabbaabbbaaaabccdeeeeaddddddddddfdddfdddfdfffffffffffffffffffei
addddddddddddddddddddddddddddddddddddddfdddfdddffbccfeYZZeZabaababababbbbaaabbbbbaaaabaabaaabbaaaiZZi
affeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeZeeeeZZeZZZZbccfZYbceeZieeeeeaeeeeeeeieeeeeeeZieeeeeeeieeeeeeeiZi
aYYYYYYYYYYYYYYbYYYbbYbbYbbbbbbbbYbbbbbbbbbbbbbbccfZYbgccZZZieeeZZieeeeeeeaZZeeZZZgaZZZZZZgiZeZeZZZgZa
iggggggggggggggggggggggggggggggggggggggggggggggccdeYbgeaccZZZieeeZZieeeeeeeiZeeZeZZiZZZZZZZiaeZZZZZgZZi
......VQQQQQQQQQhhQhhhhhhhhhhhhhhhhQQQQQQQQQBBbcdeYbgeeiZccZYgeeZZZgieeeeZZiieZZZZZZiZZZZZZZiZZZZZZZiZg
......VQQQQQQQQQQhQhhhhhhhhhhhhhhQQQQQQQQQQBQbcceYbbgeeeiZcZYZaZZZZZiaeZZZZZigZZZZYZggZZZZYZgiZZZYZZZiZi
......00QQQQQQQQQQQQQQQQQQQQQQ00000000000H00bccfZbbgeYYYZaccZZZaYYYYYiZZYYZZYiaZYYYYYiiYYYYbYiiYYYYYbgYg
.....03333jV23333333jV23333333333333333kj12bccfZbbgZYYbgZiZccZZZibbbagiYbbbbbgiYbbbaabiabaaaaaggbaaaaagZi
.....0AkAAVBCAAAAAAAVBCAAAAAAAAAAAAAAAAD1QCccdZbbgZYYbgWiZiZcZZYibbabbbbaabaabaaabbbbbbaaaabaaaaaabababiZi
.....l00002CC00000002CC0000000000H0000HH2CccdebbgeYYbgWWWiZiZcZYZieeeeeaeeeeeeegeeeeeeeZieeeeeeeaeeeeeeeig
......lJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJbcdeYbbgYYbgGWWGGiZaccZZZieeeeeieeeeeZZaeeeeeeZiaeZZZZZgiZeeeeZZii
......VQBQQQQQQQQQQQhhhhhhhhQhQhhQhQQQQQbcceZbagZYbgWGGGGGGiiZccYYYieeeeeieeeeeeZieeeeeeeieZZZZZZiaeeeeZZgZi
......1QQQQQQQmQQhQhhhhhhhhhhhhhhhQQQQQbcceZbagZYbgWGGG8GGGGaiYcYYbgeeeZZgieeZeZZgieeeeeeeiZZZZZZZieeZZZZZig
......VQBBQQQQmQhQQhQhhQhhhhhhhhhQhQQQQccfZbagZYYbgWGG88G8GGiZiYcYbbieZZZZiiZZZZZZiiZZeZZZgiZZZZZYgiZZZZZZZii
......VQBBQQQQmQQQhQQhhQhhhhhhhQQQQQQQccdZbagZYYbgWGGG8G8nGGGiZaccbbbaYYYYYiZZYYYYYgaZZZYYZigYYYYYYigYZYYYYgg
......1QBQQQQQmQQQhhQQhhhhhhhhhQhhQQQccdebagZbYbgGGG8G88nFoGGGiibccYbbibbbbgiYbbbbbgiYbbbbbbiibaaaaagiYbbabbgi
......1QQBQQQQmQQQhQQhhQhhhhhhhQhQQQccdeYbagYYbgGGG8G88nFFFoGGGiibcbbbgbbbbaabbbbbbbaaabbabbbaaabbaaaaaaababaii
......VQBBQQQQmQQhQQQQhhQhhhQQQQQQQbcdeYbagZbbgGGG8888nF55557GGGiaYcbbYieeeeeieeeeeeegeeeeeeeZieeeeeeeaeeeeeeei
......VQBBQQQQmQQQQQQhhhhhQhhhQhhhQcceYaagZbbgGGG8888nFF5FF5oGGGGibccYYYieeeZeieeeeeZZaeeeeeeZiaeeeZZZgieeeeZZZi
......VQQQBQQQmQQQQQQQhhQQhhhQQhQQccdZbagZbbbgGG8888n55F5F555oGGG999999977979999oeeeeeeieeeeeeeieZeeZZZiaeeeeZZg
......VQBBQQQQmQQQQQQQhhhhhhQhQQQccdZbagZbbbgGGG888nF555555555o79WWWWWXWWWWWWGG8I97eeeZgieeeeeeZiZeZZZZZieeZZZZZi
......1QBBQQQQmQQQQQQQhQQQhhQhQQccdeYaagbbbgGG8888n5555555555559WGGWWWWWWGWGG88IIIneZZZZiiZeZZZZgiZZZZZZgiZZZZZZZi
......1QBQQQQQmQQQQhQQQQhhQhQhhccdZYaagbbbgGG8888In555555555559GGGGWWWWWWWGGG888I99oYZYZYiaZZYZYYiiYYYYYYgiZZYYYYg
......VQBQBQQQmQQQQQhQhQhhQhQhbcdeYaagZbbgGGG888In5555555555557GGGGOONONNNNNNNPII97nbbbbbgiYbbbbbbiiYaaabaiiYbbaabi
......1QBBBQQQmQQQQQQQQQQQQQhQccfYaagZbbgGGG8888n55555555555559GGGORrrrrrrrRRSNT997nabababaabbabbbaaababaabaaaaaaaai
......1QBBQQQQQQQQQQQQQQhQhQhccdZbagZbbbg888I8In555555555556559GGGNRRrrrrrRSSOPT997neeeeeeeieeeeeeeZieeeeeeeieeeeeeei
......1QBBQQQQQQQQQQQQQQhhQQccdZbaagbbbg88888In5565565666666667G8GNRRrrrrRRRSOPT99onieeeeeZZaeeeeeeeiaeeeeeZgiZeZeeZZi
......00QQQQQQQQQQQQQQQQQQQccdZYaagbbbgG88I8In66566666656666669GGGNRRRrrrRRSONPT997nZieeeeeZZieeeeeZeieeeeeeeiaeeeZZZg
.....03333jV23333333j12333ccdeYaagbbbg8888IIn666666666666666669GGGNRRRRRrRSSONPT99onZgieeeeeZgieeeeeeZieeeeeZZieZZZZZZi
.....HkkAA1BCAAAAAAA1BCAAAcdeYaagZbag888I8In6666666666666666667G8GNRRRRRRRSOONPT97onYYiaZZZZZZiieeZZZZgiZZeeZZgiZZZZZZZg
.....Hp0002CC00000002CC00bdfZbagZbbg888IIIInE66EE666E6666E6EEE78G8NRRRRRRRSOONTT99onYYYiZZYYYYYiaZYYYYYiiZZZYYYigYYYYYbg
......lJJJJJJJJJJJJJJJJJbddZbaagbbbg88IIIIn4EEEEEEEEEEEEEEEEEE7G8GNRRRRRRSSOONTT97onaaagiYbbbbbgiYbbbbbbiaYbbbbbigbbababg
......VQBBBQQQQQQQQQQQQbddZYaagbbag88IIIInMMM4444E44444444444498GGNSSRRSSSOOONPT97oncccccccccccccccccccccccccccccccggggggg
......VBBBQQQQQQQQQQQQafdZYaagbbag88IIIIn4E44E4UUUUUE4EE444MUU9G88NSSRSSSSOONNTT97onaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai
......1QBBBBQQQQQQQQQQadeYaagbbbgIIIIIInFFFFFF54LLFFFFFFFF56MF788GNSSSSSSSOONNTT77onffffeeeeeeeeeffffddddddddddddddfffffeeebg
......1QBBQBBQmQQQQQQQadYbagggggIIIII9nLF5655FF5M54FFFF5665E6M9G8GPSSSSSSSOONNTT97onbbbbbbbbbbbbbbYYYYZZZZZZZZZYYYYbbbbbbbaig
......VQBBBQBQmQQQQQQQaYaagQQQQQonII9n55F55F55EEUF4FF5566666EM7888POOOOOOOONNPTT77oniggggggggiiiiiaaaaabbbbbaaaaiiiiiggggggig
......1QBBBBQQmQQQQQQQiggggQQQQQQBonn4555666666EULM55E6E56E64U9I888PTTTTTTTTTTT977onggggggggggggggggggggggggggggggggggggggggg
......1BBBBBQQmQQQQQQQQQQQQQQQQQQBELLLM66EEEE6EUFFFME6664E4MUL7I88888888888III9977on44UF5FM64E4EEEEUE6EMEEEUU
......1BBBBQBQmQQQQQQQQQQQQQQQQQQB4LLLFMUUUUUUU5FFFLUUUUUUUUFFL78I8888888I8III997onUUUF5655MUUUUUUUE5665MUU4U
......VBBBBQBQmQQQQQQQQQQQQQQQQQQBEF5FFFFFFFFFFFLFFFF557FFF5F5FonIIIIIIIIIII99977nnFF55655FF5555556556664EE4U
......VBBBBBQQmQQQQQQQQQQQQQQQQQQB46E44E6EM55FFL6E99979W7979oEEE6onnnnnnnnnnnnnnnMFF55FE4E4E4445F656EEE4EE4EU
......VQBBBBBQmQQQQQQQQQQQQQQQQQQBFFFFFFL554FLFF99XWWWWGWWWGG77FFF5F5M55FFFFFFFLF6M555FFFFFFLF5M566FFFFFFF54M
......1BBBBBBQmQQQQQQQQQQQQQQQQQBEqFF55F5F55M599WWWWWWWGGGGG8887o55FF5U5EFLL5FF5665MF6LFF5FFFF66U6ELLL5F5555M
......1BBBBBBQmQQQQQQQQQQQQQQQQQQEL555F5555EU9WWWWWW99979977GG88Io556EUF4L5F656555EUF45F5F5F566EU5EL55565556U
......VBBBBBBQQQQQQQQQQQQQQQQQQQQ4555FF6EE6E9WGWWW99GGGGGWWGo888IIoEEEUF4656556699799977979799797745555566E4U
......VBBBBBBBQQQQQQQQQQQQQQQQQQBBM5664E6EE9WGWWW9GG78888878I7o8IIIo4U5F5M566E99WGWGWWWW77oGGGG88I7o656EEEEUU
......1BBBBBQQBQQQQQQQQQQQQQQQQQBB4MMUUUUUU9GWGW9XWW7GWWWW7GGG87II9nU665FFMUUUIWWGtttttt7GnuttuuGG8n4UUUUUU4U
......00QQQQQQQQQQQQQQQQQQQQQQ0000EFFFFFFF9WGGG9W8G87GG8G87I8IIIoI99o555FFF659WGGtvvwwww9Gnxyyzy+I9IoE666E44U
.....03333jV23333333j1233333333333EFFF5EE9GGGG7XWWGW7WWW8G78GI8InI999o44M655F9XGtxxvwwwv9Gnyzzzyz+I9n66EEEMMU
.....HkAAAVQCAAAAAAA1BCAAAAAAAAAAA4FF5FFF7GGG9GGGG8878G88878IIII9oI97n5F5MFF59WGtxxxwwwv78nyzzzyz-97nEEFFFFFF
.....Hp0002CC00000002CC00000000H004F56qLL7G8G97WGGGW7GGGGG7G88II78n97n6556U5E9WWuxxvwwwv7Gnyzttyz-I9nEELLLF54
......lJJJJJJJJJJJJJJJJJJJJJJJJJJJELFELF59GGIG7G8GGG788G8G7888I878o97n66E4U5E9G8txxxwwwv78nyzttyt-99nE4FF55EM
......1BBBBBBQQQQQQQQQQQQQQQQQQQBBEF546557GIWG7GGGGG7G88G87GI8I87II77n6EE4U5M9GGtxxxwwwv78nztttzt-99n6E5666EU
......1BBBBBBBQBQQQQQQQQQQQQQQQQBBEF55M6789WGG7WGGGG7GGG8878IIII7II9oonE4UF567G8txxxwwvx78nztttyt-I7n4EM66EUU
......VBBBBBBBBQQQQQQQQQQQQQQQBBBBELFF5M977GGG78GGGG7GGGGG7888II7II9nnUUU56569G8uxyxvwvx78nztttyt-99nEE6UUUMU
......1BBBBBBQmQQQQQQQQQQQQQQBBBBB4FF665979GGW7GGGGG78G8887I8III7I99nn65555F57W99999979779779777777on66E444MU
......1BBBBBBBmQBQQQQQQQQQQQQBBBBB46E46E977GGG7GGGGG78888I7II9997997nn555F4EE7G7888888888888I8II8IInnE444EM4U
......1BBBBBBBmQQQQQQQQQQQQQBBBBBBFFFFFF977WGG788G8G788GGG78I8II7IIInnFFFFFFF9GonnnnnnnnnnnnnnnnnnnnnFFFFL5MU
......1BBBBBBBmBQQQQQQQQQQQBBBBBBELFFF55OOOONOONNNNONP8III7III997997nnM56F5FF7G8uxyxvwvy78nzuttzt-77nLFF555EU
......VBBBBBBBmQQBQQQQQQQBBBBBBBBEL5565FNrrRRRRRRRSSST88GG78888I7I97onU6EL55578Guyxxvwxy78nttutzt-I7nF665556U
......1BBBBBBBmQBBQQQQQQQBBBBBBBB4555556PTTTTTTTTTTTTT8I8I7III997997nnU54666E7IIuyyxxvxy7Inttuuzt-7on6E6566EU
......1BBBBBBBmQBBQQQQQBBBBBBBBBBBU56E4E7G9GG87GGGWG7G8G88788I8I7I97nn566MEEE7G8uyyyxvxy7Inttuuzt-97n6EEEEMUU
......1BBBBBBBmBQQQQQQQBBBBBBBBBBB4MMUUU7G7G8878888878I88I7II9997777nnEE66MUU788+zyyxwxy7Intuuutu-7onUUUUUU4U
......1BBBBBBBmBBBBQQBBBBBBBBBBBBB45555F9G7WGG7WGG8G7GG8II7III997977nn665566E7888+yzyvyz7Intuuut-977nE44E4E4U
......1BBBBBBBmBBQQQBBBBBBBBBBBBBBEF5FF69G7GG87888887888I87II8II7997nn444EE667IIII+-----7In-----9797n4EEEE44U
......1BBBBBBBmQBBQBBBBBBBBBBBBBBBE555FF9G7G887I888I7IIIII7IIII97I97nnF55M565oIIIII977977In777977ooonEEFFFFFF
......1BBBBBBBmBBQBBBBBBBBBBBBBBBBE56ELF9G9G8G7GG8887888I87II**/7997nn65F5M699999999779979977777777977EF5555U
......1BBBBBBBmBBBBBBBBBBBBBBBBBBBEF5EFF9G7888788I8I78I88878*:;()997nnF556U9WWWGWWGGWGGGGGGGGGGGGGGG88oF5F64U
......00QQQQQQmQQQQQQQQQQQQQQQ0000455M567G9GGG7G88G878888878*;;([I97nn56E4U9WGGGGGGGGGGGGGG8GGG8888888n556E4U
.....03333jV23m33333j1233333333333456645789888788888788I8I79)((][77onn444U6o8IIIIIIIIIIIIIIIIIII99999InME44UU
.....0AkAA1QCAAAAAAA1BCAAAAAAAAADAE56F54987GGG7GGGG878G88878I[[[7997nnUUU6EEonnnnnnnnnnnnnnnnnnnnnnnnn44UUUMU
.....H00002CC00000002CC0000000HHHH4F556698788878888I7IIII97I9997777onn5EE4EEE6E6EEEE6EEEEEE44EE6EE444E4EEEMMU
......lJJJJJJJJJJJJJJJJJJJJJJJJJJJ44EEEE989G887888I87IIII87IIIII7I99nn46EEEEE4EE4466EE4EE4EEE4ME44EEEEEEEE44U
......1KBKKBKKKBKKBBBBBBBBBBBBBBBBFFFFFF7G788878IIII7III9979II997977nnE6EFFFFFFFL54E44FFFFFF556M4EEFFFFFFFF4U
......2KKKKKKKKBBKBBBBBBBBBBBBBBB4LF5FFF7G98887I888878I8887IIIII7997nnMEEL5F55FF66EMEEFL5F556555MEEFFFFF5F55M
.......1KKKKKKBKKBBBBBBBBBBBBBBBBEFFF5657G7III78IIII7IIIII7II9997977nnU4EF555F65E5EUEM55555556EEU4EFFLF5566EU
.......2KKKKKKKKKBBBBBBBBBBBBBBBBM666555NOOONOOONNNNOP9I9I79I97977oonnUE45566EE665EUEM5565666EE4UE455666655EU
......1QCCKKKKKKKKKKKKKKBKBKKKKKKKM666E4ORRRRRRRRRSRST88II7III9I7777nnEE6MEEEEEE44U44EU6EE444M4UE44M66666E4UU
.......1QQCCCCCCCCCCCCCCCCCCCCCCCCEMUUUUPTTTTTTTTTTTTT9797797797777onnE444MUUUUUUU4EE4EMUUUUUUU44MMMMUUUUUUMU
.......2BBBBBBBBBBBBBBBKBKBBKKKB7945E66E9G7G8878II9I7I99997999997797nn44E4EEEEMM4EEEEM444E444EMMM4444444M444Uo
........2KVKKKKKKKKKKKKKVKVKVV99WW4556E4987III799799797979797799777onnE4M444M4444EEEEM444444EEE44444MM44EE44UI77
.........2CVVVVVVVVVVVVVVVVVVV9XXW45EEFF78788I799I9I79999I7999997997nnLF544EEFFFFFFF55MEM4FFFFFFF564M44FFFFFF8In
...........2CKVVVVVVVVVVVVVVV9GGGG4E44FF787I9777799777777779777777oonn566FM4E5555F5F55EUUEFF5F566655UMELF556MI99n
.............2CCKVVVVVVVVVVVV9WGWWWUUELF989I997979997977777o77o77o7onnFF56UU4FFF555E6E4UUEL56666656EUU4FFF56UIIIn
................2CCCCBKKKKKKK7888G88GM669999999999979979799997977779979o64U8M555566EEE4U8M66555566EMUI4F56E4U9I7n
.....................2CCCCCCC9GGGGG8G8M9WWWWWWWWWWWWWWGGWGGGGGGGGGGGGGG87U88GM6E4EEE4MUII845EE44444U8I846E4U888Io
.............................7W8GGGGWG9XWWWWWWWWGWWGGGWGGGGGGGGGGGGGGGG88o8888UUUUUUUU888IIUUUUUUUUIIIIIUUUI9II9n
.............................7G888G8887WWGGGGGGGGGGGGGGGGGG88G8G88888888In8IIIIIIIIIIIIIII888I8888I88III8II9999on
.............................9WGGGG888o8G888888888888III8III8IIIIIIIIIII9n888IIIII99I99I9IIIIIIIIII8II8I88II9I99n
.............................7888I88IIIoI9999999999999999977777777777777nI9III9III9II9II9II99II9I9999799979777oon
.............................oI8I8IIIIIIonnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI9II9IIIIIIIIIIIIIIIIII9II9I9I9999999997n
..............................7I99999799999nnnnnnnnnnnnnnnnnnnnnnnn99797797999999999979999799777777o7777777977on
..............................ooI9I99999I99999999I9I99999977979777797997979779777779799777977777o77oo777777777nn
................................onnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
`);

  const ramp = layer(77, 66, 68, `
........9
.......9W97
.....99W!!897
....9XXWW!!!!777
..%%%%@GWGGG!!!G97
97%_!!!@@WWWGW!!!G9o
9G%!!!!!!%%@GG888!!!997
7W%!!!!!!__!%@88888!!!G77
9W&?!=!!!!!!!!%@GG88GG!!!97
7997&?!==!!!!!!!@@GWWGWG!!!977
9WGG97&&&!=!!!!!!!%@@GGGGG!!!877
7WGWGG77G&?!=!!!!!__!@@II888I!!!77
97oGWGj127G&?!!!!!!!!!!%&GGGGG8!!!777
98I7oo1BC8779&?!==!!!!!!!%&88G8G88!!!97
oooG882CCGGGG77&??!=!!!!!!!@@@8G8GG8!!!77o
...onnIIon8888I7o8&?!=!!!!!__!@&8I8I8II!!!9o
......on8I7nGGGGG97G&?!=!!!!!!!!@@888888I!!!77
........oooIooI8888978&?!=!!!!!!!!@&I88IIIII!!!9o
...........no87oG8G8877I&?!==!!!!!!!@%@888G8G8!!!9o
.............oooonGGGG897I&??!===!!!__=@&88888II!!!77
................ononoI8G89778&?===!!=!!==@&8IIIIIII!!!77
...................ononI888I97I&?==========@@888IIIII!!!o7
.....................onon8888I9oI&?=,,====!==@&IIIIIIIII!!!o
........................oon8GG88778???=,=======@@&II8II88I!!!o7
..........................onoIIIIjV199&?=,,,,===!=@&III99I99!!!!o
.............................on8I1QC77II??,,,,,,=,==@&88IIII8II!!77o
...............................on2CCII7779??,%%,,,,,,,@&999I99977I7n
..................................nn888887oI&??,%,,,,,,,@@&IIIIIII7n
....................................onIIIIIo799&?%%%%%%%,,,@&999977n
......................................onIIIII7o9I??%@%%%%%%%%@?9II9n
........................................nn99I997o99&?@@@@%%@%@?9997n
..........................................nnIIIIIo79I???@@@@@&?777on
............................................onIIIII77999??@&&&?7ooon
..............................................nnn9I9j12n77?????onnnn
.................................................nnI1BCIooooonnn
...................................................o2CC999onn
.....................................................nn9I9n
.......................................................nnnn
`);

  const sack = layer(100, 96, 49, `
........................#
............~~~~~##~#~~~m~#~#~#~#~~##
........~~~~jjjjjjjjjjjj<jjjjjjjmjjjm####
.....#~~jjjjj^^^^<^<<^^<><^^<<<<<<<|jjjjj##{}
.....~jjj^<^^$$$$$$$$$$$>$$$$$>$$>>><<<|mmm{
....#mjj<$>>>>>>>>>>>>>>>>À>>>>ÀÀÀÀÀÀÀÀÁÂÃÃÄ}
.....{ÃÃÃ|ÂÂÂÀÀÁÁÁÁÁÁÁÁÁÁÁÁÁÁÁÁ^ÁÁ^^ÂÂÂÂÄ~Ä}
......{}Ä~~~~|ÂÂÂÂÂÂÂÂÂÂ^ÂÂÂÂÂÂÂÂÂÂÂ#####}}
........{}}}~#~###~#####Â############}}}}
.........{Ãm{}}}}}}}}}}}Ä}}}}}}}}}}}}ÄÄ~{
..........{mmÃmÃÃmmjmmmm}mjjmmÃÄÄÄÄÃÄÄ#}
...........~ÃÃÃmmmjmmÃÃmjjjmÃÃÃÃÃÄÄÄÄ~}
........#..{ÃÃmmmÃmÃÃmjmmmmmÃÃÃÃÄÄ~~~~}#
.........#..~mmÃÃmÃjjmmmmmÃmmÃÄÄÄÄÄÄÄ}#
.........~~#~mÃmmmjmÃmÃÃmmmmÄÄÄÄÄÃÃÃ~~{
.........#mm#mjmjmmÃmmmmmmÃÄÃÃÃÃÃÄÄ~~Ã}
..........#mm~~~~~~~~~~~~~~~~#~#~~~~~}
..........#Ã~~jjjjjjjjjjjjjjjjjjjj~~Ä{}
..........#Ãm~~~jjjjjjjjjmjmmmmmj~~Ä~}{
..........#~mmjj~~jjjjjjjjmmmmmm~~~~}~}
.........#m~jmmmmj~~~jjjjjmmmmm~~Ä~~}ÃÄ{
.........~m~ÃÃmmmmjj~~jjjjmmmm~~~~~~}~~{
........~Ãm#ÃÃÃÃÃmm~~jjjjjmmmm~~~~~~}ÄÃÃ{
.......~mÃjm#mÃÃÃÃ~~mjjjjjmjmÃ~~~~Ä#}ÄÃÄÄ#
......#jmjÃm#jÃÃÃ~~ÃmmjmjjjmÃÄÄ~~~~#}ÄÄÄ~}
......#mmÃÃmjjÃÃ~~ÃÃmmmmmjjmÃÄÄ~~~Ä~{ÃÄÃÄÄ#
.....~jÄÃÃmjj#m~~ÃÃÃmmmmmmjÃÃÃÃÄ~ÄÄÄÄ{Ä~Ä~~}
....#mmmmmjjj#~~mmÃÃmÄÃmmmjÃÃÃÃÃ~~ÄÄ~}~~~~~}
....~mmjjmjÃm~~mmmmÃmmmÃÃÃmjÃÃÄÄÄ~~Ä~}ÄÄÄÄ~~}
...#jmmmÃjjm~~mmmÃÃÃÃÃÃÃÃÃÃjÃÃÃÃÄÄÄÄÄÄ{ÃÄ~~~Ä{
...~mÃÃÃmjm~~#jÃÃÃÃÃÃÃÃÄÃÃÃjÄÄÃÃÃÄÃÄÄ~}~~~~ÄÄ{
..#mÃmmjjmmÃÄ~jmÃmÃÃÃÃÃÃmÃÄjjÄÃÄÄÃÄÄÄ~}~ÄÄ~#~##
..~jmÃjjÃmmÃ#jjjjjmmÃmÃÃÃÃ~ÄjmÃÃÃÄ~ÄÄÄÄ{Ã#Ä~~#}
.~mmmÃÃÃmÃmÃ~jjjmmmmÃÃÃÃ~Ã~~jÄ~ÄÄÃÄÄÄÄ~}~ÄÄ~Ä~}
.#mmÃÃÃmmjm~jjjjjjmjÃÄÄÄÄ~~~#Ä~ÄÄÄÄÄÄÄ~}Ä~Ä~Ä##{
.#mÃÃjmmÃÃÃ~jjjjmjmmÃÃÄ~~~~~~~~~ÄÄ#ÄÃÄÃÄ{ÄÄ####}
~ÃmjÃÃmÃÃm#jjjjjjjmÃÄ~~~~~~#####~~~~ÃÄÄ~}~~~Ä~#}
~mÃÃÃÃÃjÃm~jjjjmmÃÄÄÄÄÄ~~~#####~~~~~~~~#}~ÄÄ~~~~}
~ÃÃÄÃmmÃÃÃ~jjmmmÃÄ~~ÄÄÄ~Ä~~#{###~#Ä~~##~}{~~~~~~}
#ÃÃmmÃmÃÄ#mjmÃÃÄ~Ä~~ÄÄ~~~~############}}~~~ÄÄÄÄ#}
~mmmÄÄÃÄÃ#mmÄ~~~Ä~Ä##~Ä~~~########{{}}~~~~~~~~#{}
~ÃÃÄÃÃÃÃ~mÃ~~#~~~~~~~ÄÄ~~~~####{{{{}~~~~ÄÄÄ~##{#}
{~ÄÃmÃ~Ã#Ä#{{#~~~~~~ÄÄÄ#~~~#~##{{}}##Ä~~~###~#~#}
.#mÃÃÄÃ#}}}}}{~{####~~Ä~~~###{{}}#Ä~Ã~~###~~~##}
.#ÄÄ~~ÄÄÄÄÄ~Ä~{}}}}}}ÄÄ##~~##}}Ä~ÄÃ###~~~~~~{#{}
.#{ÄÄÄÄ~Ä~~~ÃÄÄ~Ä~#~Ä{}~~~}}}~#Ä~######Ä~~{##{}
...#Ã~~~~~~~~Ä~##~Ä~#~~~~~~Ä~Ã~~~~##Ä~~###{##}
....#}~Ä~~~~Ä~~#~~~~##~#~Ä~Ä~##~~{~~~###~~##}}
......{{}~#~ÄÄ~ÄÄ~~###Ä~~#~###~~~~###{####}}
.........{}}Ä####~##Ä~~~####ÄÄ~~##{##~#}}}
............{}}}{Ä~~~##{######{####}}}}
.................{{{{}}}}}}}}}}}}}}
`);

  const tie = layer(107, 104, 41, `
.....................%%%%%@
....................%!,=!==@.......@%@@&
...................%!%????==&....%@_=,,,&
...................%!?....@=?...%_=%??,,?
...................@=&....&%/.@@!,??..@%?
.997...............&==@@@@**;/)=??o...@@?
9XXX9997............&?==,%*:;()?WGn.@@,%?
9WGGWWGG79997977777777&??/(;;(*[&&&@,%%?
oG88GGGGGGGGGGGGGGGGGG8888/((][o???????
.onnIIIIIIIIIIIIIIII9I9999)[*[[87
....onnn999999999979779nn98n[o8887
........onnnnnnnnnnnnnn..78n..oI8Io
........................98o....oIIIo
........................78n.....oIIIo
.......................98n.......oIIn
......................988n........onn
......................78n
......................onn
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }

  const {round, max, min} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const grain=pulse(t,5,45,57,68);
    place(mill);
    place(ramp);
    place(sack,0,0,0,124,147,.79+.21*grain,.65+.35*grain);
    if(t>4&&t<46)for(let j=0;j<3;j++){
     const v=(t+j*3)%max(3,8-round(grain*5)),x=136-round(v*1.4)+2*j-2,y=98+round(v*2.45);
     oval(x,y,2,3,0xff2e7adb);oval(x,y-1,1,2,0xff66dcff);oval(x,y-2,1,0,0xffe3ffff);
    }
    if(t>45&&t<=61)place(tie,0,0,0,124,111,min(1,(t-45)/7),1);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return grainmill_hi;
},
function(){
const persimmon_hi = (() => {
  // 秋の柿の実　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "652d2b 863e29 ef9b43 f5bf71 e2984c c17136 a3502a 451d2b 271226 be592a ffd98b fdbd62 72302b 9a4126 db7a2e 481929 1c714d 145041 66d888 3ab570 249459 a5efa0 10363a 32883c 50ae3c 0a1b2a 21643b a6e958 7bce43 124337 d5f97a 102636 be3619 dc5115 ff9720 f87817 98222a ffbb39 ffda76 64182a fff4bf fff29a fffff4 ffffe3 c52633".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const branch = layer(13, 19, 121, `
..................................................................................................................00000
................................................................................................................12234450
..............................................................................................................12226566667
............................................................................................................0222555566618
.................99D......................................................................................022254445445568
................9AABC............................010....................................................02225566566566668
...............9AABBBC0..........................05400................................................0222454454544556618
..............0DABBBB2C10........................755447.............................................02225565565566566608
..............0DBBBB22EC510.......................055540..........................................222344455555555566618
..............05CBB22E9F22500......................7655500.....................................12225565556666161110088
..............044C2B2E9F42225100....................7555440..................................22224445444775566610188
..............7655C2E9F44442224510...................7655557..............................222255556656777616110088
...............7555FFF544554552225110.................7655557..........................2222445556567776611110088
................746555455555556552225010...............0555557.....................122224555555657775661611188
.................0865555554555555GGHHHGGHHGHGHHM.......76655557................02222565556666617776161611188
...................77666566565GGGIIIIIJIJJJJJJJKHHHM....76655557.........012222245455565555577766616110088
.....................076156GGGIIIIJJJJJJJJJJJJKKJJKGHGH1076665557002222222265566667777777777766661111188
.......................78GGIIIIJJIJIJJJJJJJJJJJJKJKKKKGHH222222222224454555555555556566666666166111888
.......................GGLIIIIIIIIJJJJIJJJJJJJJJJKJKKKKGGHM7665555766616661616166666666661111100088
.....................GGIIIIIIIIIIIIIIJJIJJJJJJJNJJKKKKKKKGGHH666555766665566666555566566666110888
....................GLLIIIIIIIIIIIIIIIJINJJJJJJJNJJKKKKKKKGGHM56555576616166661666161110010888
..................GGLIIIIIIIIIIIINIIIJIIINJJJJJJJNJKJKKKKKGGGHHM666686655656655666111118888
.................GLLIIIIIINIIIIIIINIIIJIIJNJJJJJJJNKJJKKKKKGGGHHHM665766616666600000888
................GIIIIIIIIIINIIIIIIINIIIJIIJNOOOOOOONOOOOOOOOOOGHP6666571100000088888
..............GGIIIIIIIIIIIINIIIIIIINIOOOOOONJJJNJJJNKKKKKKKGGHP666665670888888
.............GIIIIIIIIIIIIIIINIIIIOOONOIIJJJJNJJNJJJJJKKKKKGGGP7111666188
............GIIIIIIIIIIIIIIIIINOOOOIIININJJJJJJNJJJJKKKKKKGGGP..71661118
...........GIIIIIIIIIIIIIIIIOOONIIIJJJIJNJJJJJJNJKJJJKKKKKKKGP...7610108
..........GIJIIIIIIIIIIIIOOOIIIINJJJJJJNJJJJJJJNJKJKKKKKKGKGP....7100708
.........GIIIIIIIIIIIIOOOIIIIIIJNIJJJJJNJJJJJJNJKKKJKKKKKKGP......88888
........GIIIIJIJIIIJOOOINIIIIJJNIJJJJJJNJJJJJJNJKKKKKKKKGGP
.......GIJJJJJJIJIOOOJJJNJJJJJJNJJJJJJNJJJJJJJKKKKKKKKKGGP
......GIJJJJJJJOOOJIIJJNJJIIJJJNJJJJJJNJJJJKKKKKKKKKKKGGPP
.....GJJJJJJJOOOJJJJJJJNJJJJJJNJJJJJJJJKJJKKKKKKKKKKKGGP
....HJJJJJJOOOJJJJJJJJJNJJJJJJNJJJJJJJKJJJJKKKKKKKKGGPP
....GJKKJOOOJJJJJJJJJJNJJJJJJJJJJJKJJKKKKKKKKKKKKKGGP
...GKKKKOOKKJKKJJJJJJJNKJJJJJJJJJJJKKKKKKKKKKKKGGGPP
..GKGGGKKKKKKKKKKJJKKJJKJKJKKJJKKKKKKKKKKKKKKKGGPP
.HGGHHHGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKGGGGPP
HMPPPPPPPPPGGGGGKKKKKKKKKKKKKKKKKKKKKKKKGGGGPP
...........MPPPPGGGGKKKKKKKKKGGGGGGKKGGGGHPP
................PPPPGGGGGGGGGGGGGGGGGHHPPP
....................MPPPPPPGGHHGHPPPPPP
...........................MPPPPP
`);

  const leaf = layer(84, 27, 59, `
.....................NNNNQ
.................NQNNRRRRSQNQ
...............NNRRRRRRSSSRRSQNQ
.............NNRRRRSRRSRRRRRSRRSQ
............NRRSRSSRRRRRRSRRSRRRRQT
..........NNRRSRRRRRRRRRRRRRRRRSSSSQ
.........NRRRRRRRRRRRRRRRRRRRRRRRRRRT
........NRSRRRRRRRRRRRRRSSSSSSSSRSRRRQQ
.......NRRRRRRRRRRRRRRRSSRRRRRRRRRRRSSST
......NRSRRRRRRRRRRRURSSRRRRRRRSSSRSSSSST
.....NRSRRRRRRRRRRRRRSSRRRRRRRSSRRRRSRSSSQ
....NRSSRRRRRRRRRRRRSSRRRRRRRSORRSSSSSSSSST
....NRRSRRRRRRRRRRRSSRRRRRRRRSRRRRSUSSSSSSSTT
...RRRRRRRRRRRRRNRRSRRRRRRRRSRRRRRRSRSSSSSSSSS
..RRRRRRRRRRRRRRNRRRRRRRRRRSSRRRRRRSRSSSSSSRSST
.QQQQQQQQQQQQQQQNQRRRRRNSRSSRRRRSRRSSSSSSSSSSSST
QQQQQQQQQQQQQQQQNQQQQQQNRSSRRRRRRURSSSSSSSSSSSOSQQ
..QSSSRRSRRRRRRRRNQQQQQNQQRRRRRRRRSSSSSSSSSOSSSSSSS
...QSSRRSRRRRRRRRNRRRRRNQQQQQSRRRSRSSSSOSSSSSSOOOOOT
....TVRSSRSRRRRRRNRRRRRNNRQQNQNSSSRRSOSSSSSSSOOOOOOOT
......TSSRRSRRRRRNRRRRRRNRRRRQNQQSRRRSSSSSSSOOOSOSOONQT
.......QRSSRSRRRRNNRSRRRNRRRRSNQQQQSSRRSOSSSOSOOOOOOONV
........QRRRSSRRRRNNRRRRNSSSRSNOSSQQQSRRSSSSOOOOOOOONNV
.........TSRRRRRSSSNRRSRNNSSSSSNSSSSQQQSSROSOOOOOONSSSS
..........TSSSSSSSSQNSSSSNNSSSSNSSSSSNQQSRROOOOOOOSSNNV
...........TSSSSSSSRNNSRSSNSSOONSSSSSNSQQORROOOOOOSNNNNT
............TSSSSSSSSNSSSRNOOSSNNSSSONSSSNQSROOONSSNNNQV
.............TSSSSSSSSSSSSSNNSSSQNSSOSNSOOQTORONSSNNNNQV
..............TOSSSSRSSSSSSSSSSSSNNSSSNOOOOQNQRSSNNNNQQV
...............QSSSSSSSSSSSSSOOSOONNSONOOOOONNQSRNNNQQQQV
...............TSSSSOSSSSSSSSOSOOSONOOOOOOOONOQQRRNNQQQTV
................TSOSSROSSSSNOOOOOOOOOOONOONNNNNQQRRQQQTVV
.................QOOOOOOSSOOONOOOOOOOOSONNNNNNNNNQRQQTTVV
.................TOOOOOOOOOOOOOOOOOOSNNNNNQNNNNNQQQRTTTTTT
..................TOOOOOOOOOOOOOOONONNNNNNNNNNNQQQQQRTTTVV
...................QOOOOOOOONONOONONNNNNNNNNNNQQQTTTQQTTVV
...................TONONONONNNNNONNNNNNNNNNNQNNNTVTTTQVTVV
....................QNNNNNNNNNNNNQQNQQQQQQQQTTVNNNTVVVQVVTT
....................TVVVVVVVVVVVVVVVVVVVVVVVVV....VVVVVQVVV
.......................................................VVVV
..........................................................V
`);

  const fruit = layer(25, 36, 111, `
....................................................D.....7
......................M..........................999BD9C10
.......................GHGGGH...................9AAABABBC8
.......................HILLLIGGGGH.............DBBBBB222EF..............HHGHHGGHHH
........................GIISSLLLIIGGGH..........C22E2EE9F8...........GHHIIIIIIIIJJHHHM
........................HJJISSSIIIIIIJGHH.......1CFF9FFF68........GHHIIIIJIJJJJJJJJIKKHHM
.........................HJIIISSSIIIIIIIJHGHH...0333F45568.......GIIIJJJJJJJJJJJJJKKKGKGMMMP
..........................HIIIIIISSIIIIIJIIIJHGG0343445568.....GGIIJJJJJJJJJJKKKKGGGGPPP
..........................HJJJIIIIISSSIIIIJIJIII0344445568....GIIJJJJJJJJJKKKGKGGGPPP
...........................HJJJJIIJIISSSJIIIJIJJ1343455568...GIJJJJJJJJJKKKKKGGPPP
............................MJJJJJJJJJISSJIJJJJI0344455568..GIJJJJJJJKJKKKKGHPP
.............................MJJJJJJJJIJJJIJJJJJ134445568..HIJJJJJJJJKKKKGGHP
..............................MJJJJJJJJJJJJJJJJJ034445568.HIJJJJJJJJKKKGKGHP
...............................MJJJJJJJJJJJJJJJJ034445568GJJJJJJJJKKKKGGHHP
................................MKKKJJKJJJJJJJJJ034445568IJJJJJKKKKKKGGHPP
............................GGGHHHHGHGHHHMKJJJJK034445568JJJJJGGGHGGGGHPW
......................GGHGHGIIIIIIIIIJIIJKHGHMKK044445568JJGGGJIIIIIIIJHGMXWXXXW
................GGHGGGLLILILIIIIIIJIJJJJJJJJJKHM034445568GGJJIJIIIIIIIIIIIHHYYYZWWWWW
..........HMHHGGIIILLLIIIIIIIIIIIIIIJIJJJJJKKKKK034445568JJJJIIIIIIIIIIIIIIIHZZZZZZZXWWW
............MJIIIIIIIIIIIIIIIIIIIIIJJJJJJJJKJKKK034455568JJJIIIISSSSIIIIIIIIIHXWZZZZZZZXWWW
.............MIIISSSSSSSSSSSSSSSSSSSSSSSJJJJJKK1344455568JJJIIIIIIIISSSSSSSIIIHMWXaZZZXXXXXWWW
..............MMIIIIIIIIIIIIIIIIIJIJJJJJSSSSSS044444555667GMIIIIIIIIIIIIIIISSSSSMZXXXWZZXXXXZXWW
................MIIIIIIIIIIIIJIIIJJJJJJJJKKK0755555555556677HGGMPIIIIIIIIIIJIJJSSHMZZXWaZXXXXXXXWa
................XMJJJJJIIJIIIJJIJJJJJJJJKJKKKK7855555556111878JMIIIIIIIIIIIIJJJJSSJHHXXXXWXXXXXXXXa
..............XXYYMPJJJIJJJJJJJJJJJJJJJKKKKKKKII88566666888JJKHMIIIIIIIJJJIJIJJJJSSJJMZXXXaZXXXXXXXWa
.............XYYYYYXMJJJJJJJJJJJJJKJJKKKKKKGGIJJII788888JJJJGHGPIIIIJIIJJJJJJJJJJJJSSKHMZXXXaXXXXXXXXa
............XZZYYXXYYMKJKJJJKKJKJKKKKKKKGGGHIILJJSSKJJIJJKKGGGPJIJJJIIIJJJJJJJJJJJKKSSKGHMXXXWXXXXXXXWa
...........XYZYYXYYYYYMKKKKKKKKKKKGGGGGGPGGIIJJISJJIIJKKKKKKGHPJJJJJJJJJJJJJJJJJKKKKKSSGGPZZXXWWWXaXXXXa
..........XYYYXXYYYYbYYPPPPPPPGGGGPPPPPPGILJJJSSIIJJJKGJKJKKHPPJKKJJJJJJJJJJKKKKKKKKGGSSGHMZXXXXWXXWXXXXa
.........XYZYZYYYYYbbbbbbcbbbbMPPPcYbbbHLJJKJSSJJJKKKKKJJKKHPYbMPPJKKKKKKKKKPPPPPKGGGGGHGHPZZXXZXaXWWXXWXa
........XYZZXYYYYYYYYbbbbbbbccbcbcbcccHIJKJJSSJJJKJJKKJGKHMPbbcbbbMPPPPPPPPPYYYYYMPPGHHHHMMMZXZXXXaWXXXWWd
.......XYZZXYYYYbYYbbbbbbbbbcbbcbcccHGJJIJSSJKKKJJJJKGKGHGPbbbbYbbYYbbbYbZYYYYYYYYYYMPPMPPPPZZXXXXXaWXXXXWW
.......XYZXYYYYbYYYbYbbbbbbbbccccbccGJJIJSSKGKKJKKGGHGGGGPbbbbcbbbbbbbYYYYYYYcYYYYYYZZZMPPPPPZZXXXXXaXXXWWXa
......XYZXYYYYYYbbbbbbbbbbbcbbcccccGLJJSSKKJKJKKGGGGGHHPPYbbbbbbbYYbZbbbbYYYYYYYYZYYYYYZZZPPPZZZZXXXXaXWWXWd
.....XYZXYYYYYYbYbbbbebbcbcccccceeGLJSSSJJKKKGKGGGGGGPPbbbbbbbbbbbbbbbYYYYYYYYYYYYYYYYYYZZZZZZZZXXXXXWaWWXWXa
.....XYXYZYYYYbbYbbbbbbccbYbbbbbbGJJSSKKKJKGHGHGKGPPPbbbbbbbbbbcbbbbbbYYZYYZYYYYYYbYYYYYYZZZZZZZXXXXXWaWWWWWd
....XYYZYYYbbbbbbcbbbbbbbcbbbbbbGIJKKKKGHHGGGHPPPPbbbbbbbbbbbbbbbbYYbbYYYYZYYYYYYYYYZZZYZZZZYZXZZZXXXXWWWWWWd
....XYXYZYYYbYbbbbbbbbbbbbbbcffHJJJJKGGHPPPMPPbbbbbbbbcbbbbbbbbbbbbbbYbYYYYYYYYYYYYYYbYYYZZZZZZZZYXXXXXWaWWWWa
...XYXXYZYYYYbbbcYbbbbbbbcfffffHIKGGHMPPbbYbbbbbbbbbbbbbbbbbbbcbbbbbbbbYbbYYYYYYYYYYYYYZZZYZZZZZZZZXXXXWaWWWWd
...WYXYYYbYYbbbbbbbbcbbbffffffGJKGHPMbbbbbbbbbbbbbbbbbbbbccbbbbcbbbbYYYbYYbYYZZYYYYYYYZZZZZZZZZZZZZZXXXWWaWWWd
...XYXYYYYYbbbbbbbbbbYfffggffHKKHPPbbbbcbbbbbbbcbbbbbbbbbbbbbbbbbbbYYYbYYYYYYYYYYYYYYYYYZYZZZZZZZZZXXXXXWdWWWWa
..XYXYYYYYYbbbbbbbbbbffggggfGKHPPfZbccbbbbbbbbbbbbbbbbbbbcbbbbbbbbbbbbbbbYYYYYYYYYYYYYYYYYZZZZZZZZZZZZXXXZaWWWd
..XYXYYYYbYbbYbbYbbbfggggggHKPPfffbbbccbbbbbbbbcbcbbbbbYbbbbbbbbcbbbZbbYYYYYYYYYYYYYYYYZYZZZZZZZZZZXXZXXXWdWWad
..XXYYYZYYYbbbbbbbffggggggHPPffffbbbYbbbbbbbZbbbbYbbbbbYbbbbbbbbbYbbcbbYbYYYYYbYXYYYYYYYYYZZZZZZZZZZZXXXXWaWWWd
.XYWYYbYYbbbbbbbcffgggggggfffffffbbbbbbbbbbbbYbbbYbbbbbbbbbbbbbbbbbYYbbYYYYYYYYYYYYYYYYZZYZZZZZZZZZZZXXXXXZaWad
.XYXYYYYYYbYbbbbffgggggggfffffffbbbbbbbbbbbbbbbbbcccbbbbbbbbbbbbYbYbYbbYbYYYYYYYZYYbYYYZYZZYZZZZZZZZXXXXXXWdWad
.WYXYYYYYbbcbbbbfgggggggfffffffbbbcbbbbbbbbbcbbbcbcbbbbbbcbcbbbbbbbbbbYbYYYYZbYYYYYYYYYYYZYZZZZZZZZZZZXXXXWdWad
.XXYYYYYYYZYbbbfgggggggffffffffbbbbbbbbbbbbbbbbcbYbbbbbbbbbbbbbbbbYYYZYbYYbYYYYYYYbYYYYYYYYZZZZZZZZZXXXXXXWZaWd
.XXYYYYYYbbbbcffggggggffffffffcbbbbbbbcbbbbbccbbbbYbbbbbbbbbbbbYbbbbbYZYYYYZYYbYYYYYYYZYZYYZZZZZZZZZZZXXXXXWdWd
.WWYYYZbYYbbbbffggggfffffffffbbbbbbbbbbbbbbbcbbbbbbcbbbbbbbbbbbbYbbbYYbbbbYYbYYYYYYYYYYYYYZZZZZZZYXZZXZXXXXWdWd
.XXYYYYYbYbbbfffggfffffffffbbbYbbbbbbbbbbbcbbbbbbbbbbbbbbbbbbbbbbbbbZYYYbZYYYYYYYYYYYYYYZYYZZZZZXZZZXYXXXXXWdWd
.XXYYYYYYYbbbfffffffffffffbbbbbbcbbbbbbbbbbbbbbbbbbbbbbbYbbbbbbbbbYYYYYZYYYYYYYYZYYYYYYYZYZZZZZYZZZZXXXXXXXWdWd
XYXYYYbbbbbbYffffffffffffbbbbbbbbbbcbbbcbbbbcbbbbbbbbbbbbbbbbcbbeYYbYYYYYYbYZYYYYYYYYYZZZYYZZZZYZZZXZZXXXXXWdWd
XYWYYYYYYbbbbffffffffffYbcbbbbbcbYbbbbbbcbbbbbbbbbbbbbbbbbbYbbbYYYbYYYbbYYYYYYYYYYYYYYbZYZZZZZXZZZZZZXXXXXXWdWd
XYXYYYYYYbbbhffffffffbbcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcbbbbbYbbbYbbbYYYYYYYYYYYYYYYYYYYYYZZYZZZZZZZZZZXXXXXXWdWd
WWZYYYYYYbbhbbbfffbbbbbbbbbbbbbbbbbbbbcbbbbbbbYbbbYbbbbbbbYbbYYbbbYYYYYbYYYYZYYYYYYYYYYZZZZZZZZZYZZZZXXXXXXWdWd
XYWYYYYYYbbbbYbbbbbbbbbcbcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbYbYbbYYbYbYYYYYYYYbYYYYYYYYYYZYZZZZZZZZZZZZZZZXXXXXXWdWd
WYXYYYYYYbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbYbbbbbbbbbbbcbcYbbbYbbbYYYYYYYYYYYYYYYYYYYYYYYZZZZZZZZZZXZZZZXXXXXXXWdWd
WYXYYYYYYbbbbbbbbbbbbbbcbbcbbbbbbbbYbbbbbbYbbbbbbbcbbbbbbbYYYYYbYYYYYYYYYYYYYYYYYYYYYZZZZZZZZZZZZZXZXYXXXXXXdWd
WYXYYYYYbbbbbbbbbbbbbbbbbbbbbbcbbbbbbbcbbbbbbbbbbbYbbbcbbYbbbbYYYYYYYYYYYYYYYYYYYYYZYZZYZZZZZZZZZZZXYYXXXXXXdd
WYXYYYYYYbbbcbbcbbbbbbbbbbbbbbbbbbbbbbbbbbbcbbbbYbbbbbbYbbcbbYbYYYYYYYYYYYYYZYZYYYYYYZZZZZZZZZZZZZZXYXXXXWWXdd
WYWYYYYYYbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbYbbbbbbbYYYYbbYbbYbYbYYYYYYYYYYYYYYYYYYYYZZYYZbYZZZZZZZXZZZXYXXXXWZXdd
WYWZYYYYYYbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbYbbbbbYbbbbbbbbbYYYbYYYZYYYYYYYYYYZYYYYYYZYZZZZYZZZYZZXZZZYXXXXXWZXdd
WYZWYYYYYYbbbbbbbbYbbbbbbbbbbbbbbbbbbYbbbbYYbYbYbYYbYbbYbbbbYYYYYYYYYYYYYYYbYYYXZbZZYZZZZZZZZZZXZXXbXXXXXWXdWd
WYYXYYYYYYcbbbbbbbbbbbcbbbYbbbYcbbYYbbYbbbYbbbbbYcYYbbYbYYbbYYYYYYbYZYZYYYYYYYYYZYZXYZZZZZZZZZZZZZbYXZXXXZXdWd
WYYWYYYYYYYbbbbbbbbbYbbcYbbYbbYbYcbYYYbbYYbYbYZYYbYYbYbYYbYYYYYYYYYYbYbYYYYYZYYYZZZZZZXZZZZZZZYXXXYXXXXXXZXdd
XYZXYZYYbYYbbbYbbbbbbbbbbYYcYbbbYbbbbbYYYYYYbcbYYbYYYYYYbYYYYYYYYYYYYYYbYYYYYYZZZZZZZZXZZZZZZZZXXYXXXXXXZZXdd
WYZWZZYYYYYYbbbbbbbbbbcYbZYYbYbYYYbYYbYYYbbYYYbYYYYYYYYbYYbYYYYYYZYYYYbYYZZbYZZZXZZZZZZZZZZZZZZZZZXXXXXWZXdWd
XYYYWYYbYYYYbbbbcbbbYYYbYYZYYYYYbYYbYYbYbbYYYYbYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZYZZZZZZZZZZZZZXXZXXYYXXXXXZZXdWd
WYZZXZYYYYYYbbbbbYYYYYYYbYbYYYYYYYbYYYbbYbYbYYYbZYbYbYYbYYYYYZYYYYYYYYYbYYZZYZZZZZZZYZXZZZZXZZXXYXXXXXXZXXdWd
WZZZaZZZYYYYYYYYYYYYYYYZYYYYYZYYYYYbYYYYYYYYYYYYYYYYYYYYbYYYYYYYYYYYYYYYYZYYZYZZZZZZZZZZZZZXXXXXXXZXXXZXXdWd
WZZZZWZYZZYYYZYYYYYYYYYYYbYYYYYYYYYYYYYYYYYYYZYYYYYYYZYYYYYYYYYYYYYYYYYZYZZZYZZZZZZZZZZZZXXXXZXXXXXXXZZXdWWd
WZZZZaZZZYZYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZYYYYYYYYYYZYZYYZZZYZXZZZZZZZZZYZXXZXXXXXXXXZXZXdWWWd
WZZZZYWZZYYYYYXYYYYYZYYYYYYYYYYYbYYYYYYYYYYYYYYYYYYYYYYYYZYYYYYYYYYZYYYZZZZZZZZZZZZZZZXZYZXXXXXZXXXXZWXdWWad
XZZZZZaZZZZZZYYYYYYYYZYYYYYYYYYYYYYYYbYbYYYbYYYYYYYYYbYYYYbYYbYYZYZZYZZZYZZZZZZZZYZZZZZZXXZXXXXXXXXZXXdWWWd
XZXZZZXWZZZZZYYYYYYYZYZYYYYYYYYYYYYYYYYYYYZYbYYYYYYYYYYYYYYYYYYYYYYYYXZYZZZZZZZZZZZZXZZZZXXXXXXXXWZZXdWWWWd
WZXZZZZWZZZZZZYYZYZYYZYYYYYYYbYYYYYYbYYZYYZYYYYYYYYYYYYZYYYZYZZZYZZXZYZZZZZZZXZZZZZZXXXXXWXXXXXXXZZXdWXWad
XXXXZZZZWZZZZZZZYYZZZYYYYYYYYYbYYYYYYYYYYYYYYYYYYYYYYYbYYYZZYYZZZZZXZZYZZZZZZZZZZZZXXXXXXXXXXXXWZZZdWiWWad
WXXXZZZZaXZZZZZZYYZZXZYYYYZYYYYYYYYYYbYYYYYYYYYYYYYZZYYZZYYZYZZYZZZZZZZZZZZZZZZXXZXZXXXXXXXXXXXZZZXdWiWad
.aXXXZZZZaYYZZZXZZZYZZZZYbYYYYYYYbYYYYYYbYbYYYZYYZYYYYZYYYZYZZZZZZZZZZZZZZXZWZZZZXXZXXYYXXXXXXZZXXdZiWWWd
..aXXXZZZiWXZZZZZZZZZZYZYYZYYYYZYYYYYZYYYYYYZZZYYYYZYYZZZZYZZYZZZZZZZZZZZZZZZbWZXXXXXYYXXXXXXZZZXdXiiWWd
...aXXZZZiWXZZZZZZZZZZZZZZYYZbYZYYZZYYYZYYZZZZYZZXYZYXZZZZZYZZZZZZZZZZZZZZZZXZXZZXXXYYXXXXXXZZZXdXWiWWad
....aWXZZZiaXZZZZYZZZZZZZYZYZZZZZZZYZZZYZZYZYZZZZZZZZZZZZZZZZZZZZZZZXZZZZXXZZZXXXZXYYXXXXXXZZXWdXWiWWad
.....aXXZZiiaXZXZZXZZZZXZZZZZZYZZYYYZZZZYZZZZYZZYYZZZZXZZZZZZZZZZZYZZZZXZXZZWZXXXWYYZXXXXZZXXddWWiiWad
......aXXXXiiaXXWXXZZZZZZZZXZXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZXXZXXXXXYYXXXXWZYZXdXWWiiWWad
.......aZXZZiiaXXXZZZZZZZZZYZZZZZZZZZZZZYZZZZZYZZZZZZZZZZZZZZZZZZZZZZXXZZXXZXXXXbbXXXWZXZZXdWWWiiWWad
........aXZZZiiaXXXZXZZZZZZZZZXZZZZZZZZZZZXZZZZYZZZZZXZZZZZZZZZZZZXXXXXXZXXXXXXZYXXXWZZZXXdXWXiiWaad
.........aXXXZiiaWXXXZXZZZZYZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZXYXXXZXXXXXXXXYYXXXZXXZXddXXXiiWaWad
..........aaXXZiiadXXXXZXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZZZYZZZXXZXXXXXXXYYXXXZZZZXdWXWWiiWWWad
............aXXZiiZaXWXXXZXZXZZXXXZXZZZZZZZZZZZYZZZZZXXZXZXXXZXXXXXXXXXXZXXYYYWXZZZXXddXWWWiiWWWad
.............aXXXiiiaaaWXXXXYXZXXZXXXZZXZZZZZZXXZZXZZZYXZZZXXXXXXXXXXXZXYYYXXXZZXXXddXXWWiiiWWWad
..............aXZXXiiZadXWXXXXXXXXXXXZZXZXXXXXZZXXXXXXXXXXXXXXXXXXWXXYYYYXXZZZZZXXdXXXWWiiWWaXad
...............aXXXZiiZZadXaXZXXXXXXXXXWXXWXXXXXXXXXXWXXXXXWXXXXXXXYYYXXWZZXZXXXddXXXXWiiWWWWad
................adXWXZiiZZddWWaXXXXXXXXXXXXXXXXXXXXXZXXXXXXXXXXXXYbXXXZYZXZXXdddXXXXXiiXWaWaad
..................aXXXZiiiXZaddXWWXZXXXXWXXXXXXXXXXXZXXXXXXXWWXWZXWZZZZZXXXddXXXXWWiiiWWXXadd
...................adXXXXiiiZXXaddWWWWXXXXXXXXXXXXXXXXXXXXZWXXXZXZXZZXWXdddXXWXWXWiiWWWXWad
.....................aXXXXXiiiXZXXadddXWaWWXXXXZWXWXXWWXXXXZZZZZXXXXXdddXXWXWXXWiiWWWWWaad
......................adXWXXXiiiXXXXXXaddddZXXXXXXXXXXXXXXXXXXXXdddddXXXXXXXWiiiWWWWWaadd
........................adXXXXXiiiXXXXXXZXXdddddddddddddddddddddXXXXXXXXXWXiiiWWWWWaadd
..........................adXWXXXXiiiXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXWXWWiiiiWWWWWWaadd
............................dddXWXXXXiiiiXXXXXXXXXXXXXXXXXXXXXXXXWXWiiiiWWWWWWWaadd
...............................ddXWWXXXXXiiiiiiXXXXXXXXXXXXXXXiiiiiiWWWWWWWWaaadd
.................................addWWWWXXXXXXiiiiiiiiiiiiiiiiiXWWWWWWWWWaWaddd
....................................ddddXWWWXXXXXXXXXWXXWXWWWXWWWWWWWWaaaddd
........................................ddddWWWWWWXWWXWWWWWWWWWWWWaaaaddd
............................................ddddddWWWaaWWWaWWaWaaddddd
..................................................adddddddddddddd
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {sin, round, max, min} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    place(branch);
    const drop=min(1,max(0,(t-30)/29)),yellow=pulse(t,6,25,59,63);
    if(t<60){
     const g=[0xff362610,0xff374312,0xff3b6421,0xff3c8832,0xff3cae50,0xff43ce7b,0xff58e9a6,0xff7af9d5,0xffc2ffff],gold=[0xff261227,0xff2b2d65,0xff2a59be,0xff439bef,0xff2ba0ec,0xff38c4ff,0xff66dcff,0xff9af2ff,0xffe3ffff];
     const pixels=leaf.pixels.slice();
     for(let i=0;i<pixels.length;i++)if(pixels[i]&&i%leaf.w<leaf.w*yellow)pixels[i]=gold[g.indexOf(pixels[i])];
     const x=round(10*sin(drop*8)-10*drop),y=round(73*drop);
     if(drop>=.38)place(fruit);
     place({...leaf,pixels},x,y,(drop<.38?.12*sin(t/4):0)+drop*5.8,111,47);
     if(drop<.38)place(fruit);
    }else{
     place(leaf,0,0,0,84,43,(t-59)/13);
     place(fruit);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return persimmon_hi;
},
function(){
const sundial_hi = (() => {
  // 庭の日時計　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "202c4b cedaf0 e8f1ff 72789a fffefb b2bfdd 5c587a 909dbe 292137 eca02b 532136 a95520 ffdc66 ffc438 843728 ffffff 45405b ce771e ffffe3 fff29a 9a4126 fdbd62 ef9b43 db7a2e 481929 be592a 72302b ffd98b be3619 dc5115 ff9720 f87817 98222a 64182a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWX";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const dial = layer(14, 56, 133, `
..................................................................4
....................................................44444444444444244444444444442
..............................................4444444444FFFFFFFFFFHFFFFFFFFFF4422442441
.........................................4444444FFFFFFFFF21222222ICE12111111FFFFFFFF22122221
.....................................6444444FFFFF222222122211211BCD9A111111115111111FFFFF2212216
..................................44444FFFFF222222222122221142121E9A151111111211111111111FFFF212221
...............................34444FFFF22222222422233633366366363A66363366366636111111111111FFFF21216
.............................4444FFID9222222222336334422222222222442222222222421166666111111551I9FFF1221
..........................74444FFF2DCDH2123636322224242244444424400044444444444112222566636111DCCH1FFF2121G
........................7444FFF22229DDE333442244444444424443444440004444434444222214211221166G9DDE111FFFF121G
......................6444FFF2222222HE324424444444444321222332211000111133111113224221222112156HE1111111FFF121G
.....................444FFF222222333244244444433222223222212322210002111311111171111133421211121566G111111FF1121
...................4444FF2222213344424440042222322222331222131112000111131111133111113111120022111156G111111111121
.................3444FF42222233442444444000222233222123221113111100011113111113111113311110002112211556611115511111G
................444FFF22222332424444422200002221322221331211311110001111311113311111311110000111221211556611111111121
..............3444FF222223324244442332222000022253211211211211111000111111111121111311110000111133111211556G1111111111G
.............3442FF222273442244422223322220000111111122211111111100011122211111211111110000111133111111215556G111111111G
............3442F222223442444432222223322210000222112121112111111000111111111111111111000011113315151131121555G115111111G
...........344FF22222342144422233222223321110000211121111111111110001111111111111111100001111331111133111111555G1111111116
..........744FHBE223342444222222332222211111400001111111111111111000111211111111111100001111111111133111111121576G11IBE1118
.........344FHIDA2644244427722222333221211222100001111111111122110001111111111111110000111111111133311111131111555G1BCCE111G
........3442FEDDA34224422223322222232222211122100001111111221111100015511111111121000011111111111322151133111111575GBCDA1111G
.......6442F22EAA422400022222332222211121121111100001111111333333333663333111111100001111111111111111533111110001575EAA1111116
......3442F2222344444000000122231122121111111111100011336331155111111111113333311000111111111111111113111100000011555G11115115G
......644FF22262224420000000001112221111111111111133331111111111111111111111111333311111111111111111155000000000111757G11151558
.....344FF222234244222220000000001112111111111133331111111111111111111111111111115733311111111111211000000000111111577811115111G
....6442F22223424423322211100000000011111111133311111111111111111111111221111111111113361111111550000000001115113311577G15515555G
....644FF522322244213333111221000000000111113311111111111111155111111111111111111111111331111100000000011111133335155777G55155558
...3442F22113424421212133322112110000000013331221111111111111151111111111111111111111111333100000000111111133661151551778555555558
...3441F22162244222112121111112111110000033111111111112111111111111111111111111111111111113300000111111111111555511155537G5515577G
..6144F211162244133333111111211111115110331111111111111111111112211111111111111111111151111330111111115111151113333355773875575337G
..3442F2111325442111133312211111111111133111111111111111111111122111111111111111111111111111631111111115151113335155555738555555518
..3242F2113224421222111111111111111111731111111111111121111111111111155111111111111111111151133115511551115515151555555575555555778
.3524F121162224333111111111111111111113111121112211111111111111111111111111111112111111111111131515111511555551555533357378555757778
.3224F211162522111333366111112111111133151111111221111111111111111111111111111111221111111111133111151515555511333355573768555557768
.3122F1B116252411112111111121111111113111111111111111111111111111111111111111111111111111151111311551155555555555555557776855B55776G
.3144FICB1625400000000000000000000000311111111111111111111111111112111111551111111111111151111130000000000000000000000077685ICE577G8
.6221BCC9A11620000000000000000000000031111111111111111111511115511111111111111111115511112155113000000000000000000000007633BCD9A5778
.6122FEDA1616200000000000000000000000311111111111111111111111111111111111111111111111111155155530000000000000000000000076685EDA577G8
67522F1A116262211111111111111111111113111111111551111111111111111121111111111111111111155551515355555555555555555555557766855A5577638
.3522F111162622111333331111111111111133111111111111111111111111211111111111111111111515551551533555555555555553333355577668555557768
.6222F111165662333111111111111111111113111111122111151111111112111111111111111751511515555151535555555555555555555533376668555557768
.31221F111G51611111111111111111111111133111111111111111111111111111221111115511511155555555553355555555555555555555555766685555577G8
.35111F11116162211111333111111111111111331111111111112211111111111111111111151151551555555553355577755555555533355555776685555557768
.61522F11116116122333311111111111111111033111111151111111111111111111111151115511115555555533055555555775555555733335766685555577368
.655211F111G556111111111111111111111000003311111111111111111111111111111551551155555555555330000055555555555525555555766685555577668
..65111F111165611111111333111111100000000133311111111111111111111551155115555515775555553335000000005555555333551155756G85555557768
..31521FF111G55621113333111111000000000111113311111111111111151111111511555555555555555335555500000000015555533335577666855555776G8
..G77111F1111G56611331111120000000002111111113331111111111115221115551551555555555555333755555555000000000555555335766G8555555776G8
..367511FF11116566111111000000000111111121111113333111111111515155111555555555555537735515555555555500000000055555766G8515551776G88
336655521FF111G576111000000000111111111111111111113333122551151155551555555555533335551551555555555555500000000057766G855555776G6866G
6515675221F1111G7561100000011113211111111111111110001133333111515555555555333335500055555555555555555355550000007766G8555555776683368
31576755111F11HBE76610001111163111111111111111110000515115133333333337337355555550000555155555555555553355555000766GHHB55553336G836G8
31576G5731111HIDAG766111111331111113111111511110000111151221155550005555555555555500005555555515535555556655557766G8ICCE55776GG8636G8
6557666735111EDDA1G7661151311111133311111111110000511511111155515000515555557555555000055555555553335555153533366G85BDDA57766886666G8
35557667557111EAA11G866651111111331111111111100001111511151555111000555555555555555500005155555555533555555776668855EAA577GG6G86366G8
6155768G7377111111111G7661551113311551331151000015155151555555555000555555555555555550000555533555113355537766G8555555577G66G886366G8
6551765667555151111111G76615153111111331551000011555511577555555500055555555555555555500005555335555553377766G8555555577663686G631GG8
67517676565777111111111G8666155511113311110000111155555555555555500055555555555555555550000555533555537776668855555557766688G6G631G88
.65157G657837775151111111G866615551331111000011113515555555555555000555755555555555355550000555533577776668855515553776GG88GG66361G8
.65517G6776G777315111111111G86665555551200005555355555335555355550005555355553355555355550000555777776668855555555377G66G86GG6631GG8
.G7715567765G373371151115111188666575557000115533555153555553555500055553555153555553357550007777776668855555555377GG6G6866GG3331GG8
..67515875655G33377555511155111G8666357700755553555553355555355550005555355555335555577555700777666688555555557737G63GG8GG6GG6311G8
..G55175G7657688336331755111111118866663577557335557775555553555500055553555555355555333777776666688555555553775G366G8866G6G6331GG8
...6511787657655G3376731715111111111C9666635577777777355555335555000575533555553777737777766666C9755555555377766GGGG86G6GG6G6311G8
...G75115G6776575GG3633375555115511DIDH88666666577777577777377777000777773777777777777G6666388DIDH555555777766668G8866G6GG66711GG8
....657155677677565G877337357557111HDDE115G88366666635777777777770007777777777556G6666668885759DDE5557777736GG6G886666G6GG6331G88
....G577155G56557G555G76367331175551HE515555555G8866666666666666667G666666666666666888555555575HE5537777366GG86866666666663316GG8
.....G771155G67776557668337736335757775555555555515588888666666666B6666666668888855555555555555377777666G66G688666666G6667311GG8
......G77115567576777655G83G6337335777577555515555555555555555555ICE5555521515555555555555557777751666GG8GG88666666666G633116G8
.......G331155G57655565755G8G33333337757757777555555577555555755BCDDA55555555555555555577777777G66GG6G8G88866666666666373116G8
........6771155G7655565575657G83363736666577775777755555555555555EDA55555555555557777337777763666G8GG6883666666666666636116G8
........G7771155G77556775565555G8G33G66333733657777757777777777777A77777777777777777777G663G6GGGGGG88833366766666666673116GG8
.........G8551115GG5565555GG555565GG83363366633333G65777777777777777777777777777763GG666636GGG3G888363663666666666667116GG88
...........G7551155G335557675557657558G8833666336663766666663636667G6366G6G66633666G666GGGGG8888333363333366666636771166G8
............G75511556G5555675555355556555888886G3366666663333G6G6336366666333G666GG6GGG88888733633336377336666666731166G8
.............G77771155G57767555565555655555555G88888366366GGGG66G6366GGG666G6GG66888888377337336373363733366666771166GG8
..............G855511156G5655555655533555556555555578888888888888868888888888888877777737637333636336333336666711166G88
................G77771115665555535557655555655555565555755575757758575777777777775677777767733363333633366667711366G8
.................G8757511153G75565555655755655555765555565755556775756777777677557677757763373363333633366711136GG88
...................G57555111536G7577765755565755556555556555555657775677777767777767777776337336333336667111366668
....................8877557711156335565555565555776555556757555675555675577767777767777776333336336G6571113366688
......................G81555551111566G55555G5555556555776557575657777677777767777767773336733336665511113336688
........................G817755511111566G55655577565555565555556773756777777677777637733763366655111133366688
..........................8885733552111156666G553563755767557576577776777377677777677736G666551111733366888
.............................885575577511111156666G55577677775767757767777776777776336655111117333336688
...............................888577555551111111556666666666G5757777776666GGGG66655111112277373663888
..................................88857775555555111111111111156666666661151551111221177773733336888
.....................................88885777755555555551111111111111111212215573377773336338888
.........................................888885773375555751555555555555777777777733333388888
..............................................88888857777777777777777737773333333888888
....................................................88888888888888888888888888888
..................................................................8
`);

  const needle = layer(58, 44, 45, `
................................B
................................E
...............................EP
...............................BQ
..............................BCKE
.............................HEJKA
.............................BADKA
............................HBIDKK
............................HIIDKQE
...........................BIIIKKQA
..........................BBI9IKKQA
..........................BII9IKKRK
.........................HBID9IKKLQE
........................HHI9DHIKKLOA
........................BII9D9IKKLOA
.......................BBI99D9IKKLQA
.......................HII9H9HIKPLLQE
......................HBI99H9IIKKLLOA
.....................HBI999HDIAKKLMQA
.....................BII999H9IAKKLLOE
....................HBI999HH9IAKKLLLQE
...................BBII999HH9IAKPRLMOA
...................BII99HHHH9IAKKRLMOA
..................HHID999HHH9IAKKRLMOA
..................BIID999HHH9IAKPRLMOHE
.................HBIDD99HHHH9IAKKRLLLQA
................BBICDD99HHHH9IAKPRLLMOA
................BIICDD9HBHHH9IHKRLLLMOA
...............HBICCDD9HHHHH9IHKRLLLMOHE
...............HICCDDD9HHHHH9IHKLLLLMMQA
..............HIICCCDD9HBHBB9IKKLLLLMNOA
.............BBICCCCD99HBBHH9IKKLLLMMNOA
.............BIICCCCDDHHHHHHHIKKLLLMMNOHE
............HIICCCCCD9HHHBHH9IKKLLLLMNQBA
...........HBICCCCCCD9HHBHBHHIKKLLLLMMNQA
...........HIIJCCCCCD9HHHHHHHIKPLLLLMMNOA
..........HBIJCCCCCDD9HHBHBHHIKKLLLMMMPODE
..........BIIJCCCCCCD9HHBHHHIIKKLLLMMMPO9A
.........HIIIJCCCCCCD9HHBBHBIAKKLLLLMMNPQA
........BBIIIJCCCCCC9HHBBHBBIAKKLLLLMMNPOA
........BIIIIJCCCCCD9HHBBBBHIAKKLLLLMNNKODA
.......HHIJIIJCCCCDD9HHHBBHBIAKKLLLMMNNPOHA
......HJIJJIIJCCCDD99HHBBBBBIAKKLLLMMNPPOOA
......BIICJIIJCDDDD99HHBBBBBIAKKLLLMMNPOBEAA
.....BBICCJIICDDDDD99HHBBBHBIAKKLLMMNNOHBA
.....BIICCJIJCDDDDD99HHBBBBBIAKKLLMMNOHBA
...HBIIDCCJIJCDDDDD99HHBBBBBIAKKLMMNOHBABB
..HHJICDDDJJJCDDDD999HHBBBBBIAKKMMNOHBACJ9E
.HCHB9999DCJCDD9DDD99HBBBBBBHAKKMNOBBAD99HHE
.HHEAAAAAAIIIIIII999HBBBBEBBHAKKNOBBADD9HBHA
BBEAAAAAABEEBBHHIIIIIIIAAAAAAAKKOBBAHHBBBBBBA
.BCCD99HHEAAAAAADHBBEEEBBBBEEEEOBBAEEEEEEBBA
.ECD99HHHHHHHBBEAAAAAAAAHBEAAAEEEAEEAEEEEBBA
..E9HHHHHHHHBBEEEBHH999HAAAAAAAAAEEAAEBBBHA
...EA9HHHHBBBBEBBHH999HBBBBBBBBEAEEEEEBBAA
.....EAAHBEEBBBHHH9HHHBBBBBBBEEEAAEEBAAA
........EAAAHBBHHHHBBBBEEEEEEAAAAAAAA
............EAAAAAAAAABAAAAAAAAAA
......................A
`);

  const sun = layer(-15, -15, 31, `
...............S
..........TTSTHUSSSSS
........THHHHHCHHHHBVSS
......THHJJCCCCCCCCDHBVSS
.....THJJCCCCCCCCCCDDDBVVW
....T9JCJJIIIICCCCDDDD9EVVW
...THJCJIIIIFIICCCCCDDD9EVTW
...HJCJIIIIIIIICCCCDDDDD9EVX
..THCCIIIIIIIIIJCCCCCDDD9AVTW
..HCCCIIIIIIIICCCCCDDDDD99EVX
.SHCCCIIIIIIIJCCCCCCCDD99HAVTW
.THCCCCIIIIJJCCCCCCCDDDD9HAVTX
.THJCCFJCCCCJCCCCCDCDDDD9HAVTX
.HDCCCCCCCJCCCCCCCCDDDD99HHATX
.TBCCCCCCCCCCCCCDCDDDD999HATTX
SUHCCCCCCCCCCCCDDCDDDD999HATTSX
.SHDCCCCCCCCCCCDDDDDD999HHATSX
.SEDDDDDDDCCDCDDDDDDD999H9ATSX
.SUBDDDDDDDDDDDDDDDD9999HATTSX
.SUEDDDDDDDDDDDDD999999H9ATTSX
.SVVE9DDDDDDDDD9D999HHH9ATTTTX
..SVUE9DD999D9999999HHHATTTSX
..WVVVE9H99999999HHHHHAVTTTTX
...SVVVEA9HHHH9HHBBHAATTTTTX
...WTVVVVEAAAAHAAAAAVTTTSTTX
....WTVVVVVVVVEVVVVTTTTTVTX
.....WTTTVVVVTVTVTTTTTSTSX
......WXTTTTTTTTTTTTSTTXX
........WXTSTSSTSSSTTXX
..........WXXXXSXXXXX
...............X
`);

  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }

  const {sin, cos, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a=pi*(.5-.5*cos(t*pi/36)),x=80-round(44*cos(a)),y=55-round(23*sin(a));
    place(dial);
    const sx=80+round(44*cos(a)),sy=94+round(20*sin(a));
    line(80,95,sx,sy,7,0xff371c17);
    line(80,93,sx,sy-2,3,0xff754f39);
    place(needle);
    for(let j=0;j<8;j++){
     const b=j*pi/4+t*pi/36;
     line(x+18*cos(b),y+18*sin(b),x+22*cos(b),y+22*sin(b),3,0xff1e77ce);
     line(x+18*cos(b),y+18*sin(b)-1,x+22*cos(b),y+22*sin(b)-1,1,0xff9af2ff);
    }
    place(sun,x,y);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sundial_hi;
},
function(){
const manaorbit_hi = (() => {
  // 精霊を召喚　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "f5bf71 e2984c c17136 a3502a 863e29 652d2b 451d2b ffc438 eca02b a95520 843728 ffdc66 fff29a 271226 ffffe3 ce771e 532136 145041 1c714d 66d888 ebffbc 3ab570 10363a a5efa0 0a1b2a 249459 ffe8ad 0e7d8e a4f8da 21643b 7bce43 31c2be 0b5b73 a6e958 32883c 159fa6 50ae3c 62e4d2 10415a 124337 0f223e 102636 e6fff5 a4afd1 ffffff 8984a6 f8fcff e0ecfc c2d3e9 635476 3e3652 8be4fc ff8e9f b73558 be3619 dc5115 ffbb39 98222a ffda76 ff9720 fff4bf f87817 64182a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const triangle = layer(11, 8, 139, `
.....................................................................9
....................................................................FCA
...................................................................FE97A
................................................................FF99F79FFF9
..............................................................FFBBBBB5BBB779A
............................................................FFBB4444405554578FA
...........................................................FBBB4QQQQQQQQ0136788A
..........................................................FB744QQQ00001123325688A
.........................................................FBB40QQQQ0000122320Q168FA
.........................................................FB40QQQQ0000122331012368G
........................................................FBB4Q0QQQ00001222110234D88A
........................................................FB40QQQQ000012222101334368G
.......................................................FB410QQQ0000012221112343336FA
.......................................................9B4Q0QQQ000011221112343345D9G
.......................................................FB4Q0000000012221122344556DFG
......................................................FFB4Q0000010122212234445556DFGA
.....................................................FE9B4QQ001101122123334444556DFGFA
....................................................9C9750Q00111112323333455555665D9G9G
.....................................................A7975Q0111122334444455555666DFGAG
......................................................A9B4Q0111123344444555555665D9GG
.......................................................F74Q1122234454344565556655D9G
.......................................................F8502222334543345665666655D9G
.......................................................A8523322345443345666666654DFG
........................................................97632234544334556666D655D9G
........................................................9885234554333456566DD66DFFG
........................................................9986235553334555566DD65DFGA
........................................................9A8864653234456556DD65DFFGG
.......................................................9BCA886D43344555556DDDD8FG87A
.......................................................9EB9AFF86344555666DDDFFFGA88G
......................................................9BCFEEGGFF6DDDD5DDDDDFFGG7B988A
......................................................9EFEEEEBAGF9999D999FFGGB7BBB98G
.....................................................9BCFEEEEBBBAGGGG9GGGGGBEEBB77A88A
.....................................................9E9EEEEBBBF999AFGAG8777BEB7B7BA8G
....................................................9BCFEEEEBBB99AGAAGGF9877BEEB777AF8A
....................................................9C9EEEEBBBF999GGG.9F9877BBEBB777A8G
...................................................9BB9EEEEBBB99AGAAG.AF89777BEEB777AF8A
..................................................97BFEEEEBBBF999GGG...989777BBEB7787A88A
..................................................9C7FEEEBBBF99AGAAG...A87A7BBBBEB777AFFG
.................................................97BFEEEEBBBFF9GAGG.....9779BBBBEB7787AF8A
.................................................9C7FEEEBBBFF99GAGG.....A879BCBBBEB888AFFG
................................................97BFCEEEBBBFF9GAGG.......9779BBCBEB8787AF8A
................................................9C79ECEBBBFFF9GAAG.......A77ABCBBBEB888A88G
...............................................97BFCEEEBBBFF9GAGG.........9779BBBBEE8887AFFG
...............................................9B79ECEBBBFFF9GAAG.........A7B9BBBBBEB888GFFG
..............................................97BFCEEEBBBFF9GAGG...........9779BBBBEE8887AFFA
..............................................9B7FECEBBBFFF9GAAG...........A77A7BB7BEB888AFFG
.............................................97BFCEEEBBBFF9GAAG.............9779B77BEE88879FFA
.............................................9B9CCCEBBBFFF9GAAG.............A8897B77BEB8778A9G
............................................9779ECEEBBBFF9GAAG...............A87977BBEEB788A99A
............................................9BFBCCEBBBFFF9GAG.................98A7B77BEB8888A9G
...........................................977FECEEBBBFF9GAAG.................A87977BBEEB88FA99A
..........................................977FBCCEBBBFFF9GAG...................A897777BEB88FFA99G
..........................................9B89EBEEBBBFF9GAAG...................A889778BEEBFFFA99G
.........................................977FBCCEBBBFFFFGAG.....................98A7787BEBFFFFAA9A
.........................................9B8FEBEBBBFFF9G9AG.....................A87A7B77BEBFFFG99G
........................................977FBCBEBBBFFFG9AG.......................A889777BEBFF9FA9FG
........................................9B89CBEBBBFFFFG9AG.......................A87A7777BEBFFFA99G
.......................................9779BCBEBBBFFFG9AG.........................9889777BEBFF9FA9FG
.......................................9B89CBEBBBFFFFG9AG.........................A8897788BEB9FFGFFG
......................................977FBBEHBBBFFFG9AG...........................9889788BEEIFF8AF8A
......................................9B89CIIJHHFFFFG9AG...........................A88A8788IIJHHFAF8G
.....................................977FBHKKJJLMFFG9AG.............................98F988IKKJLLM7AF8G
.....................................9B9BBINKJJLOFFG99G.............................AF8A88INKJLLO77A8G
....................................9779CHLJJLLLIOG9AG...............................AFF9HLJJJLPIO7G88A
....................................9B9BB7HLLLLPOFG99G...............................AF9AFHLLLLIO887A8G
...................................977FC7EMPPPPIOG9AG.................................A9F9MLPPPIO877A88A
...................................9B9BB7EBMOIOOFG9G...................................9FAFMOIOOB7777A8G
..................................977FC7EEBBBOFFG99G...................................A9F9F8OBEEB777GF8A
.................................9779BB7EBBBFFFFG9G.....................................99AF888BEB7777A8FG
.................................9B89C7EEBBBFFFG99G.....................................A9F9888BEEB777AFFG
................................9779BB7EBBB9FFFG9G.......................................A9A8887BEB7787AFFA
................................9C89C7EBBB9FFFG99G.......................................A9FA877BBEB778GFFG
...............................9779BB7EBBB9FFG99G.........................................AFF977BBEB7888A9FG
...............................9C8FC7EBBB9FFFG99G.........................................GF8A7BBBBEB888GF9G
..............................977FBB7EBBB9F9G99G...........................................A889BBBBEB88F8A9FG
..............................9C79C7EBBB99FFG99G...........................................AF8A7BBBBEB888G99G
.............................9BB9BBEEBBB9F9G99G.............................................9879BBBBEE88F8A9FG
.............................9C79C7EBBB99FFG99G.............................................A87A7BBBBEBFFFG99G
............................9BBFBBEEBBB999G99G...............................................9779BBBBEEFFF8A9FG
............................9CFBB7EBBBA9FFG99G...............................................G87ABB77BEBF888A9G
...........................9BB9E7EEBBB999G99G.................................................A779777BEEB8FFG9FA
...........................9CFBB7EBBBA999G99G.................................................A78A7778BEBFFF8A9G
..........................9BB9E7EEBBB999G99G...................................................G879777BEEBFFFG99G
..........................9C9BB7EBBBA999G9G.....................................................A7A7788BEBFFFFA9G
.........................9BB9EBEEBBBA99G99G.....................................................A889788BEEBFFFG9FA
........................9BB9CCBEBBBAA99G9G.......................................................A8A88F8BEBFFFFA99G
........................9C79EBEEBBAA99G99G.......................................................A88A8888EEBFFFG99G
.......................9BB9CCBEBBBAAAG9AG.........................................................A8F9887BEBFFFFAA9G
.......................9C79EBEBBBAA99G99G.........................................................AF8A8888BEBFFFGAAG
......................9BBFCCBEBBBAAAG9AG...........................................................AFF9887BEBFF9FAAAG
......................9C79EBEBBBAAAAG99G...........................................................AFFA8888BEB999GAAG
.....................9BB9CCBEBBBAAAGAAG.............................................................AFF9888BEBF999AA9G
.....................9EBFEBEBBBAAAAGAAG.............................................................AFFA8888BEB999GA9G
....................9BB9CCEEBBBAAAGAAG...............................................................AFFA888BEE999FAA9G
....................9CB9EBEBBBAAAAGAAG...............................................................GFFA8888BEB99FG99G
...................9BCFCCEEBBBAAAGAAG.................................................................AFF9888BEE9998A9FG
...................9E9CCBEBBBAAAAGAAG.................................................................GF9AF8FFBEB9F88AFG
..................9BC9EBEEBBBAAGGAAG...................................................................G9F98FFBEEBFF8G9FG
.................99C9CCBEBBBAAAAGGG.....................................................................AFAF8FFBEBFFF8AFG9
................FCABFEBEEBBBAAGGAAG.....................................................................GFF9FFFBEEBF88GFFCA
...............FE97ACCBEBBBAAAAGGG.......................................................................AFAFFFFBEB8887FE97A
............FFFFFB9FFF9EBBBAAGGAAG.......................................................................G9F9FF9BEEBFFF9FBFFFF9
..........FFBBBBB5BB77799BAAAAGGG.........................................................................AFAF998BFFBBBBB5BBB779A
........FFBB44444044555779AAGGAAG.........................................................................G99A9FFFBB444440544557899
.......FBBB4QQQQQ0QQ0136888AGGGG...........................................................................A99AFBBB4QQQQQQQQ01368889
......FBB44QQQ00001122325588AGAG...........................................................................G99FBB44QQQ00001122325588A
.....FBB40QQQQ0000122320Q168FAG.............................................................................AFBB40QQQ00000122320Q168FA
.....FB41QQQQ0000122331012368AG.............................................................................GFB40QQQQ0000122321012368G
....FBB4Q0QQQ0000122311023368FA99999999999999999999999999999999999999999999999999999999999999999999999999999FBB4Q0QQQ00001222110234D8FA
....FB40QQQQ000011222101334368ABBCCCCCEEEEEEEEEEEEEEEEEEEECCECCCEEEECECCCCCCCCBBBBBBBBBBBBBCCCCCEEEEEEEEEEEEFB40QQQQ000012222111334368A
...FB410QQQ0000012221112343346FAFFFFFFFFFFFFF9FFFFFFFF9FFFFFFFFFFFFF9FFF9FFF999F9F9F9F999FFFF9F99F99F99F999FB410QQQ0000012221112343336FA
...9B5Q0QQQ000011222112343345DFGEEEEEEEEEEEEEHEEEEEEEEEEEEEEEEEEEEEEEEEEEEECCCCCCCCCCCCCEEEEEHEEEEEEEEEEEEEFB5Q0QQQ000011221112343345D9G
...9B400000000012221123444456DFGCCCEEEEEECEIIJIMCCCCCCCCCCCCCCCCBBBBBBB777777777777BBBBCCCCIIJHMCCCCCBBBBBB9B5Q00Q0000012221123444556D9G
..F9B5Q0000010122212234445556DFGAEEEEEEEEEHNKJLLMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEIKKJLLMEEEEEEEEEF9B4Q0000100122212234445556DFGA
.FEFB4QQ001001122123334444456DFGFABBBBBBBBINKJLLOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBINKJLLOBBBBBBBBFEFB4Q0000001122223334444556DFGFA
9B9750Q00111112223333455555665D9G9GBBBBBBHJJJLLLIOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBHLJJLLLIOBBBBBB9B9750Q00111122323333445555665D9G9G
.A79B5Q1111112333444455555666DFGAGBBBBBBBBHLLLLPOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBHLLLLPOBBBBBBBBA79B5Q0111122334444455555666D9GAG
..AF75Q0111123344444455555665D9GGFFFFFF999MLPPIIOAAAAAA9999FFFFFF88888FFFFFFF9999999999999MLPPIIOAAAAAAAAAA975Q0111123344444455555665D9GG
...975Q1122233454345555566655D9GFF9999999AAMOIOOA999999FFFFFF888FFFFFFF99999999999999999999MOIOOAAAAAAAAAA9975Q1122234454345555566655D9G
...97502222334543345666666655D9GAAAAAAAGGAAAAOA99999FFFFFFFFFFF9999999AAAAAAAAAAAAAAAAAAAAAGGOGGGGGAAAAA99998502222334543345655666655D9G
...A762332234544345566666D655DFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG98623322345443455666666654DFG
....97632234544334556666D655D9GGGGGGGGGGGGGGAAAAA9999999999AAAAAAAGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGAAAAAA98632234554334556666D655D9G
....A885224554333455566DD65D9FGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGA885234554333455566DD66D9FG
.....986335553344555566D665DFG...............................................................................98623555334455556DDD65DFG
.....AF864553334455556DDD5DF9G...............................................................................AF864553334455556DDD5D8FG
......A886D43344555566DDDD8FG.................................................................................AF86D43334455566DDDDFFG
.......AFFF6334555666DDDFF9G...................................................................................AFFF6334555666DDD9FFG
........AGFFDDDDD5DDDDDFFGG.....................................................................................AGFF6DDDD5DDDDDFFGG
..........AGF9F99D999FFGG.........................................................................................AGF9FFFD999FFGG
............AGGGG9GGGGG.............................................................................................AGGGG9GGGGG
...............AFGAG...................................................................................................AFGAG
................GGG.....................................................................................................AGG
`);

  const crystal = layer(48, 41, 65, `
................................H
...............................INM
..............................IKNLH
............................IIKKRLLHH
...........................IKKKSSSNKLH
..........................IKKNSSRSSJLLM
........................IIKKTSSURVSSWLPHH
.......................IKKKSSSXYRVVZSSJJPH
......................IKKKSSXXaYRVVVVSSPPIHH
....................IIKKTSSXXUaYWVVZVVSSSLJPM
...................IKKKSSSXXaaaYRVZVbbbbSSPPPH
..................IKKKSSXXaUUaaYWVVVbbbbbSSWPLHM
................IIKKTSSXXaUaaaaYRVVVbbbbbbbSSNKJM
...............IKKKSSSXXUaaaaaaYWVVbbbbbbbbbSSJJJHM
..............IKKKSSXXUaaaaaaaaTWVVVbbbbbbbbbbScKKJH
............IIKKTSSXXUUUaaaaaaaTRbbVbbbbbbbbbbbSSNLLM
...........INKKSSSXXaaaaaaaaaaaTWVVbVbbbbbbbbbbbSSLLLHM
..........IKKKSSXXaaaaaaaaaaaaaTRVVVbbbbbbbbbbbbVVSSJNPM
........IINKYSSXXaUaaaaaaaaaaTTTRVVbbbbbbbbbbVbVVVVSSLPPHM
.......IJKKSSSXXaaUaaaaaaaaaTTTSSSVVVbVVbVbbbVbVVVVVSSSJNPM
......INNNSSXXUUaaaaaaaaaaaTTTSSSSSVVVVbVbbbbVVVVVVVZZSSLPPM
....IINNTSSXXaUUaaaaaaaaaaTTdSSSbbSSVVbVVbVVVbbVVVVVVVZSSPPPHM
...IJKNSSSXXaUaaaaaaaaaaaTTTSSJSSbbSSVVVbVVVVVVVVVVVZZZZZSSJJPM
..INNJSSXXUaUaaaaaaaaaaaTTTSSJJSSbbbSSVVVVVVVVVVVVVZZZZZZRSSPPIMO
HHJNMSSUUUUaaaaaaaaaaaaTTTSSJJJSSbbbbSSVVVVVVVVVZVZZZZZRRRRSSOHO
.HNHSSdaaaaaaaaaaaaaaTTdTSSJJJJSbbbbbbSSVVVVVVVVVZZZZZZRRRWeMHMO
.INLIHHdaYYaaaaaabaaTTTfSSJJJJJSbbbbVbVSSVVZZVVVZZZZZZRRRWeHOHMO
.INLHHJHHfaaaaaaabaTTdfSSJJJJJJSSbbbbbVVSSVVZVZZZZZZZRRWeHHIOHMO
.INLIHNNJHdaaYaaabTTTfSSJJJJJJJSbbbbbbVVVSSZZZZZZZZZRRReHPIIOMMO
.INLHINJNNIHaYYaabTdfSSJJJJJJJJSSbbbVbVVVZSSZZZZRRZRWWHILIIHOMOO
.INLHINJJNJJMfaagggfSSJJJJJJJJJSbbbbVVVVVZZSSZZZRRRWeHJJLIHHOMOO
.HNLHINJJJJJLHMgggggSJJJJJJJJJJSbbbbVVVVVZZZSSRRRRWHHNJJLIHHOOO
.INLIHJJJJJJbbbgggggbbbJJJJJJJJSbbbbVVVVZZZZRSSRWWINKJJLPHMOOMO
.HLLHHJJJJJJJLLgggggJJJJJJJJJJJSbbbbVVVVZZZZRRSScIJNKJJLPHMOOMO
.MPLHLHNJJNJLLPIgggJJJJJJJJJJJJSbbbVbVVVZZZZRRRWeLLNKJLLPHMOMMO
..HNJHHNJJJJLLPIObJJJJJJJJJJJJJSbbbbbVVVZZZZRRWceLLNKJLPIHMOMMO
..HKJIIJJJJJLPPIObJJJJJJJJJJJJJSbbbVVVVVVZZZRRWPeLLJKLLPIHMOMMO
..HKJIHJJJJJLPPHObJJJJJJJJJJJJJSbbbbVVVVZZZRRWWPeLLJKLLPPHMOMMO
..HKNIHNJJJJLLPIObJJJJJJJJJJJJJSbbbbVVVZZZRRRWWPeLLJKJLPIHMOMMO
..HKNIHNJJJJLPPIOSJJJJJJJJJJJJJSbbbbVVZZZZRRRWWPeLLJKLPPIHMOMO
..IKNIHJJJJJLPPHOSJJJJJJJJJJJJJSbVVVVVZZZRZRRWWPeLLJNLPPIMOOMO
..HKNHHJJJJJLPPHOSJJJJJJJJJJJJJSVVVVVZZZZZRRRWWPeLLJNLPPIMOOMO
..HKNIHJJJJLLPPHOSJJJJJJJJJJJJJSVVVVZZZZZZRRWWWPeLLJNLPPIMOOMO
..HNNHMJJJJLLPIIOSJJJJJJJJJJJJJSVVVZZVZZZZRRRRWPeLLJNLPPIHOOMO
..MJJJHHNJJLLPIHOSJJJJJJJJJJJJJSVVVZVZZZZRRRRWWPeLLJKLPPIMOHHO
...HKNHHNJJLLPPHOSJJJJJJJJJJJJJSbVVVZZZZZRRRRWWPeLPJNLPPIMOHMO
...IKNHHJJJLPPPHOSJJJJJJJJJJJJJSVVVVVZZZRZRRWWWPeLPLNLPPIMOMHO
...HKNHHJJLLPPIHOSJJJJJJJJJJJJJSVVVZVZZZZRRRWWcPePPLNPPPHOOHO
...HKNHHJLLPPIIOHceVJJJJJJJJJJJSVVZZZZZZRRRRWccPHOPLNPPPHOOHO
...HKNIHJLLPPOHIPMLcVJJJJJJJJJJSVVVZZZZZRRRRWeePJMMLJLPPHOOHO
...HKNHHLPPOIILLPPHMceVJJJJJJJJSVVZZZZZZRRWWeHPPLPHMOLPPHOOHO
...HKNHHPOHHLLLPLPPLMLcVJJJJJJJSVVZZVZZZRReeHJPJLLPPMMPIHOOIO
...IKJHMHIPLLPLLLPPPLHMceVJJJJJSVVVZZZZRReHHJPPPPPPLPPHMHOOIO
...HLPHMPPPPLLLLLLPLLPLHMcVJJJJSVVVZZRReHHJJJPPPPPPPPPIHOOOHO
...MOLPLMPLLLLLLLLLPLLPPPOeeVJJSVVZVZeeHJJJJPPPPPPPPIHMOOHHOO
.....MLPPMLLLLLLLLLPLPPPPPMMcVJSVVZZeHHJJJPPPPPPPPIHHMOOMHO
......MPPPMLLLLLLLLLPLLPPPPIMceVZZeeHJJJJPPPPPPPPPHHMOOMMO
.......MPPPMLLLLLLLLPPPPPPPPIMMceeHHJJJPPPPPPPPPPHHMOOMMO
........MPPPOLLLLLLLLPPLPPPIIIHHHHJNJJPPPPPPPPPIHHMOOMMO
.........MPPPMLLLLLLLPPPPPPIIIHHHJJJPPPPPPPPPPPHHMOOMMO
..........MPPIOLLLLLLPPPPPPIIIHMHJPPPPPPPPPPPIHHMOOMOO
...........MPIIMLLLPLPPPPPPIIIHMMJPPPPPPPPPIPHHMOOMOO
............MOIIMLLLPPPPPPIIIIHMHJPPPPPPPIIIHHMOOOOO
..............MIIMLPPPPPPPIIIIHMHLPPPPPPPIIHHMOOOOO
...............MIIMPPPPPPPIIIHHMHJPPPPIPIIHHMOOOOO
................MIIOOPPPPPIIIHHMHLPPPPPPIHHMOOOOO
.................MIIIOPIIPIIHHHOHLPPIPPIHHMOOOOO
..................MIPPOIIPPIHHHOMLPPIPPHHMOMOOO
...................MPPLMIIPHHHMOHLIIIPHHMOMOO
....................MPLPOIHPHHMOMLPPPPHMOMOO
.....................MLPPOHPMMOOMLPIPHMOMOO
......................MOLLOHPMOOHLIPPMOMOO
........................MLPOPPOOHLIPMOMOO
.........................MLPOPOOMPPPOMOO
..........................MPPPPOMIPOMMO
...........................MPIPOMPPMMO
............................MIIOOPMMO
.............................MIIHMMO
..............................MIHMO
...............................OOO
`);

  const pearl = layer(-12, -12, 25, `
............R
........RRRRhRRRW
......RRhhhhihhhjRW
.....RhhiiiiiiikljjW
....RmiiiiiiikkkklljW
...RhiiiiiiiikikkkllnW
..RShiiiiiiiiikkkkllnZc
..Rhikiiiiiiiikkkkllmne
.RShiiiiiiiiikkkklllmoRc
.RShikiiiiiikkkkklllmoRe
.Rhkkkkiiiiikkkkklllmhoc
.RShikkkkkkkkkkklllmhoWc
RbbhkkkkkkkkkkkkllmmhopWe
.Rbjlkkkkkkkkkklllmmhope
.RSbjllkklklklllllmhoppe
.RbbjlllllllllllmmhmopWe
.WVbbnmmlllllmmmmhmoppWe
..WbbbnommmmmmhhhooZpRe
..WbppbbnooohooooZZpRWe
...cbbppbbbbnVVVVpppRe
....cbbpppbbVVVpppZRe
.....cbVbpppppppVZRe
......cebVVVVVZZZee
........ceeeVeeee
............e
`);

  const wings = layer(30, 39, 101, `
..j...............................................................................................j
..j...............................................................................................n
..hj.............................................................................................hn
..hkj...........................................................................................hin
..hkn...........................................................................................hkn
..ilkj.........................................................................................hili
..iiklj.......................................................................................hiiii
.hiiilln.....................................................................................hiiiikn
.hikihmn.....................................................................................hijilmo
.hkkljilj...................................................................................hiinllmo
.hkkljjilj.................................................................................jiihnlmmo
.hiklhkjin.................................................................................jihinmmmo
.hiklhkkjij...............................................................................hihikommhn
.hiklillniij.............................................................................hiihimimmmo
hkllliilljimn...........................................................................hiihiiiimmmho
.jllhiiilljin...........................................................................hihiiiiljhjo
..jlhikijlljij.........................................................................hihiijilmojo
...nhikljimniin.......................................................................jiihiinlmhoo
....hiklhjiljii.......................................................................iihiihnmmho
....hikljkjiljii.....................................................................iihiihiommho
....hiklhkkjiljii...................................................................iihiihiknmhho
....hkklilkljimjii.................................................................iihiihiimihhjo
...jnlllhiklljiniii...............................................................iiijijiikiihjjon
.....jlhikimlniiniii.............................................................iiihiijikiilnjo
......njikljiljiiniii...........................................................iiihiihiijimmoo
.......hiklhhiljiiniii.........................................................iiihiihiijnmmho
.......hiklhkjiljiiiiii.......................................................iiiiiihiihknmmho
.......jiklhkkjimjiiiiii.....................................................iiiiiihiihiknhmho
.......hikkhlkljimjiiiii.....................................................iiiiihiihiimohhjo
.......hkkliillljimniiiii...................................................iiiiihiihiiliihhjo
......hjlllhiillljiniiiiii.................................................iiiiiijihikkiinhhjon
........nlhiiiillljijiiiiii...............................................iiiiiihihikkiimlnjo
.........jhikkjimlljiiiiiiii.............................................iiiiiiiihiikijmmmno
..........hikkhjiimmjiiiiiiijjn.......................................hhhiiiiiiihiiiihnmhhn
..........hikkjkjiilmjiiiiiiklmjjjjn.............................hjhhhiiiiiiiiihiiiihknmhjo
..........jikkhklhjimmniiiiijjjlkmmmnjjnnn.................jnjjjjlllkkhjhiiiiihiiijhikomhho
..........hikkhkklljiimniiiiklmjjjjjooo.......................nonhhhjhiiiiiiihiiihiikmomhho
..........hklliilllljiimniijjjjlllmmjnnnno.................jnnjjjlllkihhhjiihiiihikkliimhjo
.........jnlhmhiillmlhjimniikkmjjjjnooo.......................nnnhhhhhiiiiihiihjikkkiinhjhno
...........nohiiiiilllljiihjhjjllmmmjjnnno.................jnjjjjkklkihjhhhiihiiikiiimmnoo
.............hikkhiiilmljjikkkljjjjjono.......................nnnhhhjhiiikijhiiiiiijmmho
.............hikkhhhhjillljhhjjkkllmjjjnno.................jnjjjjkkliihjhhhiikihhhjnmmho
.............jkklhiiikhhhjkkkkljjjhnooo.......................nnnhjhjhkkkkkhhhhiiiknmmho
.............jklmhkkkkiiikhhhhjkkllmnjnnno.................jnjjjjkikiihhhhhiikiiilmnmmho
.............jmhhhklllkkkkiiiikhhhhjooo.......................nnnhhhhhiiiiiikkkklmhohhho
.............nnnhiiilllllkkiikkikklmjjjnnn.................hjjhhjkklkiiiiiiiklllmiiijooo
................nhiiiiiiiillllllmmmhnno.......................jnnlmmllllllkiiiiiiihno
................hikliiiiiiiimmmhhooo.............................nonmhmmmiiiiiiiimmmn
................hkmhhhiiiiiihjjoo...................................nomhjiiiiiihhhhho
................jonnoonniiiiooo.......................................nooiiiiooooooon
................n...................................................................o
`);

  const spirit = layer(61, 31, 39, `
........A
.........F9
.........97F9
.........9777F9
.........F777779
.........977B7B7A
..........9BBBBBBA
..........9FBBBBBBA
..........FF9BBBBBBA
..........99B9BBBBBG........9
..........FFBB9CBBBBA......FA
..........9FCBACBBBBG.....977A
..........FFCCE9BBBBBA...F777A
.........FEFCCEE9BBB7G..FB7777A
........FECFECCECABB7A.FB779777A
.......FCCCFCCCECABBBBFBB779778G
.......FCCEFECCCECABBBB7B7FB9788A
......FCCCFCCCCCECABBB7B7FCBB977G
.....FCCCFEECCCCEEC9BBBBFCBBBB978A
....FBBBFCEECCCCCEBABBBFCBBBBBA88G
....9BBFEEECCCCCCCBABBFCCBBBB7B988A
...FBBBFCECCCCCCCCBABFCCBBBBBB77A8G
..FBBBFCECCCCCCCCCCCFCBCBBBBB7B7G88A
..9BBBFEECCCCCCCCCCCCCCBBBBBB778G88G
.FBBBFEECCCCCCCCCCCCBCBBBBBBB7777A88A
.9B77FECCCCCCCCCCCCCCCBBBBBBB7777A8FG
.FB7BECBBCCCCCCCCCCBBBBBBBBB777778AFA
F77BEEBBCCCCCCCCCCCCBBBBBBB7777778A8FA
9B7EECBCBBBBCCCCCCCCBBBBBBBB777788GFFG
FB7EFCBBBCDCBBCBBCBBBBBBBB7D777788GF9G
FB77FBBBDDDDDBCBCBBBBBBBBDDDDD7788AF9G
9B7FBBBBDDDDDBBBBBBBBBBBBDDDDD88888AFG
F77FBBBDiiiDDDBBBBBBBBBBDiiiDDD888FGFFA
977FBBBDiiiDDDBBBBBBBBBBDiiiDDD8889GF9G
9798777DiiiDDDBBBBBBBBBBDiiiDDD88F9GF9G
9779777DDDDDDDBBBBB7B777DDDDDDD8FFGGF9G
.977977DDDDDDDBBBBB77777DDDDDDDFFGFFF9G
.977797DDDDDDD777B777777DDDDDDDFG8FFF9G
.A87779DDDqDDD7777777777DDDqDDDG88FF9FG
..97777ADDDDD777777777787DDDDDG88FFF9G
..A77777DDDDD777777788888DDDDD888FFF9G
...A77777AD8777878rrr78888FD88FFFFF9FG
....977777A878888rrrrr888FG888FFFFF9FG
....A77777798888rrrrrrrFFG888F8FFFFFG
.....A777777A8FFFrrrrrGGG88888FFFF9FG
......9877877AGGGGrrr88888888FFFFF9G
......A888787777778788888888FFFFF9G
.......A88887777888888888888FFFFFFG
........988778788888888888FF8FFF9G
........A8888EE8888888888FFFFF99G
.........A8888EE888888888FFFF9GG
..........98888EE8s88888FFFF9G
..........A8888tttussv8FFFF9G
...........A88twwwuuxxvFFF9G
............AswwywuuxxzvF9G
.............twwywuuxxz+9G
.............suuuuuxxxz+G
............sxuuuuuxxxzt+
.............suuuxxxxzt+
.............sxxxxxxzzt+
.............vzzxxzzzts+
..............vzttztts+
...............v++s+++
..................+
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {sin, cos, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const gather=pulse(t,7,24,48,61),fly=pulse(t,22,29,46,53);
    place(triangle,0,4);
    place(crystal,0,4);
    if(fly<.8)for(const [x,y] of [[80,25],[28,123],[132,123]])place(pearl,x+(80-x)*gather,y+4+(80-y)*gather);
    if(fly){
     const h=round(18-29*fly+4*sin(t*pi/8));
     place(wings,0,h,0,80,68,fly,fly*(.72+.34*cos(t*pi/3)));
     place(spirit,0,h,0,80,68,fly);
    }
    if(t>18&&t<31)glint(80,86,round(21*pulse(t,18,23,24,31)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return manaorbit_hi;
},
function(){
const dualcheck_hi = (() => {
  // 既読になる　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "e6ffff 9fddff 64beff 2754be 429dfb 263a95 202567 2b3b60 bbf6ff 2876df 171c37 2683c6 275c99 8be4fc 63c9f2 39a7e5 213f74 161441 e4faff edffff 526b90 101124 202c4b 152248 394f75 9fc3dd 708daf".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQ";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const balloon = layer(12, 23, 137, `
............................3333333333333333333333333333335333333353333533333335353333333355353535335535335
.....................333333300000000000000000000000000000000000010100011101101111011111111111111111111111125333555
.................3333000000000222222222222222222222222222222222222222222222224442444224242224444444444444221111112535
...............330000002222222222222222222222222222222222222222222222224422242222242444444444444444444444444444422112536
.............3300002222222222222222222222222222222222222222222222222224442444244424444444444444444444444444444444442211256
...........73000022222222222222333333333333333335333553533333553533533335333353333533355335333333553555333554444444444222456
..........7300022222223333388888888888888888888888888888888888888888888888888888888888888888888888888888889333535554444422245A
.........33000222223338888884444BBBBBBBBBBBBBBBBCBCBBBCBBBCBBBCBBCBBBBCCBCBCBCCBBCBBCBBCBBBCBBCCBBBCCBBCBC339993933555444424456
.......7730002222334888BBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEDEEDDDEDEEDDEDEEEDEEEDDEFCCBCCC3333935644442246
.......73002222334888BB88D88DD8DDDDDDDDDDDDDDDDD8DDDDDDDDEDEEDEDEDDDDEEEDDEEEEEDEEEDEEEEEEEEEEEEEEEEEEEEEEEDDDEECBG33333554442445A
......7300022234888B888DD8888888888888888888DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEDDDDDEDDDDDEEDDDDEDDEEEEDEDEDEEEDEEEEDDECC3333364444446
.....730002223288B88888888888888888888888DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEDDDDDEEEEEECC3333544499HA
....7I3002223488BJJJJ8888888888888888JJ888888888888888888888888888888888888888888888888888888888888888888888D8DDD8DD8DDCG3336444946A
....73002229488JJJJJJ88888888888JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJG33364449HKA
...7I301223448JJJJJ88888888888JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ88G333644946L
...MI30222344BJ8J88888888888888888JJJ8888888888888888888888888888888888888888888888888888888888888888888DDDD8DDDDDDDDDDDDDDG3336449HKA
...730022344BJ8888888888888888888888888888888DD88888DD88DDD88DD888DDDDDDD8DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEEDEEN53H44946L
..7I3012234C888888888888888888888D88DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEDDDDDDDDEDEEEEDEEEEN3336499HKA
..MI3022344B888888888888DDDDDDDDDDDDDDDDDDDDDDDDDDDDEDDEDDDDEDDDDDDDDDEEDDEEDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEG35H4436OL
..730022544B88D8888888DDEDDDEEEEEEDDEEDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEFEEEEEEEEFEEEEEEEEEEEEEEEEEN55H44946L
.7I3012232C8DDDDDDDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEFEFEFFFFEEEEEEEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEG356493HL
.MI3022344CDEEEEEEEEFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBFFFFFFBFFBBFBFFBBFBBBBFBBBBBBBBBFFBN55H443HKA
.7I3022344CEEEEFFFFFFFFFFFFFBFBFFBBBFFBBFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBCBBBCCCCCCCCCBCBCN55H443H7L
.7P5022344CEFFFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBBCCBCBCCCCBCCCCCCCCBCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCGN35H443H7L
.7I3022344CFFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBBCBBCBBCCCBBCCCCCCCCCBCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCGNNN5H443H7L
.7I3122544CEFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBCBBBBCBCCBCBCCCCCCBCCCCBCCCCCCCCCCCGCCNNN5535H493H7L
.7I5022544CEEFFEFEEEEEEEEEEEEEEEEEEEEEEEFEEFEEEEEFEFFEFFEFFFFFFFEEFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBBBNNN5555555H443H7L
.MI302234GGNNNNNNEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBBFFFFBBFFBFBBBFBBBBFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBNNN3355535555H44996L
.7301234494999944GNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN393335555555556993HL
7I50123449444994444444224222222222222222222222222222222222222222222222222224222242244244444444444444444444999999999993333355555555H443HKA
MI30225499499994444444422222222222222222222222222222222222222222222222222224244224424444444444444444449449949999999993333335555555H493H7L
7I50223494499944444422424222222222222222222222222222222222222222222222222222424444244444444444444444444499999999999993333335555555H943H7L
7I31223499999444444424224222222222222222222222222222222222222222222222222222422222244442444444444444444494949999999999933333555555H493H7L
MP51223449994444444244224222222222222222222222222222222222222222222222222222222222224244444444444444444499944999999933393333555556H993H7L
7P30225499994444444224222222222222222222222222222222222222222222222222222224222422444244444444444444444494994999999999933333355555H943H7L
MI31223494944444444242222222222222222222222222222222222222222222222222222222422242424424444444444444444949999999999993993333355555H943H7L
7P51225499244444442244222222222222222222222222222222222222222222222222222222224424444444444444444444444449999999999999993333355555H993H7L
MP31225499244444444422222222222222222222222222222222222222222222222222222244242424244442444444444444444444999999999999933333355555H493H7L
7P31223499244444442242222222222222222222222222222222222222222222222222222442422224244444444444444444444949949999999999939333335556H993H7L
MP31223499244444422242222222222222222222222222222222222222222222222222222224422442222244444444444444449449499999999999993333335556H993H7L
7P51225494244444442444422222222222222222222222222222222222222222222222222242224244244444444444444444449449499999999993993333335556H993H7L
MP31223494244442242422222222222222222222222222222222222222222222222222222224222244244444444444444444444449949999999999993333333556H993H7L
7P51425494244444442442222222222222222222222222222222222222222222222222222222222242244444444444444444944444949999999999393333333555H993H7L
7P31223494244444442444242222222222222222222222222222222222222222222222222222424444442444444444444444444949999999999999333333333356H993H7L
MP31225494244444424242222222222222222222222222222222222222222222222222224224424442244244444444444444444999999999999999993333333556H993H7L
MP31223944244444224242222222222222222222222222222222222222222222222222222242222242444444444444444444444999999999999999993333333356H993H7L
7P51245444244444444224222222222222222222222222222222222222222222222222222222224424224444444444444444449994999999999999933333333355H993H7L
MP51225494244444242442222222222222222222222222222222222222222222222222224222242424244444444444444444449444949999999999939333333556H993H7L
MP31245444244444422442242222222222222222222222222222222222222222224224424224442444444444444444444444444999999999999993333333333355H993H7L
7P51443494244444444242422222222222222222222222222222222222222222224222224424442444444444444444444444499999999999999993393333333556H995H7L
MP31423444244444444424442222222222222222222222222222222222222222242222224242422444444444444444444444444949999999999993933333333356H993H7L
MP31243444244444444424224222222222222222222222222222222222222222222244424424424444444444444444444444999499999999999999933333333556H995HML
7P51243494244444444242442222222222222222222222222222222222222222222444442244444444444444444444444949994999999999999933933333335555H993HML
MP31445444244444444444242222224222222222222222222222222222242222422242222244444444444444444444444944494999999999999999333333333355H995HML
MP51425444244444444444444422224422222222222222222222222222224222222424442444444444444444444444444949949999999999999393993333335355H993H7L
7P31445449244444444444242444444222222222222222222222222222222222222222424244444444444444444444444949949999999999939939333333353555H995H7L
MP31243444244444444442444424242222422222222222222222222242242222422224444444444444444444444444494444499999999999999999933333333555H995H7L
7P31445494244444444444442222422222422222422222222222242224222422242244424244444444444444444444494944999999999999999933933333535556H993H7L
MP31443494244444444444444442422442444222224442224222244224422442224444444444444444444444444444449499949999999999999333333333353556H993H7L
7P51445494244444444444442244444422222422444422222244222442244242424444444444444444444444444444499449999999999993999393333333535556H995H7L
MP5144599429444444444444444442444224244422242424222222442424244442444444444444444444444444444994949999999999999993939333333353556H9935HML
MP5144599924944444444444442442442242224222422224244242424444444422444444444444444444444444449449999999999999999999939333333555556H9955HML
MP5144454922444444444444444444442442424224242244444224224444444444444444444444444444444444944949999999999999999933393333333355556H995HMML
7P5144454992944444444444444444244242444244422222242422244444222444444444444444444444444444494494999999999999999999933333333335556H995HML
MQ5224434992244444444444444444444224442244444444442444444424444444444444444444444444444944949449999999999999999993333333333355556H995H7L
AK5424439999294444444444444444444444224422444442424444444444444444444444444444444444444449994994999999999999939393333333333555556H995HML
.MP52445999922494444444444444444444442444442442444244444444444444444444444444444444444444999944999999999999939339333333333355556H9955HML
.7P51445999992999444444444444444444444444444444442444444444444444444444444444444444444444499999999999999993333393333333335555556H9955HML
.7P5144639999229444444444444444444444444444444444444444444444444444444444444444494444449494999999999999999933933333333333225556H9995H7ML
.MP5144459999924494444444444444444444444444444444444444444444444444444444444444444494994999999999999999999333333333333332255556H9935HMML
.MP514445399992294444444444444444444444444444444444444444444444444444444444444494949499949499999999999999993393333333332235556H99955HML
.MP52244639999924494494444444444444444444444444444444444444444444444444444444444944999499999999999999999333939333333322355556H99955HMML
.MQ6424445399999949994944444444444444444444444444444444444444444444444444444944449999949999999999999999993333333333322555556H999555HMML
.AKQ54244639999999994449444444444444444444444444444444444444444444444444444449949949999999999999999999393333333333223555556H999555HMML
..MP542444633999999949494444444444444444444444444444444444444444444444944444494499999999999999999999993393333333322353555HH999555HMMML
..7QQ5244446399999999999944444444444444444444444444444444444444444444499444949949999999999999999999939333333222222333555H9999555HOMML
..AKK5424444633999999949999944444444444444444444444444444444444949444444494999999999999999999999999933322222233333355HHH9999555HOMML
...MQK54444446H9399999949944499444494444444444444444444444444944944949944499999999999999999999999939333333333333555HH999995555HOMMML
...MKQ5444444446H99399999999449999449944444449449494444444949949949444494499999999999999999999999993933333333335HHH999999555HHOMMML
....MKK64494444446H69393399999999999999999999999999999999999999999999999999939939939939399999939993333333333335H99999995555HOOMMAL
....MKKK6999444444446HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH93999933933333333333335H999955555HHOMMAML
.....AKKK66449444444444444444444444444444444449444949449999949999999999999999999999999996H999933333333333333355H995555HHHOOMMMLL
......AKKKK6499944444444444444444444444499444494444449494944499999999999999999999999999999633333333333333333555H9955HHOOOMMMML
.......AKKOK6H9339944444444444444444444444494449444949449994994999999999999999999999999999969333333333333353555H995HOOOMMMMLL
........AKOOOK6HH9339944444444444444494444494449994999999949999999999999999999999999999999992333333333333333556H995HOMMMMLL
.........ALOOOOKK6HH9333333333333333333333333333333335535335333355355355555555555555553999999233333333333535555H995HOMMLL
...........ALKOOOKKK6HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH9999999923333333355555556H995HOML
.............ALO77OOKKKKKKKKKKKKKKKKKKKOKKOKKKKOKKOOOOKOOOKOOOOOOOOOOOOOOOOOOOOOOOOOOO6999999992333333535555556H995HOML
...............ALLK7777777777777777777777777777777M77777777M7777MM7MMM77MMMMMMMMMMMM77O699999999253335555555556H995HOML
..................ALLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLOOOH9999999925555555555566H995HOML
.....................................................................................AOOO699999999255555555566HH995HOML
......................................................................................AOOO69999999925555555666HH995HOML
.......................................................................................AOOO6999999992555566666HH995HOML
........................................................................................AOOO699999999256666666HH995HOML
.........................................................................................AOOOH9999999926666666HH995HOML
..........................................................................................AOOOH999999992666666HH995HOML
...........................................................................................LOOO699999999266666HH995HOML
............................................................................................AOOO69399999926H66HH995HOML
............................................................................................AOOOOH333999992666HH995HOML
.............................................................................................AOOOO699999999266HH995HOML
..............................................................................................AOOOO6933999992HHH995HOML
...............................................................................................AOO7O6333999992HH935HOML
................................................................................................L7M7OH33339939HH335HOML
.................................................................................................LLO776H33339993935H7ML
...................................................................................................A7O7O63333339335HOML
....................................................................................................LO77O6333999995HOML
.....................................................................................................AO77OH35339935HOML
......................................................................................................L777OHH333335H7ML
.......................................................................................................A7M777H33335HOML
........................................................................................................LL7777H3535H7ML
..........................................................................................................A7M77HH35H7ML
...........................................................................................................LL7777H5H7ML
.............................................................................................................A7M77HHOML
..............................................................................................................LL7M7M7ML
................................................................................................................LL7MMML
..................................................................................................................LL7ML
....................................................................................................................LLL
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {round, max, min, ceil} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const length=pulse(t,8,24,43,52),glow=pulse(t,24,28,37,44);
    place(balloon);
    function tick(x,f){
     const a=min(1,f*2.8),b=max(0,(f-.36)/.64);
     for(const [color,width,dy] of [[0xff371c17,17,3],[0xff953a26,15,2],[glow>.5?0xffa69f15:0xffe9d3c2,13,1],[glow>.5?0xffd2e462:0xfffffcf8,11,-1],[glow>.5?0xffdaf8a4:0xffffffff,7,-2]]){
      line(x,67+dy,x+round(17*a),67+dy+round(17*a),width,color);
      if(b>0)line(x+17,84+dy,x+17+round(32*b),84+dy-round(36*b),width,color);
     }
    }
    tick(36,1);
    if(length>0)tick(73,length);
    if(glow){
     glint(53,82,ceil(9*glow));
     glint(122,47,ceil(12*glow));
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dualcheck_hi;
}
]);
