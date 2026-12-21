window.pixelBatch("791-hi",[
function(){
const bruleechef_hi = (() => {
  // ブリュレの菓子職人　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "8984a6 e0ecfc c2d3e9 a4afd1 3e3652 423858 f8fcff 777d9e 97a5c2 b3c8dd 635476 dbe7f2 e4faff 2b3b60 171c37 202c4b 23203b 708daf 101124 526b90 5d597d 394f75 652d2b 451d2b 271226 a3502a 863e29 c17136 100e1c ffd19e ffb27a 7d3040 4b1d32 d76d4e aa4c43 ffffff eb9262 f4fffa 351a2a 1d1226 9e5129 ff8e9f 6b3028 51222a 853c25 be6b32 e2984c e49554 ffe2b6 2683c6 bbf6ff edffff 8be4fc 63c9f2 213f74 2876df 161441 39a7e5 202567 152248 2754be 275c99 429dfb 64beff 263a95 e6ffff 9fddff 9fc3dd 6f1232 fc5046 e8363b c52633 9c1831 420f2b ff795b ffaa85 d48e55 fffff4 fff5d7 ffe8b8 b56b46 965040 6c3343 ffd895 efb76d be592a db7a2e 9a4126 fdbd62 ffdc66 ef9b43 ffd98b 72302b 481929".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>|{}ÀÁÂÃÄÅ";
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

  const chef = layer(10, 10, 74, `
...............................hghghh
............................gggjjjjjehgh
...........................gjjjjgghhgggchc
.........................ggjggggjjjjjjeehghh
........................gjggjjjjjeeeeeeeeeihcc
.......................gggjjejjejlllleeeeeeiihh
......................ggejejjllllljjjeeeeeeiigch
.....................ggeejejlljjjjjjjjjeeeeeiigch......hhh
.....................ggeeejlljjjjjjjjjjeeeeiiiggchghhgheehhhhhh
...........ghggh....ggeeejlljjjjjjjjjjjeeeeeiiigdjjggggggjhhhhhhc
........gggjgghjhhhglheejlljjjjjjjjjjjeeeeeiiiiggggejjjjjejjjjeghhc
......ggjjggjjjgghlljgeelljjjjjjjjjjjjjjeeeeeiiigeejjjllllllleejeecc
.....gjjggllllllljhhjgjeljjjjjjjjjjjjjeeeeeeiiigeejejlljjjjejjeeeeihc
....gjggllljjjjjjeeechjejjjjjjjjjjjjjjjeeeeeeigeejejlljjjjjjeeeeeeeiic
...gjgjlljjjjjjjjjjjegeejjjjjjjjjjjjjjjeeeeeeigejejlljjjjjjjjeeeeeeiiic
..gjgjlljjjjjjjjjjjjecejjjjjjjjjjjjjjjjeeeeiigeejjlljjjjjjjjjjeeeeeeiicc
..ggjlljjjjjjjjjjjjjjehjjjjjjjjjjjjjjeeeeeeeihjeejjjjjjjjjjjjjjeeeeiiiic
..gjjljjjjjjjjjjjjjjeehejjjjjjjjjjjjejeeeeeeihjjjjjjjjjjjjjjjeejeeeiiigd
.ghjlljjjjjjjjjjjjjjeecjjjjjjjjjjjjeeeeeeeeeigjjjjjjjjjjjjjjjjeeeeeeiigdc
.ghjljjjjjjjjjjjjjjjjeehjjjjjjjejejejeeeeeeeigjejjjjjjjjjjjjjjeeeeiiiiigc
.gjejjjjjjjjjjjjjjeeeeegjejjjjejeeejeeeeeeiiigjjjjjjjjjjjjjjeeeeeeeiiiigd
hgjeejejjjjjjjjjeeejeeiceejjejjjeeeeeeeeeiiiigjjjejjjjjjjjjeeeeeeeeiiiggdc
hheeejjjjjjjjjjeeeeeeeidheeeeeeejeeeeeeeeeiiihjeeeejjjjjjjjeeeeeeeiiiiigdd
heheejeejjejjjjeeeeeeeidheeeeeeeeeeeeeeiiiiiigeeeeejjjjjjjejeeeeeiiiiighdd
heheeeejejeejjeeeeeeeeiceceeeeeeeeeeeeeeiiiiiheeeejeeeeeeeeeeeeeeiiiiggdcd
hiceeeeeeeeeeeeeeeeeeieiceceeeeeeeeeeeeeiiiigheeeeeeeeejjeeeeeeeiiiigghdcd
ciiheeeeeeeeeeeeeeeeiiiiiceceeeeeeeieiiiiiiighieeeeeeeeeeeeeeeeeiiigggdhcd
.hicieeeeeeheeeeeeieiiiiigceceeeeiiiiiiiiigggciieeeeeeeeeeeeeiiiiiigggdhcd
.hgihiiieeeeghhieiiiiiiigggcecieiiiiiiiiigggggciieeeeeeeeeeeiiiiiigghdccdd
.hggccigiiiihjehggciiiggggghcihiiiiiiiiiigggghhhieeeeeiieeiiiiciiiggdccdd
..cgggcdigiihiejjjehghhhgghhhcciiiiiiiiigggghhcciiieiiiehhhhhciiighdcccdd
...cgggiddighkkkkeejjjjehghhhhhhhhcgigggggghhhhhhhhhhhhhiggghdgiggdcccdd
....cghggiddheieekkkkkkkkjjjjjjjjjehhhhhhhhjjeeeeeiiiiiigghhcdggddccddd
.....cdhgggicieeeeeeeeejjkkkkkkkkkkkkkkkkjjeeeeiiiiiiiggghhcddddccdddd
.......chhhhgheieeeeeeeeeeejjejjjeeejjjeeeeeeeeiiiiiggggghccddccdddd
........dddddheeeiiieieeeeeeeeeeeeeeeeeeeeeeiiiiigigggkkkkkkdddddd
...........hehkkkkkkkkkkkkkieieiiieeeeiiiiiikkkkkkkkkkkhhhccdddd
...........heheiiiiiiiiiiikkkkkkkkkkkkkkkkkkgggggggghhhhhhccdV
..........hejhigggggiiiiiiiiiiiiiiiiiigiiiggggggghhhhchcccdddW
..........hjecdddddddddddddddddddddddddddddddddddddddddddddddaV
..........hiieieeeeiihejejjjjljjjjjjjeeeeeiiidddTTTTTTTTTTTaaaW
..........heeieiieieeehejjjjjjjejeejeeeeeidddTTTTTTTTTTTcccccaXW
..........heeeeigeieeiihejejjjejejjejeeiddcccccTTTTTTTTcccccccW
.........geiiiiieeeeiigcejjjjeeeeejjeeecccccTccccTTTTTTTTTTTccW
.........cieeeieeiigiieeceejjeejeeeeeecccTTTTTTcccTTTTTTTTTTSXW
.........hieiiiigiieiieiihYeejeeedddddddcTTTTTSTTTTTTTTTTTZSSSW
.........hjigiiiiiiiiiggXXTXVjeedTTTTTTTTTTZSSSSSTTTTTTTTZZZZSW
.........cegigeiiiiggiiXTmTUUVedUTUTTTTTTTZSSZZSSSTTTTTTTZZSSSW
........hggiiigggiggieXTTXXUUUVdTUUTTTTTTZZSSSSSSSTTTTTTZZSSSSS
.........cgigggiggiieiYTXXXXUaWUUUUUTTTTTZZSSSSSSSTTTTTaTZZSPSXV
..........dhhggiigigggXXXTTXXaWUUUUTTTTTTZZSSSPSSSTTTTTaTZZPPPXXV
...........ciggiigggiYUXTTTUUaXWUUUUTTTTTTZSPPPPPSTTTTTTaTZSPSXXYV
............dggggggeeiYTUUUXXXWUUUUUUTTTTTTZSSPSSTTTTTTTaaTTSTTTTVVW
.............cgigiigggYUUUXXaXWUUUUUUTTTTTTTTTSTTTTTTTTTTaaTTTTXYVW
..............hiiiigigYUaaaaaYWUUUUUUTffffTTTTTTTTTTTTTTTTTTTTYYYW
..............higggiighVaaaXXWgVUUUUUTTffffTTTTTTTTTTTTTTTaaaXYYW
..............higiigihhcVWYWWhchVaaaaUUTTTTTTTTTTTTTTTTTTTTTTYYW
.............heiiggghhhghhWhchhghVWaaaaaaTTTTTTTTTTTTTTTTTTTTYVW
.............hgghggggihhhchhghhhccdVaaaaaaTTTTTTTNNTTTTTTTNNTYVW
.............ddhggggghccchgghhchchcdVaaaaaaaTTTTTTNNNTTNNNTTTVWW
...............dggghghchhhhcddccgcdTTVaaXaaaaTTTTTTTNNNTTTTTTTWW
................dhhgghchcdddddddhcdcTTWWWaXaaaXTTTTTTTTTTTTTVVWW
.................dgghhdcd.066666cddddTTTUVWXXXXXTTTTTTTTTTTVVWWW
..................chcddd..0666Z66Z66ATTTUUUWWXYXXXXXYYYYYVVVWW
...................ddd.....A6666666660AUUUUUUWWYYYYVYVVWWWWWW20
.......................3303Z06666666666AUUUaaaaWWWWWWWWWWWWW2330A
....................333ZZZZZA666666666660UaaaaaX3Z66611114222323A
.................333ZZZZZZZZZ06166666666600aaXX0Z6661112422222333A
...............33ZZZZZZZZZZZZA44111116666610aX36666112224122223333A
.............33330ZZZZZZZZZZZZYUA4111111111100666611222422222323330A
............33366100ZZZZZZZZZZVWWUA412211121661112222334222222333304
..........3336616611066ZZZZZZZZZZWWU44422222222222333444A22222333333A
.........3636666666660ZZZZZZZZ66Z06VWWU442333333333441122A22233333004
........36361666661611A6ZZZKZ6ZZZ06667VWU4430000444611222302233330004
........3Z3666666666164Z677KZZZZ63666677WWWA444466611122233A43330000A4
.......3636666666666616A7B95ZZ6ZZ061666677Z6Z6666611111223043330000A4
.......3366666666666661AB985ZZZZZ016666667766Z666661112233043333300A4
......363Z66666666666111ABBBKZ6Z6Z366666ZZ7766666611122333043333000A4
......306666666666666666ABBB5Z66Z606666Z66Z7Z6666611222233043333000A4
......0066666666666661111ABB56ZZZ636CFEZ66676Z6661111CDE33043333300A4
......33666666666666661114bbBKZZ6Z06FHI666Z7666611112FJI33043333000A4
......36666666666666616114BBB56Z6Z36EII66667666111112EII33043333000A4
......36666666666666616124BBB56ZZZ06666666Z766661111222333043330300A4
......06666666666666666114BBBbK66Z0666666ZZ766611112222330043330000A4
......06666666666688661114bbBB566Z36666666Z766611111222330433333300A4
.....066666666668886111124bbbB5666066666667666611112222330433330000A4
.....361666668886666111124bbbBbK66316666667666611111223230433000000A4
.....061666188666666111124bbbbBG66011666667666611122223330433000000A4
.....311618886666611611124BbbbB566606666667666111111222330433300000A4
.....011188166666111111112AbBBbbK660CFF66676666111222CFE30433300000A4
......018861111111111111112AbbbBG660DJI66676666111222FHI3043330A0AAA4
......3611111611111111112122ABbB5660EII66676666111222EII3043300444444
......01111161111111111222223AbbBK60666666766661111222330043304
......011111111111111112222223ABBG60666666766611111223333043304
.......011111111111121222223333AB560616666766611112222330433304
.......A211111111111112222223300ABK0666666716111112222330433304
........011111112222882223233000A453616616766111121223330433004
........A211122222288222333330044950111166766111122223330433304
.........882222228882222233300A4BBBA111161766112122222330433304
.........A2888228822222333300A44BB95CDE11171111212222CFE0433304
..........A222888222233333000A4B999GFHI11711111112223FJI0433304
...........A2222222223333300A4BBBBBBEII11711111112223EII0433304
............A32232333333000A449999999K7A17111121122223300433304
.............A333333333000A4499999999B99A7611112222334444433303A
..............A43000000AA444999999999999971122224444422233330304
..............01A444444444440A999999988987A44444887KKKKK33333004
..............3616666666661111008999898987888878777777KKKKK5G004
..............0611666666661111120A8888888788887777KKK555KK5G00A4
..............06111166611111121223A4CFE7777777777KKK5CDE55GG0004
..............0111111111111122223045FJIG7GG777KKKK555FJI55GG3004
..............0332222222212222333A41EII71125GGGGGGG57EII77777004
..............A44444444422333000A44122771117777777777GGGGGG30004
..............01222222224444444444422474121112222222333333300004
.............AA4444444441122221222224LLI441223233333333030000AA4
..................FJLLJJ444444444444LLLI..44444444444444444444444
..................FJLJLLJJJJJLLLLLLJLLI...ELLLLLLLDDDDFFFFEEEII
..................FJLJJJJJJJJLLLLLLLLLI....FJLLLLLLDDDFFFFEEEII
.................FJLLLJJJJJJLLLLLLLLLLI....EJLLLLLDLDDFFFEEEEII
.................FLLLLLJJLLLLLLLLLLLLI.....FJLLLLLDDDFFFFEEEEII
.................FLLLLLJLLLLLLLLLLLLLI.....EJLLLLLLDDFFFFFEEEII
.................FJLLLLLLLLLLLLLLLLLLI.....EMMMNNMMNNMNNMMMMNOI
...............MMMNNMMNNMNNMMMMNOLLLI......FMPPPPPPPPPPPPPPPMOI
...............MPPPPPPPPPPPPPPPMOLLLI......INPPPPPPPPPQQPPQQMOI
...............NPPPPPPPPPQQPPQQMOLLDI.......NRPPPPPPPPPPPPQQMOI
...............NRPPPPPPPPPPPPQQMOLLI.......MRRPPPPPPPPPPPPQQQOI
..............MRRPPPPPPPPPPPPQQQODLI.......NRRPRRRPPPPPPPQPQQPO
..............NRRPRRRPPPPPPPQPQQPOII.......MRRRRRRPPPPPPPPQQRRQNN
..............MRRRRRRPPPPPPPPQQRRQNN.......MRRRPPPPPPPPPPQQPQRRRRNNO
..............MRRRPPPPPPPPPPQQPQRRRRNNO...MRPPPRPPPPPPPPQQPQPPQPRRRQNNO
.............MRPPPRPPPPPPPPQQPQPPQPRRRQNNONRPPPPPPQQQQQQQQQQQPQQQQQRRQO
.............NRPPPPPPQQQQQQQQQQQPQQQQQRRQONPPPPPPQQQQQQQQQQQQQQQQQQQQRO
.............NPPPPPPQQQQQQQQQQQQQQQQQQQQRONPPPQQQQQQQQQMMMQMQQQQMQQQMMRO
.............NPPPQQQQQQQQQMMMQMQQQQMQQQMMROQQQQMQMMMMMMMMMMMMMMMMMMMMMNO
............NQQQQQMQMMMMMMMMMMMMMMMMMMMMMNOQQMMMMMMMMMMNMMMMMMNNNNNNNNNO
.............NQQMMMMMMMMMMNMMMMMMNNNNNNNNNOMMNNNNNNNNNNNNNNNNNNNONNNNNOOO
.............OMMNNNNNNNNNNNNNNNNNNNONNNNNOOONOOOOOOOOOOOOOOOOOOOOOOOOOOO
..............NNOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO
..............OOOOOOOOOOOOOOOOOOOOOOOOOOOO.SSSSSSSSSSSSSSSSSSSSSSSSSSS
..............SSSSSSSSSSSSSSSSSSSSSSSSSSS
`);

  const torch = layer(29, 74, 76, `
................................]]!]!]]]!
...............................]______@@[(
..............................]@@___@@@)[](
..............................]@@@@@@@@)]!%
............................DD!@@@@@@))[]!%FE
............................DC])@@))))[]]!%HE
...........................DCC()))))))[[](%CCE
........................777FC;;()[[)[[[]!%JJJI777K5
.....................777BBBD;;;;(%%%%%%%%JJJLIBKB99KK5
....................7bbbbBBFJHJJJJJJJLLJLLLLDIBB7777777K
....................7ZZZZZZELLDDDDDDDDDFFFFFFIbb7ZZbbZZBK
....................7ZZZZZZZFDDDDDDDDDDFFFFEIZZZ7Z99BZZBBKK
...................7ZbbbbbbbEIJLLLLLLLDDDDDIIbBBKb99BZZZZZ97K
...................KbbbbBbBBBBEIIIIIIIIIIIIBBBBBKb9BbbBZZZZb9K.F
...................7BBBBBBBBBBBBB999999999999999Kb9BbbbBBZZZZ7KFF
...................KB9999999898989888888888888887bBbbbBBBBBZZZZHHFF
....................K988887777777777777777777777KbBbbB999B988ZZZZHHFF
....................K8777777777777777777K7KK7KKKKZbB988888888DCZZZZ;;E
....................K877777777777777777777K7K77KKZB988887777DCCCCZZZZCFEKK5
.....................5GGY88788787778777777777777KB7888787KK7FC;C;;;ZZZZ7bZ95
.........77K.......XXXXXaYGGGGGGGGGGGGGGGGGGGGGG5GG87887KKKD;;;;;HHHHZ7BZB7G
........7Zb85..XYXXTTTUUUaYnnoooooopoooqqqrnstuLDI.5G877KKKF;;H;HHHHHH7ZB7KG
.....333KZB8GXXXTTTmmmmmUUaVoooooooqoqqqrrvvnstwDI...5G755D;HHHJHHHHH7Bb8KG
..333ZZZ7ZB8XTXTTTmmTTWWWaaWVooooooooqqqqrvvnxyuDI.....5GFEHJJJJJJJJ7bb97G
.3ZZZZZZ7ZBXTTXTTmmWWWUXXWWWaYoooooooqqqrrvnnzsuDI........5EILLLLLL7bB87KG
.3Z6ZZZZKZXTTXTTmmWXmTXmTUXYVaVqqqoqqqqrrvvnnzxuDI..........5EIDDDDKZ777G
.3Z6ZZZZKZXTXUTmmTWYTUYmTXTTUXYVqoqoqqqqrvvnnzxuDI............5EID7Z977GI
3666ZZZ67XTXUUUUUWTYTTYTUYTTYmTUVqooqqqrvvvnnzxuDI...............Kbb77GI
36666Z66KYTXaaUUWTTYTUYTUXmTYmTUWoqqqqrrvvvnnzxuDI...............KZ758GI
066666667XTXaaaUWTTYTUYTUYTUYTTaWqqqqqrvvvvnnsxuDI...............5757GI
066666Z6YUUYYXaWTTUXTUYTUYTUXTUaWqqqqrrrvvvnnsxuDI................5GG
366666667YUVWWWWTTUXTUYTUYTUYTUaWqqrrrrrvvvnzsxuDI
06166666KYUUUTUUTUYTTaYTUYTUYTUaWqrrrrrvvvnnzsxuDI
06666666KVUUUUUUUUYTUXTTUXTUYTUaWrrrrrvvvvnnzsxuDI
06116666KZYaUUUUUUYUUYTUXTTUYTUaWrrrrrrvvvnnzsxuDI
01166661KZVaaUaUUUVWWYUUYTUYTTUWrrrrrrvvvvnzzsxuDI
A1116111KZBVaaaaaaaaaVWWYUUYTUaWrrrrrrvvvnnnzsxuDI
.0111111KZ97VaXaaaaaaaXXVWWYUUWrrrrrrrvvvnnnsxyuDI
.0111111Kb97GVWXXXXXXYXYYYWVWWrrrrrrvvvvvnnzsxyuDI
.A222111Kb97G30WWWWWYWWWWW+sxrvvvvvvvvvvnnzxxtyuDI
..A44111Kb97G444....W.FJy+++-sxxxxxxxxxxxxxyttyuFI
.....A445b97G.........FJ*++++-//-++++ttyy***tyyuDI
.........5GG..........FJ*+++--:/-+++++ty****ttyuFI
......................FJw++++-::-+++++ty****tyyuDI
.......................FJ*ZZZ-::-++++ttyy***tyuDI
.......................FJ*++ZZZ:-++++tty****tyuDI
.......................EJwttt+::-++++tty****yyuDI
........................ELwuu--:+ttttty**wwuuuDI
.........................EJLJuuuuuuuuuuuuuuFEFI
..........................III;;HJLLLLLDDFFEIII
.............................EIIIIIIIIIIIII
`);

  const ramekin = layer(82, 108, 69, `
..................................0
.....................3000030303333K0033003330030
................303337KK7K777777K7bK77K7KKKK77KK00030
............3333777K7ZZZZZZbbZbbbbbbbbbbBBBB9998KK7KK0000
.........3337K77bZZZZZZZZZbbbbBbbB&BBBBBBB99998888888KKK503A
.......33Z77bbbbbZZZ&>>&&&&&&&&&>&=&&&&&&&&&&&&&#88888997KK600
.....33Z77bbBBB>&&&>??==========================,&&&&#88899K5Z0A
....3Z77BbBB&&>?????=?=========================,=====,&&#9999K5ZA
..33Z7BBB&&>???====??=?==================================#&#9885Z0A
..3Z7BB9&????????=?????=????============================,===#888564
.3ZZ7B&&????????????????==?==?==?===========================,&#8G11A
.3ZK99&??????????????=======?================================,~77G14
0ZZZK#=?=============================,,====,=,,,,,,,,,,,,,,,,,,^G1114
.06659#=====,===,,=,==,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,<,<,<<^7G224
.06615#~=,,,,,,=,,,,,,,,,,,,,,,,,,,<,,,,<,,,,,,<<<<<<<<<<<<<<^^G2224
..01Z15G#,<<,,,,,,,,,,<,,,<<<<,<<,<<<<<<<<<<<<<<<<<<<<<<<>>>^GG2234
..A4ZZ225#~~,<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<><<<>>><<><>>>^^^G003044
....A2ZZ335G#^~<<>>><<<><<>>><<>><>>>>>>>>>>>>>>>&&&&&^^^GG00ZZ04
....0A4ZZZ335GG~^^^~>>&&&&&&&&&&&&&&&&&&&&&&&&&&&^^^^^GGG0ZZZZ444
....011A43ZZZZ335GGG~^^~^~^^^^^~^~&^^^^^^^^^^^^^^GGGG00ZZZZA44234
....01166A442ZZZZZ3335GGGGGGGGGGGG~GGGGGGGGGGGGG030ZZZZZ044412234
.....06167ZZA4441ZZZZZZZZ112122222G222222222ZZZZZZZZ344448Z12224
.....31167ZZZ666A4444122ZZZZZZZZZZZZZZZZZZZZZ33344444337bZZ22224
.....0166KZbZ66Z7ZZGZA44444444444434444444444444b9Z33337BZG12234
......06617bZ6667ZbZZZZZ7bZ56Z667b466667bBZ11227bZG30337bZ12224
......31667bZK667ZbZZZZZ7bZ566667bZ66667bBZ22237bZ53337ZBZ22224
......A1117bZZ66KZbZZZZZ7bZG66167bZ61117bBZ22337bZG3337bZZ22234
.......061KbBZ66Z7bZZZZZ7bZZ61117bZ11117bZZ22337BZ3333KbZG2224
.......061KbBZ66Z7bZ5ZZZ7bBZ16117bZ11117bZG2337ZbZ33307bZG2224
.......3166KBZ6Z67bZGZZZ7bBZ11117bZ11117bZ52237ZBZ00037bZ02224
.......01117BZZ667b8ZZZZ7b9Z11117bZ11117bZ5223KZZ53007ZZZ02224
........061KB8Z667b8ZZZZ7b9Z11117bZ1111KbZG2337ZZ50037ZZ50234
........0117B7Z167B8ZZZZ7b9Z11117BZ1111KbZG2337ZZ5000KZZ50224
........A11KB8G667B8ZZZZ7bBZ1111KBZ11117bZG2337ZZG0007ZBG3234
.........061K7G665B8GZZZKBBZ11117BZ1111KbZG333KZBG000KZG0034
.........3615GG666K8GZZZ679G11117bZ1121KbG3233KZG00005550024
.........01211116Z5GGZZZ679G1111KB51122KBG33335GG00000000034
.........A4412216ZZZZZZZ65GG1111KBG11215GG233333000000000444
............A444666ZZZZZ666111115GG1111222233330000004444
................A444ZZZ611111111111111122233300004444
....................A4444461212122222222233444444
..........................44444444444444444
`);

  const toffee = layer(88, 112, 57, `
............................|
...............{|}||}}}}|QQQÀÁÁÁ}}ÁÁÁ}|}}}
..........|}}||ÀÀÀÀÀQQQÀÂÂÀÀÂÃÃÀÀÀÀÀÀÂÂQÂQ|}|}Ä
.......Q|}ÁÁÁÀÀÃÀÃÀÀÀÀÂÀÂÀÀÀÀÀÀÀÀÂÀÀÂÁÁQÂ{ÀÀÂÂ|Ä|Ä
....||}ÀÀQQQQÂÁÁÁÀÀÁÁÁÂQÀÀÀÂÂÀÂÀÀÀÂÀ{ÂÂÂ{ÂÂÂÂÂ{Â{{|}}
...QÀÂÀÂÀÀÀÂÀÂQQQÁÁQQQÀÀÀÀÀÁQQQÀÁÂÂÂÂÂ{ÂÂ{{QQQQÁÁÁ|{}Q
.}{ÂÀÂÀÂÀÂÂÂQÀÀÀÀÀÂÂÀÂÀÀQÂÀÀÂÀÀÀÀÀÂÂÂ{{{QÂÀ{{Â{{||{|||}Ä
.}Â{ÂÂÀÀÁÀÂÀÀÂÀÂÂÀÀÀÀÂÀÀÂQÂQQÂÀQQQÂÂÂ{QÂ{QQQ{{ÂÁ{|Q||||Å
}{{{QQQÀÀÀÀÂÀÂÂÂÂQQQÀQQQÂÀÀÁÂÀQÂÂÀÀÂÂ{Â{{QQQ{{{{Á{||}}|}Ä
.}ÂQÂÂQQQÀÂÂÀÂÂÂÂÂÂÂÀÂÂÂQÂÂÂÂÂÂÂÀÂÂÂÁÂ{Â{{ÂQQQ{Q{{||}|}Å
.ÁÁÁ{{ÂÂÀÀÂÂÂÂÂ{ÂÂÁÁÁÂÂÂÂÂÂÂÂ{ÂÂÀQQQÂÂ{{QQQ{|{{Q{|QQQÄÅÅ
...Å||ÁÁÁÀ{ÁÁÁÁQÁQQQÂ{ÂÂÂ{QÂ{ÂÂ{Á{{QQQ|Q|QQQ{|{|||ÄÄÄÅ
....ÄÄÅÂÁQQ{Â{Â{{{{ÂÂÂÂÂÂ{{{{Â{ÂÂÂÁÁÁ||||}}}|{||}ÄÅÅQ
.......ÅÅÅÂ|||||{|{{{{ÁÂÂ{|{{{QQQ{QQQ|||}}|}Ä}ÄÅÅQ
..........ÄÅÅÅÄ{|}Á}|}||||{||||}|||}|}Á}ÄÄÅÅÅÅÅ
...............ÄÅQÅÄÅÅQÅÅÅÅÅ}ÅÅÅÅQÅQÅÅÅÅÅÅ
............................Ä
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

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const k=(t+28)%72,h=pulse(k,6,12,42,48),s=pulse(k,10,42,59,70),x=round(25*s)-10;
    place(chef);
    for(const [w,c,y] of [[19,0xff583842,105],[17,0xffddc8b3,105],[13,0xfffffcf8,104],[5,0xffffffff,101]])line(26,y,39+x,y,w,c);
    place(torch,x);place(ramekin);
    for(let j=0;j<toffee.h;j++)for(let i=0;i<toffee.w&&i<=round(55*s);i++){
     const v=toffee.pixels[j*toffee.w+i];if(v)data[(toffee.y+j)*size+toffee.x+i]=v;
    }
    if(h){
     const u=101+x,v=98+round((17+2*sin(t*pi/2))*h),r=round(u+(95+45*s-u)*h);
     line(u,98,r,v,11,0xffbe5427);line(u,98,r,v,7,0xfff2c963);line(u,98,r,v,3,0xffdaf8a4);line(u,98,r,v-3*h,1,0xffffffff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bruleechef_hi;
},
function(){
const glasshorse_hi = (() => {
  // ステンドグラスの仔馬　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "1b1d48 9c74fb b793ff 7c56e0 6241ba 49318f 342064 92e0ff edffff bbf6ff 62beff 296be2 3c91ff 2b4bbd 293596 23215c dccaff fbf4ff 8be4fc 63c9f2 39a7e5 2683c6 275c99 eac9ff 1e1546 429dfb 64beff 9fddff 2876df e6ffff 2754be 263a95 ce771e a95520 843728 eca02b ffdc66 ffffe3 ffc438 ffffff 532136 fff29a 0b5b73 31c2be 10415a 101124 0e7d8e a4f8da 62e4d2 0f223e 159fa6 171c37 fdbd62 ef9b43 be592a db7a2e 9a4126".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstu";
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

  const hind = layer(30, 89, 49, `
......................0
.....................0000
..............0.......000000
.............00000....00000000
.............0000000..0011100000
.............00G2000000001122000000
............000GGGG200000022222000000
............00HGGGG22200000011221100000
............00HGGGG22113300000022122000000
...........000GGG222211333330000001133000000
...........00HGGG2G22113333332000001333440000
...........00HGGG222211333333130001133344500
..........000GGGGG22213334444130011133345600
..........00HGGGGG22111344444300011133445600
..........00HGGGGG22133444444000111333445000
.........000HGGG22G113344444500111133445600
.........00HHGGGG22113444445000111133444500
.........00HHGGG222113344540002111133345600
........000HHGGGG21113344400011111333445000
.......000HHHGGG22111334450001111133444500
......000HHHHGG222111344500021211133344500
.....00000HHHG2211111334000021111133344500
.....00000000G2211113345000021111133444000
....0007770000012111334000002111133344500
...0007777AA0000011133000.002111133344000
..0000777A777A0000000000.000112113334500
.0000777A77AACCCB00000...002111113334400
0000AA9777AACCCB00000....00211113333400
.000AA97AAAACCB0000......00211113333400
.000AA9AACAAC00000.......00211113330000
.000AAA9AACC0000.........0000000000000
.000CAA9AAA000..........00000000000000
.0000AA9AACC00...........00078977AB000
.00007A9AAAC00...........000A79AACD000
..0007A9ACAC00...........000A889CCD000
..000AA99AAC00............000879ACD000
..000CAA9CCC00............000879ACD000
..000CAA9CCB00............0007899CDE000
..0000AA9ACB00............00008A9CDE000
...000AAAACCC00............0008A9BDE000
...000AAAACCB00............0007C99DE000
...000AAACCCB00............0000AC9DE000
...000CAAACCB00............0000AC9DEE000
...0000AACCCB00.............000CCCDEE000
...0000AACCCB00.0...........000CCCDEF0000
....000ACCC0000000..........0000ABE0000000
....000000000000000..........0000000000000
....000000099999I000.........0000000GGGG200
....00888888888888000........00HHHHHHHHHH000
....009999999999III000.......00GGGGGGG2222000
....009I9IIIIIIIIIJJ00.......00G2222222211200
...000IIJJJJJJKKJJJJ000......00211113113331000
...00JKLLLLLLLLLLLLLL000.....003444444444445000
...00KLLLLMLMMMMMMMMMM000....004445555555555500
...00000000000000000000000...0000000000000000000
..0000000000000000000000000.000000000000000000000
...00000000000000000000000...0000000000000000000
`);

  const plume = layer(9, 78, 40, `
....................0000
................000000000000
..............00000000000000000
.............000022221011113000000
............000222210000000113400000
...........000222200000000000034400000
...........0022000000HGG230000000040000
..........00000000HHHG1NNGHHH0000004500
..........000000HHHGNNNN22G134500044500
.........00000HHHGNNN111113456000444500
.........00000HGNNG22333345660003345500
.........0000HHNNG213444456600033344500
........00000HGN23454444560000133334500
........0000GHN246654445600001333334500
........0000HNN466544455000111113334500
........0000GN56654345500011111134440000
........0001466O65445600011111133000000
.......00000000000000000211133000000
.......000000000000000021133000000
.......0000GGGHHHGGG20001000000
.......000022NHHHGG222000000
.......000022NHHHG222130000
.......0000222NHG22221340000
.......0000222NHG22211344000
.......0000212NHG212133440000
.......0000212GN22111334440000
.......0000112GN21111334545000
.......00000012H211113455000000
.......00000000023333000000000
.......0007700000000000000000
.......0077ACCB00000002H2000
.......007AACBDBB00HHG23400
......00777ACBDD000G2344000
......0077AABDDE00HGN55000
.....00077ACBDE000HNN5400
.....00877ACBDE00HGN6500
....00087ACCBD000HN45000
....0088AACBBE00HNN54400
...00088ACCCB000GN443400
...00A78CCBBD00234543500
..000AA7C0000000365335000
..000B0000000000000355000
.000000000000000000005000
000000000........00000000
.00.................00000
......................0000
........................0
`);

  const foal = layer(36, 32, 114, `
.....................................................0
....................................................0000.................................0
.....................................................000000.............................000
.....................................................00000000..........................0000
.....................................................00AA700000..000000...............00000
......................................................00A78800000000000000...........000300
......................................................007780000000bbbb000000........0001300
......................................................00A70000bbbbbffaafaZ0000.....00021400
......................................................000000bbbffbbbbbccZcac000...000213400
.......................................................000bbbbbbbbffabbbbbcfb0000.00G213400
.....................................................0000bbbbbbffffacZZZZbbbaa00000G2213400
.......................................0............000bbbbfffffffaZXXXWWccaaccZ00022213400
......................................0000000000...000bbbbffffffacWYYYXXWZZcZcZaf0000133N00
.......................................00000000000000bbbfffccccZWXYYYXXWWZZZZWZccZ000033N00
........................................0000000000000bbfacWWWWWWXYYYXXWWW0WWWWWWWWZW0003N00
........................................000q000000000bfcZWWWWWXXYYYXXWWW0000XWWXXXXWW00NN00
.........................................00qqqqq0000bfcWXWWWXXXXYYXXWW00000000XYYYYYXW0N000
.........................................00qqqqqrq00bcWWXXXX0XWWXXXWW00007C000000000000N000
.........................................000qqqqbbb0ZXXX000000ZWXXX0000007A770000000000N000
........................................0000qrrrr00bbb00000000aWWX0002100777AAA0dddd0000500
....................................000000000rrrr000000000WX00ZX000022100877AddddBC8d000000
............................0000000000000000rrrr000000s00WXX00W000GGG2130077AAA0BCA7AdB0000
...........................000000000qqqrrqrrrrrrt0ttts000XXY00000IGG2113007AAAA0000000d0000
..........................00000000ttttrrtttttttttttts000WXY0000HIIGG2213000AAAC00000000d0000
...........................000f00000tssttsssssssssuu000WWXX000GHIHG22113400AAA000000jjj0d000
............................000cc000000000000000000000WXXY0000GHIHG221133000AC0000dddjj00000
.............................0000cZc00000000000000000WWXX00002GHIH2222134400CB000kdddjjj00000
...............................000000000000000000000WWXXY000022HIG222113440000000gdddjjj00000
................................00000afaaaffffaZWX00WWXY0000022HIH222113444000000kljjjjj000J00
..............................00000ffaaffffbbaZXX00WWWXX0000222IIG222113444000000gmjjjjj000I000
...........................000000bfacafbbbbacWXXY00WWXY00I00222IHGG22113444400000gmjjjjj000JJ00
.........................00000bbfccabbbbacZWXXYY000WWX000J00222IHG222113444400000ghhjjjn00000J00
.......................00000bbfaccbbbacZWXXXXYYe00WXXY00I000112IHG222113444400000ioojj9n020000000
....................000000bfacZWWWZZZWXXXXXXYYYY00WXX000II00122GHG2211344544300000nnk9n0022200000
...................000000cWWWWXXWWZWWXXXXXYYYYY00WXX000IIJ00012GHG211134445530000000n0222222200000
....................00000000XXXXWWXXYYYYYYeeYY000WX0009IIIJ0012GHG21113445454001222222222222dd2000000
.......................000000000000000000000000000Y0099IIIJK002GH2211134455500021222222222222ddd0000000
...........................0000000000000000000000X0099IIIJJK000GH2211134555000012222222222222222ddd0000000
............................00000aaaaaccccZWZW0000009IIIIJJKK00GG221133455500022222222222222222222dd100000000
...........................0000aaaacabbbbbbbbX0000099I9IIJJKL0000211113455000021222222222222222211j2112000000000
..........................0000aaaabbbaccccZZW00000899I9IJJJKLL000000333450000011222222222222222211jjjjjjj00000000
.........................000faabbbbaaaccccZZ00000889IIIIIJJKLLLLL000003550000211222222NN2222222221jjjjjj333300000
.......................0000aabbbaaaaaacccccZ00008889IIIIJJJKKLLLLL000000000001121222222NN212222111jjjjjj333334000
....................000000abbaaaaaacccccccZ00000889IIIIIJJKKKLLLLLJ0000000000011121212222NN2111111jjjjj3333345000
...............0000000000accccaccaacccccccZ0000I989IIIJJJJKKLLLLLLJ0000.0.00000011111212112NN11111111333333445000
............0000000000000000000000cacccccZ0000JI988IIIIIJJKKKLLLLLKK000......000003121121211NN1111131133333444000
..........0000000000000000000000000cccccc000000J989IIIIJJJJKLLLLLMKK000........0000111111111111111333333334445600
.........0000700000000000000000000acccccZ0000000989IIIJJJJKKLLMLLLK0000..........0000131111111111133333344444pp00
.......000070000III000000000000000accccZ0000AC00089IIJJJJJKKLLLL0000000............000013111311ppppp333444ppp5O00
......000A000099ddddJJJJKKKL00AA00ccZZ000000AAC0000IJJJJJJJKLL000000700.............0000033333333333pppppp5556O000
.....00000000IIddIJJJJJJJKKL00AC00ZZW000000AIACCC000JJJJJJKL00000877A00...............0000043443334444445556O0000
.....000000IIIddIIIJJJJJJJKK00AC00W000000AACAICCCC000IJJJ0000007777AA00.................0000000044454455566O0000
....000009IIdddIIIIIJJJJJKKL00AA00000000AAACCCICCCB000J0000007777777A000..................00000000000666OO0000
...000000IIddIIIIIIJIJJJKKKL00AC0000000AACCCCCCICBBB000000A7777777AAAA00.......................00000000000000
...00A00IIddIIIIIIJIJJJJJKKL00A000000AAAACCCCCCCCBBBBD0000AAA7AA77AAAA00............................0000000
..00000IIddIIIIIIJJJJJJJKKKL00CC0000CCCCCCCCCCCBBBBBDD000000077A7AAAAA00.................................0
..00A00IJJIIIIIJIIJJJJJJKKKL00B000CCCCCCCCCCCBCBBBBD000000000000AAAAAC00
..0000IJJJIJIIJJJJJJJJJKKL00000B0CCCCCCCCCCBBBBBBD000000000H00000000AA000
.00000JJJJJJJJJJJJJJJKKK000000000BBCBCBCCBBBBBBDD0000110000G2GG2000000000
.0000JJJJJJJJJJJJJJJJK00000G0000000BDBBBBBBBBDD000011130000d112GHH2000000
.0000KKJJJJJJJJJJJKKK0000GHH1001000000BBBDBDD00002211130000dd12GGGGHH2000
.000000KKKJJJJJJJKK00000HHHG110022000000DDD00000221NN1100A00dd2GGG2223000
.0001000KKKKKKKKK00000HGGHH2110022GG0000000000211NNNNN300A00GddGG222134000
.000GG0000KKKLL00000222GHHG21300022222200000G21NNN111N100A0022dd2221345000
0000G222000LL000002GG2GHHHG133400122222G202222NN21111N300A00022d22213444000
000GGN2HH0000000GG222GGHHG1344400222222222222212111113N00AA00HGdd2234444000
000HGNG22110000H2112GGHHGG3444440022122222222211111113N00AA00HG2d21344431000
000HGGN211GH0HIII22GGHHHG23444440012121121211111111333300AA00H22d21345431000
000HGGN1122IIII112GGHHHG234444440001112111111111111333300AA002211d13443311000
000221N31III212122GGGG21345555565001111111111111113333400AC000H22d13443113000
.000113N1131311111111344555666OO6001111111113113333344400ACA00H22dd33411134000
..00033NNN4454443333445555666O666500113313313133334444400ACA00H221d33311334000
..00033335NNNNNN434444555566O66650003343333333333434445000CC0022213331113444000
...000314566544NNNN445555566O66500000000444333344445560000CC0001133311114444000
....000466O6543334455555566O660000B000000000444555000000000CC00G1331221334444000
....0000000000344555545566666000BB00000000000000000000DDD000C00G11112113444450000
.....0000000000000000566OO66000B0000....00P00000000000000000000G13311133444555000
............0000000000000000000000......000PQRR0PPPS000000000001343111344445550000
...................00000000000000........000QTRQPPPSUVV00...0000443113344555543000
...........................0..0...........00QTRQPPSSUVV00....0000431133466665430000
..........................................000TRQPPSSU0000.....000011134566OO6534000
...........................................000RPPP0000000......00001334566OO65400000
............................................00RQ000007C00.......000034466OOO50000000
............................................000000077AB00........00004556OO00000A0000
............................................0000I777AAB00.........00005600000887A0000
.............................................007II7AACB00..........0000000088777AC0000
.............................................00AAI7ACCB00...........00000788877AAC0000
.............................................007AIAAACB00............000AA78I7AAACC000
.............................................00AAIIAACC000...........0000AA8IIAAACC0000
.............................................000AAIACCCD00............000AA88IAAACB0000
.............................................000AAIIACCD00.............000A887IAACBD0000
..............................................007AAIACCD00.............000A88AIICCBD0000
..............................................00AAAIACCD00..............000887AIACBBD0000
..............................................00AAAIICBD00...............0008AAIICBDE0000
..............................................00AAAAICCD00...............0008AAAICBDE00000
..............................................0007AACCBD000...............000ACAAIBDDD0000
..............................................0007AACCBBD00...............000AACAIIDDD0000
..............................................0007AAACBDD00................000ACCCIDDD00000
..............................................000AAACCBDE00.................00CACCBDEDE0000
...............................................00AAACCBDE00.................000ACCBDEEE00000
...............................................000AACCBDE00..................00CCCBDEE000000
...............................................000AACBBBE000.................000CB00000000000
...............................................00000000000000.................0000000009III000
...............................................00000000000000................000000888888899000
...............................................009999999999000................008888888888999000
...............................................0088888888888000...............0099999999IIIIII00
...............................................0099999IIIIIII00...............0099I9IIIIIJIIJI000
...............................................0099IIIIIIJJII000..............009IIIJJJJKJKJJJJ000
..............................................00IIJJJJJKKKKKKK00..............00JKKKKLLLLLLLLLLL000
..............................................00JKLLLLLLLLLLLL000.............00KLLLLLLMMMMMMMMMM000
..............................................00KLLMMMMMMMMMMMM000............00LLLMLMMMM000000000000
..............................................00000000000000000000............0000000000000000000000
.............................................0000000000000000000000...........000000000000
..............................................00000000000000000000.............0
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

  const {sin, cos, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const p=pulse(t,6,17,25,38),a=-.34*p,b=.14*sin(t*pi/16)+.33*p;
    place(hind);place(plume,8,0,b,44,87);place(foal,0,0,a,52,97);
    const facets=[[99,90],[84,89],[67,92],[52,86],[28,90],[23,108]];
    facets.forEach(([x,y],i)=>{
     const f=abs(t-19-i*4);
     if(f>3)return;
     const r=i<4?a:b,u=i<4?52:44,v=i<4?97:87;
     glint((i<4?0:8)+u+round((x-u)*cos(r)-(y-v)*sin(r)),v+round((x-u)*sin(r)+(y-v)*cos(r)),9-2*f);
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return glasshorse_hi;
},
function(){
const salamander_hi = (() => {
  // 川のオオサンショウウオ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "56282b 6e342b 241525 ac5926 39202b c97a35 914525 e4a756 f5d188 6f1232 9c1831 c52633 420f2b e8363b 100e1c fc5046 ff795b ffaeb7 451d2b b56b46 efb76d 6c3343 965040 ffd895 d48e55 ffe8b8 863e29 fdbd62 ffffff ce771e fff29a a95520 ffdc66 843728 ffc438 fff5d7 eca02b 532136".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZab";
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

  const tail = layer(10, 61, 65, `
...............................................................0
...........................................................00102
........................................................10033334
....................................................011155533312
.................................................101555533333662
0.............................................101755537333336662
.0..........................................10555555533533433362
.005.....................................00055555555555514363362
.1055..................................1157555555555500164333362
.05455...............................017755535555510135532333362
..071510..........................110775555555510033335334333362
..17455510......................11777755555510035363336614333362
..05713507010.................0177555755551055333333361144333332
..457455510750114..........1117855555550013336633661122444433332
...0770355500777510000444447775755551013333613616102222444333362
...0757435553047577774444477555551013333336311122225222223333362
...0577746365530104574444555555003333631666122255553222223333362
....075551333355553401355555003336666661022255533333332233333362
....157554436363355555553355533163361122255533333533533333333362
....055555506633336333333336336336102255563333353333333633333362
.....05555554336336353666666336112225333333333633363333663366362
.....45555553421133333666633440223444436336636336224466666666662
......0555353554431111114444442533444636663446666222666666666662
......4535533633342222244444433366344366634446666322666666666612
.......433333333333222444444466666666655663446666666666666666612
........43333333332222244436666666665554444444666666666666666112
.........0333656362222222666661666555444444444616166661111111112
.........03366666622222226666666555114444444441111111144222222222
..........4666666622222261611155511114444444016012244444
...........46116661632211155555444144444444422222
............42666011115555544444411444444444
..............41111111111104444410034423
...............421001110100444440222
.................4220004000034422
....................2222222222
`);

  const legs = layer(36, 32, 77, `
................61...................................................31
................660..................................................660
.........31....0144...........................................31....0004
........6360...462...........................................6360...462
.........042..462.............................................042..032
.........432..432.....6.......................................032..062.....6
.........43340462...0361......................................46320462...0330
..........41015400046144.......................................40013404046104
.....361..155563362622....................................361..155363664622
.....164405335463612......................................164405355433604
......42303333546662.......................................02613355543612
........4333363336142........................................4163333661142
.........033363666024036.....................................006636366602
.........4164666614213360...................................0046643661102
..........41001104222104...................................0036410111042
...........2220222466664..................................0033662224222
.............423333466614................................005336204422
..............433333466612..............................015333620442
..............4433363461112............................0053336200442
...............4433366216112..........................0053336200042
...............2233666266102..........................0033336244442
................4433666211112........................0305336244442
.................443666210102........................403336240442
.................403661211042........................003336204442
.................4066666210112......................0303336240442
.................4466611201102......................0303636244442
.................4606611120002......................4036666244442
.................01461110210012....................05066666244422
.................40411110211112....................45436666222222
..................44611010211012..................43306666124222
..................46461104210102..................03061116124422
..................06461000420002..................43011111124422
..................464100042200012................036011111124422
..................460000422200002................066000111124422
..................464004422200442................061400000200422
..................411444222244422................010404000204422
..................211242222242422................401444444244422
...................4112222222222..................4002222244422
...................2100442222222..................2004444444422
....................20444222222....................24244444222
.....................220222222......................224222222
.......................22222..........................22222
.
.
.
.
.
.
.
.................................................00004
..................04004........................005553644
................005553644.....................05555333612
...............03533333332...................0535533366614
..............0333363666662..................0531001066112
..............0530000466112.................033166663411112
.............053061110411162................036066636211102
.............056061004211102................066066336211042
.............030361104200002................011066333341002
.............034366114200042................411063333321002
.............054366114244442.................06063333321002
.............05036611024442..................01433333321002
.............05036660244422..................41105333621102
.............00336611244422...................41033336211162
............05036661244422....................41033336211102
............03436661244222.....................4433336200002
............0303666124422......................0105336200002
............4036661204442......................2103336200042
............0033661204422.......................003336200042
............403661200442........................043336200002
............443661200442........................4143336400014
...........0036661200442.........................4066666401112
..........0036661244442..........................4266666211012
..........4436661244442...........................2266666400012
.........0036661244422.............................226666120002
.........066661244422...............................226161200042
........003661222222.................................2211111413400
......1103014242222...................................2211153365364
.....05353331200361....................................2213366433662
....0566643666461360....................................215363343362
....155533461122204.....................................4363366661112
...0333636316142......................................60343663161102
.60303366116142......................................660206146661142
360243341111142......................................144..210110402642
104..461110422644.........................................04224222221361
.....02220222221361......................................06622262...2164
....03624262...2164......................................462..462.....0
....062..462.....4.......................................362..262
....312..262............................................6360...462
...6360...412............................................04....2361
....04....2361..................................................664
...........664..................................................14
...........04
`);

  const body = layer(40, 56, 69, `
.................................1061011110
...........................0000015355333363101100
.......................01605555775544443336355576000
..................1160655553530000144411441033333361100
...............441775775511777777354445444360066363663604
.............4444553751105537555355355334666664033336161144
...........22244453660775533335533533533636333364036633666600
.........22222223565575555553533555555333333366336006131616612
.......012222222077755577555555535535553533636363664444461616100
......133322227777553553575533533533535355353333634444444461161004
.....1333553577753535573875753333555853535663363634444444461616114
....65333535775353535355375555553553555533536336634444444422666112
....05635357755573575535557553555333535555535363333344440266616102
...655336577745555755533555775565335344444443333366444442144644102
..6355335544444377535355777535555533444444446361663444444444444412
..1535353444444755553544447735735734444444446336663634444444444112
.05555553444445555553444445777553534444444436631663122444442221614
.135353504444465355544444555753555444444443333666662334444422261014
.133353503344553355344445355553535444444443566311623333344422166102
1533355436333335357533433333553353344444433633661266666636661111102
1363353303336333555555553553555333544444633333612666666366666611102
1366355506633336335553333353333533353444363633621663336633661111102
0663333550666366535353333535353333533333336316233665663363666111102
1663333330636366335555335563633355356363363356266366666363666630044
0336333755466335335355333633333333533633666312333666116666666111044
06666363377663666333633336633663333533166666326366316166161611222444
06613353337776116633333633664466636344441611266443666622446112224444
06666336333477716166333333444466363644416111264443311622216612222444
16163363333516771111666446444666116234411002633463636632211122222222
06613163633301102222224444444111222333321612666366636116666122222242
01666363336532243322244444311122335356364026636636366122440022222222
.0116663363336444222224441122233366336366226644463366122444005322442
..0200163336744432222222222666613666363364444444466661222111100004242
....411113333343622222223333333636363336444334444166612221010004242
.....0116666333332222233333363661666366643334444463611322114404422
......4411616663333333344333363616161663334444416644441044444442
........4461136665664444446333364466633344444446144444104444422
..........046613166144444666643333433344644444404444441014444
............02611611444441614444433366441134440144444014432
..............24460113446106444441101611361611104344144222
.................42263333606444443333311061111410340422
....................222403333333330001001101010442222
........................42241001010100000044002222
............................222422222222222222
`);

  const throat = layer(87, 73, 49, `
.......................9
...............AA999999B9999A99C
............A99BBBBBDBBBBBBEBBBA99C
..........AABDDBBBBEEEEEEEEEEEEEEEEEC
........AADDBBBBEEEEEEEEEEEEEEEEEEEEEEE
......9ADBBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEE
.....ABBBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
....ABBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
...ABBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
..ABBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
..9BBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
.9BBBBBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
.9BBBBBEEAAAABBAAAABAAAAA9EEEEEEEEEEEEEEEEEEEEEE
.9BBBBBEEEAFGGGGHHHHHHHGFFAAA9EEEEEEEEEEEEEEEEEE
.9BBBBEEEEEAFFFFFFGGFFHHHHHHHH9A9EEEEEEEEEEEEEEEE
9AAABBBEEEE9FFFFFGGFGFFFFFFFFHHHF99EEEEEEEEEEEEE
.9BABBBEEEEE9FFFFFGFFFFFFFFFFFFHHHF9CEEEEEEEEEEE
.9BABABEEEEEEAFFFFFFFFFFFFFFFFFFDHHDCEEEEEEEEEEE
.9AAAABBEEEEE9FFFDDDDDDDDDDDDDDDDDDBCEEEEEEEEEE
.CAAAAABEEEEEECDDDDDDDBDDBDBBBBBBBBBBCEEEEEEEEE
..9AAAAAAEEEEEEADBBABBAAAAABBBBBBABAACEEEEEEEE
..C9AAAAAAEEEEE9CCCCCCCCCCCA9999999999CEEEEEE
...C9AAAAAAAEEEEEEEEEEEEEEECCCCCCCCCCCCEEEEC
....C99AAAAAAAEEEEEEEEEEEEEEEEEEEEEEEEEEECC
.....C999AA9AAAAEEEEEEEEEEEEEEEEEEEEEEECCC
......CC9999999999AEEEEEEEEEEEEEEEEECCCCC
........CC9C999999999999999ECCCCCCCCCCC
..........CCCCC99999999C9CCCCCCCCCCCC
............CCCCCCCCCCCCCCCCCCCCCCC
...............CCCCCCCCCCCCCCCCC
.......................C
`);

  const mandible = layer(83, 75, 56, `
.............11010004
........1000155555533000004
.....10155555553333335553530000
..10155555555533553333333335533004
117555555555555555553335353353355300004
07555555555555555555553535355333335555300004
0755555555555555555555555353535335355335555300004
0755555555555555555555555555355355353335333355533000004
075IIII555555555555555555555535553553533553335333555IIII
075IIIIIIIII555555555555535555355353555335333IIIIIIIIIII
075IIIIIIIIIIIIIIIIIIIIJJJJJJJJJIIIIIIIIIIIIIIIIIIIIIIII
0755555IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKL362
075555553MNNNIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKKNNNKOL662
0555553333MLNNNNNNNNNPNNPNNNNNNNNNNNNNNNNNNNNNNNKKKOL612
435333335333MNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKQKKOL6612
.433333333333LLNNNNNNKNNNNNNNNNNNNNNKKNNNKKKKKKKKOOL6612
..4363333333333MQKKNKKNKKKQKKKKKKKKKKKKKKKKOKKKKORR6112
...4233333636666LLLKOOKKKKKKKKKKKKKOOOOOOKOOOOORRR1102
.....46666666666666MLLKOOKKOOOOOOOOOOOOQOOOOOJRRL11102
......4261666666666661LLLOJJJJJJJJJJOJOJJJJJJLL111002
........22611166661RRR111LLLLLLLLLJMMQMMMLLLL0000022
..........42211011111RRRRRR1111011LLLLLLL000000402
.............4221001011101RRRRRRRRRRRRRR000004022
................2220000000000000000004004444222
...................2222204444444444444442222
........................2222222222222222
`);

  const face = layer(80, 50, 62, `
........................6101100
...................00000355555444410
................11055555335555444533440
.............4465555553555353544433444314
...........44455555355551010113111034433300.101
.........22245535537111155357757535533010600753110
.......22225525557005555333335735333633565775355362
......62225522350655355563537555535335317554SSSE3364
.....18555222516557577355555555355533330754TSSSEE634
....15555333505335553555533357553755530534TUSSSEE4664
...135335343135533575735155555573445440334VWEEEEE4312
...153644444535333350100500145574444444564XYYEEEZ460244
..05354444443555355177775553645744444440634XaaTZ43124444
..153344444533535617555444363104444444443634bbb4611244444
.153534444455353505574TSSSEE666444444445436163666024442224
.15555334473355331534TESSSEEE614444444353422116222444422214
056635350555335551534TESSSEEE3124444443533362223663444221114
03536553053335550334VWEEEEEEE461244443533366663RRRR311261012
155355651555555330334VYEEEEZ410244443333363031335666111416614
153333330533535550334XYaaaZb460234443533336366336636161211102
1333373303335756343664Xbbbb4660233655535566166166631611121104
133363313633353333266664446611233336333RRRR6661661161101222444
0555663066366353333411166611123444436RR673RRR16122441112222444
15355330163633333333424202222534443633366444661622211102222444
43655552261363333533443424333333446363666346611132210122222222
03663536641666632224444444353636666663666661611100144422222244
03333556664111622244444366333633363166114446111112444442222222
166633553634442222244466666636366331444444446RRRR2244405322022
016163655344412222222166666616666664444444440410RRRR2222101044
01166316555464222222266111613666666444444444022222222441060422
.4166363365556222222641111601066001444444422236103224666014422
..41661322615550324444401062442224444444443664444666664014042
...411162222365566444444244444463444444444614666666664444222
....4166662222666666666644444463664416446666666666630122222
.....00016662222266665555555566666666666555555666642222222
......446016612222226666666655555555555556603412222222222
........02101111122222226666666666661111102222222222222
..........0200001111222222222222222222222222222442222
............42220011100162222222222222222204002222
................422422221110000041000022222222
........................22222222222222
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

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const p=pulse(t,8,20,27,35),a=t*pi/28;
    for(let i=0;i<tail.w;i++){
     const dy=round((1-i/tail.w)*14*sin(2*a+i/9.4));
     for(let j=0;j<tail.h;j++){
      const c=tail.pixels[j*tail.w+i];if(c)data[(tail.y+j+dy)*size+tail.x+i]=c;
     }
    }
    place(legs);place(body);
    if(p)place(throat,0,0,0,93,85,1,p);
    place(mandible,0,0,.36*p,87,83);place(face,0,0,-.21*p,83,72);
    if(p>.4)for(let i=0;i<3;i++){
     const f=(t+4*i)%12/12,x=141-round(22*f),y=80+6*i;
     line(x,y,x+6,y+(i-1)*2,5,0xffe5a739);line(x,y-1,x+5,y-1+(i-1)*2,3,0xfffce48b);oval(x+2,y-1,1,1,0xffffffff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salamander_hi;
},
function(){
const windsock_hi = (() => {
  // 風を読む吹き流し　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "ffc438 eca02b ce771e 843728 532136 a95520 dbe7f2 b3c8dd 97a5c2 f4fffa ffffff 777d9e 5d597d 23203b 423858 202c4b 708daf 2b3b60 101124 8984a6 f8fcff c2d3e9 a4afd1 3e3652 394f75 ffffe3 fff29a ffdc66 be592a fdbd62 9a4126 72302b fff3c3 ef9b43 ffd98b 481929 db7a2e e0ecfc 526b90 171c37 cc2439 e83744 fc4d4b ff7661 a62037 74152b ffaa85 ffac93 b9c7e5 9ba0c4 817899 d9e5f5 f7fcff eaf5ff 645676 4b3c61 48102d c52633 9c1831 fc5046 ff795b e8363b 6f1232 420f2b 451d2b 863e29 1c1729 652d2b fff0d5 292136 807e93 625e72 48445a 100e1c 271226 393047 c17136 a3502a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?";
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

  const post = layer(11, 10, 41, `
.............5
........25222R55555
.......2RRRRR0R0R003
.....22RRPPPPPPPPP0153
....2RRPPPPPRRRPPP00013
...2RRPPPQQRRRRRR0000113
...5RPPPPPPQRRRR00000114
..2RPPPPPPPQRRRR000000123
.2R0PPQPPPPQRRRR0000011223
.5RPPRRQQPQQRRRR0000011124
.2RPPRRRQQRRRRR00000101124
.5RPPRRRRRRRRRRR0000011124
.5R0RRRRRRRRPR000000011124
5000RRRRRRRR00R000001111254
.5R00RRRRRRRR0000001111254
.2R000R00RRR00000001111254
.5000000000000000011111254
.2100000000000001011112254
.3100000000000101111122224
..31110000000110111122224
...511101110111111122254
...311111111111121122524
....3121111111222222224
....534112112222222244
.....5132522225552244
.....3404444454444444
....B6644444444444478E
....B6669A9666678BB7BD
....C6669A966678BBB8BD
....B7769A677778BCB8BD
....E7776A677788BCC8BD
.....C776A677788CCCBD
.....ED76978888BCCCDD
.....FGEDDDDDDDDDDDHI
.....HGJKAAAKKLMM8NOI
.....H25222252225255I
...252PPPPPQQQQR0011555
..2QPPPPPPQQRQRR011222222525525522253
..2QRRQPPPQQQQRR022QQRRRRRRRRRRRRRRR055
..2QRQQPPPQQQRR02QQQQRRRRRRRRRRRRRR00003
.2RRRRQPPPQQSRR02PPPPPPPPPPPPPPPPPPPPPP3
.2RRRRQPPPSSTUV2PPPPPQQQQQQQQQQQQQQRRRRR3
.2R0RRQPPSWWTTXVPQQQRRRRRRRRRRRRRR0R00014
.500RRRPPSYWTXXZRRRRR000R0000000000000114
.200RRRPUXTTTXXSZ000111111111111111122224
.5000RRQPUXXXaaZ511222222222225555255534
..5000RQPUaaaaSZ322222222222222225555354
..5000RQQRZZSZZ123401111122111122222244
..5011RQQR00Z011255344444444444444444
...3440RQ00111125535444
.....H34444444444444I
.....FGMKAAAKbLMM8NOI
.....FGMKAAAKKLMM8NOI
.....HGJKAAAKKLMM8NOI
.....HGMKAAAKKLMM8NOI
.....FGJKAAAKKLMM8NOI
.....FGMKAAAKKLMM8NOI
.....HGJKAAAKKLMM8NHI
.....FGMKAAAKbLMM8NHI
.....FGJKAAAKKLMM8NHI
.....HGJKAAAKKLMM8NOI
.....HGJKAAAKbLMM8NOI
.....FGMKAAAKKLMM8NHI
.....FGMKAAAKbLMM8NHI
.....HGMKAAAKKLMM8NHI
.....HGMKAAAKKLMM8NHI
.....HGJKAAAKbLMM8NHI
.....HGJKAAAKbLMM8NHI
.....FGJKAAAKKLMM8NHI
.....HGMKAAAKbLMM8NHI
.....FGJKAAAKbLMM8NOI
.....FGMKAAAKKLMM8NOI
.....FGJKAAAKbLMM8NHI
.....HGJKAAAKbLMM8NHI
.....HGMKAAAKbLMM8NHI
.....FGJKAAAKbLMM8NOI
.....FGMKAAAKbLMM8NHI
.....HGMKAAAKbLMM8NHI
.....HGJKAAAKbLMM8NHI
.....FGMKAAAKbLMM8NHI
.....HGMKAAAKbLJM8NHI
.....FGJKAAAKbLMM8NHI
.....HGJKAAAKbLMM8NHI
.....FGMKAAAKbLMM8NHI
.....FGMKAAAKbLMM8NHI
.....FGJKAAAKbLMM8NHI
.....FGMKAAAKbLMM8NHI
.....HGMKAAAKbLMM8NHI
.....FGMKAAAKbLMM8NHI
.....FGJKAAAKbLMM8NHI
.....HGJKAAAKbLJM8NHI
.....HGMKAAAKbLMM8NHI
.....FGJKAAAKbLMM8NHI
.....HGJKAAAKbLMM8NHI
.....FcJKAAAKbLMM8NHI
.....HGJKAAAKbLMJ8NHI
.....FGMKAAAKbLJJ8NHI
.....FcJKAAAKbLJM8NHI
.....HcJKAAAKbLJM8NHI
.....FGMKAAKKbLJM8NHI
.....HcJKAAKKbLJJ8NHI
.....FGJKAAAKbLJM8NHI
.....FGJKAAAbbLJM8NHI
.....HcMKAAAKbLMM8NHI
.....HcMbAAAKbLMM8NHI
.....FcMKAAAKbLJM8NHI
.....FGJKAAKbbLJJ8NHI
.....FcJKAAKbbLJJ8NHI
.....FcJKAAAKbLJM8NHI
.....FGMKAAAbbLJM8NHI
.....HcMbAAKKbLJJ8NHI
.....FcJKAAAbbMJJ8NHI
.....FcMKAAAKbLJJ8NHI
.....FGJKAAKbbLMJ8NHI
.....FcJKAAKKbLJM8NHI
.....FcJKAAKbbMJM8NHI
.....FGJKAAKbbLJJ8NHI
.....HGJKAAKbbMJJ8NHI
.....FcJKAAKbbLJJ8NHI
.....HcJKAAKbbLJJ8NHI
.....FcJKAAKKbLJJ8NHI
.....FcJbAAKbbLJJ8NHI
.....FcJKAAAbbMJJ8NHI
.....FcJKAAAKbMJJ8NHI
.....FcJbAAAbbLJJ8NHI
.....FcJbAAKbbLJJ8NHI
.....FGJbAAKbbLJJ8NHI
.....FGJBBBBBCCCCENHI
.....FBBAAAA999788CEI
.....FB99AA96667887DI
.....B669AA966688B78E
.....B669AA96678BB78D
.....C666A96677BBB8BD
.....B766A97778BBB8BD
.....E776997778BCC8BD
......C77967778BCCBD
......ED796788BCCCDD
........EDDDDDDDDD
.........dIIcOIII
............dI
`);

  const cloth = layer(0, 24, 100, `
e
eeeeeeeeeeeee
fgfgfgffeeeeeeeeeeees
ggggffgfgffffffffffesmnnnnn
ggggggggffffffffffffopmmmmnnnnnn
hhhhhhhhhhghffffffffopmmmmmmmmmmnnnnn
hhhhhhhhhhgggghgggggnrmmmmmmmmmpmppmnnnnj
gggggggggffggffffggmrrpprrpprppppppmppppefeee
ggggggggggfgfffggggorppppmrrrrrrrrrpppppehgfgeeee
ghgggggggggggggggggnrpppppppppppprrrrrrrehgggggffeeee
ghhggggggggggggggggnrppppppprppppppppprflhhhggfggffffeee
hhhggghgggggghhggghnrrrrpprrrrrrrprrpppehgghhhhhhggffffffeee
hhhhhghhhgghhhhhhhmqrrrrrrrrrrrrrrrrrprfhgggggghhhgggfffffffomnn
hhhhhhhhhhhhhhhhhhmqrrrrrrqqrrrrrrrrrrrflggggggggffghggggfffopmmmnnn
hhhhhhhhhhhhhkkhhhpqqqqqqqqrqqqqqrrrrrrflhhhgggggggggfffggggnpmmmmmmmnnnn
hhhhhhhhhhhkkkhllhpAqqqqqqqqqqqqqqqqrrflhhhhhhgggggggggfgffnppppppmmmmmmmmnnnnn
hhhhhkkkkkkkhlhhllpAqqqqqqqqAAAAAAAArqglhhhhhhhhhggggggggggnrpmpmrrrrrpmmmppmpmmjfeee
hhhhhhhhhhhhhhhlllpAqqqqAAAAAqqqqqqqqqglhhhhhhhhkkkghggggggnrppppppppprrrrrrppppehggggfgeeeeee
hhhhhhhhhhhhhhhlhlpAqqqqqqqqqqqqqqqqrrflhhhhhhhhhhhhhhhhhhmmrprpppppppppppppprrfllhhgggffgggffffvx+e
hhghhhhhhhhhhhhhhhmqrqrrqrrrrrrrrrrrrrflhhhhhhhhhhhhhhhhhhmqrrrrrrrrrrrrrrrppppehgggghhhhhhhhhhfwx-e
ggghghhgghhhhhhhhhmqrrrrrrrrrrrrrrrrrrflhhhhhhhhhhhhhhhhhhpArrrqqqqrrrrrrrrrrrrflgggggggggggfgfgwy-j
gggggggggghhhhhhhhmqrrrrrrrrrprpprpprpflghghhhhhhhhhhhhhhlpAqqqqAAAAqqqrrqrrrrrflhhhhgggggggggggky-j
ggggggggggghhhgghmqrrrrrppppppppppppppehgggggghhghhhhhhhlhpqrqqqqqqAAAAAAAAAqqflhhhhhhhhhghgggghky-j
ggggggggggggghhhhmqrpppppppppppppppppehggggggggggghhhhhhhhpArqqqqqqqqqqqqqqqqqglllhhhhhhhhhhhhhhky-f
gggggggggggggggggmrpppppppppppppppmppigggggggggggghhhhhhhhmqrrrrqqqqrqqqrrrqqrflhhhhhhhhhhhhhhhhwk-f
gggggggggggggggggnrpppppppmpmpmmmmmmmihfggggggggggggghgghmqrrrrrrrrrrrrrrrrrrrflhhhhhhhhhhhhhhhhwk-f
ggfggggggggggggggnrpppppmmmmmmmmmmmmmigfffgggggggggggggggmrprrpprrrrprrrprppprehgghgggghgghhghhhvk-f
fggggggggggggggggnrppppmmmmmmmmmmmmmmigggfgggggggggggggggnrppppppppppppppppppehgggggggggggggghggwy-e
gfgggggggggggggggnrpmmmmmmmmmmmmmmmmmigffgfggggggggggggggnrppppppppppppppmmppehffgggggggggggggggwy-e
fgggggggggggggggfopmmmmmmmmmmmmmmmmmmigfffffgggggggggggggnrpppppppmpmpppmmpmmigggfffggggggggggggwy-e
fffgggggggggggfgfopmmmmmmmmmmmmmmmmmmigffgfggggggggggggggnrppmpmpmmmmmmmmmmmmigfffffffggggggggggwy-j
fggggggggfggggfffopmmmmmmmmmmmmmmmmmmigfffffgggggggggfgffnpmmmmmmmmmmmmmmmmmmigffffffgggggggggggwx-j
ffgggggffffgfffffopmmnnmmmmmnmmmmmmmmigfffggffffffgfgfgffnpmmmmmmmmmmmmmmmmmmigfffgffffggggggggfwy-j
ggffgffffffffffffopnmnmnmnmmmnmmmmmmmigffffffffffffffffffopmmmmmmmmnmmmmmmmmmigffffffggfgfffffffwy-i
ffffffffffffffffeopmnmnnnnnmnnmmmmmmmmigfffffffffffffffffopmmmnnmmnmnmmmmmmmmigfffffffffffffffffwx-i
ffffffffffffffefeesmnnnnnnnnnnmmmmmmmmigffffffffffffffeefeommnmnnnnnnnnnnmmmmmigffffffffffeeeeeewx-i
fffffffffffeefeeeesmnnnnnnnnnnnnmmmmmmigffffffffffeeeeeeeesmnnnnnnnnnnmmnnmmmmigffffffeefeeeeeeewz-i
ffffffffffeefeeeeesmnnnnnnnnnnmnnmmmmmigffefffefeeeeeeeeeesmnnnnnnnnnnnnnnnmmmiffeeeeeeeeeeeiiiiwz-u
ffffffffeeeeeeeeeesmnnnnnnnnnnnnnnnmmmiffeeeeeeeeeeeeeeeeesmnonnnnnnnnnnnnnnnnjfeeeeeeeiiiiiiiiiwz-u
ffffffefeeeeeeeeeesmnnnnnnnnnnnnnnnnnnjfeeeeeeeeeeeiieeiiesnonnonnnnnnnnnnnnnnjfeeeeiiiiiiiijieewz-u
fffefeeeeeeeeeeeeisnnnnnnnnnnnnnnnnnnnjfeeeeeeiiiiiiiiiiiitnooonnnnnnnnnnnnnnnjefiiiiiijeiffeeiiwv-j
ffeeeeeeeeeeeeiiiitnonnonnnnnnnnnnnnnnjfeieeiiiiiiiiiiiiiitnooooonoooonnonoooooueeeeffeeeiiiiiiiwv-j
eeeeeeeeieieiiiiiitnoooonoonnnnnnonooooueiiiiiiiiiiiijiiiiitnooooooooooonmnnnmmigfeeiiiiiijjjjjjw
eeeeeeeeeiiiiiiiiitnoooooonoononoooooooueiiiiijiieieeeiieiesmnnnmmmmmmmmmmmmmnoueiiijijjjjjjj
eeeeieiiiiiiiiiiiiitnooooooooonmnnnnnmmigffeefeeeeeeeeeefefopmmmmmmnnnnnnooooooouejjjjjjj
eeeeiiiiiiiiiiiiiiitnnnnnnmmmmmmmmmmmmmifeeeeeiiiiiiiiiiiiesnnoonnonnoooooooosssuijjj
eiiiiiiiiiiijijeeeeopmmmmmmmmmmmnnoooooueiiiiiiiiiiiiiiiiiiitnooooooooooosssssss
iiiiiiiiijeiiefffffopmmmnnnnnnnooooooooouijijjjjjijijiiiiiiitnooossssssss
iiiiiieiifeffeefffesnonnnnoooooooooooossuijjjjjjjjjjjjjjjjjjtosss
ieeeffffeeeeeiiiieeesnonooooooooosssssssuijjjjjjjjjjjj
fffeeeeeiiiiiiiiiiiitnoooooooossssssssssu
eeeeiiiiiiiiiiiiiiiitnossssssssss
iiiiiijiijiiiiiiiijjtossss
iiijiiijijiiiijjjjjjt
ijjjjjjjjjjjjjjj
jjjjjjjjjjjj
jjjjjjjj
jjjj
j
`);

  const hoop = layer(35, 21, 29, `
.............2255
...........22111035
..........2R0PPP0405
.........2RRPP2204005
........2QQPP2444*RR13
........RQPP14wx+-*RR4
.......2RPP04wxxz-/RRR5
.......5PP04wyxz:v+;RR23
......RPPPR4(xx)[:w-RRR3
......2PPR4wkx)[]!%-;RR13
.....2PPRR4w(x)[]!%-;RR24
.....5PPR4wkk)[[]!!:-@RR4
.....2PPR4wkk)[]]!_%-;RR23
....2PPPR4wkk)[]]!_%-*RR24
....5PPQ4wxy)[[[]!!_%-@R54
....5QPQ4+xy)[]]]!!_%-;RR03
....5PPQ4+xy)]]]]!!_%-*RR14
....2PP4&+xy)[]]]!_)%-*RR14
...2RPP3&wxy)[]]]!!)%-*RR14
...2RPP3wxz)[]]]]!!_)%-@R13
...2RPP4+zz)]]]]]!!_)%-/RR13
...2RPP4+zz)]]]]]!!_)%-/RR14
...5RPP4wzx)]]]]]!__:%-;RR14
...2PP4&+zz)]]]]]!!_)%-;RR24
..2RPQ3&wxz:]]]]]!__:%-;RR14
..5RPQ4&+zz)]]]]]!__)%-;RR24
..2RPQ4&wzz:]]]]!!__:%-;RR24
..5R5Q3&wzz)]]]]]!_))%-/RR24
..22R55&+zz:]]]]!!__:%-;RR24
.2PPR003+zz)]]]]!!__:%-;@R24
.2QPRR04+zz:]]]]!!__:%-;@R24
50RRR0024xz)]]]]!!__:%-;@R24
.5000124vz)!]]]]!!__)%%-;R124
.3111224+zz)]]]!!!_):%-;@R24
..44244&+zz)]]]]!!__:%-;@R24
..204Q4&wzz:]]]]!!__:%-;@R24
..5RPQ3&+zz)]!]]!__):%-;RR24
..50PR4&+zz:]]]]!!_):%-;RR24
..50PR4?+zz:]]]!!!_):%-;RR24
..50PR4&+zz)]]]!!__):%-;RR24
..30PQ3?+zz)]!]]!!_):%-;RR24
...5PQ4&+zz:]!!]!!_):%-;RR24
...5RQP3+zz:]]]]!__):%-;RR24
...5RQP4wzz:!!]!!!_):%-;RR24
...2RQP4wvz)!!!!!__):%-;RR24
...50RP4-vv%!!!]!_)):%-@R14
...30QP4&+zx:]!!!__:%-@RR14
....5QP4?+xx)]!!!__)%-@RR24
....5QPR3+zx:]]]!__)%-*RR24
....5QPQ4+zx:!!!!__)%-*RR14
....5QPR3-vx:!!!!__)%-@R54
....3QPQR3+yy:]!!_)%-@RR54
.....5PRR4+xy:!!!_)%-@RR54
.....5PR04-xy%!!!_)%-@RR4
.....3PQ003+yz:!!)%-@RR54
......5RR04+yz:!!)%-@RR54
......3R0003yzv%_%--RRR4
.......3R004-zvv%+-@RR54
.......3R0013-vvw-*RRR4
........500113-w--@RR4
........300122553@RR54
.........3001222RRR54
..........312255RR24
...........44255144
.............4444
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

  const {sin, cos, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a=.5+.5*cos(t*pi/36),w=round(55+45*a);
    place(post);
    for(let i=0;i<w;i++){
     const f=i/(w-1),x=round(f*(cloth.w-1)),drop=round((1-a)*59*f**1.35+f*7*sin(t*pi/9-5*f));
     for(let j=0;j<cloth.h;j++){
      const c=cloth.pixels[j*cloth.w+x];if(c)data[(cloth.y+j+drop)*size+50+i]=c;
     }
    }
    place(hoop);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return windsock_hi;
},
function(){
const kamameshi_hi = (() => {
  // きのこの釜飯　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "100e1c 504d69 676988 3e3853 1e192d 100f1d a7bfd7 2e2940 ddefff 888fac 393047 292136 1c1729 48445a 625e72 863e29 d48e55 e2984c f5bf71 ffe8b8 c17136 ffe8ad a3502a 965040 fff5d7 b56b46 271226 efb76d 6c3343 652d2b a4afd1 ffd895 635476 451d2b fffff4 98222a ff9720 ffbb39 dc5115 be3619 f87817 64182a 8984a6 ffffff 9a4126 ffda76 eca02b be592a a95520 f8fcff 843728 72302b c2d3e9 ffd98b ce771e ffdc66 ffc438 532136 ef9b43 145041 10363a 3e3652 1c714d fff29a db7a2e 3ab570 0a1b2a 66d888 481929 fdbd62 e0ecfc".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[";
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

  const pot = layer(31, 72, 119, `
...........................................................C
...........................................3CCCCCCCCCCCCCCCACCCCCCCCCCCCCC07
....................................33CCCCCCAAAAAAAAAAAAAAABAAAAAAAAAABAABBCCCCC074
................................3CCCCCAAAAAAAAABBBBBBAABBBBBBBBBBBBBABBBBBBAAAAAB0CCC07
............................3CCCBAADAAAAAAAAAAAAAAAAAAABBBABBBBBABABAAABBBBBBBBBBAAABBCC007
........................33CCBDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBABBBBBABBBBABBBAAAB0C037
......................33CBDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABABABABBAABBABBBAAB0077
...................333CCDDDDDDDAADDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAABAAABBBABBC0737
.................336CCDDDDDDDDDADDADADADAAADDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAABBBAAABBAABBB00277
...............339CBDDDDDADDDADAADAAADAAAAAADDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBABC0274
.............336CCDDDDDDDDDDDDDAADDDAADDAADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABAABB00244
...........3336BDEDDDDDDDDDDDDDDDDDAADDDADADDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABAA02774
.........33396BDDDDDDDDDDDDDDDDADDDDDADDDAADDDDAAAAAAADAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABABBA011477
........39392BDDDDDDDDDDDDDDDDDDDDDDDDDDDAAADDAAAADDAAAADDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABABBBA011414
......339399CEDDDDDDDDDDDDDDDDDDDDDDDDDDADDDDDAAADAADAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABABBABBB0114177
.....3983992CEDDDDDDDDDDDDDDDDDDDDDDDADDDDAADDAAAAAAAAAADADDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAABABABB01114914
....3999392BDDDDDDDDDDDDDDDDDDDDDDDDADDDADAADDAAAAAAADDADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAABBBBBBB01151334
...39693922CDDDDDDDDDDDDDDDDDDDDDDDADDDDADADADDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABABBABBBBC013343334
..396997922CDDDDDDDDDDDDDDDDDDDADAADDADADAAADDAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBAAAAABBBBBBBBBBC0133533334
..38999722CADDDDDADDAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAABAAAABABBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBC033533335
.3969972222CDAAAAAAAAAAAAAAAAAAABAABAAAABABAAABBABBBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCBBCCBBBBCBC01333573734
.3699967222CAAAAAAAAAAAAAAAAAABBBABBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBBBBBBCBCBBBBBBBCCCBBCBC03375777375
.38996672220AAAAAAAAAAAABAAAAAAAAABBBBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBCCCCCBCBCCBCBCCCCCCCCCCC03335777375
7966996712220AAAAAAABABBAAAABBBBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBCBCCBBBBBCCCCCCCCCCCCCCCCCCCC0133357777335
.786999972220AAAAABBBBBBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBBBBBCBCBCBCCBCBBBCCCCCCCCCCCCCCCCCCCCCCCCC0033354777775
.3696992711220BBAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBBBBCBBCCCCBBCBCCCCBCCCBCCCCCCCCCCCCCCCCCCCCCCCCCC00333357777375
742966299421220BBBBBBBBBBBBBBBBBBBBCBBBBBCBBBBBBBBBCCCBCCBCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC0033335777773755
.779962222421210BBBBBBBBBBBBBBBCBBBCCCBCBCCCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC0CC00CCC0CC000033335777773755
.77996622214211200BCBBBCCBCBCCCCCBCCCCBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC0CCCC0CCC00C0C00CC00000000000133357777333355
.7242266611245122100BCCCCCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC00CCC0CCCCC0C0C0000000000000000011135577223337535
.412422166211142112200CCCCCCCCCCCCCCCCCCCCCCCCCC00CC00CC000C0C00CC0CC00C00000C0000000000000000000001113357777233375335
..4214211661113452122200C0CCCCCC0CCCC0CCC0CC0C00C0C00C000000000000000000000000000000000000000000071133557772233775375
...42244221661333452112200C00CC0C0CC00000000000000000000000000000000000000000000000000000000000777335547772233755335
....422241336663331455212200000000000000000000000000000000000000000000000000000000000000000007777555477722237353335
.....4121451333666133345211220000000000000000000000000000000000000000000000000000000000000777775547777222377553135
......42211451333666333755552229900000000000000000000000000000000000000000000000000000777775555774772227735533135
.......411222455133366667774455569968600000000000000000000000000000000000000000007747445555444477222277555311335
........4511122245177776666447744555866669990000000000000000000000000000000377777775555444444422227775511113355
.........74511122245537447766666477355555559222121111111111011111111311333735555555554444422222777555711133555
.........4114521222224555744477666666633311455555555555555515555555555555555444444455422222447555577771335545
..........421245211222222555537447333666666666633337777777754777777777777444544422222224445555777777773557455
..........721379455212222999945555133333331133666666666666664777777777722222222225555555557777777777555477755
..........72114191245521229996666645555555233777777774444447444444442222455555555555577777777777755533773745
...........7221719222245559299666688666699455555555555555557555555555555555553333777777777477555577533374345
...........712241992222222455569666866699999222222222222222522212111111111333333337744447555577777453337375
...........712217192222222292245555866999299922222222222222222111211111111333377777755555777777777573733775
............71124229212222222222222455555592221211111111111211111111111333337555555517777777777777517737745
............4111142922222222929222922229294555555555555555515555555555555555511111777777777777777753377345
.............722117292292222222229999922929229922222222999652222222222221121111177777777777777777933773745
.............41122429922222222222222929229229222222222222222222222222222222117777777777777777777997377775
..............4222372912222222222222212222222222222212222222222222222222111217777777777777777779937777375
..............421124229222222222222222292222292222222292212222222221211113117777777777777744779957373345
...............7111142992222222222222222222222222222222922212222922222121111777777777774377777977744475
...............5111117299222222222222222222222222222222222222229212211111117777777777777777779977773745
................71121422992222222222222222292222222222222222221221221111134777777777777777779973374745
................51211142299222222222222222222222222222222222222221113111117773773777737777799777737745
.................523121722992229222222222222222229222222222222121211111117777777777777777799753773345
..................7131142229922222222222222222222222229222221112111112111737777777777777779753373775
..................5312114112992221221222222212222211211121311121111111117777777777777777777577737745
...................53311341222222221122222221233221211111111111111111117777777777777777777537377775
....................511131411222211229221121322112221111111111111111112774477777777777777537443745
.....................43113351111222111111111211111113111111112111111117777777777777777775377777455
......................411333411111131111111111111111111111111111111317477777777777777775737744455
......................751337341111111111111111111111111111113331313117777377377777777557777774535
.......................4533373511121111113111111112111111133133137337777777777777777573344775575
........................45733774331291113131133111331131131313331333777777777777775577777744575
.........................453777745379999133337113313333333313333333777747777777455773774774575
..........................4553777755333999333333333333333333333333777777777777557777777744575
...........................41574377755373999933333333333333333377777777774445577774444445575
............................455574773755777799377333733737777777777777444555434444745555755
..............................45454437734555777777477777444474444444445557774774477555755
................................4555773777774555555555555555555555555575474477445455555
..................................455577773347447777773474447744474474747444754455555
....................................45555577544444747777744777444477744555455555555
.......................................45555555755444574445455454455455555555555
..........................................55555555555555555555555555555555555
...............................................5555555555557555555555555
...........................................................5
`);

  const rice = layer(44, 67, 93, `
......................................................T
.........................................F.......FFFTFHTFTFX
....................................FFFFFHTFTTTFFIIIIHHHHHHKTT
..................................FFIIIIHHHHHKFHIIJJJJJJJKKKKMX
................................GFHIIJJJJJJJKFHHHJJLIHHHKKKKMMMX
..........................NNGOPOFHHHJJLIHHHKKFHKJJHHHHHHKKKKMMFQGPN
......................ROOJSGGOTPFHHJJIHHHHHKTKKKHHHHHHHKKKKMMMMTQJNNGGP
..................OJSNUUUFTFFFHTKHHHHHHHKKHKKTTTKHHHKHKKKKKMMTTQSSJJVVRPNSG
...............NNOSSJUWFFIIIIHHHTTTKKKKKKKKKKXKTTKKKKKKKKMMMTTTQJVJVVVVVVGNSPP
.............RRONSONJJFHIIJJJJJJXKTTKKKKKKKMMMXMTTTKMKMMMMTTTTQGPVJJJVJRVPJNVROO
...........NGJYOOPJNJFHHHJJLIHHHHXMTTTKMKMMMMTTXQMTTTTTTTTTTQQZNNGPVVJVRVRPNJGONYG
.........NJNOJOJOONNJFHHJJHHHHHHHKXQMTTTTTTTTTTQQXQQQQTQQQQQabaZJNJNVJVVVJNSGOJSOOOP
.......RGJNSJOOYOcdcTKKHKHHHHHHHKKKKXQQQQFQQQQQSSPOJJVQSaaeaabaeZSNNdJJVVJVVNNSONNJNGP
......UJJJJOJJOOOOcbbTTTHKHKKKKKKKKMMTTQPQJVRSJOJPOJVVRSaeeeeabefdccZVJVVRVVJRGONVNSGRP
.....ghUgJVVVOOOJOdbbXMTTKKKKKKKFKMMTTTQPJJVRSOJJPOJVRSacciceebbaZjjadVVJVVVVVPJNVVRRPNN
....UPUhWJVJJJOOOYdaaaXMTTTFTFFFHFTFTTQkNJJVRSJOOGOJVRSfilmcceebaaZbbaZJJVVRRRJSVVVRVRGRG
...ShPgWngJJJJOJOYdeaaaQQFFHIIIIHHHHHMTTkPJJVRNJPJJVVSllmmopcceeeecfbbZJgVVVVVRVJVVRVRRGGO
..GqhWJNWWJJJJJJOJJcaaaaFHIIJJJJJJJKKKMMXNVVVRSOPOJVRSrstuvwiccdddfaabaZWVVVVVVVVVJRVRGRGGG
..UhnWJOOJOJGGGGPOJcbaaFHHHJJLIIHHKKKKKMMXPJVGSOPVVVSsstuuuowpddZxyaaabaZGPVVVVRRVVVVVGRGGO
.RgWzJJOJJJOJPOO+yOdbaiFHHJJIIHHHKKKKKMMMQPVVGSONVVRS-tttuuow*p++/yeaabaeZJPVgGPUUVVVGGOOGOO
.RJJJVOOJJJJJJ+x/:NdilTKKKHHHHHHHKKKKMMMFTQVRGSJJSSS-YYtuuukow+;;/:eeeabafJNGRONhnWRRRVPNSPN
.GVVJJJJOOOJJ+;;/:llmmoTTTKKHKKKKKKKMMMTTQ(NSSNOl)sttYYtuuukv+;;/:ecceebba+xOOOSWWWWVVRRGGGS
GVVVJJJJJOJO+;;/:lrstuvTKTTKKKKKKKKMMMTTTQNNJNNl)s-tYYtuuuukx///:eecccee++/:JNSGdVRVRVGRRRGPN
.GJVJJRGPJO+///:)sstuuuoXMTTTKMKKMMMTTTTQJJONNOlsttYYttuuuukx/::pZecccc+;;/:dcccZPRRRRRRGGPS
.PVJGROJNJJx/::)s-tttuuowXQMTTTTTTTTTTQQeZVJJOi)mtYYttuuuukky:*l(VZfec+;//:bbbjjadRRVRRRGGNS
.PGGORONNOJy:lrs-YYtuuukow(QQQQQFQQQQQabbZJOJJlsuuYYuuuuuukksmvi(RVVZ+///:dbbbbbbeZRVRRRGONS
..PNGOONJJVOl)sttYYtuuukv**pfJJPQJJVRSaabadPJGmkkuuuuuuukkkkmvli(NVRUx/::fcaabbabbZRRRGGGON
..NVPNSNPVJl)s-tYYtuuuukv**(OJJNJJJVRSaeabaZPi*okkkkukkkkkksv*li(UgRUy:ffPZeeaaaabaZRGGGGUg
...PVPONNVVlsttYYttuuuukko**pVGOPJVVRSeaabaeZNp*mkk+ykkkksmv*lli(hnUhnWGONOdaaaaeabaZGPOGG
....PRPNSVi)mtYYttuuuukkkv*l(VGONJJVRSeeaabefNVio++/:ssssmv*llli(WngWzGPJJPdbaaeaabaaZPPG
.....GPSNVlsuuYYuuuuuukksmvi(PPJSPJVVRSceebbaZJi+;//:vvvvvv*lip(JVWzRVRGPSSdbeeeeaabefPP
......PJSGmkkuuuuuuukkkkmvli(YGGGNJVVGScceebaaZ+;//:****lllii((VVRVRRVRPNSRdeeeeceebbaZ
.......NNi*okkkkukkkkkksv*li(OOJPJPVRGScececeex+y/:(lllilii((SVVRVRRRRRGGPGZfeeccceebaaZ
.........Np*mkkkkkkkksmv*lli(NNJNPNVRGSeeccdd++/::VVp((((((NRRVRVVRVRGGOOJNSGZecccceeeecf
...........iossssssssmv*llli(ORGGGNNSSJZcddd+;//:VGGGGPVRRVVRGRGGGGPVPNNSSGGGPZfceccccdf
...........i*ovvvvvvvvv*lip(OGOOJSVGOGPGffd+;//:VRRPOOOPRRVRGRGRPOOONGRPPGGPPPSSfcdddZf
............i*ll****lllii((OPNNSSNRPOOJNONx///:ONRRRPSSNNGGGGNGPRNNNNNGPGGGGGN...ZfdZf
............p(((lllilii((GOPNVRGONUWNSVNNNx/::GONRGGGGGGROOOSOJJNGGGPPPSSPO........Zf
................p((((((GGGONRRUGJNGPOOPSRNy:GGPJNGPGOOOPNNNSNSSSNPPNSSS
..........................ONSUgPGGONSNNSGGRGGGGNNOOPNNSNSGPPGSSSSSS
................................OOJSSSSSSSSSSSGSNNNNNNSSSNNNS
..............................................N
`);

  const vapor = layer(-4, -17, 9, `
.....UUg
....UhhW
...qhhzW
..Uhhz
.qhhW
UhhnW
UhhW
UhnW
UhhW
UhhW
Uhhhg
ghhhhg
.ghhhnW
.ghhhnnW
..ghhn[z
...ghh[[W
....hhnqz
....hh[qW
...Uhh[Uz
...hhh[UW
..Uhhn[Uz
..Uhn[qz
..Uhn[qz
..gn[qz
..Wzzzz
`);

  const lid = layer(38, 51, 105, `
.........................GGPGPGRGGGGGGPGGGGGPGGGGGGPPGGGGPPPPPPPPPPPPPGGGPPGGGGP
......................GPGOYYOOOOOOJJJOOJJJVJJJJVVVVVJJJJJJJOJJJOOOJJJOOJJVJJVVVRPPP
.....................POJOJJOJOJOOOJJOJOJJOJJJVJJJVJVVJJVVJVVVVJVVJVVVVVJVVVVVVVVJJRN
.....................GOJOJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOORRRRRGN
.....................GOJJJOJJJVJJVVVJVVVVVVVVVVVJJVVVJJJVVVVVJVVJVVVVVVVRVVRVVRVRRGN
....................GOJJVJVVJJJJJJJJVJJJJJJJOJJJJJVJVVJVVVVVRRVRVVRRVRVVJVVVVVVVVVVRN
....................PJRRVVRVVRRRRRVVRVVRVVVRVVRVVRVVVRVVRRRVRRRRRRGRRRRRRRRRRRRRGGGPS
....................PVJJVVJJVJVJJJJJJVVVJJJVVVVVVVRRVVRVVVVRVVRVRVVVVVVVVRRVVRRRRGGPS
.....................PVRVRRRVRVRRRRRVVRVRRRGRRRRRGRRGGRGGGGRGRRGGRRGGGRRGGGRGGGPPPNS
....................MGVJVVVVJVVVVVVRRVRRVRVVVRRRGGRGRRRRRRRRRVRVRRRRRRRRRRGGGGRRPGPSQ
....................FNRGGRRRGGRGRGGGGGGGGGGGGGGGGGGGGGGGGGPPPGPGPPPPPGPPPPPPPPPNNPNSQ
....................TLNSNVGRGGGGGGPPPPPPPPPPPGPGGPPGGGPGGGGGGPGGGGGPGPPPPPNNNPPNSSSFQ
....................FHir)SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS*l(TQ
....................FHlFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFMQ
...................GFIi))w)))))w))w)ww)www))))))www)w)w)www)www)ww)wwwwww)*w****ll(TQN
.................GGVFKl)))))))))))))))))))))))))))))))))))))))))))))www)ww*w***lll(FQGNN
..............GGPJYYFHl))w)))w))))w)))))))ww))w))ww)www)))))www)wwwww*wwww***lllli(FQRRRPPP
............GPVVYYYiFIi)ww)w)wwwwwww****w*www*ww**wwwwwwwwwwwwwFFFFFFFFFFFFFFFFFii(XQpRGRRRPN
...........GJJYYYGGGFIir)))))))))wwwwwwwww)w))))))wwww)w))wFFFFFwwww*w*ww*******ll(FQPPNVVVRRN
.........PGJYYYGRJOOFKlwwwwwww*w*w**)))))))))))wwww*w*www*****l****l*l**l**ll*llii(XQRVRPNpRRPPN
........POOYY*GOYOJOTHi)ww)w))))))))ww)www)wwww))))))wwwww*************w**ww****ll(TQVVVRVNpGRRGN
......GGVYYiGGJJJJJJFHiw*****www*w*****w****w********ll***l*********l**l*l*lllilip(XQ*GGRGRPNiGGGPN
.....GJJYYlRJOJJJJJJTHi)w)w))))www))www*wwww******l**ll*l*******w**ww**www***l*lli(XQRRRGRRRRNpGGRRN
....PJJYYlPJVJVJJVVVTMlww*w******wwwww*w*****wll*lFFFFFFFFFFFFFFFFFFFFFFFFFFFFFiip(TQVVRRRRVRRSiRRGGS
....GJYYlGOJJJJJJOJJFHi)wwww*****lll***llllFFFFFFFF****l*****w***l*l**liliiiliiipp(XQXRGRRRRRRRPpRGRS
...GVYY*PVVJJJVJJVJJFHiwwFFFFFFFFFFFFFFFFFFFll*llllllllllllll**llllllllilllllillip(TQFXRVVRRRRRGNpPPGN
..GJVYi)GJJVOOOOOOOOFHil*lllllliililll*l*l*lll***))))))))))))))))))))))))))))))))p(XQFFXVRRRRRGPSlpGPPS
..PVYYi)POOOJJJOJJOJFKKi*ll***lllllllllllllllll*ll*ll*lllllllllilllllililiiliiiip(FTQTTTXRRRGRGGSl(GGPS
..PRYVlPRVVVVVVVVVVVTMMi(lliiiiiiiliiliiiiiiiiiipppipppppppp(pppppppipiiiiipippp((XXQFTTXXGGGGPPPN(PPNS
..POYi))POJJJVVJJJVVJTMMMp((((p(((((((((((((((((((((((((((((((((((((((((((((((((TFTQTTTTXQQGRRGGSlipGPS
.PRVYRi)P************TFFFFFTTFFFTFFFFFFFTTTTTTTTXTXXTXTTTTTTTTTTTTTTTTTTXTXTXXTXXXQQTTTXQ****PPPSi(PGPPS
..NVYVlwPVVOOOOOOOOOOOXXMFFFFFTFFTTFTFTFTTTTTTTTTTTTTTTFFTFTFTTFTFTTTXTTTXXXXXTXXQQTTXXQRGRRGGGPSi(GGPS
..PVYGp**NRGGGRRRRRRVRVVXQQQQQXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQTTTTXQPPPGPPNNSip(PNNS
.iPVYYVi*wNRRVVVRVRRVRVRRVXKKKMMKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMKMMMMMMMMMFFFFFFFTTTTXQRRRGRGPPSii(NNPSS(
.TNRRYVRpw*NRRVVVRVRRRRRRRRXKMMMMMMMMMMMMMMKKMKMMKKMMKMMMMMMMMMMMMMFMFFFFFFFFTTTTTTXQPPPPGPPNSip(PNPNNSQ
.TiNRYYRRi**NNRRRVRRRRRRRRVVXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQPPPPPPNSSpp(NNPNNS(Q
.MMMNVYYRRp***NGGGGGGGGGRGGGRRGRVRRRRVVRRRRRRRRRRRGRRGGGGGGGGPGGGGGGRGRGRGGGRGRGGGGGGGGPNNSiii(NPPNSSMMM
MMMMPGGYYGRpp*wPS**********************************************************************NSSip((PPPPPNSMMMM
MMMMMSGPYYRRGp*liNSSRGRRVROOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGPGGPNPNSSSpip(NPPPPNPSMMMMM
MMMM))SSGYYGGPp(plllSSSRPGGPGGGGGGPGGGGGGPGGGPPGGGPGGGPGGGGGGGGGPPPPPPPPPPPPNPNNSSSSSipi(((NPPNNSSS))MMMM
MMMM))w*NRGYYGRRGp(*llwNSSRGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGPGGPGPPPNNPPNSSSiiii((PGGPPPNNSii))MMMM
MMMMM))llSSRYYYGGGPp((lliiSSSSSGPNPNPPGPPGPGPPGGPGGGGGPPGPPPPPNNNNNPNNNSNNSSSSSpppp(((PNNPPNNSSSp())MMMMM
.MMMM)))**wNRRYYYRGRRGp(((*llilSSSSSSGPPGPPPGPGGGPPPGPGPPPGPNPPPPPPPSSSSSSiiiii((((GPPPPPPPNSSili)))MMMM
.MMMMM)))*llNSGNYYYGPPPPPPp(((lililllSSSSSSSSSSSSSSSNSSSSSSSSSSSSSSSpppippi((((PPPNPNNNNSSSSSp(()))MMMMM
..MMMMM)))(*w*SSSGYYYYPPPPGGPP(((((((llliilliliiliiiSiiiiiiiiiipippi(((((((PPPPNPNNPNNNNSSSiii()))MMMMM
..MMMMMMM)))lilllNSGPYYYPPGRGGGGGPPPPp((((((((((((((p(((((((((((((((GPPPPPNPNNNSNSSSSSSSiiipp)))MMMMMMM
...MMMMMMM)))(liillNSSSGPPPGPPPGGGGPPGPGGPGPPGPPPPPPpPNNPNPPPPPPPNPPPNPPPNPPNNPSSNSSSSiipip()))MMMMMMM
...TMMMMMMM))))((*ll***NSSGPNPPPPPNPPPPPPPPPPPPGGPGPPGGPGGGPPPPPPPNNNNNNNNSNSSNSSSililii(())))MMMMMMMQ
....XMMMMMMMM)))))(lllilllSSSSSPNNNNSNPNNNNPPPPNPNPPNPPNPNNPNPNNNNNNNNSNSSSSSSSpipppp((())))MMMMMMMMQ
.....XMMMMMMMMM)))))(((liilllllNSSSSSGPPPPPPNPPPPNPPPNNNNNNNNSNNNNNSSSSSSSlliiliii((()))))MMMMMMMMMQ
......XMMMMMMMMMMK)))))(((lipppiiiiilSSSSSSSSSSSSSSSNSSSSSSSSSSSSSSSiiiiipipppp((()))))FMMMMMMMMMMQ
.......XKMMMMMMMMMMK))))))(((((*lllll*lllll*liilliiiSillillilllllliipillii((((())))))TMMMMMMMMMMFQ
........XQMMMMMMMMMMMMH))))))))p(((((iippipipppp((p(p((pppipppippppp(((((())))))))TMMMMMMMMMMMMQQ
..........XQMMMMMMMMMMMMMHI))))))))))p((((((((((((((p((((((((((((((())))))))))TTMMMMMMMMMMMMMQQ
............XQMMMMMMMMMMMMMMMILL))))))))))))))))KKKK(KKKK)))))))))))))))))TTMMMMMMMMMMMMMMMQQ
..............XQMMMMMMMMMMMMMMMMMMIIIH)))))))))))))))))))))))))))))FFFFMMMMMMMMMMMMMMMMMMQQ
................XQQMMMMMMMMMMMMMMMMMMMMMMKKKKKKKKKKKKKKKKKMKMMMMMMMMMMMMMMMMMMMMMMMMMMQQQ
...................QQMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMQQ
......................XQQMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMQQQ
..........................QQQMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMQQQ
..............................XQQQMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMQQQQ
.....................................XQQQQQMMMMMMMMMMMMMMMMMMMQQQQQQ
....................................................Q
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
  function bend(p,move){
   for(let j=0;j<p.h;j++){
    const [x,y]=move(p.y+j,j/(p.h-1));
    const v=Math.round(p.y+j+y);
    if(v<0||v>=size)continue;
    for(let i=0;i<p.w;i++){
     const color=p.pixels[j*p.w+i],u=p.x+i+Math.round(x);
     if(color&&u>=0&&u<size)data[v*size+u]=color;
    }
   }
  }

  const {sin, round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const k=(t+28)%72,p=pulse(k,5,24,45,64);
    place(pot);place(rice);
    if(p>.6)for(let i=0;i<3;i++){
     const f=(k+i*8)%24/24,y=69-round(f*39),x=73+i*23;
     bend(vapor,(j,s)=>[x+round(3*sin(s*4+f*8)),y]);
    }
    place(lid,-round(26*p),-round(35*p),-.28*p,90,83);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kamameshi_hi;
},
function(){
const punchmachine_hi = (() => {
  // 町角のパンチングマシン　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "708daf 526b90 394f75 2b3b60 101124 39a7e5 202c4b 2683c6 171c37 275c99 152248 2754be 213f74 263a95 429dfb 63c9f2 202567 ffffff 5d597d dbe7f2 23203b 777d9e b3c8dd 161441 2876df 423858 bbf6ff edffff 8be4fc 64beff 9fddff 9fc3dd e4faff a95520 ce771e ffc438 843728 ffdc66 fff29a eca02b 532136 be592a 9a4126 ffffe3 ffd98b fdbd62 ef9b43 72302b db7a2e 481929 f4fffa 97a5c2 e6ffff c52633 ffaa85 fc5046 6f1232 9c1831 ff795b e8363b fff0d5 420f2b 8984a6 a4afd1 f8fcff e0ecfc 635476 3e3652 c2d3e9 fff3c3 fffff4".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[";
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

  const cabinet = layer(10, 10, 113, `
.............BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBDBBBBBBBBBBBBBBBBBBBBBBDBBDDBBBDBDDDDDBDDBBDBDBDBDD
........BBBBBq7777777777777777779777777797797777979777777777777799799799977999977777997777799797999TDDDDG
.......Bqq777QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQFSFFFFFSFFFFFFFFFF5997CUEG
.....BBq77SQQQSSSSSSSSSSSFSSSSSSFSSFSSFSSSSSFFSSSFFSFFFFFSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF99ODG
....Bqq7QQSSSS6666666666666666666666666666666866666686666666666686666666666686868866886686868688688FFFFF5CUEG
...Bqq7QSS666312112221221112222222222222222222222222222222222222222222222222222222322222223223233338888FFFCOOG
...Bq7QS6611112222222222222222222222222222222222222222222222222222223222233223333333333233333333333222388FFCON
..Bq7RQQ11111212221221122222222222222222222222222222222222222222222222222222233222233232323322333333233334FFCOG
.Bqq7RQQ111111111211112222212121122221121222222222222222222222222222222222222222222222222222222323323333334SAOBG
.Dq7RRQ1111111111111111121211211111112111111222222211222222222222222222222222222222222222222222222222222334QQCDN
.DU7RQ011111111111111111111111111121112121221122112111221222222122222222222222222222222222222222222222232324QAGN
.DU9RQ011111111111111111111111111111111111111121222111212211122121222122222222222222222222222222222222333334SAGN
.BU7Q6011111111111111111111111111111111111111111111212111112112221222112222112121222222222222222222222333334SAGN
BT7QQ6011111111111111111111111111111111111111111112111111111222112112211222221122222222222222222222232332334SFCBG
DU7Q601111111111111111111111111111111111111111111211211121112222222221212221221222212222222222222222223223234FADN
BU7Q6011111111111111111111111111111111111111111111112112111121111211221122122222222222222222222222332333233345AGN
BU7Q8011111111111111111111111111111111111111111121112211121121122222221222222222222222222222222223333333333345ADN
DU7Q6011111111111211222222221222222222222222222222222222222222222222222222222222222222333322222233333333333345ADN
BU9Q6011111111122222222222222222222222222222222223322333232322333232333333333333333333333333333333333333333345ADN
Dq9Q6221122211222222222222222223232322232322223322233223333333333333333333333333333333333333333333333333333645ABN
DqCQ8222222222222232222223223333333233333333333333333333333333333333333333333333333333333333363366333663366647ABN
DqU9F81222222222333233333333333333333333333333333333333333333333333333333366333333666636363663366666366636649ABBN
DUT9F61222222333333333333333333333333333333333333363333333363663636336366636666666666366666666666666666666849ABBN
DTT9563322333333333333333333633363333666633663636663633663666666666666666666666666666666666666666666666666849ABBN
.DqC583333333333363366336363666663666666666666666666666666666666666666666666666666868666686666686888688888849ABN
.DqU95833666666666666666666666666666666666666666666666666666666686688686868868868888888888888888888888888849ABBN
.DqUC586666666666666866666686686688868688886688866686888888888888888888888888888888888888888888888888888844CABDN
.DUTEC5468668868668888888888888888888888888888888888888888888888888888888488848884484888844444444444444444CADDGN
.GEEEECF44888488888888888888888888888888488488884884444444444444444444444444444444444444444444444444444447ADDGGN
..GOEEHII544448444444444444444444444444444444444444444444444444444444444444444444444444444444444444444477HIIGGN
...DEEIJKA555544444444444444444444444444444444444444444444444444444444444444444444444444444444444447779AALMKNN
...GEOPKKOCAAA5777777777777777777777777777777777777777777777777777777777977797777799999997997999999AAAADGPKKGN
....GOBBOOBBBBCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDGGNNN4
.....GNOOBBBBBBDDDGGGGGGGGGGDDDDDBBBBBOBOOBBBBBDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQBDDDDDGGNNN
.....3DGODDDDDDDGGGGGGGGGGDDDDDBBBBBOOOBBBBBBBDDDDDDDDDDDDDDDDDDDDGGGGGGGGGGGGGGGDDDDBBBBBBBBBBBBDDGGGGNNN4
.....3DEGNNNNBDGGGGNGNGGGGGDDDDBBBBBBBBBBBDDDDDDGGGGGGGGGGGGGGGGGGGGNNNNNNNNGGGGGDDDDDBBBBBBDDDDDGGGNNNNN
.....6DEEEEEEGNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN3644
.....3DEEEE777777779797977979999CBDOBBDNDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOBOBOBBBBBBBNNNNNNNN33333333664
.....3DEEE7QQQQQRRQQRQQQQQSSSFFF79DOOBDNDDDDDDDDDDDDDDDDDDDDDDDDDDDDOOOOOBOBBBNNNNN222222223333333644
.....6DEE7SQSQQQQQQQQQSQSSSFFFF577COBBDNDDDDDDDDDDDDDDDDDDDDDDDDDOOOOOOOBBBNNN111112222222223333664
.....3DEE9SQSQSQQQQQQQQQSSSSFF5779AOOBDNDDDDDDDDDDDDDDDDDDDDDDDEEOOEOOOONNN11112122222222223333344
.....6DEE9SQSSQQQQQQQQQQSSSSFF5779AOBBDNDDDDDDDDDDDDDDDDDDDDFFEEEEEEENNN111111122122222222233334
.....6DEE7SQSQQQQQQQQQSSSSSSFF7779AOOBDNDDDDDDDDDDDDDDDDDDFFFTTTTTTNN11112122222222223323333334
.....3DEE7SQSSQSQQQQQQSSSSSFF57779AOBBDNDDDDDDDDDDDDDDDDFFFUTUTTTNN111122444444444444444444444
.....3DEE9SQSSSQQQQQQQQQSSSF557779AOOBDNDDDDDDDDDDDDDDFFFUTTUTTNN11111444
.....3DEE7SQSSSQQQQQQQQSSSFF555779AOBBDNDDDDDDDDDDDDFFFTTTTETNN1112244
.....6DEE7SQSSQQQQQQQQSSSSFF555779AOBBDNDDDDDDDDDDDFFDEEEEENN0112144
.....3DEO9SQSSQQQQQQQQQSSFFF555779AOOBDNDDDDDDDDDDFFDEEEOON1111144
.....6DEE9SQSSSQQQQQQQSSSFFF555779AOBBDNDDDDDDDDDFFDOOOONN111144
.....3DEO7SQSSQQSQQQQQSFFFF555579CABBBDNDDDDDDDDFFDOOOBN011114
.....3DEO7SQSSSQQQQSSSSFFFFF555779AOOBDNDDDDDDDDFDOOOON101144
.....3DEE7SQSSSQQQQQQSSSFFFF555799AOBBDNDDDDDDDFFOOONN11114
.....3DEE7SQSSSSQSSQQSSFFFFF555779AOBBDNDDDDDDFFOOON001014
.....6DEO9SQSSSSSQQQQSSFFFF5555779AOBBDNDDDDDFFFOBN001114
.....3DEE9SQSSQSQQQSQSSSFFFF555779AOBBDNDDDDDFFFBN011144
.....3DEO7SQSSSSQQSQQSSSFFFF555779AOBBDNDDDDFFFBN01114
.....6DEE9SQSSSSSSQSQSSFFFF555777CABBBDNDDOFFFFN01014
.....3DEO9SQSSSSQSSQSSSSFFFF55779CAOBBDNBOFFBFN101014
.....6DEE9SQSSSQSQQQSSSFFFFF55779CAOBBDNBBFBFF010014
.....3DEO7SQSSSSQSSQSSSFFFFF557799AOBBDNBBBDF100014
.....6DEO7SQSSSSSSQSQSSSFFFF55577CAOBBDNBBDF010014
.....6DEO9SQSSSSSQSQQSSFFFF5555799AOBBDNDDNF00114
.....3DEE7SQSSSSSSQSSSSSFFFF557779AOBBDNGNF00014
.....3DEE7SQSSSSSSQSSSSFFFFF557799AOBBDNNFF11014
.....6DEE7SQSSSSSSSSSSSFFFF555779CAOBBDNNF10014
.....3DEE7SQSSSSSQSSSSSFFFF555777CAOBBDN100114
.....6DEO7SQSSSSSQSSSSSFFFFF55779CAOBBDN001014
.....3DEO9SQSSSSSSSSSSSFFFF555779CAOBBDN10014
.....6DEO7SQSSSSSQQSSSSFFFF557779CABBBDN11114
.....6DEO9SQSSSSSSQSSSFFFFF557779CABBBDN1014
.....6DEO9SQSSSSSSSSSSS6FFF555777CABBBDN114
.....3DEO9SQSSSSSSS3333V636655779CAOBBDN014
.....6DOO7SQFSSSS33WWWWXWW0268779CABBBDN14
.....3DEO7SQFSSS3WWYYYYZXXXaV0879CAOBBDN14
.....3DEO7SQFSS3WYYbbbbbbbZZYa089CAOBBDN14
.....3DEO9SQSS3VYbcbbbbbZbZZdda28CABBBDN4
.....3DEO9SQF30YbbbcccbbZZZZZdda28AOBBDN4
.....3DEO7SQF3WYbbcccccccbZZZZda34AOBBDN
.....6DOO7SQ3VYbbcccccccccZZZZdYa38BBBDN
.....3DOO9SQ6WXbcccccccccccZZddYe64BBBDN
.....3DOO9SQ6WXbbcccccccccZZZZdYe84BBBDN
.....6DOO9SQ3WYbbbcccccccZZZZddYe84BBBDN
.....3DOO9F6VXZZbbbbbcbbZZZZddddXe64BBDN
.....6DOO9SQ6WXbZbbbbbbZZZZZdddfe84BBBDN
.....6DOO7FQ3WXZZZbbZbZZZZZZddffe64BBBDN
.....6DEO9SQ6VYZZZZZZZZZZZddddffe64BBBDN
.....3DOO9SQ61adZZZZZZZZZddddffXe64BBBDN
.....6DOO7SQF61XddZZZZZdddddYffe84ABBBDN
.....3DOO9FQF81addddZddddddfffYe64ABBDDN
.....6GEO9FQSS82aYYdfffddffffYe84CABBDDN
.....6DOO9SQFFS83aeYfffffffYee849CABBDDN
.....3DEO9SQFSSS836eeeeXeeee48479CABBBDN
.....6DOO7FQSFSSS841366e884444779CABBBGN
.....6DEO9FQFFSSSSS44446444457779CABBBDN
.....6DOO9FQSFSSSSSSSSF4FF5557799CABBDDN
.....6DOO9FQFFSSSSSSSSFF5F5577799CABBDDN
.....6DEO9SQFSSSSSSSSFFFF55557779CABBDDN
.....6DOO9SQFFF333363336633666699CABBBDN
.....3DOO9SQF63YYYYXYYXYYXYXXXa68CABBBGN
.....3DEO9FQF3YcbbbbbbbbbbbbbZZa4CABBBGN
.....6DOO9FQ3YccbfffffgfgfgggZZZa8ABBBDN
.....6DOO9FQ3YhcfiiiijjjjjjjklZZe4ABBDGN
.....6DEO9FQ3Xhhljkkkkkmmmmmmncbe4ABBDDN
.....6DOO9FQ3Xhhhlnnnnnnnnnnnccbe4ABBBDN
.....6DOO9FQ3YhcccccbbcbbbbbZZZZe4ABBDDN
.....6DOO9FQ3XccccbbbbbbbbZZZZZZe4ABBDGN
.....6DOO9FQ6XcbbbbbZZZZZZZZZZZde4ABBBGN
.....6DOO9FQ6XbbbZbZdZdZdddddddde4ABBDGN
.....6GOO7FQ3YZZdZdYYdYYYYYYYYYYe4ABBDDN
.....6DOO9FQ3XdddYYYYYYYXYYXXXXXe4ABBDDN
.....6DOO9FQ6XddYYYYYYYYXYXYXXXXe4ABBDGN
.....6DOO9FF3aZZZZZdZZZddddddddYe4ABDBDN
.....6DOO9FF31adddYYYYYYYYYYYYYe64ABBDDN
.....6GOO9FF821aeeeeeeeeeeeeeee364ABBDGN
.....6DOO95FF61110VV1111223666634AABBDGN
.....6DOOC55584110V01122236668644AABBDGN
.....6GOOOC55558444444444444444CCAGBBDGN
.....6DOOOOCAAAAAAAAAAAAAAAAAAAAAGGBBDGN
.....3DOOOOOOETUUTEEOOOOOBBDDGGGGGGBBDGN
.....6DOOOOOOETUU333363336338GGGGDGBBDGN
.....6GOOOOOEETU30V00000011128GGGDGBBDGN
.....6DOOOOOOETU81122222223334GGGGGBBDGN
.....633333333333333333333333633333363336636363666336
...333LLLLLLLLLLLLLLLLLILLLLLLLLLLLLLIILILLIILIIIIIIP666
..3WLLJoJJoJoJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJMJMJJMMIP18
.3WLooHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMMP28
.3WLHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHoooHooHooHoooooooP64
.3LHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHoHoHooHoooHooooooP4
30IHooooooooooooooooJJJJoJoJJJJJJJJJJJJJJJJJJJJJJJJMMMMpK38
3VLooJooJJJJJJJJJJJJJJJJJJJJJMJJJJJJMJMMJMJMMMMMMMMMMMMpK64
6VIJJJJJMMMMMMMMMMMMMMMMMMMMMMpMMMMpMMMpMppppppppppppppLK64
3WIpppppppppppLpppLppLLLLLLLpLLLLLLLLLLLLLLLLLLLLLLLLLIIK34
3V0IppLLLLLLLLLLLLLLLLLLLLLLLLLLLILIILIIIIIIIIIIIIIIIIPK334
600PpLppLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLILLLIIIIIIPIK334
.6W0PKMppppppppppppppppLLppLLpLLLLLLLLLLLLLLLLLLLLLLLKK364
.6V123PKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK33364
.812333336668888866633223333666666666688888888663333666684
..8236336668888866333223336666666666688888886633333368844
...84426888888866633333666888888888844444888666336688444
......84444444444444444444444444444444444444444444444
`);

  const bag = layer(56, 48, 51, `
......................3333666
....................33WWWVV0266
...................3VWLLIILLI228
...................3VLoHHoJMpI28
..................3VLooHooJppMP28
..................30LooHoJJpppK24
..................30IooHooMLLpK24
..................30IJoHoJMLLpK24
..................60LJoHoJMLLpK34
..................60LJJHJJMLLpK34
..................30IJJHoJpLLpK24
..................30IJJHoMMLLpK34
..................60IJJHJJMLLpK34
................YYYYYYYXYXYYYXXYXYX
..............YYcchhhhhcccccbZZddZZXa
..............XhhhhhhhhhhhhhhhhhhhhZe
.............YbbbbchhhcbcbbbZddYddZZda
.............XbZbbbchhcbbbbbZdYYYYZdYe
.............XZZZbbchcbbZbZZddYYYYddYe
.............aZZZZbchcbZZZZZdYYXXXdYXe
..............XZZZZbhbbZZZZddYXXYXdYe
..............aeZddbcbZdddddYXXXXXYee
.............rssaeeeeeeeeeeeeeeeeeetu
............vsssrwvvttttttttttvvtxvttu
............rysrwvvttwtttwwttttvttuttz
...........rsssrvvwwwtwwwwtttttvvttuttu
...........rssrvvwwwwwwwtttwttttvtxuttu
..........vssrwvwwwwwwwwwwttwwttvvttuxtu
..........rswrvvwwwwwwwwwwwwwwtttvttxuxu
.........rssrvvwwwwwwwsswwwtwwtttvvttzttv
........rsssrvwwwwwwwsswwwwwtwttttvttxutxu
........rswrvvwwwwwwsswwwwwwwwttttvvttztxu
.......rswsvvwwwwwssswwwwwwwwwtttttvxxxuxxu
.......rswvvwwwwwsssswwwwwwwwwtttttvtxtuxxxu
......rswwvvwwwwsssswwwwwwwwwttttttvvttxuxxxu
.....rswwrvwwwwwsssswwwwwwwwwtwwttttvtrxuxxxz
.....rwwwvvwwwwsssswwwwwwwwttwttttttvtxxxuxrru
....vwwwrvwwwwssssswwwwwwwwtwtttttttvvxrxuuxxu
....rwwrrvwwwwsssswwwwwwwwwwwttttttttvxrxxuurru
...rwwrwvwwwwssssswwwwwwwtwtwwtttttttvxxrxzrurru
...rwrtrvwwwwssssswwwwwwwtwtwwtttttttvxxrxxururz
..rwrttvvwtwssHssswwwwwtwwtttttttttttxvxrrrzrruvu
..vwrwtvwtwwsHHssswwwwwtwwttttttttttxxvxrrrzxrzvz
..rrwtrvttwwsHHsswwwtwwwtwttttttttttxxvxxrrrurruz
.rrtttvvtttwHHssswwwwttwttttttttttttxxvxxrrvzrrvuu
.rvtttvvttttHHssstttttwttttttttttttxxxvxxrrrzrrvzz
.rvttrvtttttHtwwwwwtwtwtttttttttttxxxxvxrrrrzrrvzz
rrtttvvttttttttwwttttwttttttttttxxxxxxvvrrrrvzrrvuu
rvtttvvxttttttttttttttttttttttttxxxxxxxvrrrruzrrvzz
rvtttvvtxttttttttttttttttttttttxtxxxxxxvrrrruzrvvzz
vvtttrvxttxttttttttttttttttxttxxxxxxxrrvrrrrrzrrvzz
vvttvrvxxxxxtttttttttttttttttxtxxxxxxrrvrrrrrzrrvzz
vvtttvvxxxxxtttttttttttttxxttxxxxxxxrrrvrvrrrzrrvzz
vxtttvvrxxxxxxxttttxttxttttxxxxxxxrxxrrvrvrrrzrrvuz
vvtttvvvrxxxxxttxtttxxtxxtxxxxxxrrrrrrvvvvrrrzrvvzz
vvtttvxvrrxxxxxxxxxxxxxxxxxxxxxrxrrrrrvvvvrrrzvvvzz
vvtxtvrvrrxrxxxxxxxxxxxxxxxxxxxrrrrrrrvvvurrzzrvuz
vvtxxvxvrrrrxxxxxxxxxxxxxxxrrxrrrrrrrvvvuzrrrrvvrz
uvxxtvrvrrrrrrrxxxxxxxxxxxxrrrrrrrvvvuvuzrrrrrvvrz
.vxxxvrvrvvvrrrrrrxxxxrrrrrrrrrrrrvvuzzzrrrrrrvvvz
.vvxxvrvvvvvvrrrrrrrrrrrrrrrrrrvvvvzzrxrrrrrvvvrz
.uvxxuzzzzvvvuvvvrrrrrrrvvvvvvvzzzzxxxrrrrrrruuuz
..vrxxxxxxuzzzzzzvvvvvvvzzzzzzzxxxxxrxrrrrruuuuuz
..vuuuuxxxxwxttxtuzzzzzzxxxxxxxxxxxxrrrruuuuurvz
...vuuuwwuuwwxxxxxxxxxxxxxxxxxxxrxrrruuuwwuvrvz
...vurxxuwwwwuuuwxxxxxxxxxxxxxxruuuuwwwwrvvrrvz
....uuxxxxxuwwwwwwuuuwuuuuwuuuuwwwwwwwrrvvrrvz
.....vurxxxxxxxxxwwwwwwwwwwwwwwwwrrrrwvvvvrvz
.....utuvvxrxrrxxxxxxxwxxrrwrrrrwrrrrrvvvrvz
......utzvvvrrrxrrrxxxrrrrrrrrrrrrvrvvvrrvz
.......utzrvvvrrrrrrrrrrrrrrrrrrrvvvvrrrvz
........utuvvrvvvvrrrrrrrrrrrrvvvvvvrrvvz
.........utuzvvrrvvvvvvvvvvvvvvvvvrrvvzz
..........uztuzvvvvrvvvvvvrvvvvrrrrvzz
............uztzzzvvvvvvvvvvvrvvvzzzz
..............uzztzzzzzzzvzzzzzzzzz
.................zzzzzzzzzzzzzzz
`);

  const mount = layer(68, 36, 27, `
.............6
........33333V36336
.......3WWWWWIWWV028
.....33WWLLLLoILII2166
....3VWLLHHHHHHoJpIIW08
...30WLHHHooooJMMJHJI128
...3WLoHHHooo+MMMJJJMP28
..3VLoHHHH---*+++JJMppP28
.30VLHHHH-HHH/**/:JMLLK238
.3WLJHHH-HHHH**/LL:pLLpP64
.6WIHoH-*HHHH**LLLL:LLIK84
.3WIHoo-**HHH*LLLL-;LIPK84
.3WLHHo-****HLLLL(-;LIPK84
6VIoHo+/****LLLL/((-;IPIK64
.6WIHJJ+**/LLLL/((-;PPPK84
.3WIHJJ+//LLLL//((-;PPPK64
.6WIoMM+/LLLL//((-+;PPIK64
.6VIMMMM:(LL((((-+;PPPIK64
.812IMMpL:(--(--+;PKPPK664
..82PMpLLI:;;+;;;PPPPIK64
...61PLLILppL;IIPPKPPK84
...813PIILpLLIIIPKKPK864
....838PKppIIIPPKKKK464
.....8432PKKKIKKKK4444
.......822366K888444
........84444644444
.............4
`);

  const off = layer(-9, -9, 19, `
.........D
.....BDDDTDDDG
....DUqqqIUTEOG
...DUqIIIMIIPEEG
..DTqIMJ**MMpPOBG
.DTULJ****pMpLKBBN
.DUIM*****MpppLKGN
.DqIJ****MppppLKGN
.DqIM**MMMpppLIKNN
GTIpppMMMppppLLPKGN
.GUPMpMpppppLLIJNN
.DUIppppppppLLIJNN
.DTPLpppppLLLLJKGN
.GOBPLLpLLLLIJJNGN
..GBDKLIIIIIJJNNN
...NDDKKKPJJKNNN
....NDDDGKNNNNN
.....NNNNGNNNN
.........N
`);

  const gold = layer(-9, -9, 19, `
.........g
.....fgggjgggl
....gi)))Yijkml
...gi)YYYbYXXkkl
..gj)Ybc[[bbZXmfl
.gjiYc[[[[ZbZdaffn
.giYb[[[[[bZZZdaln
.g)Xc[[[[bZZZZdeln
.g)Xb[[bbbZZZdYenn
ljXZZZbbbZZZZddXeln
.liXbZbZZZZZddYbnn
.giXZZZZZZZZddYbnn
.gjadZZZZZddddbeln
.lmfaddZddddYbbnln
..lfgadYYYYYbbnnn
...nggaeeXbbennn
....nggglennnnn
.....nnnnlnnnn
.........n
`);

  const red = layer(-9, -9, 19, `
.........g
.....fgggjgggl
....gi)))rijkml
...gi)rrrwrvvkkl
..gj)rws[[wwtvmfl
.gjirs[[[[twtxuffn
.girw[[[[[wtttxuln
.g)vs[[[[wttttxzln
.g)vw[[wwwtttxrznn
ljvtttwwwttttxxvzln
.livwtwtttttxxrwnn
.givttttttttxxrwnn
.gjuxtttttxxxxwzln
.lmfuxxtxxxxrwwnln
..lfguxrrrrrwwnnn
...ngguzzvwwznnn
....nggglznnnnn
.....nnnnlnnnn
.........n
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const fly=pulse(t,9,15,16,27),back=pulse(t,25,29,30,36),echo=pulse(t,34,39,40,47);
    place(cabinet);place(bag,0,0,-1.13*fly+.26*back-.14*echo,81,49,.95);place(mount);
    for(let i=0;i<5;i++){
     const x=25+21*i,h=t-4*i;
     place(h>10&&t<53?(i<3?gold:red):off,x,27);
     if(h===12||h===13)glint(x,27,7);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return punchmachine_hi;
},
function(){
const nightbloom_hi = (() => {
  // 月下美人の一夜　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "1c714d 145041 249459 ebffbc a5efa0 3ab570 10363a 21643b 32883c a6e958 7bce43 d5f97a 50ae3c 66d888 124337 102636 0a1b2a 9c1831 ff795b b73558 6f1232 dd476a ffaeb7 862050 420f2b fc5046 541842 ff8e9f ffaa85 c52633 f66385 e8363b adbadd ccdcf4 383361 8e8fbb dbe9fb fffdf4 f1f8ff 665a85 ffffff ffd895 efb76d d48e55 6c3343 d9d2de ffffed b6afc8 b56b46 8a80a4 e7e8ed f8f4e6 6d5d89 965040 fffefa ffe8b8 fff5d7 fffff4 ce771e ffdc66 eca02b fff29a ffc438 a95520 ffffe3 532136 843728 ffbb39 ff9720 98222a f87817 dc5115 be3619 64182a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%";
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

  const stem = layer(10, 10, 84, `
.....000101
11122344345000006
.78888888888888720101
.18999888AAAAAAA788750116
..79999BB88CCACAA99A8874D000016
..67EE999BBBBAAAA9AA99A77DDDD456
...0DDEEE99BBBBB99999999977DD5556
...15DDEE7E9B9BBBBB999999998872556
...05DDDDEA7E9BBB8BB9999999B9977521
....05555579A7E9BBBBB999999999997551
....155DD4DE999EE9BBBBB9999999999E556
.....1DDD5D579999EEB9BBB99999999997256....1
.....15555D00EF9999EEBBBB9999999999ED51001G
......04D4DD005799999EB9BBB999999AA9E5D5DD56
......1DD555DD00E99999EEBBBB99999A9AA77DD526
......6555D4D5D000999999EE9BB79999A9A99ED2206
.......15DDD55555009AAA9AA7B9BB9999A9AAAE2556
.......6DDD5225DD5D00FFFFF9EEBBB99A9AAAAAE2226
........152255525225000D5DE9979BB7AAAAAAAA75251
........0225552255DDD5005DDE99E9B97AAAAAAAA7E5G
........1GG2202255555D5D00DDE9AEF997AAAAAAAAF226
...........1GG55220055DDD0055E9AAE997AAAAAAAAE56
..............6G255000555D00DDEAAA799EAAAAACACE26
................1DDDD000DDD0055EAAAE997EAAACCCCE06
................0DD525D00D2500D5EAAAEE99BBACCCCF2201166
...............1555DDDD5D555D0D55EAAAAE99BBCCCCCE02252G
...............0455D55555D55520555ECACAE99BBCCC8CE55D206
..............05DD255225D5255200555EACCCE99BBCC888E5022G
...............6505255D5222255500222ECC88E9ABB8888F200226
................152D55222525522200555EFFFFE9ABB8888E2200G
.................12522255522202550525525255EAABB8878E00206
..................622552522222552220555D5252EEABBF777E022G
...................122222202222200255D55522555EABBFEEF2002G
....................G20222220000052552525555522EABBFFEE1006
.....................620211011025222555555522255EAE2FFEE5026
......................66GG6G6GG2022225D5222222552EAEB2EFF00G
......................1........G025555002552552022ECBB2EF2026
................00000050001.....6525022252220002552ECB022E22G
.........1100000DD5555555551000162225522220202525020ECB522F006
..........1557E7787777777E25DDD5000012202202222202222EBB002002G
...........6555EAA999BBB9AE55555DDDDD12222002002022200EB22220016
............1555ECCACA99ACA7EDDDDDDDDD1220110202002120ECE22200026
.............1552EBB8CCACAAAAEDDDDDDDDD6111200000000025E8E00020011
..............1252EBBB8CCAAAAC7EDDDDDDDD1100001100202000E8E522010016
...............62555E8BB8CCCCAAAEDDDDDDDD6GG1110020020222E8E2000001G
................655D5E88BBBCCAACC7EDDDDDDD166GGGG010002220E8E0444456
.................65DDDE888BBBCCCAACEEDDDDDDD1....6000200222E8E4DDD2G
..................1DDDDF7778BBBA0CAAAEDDDDDDD6....G100025000FF4D552G
...................1DDDDEF8888BBB0CACC7EDDDDDD1...16102500000EED52266
...................1DDDDDDE788888B08CCAAFDDDDDD6..161000002001EE5526G
....................6DDDDDDF77777880BBCCCEEDDDDD00DD1000222020E7E5251
.....................6DDDDDDF77778880BBCACC7EDDDDDDD51020020205FF522G
......................6DDDDDDFF787888088CCCCCEDDDDD5DD62111021255220G6
.......................6DDDDDDDF8777770088CCCCFDDD5D55560000000D5220GG
........................6DDDDDDDE877EEE00088888EE5D55555620000155220GG
.........................6DDDDDDDE7EEFFEE00088CCCE555555561120622220GG
..........................6DDDDDDDFFFFFF7E70008888ED5555556000005220G0G
...........................6D55555555DDDFF777000888EE55555561010522221G
............................6GGGGGGGGD5DD5F7EE70088C8F555555600622220GG
.....................................6GDD5DFF777777778F55555560615220GG
.......................................65555DF7EFFEFE78EE52525611522226G
........................................6D5555FFFFFFF7877F225226122200G
.........................................655555555555FFFFFF52222112201G
..........................................655555555555555552222226200226
...........................................6555555555252222222222262220G
............................................65555525222522222222222122026
.............................................655555222222222222220062222G
..............................................6255222222222222020000122026
...............................................6522GG22222222000000062220G
................................................6GG..6222202000000000620026
......................................................6G22200000000111602206
........................................................G000000000001111220G
.........................................................GG000101111116620026
...........................................................6010111116666600226
............................................................GG111116666G66000G
..............................................................G666GGG6666G60026
...............................................................6GGGGG6GGGGG60026
.....................................................................GGGGGGGG0026
...........................................................................6G60226
..............................................................................G0026
...............................................................................60206
................................................................................601G
.................................................................................GGG
`);

  const bud = layer(63, 57, 50, `
1
.01
.1D01
.0DDD01
.15DDDD01
..0EDDDDD11
..1D778874401
..0DD8AAA787D001
..0DDECAA999787D101
..15DD7AA999BB978E41101
...1DD7999999999997874D116
...0DDDE999999999999A77DDD1116
...1DDDD79999999999AAACEE552G
...05DDD7999999999AAACFD552G
...1D5DDD799999999AAAF55552G
....1DDDDE9999999A9AF55552G
....04DDDD799999999AF55552G
....1DDDDD799999AAAAAE552GH
....1DDDDDDE99AAAAAAAAE52GIH
....65DDDDDD7AAAACAAAACE2GJIK
.....1DDDDDDEAAAFFACCCCCE56LJHH
.....1DDDDDDD7CF55EFFC88F556MNO
.....1DDDDDDDECFDD555FF88F526MJK
.....05DDDDDDDEED555555FFFE556MJH
.....655DDDDDD5E5555555255FF226MJK
......1DDDDDD55FE555552G52222226MNK
......1DDDDD5555E55552GM6G52222GMNPK
......1DDDDD5555F55552GMMM6G20206MNO
......15D555555555D555GMMMMM6G2006MNK
......655DDD55555DD552GMMMMMMMGG006QO
.......65DD5552G555552GMMMMMMMMMGG06NK
........1DD555GI655555GMMMMMMMMMMMGG6NK
........6DDD55GII65552GMMMMMMMMMMMMM6GO
.........1D555GIII1552GHMMMMMMMMMMMMMMNK
.........6D5D2GHII655556HMMMMMMMMMMMRRQK
..........1D55GKIIIG555GIHMMMMMMMMMMMRRNKS
..........6555G.HSITG55GPPKMMMMMMMMRRRRNOSS
...........655G.TIITP15GPPPHMMMMMMMMMRRRN.S
............65G.KIIKP62GPPPPKMMMMMMMMRRUQKS
............656..HSIHI6GIPPPKMMMMMMMMRRUNO.S
.............66..TSITIIGPPVPIKMMMMMMMRRRRNKS
.............6G..HIIHIIPPPVPIIKMMMMRMMRRRQO.S
..............G..HIITIPIPPPPPPPKMMMRMMRRRUNKS
..................HSTIPPPPPPPPPKMMMMRMMRRUQVSS
..................HSHPPPPPPPPPVPKMMRRMMRRUQTOS
..................TIKVPPVVPPVPPVKMRMRRMMRUQTTS
..................HIIHIPPPVPVVPVPKRRRRMMRUQTTS
...................HSHIPPSPVVPVPVORRRRMMRUQTTSK
...................TSHIPPSSVVVVPPPKRRRRMMUUNTSO
...................TIHIPPPSVVVVPPPORRRRMMUUQTSSK
...................KIHIPPPSVVVVPPVPKRRRRMULQTTSO
....................HHIPPPPSVVVPVVVORRRRMUUQTTSO
....................HHPPPVVSVVVVVVVPKRRRMMLQTTSHO
....................HHPPVPVVSVVVVVVVORRRUMLQTTSHO
....................HIHIPPPVSVVVVVVTORUUUMUUNHSKO
.....................HHIPPPVVSVVVVVVPKUUUMULQTHKO
.....................HTPPPVVVSSVTVVVVORUUMULQHHHHK
.....................HKVPVVVVVSTTTVVTOUUUUMLQTHHKO
.....................HIHVVVVVVSSVVTVTOUUUUMLQTHHKO
......................HKVPVVVVVSVVVVVVKUUUMLQHHHKO
......................HIHPVVVVVSSVVVVVOUUUMLLNHHKO
......................KIKVPVVVVVSSTTTTOUULMLJQHHKO
.......................HIHVVVVVVVSVTVVVKLLLLJQHHKO
.......................KPKVVVVTTVVSTTVTOLLLLJQHHKO
........................HPHPVVTVVTTSTTTOLLLJJQHHKO
........................KIHVVTVVVTTSSTTOLLLLJQHHKO
.........................HPKVVVVTTTTTTTVKLLJNQHHKO
.........................KIIHVVTVTTTTTTTOLLJJNNHKO
..........................KPKVVVTTTTTTTTOLJJJQQHKO
...........................KIKVVTTTTTTTVVKJJNQQHKO
............................KPKVVTTTTTTTTOJJNQQHKO
.............................KPKTTTTTTTTTOJNNQQHKO
..............................KPOTTTTTTTTVONNQQHKO
...............................KPKTTTTTTTTONNNNNKO
................................OVKTTHHTTHONNQQQKO
.................................KOOTHHTTHOTNQQQKO
...................................KOOTTTTVOTQQQKO
....................................KOKTHTTOHHQQKO
......................................OOOTHOHHHQKO
.......................................KVOHTOHHKKO
........................................OOOOOHHKO
..........................................KTOHHKO
...........................................KTKHKO
............................................OOHKO
..............................................OKO
...............................................OO
`);

  const outer = layer(36, 39, 112, `
.........................................................................Z
........................................................................Zd
.......................................................................Zbad
....................................................ZZ................WbcXY
....................................................ZcZ...............ZeaXY
...................................................Wbaad.............WeeaWY
....................Z..............................WbaaXd...........WbeeaWY
....................ZZWZ..........................WbbeXXY.......Wd.ZbcecXWY...........Wd
....................ZbbcZWZ.......................WbecXWXZ.....Wbd.ZbecXXWY.........WZcY
....................WcccbbcZZ....................WbbecXaXXd...WeccZceecXWWY.......WWebXY
....................WaaccccccZZ..................ZbcecaaXXXd.WeecccdeccXXWY......WbeeXWY
....................ZaaeccaccccWd................ZceecaXXXXdWebecXXYccXXWWY.....ZbeecWY
.....................ZcecacccccccWZ..............WbeccaXXXWXWeeeaXXdccWXWWY....WbbecXWY
.....................WcaecaaccccccaZ............WccecccXXWXWebecaaacdcWXWWY...WbcecXWWY
.....................ZaaeccXaaacccaaZd..........WceeccaXXXWebeccaXXXdXWXWWY..WbceecWWWY
.....................ZXaeeccXXccaaaccaZ.........ZcecccaXXWWeeeccaXXXdXXWWZY.WbceeXXWdY
......................ZcaecccXXaaacaaaaZWZ......ZcecccaaXWeeecccaXaaaZXWWZYWbceeWWWbdY
......................ZaaeecccXXacccaaaaWeWZ....ZcecccaaXWeeecccXXXXXYXZZZWbceWWeeecdY
......................dXXXecccaaXXaaaaaXebbcWZ.WcecccccaWebecccaXXXXWYXZZWbcWWeeeecXd
.......................ZXXeecccaaXXaaaaWeebbbcZZceaccccaWbeccccaXXWXWdXZWebWbeeeecaXd
.......................ZXXXeccccaaXXXaaWbecbbbccZeaccccXWbeccccaXXWWWYWZbWWebbeecaaXY
........................ZXXeeccccXaaXXcWbecbbbbcaZeccccWbbeccccaXXWXWYWZWeebeecccaXXY
........................ZXXXecccccaaaXXWbeccXccccadccccWbecccccaXXWWWYWWebbeecccXXXXY
.........................ZXXXeccccXaaaXWcecccXcccaadcccWbecccccaXXXXWYWebeeecccXXXXWY
.........................ZXXXeeccccXaaaWbeccccXccaaaZcWbceccccaaXXXWWWebeeccccXXWWWWY
..........................ZXXWeeccccXaaWbeccccXXcaaaadWbeeccccaXXXWWWeeeeccccaXXWWWY
..........................dXWXWeeccccXXWbecccccXXcaaXdWbeeccccXXXXWWeeeecccccXXWWWZd.WZZZZWZZZZZd
...........................dXWWXeeccccXWbeccccccXcaaXaWbeecccaXXXXWebeeeccccaXXWWWZYZbbbbbbbebaXY
............................dXXXXeecccXWcecccccccXaXXWebeccccaXXXWbbbeecccccXXWWWZYbbbccceeeeaWY
.............................ZXXWWeecccZaeeccccccXXaaWebeccccXXXXWbbbecccccaXXXWWZYcccceeeccXWWY
...........WWXWWWWWWWWWWWWWWWWZWWWWeecccZceccccccaXaaWbeeccccWXXWbbceeccccaXXXWWWZYceeeccXXWWZY
...........ZcbeeeeeeeeeeeeeeebcWWWZWeeccWbceccccacXaaWbeecccXWXWbbbeeccccaXXXXWWZYeeecccXWWWZY
...........WWccbbbbbbeebbbbbbcbbbbcZWWZcWcaeccccaaXXaZbeecccWWXWbceeccccaXXXXXWWWWWWWZcXXZZWZY
......ZZWWWbZaeeccbbbbbbbbbbbbcbbccbbbaZdaaeecccaaaXXWbeccccWXWbcceecccaXXXXWWWeeeeeebWWdZZdY
.......WcccbcWaeeccXXXXXXbbbbbbbbbccbccaaZaaeecccaaXXWeeccccWWbbbeecccaXWXWWbbebbbbbeeecYZdY
.......ZXacaaZaaeeecccccXXXXXXXbbbcbbccccZaaeecccaaXXWeecccXWWebeecccaXWWWeebcbbeeeeecaXYZdY
........dXeeccZaaXeecccccccccbcXXXccccccccZaaeecccXXXWeecccXWebbeeccaWWWeebbbeeeeccccXXXYdY
.........ZWWeecZXaXeeccccccccccccXXXXcccccZaaeecccXXXZcccccXWebeecccXWeeebbbeeccccXXWXWYdY
..........dXXeeeZaaXXecccccccacccccbXXXXcccZaaeeccXXXZbccccWebbecccWWeeeebceeccccXXWWZYZZY
...........dXXWeeZXWXXeeeccccccaaacccccXXXaZaaeecccXXWccccXWbbbcccWeeeebceecccccXXWWWWYdY
............dXWWWXddaaXXeeeecccccaaacaccccXXWaaeeccXXWccccWbbbcccXebbbbceeccccaXXWWWZYZY
.............dYXWWWeZXXWXXWeeeeccccXXaaaaacaZaXeecccXZccccWbccccXbbbbbceecccaXXXXWWWWYY
...............dXWWWZddXWXXXXceeeeecccXaaaaaadaXXXccXZcaccWbcccWbcbcceeecccaXaXXXWWZYY
................dYWZZWWddXWWXXWcceeeeeccXXXaacdXXXccWWaacWbcccWbcbcceeecccaXXXXXXWWYY
..................dYYWWWWddXWWWWWWcceeeeecXXaaadXXXccZXXcZcccWebbcceecccaXXXXXXXWWWYY
....................WdYWZZZdYXWWWWWWWWceecccXXXadXXXcWZacWcaWebbcceeccaXWWXXXWXXWWYY
.................WWZbbbYYYWZZddXWZWWWWWWWWWcccXXXdXXWWZaWZccWebbcccccaXWWXXWWWWWWYYWWWWZZZZWZ
..............ZWWcbbbcccbbdYYYWdYYXZZZWWWZWWWWWWXXdWZcZWZZaWebbcbccaaXWWXXWWWWWZYZbbbcccccccaZZZZ
...........WZZccccaccccaXXXXWWeeeedYYYWZZZZWWWWWWXXdYYddYZWbbbccccaXXXXXWWWWZZZYbaWWWWWWWZaaacccaZZWd
.........ZWcbccaccXXXXXXacaWeeeeeebbbbdYYYYWZZZZZZZWYYY..dWbccaaaXXXXXXWZZZZZdYbccbbbbbbbcWWWZaaacccaZd
.......ZZcbcacaXXXXaXXXWXWWebbbebebXXXXcccaYYYYYYYYYYY...ZaXXXXXXXXXXXXWWZZZdYbbbcbbcbccccbbccZZeaaaaaXZd
.......ZaaecccccccccccccWbbbbbbbbXXXbbbccaaaaaXXXXaXd.....ddXWXXXXXXXXXWWZZZYcccccccccccccccccccZZeeXaaaXZd
........dYXeeeeeeeccccWWbbccbcbXXXbbccaaXXXXXXWccWWWYd...ZWcddXWWXXXWXXWWZYYeeeeeeeeeeeeeeeeeacccaZdeeeaaXaZd
..........dYYXWZWeeeeWbbbbcccXXccccaaaaXXeXXcWWWWZZYcdZ..WWWZcdYYXWZWWXWZYeeeeeeeccccccccccceeeeacaaZceeeeaXXd
.............dYYXWZZWebbbccXXXcaaaXXXXXeeeccWWWWZYYaXYdWZWebbWWZadYYYYWWYcccccccccccccccccccccceeeeeadccceeWXZd
................dYWWebbbbcXXcaaXXXcceeeeecXXWWWWYcXXYbdbcZbbbeebWZaaaadYaaaaaaaaaaaaacaaaaaccXXcccceXXdWWWZZZZYY
..............WZWWeeebbbXXXcaacccceeeeccWWWWWWYYaXXXYcdbcaZcbbbbbcWZaaaaXXXXXXXXXXXXXXXXXXXXXXWWWWWWWWWYZZZddY
............WZccWebbbbbXXccccccceeeeccZWWWWZZYaccXWWYccZcaaZccbbbbbbZaaXXXXWWWWWWWWXXXXXXXXXXWWWWWZWYYYZZdZYY
...........WcccWbbbbbXXccccccceeeccZZZZZZZZYYXccWWWYcaXdcXadccccbbbccWZXXXXXXXXXXXXXWWWWWXWWWXWWWWYYZZZdZYY
.........ZWcacWccaaccccccccceeccWWWZZZZZZYYaXccWWWWYXXWYcaXaZcccccccbbcZXXXWWWWWWZZZWWWWWWWWZWZYYYZZddZYY
........WcbccadaXeeeeeeeeeeeXWWWWWWZdZYYYaaXceeWWZYcXXYbccaXdcaccceeccccZZXXWWWWWZZZZZZZZZZZYYYdddddYYY
......ZWbccccXXddWZWWWWWWWWWXWWWWWZZYYbbcacceeWWWZYcXXdbccaXadaaccceeccbccdXWWWWWWZZZZZZYYYYdddddYYY
.....WbbcccXXXaXXddWZZZZZZZWWWZWYYYYXcbaXcceeXWWZYccXXYbcccXXYccaccceeebcccdWWWWWZZYYYYYdZddYYYYY
....WbcccXXaXXcccccdYYYYYYYYYYYYccXXccaXcceecXWZYcccXWYbccceeYXcaaccceeeccccdYYYYYYYYYYYYYYY
...WbcccaaXcccccccccccceeeeeWbbbcXXccaXcceeeXXWWYccWWWYbccceeadXaaaacceeeccccdceeeaZZ
..WccaaXcccccccccccWeeeeZddYWebccXccaccceeeXWWZYcccWWWYbccceeWYXXaaaaccceecccaZceeeaad
..ZaXcceeeeeeeeeeeeeZZdYYYYWebbcXXcaccceeeWWXWYacccWZYXbccceeWdXXXXaaaccceeccaadcceeaad
.ZXZdeeZddddZZZZZZYYYYY..WcWebbbXcXcccceeWWWZYcccceeWYXcccceeWYaXXXXaacccceecccadcceeaad
ZYYYYYYdYYYYYYYYYY.......ZWbbbbXcacccceeWWZZYbcccceeZYccccceeWYXXaXXXXacccceecaaYcccceead
.......Y................ZbWebbXXacccceeZZZZYbbccceeWZYcacccceWYaXXXXXXXaccccceeaadcccceead
.......................WbWbbbbXccccceeWZdZYXbcccceeZYXcccccceXXdaXXXXXXXXccccceeaadcccceead
.......................ZbWcccXcccceeeWZdYYXbccccceXZdXcccccceXWYaaaXXXXWXaccccceaadccccceead
......................WbcZcccccceeeWWZZYcXccaccceeWZYXcccccceXWYaXaaXXXXXXXcccceeaadccccceaXd
......................WbcWcacceeeWWZZYYcXXcacccceWZYaXaacccceXWddaaXXWXXXXXXXccceaaYWccccceaXd
.....................ZbcWcaceeeWWZZYYcccXcaXccceeXWYaXaacccceXWYXZXXXXXXWXXXXXcceeaadWcccceeXXd
.....................ZccWXZeZZZZZYYbbccXaaacccceXWYcaXaXcccceXWYcXddXXXWWWWXXXXcceaXYWWXccceeXY
.....................ZccZdYYYdYYYcWbbccXcaXccceeXWYcaXaXXccceWWYcXXWdXWWXWWWWXXXceeXdXXWWccceWXd
....................ZccccXXXcccccWebbbXcaXcccceWWYbccXXXXccceWYeecXWYdYXWWWWWWWXWceeadXXXWWcceXXd
....................ZcaaaXXccccceWebccXcaXcccceWWYbccaXXXccceWYcecXXXYXdYXWWWWWWWWceXYZZXXXWceeXY
....................ZaaaXXcccceeeWbbccXaXcccceWZYWcccaXXXccceWYXeeXXXYWXXdYXZZWWWWWeWYZZZZZZZWeeWd
....................ZaaaXccceeZZdWebbXXaXcccceWZYZacaaXXXccceWYXcecXXXdWXXXdYYWZZZZZWYdddZZZZZZWZY
....................ZaaXcceeZZZZWbbbbXcacccceeZYXXZaacaXWcceeWYXceeXXWYWWXXWccdYYYYYWdYYYZddddddZZY
...................ZaaXceedddZYYZbcbbXcacccceZZYXcZacaaXXcceWWYXXcecWZYWWWXXcceWY...dY...YYYYYYYYYY
...................ZaXZeddddYY..ZccccXacccceedYXWccZacaXXcceZYXXXcecXWYWWZWXWcceXY
...................ZXZddYdYY....WcccXXaccceedYXXWccZaaaXXceeZYXXXcceXXXdWZZWXWceWY
...................ZZdYYYY......WcccXcccceeZZYXXWcccdaaaXceZZYXXXXceXXWYYYWWWWceeY
...................dYY..........ZcccXaccceWZYXXXWcccedXXXcedYXXXXXcceWWY..YWZZWceY
................................WcccXccceWZYaaaXXccceZdaaWeZYXXXXWcceXXXY..YYWWWeXd
................................WcacacceWZYcaaaXXcceZZZdaXZYWXXXXXXceeXWY....dZZWWY
................................ZcaacceWWWYaaaaXccceZZZYdWWYZXWWWXXcceWZY.....YYWZY
................................WaaXceWWWYdXaaXXcceeZdY..dY.dWWWXXXcceWWY.......YYY
................................dXaWeZZZY..ZcaaXXceZddY......dWXXXXXceWWY.........Y
.................................ZaWeZYY...ZcaaaXcedddY.......dXXXXXcceXXd
.................................WaZdY.....ZaaaXceeddY........dXXWXXcceXWY
.................................ZWZY......dXaaXcedddY.........dXWWWXceWZY
.................................dYY........ZcaaeeZYY..........dWWWWXXeWZY
............................................ZXaXeZdY............dWWWXXeWZY
............................................dXaceZdY.............dWXWWceZY
.............................................dXWZdY...............dWXWceZY
.............................................dWZZY................dWWWceZY
..............................................dYY..................dWWWeZY
..............................................Y.....................YWWedY
.....................................................................dWZdY
.....................................................................dWdY
......................................................................YZY
.......................................................................YY
........................................................................Y
`);

  const inner = layer(52, 51, 73, `
..................................j
.................................jkl
.................................jekjl
................................jesskpl
................................jeeskppl
...............................jsseskpppl
...............................jsekkkppon
...............................jsekkoppopl
..............................jssekkkooppon
..............................jskekkkokpoon
..............................jkeekkkooppoon
..............................lkekkkkkopooon
..............................jkekkkkkoppooon.......jln
..............................jkekkkkkjopoojq....jjjekn
..............................jsekkkkoelooolq...jssseon
..............................lkekkkjeskloojn.jjeseekpkn
..............................jskekjeekkplooojeeseekpooq
..............................jskekjeekokklojeeseekkoojq
..............................jskekjeekokppleseekkkooojn
..............................lskejsekkooppnssekkkkoooopn
..............................lskejsekkkopppnsekkkpoooojq......jljljl
..............................jkpejsekkkoppoqeekkkpooojjq..jjljeeeessljl
..................jjjojjl.....lpkejsekkkpoponekkjjjjejllqjjsssssssskeekon
................jjeeeeeekjjjllljkpjsekkkkopppljjeseekknjjseskkkeeeeekpjq
..............jjjsksssesseeskjllkkjsekkkpoppooeeseekkoneessseeeekkkkojjq
.............lkslpekooossssskkklpkjsekkppoppjeeeekkooonessseekkkkkojjjq
..............jekjeekkkooossskkpjljseekppoppjeeekkkoojnsskeekkkkkojjjlq
..............jselpeekkkksoookkkkpjseekpoopoeskekkoojjqseeekkkkjojljlq
..............lpeejpekkkkkksooskppjseekpoojsssekkpoojqkeekkkkpooojjllq
..............lppelpeekkkkkkkookppjkemkpjojskeekkpoojqeekkkkoooojjjlq
...............lppelpeeekkkkkkohhhmhhfhmmmhmkekkppooonekkkpoooojjjlq
..............jlppoenppeeekkkhhttttttfttttfgmmkpooopjqkkkpoooooojjjq
...........jjjeelppoonppeeehhttttttttttffffffgmmoooojqppoojoooojjlq
.........jjeeeessnppoonpoohtttttuuttttttttfffgggroooqpojjjoojjjjlq
.......jjeeessesssnojjonnhtttuuuvvuutttttffffffggmjjnojjjoojjjjlq
......jssssssssssssnnooohtttuuuvvvvuuttttfffffggghrlqjjooljljlljq
....jjskkkkkkkooooooonqohttttuuvvvuutttttffffffgggiqojoojllllllq
...jsskkkkkooookkkkkkkkhtfttttuuvuuutttttffffffgghhroojjllllnnq
..jeskskooookpppppppkpkmtttttttttuttttttffffffgggghijjjjlllnqq
.jessskookppoooooookkkkhtftfttttttttttttfffffffggghieekjllnq
lkkkkkkkkkkkkkkkkkkkkkmfffttttttttttttttffffffggghhmieekkjl
.lpeeeekkkkkkkkkkkkkkjsmtfftftftttftfffffffggggghhmikkeeeekjl
..nojoeeeeekkkkkkeeeejsmfffffftftttffffffffgfgggghmikkkkkkeekll
...nqojjooeeeeeeeeejoesrfffffffffffffffffffggggghhmikkkkkkkeeknn
.....nqqojjoojjjjjjjessomffffffffffffffffgggggghhmiopppkkkkkeekll
........nqqojjljllljesoorggfgffffffffggfgggggghhmhiooopppppkkkepnn
...........nqqqqqqjesookkrgggggfgffgfgggggghhhhhhiloooooooooopoonpn
................jsjekkkkkerghgggggggggggghhhhhmhikklooojjjjjjojqqppn
................jlpkeeeeeejrighggggggghghhhhmhiiekkkloojjjllllqkkepon
...............jesleeljjjjjqnrihhhhhhhhmmmmhiikeeekkknjllllqqqkkkkeoq
...............jssknqqnqqqqesooriiiiimiiiiiioppkkeekkplqqqqjojookkeeon
...............lsssokpkkkjeskokpkkkeeiqkpppooopppkeekkpnjooooooooooeeq
..............jsssoopkkkkjessopokkeejqpnppoooooopkkeeppqjljjlljjjjjjjoq
..............jkkkopkkkkkjkkkopkkkeojqkelpoopoooopkkeeppnljjllllllllqq
..............jkkpkkkkkkelpkookkkkejqpkeennppooooppkkkepqlljlnnnnlqq
..............jkokkeeeeelllsokkkeelqkpkeeoolpoopooookkeppnqjlqqqqq
..............ljleeelljllqlkokkeelqpppkeekojnnpooooookkeon.nq
..............nqqjlnlqqqq.lppkeelqopppkkekojqonojjjooooeoq
.................nqqq......lkejqqpopppkkekooononnqojjjjeeq
...........................lqqqpppooppkkekoojqjooonqojjjeq
..............................jkpppoppkkeeoojqjooooonqqojq
..............................lspppoppkkekojjqoojjookkknqq
..............................lppppoookkkeojjqoojjjookkejq
..............................lpppooookkkejjlqojjjjjookejq
...............................lpppoookkkejjq.nqojjjjjjeeq
...............................npppoookkkeojq...nqjljjlkeq
................................lpppookkkejjq.....nqjllllq
................................npppookkeejjq.......nqqqqq
.................................lpppokkeljjq
.................................lpppookellq
..................................lpppokellq
..................................npppkelnq
...................................lpokelnq
...................................npokenq
....................................nojnq
.....................................njq
......................................q
`);

  const crown = layer(76, 58, 53, `
.......-
......*x:
......w+/
.....-++/
.....:+/g...!!)............*;[[
....../.fg.*;(%............(;()
....-...gh.!;%............(;()
...-:....gg!(%............]!!....-
..*x/.....f)%gg.......-....hr..*w+:
..-+/.....gh..g.....*w+/...mr.w+++/
..-+/+.....fg.ggww:-xx/....mr.:///
..:/.++....gh..*x+/-+//....mi..-/
.([..yw.....gg.-x+/:/r.....m...:
*[]...yy.....gg-+/...r....mr..w:
(;(]...yy....gh:/yy..mm...mr..-/
[(()....++....fg.yw..mr...mr..--:
.[!mm...yzy...gtggyy.mr...mr.w*++:
.]).mm...yzy...hh.yw.mr...mi-+++//........*-:
.....mm...ww....gggyymr...r.-://]*]!)....wx+h:
......mm...yy...gfhwwmr..mr.-fm!;(((%..+y://h/.h
.......mr...+y...ghgymr..mr.-g.f)%%%.+yw-..hm.gr
........rm..yxy..gfgymr..mr-fmfm..++yw-....hrgmw:gm
.........mm..wxy..hgwymm.mrffgm.+yw-.......hgurghr
..........rmm.y+y..tgyrr.mtgh+++w-........hgughmr
...........mtm.w+ytfxymrmtt++wwwwvvvvvvvvvghmhhhhmmmm
............rtm.yff++-mt+yywwwvvvvxxxx+:::hvrhhhr
........wwwwwrfmtxy+:++wwwwvvvvxx//////]!.hvrvmmmmh
.....wwwzzzzzxrx+x-x+wwzvvvvzx://mri..]*;!hvrmvm..mmm
....yzzzzzzxx++xx++ww*vvvvx/::r-x:....))((mmmrmmm
...wxxzz**zx+zx+xwwzvvvvx//rirri::m.hmmi)%%m.mm.mmm
..wxxxz***xhhhwwwzvvvvx//irri....--mm*w-...m..m...m
.wxxxzzz+xmwewwzzvvvx//r-/.ffffff-+:tmxx:..m..mr
.wxxxxxzwwwzwzzvvvxx/r-tfffuhhhhhh::rrmmy/.r
.wxxxxxwxxewxvvvvx//tffuuhhmmmt---g-:hmfr
-++xxxx-:wwxxvvxx/ffuthhm------::/.::.hrrmhg-*--
.-x+xxxfhwxxx+++/tthhmxx::::::/.....-:...rmr:x++:
.-++++x+m-+++++/hhm/////-/..........::....rrr:/y/
.-+++++xmw++++em++yyyyywy/...........::.....rm.//
..:++++++-/://++yyyyyyw-/.............:-.....rr]!
...:y+y++++++y+yyyywwww/..............:/.......!*!)
....:yyyy+yyyyyyywww-w/................:+......!;;%
.....://ywwwwywww--///.................+*w......)([%
........:////w/////....................yx+w......)%
............./..........................w+-
.........................................w-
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 84;
    const k=(t+38)%84,b=pulse(k,6,28,55,79),h=pulse(k,17,35,51,69),s=pulse(k,26,39,48,60);
    place(stem);
    place(bud,0,0,0,76,68,1-b,1-.45*b);
    if(b)place(outer,0,0,0,91,90,b,.5+.5*b);
    if(h)place(inner,0,0,0,91,90,h,.3+.7*h);
    if(s)place(crown,0,0,0,91,90,s);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nightbloom_hi;
},
function(){
const rotaryphone_hi = (() => {
  // ダイヤルを回す　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "1d1629 292037 979cc2 71698c 14101e e9f5ff 504564 393049 0b0918 b3c8dd 5d597d 777d9e f4fffa ffffff a4afd1 8984a6 97a5c2 423858 dbe7f2 23203b c2d3e9 635476 f8fcff e0ecfc 3e3652 b56b46 ffd895 965040 ffe8b8 6c3343 fff5d7 efb76d d48e55".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVW";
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

  const base = layer(10, 38, 134, `
........................................................0.............................................0
.....................................................1112104.......................................1112014
....................................................125523674.....................................125533674
....................................................025226718.....................................125223718
....................................................125233118111011111101111100111111110101111111002523371810
......................010..........................1325236716452522255222222222222222222222222323132523617644
...................11122304......................1103252361178222222222222222222223232333333333331225236717864
.................1125223364....................112513352361178222222222222222233223223233333333331325336117868
...............1122222233664.................112222033523611782222222222222222232333323333333333303352361178764
.............115522222336678...............11222222032523611782222222222222222223332233333333333313352361178664
............1552222223366678..............1222222220335236117822222222222222220222233233333333333133533711786660
..........11555222333336678..............122222222203353371118222222221011111121111111033333333330335337117876774
.........155555223333336788.............1232222222203353361178222211115555555545555555611103333330335366111866678
........15555552333366688...............12332222222033536711782111555510000001300000004223700033303353371178677774
.......1555555233336888................123322011111033536710111555100033333333633333367000423700013353371178667778
......12255555233368..................12232221666760335367011555105222333636363663666676677446370033536711786677770
.....12225555523688...................123322306777706353611555005522333333663366666666777771104326045367001877777774
.....122225552338....................1232333206777746353125510555523333336633366666666777711111042534367001876767778
....123222555388.....................1232323167777770219950155555522333336666666666666777771111004433007008147677718
...12322325538.......................1233333077777770199502555555523333333633636666666777711110110145534108087777718
...1233232238........................12333330677776619910222555552223333633333666666667777111111110104334080877777774
..13333332358.......................122232217777766992032322555555223333333336366666677777111110001101836410047777718
..0233333338........................123333307776661921333322555555223333336366366666667777711111001111046601087777718
..133333338.........................1233333066666992036333225555552233333636636666666677771111100101011146640477777774
.1333363338.........................0333333066661920336333225555522233336363366666666677711111101000010004674147777718
.133336338..........................1233330666619203663633222555522233333366633666666777771110100000100000477487777718
.033336338.........................12333331366199036663333225555522233333636666666666777771111110000000000787747777714
.133366368.........................123333306669903666663332255555223333333336666666667777111111000000101007787847777774
133336368..........................033333066619306666633332225555223333366666366666667777111111100000000007781747777718
036336368..........................123333036192066666663332255555222333636636666666666777111101000001000007778774771714
036336364..........1010000011004..12333330669916666666663322255552233333363366666666677771111000000000100077778187717774
133363368......110022223333666710112333316619306666666633322555522233333366666666666667777111000000000000077178174777718
036363668....11222232333336677717712333303699066666666633332255522223333666366666666677771111110000000000077771818771118
136333368..1155222222333366677711712333303192066666666663332555552233336666666666666677771110000000000000077171811411718
033663664.155552232333336667771171233333039906766666666633222555222333333666666666666777711111000000000000771111818171714
1366336331555552333666666777111111333331319306766666666633222555522333336666666666667777711110000000000000771111811411118
1366333325555523366666666677111110333330399067766666666633222555522233666366666666666777711111000000000000771111180811118
03366333225555233366666677711001113333303920667666666663632225555223336666666666666777771111100000000000007711111808111114
13663333325552336666888888888881033333031906776666666666333225555223336366666666666777771111100000000000007711111181471118
16666333325552366888...........4033333039906777766666666333225555223333666666666666677771111000000000000007111111080811108
06663333322552388...............033333139206776766666663333225555223333366666666666777711110100000000000007711111084811108
.03633363325528.................1333330392067776666666636332225522333336666666666667777711111000000000000017111110848111114
.0363336632528.......333333....13333313190777666666666663322255552233336666666666677777711110000000000000011111111181411118
.166336633266......333.........03333306190677776667666666332255522233366666666666677777711100000000000000071111111080811108
.466666663366....333...........036333139907777777666666663322225222333666666666666777777110100000400000000711111100848111114
..03633633666...33.............133331669206777777766666663322252222336666666666667777771111000044000000000111111000848111108
..0333333266...33.............1333330369206777777767766663322222222336666666666666777771110000000440000000111111000848111108
..0333633666..3..............003333303692067777777767666333222222233366666666666667777711110000004040000041111111048481111114
.1363333366533.............01703333166692077777777676666633222552223366666666666677771111010000040440004001111101008081111108
.03663336663304..........1066703633036695077777777666666633225522233666666666666677771111000000004000000007111111108081111108
.03633366653552004..001113677133366066090177777776666666633222522233366666666667777711111100000440444440001111101000818111108
.03663666655552223012333366770333630666950777777776766666332222223336666666666777777171111000440044400404411110100080881111114
.03663366355552233323333666771336306666954777777777676666332222222333666666666777777711111100040444000000011111000080881110008
.13663666325552233333333667110336306666954777777776677666333222522333666666777777717111110000040440400040011111100080814111108
.136666663255523333336366771113333066669507777777766676663322252223366667766777777717111110004400004004044111111000818081111004
.036666663255233366666666771033361676660506777777777766666332252233366666766777777711111000000044044444444111111000818081111108
.036366663852233366666676711033360677660507777777767666666332222233666666777777777111111100004444444440044111101000818108100008
.036666668.48236666677777888136630677660247777777777776666332222233366667677777777711111110004404444440040111101004808048111008
.036666668...488888888888...0366306777643417777777777776663332222333667677777777771171110000404444444444441110000048180081110004
.036666668.................13366067776660507777777777676663322223333666676777777771111110000040444444440441111000081800004011008
.066666668.................13366067777770507777777777766663322223336666677777777777111110000044444444440441111010081800048010048
.466666664.................036660777777705071777777777766663322233366666677777777771111100004444444444444411100004818000480000004
..066666634................136607777777743411177777777676633222223366667777777777777111110000444444444444411100004818000481000048
..036366638...............0336607177777770547777777777676633322223366667777777777771111110000044444444444411110008180000048000008
..036666668...............0336617777777770287777777777776633222223666776777777777171111010000444444444444411110048180000488000008
..066666668...............03661111717777746341777777777766633222333666777777777171111110000044444444444444111100811800444880100008
..4666663664..............03660111711177770647777777777666633222333666777777777177711110000004444444444444111000808000044488000048
...036666668.............133660101111177774664777777777766333222336667677777777177711111100044444444444444111108118040444888000048
...1666633660............0336601101111771770687777777777666332222366667777777771117111110000444444444444441101080800044488880000004
...46666332664...........0336010100111117770660777777777666323222366677777777777771711110000044444444444441110810800444888888000048
....06663226664..........0366011110011117177064177777777766332223366677777777777711111100000444444444444441010808404448888888000048
....466633256664........13366010001001111111467877777777663332223336677777777777711711100004044444444444441108108444488888888000048
.....46632255666004.....066611000000001111111476077777776663322233367777777777717111111100000444444444444410810844448888888884000404
......063325522666300000036601101100000111111106477777776663332233666777777777777711111000044444444444444410808444488888888888000048
......463322522366663333066601100000000001111146781777777663333323667777777777771111111100004444444444444408108444888888888888004448
.......433255223336666306660000000000000001111147747777776633322336677777777777111111111000044444444444448810844488888888888888000004
........43325233366366606666010000000000000101114778777776633223336677777777777111111101000044444444444448108448488888888888880004048
.........4822233666666606664400000000000000001111477477776663333336667777777777117111110000044444444444480084488888888888888880004448
...........482336666676166664400000000000000000101471877766633333366677777777771111111100004444444444448008488888888888888000000400448
.............8836766660666666440000000000000000000041187776333333366777777777171111111100004444444448880080400000040400440766771804048
...............48886770666666044000000010013366333364118866333333366677777777711711111100000444444488800866666666666766666777711844448
...................8880666666004400000022223333333333404086633333366777777771711111111010004444448880408666666666666666666663377844448
......................0676666000444444444444444444444448118833333666777777771111111111100004444888804884444444444444444444433368444448
......................1676666642253322222222222222222222410188233366777777717717711111100004444884448333333333333333333333366668444448
......................0676666600633333333333333336333636348111883666777777171777711111110004488484886666666666666666333366777718444488
......................0676666644666633333333333333333333333487178867717777111771711111100448888488333333333333333333377777717118444488
......................0677644666466666666666666666666666666664861188887111111171111100088888888876777777777777777777777111171184444488
......................0777664477466666666667777777777777777777748861008888888818888888888888887177111771177711117111111111111184444488
......................077767644774777777771717111171111111111111114888704444448444444888888111111111111111011011101000000010008444488
.......................07777777444111111000000010100110000000000000000488888880888888880000000000000000000000004404444044440488044488
.......................4777777774440110000000000000000000440000000004000400044844044444444444444444444444444444444444444444884444448
........................477777777444444444444444444444444444444444444444444444444444444444444444444444444444444444444444488844044488
.........................4777777777410000000000000000000044000040400000440444044444044444444444444444444444444444444444488804444448
.........................0487717777471111111111111111111101111111010011010000001000100000000000000000000000000000000000080000444888
.........................4114883337788888888888888888888888888888888888888888888888888888888888888888888888888888888888840444488488
..........................41111483333338888888888888888888888888888888888888888888888888888888888888888888888888888888888888884448
..........................41111010000033333333333333333333333333333333333333333333333333333333333333333333334404444444444444444488
...........................477777777777777771777711771771171111117111171111111111111111111111111111111111111111111111111011111008
............................8717111717111111111111111111111111111111111111111111111111111111111111111110111111011011000110100008
.............................88111111111111111111111111111111111111111111111110111101111001110000001001010000000000000000444488
...............................8888100000000000000000000000000000000000000000000000040044044400040444040004040044444044448888
...................................88888888888888888888888888888888888888888888888888888888888888888888888888888888888888
`);

  const dial = layer(-36, -36, 73, `
....................................A
............................BBBBBBBBCABBBBBBA
.........................BBBDDDDDDDDEDDDDDDD9ABA
......................BBBDDDEEEDDDDDDDDDDDDEFCCGAAH
....................BBDDDEDDADDBBBBBBBBBBBDDADDFIIGAA
..................BBDDDEDDDDDDBADDDDDDDDDDDDDDBADD9C9AA
.................BCDEDDDDD88888IADDDDDDDDD88888IHDDDFDIH
...............BBDDDDDBDD88888889HDDDDDDD88888889HBDDF9IAA
..............BCDEDDBBBD888888888GHDDDBD888888888GHBBDDFDIA
.............BCCDDDBDDA88811111188JDDDA88811111188JKBBDDFIIH
............BCCDDBBDDDB88111111118JDDDA88111111118JKKKBBDDI9H
...........BCEDDBDDDDAC88111111118AJDAC88111111118AJKKKBBDDF9H
..........BCEDDBDDDDDDA81111111111JDDDA81111111111JKKKKKKBDDF9H
.........BCEDDBDDDDDDDB88111111118JDDDA88111111118JKKKKKKKBDDFGH
........BCCDDBDADDDDDDH9331111133HJDDDH9331111133HJKKKKKKAKBDDGGH
.......BICDDDDDDDAADDDDHB3333333JJDDDDDHB3333333JJKKKKDDDDDBHDDGGH
.......BCDDDD888889HDDDDHB88888JJDDDDDDDHB88888JJKKKKDD888889ADLBJ
......BCEDDD88888889HDDDDHJJAJJJDDDD0DDDDHJJAJJJKKKKDD88888889HDLGH
.....BICDCD888888888GHDDDDDDJD1111112101110MJNNNKKKBD888888888GHDGGH
.....BCDCC88811111188JDDDDDD11555555A55523700NNKKKKA88811111188JDLBJ
....BIEDCB88111111118JDDDD11555BBBABCBBBBA63704KKNKB88111111118JBDLGH
....BCDCAC88111111118HJDD155BBBDDDDDCDDDCGAAA534KKAC88111111118HJDDBJ
...BIICCMA81111111111JDD155BDDDDCCCC4II999CC9H334KKA81111111111JNBDBBH
...BCECBMA88111111118JD125BDDDD010016000049IIIH364KA88111111118JNBDLAJ
...BCDBMMA9331111133HJ12BBCDD116699996677704IIIAH74H9331111133HJNNBDAJ
..BIEDBMMMHB3333333JJ122BDDD16999666667777714IC9J774HB3333333JJNNNBDLBH
..ACEBBMMMMHB88888JJ132BCCD1699CCCCCCC777771149GGH774HB88888JJNNNKBKOHJ
..BCEBMMMMMDJJJAJJJD15BCCC1699CC336666677777114GGGH18KHJJAJJJNNNNNKBOHJ
.BIEMBMMMMMMMMDJDDD13BICC1696CC22366667777777118GGGH74EEKJKEENNNNNNBKLBH
.ACEMBMMMMADMDDDDDD15BCI0699632223336667777711108BBJ18EEKEKKENANKNKBKOHJ
.ACEMBMDDDDDAADDDD132BCC0996332252366666777771118BAJ114EEEEDDDDDBANBBOHJ
.ACEBMDD88888IHDDD02BIC169666322233666776777111108BBH08EKEDD888889HKBOHJ
.ACEBDD88888889HDD12BDC069666333333666667777711108AAJ48EEDD88888889HBOHJ
.ACEBD888888888GHD02ACC096666633336666776777711148AHJ48EBD888888888GHOHJ
.BDEA88811111188JD15BDC066666666666667677777114408AHJ48EA88811111188JOHJ
.ADEB88111111118JD15BDC067766666666667677777444448AHJ48EB88111111118JOAJ
AIEAC88111111118H03ACD47776766666666776777444444048AAJ08C88111111118AJOBJ
.ADFA81111111111JD05ADC047767666767777744444444448HHJ48EA81111111111JOAJ
.ADEA88111111118JD15ADC074477776674444444444444448AAJ08EA88111111118JOAJ
.ADEH9331111133HJD05ADC474444444444444444444444448AAJ08EH9331111133HJOBJ
.ADEBHB3333333JJDD05ACI014444444444444444444444048AAJ18EEHB3333333JJBOBJ
.ADEBMHB88888JJMMD02HII411444444444444444444444008ABJ08EEEHB88888JJKBOBJ
.ADFMBNHJJAJJJMDDD033AD90114444444444444444444408AAJ118EEEEHJJAJJJKBBOBJ
.ACFNBNMMMJMMMMMMDD06AI98114444444444444444444008BBJ08EEEEEEENJKKKKBEOBJ
.HIFNBNNMMNNMMMADDD46A9GG81144444444444444444008AABJ08EEEAEEEKNKKKKBEOAJ
..ADFBNNNMMMDDDDDBAD06HGGG811444444444444444008HAAJ08EDDDDDBANKKKKKBOBJ
..ACFBBNNNMDD88888IH467HG9B8011444444444444408HAAJ018DD88888IHKKKKBEOBJ
..HILNBNNMDD88888889H477AGAB80011444444440008HHAJ008DD88888889HKKKBEOBJ
...ADEBNNBD888888888GH47HJBBB880440004440088HHHJJ08BD888888888GHKKBOBJ
...ACFNBNA88811111188JD411HBBBG88888488888JHHHJ008EB88811111188JKBEOBJ
...A9IFBNA88111111118JDD411HBBBGGBAA8HAAHJJJHJ448EEB88111111118JKBOBBJ
....A9ENAC88111111118HJDD400JJJ9BAHAAHHHJJJJJ848EEAC88111111118HJEOAJ
....H9LNBA81111111111JDDDD48777JJJJJAJJJJJ88888KEEEA81111111111JBEOBJ
.....A9FNA88111111118JDDDDDM88610044J44448888KKKEEEA88111111118JKOAJ
.....H9GFH9331111133HJDDDDDMAM4888880888888NAKKEEEEH9331111133HJOBBJ
......HGLNHB3333333JJDDDDDDDDDBANNNM8NNNNDDDDDAAEEEEHB3333333JJKOAJ
.......A9LNHB88888JJDDDDDD88888IANNNNNNNDD888889HEEEFHB88888JJKOAJ
.......A9GFBJJJAJJJDDDDDD88888889HNNNNNDD88888889HEFFEHJJAJJJKOBBJ
........HGGFBBNJMMDDDDBD888888888GHMNNBD888888888GHEEFEFEJFBBOBAJ
.........HGFNBBMMMDDDDB88811111188JNNNB88811111188JEEEFEFFBBFOAJ
..........HGLNBBMMDDDDA88111111118JNNNB88111111118JFFEFFEBBFOAJ
...........HGLONBMDDDAC88111111118HJNAC88111111118HJFFFBBFOOAJ
............HBBLMBBDDDA81111111111JNNNA81111111111JEFFBBFOAAJ
.............HBBLMBBDDA88111111118JNNNA88111111118JEBBBFOAAJ
..............HAHLODBBH9331111133HJNNNA9331111133HJBBFOOHAJ
...............HJBBLDBBHB3333333JJNNNNNHB3333333JJBFFOHHJJ
.................HBALOODHB88888JJNNNNNNNHB88888JJFOOOHHJ
..................HJGBGLOJJJAJJJNNNNNNNNNHJJAJJJOOJJHJJ
....................HJ9BBLOOJNBBBBBBBBBBBBKKJOOOJJJJJ
......................HJJ9BBLOOOOOOONOOOOOOOOJJJJJJ
.........................HJJGAAHHHHHOHHHHHHJJJJJ
............................JJJJJJJJAJJJJJJJJ
....................................J
`);

  const handset = layer(22, 18, 128, `
..........................................1101110111111011111110100001111111111011101001000
....................................10111133333333333333333363633633333363333366363366666661010010
...............................11111311111111111111111111111111110110111101011111110101001101033670014
............................11131111133333333333333333333333333333333333333333333333333633363610111146014
.........................11111113332233333333333333333333333363336363666366333666666363663666633333661146014
.......................111112222333333333333333333333333333333333333333333333333333333333666666336366336043600
.....................1111222233333333333333333MMMMMMMMMMMMM3333MMMMMMMMMMMMMM3333333333333333336666636636610660
...................1111222222333MMMMMMMMMMMMMM2222222223333333333333333333333333333333333333333333366666333300604
.................1121222222333MMM222222222222222223333333333333333333333333333333333333333333333333333366633360664
................121152222333MMM222222222222223333333333333333333333333333333333333333333333333333333333336633334664
..............112155222332MMM222333333322333333333333333333333633336333363336633633333336333333333333333333663330664
.............12215222233MMM222333332222333333333333333333333363333333663336663666633366663363333333333333333663664660
............12215222233MM222333222223333333333333333333333333333333363363363363336636333336336663636363333336366664664
...........152152222332222333232233333333333333363333333336333663333336666363636633636663666333666666363363333666634664
..........12215222233222233333333333336333333336366313633333633366663366636366636666666663366666666666666666636366664634
.........1221522223322233333333363636663333311111111111111111111111111111111111111666666666666666666666666666663666686664
.........1512222663223333333363333666636611111111111111111111111111111111111111111188667666666666666666666666666666664668
........122022266323333336333666666666611111111111111111111111111111111111111111111114888677666666666776666666666666686664
.......12212236633333336666666666666661111111111111111111111111111111111111111111111111664886777677776767777666776666646664
.......15202366333333366666666666666111111111111111111111111111111111111111111111111111116638888677777777777777777667786668
......1221200000100000001110000466677778811111111111111111111111111111111111111111111111111363660000000001010000010047746664
......0511033366666666666666666700417883666663666336333366666663666666666666666666661111111110016366666666666666666770046678
.....10133366666666666666666766766704663666366666666666666666666666666666666666666666666666013336666666666666666666676670478
.....033333633633666666666666666766674666666666666666666666666667666666777667666667677666613333333366666666666666666666677464
....1023333333333366666666666666666678666666667888888888888888888888888888888888888888666302333333333333636366666666666677878
....0233333333333333636336366666666776466666678.......................................463123333333333333363363336666666667748
....023333333333333333333336666666667786666668.........................................430233333333333333333363366666666677864
....02301001001000010000000000000004778666678..........................................030230000000000000000000000000000477878
...010066666666666666666667766676661004866668..........................................001013666666666666666666666677667700448
...033366666666666666666777767777777667466678..........................................0133366666666667666767766767777777667478
..133366IIIIIIIIIIIII66666666666766767774778...........................................133363IIIIIIIIIIIII66666666667666777774
.1223333333333333333333333333333000046666878..........................................02333333333333333333333333333330000466664
.0551036333366666666666666666666676674423878..........................................05500363666636666666666666666666766704338
.0503333666666666666666666666677667777786878..........................................05133336666666666666666666666667677777468
02305525222222222222222222232332333333387648.........................................1231552222222222222222222222332233333338774
0305225522222222222222222222232222333333418..........................................0305522222222222222222222222222233333333878
0302333333336366666366666666666666667771818..........................................0302333333333633336366666666666666677777818
0604444444444444444444444444444444444444818..........................................0604444444444444444444444444444444444444818
4706666677777777777777711711711171111110808..........................................4706666777777777777771117771711111111110808
.441711111111100111100000000000000004044888...........................................04111111111111100010000000000000000000488
.014166666666666666666666666666666666648888...........................................01006666666666666666666666666666666668848
.414100000000000000000044400400044444448488...........................................41410100000000000000000004040444444444848
..41887111111111101000010000000000000884808............................................414871111010001000000100000000000008888
...4718888888888888888888888888888888008888.............................................87188888888888888888888888888888880088
....88811100000000000000000000000000888..................................................48811101000000000000000000000004888
.......88888888888888888888888888888........................................................88888888888888888888888888888
`);

  const brake = layer(105, 91, 31, `
.....0
.....0A1110
....13DDDBBA1110
...13BIDDDDDDDBAA1010
...1BCCPDDCCDDDDDDAABH1004
..1BCCPQPPPPPRI99DDDDDDAAAAH004
.1A9RRSQQSSSSQRRPPPTIIDDDCGJ218
063H99TSSSSSSSUUUUUSRARRPTHJ148
.066H99TTVVVVVVVVVVVDIAQVTHJ448
..436H9GGTVVWVWWVWWAI99JPTAJ008
...466H9GGTPRRRRRRRRHGJRRTBJ018
....477HGBBTTTTTTTTRRJTTTTBJ118
.....477HBBBBGBBAAATTTTTTTBJ118
......471HBBBBAHHHHHJJHABAAJ118
.......411HJJJJJJJJJJJJJJJJJ108
........01011104440004440111048
........48888888888148440100448
...................888888888888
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const p=pulse(t,5,25,31,63),a=3.98*(t<31?p*p:p);
    place(base);place(dial,88,88,a,0,0);place(handset);place(brake);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rotaryphone_hi;
},
function(){
const treasuretrail_hi = (() => {
  // 地中の宝を探知　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "3ab570 249459 124337 102636 a6e958 d5f97a 7bce43 50ae3c 1c714d 32883c 21643b 145041 10363a 0a1b2a 66d888 2b1228 43172c 64292b b65f31 9d4927 d78540 823224 e69a57 271226 ffffc2 ebffbc a5efa0 ffdc66 652d2b ce771e ffffe3 451d2b a3502a a95520 ffc438 863e29 eca02b fff29a 532136 843728 be592a fdbd62 ffd98b fff3c3 ef9b43 481929 c52633 ffffff ffaeb7 ff795b 9c1831 fc5046 9a4126 db7a2e 6f1232 420f2b 72302b c17136 f5bf71 ffe8ad e2984c e8363b 64beff 429dfb 2876df 2754be e6ffff 9fddff 263a95 bbf6ff 161441 2b3b60 101124 202c4b 171c37 394f75 202567 97a5c2 423858 526b90 23203b b3c8dd dbe7f2 708daf 777d9e 275c99 2683c6 8be4fc 63c9f2 edffff 9fc3dd e4faff 39a7e5 152248 213f74".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>|{}ÀÁÂÃÄÅÆ";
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

  const ground = layer(12, 71, 136, `
........999999999999999999999999999999A99999999999999999AA9A999A99A99AA9A9999A999999AAA9AAA999A9A99A99AAAAA99AAAAAA9AAAAAAA99A9A
.....999445555545455454555554454544544444444444444444444444444444444444444444444444444444444444444444644446644446646466466444667AAA
...895555555444444445444444444444444444444444444444444444444444444444444444444444444444444446446644444464466666664646646666444664462C
..89O55555555555555555555555555555555555555555555555555554444444444444444555555555555555555555555554444444444444444444446444446666662C
..89O55555555555557555555555555555545455544544544544454444444444544444444444444444444444444444444444444444444444555555555555556444663D
.8PA5555555555555577557555555545554445554544555454554454444444444444444444444444444444444444444444444444444444444444474444444444666730C
.8A55555544444444447777444744444444444444444444444444444444444444444444644444744444444446666666646666466666646666666677667666666666673D
.8PA5444466646644664774666776676666666666666666666666666666666666666666666666776676666666666666666666667667666677766767777776767767731D
8QQA44466666666666666666666777766666666666666766666666767667666676666666777776777776767777A77777777777777777777777777777777777777779301C
BEQ2667776777777776777777777777777777777777277777777777777777777777777777777777777777777777AAA9A9A99A77AA7A99AA99AAA2277779997999999301D
.BQE279977777977777999775597977AA9AAA99AAA39997777999999999999999999999999999999999999999999A66455555577774444466733999999999A99AAA311D
.BEEE3339AAAAAAAAAAAA999955AAA944444666793AAAAA77AAAAAAAAAAAAAAAAA2A2A2AAA2AAA2AAAAAAAA22A2A2277664444477667777AA322222222222222333118D
.B00E00023333333333326444445554464466677933333333333333333333333333333333333333333333333333333277676667799999AA33333333333333333811188D
..B0000001111111111112344444554444666677311111111111111111111111111111111111811111111111811181127777799A3333333888181888888888888888BD
..C18111111111111111181246444444466666731818188888811818888888888888888888888888888888888888888827779AA388888888888888888888B8B8BBBBBD
...CD888888888888888888823444444666667738888888888888888888B88888B8888B8888B8B8B8BBBB8BB8B8B88BBB2779A23BBBBBBBBBBBBBBBBBBBBBBBBBCBDD
.....CDC8BBBBBBBBBBBBBBBBB2464666666793BBCBBBCBCBBBBBCBBCCBBBCCCCCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCC277A3CCCCCCCCCCCCCCCCCCCCCCCCCDDD
......C0CDDDDDDDDDDDDDDDDDD23666777773DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD2993DDDDDDDDDDDDDDDDDDDDDDDDDCD
.......B00001001000100000000023777779300000000000000000E0E0000E00000000000000000000000000111100111113311888888888888B8BB8BBBBBBCDF
.......C0000111110000000000000023799300000000000000001000000000000000000000000000000000000111111111111118188888888888B88BBBBBBCDFF
.......GB0011111000100000000000E033300000000000000010DDDDDDDDD0010000000000000000001111111118111111111118888B888BBBBBBBBBBBCCCDFHF
.......HB011111111111111110000000000000000000000000DDIJIKKKIKICDDDDDD011001011111111DDDDDDDDDD011111118888BBDDDDDDDDDDDDDDDDDDLFGF
.......HCDDDDDDDDDDDDDDDDD00000000000000000000010DDIIIIIKIIKIJIIIIKJICDDDDDDDDDDDDDDIJJIIIKJJJDD1881188888DDJIJJIIIIKKJLLJJLJLGFGF
.......HJLMKKIKKKKKMMIKMKKCD0000000000000000100DDIIIKIKIKJIIKKKIIJIIIIKIIJJIIIIIIIIJJIKKIIIJLIJIDDD18888DDJIJIIJIIIJIIHGJJIJHLHFHF
.......HIHKKIIIKKKKIKKKIKKMMC000000000000110DDDJIIIJKIJLJIIKKIJJIIIIKKJIIIIIIIIIIJJIJJKIIJJJIKIIHKKDDDDDIJJJJIIJJJLJLLJJJJLHLLLFGF
.......HKLLIKIKKIMIJIIIIKIJIIC00000000011DDDIIJIKIJJLIJIIIIJIJJIIKIIJIJIKKKIJJLKJIKIIKJJJIJKJIHKKJJJLFLJJJIJJJJJHLJLJLLHLLLJLLGFGF
.......HIHKKIIKKIIIIMIKIIIIKJIC00000110DDJJLIIIKJJIIJJIJJIJJJJIIIIJJIILIKIJJJLIIJJJLJJJIIIILIJHLJJLLLFJJIJJJLLLJLJLJLLHLLJJLLHHFHF
.......GIHKIKIIKIIKIIILJIIKKKKIC0111DDDJJJJIHLKIIJJIKJJIJJJIJIJKKJIIIIJLJJJJIJJIJLJJIJHJJJJJIIFFFHHHGFIJJLLLLLLJJLHHLJLLLLLLHHHFHF
.......HIGIIIIKIIJIIIJIIKIJJJIIICDDDFFFIIIJJJLJJJJJJJJLLHIJIIIHHJJIIJIHHJJIJJJLJJIJJJLLJLJJJJJJJLFFFFFFLLLJJLJLHHLLJJLLHGHHLHLLFFF
.......GIGIJIIIIJJJJJKMMIJJIKKJJIJIJJKJJIJLLJJILJJLLIIJJIILJJLILLIJLJLLIIIJLLJJJJIJJJLJJIIIJJLJJIIJJLLLLJJIILLLLHLLLLHHLLLJLLHGFGF
.......GIHKKIIJJJJIJJIJJLIIIIIJJJJIIIIIJLLJJJJIJHLLJIJJJHLLJJJILLJLJNIIJJJLLJJJJJLHLJJIILLJJJJKIJJJLJHHLJJLLHHLJHLLHHHLLHLGHHHHFF
.......LIGKLJJJJKIJILLJJJJJIIJLIJIIILJLLJLIJIHLLJJIJJLHHJJIINNNNNNNNNNNNNNNNNLLHLLLKILJJLLJJJJJJHHLJLHJLLLLLLLHHGHGHHHHGGGFFFFFFF
.......HIHJHLJLJJLLLJJIJJJJJJIIJKLLJLIJJJJHHHLLJJLLHLLJJLNNNNNNNNNNNNNNNNNNNNNNNLJLHLHHHLLLJJLHLJJJJLLLHLJLLHHGLHHHHFHKKKKKHHGFFF
.......HGGGFJIHHGLJIJJJJLLJJIJJJJLLLKKJLLHLLLJLLLLLJLJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHLJJJLLLLJLLJLJJLHLLLLLHHHHHHGFFJGJIJLFHLLFFF
.......HJIHJGHKKKKKKLLHJJJJLJJJJJIJJJJHHHLLLLHGHHHLJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLHLLLLHLLJHHHJLLLLHHHHHHLLGFLJJLFFFLFGGGFGF
.......HIJLHKKJJJJJHFHLLJLLHLJJJJJLLLJLLJJLGFFFFFFFNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHLHLHLJLLLLLLLLGGHHHHLHGGGFLLLLLLHLFFFHGFFF
.......HKIIGIJJJLLLLFFFLLGGGLLILLLLLJLJLLLHFIIIJJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLLHHIJHJHLHHHHLLLHLLFFJLLLHHHLHGGGGFFGF
.......HIIHFLHGHLHHGFJIFFFFJJHLLHJJJJJLHLHFLIJIJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHLHLLHLHGHHHHLHGHGFFJLLLLLLLHLHHHHGGFHF
.......GIJGIFFFHHGGFFFIIIJJFFFLHLLLLHHLHFFJIIJINNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLHHHGGHHHLHHGGHGHFHHLLLHHLHHHJLHHHHFFF
.......HJJGIJIJFFFFJJIIIJIIIJIFFFFLHHLLFLLLLLJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGFGLHLLLHHGFHGGHFGGHHHHHLLHHHGHHHGGFFF
.......HIJHIJIJIIIIJIIKKKIKIIKIIIIGFFFFJJJIJINNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFJHHGFGGGGFFFFFLLLLHLLLLLLLHLHLLHHFGF
.......HIJHJJJJIIJJIIJJJJJJJJHILJJJLLLJJJLLJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFFFFFFFFFHGHHHHHHHHHHGHGGHGGGHGGFFFF
.......GJJHIIIIIIIJJIIJIIJJJJIIJJJJIJJIJIIJJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLLLHLLLLLLLLLLHKKKKKKKKGHHHGHHGFGF
.......GJLHIIKIJIILJIILLJJLLJJJLLLLHJJLLJJLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHGHGGHHGGHLLGKKKJJLJLLLFGGFGGFFFFF
.......GJJHIJJIJJJJIJJJIJIJJIIJJIIJJJIJJIINNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLJLLLLLLLLLHKKJIIIJJJJHFHHHGGGFGGF
.......GJJGJJJLLLHHHLLLLLHHJLJLJJJJJLJJLJJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHHHGHHHGGHGIJJLLHLLLHHGFHGGGFLGFF
.......HILHLLJJLJJLJJIJJJJJIJIJLJJHHLLLIILNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNJLLLLLHLLLLHJJLLLHLHHHGGFFGGFGFFF
......HJJJGLLLLLLLLJJLJJJJJJILHKKKKKGJJHLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGHHHHHHHHGFLHHLLHHHHHHFFGFGFGGF
.......HIJJFJJLLLLLLLLLJJLLJHKKKJJJLFLIIJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGHGGGFGGGGGFFFHGGHGGFFHGGFGGGGF
.......GLLJJGJJJIJLLJJJJJJHKKJLLJLLHFLLLLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHGHGLHGGHHHHHHFFFGFFGGFFFGGGFF
.......HJJIJJFLLLHLLLLLJLLHJJJLJJLHLLFHHLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGGFFGGGGGGHGGGGGHFHHGGFFGGGGGF
.......HLLJLLLFLLLLLLLLJLJFJJLLLJLJLLFLLJNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHLLHHHHHHGHHHHGGGGGGGFGFFGGGHFF
.......GLHLLJJIGLLGLLLHLLLLFFHGHHHHGGFFHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGGHGGGFGGFGFFFFFFFFFFFGGHGGGF
........GJLLJJLLFLLLLJLJJJLLJFFFLHHFFLLLLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHHHHGGGFFFFFFFFHGGGGFGGGHGGFF
........HLLLJLJJJGHLLHLLLLHHLHLHFFFHHGGHHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFFFGFFFFHHGHHHHKKKKKGGHGFFFGFF
........FHHHLJLJLJFLJJJLJLJLHHHLLLLLHLLLLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGFGFFFHGGGHHHLGJIJJFGFGFGGFFF
.........GLLLLJLLLLFHKKKKKGHGGGGHHHGHLLGHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGFFFGHGHHHGGGGGGFFHFGFFGFHGFF
.........HLLLLLLLJLLFJJJLFLHHLHHHHHLHLLHHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFFFHHHHGHHGGGHHGGGFFFHGGFFFF
.........GHHLLJLLLHHLFFFHFGGHHHLHHLHHLHHLLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFFHLHHHHGGGHHLGHGGGFHGHFFFFFF
..........GJLJJJJHLHLLFHFFFGGFGGGGGGGGGGHHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGHLHGHHGGHHHHFFFGGGGFFFFFGFF
..........FHHHHHLJJLJLLFFFFFFFFFFFFFFFFFFHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGJHGHLJLGHGGGGHHHFFFGGGFGF
...........FHHGHLLLHHLLJJJLHHHLLLJHLHHHHHHFNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHLLHGLHHGGGGGHGGGFFGGGFFFFFF
...........GLHHLLLHLLHHJHLHHLLHHJJLHHLHLLHHHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGGHHLGHGGGGGLHGGFGGGGGFFFFF
............GHGGLLLHLHHLHHLLLLLHHHHGHLGHKKKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHLHGGHKKKKKKGGFGGHGGFFFFFFF
.............GHHHLLLLHLHLJLHHHGHLLHJLHKKIIJJFNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHHHGHKKJJLJILFFGGGGGGFFFGFF
..............FLHHHHHHLLLHHHHHHHHHGHGGLLLLLHFHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGFGGHLLLLHLLGFGGFGFFFGFFFFF
...............FGLLHHHHGGHLLLHLHHHHLHFFFLLLLFHHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGGGGGFJLLJLJLHFFGFFGGGGGFFF
................GLHHHGHGLHLHHHHHHHHHHGGGFFFFFFGGNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNFGGHHGGFFFFLHHHFFFGGGGGFFFF
.................FHHGHHHHHHGGGGGLLHHGGHHLHHHGGGHLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGHHGGGGFGGHFFFFFFGGGFFFFFF
..................FLHGLHGHGGHHHHHGGHHHJHGHGGGHHHGGFNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGHGGFGFFGGGGGGGFGGGGFFFFFFFF
...................FFGFGGGLHHHHGGGGGGHGGGHHHGHGGGGGHNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHGGFGGGGGGGGFFFGHGFFFFFFFFFF
.....................FFLGHHHGHGHHHHHGGGGGHGGGFGHHGHHFFNNNNNNNNNNNNNNNNNNNNNNNNNNNNNGGGFFFGGHHGFFGGFGHGFFFFFFGFF
.......................FFGGGHGHHGGGGGHHHHGGGHHHHHGFFGGHHHNNNNNNNNNNNNNNNNNNNNNNNGGGGFGFFGGFFGFFGGGGFGFFGFFGFF
.........................FFLGGFGGGGHHHGFGFGGHGGFGGHGHGGGFGGHNNNNNNNNNNNNNNNNNGGGGFFFFFFGFGFGGGGGFFFGGGFFFFF
...........................FFFFHGGGGGFFFGGGFFFFFFFFGFFFGGGFGFFFFFFFFNFFFFFFGFFFFFFFFFFFFFFFFFGFFFFFFFFFFF
...............................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF
`);

  const treasure = layer(52, 88, 59, `
.....................UUUUUUUUU
...............UUUUUU.......X
.............UUU..TTXTTTTTTXbTTXXTTTXTX
...........UUU.TTTUUUUUUbbbbVbbbRRYYYYaTXX
..........UUTTTbbUSSSSSSSVVSWVVVSSVSVVVaaaXXd
.........UUTbbbSSSwwwwwyyywyyyyyyyyyyyvVVNaRYXd
.........URRRSSyyyvvvvvvvvvvvvvWvWWWWWWvvWVNYYadS
......TTTUURVWWWWWWWWWWWWWWWWWZWWWWZZZZZZZSSNaacXXXS
.....TUUXYUUYNNZSSZSSSSSSSSSSSSSSSSSSSVVVVNNaaTTcRYXV
....TUURaXYUYYYNNNVNNNNNNNNNVNNNNNNNNNNNNNXaaaTcTaYRXSS
...TUURTTXaaYYYYRRNNNNNNNNNNSNNNNNNNNNNTTXXaaTTcTaYRYdN
..TbURTTcSdcYaaYYRbUbbRYYYYYNYYYaaaTTXXXXXXTTccVdaYYYadV
..TURTTcZSNNdccYYYbUUbRYYYYYYYaYaaTTXXXXXXcccNNNNdYYaTcWV
.TbbaTcZSN....XdccbbbRRYaYaYYaaaaTTXXXdccccN.....VdYaaadN
.XURacZSN....eeqeedcccccccccaccccccccccqeqqeq.....VXaaTcWV
.TUYacSN....eiffffgghhhhggfgcffffirrrerrrriiru.....daaTcZN
TbbacZSN....qiiiiifghhhgfffffiiiirreeeeeeerrrj.....VXRaTdN
XURacZN.....qiiiiiifghgffiiiSiirrreeqqqqeqrrrj......XbaXcZV
TURacZN...TTTujjjjjjjjjjjjjjXSjjjjjjjjjjjjjjjXd.....XbTdcSN
TURacZN..TbTRYRRRRbRRRbRRRRZXXSRYYYYYYYYaYaaaXTd....XbTdcVN
XUYTcZV.TbTRRRUUUbbbbbbbRRZTobXSYRYYYYYYYaYaaTdYd...XRTXcVN
XbaTcZN.TTRRRUUUbbbUUUUbbZTUooadVRRYYYYYYYaaaaTdd...XRXdcVN
dRaacZVTTRYUUUbRbUUUUUUbZTUmnpoTdSRYYYYYYYYaaaaTXd..XRXXcVN
VXRYYdTTRYUUURRbbUUUUUUZTUkmnpnoadSVYYYYYYaYaaaTTddXRYXcVVN
.XRYadTYYYUURRRbbUUUUUZTUkmmmnppsRXdVYYYYYYaaaaaTTdXbTXcVN
.XYYaaTRYUURRRRbbbUUUZTUklmmmnpppoUYdVYYYYYaaaaaTTcdYXXcVN
.SXYaTYYUURRRRRRbbbbZTUkllmmmmnnppsYadVYYYaaaaaaTTTdXdcVSN
..dYTXYYUUXRRRRRRRbZTUkllmmmmnnpppzsaadVYaaYaaXaTTXcdXcVN
..VdTTRYTTRXdRRRRRZTUkllmmmmnnppppzzsaadVYaaTTRXdTXcdcVSN
...VdTRYXURYcRRRRZTUkmmmmmmnnppppppzzotTdcNaTURYdTXcdVVN
....STYXRRYYacRRZTUknnnnnnnnnpppppzootXdcNYXRRYYacXccNN
....XYYYXYYacRRZTUoppnnnnnnpnppppooootdccNaaXYYacTTXcNN
....XXYYdcTccRSXdRRoppppnnpppppooooootccNaaadcTccTXcc
....XXYYYYcYYRYRVdYasppppppppppoooootddcNaaaaacTTTXcc
....XXYYYYYYYYYYYVdaasppppppppooooootcccaaaaaaTTTTXcc
.....XaYYYYYYYYYRYVdaaspppppppooooootcVNaaaaaaTTTuTcc
.....XaYaYYYYYYYYYYVdaTspzzpzooooktccNNNaaaaaTTqqTTc
.....XXaaYYYYYYYYYYYVdTTszzzzookktccNNaaaaaTeqerjTcc
.....dXaaaqYYYYYYYYYYVdTaszzzzkttccNNaaaeqqeffrjaTcc
......XdaaYquYYYYYYYYYVdaYskkktddcNNqqqqiiriirejTcTc
......XYdaaaqqbqqqYYYYYVdYYsttddcNNqiirrrrreiejTcTc
.......XYdaaabbbbfqqeeqqVdaaXddcNffirrrebeeqrjTcaTc
.......dYYdaaaubbbbhhhhhhVdTddcNiiiirrbbbbeqrjcaTc
........dYYdTaaubbbbbhhggfVdccNiiirrbbbbbeqjjcXTc
.........dYYdTTauifbbbbbbbiNNNibbbbbbbeqqqjXcXdac
..........dYadcTTuiffgbbbbbbbbbbbbbbeqqqjjccXXcc
...........dcYYdccujjjjjjjjjjjjjjjjjjjjjccXXXc
.............dcRRbdccTXXXXXXTXXXXTTTcccddddcc
.............TYdcccccdccccccTccccccccccccccc
............ZXaYYYYYRbUbRYYYcYaaaTTTXTTaaTTcV
............SvdYaaaYYbbRYYYaaaaTTXXXXXXTTTcZN
.............SvdccccccccccccccccccccccccccZN
.............VWWvvvvwxwyyvvvvvWWWZZSSSSSWZZN
..............VNvWWvywwyvWWWWWWZZZSSVSSSZNN
................NNNNNNNNNNNNNNNNNNNNNNNNN
`);

  const scanner = layer(-32, 10, 65, `
............]]]]]]%]]]%
.........]]]//((//////(%%@
........]Â//:::::;;+--*/(<@
.......]</+;::));+++-***-&,@
.......]Â/;+)));;;++****-[_!
.......]/++))::;;;+--*//-*&!
......]</++);::;+++-**//-*[_@
......]<(++);::;;+++*///*/[_!
......%</++);::;;++-*///*/[]!
......]</++);::;++--////-*[]!
......%<(+-);::+++-*////*/[]!
......]<(+-);::;++-*////*/[]!
......]<(+-);::;++--*///*/[]!
......%<(+-);::+++-*////*/[]!
......%,(+-)+::++--*/(/(*/[]!
......%<(--);::++--*/(//*/[]!
......%</+-)+:;+---*/(/(*/[]!
......%<(--)+:;+---*//(/*/[]!
......],(--)+:;----*/(((*/[]!
......%,(--)+:;---**/(((*/[%!@
......@,,(--+:;---**/(((/[_]!_@
.......%,&**+:;----*/((&/[]!?=,@
.......%,,&[+;+-***/((([[_]!?#,@
.......@,,,<&[[[[[[[[[[%%_]!~^=<@
........@__,ÂÂ<,,,,_]]%@%]!?^^~=,@
.........!!!Â<,_____]%%!!!ll^~~?=_@
............@!!!!!!!!!!>>?lll~???=_@
.................@,___=>?~~ll~?|>#__@
..................@_{llllllllllllllll{|{{{|
................{lllllllllll}}}À}}}l}}}ÀÀÀÀ{|||
............{{llllll}}}}}}}}}}À}}ÀÀÀÀÀÀÀÀÀÀÀÀÀÄ|{|Æ
..........{lllll}}}}}}}}}}}}}}}}À}ÀÀÀÀÀÀÀÀÀÀÀÀÄÀÀÀÄ||
........{lllll}}}})))))))}))}}}}}}}À}}}ÀÀÀÀÀÀÀÀÀÄÄÄÄÄ|Æ
......{{lll}}}}))))ÁÁÁÁÁ)))))}}}%}}}}À}ÀÀÀÀÀÀÀÀÀÄÄÄÄÄÄ{||
.....{llll}}})})))ÁÁÁÁ]]]]]]]]]]Â%]]%]]%%%%ÀÀÀÀÀÀÄÄÄÄÄÄ{{Æ(
....{lll}}}}}}}))]]]]]ÃÃÃÃÃÃÃÃÃÃ%ÃÃÃÂÂÂÂÂÂ,%%]]@ÀÀÄÄÄÄÄ{{{Æ&
...{lllÀ}}}}}}}]]ÂÃÃÃÃ%%%%%%%%%%,%%%%%%%%%@ÃÃÃÃ<%%ÀÄÄÄÄÄ{{{Æ&
..{}ÀlÀ}À}}}]]]ÂÃÃ%%]%<<,<,,,,<,,,,,,,,,,,_%%%@ÂÂ,%%%ÄÄ{Ä{{|Æ&
..{ÀÀÀÀÀ}À}]<ÃÃ%%]<<<<,,,,,,,,,,,,,,,,,,,__,,,_%%@ÂÂ_@ÄÄÄ{{|Å*&
.({ÀÀÀÀ}}}]ÂÂ]%<<<<<<,<,,<,,,,,,,,,,,,,,,,,,,,,,,,@@__@Ä{{{|Å**&
.|ÄÀÀÀÀ}À]ÂÂ%<<<<<<<<<<<<,<<,,,<,,,,,,,,,,,,,,,,_,,_@_]@{{{{{Å/[
./|ÀÀÀÀÀ]<Â%<<<<<<<<<<<,<<<,,,,<,,,,,,,,,,,,,,,,,,___!]]@{{|Å*/[
(-|ÀÀÀÀÀ]ÃÂ%Â<<<<<<<<<<<,,<<<,,<,,,,,,,,,,,,,,,,,,,__!%]!{|{Å*//[
./|ÄÀÄÀ%<Â%<,,,,,,,,,,,,,,,,,,,,,,,,,,,,_____________]!%]!Ä{Å*/[
.(-ÆÄÀÀÄ%<<%,,,,,,,__,,___________________]___]__]_]]!%%!Ä{Å///[
%&--ÆÄÄÄ@<,@,,,________________________]]]_]]]]]]]]]]!%%!{Å**//[!
.%&--ÆÄÄÄ@,,!________________]]]]]]]]]]]]]]]]]]]]]%%!%%!{Å**//[!
.],&*-ÆÅÄ{@,_!!_]]]_]]]]]]]]]]]]]]]]]]]]%%%]]%%%%%!!%%!ÅÅ***/[]!
.%,,&---ÆÅÄ@_]]@!!]%%%]]]%%]%]%]%%%%%%%%%%%@@%%!!!%%%!Å(***/[]]!
..@,,&-*--ÆÅ@!!_%%!!!!%@@@@@@@@@%@@@@@@@@@@!!!!@@%!!!(((*//[]]!
...@_,&[-*--ÆÅÅ@!]@!@@!!!!!!!!!!@!!!!!!!!!!!!@@%!!Å((((&-[[]]!
....@,,,&--**-++Æ@!!!!_]]]]]%%%%!@@@@@@@!!!!!!!!((((((---__]!
.....@,_,------+;;:;ÆÅ@!!!!!!!!!%!!!!!!!!!!/((((((((----_]]!
......@!,_,-----;;;;;;++-------Å!*---****///((&&(-----%%]!!
........@!,__--------;+---******-*****////((--------%%%!!
..........@!!<,,Â------------[[[*[[[------------%@@%!!!
.............@!!Â<ÂÂÂ-----------------------%%%@@!!!
................!!!!!Â<,,,____,_,______]]]%%!!!!!
.....................!!!!!!!!!!!_!!!!!!!!!!!
................................!
`);

  const lamp0 = layer(-6, -6, 13, `
......]
...]]](%%%
..]/((-((&@
.](+~~~-*/&@
.](~~~~~*/[!
.](-~~~**/[!
%&*---***/([!
.%&-*****([!
.](****//([!
.@[////((&[!
..@[[[([[[!
...@!![!!!
......!
`);

  const lamp1 = layer(-6, -6, 13, `
......]
...]]]A%%%
..]9994A9A@
.]95bbb4472@
.]9bbbbb673!
.]95bbb6673!
%A6444466693!
.%A46466693!
.]966666793!
.@2777799A3!
..@3339333!
...@!!3!!!
......!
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
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {sin, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const u=round(13*sin(t*pi/36)),x=80+round(33*u/13),d=abs(u);
    place(ground);place(treasure);place(scanner,x);
    for(let i=0;i<3;i++)place(d<=9-3*i?lamp1:lamp0,x+13*(i-1),53);
    if(d<=3){
     glint(65,111,12-2*d);glint(95,124,9-2*d);glint(65,111,4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return treasuretrail_hi;
},
function(){
const linkpreview_hi = (() => {
  // リンクのプレビュー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "2754be 263a95 2683c6 275c99 202567 9fddff bbf6ff 8be4fc 63c9f2 213f74 429dfb e6ffff edffff 2b3b60 152248 64beff 161441 171c37 101124 39a7e5 2876df 202c4b 9fc3dd 526b90 394f75 777d9e f8fcff 5d597d 23203b 708daf 423858 b3c8dd 97a5c2 dbe7f2 a4afd1 c2d3e9 8984a6 ffffff e0ecfc 635476 f4fffa 5e2c94 7c3ec0 422162 b479f7 9458e5 5833a4 3e3652 c52633 9c1831 ff795b 6f1232 25163f fc5046 8251c9 e8363b 420f2b ce771e a95520 843728 e4faff ffc438 fff29a ffdc66 eca02b ffe8b8 ffffe3 532136 b677e4 ffaeb7 eb87c3 ce9bff ff9e92 ffaa85 ffcd91".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@";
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

  const link = layer(26, 93, 108, `
.......0000000000000000000000010000100000100000001000100010001010101010010010001100011111100011011111
....0002222222222222222222222222222222232322222223232222232332222232223222322332333233223333323233233114
...0522666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666777839A4
..0B26C666666766666766677777666677677776777777777777777777777777777777777777777777777777777777777788778954
.D0B2C6666666666666666666766766667766676777667777776777777777777777777777777777777777777777777777777878EFGH
.D036666777777777777777777777777777777777777777777777777787777788778877888888888888888888888888888888888EGI
.15F377778888888888888888888888888888888888888888888888888888J88888J8JJ8J8JJJJJJ8JJ8JJJJJJJJJJJJJJJJJJ2EAKG
LM1F98J8888J88JJJ8JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ2JJJJJ2J2JJ2J222222J2222222222E0GNI
.L1KA9EJ223222223333233322333333233333333333333333333333333333333333333333333333333333333333339933939EE01GI
.L1K0K888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888EE1114GI
.HN40000K00000000000000000000000000000000000000000000000000011010110010111011100111111111110111111111141GDI
..HO4GG8888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888880GGGLI
...HODD4GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGLLLI
....HIIDLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLHHHLHLLHLLHHHLLHHLLHHHHHHHLLHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIII
.......HIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII
`);

  const card = layer(13, 10, 134, `
.............PPPPPPPPPPPPPPPRPPPPPPRPPPPPPRPPPRPPPPPPPPPPPPPPPPPPPPPPPPPRRPPPPPPRPPRPPPPPRPPPRPRRRPRPPRPPPRRPRRRRRPRPRPRR
.........PPPPYYYZZZYZYYZZYYYYYZYYYYYYYYYYYZYYYZYZYZZZYYZYYYZZYYYYYYYYYZZYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYaPRRU
.......PPZZYZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQQbbQbbbbbQQQQQQQbQbbQQQQbQQQbQbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcYYYaRR
......PYZbbbbbbbbbbQQQQbbbbbbQbbQbbQbQbbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcQQQQccQQQQcYaU
.....PZbbbbbbbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcQQccccaU
....WYbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQQQQQQQccdU
...PeYbbbQbbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQbbbbQQQQccdVU
...PZbbbQbbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQbbbQQccQaU
..PeYbbbbbQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcQcdWU
.DPeYbbbbQQQQQQQPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRPPPPPPRRRRRRPRRPRRPRRRUQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQccdWSH
.DPeYbbbQQQQQPPPeeeeeeeeebbbbbbbbbbbbebeeeeeeeeeeeXXVXVVVVVVVVVVVVXXXVRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQccdWSI
.DPYbbbQQQQQPXXeXfgfffgfffffffgffgfgffffffffffffffffffffffffffffffffhVXVWUQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcQQdSI
.PeYbbbQQQQQRXXgfiiiiiiiiiiiiiiiiiiiiiijijiiiiiijjjjijjjjjjjjjjjjjjjgfhVWSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdVU
.PbYbbbQQQQQPXkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHkkkkkkkkkkkkkkkkPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdVS
DPeYbbQQQQQPXXkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHkkkkkkkkkkkkkkkkWWUQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSH
DPbYbbQQQQQPXgkkkkkkkkkkQkkkkkkkkkkkkkkkkkbkkkkkkkkkkkmHnkkkkkkkkkkkkkkkhPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdVSI
LRbYbbQQQQQPXfkkkkkkkkkkQkkkkkkkkkkkkkkkkkkkkkkkkkkkkmooopkkkkkkkkkkkkkkqPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdVSI
DPbYbbQQQQQRXfkkkkkkkkkQbQkkkkkkkkkkkkkkkkkkkkkkkkkmooooooopkkkkkkkkkkkkqPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdXSI
DPbYbbQQQQQPXfkkkkkbkkkkQkkkkkkkkkkkkkkkkkkkkkkkkkoooorrrroopkkkkkkkkkkkqPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclXSI
DPbYbbQQQQQRXfssssssssssQsssssssssssssssssssssssnoorrrrrrttttppsssssssssqPSQQQQQQQQQQQQQDDLDDDLLLDDDLDDDLLDDLLDLLLLLHQQQQQQQQQQQQcleSI
LPbYbbQQQQQRXfssssssssssssssssssssssssssssssssspuuuuuuuuuuuuuuuussssssssqPSQQQQQQQQQQDDTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTLLLQQQQQQQQQcleSI
LRbYbbQQQQQPXfsssssssssssssssssbsssssssssssssssssDDDvvvvwxLLHsssssssssssqPSQQQQQQQQQDMMMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTNOHQQQQQQQQcleSI
LRbYbbQQQQQPXfsssssssssssssssssssssssssssssssssssDyvz++-z*xNIsssssssssssqPSQQQQQQQQQDMTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDNOIQQQQQQQQcdXSI
LRbYbbQQQQQPXfsssssssssss////////////////////////DMv::::z*;DIssssssbssssqPSQQQQQQQQQDMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOIQQQQQQQQcdXSI
DPbYbbQQQQQRXf(((((((((((((((//////bbbbbbbbbbbbbbLMwzzzzzv;DI(((((((((((qPSQQQQQQQQDMMTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDNNNHQQQQQQQcdVSI
DPbYbbQQQQQRVf((((((((((((((((((/////////////////LMx****vv;LIH((((((((((qPSQQQQQQQQLMTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDONNOIQQQQQQQclVSI
LRbYbbQQQQQRXf((((((((((((((((+((((((((((((((((((LNDx;;;;;LLII((b(((((((qPSQQQQQQQQHTTTTTNNNNNNNNNNNNNNNNNOOOONOOOOOOOOODIQQQQQQQclVSI
LRbYbbQQQQQPXf((((((((((((+++++++++(((((((((((((DHIIIIIIIIIIILH(((((((((qPSQQQQQQQQQLTNNNNNNNOOONOOOOOOOOOOOOOOOOOOOOOODIQQQQQQQQclWSI
LPeYbbQQQQQRXf((((()((((v++++++++++)w(((((((((((LTNNNNNNNNOOOOI(((((((((qPSQQQQQQQQQLNNOOOOOOOOOOOOOOOODDDDDDDDDDDDDDDDLIQQQQQQQQclWSI
LPbYbbQQQQQPXf)))))))))))))))))))))))))[[[[[[[[[HIIIIIIIIIIIIII[[[[[[[[[qPSQQQQQQQQQHODDDODDDDDDDDDDDDDDDLDLDLDDLDLLLLLLIQQQQQQQQQdWSI
DReYbbQQQQQRXf))))))))))))))))))))))++w[[[[[[[[[[LMYbbbbQQcdOH[[[[[[[[[[qPSQQQQQQQQQQHIIDLLLHLLHLLHHHHLHHHHHHHHHHHHHHIIIQQQQQQQQQclWSI
DReYbbQQQQQPXf[[[[[[[[+++++++++++++++++[[[[[[[[[DMYbbbbbQQQcaOH[[[[[[[[[qPSQQQQQQQQQQQQQHIIIIIIIIIIIIIIIIIIIIIIIIIIIIQQQQQQQQQQQQclVSI
LReYbbQQQQQRXf[[[[[[[*+++++++++++++++++x[[[[[[[[LMYbbbbbQQQcdDI[[[[[[[[[qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
LPeYbbQQQQQPXf[[[[[[[v+++++++++++++++++x[[[[[[[[LMYbbbbbQQcZlDI[[[[[[[[[qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
LPeYbbQQQQQRVf]]]]]]]]]++++++++++++++++x!!!!!!!!LMYbbbbbQQQZlDI!!!!!!!!!qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
DPeYbbQQQQQPXf]]]]]]]]]]]]]+++++++++++++!!!!!!!!DmmmmmmmmmnnmpI)!!!!!!!!qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
LReYbbQQQQQRVf]]]]]]]]]]]]]]]]+++++++++*;!!!!!!LTno%ooooooooruDH))))))))qRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
DPeYbbQQQQQPVf!!!!!!!v+++++++++++++++++;!!!!!!!LTn%oooooororruDI))))))))qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcdWSI
DPeYbbQQQQQPVf!!!!!!!v+++++++++++++++++;!!!!!!!DTnrrrrrrrrrttuLI!!!!!!!!qPSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQclWSI
DPeYbbQQQQQRVf@@@@g@@v+++++++++++++++++;@@@@@@@LTpuuuuuuuuuuuuLI@@@@@@@@qRSQQQQQQQQQQQQPPPPPPPPPPRRPRPPPPRPRUQQQQQQQQQQQQQQQQQQQcclWSI
LReYbbQQQQQRVf@@gggg@w-+++++++++++++++v;@@@@@@@LYbQQQQQQcccZZYdI@@@@@@@@qRSQQQQQQQQQQPPeXXXeXXXXXXXXXXXXXXXXVRUQQQQQQQQQQQQQQQQQcclWSI
LPXYbbQQQQQRVfggggggg@v-+++++++++++++v;@@@@@@@LTabQQQQQQQccZZYlLH@@@@@@@qPSQQQQQQQQQPeeXXXXXXXXXXXXXXXXXXXXXXVVUQQQQQQQQQQQQQQQQcclWSI
LRXYbbQQQQQRVhgggggggggz-+++++++++++**;@@@@@@@LTaccccccccZZZYalLI@@@@@@@qRSQQQQQQQQQPeeeeeeeXXeeXXXXXXXXXXXXXXVSQQQQQQQQQQQQQQQQcclPSI
LPXYbbQQQQQRVfgggggggggggz+++++++++v*;11111111LTddlllllllllllllLI111114@qPSQQQQQQQQReeeeXXeXXXXXXXXXXXXXXXXVVVVVUQQQQQQQQQQQQQQQcclPSI
LRXYbbQQQQQRVf0FAFAFFAAAxx****+****;;AAAAAAAAALNOOONOONOOOODDDLHILAKAKKGqRSQQQQQQQQUXXXXXXXXVVVVVVVVVVVVVVVVVVVWSQQQQQQQQQQQQQQQcZlPSI
DRVYbbQQQQQRVf1FFAAFAAF------------AA7777777AAHIIIIIIIIIIIIIIIIIIOHKKK0GqPSQQQQQQQQQRVXVVVVVVWVVVWVVWWWWWWWWWWPSQQQQQQQQQQQQQQQQcZdRSI
LRVYbbQQQQQRVf1FFFFFAFFAFAFFAFxAAAbAAFAAAAAAADDDDMMMMMMMMTTTfNTNNOOHKK0GqRSQQQQQQQQQRWWWWWWWWWWWWWPWPPPPPPPPPRPSQQQQQQQQQQQQQQQQcZlRSI
LRVYbQQQQQQPVf15FFFFFFFFFFFFFFFAFFFAAFAAAAAAALMMMMMMMMTTTTTfffffOOODHK0GqRSQQQQQQQQQQUSPPRRRRRRRRRRRRRRRRRRRUSSQQQQQQQQQQQQQQQQQcZlRSI
DPVabbQQQQQRVf1777777FFFFFF----------AAAAAFADMTMMTTfMTTTTfffffffffffDH0GqPSQQQQQQQQQQQQSSSSSSSSSSSSSSSSSSSSSSQQQQQQQQQQQQQQQQQQQcZlRSI
LRVabQQQQQQRVf1FFFbAAAAAAAAAAAAAAAAAAAAAAAADMTTMTMffffffffffffffffffffffqRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcZlRSI
LRVYbQQQQQQRVf1FAAAAKAAAKKKK----KKKKKKKKKKDTTTTTfffffffffffffbffffffffffHRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQcZlRSI
LRVYbQQQQQQRVf1AAAKKKKKKKKKKKKKKK777777777DTTTffffffffffffffffffffffffffIRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZlRSI
LPVabQQQQQQRWh4AKK000000K0000000000000000DTTTfffffffffffffffffffffffffffIRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZYlUSI
LRWYQQQQQQQUWW10000011011100101111177771DTNfffffffffffNNNNONNOOOODDDLLLHIRSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZYlRSI
LRVYQQQQQQQQRV4177777777777777777444444DNffffffffffffNNNNNNOOOOOODDDLLHHISQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZYlUSI
LRVaccQQQQQQRWWGGGGGGGGGGGGGGGGGGGGGGGLIIIIIIIIIIIIIIIINOOOOODDDDLLLLHHHISQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZYlRSI
LRWacccQQQQQUWPWWhqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqIIIIIIIIIIIIIIIIIISQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYYYlRSI
LUWWYQcQQQQQQUSSWWWPWWWWVVXXeeeeXVVVWWWWWWWWWWWWPPPPPRRRUUUURRRRRUPPPPSSSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYYlRRSI
LMRVYQcQQQQQQQQQUSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYYlUSHI
HNRVacccQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYYYlUSII
.LRXaZcZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYaalPSI
.LUXVaZZZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQYYalPPSI
.LyRVaZZZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQQQQQQQQQQQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaalPSHI
.LTUVVaZYYZYYYQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaaaaadalPPSII
.HNOUVVddYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYaYYYYQQQQQQQQQQQQQQQQQQQQQQQYaYaaaYaaaaaYaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadaddllPRSIII
..HONUVWWddddYYaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQQQQQQQQQQQQQQQQQQQaaadaaaaaaadadadaaddadddaddadddddaadddddddddllllPPRSIII
...LNNUVWWWWWdddllllldlddllllllldlllddllllllllllllllldlllQQQQQQQQQQQQQQQQQQQlllllllllllllllllllllllllllllllllllllllllllllPPPPRPSIII
...HNOOUSWWPPWWWWWWWWWWWWWWWWPPPWWWWPPWWWWPPPWWWPPPPPWPPPPQQQQQQQQQQQQQQQQQPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRRRSSIIII
....HODDOUSSSWPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPQQQQQQQQQQQQQQQQQPRRPRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSSSHIIII
.....HIOODDLDUSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQQQQQQQQQQQQQQQSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSHHHHIIII
.......HOLLLLDLLLHHHHHHHHHHHHLLLLLDDDDDDDDOODODDDDDDLLLLLLLLQQQQQQQQQQQQQLLLHHHHHHHHHHHHHHHHHHHLLLLLDDDDDDDDDDDDDLLLLLHHHIIIIII
........HIIIIDLHHHHIIIIIIHHHHHHLLLLLDDDDDDDDDDDLLLLLLLLLHHHHHQQQQQQQQQQQHHHHHHHHIIIIIIIIIIHHHHHHLLLLLLLDDDDLLLLLLLHHHHHIIIIIII
.............HIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIQQQQQQQQQIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII
..........................................................LTUVQQQQQQQQQRUSLHI
..........................................................HTNUWQQQQQQQRUSLHI
...........................................................HONRWQQQQQRUSLHI
............................................................LNUPPQQQRUUSLHI
............................................................HNOUWXWRUUSLHI
.............................................................HDORVRUUSLHI
..............................................................LOUSSSSHHI
..............................................................HONODDLHI
...............................................................LNDLHHI
...............................................................HIIIII
`);

  const hand = layer(46, 81, 74, `
.............................D
.........................DLDDMDDLL
........................DMyMyMPyMTLL
.......................DMMMPPPYPRTMTH
.......................DMMPYYZbYaUTTH
......................DMMPZbbbbbQaRTTH
......................LMPZbbbbbbQdXUTH
......................DMRYbbbbbbbbaSTTL
.....................DMMPYbbbbbbbbdUTNI
.....................DMPeYbbbbbbbbdXUNI
.....................DMReYbbbbbbbbdXSNI
.....................DMPZbbbbbbbbbdVSNH
.....................LMRYbbbbbbbbbbaUNI
.....................LMRYbbbbbbbbbQdSNI
.....................LMPYbbbbbbbbbbdSTTLDDLLL
.....................DMRYbbbbbbbbbQdSTTMMMMTNLH
.....................LMPYbbbbbbbbbbdSTTPPYYUTTNLH
.....................DMRYbbbbbbbbbbdXRZZYbbYYaTNNH
.....DDDLL...........LMRYbbbbbbbbbbdXZbbbbbbbcaNNNLLLLLLH
...DDTTTTNDL.........LMPYbbbbbbbbbbdWYbbbbbbQZdUNNTTTNTNNLLH
..DTTTTTTRTNDL.......LMRYbbbbbbbbbbdWYbbbbbQcZdVRRPRRZaRRNNOH
.DTTPPZYYXRTTTL......LMRYbbbbbbbbbbbWbbbbbbQQcZdaXZYZbbYYaUOOH
.DTPYYbbbbVUTTTH.....DMRYbbbbbbbbbbbWbbbbbbQcZYdQYbbbbbbbcaUODH
LNPXYbbQQbbXRRTTLL...LMRYbbbbbbbbbbbWbbbbbQQcZYlWYbbbbbbQZdWUODH
LTRZQQQQbQbbaXUTTTL..LMRYbbbbbbbbbbbWbbbbbQccZYlWZbbbbbbQZdWSODDLLLLH
LTNYQQQQbQbbbaXRRTTL.DMRabbbbbbbbbbbWQQbbbQccZYlWbbbbbbQccZdWUOOOOODDH
DNNaQQQbbQbbbbbaXUTTLMTRYbbbbbbbbbbbWQQbbQQccZalWbbbbbbQQcYlYaYZYYYaLLH
LNNUaQQQbQbQbbbbbXUTMTTRYbbbbbbbbbQbWYbbQQQccYlbWbbbbbQQccYlcZbbbbbcdULH
.LNOUaQQQQQQbbbbbbaRRTMRYbbbbbbbbbbQWYQbQQQccYlbWbbbbbbQcZYlWYbbbbbcdRULI
.LHNNUaQQQQQbQbbbbbbXUTPYbbbbbbbbbQQbaQQQQQZZYlbWQQbbbQQcZalWYbbbbQcdRSHI
...HNNRaQQQQQQbQQbbbbWPebbbbbbbbbbbbbbdllcclllbbWQbbbQQccZalWbbbbbQcZdRUI
....HNRVdQQQQQQQQQbbbbWbbbbbbbbbbbbbbbbbbdlbbbbbWabbQQQccZlbWbbbbQQcZlUSI
.....HNUVdQQQQQQQQQQbbbWbbbbbbbbbbbbbbbbbbbbbbbbWaQQQQQccZlbWbbbbQQcYlUSI
......HNUVdQQQQQQQQQQbbbWbbbbbbbbbbbbbbbbbbbbbbbbaQQcQccZYlbWbbbbQcZYlUSHI
.......HNUVaQQQQQQQQQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbdllcclllbbWQbbbQccYlUSI
........HNUVaQQQQQQQQQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdlbbbbbWQQbQQcZYlSSI
.........HNRVacQQQQQQQQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbWYbbQQcZlUSII
..........HUVVaccQQcQQQQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbWabQQQcZdUSHI
...........HUVVdcccQccccQcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaQcQcZZlUSI
............HUVVacccccQccQcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdlllllUSHI
.............HUVVdccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaWWUUUSI
..............HUVVacZccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaWWRRUSHI
...............HUVVddZccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaWWRRUSHI
................HUVVVdZZccZZZcZbbbbbbbbbbbbbbbbbbbbbbbbbbbaaWWWRRRUSI
.................HUVVVdZZZZZZZZZbbbbbbbbbbbbbbbbbbbbbbbbbaaWWlRRUUSHI
..................HUSVVddZYZYYYYYZYYYYYYYYYYYYYaaadaddddddWWlRRUSSHI
...................HNUVVVddlllllllllldlllllllldllllllllllWWlPRRSLHI
....................HNUVVWWWWWWWWWWWWWWWWWWWWWWPWPPPPPPPPPRRRSSLLI
....................DHNUSSSSSSSSSSSSSSWWWWWWWWWWWWWSSSSSSSSSSLLII
...................DyyINNOOONONOOOOOOOOOOOOOODOODDDDDDDDLDLLLLI
...................DMPXHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII
...................LMPXbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbWWPSOI
...................DMPVVVVVVVXeebbeXXXXXVVVVVWWPPPPPPPWWWPPSOI
...................DTRWVVVVVVVXebeeXVXVVVVVVWWPPPRRRRPWWWPPSDI
...................HOORVVVVVVXXebeeXVVVVVVVWWPPPRRRRPPWWWPSDLI
....................LOUWbbbbbbbbbbbbbbbbbbbbWWPPPRRRRRWWPPSHI
....................LOOUSWWWWVXXeeXVWVWWWWWWPPPRRRRRURPPSSLLI
....................LTOONUSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSODDDI
.....................HIINOOOOOODDDDDODDDDDDDDDDDDDDDDDDDDIII
........................HIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII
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

  const {round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=(t+29)%64,p=pulse(k,5,11,16,22),s=pulse(k,12,21,47,57);
    place(link,0,round(2*p));
    if(s)place(card,0,0,0,78,88,.45+.55*s,s);
    place(hand,0,round(8*p));
    if(k>=10&&k<17){
     const n=round((k-10)*2.5);
     for(const d of [-1,1]){
      const x=77+d*(17+n);
      line(x,88,x+d*7,81,5,0xff2ba0ec);line(x,87,x+d*7,80,3,0xff9af2ff);
     }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return linkpreview_hi;
}
]);
